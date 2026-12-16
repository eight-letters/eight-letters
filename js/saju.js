// 여덟 글자 — 사주 계산. 화면과 무관한 순수 계산 코드라서 브라우저(window.Saju)와 Node(require) 양쪽에서 쓴다.
// 사주 앱(saju-app)도 이 파일을 그대로 가져다 쓴다.
//
// 계산 규칙 (website/00_site_plan.md 의 "사주 계산 규칙"):
//  - 해는 입춘(태양 황경 315도)에, 달은 12절기(황경 30도마다)에 바뀐다.
//  - 날은 밤 12시에 바뀐다. 밤 11시대에 태어나면 일주는 그날 것을 쓰고, 시주는 자시(子時)이며 시간의 천간은 다음 날 기준으로 정한다 (야자시).
//  - 입력한 시계 시간은 태어난 곳(기본 서울)의 그때 시계로 본다. 시간대 자료(IANA, 브라우저에 들어 있음)로 실제 순간(UTC)을 구해
//    절기와 비교한다. 그래서 한국의 서머타임(1948~1951, 1955~1960, 1987~1988)과 1954-03-21~1961-08-10 의 표준시 UTC+8:30 이 반영된다.
//  - 일주와 시주는 그곳의 표준시로 센다: 서머타임 중이면 시계에서 그만큼 뺀다.
//  - 경도 보정(진태양시)은 고를 때만 한다: 일주와 시주를 태어난 곳의 평균 태양시(UTC + 경도 × 4분)로 센다.
//  - 음력은 브라우저에 들어 있는 한국 음력(dangi) 달력으로 양력으로 바꾼다.
//  - 태양 황경은 Meeus 의 간이식으로 구한다. 오차는 약 0.01도, 시간으로는 15분쯤이다.
//  - 대운은 월주에서 한 칸씩 이어진다. 양의 해에 태어난 남성과 음의 해에 태어난 여성은 앞으로(순행), 그 반대는 거꾸로(역행) 간다.
//    시작 나이는 태어난 때부터 다음(순행) 또는 앞(역행) 절기까지의 날수를 3으로 나눈 값이다 (3일 = 1년). 반올림하지 않고 지난 시간 그대로 쓴다.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Saju = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ELEMENTS = ['wood', 'fire', 'earth', 'metal', 'water'];
  var STEM_ELEMENT = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  var BRANCH_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var KST = 9; // 입력 시간을 이 시간대로 본다
  var MIN_YEAR = 1900, MAX_YEAR = 2100;
  var DAY_MS = 86400000;
  var RAD = Math.PI / 180;

  function mod(n, m) { return ((n % m) + m) % m; }

  // 율리우스 적일. 2000-01-01 = 2451545.
  function jdn(y, m, d) { return Math.floor(Date.UTC(y, m - 1, d) / DAY_MS) + 2440588; }

  // 시각(ms, UTC)의 태양 겉보기 황경 (도, 0~360)
  function sunLongitude(ms) {
    var jd = ms / DAY_MS + 2440587.5;
    var T = (jd - 2451545.0) / 36525;
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    var M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * RAD;
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) +
      (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
    var omega = (125.04 - 1934.136 * T) * RAD;
    return mod(L0 + C - 0.00569 - 0.00478 * Math.sin(omega), 360);
  }

  // 절기 달 번호: 0 = 인월(입춘~), 1 = 묘월(경칩~) … 11 = 축월(소한~)
  function termMonth(ms) { return Math.floor(mod(sunLongitude(ms) - 315, 360) / 30); }

  // 한국 시계 시간을 UTC ms 로 (UTC+9 고정. 지금 시각 계산에만 쓴다)
  function kstToMs(y, m, d, hh, mm) { return Date.UTC(y, m - 1, d, hh - KST, mm); }

  // ----- 태어난 곳과 시간대 -----
  // id 는 저장에 쓰므로 바꾸지 않는다. lon 은 동경(+)·서경(-) 도.
  var PLACES = [
    { id: 'seoul', ko: '서울', en: 'Seoul', tz: 'Asia/Seoul', lon: 126.98, kr: 1 },
    { id: 'incheon', ko: '인천', en: 'Incheon', tz: 'Asia/Seoul', lon: 126.71, kr: 1 },
    { id: 'suwon', ko: '수원', en: 'Suwon', tz: 'Asia/Seoul', lon: 127.03, kr: 1 },
    { id: 'chuncheon', ko: '춘천', en: 'Chuncheon', tz: 'Asia/Seoul', lon: 127.73, kr: 1 },
    { id: 'gangneung', ko: '강릉', en: 'Gangneung', tz: 'Asia/Seoul', lon: 128.90, kr: 1 },
    { id: 'cheongju', ko: '청주', en: 'Cheongju', tz: 'Asia/Seoul', lon: 127.49, kr: 1 },
    { id: 'daejeon', ko: '대전', en: 'Daejeon', tz: 'Asia/Seoul', lon: 127.38, kr: 1 },
    { id: 'jeonju', ko: '전주', en: 'Jeonju', tz: 'Asia/Seoul', lon: 127.15, kr: 1 },
    { id: 'gwangju', ko: '광주', en: 'Gwangju', tz: 'Asia/Seoul', lon: 126.85, kr: 1 },
    { id: 'daegu', ko: '대구', en: 'Daegu', tz: 'Asia/Seoul', lon: 128.60, kr: 1 },
    { id: 'pohang', ko: '포항', en: 'Pohang', tz: 'Asia/Seoul', lon: 129.37, kr: 1 },
    { id: 'ulsan', ko: '울산', en: 'Ulsan', tz: 'Asia/Seoul', lon: 129.31, kr: 1 },
    { id: 'busan', ko: '부산', en: 'Busan', tz: 'Asia/Seoul', lon: 129.08, kr: 1 },
    { id: 'changwon', ko: '창원', en: 'Changwon', tz: 'Asia/Seoul', lon: 128.68, kr: 1 },
    { id: 'jeju', ko: '제주', en: 'Jeju', tz: 'Asia/Seoul', lon: 126.53, kr: 1 },
    { id: 'pyongyang', ko: '평양', en: 'Pyongyang', tz: 'Asia/Pyongyang', lon: 125.75, kr: 1 },
    { id: 'tokyo', ko: '도쿄', en: 'Tokyo', tz: 'Asia/Tokyo', lon: 139.69 },
    { id: 'osaka', ko: '오사카', en: 'Osaka', tz: 'Asia/Tokyo', lon: 135.50 },
    { id: 'beijing', ko: '베이징', en: 'Beijing', tz: 'Asia/Shanghai', lon: 116.40 },
    { id: 'shanghai', ko: '상하이', en: 'Shanghai', tz: 'Asia/Shanghai', lon: 121.47 },
    { id: 'hongkong', ko: '홍콩', en: 'Hong Kong', tz: 'Asia/Hong_Kong', lon: 114.17 },
    { id: 'taipei', ko: '타이베이', en: 'Taipei', tz: 'Asia/Taipei', lon: 121.56 },
    { id: 'ulaanbaatar', ko: '울란바토르', en: 'Ulaanbaatar', tz: 'Asia/Ulaanbaatar', lon: 106.92 },
    { id: 'manila', ko: '마닐라', en: 'Manila', tz: 'Asia/Manila', lon: 120.98 },
    { id: 'hochiminh', ko: '호찌민', en: 'Ho Chi Minh City', tz: 'Asia/Ho_Chi_Minh', lon: 106.70 },
    { id: 'bangkok', ko: '방콕', en: 'Bangkok', tz: 'Asia/Bangkok', lon: 100.50 },
    { id: 'singapore', ko: '싱가포르', en: 'Singapore', tz: 'Asia/Singapore', lon: 103.82 },
    { id: 'jakarta', ko: '자카르타', en: 'Jakarta', tz: 'Asia/Jakarta', lon: 106.85 },
    { id: 'delhi', ko: '뉴델리', en: 'New Delhi', tz: 'Asia/Kolkata', lon: 77.21 },
    { id: 'tashkent', ko: '타슈켄트', en: 'Tashkent', tz: 'Asia/Tashkent', lon: 69.24 },
    { id: 'almaty', ko: '알마티', en: 'Almaty', tz: 'Asia/Almaty', lon: 76.89 },
    { id: 'moscow', ko: '모스크바', en: 'Moscow', tz: 'Europe/Moscow', lon: 37.62 },
    { id: 'london', ko: '런던', en: 'London', tz: 'Europe/London', lon: -0.13 },
    { id: 'paris', ko: '파리', en: 'Paris', tz: 'Europe/Paris', lon: 2.35 },
    { id: 'berlin', ko: '베를린', en: 'Berlin', tz: 'Europe/Berlin', lon: 13.40 },
    { id: 'sydney', ko: '시드니', en: 'Sydney', tz: 'Australia/Sydney', lon: 151.21 },
    { id: 'melbourne', ko: '멜버른', en: 'Melbourne', tz: 'Australia/Melbourne', lon: 144.96 },
    { id: 'auckland', ko: '오클랜드', en: 'Auckland', tz: 'Pacific/Auckland', lon: 174.76 },
    { id: 'honolulu', ko: '호놀룰루', en: 'Honolulu', tz: 'Pacific/Honolulu', lon: -157.86 },
    { id: 'vancouver', ko: '밴쿠버', en: 'Vancouver', tz: 'America/Vancouver', lon: -123.12 },
    { id: 'losangeles', ko: '로스앤젤레스', en: 'Los Angeles', tz: 'America/Los_Angeles', lon: -118.24 },
    { id: 'denver', ko: '덴버', en: 'Denver', tz: 'America/Denver', lon: -104.99 },
    { id: 'chicago', ko: '시카고', en: 'Chicago', tz: 'America/Chicago', lon: -87.63 },
    { id: 'toronto', ko: '토론토', en: 'Toronto', tz: 'America/Toronto', lon: -79.38 },
    { id: 'newyork', ko: '뉴욕', en: 'New York', tz: 'America/New_York', lon: -74.01 },
    { id: 'mexicocity', ko: '멕시코시티', en: 'Mexico City', tz: 'America/Mexico_City', lon: -99.13 },
    { id: 'saopaulo', ko: '상파울루', en: 'Sao Paulo', tz: 'America/Sao_Paulo', lon: -46.63 },
  ];
  function placeById(id) {
    for (var i = 0; i < PLACES.length; i++) if (PLACES[i].id === id) return PLACES[i];
    return PLACES[0];
  }

  // 그 순간(ms, UTC)에 그 시간대의 시계가 UTC 보다 몇 분 앞서는지. 시간대 자료를 못 쓰면 null.
  var offFmts = {};
  function tzOffsetMin(tz, ms) {
    try {
      var f = offFmts[tz] || (offFmts[tz] = new Intl.DateTimeFormat('en-US', {
        timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
      }));
      var o = {}, parts = f.formatToParts(new Date(ms));
      for (var i = 0; i < parts.length; i++) o[parts[i].type] = parts[i].value;
      var wall = Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute, +o.second);
      return (wall - Math.floor(ms / 1000) * 1000) / 60000;
    } catch (e) { return null; }
  }
  var HALF_YEAR = 182.5 * DAY_MS;
  // 그 순간이 서머타임이면 몇 분 당겨졌는지 (아니면 0). 반년 앞뒤의 시계보다 모두 앞서 있을 때만 서머타임으로 본다.
  // (이름표만으로는 옛 서머타임을 알 수 없고, 1954·1961 처럼 표준시 자체가 바뀐 때를 서머타임으로 착각하지 않으려고.)
  function dstMin(tz, ms) {
    var o = tzOffsetMin(tz, ms), a = tzOffsetMin(tz, ms - HALF_YEAR), b = tzOffsetMin(tz, ms + HALF_YEAR);
    if (o === null || a === null || b === null) return 0;
    var d = o - Math.max(a, b);
    return d > 0 ? d : 0;
  }
  // 그 시간대의 시계 시간을 실제 순간(ms, UTC)으로. 시계를 당긴 때 없던 시각(gap)이나 늦춘 때 두 번 있던 시각(ambiguous)도 알린다.
  function zonedToMs(y, m, d, hh, mm, tz) {
    var w = Date.UTC(y, m - 1, d, hh, mm);
    var o1 = tzOffsetMin(tz, w - 14 * 3600000), o2 = tzOffsetMin(tz, w + 14 * 3600000);
    if (o1 === null || o2 === null) return { ms: w - KST * 3600000, fallback: true };
    var hits = [];
    [o1, o2].forEach(function (o) {
      var t = w - o * 60000;
      if (Math.abs(tzOffsetMin(tz, t) - o) < 0.01 && hits.indexOf(t) < 0) hits.push(t);
    });
    hits.sort(function (a, b) { return a - b; });
    if (!hits.length) return { ms: w - Math.min(o1, o2) * 60000, gap: true }; // 없던 시각: 바뀌기 전 시계로 본다
    return { ms: hits[0], ambiguous: hits.length > 1 }; // 두 번 있던 시각: 앞의 것(서머타임 쪽)
  }
  function wallParts(ms) {
    var t = new Date(ms);
    return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), hh: t.getUTCHours(), mm: t.getUTCMinutes() };
  }

  // 그 시각의 연주와 월주. y, m 은 한국 시간의 양력 연, 월.
  function yearMonthPillars(ms, y, m) {
    var tm = termMonth(ms);
    // 입춘은 늘 2월 3~5일이다. 1월은 전 해, 3월부터는 그 해, 2월은 절기 달로 가른다 (축월이면 아직 전 해).
    var sajuYear = m === 1 ? y - 1 : (m === 2 && tm === 11 ? y - 1 : y);
    var yi = mod(sajuYear - 4, 60);
    var ys = yi % 10;
    return {
      sajuYear: sajuYear, termMonth: tm,
      year: { s: ys, b: yi % 12 },
      month: { s: mod(ys * 2 + 2 + tm, 10), b: mod(tm + 2, 12) },
    };
  }

  function dayPillar(y, m, d) {
    var i = mod(jdn(y, m, d) + 49, 60);
    return { s: i % 10, b: i % 12 };
  }

  function hourPillar(dayStem, nextDayStem, hh) {
    var b = Math.floor((hh + 1) / 2) % 12;
    var base = hh === 23 ? nextDayStem : dayStem; // 야자시
    return { s: mod((base % 5) * 2 + b, 10), b: b };
  }

  // ----- 음력 -----
  var lunarFmt = null, lunarTried = false;
  function getLunarFmt() {
    if (lunarTried) return lunarFmt;
    lunarTried = true;
    try {
      var names = ['dangi', 'chinese'];
      for (var i = 0; i < names.length; i++) {
        var f = new Intl.DateTimeFormat('en-u-ca-' + names[i], { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
        if (f.resolvedOptions().calendar === names[i] && typeof f.formatToParts === 'function') {
          // 알려진 날짜로 한 번 확인한다: 2024년 설날은 2월 10일.
          lunarFmt = f;
          var t = solarToLunar(2024, 2, 10);
          if (t && t.y === 2024 && t.m === 1 && t.d === 1 && !t.leap) return lunarFmt;
          lunarFmt = null;
        }
      }
    } catch (e) { lunarFmt = null; }
    return lunarFmt;
  }
  function lunarSupported() { return !!getLunarFmt(); }

  function solarToLunar(y, m, d) {
    var f = lunarFmt || getLunarFmt();
    if (!f) return null;
    var parts = f.formatToParts(new Date(Date.UTC(y, m - 1, d)));
    var o = {};
    for (var i = 0; i < parts.length; i++) o[parts[i].type] = parts[i].value;
    var month = parseInt(o.month, 10), day = parseInt(o.day, 10), year = parseInt(o.relatedYear, 10);
    if (!month || !day || !year) return null;
    return { y: year, m: month, d: day, leap: /\D/.test(o.month) };
  }

  // 음력 날짜를 양력으로. 없는 날짜면 null.
  function lunarToSolar(y, m, d, leap) {
    if (!getLunarFmt()) return null;
    // 음력 y년은 양력 y년 1월 하순 ~ y+1년 2월 중순에 걸친다.
    var start = Date.UTC(y, 0, 15), end = Date.UTC(y + 1, 1, 25);
    for (var t = start; t <= end; t += DAY_MS) {
      var dt = new Date(t);
      var l = solarToLunar(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
      if (l && l.y === y && l.m === m && l.d === d && l.leap === !!leap) {
        return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
      }
    }
    return null;
  }

  function validSolar(y, m, d) {
    var dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }

  // ----- 사주 계산 -----
  // input: { calendar: 'solar' | 'lunar', year, month, day, leap, unknownTime, hour, minute, place(태어난 곳 id, 기본 'seoul'), trueSolar(경도 보정) }
  // 결과: { ok, error } 또는 { ok, solar, lunar, pillars, dayMaster, elements, counted, notes }
  function compute(input) {
    var y = +input.year, m = +input.month, d = +input.day;
    if (![y, m, d].every(function (n) { return Number.isInteger(n); })) return { ok: false, error: 'date' };
    if (y < MIN_YEAR || y > MAX_YEAR) return { ok: false, error: 'range' };
    var solar, lunar;
    if (input.calendar === 'lunar') {
      if (!lunarSupported()) return { ok: false, error: 'lunar-unsupported' };
      if (m < 1 || m > 12 || d < 1 || d > 30) return { ok: false, error: 'lunar-date' };
      solar = lunarToSolar(y, m, d, !!input.leap);
      if (!solar) return { ok: false, error: 'lunar-date' };
      lunar = { y: y, m: m, d: d, leap: !!input.leap };
    } else {
      if (!validSolar(y, m, d)) return { ok: false, error: 'date' };
      solar = { y: y, m: m, d: d };
      lunar = solarToLunar(y, m, d);
    }
    if (solar.y < MIN_YEAR || solar.y > MAX_YEAR) return { ok: false, error: 'range' };

    var unknown = !!input.unknownTime;
    var hh = unknown ? 12 : +input.hour, mm = unknown ? 0 : +input.minute;
    if (!unknown && !(Number.isInteger(hh) && Number.isInteger(mm) && hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59)) {
      return { ok: false, error: 'time' };
    }

    // 태어난 곳의 시계 → 실제 순간. 일주·시주는 그곳 표준시(서머타임을 뺌) 또는 고른 경우 평균 태양시로 센다.
    var place = placeById(input.place);
    var trueSolar = !!input.trueSolar && !unknown;
    var z = zonedToMs(solar.y, solar.m, solar.d, hh, mm, place.tz);
    var ms = z.ms;
    var offset = z.fallback ? KST * 60 : tzOffsetMin(place.tz, ms);
    var dst = z.fallback ? 0 : dstMin(place.tz, ms);
    var used = unknown ? { y: solar.y, m: solar.m, d: solar.d, hh: hh, mm: mm }
      : wallParts(trueSolar ? ms + place.lon * 4 * 60000 : ms + (offset - dst) * 60000);
    var ym = yearMonthPillars(ms, used.y, used.m);
    var day = dayPillar(used.y, used.m, used.d);
    var next = new Date(Date.UTC(used.y, used.m - 1, used.d + 1));
    var nextDay = dayPillar(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
    var hour = unknown ? null : hourPillar(day.s, nextDay.s, used.hh);
    var time = {
      place: place.id, tz: place.tz, abroad: !place.kr, offsetMin: offset, dstMin: dst, trueSolar: trueSolar,
      gap: !!z.gap, ambiguous: !!z.ambiguous, fallback: !!z.fallback,
      used: used, shifted: !unknown && (used.y !== solar.y || used.m !== solar.m || used.d !== solar.d || used.hh !== hh || used.mm !== mm),
    };

    // 절기 경계 근처인지: 앞뒤로 시간을 옮겼을 때 달이 달라지면 경계 근처다.
    function differs(hours) {
      return termMonth(ms - hours * 3600000) !== ym.termMonth || termMonth(ms + hours * 3600000) !== ym.termMonth;
    }
    var boundary = 'none';
    if (unknown) { if (differs(12)) boundary = 'unknown-time'; }
    else if (differs(1)) boundary = 'very-near';
    else if (differs(14)) boundary = 'near';

    var pillars = { year: ym.year, month: ym.month, day: day, hour: hour };
    var elements = [0, 0, 0, 0, 0], counted = 0;
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      elements[STEM_ELEMENT[p.s]]++; elements[BRANCH_ELEMENT[p.b]]++; counted += 2;
    });

    return {
      ok: true, solar: solar, lunar: lunar, pillars: pillars, sajuYear: ym.sajuYear, birthMs: ms,
      dayMaster: day.s, elements: elements, counted: counted,
      notes: { boundary: boundary, lateNight: !unknown && used.hh === 23, unknownTime: unknown, time: time },
    };
  }

  // 지금(또는 주어진 시각)의 해: { sajuYear, s, b }
  function yearAt(date) {
    var ms = (date || new Date()).getTime();
    var k = new Date(ms + KST * 3600000);
    var ym = yearMonthPillars(ms, k.getUTCFullYear(), k.getUTCMonth() + 1);
    return { sajuYear: ym.sajuYear, s: ym.year.s, b: ym.year.b };
  }

  // ----- 대운 -----
  // 그 시각에서 가장 가까운 절기(달이 바뀌는 때)의 시각. dir: 1 이면 다음 절기, -1 이면 지난 절기.
  function termBoundary(ms, dir) {
    var tm = termMonth(ms), a = ms, b = ms;
    do { a = b; b += dir * DAY_MS; } while (termMonth(b) === tm); // a 는 같은 달, b 는 다른 달
    while (Math.abs(b - a) > 30000) { var mid = (a + b) / 2; if (termMonth(mid) === tm) a = mid; else b = mid; }
    return (a + b) / 2;
  }
  var YEAR_MS = 365.2425 * DAY_MS;
  // r: compute 의 결과, gender: 'm' | 'f', count: 몇 개까지 (기본 8)
  // 결과: { forward, startAge(만 나이, 소수), cycles: [{ s, b, fromAge, fromYear, toYear }], approx(태어난 시간을 몰라 어림한 값인지) }
  function luckCycles(r, gender, count) {
    if (!r || !r.ok || (gender !== 'm' && gender !== 'f')) return null;
    var yang = r.pillars.year.s % 2 === 0;
    var forward = yang === (gender === 'm');
    var days = Math.abs(termBoundary(r.birthMs, forward ? 1 : -1) - r.birthMs) / DAY_MS;
    var startAge = days / 3;
    var mi = mod(6 * r.pillars.month.s - 5 * r.pillars.month.b, 60), cycles = [];
    for (var i = 0; i < (count || 8); i++) {
      var k = mod(mi + (forward ? 1 : -1) * (i + 1), 60), from = startAge + 10 * i;
      var y0 = new Date(r.birthMs + from * YEAR_MS + KST * 3600000).getUTCFullYear();
      var y1 = new Date(r.birthMs + (from + 10) * YEAR_MS + KST * 3600000).getUTCFullYear();
      cycles.push({ s: k % 10, b: k % 12, fromAge: from, fromYear: y0, toYear: y1 });
    }
    return { forward: forward, startAge: startAge, cycles: cycles, approx: !!r.notes.unknownTime };
  }
  // 그 시각(ms)에 몇 번째 대운인지. 아직 시작 전이면 -1, 마지막을 지났으면 마지막 번호.
  function luckIndexAt(r, luck, ms) {
    var age = (ms - r.birthMs) / YEAR_MS;
    if (age < luck.startAge) return -1;
    return Math.min(luck.cycles.length - 1, Math.floor((age - luck.startAge) / 10));
  }

  // 오행 a 가 본 오행 b 의 관계: same(같음) output(내가 낳음) wealth(내가 이김) power(나를 이김) resource(나를 낳음)
  var RELATIONS = ['same', 'output', 'wealth', 'power', 'resource'];
  function relation(a, b) { return RELATIONS[mod(b - a, 5)]; }

  // 직장운·사업운 조각을 고르는 무리: 일간 자신을 뺀 글자를 일간에서 본 다섯 무리로 세어 가장 많은 것.
  // 0 peer(같음) 1 output(내가 낳음) 2 wealth(내가 이김) 3 officer(나를 이김) 4 resource(나를 낳음). 같으면 wealth, officer, output, resource, peer 차례
  var GROUPS = ['peer', 'output', 'wealth', 'officer', 'resource'], GROUP_ORDER = [2, 3, 1, 4, 0];
  function strongestGroup(r) {
    var e = STEM_ELEMENT[r.dayMaster], best = -1, bestN = -1;
    GROUP_ORDER.forEach(function (k) { var n = r.elements[(e + k) % 5] - (k === 0 ? 1 : 0); if (n > bestN) { best = k; bestN = n; } });
    return GROUPS[best];
  }

  // 개운법: fill = 가장 적은 오행 (같으면 나를 낳는 것, 나, 내가 낳는 것, 내가 이기는 것, 나를 이기는 것 차례)
  // many = 셋 이상인 가장 많은 오행 (같으면 내 오행 먼저, 아니면 앞 순서. 생활 리듬과 같은 규칙), 없으면 -1
  function luckElements(r) {
    var e = STEM_ELEMENT[r.dayMaster], c = r.elements, fill = -1, max = Math.max.apply(null, c);
    [4, 0, 1, 2, 3].forEach(function (k) { var x = (e + k) % 5; if (fill < 0 || c[x] < c[fill]) fill = x; });
    var many = max < 3 ? -1 : c[e] === max ? e : c.indexOf(max);
    return { fill: fill, many: many };
  }
  // 날마다 바뀌는 번호 (양력 날짜 기준, 0부터 n-1)
  function dayIndex(y, m, d, n) { return Math.floor(Date.UTC(y, m - 1, d) / 86400000) % n; }

  // 천간합: 甲己 乙庚 丙辛 丁壬 戊癸
  function stemsCombine(a, b) { return a !== b && mod(a - b, 5) === 0; }

  // 지지 둘의 관계: same(같음) combine(육합: 子丑 寅亥 卯戌 辰酉 巳申 午未) triad(삼합: 申子辰 亥卯未 寅午戌 巳酉丑 가운데 둘) clash(충: 마주 보는 자리) none
  function branchRelation(a, b) {
    if (a === b) return 'same';
    if (mod(a + b, 12) === 1) return 'combine';
    if (mod(a - b, 4) === 0) return 'triad';
    if (mod(a - b, 12) === 6) return 'clash';
    return 'none';
  }

  return {
    STEMS: STEMS, BRANCHES: BRANCHES, ELEMENTS: ELEMENTS, STEM_ELEMENT: STEM_ELEMENT, BRANCH_ELEMENT: BRANCH_ELEMENT,
    MIN_YEAR: MIN_YEAR, MAX_YEAR: MAX_YEAR,
    compute: compute, yearAt: yearAt, relation: relation, strongestGroup: strongestGroup, luckElements: luckElements, dayIndex: dayIndex, GROUPS: GROUPS, stemsCombine: stemsCombine, branchRelation: branchRelation, luckCycles: luckCycles, luckIndexAt: luckIndexAt,
    lunarSupported: lunarSupported, lunarToSolar: lunarToSolar, solarToLunar: solarToLunar,
    sunLongitude: sunLongitude, dayPillar: dayPillar, _kstToMs: kstToMs, _termMonth: termMonth,
    PLACES: PLACES, placeById: placeById, tzOffsetMin: tzOffsetMin, dstMin: dstMin, zonedToMs: zonedToMs,
  };
});
