// 여덟 글자 — 사주 계산. 화면과 무관한 순수 계산 코드라서 브라우저(window.Saju)와 Node(require) 양쪽에서 쓴다.
// 사주 앱(saju-app)도 이 파일을 그대로 가져다 쓴다.
//
// 계산 규칙 (website/00_site_plan.md 의 "사주 계산 규칙"):
//  - 해는 입춘(태양 황경 315도)에, 달은 12절기(황경 30도마다)에 바뀐다.
//  - 날은 밤 12시에 바뀐다. 밤 11시대에 태어나면 일주는 그날 것을 쓰고, 시주는 자시(子時)이며 시간의 천간은 다음 날 기준으로 정한다 (야자시).
//  - 입력한 시계 시간을 한국 표준시(UTC+9)로 보고 절기 시각과 비교한다. 경도 보정과 서머타임 보정은 하지 않는다.
//  - 음력은 브라우저에 들어 있는 한국 음력(dangi) 달력으로 양력으로 바꾼다.
//  - 태양 황경은 Meeus 의 간이식으로 구한다. 오차는 약 0.01도, 시간으로는 15분쯤이다.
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

  // 한국 시계 시간을 UTC ms 로
  function kstToMs(y, m, d, hh, mm) { return Date.UTC(y, m - 1, d, hh - KST, mm); }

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
  // input: { calendar: 'solar' | 'lunar', year, month, day, leap, unknownTime, hour, minute }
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

    var ms = kstToMs(solar.y, solar.m, solar.d, hh, mm);
    var ym = yearMonthPillars(ms, solar.y, solar.m);
    var day = dayPillar(solar.y, solar.m, solar.d);
    var next = new Date(Date.UTC(solar.y, solar.m - 1, solar.d + 1));
    var nextDay = dayPillar(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
    var hour = unknown ? null : hourPillar(day.s, nextDay.s, hh);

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
      ok: true, solar: solar, lunar: lunar, pillars: pillars, sajuYear: ym.sajuYear,
      dayMaster: day.s, elements: elements, counted: counted,
      notes: { boundary: boundary, lateNight: !unknown && hh === 23, unknownTime: unknown },
    };
  }

  // 지금(또는 주어진 시각)의 해: { sajuYear, s, b }
  function yearAt(date) {
    var ms = (date || new Date()).getTime();
    var k = new Date(ms + KST * 3600000);
    var ym = yearMonthPillars(ms, k.getUTCFullYear(), k.getUTCMonth() + 1);
    return { sajuYear: ym.sajuYear, s: ym.year.s, b: ym.year.b };
  }

  // 오행 a 가 본 오행 b 의 관계: same(같음) output(내가 낳음) wealth(내가 이김) power(나를 이김) resource(나를 낳음)
  var RELATIONS = ['same', 'output', 'wealth', 'power', 'resource'];
  function relation(a, b) { return RELATIONS[mod(b - a, 5)]; }

  // 천간합: 甲己 乙庚 丙辛 丁壬 戊癸
  function stemsCombine(a, b) { return a !== b && mod(a - b, 5) === 0; }

  return {
    STEMS: STEMS, BRANCHES: BRANCHES, ELEMENTS: ELEMENTS, STEM_ELEMENT: STEM_ELEMENT, BRANCH_ELEMENT: BRANCH_ELEMENT,
    MIN_YEAR: MIN_YEAR, MAX_YEAR: MAX_YEAR,
    compute: compute, yearAt: yearAt, relation: relation, stemsCombine: stemsCombine,
    lunarSupported: lunarSupported, lunarToSolar: lunarToSolar, solarToLunar: solarToLunar,
    sunLongitude: sunLongitude, dayPillar: dayPillar, _kstToMs: kstToMs, _termMonth: termMonth,
  };
});
