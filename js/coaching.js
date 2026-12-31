// 같은 개념을 다른 수로 한 번 더 풀어 본다. 확인 문제는 열쇠 수에 더하지 않는다.
const followups = [
  ['한 판에 5개씩 3판이면 몇 개일까?',15,'5 × 3을 계산해 봐.'],
  ['진열대에 7개, 새로 온 네 판에 3개씩 있어. 한데 모으면 몇 개일까?',19,'새로 온 것만 3 × 4로 세자.'],
  ['처음 8개에 4개씩 세 판을 더해 2개를 먹었어. 3명이 나누면 한 명당 몇 개일까?',6,'(8 + 4 × 3 − 2) ÷ 3을 계산해 봐.'],
  ['5초마다 종이 울려. 출발한 뒤 네 번째 종은 몇 초 뒤에 울릴까?',20,'5의 배수를 세어 봐.'],
  ['6초와 9초마다 울리는 두 종이 함께 울렸어. 몇 초 뒤 처음 다시 만날까?',18,'6과 9의 양의 공배수 중 가장 작은 수를 찾아.'],
  ['4분과 10분 간격인 두 신호가 지금 겹쳤어. 이후 65분 동안 몇 번 더 겹칠까?',3,'20분마다 만나. 지금은 세지 않아.'],
  ['한 번에 4명씩 나오면 세 번에 몇 명일까?',12,'4를 세 번 더해.'],
  ['버튼을 누를 때마다 5개씩 나와. 여섯 번 누르면 몇 개일까?',30,'누른 횟수에 5를 곱해.'],
  ['한 명당 표 2장과 전체 여분 3장을 마련했어. 모두 21장이면 몇 명일까?',9,'여분을 먼저 빼고 2로 나눠.'],
  ['피자를 8칸으로 나누면 3/4판은 몇 칸일까?',6,'한 조각을 두 칸으로 나누어 봐.'],
  ['1/6판과 1/9판을 모두 온전한 칸으로 나타낼 최소 칸 수는?',18,'6과 9의 최소공배수를 구해.'],
  ['3/4판과 2/3판은 한 판을 12칸으로 나눴을 때 몇 칸 차이일까?',1,'9칸과 8칸을 비교해.'],
  ['한 컵이 15칸이면 2/5컵은 몇 칸일까?',6,'15칸을 다섯 묶음으로 나누어 두 묶음을 세어 봐.'],
  ['1/2컵과 1/3컵을 더하면 한 컵이 12칸일 때 몇 칸일까?',10,'6칸과 4칸을 합쳐.'],
  ['2와 1/2컵에서 3/4컵을 덜었어. 한 컵이 12칸이면 몇 칸이 남을까?',21,'30칸에서 9칸을 덜어.'],
  ['가로 7 m, 세로 4 m인 직사각형의 둘레는 몇 m일까?',22,'두 변의 길이의 합을 두 배 해.'],
  ['밑변이 12 m, 수직 높이가 5 m인 삼각형의 넓이는 몇 m²일까?',30,'밑변과 높이의 곱을 2로 나눠.'],
  ['9 m × 6 m인 땅에서 밑변 6 m, 높이 4 m인 삼각형을 빼면 몇 m²일까?',42,'54에서 삼각형의 넓이를 빼.'],
  ['145 cm 이상이 기준이야. 144와 145 중 통과하는 키는 몇 cm일까?',145,'이상에는 기준도 들어가.'],
  ['120 cm 이상 140 cm 미만인 키는 119, 120, 133, 139, 140 cm 중 몇 명일까?',3,'120은 포함하고 140은 빼.'],
  ['십의 자리까지 반올림하면 90이 되는 가장 작은 자연수는?',85,'80과 90의 한가운데인 수를 살펴봐.'],
  ['30알 중 2/5를 심으면 몇 알일까?',12,'30을 5로 나눠 두 묶음을 구해.'],
  ['18칸 중 2/3가 파랗고 그중 1/2이 빛나. 빛나는 칸은 몇 칸일까?',6,'파란 12칸의 절반을 찾아.'],
  ['30명 중 4/5가 회원이고 그중 3/4이 왔어. 몇 명이 왔을까?',18,'회원 24명의 3/4을 구해.'],
  ['거울 축에서 왼쪽 5칸에 있는 점의 짝은 오른쪽 몇 칸일까?',5,'대응하는 두 점은 축에서 거리가 같아.'],
  ['왼쪽 손끝은 축에서 2칸, 오른쪽은 6칸이야. 오른쪽을 축 쪽으로 몇 칸 옮길까?',4,'두 거리의 차를 구해.'],
  ['중심보다 왼쪽 3칸, 아래 4칸인 점을 반 바퀴 돌리면 원래 점에서 몇 칸 위일까?',8,'아래 4칸에서 위 4칸으로 가.'],
  ['0.7 m씩 4개의 끈을 이으면 몇 m일까?',2.8,'7 × 4에서 소수점을 한 자리 옮겨.'],
  ['물 0.14 L의 절반은 몇 L일까?',0.07,'100분의 14를 둘로 나눠.'],
  ['가로 1.5 m, 세로 0.24 m인 직사각형의 넓이는 몇 m²일까?',0.36,'15 × 24의 결과에서 소수점을 왼쪽으로 세 자리 옮겨.'],
  ['정육면체의 꼭짓점은 몇 개일까?',8,'윗면과 아랫면의 꼭짓점을 모두 세어.'],
  ['정육면체를 접었을 때 한 꼭짓점에 모이는 면은 몇 개일까?',3,'상자 한 귀퉁이에서 만나는 면을 짚어 봐.'],
  ['가로 6 cm, 세로 3 cm, 높이 4 cm인 직육면체의 모서리 길이의 합은 몇 cm일까?',52,'각 길이가 네 번씩 나타나.'],
  ['별이 2개, 7개, 4개, 1개면 모두 몇 개일까?',14,'접시마다 있는 별을 더해.'],
  ['6개, 3개, 2개, 5개인 네 접시의 평균은 몇 개일까?',4,'전체를 네 접시에 똑같이 나눠.'],
  ['2개, 6개, 1개, 3개인 네 접시의 평균을 5개로 만들려면 몇 개를 더 넣을까?',8,'목표 합계에서 현재 합계를 빼.']
];
const helpNames = ['스스로 해결','힌트 활용','풀이 참고'];
const missionTag = key => 'B' + key.split('-')[0] + ' ' + levels5[+key.split('-')[1]];
const historyOf = k => getStudy('log/'+k) || [];
function addAttempt(k,ok,help,check=false) {
  const rows = [...historyOf(k),{ok,help,check}].slice(-20);
  setStudy('log/'+k,rows);
}
function latestTask(k) {
  return historyOf(k).filter(row=>!row.check).at(-1);
}
function coachingSummary() {
  const keys = missionKeys();
  const recent = getStudy('recentTries') || [];
  const stats = helpNames.map((label,i)=>label+' '+keys.filter(k=>{
    const last=latestTask(k);
    return last?.ok && last.help===i;
  }).length);
  const weak = keys.filter(k=>errors.has(k));
  const assisted = keys.filter(k=>{
    const row=historyOf(k).at(-1);
    return !errors.has(k) && row && (row.check ? !row.ok : row.help>0);
  });
  if (!weak.length && !recent.length && !assisted.length) return '';
  const picks = [...weak,...assisted].slice(0,3);
  return '<section class="coachBox"><h3>나의 미션 기록</h3>' +
    (recent.length ? '<b>최근 '+recent.length+'번 정답률 '+Math.round(recent.filter(Boolean).length*100/recent.length)+'%</b>' : '') +
    '<p>'+stats.join(' · ')+'</p><small>7.0에서 마지막으로 맞힌 방식이에요. 확인 문제는 정답률에서 빼요.</small>' +
    (picks.length?'<h4>오늘의 복습 추천</h4><div class="flex">'+picks.map(k=>
      '<button '+(errors.has(k)?'data-try':'data-check')+'="'+k+'">'+missionTag(k)+(errors.has(k)?' 다시 풀기':' 새 문제')+'</button>'
    ).join('')+'</div>':'<p>복습을 마쳤어요. 다른 층에도 도전해 봐!</p>')+'</section>';
}
function newExample(k) {
  const [c,l]=k.split('-').map(Number);
  const [question,ans,hint]=followups[(c-1)*3+l];
  openLab(missionTag(k)+' · 확인 문제',
    '<p>다른 수로 한 번 더 풀어 봐요. 열쇠는 그대로예요.</p><h3>'+esc(question)+'</h3>'+
    '<form id="checkForm" class="flex"><input inputmode="decimal" aria-label="확인 문제 답" maxlength="14" placeholder="숫자만" id="checkValue" required><button class="action">확인</button></form>'+
    '<p id="checkResult" role="status"></p><button id="backBag">수집함으로</button>');
  $('backBag').onclick=bag;
  $('checkForm').onsubmit=e=>{
    e.preventDefault();
    const v=$('checkValue').value.trim();
    if (canonicalDecimal(v)===null) return $('checkResult').textContent='숫자만 적어 줘.';
    const ok=sameDecimal(v,String(ans));
    addAttempt(k,ok,0,true);
    $('checkResult').textContent=ok?'맞았어! 확인 문제까지 해결했어.':'다시 생각해 봐. '+hint;
    if (ok) $('checkForm').hidden=true;
  };
}
