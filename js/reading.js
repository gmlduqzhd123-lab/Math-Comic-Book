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
  storeItem('read', i);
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
                sfx(r.fx, r.p % 2 ? 128 : 665, splash ? 569 : 322, 62, 202, YEL, -9),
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
function capturePlace() {
  const tray = $('tray'),
    book = $('book');
  if (!book.classList.contains('river')) return null;
  const top = tray.getBoundingClientRect().top + 18;
  const a =
    [...book.querySelectorAll('[data-anchor]')].find((e) => e.getBoundingClientRect().bottom > top) ||
    book.querySelector('[data-anchor]:last-of-type');
  if (!a) return null;
  const r = a.getBoundingClientRect();
  return {
    id: a.dataset.anchor,
    fraction: Math.max(-0.3, Math.min(1, (top - r.top) / Math.max(r.height, 1))),
  };
}
function fit2(anchor = null) {
  if (mode2 !== 'scroll' || teacher || !bodyPage(pos)) return;
  const b = $('book'),
    tray = $('tray');
  b.style.height = 'auto';
  b.style.width =
    Math.round(Math.min(innerHeight <= 520 ? 800 : 680, $('desk').clientWidth - 20) * scale) + 'px';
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
    if (phoneLayout() && scale === 1) showMenus(now < 5 || d < 0);
  }
}
function updateLayout() {
  const anchor = lastAnchor;
  resizeBusy = true;
  clearTimeout(resize);
  resize = setTimeout(() => {
    resizeBusy = false;
    if (questionMode || !document.body.dataset.ready) return;
    if (!teacher && !modeChoice && phoneLayout()) mode2 = 'scroll';
    if (!phoneLayout()) showMenus(true, false);
    if (!teacher && mode2 === 'scroll' && $('book').classList.contains('river')) fit2(anchor);
    else refresh(0, anchor);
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
