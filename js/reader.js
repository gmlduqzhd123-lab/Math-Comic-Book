const $ = (id) => document.getElementById(id),
  icons = {
    left: 'M15 5l-7 7 7 7',
    right: 'M9 5l7 7-7 7',
    menu: 'M3 5h18M3 12h18M3 19h18',
    bookmark: 'M6 3h12v18l-6-4-6 4z',
    text: 'M4 5h16M4 10h16M4 15h16M4 20h10',
    teach: 'M2 4h20v14H2z M8 22l4-4 4 4 M7 9h10M7 13h5',
    full: 'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5',
    shrink: 'M3 8h5V3M16 3v5h5M21 16h-5v5M8 21v-5H3',
    book: 'M12 6q-4-4-10-2v15q5-2 10 2 5-4 10-2V4q-6-2-10 2v15',
    minus: 'M5 12h14',
    plus: 'M5 12h14M12 5v14',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    close: 'M5 5l14 14M5 19L19 5',
  };
for (let el of document.querySelectorAll('[data-i]'))
  el.insertAdjacentHTML(
    'afterbegin',
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path stroke="currentColor" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" d="' +
      icons[el.dataset.i] +
      '"/></svg>',
  );
const listen = (id, fn) => ($(id).onclick = fn),
  saveKey = 'underground-school-v2',
  clamp = (n, l, h) => Math.max(l, Math.min(h, n)),
  bodyPage = (n) => n >= 4 && n <= 243;
const st = initialProgress(saveKey);
let typeSize = [1, 1.15, 1.3, 1.5].includes(st.typeSize) ? st.typeSize : 1,
  bookFit = st.bookFit === 'sheet' ? 'sheet' : 'width';
let fullView = false;
function fitsWidth() {
  return !fullView && phoneLayout() && mode2 === 'page' && !teacher && bookFit === 'width' && bodyPage(pos);
}
let pos = clamp(+st.pos || 0, 0, 247),
  bookmarks = new Set(st.bookmarks || []),
  style = st.style ?? 'auto',
  scale = 1,
  teacher = false,
  covered = false,
  tipTime,
  ids = [];
function remember() {
  return storePlace();
}
function tell(s) {
  $('tip').textContent = s;
  $('tip').hidden = false;
  clearTimeout(tipTime);
  tipTime = setTimeout(() => ($('tip').hidden = true), 2300);
}
function double() {
  return (
    mode2 === 'page' &&
    !teacher &&
    !phoneLayout() &&
    (style === 'double' || (style === 'auto' && innerWidth / innerHeight > 1.23))
  );
}
function refresh(direction = 0, anchor = null) {
  const animate =
    direction &&
    !teacher &&
    mode2 === 'page' &&
    scale === 1 &&
    !matchMedia('(prefers-reduced-motion:reduce)').matches;
  let old = $('book'),
    leaf = animate ? old.querySelector(direction == 1 ? 'svg:last-of-type' : 'svg:first-of-type') : null;
  let startRect = leaf?.getBoundingClientRect();
  document.querySelectorAll('.turnleaf').forEach((el) => el.remove());
  let open = double(),
    first = pos % 2 ? pos : pos - 1,
    box = $('book');
  ids = open && pos > 0 && pos < 247 ? [first, first + 1] : [pos];
  if (ids[1] === 247) ids = [pos];
  box.innerHTML = teacher || fullView || (mode2 === 'scroll' && bodyPage(pos)) ? '' : ids.map(draw).join('');
  box.className = (ids.length === 2 ? 'pair ' : '') + (covered && teacher && bodyPage(pos) ? 'curtain ' : '');
  if (leaf && startRect && startRect.width > 1) {
    let paper = document.createElement('div'),
      s = paper.style;
    paper.className = 'turnleaf';
    paper.setAttribute('aria-hidden', 'true');
    Object.assign(s, {
      position: 'fixed',
      zIndex: '3',
      pointerEvents: 'none',
      left: startRect.x + 'px',
      top: startRect.y + 'px',
      width: startRect.width + 'px',
      height: startRect.height + 'px',
      transformOrigin: direction === 1 ? 'left center' : 'right center',
      background: '#fff9ed',
      boxShadow: '0 12px 24px #15102844',
      backfaceVisibility: 'hidden',
    });
    paper.append(leaf);
    document.body.append(paper);
    let a = paper.animate(
      [
        { transform: 'perspective(1750px) rotateY(0)', filter: 'brightness(1)' },
        {
          transform: 'perspective(1750px) rotateY(' + -direction * 63 + 'deg)',
          filter: 'brightness(.85)',
          offset: 0.7,
        },
        { transform: 'perspective(1750px) rotateY(' + -direction * 93 + 'deg)', filter: 'brightness(.6)' },
      ],
      { duration: 290, easing: 'ease-in-out' },
    );
    a.onfinish = () => paper.remove();
  }
  document.body.classList.toggle('atCover', pos === 0);
  $('teach').setAttribute('aria-pressed', teacher);
  $('teach').lastChild.textContent = teacher ? '수업 종료' : '수업';
  $('teach').title = teacher ? '읽던 곳으로 돌아가기' : '이 장면으로 수업하기';
  $('wide').setAttribute('aria-pressed', open);
  $('wideLabel').textContent = open ? '두 쪽' : '한 쪽';
  $('reveal').hidden = !teacher;
  extra();
  if (fullView) {
    $('fullPrev').disabled = $('back').disabled;
    $('fullNext').disabled = $('forward').disabled;
    for (const [id, source] of [
      ['fullPrev', 'back'],
      ['fullNext', 'forward'],
    ])
      $(id).title = $(id).ariaLabel = $(source).ariaLabel;
    $('fullPhase').hidden = !teacher;
    $('fullPhase').textContent = $('reveal').textContent;
  }
  size();
  $('tray').scrollTo(0, 0);
  fit2(anchor);
  remember();
  advanceHint();
}
function size() {
  if (teacher) return;
  let desk = $('desk'),
    n = ids.length,
    b = $('book'),
    tray = $('tray');
  let pad = innerWidth > 820 && innerHeight > 520 ? 136 : 10,
    safe = pos === 0 && !fullView ? $('credit').offsetHeight : 0,
    pageHeight = ((desk.clientWidth - (phoneLayout() ? 10 : pad)) * 1260) / (888 * n),
    h = (fitsWidth() ? pageHeight : Math.min(desk.clientHeight - 18 - safe, pageHeight)) * scale;
  document.body.classList.toggle('widthBook', fitsWidth());
  b.style.height = fullView ? scale * 100 + '%' : h + 'px';
  b.style.width = fullView ? scale * 100 + '%' : ((h * 888) / 1260) * n + 'px';
  b.style.marginBottom = 'auto';
  tray.style.paddingBottom = safe + 'px';
  tray.style.touchAction = scale > 1 ? 'pan-x pan-y pinch-zoom' : 'pan-y pinch-zoom';
  $('zoom').textContent = fitsWidth() && scale === 1 ? '폭 맞춤' : Math.round(scale * 100) + '%';
  $('minus').disabled = scale <= (fullView ? 1 : 0.75);
  $('plus').disabled = scale > 2.95;
}
function jump(n, anim = true, lesson = '') {
  if (!Number.isInteger(n)) return;
  stopVoice();
  clearInterval(tick);
  until = 0;
  if (teacher) saveBoard();
  showMenus(true, false);
  $('tip').hidden = true;
  let d = n > pos ? 1 : -1;
  pos = teacher ? lastBody(n) : clamp(n, 0, 247);
  lessonId = teacher ? lesson : '';
  if (teacher) restoreBoard();
  refresh(anim ? d : 0);
}
function step(d) {
  if (teacher) {
    if (lessonId) {
      const lesson = book.lessons[lessonIndex() + d];
      if (lesson) jump(lesson.n + 3, false, lesson.id);
      return;
    }
    let c = clamp(chapter() + d, 1, 12);
    jump(guides[c - 1].n + 3, false);
    return;
  }
  let i = d > 0 ? ids.at(-1) + 1 : ids[0] - 1;
  if (i < 0 || i > 247) return;
  jump(i);
}
function zoom(z) {
  if (teacher) return;
  const anchor = capturePlace();
  scale = clamp(z, fullView ? 1 : 0.75, 3);
  size();
  fit2(anchor);
}
function toggle() {
  if (teacher) changePhase((phase + 1) % 3);
}
function save() {
  if (teacher) return;
  let had = bookmarks.has(pos);
  storeItem('bookmarks', pos, !had);
  syncPosition();
  tell(
    remember()
      ? had
        ? '책갈피를 뺐어요.'
        : '목차의 책갈피에 저장했어요.'
      : '이 창을 닫기 전까지만 기억해요.',
  );
}
listen('save', save);
listen('mark', () => {
  if (teacher) toggleClass();
  jump(0);
});
for (let id of ['prev', 'back']) listen(id, () => step(-1));
for (let id of ['next', 'forward']) listen(id, () => step(1));
listen('plus', () => zoom(scale + 0.25));
listen('minus', () => zoom(scale - 0.25));
listen('zoom', () => zoom(1));
listen('wide', () => {
  if (phoneLayout()) return tell('큰 화면에서는 두 쪽을 함께 볼 수 있어요.');
  if (teacher) return tell('수업 모드에서는 한 쪽씩 보여요.');
  style = double() ? 'single' : 'double';
  saveFlowSpot();
  modeChoice = mode2 = 'page';
  refresh();
});
listen('teach', toggleClass);
listen('reveal', toggle);
listen('book', (e) => {
  if (teacher) return;
  const hide = e.target.closest('[data-hide-answer]');
  if (hide) return hideSolution(+hide.dataset.hideAnswer);
  const fold = e.target.closest('[data-think]');
  if (fold) {
    const i = Number(fold.dataset.think) + 3;
    if (i !== pos) selectPage(i);
    revealSolution(i - 3);
    return;
  }
  if (e.target.closest('#nextStory')) return jump(4 + chapter() * 20, false);
  if (e.target.closest('#endQuest')) return openQuest(chapter(), 1);
  if (e.target.closest('[data-go]')) return jump(+e.target.closest('[data-go]').dataset.go);
  const flow = e.target.closest('.flowPanel'),
    v = e.target.closest('#book > svg'),
    starEl = e.target.closest('[data-star]');
  const i = flow ? +flow.dataset.leaf : ids[[...$('book').children].indexOf(v)];
  if (!bodyPage(i)) return;
  if (!flow) selectPage(i);
  else if (i !== pos) {
    selectPage(i);
    fit2({ id: flow.dataset.anchor, fraction: 0 });
    remember();
  }
  if (starEl) return catchStar(starEl);
  const box = e.target.closest('[data-box]');
  if (flow) return viewCut(i, +flow.dataset.index);
  if (v && box) viewCut(i, [...v.querySelectorAll('[data-box]')].indexOf(box));
});
// 브라우저 전체 화면을 지원하지 않는 휴대폰도 동일한 독서 레이아웃을 쓴다.
const nativeFull = () => document.fullscreenElement || document.webkitFullscreenElement;
const browserFull = matchMedia('(display-mode: fullscreen)');
let dockTimer;
function wakeDock() {
  if (!fullView || $('fullDock').hidden) return;
  $('fullDock').classList.remove('rest');
  clearTimeout(dockTimer);
  dockTimer = setTimeout(() => $('fullDock').classList.add('rest'), 2200);
}
function fullTools(open, anchor = capturePlace()) {
  document.body.classList.toggle('toolsOpen', fullView && open);
  $('fullDock').hidden = !fullView || open;
  $('hideTools').hidden = !fullView || !open;
  if (mode2 === 'scroll' && !teacher && bodyPage(pos)) {
    drawRail();
    size();
    fit2(anchor);
  } else refresh(0, anchor);
  wakeDock();
}
function applyFullView(on) {
  fullView = on;
  if (!on) startPending = false;
  showMenus(true, false);
  document.body.classList.toggle('fullView', on);
  if (on) deskObserver.observe($('desk'));
  else deskObserver.disconnect();
  $('full').setAttribute('aria-pressed', String(on));
  $('full').title = $('full').ariaLabel = on ? '전체 화면 종료' : '전체 화면';
  $('full')
    .querySelector('path')
    .setAttribute('d', on ? icons.shrink : icons.full);
}
function setFullView(on) {
  if (on === fullView || questionMode || !document.body.dataset.ready) return;
  const anchor = capturePlace();
  if (on) scale = Math.max(1, scale);
  applyFullView(on);
  fullTools(false, anchor);
}
async function requestBrowserFull() {
  if (nativeFull() || browserFull.matches) return;
  const root = document.documentElement;
  try {
    if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' });
    else if (root.webkitRequestFullscreen) await root.webkitRequestFullscreen();
  } catch {
    // 브라우저나 앱 내 웹뷰가 요청을 거절해도 현재 창 전체를 채울 수 있다.
  }
}
// 첫 렌더링부터 독서 화면을 채운다. 브라우저 전체 화면은 허용된 시점에 한 번만 요청한다.
let startPending = false;
function startBrowserFull() {
  if (!startPending || !fullView || questionMode) return;
  startPending = false;
  void requestBrowserFull();
}
async function startReaderScreen() {
  if (nativeFull() || browserFull.matches) return;
  startPending = true;
  try {
    const permission = await navigator.permissions?.query({ name: 'fullscreen', allowWithoutGesture: true });
    if (permission?.state === 'granted') startBrowserFull();
  } catch {
    // 자동 전체 화면 권한을 조회할 수 없으면 첫 독서 동작까지 기다린다.
  }
}
async function toggleFull() {
  startPending = false;
  if (nativeFull()) {
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    await exit.call(document);
    return;
  }
  if (fullView) return setFullView(false);
  setFullView(true);
  await requestBrowserFull();
}
function syncFullView() {
  setFullView(!!nativeFull() || browserFull.matches);
}
document.addEventListener('fullscreenchange', syncFullView);
document.addEventListener('webkitfullscreenchange', syncFullView);
browserFull.addEventListener('change', syncFullView);
for (const id of ['book', 'fullPrev', 'fullNext']) {
  $(id).addEventListener('click', startBrowserFull, { capture: true, once: true });
}
listen('full', toggleFull);
listen('exitFull', toggleFull);
listen('fullPrev', () => step(-1));
listen('fullNext', () => step(1));
listen('fullPhase', toggle);
listen('fullMenu', () => fullTools(true));
listen('hideTools', () => fullTools(false));
listen('dockTab', (e) => {
  wakeDock();
  if (!e.detail) $('fullMenu').focus({ preventScroll: true });
});
$('fullDock').addEventListener('pointerenter', wakeDock);
$('fullDock').addEventListener('pointerdown', wakeDock);
document.addEventListener(
  'pointermove',
  (e) => {
    if (fullView && e.pointerType === 'mouse' && e.clientY > innerHeight - 75) wakeDock();
  },
  { passive: true },
);
// 손을 떼기 전에는 본문이나 저장된 위치를 변경하지 않는다.
$('seek').oninput = (e) => {
  const title = label(+e.target.value);
  e.target.setAttribute('aria-valuetext', title);
  $('seekNote').textContent = title;
  $('seekNote').hidden = false;
};
$('seek').onchange = (e) => {
  $('seekNote').hidden = true;
  if (+e.target.value !== pos) jump(+e.target.value, false);
};
for (const event of ['blur', 'pointerup', 'pointercancel'])
  $('seek').addEventListener(event, () => ($('seekNote').hidden = true));
$('jump').onfocus = (e) => e.target.select();
$('jump').onkeydown = (e) => {
  if (e.key === 'Enter') e.target.blur();
};
$('jump').onchange = (e) => {
  let n = +e.target.value;
  if (n > 0 && n <= 240 && Number.isInteger(n)) jump(n + 3);
  else {
    tell('본문 1~240 중에 입력하세요.');
    refresh();
  }
};
const tabs = ['목차', '미리보기', '책갈피', '대사', '도움말'];
function mini(r) {
  return '<svg viewBox="0 0 155 95" aria-hidden="true">' + pic(r.scene, r.cell, 0, 0, 155, 95) + '</svg>';
}
function row(i, h, sub = '', r = null) {
  return (
    '<button class="row" data-page="' +
    i +
    '">' +
    (r ? mini(r) : '<b>' + (i === 0 ? 'B12' : i < 4 ? '시작' : '부록') + '</b>') +
    '<span><small>' +
    esc(sub) +
    '</small>' +
    esc(h) +
    '</span></button>'
  );
}
function lineOf(k, t, hot = false) {
  return '<div class="line ' + (hot ? 'gold' : '') + '"><strong>' + esc(k) + '</strong>' + esc(t) + '</div>';
}
function script(i) {
  let r = pages[i - 4];
  if (!r)
    return (
      '<h3>' +
      esc(label(i)) +
      '</h3>' +
      (i === 2
        ? Object.keys(CAST)
            .map((k) => lineOf(NAMES[k], CAST[k]))
            .join('')
        : i === 3
          ? lineOf('쪽지', '이름이 없는 물건은 지하로 옮깁니다. 첫 종이 울리기 전에 꼭 찾으러 오세요.')
          : i === 244 || i === 245
            ? guides
                .slice((i - 244) * 6, (i - 243) * 6)
                .map((v, t) => lineOf(units[(i - 244) * 6 + t].math, v.take))
                .join('')
            : '<p>목차에서 읽고 싶은 층을 고르세요.</p>')
    );
  const spoken = storyLines(r).map(({ kind, voice, text }) => {
    if (kind === 'scene') return lineOf('장면 · ' + r.fx, text);
    return kind === 'clue' ? lineOf('단서', text, true) : lineOf(pageWord(r, voice), text);
  });
  if (r.pause) {
    const stop = storyLines(r).findIndex((c) => c.kind === 'a') + 1;
    const open = seenSolutions.has(r.n);
    spoken.splice(
      stop,
      0,
      '<button class="scriptBreak" data-script="' +
        r.n +
        '">' +
        esc(r.pause) +
        (open ? '　다시 가리기' : '　풀이 펼치기') +
        '</button>',
    );
    if (!open) spoken.length = stop + 1;
  }
  return '<h3>' + esc(label(i)) + '</h3>' + spoken.join('');
}
function panel(tab = 0, ch = pages[pos - 4]?.ch || 1) {
  if (teacher) return lessonList();
  let html = '';
  $('heading').textContent = tabs[tab];
  $('tabs').innerHTML = tabs
    .map((s, i) => '<button aria-pressed="' + (tab === i) + '" data-tab="' + i + '">' + s + '</button>')
    .join('');
  if (tab === 0) {
    html =
      '<button id="offlineShelf" class="action">↓ 오프라인 책장 · 단원 저장</button>' +
      row(0, '우리 학교 지하에 12층이 있다고?!', '표지') +
      row(2, '우리 반 구조대', '등장인물') +
      row(3, '사물함 안쪽에서 온 쪽지', '프롤로그');
    for (let u of units) {
      let r = pages[(u.ch - 1) * 20];
      html += row(
        r.n + 3,
        'B' + u.ch + '  ' + u.title,
        u.id[0] + '학기 ' + u.id[1] + '단원 · ' + u.math + ' · ' + r.n + '쪽',
        r,
      );
    }
    html +=
      row(244, '1학기 돌아보기') + row(245, '2학기 돌아보기') + row(246, '읽고 나서') + row(247, '뒤표지');
  } else if (tab === 1) {
    let list = pages.filter((r) => r.ch === ch);
    html =
      '<select aria-label="단원 선택" id="selectChapter">' +
      units
        .map(
          (u) =>
            '<option ' +
            (u.ch === ch ? 'selected' : '') +
            ' value="' +
            u.ch +
            '">B' +
            u.ch +
            '   ' +
            esc(u.title) +
            '</option>',
        )
        .join('') +
      '</select><div class="thumbs">' +
      list
        .map(
          (r) =>
            '<button data-page="' +
            (r.n + 3) +
            '" aria-label="' +
            r.n +
            '쪽" aria-pressed="' +
            (r.n + 3 === pos) +
            '">' +
            (r.pause && !seenSolutions.has(r.n) ? mini(r) : draw(r.n + 3)) +
            r.n +
            '쪽</button>',
        )
        .join('') +
      '</div>';
  } else if (tab === 2) {
    html =
      [...bookmarks]
        .sort((a, b) => a - b)
        .map((i) => row(i, label(i), '저장한 쪽', pages[i - 4]))
        .join('') || '<p>위쪽 책갈피를 누르면 지금 보는 쪽을 여기에 모아 둬요.</p>';
  } else if (tab === 3) {
    html = ids.map(script).join('');
  } else
    html =
      '<h3>웹툰 읽기</h3><p>휴대폰에서는 본문을 위아래로 이어 읽어요. 위로 조금 돌아가거나 메뉴를 누르면 독서 도구가 다시 보여요. 책 보기에서는 화살표나 좌우 쓸기로 넘겨요. 본문 쪽수를 입력하면 그 장면으로 이동해요. 주소창에서 본문 링크를 복사해 친구에게 보내면 같은 쪽을 펼칠 수 있어요. 두 쪽 화면에서는 책갈피를 꽂을 쪽을 먼저 눌러요.</p><h3>수업 모드</h3><p>읽고 있는 장면에서 수업을 시작합니다. 추천 문제 또는 차시 목록에서 136개 차시 중 하나를 고르고 힌트와 정답을 차례로 열어 보세요. 펜을 다시 누르면 판서가 끝납니다. 학생 QR은 기본으로 문제만 공유합니다. 차시를 고른 뒤 화살표를 누르면 순서대로 이동해요. 차시와 단계별 판서는 이 탭에 보관합니다. 새 수업을 누르면 이전 판서와 정답이 가려집니다. 이어서 수업을 누르면 같은 탭에 저장한 해당 장면의 이전 기록을 불러옵니다. 힌트나 정답을 공개하려면 해당 단계로 바꾸고 그 단계의 QR을 다시 보여 주세요. 본문 공유는 풀이가 있는 독서 화면을 엽니다. 1분을 누르면 시간을 재고 다시 누르면 멈춥니다. 수업 종료를 누르면 읽던 곳으로 돌아옵니다.</p><h3>미션과 컷 보기</h3><p>세로 보기에서는 한 층을 이어 읽습니다. 글자를 눌러 대사 크기를 조절하세요. 휴대폰 책 보기는 화면 폭에 맞춰 열립니다. 한 컷을 누른 뒤 이전·다음 컷으로 이동할 수 있어요. 그림과 수식을 누르면 크게 열립니다. 컷을 닫으면 읽던 위치로 돌아옵니다. 나중에 풀기를 선택한 장면은 수집함에서 다시 열 수 있어요. 목차의 오프라인 책장에서 단원별 또는 전체 그림을 저장해 두세요. 처음부터 보려면 첫 컷을 눌러요. 생각 문제는 풀이 보기를 눌러야 답이 나와요. 층별 미션에서 기초·기본·도전을 고르고 그림과 풀이를 필요할 때 여세요. 기본 미션에서는 방법과 숫자를 모두 맞혀야 해요. 숨은 별은 수집함에서 찾습니다. 듣기에는 기기의 한국어 음성이 필요합니다.</p><h3>화면과 단축키</h3><p>← → 쪽 넘기기　B 책갈피　T 목차　F 전체 화면　+ − 확대와 축소　0 화면 맞춤　Home 표지　End 뒤표지</p><p>전체 화면에서는 아래쪽에 마우스를 가져가거나 짧은 막대를 눌러요. 쪽을 넘기거나 도구를 열고 전체 화면을 끝낼 수 있어요. 도구를 닫을 때는 숨기기를 눌러요.</p><p>확대하면 손가락이나 스크롤로 이동해요. 시스템에서 동작 줄이기를 켜면 넘김 효과가 사라져요.</p><h3>이 책에 대하여</h3><p>초등 수학 5학년 창작 만화. 본문 240쪽과 앞뒤 8쪽. 이야기 속 수학을 중심으로 읽고, 실제 도형이나 개수는 단서 칸에서 확인하세요.</p><p>글꼴은 배달의민족 주아체와 Black Han Sans를 사용했어요. 삽화는 생성형 AI로 이 책을 위해 제작했습니다. 읽던 쪽과 책갈피는 현재 브라우저에만 저장되며 파일 이동이나 설정에 따라 유지되지 않을 수 있어요.</p>';
  $('panels').innerHTML = html;
  $('panels').scrollTop = 0;
  if ($('selectChapter')) $('selectChapter').onchange = (e) => panel(1, +e.target.value);
  if (!$('drawer').open) $('drawer').showModal();
}
listen('drawer', (e) => {
  const scriptButton = e.target.closest('[data-script]');
  if (scriptButton) {
    const n = Number(scriptButton.dataset.script);
    if (seenSolutions.has(n)) hideSolution(n);
    else revealSolution(n);
    panel(3);
    $('panels')
      .querySelector('[data-script="' + n + '"]')
      ?.focus();
    return;
  }
  // 설치·QR 창은 목차 창보다 뒤에 뜨므로 목차를 먼저 닫는다
  if (e.target.closest('[data-ys-install],[data-qr]')) return $('drawer').close();
  let t = e.target.closest('[data-tab],[data-page]');
  if (t) {
    if (t.dataset.tab != null) panel(+t.dataset.tab);
    else {
      $('drawer').close();
      jump(+t.dataset.page);
    }
  } else if (e.target === $('drawer') && e.clientX < $('drawer').getBoundingClientRect().left)
    $('drawer').close();
});
listen('close', () => $('drawer').close());
listen('textmode', () => panel(3));
listen('thumb', () => panel(1));
listen('contents', () => panel());
window.addEventListener('keydown', (e) => {
  if (
    questionMode ||
    e.defaultPrevented ||
    e.isComposing ||
    e.target?.closest?.('input,select,textarea,[contenteditable=true]') ||
    (e.key === ' ' && (e.repeat || e.target?.closest?.('button,a,summary,[role=button]'))) ||
    document.querySelector('.yq-back,.ysi-back,#mathDesk[open]') ||
    $('lab').open ||
    $('focus').open ||
    e.target?.tagName === 'SELECT' ||
    $('drawer').open ||
    e.ctrlKey ||
    e.altKey ||
    e.metaKey ||
    e.target === $('jump') ||
    (e.target === $('seek') && e.key.startsWith('Arrow'))
  )
    return;
  let k = e.key.toLowerCase(),
    fn = {
      arrowleft: () => step(-1),
      arrowright: () => step(1),
      pageup: () => step(-1),
      pagedown: () => step(1),
      home: () => jump(0),
      end: () => jump(247),
      b: save,
      t: () => panel(),
      f: () => !e.repeat && toggleFull(),
      escape: fullView ? toggleFull : null,
      '+': () => zoom(scale + 0.25),
      '=': () => zoom(scale + 0.25),
      '-': () => zoom(scale - 0.25),
      0: () => zoom(1),
      ' ': teacher ? toggle : null,
    }[k];
  if (fn) {
    e.preventDefault();
    if (['arrowleft', 'arrowright', 'pageup', 'pagedown'].includes(k)) startBrowserFull();
    fn();
  }
});
let start = null,
  resize;
$('tray').addEventListener(
  'touchstart',
  (e) => {
    start =
      !teacher && (mode2 !== 'scroll' || !bodyPage(pos)) && scale <= 1 && e.touches.length === 1
        ? [e.touches[0].clientX, e.touches[0].clientY]
        : null;
  },
  { passive: true },
);
$('tray').addEventListener(
  'touchend',
  (e) => {
    if (!start || e.touches.length) return;
    let dx = e.changedTouches[0].clientX - start[0],
      dy = e.changedTouches[0].clientY - start[1];
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      startBrowserFull();
      step(dx < 0 ? 1 : -1);
    }
    start = null;
  },
  { passive: true },
);
window.addEventListener('resize', () => {
  if (!questionMode && document.body.dataset.ready) updateLayout();
});
// 참고 본문으로 갔다가 미션 복귀 표시줄만 닫아도 남은 공간을 다시 채운다.
const deskObserver = new ResizeObserver(([entry]) => {
  if (!fullView || teacher || resizeBusy) return;
  const view = $('book').querySelector(':scope > svg')?.viewBox.baseVal;
  const { width, height } = entry.contentRect;
  if (view && height && Math.abs((height * ids.length * view.width) / view.height - width) > 1)
    updateLayout();
});
$('tray').addEventListener('scroll', watchRiver, { passive: true });
listen('menus', () => showMenus(true));
window.addEventListener('pagehide', () => {
  if (document.body.dataset.ready && !questionMode && mode2 === 'scroll' && watchRiver.delay) {
    clearTimeout(watchRiver.delay);
    remember();
  }
});
modeChoice = ['page', 'scroll'].includes(st.modeChoice) ? st.modeChoice : '';
let mode2 = modeChoice || (phoneLayout() ? 'scroll' : 'page'),
  grade = 1,
  phase = 0,
  lessonId = '',
  found = new Set(st.found || []),
  won = new Set(st.won || []),
  errors = new Set(st.errors || []),
  read = new Set(st.read || []),
  quest = 1,
  tick = 0,
  until = 0,
  voiceRun = 0,
  activeVoice = false,
  frameN = 4,
  cut = 0,
  opened = false;
const chapter = currentChapter,
  keyOf = (c = quest, l = grade) => c + '-' + l,
  curG = () => guides[chapter() - 1],
  lastBody = (i) => Math.max(4, Math.min(243, i));
const btn = (id, s, a = false) =>
  '<button id="' + id + '" ' + (a ? 'class="strong"' : '') + '>' + s + '</button>';
const stripTags = (s) => s.replace(/<[^>]*>/g, '');
function svgWrap(v, x = 0, y = 0, w = 888, h = 1260) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
    x +
    ' ' +
    y +
    ' ' +
    w +
    ' ' +
    h +
    '">' +
    v +
    '</svg>'
  );
}
function studyVisual(v, w = 755, h = 219) {
  if (v.startsWith('@')) return diagram(v, w / 2, h / 2, w - 36, h - 31);
  return math(v, w / 2, h / 2, w - 35, 47);
}
function saveFlowSpot() {
  if (!teacher && mode2 === 'scroll' && bodyPage(pos)) {
    const a = capturePlace();
    if (a?.id) setStudy('spot/' + pos, a);
  }
}
function drawRail() {
  document.body.classList.toggle('classmode', teacher);
  if (teacher) return teacherTools();
  $('rail').innerHTML =
    btn('mode2', mode2 === 'page' || !bodyPage(pos) ? '세로 보기' : '책 보기') +
    btn('openCut', phoneLayout() ? '한 컷' : '컷 확대') +
    (mode2 === 'scroll' && bodyPage(pos)
      ? btn('typeControl', typeSize === 1 ? '글자' : '글자 ' + Math.round(typeSize * 100) + '%')
      : !fullView && phoneLayout() && bodyPage(pos)
        ? btn('fitControl', fitsWidth() ? '쪽 전체' : '폭 맞춤')
        : '') +
    '<i></i>' +
    btn('speak', activeVoice ? '멈춤' : '듣기') +
    '<i></i>' +
    btn('quest', 'B' + chapter() + ' 미션', true) +
    btn('bag', '수집함') +
    '<small>' +
    new Set([...won].map((x) => x.split('-')[0])).size +
    ' / 12</small>';
  listen('mode2', () => {
    saveFlowSpot();
    modeChoice = mode2 = mode2 === 'page' || !bodyPage(pos) ? 'scroll' : 'page';
    if (!bodyPage(pos)) pos = 4;
    scale = 1;
    refresh(0, mode2 === 'scroll' ? getStudy('spot/' + pos) : null);
  });
  if ($('fitControl'))
    listen('fitControl', () => {
      bookFit = fitsWidth() ? 'sheet' : 'width';
      scale = 1;
      refresh();
      tell(fitsWidth() ? '화면 너비에 맞췄어요. 위아래로 읽으세요.' : '한 쪽 전체가 보여요.');
    });
  if ($('typeControl'))
    listen('typeControl', () => {
      const anchor = capturePlace();
      const levels = [1, 1.15, 1.3, 1.5];
      typeSize = levels[(levels.indexOf(typeSize) + 1) % levels.length];
      drawRail();
      fit2(anchor);
      remember();
      tell('대사 글자 크기 ' + Math.round(typeSize * 100) + '%');
    });
  listen('openCut', () => {
    const a = capturePlace()?.id?.split('-');
    const page = lastBody(pos);
    const last = getStudy('cut/' + page);
    viewCut(page, Number.isInteger(last) ? last : a && +a[0] === pos ? Number(a[1]) || 0 : 0);
  });
  listen('speak', talk);
  listen('quest', () => (draft?.c === chapter() ? openQuest(draft.c, draft.l, draft) : openQuest(chapter())));
  listen('bag', bag);
}
function changePhase(n) {
  phase = n;
  stageInk(n);
  covered = n !== 2;
  saveBoard();
  refresh();
  if (n && innerHeight <= 520) requestAnimationFrame(() => {
    if (teacher) $('book').querySelector('.phase > p')?.scrollIntoView({block:'nearest'});
  });
}
function lessonList() {
  let c = chapter();
  openLab(
    '추천 장면과 차시',
    '<h3>열두 층 바로 가기</h3><div class="turnkey">' +
      guides
        .map(
          (v, i) =>
            '<button data-floor="' +
            (i + 1) +
            '" class="' +
            (i + 1 === c ? 'here' : '') +
            '">B' +
            (i + 1) +
            ' · ' +
            v.n +
            '쪽</button>',
        )
        .join('') +
      '</div><h3>' +
      units[c - 1].math +
      '</h3><p>차시별 확인 문제와 연계 장면을 엽니다.</p>' +
      book.lessons
        .filter((l) => l.ch === c)
        .map(
          (l) =>
            '<button class="row" data-lesson="' +
            l.id +
            '"><span><small>' +
            (l.project ? '프로젝트 ' : '') +
            l.period +
            '차시  ·  본문 ' +
            l.n +
            '쪽</small>' +
            esc(l.concept) +
            '</span></button>',
        )
        .join(''),
  );
  $('labBody').onclick = (e) => {
    let b = e.target.closest('button');
    if (!b) return;
    $('lab').close();
    if (b.dataset.floor) jump(guides[+b.dataset.floor - 1].n + 3, false);
    else {
      let l = book.lessons.find((t) => t.id === b.dataset.lesson);
      if (l) jump(l.n + 3, false, l.id);
    }
  };
}
function clockText() {
  if (!$('watch')) return;
  if (!until) return;
  let remaining = Math.max(0, Math.ceil((until - Date.now()) / 1000));
  $('watch').textContent = remaining ? remaining + '초' : '끝!';
  if (!remaining) {
    clearInterval(tick);
    until = 0;
  }
}
function timer() {
  if (until) {
    clearInterval(tick);
    until = 0;
    $('watch').textContent = '1분';
    return;
  }
  until = Date.now() + 60000;
  tick = setInterval(clockText, 300);
  clockText();
}
function cutNodes(i) {
  let tmp = document.createElement('div');
  tmp.innerHTML = draw(i);
  return [...tmp.querySelectorAll('[data-box]')];
}
function single(el, i, ind, expand = false) {
  let [x, y, w, h] = el.dataset.box.split(' ').map(Number),
    kind = el.dataset.kind,
    r = pages[i - 4],
    inner = el.outerHTML;
  if (kind === 'clue' && expand) {
    let v = bigMath(r);
    inner = v.body;
    x = 0;
    y = 0;
    w = v.W;
    h = v.H;
  }
  if (kind === 'wide' && expand && mode2 === 'scroll') {
    inner = wideScene(r, 800, 400);
    x = 0;
    y = 0;
    w = 800;
    h = 400;
  } else if (expand && el.isConnected) {
    // 같은 문서의 원본과 확대한 SVG에서 클리핑 경로의 id가 겹치지 않게 한다.
    inner = inner.replace(/(id="|url\(#)p(\d+)/g, '$1cut-p$2');
  }
  return (
    '<svg data-leaf="' +
    i +
    '" data-index="' +
    ind +
    '" viewBox="' +
    [x, y, w, h].join(' ') +
    '" role="img" aria-label="' +
    r.n +
    '쪽 ' +
    (ind + 1) +
    '번째 컷">' +
    inner +
    '</svg>'
  );
}
let showCaption = getStudy('showCaption') === true,
  originalCut = false,
  reactionCut = false;
function viewCut(i, k) {
  if (teacher) return;
  const nodes = cutNodes(i);
  const count = nodes.length;
  if (!count) return;
  const page = pages[i - 4];
  if (page.pause && !seenSolutions.has(page.n) && nodes[k]?.dataset.kind === 'clue')
    k = Math.max(0, nodes.findIndex(node => node.dataset.kind === 'b'));
  stopVoice();
  frameN = i;
  cut = clamp(k, 0, count - 1);
  setStudy('cut/' + i, cut);
  originalCut = reactionCut = false;
  renderCut();
  if (!$('focus').open) $('focus').showModal();
  countReading();
}
function speechPanel(r, who) {
  const name = pageWord(r, r[who][0]);
  return (
    '<div class="cutSpeech"><div class="cutActor">' +
    svgWrap(actorArt(r, who, 0, 0, 380, 350), 0, 0, 380, 350) +
    '</div><div class="cutBubble"><b>' +
    esc(name) +
    '</b>' +
    richText(r[who].slice(2)) +
    '</div></div>'
  );
}
function renderCut() {
  const i = frameN,
    r = pages[i - 4],
    frame = $('frame');
  const leaf = $('book').querySelectorAll(':scope > svg')[ids.indexOf(i)];
  const els = leaf ? [...leaf.querySelectorAll('[data-box]')] : cutNodes(i);
  const el = els[cut],
    role = el.dataset.kind;
  const gate = r.pause && (role === 'clue' || role === 'b') && !seenSolutions.has(r.n);
  const portrait = innerWidth <= 650 && innerHeight > innerWidth * 1.25;
  const talk = role === 'a' || role === 'b';
  const scene = (role === 'wide' || role === 'scene') && r.p !== 1;
  const stacked = !reactionCut && portrait && (gate || talk || scene || role === 'pair' || role === 'clue');
  const vertical = stacked && !originalCut;
  $('focus').dataset.kind = role;
  $('cutLayout').hidden = !stacked || !!gate;
  $('cutLayout').textContent = originalCut ? '세로 배치' : '원본';
  $('cutReaction').hidden = mode2 !== 'page' || role !== 'wide' || r.p !== spreads[r.ch - 1] + 1;
  $('cutReaction').textContent = reactionCut ? '본문 컷' : '반응 컷';
  $('hideCut').hidden = !r.pause || !seenSolutions.has(r.n);
  $('cutCaption').hidden = !!gate;
  $('cutCaption').setAttribute('aria-pressed', String(showCaption));
  $('firstCut').disabled = cut === 0 && !reactionCut;
  $('sub').hidden = !!gate || !showCaption;
  $('cutPos').textContent = r.n + '쪽 · ' + (cut + 1) + ' / ' + els.length;
  frame.classList.toggle('stacked', vertical);
  frame.classList.toggle('coveredCut', !!gate);
  const backdrop = portrait && vertical && (gate || scene || role === 'clue') ? assets['P' + r.ch] : null;
  frame.classList.toggle('sceneFrame', !!backdrop);
  frame.style.setProperty('--layer', backdrop ? 'url("' + backdrop + '")' : 'none');
  $('beforeLine').hidden = !['b','clue'].includes(role);
  $('beforeLine').setAttribute('aria-pressed', 'false');
  $('nextCut').textContent = gate ? '나중에 풀기' : '다음 컷 ›';
  if (gate) $('cutPos').textContent = r.n + '쪽 · 생각';
  const question = gate ? '<div class="thinkArt">' + svgWrap(actorArt(r, 'a', 0, 0, 520, 285), 0, 0, 520, 285) + '</div>' : '';
  if (gate) {
    frame.innerHTML =
      question +
      '<div class="thinkCard"><b>먼저 생각해 봐</b><strong>' +
      richText(scenePrompts[r.n - 1][0]) +
      '</strong><button id="revealCut">풀이 보기　＋</button></div>';
    listen('revealCut', () => {
      revealSolution(r.n);
      const first = els.findIndex(node => node.dataset.kind === 'b');
      viewCut(i, first < 0 ? cut : first);
      $('nextCut').focus({ preventScroll: true });
    });
  } else if (reactionCut) {
    frame.innerHTML = svgWrap(reaction(r.ch, 0, 0, 800, 400), 0, 0, 800, 400);
  } else if (vertical && role === 'clue') {
    frame.innerHTML = single(el, i, cut, true);
    frame.lastElementChild.classList.add('cutOrigin');
  } else if (vertical && talk) frame.innerHTML = speechPanel(r, role);
  else if (vertical && role === 'pair') frame.innerHTML = speechPanel(r, 'a') + speechPanel(r, 'b');
  else {
    frame.innerHTML = single(el, i, cut, true);
    if (vertical && scene) {
      frame.firstElementChild.classList.add('cutOrigin');
      if (!showCaption) frame.insertAdjacentHTML('beforeend', '<p class="cutContext">'+esc(r.cap)+'</p>');
    }
  }
  frame.scrollTop = 0;
  $('sub').style.fontSize = 'clamp(16px,' + Math.round(18 * typeSize) + 'px,28px)';
  $('sub').textContent =
    role === 'a' || role === 'b'
      ? pageWord(r, r[role][0]) + '   ' + r[role].slice(2)
      : role === 'clue'
        ? r.p === 19
          ? r.memo
          : '본문 ' + r.n + '쪽  ·  ' + units[r.ch - 1].math
        : role === 'pair'
          ? r.a.slice(2) + '   ' + r.b.slice(2)
          : els.length === 2
            ? r.cap + '  ' + r.a.slice(2) + '  ' + r.b.slice(2)
            : r.cap;
  // 대사는 대화 컷, 질문은 생각 카드에 한 번씩만 표시한다.
  if (gate) $('sub').textContent = '';
  if (reactionCut) $('sub').textContent = '이 장면을 본 친구들의 반응';
  $('prevCut').disabled = i === 4 && cut === 0;
  $('nextCut').disabled = i === 243 && cut === els.length - 1;
}
listen('beforeLine', () => {
  const line = $('frame').querySelector('.cutContext');
  if (line) line.remove();
  else $('frame').insertAdjacentHTML('afterbegin', '<p class="cutContext">' + richText(pages[frameN - 4].a.slice(2)) + '</p>');
  const art = $('frame').querySelector('.thinkArt');
  if (art) art.hidden = !line;
  $('beforeLine').setAttribute('aria-pressed', String(!line));
  $('frame').scrollTop = 0;
});
function nextCut(d) {
  let els = cutNodes(frameN),
    z = cut + d;
  if (d > 0 && $('revealCut')) {
    setStudy('later/' + (frameN - 3), true);
    z = els.length;
  }
  if (z >= 0 && z < els.length) return viewCut(frameN, z);
  let to = frameN + d;
  if (!bodyPage(to)) return;
  jump(to, false);
  viewCut(to, d < 0 ? cutNodes(to).length - 1 : 0);
}
listen('nextCut', () => nextCut(1));
listen('prevCut', () => nextCut(-1));
listen('exitCut', () => $('focus').close());
listen('firstCut', () => viewCut(frameN, 0));
listen('cutCaption', () => {
  showCaption = !showCaption;
  setStudy('showCaption', showCaption);
  renderCut();
});
listen('cutLayout', () => {
  originalCut = !originalCut;
  renderCut();
});
listen('cutReaction', () => {
  reactionCut = !reactionCut;
  renderCut();
});
listen('hideCut', () => {
  hideSolution(frameN - 3);
  viewCut(frameN, cut);
  ($('revealCut') || $('nextCut')).focus({ preventScroll: true });
});
$('focus').onkeydown = (e) => {
  if (e.key === 'ArrowRight' && !$('revealCut')) nextCut(1);
  if (e.key === 'ArrowLeft') nextCut(-1);
};
function catchStar(t) {
  let c = +t.dataset.star;
  storeItem('found', c);
  remember();
  tell('B' + c + ' 별 조각을 찾았어!  ' + found.size + ' / 12');
  t.setAttribute('opacity', '.4');
}
function extra() {
  displayDraft();
  drawRail();
  const b = $('book');
  if (teacher) {
    $('now').textContent = '수업  ·  B' + chapter() + '  ·  ' + (pos - 3) + '쪽';
    $('prev').disabled = $('back').disabled = lessonId ? lessonIndex() === 0 : chapter() === 1;
    $('next').disabled = $('forward').disabled = lessonId
      ? lessonIndex() === book.lessons.length - 1
      : chapter() === 12;
    $('reveal').textContent = ['힌트 보기', '정답 보기', '다시 풀기'][phase];
    b.className = 'board';
    b.style.width = '';
    b.style.height = '';
    b.innerHTML = classPage();
    bindInk();
    attachModel();
    return;
  }
  $('back').title = $('back').ariaLabel = '이전 장';
  $('forward').title = $('forward').ariaLabel = '다음 장';
  if (bodyPage(pos) && mode2 === 'scroll') {
    b.className = 'river';
    b.innerHTML = river();
  } else if (fullView) {
    // 도구와 미션 표시줄이 차지하는 높이를 반영한 뒤 컷을 배치한다.
    const desk = $('desk');
    const ratio = Math.max(1, desk.clientWidth) / ids.length / Math.max(1, desk.clientHeight);
    b.innerHTML = ids.map((i) => screenPage(i, ratio)).join('');
  }
  pauseForThought();
  countReading();
  syncPosition();
}
function stopVoice() {
  voiceRun++;
  activeVoice = false;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if ($('speak')) $('speak').textContent = '듣기';
}
async function talk() {
  if (activeVoice) {
    stopVoice();
    return;
  }
  if (!('speechSynthesis' in window)) return tell('이 기기에서는 대사 글읽기를 이용해 주세요.');
  let r = pages[pos - 4];
  if (!r) return tell('본문에서 듣기를 눌러 주세요.');
  let id = ++voiceRun;
  activeVoice = true;
  $('speak').textContent = '멈춤';
  let voices = [];
  for (let j = 0; j < 6 && !voices.length; j++) {
    voices = speechSynthesis
      .getVoices()
      .filter((v) => v.lang.toLowerCase().startsWith('ko') && v.localService);
    if (!voices.length) await new Promise((f) => setTimeout(f, 160));
  }
  if (id !== voiceRun) return;
  if (!voices.length) {
    stopVoice();
    return tell('기기에 설치된 한국어 음성이 없어요. 대사 창에서 읽어 주세요.');
  }
  const lines = storyLines(r).flatMap(({ kind, voice, text }) =>
    kind === 'a' && r.pause && !seenSolutions.has(r.n)
      ? [
          [voice, text],
          ['N', r.pause, true],
        ]
      : [[voice, text]],
  );
  function go() {
    if (id !== voiceRun) return;
    if (!lines.length) {
      stopVoice();
      return;
    }
    let [k, line, think] = lines.shift(),
      u = new SpeechSynthesisUtterance(
        line
          .replace(/(\d+)\/(\d+)/g, '$2분의 $1')
          .replaceAll('×', ' 곱하기 ')
          .replaceAll('÷', ' 나누기 ')
          .replaceAll('−', ' 빼기 ')
          .replaceAll('=', ' 는 ')
          .replaceAll('+', ' 더하기 '),
      );
    u.lang = 'ko-KR';
    u.voice = voices['NDSJHKM'.indexOf(k) % voices.length];
    u.pitch = { N: 1, D: 1.07, S: 1.18, J: 0.92, H: 1.12, K: 1.35, M: r.n >= 236 ? 1.29 : 0.8 }[k];
    u.rate = k === 'N' ? 0.89 : 0.97;
    u.onend = () => {
      if (id !== voiceRun) return;
      if (think) {
        stopVoice();
        tell('풀이를 펼친 뒤 다시 듣기를 누르면 끝까지 읽어요.');
      } else go();
    };
    u.onerror = () => {
      if (voiceRun === id) {
        stopVoice();
        tell('음성을 시작하지 못했어요. 대사 창을 이용해 주세요.');
      }
    };
    speechSynthesis.speak(u);
  }
  go();
}
function openLab(title, html) {
  leaveQuest();
  $('labTitle').textContent = title;
  $('labBody').onclick = null;
  $('labBody').innerHTML = html;
  $('labBody').scrollTop = 0;
  if (!$('lab').open) $('lab').showModal();
}
listen('quit', closeTask);
$('lab').addEventListener('cancel', (e) => {
  e.preventDefault();
  closeTask();
});
$('lab').addEventListener('close', () => {
  if (!$('lab').open) {
    saveOpenQuest = null;
    returnToReader = null;
  }
});
function deferredCuts() {
  const pending = pages.filter(r => r.pause && getStudy('later/' + r.n));
  return pending.length ? '<h3>나중에 풀기로 남긴 장면</h3><div class="flex">' +
    pending.map(r=>'<button data-thought="'+r.n+'">B'+r.ch+' · '+r.n+'쪽</button>').join('') + '</div>' : '';
}
function bag() {
  let solved = new Set([...won].map((s) => +s.split('-')[0]));
  openLab(
    '내 수집함',
    '<p>읽은 본문 ' +
      read.size +
      ' / 240쪽  ·  미션 ' +
      won.size +
      ' / 36개<br>획득한 열쇠 ' +
      solved.size +
      ' / 12개  ·  숨은 별 ' +
      found.size +
      ' / 12개</p><div class="flex"><button id="extraBag">개념 더 풀기</button><button id="chanceBag">가능성 실험실</button></div><div class="chest">' +
      guides
        .map(
          (v, i) =>
            '<button class="' +
            (solved.has(i + 1) ? 'won' : '') +
            '" data-quest="' +
            (i + 1) +
            '"><b>B' +
            (i + 1) +
            ' ' +
            (found.has(i + 1) ? '★' : '☆') +
            '</b>' +
            (solved.has(i + 1) ? v.prize : '미션 열기') +
            '<small>' +
            [0, 1, 2].map((l) => (won.has(keyOf(i + 1, l)) ? '●' : '○')).join(' ') +
            '</small></button>',
        )
        .join('') +
      '</div><button id="packBook">↓ 오프라인 책장 · 단원 저장</button>' +
      deferredCuts() + coachingSummary() + studyShelf() +
      '<h3>다시 풀 문제</h3><div class="flex">' +
      ([...errors]
        .map(
          (k) =>
            '<button data-try="' +
            k +
            '">B' +
            k.split('-')[0] +
            ' ' +
            ['기초', '기본', '도전'][+k.split('-')[1]] +
            '</button>',
        )
        .join('') || '틀린 문제를 다시 맞히면 이곳에서 사라져요.') +
      '</div>' +
      conceptBook() +
      '<h3>별 조각 찾기</h3><p>반짝이는 작은 원 속의 별을 찾아 눌러 보세요. 한 층에 하나씩 있어요.</p><div class="turnkey">' +
      guides
        .map(
          (g, i) =>
            '<button data-find="' +
            (i + 1) +
            '">' +
            (found.has(i + 1) ? '★' : '☆') +
            ' B' +
            (i + 1) +
            '</button>',
        )
        .join('') +
      '</div><p>기록은 이 브라우저에만 보관돼요.</p>',
  );
  $('labBody').onclick = (e) => {
    let t = e.target.closest('button')?.dataset;
    if (!t) return;
    if (reviewShelf(e.target.closest('button'))) return;
    if (e.target.closest('#packBook')) return offlineShelf();
    if (e.target.closest('#extraBag')) return openReview(chapter());
    if (e.target.closest('#chanceBag')) return openReview(12);
    if (t.thought) {
      const i = +t.thought + 3;
      $('lab').close();
      jump(i,false);
      viewCut(i,cutNodes(i).findIndex(el=>el.dataset.kind==='b'));
      return;
    }
    if (t.check) return newExample(t.check);
    if (t.quest) openQuest(+t.quest);
    if (t.try) {
      let [c, l] = t.try.split('-');
      grade = +l;
      openQuest(+c);
    }
    if (t.find) {
      let n = +t.find;
      exitToPage((n - 1) * 20 + [5, 9, 13, 7, 5, 13, 7, 5, 13, 5, 9, 7][n - 1] + 3);
    }
  };
}
function openQuest(c, l = grade, resume = null) {
  leaveQuest();
  const target = links4[c - 1][l];
  if (!resume && draft?.c === c && draft.l === l) resume = draft;
  if (draft && resume === draft) {
    rememberDraft(null);
    if (mode2 === 'scroll') fit2(lastAnchor);
  }

  resume ??= savedWork(c, l);
  if (resume?.reference && resume.origin) returnToReader = resume.origin;
  const origin = returnToReader || readingPlace();
  quest = c;
  grade = l;
  let v = guides[c - 1],
    t = v.stage[l],
    k = keyOf(),
    rightFirst = (c * 7 + l) % 3 !== 0;
  let choice = (s, b) => '<button data-path="' + (b ? 'yes' : 'no') + '">' + esc(s) + '</button>';
  let body =
    '<select id="questSel" aria-label="미션 선택">' +
    guides
      .map(
        (v, i) =>
          '<option value="' +
          (i + 1) +
          '" ' +
          (i + 1 === c ? 'selected' : '') +
          '>B' +
          (i + 1) +
          '  ' +
          units[i].math +
          '</option>',
      )
      .join('') +
    '</select><div class="flex">' +
    ['기초', '기본', '도전']
      .map(
        (z, i) =>
          '<button data-level="' +
          i +
          '" aria-pressed="' +
          (l === i) +
          '">' +
          z +
          (won.has(keyOf(c, i)) ? ' ✓' : '') +
          '</button>',
      )
      .join('') +
    '</div><div class="prompt">' +
    esc(t.q) +
    '</div>';
  if (c === 11 && l === 1)
    body +=
      '<div class="netQuestion" role="img" aria-label="가로 세 칸 세로 두 줄, 왼쪽 안쪽 교차점에 빨간 점">' +
      svgWrap(studyVisual(t.visual, 540, 189), 0, 0, 540, 189) +
      '</div>';
  if (l === 1)
    body +=
      '<h3>어느 길로 갈까?</h3><div class="flex">' +
      (rightFirst
        ? choice(v.right, true) + choice(v.wrong, false)
        : choice(v.wrong, false) + choice(v.right, true)) +
      '</div><div id="fork" aria-live="polite"></div>';
  body +=
    '<form id="guess" class="flex"><input type="text" required aria-describedby="answerLimit" inputmode="decimal" id="value" autocomplete="off" placeholder="숫자만" aria-label="답을 숫자로 입력"><button class="action" type="submit">확인</button></form><small id="answerLimit" aria-live="polite">소수점 포함 14자까지 입력할 수 있어요.</small><div id="result" role="status" tabindex="-1"></div><div class="flex"><button id="guide1">① 그림</button><button id="guide2">② 방법</button><button id="guide3">③ 풀이</button></div><div id="help" aria-live="polite"></div><div class="flex"><button id="tryIt">직접 조작하기</button><button id="storyGo">' +
    (l === 2 && [1, 5, 9].includes(c) ? '비슷한 예 ' : '본문 ') +
    rangeName(target) +
    '</button></div><div id="practice"></div><button class="reviewBtn" id="moreStudy">' +
    (c === 12 ? '가능성 실험실 · 돌림판과 공 뽑기' : '개념 더 풀기 · ' + reviewCards[c - 1][0][0] + ' 외') +
    '　›</button>';
  if (returnToReader)
    body +=
      '<button id="readingReturn" class="reviewBtn">↩ 읽던 ' +
      (bodyPage(returnToReader.pos) ? returnToReader.pos - 3 + '쪽' : '곳') +
      '으로</button>';
  openLab(v.title, body);
  if ($('readingReturn')) listen('readingReturn', closeTask);
  $('questSel').onchange = (e) => openQuest(+e.target.value);
  let method = null,
    pending = false;
  const field = $('value'),
    result = $('result');
  let completed = false;
  let helpUsed = resume?.helpUsed ?? (resume?.help===3 ? 2 : resume?.help ? 1 : 0);
  // 동일 미션의 다른 창이 완성된 뒤 빈 양식이 그 기록을 덮지 않도록 한다.
  let edited = !!resume;
  const record = (ok) => {
    addAttempt(k,ok,helpUsed);
    setStudy('recentTries',[...(getStudy('recentTries') || []),ok].slice(-10));
    completed = ok;
    if (ok) setStudy('draft/' + k, null);
    if (ok) {
      storeItem('won', k);
      storeItem('errors', k, false);
    } else storeItem('errors', k);
    const level = $('labBody').querySelector('[data-level="' + l + '"]');
    level.textContent = ['기초', '기본', '도전'][l] + (won.has(k) ? ' ✓' : '');
    drawRail();
    return remember();
  };
  function feedback(type, text, buttons = '') {
    result.innerHTML =
      '<div class="response ' +
      (type === 'ok' ? '' : 'oops') +
      '">' +
      '<b>' +
      (type === 'ok' ? '✓ 정답' : type === 'method' ? '풀이 방법을 확인해 봐' : '한 번 더!') +
      '</b> ' +
      esc(text) +
      '</div>' +
      buttons;
    if ($('moreQuest')) {
      listen('moreQuest', () =>
        fullAdventure() || (l === 2 && c === 12) ? journey() : openQuest(l === 2 ? c + 1 : c, (l + 1) % 3),
      );
      listen('toBag', bag);
    }
    if ($('rechoose'))
      listen('rechoose', () => {
        const row = $('labBody').querySelector('[data-path]').parentElement;
        row.querySelector('button').focus({ preventScroll: true });
        row.scrollIntoView({ block: 'center' });
      });
    if (type === 'ok') {
      result.insertAdjacentHTML(
        'beforeend',
        '<button id="rewardReveal" aria-expanded="false">열쇠로 다음 장면 열기　✦</button><div id="rewardScene" hidden></div>',
      );
      listen('rewardReveal', () => showReward(c));
      result.insertAdjacentHTML('afterbegin', '<div class="outcome"><strong>'+helpNames[helpUsed]+'</strong>' +
        (helpUsed ? '<button id="newExample">확인 문제 풀기</button>' : '') + '</div>');
      if ($('newExample')) listen('newExample',()=>newExample(k));
    }
    if (type === 'error') helpUsed = Math.max(1, helpUsed);
    field.blur();
    const reveal = () => {
      if (!result.isConnected || !result.textContent) return;
      result.focus({ preventScroll: true });
      const target = $('moreQuest')?.parentElement || result;
      target.scrollIntoView({ block: 'nearest' });
    };
    requestAnimationFrame(reveal);
    setTimeout(() => {
      if (document.activeElement === result) reveal();
    }, 320);
  }
  function checkAnswer() {
    const raw = field.value.trim(),
      a = Number(raw);
    if (!validLength()) {
      pending = false;
      field.focus();
      return;
    }
    if (canonicalDecimal(raw) === null) return feedback('input', '단위를 빼고 숫자만 써 줘.');
    const numeric = sameDecimal(raw, t.ans);
    const needsMethod = l === 1 && method !== true;
    pending = numeric && needsMethod;
    const ok = numeric && !needsMethod,
      saved = pending && method === null ? durable : record(ok);
    if (ok) {
      if ($('fork')) $('fork').replaceChildren();
      feedback(
        'ok',
        '짝이  ·  맞았어! ' + v.prize + ' 획득. ' + t.answer,
        '<div class="flex"><button id="moreQuest">' +
          (fullAdventure()
            ? '미션 결과 보기'
            : l === 2 && c === 12
              ? '남은 미션 보기'
              : l === 2
                ? '다음 층'
                : '다음 단계') +
          '</button><button id="toBag">내 수집함</button></div>',
      );
    } else if (pending) {
      feedback(
        'method',
        '숫자는 맞아! 입력한 값은 남겨 뒀어. ' +
          (method === null ? '위에서 풀이 방법도 골라 줘.' : '풀이 방법만 다시 골라 보자.'),
        '<button id="rechoose">방법 고르기 ↑</button>',
      );
    } else
      feedback(
        'error',
        (l === 1 && a === Number(v.trap) ? v.feedback : t.hint) +
          (needsMethod ? ' 풀이 방법도 확인해 봐.' : ''),
      );
    if (!saved) result.insertAdjacentHTML('beforeend', '<p>이 창을 닫기 전까지만 기억해요.</p>');
  }
  function validLength() {
    const long = field.value.length > 14;
    const msg = $('answerLimit');
    msg.classList.toggle('warn', long);
    msg.textContent = long
      ? '14자를 넘었어요. 끝까지 확인한 후 줄여 주세요. 아직 채점하지 않았어요.'
      : '소수점 포함 14자까지 입력할 수 있어요.';
    field.setAttribute('aria-invalid', long ? 'true' : 'false');
    return !long;
  }
  field.oninput = () => {
    completed = false;
    validLength();
    pending = false;
    result.replaceChildren();
  };
  $('labBody').onclick = (e) => {
    const d = e.target.closest('button')?.dataset;
    if (!d) return;
    if (d.level !== undefined) return openQuest(c, +d.level);
    if (!d.path) return;
    method = d.path === 'yes';
    if (!method) helpUsed = Math.max(helpUsed,1);
    for (const b of $('labBody').querySelectorAll('[data-path]'))
      b.setAttribute('aria-pressed', b.dataset.path === d.path);
    if (pending && method) return checkAnswer();
    result.replaceChildren();
    $('fork').innerHTML =
      '<div class="response ' +
      (method ? '' : 'oops') +
      '">' +
      (method
        ? '짝이  ·  좋아! 이제 숫자를 확인하자.'
        : '도윤  ·  ' + esc(v.feedback) + ' 다른 길로 가 볼까?') +
      '</div>';
    completed = false;
  };
  $('guess').onsubmit = (e) => {
    e.preventDefault();
    checkAnswer();
  };
  listen('guide1', () => ($('help').innerHTML = svgWrap(studyVisual(t.visual, 540, 189), 0, 0, 540, 189)));
  listen('guide2', () => ($('help').innerHTML = lineOf('방법', t.hint)));
  listen('guide3', () => ($('help').innerHTML = lineOf('풀이', t.answer, true)));
  listen('storyGo', () => {
    if (completed) {
      saveOpenQuest = null;
      return exitToPage(target[0] + 3);
    }
    const d = { ...snapshot(), reference: true };
    setStudy('draft/' + k, d);
    saveOpenQuest = null;
    rememberDraft(d);
    exitToPage(target[0] + 3);
  });
  listen('tryIt', () => {
    if ($('practice').innerHTML) {
      $('practice').innerHTML = '';
      return;
    }
    helpUsed = Math.max(helpUsed, 1);
    practice(c, l);
    $('practice').scrollIntoView({ block: 'nearest' });
  });
  const events = [];
  function snapshot() {
    return {
      c,
      l,
      method,
      pending,
      value: field.value,
      origin,
      time: Date.now(),
      reference: false,
      retry: won.has(k),
      events: [...events],
      tool: !!$('toolInfo'),
      y: $('labBody').scrollTop,
      help: lastHelp,
      helpUsed,
    };
  }
  let lastHelp = 0;
  for (let j = 1; j <= 3; j++)
    $('guide' + j).addEventListener('click', () => {
      lastHelp = j;
      helpUsed = Math.max(helpUsed, j===3 ? 2 : 1);
    });
  $('tryIt').addEventListener('click', () => {
    events.length = 0;
  });
  listen('moreStudy', () => openReview(c, snapshot()));
  if (resume) {
    if (typeof resume.method === 'boolean') {
      method = resume.method;
      for (const b of $('labBody').querySelectorAll('[data-path]'))
        b.setAttribute('aria-pressed', String((b.dataset.path === 'yes') === method));
      $('fork').textContent = method ? '선택한 방법과 숫자를 확인해 봐.' : '풀이 방법을 다시 골라 봐.';
    }
    field.value = String(resume.value ?? '');
    validLength();
    pending = !!resume.pending && sameDecimal(field.value, t.ans);
    if ([1, 2, 3].includes(resume.help)) $('guide' + resume.help).click();
    if (resume.tool) {
      practice(c, l);
      for (const step of resume.events) {
        if (typeof step === 'string' && $('slider')) {
          $('slider').value = step;
          $('slider').oninput();
        } else if (Number.isInteger(step)) $('practice').querySelectorAll('button')[step]?.click();
        events.push(step);
      }
    }
    $('labBody').scrollTop = +resume.y || 0;
  }
  bindTools(events);
  field.addEventListener('input', () => (edited = true));
  for (const node of $('labBody').querySelectorAll('[data-path],#guide1,#guide2,#guide3,#tryIt'))
    node.addEventListener('click', () => (edited = true));
  saveOpenQuest = () => {
    if (!field.isConnected || completed || !edited) return;
    const d = snapshot();
    const meaningful = d.method !== null || d.value || d.tool || d.help;
    setStudy('draft/' + k, meaningful ? d : null);
  };
}
$('focus').addEventListener('close', () => {
  $('frame').innerHTML = '';
  if (!teacher && pos === frameN) {
    const point = { id: frameN + '-' + cut, fraction: 0, center: 0.5 };
    setStudy('spot/' + frameN, point);
    if (mode2 === 'scroll') {
      const fold = $('book').querySelector('[data-thinking="' + (frameN - 3) + '"] [data-think]');
      if (fold && ['b','clue'].includes(cutNodes(frameN)[cut]?.dataset.kind)) fold.scrollIntoView({block:'start'});
      else fit2(point);
      lastAnchor = capturePlace();
      remember();
    }
  }
  countReading();
  $('sub').textContent = '';
});
$('book').addEventListener('keydown', (e) => {
  const go = e.target.closest('[data-go]');
  if (go && ['Enter', ' '].includes(e.key)) {
    e.preventDefault();
    startBrowserFull();
    if (!e.repeat) jump(+go.dataset.go);
    return;
  }
  const fold = e.target.closest('[data-think], [data-hide-answer]');
  if (fold && ['Enter', ' '].includes(e.key)) {
    e.preventDefault();
    if (!e.repeat) fold.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return;
  }
  let star = e.target.closest('[data-star]');
  if (star && ['Enter', ' '].includes(e.key)) {
    e.preventDefault();
    catchStar(star);
  }
});
function bigMath(r) {
  let visual = r.top.startsWith('@'),
    W = 510,
    H = visual ? 531 : 403,
    X = W / 2,
    body = rect(3, 3, W - 6, H - 6, '#fff8de', 24, '#fada58', 5);
  let sizes = (v, y, h, c, z) => (v.includes('/') ? math(v, X, y, 457, z, c) : block(v, X, y, 451, h, z, c));
  if (visual) {
    body +=
      diagram(r.top, 255, 181, 444, 313) +
      line(32, 354, 478, 354, '#c6a465', 2.5, '7 8') +
      sizes(r.bottom, 439, 124, INK, 44);
  } else {
    body +=
      sizes(r.top, 100, 153, INK, 55) +
      line(34, 193, 476, 193, '#bb995a', 3, '9 8') +
      sizes(r.bottom, 292, 162, SEA, 47);
  }
  return { body, W, H };
}
// The public link uses printed body page numbers. Four front pages precede page 1.
function linkedPage() {
  const m = /^#p=(\d{1,3})$/.exec(location.hash);
  const n = m && Number(m[1]);
  return n >= 1 && n <= pages.length ? n + 3 : null;
}
function syncLink() {
  if (!/^https?:$/.test(location.protocol)) return;
  const hash = bodyPage(pos) ? '#p=' + (pos - 3) : '';
  if (hash === location.hash) return;
  try {
    history.replaceState(null, '', location.pathname + location.search + hash);
  } catch {}
}
function openLink() {
  if (location.hash.startsWith('#class=')) {
    location.reload();
    return;
  }
  const n = linkedPage();
  if (n === null) return;
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  if (teacher) toggleClass();
  scale = 1;
  jump(n, false);
}
ready().then(() => {
  if (openStudent()) {
    window.addEventListener('hashchange', () => location.reload());
    return;
  }
  readDraft();
  bindProgress();
  const n = linkedPage();
  if (n !== null) pos = n;
  applyFullView(true);
  $('fullDock').hidden = false;
  refresh(0, st.pos === pos ? st.anchor : null);
  if (n === null && pos && st.pos) tell('읽던 곳을 열었어요.');
  window.addEventListener('hashchange', openLink);
  document.body.dataset.ready = 'yes';
  startReaderScreen();
});
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  const worker = navigator.serviceWorker;
  // 첫 화면의 그림은 서비스 워커가 제어권을 갖기 전에 이미 불러왔을 수 있다.
  worker.addEventListener('controllerchange', () => {
    const seen = [...document.querySelectorAll('image[href^="media/"]')].map((img) =>
      img.getAttribute('href'),
    );
    worker.controller?.postMessage({ type: 'cache-open-scene', files: [...new Set(seen)] });
  });
  worker.register('./sw.js').catch(() => {});
}

$('drawer').addEventListener('click', e => { if (e.target.closest('#offlineShelf')) offlineShelf(); });
