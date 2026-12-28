// 한 문항의 도구는 창을 닫을 때까지 독립적으로 움직인다.
function practice(c, l = grade) {
  const place = $('practice'),
    key = c + '-' + l;
  const array = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const sum = (v) => v.reduce((a, b) => a + b, 0);
  const action = (name, label, pressed) =>
    '<button type="button" data-do="' +
    name +
    '" ' +
    (pressed === undefined ? '' : 'aria-pressed="' + pressed + '"') +
    '>' +
    label +
    '</button>';
  const buttons = (list) =>
    '<div class="actButtons">' +
    list.map((q, i) => (typeof q === 'string' ? action(i, q) : action(...q))).join('') +
    '</div>';
  const bar = (all, n, col = '#00827e', label = '') =>
    '<div class="strip" style="--cells:' +
    all +
    ';--fill:' +
    col +
    '" aria-label="' +
    label +
    '">' +
    array(all, (i) => '<i class="' + (i < n ? 'painted' : '') + '"></i>') +
    '</div>';
  const fig = (v) => '<svg class="actFig" viewBox="0 0 320 155" aria-hidden="true">' + v + '</svg>';
  const dots = (n, m = 0) =>
    '<div class="counters">' + array(n, (i) => '<i class="' + (i < m ? 'active' : '') + '"></i>') + '</div>';
  place.innerHTML =
    '<section class="tool taskTool" data-activity="' +
    key +
    '"><div class="toolTitle"><strong id="actTitle"></strong><button id="actRestart">처음부터</button></div><p id="actLead"></p><div id="model"></div><div id="actBtns"></div><output id="toolInfo" aria-live="polite"></output></section>';
  $('actRestart').onclick = () => practice(c, l);
  const shell = (title, lead) => {
    $('actTitle').textContent = title;
    $('actLead').textContent = lead;
  };
  const out = (s) => ($('toolInfo').textContent = s);
  function update(paint, op) {
    const render = () => {
      const [img, ops, value] = paint();
      $('model').innerHTML = img;
      $('actBtns').innerHTML = buttons(ops);
      out(value);
    };
    render();
    place.onclick = (e) => {
      let q = e.target.closest('[data-do]');
      if (!q || !place.contains(q)) return;
      let k = q.dataset.do;
      op(+k, k);
      render();
      place.querySelector('[data-do="' + k + '"]')?.focus({ preventScroll: true });
    };
  }
  function slide(title, lead, min, max, start, make, step = 1) {
    shell(title, lead);
    place.onclick = null;
    $('actBtns').innerHTML =
      '<div class="slideGroup">' +
      action('minus', '−') +
      '<input id="slider" aria-label="' +
      title +
      '" type="range" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '" value="' +
      start +
      '">' +
      action('plus', '＋') +
      '</div>';
    let el = $('slider');
    el.oninput = () => {
      let [drawing, s] = make(+el.value);
      $('model').innerHTML = drawing;
      out(s);
      el.setAttribute('aria-valuetext', s);
    };
    $('actBtns').onclick = (e) => {
      let k = e.target.closest('button')?.dataset.do;
      if (k) {
        el.value = +el.value + (k === 'plus' ? step : -step);
        el.oninput();
      }
    };
    el.oninput();
  }
  function steps(title, lead, state) {
    shell(title, lead);
    let j = 0;
    update(
      () => [
        state[j][0],
        [
          [0, '앞 단계'],
          [1, state[j + 1]?.[2] || '다시 해 보기'],
        ],
        state[j][1],
      ],
      (i) => (j = i ? (j + 1) % state.length : Math.max(0, j - 1)),
    );
  }
  function markGrid(count, cols, fn, hit) {
    let painted = new Set();
    update(
      () => [
        '<div class="toggleCells" style="--cols:' +
          cols +
          '">' +
          array(count, (i) => action(i, hit(i, painted.has(i)), painted.has(i))) +
          '</div>',
        [],
        fn(painted.size),
      ],
      (i) => (painted.has(i) ? painted.delete(i) : painted.add(i)),
    );
  }
  if (c === 1) {
    if (l === 2)
      return steps('세 사람의 간식', '먼저 들어온 수와 먹은 수부터 차례로 계산해 봐.', [
        [dots(5), '처음 5개'],
        [dots(17, 5), '5 + 3 × 4 = 17개', '네 판 더하기'],
        [dots(15), '17 − 2 = 15개', '2개 먹기'],
        [array(3, () => dots(5, 5)), '15 ÷ 3 = 5개씩', '세 명에게 나누기'],
      ]);
    let start = l ? 8 : 0,
      plates = [false, false];
    shell(
      l ? '진열대와 두 판' : '떡꼬치 두 판',
      '접시를 하나씩 더해 봐. ' + (l ? '처음 8개는 한 번만 세어.' : '한 판에 4개씩이야.'),
    );
    return update(
      () => [
        (l ? dots(8, 8) : '') + plates.map((x) => (x ? dots(4) : '')).join(''),
        plates.map((x, i) => [i, i + 1 + '번 판 ' + (x ? '빼기' : '더하기'), x]),
        (l ? '8 + ' : '') +
          '4 × ' +
          plates.filter(Boolean).length +
          ' = ' +
          (start + 4 * plates.filter(Boolean).length) +
          '개',
      ],
      (i) => (plates[i] = !plates[i]),
    );
  }
  if (c === 2) {
    let a = l === 2 ? 6 : 4,
      b = l === 2 ? 8 : 6,
      N = [12, 24, 50][l];
    return slide(
      ['북이 울린 때', '두 신호의 첫 만남', '50초 동안의 기록'][l],
      l
        ? '0초 다음부터 두 줄에서 빛이 동시에 들어오는 때를 찾아.'
        : '4초마다 한 번 울려. 세 번째 빛을 찾아 봐.',
      0,
      N,
      0,
      (n) => {
        let times = (t) => Array.from({ length: Math.floor(n / t) }, (_, i) => (i + 1) * t),
          hits = times(a).filter((t) => t % b === 0);
        let row = (t) =>
          '<div class="signals"><b>' +
          t +
          '초마다</b>' +
          times(t)
            .map((v) => '<span class="' + (!l || hits.includes(v) ? 'lit' : '') + '">' + v + '</span>')
            .join('') +
          '</div>';
        return [
          row(a) + (l ? row(b) : ''),
          n +
            '초  ·  ' +
            (l
              ? '동시 신호 ' + hits.length + '회' + (hits.length ? ' (' + hits.join(', ') + '초)' : '')
              : '북 ' + times(a).length + '회'),
        ];
      },
    );
  }
  if (c === 3) {
    if (l === 2)
      return slide('안경 짝짓기', '안경 17개에서 여분 두 개를 남기고 하나씩 나눠 줘.', 0, 17, 0, (n) => [
        dots(17, n),
        n + '명에게 주면 여분 ' + (17 - n) + '개' + (n === 15 ? ' · 딱 맞아!' : ''),
      ]);
    const goal = l ? 4 : 2;
    let n = 0;
    shell('인형 복사기 · ' + goal + '번', '복사기를 누를 때마다 인형 세 명이 나와. 표의 두 줄을 비교해 봐.');
    return update(
      () => [
        '<table><tr><th>누른 수</th>' +
          array(goal, (i) => '<td>' + (i + 1) + '</td>') +
          '</tr><tr><th>인형 수</th>' +
          array(goal, (i) => '<td>' + (i < n ? 3 * (i + 1) : '?') + '</td>') +
          '</tr></table>' +
          array(n, () => dots(3, 3)),
        ['한 번 복사', '한 번 취소'],
        n + '번 × 3명 = ' + 3 * n + '명',
      ],
      (i) => (n = clamp(n + (i ? -1 : 1), 0, goal)),
    );
  }
  if (c === 4) {
    if (!l) {
      shell('피자 4등분', '네 조각 중 딱 절반만 골라 색칠해 봐.');
      return markGrid(
        4,
        4,
        (n) => n + ' / 4판' + (n === 2 ? ' = 반 판' : ''),
        (i, s) => (s ? '●' : i + 1),
      );
    }
    if (l === 1)
      return slide(
        '공통 눈금',
        '두 띠의 길이는 같아. 1/4과 1/6의 끝이 모두 눈금 위에 놓이는 가장 작은 수는?',
        1,
        24,
        4,
        (n) => {
          let strip = (d) =>
            '<div class="ruler"><div style="width:' + 100 / d + '%"></div>' + bar(n, 0) + '</div>';
          return [
            '1/4' + strip(4) + '1/6' + strip(6),
            n +
              '칸  ·  ' +
              (n % 4 || n % 6
                ? '아직 눈금 사이에 끝나는 조각이 있어.'
                : n === 12
                  ? '처음으로 두 끝이 다 맞아!'
                  : '둘 다 맞아. 더 작게도 될까?'),
          ];
        },
      );
    return slide('18칸 피자 비교', '눈금을 오른쪽 끝으로 움직여 두 띠의 차이를 확인해.', 0, 18, 0, (n) => [
      '5/6' + bar(18, Math.min(n, 15)) + '7/9' + bar(18, Math.min(n, 14), '#be5b13'),
      n + '번째 눈금 · ' + (n < 15 ? '두 색이 어디까지 겹칠까?' : '15칸과 14칸, 차이는 1칸'),
    ]);
  }
  if (c === 5) {
    if (!l)
      return slide('한 컵을 3묶음으로', '12칸짜리 컵에 1/3컵씩 부어 봐.', 0, 3, 0, (n) => [
        bar(12, 4 * n),
        n + '/3컵 = ' + n * 4 + '/12컵',
      ]);
    if (l === 1) {
      let m = [false, false];
      shell('두 가지 물약', '한 컵을 12칸으로 나누고 두 물약을 하나씩 부어 봐.');
      return update(
        () => [
          '<div class="strip" style="--cells:12">' +
            array(
              12,
              (i) =>
                '<i style="background:' +
                (i < (m[0] ? 4 : 0) ? '#03807d' : i < sum([m[0] * 4, m[1] * 3]) ? '#dc8724' : 'white') +
                '"></i>',
            ) +
            '</div>',
          [
            [0, '1/3컵', m[0]],
            [1, '1/4컵', m[1]],
          ],
          m[0] * 4 + '칸 + ' + m[1] * 3 + '칸 = ' + (m[0] * 4 + m[1] * 3) + '칸',
        ],
        (i) => (m[i] = !m[i]),
      );
    }
    return slide(
      '두 컵과 1/4컵',
      '한 줄은 12칸이야. 처음 27칸에서 2/3컵만큼 덜어 봐. 2/3컵은 8칸이야.',
      0,
      8,
      0,
      (n) => [
        array(3, (j) => bar(12, clamp(27 - n - 12 * j, 0, 12))),
        '27 − ' + n + ' = ' + (27 - n) + '칸  ·  ' + (27 - n) + '/12컵',
      ],
    );
  }
  if (c === 6) {
    if (!l) {
      let s = new Set(),
        a = [8, 3, 8, 3];
      shell('가장자리 한 바퀴', '둘레에 들어가는 변을 하나씩 골라 봐.');
      return update(
        () => [
          fig(
            array(4, (i) => {
              let coord = [
                [52, 40],
                [268, 40],
                [268, 121],
                [52, 121],
                [52, 40],
              ];
              return (
                line(...coord[i], ...coord[i + 1], s.has(i) ? '#007d77' : '#bab2d0', 7) +
                tx(a[i] + 'm', [160, 292, 160, 26][i], [19, 80, 140, 80][i], 17)
              );
            }),
          ),
          ['위', '오른쪽', '아래', '왼쪽'].map((t, i) => [i, t, s.has(i)]),
          [...s].map((i) => a[i]).join(' + ') + ' = ' + sum([...s].map((i) => a[i])) + 'm',
        ],
        (i) => (s.has(i) ? s.delete(i) : s.add(i)),
      );
    }
    if (l === 1) {
      const t =
        path('M25 123L195 123L231 21Z', '#58d6cb', INK, 2) +
        line(195, 123, 231, 123, INK, 2, '4 3') +
        line(231, 123, 231, 21, INK, 2, '4 3') +
        tx('10m', 110, 140, 16) +
        tx('6m', 257, 78, 16);
      let both = fig(t + path('M25 123L61 21L231 21Z', '#ffcb53', INK, 2));
      return steps('삼각형 두 장', '같은 삼각형을 돌려 붙여 평행사변형을 만들어 봐.', [
        [fig(t), '밑변 10m, 수직 높이 6m'],
        [both, '두 장의 넓이 10 × 6 = 60m²', '한 장 더 붙이기'],
        [fig(t), '한 장은 60 ÷ 2 = 30m²', '절반 구하기'],
      ]);
    }
    let ground = rect(80, 18, 160, 120, '#8bdbcb', 0, INK, 2) + tx('8m', 160, 9, 14) + tx('6m', 56, 78, 16);
    return steps('화단을 뺀 넓이', '가로 4m, 세로 3m인 작은 직사각형의 반이 화단이야.', [
      [fig(ground), '8 × 6 = 48m²'],
      [
        fig(ground + rect(80, 18, 80, 60, '#ffd75a') + line(80, 78, 160, 18, INK, 2)),
        '4 × 3 ÷ 2 = 6m²',
        '화단 표시',
      ],
      [fig(ground + path('M80 18L160 18L80 78Z', '#fff', INK, 2)), '48 − 6 = 42m²', '화단 빼기'],
    ]);
  }
  if (c === 7) {
    if (l === 2)
      return slide(
        '반올림 경계 찾기',
        '십의 자리까지 반올림했을 때 80이 되는 마지막 수를 찾아.',
        70,
        90,
        75,
        (n) => [
          fig(
            line(20, 84, 300, 84, INK, 2) +
              array(
                21,
                (i) =>
                  line(20 + i * 14, 74, 20 + i * 14, 92, INK, 2) +
                  (i % 5 ? '' : tx(i + 70, 20 + i * 14, 110, 15)),
              ) +
              circle((n - 70) * 14 + 20, 84, 7, '#af2252') +
              tx(n, (n - 70) * 14 + 20, 50, 18),
          ),
          n + ' → ' + Math.round(n / 10) * 10,
        ],
      );
    const nums = l ? [129, 130, 149, 150] : [129, 130];
    let seen = new Set();
    shell(
      l ? '두 경계의 입장권' : '한 경계의 입장권',
      l ? '130cm 이상, 150cm 미만이야. 입장권을 하나씩 확인해.' : '130cm부터 문이 열려. 두 키를 비교해.',
    );
    const valid = (n) => n >= 130 && (!l || n < 150);
    return update(
      () => [
        '<div class="ticketList">' +
          nums
            .map(
              (n) =>
                '<div><b>' + n + 'cm</b> ' + (seen.has(n) ? (valid(n) ? '통과' : '대기') : '?') + '</div>',
            )
            .join('') +
          '</div>',
        nums.map((n, i) => [i, n + 'cm', seen.has(n)]),
        '확인 ' + seen.size + '명 · 통과 ' + [...seen].filter(valid).length + '명',
      ],
      (i) => seen.add(nums[i]),
    );
  }
  if (c === 8) {
    let [cols, rows, a, b, name] = [
        [5, 4, 3, 4, '씨앗'],
        [3, 4, 2, 3, '잎'],
        [4, 6, 3, 4, '개미'],
      ][l],
      k = 0;
    shell(
      name + ' 모눈',
      [
        '세로 한 줄은 씨앗 4알이야. 다섯 줄 중 세 줄을 심어 봐.',
        '세 열 중 두 열을 칠하고, 그 부분의 네 줄 중 세 줄을 밝혀 봐.',
        '네 열 중 세 열이 일꾼이야. 여섯 줄을 두 줄씩 세 묶음으로 나누고 그중 두 묶음을 골라 봐.',
      ][l],
    );
    return update(
      () => {
        let rowsLit = l === 2 ? (k - 1) * 2 : l === 1 ? k - 1 : rows;
        return [
          '<div class="actGrid" style="--cols:' +
            cols +
            '">' +
            array(cols * rows, (i) => {
              let chosen = i % cols < (l ? (k ? a : 0) : k),
                lit = chosen && Math.floor(i / cols) < rowsLit;
              return (
                '<i class="' + (lit ? 'active' : chosen ? 'blue' : '') + '">' + (lit ? '●' : '') + '</i>'
              );
            }).replaceAll('\n', '') +
            '</div>',
          [
            l ? (k ? '한 묶음 더 밝히기' : l === 1 ? '2/3 칠하기' : '3/4 칠하기') : '한 줄 심기',
            '한 단계 취소',
          ],
          !l
            ? '씨앗 ' + k * 4 + '알'
            : !k
              ? '전체 ' + cols * rows + (l === 2 ? '마리' : '칸')
              : l === 2
                ? '일꾼 18마리 중 ' + rowsLit * a + '마리가 짐을 옮겨.'
                : '파란 8칸 중 빛나는 칸 ' + rowsLit * a + '개',
        ];
      },
      (i) => (k = clamp(k + (i ? -1 : 1), 0, l === 0 ? a : 1 + (l === 2 ? b / 2 : b))),
    );
  }
  if (c === 9) {
    if (l === 2)
      return slide(
        '점대칭으로 반 바퀴',
        '왼쪽 2칸, 아래 3칸의 점을 중심 둘레로 돌려 봐. 한 눈금은 1칸이야.',
        0,
        180,
        0,
        (n) => {
          const a = (n * Math.PI) / 180,
            dx = -32 * Math.cos(a) - 48 * Math.sin(a),
            dy = 48 * Math.cos(a) - 32 * Math.sin(a);
          return [
            fig(
              array(
                9,
                (i) =>
                  line(96 + i * 16, 12, 96 + i * 16, 140, i === 4 ? INK : '#ccc', 1) +
                  line(96, 12 + i * 16, 224, 12 + i * 16, i === 4 ? INK : '#ccc', 1),
              ) +
                circle(160, 76, 4, INK) +
                circle(128, 124, 5, SEA) +
                line(160, 76, 160 + dx, 76 + dy, INK, 2) +
                circle(160 + dx, 76 + dy, 6, PINK),
            ),
            n + '° · ' + (n === 180 ? '아래 3칸에서 위 3칸으로, 모두 6칸 위야.' : '180°까지 돌려 봐.'),
          ];
        },
        15,
      );
    const d = l ? 1 : 3;
    return slide(
      l ? '거울 속 손끝' : '거울짝 그리기',
      l
        ? '오른쪽 손끝은 3칸에 있어. 기준과 같은 거리까지 옮겨 봐.'
        : '축에서 좌우 점까지의 거리를 같게 해 봐.',
      0,
      4,
      l ? 3 : 0,
      (n) => [
        fig(
          line(160, 15, 160, 138, PINK, 3, '5 4') +
            line(40, 77, 280, 77, INK, 2) +
            array(
              9,
              (i) =>
                line(40 + 30 * i, 69, 40 + 30 * i, 85, INK, 2) + tx(Math.abs(i - 4), 40 + 30 * i, 106, 16),
            ) +
            circle(160 - d * 30, 77, 8, SEA) +
            (l ? circle(250, 77, 10, 'none', PINK, 2) : '') +
            circle(160 + n * 30, 77, 7, '#6051bc'),
        ),
        '왼쪽 ' +
          d +
          '칸 · 오른쪽 ' +
          n +
          '칸 · ' +
          (n === d ? (l ? '일치! 처음보다 2칸 이동' : '거리가 같아!') : '차이 ' + Math.abs(n - d) + '칸'),
      ],
    );
  }
  if (c === 10) {
    if (!l)
      return slide('끈 세 가닥 잇기', '한 가닥은 0.6m야. 0.1m 눈금 여섯 칸씩 이어 봐.', 0, 3, 0, (n) => [
        '<div class="strip" style="--cells:18">' +
          array(
            18,
            (i) =>
              '<i style="background:' +
              (i < 6 * n ? ['#008782', '#f49c17', '#7654cb'][Math.floor(i / 6)] : 'white') +
              '"></i>',
          ) +
          '</div>',
        n + '가닥 · 0.6 × ' + n + ' = ' + ((6 * n) / 10).toFixed(1) + 'm',
      ]);
    if (l === 1) {
      shell('기름 0.08L의 절반', '한 방울은 0.01L야. 여덟 방울 중 절반을 골라 봐.');
      return markGrid(
        8,
        4,
        (n) => n + '방울 · ' + (n / 100).toFixed(2) + 'L' + (n === 4 ? ' · 딱 절반!' : ''),
        (i, s) => (s ? '●' : '○'),
      );
    }
    return slide(
      '넓이 합치기',
      '폭 0.1m, 높이 0.35m인 띠 한 장은 0.035m²야. 가로 1.2m까지 이어 봐.',
      0,
      12,
      0,
      (n) => [
        fig(
          array(12, (i) => rect(16 + i * 24, 33, 24, 84, i < n ? '#47cebf' : '#e8e2fa', 0, INK, 1)) +
            tx('0.35m', 160, 16, 16) +
            tx('가로 ' + (n / 10).toFixed(1) + 'm', 160, 138, 17),
        ),
        n + '장 · ' + n + ' × 0.035 = ' + ((35 * n) / 1000).toFixed(3).replace(/0$/, '') + 'm²',
      ],
    );
  }
  if (c === 11) {
    if (l === 2) {
      let shown = [false, false, false],
        m = [5, 2, 3],
        colors = ['#087e7a', '#ac2c5a', '#5439b8'];
      shell('직육면체의 모서리', '같은 방향의 모서리 네 개씩을 골라 길이를 더해 봐.');
      return update(
        () => [
          fig(
            array(8, (i) =>
              array(3, (j) => {
                if (i & (1 << j)) return '';
                const x = 58 + (i & 1 ? 150 : 0) + (i & 2 ? 48 : 0),
                  y = 60 - (i & 2 ? 36 : 0) + (i & 4 ? 80 : 0);
                return line(
                  x,
                  y,
                  x + [150, 48, 0][j],
                  y + [0, -36, 80][j],
                  shown[j] ? colors[j] : '#bdb7d0',
                  shown[j] ? 5 : 2,
                  i === 6 || i + (1 << j) === 6 ? '5 4' : '',
                );
              }),
            ),
          ),
          m.map((k, j) => [j, ['가로', '세로', '높이'][j] + ' ' + k + 'cm', shown[j]]),
          '선택한 모서리 ' +
            4 * shown.filter(Boolean).length +
            '개 · ' +
            4 * sum(m.filter((x, i) => shown[i])) +
            'cm',
        ],
        (i) => (shown[i] = !shown[i]),
      );
    }
    place.onclick = null;
    shell(
      l ? '한 점에서 만나는 면' : '정육면체 접어 보기',
      l
        ? '빨간 점에 닿는 정사각형을 골라 봐. 정육면체의 한 꼭짓점에서는 세 면만 만나.'
        : '평면의 정사각형을 하나씩 센 뒤 입체로 접어 봐.',
    );
    function net() {
      $('model').innerHTML =
        '<div class="badNet">' + array(6, (i) => action(i, i + 1, false)) + '<i></i></div>';
      $('actBtns').innerHTML = buttons([['compare', '접을 수 있는 전개도 보기']]);
      out('빨간 점 주변의 면을 눌러 봐.');
      let picked = new Set();
      $('model').onclick = (e) => {
        let target = e.target.closest('button');
        if (!target) return;
        let i = +target.dataset.do;
        if (i % 3 === 2) return out('이 면은 빨간 점에서 떨어져 있어.');
        picked.has(i) ? picked.delete(i) : picked.add(i);
        target.setAttribute('aria-pressed', picked.has(i));
        out(
          picked.size === 4
            ? '네 면이 모여서 접으면 겹쳐. 이 배열은 전개도가 될 수 없어.'
            : picked.size + '개를 찾았어.',
        );
      };
      $('actBtns').onclick = (e) => {
        if (e.target.closest('[data-do="compare"]')) cube();
      };
    }
    function cube() {
      $('model').onclick = null;
      $('actBtns').onclick = null;
      $('model').innerHTML =
        (l ? '<p>비교할 배열 · 위아래로 한 면씩 옮겨 놓았어.</p>' : '') +
        '<div class="cubeArea"><div id="netModel">' +
        array(6, (i) => '<div class="face">' + (i + 1) + '</div>') +
        '</div></div>';
      $('actBtns').innerHTML =
        '<div class="actButtons"><button id="fold">접기</button><button id="spin">돌리기</button><button id="unfold">펼치기</button>' +
        (l ? '<button id="badAgain">원래 배열</button>' : '') +
        '</div>';
      let folded = false,
        rot = 32;
      function show() {
        $('netModel').style.transform = folded
          ? 'rotateX(-26deg) rotateY(' + rot + 'deg)'
          : 'translateX(-27px)';
        [...$('netModel').children].forEach(
          (el, j) =>
            (el.style.transform =
              'translate(-50%,-50%) ' +
              (folded
                ? [
                    'rotateY(-90deg)',
                    'rotateY(0deg)',
                    'rotateY(90deg)',
                    'rotateY(180deg)',
                    'rotateX(90deg)',
                    'rotateX(-90deg)',
                  ][j] + ' translateZ(27.5px)'
                : 'translate(' +
                  (j < 4 ? (j - 1) * 55 : 0) +
                  'px,' +
                  (j < 4 ? 0 : j === 4 ? -55 : 55) +
                  'px)')),
        );
        out(
          folded ? '네 옆면에 위아래로 한 면씩 더해 여섯 면이야.' : '접기 버튼을 눌러 겹치는 곳이 있는지 봐.',
        );
      }
      listen('fold', () => {
        folded = true;
        show();
      });
      listen('unfold', () => {
        folded = false;
        show();
      });
      listen('spin', () => {
        folded = true;
        rot += 90;
        show();
      });
      if (l) listen('badAgain', net);
      show();
    }
    return l ? net() : cube();
  }
  const arr = [5, 3, 4, 0];
  let index = 0,
    hold = -1,
    added = 0;
  shell(
    ['접시의 별 모으기', '빈 접시에도 나누기', '목표 평균 맞추기'][l],
    [
      '네 접시를 하나씩 확인해 별을 모두 세어 봐.',
      '보낼 접시, 받을 접시 순서로 눌러 별을 하나씩 옮겨 봐.',
      '네 접시의 평균이 4개가 되도록 별을 추가해 봐.',
    ][l],
  );
  function dishes() {
    $('model').innerHTML = svgWrap(studyVisual('@mean:' + arr.join(','), 470, 172), 0, 0, 470, 172);
    if (!l) {
      $('actBtns').innerHTML = buttons(['다음 접시 세기']);
      out(
        index
          ? arr.slice(0, index).join(' + ') + ' = ' + sum(arr.slice(0, index)) + '개'
          : '첫 접시부터 살펴봐.',
      );
      $('actBtns').onclick = (e) => {
        if (e.target.closest('button')) {
          index = (index + 1) % 5;
          dishes();
        }
      };
    } else if (l === 1) {
      $('actBtns').innerHTML =
        '<div class="actButtons">' +
        arr
          .map(
            (v, i) =>
              '<button data-dish="' + i + '" aria-pressed="' + (hold === i) + '">' + (i + 1) + '번</button>',
          )
          .join('') +
        '</div>';
      out(
        arr.every((v) => v === 3)
          ? '네 접시 모두 3개씩이야!'
          : hold >= 0
            ? '받을 접시를 골라.'
            : '빈 접시도 한 접시야.',
      );
      $('actBtns').onclick = (e) => {
        let t = e.target.closest('[data-dish]');
        if (!t) return;
        let i = +t.dataset.dish;
        if (hold === -1) {
          if (arr[i]) hold = i;
        } else {
          if (arr[i] < 8) {
            arr[hold]--;
            arr[i]++;
          }
          hold = -1;
        }
        dishes();
      };
    } else {
      $('actBtns').innerHTML = buttons(['별 하나 추가', '하나 빼기']);
      out(added + '개 추가 · 평균 ' + sum(arr) / 4 + '개' + (added === 4 ? ' · 목표에 도착했어!' : ''));
      $('actBtns').onclick = (e) => {
        let t = e.target.closest('button');
        if (!t) return;
        added = clamp(added + (t.dataset.do === '0' ? 1 : -1), 0, 6);
        arr[3] = added;
        dishes();
      };
    }
  }
  dishes();
}
