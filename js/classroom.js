// 수업 중의 이동, 판서와 시간은 학생의 독서 기록과 분리한다.
let returnPlace = null,
  ink = [],
  inkTool = 'off',
  inkObserver;
function resetInk() {
  inkObserver?.disconnect();
  ink = [];
  inkTool = 'off';
}
function toggleClass() {
  stopVoice();
  clearInterval(tick);
  until = 0;
  phase = 0;
  lessonId = '';
  resetInk();
  $('tip').hidden = true;
  if (!teacher) {
    const anchor = capturePlace();
    if (anchor) lastAnchor = anchor;
    returnPlace = { pos, style, mode2, scale, anchor, x: $('tray').scrollLeft, y: $('tray').scrollTop };
    remember();
    showMenus(true, false);
    teacher = true;
    covered = true;
    scale = 1;
    mode2 = 'page';
    pos = bodyPage(pos) ? pos : curG().n + 3;
    refresh();
  } else {
    teacher = covered = false;
    ({ pos, style, mode2, scale } = returnPlace);
    refresh(0, returnPlace.anchor);
    if (scale > 1) {
      $('tray').scrollLeft = returnPlace.x;
      if (!returnPlace.anchor) $('tray').scrollTop = returnPlace.y;
    }
    returnPlace = null;
  }
}
function freeScene() {
  const r = pages[pos - 4];
  return !lessonId && r.n !== curG().n && r.n !== 95;
}
function teacherTools() {
  const free = freeScene();
  $('back').ariaLabel = '이전 단원 추천 문제';
  $('forward').ariaLabel = '다음 단원 추천 문제';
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
    btn('share', '학생 QR');
  $('pickScene').onchange = (e) => jump(guides[+e.target.value - 1].n + 3, false);
  listen('fromHere', () => jump(bodyPage(returnPlace.pos) ? returnPlace.pos : guides[0].n + 3, false));
  listen('featured', () => jump(curG().n + 3, false));
  listen('lessons', lessonList);
  listen('watch', timer);
  listen('share', sharePage);
  ['hideAll', 'goHint', 'goAnswer'].forEach((id, i) => listen(id, () => changePhase(i)));
  clockText();
}
function sharePage() {
  const u = new URL(location.href);
  u.hash = 'p=' + (pos - 3);
  u.search = '';
  const link = u.href;
  const qr = qrcode(0, 'M');
  qr.addData(link);
  qr.make();
  openLab(
    '학생과 ' + (pos - 3) + '쪽 함께 보기',
    '<div id="codePage">' +
      qr.createSvgTag(6, 24) +
      '</div><p>학생이 카메라로 비추면 이 장면이 독서 화면으로 열려요.</p><input id="pageURL" aria-label="학생용 링크" readonly><button id="copyURL">복사</button>',
  );
  $('pageURL').value = link;
  listen('copyURL', async () => {
    try {
      await navigator.clipboard.writeText(link);
      $('copyURL').textContent = '복사 완료';
    } catch {
      $('pageURL').select();
      $('copyURL').textContent = '주소를 복사하세요';
    }
  });
}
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
          question: r.cap,
          visual: r.top.startsWith('@') ? r.top : '',
          talk: '친구들이 알아낸 단서는 무엇일까? 다음 대사를 상상해 보자.',
          hint: r.a.slice(2),
          answer: r.b.slice(2) + '  ' + (r.top.startsWith('@') ? '' : r.top + '　') + r.bottom,
        };
  const v = l
    ? { question: l.task, answer: l.expected, hint: l.strategy, talk: l.prompt, visual: '' }
    : r.n === g.n
      ? g
      : current;
  const general = v === current && r.n !== 95;
  const figure = v.visual && svgWrap(studyVisual(v.visual, 540, 195), 0, 0, 540, 195);
  const title = 'B' + r.ch + '　' + u.math + '　·　' + r.n + '쪽';
  const step = ['생각해 봐요', general ? '첫 번째 대사' : '힌트', general ? '이야기 속 단서' : '풀이와 정답'][
    phase
  ];
  const sub = l ? l.period + '차시 · ' + l.concept : r.n === g.n ? '추천 문제' : '지금 장면';
  return (
    '<div class="boardHead"><strong>' +
    esc(title) +
    '</strong><span>' +
    esc(sub) +
    '</span></div>' +
    '<div class="boardGrid"><div class="sceneHolder">' +
    svgWrap(heroArt(r, 0, 0, 740, 375), 0, 0, 740, 375) +
    (figure ? '<div class="boardPic">' + figure + '</div>' : '') +
    '</div><div class="boardText"><h2>' +
    richText(v.question) +
    '</h2><div class="phase phase' +
    phase +
    '" aria-live="polite"><b>' +
    step +
    '</b><p>' +
    richText([v.talk, v.hint, v.answer][phase]) +
    '</p></div></div></div>' +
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
  function choose(tool) {
    inkTool = tool;
    canvas.style.pointerEvents = tool === 'off' ? 'none' : 'auto';
    for (const id of ['pen', 'highlighter']) $(id).setAttribute('aria-pressed', id === tool);
  }
  for (const id of ['pen', 'highlighter']) listen(id, () => choose(inkTool === id ? 'off' : id));
  choose(inkTool);
  function paint() {
    let { width: w, height: h } = canvas;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const entry of ink) {
      const hi = entry.kind === 'highlighter';
      ctx.strokeStyle = hi ? 'rgba(255,195,0,.43)' : '#df2246';
      ctx.lineWidth = Math.max(2, w / 310) * (hi ? 5 : 1);
      ctx.beginPath();
      entry.points.forEach(([x, y], j) => (j ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h)));
      if (entry.points.length === 1) ctx.lineTo(entry.points[0][0] * w + 0.1, entry.points[0][1] * h);
      ctx.stroke();
    }
    $('undoInk').disabled = $('clearInk').disabled = !ink.length;
  }
  function resizeBoard() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(b.clientWidth * ratio);
    canvas.height = Math.round(b.clientHeight * ratio);
    paint();
  }
  inkObserver?.disconnect();
  inkObserver = new ResizeObserver(resizeBoard);
  inkObserver.observe(b);
  resizeBoard();
  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    open = { kind: inkTool, points: [point(e)] };
    ink.push(open);
    paint();
  };
  canvas.onpointermove = (e) => {
    if (open && e.isPrimary) {
      open.points.push(point(e));
      paint();
    }
  };
  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      () => {
        open = null;
      };
  listen('undoInk', () => {
    ink.pop();
    paint();
  });
  listen('clearInk', () => {
    ink = [];
    paint();
  });
}
