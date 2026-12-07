/* 여덟 글자: 오늘의 운세와 이달의 운세 (글과 고르는 규칙)
   - 사이트(달력)와 앱(오늘, 달력)이 함께 쓴다. 원본은 사이트 쪽이고, 앱은 scripts/sync-shared.js 로 복사해 쓴다.
   - 계산은 saju.js 를 쓴다. 이 파일은 "지금의 일진·월주"를 구하고 글을 고르기만 한다.
   - 글은 내 일간의 오행과 그날(그달) 천간의 오행 관계 5가지로 고른다. 올해 운세와 같은 방식이다.
   - 오늘의 운세는 관계마다 글이 5개 있고, 날에 따라 돌려 쓴다. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SajuFortune = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var texts = {
    ko: {
      // 길일 찾기: 하려는 일과 어울리는 관계. 좋은 날, 나쁜 날을 가르는 것이 아니라 그날의 분위기와 일을 맞춰 보는 것이다.
      purposes: [
        { rel: 'same', label: '사람 만나 함께하기' },
        { rel: 'output', label: '꺼내 보이고 표현하기' },
        { rel: 'wealth', label: '정리하고 마무리하기' },
        { rel: 'power', label: '약속과 맡은 일 해내기' },
        { rel: 'resource', label: '배우고 쉬어 가기' },
      ],
      // 그날 오행의 분위기 한 줄 (나무, 불, 흙, 쇠, 물)
      dayMood: [
        '오늘은 목(木)의 날이라 뻗고 시작하는 분위기가 흐릅니다.',
        '오늘은 화(火)의 날이라 밝고 활기찬 분위기가 흐릅니다.',
        '오늘은 토(土)의 날이라 차분하고 든든한 분위기가 흐릅니다.',
        '오늘은 금(金)의 날이라 맺고 끊는 또렷한 분위기가 흐릅니다.',
        '오늘은 수(水)의 날이라 조용히 생각이 깊어지는 분위기가 흐릅니다.',
      ],
      daily: {
        same: [
          { title: '나와 닮은 기운이 드는 날', body: '내 기운과 같은 기운이 들어와 마음이 든든합니다. 뜻이 맞는 사람과 함께 움직이기 좋습니다. 내 생각만 밀기보다 한 번 물어보면 더 잘 풀립니다.' },
          { title: '내 속도로 가도 되는 날', body: '남에게 맞추느라 미뤄 둔 일을 내 방식대로 해 보기 좋습니다. 자신감이 붙는 날이니 작은 결정 하나를 스스로 내려 보세요.' },
          { title: '곁에 있는 사람이 힘이 되는 날', body: '친구나 동료와 나누는 이야기가 힘이 됩니다. 혼자 다 하려 하지 말고 나눠 들어도 괜찮습니다. 비교하는 마음만 살짝 내려놓으세요.' },
          { title: '내 기준을 다시 세우는 날', body: '무엇을 좋아하고 무엇이 싫은지 또렷해지는 날입니다. 하고 싶은 일과 하지 않을 일을 나눠 적어 보세요. 남과 견주지 않아도 내 길이 보입니다.' },
          { title: '함께 걸으면 멀리 가는 날', body: '비슷한 고민을 하는 사람을 만나기 쉽습니다. 먼저 안부를 물으면 이야기가 길어집니다. 서로 앞서려 하지 않으면 둘 다 편합니다.' },
        ],
        output: [
          { title: '꺼내 보이기 좋은 날', body: '생각해 둔 것을 말이나 글로 꺼내기 좋습니다. 완벽하지 않아도 먼저 보여 주면 이야기가 이어집니다. 말이 길어지기 쉬우니 한 가지만 고르세요.' },
          { title: '손이 먼저 움직이는 날', body: '만들고 고치고 꾸미는 일에 힘이 실립니다. 미뤄 둔 작업을 조금이라도 시작해 보세요. 한꺼번에 벌이지 말고 하나를 끝내는 쪽이 낫습니다.' },
          { title: '마음을 표현하기 좋은 날', body: '고마움이나 하고 싶던 말을 전하기 좋습니다. 가볍게 건넨 한마디가 오래 남습니다. 힘을 많이 쓰는 날이니 저녁에는 쉬어 가세요.' },
          { title: '새로운 생각이 떠오르는 날', body: '평소와 다른 길로 걷거나 다른 방식으로 해 보면 재미있는 생각이 납니다. 떠오른 것은 바로 적어 두세요. 다 해 보려 하지 말고 하나만 골라 시도하세요.' },
          { title: '알려 주고 나누기 좋은 날', body: '아는 것을 알려 주거나 도와주는 일에 보람이 있습니다. 설명하다 보면 내 생각도 정리됩니다. 상대가 묻는 만큼만 말해 주면 충분합니다.' },
        ],
        wealth: [
          { title: '눈에 보이는 일을 챙기는 날', body: '해야 할 일을 적어 두고 하나씩 지우기 좋습니다. 작은 결과라도 손에 잡히면 마음이 가벼워집니다. 욕심내어 더 얹지는 마세요.' },
          { title: '정리하고 셈해 보기 좋은 날', body: '물건, 일정, 쓰임새를 한 번 정리하기 좋습니다. 무엇이 꼭 필요한지 보입니다. 서두르지 않고 차례대로 하면 충분합니다.' },
          { title: '할 수 있는 만큼만 잡는 날', body: '하고 싶은 일이 여럿 떠오릅니다. 그 가운데 오늘 끝낼 수 있는 하나를 고르세요. 끝낸 뒤의 뿌듯함이 내일의 힘이 됩니다.' },
          { title: '작은 것을 모아 두는 날', body: '자투리 시간, 흩어진 메모, 서랍 속 물건을 모아 보기 좋습니다. 모아 놓으면 생각보다 큽니다. 한 번에 큰 것을 노리기보다 작게 쌓아 가세요.' },
          { title: '직접 가서 알아보는 날', body: '궁금했던 것을 직접 확인해 보기 좋습니다. 가 보고 물어보면 금방 풀립니다. 약속을 너무 많이 잡지 않도록 시간을 넉넉히 두세요.' },
        ],
        power: [
          { title: '약속과 순서를 지키는 날', body: '맡은 일을 차분히 해내기 좋습니다. 정해진 순서를 따르면 생각보다 수월합니다. 어깨가 무겁게 느껴지면 잠깐 숨을 고르세요.' },
          { title: '나를 다듬는 날', body: '고치고 싶던 습관 하나를 살펴보기 좋습니다. 작게 지킨 약속이 믿음이 됩니다. 스스로에게 너무 엄하지 않아도 됩니다.' },
          { title: '한 걸음 물러서 보는 날', body: '내 뜻대로 되지 않는 일이 있어도 괜찮습니다. 남의 기준을 들어 보면 배울 것이 있습니다. 급한 결정은 하루 미뤄도 좋습니다.' },
          { title: '믿음을 쌓는 날', body: '시간을 지키고 맡은 것을 끝내는 모습이 눈에 띕니다. 작은 일일수록 꼼꼼히 해 보세요. 칭찬이 없어도 쌓인 믿음은 남습니다.' },
          { title: '쓸 만한 조언 하나를 고르는 날', body: '규칙이나 조언이 잔소리처럼 들릴 수 있습니다. 그 가운데 쓸 만한 한 가지만 골라 받아들여 보세요. 나머지는 흘려보내도 괜찮습니다.' },
        ],
        resource: [
          { title: '채우고 쉬어 가는 날', body: '도움을 받거나 배우기 좋습니다. 읽고 듣고 쉬는 일이 다음을 위한 힘이 됩니다. 쉬는 것을 미안해하지 않아도 됩니다.' },
          { title: '도움을 청해도 좋은 날', body: '혼자 끙끙대던 일을 물어보기 좋습니다. 생각보다 가까운 곳에 답이 있습니다. 받은 도움은 고맙다는 말로 갚으면 됩니다.' },
          { title: '생각이 정리되는 날', body: '마음이 차분해져 계획을 세우기 좋습니다. 적어 두면 더 또렷해집니다. 생각에만 머물지 않도록 작은 것 하나는 해 보세요.' },
          { title: '몸과 마음을 돌보는 날', body: '잘 먹고 일찍 쉬는 것만으로 충분한 날입니다. 따뜻한 차 한 잔, 가벼운 산책이 힘이 됩니다. 해야 할 일은 꼭 필요한 것만 남기세요.' },
          { title: '예전 것을 다시 꺼내 보는 날', body: '예전에 적어 둔 글이나 배워 둔 것을 다시 꺼내 보기 좋습니다. 그때는 몰랐던 뜻이 보입니다. 고마운 사람에게 안부를 전해도 좋습니다.' },
        ],
      },
      monthly: {
        same: { title: '내 편이 늘어나는 달', body: '나와 같은 기운이 드는 달입니다. 하고 싶은 일에 힘이 붙고, 함께할 사람이 생기기 쉽습니다. 내 방식만 고집하지 않도록 한 달에 한 번은 남의 방식대로 해 보세요.' },
        output: { title: '만들고 내보이는 달', body: '내 기운이 밖으로 흘러나가는 달입니다. 만들던 것을 마무리해 보여 주기 좋습니다. 일을 벌이기 쉬우니 이번 달에 끝낼 것 하나를 먼저 정해 두세요.' },
        wealth: { title: '손에 잡히는 것을 챙기는 달', body: '내가 다루고 거두는 기운의 달입니다. 해 온 일의 결과를 하나씩 확인하기 좋습니다. 쓰임새와 일정을 정리해 두면 다음 달이 가벼워집니다.' },
        power: { title: '맡은 자리를 지키는 달', body: '나를 다듬는 기운의 달입니다. 맡은 일과 약속이 늘 수 있습니다. 다 해내려 하기보다 순서를 정해 하나씩 하고, 쉬는 날을 미리 잡아 두세요.' },
        resource: { title: '배우고 숨 고르는 달', body: '나를 도와주는 기운의 달입니다. 배우고 준비하고 쉬기 좋습니다. 서두르지 않아도 되는 달이니, 미뤄 둔 공부나 정리를 조금씩 해 보세요.' },
      },
    },
    en: {
      purposes: [
        { rel: 'same', label: 'Meeting people' },
        { rel: 'output', label: 'Showing and expressing' },
        { rel: 'wealth', label: 'Sorting out and finishing' },
        { rel: 'power', label: 'Keeping promises and duties' },
        { rel: 'resource', label: 'Learning and resting' },
      ],
      dayMood: [
        'Today is a Wood day, so the mood is about reaching out and starting.',
        'Today is a Fire day, so the mood is bright and lively.',
        'Today is an Earth day, so the mood is calm and steady.',
        'Today is a Metal day, so the mood is clear and decisive.',
        'Today is a Water day, so the mood is quiet and thoughtful.',
      ],
      daily: {
        same: [
          { title: 'A day that feels like you', body: 'The day carries the same energy as yours, which feels reassuring. It is a good day to move with like-minded people. Asking once before pushing your own idea makes things go more smoothly.' },
          { title: 'A day to go at your own pace', body: 'Try doing something your own way that you have been putting off to fit in with others. Confidence comes easily today, so make one small decision by yourself.' },
          { title: 'A day when people near you help', body: 'Talking with friends or colleagues gives you strength. You do not have to carry everything alone. Just set comparison aside for a while.' },
          { title: 'A day to reset your own standards', body: 'What you like and what you do not becomes clearer today. Write down what you will do and what you will not. Your path shows without comparing yourself to anyone.' },
          { title: 'A day when walking together goes far', body: 'You may meet someone with a similar worry. Asking how they are first opens a long talk. It is easier for both if neither tries to get ahead.' },
        ],
        output: [
          { title: 'A good day to show your work', body: 'It is a good day to put your thoughts into words. Showing something unfinished still starts a conversation. You may say too much, so pick one point.' },
          { title: 'A day when your hands move first', body: 'Making, fixing and decorating go well. Start a little of the work you postponed. Finishing one thing beats starting several.' },
          { title: 'A good day to say how you feel', body: 'It is a good day to say thank you, or the thing you have meant to say. A light word can stay with someone for a long time. You spend a lot of energy today, so rest in the evening.' },
          { title: 'A day when new ideas come', body: 'Take a different route or try a different method and a fun idea may appear. Write it down straight away. Do not try them all; pick one.' },
          { title: 'A good day to teach and share', body: 'Showing someone what you know feels rewarding. Explaining it also sorts out your own thinking. Saying as much as they ask for is enough.' },
        ],
        wealth: [
          { title: 'A day for things you can see', body: 'Write down what needs doing and cross items off one by one. Even a small result in your hands lightens the mood. Try not to pile more on top.' },
          { title: 'A good day to sort and count', body: 'It is a good day to tidy your things, schedule and spending. What you really need becomes clear. Taking it in order, without hurry, is enough.' },
          { title: 'A day to take only what you can', body: 'Several things you want to do come to mind. Pick the one you can finish today. The satisfaction of finishing becomes tomorrow\'s energy.' },
          { title: 'A day to gather small things', body: 'Collect your spare minutes, scattered notes and the things in your drawer. Together they add up to more than you expect. Build little by little rather than aiming for one big win.' },
          { title: 'A day to go and find out', body: 'It is a good day to check in person what you have been wondering about. Going there and asking clears it up fast. Leave room in your schedule rather than booking too much.' },
        ],
        power: [
          { title: 'A day for promises and order', body: 'It is a good day to get through your duties calmly. Following the set order is easier than you expect. If your shoulders feel heavy, pause and breathe.' },
          { title: 'A day to polish yourself', body: 'Look at one habit you have wanted to change. A small promise kept turns into trust. You do not need to be too strict with yourself.' },
          { title: 'A day to take a step back', body: 'It is fine if something does not go your way. Listening to someone else\'s standard can teach you something. A hurried decision can wait a day.' },
          { title: 'A day to build trust', body: 'Being on time and finishing what you took on gets noticed. Take extra care with the small things. Even without praise, the trust you build stays.' },
          { title: 'A day to pick one useful piece of advice', body: 'Rules or advice may sound like nagging today. Choose the one part that is useful and take it in. You can let the rest go.' },
        ],
        resource: [
          { title: 'A day to refill and rest', body: 'It is a good day to receive help or to learn. Reading, listening and resting build strength for what comes next. There is no need to feel sorry for resting.' },
          { title: 'A good day to ask for help', body: 'Ask about the thing you have been struggling with alone. The answer may be closer than you think. A thank-you is enough to repay it.' },
          { title: 'A day when thoughts settle', body: 'Your mind is calm, which is good for planning. Writing things down makes them clearer. Do one small thing so it does not stay only a thought.' },
          { title: 'A day to look after body and mind', body: 'Eating well and resting early is enough for today. A warm cup of tea or a short walk helps. Keep only the tasks that really need doing.' },
          { title: 'A day to take out something old', body: 'Reread old notes or return to something you once learned. You may see a meaning you missed then. It is also a good day to say hello to someone you are grateful to.' },
        ],
      },
      monthly: {
        same: { title: 'A month with more people on your side', body: 'This month carries the same energy as yours. What you want to do gains strength, and companions appear easily. Once this month, try doing something someone else\'s way.' },
        output: { title: 'A month to make and show', body: 'Your energy flows outward this month. It is a good time to finish what you have been making and show it. You may start too much, so first choose one thing to finish this month.' },
        wealth: { title: 'A month to gather what you can hold', body: 'This month carries the energy you handle and harvest. Check the results of your work one by one. Sorting out your spending and schedule makes next month lighter.' },
        power: { title: 'A month to hold your post', body: 'This month carries the energy that shapes you. Duties and promises may grow. Rather than doing everything, set an order, take them one at a time, and book your rest days in advance.' },
        resource: { title: 'A month to learn and catch your breath', body: 'This month carries the energy that supports you. It is good for learning, preparing and resting. There is no rush, so do a little of the study or tidying you have put off.' },
      },
    },
  };

  // 기기의 날짜와 시각을 그대로 넣어 지금의 연주·월주·일주를 구한다 (생일 입력과 같은 기준: 적힌 시각을 그대로 쓴다).
  function at(S, date) {
    var d = date || new Date();
    var r = S.compute({ calendar: 'solar', year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() });
    if (!r.ok) return null;
    return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), weekday: d.getDay(), year: r.pillars.year, month: r.pillars.month, day: r.pillars.day };
  }
  // 육십갑자에서 몇 번째인지 (0~59)
  function index60(p) { return (((6 * p.s - 5 * p.b) % 60) + 60) % 60; }
  // 같은 관계가 돌아올 때마다 다른 글이 나오도록 고르는 번호 (0~4). 이어지는 두 날도 서로 다르다.
  function variant(dayPillar) { var i = index60(dayPillar); return (Math.floor(i / 10) * 2 + (i % 2)) % 5; }

  // dayMaster: 내 일간(0~9). 결과의 글은 lang 에 맞춘다.
  function daily(S, dayMaster, now, lang) {
    var t = texts[lang === 'en' ? 'en' : 'ko'];
    var el = S.STEM_ELEMENT[now.day.s], rel = S.relation(S.STEM_ELEMENT[dayMaster], el), v = variant(now.day);
    return { pillar: now.day, element: el, relation: rel, variant: v, mood: t.dayMood[el], title: t.daily[rel][v].title, body: t.daily[rel][v].body };
  }
  function monthly(S, dayMaster, now, lang) {
    var t = texts[lang === 'en' ? 'en' : 'ko'];
    var el = S.STEM_ELEMENT[now.month.s], rel = S.relation(S.STEM_ELEMENT[dayMaster], el);
    return { pillar: now.month, element: el, relation: rel, title: t.monthly[rel].title, body: t.monthly[rel].body };
  }

  return { texts: texts, at: at, index60: index60, variant: variant, daily: daily, monthly: monthly };
});
