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

  // 궁합 풀이를 길게: 일간 관계(matchTexts)에 더해 보여 주는 글.
  //   talk, clash, together, last : 일간 관계 여섯 가지마다 (말이 오갈 때, 부딪힐 때, 함께 하면 좋은 일, 한마디)
  //   love[일간 10]               : 관계 속에서 그 사람이 보이는 모습
  //   yy                          : 두 일간의 음양이 같을 때와 다를 때
  //   fill[오행 5], fillNone      : 한 사람에게 없는 오행을 다른 사람이 넉넉히 가졌을 때. {A} 가 가진 쪽, {B} 가 없는 쪽
  //   day, year                   : 일지끼리, 띠끼리의 관계 (same, combine 육합, triad 삼합, clash 충, none)
  // {A}, {B} 뒤의 조사는 이, 은, 을, 의, 에게, 도 만 쓴다 (앱이 받침에 맞춰 바꿀 수 있는 것).
  function swapAB(o) {
    var r = {};
    Object.keys(o).forEach(function (k) { r[k] = o[k].replace(/\{([AB])\}/g, function (m, p) { return p === 'A' ? '{B}' : '{A}'; }); });
    return r;
  }
  var matchMoreKo = {
    heads: { love: '관계 속의 두 사람', talk: '말이 오갈 때', clash: '부딪힐 때', together: '함께 하면 좋은 일', yy: '음양의 박자', fill: '오행으로 보면', day: '일지로 보면', year: '띠로 보면', last: '한마디' },
    note: '궁합 풀이는 두 사람의 일간을 중심으로 음양, 오행, 일지, 띠를 함께 견주어 본 것입니다. 좋고 나쁨을 가르는 점수가 아니라, 서로를 이해하는 실마리로 읽어 주세요.',
    rel: {
      combine: {
        talk: '두 사람은 말하는 방식이 꽤 다릅니다. 한 사람이 결론부터 꺼내면 다른 사람은 과정부터 풀어 가는 식입니다. 그런데도 이야기를 나누다 보면 묘하게 빈 곳이 채워집니다. 서로의 말을 끝까지 듣고 나서 "그러니까 이런 뜻이지?" 하고 한 번 되물어 보세요. 다르게 말해도 같은 곳을 보고 있었다는 것을 자주 알게 됩니다. 급할 때일수록 짧은 글보다 얼굴을 보고 이야기하는 편이 잘 맞습니다.',
        clash: '잘 맞는 만큼 기대도 커지기 쉽습니다. "이 정도는 알아주겠지" 하고 넘긴 일이 쌓이면 서운함이 한꺼번에 나옵니다. 다툼이 생기면 누가 옳은지를 가리기보다 무엇이 서운했는지를 먼저 말해 보세요. 서로 다른 사람이라는 것을 다시 떠올리면 화가 한결 쉽게 가라앉습니다. 하루를 넘기지 않고 풀되, 감정이 높을 때는 잠깐 쉬었다가 이야기하는 것이 좋습니다.',
        together: '역할이 나뉘는 일을 함께 하면 두 사람의 장점이 잘 드러납니다. 한 사람이 계획을 세우고 다른 사람이 분위기를 만드는 여행, 한 사람이 생각을 내놓고 다른 사람이 마무리하는 작업이 그렇습니다. 처음 해 보는 일에 함께 도전하는 것도 좋습니다. 서로 다른 눈으로 본 것을 나누다 보면 같은 하루가 두 배로 풍성해집니다.',
        last: '다르기 때문에 잘 맞고, 다르기 때문에 가끔 어렵습니다. 그 다름을 고치려 하지 않고 재미있어할 때 이 짝은 가장 빛납니다.',
      },
      same: {
        talk: '두 사람은 말의 속도와 결이 비슷합니다. 한 사람이 말을 꺼내면 다른 사람이 뒷말을 이어 갈 만큼 잘 통합니다. 다만 비슷하다 보니 "말 안 해도 알겠지" 하고 넘어가는 일이 생깁니다. 중요한 이야기일수록 소리 내어 확인해 보세요. 같은 생각인 줄 알았던 일에서 작은 차이를 찾으면 오히려 이야기가 깊어집니다. 고민을 나눌 때는 해결책보다 맞장구가 먼저 힘이 됩니다.',
        clash: '닮은 사람끼리는 부딪힐 때도 같은 방식으로 부딪힙니다. 둘 다 물러서지 않거나, 둘 다 입을 닫아 버리기 쉽습니다. 먼저 손을 내미는 쪽이 지는 것이 아니라는 약속을 미리 해 두면 좋습니다. 상대의 고집에서 내 모습이 보인다면 그만큼 이해하기도 쉽습니다. 같은 자리를 두고 겨루기보다 각자 잘하는 몫을 나누면 다툴 일이 줄어듭니다.',
        together: '취향이 비슷해 무엇을 해도 편안합니다. 좋아하는 곳을 다시 찾아가거나 같은 취미를 오래 이어 가는 일이 잘 맞습니다. 여기에 가끔 낯선 것을 하나씩 더해 보세요. 가 보지 않은 동네를 걷거나 둘 다 처음인 수업을 들어 보는 식입니다. 익숙함 위에 새로움이 얹히면 닮은 두 사람의 시간이 지루해지지 않습니다.',
        last: '거울처럼 닮은 사이는 편안함이 가장 큰 선물입니다. 편안함에 기대되, 서로를 당연하게 여기지 않는 마음만 지키면 됩니다.',
      },
      output: {
        talk: '{A}은 먼저 묻고 챙기는 말을 자주 하고, {B}은 그 말에 힘을 얻어 자기 이야기를 꺼냅니다. 이야기가 자연스럽게 {A}에게서 {B}에게 흘러갑니다. 그러다 보면 {A}의 속마음은 뒤로 밀리기 쉽습니다. {B}이 "오늘은 어땠어?" 하고 먼저 물어 주는 것만으로도 균형이 잡힙니다. {A}은 조언을 건네기 전에, 조언을 바라는지 그냥 들어 주기를 바라는지 한 번 물어보세요.',
        clash: '{A}은 주는 만큼 알아주기를 바라고, {B}은 받는 것에 익숙해져 고마움을 말로 꺼내지 않게 되기 쉽습니다. 서운함은 대개 여기서 시작됩니다. {A}은 힘들 때 힘들다고 말해도 괜찮습니다. 참다가 한꺼번에 말하면 듣는 쪽은 영문을 모릅니다. {B}은 챙김이 간섭처럼 느껴질 때 짜증을 내기보다 "여기까지는 내가 해 볼게" 하고 선을 부드럽게 알려 주세요.',
        together: '{B}이 새로 시작하는 일을 {A}이 곁에서 거들 때 두 사람의 호흡이 가장 좋습니다. 함께 배우거나 무엇을 만들어 가는 일이 잘 맞습니다. 가끔은 자리를 바꿔 보세요. {B}이 함께할 일정을 통째로 계획하고 {A}은 따라가기만 하는 날을 만드는 것입니다. 받는 기쁨을 {A}도 누려 보면 주는 마음이 더 오래갑니다.',
        last: '주는 사람과 받는 사람이 정해진 듯 보여도, 고마움이 오가는 한 이 흐름은 둘 모두를 키웁니다. 가끔은 흐름을 거꾸로 돌려 보세요.',
      },
      wealth: {
        talk: '{A}은 결론과 방향을 먼저 말하는 편이고, {B}은 그 말을 듣고 자기 생각을 맞춰 보는 편입니다. 일이 빨리 정해지는 것은 좋지만 {B}의 말이 줄어들 수 있습니다. {A}은 의견을 내기 전에 "너는 어떻게 하고 싶어?" 하고 먼저 물어보세요. {B}은 다 정해진 뒤에 말하기보다 생각이 덜 익었더라도 중간에 꺼내는 편이 좋습니다. 속도가 다를 뿐 틀린 것이 아니라는 점을 서로 기억해 주세요.',
        clash: '{A}은 답답함을 느끼고 {B}은 눌리는 느낌을 받을 때 부딪힙니다. {A}의 "이렇게 하자"가 {B}에게는 "네 생각은 필요 없어"로 들릴 수 있습니다. 다툼이 생기면 {A}은 목소리를 낮추고 기다리는 시간을 가져 보세요. {B}은 물러서서 참기보다 싫은 것과 괜찮은 것을 또렷하게 말해 주세요. 정하는 사람을 일마다 바꿔 보는 것도 좋은 방법입니다.',
        together: '목표가 뚜렷한 일을 함께 하면 잘 굴러갑니다. {A}이 큰 그림을 잡고 {B}이 빠진 곳을 살피는 식입니다. 행사 준비, 여행 계획, 함께 맡은 과제 같은 일이 그렇습니다. 쉬어 가는 시간만큼은 {B}이 고른 대로 따라가 보세요. {A}이 한 걸음 뒤에서 걷는 날이 있어야 {B}의 취향이 드러나고 둘의 균형도 맞춰집니다.',
        last: '이끄는 힘과 맞춰 주는 힘이 만나면 멀리 갑니다. 이끄는 쪽이 자주 묻고, 따르는 쪽이 분명히 말할수록 좋은 짝이 됩니다.',
      },
    },
    love: [
      '곧게 뻗는 큰 나무처럼, 마음을 정하면 한결같이 지키려는 사람입니다. 앞장서서 이끌고 책임지려는 마음이 큽니다. 굽히는 것을 어려워해 사과가 늦어질 때가 있습니다. 믿고 맡겨 주는 말에 가장 힘을 얻습니다.',
      '덩굴과 풀꽃처럼 부드럽게 다가가 상대에게 맞춰 주는 사람입니다. 분위기를 살피고 곁을 지키는 힘이 좋습니다. 맞추다 보면 정작 자기 바람을 말하지 못할 때가 있습니다. "너는 어떻게 하고 싶어?"라는 물음이 큰 선물이 됩니다.',
      '한낮의 해처럼 마음을 숨기지 않고 환하게 표현하는 사람입니다. 좋아하면 좋아한다고 말하고, 함께 있는 자리를 밝게 만듭니다. 기분이 얼굴에 바로 드러나 오해를 살 때도 있습니다. 반응해 주고 함께 웃어 주는 사람 곁에서 가장 빛납니다.',
      '촛불처럼 조용하고 따뜻하게 곁에 있는 사람을 오래 비추는 사람입니다. 작은 변화도 알아채고 세심하게 챙깁니다. 서운함을 속에 오래 품을 때가 있어, 마음을 말로 꺼내는 연습이 도움이 됩니다. 다정한 말 한마디를 오래 기억합니다.',
      '큰 산처럼 자리를 지키며 묵묵히 받쳐 주는 사람입니다. 쉽게 흔들리지 않아 곁에 있으면 든든합니다. 표현이 적어 무심해 보일 때가 있지만 마음은 깊습니다. 재촉하지 않고 기다려 주는 사람에게 천천히 속을 엽니다.',
      '기름진 밭처럼 상대를 품고 길러 주는 사람입니다. 필요한 것을 먼저 알아채 챙기고, 일상을 편안하게 만듭니다. 걱정이 많아 혼자 속을 끓일 때가 있습니다. 고맙다는 말과 "덕분이야"라는 말이 큰 힘이 됩니다.',
      '단단한 쇠처럼 맺고 끊음이 분명하고 의리를 지키는 사람입니다. 좋고 싫음을 돌려 말하지 않아 믿음이 갑니다. 말이 곧아 차갑게 들릴 때가 있으니 한 박자 부드럽게 건네면 좋습니다. 약속을 지키는 모습에 마음을 엽니다.',
      '잘 다듬은 보석처럼 섬세하고 기준이 또렷한 사람입니다. 작은 정성과 예의를 소중히 여기고, 상대를 꼼꼼히 챙깁니다. 예민한 만큼 상처도 쉽게 받아 마음을 닫을 때가 있습니다. 존중하는 말투와 사소한 배려에 크게 움직입니다.',
      '넓은 바다처럼 품이 크고 생각이 자유로운 사람입니다. 상대를 가두지 않고 있는 그대로 받아들입니다. 흘러가는 대로 두다 보면 무심해 보일 때가 있습니다. 함께 새로운 곳을 보고 이야기를 나누는 시간에 가까워집니다.',
      '봄비처럼 조용히 스며들어 마음을 적시는 사람입니다. 상대의 기분을 잘 읽고 말없이 위로할 줄 압니다. 생각이 많아 혼자 앞서 걱정할 때가 있습니다. 안심시켜 주는 말과 꾸준한 연락이 편안함을 줍니다.',
    ],
    yy: {
      same: '두 사람의 일간은 음양이 같습니다. 움직이는 박자와 쉬는 박자가 비슷해 함께할 때 리듬을 맞추기 쉽습니다. 대신 둘이 함께 달리거나 함께 가라앉기 쉽습니다. 한 사람이 지칠 때 다른 사람이 일부러 쉬어 가자고 말해 주면 좋습니다.',
      diff: '두 사람의 일간은 음양이 다릅니다. 한 사람이 밖으로 나설 때 다른 사람은 안을 살피는 식으로 박자가 엇갈립니다. 이 엇갈림 덕분에 서로의 빈 곳이 채워집니다. 박자가 다르다는 것을 알고 기다려 주면 좋은 균형이 됩니다.',
    },
    fill: [
      '{B}의 여덟 글자에는 목(木)이 보이지 않고 {A}에게는 넉넉합니다. 시작하고 뻗어 가는 힘을 {A}이 보태 줄 수 있습니다. 망설여지는 일 앞에서 {A}의 "일단 해 보자"가 {B}에게 도움이 됩니다.',
      '{B}의 여덟 글자에는 화(火)가 보이지 않고 {A}에게는 넉넉합니다. 드러내고 표현하는 힘을 {A}이 보태 줄 수 있습니다. {A}의 밝은 표현이 {B}의 마음을 밖으로 꺼내 줍니다.',
      '{B}의 여덟 글자에는 토(土)가 보이지 않고 {A}에게는 넉넉합니다. 받쳐 주고 중심을 잡는 힘을 {A}이 보태 줄 수 있습니다. 마음이 흔들릴 때 {A}의 차분함이 {B}에게 기댈 자리가 됩니다.',
      '{B}의 여덟 글자에는 금(金)이 보이지 않고 {A}에게는 넉넉합니다. 정리하고 매듭짓는 힘을 {A}이 보태 줄 수 있습니다. 일이 늘어질 때 {A}의 결단이 {B}의 짐을 덜어 줍니다.',
      '{B}의 여덟 글자에는 수(水)가 보이지 않고 {A}에게는 넉넉합니다. 생각하고 헤아리는 힘을 {A}이 보태 줄 수 있습니다. 서두르게 될 때 {A}의 깊은 생각이 {B}에게 쉼표가 됩니다.',
    ],
    fillNone: '두 사람의 오행을 나란히 놓고 보면, 한 사람에게 없는 기운을 다른 사람이 넉넉히 가진 곳이 눈에 띄지 않습니다. 모자란 곳을 채워 준다기보다 비슷한 것을 나누어 가진 사이입니다. 그만큼 함께 새로운 기운을 찾아 나서는 일이 도움이 됩니다.',
    day: {
      intro: '일지는 태어난 날의 아래 글자로, 가까운 사이에서 드러나는 속마음과 생활 습관을 뜻합니다.',
      same: '두 사람은 일지가 같습니다. 쉬는 방식과 편안해하는 자리가 닮아 함께 지내기 편합니다. 닮은 만큼 같은 일에 함께 예민해질 수 있으니, 그럴 때는 한 사람이 먼저 숨을 고르면 됩니다.',
      combine: '두 사람의 일지는 옛날부터 "육합"이라 부르는 짝입니다. 함께 지낼수록 손발이 맞고, 함께 맡은 일을 자연스럽게 나누게 됩니다. 편안함에 익숙해져 표현이 줄지 않도록 고맙다는 말을 아끼지 마세요.',
      triad: '두 사람의 일지는 "삼합"으로 묶이는 사이입니다. 바라보는 방향이 비슷해 같은 목표를 두고 힘을 모으기 좋습니다. 함께 무언가를 이루어 갈 때 사이가 더 단단해집니다. 일 이야기만 하다 마음 이야기를 놓치지 않도록 해 주세요.',
      clash: '두 사람의 일지는 서로 마주 보는 자리("충")에 있습니다. 생활 습관이나 쉬는 방식이 달라 처음에는 낯설 수 있습니다. 나쁘다는 뜻이 아니라 서로에게 없는 반대쪽을 가졌다는 뜻입니다. 연락하는 시간이나 약속을 잡는 방식 같은 작은 규칙을 미리 정해 두면 한결 편안합니다.',
      none: '두 사람의 일지는 특별히 묶이거나 마주 보는 자리가 아닙니다. 서로의 생활 방식이 유난히 잘 맞지도, 크게 걸리지도 않는 담담한 사이입니다. 그만큼 함께 지내는 방식을 두 사람이 바라는 대로 만들어 갈 수 있습니다. 좋아하는 하루의 모습을 서로 이야기해 보세요.',
    },
    year: {
      intro: '띠는 태어난 해의 아래 글자로, 바깥에서 사람을 대하고 어울리는 모습을 뜻합니다.',
      same: '두 사람은 띠가 같습니다. 세상을 보는 눈높이가 비슷해 이야기가 잘 통합니다. 친구 같은 편안함이 이 사이의 바탕이 됩니다.',
      combine: '두 사람의 띠는 "육합"으로 짝이 되는 사이입니다. 특별한 까닭이 없어도 왠지 편안하게 느껴지는 조합입니다. 여럿이 함께하는 자리에서도 서로를 자연스럽게 받쳐 줍니다.',
      triad: '두 사람의 띠는 "삼합"으로 묶이는 사이입니다. 어울리는 사람들과 좋아하는 분위기가 비슷해 함께 다니기 좋습니다. 어느 모임에 가도 함께 잘 섞이는 조합으로 여겨 왔습니다.',
      clash: '두 사람의 띠는 서로 마주 보는 자리("충")에 있습니다. 사람을 사귀는 방식이나 바깥 활동의 취향이 다를 수 있습니다. 옛날에는 조심하라고 했지만, 띠 하나로 사이가 정해지지는 않습니다. 서로의 친구와 모임을 존중해 주면 충분합니다.',
      none: '두 사람의 띠는 특별히 묶이거나 마주 보는 자리가 아닙니다. 띠만으로는 맞는 점도 걸리는 점도 크지 않은 무난한 사이입니다. 두 사람이 함께 쌓아 가는 시간이 이 부분을 채워 갑니다.',
    },
  };
  var matchMoreEn = {
    heads: { love: 'How each of you relates', talk: 'When you talk', clash: 'When you clash', together: 'Good things to do together', yy: 'The rhythm of yin and yang', fill: 'Through the five elements', day: 'Through the day branch', year: 'Through the year animal', last: 'One last word' },
    note: 'This reading centers on the two day masters and also compares yin and yang, the five elements, the day branches and the year animals. It is not a score of good or bad. Read it as a clue to understanding each other.',
    rel: {
      combine: {
        talk: 'You two speak in quite different ways. One starts from the conclusion while the other walks through the story first. Even so, the gaps somehow fill in as you talk. Hear each other out, then check once: "So this is what you mean?" You will often find you meant the same thing in different words. When things are urgent, talking face to face suits you better than short messages.',
        clash: 'The better you fit, the higher your expectations tend to grow. Small things you let pass, thinking the other person would surely understand, pile up and come out all at once. When a quarrel starts, say what hurt before deciding who is right. Remembering that you are different people helps the anger cool. Try to settle it within the day, but take a short break first when feelings run high.',
        together: 'Your strengths show in things with separate roles: a trip where one plans and the other sets the mood, or a project where one comes up with the ideas and the other finishes things off. Trying something new together is also good. Sharing what each of you noticed makes the same day twice as rich.',
        last: 'You fit well because you differ, and for the same reason it is sometimes hard. This pair shines most when you enjoy the difference instead of trying to fix it.',
      },
      same: {
        talk: 'You two speak at a similar pace and in a similar tone. One starts a sentence and the other can finish it. Because you are alike, you sometimes skip things, assuming they go without saying. Say the important things out loud to check. Finding a small difference where you assumed agreement often deepens the conversation. When one of you shares a worry, a word of agreement helps before a solution does.',
        clash: 'People who are alike also clash alike. Both refuse to step back, or both go silent. It helps to agree in advance that reaching out first is not losing. If you see yourself in the other person\'s stubbornness, that also makes it easier to understand. Dividing things up by what each of you does well, instead of competing for the same spot, leaves less to fight about.',
        together: 'Your tastes are similar, so almost anything you do together feels easy. Going back to a favorite place or keeping up the same hobby for years suits you. Add something unfamiliar now and then. Walk around a neighborhood you have never visited, or take a class that is new to both of you. A little novelty on top of the familiar keeps your time together from going stale.',
        last: 'For two people as alike as mirror images, ease is the greatest gift. Lean on that ease, and just take care not to take each other for granted.',
      },
      output: {
        talk: '{A} is often the first to ask and to show care, and {B} draws strength from that and opens up. The conversation naturally flows from {A} to {B}. Along the way, what {A} feels can get pushed to the back. Balance returns when {B} simply asks first, "How was your day?" Before giving advice, {A} can ask whether advice is wanted or just a listening ear.',
        clash: '{A} hopes the giving will be noticed, while {B} can get used to receiving and stop saying thanks out loud. Hurt feelings usually start here. It is fine for {A} to say so when things are hard. Holding it in and then letting it all out at once leaves the listener puzzled. When care starts to feel like interference, {B} can gently draw the line with "I\'ll try this part myself" instead of snapping.',
        together: 'You are at your best together when {A} lends a hand with something {B} is just starting. Learning together or making something together suits you. Switch places now and then. Set aside a day when {B} plans everything you do together and {A} simply follows along. When {A} gets to enjoy receiving too, the wish to give lasts longer.',
        last: 'It may look as if the giver and the receiver are fixed, but as long as thanks go back and forth, this flow helps both of you grow. Turn the flow around sometimes.',
      },
      wealth: {
        talk: '{A} tends to state the conclusion and the direction first, and {B} tends to listen and fit their own thoughts to it. Things get decided fast, which is good, but {B} may end up saying less. Before giving an opinion, {A} can ask first, "What would you like to do?" It is better for {B} to speak up midway, even with half-formed thoughts, than to wait until everything is settled. Remember that a different pace is only different, not wrong.',
        clash: 'You clash when {A} feels frustrated and {B} feels pushed down. "Let\'s do it this way" from {A} can sound to {B} like "Your opinion isn\'t needed." In a quarrel, {A} can speak more quietly and leave some time to wait. Instead of backing down and putting up with it, {B} can say clearly what is fine and what is not. Taking turns being the one who decides, from one matter to the next, also works well.',
        together: 'Things with a clear goal go well for you. {A} holds the big picture and {B} checks for what is missing. Preparing an event, planning a trip or handling a task you have taken on together are good examples. When it is time to relax, go with what {B} picks. It takes days when {A} walks a step behind for the tastes of {B} to show and for the two of you to stay in balance.',
        last: 'Someone who leads and someone who adapts go far together. The more the one who leads asks, and the more the one who follows speaks plainly, the better the pair.',
      },
    },
    love: [
      'Like a tall tree growing straight, this person stays true to a decision once their mind is made up. They like to take the lead and take responsibility. Bending is hard for them, so apologies can come late. Words of trust give them the most strength.',
      'Like a vine or a wildflower, this person approaches gently and adapts to the other person. They are good at reading the mood and staying close. While adapting, they may never get around to saying what they themselves want. The question "What would you like to do?" is a great gift to them.',
      'Like the midday sun, this person shows feelings openly and brightly. When they like someone they say so, and they light up the room. Their mood shows on their face at once, which can cause misunderstandings. They shine most beside someone who responds and laughs along.',
      'Like a candle, this person quietly and warmly lights the people close to them for a long time. They notice small changes and are attentive to details. They can hold on to a hurt for a long time, so practicing putting feelings into words helps. A single kind word stays with them for a long time.',
      'Like a great mountain, this person stays put and offers quiet support. They are not easily shaken, so being near them feels reassuring. They express little and may seem indifferent, but their feelings run deep. They open up slowly to someone who waits without pushing.',
      'Like fertile soil, this person embraces and nurtures the other person. They are the first to notice what is needed, and they make everyday life comfortable. They worry a lot and may stew over things alone. "Thank you" and "It is thanks to you" give them great strength.',
      'Like solid iron, this person is decisive and loyal. They say plainly what they like and dislike, which builds trust. Their directness can sound cold, so softening the delivery a little helps. They open up to someone who keeps promises.',
      'Like a well-cut gem, this person is delicate and has clear standards. They value small gestures and good manners, and they look after the other person attentively. Being sensitive, they are easily hurt and may close up. A respectful tone and small kindnesses move them greatly.',
      'Like the wide sea, this person is big-hearted and free-thinking. They do not hem the other person in, and they accept them as they are. Because they let things take their course, they can seem indifferent. They grow close to someone by seeing new places and talking together.',
      'Like spring rain, this person seeps in quietly and soothes the heart. They read moods well and know how to comfort without words. They think a lot and may worry ahead on their own. Reassuring words and regular contact put them at ease.',
    ],
    yy: {
      same: 'Your day masters are both yin or both yang. You move and rest at a similar pace, so it is easy to fall into step when you are together. On the other hand, you tend to speed up together or sink together. When one of you is tired, it helps if the other makes a point of suggesting a rest.',
      diff: 'Your day masters differ in yin and yang. When one steps outward the other looks inward, so your rhythms are offset. Thanks to this offset, each of you fills in what the other lacks. Knowing that your rhythms differ and waiting for each other makes for a good balance.',
    },
    fill: [
      'Wood does not appear in the eight letters of {B}, while {A} has plenty. {A} can add the power to start and reach out. When {B} hesitates over something, a "Let\'s just try it" from {A} helps.',
      'Fire does not appear in the eight letters of {B}, while {A} has plenty. {A} can add the power to show and express. The bright expressiveness of {A} helps draw out what {B} feels.',
      'Earth does not appear in the eight letters of {B}, while {A} has plenty. {A} can add the power to support and steady. When {B} feels unsettled, the calm of {A} offers something to lean on.',
      'Metal does not appear in the eight letters of {B}, while {A} has plenty. {A} can add the power to sort things out and bring them to a close. When things drag on, the decisiveness of {A} lightens the load for {B}.',
      'Water does not appear in the eight letters of {B}, while {A} has plenty. {A} can add the power to think and weigh things. When things get rushed, the deep thinking of {A} gives {B} a moment to pause.',
    ],
    fillNone: 'With your five elements placed side by side, there is no clear spot where one of you lacks an element that the other has in plenty. Rather than filling gaps for each other, you share similar things. That makes it all the more helpful to go looking for new energy together.',
    day: {
      intro: 'The day branch is the lower letter of the day of birth. It stands for the inner feelings and everyday habits that show between people who are close.',
      same: 'You two share the same day branch. You rest in similar ways and feel at ease in similar places, so being around each other is comfortable. Being alike, you may both get touchy over the same thing. When that happens, one of you can take a breath first.',
      combine: 'Your day branches form a pair long called a "six harmony". The more time you spend together, the more in step you become, and you naturally divide up whatever you take on together. Do not let that ease make you say less. Be generous with your thanks.',
      triad: 'Your day branches belong to the same "three harmony" group. You look in a similar direction, so you work well together toward a shared goal. The bond grows stronger as you achieve things together. Take care not to talk only about tasks and lose sight of how each of you feels.',
      clash: 'Your day branches sit opposite each other, in what is called a "clash". Your everyday habits and ways of resting differ, which may feel unfamiliar at first. This does not mean anything bad. It means each of you has the opposite side that the other lacks. Agreeing on small rules in advance, such as when to get in touch or how to make plans, makes things much easier.',
      none: 'Your day branches are neither linked nor opposite. Your everyday ways neither match especially well nor rub against each other, so this is an even-tempered pairing. That leaves you free to shape the way you spend time together as you both wish. Tell each other what a good day looks like to you.',
    },
    year: {
      intro: 'The year animal is the lower letter of the year of birth. It stands for how a person meets and gets along with people out in the world.',
      same: 'You two share the same year animal. You see the world from a similar vantage point, so conversation flows easily. A friendly ease is the foundation of this pair.',
      combine: 'Your year animals form a "six harmony" pair. This is a combination that somehow feels comfortable for no particular reason. In a group, too, you naturally back each other up.',
      triad: 'Your year animals belong to the same "three harmony" group. You like similar company and similar atmospheres, so it is easy to go places together. It has long been seen as a combination that blends in well together in any gathering.',
      clash: 'Your year animals sit opposite each other, in what is called a "clash". You may differ in how you make friends and in what you like to do when you go out. Old sayings urged caution, but a year animal alone does not decide a relationship. Respecting the friends and social circles each of you has is enough.',
      none: 'Your year animals are neither linked nor opposite. By the year animal alone, this is an easygoing pairing in which nothing fits especially well and nothing gets in the way. The time you spend together fills in this part.',
    },
  };
  // care: 오래 가려면 (일간 관계마다)
  var careKo = {
    combine: '이 사이가 오래 가려면 다름을 숙제가 아니라 재산으로 여기는 마음이 필요합니다. 상대가 내 방식대로 하지 않는다고 서운해하기보다, 그 방식이 어디에서 왔는지 물어보세요. 각자 혼자 보내는 시간도 일부러 남겨 두면 좋습니다. 떨어져 있다가 다시 만났을 때 나눌 이야기가 생기고, 반가움도 새로워집니다. 한 해에 한 번쯤은 두 사람이 함께 정한 약속을 돌아보고 고쳐 보세요.',
    same: '이 사이가 오래 가려면 닮음에만 기대지 않는 마음이 필요합니다. 둘 다 약한 부분은 같이 비어 있기 쉬우니, 그 자리는 함께 배우거나 주변의 도움을 받는 편이 좋습니다. 서로의 가장 든든한 편이 되어 주되, 가끔은 듣기 싫은 말도 솔직하게 해 주세요. 닮은 사람의 충고는 다른 누구의 말보다 잘 와닿습니다. 각자의 친구와 취미를 따로 지켜 두면 함께하는 시간이 더 반가워집니다.',
    output: '이 사이가 오래 가려면 주고받는 양을 가끔 헤아려 보는 마음이 필요합니다. {A}은 주는 일에서 보람을 얻지만, 자기 몫의 쉼과 즐거움도 챙겨야 지치지 않습니다. {B}은 받은 것을 크게 갚으려 하기보다 작게 자주 돌려주세요. 따뜻한 말 한마디, 먼저 건네는 안부가 그것입니다. {B}이 스스로 해낸 일을 {A}이 함께 기뻐해 줄 때, 이 관계는 기대는 사이에서 함께 자라는 사이가 됩니다.',
    wealth: '이 사이가 오래 가려면 힘의 기울기를 가끔 살펴보는 마음이 필요합니다. {A}은 잘 이끄는 만큼 책임도 혼자 지려 하기 쉬우니, 짐을 나누는 법을 익혀 보세요. {B}은 맞춰 주는 데 익숙해지다 보면 자기 바람을 잊기 쉽습니다. 하고 싶은 일을 먼저 꺼내는 연습이 도움이 됩니다. 큰일은 함께 정하고 작은 일은 번갈아 정하는 규칙을 두면 편안합니다. 서로의 방식을 고치기보다 고마워할 때 균형이 잡힙니다.',
  };
  var careEn = {
    combine: 'For this pair to last, treat your differences as an asset, not as homework. Instead of feeling hurt that the other person does not do things your way, ask where their way comes from. Make a point of leaving each of you some time alone. Meeting again after time apart gives you things to talk about and makes you glad to see each other afresh. About once a year, look back at the agreements you have made together and adjust them.',
    same: 'For this pair to last, do not rely on likeness alone. You tend to be weak in the same places, so those gaps can stay unfilled. Learn those things together or accept help from people around you. Be each other\'s firmest ally, and sometimes say honestly what is hard to hear. Advice from someone so alike often lands better than advice from anyone else. Keeping your own friends and hobbies makes your time together all the more welcome.',
    output: 'For this pair to last, take stock now and then of how much flows each way. {A} finds meaning in giving, but also needs a share of rest and enjoyment to keep from wearing out. It is better for {B} to give back in small ways often than to repay in one grand gesture. A warm word, or being the first to ask how things are, is enough. When {A} shares the joy of what {B} achieves independently, this bond turns from one of leaning into one of growing together.',
    wealth: 'For this pair to last, check the balance of power now and then. {A} leads well and so tends to shoulder the responsibility alone. Learning to share the load helps. {B} is used to adapting and can lose sight of their own wishes, so it helps to practice being the first to say what they want. A rule of deciding big things together and taking turns on small things keeps you both at ease. Balance comes from appreciating how the other person does things, not from trying to change it.',
  };
  Object.keys(careKo).forEach(function (k) { matchMoreKo.rel[k].care = careKo[k]; matchMoreEn.rel[k].care = careEn[k]; });
  matchMoreKo.heads.care = '오래 가려면'; matchMoreEn.heads.care = 'For the long run';
  [matchMoreKo, matchMoreEn].forEach(function (m) { m.rel.resource = swapAB(m.rel.output); m.rel.power = swapAB(m.rel.wealth); });
  var matchMore = { ko: matchMoreKo, en: matchMoreEn };

  return { names: names, dayMasters: dayMasters, elementTexts: elementTexts, yearTexts: yearTexts, luckTexts: luckTexts, matchTexts: matchTexts, matchMore: matchMore };
});
