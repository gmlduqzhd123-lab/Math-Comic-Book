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
function titlebar(r) {
  let u = units[r.ch - 1],
    ac = pal[r.ch - 1];
  return (
    rect(0, 0, 888, 1260, '#fffdf4') +
    path('M0 0H137L108 58H0Z', INK) +
    tx('B' + r.ch, 58, 32, 39, YEL, 82, 'Black') +
    tx(u.title, 144, 34, 33, INK, 490, 'Jua', 'start') +
    tx(u.math, 855, 34, 26, INK, 208, 'Jua', 'end') +
    rect(28, 1229, 275, 4, ac) +
    tx('지하 ' + r.ch + '층    ' + pad(r.p) + ' / 20', 444, 1233, 24, INK, 235) +
    rect(585, 1229, 196, 4, ac) +
    rect(797, 1212, 64, 38, INK, 18) +
    tx(String(r.n).padStart(3, '0'), 829, 1231, 24, 'white', 57)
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
function heroArt(r, x, y, w, h, alt = false) {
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
  return (
    '<g data-star="' +
    r.ch +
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
    clip(mask, img + star(r, x, y + H, w, h - H) + fx) + shape2(x, y, w, h, tilt) + cap,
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
function clue2(r, x, y, w, h) {
  let X = x + w / 2,
    inner = w - 47,
    s = '',
    diag = r.top[0] === '@',
    dark = r.p === 19 || r.p === 20 || (!diag && r.p % 4 === 1),
    bg = dark ? '#2c1b4a' : '#fff6d9',
    fg = dark ? '#fff' : INK,
    accent = dark ? '#ffdf53' : SEA;
  function row(v, y, hh, z, c) {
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
      s +=
        diagram(r.top, x + (w * ratio) / 2 + 9, y + h / 2, w * ratio - 38, h - 33) +
        line(x + w * ratio, y + 22, x + w * ratio, y + h - 22, '#b5996d', 2, '7 7') +
        (r.bottom.includes('/')
          ? math(r.bottom, x + (w * (1 + ratio)) / 2, y + h / 2, w * (1 - ratio) - 38, 42, INK)
          : block(r.bottom, x + (w * (1 + ratio)) / 2, y + h / 2, w * (1 - ratio) - 44, h - 40, 36, INK));
    } else {
      let a = h - (r.bottom.includes('/') ? 85 : 63);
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
  let m = r.p > 10 ? r.p - 11 : r.p - 1;
  let t =
    variation === 2
      ? clip(rect(x, y, w, h), heroArt(r, x - w * 0.45, y - h * 0.1, w * 1.55, h * 1.55))
      : variation === 1 && art['W' + r.ch] && r.ch !== 12
        ? pic('W' + r.ch, -1, x, y, w, h)
        : heroArt(r, x, y, w, h, true);
  return pane([x - 3, y - 3, w + 6, h + 6], 'detail', t + rect(x, y, w, h, 'none', 0, INK, 6));
}
function comic(r) {
  let p = r.p,
    s = titlebar(r),
    w = 824,
    x = 32,
    y = 82,
    bot = 1195,
    pano =
      art['W' + r.ch] && !r.custom && p >= spreads[r.ch - 1] && p <= spreads[r.ch - 1] + 1
        ? p - spreads[r.ch - 1] + 1
        : 0;
  let mode = (r.ch * 3 + r.p) % 7,
    tilt = (r.ch + r.p) % 2 ? 16 : -16,
    frac = r.top.includes('/') || r.bottom.includes('/'),
    hh = r.p === 19 ? 254 : frac || r.top.startsWith('@') ? 235 : 196;
  if (p === 20) {
    let ht = 540,
      v = bot - y - ht - hh - 32;
    s += mainPic(r, x, y, w, ht, 0, 0);
    let turn = y + ht + 16;
    let pair =
      say2(r, 'a', x, turn, 402, v, false, 0, true) + say2(r, 'b', x + 418, turn, 406, v, true, 0, true);
    s += pane([x - 3, turn - 3, w + 6, v + 6], 'pair', pair.replace(/ data-box="[^"]+"/g, ''));
    return s + clue2(r, x, bot - hh, w, hh);
  }
  if (p === 1 && art['P' + r.ch]) return splash(r);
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
  let H =
    mode === 0
      ? 436
      : mode === 1
        ? 413
        : mode === 2
          ? 421
          : mode === 3
            ? 428
            : mode === 4
              ? 403
              : mode === 5
                ? 392
                : 423;
  if (pano) H = 608;
  if ([84, 177, 213, 225].includes(r.n)) H = 409;
  if (r.actionArt) H = 520;
  let V = bot - y - H - hh - 32,
    u = 390 + ((r.ch % 3) - 1) * 26;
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
      height = mode === 6 ? 170 : 205,
      iw = (w - gap * (count - 1)) / count;
    s += mainPic(r, x, y, w, H, 0, 0);
    let rem = bot - y - H - hh - height - 48;
    let cw = mode === 2 ? 234 : mode === 5 ? 148 : 268,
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
  if (mode === 3) {
    s += clue2(r, x, y + H + 16, w, hh);
    y += H + hh + 32;
  } else y += H + 16;
  s += say2(r, 'a', x, y, u, V, false, 0, !pano) + say2(r, 'b', x + u + 16, y, w - u - 16, V, true, 0, !pano);
  if (mode !== 3) s += clue2(r, x, bot - hh, w, hh);
  return s;
}
function splash(r) {
  let u = units[r.ch - 1],
    A = pal[r.ch - 1],
    pr = 'P' + r.ch,
    j = 'fade' + tag++,
    bg = r.custom ? heroArt(r, 0, 0, 888, 1260) : pic(pr, -1, 0, 0, 888, 1260, false, false, 0.21),
    dark =
      '<defs><linearGradient id="' +
      j +
      '" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#170f38" stop-opacity=".95"/><stop offset=".26" stop-color="#170f38" stop-opacity="0"/><stop offset=".59" stop-color="#170f38" stop-opacity="0"/><stop offset=".8" stop-color="#120c30" stop-opacity=".66"/><stop offset="1" stop-color="#170f38" stop-opacity="1"/></linearGradient></defs>' +
      rect(0, 0, 888, 1260, 'url(#' + j + ')');
  let title =
    rect(36, 32, 132, 55, YEL, 27) +
    tx('B' + pad(r.ch), 102, 61, 41, INK, 103, 'Black') +
    tx(u.id[0] + '학기  ' + u.id[1] + '단원    ' + u.math, 191, 61, 33, 'white', 615, 'Jua', 'start') +
    sfx(u.title, 445, 152, 67, 795, 'white', -2);
  let cap = rect(47, 757, 794, 74, INK, 15, '#ffe581', 3) + block(r.cap, 444, 795, 754, 64, 36, YEL);
  let dialogue = ['a', 'b']
    .map((q, i) => {
      let x = 36 + i * 416 + (r[q + 'X'] || 0),
        y = 864 + (r[q + 'Y'] || 0),
        cw = 399,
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
    line(38, 1049, 850, 1049, '#ffffff7c', 3, '7 8') +
    math(r.top, 444, 1096, 790, 39, YEL) +
    math(r.bottom, 444, 1154, 790, 34, '#fff') +
    rect(32, 1212, 291, 4, A) +
    tx('지하 ' + r.ch + '층   01 / 20', 444, 1215, 25, 'white', 202) +
    rect(568, 1212, 192, 4, A) +
    rect(788, 1195, 65, 40, YEL, 17) +
    tx(String(r.n).padStart(3, '0'), 820, 1215, 24, INK, 58);
  return (
    pane(
      [0, 0, 888, 1044],
      'scene',
      bg + dark + title + sfx(r.fx, r.ch % 2 ? 690 : 191, 691, 77, 245, YEL, -11) + cap + dialogue,
    ) + pane([0, 1044, 888, 216], 'clue', rect(0, 1044, 888, 216, INK) + loot)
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
    tx('개정판 4.0   ·   사라진 축제와 양말의 비밀', 444, 1205, 30, 'white', 480)
  );
}
function intro(kind) {
  let s = rect(0, 0, 888, 1260, PALE),
    t = kind === 1 ? '어느 층으로 갈까?' : kind === 2 ? '우리 반 구조대' : '사물함 안쪽에서 온 쪽지';
  s +=
    rect(0, 0, 888, 163, INK) +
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
    units.forEach((u, i) => {
      let y = 188 + i * 85 + (i >= 6 ? 15 : 0),
        ch = i + 1;
      s +=
        '<g class="go" data-go="' +
        (4 + i * 20) +
        '">' +
        rect(40, y, 809, 76, i % 2 ? '#eee9fc' : '#fff', 16) +
        rect(51, y + 7, 89, 62, INK, 15) +
        tx('B' + ch, 96, y + 38, 32, YEL, 75, 'Black') +
        tx(u.title, 163, y + 23, 32, INK, 561, 'Jua', 'start') +
        tx(
          u.id[0] + '학기 ' + u.id[1] + '단원    ' + u.math,
          164,
          y + 56,
          24,
          '#504374',
          550,
          'Jua',
          'start',
        ) +
        tx(i * 20 + 1 + '쪽', 805, y + 36, 28, INK, 96, 'Jua', 'end') +
        '</g>';
    });
  } else if (kind === 2) {
    Object.keys(CAST).forEach((k, i) => {
      let x = 43 + (i % 2) * 409,
        y = 193 + Math.floor(i / 2) * 343;
      s +=
        rect(x, y, 388, 316, 'white', 22, INK, 4) +
        rect(x + 12, y + 12, 364, 191, tone[k], 16) +
        pic(k, [0, 3, 5, 2, 0, 7][i], x + 45, y + 13, 298, 190, true, true) +
        rect(x + 13, y + 160, 124, 45, INK, 20) +
        tx(NAMES[k], x + 75, y + 182, 29, 'white', 105) +
        block(CAST[k], x + 194, y + 258, 340, 96, 28);
    });
  } else {
    s += pic('1a', 2, 42, 207, 804, 450) + rect(42, 207, 804, 450, 'none', 1, INK, 6);
    s += g(
      'rotate(-2 444 846)',
      rect(71, 678, 773, 316, INK, 5) +
        rect(60, 668, 774, 316, '#ffeab1', 5, INK, 5) +
        tx('분실물 보관 안내', 445, 731, 49, INK, 660, 'Black') +
        line(121, 779, 772, 779, '#b47843', 3, '10 7') +
        block(
          '이름이 없는 물건은 지하로 옮깁니다. 첫 종이 울리기 전에 꼭 찾으러 오세요.',
          445,
          875,
          638,
          158,
          40,
        ),
    );
    s +=
      pic('K', 7, 68, 1017, 185, 194, true) +
      block('나랑 같이 내려갈래? 문이 열리기 전에 다음에 무슨 일이 생길지 맞혀 봐!', 553, 1117, 538, 165, 34);
  }
  return s;
}
function endPage(z) {
  let s = rect(0, 0, 888, 1260, INK);
  if (z === 247)
    return (
      s +
      pic(art.R12b ? 'R12b' : '12b', 9, 0, 180, 888, 556) +
      tx('우리, 같이 올라갈래?', 440, 100, 60, YEL, 785, 'Black') +
      block(
        '누구나 지나친 이름표 한 장. 아무도 열어 보지 않은 사물함. 네가 다시 내려간다면 가장 먼저 누구의 손을 잡을래?',
        444,
        912,
        702,
        265,
        37,
        'white',
      ) +
      tx(bookTitle, 444, 1137, 39, YEL, 806) +
      tx('초등 수학 5학년     •     열두 편의 모험     •     끝', 444, 1192, 25, 'white')
    );
  if (z === 246)
    return (
      s +
      tx('읽고 나서', 55, 91, 67, YEL, 740, 'Black', 'start') +
      pic('12b', 8, 48, 173, 792, 430) +
      [
        ['하나', '도윤이가 처음으로 괄호를 스스로 쓴 이유를 친구에게 설명해 봐.'],
        ['둘', '양말 두 짝이 같은 모양이어도 거울에 비친 그림자와 어떻게 다를까?'],
        ['셋', '우리 반에 새 부스를 만든다면 누가 무엇을 맡을까? 쪽지에 이름을 적어 보자.'],
      ]
        .map(
          ([k, v], i) =>
            tx(k, 105, 715 + i * 164, 37, YEL, 94) + block(v, 500, 715 + i * 164, 607, 137, 32, 'white'),
        )
        .join('') +
      tx('2022 개정 수학과 교육과정 연계  ·  창작 학습 만화  ·  개정 4.0', 444, 1194, 25, 'white')
    );
  let start = (z - 244) * 6;
  s += tx(z - 243 + '학기  ·  돌아보기', 48, 97, 58, YEL, 788, 'Black', 'start');
  units.slice(start, start + 6).forEach((u, i) => {
    let y = 174 + i * 174;
    s +=
      rect(44, y, 800, 152, PALE, 20) +
      tx('B' + u.ch + '   ' + u.math, 74, y + 36, 32, INK, 576, 'Jua', 'start') +
      tx('본문 ' + (u.ch * 20 - 19) + '쪽', 810, y + 38, 23, SEA, 160, 'Jua', 'end') +
      block(guides[u.ch - 1].take, 445, y + 97, 735, 87, 30, INK);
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
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 888 1260" role="img" aria-label="' +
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
