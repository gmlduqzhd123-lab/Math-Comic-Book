// 미제출 풀이와 개념 연습은 미션 성취와 따로 기록한다. 4.0의 열쇠와 별 기록은 그대로 쓴다.
const studyKey = 'underground-school-v5/';
const volatileStudy = new Map();
function getStudy(k) {
  const key = studyKey + k;
  if (volatileStudy.has(key)) return volatileStudy.get(key);
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
function setStudy(k, value) {
  const key = studyKey + k;
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    volatileStudy.delete(key);
  } catch {
    durable = false;
    volatileStudy.set(key, value);
  }
}
const levels5 = ['기초', '기본', '도전'];
const missionKeys = () => guides.flatMap((g, i) => levels5.map((_, l) => keyOf(i + 1, l)));
const fullAdventure = () => missionKeys().every((k) => won.has(k));
function savedWork(c, l) {
  const k = keyOf(c, l),
    d = getStudy('draft/' + k);
  if (won.has(k) && !d?.retry) return null;
  return d && d.c === c && d.l === l && Array.isArray(d.events) ? d : null;
}
function drafts() {
  return guides
    .flatMap((_, i) => levels5.map((_, l) => savedWork(i + 1, l)))
    .filter((d) => d && !won.has(keyOf(d.c, d.l)))
    .sort((a, b) => b.time - a.time);
}
function readingPlace() {
  return {
    pos,
    anchor: capturePlace(),
    y: $('tray').scrollTop,
    x: $('tray').scrollLeft,
    mode: mode2,
    width: innerWidth,
    height: innerHeight,
  };
}
let saveOpenQuest = null,
  returnToReader = null;
function keepWork() {
  if ($('lab')?.open) saveOpenQuest?.();
}
function leaveQuest() {
  keepWork();
  saveOpenQuest = null;
}
function closeTask() {
  const dest = returnToReader;
  returnToReader = null;
  leaveQuest();
  $('lab').close();
  if (!dest || !Number.isInteger(dest.pos) || dest.pos < 0 || dest.pos > 247) return;
  jump(dest.pos, false);
  if (dest.mode === mode2) fit2(dest.anchor);
  if (!dest.anchor && dest.mode === mode2 && dest.width === innerWidth && dest.height === innerHeight)
    $('tray').scrollTo(+dest.x || 0, +dest.y || 0);
  remember();
  tell(bodyPage(dest.pos) ? '읽던 ' + (dest.pos - 3) + '쪽으로 돌아왔어요.' : '읽던 곳으로 돌아왔어요.');
}
function exitToPage(i) {
  returnToReader = null;
  leaveQuest();
  $('lab').close();
  jump(i, false);
}
window.addEventListener('pagehide', keepWork);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) keepWork();
});

function conceptResults() {
  return reviewCards.flatMap((rows, i) =>
    rows.map(([title, n, q, opts, correct], j) => {
      const pick = getStudy('concept/' + (i + 1) + '-' + j);
      return { c: i + 1, j, title, n, pick, correct, answered: Number.isInteger(pick) && !!opts[pick] };
    }),
  );
}
function conceptBook() {
  const scores = conceptResults(),
    seen = scores.filter((x) => x.answered),
    missed = seen.filter((x) => x.pick !== x.correct);
  return (
    '<h3>개념 연습장</h3><p>맞힌 문제 ' +
    (seen.length - missed.length) +
    ' / ' +
    scores.length +
    '개 · 다시 생각할 문제 ' +
    missed.length +
    '개</p><div class="studyList">' +
    missed
      .map(
        ({ c, j, title }) =>
          '<button data-retry-card="' + c + '-' + j + '">B' + c + ' · ' + esc(title) + ' ›</button>',
      )
      .join('') +
    '</div>'
  );
}
function studyShelf() {
  const work = drafts();
  const finished = missionKeys().filter((k) => won.has(k) && !errors.has(k));
  return (
    '<div class="studyList">' +
    (fullAdventure() ? '<button id="showEnding" class="action">✦ 미션 결과와 완주 인증서</button>' : '') +
    (work.length
      ? '<h3>풀던 미션</h3><div class="savedMissions">' +
        work
          .map(
            (d) =>
              '<button data-continue="' +
              keyOf(d.c, d.l) +
              '">B' +
              d.c +
              ' ' +
              levels5[d.l] +
              ' 이어 풀기</button>',
          )
          .join('') +
        '</div>'
      : '') +
    (finished.length
      ? '<details class="retryList"><summary>완료한 미션 · 다시 도전 (' +
        finished.length +
        ')</summary><div class="savedMissions">' +
        finished
          .map((k) => {
            const [c, l] = k.split('-').map(Number);
            return (
              '<button data-retry="' +
              k +
              '">B' +
              c +
              ' ' +
              levels5[l] +
              (latestTask(k) ? ' · ' + helpNames[latestTask(k).help] : '') +
              (savedWork(c, l) ? ' 재도전 계속' : ' 다시 도전') +
              '</button>'
            );
          })
          .join('') +
        '</div></details>'
      : '') +
    '</div>'
  );
}
function retryConcept(key) {
  const [c, j] = key.split('-').map(Number);
  openReview(c);
  const el = document.querySelector('#concepts [data-card="' + j + '"]');
  el?.focus({ preventScroll: true });
  el?.closest('section').scrollIntoView({ block: 'center' });
}
function reviewShelf(el) {
  const t = el?.dataset;
  if (!t) return false;
  if (t.continue || t.retry) {
    const [c, l] = (t.continue || t.retry).split('-').map(Number);
    openQuest(c, l);
  } else if (t.retryCard) retryConcept(t.retryCard);
  else if (el.id === 'showEnding') journey();
  else return false;
  return true;
}

function journey() {
  const completed = fullAdventure(),
    left = missionKeys().filter((k) => !won.has(k));
  const unread = pages.find((p) => !read.has(p.n + 3)),
    missing = conceptResults().filter((d) => d.answered && d.pick !== d.correct);
  const review = missionKeys().filter((k) => errors.has(k));
  const first = left[0];
  const hero = completed ? pic('Detail3', 14, 0, 0, 230, 230) : pic('Detail1', 3, 0, 0, 230, 230);
  const floorCount = new Set([...won].map((k) => k.split('-')[0])).size;
  openLab(
    completed ? '12층 모험의 끝' : '나의 탐험 기록',
    '<section class="finishHero"><div>' +
      svgWrap(hero, 0, 0, 230, 230) +
      '</div>' +
      '<div><small>짝이의 축제 방송</small><h3>' +
      (completed ? '열두 층을 다 열었어!' : '마지막 층에 도착했어!') +
      '</h3><p>' +
      (completed
        ? '“내 짝을 찾은 건 네가 한 문제씩 풀어 준 덕분이야. 오늘 축제의 주인공은 너야!”'
        : '“아직 풀지 않은 미션이 ' + left.length + '개야. 함께 남은 열쇠를 찾아볼까?”') +
      '</p></div></section>' +
      '<div class="scoreRibbon">' +
      [
        ['미션', won.size, 36],
        ['열쇠', floorCount, 12],
        ['숨은 별', found.size, 12],
        ['읽은 쪽', read.size, 240],
      ]
        .map(
          ([title, a, b]) => '<div>' + title + '<strong>' + a + '<small> / ' + b + '</small></strong></div>',
        )
        .join('') +
      '</div>' +
      (completed
        ? '<button class="action fullRow" id="getDiploma">✦ 수학 탐험가 완주 인증서</button>'
        : '<button class="action fullRow" id="continueJourney">남은 미션 풀기 · B' +
          first.split('-')[0] +
          ' ' +
          levels5[+first.split('-')[1]] +
          '</button>') +
      '<div class="flex"><button id="nextRead">' +
      (unread ? '안 읽은 ' + unread.n + '쪽부터' : '마지막 장면 보기') +
      '</button><button id="againOne">첫 미션 다시 풀기</button></div>' +
      '<h3>오답 노트</h3><div class="studyList">' +
      (review
        .map((k) => {
          const [c, l] = k.split('-');
          return (
            '<button data-replay="' +
            k +
            '">B' +
            c +
            ' ' +
            levels5[l] +
            ' · ' +
            esc(units[c - 1].math) +
            ' ›</button>'
          );
        })
        .join('') +
        missing
          .map(
            ({ c, j, title }) =>
              '<button data-retry-card="' + c + '-' + j + '">B' + c + ' ' + esc(title) + ' ›</button>',
          )
          .join('') || '<p>다시 풀 문제는 모두 해결했어!</p>') +
      '</div>' +
      '<h3>단원별 기록</h3><p class="smallNote">미션을 모두 맞혀도 읽은 쪽과 숨은 별은 따로 기록해요.</p>' +
      units
        .map((u, i) => {
          const c = i + 1,
            solved = levels5.filter((_, l) => won.has(keyOf(c, l))).length;
          const seen = pages.filter((r) => r.ch === c && read.has(r.n + 3)).length;
          return (
            '<div class="unitResult"><b>B' +
            c +
            '</b><span>' +
            esc(u.math) +
            '</span><small>미션 ' +
            solved +
            '/3 · 읽기 ' +
            seen +
            '/20</small></div>'
          );
        })
        .join('') +
      '<button class="fullRow" id="finishBag">내 수집함</button>',
  );
  $('labBody').onclick = (e) => {
    const el = e.target.closest('button');
    if (!el || reviewShelf(el)) return;
    const k = el.dataset.replay || (el.id === 'continueJourney' ? first : null);
    if (k) return openQuest(...k.split('-').map(Number));
    if (el.id === 'getDiploma') return certificate();
    if (el.id === 'nextRead') return exitToPage((unread?.n || 240) + 3);
    if (el.id === 'againOne') return openQuest(1, 0);
    if (el.id === 'finishBag') bag();
  };
  $('labTitle').setAttribute('tabindex', '-1');
  $('labTitle').focus({ preventScroll: true });
}
function certificate() {
  if (!fullAdventure()) return journey();
  openLab(
    '수학 탐험가 완주 인증서',
    '<label class="certInput">별명 <input id="nick" maxlength="12" autocomplete="off" placeholder="선택 사항"></label>' +
      '<small class="smallNote">별명은 이 화면과 저장하는 그림에만 들어가요.</small>' +
      '<canvas role="img" aria-label="초등 수학 5학년 12단원 36개 미션 완주 인증서" width="1500" height="1100" id="diploma"></canvas>' +
      '<div class="flex"><button id="finishBack">결과로 돌아가기</button><button class="action" id="saveDiploma">인증서 저장</button></div><p id="certStatus" role="status"></p>',
  );
  const canvas = $('diploma'),
    ctx = canvas.getContext('2d'),
    name = $('nick');
  const violet = '#311e5c',
    gold = '#f6c443',
    date = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
  function paint() {
    const bar = (x, y, w, h, fill) => {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w, h);
    };
    const text = (t, x, y, z, color, f = 'Jua') => {
      ctx.font = z + 'px ' + f + ',sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = color;
      ctx.fillText(t, x, y, 1220);
    };
    const token = (x, y, r, c) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (Math.PI * i) / 5 - Math.PI / 2,
          b = i % 2 ? r * 0.49 : r;
        ctx.lineTo(x + Math.cos(a) * b, y + Math.sin(a) * b);
      }
      ctx.closePath();
      ctx.fillStyle = c;
      ctx.fill();
    };
    bar(0, 0, 1500, 1100, violet);
    bar(32, 32, 1436, 1036, gold);
    bar(38, 38, 1424, 1024, violet);
    bar(56, 56, 1388, 988, '#fff9e8');
    bar(56, 56, 1388, 118, violet);
    text('우리 학교 지하에 12층이 있다고?!     ·     초등 수학 5', 750, 131, 44, '#fff9df');
    for (const x of [135, 1365]) for (const y of [113, 968]) token(x, y, 34, gold);
    for (let i = 0; i < 12; i++) token(244 + 92 * i, 247, 26, i % 2 ? '#ef9241' : gold);
    text('수학 탐험가 완주 인증서', 750, 414, 107, violet, 'Black');
    const student = name.value.trim() || '우리 반 수학 탐험가';
    text(student, 750, 567, 83, '#155b69');
    bar(322, 596, 856, 4, gold);
    text('지하 12층을 누비며 수학 미션 36개를 모두 해결했어요.', 750, 704, 49, violet);
    text('꼼꼼히 생각하고 끝까지 도전한 탐험가에게 이 인증서를 드립니다.', 750, 778, 43, violet);
    text('발급일  ' + date, 750, 882, 39, '#6c557b');
    text('짝이와 별이  ·  지하 12층 탐험대', 750, 969, 46, violet);
  }
  name.oninput = paint;
  paint();
  listen('finishBack', journey);
  listen('saveDiploma', () => {
    const link = document.createElement('a');
    link.download = '수학탐험가_완주인증서.png';
    link.href = canvas.toDataURL('image/png');
    document.body.append(link);
    link.click();
    link.remove();
    $('certStatus').textContent = '저장한 파일은 브라우저 다운로드에서 확인해요.';
  });
}
