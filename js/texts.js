// 여덟 글자 — 풀이 글 (한국어, 영어). 미리 써 둔 글을 계산 결과에 맞춰 골라 보여 준다.
// 글을 고칠 때는 이 파일만 고치면 된다. 사주 앱(saju-app)도 이 파일을 그대로 가져다 쓴다.
// 원칙: 재미와 참고용. 단정하거나 겁을 주는 표현(병, 사고, 이별 등)은 쓰지 않는다.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SajuTexts = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var names = {
    ko: {
      stems: ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'],
      branches: ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'],
      animals: ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'],
      elements: ['목', '화', '토', '금', '수'],
      elementHan: ['木', '火', '土', '金', '水'],
      elementSound: ['목', '화', '토', '금', '수'],
      pillars: { hour: '시', day: '일', month: '월', year: '연' },
      pillarsSub: { hour: '태어난 시간', day: '태어난 날', month: '태어난 달', year: '태어난 해' },
    },
    en: {
      stems: ['Gap', 'Eul', 'Byeong', 'Jeong', 'Mu', 'Gi', 'Gyeong', 'Sin', 'Im', 'Gye'],
      branches: ['Ja', 'Chuk', 'In', 'Myo', 'Jin', 'Sa', 'O', 'Mi', 'Sin', 'Yu', 'Sul', 'Hae'],
      animals: ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Sheep', 'Monkey', 'Rooster', 'Dog', 'Pig'],
      elements: ['Wood', 'Fire', 'Earth', 'Metal', 'Water'],
      elementHan: ['木', '火', '土', '金', '水'],
      elementSound: ['Wood', 'Fire', 'Earth', 'Metal', 'Water'],
      pillars: { hour: 'Hour', day: 'Day', month: 'Month', year: 'Year' },
      pillarsSub: { hour: 'time of birth', day: 'day of birth', month: 'month of birth', year: 'year of birth' },
    },
  };

  // 일간 10가지. image: 빗댄 자연물, title: 한 줄, body: 풀이, strengths: 강점 3개, tip: 한마디
  var dayMasters = {
    ko: [
      { image: '큰 나무', title: '곧게 자라는 큰 나무', body: '위로 뻗는 힘이 강한 사람입니다. 한번 방향을 정하면 흔들리지 않고 밀고 나가며, 사람들이 기대어 쉴 그늘이 되어 줍니다. 시작하는 일과 이끄는 자리에 잘 어울립니다.', strengths: ['추진력', '책임감', '올곧음'], tip: '곧은 나무일수록 바람에 맞서기보다 흔들릴 줄 알 때 오래 갑니다. 가끔은 굽혀도 괜찮습니다.' },
      { image: '덩굴과 풀꽃', title: '덩굴처럼 유연한 사람', body: '부드럽지만 쉽게 꺾이지 않습니다. 곧게 뻗기보다 길을 찾아 감아 오르고, 어디에 놓여도 뿌리를 내립니다. 곁에 있는 사람과 잘 어울리고 분위기를 살핍니다.', strengths: ['적응력', '끈기', '섬세함'], tip: '남에게 맞추느라 내 방향을 잊지 않도록, 가끔은 하고 싶은 것을 먼저 말해 보세요.' },
      { image: '한낮의 태양', title: '한낮의 태양 같은 사람', body: '밝고 숨김이 없습니다. 어디에 있든 눈에 띄고, 주변을 환하게 데우는 힘이 있습니다. 좋고 싫음이 분명하고, 마음먹은 일에는 온 힘을 쏟습니다.', strengths: ['열정', '솔직함', '표현력'], tip: '태양도 저녁에는 집니다. 쉬는 시간을 일정에 먼저 넣어 두면 빛이 오래 갑니다.' },
      { image: '촛불과 등불', title: '어둠을 밝히는 촛불', body: '조용하지만 따뜻한 사람입니다. 한 사람 한 사람을 가까이에서 비추고, 작은 변화도 잘 알아챕니다. 깊이 파고드는 집중력과 섬세한 감각이 있습니다.', strengths: ['따뜻함', '집중력', '통찰'], tip: '촛불은 바람을 타면 흔들립니다. 마음이 어지러울 때는 혼자 있는 시간이 도움이 됩니다.' },
      { image: '큰 산', title: '듬직한 큰 산', body: '쉽게 움직이지 않는 묵직함이 있습니다. 서두르지 않고 자리를 지키며, 사람들이 믿고 기대는 사람입니다. 넓게 품고 오래 버팁니다.', strengths: ['믿음직함', '포용력', '끈기'], tip: '산은 스스로 다가가지 않습니다. 먼저 연락하고 먼저 움직이는 날을 만들어 보세요.' },
      { image: '기름진 논밭', title: '무엇이든 길러 내는 밭', body: '사람과 일을 돌보고 키우는 데 재능이 있습니다. 꼼꼼하고 실속이 있으며, 눈에 띄지 않는 곳에서 일이 되게 만듭니다. 받아들이는 폭이 넓습니다.', strengths: ['꼼꼼함', '배려', '실속'], tip: '남을 기르느라 내 밭을 비워 두지 마세요. 나를 위한 씨앗도 하나 심어 두면 좋습니다.' },
      { image: '바위와 무쇠', title: '단단한 무쇠', body: '결단이 빠르고 맺고 끊음이 분명합니다. 옳다고 믿는 것은 굽히지 않고, 어려운 일일수록 힘을 냅니다. 의리를 중요하게 여깁니다.', strengths: ['결단력', '의리', '강인함'], tip: '무쇠는 두드릴수록 좋은 연장이 됩니다. 쓴소리를 다듬는 과정으로 받아들이면 더 빛납니다.' },
      { image: '잘 다듬은 보석', title: '빛나는 보석', body: '감각이 예민하고 기준이 높습니다. 깔끔하고 정확한 것을 좋아하며, 작은 차이를 알아봅니다. 스스로를 갈고닦는 데 게으르지 않습니다.', strengths: ['섬세함', '완성도', '미적 감각'], tip: '보석은 흠을 먼저 봅니다. 잘한 것 세 가지를 먼저 세어 본 뒤에 고칠 점을 찾아보세요.' },
      { image: '큰 강과 바다', title: '멀리 흐르는 큰 물', body: '생각의 폭이 넓고 흐름을 읽는 눈이 있습니다. 막히면 돌아가고, 여러 갈래를 하나로 모읍니다. 새로운 곳과 새로운 사람을 두려워하지 않습니다.', strengths: ['포용력', '지혜', '자유로움'], tip: '물은 담는 그릇이 있어야 쓰입니다. 넓게 펼친 일 가운데 하나를 골라 끝까지 가 보세요.' },
      { image: '봄비와 이슬', title: '조용히 스미는 비', body: '겉으로 드러나지 않지만 깊이 스며드는 사람입니다. 눈치가 빠르고 상상력이 풍부하며, 메마른 곳을 적셔 주는 다정함이 있습니다.', strengths: ['직관', '상상력', '다정함'], tip: '생각이 많아 혼자 젖어 들기 쉽습니다. 머릿속 이야기를 글이나 말로 꺼내 놓으면 가벼워집니다.' },
    ],
    en: [
      { image: 'a tall tree', title: 'A tall tree growing straight up', body: 'You have a strong upward drive. Once you choose a direction you keep going, and people find shade under you. Starting things and leading suit you well.', strengths: ['Drive', 'Responsibility', 'Integrity'], tip: 'The straightest tree lasts longer when it can sway. Bending now and then is fine.' },
      { image: 'vines and wildflowers', title: 'Flexible like a climbing vine', body: 'You are gentle but hard to break. Rather than pushing straight ahead you find a way around and up, and you take root wherever you land. You read the room and get along with the people near you.', strengths: ['Adaptability', 'Persistence', 'Sensitivity'], tip: 'Try saying what you want first once in a while, so that fitting in with others does not make you lose your own direction.' },
      { image: 'the midday sun', title: 'Bright like the midday sun', body: 'You are open and hide very little. You stand out wherever you are and you warm the people around you. Your likes and dislikes are clear, and you put everything into what you decide to do.', strengths: ['Passion', 'Honesty', 'Expression'], tip: 'Even the sun sets in the evening. Put rest into your schedule first and your light lasts longer.' },
      { image: 'a candle or lantern', title: 'A candle that lights the dark', body: 'You are quiet but warm. You light up people one at a time, up close, and you notice small changes. You have deep focus and a fine sense of detail.', strengths: ['Warmth', 'Focus', 'Insight'], tip: 'A candle flickers in the wind. When your mind is unsettled, time alone helps.' },
      { image: 'a great mountain', title: 'Steady as a mountain', body: 'You have a weight that does not move easily. You do not rush, you hold your place, and people trust and lean on you. You take a lot in and you last.', strengths: ['Reliability', 'Generosity', 'Endurance'], tip: 'A mountain does not come to you. Make some days when you call first and move first.' },
      { image: 'a fertile field', title: 'A field that grows anything', body: 'You have a gift for looking after people and work and helping them grow. You are careful and practical, and you make things happen from where nobody is looking. You accept a wide range of people.', strengths: ['Care', 'Thoughtfulness', 'Practicality'], tip: 'Do not leave your own field empty while growing others. Plant one seed just for yourself.' },
      { image: 'rock and raw iron', title: 'Solid as iron', body: 'You decide fast and draw clear lines. You do not bend on what you believe is right, and you get stronger when things are hard. Loyalty matters a lot to you.', strengths: ['Decisiveness', 'Loyalty', 'Toughness'], tip: 'Iron becomes a good tool by being hammered. Taking hard feedback as shaping makes you shine more.' },
      { image: 'a polished gem', title: 'A gem that shines', body: 'Your senses are sharp and your standards are high. You like things clean and exact, and you spot small differences. You keep polishing yourself.', strengths: ['Precision', 'Finish', 'Taste'], tip: 'A gem sees its flaws first. Count three things you did well before you look for what to fix.' },
      { image: 'a great river and the sea', title: 'Wide water that flows far', body: 'You think broadly and you can read the flow of things. When blocked you go around, and you bring many streams together. New places and new people do not scare you.', strengths: ['Openness', 'Wisdom', 'Freedom'], tip: 'Water is useful once it has a vessel. Pick one of the many things you have started and take it all the way.' },
      { image: 'spring rain and dew', title: 'Rain that quietly soaks in', body: 'You do not show much on the surface, but you sink in deep. You are quick to sense things and rich in imagination, and you have a kindness that waters dry ground.', strengths: ['Intuition', 'Imagination', 'Kindness'], tip: 'With so many thoughts it is easy to get soaked alone. Putting them into words or writing makes them lighter.' },
    ],
  };

  // 오행이 많을 때(3개 이상)와 없을 때(0개)
  var elementTexts = {
    ko: {
      many: [
        '목(木)이 많습니다. 뻗어 나가려는 힘, 새로 시작하는 힘이 큽니다. 벌여 놓은 일을 마무리하는 습관을 들이면 균형이 맞습니다.',
        '화(火)가 많습니다. 열정과 표현하는 힘이 큽니다. 급하게 타오르지 않도록 한 박자 쉬어 가면 좋습니다.',
        '토(土)가 많습니다. 버티는 힘과 믿음직함이 큽니다. 생각이 굳기 쉬우니 새로운 것을 일부러 해 보면 좋습니다.',
        '금(金)이 많습니다. 결단하고 정리하는 힘이 큽니다. 기준이 날카로워지기 쉬우니 말은 한결 부드럽게 해 보세요.',
        '수(水)가 많습니다. 생각하고 느끼는 힘이 큽니다. 생각이 흘러가 버리지 않게 적어 두고 움직이면 좋습니다.',
      ],
      none: [
        '목(木)이 없습니다. 새로 시작하는 일이 조금 더딜 수 있습니다. 작은 계획부터 세워 보는 것이 도움이 됩니다.',
        '화(火)가 없습니다. 마음을 겉으로 드러내는 일이 서툴 수 있습니다. 좋은 것은 좋다고 말해 보세요.',
        '토(土)가 없습니다. 한자리에 오래 머무는 일이 답답할 수 있습니다. 매일 반복하는 작은 습관 하나가 중심을 잡아 줍니다.',
        '금(金)이 없습니다. 끊고 정리하는 일이 어려울 수 있습니다. 마감 날짜를 정해 두면 도움이 됩니다.',
        '수(水)가 없습니다. 쉬어 가며 생각을 가다듬는 시간이 부족할 수 있습니다. 조용히 혼자 있는 시간을 챙겨 보세요.',
      ],
      balanced: '다섯 가지가 고르게 들어 있습니다. 어느 한쪽으로 치우치지 않아 여러 상황에 두루 맞출 수 있습니다.',
      missingNote: '없는 오행은 "부족해서 나쁘다"는 뜻이 아닙니다. 그 기운을 일부러 채워 쓰면 좋다는 정도로 보세요.',
    },
    en: {
      many: [
        'You have a lot of Wood: a strong push to grow and to start new things. A habit of finishing what you open keeps it in balance.',
        'You have a lot of Fire: strong passion and expression. Taking one beat before you flare up helps.',
        'You have a lot of Earth: staying power and reliability. Thinking can get fixed, so try something new on purpose.',
        'You have a lot of Metal: strong at deciding and clearing up. Your standards can get sharp, so soften the words a little.',
        'You have a lot of Water: strong thinking and feeling. Write thoughts down and act on them so they do not just flow away.',
      ],
      none: [
        'You have no Wood. Starting something new may feel a bit slow. Making a small plan first helps.',
        'You have no Fire. Showing what you feel may not come easily. Try saying out loud when you like something.',
        'You have no Earth. Staying in one place for long may feel stifling. One small daily habit gives you a centre.',
        'You have no Metal. Cutting things off and tidying up may be hard. Setting a deadline helps.',
        'You have no Water. You may lack time to pause and collect your thoughts. Make room for quiet time alone.',
      ],
      balanced: 'All five elements are present fairly evenly. Nothing leans too far one way, so you can fit many situations.',
      missingNote: 'A missing element does not mean something is wrong. Read it as an energy worth adding on purpose.',
    },
  };

  // 올해 운세: 내 일간의 오행이 본 올해 천간 오행의 관계 5가지 + 올해 오행의 분위기 5가지
  var yearTexts = {
    ko: {
      relation: {
        same: { title: '나와 같은 기운의 해', body: '나와 같은 기운이 들어오는 해입니다. 자신감이 붙고 내 뜻대로 해 보고 싶은 마음이 커집니다. 동료나 친구와 함께하는 일이 늘 수 있습니다. 고집이 세지기 쉬우니 남의 말을 한 번 더 들어 보세요.' },
        output: { title: '드러내고 표현하는 해', body: '내 기운이 밖으로 흘러나가는 해입니다. 그동안 준비한 것을 꺼내 보이고, 만들고, 말하기에 좋습니다. 하고 싶은 일이 많아지니 힘을 나눠 쓰는 것이 중요합니다.' },
        wealth: { title: '손에 잡히는 결과를 만드는 해', body: '내가 다루고 거두는 기운의 해입니다. 일의 결과가 눈에 보이고, 현실적인 목표를 세우기 좋습니다. 욕심이 앞서면 지치기 쉬우니 할 수 있는 만큼만 잡으세요.' },
        power: { title: '책임과 역할이 생기는 해', body: '나를 다듬는 기운의 해입니다. 맡는 일과 지켜야 할 약속이 늘 수 있습니다. 부담스럽지만 그만큼 인정받는 자리가 생깁니다. 무리하지 말고 쉴 틈을 미리 만들어 두세요.' },
        resource: { title: '배우고 채우는 해', body: '나를 도와주는 기운의 해입니다. 배움, 쉼, 도움을 받는 일에 좋습니다. 서두르기보다 준비하는 해로 쓰면 다음이 편해집니다. 생각만 하다 멈추지 않도록 작은 것부터 해 보세요.' },
      },
      mood: [
        '올해는 목(木)의 해라 새로 시작하고 자라나는 분위기가 흐릅니다.',
        '올해는 화(火)의 해라 밝고 뜨겁고 빠른 분위기가 흐릅니다.',
        '올해는 토(土)의 해라 다지고 자리를 잡는 분위기가 흐릅니다.',
        '올해는 금(金)의 해라 정리하고 결실을 맺는 분위기가 흐릅니다.',
        '올해는 수(水)의 해라 생각하고 준비하는 분위기가 흐릅니다.',
      ],
      // 내년 카드에 쓰는 같은 글 ("올해" 대신 "내년")
      moodNext: [
        '내년은 목(木)의 해라 새로 시작하고 자라나는 분위기가 흐릅니다.',
        '내년은 화(火)의 해라 밝고 뜨겁고 빠른 분위기가 흐릅니다.',
        '내년은 토(土)의 해라 다지고 자리를 잡는 분위기가 흐릅니다.',
        '내년은 금(金)의 해라 정리하고 결실을 맺는 분위기가 흐릅니다.',
        '내년은 수(水)의 해라 생각하고 준비하는 분위기가 흐릅니다.',
      ],
    },
    en: {
      relation: {
        same: { title: 'A year with the same energy as you', body: 'This year brings the same energy as your own. Confidence grows, and so does the wish to do things your way. You may do more with friends and peers. It is easy to get stubborn, so listen once more to what others say.' },
        output: { title: 'A year to show and express', body: 'This year your energy flows outward. It is good for showing what you have prepared, for making things and for speaking up. You will want to do a lot, so spreading your energy matters.' },
        wealth: { title: 'A year for results you can hold', body: 'This year carries the energy you handle and harvest. Results become visible and practical goals work well. Wanting too much wears you out, so take only what you can carry.' },
        power: { title: 'A year of roles and responsibility', body: 'This year carries the energy that shapes you. You may take on more duties and promises. It feels heavy, but recognition comes with it. Do not overdo it, and plan your rest ahead.' },
        resource: { title: 'A year to learn and refill', body: 'This year carries the energy that supports you. It is good for learning, resting and receiving help. Use it to prepare rather than rush, and what comes next gets easier. Start with something small so you do not stop at thinking.' },
      },
      mood: [
        'This is a Wood year, so the mood is about starting and growing.',
        'This is a Fire year, so the mood is bright, hot and fast.',
        'This is an Earth year, so the mood is about settling and building a base.',
        'This is a Metal year, so the mood is about tidying up and bearing fruit.',
        'This is a Water year, so the mood is about thinking and preparing.',
      ],
      // 내년 카드에 쓰는 같은 글 ("올해" 대신 "내년")
      moodNext: [
        'Next year is a Wood year, so the mood is about starting and growing.',
        'Next year is a Fire year, so the mood is bright, hot and fast.',
        'Next year is an Earth year, so the mood is about settling and building a base.',
        'Next year is a Metal year, so the mood is about tidying up and bearing fruit.',
        'Next year is a Water year, so the mood is about thinking and preparing.',
      ],
    },
  };

  // 대운: 내 일간의 오행이 본 대운 천간 오행의 관계 5가지
  var luckTexts = {
    ko: {
      relation: {
        same: { title: '내 힘이 붙는 10년', body: '나와 같은 기운이 흐르는 시기입니다. 스스로 서고 싶은 마음이 커지고, 뜻이 맞는 사람이 곁에 모이기 쉽습니다. 혼자 다 하려 하기보다 함께할 사람을 두면 더 멀리 갑니다.' },
        output: { title: '꺼내 보이는 10년', body: '내 기운이 밖으로 흘러나가는 시기입니다. 배운 것을 써 보고, 만들고, 표현하는 일에 힘이 실립니다. 벌이는 일이 많아지기 쉬우니 쉬는 리듬을 함께 만들어 두세요.' },
        wealth: { title: '거두고 챙기는 10년', body: '내가 다루고 거두는 기운의 시기입니다. 해 온 일의 결과가 눈에 보이고, 현실적인 목표가 잘 맞습니다. 다 채우려 하기보다 지킬 수 있는 만큼을 정하면 편안합니다.' },
        power: { title: '자리를 맡는 10년', body: '나를 다듬는 기운의 시기입니다. 맡는 역할과 지킬 약속이 늘 수 있습니다. 무겁게 느껴질 때도 있지만 그만큼 믿음이 쌓입니다. 쉬는 시간을 먼저 정해 두세요.' },
        resource: { title: '배우고 채우는 10년', body: '나를 도와주는 기운의 시기입니다. 배움과 준비, 도움을 받는 일에 좋습니다. 생각에 머물기 쉬우니 작은 실행을 곁들이면 채운 것이 내 것이 됩니다.' },
      },
      ask: '대운의 방향은 옛 규칙에 따라 태어난 해와 성별로 정합니다. 성별을 골라 주세요.',
      note: '대운은 10년마다 바뀌는 큰 흐름입니다. 태어난 달의 기둥에서 한 칸씩 이어집니다. 시작 나이는 만 나이로 적었고, 계산 방식에 따라 한두 해 달라질 수 있습니다. 좋고 나쁨이 아니라 그 시기의 분위기로 읽어 주세요.',
      approx: '태어난 시간을 몰라 낮 12시로 어림했습니다. 시작 때가 한두 달 다를 수 있습니다.',
    },
    en: {
      relation: {
        same: { title: 'Ten years of standing on your own', body: 'This period carries the same energy as yours. The wish to stand on your own grows, and like-minded people gather easily. You go further with companions than by doing everything alone.' },
        output: { title: 'Ten years of showing your work', body: 'Your energy flows outward in this period. Using what you learned, making things and expressing yourself all gain strength. You may take on a lot, so build a rhythm of rest alongside it.' },
        wealth: { title: 'Ten years of gathering', body: 'This period carries the energy you handle and harvest. Results of your work become visible and practical goals fit well. Setting an amount you can keep, rather than filling everything, keeps it comfortable.' },
        power: { title: 'Ten years of holding a post', body: 'This period carries the energy that shapes you. Roles and promises may grow. It can feel heavy at times, but trust builds up just as much. Decide your rest time first.' },
        resource: { title: 'Ten years of learning and refilling', body: 'This period carries the energy that supports you. It is good for learning, preparing and receiving help. It is easy to stay in thought, so add small actions and what you take in becomes yours.' },
      },
      ask: 'By the old rule, the direction of the cycles depends on your birth year and gender. Please choose one.',
      note: 'The ten-year cycle (Daeun) is a broad flow that changes every ten years, moving one step at a time from your month pillar. Starting ages are given as your actual age and may differ by a year or two between methods. Read it as the mood of a period, not as good or bad.',
      approx: 'Your birth time is unknown, so noon was used. The start may be off by a month or two.',
    },
  };

  // 궁합: 첫 사람(A)의 일간 오행이 본 둘째 사람(B)의 일간 오행 관계 5가지 + 천간합
  // good: 잘 맞는 점, try: 함께 해 보기
  var matchTexts = {
    ko: {
      combine: { title: '서로 끌리는 짝', body: '두 사람의 일간은 옛날부터 "합"이라고 부르는 짝입니다. 다른 점이 많은데도 이상하게 잘 맞물립니다. 서로에게 없는 것을 채워 주는 사이입니다.', good: '서로 다른 점이 오히려 끌림이 됩니다. 한 사람이 어려워하는 일을 다른 사람이 자연스럽게 맡습니다.', try: '함께 하는 일에서 역할을 나눠 보세요. 가끔은 각자의 시간도 챙기면 더 오래 편안합니다.' },
      same: { title: '닮은 두 사람', body: '두 사람은 같은 기운을 타고났습니다. 말하지 않아도 통하는 부분이 많고 친구처럼 편안합니다. 닮은 만큼 고집도 닮아서, 부딪힐 때는 한 사람이 먼저 한 발 물러서면 금방 풀립니다.', good: '좋아하는 것과 싫어하는 것이 비슷해 함께 정하기 쉽습니다. 길게 설명하지 않아도 마음이 전해집니다.', try: '둘 다 해 보지 않은 일을 함께 해 보세요. 닮은 두 사람에게 새 바람이 됩니다.' },
      output: { title: '{A}이 {B}을 키워 주는 사이', body: '{A}의 기운이 {B}의 기운을 살리고 북돋웁니다. {A}은 아낌없이 주고, {B}은 그 덕에 힘을 얻습니다. {A}이 지치지 않도록 {B}이 고마움을 자주 표현하면 오래 좋습니다.', good: '{A}의 말과 손길이 {B}에게 힘이 됩니다. {B}이 자라는 모습은 {A}에게도 기쁨입니다.', try: '가끔은 {B}이 먼저 챙겨 보세요. 주고받는 방향을 바꿔 보면 둘 다 편해집니다.' },
      resource: { title: '{B}이 {A}을 키워 주는 사이', body: '{B}의 기운이 {A}의 기운을 살리고 북돋웁니다. {B}은 아낌없이 주고, {A}은 그 덕에 힘을 얻습니다. {B}이 지치지 않도록 {A}이 고마움을 자주 표현하면 오래 좋습니다.', good: '{B}의 말과 손길이 {A}에게 힘이 됩니다. {A}이 자라는 모습은 {B}에게도 기쁨입니다.', try: '가끔은 {A}이 먼저 챙겨 보세요. 주고받는 방향을 바꿔 보면 둘 다 편해집니다.' },
      wealth: { title: '{A}이 이끄는 사이', body: '{A}의 기운이 {B}의 기운을 다스리는 관계입니다. {A}이 방향을 잡고 {B}이 맞춰 주는 모양이 되기 쉽습니다. 서로 다른 만큼 배울 것이 많습니다. {A}이 {B}의 속도를 기다려 주면 좋은 짝이 됩니다.', good: '{A}이 방향을 잡고 {B}이 살펴 주면 일이 잘 굴러갑니다. 정하기 어려운 일도 함께라면 빨리 정리됩니다.', try: '정하기 전에 {A}이 {B}의 생각을 먼저 물어보세요. {B}은 싫은 것을 싫다고 말해도 괜찮습니다.' },
      power: { title: '{B}이 이끄는 사이', body: '{B}의 기운이 {A}의 기운을 다스리는 관계입니다. {B}이 방향을 잡고 {A}이 맞춰 주는 모양이 되기 쉽습니다. 서로 다른 만큼 배울 것이 많습니다. {B}이 {A}의 속도를 기다려 주면 좋은 짝이 됩니다.', good: '{B}이 방향을 잡고 {A}이 살펴 주면 일이 잘 굴러갑니다. 정하기 어려운 일도 함께라면 빨리 정리됩니다.', try: '정하기 전에 {B}이 {A}의 생각을 먼저 물어보세요. {A}은 싫은 것을 싫다고 말해도 괜찮습니다.' },
      note: '궁합 풀이는 두 사람의 일간(태어난 날의 천간)만 견주어 본 것입니다. 좋고 나쁨을 가르는 점수가 아니라, 서로를 이해하는 실마리로 읽어 주세요.',
    },
    en: {
      combine: { title: 'A pair that pulls together', body: 'Your two day masters form a pair that has long been called a "union". You differ in many ways, yet you fit together oddly well. Each fills in what the other lacks.', good: 'Your differences are what draw you together. What one of you finds hard, the other picks up naturally.', try: 'Split the roles when you do something together. Keeping some time apart now and then keeps things easy for longer.' },
      same: { title: 'Two of a kind', body: 'You were both born with the same energy. Much goes without saying and you feel as easy as friends. You are alike in stubbornness too, so when you clash it clears up fast if one of you steps back first.', good: 'Your likes and dislikes are similar, so deciding together is easy. Feelings get across without long explanations.', try: 'Try something neither of you has done before. It brings fresh air to two people who are alike.' },
      output: { title: '{A} helps {B} grow', body: 'The energy of {A} feeds and lifts {B}. {A} gives freely and {B} gains strength from it. It stays good for a long time if {B} says thank you often, so that {A} does not run dry.', good: 'The words and care of {A} give strength to {B}. Watching {B} grow is a joy for {A} too.', try: 'Now and then, let {B} be the one who looks after things first. Switching who gives and who receives is easier on you both.' },
      resource: { title: '{B} helps {A} grow', body: 'The energy of {B} feeds and lifts {A}. {B} gives freely and {A} gains strength from it. It stays good for a long time if {A} says thank you often, so that {B} does not run dry.', good: 'The words and care of {B} give strength to {A}. Watching {A} grow is a joy for {B} too.', try: 'Now and then, let {A} be the one who looks after things first. Switching who gives and who receives is easier on you both.' },
      wealth: { title: '{A} tends to lead', body: 'The energy of {A} steers {B}. It easily becomes {A} setting the direction and {B} going along. Being so different, you have a lot to learn from each other. You make a good pair when {A} waits for the pace of {B}.', good: 'Things run well when {A} sets the direction and {B} checks the details. Hard choices get settled faster together.', try: 'Before deciding, {A} can ask what {B} thinks. It is fine for {B} to say no to what does not feel right.' },
      power: { title: '{B} tends to lead', body: 'The energy of {B} steers {A}. It easily becomes {B} setting the direction and {A} going along. Being so different, you have a lot to learn from each other. You make a good pair when {B} waits for the pace of {A}.', good: 'Things run well when {B} sets the direction and {A} checks the details. Hard choices get settled faster together.', try: 'Before deciding, {B} can ask what {A} thinks. It is fine for {A} to say no to what does not feel right.' },
      note: 'This reading compares only the two day masters (the heavenly stem of each birthday). It is not a score of good or bad. Read it as a hint for understanding each other.',
    },
  };

  return { names: names, dayMasters: dayMasters, elementTexts: elementTexts, yearTexts: yearTexts, luckTexts: luckTexts, matchTexts: matchTexts };
});
