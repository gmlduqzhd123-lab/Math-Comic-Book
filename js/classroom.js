// 수업 중의 이동, 판서와 시간은 학생의 독서 기록과 분리한다.
let returnPlace = null,
  ink = [],
  inkTool = 'off',
  inkObserver;
// 같은 쪽을 쓰는 차시도 있어 쪽번호와 차시 코드를 구분한다. 학생 링크와 공유하지 않는다.
const boards = new Map();
const lessonIndex = () => book.lessons.findIndex((l) => l.id === lessonId);
const boardKey = () => lessonId || 'p' + (pos - 3);
const boardSlot = 'math-comic-board-6/';
function saveBoard() {
  if (!teacher || questionMode) return;
  const key = boardKey();
  const data = { phase, layers: inkLayers };
  boards.set(key, data);
  try {
    // points는 창 크기에 따라 매번 달라지므로 상대 좌표만 기록한다.
    sessionStorage.setItem(
      boardSlot + key,
      JSON.stringify(data, (k, v) => (k === 'points' ? undefined : v)),
    );
  } catch {
    // 저장소 사용이 제한되어도 열어 둔 수업 안에서는 보존한다.
  }
}
function restoreBoard() {
  inkObserver?.disconnect();
  const key = boardKey();
  let data = boards.get(key);
  if (!data) {
    try {
      data = JSON.parse(sessionStorage.getItem(boardSlot + key));
    } catch {}
  }
  phase = [0, 1, 2].includes(data?.phase) ? data.phase : 0;
  inkLayers = data?.layers?.length === 3 && data.layers.every(Array.isArray) ? data.layers : [[], [], []];
  covered = phase !== 2;
  stageInk(phase);
  inkTool = 'off';
}
function resetClassAnswers() {
  for (const state of boards.values()) state.phase = 0;
  try {
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (!k?.startsWith(boardSlot)) continue;
      const state = JSON.parse(sessionStorage.getItem(k));
      if (state.phase) sessionStorage.setItem(k, JSON.stringify({ ...state, phase: 0 }));
    }
  } catch {}
  seenSolutions.clear();
  changePhase(0);
  tell('모든 차시와 본문 풀이를 다시 가렸어요.');
}
window.addEventListener('pagehide', saveBoard);
function toggleClass() {
  stopVoice();
  clearInterval(tick);
  until = 0;
  $('tip').hidden = true;
  if (!teacher) {
    const anchor = capturePlace();
    if (anchor?.id) lastAnchor = anchor;
    returnPlace = { pos, style, mode2, scale, anchor, x: $('tray').scrollLeft, y: $('tray').scrollTop };
    remember();
    showMenus(true, false);
    teacher = true;
    covered = true;
    scale = 1;
    mode2 = 'page';
    pos = bodyPage(pos) ? pos : curG().n + 3;
    restoreBoard();
    refresh();
  } else {
    saveBoard();
    inkObserver?.disconnect();
    lessonId = '';
    phase = 0;
    teacher = covered = false;
    ({ pos, style, mode2, scale } = returnPlace);
    refresh(0, returnPlace.anchor);
    returnPlace = null;
  }
}
function freeScene() {
  const r = pages[pos - 4];
  return !lessonId && r.n !== curG().n && r.n !== 95;
}
function teacherTools() {
  const free = freeScene();
  const unit = lessonId ? '차시' : '단원 추천 문제';
  $('back').title = $('back').ariaLabel = '이전 ' + unit;
  $('forward').title = $('forward').ariaLabel = '다음 ' + unit;
  for (const id of ['back', 'forward', 'fullPrev', 'fullNext']) {
    $(id).dataset.unit = lessonId ? '차시' : '단원';
  }
  const go = guides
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
    .join('');
  $('rail').innerHTML =
    '<select aria-label="수업 단원" id="pickScene">' +
    go +
    '</select>' +
    btn('fromHere', '읽던 장면') +
    btn('featured', '추천 문제') +
    btn('lessons', '차시 목록') +
    '<i></i>' +
    btn('hideAll', free ? '장면' : '문제', phase === 0) +
    btn('goHint', free ? '대사' : '힌트', phase === 1) +
    btn('goAnswer', free ? '단서' : '정답', phase === 2) +
    btn('watch', '1분') +
    btn('share', '학생 QR') +
    btn('resetAnswers', '모두 가리기');
  $('pickScene').onchange = (e) => jump(guides[+e.target.value - 1].n + 3, false);
  listen('fromHere', () => jump(bodyPage(returnPlace.pos) ? returnPlace.pos : guides[0].n + 3, false));
  listen('featured', () => jump(curG().n + 3, false));
  listen('lessons', lessonList);
  listen('watch', timer);
  listen('share', sharePage);
  listen('resetAnswers', resetClassAnswers);
  ['hideAll', 'goHint', 'goAnswer'].forEach((id, i) => listen(id, () => changePhase(i)));
  clockText();
}
// QR에는 장면, 차시, 교사가 선택한 공개 단계만 담는다. 필기와 학습 기록은 보내지 않는다.
let questionMode = false,
  inkLayers = [[], [], []];
function sharePage(what = 'question') {
  if (typeof what !== 'string') what = 'question';
  const url = new URL(location.href);
  url.search = '';
  const bookLink = what === 'book',
    stage = what === 'stage' ? phase : 0;
  const r = pages[pos - 4],
    subject = lessonId || 'p' + r.n;
  url.hash = bookLink ? 'p=' + r.n : 'class=' + subject + '&step=' + stage;
  const title = bookLink ? '본문 ' + r.n + '쪽 공유' : ['문제만 공유', '힌트 공유', '정답 공유'][stage];
  const qr = qrcode(0, 'M');
  qr.addData(url.href);
  qr.make();
  const choose = (id, label, kind) =>
    '<button id="' + id + '" aria-pressed="' + (what === kind) + '">' + label + '</button>';
  openLab(
    title,
    '<div class="flex shareTabs">' +
      choose('shareQuestion', '문제만 공유', 'question') +
      (phase ? choose('shareStage', phase === 1 ? '힌트 공유' : '정답 공유', 'stage') : '') +
      choose('shareBook', '본문 공유', 'book') +
      '</div>' +
      '<div id="codePage" aria-label="' +
      title +
      ' QR">' +
      qr.createSvgTag(6, 24) +
      '</div><p class="qrInfo">' +
      (bookLink
        ? '웹툰 독서 화면입니다. 본문에 풀이가 나올 수 있어요.'
        : stage === 0
          ? '학생은 문제만 봅니다. 교사가 힌트나 정답을 열고 해당 단계 QR을 다시 공유하면 학생이 새 내용을 볼 수 있어요.'
          : '이 QR은 ' +
            (stage === 1 ? '힌트를' : '풀이와 정답을') +
            ' 보여 줍니다. 교사의 판서는 공유되지 않아요.') +
      '</p><div class="copyRow"><input id="pageURL" aria-label="학생용 링크" readonly><button id="copyURL">복사</button></div>',
  );
  $('pageURL').value = url.href;
  for (const [id, name] of [
    ['shareQuestion', 'question'],
    ['shareStage', 'stage'],
    ['shareBook', 'book'],
  ])
    if ($(id)) listen(id, () => sharePage(name));
  listen('copyURL', async () => {
    try {
      await navigator.clipboard.writeText(url.href);
      $('copyURL').textContent = '복사 완료';
    } catch {
      $('pageURL').select();
      $('copyURL').textContent = '주소를 복사하세요';
    }
  });
}
function openStudent() {
  const m = /^#class=(p\d{1,3}|M5-\d\d-\d\d)&step=([012])$/.exec(location.hash);
  if (!m) return false;
  const lesson = book.lessons.find((l) => l.id === m[1]);
  const n = lesson?.n ?? Number(m[1].slice(1));
  if (!Number.isInteger(n) || !bodyPage(n + 3)) return false;
  questionMode = true;
  pos = n + 3;
  lessonId = lesson?.id || '';
  phase = +m[2];
  teacher = false;
  const content = classPage().split('<canvas')[0];
  document.body.className = 'studentPage';
  document.body.innerHTML =
    '<main aria-label="우리 반 수학 문제"><div class="studentBar"><b>지하 12층　·　함께 풀기</b><span>' +
    ['문제', '힌트', '정답'][phase] +
    '</span></div><div id="book" class="board">' +
    content +
    '</div><p class="studentNote">' +
    [
      '먼저 답을 예상하고, 친구에게 풀이 방법을 설명해 보세요.',
      '내가 생각한 방법과 이 힌트를 비교해 보세요.',
      '내가 구한 답과 비교하고 다른 풀이도 찾아보세요.',
    ][phase] +
    '</p></main>';
  document.title = '함께 풀기 · ' + n + '쪽';
  document.body.dataset.ready = 'yes';
  return true;
}
function stageInk(n) {
  ink = inkLayers[n];
}

// 자유 장면의 설명이나 완성된 그림에는 답이 들어갈 수 있다. 마지막 단계에서만 공개한다.
const sceneQuestions = [
  '여러 계산 가운데 먼저 할 일은 무엇일까?',
  '같은 수씩 묶거나 일정한 간격을 찾으면 어떤 일이 해결될까?',
  '함께 변하는 두 양은 무엇일까?',
  '크기를 비교하려면 어떤 기준을 맞춰야 할까?',
  '두 양을 합치거나 덜어 내기 전에 어떤 눈금이 필요할까?',
  '둘레나 넓이를 구하려면 어디를 재야 할까?',
  '기준에 딱 맞는 값도 넣어야 할까? 상황을 상상해 봐.',
  '전체는 무엇이고 그중 어느 부분을 구할까?',
  '두 모양을 어떻게 움직이면 포개질까?',
  '계산하기 전에 결과가 얼마나 될지 어떻게 예상할까?',
  '어느 면과 어느 모서리가 만날까?',
  '어떤 자료를 모으면 친구들의 결정을 도울 수 있을까?',
];
function classPage() {
  const r = pages[pos - 4],
    g = curG(),
    l = book.lessons.find((t) => t.id === lessonId),
    u = units[r.ch - 1];
  const current =
    r.n === 95
      ? {
          question: '세 병 중 두 병을 섞어 5/6컵을 만들려면 어떤 두 병을 골라야 할까?',
          visual: r.top,
          talk: '어떤 눈금으로 통일하면 좋을까?',
          hint: '각 양을 6분의 몇으로 나타내자.',
          answer: '1/2컵과 1/3컵이야. 3/6컵 + 2/6컵 = 5/6컵.',
        }
      : {
          question: phase === 2 ? r.cap : sceneQuestions[r.ch - 1],
          visual: phase === 2 && r.top.startsWith('@') ? r.top : '',
          talk: '친구들이 알아낸 단서는 무엇일까? 다음 대사를 상상해 보자.',
          hint: r.a.slice(2),
          answer: r.b.slice(2) + '  ' + (r.top.startsWith('@') ? '' : r.top + '　') + r.bottom,
        };
  const v = l
    ? {
        question: l.task,
        answer: l.expected,
        hint: l.strategy,
        talk: l.prompt,
        visual: phase === 2 && l.solutionVisual ? l.solutionVisual : l.visual,
      }
    : r.n === g.n
      ? g
      : current;
  const general = v === current && r.n !== 95;
  const large = l && /^@(area|axis|grid|net|box|shape):/.test(v.visual);
  const height = large ? 323 : 195;
  const figure = v.visual && svgWrap(studyVisual(v.visual, 540, height), 0, 0, 540, height);
  const caption = phase === 2 && l?.solutionVisual ? '풀이 그림' : l?.alt;
  const title = 'B' + r.ch + '　' + u.math + '　·　' + r.n + '쪽';
  const step = ['생각해 봐요', general ? '첫 번째 대사' : '힌트', general ? '이야기 속 단서' : '풀이와 정답'][
    phase
  ];
  const sub = l
    ? (l.project ? '프로젝트 ' : '') + l.period + '차시 · ' + l.concept
    : r.n === g.n
      ? '추천 문제'
      : '지금 장면';
  const note =
    l && phase > 0
      ? '<div class="coach"><strong>' +
        (phase === 1 ? '한 걸음 더' : '꼭 확인해') +
        '</strong> ' +
        richText(phase === 1 ? l.nextHint : l.check) +
        '</div>'
      : '';
  const scene =
    (l || (general && phase !== 2)) && countScenes[r.n]
      ? actorArt(r, 'a', 0, 0, 740, 375)
      : r.p === spreads[r.ch - 1] + 1
        ? reaction(r.ch, 0, 0, 740, 375)
        : heroArt(r, 0, 0, 740, 375);
  return (
    '<div class="boardHead"><strong>' +
    esc(title) +
    '</strong><span>' +
    esc(sub) +
    '</span></div>' +
    '<div class="boardGrid"><div class="sceneHolder' +
    (figure && l ? ' model' : '') +
    '">' +
    (figure && l ? '' : svgWrap(scene, 0, 0, 740, 375)) +
    (figure
      ? '<div class="boardPic"' +
        (caption ? ' role="img" aria-label="' + esc(caption) + '"' : '') +
        '>' +
        figure +
        '</div>'
      : '') +
    '</div><div class="boardText"><h2>' +
    richText(v.question) +
    '</h2><div class="phase phase' +
    phase +
    '" aria-live="polite"><b>' +
    step +
    '</b><p>' +
    richText([v.talk, v.hint, v.answer][phase]) +
    '</p>' +
    note +
    '</div></div></div>' +
    '<canvas id="inkLayer" aria-label="수업 판서 영역"></canvas>'
  );
}
function bindInk() {
  const canvas = $('inkLayer'),
    b = $('book'),
    ctx = canvas.getContext('2d');
  $('inkTools').innerHTML =
    btn('pen', '펜') + btn('highlighter', '형광펜') + btn('undoInk', '되돌리기') + btn('clearInk', '지우기');
  let open = null;
  // 수식은 한 덩어리로, 글은 낱말 단위로 줄바꿈을 추적한다.
  for (const el of b.querySelectorAll('.boardText h2,.phase > p,.phase .coach')) {
    for (const node of [...el.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const parts = node.textContent.split(/(\s+)/).filter(Boolean);
      node.replaceWith(
        ...parts.map((text) => {
          if (!text.trim()) return text;
          const span = document.createElement('span');
          span.className = 'inkWord';
          span.textContent = text;
          return span;
        }),
      );
    }
  }
  function choose(tool) {
    inkTool = tool;
    canvas.style.pointerEvents = tool === 'off' ? 'none' : 'auto';
    for (const id of ['pen', 'highlighter']) $(id).setAttribute('aria-pressed', id === tool);
  }
  for (const id of ['pen', 'highlighter']) listen(id, () => choose(inkTool === id ? 'off' : id));
  choose(inkTool);
  // 첫 점이 가리킨 분수·낱말 또는 그림을 기준으로 획을 옮긴다.
  // 캔버스 좌표와 구분하여, 세로/가로 배치가 달라져도 재계산할 수 있게 한다.
  const zones = [
    '.sceneHolder > svg',
    '.boardPic svg',
    '.boardText h2',
    '.phase > b',
    '.phase > p',
    '.phase .coach',
    '.boardHead strong',
    '.boardHead span',
  ];
  function bounds(el) {
    const a = el.getBoundingClientRect(),
      c = canvas.getBoundingClientRect();
    return { x: a.left - c.left, y: a.top - c.top, w: a.width, h: a.height };
  }
  function target({ x, y }) {
    let anchor = null,
      best = Infinity;
    for (const sel of zones) {
      const el = b.querySelector(sel);
      if (!el) continue;
      const box = bounds(el);
      if (
        !box.w ||
        !box.h ||
        x < box.x - 9 ||
        y < box.y - 9 ||
        x > box.x + box.w + 9 ||
        y > box.y + box.h + 9
      )
        continue;
      if (!anchor) anchor = { sel, index: -1 };
      const words = el.querySelectorAll('.fraction,.inkWord');
      words.forEach((word, index) => {
        const a = bounds(word);
        const distance = Math.hypot(Math.max(a.x - x, 0, x - a.x - a.w), Math.max(a.y - y, 0, y - a.y - a.h));
        if (distance < best && distance < 22) {
          anchor = { sel, index };
          best = distance;
        }
      });
    }
    return anchor;
  }
  function frame(ref) {
    const el = ref && b.querySelector(ref.sel);
    const item = ref?.index >= 0 ? el?.querySelectorAll('.fraction,.inkWord')[ref.index] : el;
    if (item) {
      const a = bounds(item);
      if (a.w && a.h) return a;
    }
    return bounds(canvas);
  }
  function point(e) {
    const box = canvas.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  }
  function append(e) {
    const p = point(e),
      a = frame(open.anchor);
    open.local.push([(p.x - a.x) / a.w, (p.y - a.y) / a.h]);
  }
  function paint() {
    const { width: w, height: h } = canvas,
      base = bounds(canvas);
    if (!w || !h || !base.w || !base.h) return;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const entry of ink) {
      const hi = entry.kind === 'highlighter';
      ctx.strokeStyle = hi ? 'rgba(255,195,0,.43)' : '#df2246';
      ctx.lineWidth = Math.max(2, w / 310) * (hi ? 5 : 1);
      const a = frame(entry.anchor);
      entry.points = entry.local.map(([x, y]) => [(a.x + x * a.w) / base.w, (a.y + y * a.h) / base.h]);
      ctx.beginPath();
      entry.points.forEach(([x, y], j) => (j ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h)));
      if (entry.points.length === 1) ctx.lineTo(entry.points[0][0] * w + 0.1, entry.points[0][1] * h);
      ctx.stroke();
    }
    $('undoInk').disabled = $('clearInk').disabled = !ink.length;
  }
  function resizeBoard() {
    if (!canvas.isConnected) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(b.clientWidth * ratio);
    canvas.height = Math.round(b.clientHeight * ratio);
    paint();
  }
  inkObserver?.disconnect();
  inkObserver = new ResizeObserver(resizeBoard);
  for (const el of [b, ...b.querySelectorAll(zones.join(','))]) inkObserver.observe(el);
  resizeBoard();
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    open = { kind: inkTool, anchor: target(point(e)), local: [], points: [] };
    append(e);
    ink.push(open);
    paint();
  };
  canvas.onpointermove = (e) => {
    if (open && e.isPrimary) {
      append(e);
      paint();
    }
  };

  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      () => {
        if (open) saveBoard();
        open = null;
      };
  listen('undoInk', () => {
    ink.pop();
    paint();
    saveBoard();
  });
  listen('clearInk', () => {
    if (!ink.length || !confirm('지금 보이는 단계의 판서를 모두 지울까요? 다른 차시와 단계의 판서는 남아요.'))
      return;
    ink.length = 0;
    paint();
    saveBoard();
  });
}
