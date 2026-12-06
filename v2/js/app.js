// 여덟 글자 — 화면 동작. 계산은 saju.js, 풀이 글은 texts.js 에 있다.
// 입력한 생일은 서버로 보내지 않고 주소에도 넣지 않는다. 탭을 닫으면 지워지는 sessionStorage 에만 둔다.
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var S = window.Saju, T = window.SajuTexts;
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
    };
  }
  function fillFields(id, v) {
    var r = doc.querySelector('input[name="' + id + '-cal"][value="' + (v.calendar === 'lunar' ? 'lunar' : 'solar') + '"]');
    if (r) r.checked = true;
    $(id + '-y').value = v.year; $(id + '-m').value = v.month; $(id + '-d').value = v.day;
    $(id + '-leap').checked = !!v.leap; $(id + '-unknown').checked = !!v.unknownTime;
    $(id + '-t').value = v.unknownTime ? '' : ('0' + v.hour).slice(-2) + ':' + ('0' + v.minute).slice(-2);
  }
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
    if (r.notes.unknownTime) out.push(tr('태어난 시간을 몰라 시주를 비워 두었습니다. 여섯 글자로 풀이합니다.', 'The hour pillar is left empty because the time of birth is unknown. The reading uses six letters.'));
    if (b === 'very-near') out.push(tr('절기가 바뀌는 시각에서 1시간 안에 태어났습니다. 계산 오차 범위 안이라 월주(또는 연주)가 바로 앞이나 뒤의 것일 수 있습니다.', 'You were born within an hour of a solar term. That is within the margin of error, so your month (or year) pillar could be the one just before or after.'));
    if (b === 'near') out.push(tr('절기가 바뀌는 날 근처에 태어났습니다. 한국 시간으로 계산했으니, 한국 밖에서 태어났다면 월주(또는 연주)가 다를 수 있습니다.', 'You were born close to a solar term. The chart assumes Korea Standard Time, so if you were born outside Korea your month (or year) pillar may differ.'));
    if (b === 'unknown-time') out.push(tr('절기가 바뀌는 날에 태어났습니다. 태어난 시간에 따라 월주(또는 연주)가 달라질 수 있어, 낮 12시를 기준으로 계산했습니다.', 'You were born on the day a solar term begins. Your month (or year) pillar depends on the time of birth; noon was assumed.'));
    if (r.notes.lateNight) out.push(tr('밤 11시대에 태어났습니다. 일주는 그날 것을 쓰고 시주는 자시(子時)로 계산했습니다. 다음 날로 넘겨 보는 방식도 있습니다.', 'You were born between 11 p.m. and midnight. The day pillar stays that day and the hour is counted as Ja (子). Some schools move it to the next day instead.'));
    return out.length ? h('div', { class: 'notes' }, out.map(function (t) { return h('p', { class: 'note', text: (who ? who + ': ' : '') + t }); })) : null;
  }
  function elementsCard(r) {
    var et = T.elementTexts[lang()], max = Math.max.apply(null, r.elements);
    var lines = [];
    r.elements.forEach(function (n, i) { if (n >= 3) lines.push(et.many[i]); });
    var missing = false;
    r.elements.forEach(function (n, i) { if (n === 0) { lines.push(et.none[i]); missing = true; } });
    if (!lines.length) lines.push(et.balanced);
    return h('div', { class: 'card' },
      h('h3', { text: tr('오행', 'Five elements') }),
      h('ul', { class: 'bars' }, r.elements.map(function (n, i) {
        return h('li', { class: EL[i] }, h('span', { class: 'dot' }), h('span', { text: elementLabel(i) }),
          h('span', { class: 'bar' }, h('span', { class: 'fill', style: 'width:' + (max ? Math.round(n / Math.max(max, 4) * 100) : 0) + '%' })), h('b', { text: String(n) }));
      })),
      lines.map(function (t) { return h('p', { text: t }); }),
      missing ? h('p', { class: 'small-note', text: et.missingNote }) : null,
      r.notes.unknownTime ? h('p', { class: 'small-note', text: tr('태어난 시간을 몰라 여섯 글자만 셌습니다. 시주를 알면 수가 달라질 수 있습니다.', 'Only six letters are counted because the time of birth is unknown. The numbers may change once the hour pillar is known.') }) : null);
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
  function yearCard(r) {
    var now = S.yearAt(new Date()), ye = S.STEM_ELEMENT[now.s], me = S.STEM_ELEMENT[r.dayMaster];
    var yt = T.yearTexts[lang()], rel = yt.relation[S.relation(me, ye)];
    var label = lang() === 'en'
      ? now.sajuYear + ' · ' + S.STEMS[now.s] + S.BRANCHES[now.b] + ' · ' + N().elements[ye] + ' ' + N().animals[now.b] + ' year'
      : now.sajuYear + ' · ' + S.STEMS[now.s] + S.BRANCHES[now.b] + ' ' + N().stems[now.s] + N().branches[now.b] + '년';
    return h('div', { class: 'card' },
      h('span', { class: 'badge ' + EL[ye], text: label }),
      h('h3', { text: rel.title }),
      h('p', { text: yt.mood[ye] }),
      h('p', { text: rel.body }),
      h('p', { class: 'small-note', text: tr('사주에서 해는 입춘(2월 4일 무렵)에 바뀝니다.', 'In Saju the year changes at Ipchun, around 4 February.') }));
  }

  // ---------- 홈: 내 사주 ----------
  var KEY = 'eight-me';
  function initHome() {
    var form = $('me-form'), box = $('result'), current = null;
    setupFields('me');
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
        h('div', { class: 'grid2' }, personCard(r, true), elementsCard(r)),
        h('div', { class: 'grid2' }, yearCard(r),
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
      current = null; store('session', KEY, null); form.reset(); setupFields('me'); showErr('me', null); render();
      $('me-y').focus();
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var c = computeFrom('me');
      if (!c) { box.hidden = true; return; }
      current = c.input; store('session', KEY, JSON.stringify(current));
      render();
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    try {
      var saved = JSON.parse(store('session', KEY) || 'null');
      if (saved && S.compute(saved).ok) { current = saved; fillFields('me', saved); setupFields('me'); }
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
    try { // 홈에서 넣은 내 생일이 있으면 첫째 사람 칸에 미리 채운다
      var saved = JSON.parse(store('session', KEY) || 'null');
      if (saved && S.compute(saved).ok) { fillFields('a', saved); setupFields('a'); }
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
      var A = tr('첫째 사람', 'the first person'), B = tr('둘째 사람', 'the second person');
      // {A}, {B} 를 사람 이름으로 바꾼다. 문장 맨 앞에 오면 영어에서는 대문자로 시작한다.
      function fill(s) {
        return s.replace(/(^|[.!?]\s+)?\{([AB])\}/g, function (m, pre, ph) {
          var w = ph === 'A' ? A : B;
          return pre === undefined ? w : pre + w.charAt(0).toUpperCase() + w.slice(1);
        });
      }
      clear(box);
      add(box, [
        h('div', { class: 'sec-title' }, h('h2', { text: tr('두 사람의 궁합', 'How you fit together') })),
        h('div', { class: 'card' },
          h('div', { class: 'pair' }, who(a, tr('첫째 사람', 'First person')), h('span', { class: 'amp', 'aria-hidden': 'true', text: '×' }), who(b, tr('둘째 사람', 'Second person'))),
          h('h3', { style: 'margin-top:18px;text-align:center', text: fill(mt[key].title) }),
          h('p', { style: 'max-width:560px;margin-inline:auto', text: fill(mt[key].body) }),
          h('p', { class: 'small-note', style: 'text-align:center', text: mt.note })),
        h('div', { class: 'grid2' }, personCard(a, false), personCard(b, false)),
        (function () { var na = notesFor(a, tr('첫째 사람', 'First person')), nb = notesFor(b, tr('둘째 사람', 'Second person')); return na || nb ? h('div', {}, na, nb) : null; })(),
      ]);
      box.hidden = false;
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var a = computeFrom('a'), b = computeFrom('b');
      if (!a || !b) { cur = null; render(); return; }
      cur = { a: a.input, b: b.input };
      render();
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
