// 화면 크기가 달라져도 같은 컷 안의 같은 지점을 복원한다.
const phoneLayout = () =>
  innerWidth <= 740 ||
  innerHeight <= 520 ||
  (matchMedia('(pointer:coarse)').matches && Math.min(innerWidth, innerHeight) < 650);
let modeChoice = '',
  lastAnchor = null,
  readingY = 0,
  holdingPlace = false,
  placeTimer,
  resizeBusy = false;
function currentChapter() {
  return pages[pos - 4]?.ch || (pos === 244 ? 6 : pos > 244 ? 12 : 1);
}
function syncPosition() {
  const r = pages[pos - 4],
    title = label(pos);
  $('jump').value = r ? r.n : pos === 0 ? '표지' : pos < 4 ? ['', '목차', '인물', '도입'][pos] : '부록';
  $('now').textContent = r
    ? 'B' + r.ch + '  ·  ' + units[r.ch - 1].math
    : pos === 0
      ? '초등 수학 5  ·  1학기 + 2학기'
      : title;
  $('seek').value = pos;
  $('seek').setAttribute('aria-valuetext', title);
  $('status').textContent = Math.round((pos / 247) * 100) + '%';
  $('save').setAttribute('aria-pressed', bookmarks.has(pos));
  $('save').title = $('save').ariaLabel =
    (r ? r.n + '쪽' : title) + (bookmarks.has(pos) ? ' 책갈피 빼기' : ' 책갈피 추가');
  if ($('quest')) $('quest').textContent = 'B' + chapter() + ' 미션';
  if ($('sr').textContent !== title) $('sr').textContent = title;
  if (ids.length === 2)
    [...$('book').children].forEach((e, j) => {
      e.classList.toggle('selectedPage', ids[j] === pos);
      e.setAttribute('aria-current', ids[j] === pos ? 'page' : 'false');
    });
  if (!teacher) {
    $('prev').disabled = $('back').disabled = ids[0] === 0;
    $('next').disabled = $('forward').disabled = ids.at(-1) === 247;
  }
}
function selectPage(i) {
  if (!bodyPage(i)) return;
  if (pos !== i) stopVoice();
  pos = i;
  if ($('book').classList.contains('river')) ids = [pos];
  countReading();
  syncPosition();
  remember();
}
function richText(value) {
  return esc(value).replace(
    /(\d+)\/(\d+)/g,
    (_, a, b) =>
      '<span class="fraction" aria-label="' +
      b +
      '분의 ' +
      a +
      '"><span>' +
      a +
      '</span><span>' +
      b +
      '</span></span>',
  );
}
function river() {
  let ch = chapter(),
    first = (ch - 1) * 20 + 4;
  let html = Array.from({ length: 20 }, (_, j) => {
    const i = first + j,
      r = pages[i - 4],
      nodes = cutNodes(i);
    const label =
      '<div class="cutline" data-anchor="' +
      i +
      '-head"><span>B' +
      pad(ch) +
      '  ·  ' +
      units[ch - 1].math +
      '</span><b>' +
      r.n +
      '쪽</b></div>';
    const cards = nodes
      .map((node, k) => {
        const kind = node.dataset.kind;
        const attr = ' data-anchor="' + i + '-' + k + '" data-leaf="' + i + '" data-index="' + k + '"';
        const zoomButton =
          '<button class="openPanel" aria-label="' +
          r.n +
          '쪽 ' +
          (k + 1) +
          '번째 컷 확대" data-show="' +
          i +
          '-' +
          k +
          '"></button>';
        const talkCard = (q) => {
          const v = r[q],
            person = pageWord(r, v[0]);
          return (
            '<div class="say ' +
            (q === 'b' ? 'right' : '') +
            '"><div class="portrait">' +
            svgWrap(actorArt(r, q, 0, 0, 90, 106), 0, 0, 90, 106) +
            '</div><div class="speech"><b>' +
            esc(person) +
            '</b><p>' +
            richText(v.slice(2)) +
            '</p></div></div>'
          );
        };
        let content = '';
        if (kind === 'a' || kind === 'b') content = talkCard(kind);
        else if (kind === 'pair') content = talkCard('a') + talkCard('b');
        else if (kind === 'clue') {
          content =
            '<div class="mathCard">' +
            (r.p === 19 ? '<b>이번 층의 비밀</b>' : '') +
            (r.top[0] === '@'
              ? svgWrap(diagram(r.top, 220, 108, 420, 196), 0, 0, 440, 216)
              : '<div>' + richText(r.top) + '</div>') +
            '<p>' +
            richText(r.bottom) +
            '</p>' +
            (r.memo ? '<small>' + esc(r.memo) + '</small>' : '') +
            '</div>';
        } else if (kind === 'scene' || kind === 'wide') {
          const splash = r.p === 1;
          content =
            (splash ? '<h2>' + esc(units[ch - 1].title) + '</h2>' : '') +
            '<p class="caption">' +
            esc(r.cap) +
            '</p>' +
            '<div class="sceneArt">' +
            svgWrap(
              (splash
                ? pic('P' + ch, -1, 0, 0, 800, 665, false, false, 0.32)
                : kind === 'wide'
                  ? wideScene(r, 800, 400)
                  : heroArt(r, 0, 0, 800, 400)) +
                star(r, 0, 0, 800, 400) +
                sfx(
                  r.fx,
                  countScenes[r.n] ? 117 : r.p % 2 ? 128 : 665,
                  splash ? 569 : 337,
                  countScenes[r.n] ? 43 : 62,
                  202,
                  YEL,
                  -9,
                ),
              0,
              0,
              800,
              splash ? 665 : 400,
            ) +
            '</div>' +
            (splash ? talkCard('a') + talkCard('b') : '');
        } else content = single(node, i, k);
        return '<div class="flowPanel kind-' + kind + '"' + attr + '>' + content + zoomButton + '</div>';
      })
      .join('');
    return '<section class="stripPage" data-sheet="' + i + '">' + label + cards + '</section>';
  }).join('');
  const next = ch < 12 ? 'B' + (ch + 1) + '　' + esc(units[ch].title) : '학기별 돌아보기';
  return (
    html +
    '<div class="chapterEnd"><span>지하 ' +
    ch +
    '층을 다 읽었어요!</span><button id="nextStory">다음 이야기　→<small>' +
    next +
    '</small></button><button id="endQuest">B' +
    ch +
    ' 미션 풀기</button></div>'
  );
}
// 책 보기에서는 펼침의 왼쪽 위가 아니라 화면 중심에 있던 쪽과 컷을 추적한다.
let pageAnchor = null;
function bookPoint() {
  const tray = $('tray'),
    box = tray.getBoundingClientRect();
  if (teacher || !box.width || !box.height) return null;
  const leaves = [...$('book').querySelectorAll(':scope > svg')];
  const x = box.left + tray.clientWidth / 2,
    y = box.top + tray.clientHeight / 2;
  const contains = (el) => {
    const b = el.getBoundingClientRect();
    return x >= b.left && x < b.right && y >= b.top && y < b.bottom;
  };
  const leaf =
    (scale === 1 && leaves.length > 1 ? leaves[ids.indexOf(pos)] : leaves.find(contains)) || leaves[0];
  if (!leaf) return null;
  const cells = [...leaf.querySelectorAll('[data-box]')];
  const index = scale > 1 ? cells.findIndex(contains) : -1;
  const relative = (el) => {
    const b = el.getBoundingClientRect();
    return [clamp((x - b.left) / b.width, 0, 1), clamp((y - b.top) / b.height, 0, 1)];
  };
  return {
    page: ids[leaves.indexOf(leaf)],
    index,
    right: tray.scrollLeft > 0 && tray.scrollWidth - tray.clientWidth - tray.scrollLeft <= 2,
    bottom: tray.scrollTop > 0 && tray.scrollHeight - tray.clientHeight - tray.scrollTop <= 2,
    uv: scale === 1 && leaves.length > 1 ? [0.5, 0.5] : relative(leaf),
    local: index >= 0 ? relative(cells[index]) : null,
  };
}
function alignBook(point) {
  const tray = $('tray');
  const leaf = $('book').querySelectorAll(':scope > svg')[ids.indexOf(point?.page)];
  if (leaf && (scale > 1 || fitsWidth())) {
    const cell = leaf.querySelectorAll('[data-box]')[point.index];
    const [u, v] = cell ? point.local : point.uv;
    const b = (cell || leaf).getBoundingClientRect(),
      t = tray.getBoundingClientRect();
    tray.scrollBy(
      b.left + b.width * u - t.left - tray.clientWidth / 2,
      b.top + b.height * v - t.top - tray.clientHeight / 2,
    );
    if (point.right) tray.scrollLeft = tray.scrollWidth;
    if (point.bottom) tray.scrollTop = tray.scrollHeight;
  }
  pageAnchor = !teacher && (scale > 1 || fitsWidth()) ? bookPoint() : null;
}
function capturePlace() {
  const tray = $('tray'),
    book = $('book');
  if (!book.classList.contains('river')) return bookPoint();
  const top = tray.getBoundingClientRect().top + 18;
  const a =
    [...book.querySelectorAll('[data-anchor]')].find((e) => e.getBoundingClientRect().bottom > top) ||
    book.querySelector('[data-anchor]:last-of-type');
  if (!a) return null;
  const r = a.getBoundingClientRect();
  return {
    id: a.dataset.anchor,
    center: (tray.scrollLeft + tray.clientWidth / 2) / Math.max(1, tray.scrollWidth),
    fraction: Math.max(-0.3, Math.min(1, (top - r.top) / Math.max(r.height, 1))),
  };
}
function fit2(anchor = null) {
  if (teacher) return;
  if (mode2 !== 'scroll' || !bodyPage(pos)) return alignBook(anchor);
  const b = $('book'),
    tray = $('tray');
  b.style.height = 'auto';
  b.style.width = fullView
    ? scale * 100 + '%'
    : Math.round(Math.min(innerHeight <= 520 ? 800 : 680, $('desk').clientWidth - 20) * scale) + 'px';
  b.style.setProperty('--typeScale', scale * typeSize);
  const good =
    anchor &&
    /^\d+-(?:head|\d+)$/.test(anchor.id) &&
    +anchor.id.split('-')[0] === pos &&
    Number.isFinite(anchor.fraction);
  const el =
    (good && b.querySelector('[data-anchor="' + anchor.id + '"]')) ||
    b.querySelector('[data-sheet="' + pos + '"]');
  if (!el) return;
  holdingPlace = true;
  if (good && Number.isFinite(anchor.center))
    tray.scrollLeft = anchor.center * tray.scrollWidth - tray.clientWidth / 2;
  let r = el.getBoundingClientRect();
  tray.scrollTop += r.top - tray.getBoundingClientRect().top + (good ? anchor.fraction * r.height - 18 : 0);
  readingY = tray.scrollTop;
  lastAnchor = capturePlace();
  clearTimeout(placeTimer);
  placeTimer = setTimeout(() => {
    holdingPlace = false;
  }, 70);
}
function showMenus(show, preserve = true) {
  let body = document.body;
  if (body.classList.contains('immersed') === !show) return;
  const point = preserve ? capturePlace() : null;
  body.classList.toggle('immersed', !show);
  $('menus').hidden = show;
  if (point) fit2(point);
}
function watchRiver() {
  if (!questionMode && !resizeBusy && !teacher && mode2 === 'page' && (scale > 1 || fitsWidth())) {
    pageAnchor = bookPoint();
    return;
  }
  if (
    questionMode ||
    teacher ||
    mode2 !== 'scroll' ||
    !$('book').classList.contains('river') ||
    resizeBusy ||
    holdingPlace
  )
    return;
  const tray = $('tray'),
    top = tray.getBoundingClientRect().top + 22;
  const c = [...$('book').querySelectorAll('[data-sheet]')]
    .filter((e) => e.getBoundingClientRect().top <= top)
    .at(-1);
  if (c && pos !== +c.dataset.sheet) {
    ids = [+c.dataset.sheet];
    selectPage(ids[0]);
  }
  lastAnchor = capturePlace();
  clearTimeout(watchRiver.delay);
  watchRiver.delay = setTimeout(remember, 130);
  let now = tray.scrollTop,
    d = now - readingY;
  if (Math.abs(d) > 42 || now < 5) {
    readingY = now;
    if (!fullView && phoneLayout() && scale === 1) showMenus(now < 5 || d < 0);
  }
}
function updateLayout() {
  const anchor = mode2 === 'page' ? pageAnchor : lastAnchor;
  resizeBusy = true;
  clearTimeout(resize);
  resize = setTimeout(() => {
    resizeBusy = false;
    if (questionMode || !document.body.dataset.ready) return;
    if (!teacher && !modeChoice && phoneLayout() && scale === 1) mode2 = 'scroll';
    if (!teacher && scale > 1 && bodyPage(anchor?.page) && ids.includes(anchor.page)) pos = anchor.page;
    if (!phoneLayout()) showMenus(true, false);
    if (!teacher && mode2 === 'scroll' && $('book').classList.contains('river')) fit2(anchor);
    else refresh(0, anchor);
    if ($('focus').open) renderCut();
  }, 110);
}
function advanceHint() {
  if (teacher || !bodyPage(pos) || mode2 === 'scroll' || navigator.connection?.saveData) return;
  const next = ids.at(-1) + 1;
  if (!bodyPage(next)) return;
  clearTimeout(advanceHint.timer);
  advanceHint.timer = setTimeout(() => {
    const tmp = document.createElement('div');
    tmp.innerHTML = draw(next);
    for (const src of new Set([...tmp.querySelectorAll('image')].map((i) => i.getAttribute('href')))) {
      const image = new Image();
      image.fetchPriority = 'low';
      image.src = src;
    }
  }, 600);
}

// 한 층에 한 번은 학생이 직접 다음 단서를 펼친다. 본문과 확대 컷은 같은 순서로 읽는다.
const seenSolutions = new Set();
function pauseForThought() {
  const root = $('book');
  if (teacher || questionMode) return;
  const flow = root.classList.contains('river');
  Array.from(root.children).forEach((sheet, index) => {
    const id = flow ? Number(sheet.dataset.sheet) : ids[index],
      r = pages[id - 4];
    if (!r?.pause || sheet.querySelector('[data-think], [data-hide-answer]')) return;
    const clue = sheet.querySelector(flow ? '.kind-clue' : '[data-kind=clue]');
    const answer = sheet.querySelector(flow ? '.kind-b' : '[data-kind=b]');
    if (!clue || !answer) return;
    const n = r.n;
    if (seenSolutions.has(n)) {
      if (flow) {
        const btn = document.createElement('button');
        btn.dataset.hideAnswer = n;
        btn.textContent = '풀이 다시 가리기';
        clue.before(btn);
      } else {
        // 책 가장자리의 쪽번호나 식을 가리지 않도록 빈 하단 여백에 둔다.
        const { width, height } = sheet.viewBox.baseVal;
        const x = width * 0.18,
          y = height - 30;
        sheet.insertAdjacentHTML(
          'beforeend',
          '<g role="button" tabindex="0" aria-label="풀이 다시 가리기" data-hide-answer="' +
            n +
            '">' +
            rect(x - 131, y - 28, 262, 55, '#3c236b', 22) +
            tx('다시 가리기', x, y, 30, '#fff', 212) +
            '</g>',
        );
      }
      return;
    }
    sheet.setAttribute('data-thinking', n);
    for (const el of [clue, answer]) el.setAttribute('aria-hidden', 'true');
    if (flow) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.think = n;
      button.innerHTML =
        '<small>먼저 생각해 봐</small><span>' + esc(r.pause) + '</span><b>풀이 펼치기　＋</b>';
      clue.before(button);
    } else {
      const [x, y, w, h] = clue.dataset.box.split(' ').map(Number);
      const [u, v, bw, bh] = answer.dataset.box.split(' ').map(Number);
      // 대답과 풀이를 한꺼번에 가려서 다음 대사에서도 답이 보이지 않게 한다.
      let face =
        rect(u + 3, v + 3, bw - 6, bh - 6, '#31225b', 9, INK, 5) +
        clip(
          rect(u + 7, v + 7, bw - 14, bh - 14),
          actorArt(r, 'b', u + 6, v + 6, Math.min(bw * 0.37, bh), bh - 12),
        ) +
        tx('내 생각은…', u + bw * 0.66, v + bh / 2, 40, '#ffde78', bw * 0.51);
      face +=
        rect(x + 3, y + 3, w - 6, h - 6, '#fff1c6', 10, INK, 5) +
        block(r.pause, x + w / 2, y + h * 0.31, w - 54, h * 0.42, 36, INK) +
        rect(x + w / 2 - 165, y + h * 0.56, 330, h * 0.33, '#3c236b', 30) +
        tx('풀이 펼치기　＋', x + w / 2, y + h * 0.725, 35, '#ffedaa', 287);
      sheet.insertAdjacentHTML(
        'beforeend',
        '<g tabindex="0" role="button" data-think="' +
          n +
          '" aria-label="' +
          esc(r.pause) +
          ' 풀이 펼치기">' +
          face +
          '</g>',
      );
    }
  });
}
function revealSolution(n) {
  setStudy('later/' + n, null);
  seenSolutions.add(n);
  const sheet = $('book').querySelector('[data-thinking="' + n + '"]');
  if (!sheet) return;
  const button = sheet.querySelector('[data-think]');
  const focus = document.activeElement === button;
  button.remove();
  sheet.removeAttribute('data-thinking');
  for (const el of sheet.querySelectorAll('.kind-clue,.kind-b,[data-kind=clue],[data-kind=b]'))
    el.removeAttribute('aria-hidden');
  if (focus) {
    const clue = sheet.querySelector('.kind-clue,[data-kind=clue]');
    clue.setAttribute('tabindex', '-1');
    clue.focus({ preventScroll: true });
  }
  pauseForThought();
  if (mode2 === 'scroll') lastAnchor = capturePlace();
  $('sr').textContent = n + '쪽 풀이를 펼쳤어요.';
}
function hideSolution(n) {
  stopVoice();
  seenSolutions.delete(n);
  const trigger = $('book').querySelector('[data-hide-answer="' + n + '"]');
  const focused = trigger && trigger === document.activeElement;
  trigger?.remove();
  pauseForThought();
  const fold = $('book').querySelector('[data-think="' + n + '"]');
  if (focused) fold?.focus({ preventScroll: true });
  if (mode2 === 'scroll') {
    if (fold) fold.scrollIntoView({ block: 'nearest' });
    lastAnchor = capturePlace();
  }
  $('sr').textContent = n + '쪽 풀이를 다시 가렸어요.';
}
