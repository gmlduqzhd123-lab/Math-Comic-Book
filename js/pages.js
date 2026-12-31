function pose(text, n, m) {
  if ([234, 235, 237, 238, 240].includes(n)) return { 234: 4, 235: 0, 237: 4, 238: 6, 240: 6 }[n];
  if (
    /으악|뭐야|위험|세상|갑자기|안 돼!|충격|어어|어디|으아|너……|앗!|사라졌|괴물|천장|미쳤|폭발|고장|거인|쏟아|큰일|깜짝|뽀글|집어/.test(
      text,
    )
  )
    return 1;
  if (
    /미안|무서|그리워|걱정|울고|혼자|슬퍼|없어지|안 돼|없는데|떨려|휴우|기다렸|긴장|뜨끔|목소리|부족|못 |틀렸어|남겨|이상|무섭/.test(
      text,
    )
  )
    return 4;
  if (
    /축하|좋아|해냈|정답|다행|맞았|성공|맛있|살았|맞아!|돌아왔|냠|하하|깔깔|와아|됐다|고마워|신난|환영/.test(
      text,
    )
  )
    return 6;
  if (
    /돌격|어서|가자|힘내|지금|서둘|뛰어|출발|눌러|찾자|도와|생각났|해야|해 보|부탁|달려|내가 먼저|잡아/.test(
      text,
    )
  )
    return 5;
  if (/[?]|겠지|같은데|아마|일까|설마|궁금|어라|고민|흠|잠깐/.test(text)) return (n + m) % 5 === 0 ? 7 : 2;
  return (text.includes('!') ? [0, 3, 5, 6, 0, 5, 3] : [2, 3, 7, 0, 3, 2, 3])[(n + m * 3) % 7];
}
function sfx(t, x, y, z, w, c, deg = 0) {
  let a = 'stroke-linejoin="round" style="paint-order:stroke" stroke="';
  return g(
    'translate(' + x + ' ' + y + ') rotate(' + deg + ')',
    tx(t, 4, 6, z, INK, w, 'Black', 'middle', a + INK + '" stroke-width="14"') +
      tx(t, 0, 0, z, c, w, 'Black', 'middle', a + INK + '" stroke-width="10"'),
  );
}
function defs() {
  let k = 'd' + tag++;
  return [
    k,
    '<defs><pattern id="' +
      k +
      '" width="15" height="15" patternUnits="userSpaceOnUse">' +
      circle(3, 3, 2.7, '#fff') +
      circle(10, 10, 2.7, '#fff') +
      '</pattern><linearGradient id="' +
      k +
      'g" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0.6"/><stop offset=".95" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>',
  ];
}
function special(r, k) {
  return r.n >= 236 && k === 'M' ? 'K' : k;
}
function titlebar(r, W = 888, H = 1260) {
  let u = units[r.ch - 1],
    ac = pal[r.ch - 1];
  return (
    rect(0, 0, W, H, '#fffdf4') +
    path('M0 0H137L108 58H0Z', INK) +
    tx('B' + r.ch, 58, 32, 39, YEL, 82, 'Black') +
    tx(u.title, 144, 34, 33, INK, 490, 'Jua', 'start') +
    tx(u.math, W - 33, 34, 26, INK, 208, 'Jua', 'end') +
    rect(28, H - 31, W / 2 - 169, 4, ac) +
    tx('지하 ' + r.ch + '층    ' + pad(r.p) + ' / 20', W / 2, H - 27, 24, INK, 235) +
    rect(W / 2 + 141, H - 31, W / 2 - 248, 4, ac) +
    rect(W - 91, H - 48, 64, 38, INK, 18) +
    tx(String(r.n).padStart(3, '0'), W - 59, H - 29, 24, 'white', 57)
  );
}
const spreads = [6, 4, 10, 16, 6, 16, 18, 8, 18, 6, 16, 18];
// 책 보기에는 펼침 한 장, 이어 읽기에는 전경과 다음 장면 한 장씩 쓴다.
function reaction(c, x, y, w, h) {
  const key = 'Action' + Math.ceil(c / 3);
  return pic(key, (c - 1) % 3, x, y, w, h);
}
function wideScene(r, w, h) {
  return r.p === spreads[r.ch - 1] ? pic('W' + r.ch, -1, 0, 0, w, h) : reaction(r.ch, 0, 0, w, h);
}
function pageWord(r, k) {
  return k === 'M' && r.n >= 236 ? '별이' : NAMES[k];
}
function pane(box, kind, markup) {
  return '<g data-box="' + box.join(' ') + '" data-kind="' + kind + '">' + markup + '</g>';
}
// 그림에서 직접 세는 장면은 원고의 수치를 사용한다. 왼쪽은 인물, 오른쪽은 관찰할 자료다.
const countScenes = {
  29: '빨간 구슬',
  30: '파란 구슬',
  32: '수레 행렬',
  50: '예비 안경',
  67: '왕의 방패',
  68: '여섯 개씩 네 줄',
  85: '한 컵의 눈금',
  106: '가로와 세로',
  146: '씨앗 모으기',
  149: '잎 전체',
  150: '겹친 부분',
  188: '한 칸의 넓이',
  213: '접기 전',
  222: '전지 네 개',
  223: '고르게 나누면',
  225: '접시마다 별이 몇 개?',
  228: '두 주머니의 구슬',
};
function countScene(r, x, y, w, h) {
  const n = r.n,
    face = Math.round(w * 0.31);
  const artFace =
    n === 225 ? pic('Detail3', 15, x, y, face, h, false, false, 0.32) : actorArt(r, 'a', x, y, face, h);
  const area = w - face;
  let background = rect(x + face, y, area, h, '#28194a');
  for (let i = 0; i < 13; i++)
    background += circle(x + face + (area * i) / 13, y + h * (i % 2 ? 0.9 : 0.09), 3, '#ffe39a');
  const title = tx(
    countScenes[n],
    x + face + area / 2,
    y + h * 0.145,
    Math.min(h * 0.115, 43),
    '#ffdd68',
    area * 0.82,
  );
  let inset = rect(4, 4, 528, 208, '#fff8e4', 25, '#efb64f', 7);
  if (n === 225) {
    const slots = [
      [-22, -46],
      [22, -46],
      [0, 0],
      [-22, 46],
      [22, 46],
    ];
    const positions = [[], [2], [0, 4], [0, 2, 4], [0, 1, 3, 4], [0, 1, 2, 3, 4]];
    const shape = 'M0 -22 L7 -8 L22 -6 L11 5 L14 21 L0 14 L-14 21 L-11 5 L-22 -6 L-7 -8Z';
    plateCounts().forEach((qty, i) => {
      const cx = 73 + i * 130;
      let plate =
        rect(cx - 58, 17, 116, 180, '#773c23', 26, INK, 4) +
        rect(cx - 52, 20, 104, 164, '#fff5c6', 20, '#d27e43', 5);
      for (const j of positions[qty]) {
        const [dx, dy] = slots[j];
        plate +=
          '<g data-token="star">' +
          g(
            'translate(' + (cx + dx) + ' ' + (102 + dy) + ')',
            path(shape, '#ffcb25', '#823c20', 3) + path('M-14 -4L-4 -6L0 -14L2 -8L-5 -3Z', 'white'),
          ) +
          '</g>';
      }
      inset +=
        '<g data-plate="' +
        i +
        '" role="img" aria-label="' +
        (i + 1) +
        '번 접시, 별 ' +
        qty +
        '개">' +
        plate +
        '</g>';
    });
  } else if (n === 228) {
    for (let i = 0; i < 2; i++) {
      const cx = 141 + 254 * i;
      inset +=
        rect(cx - 116, 17, 232, 182, i ? '#53369d' : '#214676', 25, INK, 4) +
        tx(i ? '나' : '가', cx, 43, 30, 'white');
      for (let j = 0; j < 4; j++) {
        const px = cx + (j % 2 ? 40 : -40),
          py = j < 2 ? 94 : 157;
        inset +=
          circle(px, py, 27, i && j >= 2 ? '#528bff' : '#ffcc2f', INK, 4) +
          circle(px - 9, py - 10, 8, '#fff9');
      }
    }
  } else if (n === 32) {
    for (let t = 0; t < 6; t++) {
      const dx = 23 + t * 82;
      inset += rect(dx, 55, 76, 86, '#a373ed', 11, INK, 4);
      for (let j = 0; j < 5; j++)
        inset += circle(
          dx + (j < 2 ? 23 + j * 29 : 14 + (j - 2) * 24),
          j < 2 ? 81 : 110,
          10,
          j < 2 ? '#ff616c' : '#5ac2ff',
          INK,
          3,
        );
      for (let j = 0; j < 2; j++) inset += circle(dx + 17 + j * 42, 149, 12, INK);
    }
  } else if (n === 50) {
    for (let t = 0; t < 2; t++) {
      const cx = 266,
        cy = 58 + t * 99;
      inset += line(cx - 100, cy, cx + 100, cy, INK, 9);
      for (const dx of [-58, 58])
        inset +=
          circle(cx + dx, cy, 43, '#c4f7ff', INK, 8) +
          line(cx + dx - 14, cy, cx + dx - 1, cy - 17, 'white', 9);
    }
  } else if (n === 67 || n === 68 || n === 146) {
    const [total, columns, filled] = r.n === 68 ? [24, 6, 18] : r.top.split(':')[1].split(',').map(Number);
    const seed = n === 146;
    for (let j = 0; j < total; j++) {
      const col = j % columns,
        row = Math.floor(j / columns),
        dx = 268 + (col - (columns - 1) / 2) * 64,
        dy = 36 + row * 48;
      if (seed)
        inset +=
          circle(dx, dy, 20, col < 3 ? '#ffcf3a' : '#f0e9de', INK, 3) + circle(dx - 5, dy - 6, 5, 'white');
      else
        inset +=
          rect(dx - 26, dy - 21, 52, 42, j < filled ? '#ffc631' : '#fff', 8, '#864326', 3) +
          line(dx - 14, dy - 10, dx + 3, dy - 10, '#fffa', 5);
    }
  } else if (n === 85) {
    const parts = r.top
      .split(':')[1]
      .split(';')
      .map((v) => v.split(',').map(Number));
    parts.forEach(([qty, count], i) => {
      const width = 480 / count;
      for (let j = 0; j < count; j++)
        inset += rect(
          28 + j * width,
          43 + 72 * i,
          width,
          54,
          j < qty ? (i ? '#ff87ad' : '#5eb8f8') : '#fff',
          0,
          INK,
          3,
        );
    });
  } else inset += diagram(r.top, 268, 108, 468, 182);
  const k = Math.min((area * 0.94) / 536, (h * 0.7) / 216);
  return (
    artFace +
    background +
    title +
    g(
      'translate(' +
        (x + face + (area - 536 * k) / 2) +
        ' ' +
        (y + h * 0.59 - 108 * k) +
        ') scale(' +
        k +
        ')',
      inset,
    )
  );
}

function heroArt(r, x, y, w, h, alt = false) {
  if (!alt && countScenes[r.n]) return countScene(r, x, y, w, h);
  if (!alt && r.actionArt) return pic(r.actionArt[0], r.actionArt[1], x, y, w, h);
  if (!alt && r.custom && /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(r.custom))
    return (
      '<image href="' +
      r.custom +
      '" x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" preserveAspectRatio="xMidYMid slice"/>'
    );
  if (!alt && r.feature && art[r.feature] && !r.feature.startsWith('P'))
    return pic(r.feature, -1, x, y, w, h);
  return pic(alt ? r.extra : r.scene, alt ? r.extraCell : r.cell, x, y, w, h);
}
function star(r, x, y, w, h) {
  if (r.p !== [5, 9, 13, 7, 5, 13, 7, 5, 13, 5, 9, 7][r.ch - 1]) return '';
  let ax = x + w * [0.18, 0.84, 0.77, 0.12, 0.83, 0.26][r.ch % 6],
    ay = y + h * [0.41, 0.29, 0.47, 0.63][r.ch % 4];
  if (countScenes[r.n]) {
    ax = x + w * 0.16;
    ay = y + h * 0.28;
  }
  return (
    '<g data-star="' +
    r.ch +
    '" opacity="' +
    (found.has(r.ch) ? '.4' : '1') +
    '" tabindex="0" role="button" aria-label="숨은 별 조각">' +
    circle(ax, ay, 42, '#ffffff01') +
    g(
      'translate(' + ax + ' ' + ay + ') rotate(-13)',
      circle(0, 0, 25, '#2c124cb5', '#9affeb', 3) +
        path('M0 -20L6 -6L21 -6L10 4L13 18L0 11L-13 18L-10 4L-21 -6L-6 -6Z', '#ffdf54', '#fff', 2),
    ) +
    '</g>'
  );
}
function shape2(x, y, w, h, tilt = 0, c = 'none', stroke = INK, sw = 6) {
  let q = tilt < 0 ? -tilt : 0,
    t = Math.max(0, tilt);
  return path(
    'M' +
      x +
      ' ' +
      (y + q) +
      ' L' +
      (x + w) +
      ' ' +
      (y + t) +
      ' V' +
      (y + h - q) +
      ' L' +
      x +
      ' ' +
      (y + h - t) +
      ' Z',
    c,
    stroke,
    sw,
  );
}
function mainPic(r, x, y, w, h, pano, tilt = 0) {
  let mask = shape2(x, y, w, h, tilt, INK, INK, 0),
    W = Math.min(w - 25, len(r.cap, 33) + 42),
    lines = len(r.cap, 29) > w - 60 ? 2 : 1,
    H = lines === 1 ? 58 : 94;
  let img = pano
    ? pic(
        'W' + r.ch,
        -1,
        x - (pano - 1) * w,
        y + H,
        w * 2,
        h - H,
        false,
        false,
        [0.56, 0.37, 0.51, 0.62, 0.5, 0.53, 0.49, 0.5, 0.42, 0.48, 0.57, 0.085][r.ch - 1],
      )
    : heroArt(r, x, y + H * 0.62, w, h - H * 0.62);
  let z = Math.min(70, w / 8),
    bw = Math.min(w * 0.38, 240),
    fx = sfx(
      r.fx,
      r.p % 2 === 0 ? x + w - bw * 0.54 - 19 : x + bw * 0.54 + 19,
      y + h - 63 - Math.abs(tilt) * 0.65,
      z,
      bw,
      r.p % 3 ? YEL : '#fff',
      r.p % 2 === 0 ? -8 : 7,
    );
  let cap =
    rect(x + 3, y + 5, w - 6, H, '#241937') +
    block(r.cap, x + w / 2, y + H / 2 + 4, w - 32, H - 6, lines === 1 ? 33 : 31, 'white');
  return pane(
    [x - 3, y - 3, w + 6, h + 6],
    pano ? 'wide' : 'scene',
    clip(
      mask,
      img +
        star(r, x, y + H, w, h - H) +
        (countScenes[r.n] ? sfx(r.fx, x + w * 0.15, y + h - 41, 42, w * 0.26, YEL, -8) : fx),
    ) +
      shape2(x, y, w, h, tilt) +
      cap,
  );
}
function actorArt(r, key, x, y, w, h) {
  let k = r[key][0],
    a = key === 'a' ? 'A' : 'B',
    m = r[a],
    f = r[key + 'Pose'];
  if (m && art[m[0]] && !(f >= 0)) {
    let [a, b, mw, mh] = art[m[0]].cells[m[1]],
      ratio = mw / mh,
      tw = Math.min(w, h * ratio * (k === 'K' ? 1.05 : 1.26)),
      X = x + (w - tw) * 0.5;
    if (w - tw < 15) return pic(m[0], m[1], x, y, w, h, false, false, k === 'K' ? 0.5 : 0.36);
    let splash = rect(x, y, w, h, tone[k]);
    for (let i = 0; i < 31; i++) {
      let a = (Math.PI * 2 * i) / 31;
      splash += g(
        'translate(' + (x + w / 2) + ' ' + (y + h * 0.5) + ') rotate(' + (a * 180) / Math.PI + ')',
        path('M10 0L650 -24V24Z', i % 2 ? '#ffffffb0' : '#56174c40'),
      );
    }
    return clip(
      rect(x, y, w, h),
      splash +
        pic(m[0], m[1], X, y, tw, h, false, false, k === 'K' ? 0.53 : 0.39) +
        line(X, y, X, y + h, INK, 4) +
        line(X + tw, y, X + tw, y + h, INK, 4),
    );
  }
  let p = f >= 0 ? f : pose(r[key].slice(2), r.n, 0);
  return (
    rect(x, y, w, h, tone[k]) +
    pic(special(r, k), p, x + 2, y + 5, w - 4, h - 5, true, true) +
    (k === 'M' && r.n >= 236 ? sfx('★', x + w * 0.67, y + h * 0.7, 33, 40, YEL) : '')
  );
}
function say2(r, key, x, y, w, h, flip = false, tilt = 0, vertical = false) {
  let k = r[key][0],
    s = r[key].slice(2),
    z = vertical ? 33 : h > 260 ? 39 : 36,
    iw = vertical ? w : Math.min(w < 470 ? w * 0.31 : w * 0.41, h * 1.1),
    ih = vertical ? h - Math.min(215, Math.max(151, s.length * 5.7)) : h,
    ix = vertical || !flip ? x : x + w - iw,
    iy = y + h - ih,
    bw = vertical ? w - 24 : w - iw + 3,
    bh = vertical ? h - ih + 10 : h - 34 - Math.abs(tilt),
    bx = (vertical ? x + 12 : flip ? x + 19 : x + w - bw - 19) + (r[key + 'X'] || 0),
    by = y + (h - (vertical ? h : bh)) / 2 + (vertical ? 10 : 0) + (r[key + 'Y'] || 0),
    mask = shape2(x, y, w, h, tilt, INK, INK, 0),
    cx = bx + bw * 0.5,
    cy = by + bh * 0.5,
    tail = vertical
      ? 'M' + (cx - 13) + ' ' + (by + bh - 6) + 'l32 33 -2 -33'
      : flip
        ? 'M' + (bx + bw - 9) + ' ' + (cy - 8) + 'l35 21 -35 10'
        : 'M' + (bx + 9) + ' ' + (cy - 8) + 'l-35 21 35 10',
    [p, d] = defs(),
    nx = flip ? x + w - 106 : x + 8,
    ny = y + h - 46 - Math.abs(tilt),
    layer =
      rect(x, y, w, h, tone[k]) +
      rect(x, y, w, h, 'url(#' + p + 'g)') +
      '<g opacity=".52">' +
      rect(x, y, w, h, 'url(#' + p + ')') +
      '</g>' +
      actorArt(r, key, ix, iy, iw, ih),
    speech =
      rect(bx + 4, by + 6, bw, bh, '#23143855', 47) +
      rect(bx, by, bw, bh, '#fff', 47, INK, 4.8) +
      path(tail, 'white', INK, 5) +
      path(tail + 'Z', 'white', 'white', 1.8) +
      block(s, cx, cy, bw - (w < 470 && !vertical ? 23 : 43), bh - 23, z);
  return pane(
    [x - 3, y - 3, w + 6, h + 6],
    key,
    d +
      clip(
        mask,
        layer +
          speech +
          rect(nx, ny, 97, 40, INK, 18) +
          tx(pageWord(r, k), nx + 48, ny + 19, 25, 'white', 84),
      ) +
      shape2(x, y, w, h, tilt),
  );
}
function clue2(r, x, y, w, h, compact = false) {
  let X = x + w / 2,
    inner = w - 47,
    s = '',
    diag = r.top[0] === '@',
    dark = r.p === 19 || r.p === 20 || (!diag && r.p % 4 === 1),
    bg = dark ? '#2c1b4a' : '#fff6d9',
    fg = dark ? '#fff' : INK,
    accent = dark ? '#ffdf53' : SEA;
  function row(v, y, hh, z, c) {
    if (compact && v.includes('/')) z = Math.max(z, Math.min(62, hh * 0.55));
    return !v.includes('/') && len(v, z) > inner
      ? block(v, X, y, inner, hh, z, c)
      : math(v, X, y, inner, z, c);
  }
  s += rect(x, y, w, h, bg, 5, INK, 6);
  for (let i of [x + 14, x + w - 14])
    for (let j of [y + 14, y + h - 14]) s += circle(i, j, 4, dark ? YEL : '#977550');
  if (r.p === 19) {
    s +=
      tx('이번 층의 비밀  ·  ' + r.top, X, y + 37, 31, YEL, inner) +
      block(r.bottom, X, y + h / 2 + 6, inner - 10, h - 118, 34, 'white') +
      tx(r.memo || '', X, y + h - 31, 27, '#9df1e4', inner);
  } else if (diag) {
    if (
      (h < 210 || [187, 188, 213, 214, 225, 105, 106, 109, 111, 112, 113, 114, 115].includes(r.n)) &&
      w > 700 &&
      r.n !== 177
    ) {
      let ratio = r.bottom.includes('/') ? 0.4 : 0.47;
      if (compact && r.top.startsWith('@shape:')) ratio = 0.61;
      if (compact && r.n === 225) ratio = 0.54;
      if (compact && r.n === 188) ratio = 0.34;
      // 작은 화면에서도 나눗셈 기호와 그 뒤의 수를 한 줄에 둔다.
      const lines =
        compact && r.n === 115
          ? ['6 × 5 ÷ 2', '+ 8 × 5 ÷ 2', '= 35m²']
          : compact && r.n === 225
            ? ['12 ÷ 3일까?', '12 ÷ 4일까?']
            : null;
      const cx = x + (w * (1 + ratio)) / 2,
        space = w * (1 - ratio) - 44;
      s +=
        diagram(r.top, x + (w * ratio) / 2 + 9, y + h / 2, w * ratio - 38, h - 33) +
        line(x + w * ratio, y + 22, x + w * ratio, y + h - 22, '#b5996d', 2, '7 7') +
        (lines
          ? lines
              .map((s, i) => tx(s, cx, y + h / 2 + (i - (lines.length - 1) / 2) * 59, 45, INK, space))
              .join('')
          : r.bottom.includes('/')
            ? math(r.bottom, cx, y + h / 2, space + 6, compact ? 56 : 42, INK)
            : block(r.bottom, cx, y + h / 2, space, h - 40, 36, INK));
    } else {
      let a = h - (r.bottom.includes('/') ? (compact ? 118 : 85) : 63);
      s +=
        diagram(r.top, X, y + a / 2 + 6, inner, a - 19) +
        row(r.bottom, y + (a + h) / 2 - 3, h - a - 1, 40, INK);
    }
  } else {
    s +=
      row(r.top, y + h * 0.26, h * 0.45, 46, fg) +
      line(x + 29, y + h * 0.51, x + w - 29, y + h * 0.51, dark ? '#9c86c2' : '#b59768', 2, '7 8') +
      row(r.bottom, y + h * 0.75, h * 0.44, 40, accent);
  }
  return pane([x - 3, y - 3, w + 6, h + 6], 'clue', s);
}
function inset(r, x, y, w, h, variation = 0) {
  const t = variation === 1 && r.detailArt ? pic(...r.detailArt, x, y, w, h) : heroArt(r, x, y, w, h, true);
  return pane([x - 3, y - 3, w + 6, h + 6], 'detail', t + rect(x, y, w, h, 'none', 0, INK, 6));
}
function comic(r, pageW = 888, pageH = 1260) {
  let p = r.p,
    s = titlebar(r, pageW, pageH),
    w = pageW - 64,
    x = 32,
    y = 82,
    bot = pageH - 65,
    taller = pageH - 1260,
    wider = pageW - 888,
    pano =
      art['W' + r.ch] && !r.custom && p >= spreads[r.ch - 1] && p <= spreads[r.ch - 1] + 1
        ? p - spreads[r.ch - 1] + 1
        : 0;
  let mode = (r.ch * 3 + r.p) % 7,
    tilt = (r.ch + r.p) % 2 ? 16 : -16,
    frac = r.top.includes('/') || r.bottom.includes('/'),
    hh = (r.p === 19 ? 254 : frac || r.top.startsWith('@') ? 235 : 196) + taller * 0.2;
  if (p === 20) {
    let ht = 540 + taller * 0.48,
      v = bot - y - ht - hh - 32;
    s += mainPic(r, x, y, w, ht, 0, 0);
    let turn = y + ht + 16;
    let pair =
      say2(r, 'a', x, turn, 402 + wider / 2, v, false, 0, true) +
      say2(r, 'b', x + 418 + wider / 2, turn, 406 + wider / 2, v, true, 0, true);
    s += pane([x - 3, turn - 3, w + 6, v + 6], 'pair', pair.replace(/ data-box="[^"]+"/g, ''));
    return s + clue2(r, x, bot - hh, w, hh);
  }
  if (p === 1 && art['P' + r.ch]) return splash(r, pageW, pageH);
  if (p === 1) {
    let cap = rect(x, y, w, 72, INK) + block(r.cap, 444, y + 36, w - 45, 68, 35, 'white');
    let h = bot - y - hh - 16,
      v =
        p === 1 && art['P' + r.ch] && !r.custom
          ? pic('P' + r.ch, -1, x, y + 72, w, h - 72, false, false, 0.28)
          : heroArt(r, x, y + 72, w, h - 72);
    if (p === 20 || (p === 1 && !art['P' + r.ch])) {
      v =
        heroArt(r, x, y + 72, w, h - 295) +
        rect(x, y + h - 222, w, 222, INK) +
        actorArt(r, 'a', x, y + h - 213, 168, 208) +
        actorArt(r, 'b', x + w - 168, y + h - 213, 168, 208);
    }
    s += pane(
      [x - 3, y - 3, w + 6, h + 6],
      'scene',
      v +
        cap +
        rect(x, y, w, h, 'none', 0, INK, 6) +
        sfx(r.fx, r.ch % 2 ? 695 : 193, y + h - 248, 84, 217, YEL, -9) +
        ['a', 'b']
          .map((q, i) => {
            let narrow = p === 20 || !art['P' + r.ch],
              cw = narrow ? 238 : 388,
              bx = x + (narrow ? 169 : 15) + (cw + 11) * i + (r[q + 'X'] || 0),
              by = y + h - 188 + (r[q + 'Y'] || 0);
            return (
              rect(bx, by, cw, 166, 'white', 43, INK, 5) +
              block(r[q].slice(2), bx + cw / 2, by + 87, cw - 24, 137, 34) +
              rect(bx + 26, by - 21, 104, 38, INK, 18) +
              tx(pageWord(r, r[q][0]), bx + 78, by - 2, 24, tone[r[q][0]], 92)
            );
          })
          .join(''),
    );
    return s + clue2(r, x, bot - hh, w, hh);
  }
  if (r.p === 19 || pano || [84, 177, 183, 213, 225, 188, 236, 237, 138, 139, 159, 218, 219].includes(r.n))
    mode = 0;
  if ([213, 225].includes(r.n)) mode = 1;
  if (r.actionArt) mode = 0;
  // 가로 두 대사를 읽기 전에 풀이가 드러나던 22쪽도 질문을 먼저 둔다.
  if (mode === 3 || (r.pause && mode === 0 && !pano && !r.actionArt)) mode = 1;
  let H = mode === 0 ? 436 : mode === 1 ? 413 : mode === 2 ? 421 : mode === 4 ? 403 : mode === 5 ? 392 : 423;
  if (pano) H = 608;
  if ([84, 177, 213, 225].includes(r.n)) H = 409;
  if (r.actionArt) H = 520;
  H += taller * 0.48 + Math.min(wider * 0.22, pano ? 40 : 56);
  let V = bot - y - H - hh - 32,
    u = 390 + wider / 2 + ((r.ch % 3) - 1) * 26;
  if (mode === 1 || mode === 4) {
    let a = Math.floor((V - 16) / 2);
    if (mode === 4) s += say2(r, 'a', x, y, w, a, true, tilt);
    let Y = mode === 4 ? y + a + 16 : y;
    s += mainPic(r, x, Y, w, H, 0, 0);
    if (mode === 1) s += say2(r, 'a', x, y + H + 16, w, a, false);
    s +=
      clue2(r, x, y + H + a + 32, w, hh) +
      say2(r, 'b', x, bot - (V - 16 - a), w, V - 16 - a, mode === 1, -tilt);
    return s;
  }
  if (mode === 2 || mode === 5 || mode === 6) {
    let count = mode === 2 ? 1 : mode === 5 ? 2 : 2,
      gap = 13,
      height = (mode === 6 ? 170 : 205) + taller * 0.12,
      iw = (w - gap * (count - 1)) / count;
    s += mainPic(r, x, y, w, H, 0, 0);
    let rem = bot - y - H - hh - height - 48;
    let cw = (mode === 2 ? 234 : mode === 5 ? 148 : 268) * (w / 824),
      cy = y + H + 16;
    for (let i = 0; i < count; i++) {
      let dx = x + (cw + gap) * i;
      s += inset(r, dx, cy, cw, height, i === 0 ? 0 : i);
    }
    let bx = x + (cw + gap) * count,
      bw = x + w - bx;
    if (mode === 6) {
      s += pane(
        [bx - 3, cy - 3, bw + 6, height + 6],
        'effect',
        rect(bx, cy, bw, height, INK) + sfx('?!', bx + bw / 2, cy + height / 2, 77, bw - 27, YEL, -12),
      );
    } else s += say2(r, 'a', bx, cy, bw, height, true, 0);
    let yy = cy + height + 16;
    if (mode === 6) {
      let a = V - height - 16;
      s +=
        say2(r, 'a', x, yy, u, a, false, 0) +
        say2(r, 'b', x + u + 16, yy, w - u - 16, a, true, 0) +
        clue2(r, x, bot - hh, w, hh);
    } else {
      s += clue2(r, x, yy, w, hh) + say2(r, 'b', x, bot - rem, w, rem, false, 0);
    }
    return s;
  }
  s += mainPic(r, x, y, w, H, pano, 0);
  y += H + 16;
  s += say2(r, 'a', x, y, u, V, false, 0, !pano) + say2(r, 'b', x + u + 16, y, w - u - 16, V, true, 0, !pano);
  s += clue2(r, x, bot - hh, w, hh);
  return s;
}
function splash(r, W = 888, H = 1260) {
  let u = units[r.ch - 1],
    A = pal[r.ch - 1],
    pr = 'P' + r.ch,
    j = 'fade' + tag++,
    bg = r.custom ? heroArt(r, 0, 0, W, H) : pic(pr, -1, 0, 0, W, H, false, false, 0.21),
    dark =
      '<defs><linearGradient id="' +
      j +
      '" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#170f38" stop-opacity=".95"/><stop offset=".26" stop-color="#170f38" stop-opacity="0"/><stop offset=".59" stop-color="#170f38" stop-opacity="0"/><stop offset=".8" stop-color="#120c30" stop-opacity=".66"/><stop offset="1" stop-color="#170f38" stop-opacity="1"/></linearGradient></defs>' +
      rect(0, 0, W, H, 'url(#' + j + ')');
  let title =
    rect(36, 32, 132, 55, YEL, 27) +
    tx('B' + pad(r.ch), 102, 61, 41, INK, 103, 'Black') +
    tx(u.id[0] + '학기  ' + u.id[1] + '단원    ' + u.math, 191, 61, 33, 'white', 615, 'Jua', 'start') +
    sfx(u.title, W / 2 + 1, 152, 67, W - 93, 'white', -2);
  let cap =
    rect(47, H - 503, W - 94, 74, INK, 15, '#ffe581', 3) + block(r.cap, W / 2, H - 465, W - 134, 64, 36, YEL);
  let dialogue = ['a', 'b']
    .map((q, i) => {
      let x = 36 + i * (W / 2 - 28) + (r[q + 'X'] || 0),
        y = H - 396 + (r[q + 'Y'] || 0),
        cw = W / 2 - 45,
        h = 165;
      return (
        rect(x, y, cw, h, 'white', 44, INK, 5) +
        path('M' + (x + cw * 0.53) + ' ' + (y + 4) + 'l-12 -26 47 26', 'white', INK, 4) +
        line(x + cw * 0.53, y + 3, x + cw * 0.53 + 35, y + 3, 'white', 5) +
        block(r[q].slice(2), x + cw / 2, y + h / 2 + 3, cw - 42, h - 22, 36) +
        rect(x + 17, y - 18, 108, 40, tone[r[q][0]], 18, INK, 3) +
        tx(pageWord(r, r[q][0]), x + 71, y + 2, 25, r[q][0] === 'M' ? 'white' : INK, 96)
      );
    })
    .join('');
  let loot =
    line(38, H - 211, W - 38, H - 211, '#ffffff7c', 3, '7 8') +
    math(r.top, W / 2, H - 164, W - 98, 39, YEL) +
    math(r.bottom, W / 2, H - 106, W - 98, 34, '#fff') +
    rect(32, H - 48, W / 2 - 153, 4, A) +
    tx('지하 ' + r.ch + '층   01 / 20', W / 2, H - 45, 25, 'white', 202) +
    rect(W / 2 + 124, H - 48, W / 2 - 252, 4, A) +
    rect(W - 100, H - 65, 65, 40, YEL, 17) +
    tx(String(r.n).padStart(3, '0'), W - 68, H - 45, 24, INK, 58);
  return (
    pane(
      [0, 0, W, H - 216],
      'scene',
      bg + dark + title + sfx(r.fx, r.ch % 2 ? W - 198 : 191, H - 569, 77, 245, YEL, -11) + cap + dialogue,
    ) + pane([0, H - 216, W, 216], 'clue', rect(0, H - 216, W, 216, INK) + loot)
  );
}
const bookTitle = '우리 학교 지하에 12층이 있다고?!';
function cover(label = '초등 수학 5  ·  1학기 + 2학기') {
  return (
    pic('jacket', -1, 0, 0, 888, 1260) +
    rect(267, 30, 354, 50, YEL, 25, INK, 4) +
    tx(label, 444, 55, 28, INK, 326) +
    sfx('우리 학교 지하에', 444, 137, 86, 760, 'white', -3) +
    sfx('12층이 있다고?!', 444, 246, 115, 810, YEL, -3) +
    rect(177, 1179, 534, 54, INK, 28) +
    tx('개정판 7.0   ·   사라진 축제와 양말의 비밀', 444, 1205, 30, 'white', 480)
  );
}
function intro(kind, W = 888, H = 1260) {
  const wide = W / H > 1.14;
  let s = rect(0, 0, W, H, PALE),
    t = kind === 1 ? '어느 층으로 갈까?' : kind === 2 ? '우리 반 구조대' : '사물함 안쪽에서 온 쪽지';
  s +=
    rect(0, 0, W, 163, INK) +
    tx(
      kind === 1 ? '층별 안내도' : kind === 2 ? '등장인물' : '축제 전날  ·  오후 4시 12분',
      52,
      40,
      25,
      YEL,
      760,
      'Jua',
      'start',
    ) +
    tx(t, 48, 106, 59, 'white', 794, 'Black', 'start');
  if (kind === 1) {
    const w = wide ? (W - 100) / 2 : W - 79;
    const pitch = (H - 240) / (wide ? 6 : 12),
      h = pitch - 9;
    const size = Math.min(1.43, h / 76, w / 740);
    units.forEach((u, i) => {
      let x = 40 + (wide && i >= 6 ? w + 20 : 0),
        y = 188 + (wide ? i % 6 : i) * pitch + (!wide && i >= 6 ? 15 : 0),
        ch = i + 1;
      s +=
        '<g class="go" role="button" tabindex="0" data-go="' +
        (4 + i * 20) +
        '">' +
        rect(x, y, w, h, i % 2 ? '#eee9fc' : '#fff', 16) +
        rect(x + 11, y + 7, 89, h - 14, INK, 15) +
        tx('B' + ch, x + 56, y + h / 2, 32, YEL, 75, 'Black') +
        tx(u.title, x + 123, y + h * 0.3, 32 * size, INK, w - 248, 'Jua', 'start') +
        tx(
          u.id[0] + '학기 ' + u.id[1] + '단원    ' + u.math,
          x + 124,
          y + h * 0.737,
          24 * size,
          '#504374',
          w - 259,
          'Jua',
          'start',
        ) +
        tx(i * 20 + 1 + '쪽', x + w - 30, y + h / 2, 28 * size, INK, 90, 'Jua', 'end') +
        '</g>';
    });
  } else if (kind === 2) {
    const cols = wide ? 3 : 2,
      rows = 6 / cols;
    const w = (W - 91 - (cols - 1) * 21) / cols,
      h = (H - 258) / rows - 18;
    const photo = h * 0.605;
    Object.keys(CAST).forEach((k, i) => {
      let x = 43 + (i % cols) * (w + 21),
        y = 193 + Math.floor(i / cols) * (h + 27);
      s +=
        rect(x, y, w, h, 'white', 22, INK, 4) +
        rect(x + 12, y + 12, w - 24, photo, tone[k], 16) +
        pic(k, [0, 3, 5, 2, 0, 7][i], x + 33, y + 13, w - 66, photo - 1, true, true) +
        rect(x + 13, y + photo - 31, 124, 45, INK, 20) +
        tx(NAMES[k], x + 75, y + photo - 9, 29, 'white', 105) +
        block(CAST[k], x + w / 2, y + (h + photo) / 2 + 5, w - 48, h - photo - 29, Math.min(37, h * 0.089));
    });
  } else {
    const x = wide ? W * 0.51 : 42,
      box = W - x - 42;
    const w = wide ? x - 69 : W - 84,
      h = wide ? H - 259 : 450 + (H - 1260) * 0.49;
    const top = wide ? 207 : 207 + h + 11,
      note = (H - top - 50) * 0.583;
    s += pic('1a', 2, 42, 207, w, h) + rect(42, 207, w, h, 'none', 1, INK, 6);
    s += g(
      'translate(' + x + ' ' + top + ') rotate(-2 ' + box / 2 + ' ' + note / 2 + ')',
      rect(29, 10, box - 31, note, INK, 5) +
        rect(18, 0, box - 30, note, '#ffeab1', 5, INK, 5) +
        tx('분실물 보관 안내', box / 2, note * 0.2, 49, INK, box - 144, 'Black') +
        line(79, note * 0.35, box - 74, note * 0.35, '#b47843', 3, '10 7') +
        block(
          '이름이 없는 물건은 지하로 옮깁니다. 첫 종이 울리기 전에 꼭 찾으러 오세요.',
          box / 2,
          note * 0.66,
          box - 132,
          note * 0.51,
          40,
        ),
    );
    const base = top + note + 33,
      tail = H - base - 49;
    s +=
      pic('K', 7, x + 26, base, box * 0.23, tail, true) +
      block(
        '나랑 같이 내려갈래? 문이 열리기 전에 다음에 무슨 일이 생길지 맞혀 봐!',
        x + box * 0.636,
        base + tail / 2,
        box * 0.67,
        tail - 24,
        34,
      );
  }
  return s;
}
function endPage(z, W = 888, H = 1260) {
  let s = rect(0, 0, W, H, INK);
  const wide = W / H > 1.14;
  const x = wide ? W * 0.52 : 0,
    w = W - x;
  if (z === 247)
    return (
      s +
      pic(art.R12b ? 'R12b' : '12b', 9, 0, wide ? 0 : 180, wide ? x : W, wide ? H : H * 0.584 - 180) +
      tx('우리, 같이 올라갈래?', x + w / 2, wide ? H * 0.21 : 100, 60, YEL, w - 103, 'Black') +
      block(
        '누구나 지나친 이름표 한 장. 아무도 열어 보지 않은 사물함. 네가 다시 내려간다면 가장 먼저 누구의 손을 잡을래?',
        x + w / 2,
        H * (wide ? 0.5 : 0.724),
        w * 0.79,
        H * (wide ? 0.35 : 0.21),
        wide ? 42 : 37,
        'white',
      ) +
      tx(bookTitle, x + w / 2, H - 123, 39, YEL, w - 82) +
      tx('초등 수학 5학년     •     열두 편의 모험     •     끝', x + w / 2, H - 68, 25, 'white', w - 70)
    );
  if (z === 246) {
    const base = wide ? 173 : H * 0.48,
      pitch = (H - base - 164) / 3;
    return (
      s +
      tx('읽고 나서', 55, 91, 67, YEL, 740, 'Black', 'start') +
      pic('12b', 8, 48, 173, (wide ? x : W) - 96, wide ? H - 337 : base - 173) +
      [
        ['하나', '도윤이가 처음으로 괄호를 스스로 쓴 이유를 친구에게 설명해 봐.'],
        ['둘', '양말 두 짝이 같은 모양이어도 거울에 비친 그림자와 어떻게 다를까?'],
        ['셋', '우리 반에 새 부스를 만든다면 누가 무엇을 맡을까? 쪽지에 이름을 적어 보자.'],
      ]
        .map(
          ([k, v], i) =>
            tx(k, x + w * 0.118, base + (i + 0.55) * pitch, 37, YEL, 94) +
            block(v, x + w * 0.564, base + (i + 0.55) * pitch, w * 0.684, pitch - 26, 32, 'white'),
        )
        .join('') +
      tx('2022 개정 수학과 교육과정 연계  ·  창작 학습 만화  ·  개정 7.0', W / 2, H - 66, 25, 'white')
    );
  }
  let start = (z - 244) * 6;
  s += tx(z - 243 + '학기  ·  돌아보기', 48, 97, 58, YEL, 788, 'Black', 'start');
  const cw = wide ? (W - 110) / 2 : W - 88;
  const pitch = (H - 216) / (wide ? 3 : 6);
  units.slice(start, start + 6).forEach((u, i) => {
    let y = 174 + (wide ? i % 3 : i) * pitch;
    const left = 44 + (wide && i >= 3 ? cw + 22 : 0);
    s +=
      rect(left, y, cw, pitch - 22, PALE, 20) +
      tx('B' + u.ch + '   ' + u.math, left + 30, y + pitch * 0.21, 32, INK, cw - 224, 'Jua', 'start') +
      tx('본문 ' + (u.ch * 20 - 19) + '쪽', left + cw - 34, y + pitch * 0.22, 23, SEA, 158, 'Jua', 'end') +
      block(
        guides[u.ch - 1].take,
        left + cw / 2,
        y + pitch * 0.56,
        cw - 65,
        pitch * 0.5,
        Math.min(38, pitch * 0.173),
        INK,
      );
  });
  return s;
}
function unitCover(ch) {
  let u = units[ch - 1],
    i = pages[(ch - 1) * 20],
    s = rect(0, 0, 888, 1260, INK) + pic(i.scene, i.cell, 0, 0, 888, 518);
  return (
    s +
    rect(48, 474, 242, 79, YEL, 38) +
    tx('지하 ' + ch + '층', 169, 515, 46, INK, 208, 'Black') +
    tx(u.title, 51, 651, 62, 'white', 787, 'Black', 'start') +
    tx(u.id[0] + '학기 ' + u.id[1] + '단원   ' + u.math, 55, 758, 37, YEL, 758, 'Jua', 'start') +
    block(guides[ch - 1].hook, 442, 926, 726, 184, 39, 'white') +
    line(54, 1083, 830, 1083, '#78659b', 2) +
    tx(bookTitle, 56, 1165, 37, 'white', 648, 'Jua', 'start') +
    tx('B' + ch, 821, 1166, 50, YEL, 133, 'Black', 'end')
  );
}
// 전체 화면의 한 쪽을 창 비율로 다시 조판한다. 글자, 수식, 도형은 늘리지 않는다.
function screenPage(i, ratio) {
  const wide = ratio > 1.14;
  const H = wide ? 1000 : Math.max(1260, 888 / ratio);
  const W = H * ratio;
  let content;
  if (i === 0) content = screenJacket(W, H);
  else if (i < 4) content = intro(i, W, H);
  else if (i >= 244) content = endPage(i, W, H);
  else if (wide) content = landscapeComic(i, W, H);
  else content = comic(pages[i - 4], W, H);
  return pageSvg(i, content, W, H);
}
function screenJacket(W, H) {
  const split = W / H > 1.06;
  const start = Math.max(0, H - W * 1.42);
  const left = split ? Math.min(W * 0.5, W - H * 0.68) : W;
  const cx = left * 0.5,
    z = Math.min(left / 888, H / 960);
  const k = 'sky' + tag++;
  const sky = '#211052';
  const fades =
    '<defs><linearGradient id="' +
    k +
    '" x2="' +
    (split ? 1 : 0) +
    '" y2="' +
    (split ? 0 : 1) +
    '"><stop stop-color="' +
    sky +
    '"/><stop offset="1" stop-color="' +
    sky +
    '" stop-opacity="0"/></linearGradient></defs>';
  let art;
  if (split) {
    const edge = Math.max(W - H * 0.93, left - H * 0.12);
    art =
      pic('jacket', -1, 0, 0, W, H, false, false, 0.12) +
      rect(0, 0, W, H, '#170936b8') +
      pic('jacket', -1, edge, 0, W - edge, H, false, false, 1) +
      rect(edge - 1, 0, H * 0.27, H, 'url(#' + k + ')') +
      g('translate(' + edge + ' 0) scale(-1 1)', rect(0, 0, edge, H, 'url(#' + k + ')'));
  } else {
    art =
      rect(0, 0, W, H, sky) +
      pic('jacket', -1, 0, 0, W * 2.4, start + 1, false, false, 0) +
      g('translate(0 ' + (start + 1) + ') scale(1 -1)', rect(0, 0, W, W * 0.34, 'url(#' + k + ')')) +
      pic('jacket', -1, 0, start, W, H - start, false, false, 0.82) +
      rect(0, start - 1, W, W * 0.35, 'url(#' + k + ')');
  }
  const top = split ? H * 0.44 - z * 167 : start * 0.18;
  const title = g(
    'translate(' + cx + ' ' + top + ') scale(' + z + ')',
    rect(-177, 30, 354, 50, YEL, 25, INK, 4) +
      tx('초등 수학 5  ·  1학기 + 2학기', 0, 55, 28, INK, 326) +
      sfx('우리 학교 지하에', 0, 150, 86, 760, 'white', -3) +
      sfx('12층이 있다고?!', 0, 263, 115, 810, YEL, -3),
  );
  const bottom = split || start > W * 0.31 ? top + 387 * z : H - 195 * z;
  return (
    fades +
    art +
    title +
    g(
      'translate(' + cx + ' ' + bottom + ') scale(' + z + ')',
      rect(-273, -27, 546, 54, INK, 27) +
        tx('개정판 7.0   ·   사라진 축제와 양말의 비밀', 0, 0, 30, 'white', 496) +
        '<g class="go" role="button" tabindex="0" aria-label="책 펼치기" data-go="1">' +
        rect(-148, 51, 296, 108, YEL, 54, INK, 6) +
        tx('책 펼치기　›', 0, 105, 42, INK, 246) +
        '</g>',
    )
  );
}
// 가로 한 쪽 보기는 기존 컷의 읽기 순서를 유지하며 두 열로 나눈다.
function landscapeComic(i, W, H) {
  const r = pages[i - 4],
    gap = 16,
    y = 82,
    h = H - y - 65;
  const geometry = r.top.startsWith('@shape:') || r.n === 188;
  const w = (W - 64 - gap) * (geometry ? 0.45 : 0.53),
    right = w + 32 + gap,
    rw = W - right - 32;
  let s = titlebar(r, W, H);
  if (r.p === 1) {
    const image = pic('P' + r.ch, -1, 32, y, w, h, false, false, 0.3);
    const lines =
      rect(right, y, rw, 102, INK) +
      block(r.cap, right + rw / 2, y + 51, rw - 45, 95, 39, 'white') +
      say2(r, 'a', right, y + 118, rw, 218) +
      say2(r, 'b', right, y + 352, rw, 218, true);
    return (
      s +
      pane(
        [32, y, W - 64, h],
        'scene',
        image + sfx(r.fx, w - 105, y + h - 85, 68, 220, YEL, -9) + lines.replace(/ data-box="[^"]+"/g, ''),
      ) +
      clue2(r, right, y + 586, rw, h - 586, true)
    );
  }
  const kinds = cutNodes(i).map((node) => node.dataset.kind);
  const detail = kinds.filter((k) => k === 'detail' || k === 'effect');
  const lead = kinds[0] === 'a';
  const pair = kinds.includes('pair');
  const imageH = pair ? h : h - 286;
  if (lead) s += say2(r, 'a', 32, y, w, 270, true);
  const pano = kinds.includes('wide') ? r.p - spreads[r.ch - 1] + 1 : 0;
  s += mainPic(r, 32, lead ? y + 286 : y, w, imageH, pano);
  if (pair) {
    const lines = say2(r, 'a', right, y, rw, 244) + say2(r, 'b', right, y + 260, rw, 244, true);
    return (
      s +
      pane([right - 3, y - 3, rw + 6, 510], 'pair', lines.replace(/ data-box="[^"]+"/g, '')) +
      clue2(r, right, y + 520, rw, h - 520, true)
    );
  }
  if (detail.length) {
    const cell = (w + gap) / detail.length - gap;
    detail.forEach((kind, k) => {
      const x = 32 + k * (cell + gap),
        top = y + imageH + gap;
      s +=
        kind === 'effect'
          ? pane(
              [x, top, cell, 270],
              kind,
              rect(x, top, cell, 270, INK) + sfx('?!', x + cell / 2, top + 135, 77, cell - 27, YEL, -12),
            )
          : inset(r, x, top, cell, 270, k);
    });
  } else if (!lead) s += say2(r, 'a', 32, y + imageH + gap, w, 270);
  const rest = kinds.filter((k) => k === 'b' || k === 'clue' || (k === 'a' && detail.length));
  const bonus = geometry && rest.length === 3 ? 72 : 0;
  const cell = (h + gap - bonus) / rest.length - gap;
  rest.forEach((kind, k) => {
    const top = y + k * (cell + gap) + (k > rest.indexOf('clue') ? bonus : 0);
    s +=
      kind === 'clue'
        ? clue2(r, right, top, rw, cell + bonus, true)
        : say2(r, kind, right, top, rw, cell, kind === 'b');
  });
  return s;
}
function draw(i) {
  let body =
    i === 0
      ? cover()
      : i < 4
        ? intro(i)
        : i < 244
          ? comic(pages[i - 4])
          : i < 248
            ? endPage(i)
            : i < 260
              ? unitCover(i - 247)
              : cover('초등 수학 5   •   ' + (i - 259) + '학기');
  return pageSvg(i, body, 888, 1260);
}
function pageSvg(i, body, W, H) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    W +
    ' ' +
    H +
    '" role="img" aria-label="' +
    esc(label(i)) +
    '">' +
    body +
    '</svg>'
  );
}
function label(i) {
  return i === 0
    ? bookTitle
    : i < 4
      ? ['', '차례', '등장인물', '프롤로그'][i]
      : i < 244
        ? '본문 ' + (i - 3) + '쪽 · ' + units[pages[i - 4].ch - 1].title
        : ['1학기 돌아보기', '2학기 돌아보기', '읽고 나서', '뒤표지'][i - 244] || '별책 표지';
}
async function ready() {
  await Promise.allSettled([document.fonts.load('34px Jua'), document.fonts.load('34px Black')]);
  await document.fonts.ready;
}

// 표지형 첫 장과 두 대사를 합친 마지막 장에서도 같은 순서를 쓴다.
function storyLines(r) {
  const lines = {
    scene: ['N', r.cap],
    a: [r.a[0], r.a.slice(2)],
    b: [r.b[0], r.b.slice(2)],
    clue: ['N', (r.top.startsWith('@') ? r.desc : r.top) + '　' + r.bottom],
  };
  const order = cutNodes(r.n + 3)
    .map((el) => el.dataset.kind)
    .flatMap((kind) =>
      kind === 'pair'
        ? ['a', 'b']
        : kind === 'wide'
          ? ['scene']
          : kind === 'scene' && r.p === 1
            ? ['scene', 'a', 'b']
            : [kind],
    )
    .filter((kind) => Object.hasOwn(lines, kind));
  return order.map((kind) => ({ kind, voice: lines[kind][0], text: lines[kind][1] }));
}
