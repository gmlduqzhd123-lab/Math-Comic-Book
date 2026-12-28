// 기존 36개 미션과 별도로, 단원 내 다른 개념도 확인해 본다.
const reviewCards = [
  [
    [
      '괄호의 역할',
      10,
      '8 + 4 × 2를 24가 되게 바꾸려면?',
      ['(8 + 4) × 2', '8 + (4 × 2)'],
      0,
      '진열대의 8개까지 함께 두 배가 돼.',
    ],
    [
      '같은 순위',
      13,
      '12 ÷ 4 × 2에서 먼저 계산할 부분은?',
      ['4 × 2', '12 ÷ 4'],
      1,
      '곱셈과 나눗셈이 함께 있으면 왼쪽부터 계산해.',
    ],
  ],
  [
    [
      '공약수',
      31,
      '빨강 12개, 파랑 18개를 색깔별로 똑같이 나눠 담아. 가능한 수레 수를 모두 고른 것은?',
      ['1, 2, 3, 6', '2, 3, 4, 6'],
      0,
      '두 수를 모두 나누어떨어지게 하는 수를 찾아. 4로는 18이 나누어떨어지지 않아.',
    ],
    [
      '최대공약수',
      33,
      '24cm와 36cm의 끈을 남김없이 같은 길이로 잘라. 가장 긴 한 조각은?',
      ['6cm', '12cm'],
      1,
      '12cm씩 자르면 각각 2조각과 3조각이 돼.',
    ],
  ],
  [
    [
      '거꾸로 찾기',
      46,
      '누를 때마다 종이 인형 3명! 21명을 만들려면?',
      ['7번', '18번'],
      0,
      '인형 수를 3으로 나누면 누른 횟수야.',
    ],
    [
      '규칙 확인',
      55,
      '부스보다 명찰이 3개 더 많아. 부스가 6개라면?',
      ['10개', '9개'],
      1,
      '짝마다 3개 차이가 나는지 확인해.',
    ],
  ],
  [
    [
      '기약분수',
      68,
      '18/24를 기약분수로 나타내면?',
      ['9/12', '3/4'],
      1,
      '둘 다 크기는 같아. 분자와 분모가 1 외에 공약수가 없는 것은 3/4이야.',
    ],
    ['분수와 소수', 74, '3/5과 0.58 중 더 큰 수는?', ['3/5', '0.58'], 0, '3/5 = 60/100 = 0.60이야.'],
  ],
  [
    [
      '받아올림',
      87,
      '3/4컵과 2/3컵을 합쳐 한 컵을 채우면 얼마가 남지?',
      ['5/12컵', '1/12컵'],
      0,
      '9칸과 8칸을 모아 12칸을 덜어 내면 5칸이 남아.',
    ],
    [
      '받아내림',
      93,
      '3과 1/4에서 한 컵을 12칸으로 바꿔. 2컵과 몇 칸이지?',
      ['13칸', '15칸'],
      1,
      '원래의 3칸에 바꾼 12칸을 더해.',
    ],
  ],
  [
    [
      '넓이 단위',
      107,
      '1m² 안에는 1cm² 타일이 몇 장 들어갈까?',
      ['100장', '10 000장'],
      1,
      '한 줄 100장씩 100줄이야.',
    ],
    [
      '사다리꼴',
      114,
      '윗변 4m, 아랫변 10m, 높이 6m인 사다리꼴의 넓이는?',
      ['42m²', '84m²'],
      0,
      '두 장을 이어 만든 평행사변형의 넓이 84m²를 반으로 나눠.',
    ],
    [
      '마름모',
      113,
      '두 대각선이 10m, 6m인 마름모의 넓이는?',
      ['60m²', '30m²'],
      1,
      '두 대각선 길이의 곱을 2로 나눠.',
    ],
  ],
  [
    [
      '올림',
      129,
      '표 231장이 필요해. 10장씩 사면 최소 몇 장을 살까?',
      ['230장', '240장'],
      1,
      '230장은 한 장이 모자라니까 한 묶음 더 사야 해.',
    ],
    [
      '버림',
      131,
      '298개를 10개씩 담으면 꽉 찬 상자에 들어간 물건은?',
      ['290개', '300개'],
      0,
      '상자 29개를 채우고 8개가 남아.',
    ],
  ],
  [
    [
      '대분수의 곱',
      157,
      '1과 1/4에 1과 3/5를 곱하면?',
      ['2', '1과 3/20'],
      0,
      '가분수로 바꾸면 5/4 × 8/5 = 2야.',
    ],
    [
      '곱의 크기',
      153,
      '길이 8cm의 끈을 더 길게 만드는 배율은?',
      ['3/4배', '5/4배'],
      1,
      '양수에 1보다 큰 수를 곱하면 원래보다 커져.',
    ],
  ],
  [
    [
      '합동',
      162,
      '돌려서 꼭 포개지는 두 삼각형의 대응각은?',
      ['항상 같다', '방향에 따라 다르다'],
      0,
      '돌리거나 뒤집어도 대응하는 각의 크기는 같아.',
    ],
    [
      '대칭축',
      167,
      '정사각형의 대칭축은 모두 몇 개?',
      ['2개', '4개'],
      1,
      '가로와 세로 방향에 하나씩, 대각선 두 개도 있어.',
    ],
  ],
  [
    ['소수점 위치', 196, '150에 무엇을 곱하면 1.5일까?', ['0.01', '0.1'], 0, '150의 1/100은 1.5야.'],
    [
      '어림하기',
      194,
      '한 번에 0.45m씩 네 번 이동하면 2m를 넘을까?',
      ['넘어', '못 넘어'],
      1,
      '한 번이 0.5m보다 짧아. 실제 거리는 1.8m야.',
    ],
  ],
  [
    [
      '겨냥도',
      210,
      '보이는 모서리가 9개인 직육면체의 숨은 모서리는?',
      ['3개', '4개'],
      0,
      '모서리 12개에서 보이는 9개를 빼면 돼.',
    ],
    [
      '평행과 수직',
      208,
      '직육면체의 한 면과 수직인 면은 몇 개?',
      ['2개', '4개'],
      1,
      '맞은편은 평행하고 둘레를 따라 만나는 네 면은 수직이야.',
    ],
  ],
  [
    [
      '가능성의 표현',
      229,
      '노란 공만 있는 주머니에서 파란 공이 나올 가능성은?',
      ['0', '1'],
      0,
      '파란 공이 없으니까 꺼낼 수 없어. 노란 공이 나올 가능성은 1이야.',
    ],
    [
      '실험 기록 읽기',
      232,
      '같은 조건에서 20번씩 뽑았어. 금빛 공이 다 주머니에서 16번, 라 주머니에서 5번 나왔어. 다음 결과를 어떻게 예상할까?',
      ['다 주머니에선 무조건 금빛', '다 주머니에서 금빛을 예상하지만 확실하지 않아'],
      1,
      '가장 많이 나온 색으로 예상해도 다음 결과가 정해지는 것은 아니야.',
    ],
  ],
];
function openReview(c, origin) {
  const cards = reviewCards[c - 1];
  openLab(
    'B' + c + ' · ' + (c === 12 ? '가능성 실험실' : '개념 더 풀기'),
    '<div class="flex"><button id="reviewBack">‹ ' +
      (origin ? '미션으로' : '수집함으로') +
      '</button><select id="reviewSel" aria-label="탐구 단원">' +
      units
        .map(
          (u, j) =>
            '<option value="' +
            (j + 1) +
            '" ' +
            (c === j + 1 ? 'selected' : '') +
            '>B' +
            (j + 1) +
            ' ' +
            esc(u.math) +
            '</option>',
        )
        .join('') +
      '</select></div>' +
      (c === 12 ? '<div id="chance"></div>' : '') +
      '<div id="concepts">' +
      cards
        .map(
          ([name, n, q, choices], i) =>
            '<section class="concept"><small>' +
            name +
            '　·　' +
            n +
            '쪽</small><h3>' +
            richText(q) +
            '</h3><div class="flex">' +
            choices
              .map(
                (a, j) => '<button data-card="' + i + '" data-opt="' + j + '">' + richText(a) + '</button>',
              )
              .join('') +
            '</div><p role="status"></p></section>',
        )
        .join('') +
      '</div>',
  );
  $('reviewSel').onchange = (e) => openReview(+e.target.value, origin);
  listen('reviewBack', () => (origin ? openQuest(origin.c, origin.l, origin) : bag()));
  const renderChoice = (el, scroll) => {
    const i = Number(el.dataset.card),
      j = Number(el.dataset.opt),
      card = cards[i];
    const row = el.closest('section'),
      right = j === card[4],
      answer = row.querySelector('p');
    for (const b of row.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === el));
    answer.className = 'response ' + (right ? '' : 'oops');
    answer.innerHTML = (right ? '맞았어! ' : '다시 생각해 봐. ') + richText(card[5]);
    if (scroll) answer.scrollIntoView({ block: 'nearest' });
  };
  $('concepts').onclick = (e) => {
    const el = e.target.closest('[data-card]');
    if (!el) return;
    setStudy('concept/' + c + '-' + el.dataset.card, Number(el.dataset.opt));
    renderChoice(el, true);
  };
  cards.forEach((card, i) => {
    const j = getStudy('concept/' + c + '-' + i);
    if (Number.isInteger(j) && card[3][j])
      renderChoice($('concepts').querySelector('[data-card="' + i + '"][data-opt="' + j + '"]'), false);
  });
  if (c === 12) chanceLab();
}
function chanceLab() {
  const box = $('chance');
  let kind = getStudy('chance/active') === 'balls' ? 'balls' : 'spin',
    choice = '',
    log = [],
    rotation = 0;
  function draw() {
    const spinner = kind === 'spin';
    box.innerHTML =
      '<h3>두 번 연속 파랑이 나올까?</h3><div class="flex"><button id="wheelTab" aria-pressed="' +
      spinner +
      '">돌림판</button><button id="bagTab" aria-pressed="' +
      !spinner +
      '">공 뽑기</button></div>' +
      '<p>' +
      (spinner
        ? '넓이가 같은 두 칸이야. 매번 공정하게 돌려.'
        : '금빛 2개, 파랑 2개야. 공을 뽑고 다시 넣어 섞어.') +
      ' 한 번에 파랑이 나올 가능성은 1/2이야.</p>' +
      '<div class="drawStage">' +
      (spinner
        ? '<div class="wheelMark">▼</div><div id="disk"><span>파랑</span><span>금빛</span></div>'
        : '<div class="marbles"><span>파</span><span>금</span><span>파</span><span>금</span></div>') +
      '</div>' +
      '<div class="flex"><button id="guessY">가능해</button><button id="guessN">불가능해</button></div>' +
      '<div id="chanceRun" hidden><div class="flex"><button class="action" id="trialOne">' +
      (spinner ? '한 번 돌리기' : '하나 뽑기') +
      '</button><button id="trialTen">10번 실험</button></div><div id="trialLog" role="status"></div></div><button id="trialClear">이 실험만 처음부터</button><p class="smallNote">돌림판과 공 뽑기 기록은 각각 이 브라우저에 남아요.</p>';
    listen('wheelTab', () => switchTool('spin'));
    listen('bagTab', () => switchTool('balls'));
    listen('trialClear', () => {
      setStudy('chance/' + kind, null);
      reset(kind);
    });
    for (const id of ['guessY', 'guessN'])
      listen(id, () => {
        if (log.length) return;
        choice = id;
        persist();
        for (const k of ['guessY', 'guessN']) $(k).setAttribute('aria-pressed', id === k);
        $('chanceRun').hidden = false;
        $('trialLog').textContent = '예상과 실제 결과를 비교해 보자.';
        if (!restoring) $('chanceRun').scrollIntoView({ block: 'nearest' });
      });
    listen('trialOne', () => trial(1));
    listen('trialTen', () => trial(10));
  }
  let restoring = false;
  function persist() {
    if (!restoring) setStudy('chance/' + kind, { choice, log });
  }
  function restore() {
    const saved = getStudy('chance/' + kind);
    if (!saved || !['guessY', 'guessN'].includes(saved.choice) || !Array.isArray(saved.log)) return;
    restoring = true;
    $(saved.choice).click();
    log = saved.log.filter((x) => typeof x === 'boolean');
    if (log.length) trial(0);
    restoring = false;
  }
  function switchTool(next) {
    if (kind === next) return;
    setStudy('chance/active', next);
    reset(next);
    restore();
  }
  function reset(next) {
    kind = next;
    choice = '';
    log = [];
    rotation = 0;
    draw();
  }
  function trial(n) {
    if (!choice) return;
    for (let j = 0; j < n; j++) log.push(Math.random() < 0.5);
    persist();
    const blue = log.filter(Boolean).length,
      last = log.at(-1),
      pair = log.some((v, j) => v && log[j - 1]);
    if ($('disk')) {
      rotation = (Math.floor(rotation / 360) + 2) * 360 + (last ? 90 : 270);
      $('disk').style.transform = 'rotate(' + rotation + 'deg)';
      for (const label of $('disk').children) label.style.transform = 'rotate(-' + rotation + 'deg)';
    }
    for (const id of ['guessY', 'guessN']) $(id).disabled = true;
    $('trialLog').innerHTML =
      '<p><b>이번 결과　' +
      (last ? '파랑' : '금빛') +
      '</b>　총 ' +
      log.length +
      '번</p><div class="tokens">' +
      log
        .slice(-20)
        .map((v) => '<i class="' + (v ? 'blue' : 'yellow') + '">' + (v ? '파' : '금') + '</i>')
        .join('') +
      '</div><p>' +
      (log.length > 20 ? '최근 20번 표시 · ' : '') +
      '전체 파랑 ' +
      blue +
      '번, 금빛 ' +
      (log.length - blue) +
      '번</p>' +
      '<p class="explain">' +
      (pair
        ? '두 번 연속 파랑이 나왔어! '
        : log.length < 2
          ? '한 번 더 해 볼까? '
          : '아직 두 번 연속 파랑은 없었어. ') +
      (log.length >= 2
        ? (pair
            ? choice === 'guessY'
              ? '예상이 맞았어. '
              : '예상과 달랐지? '
            : '첫 번째가 파랑이어도 다음에 파랑이 나올 수 있어. ') +
          '매번 반반이어도 두 색이 꼭 번갈아 나오지는 않아.'
        : '') +
      '</p>';
    if (!restoring) $('chanceRun').scrollIntoView({ block: 'nearest' });
  }
  draw();
  restore();
}
