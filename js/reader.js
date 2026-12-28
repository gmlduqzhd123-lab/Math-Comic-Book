const $ = (id) => document.getElementById(id),
  icons = {
    left: 'M15 5l-7 7 7 7',
    right: 'M9 5l7 7-7 7',
    menu: 'M3 5h18M3 12h18M3 19h18',
    bookmark: 'M6 3h12v18l-6-4-6 4z',
    text: 'M4 5h16M4 10h16M4 15h16M4 20h10',
    teach: 'M2 4h20v14H2z M8 22l4-4 4 4 M7 9h10M7 13h5',
    full: 'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5',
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
let st = {};
try {
  st = JSON.parse(localStorage.getItem(saveKey)) || {};
} catch {}
let pos = clamp(+st.pos || 0, 0, 247),
  bookmarks = new Set(st.bookmarks || []),
  style = st.style ?? 'auto',
  scale = 1,
  teacher = false,
  covered = false,
  tipTime,
  ids = [],
  pagetime;
function remember() {
  syncLink();
  try {
    localStorage.setItem(
      saveKey,
      JSON.stringify({
        pos,
        style,
        bookmarks: [...bookmarks],
        won: [...won],
        found: [...found],
        errors: [...errors],
        read: [...read],
      }),
    );
    return true;
  } catch {
    return false;
  }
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
    innerWidth > 700 &&
    (style === 'double' || (style === 'auto' && innerWidth / innerHeight > 1.23))
  );
}
function refresh(direction = 0) {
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
  box.innerHTML = teacher || (mode2 === 'scroll' && bodyPage(pos)) ? '' : ids.map(draw).join('');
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
  let txt = label(pos),
    r = pages[pos - 4];
  $('now').textContent = r
    ? 'B' + r.ch + '  ·  ' + units[r.ch - 1].math
    : pos === 0
      ? '초등 수학 5  ·  1학기 + 2학기'
      : txt;
  $('seek').value = pos;
  $('seek').setAttribute('aria-valuetext', txt);
  $('jump').value = r ? r.n : pos === 0 ? '표지' : pos < 4 ? ['', '목차', '인물', '도입'][pos] : '부록';
  $('save').setAttribute('aria-pressed', bookmarks.has(pos));
  $('teach').setAttribute('aria-pressed', teacher);
  $('wide').setAttribute('aria-pressed', open);
  $('wideLabel').textContent = open ? '두 쪽' : '한 쪽';
  $('reveal').hidden = !teacher || !r;
  $('reveal').textContent = covered ? '펼치기' : '가리기';
  $('prev').disabled = $('back').disabled = ids[0] === 0;
  $('next').disabled = $('forward').disabled = ids.at(-1) === 247;
  $('status').textContent = Math.round((pos / 247) * 100) + '%';
  $('sr').textContent = txt;
  if (ids.length === 2) {
    $('sr').textContent = ids.map(label).join(', ');
  }
  extra();
  size();
  $('tray').scrollTo(0, 0);
  fit2();
  remember();
}
function size() {
  let desk = $('desk'),
    n = ids.length,
    b = $('book'),
    tray = $('tray');
  let pad = innerWidth > 820 && innerHeight > 520 ? 136 : 10,
    safe = 0,
    h = Math.min(desk.clientHeight - 18 - safe, ((desk.clientWidth - pad) * 1260) / (888 * n)) * scale;
  b.style.height = h + 'px';
  b.style.width = ((h * 888) / 1260) * n + 'px';
  b.style.marginBottom = 'auto';
  tray.style.paddingBottom = safe + 'px';
  tray.style.touchAction = scale > 1 ? 'pan-x pan-y pinch-zoom' : 'pan-y pinch-zoom';
  $('zoom').textContent = Math.round(scale * 100) + '%';
  $('minus').disabled = scale <= 0.75;
  $('plus').disabled = scale > 2.95;
}
function jump(n, anim = true) {
  stopVoice();
  phase = 0;
  lessonId = '';
  clearInterval(tick);
  until = 0;
  if (teacher) {
    let c = pages[lastBody(n) - 4].ch;
    n = guides[c - 1].n + 3;
  }
  $('tip').hidden = true;
  if (!Number.isInteger(n)) return;
  let d = n > pos ? 1 : -1;
  pos = clamp(n, 0, 247);
  covered = teacher;
  refresh(anim ? d : 0);
}
function step(d) {
  if (teacher) {
    let c = clamp(chapter() + d, 1, 12);
    jump(guides[c - 1].n + 3, false);
    return;
  }
  let i = d > 0 ? ids.at(-1) + 1 : ids[0] - 1;
  if (i < 0 || i > 247) return;
  jump(i);
}
function zoom(z) {
  scale = clamp(z, 0.75, 3);
  size();
  fit2();
}
function toggle() {
  if (teacher) changePhase((phase + 1) % 3);
}
function save() {
  let had = bookmarks.has(pos);
  if (had) bookmarks.delete(pos);
  else bookmarks.add(pos);
  $('save').setAttribute('aria-pressed', !had);
  tell(
    remember()
      ? had
        ? '책갈피를 뺐어요.'
        : '목차의 책갈피에 저장했어요.'
      : '이 창을 닫기 전까지만 기억해요.',
  );
}
listen('save', save);
listen('mark', () => jump(0));
for (let id of ['prev', 'back']) listen(id, () => step(-1));
for (let id of ['next', 'forward']) listen(id, () => step(1));
listen('plus', () => zoom(scale + 0.25));
listen('minus', () => zoom(scale - 0.25));
listen('zoom', () => zoom(1));
listen('wide', () => {
  if (innerWidth <= 700) return tell('가로로 넓히면 두 쪽을 볼 수 있어요.');
  if (teacher) return tell('수업 모드에서는 한 쪽씩 보여요.');
  mode2 = 'page';
  style = double() ? 'single' : 'double';
  refresh();
});
listen('teach', () => {
  stopVoice();
  $('tip').hidden = true;
  teacher = !teacher;
  covered = teacher;
  mode2 = 'page';
  scale = 1;
  phase = 0;
  lessonId = '';
  if (teacher) pos = guides[chapter() - 1].n + 3;
  refresh();
});
listen('reveal', toggle);
listen('book', (e) => {
  if (teacher) return;
  let t = e.target.closest('[data-star]');
  if (t) return catchStar(t);
  let action = e.target.closest('[data-go]');
  if (action) return jump(+action.dataset.go);
  let v = e.target.closest('svg'),
    a = e.target.closest('[data-box]');
  if (!v || !a) return;
  let i = +(v.dataset.leaf || ids[[...$('book').children].indexOf(v)]),
    k = +(v.dataset.index || [...v.querySelectorAll('[data-box]')].indexOf(a));
  if (bodyPage(i)) {
    pos = i;
    remember();
    $('jump').value = pos - 3;
    viewCut(i, k);
  }
});
listen('full', async () => {
  try {
    document.fullscreenElement
      ? await document.exitFullscreen()
      : await document.documentElement.requestFullscreen();
  } catch {
    tell('이 브라우저에서는 전체 화면을 지원하지 않아요.');
  }
});
$('seek').oninput = (e) => {
  let n = +e.target.value;
  cancelAnimationFrame(pagetime);
  pagetime = requestAnimationFrame(() => jump(n, false));
};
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
  let say = (s) => lineOf(s[0] === 'M' && r.n >= 236 ? '별이' : NAMES[s[0]], s.slice(2));
  return (
    '<h3>' +
    esc(label(i)) +
    '</h3>' +
    lineOf('장면 · ' + r.fx, r.cap) +
    say(r.a) +
    (teacher && covered
      ? lineOf('수업 모드', '가려 둔 부분은 먼저 펼친 뒤 읽을 수 있어요.')
      : lineOf('단서', r.desc + '   /   ' + r.bottom, true) + say(r.b))
  );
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
            (teacher ? mini(r) : draw(r.n + 3)) +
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
      '<h3>한 장씩 넘겨 보세요</h3><p>화살표를 누르거나 휴대폰에서 좌우로 쓸어 넘겨요. 본문 쪽수를 입력하면 그 장면으로 이동해요. 주소창에서 본문 링크를 복사해 친구에게 보내면 같은 쪽을 펼칠 수 있어요. 두 쪽 화면에서는 책갈피를 꽂을 쪽을 먼저 눌러요.</p><h3>수업 모드</h3><p>단원별 추천 문제를 띄운 뒤 힌트와 정답을 나누어 엽니다. 차시에서 136개 수업의 예시 문제를 선택할 수 있습니다. 1분을 누르면 시간을 재고 다시 누르면 멈춥니다. 수업을 다시 누르면 책으로 돌아옵니다.</p><h3>미션과 컷 보기</h3><p>세로 보기에서는 한 층을 이어 읽습니다. 컷을 누르면 크게 열립니다. 층별 미션에서 기초·기본·도전을 고르고 그림과 풀이를 필요할 때 여세요. 숨은 별은 수집함에서 찾습니다. 듣기에는 기기의 한국어 음성이 필요합니다.</p><h3>화면과 단축키</h3><p>← → 쪽 넘기기　B 책갈피　T 목차　F 전체 화면　+ − 확대와 축소　0 화면 맞춤　Home 표지　End 뒤표지</p><p>확대하면 손가락이나 스크롤로 이동해요. 시스템에서 동작 줄이기를 켜면 넘김 효과가 사라져요.</p><h3>이 책에 대하여</h3><p>초등 수학 5학년 창작 만화. 본문 240쪽과 앞뒤 8쪽. 이야기 속 수학을 중심으로 읽고, 실제 도형이나 개수는 단서 칸에서 확인하세요.</p><p>글꼴은 배달의민족 주아체와 Black Han Sans를 사용했어요. 삽화는 생성형 AI로 이 책을 위해 제작했습니다. 읽던 쪽과 책갈피는 현재 브라우저에만 저장되며 파일 이동이나 설정에 따라 유지되지 않을 수 있어요.</p>';
  $('panels').innerHTML = html;
  $('panels').scrollTop = 0;
  if ($('selectChapter')) $('selectChapter').onchange = (e) => panel(1, +e.target.value);
  if (!$('drawer').open) $('drawer').showModal();
}
listen('drawer', (e) => {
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
      f: () => $('full').click(),
      '+': () => zoom(scale + 0.25),
      '=': () => zoom(scale + 0.25),
      '-': () => zoom(scale - 0.25),
      0: () => zoom(1),
      ' ': teacher ? toggle : null,
    }[k];
  if (fn) {
    e.preventDefault();
    fn();
  }
});
let start = null,
  resize;
$('tray').addEventListener(
  'touchstart',
  (e) => {
    start = scale <= 1 && e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null;
  },
  { passive: true },
);
$('tray').addEventListener(
  'touchend',
  (e) => {
    if (!start || e.touches.length) return;
    let dx = e.changedTouches[0].clientX - start[0],
      dy = e.changedTouches[0].clientY - start[1];
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    start = null;
  },
  { passive: true },
);
window.addEventListener('resize', () => {
  clearTimeout(resize);
  resize = setTimeout(() => refresh(), 80);
});
let mode2 = 'page',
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
const chapter = () => pages[pos - 4]?.ch || 1,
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
function classPage() {
  let n = chapter(),
    u = units[n - 1],
    a = curG(),
    l = book.lessons.find((t) => t.id === lessonId),
    v = l ? { ...a, question: l.task, answer: l.expected, hint: l.strategy, talk: l.prompt, visual: '' } : a;
  let s =
    rect(0, 0, 888, 1260, '#fffaf0') +
    rect(0, 0, 888, 138, INK) +
    tx('B' + n + '   ' + u.math, 45, 49, 42, YEL, 682, 'Jua', 'start') +
    tx('본문 ' + (pos - 3) + '쪽', 842, 48, 29, 'white', 180, 'Jua', 'end') +
    tx(
      l ? l.concept + '  ·  ' + l.standard : '장면 탐구   ·   ' + u.title,
      46,
      103,
      30,
      '#f0e7ff',
      790,
      'Jua',
      'start',
    );
  s +=
    heroArt(pages[pos - 4], 37, 159, 814, 292) +
    rect(37, 159, 814, 292, 'none', 4, INK, 5) +
    rect(53, 175, 168, 50, INK, 24) +
    tx('함께 풀기', 137, 200, 28, YEL, 138);
  s += block(v.question, 444, 557, 785, 170, 42, INK) + rect(43, 666, 802, 232, '#f4e9d3', 22);
  if (v.visual) s += g('translate(66 673)', studyVisual(v.visual));
  else s += block('먼저 필요한 조건을 찾아 친구와 이야기해 보세요.', 444, 780, 708, 171, 39, INK);
  s +=
    rect(43, 923, 802, 284, phase === 2 ? '#dcf6ed' : phase === 1 ? '#e8e4ff' : INK, 25) +
    tx(
      ['01  생각할 시간', '02  힌트', '03  풀이와 정답'][phase],
      444,
      969,
      35,
      phase ? INK : YEL,
      721,
      'Black',
    ) +
    block(
      [v.talk, v.hint, v.answer][phase] || '조건을 다시 확인해 보세요.',
      444,
      1095,
      727,
      179,
      36,
      phase ? INK : 'white',
    );
  return svgWrap(s);
}
function drawRail() {
  document.body.classList.toggle('classmode', teacher);
  if (teacher) {
    $('rail').innerHTML =
      '<select aria-label="추천 장면" id="pickScene">' +
      guides
        .map(
          (g, j) =>
            '<option value="' +
            (j + 1) +
            '" ' +
            (j + 1 === chapter() ? 'selected' : '') +
            '>B' +
            (j + 1) +
            ' · ' +
            units[j].math +
            '</option>',
        )
        .join('') +
      '</select>' +
      btn('lessons', '차시') +
      btn('watch', until > 0 ? '남은 시간' : '1분') +
      btn('goHint', '힌트', phase === 1) +
      btn('goAnswer', '정답', phase === 2) +
      btn('hideAll', '문제', phase === 0);
    $('pickScene').onchange = (e) => jump(guides[+e.target.value - 1].n + 3, false);
    listen('lessons', lessonList);
    listen('watch', timer);
    listen('goHint', () => changePhase(1));
    listen('goAnswer', () => changePhase(2));
    listen('hideAll', () => changePhase(0));
    clockText();
    return;
  }
  $('rail').innerHTML =
    btn('mode2', mode2 === 'page' ? '세로 보기' : '책 보기') +
    btn('openCut', '컷 확대') +
    '<i></i>' +
    btn('speak', activeVoice ? '멈춤' : '듣기') +
    '<i></i>' +
    btn('quest', 'B' + chapter() + ' 미션', true) +
    btn('bag', '수집함') +
    '<small>' +
    new Set([...won].map((x) => x.split('-')[0])).size +
    ' / 12</small>';
  listen('mode2', () => {
    mode2 = mode2 === 'page' ? 'scroll' : 'page';
    if (!bodyPage(pos)) pos = 4;
    scale = 1;
    refresh();
  });
  listen('openCut', () => viewCut(lastBody(pos), 0));
  listen('speak', talk);
  listen('quest', () => openQuest(chapter()));
  listen('bag', bag);
}
function changePhase(n) {
  phase = n;
  covered = n !== 2;
  refresh();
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
      jump(l.n + 3, false);
      pos = l.n + 3;
      lessonId = l.id;
      refresh();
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
  if (kind === 'wide' && expand) {
    inner = pic('W' + r.ch, -1, 0, 0, 1400, 700);
    x = 0;
    y = 0;
    w = 1400;
    h = 700;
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
function viewCut(i, k) {
  if (teacher) return;
  let els = cutNodes(i);
  if (!els.length) return;
  frameN = i;
  cut = clamp(k, 0, els.length - 1);
  let el = els[cut],
    r = pages[i - 4],
    role = el.dataset.kind;
  $('cutPos').textContent = r.n + '쪽 · ' + (cut + 1) + ' / ' + els.length;
  $('frame').innerHTML = single(el, i, cut, true);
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
  $('prevCut').disabled = i === 4 && cut === 0;
  $('nextCut').disabled = i === 243 && cut === els.length - 1;
  if (!$('focus').open) $('focus').showModal();
}
function nextCut(d) {
  let els = cutNodes(frameN),
    z = cut + d;
  if (z >= 0 && z < els.length) return viewCut(frameN, z);
  let to = frameN + d;
  if (!bodyPage(to)) return;
  jump(to, false);
  viewCut(to, d < 0 ? cutNodes(to).length - 1 : 0);
}
listen('nextCut', () => nextCut(1));
listen('prevCut', () => nextCut(-1));
listen('exitCut', () => $('focus').close());
$('focus').onkeydown = (e) => {
  if (e.key === 'ArrowRight') nextCut(1);
  if (e.key === 'ArrowLeft') nextCut(-1);
};
function catchStar(t) {
  let c = +t.dataset.star;
  found.add(c);
  remember();
  tell('B' + c + ' 별 조각을 찾았어!  ' + found.size + ' / 12');
  t.setAttribute('opacity', '.4');
}
function river() {
  let c = chapter(),
    first = (c - 1) * 20 + 4;
  return Array.from({ length: 20 }, (_, j) => {
    let i = first + j;
    return (
      '<div data-sheet="' +
      i +
      '" class="cutline">B' +
      c +
      '    ·    ' +
      (i - 3) +
      '쪽</div>' +
      cutNodes(i)
        .map((v, k) => single(v, i, k))
        .join('')
    );
  }).join('');
}
$('tray').addEventListener(
  'scroll',
  () => {
    if (teacher || mode2 !== 'scroll' || !bodyPage(pos) || !$('book').classList.contains('river')) return;
    let target = $('tray').getBoundingClientRect().top + 50,
      c = [...$('book').querySelectorAll('[data-sheet]')]
        .filter((e) => e.getBoundingClientRect().top <= target)
        .at(-1);
    if (c && pos !== +c.dataset.sheet) {
      pos = +c.dataset.sheet;
      ids = [pos];
      $('jump').value = pos - 3;
      $('seek').value = pos;
      $('status').textContent = Math.round((pos / 247) * 100) + '%';
      $('save').setAttribute('aria-pressed', bookmarks.has(pos));
      read.add(pos);
      remember();
    }
  },
  { passive: true },
);
function extra() {
  drawRail();
  let r = pages[pos - 4];
  if (teacher) {
    $('prev').disabled = $('back').disabled = chapter() === 1;
    $('next').disabled = $('forward').disabled = chapter() === 12;
    $('book').innerHTML = classPage();
    $('reveal').hidden = false;
    $('reveal').textContent = ['힌트 보기', '정답 보기', '다시 풀기'][phase];
  } else if (r && mode2 === 'scroll') {
    $('book').className = 'river';
    $('book').innerHTML = river();
  }
  if (!teacher) for (let i of ids) if (bodyPage(i)) read.add(i);
}
function fit2() {
  if (mode2 === 'scroll' && !teacher && bodyPage(pos)) {
    let b = $('book');
    b.style.height = 'auto';
    b.style.width = Math.round(Math.min(610, $('desk').clientWidth - 14) * scale) + 'px';
    let e = b.querySelector('[data-sheet="' + pos + '"]');
    if (e) $('tray').scrollTop = e.offsetTop;
  }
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
  let lines = [
    ['N', r.cap],
    [r.a[0], r.a.slice(2)],
    ['N', (r.top.startsWith('@') ? r.desc : r.top) + ' . ' + r.bottom],
    [r.b[0], r.b.slice(2)],
  ];
  function go() {
    if (id !== voiceRun) return;
    if (!lines.length) {
      stopVoice();
      return;
    }
    let [k, line] = lines.shift(),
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
    u.onend = go;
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
  $('labTitle').textContent = title;
  $('labBody').onclick = null;
  $('labBody').innerHTML = html;
  $('labBody').scrollTop = 0;
  if (!$('lab').open) $('lab').showModal();
}
listen('quit', () => $('lab').close());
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
      ' / 12개</p><div class="chest">' +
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
      '</div><h3>다시 풀 문제</h3><div class="flex">' +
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
      '</div><h3>별 조각 찾기</h3><p>반짝이는 작은 원 속의 별을 찾아 눌러 보세요. 한 층에 하나씩 있어요.</p><div class="turnkey">' +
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
    if (t.quest) openQuest(+t.quest);
    if (t.try) {
      let [c, l] = t.try.split('-');
      grade = +l;
      openQuest(+c);
    }
    if (t.find) {
      let n = +t.find;
      $('lab').close();
      jump((n - 1) * 20 + [5, 9, 13, 7, 5, 13, 7, 5, 13, 5, 9, 7][n - 1] + 3, false);
    }
  };
}
function openQuest(c, l = grade) {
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
  if (l === 1)
    body +=
      '<h3>어느 길로 갈까?</h3><div class="flex">' +
      (rightFirst
        ? choice(v.right, true) + choice(v.wrong, false)
        : choice(v.wrong, false) + choice(v.right, true)) +
      '</div><div id="fork" aria-live="polite"></div>';
  body +=
    '<form id="guess" class="flex"><input type="text" required maxlength="14" inputmode="decimal" id="value" autocomplete="off" placeholder="숫자만" aria-label="답을 숫자로 입력"><button class="action" type="submit">확인</button></form><div id="result" role="status"></div><div class="flex"><button id="guide1">① 그림</button><button id="guide2">② 방법</button><button id="guide3">③ 풀이</button></div><div id="help" aria-live="polite"></div><div class="flex"><button id="tryIt">직접 조작하기</button><button id="storyGo">본문 ' +
    v.n +
    '쪽</button></div><div id="practice"></div>';
  openLab(v.title, body);
  $('questSel').onchange = (e) => openQuest(+e.target.value);
  $('labBody').onclick = (e) => {
    let d = e.target.closest('button')?.dataset;
    if (!d) return;
    if (d.level !== undefined) openQuest(c, +d.level);
    if (d.path) {
      let ok = d.path === 'yes';
      $('fork').innerHTML =
        cutFeedback(c, ok) +
        '<div class="response ' +
        (ok ? '' : 'oops') +
        '">' +
        (ok
          ? '짝이  ·  찰칵! 안쪽 문이 열렸어. 이번엔 숫자를 넣어 보자.'
          : '도윤  ·  ' + esc(v.feedback) + ' 다른 길로 가 볼까?') +
        '</div>';
      if (!ok) {
        errors.add(k);
        remember();
      }
    }
  };
  $('guess').onsubmit = (e) => {
    e.preventDefault();
    let raw = $('value').value.trim(),
      a = Number(raw);
    if (!/^(?:\d+\.?\d*|\.\d+)$/.test(raw)) {
      $('result').innerHTML = '<p>단위를 빼고 숫자만 써 줘.</p>';
      return;
    }
    let ok = Math.abs(a - Number(t.ans)) < 1e-9;
    if (ok) {
      won.add(k);
      errors.delete(k);
    } else errors.add(k);
    let msg = ok
      ? '짝이  ·  맞았어! ' + v.prize + ' 획득. ' + t.answer
      : l === 1 && a === Number(v.trap)
        ? '도윤  ·  ' + v.feedback
        : '서아  ·  한 번 더 해 볼까? ' + t.hint;
    $('result').innerHTML =
      '<div class="response ' +
      (ok ? '' : 'oops') +
      '">' +
      esc(msg) +
      '</div>' +
      (ok
        ? '<div class="flex"><button id="moreQuest">' +
          (l === 2 ? '다음 층' : '다음 단계') +
          '</button><button id="toBag">내 수집함</button></div>'
        : '');
    if (ok) {
      listen('moreQuest', () => openQuest(l === 2 ? (c % 12) + 1 : c, (l + 1) % 3));
      listen('toBag', bag);
    }
    if (!remember()) $('result').innerHTML += '<p>이 창을 닫기 전까지만 기억해요.</p>';
    drawRail();
  };
  listen('guide1', () => ($('help').innerHTML = svgWrap(studyVisual(t.visual, 540, 189), 0, 0, 540, 189)));
  listen('guide2', () => ($('help').innerHTML = lineOf('방법', t.hint)));
  listen('guide3', () => ($('help').innerHTML = lineOf('풀이', t.answer, true)));
  listen('storyGo', () => {
    $('lab').close();
    jump(v.n + 3, false);
  });
  listen('tryIt', () => {
    if ($('practice').innerHTML) {
      $('practice').innerHTML = '';
      return;
    }
    practice(c);
    $('practice').scrollIntoView({ block: 'nearest' });
  });
}
function practice(c) {
  let b = $('practice'),
    z = (s) => '<div class="tool">' + s + '</div>';
  if (c === 11) {
    b.innerHTML = z(
      '<p>전개도를 접어 마주 보는 면의 번호를 찾아 봐.</p><div class="cubeArea"><div id="netModel">' +
        Array.from({ length: 6 }, (_, i) => '<div class="face">' + (i + 1) + '</div>').join('') +
        '</div></div><div class="flex"><button id="fold">접기</button><button id="spin">돌리기</button><button id="unfold">펼치기</button></div>',
    );
    let folded = false,
      rot = 32;
    function show() {
      $('netModel').style.transform = folded
        ? 'rotateX(-26deg) rotateY(' + rot + 'deg)'
        : 'translateX(-27px)';
      [...$('netModel').children].forEach((el, j) => {
        el.style.transform =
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
            : 'translate(' + (j < 4 ? (j - 1) * 55 : 0) + 'px,' + (j < 4 ? 0 : j === 4 ? -55 : 55) + 'px)');
      });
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
    show();
    return;
  }
  if (c === 7 || c === 9 || c === 2) {
    let [a, d, m] = c === 7 ? [128, 152, 130] : c === 9 ? [1, 4, 1] : [0, 24, 0];
    b.innerHTML = z(
      '<p>' +
        (c === 7
          ? '키를 옮겨 두 경계를 살펴봐.'
          : c === 9
            ? '축 오른쪽 점을 옮겨 거울 규칙을 확인해.'
            : '시계를 돌려 두 신호를 맞춰 봐.') +
        '</p><div id="toolDraw"></div><input style="width:100%" id="slider" aria-label="눈금 옮기기" type="range" min="' +
        a +
        '" max="' +
        d +
        '" value="' +
        m +
        '"><div id="toolInfo"></div>',
    );
    function show() {
      let n = +$('slider').value,
        v = c === 7 ? '@range:130,150,1,0' : c === 9 ? '@trial:1,' + n : '@steps:4,6,24';
      $('toolDraw').innerHTML = svgWrap(studyVisual(v, 565, 166), 0, 0, 565, 166);
      $('toolInfo').textContent =
        c === 7
          ? n + 'cm  ·  ' + (n >= 130 && n < 150 ? '탑승 가능' : '조건을 다시 읽어 봐.')
          : c === 9
            ? '오른쪽 ' + n + '칸  ·  차이 ' + (n - 1) + '칸'
            : n +
              '초  ·  ' +
              (!n ? '출발' : n % 4 && n % 6 ? '조용해' : (!(n % 4) ? '둥! ' : '') + (!(n % 6) ? '챙!' : ''));
    }
    $('slider').oninput = show;
    show();
    return;
  }
  if (c === 12) {
    let arr = [5, 3, 4, 0],
      holding = -1;
    function redraw() {
      b.innerHTML = z(
        '<p>보낼 접시와 받을 접시를 차례로 눌러 별 한 개를 옮겨 봐.</p>' +
          svgWrap(studyVisual('@mean:' + arr.join(','), 470, 172), 0, 0, 470, 172) +
          '<div class="flex">' +
          arr
            .map(
              (val, j) =>
                '<button aria-pressed="' +
                (holding === j) +
                '" data-dish="' +
                j +
                '">' +
                (j + 1) +
                '번</button>',
            )
            .join('') +
          '</div><p>' +
          (arr.every((v) => v === arr[0])
            ? '고르게 나눴어!'
            : holding >= 0
              ? '받을 접시를 골라.'
              : '별이 있는 접시를 골라.') +
          '</p>',
      );
      b.querySelectorAll('[data-dish]').forEach(
        (el) =>
          (el.onclick = () => {
            let i = +el.dataset.dish;
            if (holding < 0) {
              if (arr[i] > 0) holding = i;
            } else {
              if (arr[i] < 8) {
                arr[holding]--;
                arr[i]++;
              }
              holding = -1;
            }
            redraw();
          }),
      );
    }
    redraw();
    return;
  }
  let count = { 1: 8, 3: 4, 4: 12, 5: 12, 6: 10, 8: 12, 10: 8 }[c],
    unit = {
      1: '떡꼬치 한 개',
      3: '한 번에 3명',
      4: '한 판의 1/12',
      5: '한 컵의 1/12',
      6: '밑변 1m에 해당하는 삼각형 넓이 3m²',
      8: '잎의 1/12',
      10: '기름 0.01L',
    }[c],
    rows = c === 8 ? 4 : c === 1 ? 2 : 1;
  b.innerHTML = z(
    '<p>한 칸은 ' +
      unit +
      '야. 누르면 칠해지고 다시 누르면 지워져.</p>' +
      Array.from(
        { length: rows },
        (_, i) =>
          '<div class="slots">' +
          Array.from(
            { length: count / rows },
            (_, j) =>
              '<button aria-pressed="false" aria-label="' +
              ((i * count) / rows + j + 1) +
              '번째 칸">·</button>',
          ).join('') +
          '</div>',
      ).join('') +
      '<p id="toolInfo">0칸</p>',
  );
  b.querySelectorAll('button').forEach(
    (el) =>
      (el.onclick = () => {
        let sel = el.getAttribute('aria-pressed') !== 'true';
        el.setAttribute('aria-pressed', sel);
        el.textContent = sel ? '●' : '·';
        let m = b.querySelectorAll('[aria-pressed=true]').length;
        $('toolInfo').textContent =
          m +
          '칸  ·  ' +
          (c === 10
            ? (m / 100).toFixed(2) + 'L'
            : c === 3
              ? m * 3 + '명'
              : c === 1
                ? m + '개'
                : c === 6
                  ? m * 3 + 'm²'
                  : m + '/12');
      }),
  );
}
$('focus').addEventListener('close', () => {
  $('frame').innerHTML = '';
  $('sub').textContent = '';
});
$('book').addEventListener('keydown', (e) => {
  let star = e.target.closest('[data-star]');
  if (star && ['Enter', ' '].includes(e.key)) {
    e.preventDefault();
    catchStar(star);
  }
});
function cutFeedback(c, yes) {
  let rel = (
      yes ? [18, 18, 18, 18, 17, 18, 18, 18, 18, 18, 17, 18] : [8, 4, 4, 3, 4, 9, 6, 11, 11, 8, 13, 5]
    )[c - 1],
    r = pages[(c - 1) * 20 + rel - 1];
  return (
    '<div style="border-radius:15px;overflow:hidden;margin:5px auto 10px">' +
    svgWrap(heroArt(r, 0, 0, 480, 178), 0, 0, 480, 178) +
    '</div>'
  );
}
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
  const n = linkedPage();
  if (n === null) return;
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  teacher = false;
  mode2 = 'page';
  scale = 1;
  jump(n, false);
}
ready().then(() => {
  const n = linkedPage();
  if (n !== null) pos = n;
  refresh();
  if (n === null && pos && st.pos) tell('읽던 곳을 열었어요.');
  window.addEventListener('hashchange', openLink);
  document.body.dataset.ready = 'yes';
});
