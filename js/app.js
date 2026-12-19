// 여덟 글자 — 화면 동작. 계산은 saju.js, 풀이 글은 texts.js 에 있다.
// 입력한 생일은 서버로 보내지 않고 주소에도 넣지 않는다. 탭을 닫으면 지워지는 sessionStorage 에만 둔다.
// "이 기기에 생일 기억하기"를 고른 사람의 입력만 이 브라우저의 localStorage 에 남긴다 (체크를 풀면 지운다).
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var S = window.Saju, T = window.SajuTexts, F = window.SajuFortune;
  var EL = ['wood', 'fire', 'earth', 'metal', 'water'];

  function $(id) { return doc.getElementById(id); }
  function lang() { return root.getAttribute('data-lang') === 'en' ? 'en' : 'ko'; }
  function tr(ko, en) { return lang() === 'en' ? en : ko; }
  function store(area, key, val) {
    try {
      var s = area === 'local' ? localStorage : sessionStorage;
      if (val === undefined) return s.getItem(key);
      if (val === null) s.removeItem(key); else s.setItem(key, val);
    } catch (e) { /* 저장을 막아 둔 브라우저에서는 저장 없이 동작한다 */ }
    return null;
  }

  // h('div', { class: 'x', text: '글' }, 자식...)  — null 인 속성과 자식은 건너뛴다. 글은 textContent 로만 넣는다.
  function h(tag, attrs) {
    var el = doc.createElement(tag), k;
    for (k in attrs || {}) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return el;
    if (Array.isArray(c)) c.forEach(function (x) { add(el, x); });
    else el.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
    return el;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  // 칸을 다시 그리면 누른 단추가 지워져 키보드 초점이 페이지 맨 앞으로 간다. 다시 그린 뒤 같은 순서의 단추로 초점을 돌려준다.
  // 고른 날의 풀이처럼 data-say 가 붙은 글이 바뀌면 화면 낭독기에 읽어 준다 (다시 그리면 aria-live 칸도 새로 생겨 읽히지 않으므로).
  function keepFocus(box, redraw) {
    var btns = box.querySelectorAll('button'), at = Array.prototype.indexOf.call(btns, doc.activeElement), before = sayText(box);
    redraw();
    if (at < 0) return;
    btns = box.querySelectorAll('button');
    if (btns.length) btns[Math.min(at, btns.length - 1)].focus();
    var now = sayText(box);
    if (now && now !== before) say(now);
  }
  function sayText(box) { var el = box.querySelector('[data-say]'); return el ? (el.innerText || el.textContent).replace(/\s+/g, ' ').trim() : ''; }
  var live = null;
  function say(t) {
    if (!live) { live = h('div', { class: 'sr', 'aria-live': 'polite' }); doc.body.appendChild(live); }
    live.textContent = '';
    setTimeout(function () { live.textContent = t; }, 60);
  }
  // 풀이를 보여 준 뒤 풀이 제목으로 초점을 옮겨 화면 낭독기가 읽기 시작하게 한다
  function focusHead(box) {
    var hd = box.querySelector('h2');
    if (!hd) return;
    hd.setAttribute('tabindex', '-1');
    try { hd.focus({ preventScroll: true }); } catch (e) { hd.focus(); }
  }

  // ---------- 언어 ----------
  var rerender = [];
  function setLang(l) {
    root.setAttribute('data-lang', l); root.lang = l;
    doc.title = root.getAttribute('data-title-' + l) || doc.title;
    store('local', 'eight-lang', l);
    markLang();
    rerender.forEach(function (fn) { fn(); });
  }
  function markLang() {
    Array.prototype.forEach.call(doc.querySelectorAll('[data-setlang]'), function (b) {
      var on = b.getAttribute('data-setlang') === lang();
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    });
  }
  Array.prototype.forEach.call(doc.querySelectorAll('[data-setlang]'), function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-setlang')); });
  });
  markLang();
  var page = doc.body.getAttribute('data-page');
  Array.prototype.forEach.call(doc.querySelectorAll('[data-nav]'), function (a) {
    if (a.getAttribute('data-nav') === page) { a.classList.add('on'); a.setAttribute('aria-current', 'page'); }
  });
  if (!S || !T) return; // 배우기, 소개, 404 는 여기까지

  // ---------- 이름 ----------
  function N() { return T.names[lang()]; }
  function stemName(s) {
    var e = S.STEM_ELEMENT[s];
    return lang() === 'en' ? N().stems[s] + ' ' + N().elements[e] : N().stems[s] + N().elementSound[e];
  }
  function pillarName(p) {
    return lang() === 'en' ? N().stems[p.s] + '-' + N().branches[p.b].toLowerCase() : N().stems[p.s] + N().branches[p.b];
  }
  function elementLabel(e) { return lang() === 'en' ? N().elements[e] + ' ' + N().elementHan[e] : N().elements[e] + ' ' + N().elementHan[e]; }

  // ---------- 입력 칸 ----------
  var ERR = {
    date: ['생년월일을 다시 확인해 주세요. 없는 날짜입니다.', 'Please check the date of birth. That date does not exist.'],
    empty: ['생년월일을 모두 넣어 주세요.', 'Please fill in the year, month and day.'],
    range: ['1900년부터 2100년까지만 볼 수 있어요.', 'Only years from 1900 to 2100 are supported.'],
    time: ['태어난 시간을 넣거나 "태어난 시간을 몰라요"를 골라 주세요.', 'Enter a time of birth, or tick "I do not know my time of birth".'],
    'lunar-date': ['그런 음력 날짜가 없습니다. 윤달 여부와 날짜를 확인해 주세요.', 'That lunar date does not exist. Please check the day and the leap month box.'],
    'lunar-unsupported': ['이 브라우저에서는 음력을 바꿀 수 없어요. 양력으로 넣어 주세요.', 'This browser cannot convert lunar dates. Please enter a solar date.'],
  };
  function setupFields(id) {
    var radios = doc.getElementsByName(id + '-cal');
    function sync() {
      var lunar = readCal(id) === 'lunar';
      $(id + '-leap-row').hidden = !lunar;
      if (!lunar) $(id + '-leap').checked = false;
      $(id + '-t').disabled = $(id + '-unknown').checked;
      if ($(id + '-solar')) { $(id + '-solar').disabled = $(id + '-unknown').checked; if ($(id + '-unknown').checked) $(id + '-solar').checked = false; }
    }
    Array.prototype.forEach.call(radios, function (r) { r.addEventListener('change', sync); });
    $(id + '-unknown').addEventListener('change', sync);
    sync();
    return sync;
  }
  function readCal(id) {
    var r = doc.querySelector('input[name="' + id + '-cal"]:checked');
    return r ? r.value : 'solar';
  }
  function readFields(id) {
    var y = $(id + '-y').value, m = $(id + '-m').value, d = $(id + '-d').value, t = $(id + '-t').value;
    var unknown = $(id + '-unknown').checked;
    if (!y || !m || !d) return { error: 'empty' };
    if (!unknown && !/^\d\d:\d\d/.test(t)) return { error: 'time' };
    return {
      calendar: readCal(id), year: parseInt(y, 10), month: parseInt(m, 10), day: parseInt(d, 10),
      leap: $(id + '-leap').checked, unknownTime: unknown,
      hour: unknown ? 0 : parseInt(t.slice(0, 2), 10), minute: unknown ? 0 : parseInt(t.slice(3, 5), 10),
      place: $(id + '-place') ? $(id + '-place').value : 'seoul', trueSolar: !unknown && !!($(id + '-solar') && $(id + '-solar').checked),
    };
  }
  function fillFields(id, v) {
    var r = doc.querySelector('input[name="' + id + '-cal"][value="' + (v.calendar === 'lunar' ? 'lunar' : 'solar') + '"]');
    if (r) r.checked = true;
    $(id + '-y').value = v.year; $(id + '-m').value = v.month; $(id + '-d').value = v.day;
    $(id + '-leap').checked = !!v.leap; $(id + '-unknown').checked = !!v.unknownTime;
    $(id + '-t').value = v.unknownTime ? '' : ('0' + v.hour).slice(-2) + ':' + ('0' + v.minute).slice(-2);
    if ($(id + '-place')) $(id + '-place').value = S.placeById(v.place).id; // 예전에 저장한 생일에는 장소가 없다 → 서울
    if ($(id + '-solar')) $(id + '-solar').checked = !!v.trueSolar;
  }
  // 태어난 곳 목록의 글을 화면 언어에 맞춘다 (option 에는 두 언어 글을 함께 넣을 수 없어서)
  function placeLabels() {
    Array.prototype.forEach.call(doc.querySelectorAll('select[id$="-place"] option, select[id$="-place"] optgroup'), function (o) {
      var t = o.getAttribute('data-' + lang());
      if (!t) return;
      if (o.tagName === 'OPTGROUP') o.label = t; else o.textContent = t;
    });
  }
  placeLabels();
  rerender.push(placeLabels);
  function showErr(id, code) {
    var el = $(id + '-err');
    if (!code) { el.hidden = true; el.textContent = ''; el.removeAttribute('data-code'); return; }
    el.setAttribute('data-code', code);
    el.textContent = tr.apply(null, ERR[code] || ERR.date);
    el.hidden = false;
  }
  function refreshErr(id) { var el = $(id + '-err'); if (el && !el.hidden) showErr(id, el.getAttribute('data-code')); }
  // 입력을 읽어 계산한다. 잘못되면 오류를 보여 주고 null.
  function computeFrom(id) {
    var input = readFields(id);
    if (input.error) { showErr(id, input.error); return null; }
    var r = S.compute(input);
    if (!r.ok) { showErr(id, r.error); return null; }
    showErr(id, null);
    return { input: input, result: r };
  }

  // ---------- 이 기기에 생일 기억하기 (고른 사람만) ----------
  // 체크한 사람의 입력만 이 브라우저의 localStorage 에 둔다. 서버로 보내지 않고 주소에도 넣지 않는다. 체크를 풀면 바로 지운다.
  // getValue() 는 마지막으로 본(제출한) 입력을 돌려준다. 없으면 null.
  function rememberBox(form, key, getValue) {
    var btn = form.querySelector('button[type="submit"]');
    function both(tag, ko, en) {
      return [h(tag, { 'data-l': 'ko', lang: 'ko', text: ko }), h(tag, { 'data-l': 'en', lang: 'en', text: en })];
    }
    var note = h('p', { class: 'hint remember-note', id: key + '-note' },
      both('span', '브라우저 안에만 저장되고 밖으로 나가지 않습니다. 체크를 풀면 지워집니다.', 'Stored only in this browser and never sent anywhere. Uncheck to erase.'));
    var input = h('input', { type: 'checkbox', id: key + '-on', 'aria-describedby': key + '-note' });
    var row = h('div', { class: 'remember' },
      h('label', { class: 'check' }, input, ' ', both('span', '이 기기에 생일 기억하기', 'Remember the birthday on this device')), note);
    if (btn && btn.parentNode) btn.parentNode.insertBefore(row, btn); else form.appendChild(row);
    function save() {
      var v = input.checked ? getValue() : null;
      if (v) store('local', key, JSON.stringify(v));
    }
    input.addEventListener('change', function () {
      if (input.checked) save(); else store('local', key, null);
    });
    var saved = null;
    try { saved = JSON.parse(store('local', key) || 'null'); } catch (e) { saved = null; }
    if (saved && typeof saved === 'object') input.checked = true; else saved = null;
    return {
      saved: saved,
      save: save,
      forget: function () { input.checked = false; store('local', key, null); },
    };
  }

  // ---------- 그리기: 공통 조각 ----------
  function charBox(han, reading, e) {
    return h('span', { class: 'ch ' + EL[e] }, h('b', { lang: 'zh-Hant', text: han }), h('i', { text: reading }));
  }
  function pillarsCard(r) {
    var n = N();
    var cols = ['hour', 'day', 'month', 'year'].map(function (k) {
      var p = r.pillars[k];
      var col = h('div', { class: 'pillar' + (k === 'day' ? ' me' : '') },
        h('span', { class: 'plabel' }, n.pillars[k], h('small', { text: n.pillarsSub[k] })));
      if (p) {
        add(col, [charBox(S.STEMS[p.s], n.stems[p.s], S.STEM_ELEMENT[p.s]), charBox(S.BRANCHES[p.b], n.branches[p.b], S.BRANCH_ELEMENT[p.b])]);
        col.setAttribute('title', pillarName(p) + ' · ' + n.animals[p.b]);
      } else {
        add(col, [h('span', { class: 'ch empty' }, h('b', { text: '?' })), h('span', { class: 'ch empty' }, h('b', { text: '?' }))]);
      }
      if (k === 'day') col.appendChild(h('span', { class: 'metag', text: tr('나', 'Me') }));
      return col;
    });
    return h('div', { class: 'card' },
      h('div', { class: 'pillars' }, cols),
      h('div', { class: 'legend', 'aria-label': tr('오행 색', 'Element colours') }, EL.map(function (c, i) { return h('span', { class: 'chip ' + c, text: elementLabel(i) }); })));
  }
  function dateLine(r) {
    var s = r.solar, l = r.lunar, parts = [];
    parts.push(tr('양력 ' + s.y + '년 ' + s.m + '월 ' + s.d + '일', 'Solar ' + s.y + '-' + ('0' + s.m).slice(-2) + '-' + ('0' + s.d).slice(-2)));
    if (l) parts.push(tr('음력 ' + l.y + '년 ' + (l.leap ? '윤' : '') + l.m + '월 ' + l.d + '일', 'Lunar ' + l.y + ', ' + (l.leap ? 'leap ' : '') + 'month ' + l.m + ', day ' + l.d));
    return parts.join(' · ');
  }
  // who: 궁합처럼 두 사람의 안내가 함께 나올 때 누구 것인지 앞에 붙이는 말
  function notesFor(r, who) {
    var out = [], b = r.notes.boundary;
    if (r.notes.unknownTime) out.push(tr('태어난 시간을 모른다니 시주는 비워 두었단다. 여섯 글자로 풀어 주마.', 'The hour pillar is left empty because the time of birth is unknown. The reading uses six letters.'));
    if (b === 'very-near') out.push(tr('너는 절기가 바뀌는 시각에서 1시간 안에 태어났구나. 셈의 오차 안이라 월주(또는 연주)가 바로 앞이나 뒤의 것일 수도 있단다.', 'You were born within an hour of a solar term. That is within the margin of error, so your month (or year) pillar could be the one just before or after.'));
    if (b === 'near') out.push(tr('너는 절기가 바뀌는 날 근처에 태어났구나. 태어난 시간과 곳이 조금만 달라도 월주(또는 연주)가 바뀔 수 있으니 한 번 더 확인해 보렴.', 'You were born close to a solar term. A small change in the time or place of birth can change your month (or year) pillar, so please double-check them.'));
    var t = r.notes.time;
    if (t && !r.notes.unknownTime) {
      var pl = S.placeById(t.place), at = ('0' + t.used.hh).slice(-2) + ':' + ('0' + t.used.mm).slice(-2);
      var day = t.used.y + '-' + t.used.m + '-' + t.used.d, dayKo = t.used.y + '년 ' + t.used.m + '월 ' + t.used.d + '일 ', atKo = t.used.hh + '시' + (t.used.mm ? ' ' + t.used.mm + '분' : ''), ro = t.used.mm ? '으로' : '로', other = day !== r.solar.y + '-' + r.solar.m + '-' + r.solar.d;
      if (t.fallback) out.push(tr('이 브라우저가 시간대 자료를 읽지 못해 한국 표준시로 셈했단다.', 'This browser could not read time zone data, so Korea Standard Time was used.'));
      if (t.abroad) out.push(tr(pl.ko + '의 그때 시간대로 셈했단다.', 'The chart uses the time zone of ' + pl.en + ' at that time.'));
      if (t.tz === 'Asia/Seoul' && t.offsetMin - t.dstMin === 510) out.push(tr('그때 한국 표준시는 지금보다 30분 늦었단다(1954~1961년). 절기는 그 시계로 맞추어 셈했지.', 'Korean standard time was 30 minutes behind the present time then (1954–1961). The solar terms were matched to that clock.'));
      if (t.gap) out.push(tr('그날은 시계를 당긴 날이라 그 시각은 시계에 없었단다. 당기기 전의 시계로 셈했지.', 'Clocks were moved ahead that day, so that time did not exist. It was read as the clock before the change.'));
      if (t.ambiguous) out.push(tr('그날은 시계를 늦춘 날이라 그 시각이 두 번 있었단다. 앞의 것(서머타임 시각)으로 셈했지.', 'Clocks were moved back that day, so that time happened twice. The earlier one (daylight saving time) was used.'));
      if (t.dstMin && !t.trueSolar && !t.gap) out.push(tr('그때는 서머타임이라 시계가 ' + (t.dstMin === 60 ? '1시간' : t.dstMin + '분') + ' 빨랐단다. 그만큼 빼서 ' + (other ? dayKo : '') + atKo + ro + ' 일주와 시주를 셈했지.', 'Daylight saving time was in effect, so clocks were ' + (t.dstMin === 60 ? 'one hour' : t.dstMin + ' minutes') + ' ahead. The day and hour pillars use ' + (other ? day + ' ' : '') + at + ' instead.'));
      if (t.trueSolar) out.push(tr('태어난 곳의 경도로 시간을 맞추어 ' + (other ? dayKo : '') + atKo + '(평균 태양시)' + ro + ' 일주와 시주를 셈했단다.', 'The day and hour pillars use ' + (other ? day + ' ' : '') + at + ', mean solar time for the longitude of the place of birth.'));
    }
    if (b === 'unknown-time') out.push(tr('너는 절기가 바뀌는 날에 태어났구나. 태어난 시간에 따라 월주(또는 연주)가 달라질 수 있어서, 낮 12시로 셈했단다.', 'You were born on the day a solar term begins. Your month (or year) pillar depends on the time of birth; noon was assumed.'));
    if (r.notes.lateNight) out.push(tr('너는 밤 11시대에 태어났구나. 일주는 그날 것을 쓰고 시주는 자시로 셈했단다. 다음 날로 넘겨 보는 방식도 있지.', 'You were born between 11 p.m. and midnight. The day pillar stays that day and the hour is counted as Ja (子). Some schools move it to the next day instead.'));
    return out.length ? h('div', { class: 'notes' }, out.map(function (t) { return h('p', { class: 'note', text: (who ? who + ': ' : '') + t }); })) : null;
  }
  function elementBars(r) {
    var max = Math.max.apply(null, r.elements);
    return h('ul', { class: 'bars' }, r.elements.map(function (n, i) {
      return h('li', { class: EL[i] }, h('span', { class: 'dot' }), h('span', { text: elementLabel(i) }),
        h('span', { class: 'bar' }, h('span', { class: 'fill', style: 'width:' + (max ? Math.round(n / Math.max(max, 4) * 100) : 0) + '%' })), h('b', { text: String(n) }));
    }));
  }
  function elementsCard(r) {
    var et = T.elementTexts[lang()];
    var lines = [];
    r.elements.forEach(function (n, i) { if (n >= 3) lines.push(et.many[i]); });
    var missing = false;
    r.elements.forEach(function (n, i) { if (n === 0) { lines.push(et.none[i]); missing = true; } });
    if (!lines.length) lines.push(et.balanced);
    return h('div', { class: 'card' },
      h('h3', { text: tr('오행', 'Five elements') }),
      elementBars(r),
      lines.map(function (t) { return h('p', { text: t }); }),
      missing ? h('p', { class: 'small-note', text: et.missingNote }) : null,
      r.notes.unknownTime ? h('p', { class: 'small-note', text: tr('태어난 시간을 몰라 여섯 글자만 세었단다. 시주를 알면 수가 달라질 수 있지.', 'Only six letters are counted because the time of birth is unknown. The numbers may change once the hour pillar is known.') }) : null);
  }
  function personCard(r, withLink) {
    var s = r.dayMaster, e = S.STEM_ELEMENT[s], d = T.dayMasters[lang()][s];
    return h('div', { class: 'card' },
      h('span', { class: 'badge ' + EL[e], text: tr('일간', 'Day master') + ' · ' + S.STEMS[s] + N().elementHan[e] + ' ' + stemName(s) }),
      h('h3', { text: d.title }),
      h('p', { text: d.body }),
      h('ul', { class: 'strengths', 'aria-label': tr('강점', 'Strengths') }, d.strengths.map(function (x) { return h('li', { text: x }); })),
      h('p', { class: 'tip', text: d.tip }),
      withLink ? h('a', { class: 'more', href: 'learn.html', text: tr('일간이 뭔가요? →', 'What is a day master? →') }) : null);
  }
  function mod60(n) { return ((n % 60) + 60) % 60; }
  // 재물 · 일과 직업 · 배움과 재능: 일간에서 본 오행의 개수로 조각을 고른다. 한국어에서만 보인다.
  function tenPick(r) {
    var tt = T.tenTexts && T.tenTexts[lang()];
    if (!tt) return null;
    var e = S.STEM_ELEMENT[r.dayMaster], c = r.elements, t = tt[r.dayMaster];
    var craft = c[(e + 1) % 5], wealth = c[(e + 2) % 5], duty = c[(e + 3) % 5], learn = c[(e + 4) % 5];
    var work = duty === 0 && craft === 0 ? 'free' : duty > craft ? 'duty' : craft > duty ? 'craft' : 'both';
    return [
      { head: '재물', el: (e + 2) % 5, d: t.wealth[Math.min(wealth, 3)] },
      { head: '일과 직업', el: work === 'craft' ? (e + 1) % 5 : (e + 3) % 5, d: t.work[work] },
      { head: '배움과 재능', el: (e + 4) % 5, d: t.learn[Math.min(learn, 3)] },
    ];
  }
  // 할머니가 읽어 주는 한 편의 풀이. 인사 → 열 섹션(직장운·사업운·개운법 글이 없으면 그만큼 빠짐) → 맺음. 글이 한국어만 있어 영어 화면에서는 null 을 돌려주고 예전 칸을 쓴다.
  // 조각을 고르는 기준: 성품 = 일간 + (일간 × 태어난 달) + 오행 개수 / 태어난 날 = 60갑자 / 재물·일·배움 = tenPick /
  // 생활 리듬 = 가장 많은 오행 + 태어난 때 / 올해 = 내 일간의 오행이 본 올해·내년 천간의 오행 / 직장운·사업운 = jobSecs / 개운법 = luckSec
  var G_NUM = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
  function paras(text) { return text.split('\n\n').map(function (p) { return h('p', { class: 'granny', text: p }); }); }
  function gTip(text) { return h('p', { class: 'tip', text: '할미가 권하는 일: ' + text }); }
  // 직장운·사업운: 일간 + 가장 많은 무리(S.strongestGroup). 글이 아직 없으면 섹션을 빼고 일곱 섹션만 보인다
  function jobSecs(r) {
    var jt = T.careerTexts && T.careerTexts[lang()], t = jt && jt[r.dayMaster];
    if (!t || !S.strongestGroup) return []; // 예전 saju.js 가 캐시에 남아 있으면 섹션을 뺀다
    var g = S.strongestGroup(r), el = (S.STEM_ELEMENT[r.dayMaster] + S.GROUPS.indexOf(g)) % 5;
    return [['직장운', t.career[g]], ['사업운', t.business[g]]].map(function (x) {
      return { name: x[0], el: el, kids: [h('h3', { text: x[1].title }), paras(x[1].body), gTip(x[1].tip)] };
    });
  }
  // 개운법: 가장 적은 기운을 채우는 법 + (셋 이상인 기운이 있으면) 덜어 내는 법. S.luckElements 가 고른다. 한국어만
  function luckSec(r) {
    var lt = T.luckTipTexts && T.luckTipTexts[lang()];
    if (!lt || !S.luckElements) return [];
    var L = S.luckElements(r), f = lt.fill[L.fill], m = L.many >= 0 ? lt.many[L.many] : null;
    return [{ name: '개운법', el: L.fill, kids: [
      h('h3', { text: f.title }), paras(f.body),
      h('ul', { class: 'luckitems', 'aria-label': '채우는 법' }, lt.labels.map(function (l, i) { return h('li', {}, h('b', { text: l }), ' ' + f.items[i]); })),
      m ? h('h4', { class: 'granny-sub', text: '넘치는 기운은 · ' + m.title }) : null, m ? paras(m.body) : null,
      gTip(f.tip), h('p', { class: 'small-note', text: lt.note })] }];
  }
  // 채움 날: 그날 천간의 오행이 내게 가장 적은 기운(S.luckElements 의 fill)과 같은 날. 개운법 글이 있는 한국어 화면에서만
  function fillInfo(r) {
    var lt = T.luckTipTexts && T.luckTipTexts[lang()];
    if (!lt || !S.luckElements) return null;
    var f = S.luckElements(r).fill;
    return { e: f, name: ['나무', '불', '흙', '쇠', '물'][f] };
  }
  function fillDayNote(r, at, today) {
    var fi = fillInfo(r);
    if (!fi || !at || S.STEM_ELEMENT[at.day.s] !== fi.e) return null;
    return h('p', { class: 'fillnote', text: (today ? '오늘' : '이날') + '은 네게 적은 ' + fi.name + ' 기운이 들어오는 채움 날이란다. 아래 개운 한 가지를 해 보기 좋은 날이지.' });
  }
  function fillLegend(fi) {
    return fi ? h('p', { class: 'fillnote' }, h('b', { class: 'filldot', 'aria-hidden': 'true' }), ' 채움 날: 네게 적은 ' + fi.name + ' 기운이 들어오는 날이란다. 그날을 누르면 개운 한 가지가 보이지.') : null;
  }
  // 날마다 바뀌는 개운 한 줄: 가장 적은 기운의 여섯 줄 가운데 날짜로 하나. 한국어만
  function luckLine(r, y, m, d, today) {
    var lt = T.luckTipTexts && T.luckTipTexts[lang()];
    if (!lt || !S.luckElements || !S.dayIndex) return null;
    var f = S.luckElements(r).fill, list = lt.daily[f];
    return h('p', { class: 'tip', text: (today ? '오늘' : '이날') + '의 개운 한 가지 (' + ['나무', '불', '흙', '쇠', '물'][f] + ' 기운 채우기): ' + list[S.dayIndex(y, m, d, list.length)] });
  }
  function grannyReading(r) {
    var G = T.grannyTexts && T.grannyTexts[lang()], st = T.seasonTexts && T.seasonTexts[lang()], it = T.iljuTexts && T.iljuTexts[lang()], ten = tenPick(r);
    if (!G || !st || !it || !ten) return null;
    var s = r.dayMaster, e = S.STEM_ELEMENT[s], dm = T.dayMasters[lang()][s], n = N();
    var season = st[s][r.pillars.month.b], dp = r.pillars.day, ilju = it[mod60(6 * dp.s - 5 * dp.b)];

    // 오행: 많은 것(3개 이상), 없는 것(0개)
    var elLines = [], missing = false;
    r.elements.forEach(function (c, i) { if (c >= 3) elLines.push(G.el.many[i]); });
    r.elements.forEach(function (c, i) { if (c === 0) { elLines.push(G.el.none[i]); missing = true; } });
    if (!elLines.length) elLines.push(G.el.balanced);

    // 생활 리듬: 가장 많은 오행. 같은 수가 여럿이면 내 일간의 오행을 먼저, 아니면 앞 순서
    var max = Math.max.apply(null, r.elements), top = r.elements[e] === max ? e : r.elements.indexOf(max);
    var hb = r.pillars.hour ? r.pillars.hour.b : -1;
    var hourKey = hb < 0 ? 'unknown' : hb >= 2 && hb <= 4 ? 'morning' : hb >= 5 && hb <= 7 ? 'day' : hb >= 8 && hb <= 10 ? 'evening' : 'night';
    var rhythm = G.rhythm[top];

    // 올해와 내년
    var now = S.yearAt(new Date()), nxt = S.yearAt(new Date(now.sajuYear + 1, 5, 15));
    var ye = S.STEM_ELEMENT[now.s], ne = S.STEM_ELEMENT[nxt.s];
    var yr = G.year.relation[S.relation(e, ye)];
    function yearName(y) { return y.sajuYear + '년 ' + n.stems[y.s] + n.branches[y.b] + '년'; }

    var secs = [
      { name: '타고난 성품', el: e, kids: [
        h('h3', { text: dm.title }), paras(G.day[s]),
        h('h4', { class: 'granny-sub', text: '태어난 계절 · ' + season.title }), paras(season.body),
        h('h4', { class: 'granny-sub', text: '다섯 기운' }), h('p', { class: 'granny', text: (r.notes.unknownTime && G.el.introUnknown) || G.el.intro }), elementBars(r),
        elLines.map(function (t) { return h('p', { class: 'granny', text: t }); }),
        missing ? h('p', { class: 'small-note', text: G.el.missingNote }) : null,
        r.notes.unknownTime ? h('p', { class: 'small-note', text: G.el.unknownTime }) : null,
        gTip(season.tip),
        h('a', { class: 'more', href: 'learn.html', text: '일간이 뭔가요? →' })] },
      { name: '태어난 날 · ' + n.stems[dp.s] + n.branches[dp.b] + '일', short: '태어난 날', el: e, kids: [
        h('h3', { text: ilju.title }), paras(ilju.body),
        h('h4', { class: 'granny-sub', text: '가까운 사람에게는' }), paras(ilju.love), gTip(ilju.tip)] },
    ].concat(ten.map(function (x) {
      return { name: x.head, el: x.el, kids: [h('h3', { text: x.d.title }), paras(x.d.body), gTip(x.d.tip)] };
    })).concat([
      { name: '생활 리듬', el: top, kids: [h('h3', { text: rhythm.title }), paras(rhythm.body), h('p', { class: 'granny', text: G.hour[hourKey] }), gTip(rhythm.tip)] },
      { name: '올해의 흐름', el: ye, kids: [
        h('h3', { text: yr.title }),
        h('p', { class: 'granny', text: G.year.mood[ye].replace('{해는}', '올해는') + ' (' + yearName(now) + ')' }),
        paras(yr.body), gTip(yr.tip),
        h('h4', { class: 'granny-sub', text: '내년은 · ' + yearName(nxt) }),
        h('p', { class: 'granny', text: G.year.mood[ne].replace('{해는}', '내년은') + ' ' + G.year.next[S.relation(e, ne)] }),
        h('p', { class: 'small-note', text: G.year.note })] },
    ]).concat(jobSecs(r), luckSec(r));

    return [
      h('div', { class: 'card season granny-top' },
        h('span', { class: 'badge ' + EL[e], text: '할머니가 읽어 주는 내 사주' }),
        h('p', { class: 'granny', text: (r.notes.unknownTime && G.helloUnknown) || G.hello[0] }),
        h('ul', { class: 'strengths', 'aria-label': '강점' }, dm.strengths.map(function (x) { return h('li', { text: x }); })),
        h('p', { class: 'granny', text: G.hello[1] }),
        h('nav', { class: 'granny-nav', 'aria-label': '풀이 차례' }, secs.map(function (x, i) {
          return h('a', { href: '#g' + (i + 1), text: G_NUM[i] + ' · ' + (x.short || x.name) });
        }))),
      secs.map(function (x, i) {
        return h('div', { class: 'card season', id: 'g' + (i + 1) }, h('span', { class: 'badge ' + EL[x.el], text: G_NUM[i] + ' · ' + x.name }), x.kids);
      }),
      h('div', { class: 'card season' },
        h('span', { class: 'badge', text: '할머니의 맺음말' }),
        h('p', { class: 'granny', text: G.bye }),
        h('p', { class: 'small-note', text: G.made })),
    ];
  }
  // next 가 참이면 내년(다음 입춘부터의 해)을 보여 준다
  function yearCard(r, next) {
    var now = S.yearAt(new Date());
    if (next) now = S.yearAt(new Date(now.sajuYear + 1, 5, 15));
    var ye = S.STEM_ELEMENT[now.s], me = S.STEM_ELEMENT[r.dayMaster];
    var yt = T.yearTexts[lang()], rel = yt.relation[S.relation(me, ye)];
    var label = (next ? tr('내년 · ', 'Next year · ') : tr('올해 · ', 'This year · ')) + (lang() === 'en'
      ? now.sajuYear + ' · ' + S.STEMS[now.s] + S.BRANCHES[now.b] + ' · ' + N().elements[ye] + ' ' + N().animals[now.b] + ' year'
      : now.sajuYear + ' · ' + S.STEMS[now.s] + S.BRANCHES[now.b] + ' ' + N().stems[now.s] + N().branches[now.b] + '년');
    return h('div', { class: 'card' },
      h('span', { class: 'badge ' + EL[ye], text: label }),
      h('h3', { text: rel.title }),
      h('p', { text: (next ? yt.moodNext : yt.mood)[ye] }),
      h('p', { text: rel.body }),
      h('p', { class: 'small-note', text: next
        ? tr('내년은 ' + (now.sajuYear) + '년 입춘(2월 4일 무렵)부터란다.', 'Next year starts at Ipchun, around 4 February ' + now.sajuYear + '.')
        : tr('사주에서 해는 입춘(2월 4일 무렵)에 바뀐단다.', 'In Saju the year changes at Ipchun, around 4 February.') }));
  }

  // ---------- 대운 ----------
  // 대운: 10년마다 바뀌는 흐름. 방향을 정하려면 성별이 필요해서 이 칸에서만 묻는다. getG, setG 로 읽고 적는다.
  function luckCard(r, getG, setG) {
    var box = h('div', { class: 'card luck' }), sel = null;
    function draw() { keepFocus(box, drawNow); }
    function drawNow() {
      var gt = T.grannyTexts && T.grannyTexts[lang()], lt = (gt && gt.luck) || T.luckTexts[lang()], L = S.luckCycles(r, getG());
      clear(box);
      if (!L) {
        add(box, [
          h('span', { class: 'badge', text: tr('대운 · 10년의 흐름', 'Daeun · ten-year cycles') }),
          h('p', { text: lt.ask }),
          h('div', { class: 'luckask' }, [['m', tr('남성', 'Male')], ['f', tr('여성', 'Female')]].map(function (x) {
            return h('button', { type: 'button', onclick: function () { setG(x[0]); sel = null; draw(); }, text: x[1] });
          })),
          h('p', { class: 'small-note', text: tr('고른 내용은 이 기기 밖으로 나가지 않습니다.', 'Your choice never leaves this device.') }),
        ]);
        return;
      }
      var nowI = S.luckIndexAt(r, L, Date.now());
      if (sel === null) sel = nowI < 0 ? 0 : nowI;
      var c = L.cycles[sel], e = S.STEM_ELEMENT[c.s], rel = lt.relation[S.relation(S.STEM_ELEMENT[r.dayMaster], e)];
      add(box, [
        h('span', { class: 'badge', text: tr('대운 · 10년의 흐름', 'Daeun · ten-year cycles') + ' · ' + (L.forward ? tr('순행', 'forward') : tr('역행', 'backward')) }),
        h('div', { class: 'luckrow' }, L.cycles.map(function (x, i) {
          var age = Math.round(x.fromAge);
          return h('button', { type: 'button', class: EL[S.STEM_ELEMENT[x.s]] + (i === nowI ? ' now' : ''), 'aria-pressed': i === sel ? 'true' : 'false',
            'aria-label': tr(age + '세부터 ', 'From age ' + age + ' ') + pillarName(x) + (i === nowI ? tr(' (지금)', ' (now)') : ''),
            onclick: function () { sel = i; draw(); } },
            h('small', { text: tr(age + '세~', 'Age ' + age) }), h('i', { lang: 'zh-Hant', 'aria-hidden': 'true', text: S.STEMS[x.s] + S.BRANCHES[x.b] }), h('small', { text: String(x.fromYear) }));
        })),
        h('div', { class: 'luckday ' + EL[e], 'data-say': '' },
          h('span', { class: 'badge ' + EL[e], text: c.fromYear + '~' + c.toYear + ' · ' + S.STEMS[c.s] + S.BRANCHES[c.b] + ' ' + pillarName(c) + tr(' 대운', ' cycle') + (sel === nowI ? tr(' · 지금', ' · now') : '') }),
          h('h3', { text: rel.title }), h('p', { text: rel.body })),
        h('p', { class: 'small-note', text: lt.note + (L.approx ? ' ' + lt.approx : '') }),
        h('button', { type: 'button', class: 'linkbtn', onclick: function () { setG(null); sel = null; draw(); }, text: tr('성별 다시 고르기', 'Choose gender again') }),
      ]);
    }
    draw();
    return box;
  }

  var luckGender = null; // 대운 칸에서 고른 성별 ('m' | 'f'). 저장하지 않는다

  // ---------- 달력 ----------
  // 달마다 날짜와 그날의 일진을 보여 주고, 누른 날의 운세를 아래에 보여 준다. 일진은 그날 낮 12시로 구한다.
  // 좋은 날과 나쁜 날을 가르지 않는다. 색은 그날 천간의 오행일 뿐이다. 글과 고르는 규칙은 fortune.js (앱과 같음).
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var calFind = null; // 길일 찾기에서 고른 관계 (same, output, wealth, power, resource)
  var calState = null; // { y, m, d } 보고 있는 달과 고른 날. 페이지를 다시 그려도 남는다
  function calendarCard(r) {
    var box = h('div', { class: 'card cal' });
    function draw() { keepFocus(box, drawNow); }
    function drawNow() {
      var t = new Date(), c = calState;
      if (!c) c = calState = { y: t.getFullYear(), m: t.getMonth() + 1, d: t.getDate() };
      var isNow = c.y === t.getFullYear() && c.m === t.getMonth() + 1;
      var days = new Date(c.y, c.m, 0).getDate(), lead = new Date(c.y, c.m - 1, 1).getDay();
      function move(n) {
        var y = c.y, m = c.m + n;
        if (m < 1) { m = 12; y--; } else if (m > 12) { m = 1; y++; }
        if (y < S.MIN_YEAR || y > S.MAX_YEAR) return;
        calState = { y: y, m: m, d: y === t.getFullYear() && m === t.getMonth() + 1 ? t.getDate() : null }; draw();
      }
      function dateText(day) {
        var w = new Date(c.y, c.m - 1, day).getDay();
        return lang() === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][w] + ', ' + MONTHS[c.m - 1] + ' ' + day : c.m + '월 ' + day + '일 ' + '일월화수목금토'.charAt(w) + '요일';
      }
      var cells = [], hits = [], i, fi = fillInfo(r);
      for (i = 0; i < lead; i++) cells.push(h('span', { 'aria-hidden': 'true' }));
      for (i = 1; i <= days; i++) (function (day) {
        var at = F.at(S, new Date(c.y, c.m - 1, day, 12, 0));
        if (!at) { cells.push(h('span', { class: 'off', text: String(day) })); return; }
        var e = S.STEM_ELEMENT[at.day.s], today = isNow && day === t.getDate();
        // 길일 찾기: 고른 일과 어울리는 관계의 날만 또렷하게 둔다
        var fillDay = !!fi && e === fi.e;
        var hit = calFind && S.relation(S.STEM_ELEMENT[r.dayMaster], e) === calFind;
        if (hit) hits.push(day);
        cells.push(h('button', { type: 'button', class: EL[e] + (today ? ' now' : '') + (fillDay ? ' fill' : '') + (calFind && !hit ? ' dim' : ''), 'aria-pressed': c.d === day ? 'true' : 'false',
          'aria-label': dateText(day) + ' ' + pillarName(at.day) + (today ? tr(' (오늘)', ' (today)') : '') + (fillDay ? ' (채움 날)' : ''),
          onclick: function () { calState.d = day; draw(); } },
          h('span', { text: String(day) }), h('i', { lang: 'zh-Hant', 'aria-hidden': 'true', text: S.STEMS[at.day.s] + S.BRANCHES[at.day.b] }), fillDay ? h('b', { class: 'filldot', 'aria-hidden': 'true' }) : null));
      })(i);
      var detail;
      if (c.d) {
        var at = F.at(S, new Date(c.y, c.m - 1, c.d, 12, 0)), d = F.daily(S, r.dayMaster, at, lang());
        var today = isNow && c.d === t.getDate();
        // 운세 글의 첫 줄은 "오늘은 …"으로 시작하므로, 다른 날에는 "이날은 …"으로 바꾼다
        var mood = today ? d.mood : d.mood.replace(/^오늘은/, '이날은').replace(/^Today is/, 'This is');
        detail = h('div', { class: 'calday ' + EL[d.element], 'data-say': '' },
          h('span', { class: 'badge ' + EL[d.element], text: dateText(c.d) + ' · ' + S.STEMS[d.pillar.s] + S.BRANCHES[d.pillar.b] + ' ' + pillarName(d.pillar) + tr('일', ' day') + (today ? tr(' · 오늘', ' · today') : '') }),
          h('h3', { text: d.title }), h('p', { text: mood + ' ' + d.body }), fillDayNote(r, at, today), luckLine(r, c.y, c.m, c.d, today));
      } else detail = h('div', { class: 'calday', 'data-say': '' }, h('p', { text: tr('날짜를 누르면 그날의 운세를 읽어 주마.', 'Tap a date to read that day.') }));
      clear(box);
      add(box, [
        h('div', { class: 'calwrap' },
          h('div', {},
            h('div', { class: 'calnav' },
              h('button', { type: 'button', 'aria-label': tr('앞 달', 'Previous month'), onclick: function () { move(-1); }, text: '‹' }),
              h('b', { text: tr(c.y + '년 ' + c.m + '월', MONTHS[c.m - 1] + ' ' + c.y) }),
              h('button', { type: 'button', 'aria-label': tr('다음 달', 'Next month'), onclick: function () { move(1); }, text: '›' })),
            h('div', { class: 'calfind' },
              h('b', { text: tr('나의 길일 찾기', 'Find my days') }),
              h('p', { text: tr('하려는 일을 고르면 그 일과 어울리는 날만 또렷하게 보인단다.', 'Pick what you plan to do, and the days that suit it stay bright.') }),
              h('div', { class: 'calpick' }, F.texts[lang() === 'en' ? 'en' : 'ko'].purposes.map(function (x) {
                return h('button', { type: 'button', 'aria-pressed': calFind === x.rel ? 'true' : 'false', onclick: function () { calFind = calFind === x.rel ? null : x.rel; draw(); }, text: x.label });
              }))),
            h('div', { class: 'calgrid head', 'aria-hidden': 'true' }, (lang() === 'en' ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['일', '월', '화', '수', '목', '금', '토']).map(function (w) { return h('span', { text: w }); })),
            h('div', { class: 'calgrid' }, cells),
            h('div', { class: 'callegend' }, [0, 1, 2, 3, 4].map(function (e) { return h('span', { class: 'chip ' + EL[e], text: N().elementHan[e] + ' ' + N().elementSound[e] }); })),
            fillLegend(fi),
            calFind ? h('div', { class: 'calhits' },
              h('b', { text: tr('이달의 어울리는 날', 'Days that suit it this month') }),
              h('div', {}, hits.map(function (day) { return h('button', { type: 'button', onclick: function () { calState.d = day; draw(); }, text: tr(day + '일', String(day)) }); })),
              h('p', { text: tr('길일이라고 무조건 좋은 날은 아니란다. 네 일간과 그날 천간의 관계가 하려는 일과 어울리는 날이라는 뜻이지. 중요한 날짜는 네 사정에 맞게 정하렴.', 'A "good day" here does not mean a lucky day. It means the day\'s stem relates to your day master in a way that suits what you plan to do. Choose important dates to fit your circumstances.') })) : null,
            isNow ? null : h('button', { type: 'button', class: 'linkbtn', style: 'margin-top:10px', onclick: function () { calState = null; draw(); }, text: tr('이번 달로', 'Back to this month') })),
          detail),
        h('p', { class: 'small-note', text: tr('글자 색은 그날 천간의 오행이란다. 좋은 날과 나쁜 날을 가르는 달력이 아니라, 그날의 분위기를 미리 보는 참고용이지.', 'Colours show the element of each day\'s stem. This calendar does not mark good or bad days. It is a preview of each day\'s mood, for reference.') }),
      ]);
    }
    draw();
    return box;
  }

  // ---------- 그림으로 저장 ----------
  // 그림은 이 브라우저 안에서 그린다. 생년월일은 그림에 넣지 않는다.
  var EL_COLOR = [['#2f6b4a', '#e3ecdf'], ['#b04a33', '#f5e4db'], ['#94722a', '#f1e7cb'], ['#6b675f', '#e9e4da'], ['#2f5a78', '#dfe8ec']];
  var IMG_W = 1080, IMG_H = 1350;
  var IMG_STYLE = { weight: '700', family: '"Noto Serif KR","Nanum Myeongjo","AppleMyungjo","Batang",serif', card: '#fbf8f2' }; // 큰 글자의 굵기와 글꼴, 칸의 바탕색.
  function stemLabel(s) { return S.STEMS[s] + N().elementHan[S.STEM_ELEMENT[s]] + ' ' + stemName(s); }
  function canvasBase(topColor) {
    var c = doc.createElement('canvas'); c.width = IMG_W; c.height = IMG_H;
    var x = c.getContext('2d');
    var sans = '"Pretendard","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif';
    var g = x.createLinearGradient(0, 0, 0, IMG_H); g.addColorStop(0, topColor); g.addColorStop(0.62, '#f4efe6');
    x.fillStyle = g; x.fillRect(0, 0, IMG_W, IMG_H);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    function rr(px, py, w, hh, rad, fill) { x.beginPath(); x.moveTo(px + rad, py); x.arcTo(px + w, py, px + w, py + hh, rad); x.arcTo(px + w, py + hh, px, py + hh, rad); x.arcTo(px, py + hh, px, py, rad); x.arcTo(px, py, px + w, py, rad); x.closePath(); x.fillStyle = fill; x.fill(); }
    function pill(text, cx, cy, font, bg, fg, padX, hh) { x.font = font; var w = x.measureText(text).width + padX * 2; rr(cx - w / 2, cy - hh / 2, w, hh, hh / 2, bg); x.fillStyle = fg; x.fillText(text, cx, cy + 2); }
    // 한 줄에 맞을 때까지 글자를 줄인다
    function big(size) { return IMG_STYLE.weight + ' ' + size + 'px ' + (IMG_STYLE.family || sans); }
    function fit(text, size, min, maxW) { x.font = big(size); while (x.measureText(text).width > maxW && size > min) { size -= 2; x.font = big(size); } }
    function footer() {
      x.font = '700 34px ' + sans; x.fillStyle = '#7a756b';
      x.fillText(tr('여덟 글자 · Eight Letters', 'Eight Letters · 여덟 글자'), IMG_W / 2, IMG_H - 110);
      x.font = '500 28px ' + sans; x.fillText(tr('재미와 참고를 위한 풀이입니다', 'For fun and reference'), IMG_W / 2, IMG_H - 62);
    }
    return { c: c, x: x, sans: sans, big: big, rr: rr, pill: pill, fit: fit, footer: footer };
  }
  function drawCard(r) {
    var W = IMG_W, e = S.STEM_ELEMENT[r.dayMaster], col = EL_COLOR[e], dm = T.dayMasters[lang()][r.dayMaster];
    var k = canvasBase(col[1]), x = k.x, sans = k.sans, top = 110;
    x.font = k.big(300); x.fillStyle = col[0]; x.fillText(S.STEMS[r.dayMaster], W / 2, top + 210);
    k.pill(tr('일간 · ', 'Day master · ') + stemLabel(r.dayMaster), W / 2, top + 420, '800 38px ' + sans, IMG_STYLE.card, col[0], 34, 70);
    k.fit(dm.title, 64, 46, W - 160);
    x.fillStyle = '#1f2a24'; x.fillText(dm.title, W / 2, top + 530);
    var cy = top + 640;
    x.font = '700 36px ' + sans;
    var ws = dm.strengths.map(function (s) { return x.measureText(s).width + 56; }), total = ws.reduce(function (a, b) { return a + b; }, 0) + 20 * (ws.length - 1), sx = (W - total) / 2;
    dm.strengths.forEach(function (s, i) { k.rr(sx, cy - 32, ws[i], 64, 32, IMG_STYLE.card); x.fillStyle = '#1f2a24'; x.fillText(s, sx + ws[i] / 2, cy + 2); sx += ws[i] + 20; });
    var bw = 190, gap = 28, px = (W - (bw * 4 + gap * 3)) / 2, py = cy + 90;
    k.rr(px - 36, py - 30, bw * 4 + gap * 3 + 72, 400, 40, IMG_STYLE.card);
    ['hour', 'day', 'month', 'year'].forEach(function (key, i) {
      var pl = r.pillars[key], bx = px + i * (bw + gap);
      x.font = '700 30px ' + sans; x.fillStyle = '#7a756b'; x.fillText(N().pillars[key] + (key === 'day' ? tr(' · 나', ' · me') : ''), bx + bw / 2, py + 10);
      [pl ? [S.STEMS[pl.s], S.STEM_ELEMENT[pl.s]] : null, pl ? [S.BRANCHES[pl.b], S.BRANCH_ELEMENT[pl.b]] : null].forEach(function (ch, j) {
        var by = py + 50 + j * 150;
        k.rr(bx + 15, by, bw - 30, 136, 28, ch ? EL_COLOR[ch[1]][1] : '#e9e2d3');
        x.font = k.big(92); x.fillStyle = ch ? EL_COLOR[ch[1]][0] : '#7a756b'; x.fillText(ch ? ch[0] : '?', bx + bw / 2, by + 72);
      });
    });
    k.footer();
    return k.c;
  }
  function drawMatch(a, b, title, body) {
    var W = IMG_W, ea = S.STEM_ELEMENT[a.dayMaster], eb = S.STEM_ELEMENT[b.dayMaster];
    var k = canvasBase(EL_COLOR[ea][1]), x = k.x, sans = k.sans;
    [[a, ea, W / 2 - 250, tr('본인', 'First person')], [b, eb, W / 2 + 250, tr('상대방', 'Second person')]].forEach(function (p) {
      x.font = '700 32px ' + sans; x.fillStyle = '#7a756b'; x.fillText(p[3], p[2], 130);
      k.rr(p[2] - 150, 180, 300, 300, 56, IMG_STYLE.card);
      x.font = k.big(210); x.fillStyle = EL_COLOR[p[1]][0]; x.fillText(S.STEMS[p[0].dayMaster], p[2], 338);
      k.pill(stemLabel(p[0].dayMaster), p[2], 540, '800 32px ' + sans, IMG_STYLE.card, EL_COLOR[p[1]][0], 28, 60);
    });
    x.font = '800 90px ' + sans; x.fillStyle = '#7a756b'; x.fillText('×', W / 2, 330);
    k.fit(title, 60, 40, W - 160);
    x.fillStyle = '#1f2a24'; x.fillText(title, W / 2, 690);
    // 풀이 글: 낱말 단위로 줄을 나눈다
    x.font = '500 38px ' + sans; x.fillStyle = '#4d5149';
    var lines = [], line = '';
    body.split(' ').forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (x.measureText(t).width > W - 220 && line) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    if (lines.length > 7) { lines = lines.slice(0, 7); lines[6] = lines[6].replace(/[\s.,]*$/, '') + '…'; }
    lines.forEach(function (l, i) { x.fillText(l, W / 2, 790 + i * 60); });
    k.footer();
    return k.c;
  }
  // "그림으로 저장" 단추와, 누르면 그 아래에 펼쳐지는 미리보기
  function imageSaver(draw, altText) {
    var wrap = h('div', { class: 'imgsave' }), panel = null;
    var btn = h('button', { class: 'btn ghost small inline', type: 'button', 'aria-expanded': 'false', text: tr('그림으로 저장', 'Save as image'), onclick: toggle });
    wrap.appendChild(btn);
    function close() { if (panel) { wrap.removeChild(panel); panel = null; btn.focus(); } btn.setAttribute('aria-expanded', 'false'); }
    function toggle() {
      if (panel) { close(); return; }
      var canvas = draw();
      function blob(cb) { canvas.toBlob(function (bl) { if (bl) cb(bl); }, 'image/png'); }
      function save() {
        blob(function (bl) {
          var url = URL.createObjectURL(bl), a = h('a', { href: url, download: 'eight-letters.png' });
          doc.body.appendChild(a); a.click(); doc.body.removeChild(a); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        });
      }
      function share() {
        blob(function (bl) {
          navigator.share({ files: [new File([bl], 'eight-letters.png', { type: 'image/png' })], title: tr('여덟 글자', 'Eight Letters') }).catch(function () { /* 취소하면 아무것도 하지 않는다 */ });
        });
      }
      var canShare = false;
      try { canShare = !!(navigator.canShare && window.File && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] })); } catch (e) { canShare = false; }
      panel = h('div', { class: 'card imgcard' },
        h('img', { alt: altText, src: canvas.toDataURL('image/png') }),
        h('p', { class: 'small-note', text: tr('그림에 생년월일은 들어가지 않습니다. 다만 여덟 글자로 태어난 때를 어느 정도 짐작할 수 있으니, 다른 사람의 사주는 그 사람에게 물어보고 공유해 주세요.', 'The image does not include the date of birth. The eight letters can still hint at when someone was born, so ask before sharing another person\'s chart.') }),
        h('div', { class: 'imgbtns' },
          h('button', { type: 'button', class: 'btn small inline', onclick: save, text: tr('기기에 저장', 'Save to device') }),
          canShare ? h('button', { type: 'button', class: 'btn ghost small inline', onclick: share, text: tr('공유', 'Share') }) : null,
          h('button', { type: 'button', class: 'btn ghost small inline', onclick: close, text: tr('닫기', 'Close') })));
      wrap.appendChild(panel); btn.setAttribute('aria-expanded', 'true');
      if (panel.scrollIntoView) panel.scrollIntoView({ block: 'nearest' });
    }
    return wrap;
  }

  // ---------- 홈: 내 사주 ----------
  var KEY = 'eight-me';
  function initHome() {
    var form = $('me-form'), box = $('result'), current = null;
    setupFields('me');
    var remember = rememberBox(form, 'eight-site-form-index', function () { return current; });
    function render() {
      refreshErr('me');
      if (!current) { box.hidden = true; clear(box); return; }
      var r = S.compute(current);
      if (!r.ok) { box.hidden = true; return; }
      clear(box);
      add(box, [
        h('div', { class: 'sec-title' }, h('h2', { text: tr('내 사주', 'My chart') }),
          h('button', { class: 'linkbtn', type: 'button', text: tr('지우기', 'Clear'), onclick: reset })),
        h('p', { class: 'meta', text: dateLine(r) }),
        pillarsCard(r), notesFor(r),
        imageSaver(function () { return drawCard(r); }, tr('사주 카드 미리보기', 'Chart card preview')),
        grannyReading(r) || [
          h('div', { class: 'grid2' }, personCard(r, true), elementsCard(r)),
          h('div', { class: 'grid2' }, yearCard(r), yearCard(r, true)),
        ],
        h('div', { class: 'sec-title' }, h('h2', { text: tr('대운', 'Ten-year cycles') })),
        luckCard(r, function () { return luckGender; }, function (g) { luckGender = g; }),
        h('div', { class: 'sec-title' }, h('h2', { text: tr('달력', 'Calendar') })),
        calendarCard(r),
        h('div', {},
          h('div', { class: 'card' },
            h('span', { class: 'badge', text: tr('궁합', 'Match') }),
            h('h3', { text: tr('두 사람의 여덟 글자', 'The eight letters of two people') }),
            h('p', { text: tr('상대의 생일을 넣으면 어울림을 풀이해 드려요.', 'Enter another birthday to read how you fit together.') }),
            h('a', { class: 'btn ghost small inline', style: 'margin-top:14px', href: 'match.html', text: tr('궁합 보기', 'See the match') }))),
        h('p', { class: 'small-note', text: tr('풀이는 재미와 참고를 위한 것입니다.', 'Readings are for fun and reference.') + ' ' }, h('a', { href: 'about.html#method', style: 'text-decoration:underline', text: tr('계산 방식 보기', 'How it is calculated') })),
      ]);
      box.hidden = false;
    }
    function reset() {
      luckGender = null; calFind = null; calState = null;
      current = null; store('session', KEY, null); form.reset(); remember.forget(); setupFields('me'); showErr('me', null); render();
      $('me-y').focus();
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var c = computeFrom('me');
      if (!c) { box.hidden = true; return; }
      current = c.input; store('session', KEY, JSON.stringify(current));
      remember.save();
      render();
      box.scrollIntoView({ block: 'start' }); focusHead(box);
    });
    try {
      var saved = JSON.parse(store('session', KEY) || 'null');
      if (saved && S.compute(saved).ok) { current = saved; fillFields('me', saved); setupFields('me'); }
      else if (remember.saved && S.compute(remember.saved).ok) { fillFields('me', remember.saved); setupFields('me'); } // 기억해 둔 생일은 칸만 채우고 풀이는 누를 때 보여 준다
    } catch (e) { /* 저장된 값이 깨졌으면 무시 */ }
    rerender.push(render);
    render();
    loadVideos(function (list) {
      var live = list.filter(function (v) { return v.youtubeId; }).slice(0, 3);
      var el = $('home-videos');
      function draw() {
        clear(el);
        if (!live.length) { el.hidden = true; return; }
        add(el, [h('div', { class: 'sec-title' }, h('h2', { text: tr('일간 영상', 'Day master videos') }), h('a', { class: 'more', href: 'videos.html', text: tr('모두 보기 →', 'See all →') })),
          h('div', { class: 'vrow' }, live.map(videoCard))]);
        el.hidden = false;
      }
      rerender.push(draw); draw();
    });
  }

  // ---------- 궁합 ----------
  function initMatch() {
    var form = $('match-form'), box = $('match-result'), cur = null;
    setupFields('a'); setupFields('b');
    var remember = rememberBox(form, 'eight-site-form-match', function () { return cur; });
    try { // 기억해 둔 두 사람의 생일이 있으면 그것을, 없으면 홈에서 넣은 내 생일을 본인 칸에 미리 채운다
      var kept = remember.saved, saved = JSON.parse(store('session', KEY) || 'null');
      if (kept && kept.a && kept.b && S.compute(kept.a).ok && S.compute(kept.b).ok) {
        fillFields('a', kept.a); setupFields('a'); fillFields('b', kept.b); setupFields('b');
      } else if (saved && S.compute(saved).ok) { fillFields('a', saved); setupFields('a'); }
    } catch (e) { /* 무시 */ }
    function who(r, label) {
      var p = r.pillars.day, n = N();
      return h('div', { class: 'who' }, h('small', { text: label }),
        charBox(S.STEMS[p.s], n.stems[p.s], S.STEM_ELEMENT[p.s]),
        h('b', { text: stemName(p.s) }));
    }
    function render() {
      refreshErr('a'); refreshErr('b');
      if (!cur) { box.hidden = true; clear(box); return; }
      var a = S.compute(cur.a), b = S.compute(cur.b);
      if (!a.ok || !b.ok) { box.hidden = true; return; }
      var mt = T.matchTexts[lang()];
      var key = S.stemsCombine(a.dayMaster, b.dayMaster) ? 'combine' : S.relation(S.STEM_ELEMENT[a.dayMaster], S.STEM_ELEMENT[b.dayMaster]);
      var A = tr('본인', 'the first person'), B = tr('상대방', 'the second person');
      // {A}, {B} 를 사람 이름으로 바꾼다. 문장 맨 앞에 오면 영어에서는 대문자로 시작한다.
      // swap 이 참이면 {A} 자리에 상대방, {B} 자리에 본인을 넣는다 (오행 글에서 가진 쪽과 없는 쪽이 바뀔 때).
      function fill(s, swap) {
        return s.replace(/\{([AB])\}/g, function (m, ph, at) {
          var w = (ph === 'A') !== !!swap ? A : B;
          return at === 0 || /[.!?]["”]?\s+$/.test(s.slice(0, at)) ? w.charAt(0).toUpperCase() + w.slice(1) : w; // 따옴표로 끝난 문장 뒤도 문장의 시작이다
        });
      }
      // 긴 풀이: 일간 관계에 더해 관계 속의 모습, 말, 다툼, 함께 할 일, 음양, 오행, 일지, 띠를 차례로 보여 준다.
      var mm = T.matchMore[lang()], rel = mm.rel[key], da = a.pillars.day, db = b.pillars.day;
      var fills = [];
      for (var e = 0; e < 5; e++) {
        if (a.elements[e] >= 2 && b.elements[e] === 0) fills.push(fill(mm.fill[e], false));
        if (b.elements[e] >= 2 && a.elements[e] === 0) fills.push(fill(mm.fill[e], true));
      }
      if (!fills.length) fills = [mm.fillNone];
      // 풀이가 길어서 맨 위에 목차를 둔다. 누르면 그 제목으로 내려간다 (주소는 바꾸지 않는다).
      var jumps = [];
      function headEl(head, full) {
        var el = h('h4', { id: 'mr-' + jumps.length, tabindex: '-1', text: full || head });
        jumps.push(h('li', {}, h('button', { type: 'button', class: 'jump', text: head, onclick: function () {
          var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          try { el.focus({ preventScroll: true }); } catch (e) { /* 오래된 브라우저 */ }
          el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
        } })));
        return el;
      }
      function sec(head, paras, full) { return [headEl(head, full)].concat(paras.map(function (p) { return h('p', { text: p }); })); }
      var jumpNav = h('nav', { class: 'jumps', 'aria-label': tr('풀이 목차', 'Sections') });
      var more = h('div', { class: 'more-read' },
        jumpNav,
        headEl(mm.heads.love),
        h('p', {}, h('b', { text: tr('본인', 'First person') + ' · ' + stemName(da.s) + ' ' }), mm.love[da.s]),
        h('p', {}, h('b', { text: tr('상대방', 'Second person') + ' · ' + stemName(db.s) + ' ' }), mm.love[db.s]),
        sec(mm.heads.talk, [fill(rel.talk)]),
        sec(mm.heads.clash, [fill(rel.clash)]),
        sec(mm.heads.together, [fill(rel.together)]),
        sec(mm.heads.care, [fill(rel.care)]),
        sec(mm.heads.yy, [da.s % 2 === db.s % 2 ? mm.yy.same : mm.yy.diff]),
        sec(mm.heads.fill, fills.slice(0, 2)),
        sec(mm.heads.day, [mm.day.intro + ' ' + mm.day[S.branchRelation(da.b, db.b)]], mm.heads.day + ' · ' + S.BRANCHES[da.b] + ' × ' + S.BRANCHES[db.b]),
        sec(mm.heads.year, [mm.year.intro + ' ' + mm.year[S.branchRelation(a.pillars.year.b, b.pillars.year.b)]], mm.heads.year + ' · ' + S.BRANCHES[a.pillars.year.b] + ' × ' + S.BRANCHES[b.pillars.year.b]),
        sec(mm.heads.last, [fill(rel.last)]));
      jumpNav.appendChild(h('ul', {}, jumps));
      clear(box);
      add(box, [
        h('div', { class: 'sec-title' }, h('h2', { text: tr('두 사람의 궁합', 'How you fit together') })),
        h('div', { class: 'card' },
          h('div', { class: 'pair' }, who(a, tr('본인', 'First person')), h('span', { class: 'amp', 'aria-hidden': 'true', text: '×' }), who(b, tr('상대방', 'Second person'))),
          h('h3', { style: 'margin-top:18px;text-align:center', text: fill(mt[key].title) }),
          h('p', { style: 'max-width:560px;margin-inline:auto', text: fill(mt[key].body) }),
          h('dl', { class: 'more-fit' },
            h('dt', { text: tr('잘 맞는 점', 'Where you fit') }), h('dd', { text: fill(mt[key].good) }),
            h('dt', { text: tr('함께 해 보기', 'Try together') }), h('dd', { text: fill(mt[key].try) })),
          more,
          h('p', { class: 'small-note', style: 'text-align:center', text: mm.note })),
        imageSaver(function () { return drawMatch(a, b, fill(mt[key].title), fill(mt[key].body)); }, tr('궁합 카드 미리보기', 'Match card preview')),
        h('div', { class: 'grid2' }, personCard(a, false), personCard(b, false)),
        (function () { var na = notesFor(a, tr('본인', 'First person')), nb = notesFor(b, tr('상대방', 'Second person')); return na || nb ? h('div', {}, na, nb) : null; })(),
      ]);
      box.hidden = false;
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var a = computeFrom('a'), b = computeFrom('b');
      if (!a || !b) { cur = null; render(); return; }
      cur = { a: a.input, b: b.input };
      remember.save();
      render();
      box.scrollIntoView({ block: 'start' }); focusHead(box);
    });
    rerender.push(render);
  }

  // ---------- 영상 ----------
  function loadVideos(cb) {
    if (!window.fetch) return cb([]);
    fetch('videos.json').then(function (r) { return r.ok ? r.json() : []; }).then(function (l) { cb(Array.isArray(l) ? l : []); }).catch(function () { cb([]); });
  }
  function videoCard(v) {
    var s = v.stem, e = S.STEM_ELEMENT[s];
    var title = lang() === 'en' ? 'What ' + stemName(s) + ' is like' : stemName(s) + (hasBatchim(stemName(s)) ? '은' : '는') + ' 이런 사람';
    var ok = /^[\w-]{6,20}$/.test(v.youtubeId || '');
    var thumb = h('span', { class: 'thumb ' + EL[e], lang: 'zh-Hant', text: S.STEMS[s] });
    var meta = ok ? tr('AI 영상 · 눌러서 보기', 'AI video · tap to play') : tr('공개 예정', 'Coming soon');
    if (!ok) return h('div', { class: 'v coming' }, thumb, h('b', { text: title }), h('small', { text: meta }));
    return h('button', { class: 'v', type: 'button', onclick: function () {
      clear(thumb);
      thumb.appendChild(h('iframe', { src: 'https://www.youtube-nocookie.com/embed/' + v.youtubeId + '?autoplay=1&rel=0', title: title, allow: 'autoplay; encrypted-media; picture-in-picture', allowfullscreen: true }));
    } }, thumb, h('b', { text: title }), h('small', { text: meta }));
  }
  function hasBatchim(word) {
    var c = word.charCodeAt(word.length - 1);
    return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0;
  }
  function initVideos() {
    loadVideos(function (list) {
      var grid = $('vgrid');
      function draw() {
        clear(grid);
        if (!list.length) { grid.appendChild(h('p', { class: 'empty', text: tr('영상을 준비하고 있어요.', 'Videos are on the way.') })); return; }
        add(grid, list.map(videoCard));
      }
      rerender.push(draw); draw();
    });
  }

  if (page === 'home') initHome();
  else if (page === 'match') initMatch();
  else if (page === 'videos') initVideos();
})();
