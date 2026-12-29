const { pages, units } = book,
  NAMES = { D: '강도윤', S: '한서아', J: '이준호', H: '오하린', K: '짝이', M: '관리인' },
  CAST = {
    D: '뭐든 먼저 해 본다. 간식 앞에선 계산보다 손이 빠르다.',
    S: '잠깐! 한마디로 사고를 막는다. 틀린 이유를 끝까지 찾는다.',
    J: '고장 난 기계를 만나면 눈이 반짝이는 발명가.',
    H: '관찰한 것은 꼭 그려 두는 우리 반 기록 담당.',
    K: '잃어버린 한 짝을 삼 년째 기다리는 말하는 양말.',
    M: '사라진 물건을 지킨다. 모자 밑에서 금빛 눈이 빛난다.',
  },
  INK = '#22183d',
  BLUE = '#284cac',
  PINK = '#c32e4e',
  SEA = '#037370',
  YEL = '#ffe153',
  PALE = '#fffbef',
  LIL = '#e7ddff',
  pal = [
    '#f74f47',
    '#745bde',
    '#0b999a',
    '#f27b18',
    '#8448d7',
    '#258bd2',
    '#d7488b',
    '#188e61',
    '#4766db',
    '#df6741',
    '#0b8a9f',
    '#7343bd',
  ],
  tone = { D: '#ffb92e', S: '#ff6b70', H: '#c494ff', J: '#46d7b6', K: '#58e1ed', M: '#7465bb' };
const ctx = document.createElement('canvas').getContext('2d'),
  esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'),
  pad = (x) => String(x).padStart(2, '0');
let tag = 0,
  issues = [];
const rect = (x, y, w, h, c = INK, r = 0, st = 'none', sw = 0) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" fill="' +
    c +
    '" rx="' +
    r +
    '" stroke="' +
    st +
    '" stroke-width="' +
    sw +
    '"/>',
  circle = (x, y, r, c = INK, st = 'none', sw = 0) =>
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    r +
    '" fill="' +
    c +
    '" stroke="' +
    st +
    '" stroke-width="' +
    sw +
    '"/>',
  path = (d, c = INK, st = 'none', sw = 0, dash = '') =>
    '<path d="' +
    d +
    '" fill="' +
    c +
    '" stroke="' +
    st +
    '" stroke-width="' +
    sw +
    '" stroke-linejoin="round" ' +
    (dash ? 'stroke-dasharray="' + dash + '"' : '') +
    '/>',
  line = (x, y, xx, yy, c = INK, w = 3, dash) =>
    path('M' + x + ' ' + y + 'L' + xx + ' ' + yy, 'none', c, w, dash),
  g = (t, a) => '<g transform="' + t + '">' + a + '</g>',
  clip = (mask, a) => {
    let id = 'p' + tag++;
    return (
      '<defs><clipPath id="' +
      id +
      '">' +
      mask +
      '</clipPath></defs><g clip-path="url(#' +
      id +
      ')">' +
      a +
      '</g>'
    );
  };
function len(s, z, f = 'Jua') {
  ctx.font = z + 'px ' + f + ',Arial,"Malgun Gothic",sans-serif';
  return ctx.measureText(s).width;
}
function tx(s, x, y, z = 32, c = INK, w = 888, f = 'Jua', an = 'middle', extra = '') {
  let sz = Math.min(z, (z * w) / Math.max(1, len(s, z, f)));
  if (sz < 18 && z >= 24) issues.push([s, sz]);
  return (
    '<text x="' +
    x +
    '" y="' +
    (y + sz * 0.335) +
    '" font-size="' +
    sz +
    '" fill="' +
    c +
    '" font-family="' +
    f +
    ',Arial,Malgun Gothic,sans-serif" text-anchor="' +
    an +
    '" ' +
    extra +
    '>' +
    esc(s) +
    '</text>'
  );
}
function block(s, x, y, w, h, z = 36, c = INK, an = 'middle') {
  let out;
  for (; z > 19; z--) {
    let words = s.split(' '),
      a = [],
      r = '';
    for (let word of words) {
      let t = r ? r + ' ' + word : word;
      if (r && len(t, z) > w) {
        a.push(r);
        r = word;
      } else r = t;
    }
    a.push(r);
    out = a;
    if (a.length * z * 1.23 <= h && a.every((t) => len(t, z) <= w)) break;
  }
  return out.map((t, i) => tx(t, x, y + (i - (out.length - 1) / 2) * z * 1.21, z, c, w, 'Jua', an)).join('');
}
function pic(k, i, x, y, w, h, contain = false, bottom = false, up = false) {
  let { w: W, h: H, cells } = art[k],
    [a, b, s, t] = i === -1 ? [0, 0, W, H] : cells[i],
    f = (contain ? Math.min : Math.max)(w / s, h / t),
    l = x + (w - s * f) / 2,
    u = y + (h - t * f) * (bottom ? 1 : typeof up === 'number' ? up : up ? 0 : 0.5);
  return clip(
    rect(Math.max(l, x), Math.max(u, y), Math.min(w, s * f), Math.min(h, t * f)),
    '<image width="' +
      W * f +
      '" height="' +
      H * f +
      '" x="' +
      (l - a * f) +
      '" y="' +
      (u - b * f) +
      '" href="' +
      assets[k] +
      '"/>',
  );
}
function math(s, x, y, w, z, c = INK) {
  if (!s.match(/\d\/\d/)) return tx(s, x, y, z, c, w);
  let a = s.split(/(\d+\/\d+)/).filter(Boolean),
    obs = a.map((t) => {
      let [num, den] = t.split('/');
      return { num, den, w: den ? Math.max(len(num, z * 0.79), len(den, z * 0.79)) + z * 0.32 : len(t, z) };
    }),
    W = obs.reduce((r, o) => r + o.w, 0),
    l = -W / 2,
    f = Math.min(w / W, 1);
  if (f * z < 18) issues.push([s, z * f]);
  return g(
    'translate(' + x + ' ' + y + ') scale(' + f + ')',
    obs
      .map((o) => {
        let x = l + o.w / 2;
        l += o.w;
        return o.den
          ? tx(o.num, x, -0.43 * z, z * 0.79, c, o.w) +
              line(x - o.w / 2 + 3, 0, x + o.w / 2 - 3, 0, c, 2.5) +
              tx(o.den, x, 0.42 * z, z * 0.79, c, o.w)
          : tx(o.num, x, 0, z, c, 888, 'Jua', 'middle', 'xml:space="preserve" style="white-space:pre"');
      })
      .join(''),
  );
}
function diagram(cmd, X, Y, W, H) {
  const [key, v] = cmd.slice(1).split(':'),
    a = v.split(',').map(Number),
    [m, n, j, k] = a;
  let b = '',
    w = 380,
    h = 104,
    teal = '#048986',
    pale = '#9de3f7',
    red = '#ed4662',
    gold = '#ffbf35',
    iv = '#ffffff',
    pl = (d, c = teal) => path('M' + d + 'Z', c, INK, 3),
    pt = (x, y, c = red) => circle(x, y, 6, c, INK, 2),
    dash = (x, y, u, z, c = PINK) => line(x, y, u, z, c, 3, '6 4');
  if (key === 'trial') {
    w = 525;
    h = 112;
    for (let i = 0; i < 2; i++) {
      let a = i * 272,
        d = i === 0 ? 1 : 3;
      b +=
        rect(a, 1, 251, 110, '#e6f1ff', 10, INK, 2) +
        tx((i ? '오른쪽' : '왼쪽') + ' 방', a + 57, 21, 22, INK, 94) +
        dash(a + 103, 3, a + 103, 109) +
        tx('축', a + 121, 18, 20, PINK);
      for (let j = -2; j <= 3; j++) b += rect(a + 103 + j * 34, 41, 34, 33, '#ffffff', 0, '#9789a9', 1.5);
      b +=
        line(a + 69, 58, a + 103 + d * 34, 58, INK, 3) +
        pt(a + 69, 58, red) +
        pt(a + 103 + d * 34, 58, teal) +
        tx('1칸', a + 71, 92, 22, INK, 58) +
        tx(d + '칸', a + 103 + d * 34, 92, 22, SEA, 58);
    }
  }
  if (key === 'bar') {
    let rows = v.split(';');
    h = rows.length * 33;
    rows.forEach((r, i) => {
      let [n, d] = r.split(',').map(Number);
      for (let t = 0; t < d; t++)
        b += rect(
          (w * t) / d,
          i * 33 + 1,
          w / d,
          28,
          t < n ? (v === '4,12;3,12' ? ['#5eb8f8', '#ff87ad'] : [teal, gold, '#945fd1'])[i] : iv,
          0,
          INK,
          2,
        );
    });
  }
  if (key === 'dots') {
    w = n * 32;
    h = (32 * m) / n;
    for (let t = 0; t < m; t++)
      b += circle(
        16 + (t % n) * 32,
        16 + Math.floor(t / n) * 32,
        12,
        (m === 20 ? t % n < 3 : !j || t < j)
          ? m === 12
            ? red
            : m === 18
              ? BLUE
              : m === 20 || m === 24
                ? gold
                : teal
          : iv,
        INK,
        2,
      );
  }
  if (key === 'tray') {
    w = 0;
    h = 60;
    a.forEach((n, i) => {
      b += rect(w, 0, n * 24 + 14, 59, iv, 11, INK, 3);
      for (let t = 0; t < n; t++) {
        let x = w + 20 + t * 24;
        b += line(x, 8, x, 50, INK, 3);
        for (let l = 0; l < 3; l++)
          b += rect(x - 8, 7 + 12 * l, 16, 10, i === 0 && n === 8 ? red : gold, 4, INK, 1.5);
      }
      w += n * 24 + 27;
    });
    w -= 13;
  }
  if (key === 'steps') {
    h = 93;
    for (let i = 0; i < 2; i++) {
      let y = 19 + i * 55;
      b += line(0, y, w, y);
      for (let t = 0; t <= j; t += a[i]) {
        b += circle((w * t) / j, y, 17, t === j ? gold : iv, INK, 2) + tx(t, (w * t) / j, y, 21, INK, 29);
      }
    }
    w += 38;
    b = g('translate(19 0)', b);
  }
  if (key === 'table') {
    w = 165 + 65 * (v.split(';')[0].split(',').length - 1);
    h = 88;
    v.split(';').forEach((r, i) =>
      r.split(',').forEach((val, j) => {
        let x = j ? 165 + (j - 1) * 65 : 0,
          l = j ? 65 : 165;
        b +=
          rect(x, i * 44, l, 44, j ? iv : INK, 0, INK, 2) +
          tx(val, x + l / 2, i * 44 + 22, 29, j ? INK : iv, l - 12);
      }),
    );
  }
  if (key === 'range') {
    h = 70;
    b += line(0, 21, w, 21) + line(65, 21, 315, 21, teal, 10);
    for (let [x, r, t] of [
      [65, j, m],
      [315, k, n],
    ])
      b += circle(x, 21, 10, r ? INK : iv, INK, 4) + tx(t, x, 58, 29);
  }
  if (key === 'axis') {
    const pts = {
      1: [[-3, 0]],
      2: [
        [-2, -2],
        [2, -4],
      ],
      3: [[-4, -4]],
      4: [[-3, -1]],
      5: [
        [-2, 0],
        [2, -1],
      ],
      6: [[-4, 2]],
    }[m];
    const dx = m === 2 ? 3 : 5,
      dy = m === 2 ? 5 : [3, 6].includes(m) ? 4 : 2;
    w = 40 * dx + 16;
    h = 40 * dy + 16;
    const x = w / 2,
      y = h / 2;
    for (let i = 8; i < w; i += 20) b += line(i, 8, i, h - 8, '#b7b0c9', 1);
    for (let j = 8; j < h; j += 20) b += line(8, j, w - 8, j, '#b7b0c9', 1);
    if (m === 1 || m === 5) b += dash(x, 2, x, h - 2);
    else if (m === 2) b += dash(2, y, w - 2, y);
    else {
      if (m === 3) b += rect(x - 80, y - 80, 160, 160, '#b7edff88', 0, INK, 3);
      b += pt(x, y, PINK);
    }
    for (const [u, v] of pts) b += pt(x + 20 * u, y + 20 * v, teal);
  }
  if (key === 'grid' || key === 'area') {
    w = 30 * m;
    h = 30 * n;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < m; x++)
        b += rect(
          30 * x,
          30 * y,
          30,
          30,
          x < j ? (y < k ? (key === 'area' ? pale : teal) : key === 'grid' ? pale : iv) : iv,
          0,
          INK,
          2.4,
        );
    if (key === 'grid' && n === 1) b += dash(w - 30, 30, w, 0, red);
    if (key === 'area' && (j < m || k < n)) b += rect(0, 0, 30 * j, 30 * k, 'none', 0, SEA, 5);
  }
  if (key === 'shape') {
    w = 245;
    h = 110;
    const obtuse = (pair = false) =>
      pl('18 90H158L214 6', pale) +
      (pair ? pl('18 90L74 6H214', gold) : '') +
      dash(158, 90, 225, 90) +
      dash(214, 6, 214, 90) +
      path('M202 90v-12h12', 'none', PINK, 3) +
      tx(6, 232, 51, 23, PINK) +
      tx(10, 88, 102, 23);

    b = {
      pent: pl(
        Array.from({ length: 5 }, (_, i) => [
          123 + 54 * Math.sin((i * 2 * Math.PI) / 5),
          58 - 54 * Math.cos((i * 2 * Math.PI) / 5),
        ]).join(' '),
        gold,
      ),
      rect: rect(3, 10, 240, 90, pale, 0, INK, 3),
      para:
        pl('72 15H234L180 87H18', pale) +
        dash(72, 15, 72, 87) +
        path('M72 75h12v12', 'none', PINK, 3) +
        tx(9, 127, 100, 23) +
        tx(4, 89, 49, 23) +
        tx(5, 28, 43, 23),
      tri:
        pl('42 90L102 10L170 90', pale) +
        dash(102, 10, 102, 90) +
        path('M102 79h11v11', 'none', PINK, 3) +
        tx(5, 119, 59, 23) +
        tx(8, 107, 104, 23),
      obt: obtuse(),
      obtPair: obtuse(true),
      diamond:
        rect(38, 4, 170, 102, iv, 0, INK, 2) +
        pl('38 55L123 4L208 55L123 106', pale) +
        dash(38, 55, 208, 55) +
        dash(123, 4, 123, 106),
      trap:
        pl('50 97L92 13H148L190 97', pale) +
        dash(92, 13, 92, 97) +
        tx(4, 120, 1, 21) +
        tx(10, 120, 109, 21) +
        tx(6, 105, 55, 21),
      split:
        pl('55 95L71 15H167L183 95', pale) +
        pl('55 95L71 15H167', gold) +
        dash(142, 15, 142, 95) +
        path('M142 85h10v10', 'none', PINK, 2) +
        tx(5, 154, 56, 19, PINK) +
        tx(6, 119, 3, 21) +
        tx(8, 119, 107, 21),
    }[v];
  }

  if (key === 'mirror') {
    if (['con', 'pair'].includes(v)) {
      w = 300;
      b = pl('6 88V8L106 88', pale) + pl('270 88V8L170 88', gold);
      if (v === 'pair')
        for (let [x, y] of [
          [6, 106],
          [270, 170],
        ])
          b += tx('★', x, 88, 29, PINK) + circle(y, 88, 8, iv, INK, 3);
    }
    if (v === 'square' || v === 'rect') {
      let s = v === 'square';
      w = s ? 100 : 190;
      h = 100;
      b = rect(0, 0, w, h, pale, 0, INK, 3) + dash(w / 2, -6, w / 2, 106) + dash(-6, 50, w + 6, 50);
      if (s) b += dash(0, 0, 100, 100) + dash(100, 0, 0, 100);
    }
    if (v === 'fold' || v === 'arrow') {
      w = 206;
      b =
        (v === 'fold'
          ? pl('103 43Q0 -43 23 32L50 53Q20 140 103 75Q186 140 156 53L183 32Q206 -43 103 43', gold)
          : pl('103 2L175 54H134V102H72V54H31', pale)) + dash(103, -3, 103, 110);
    }
    if (['line', 'bad', 'center'].includes(v)) {
      w = 320;
      h = 100;
      for (let l = 0; l <= 8; l++) b += line(l * 40, 0, l * 40, h, '#abb9c9', 1.5);
      for (let t = 10; t <= 90; t += 40) b += line(0, t, w, t, '#abb9c9', 1.5);
      let u = v === 'center',
        x = v === 'bad' ? 240 : 280,
        y = u ? 10 : 50;
      b +=
        line(40, y, x, h - y, INK, 3) +
        pt(40, y) +
        pt(x, h - y, teal) +
        (u ? pt(160, 50, gold) : dash(160, -3, 160, 104) + path('M160 38h12v12', 'none', PINK, 3));
    }
    if (v === 'turn') {
      w = 172;
      b = pl('46 7H164L126 97H8', pale) + pt(86, 52);
    }
    if (v === 'compare') {
      w = 375;
      b =
        pl('8 90V14L66 90', gold) +
        pl('159 90V14L101 90', pale) +
        dash(83.5, -2, 83.5, 106) +
        pl('216 90V14L274 90', gold) +
        pl('367 14V90L309 14', pale) +
        pt(291.5, 52);
    }
  }
  if (key === 'box') {
    w = 181;
    h = 118;
    let r = v === 'cube' ? 80 : 125;
    let front = '4 34h' + r + 'v80H4',
      top = '4 34l43 -30h' + r + 'l-43 30',
      side = r + 4 + ' 34l43 -30v80l-43 30';
    b =
      pl(top, v === 'perp' ? gold : '#bfd2fb') +
      pl(side, '#8cb8ea') +
      pl(front, v === 'parallel' || v === 'perp' ? gold : '#e9f4ff');
    if (v === 'parallel') b += rect(47, 4, r, 80, '#fa784b66', 0, PINK, 3);
    if (v !== 'visible') b += dash(4, 114, 47, 84) + dash(47, 4, 47, 84) + dash(47, 84, r + 47, 84);
    if (v === 'vertex') for (let x of [4, r + 4]) for (let y of [34, 114]) b += pt(x, y) + pt(x + 43, y - 30);
    if (v === 'edge') b += line(4, 34, r + 4, 34, PINK, 9);
    w = r + 51;
  }
  if (key === 'net') {
    h = 120;
    w = 160;
    if (v === 'bad') {
      w = 120;
      h = 80;
      for (let l = 0; l < 6; l++)
        b += rect((l % 3) * 40, Math.floor(l / 3) * 40, 40, 40, '#ffd4c9', 0, INK, 2.7);
      b += pt(40, 40);
    } else {
      let R = v === 'rect',
        u = R ? [75, 30, 75, 30] : [40, 40, 40, 40],
        x = 0,
        H = R ? 45 : 40,
        B = R ? 30 : 40;
      w = R ? 210 : 160;
      h = H + B * 2;
      for (let t = 0; t < 4; t++) {
        b += rect(x, B, u[t], H, t % 2 ? pale : '#fff0c7', 0, INK, 2.6);
        if (v === 'number') b += tx(t + 1, x + 20, 60, 26);
        x += u[t];
      }
      for (let y of [0, H + B]) b += rect(R ? 0 : 40, y, u[R ? 0 : 1], B, '#ef91a4', 0, INK, 2.6);
    }
  }
  if (key === 'mean') {
    w = 322;
    h = 143;
    for (let i = 0; i < 4; i++) {
      b += rect(4 + 80 * i, 0, 72, 94, iv, 5, INK, 3) + tx(a[i], 40 + i * 80, 121, 38);
      for (let t = 0; t < a[i]; t++) b += rect(9 + 80 * i, 80 - t * 11, 62, 9, i % 2 ? teal : gold, 2);
    }
  }
  if (key === 'wheel') {
    w = h = 100;
    b =
      circle(50, 50, 48, gold) +
      path('M50 2A48 48 0 0 1 50 98Z', BLUE) +
      circle(50, 50, 48, 'none', INK, 3) +
      line(50, 50, 26, 26, INK, 5) +
      pl('18 18L38 23L23 38', iv) +
      pt(50, 50);
  }
  if (!b) throw Error(cmd);
  let f = Math.min((W - 6) / w, (H - 8) / h);
  return g('translate(' + (X - (w * f) / 2) + ' ' + (Y - (h * f) / 2) + ') scale(' + f + ')', b);
}
