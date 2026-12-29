// 단원·난이도별로 읽을 곳을 지정한다. 숫자가 다른 예시는 해당 계산의 원리를 보여 준다.
const links4 = [
  [
    [7, 8],
    [7, 9],
    [15, 18],
  ],
  [
    [22, 24],
    [23, 25],
    [35, 37],
  ],
  [
    [42, 43],
    [43, 44],
    [48, 50],
  ],
  [
    [62, 64],
    [69, 71],
    [72, 72],
  ],
  [
    [83, 85],
    [84, 86],
    [93, 94],
  ],
  [
    [102, 104],
    [112, 112],
    [116, 116],
  ],
  [
    [121, 122],
    [123, 124],
    [135, 136],
  ],
  [
    [146, 146],
    [149, 150],
    [155, 156],
  ],
  [
    [169, 170],
    [177, 178],
    [173, 175],
  ],
  [
    [182, 183],
    [189, 190],
    [191, 192],
  ],
  [
    [205, 206],
    [213, 215],
    [211, 211],
  ],
  [
    [225, 225],
    [225, 226],
    [226, 227],
  ],
];
const storyPrize = [
  '삑! 도윤이가 계산 순서대로 버튼을 누르자 떡꼬치 기계가 멈췄어.',
  '두 신호가 딱 겹쳤어! 도윤이가 색종이 더미에서 고개를 쏙 내밀었어.',
  '하린이가 밸브를 잠갔어! 마지막 종이배가 도윤이 코앞에 멈췄어.',
  '두 왕국을 잇는 치즈 다리가 완성됐어!',
  '준호가 큰 병을 받아 냈어. 한 컵을 채우고 남은 물약까지 무사히 담았지!',
  '의자가 줄 맞춰 날아왔어. 구슬 친구 서른 명이 모두 앉을 수 있겠어!',
  '놀이공원에 불이 켜졌어. 서아가 빛나는 씨앗 옆에서 작은 재채기 소리를 들었어!',
  '잎맥에 불이 들어왔어! 하린이가 이슬 사이로 이어진 길을 찾았어.',
  '사진관이 돌아왔어! 하린이가 받은 사진 속 양말에 별이 달려 있어.',
  '준호가 전지판을 연결했어. 장치가 돌아가자 도윤이가 쑥쑥 작아져!',
  '마주 보는 면을 맞추자 상자가 활짝 열렸어. 탈출 성공!',
  '준호의 목소리가 운동장에 울려 퍼져. “번개 무늬 운동화 주인을 찾습니다!”',
];
const questSlot = 'underground-school-v4:pending';
let draft = null;
function readDraft() {
  try {
    const d = JSON.parse(sessionStorage.getItem(questSlot));
    if (
      d &&
      Number.isInteger(d.c) &&
      Number.isInteger(d.l) &&
      links4[d.c - 1]?.[d.l] &&
      Array.isArray(d.events) &&
      (!won.has(keyOf(d.c, d.l)) || d.retry)
    )
      draft = savedWork(d.c,d.l) || d;
  } catch {}
}
function rememberDraft(data) {
  draft = data;
  try {
    if (data) sessionStorage.setItem(questSlot, JSON.stringify(data));
    else sessionStorage.removeItem(questSlot);
  } catch {}
  displayDraft();
}
function displayDraft() {
  const visible = !!draft && (!won.has(keyOf(draft.c,draft.l)) || draft.retry) && !teacher && !questionMode;
  document.body.classList.toggle('hasDraft', visible);
  $('backMission').hidden = !visible;
  if (visible) {
    $('resumeQuest').textContent = draft.retry ? '↩ 재도전 계속' : '↩ 풀던 미션으로';
    const span = links4[draft.c - 1][draft.l];
    $('draftLabel').textContent =
      'B' + draft.c + ' ' + ['기초', '기본', '도전'][draft.l] + ' · ' + rangeName(span);
    $('dismissDraft').onclick = () => {
      const d=savedWork(draft.c,draft.l);
      if(d)setStudy('draft/'+keyOf(d.c,d.l),{...d,reference:false});
      rememberDraft(null);
      if (mode2 === 'scroll') fit2(lastAnchor);
    };
    $('resumeQuest').onclick = () => openQuest(draft.c, draft.l, draft);
  }
}
function rangeName(pair) {
  return pair[0] + (pair[0] === pair[1] ? '' : '~' + pair[1]) + '쪽';
}
function bindTools(log) {
  const target = $('practice');
  target.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.id === 'actRestart') {
        log.length = 0;
        return;
      }
      const index = [...target.querySelectorAll('button')].indexOf(b);
      if (index >= 0) log.push(index);
    },
    true,
  );
  target.addEventListener(
    'input',
    (e) => {
      if (e.target.id !== 'slider') return;
      if (typeof log.at(-1) === 'string') log.pop();
      log.push(e.target.value);
    },
    true,
  );
}
function showReward(c) {
  const b = $('rewardReveal');
  if (!b) return;
  const scene = $('rewardScene');
  if (!scene.hidden) {
    scene.hidden = true;
    b.setAttribute('aria-expanded', 'false');
    return;
  }
  scene.innerHTML =
    svgWrap(reaction(c, 0, 0, 530, 265), 0, 0, 530, 265) + '<p>' + esc(storyPrize[c - 1]) + '</p>';
  scene.hidden = false;
  b.setAttribute('aria-expanded', 'true');
  scene.scrollIntoView({ block: 'nearest' });
}
function canonicalDecimal(value) {
  const raw = String(value).trim();
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(raw)) return null;
  let [whole, part = ''] = raw.split('.');
  whole = whole.replace(/^0+/, '') || '0';
  part = part.replace(/0+$/, '');
  return whole + (part ? '.' + part : '');
}
function sameDecimal(value, answer) {
  const left = canonicalDecimal(value);
  return left !== null && left === canonicalDecimal(answer);
}
