// 수업 화면과 학생 링크가 같은 도형과 조작 도구를 쓴다. 길이 표시는 문제 조건이다.
function lessonModel(key) {
  const navy='#292348',blue='#85c8fa',mint='#65dac7',rose='#ffabb3',lemon='#ffdb79';
  const text=(s,x,y,size=25)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-family="Jua, sans-serif" text-anchor="middle" fill="'+navy+'">'+esc(String(s))+'</text>';
  const poly=(points,color=mint)=>'<polygon points="'+points+'" fill="'+color+'" stroke="'+navy+'" stroke-width="3" stroke-linejoin="round"/>';
  const box=(x,y,w,h,c)=>rect(x,y,w,h,c,5,navy,2.5);
  const dash=(x,y,u,v)=>line(x,y,u,v,'#a32659',3,'7 5');
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const chip=(s,x,y,w,c,z=26)=>box(x,y,w,58,c)+text(s,x+w/2,y+38,z);
  function cards(labels){
    const w=476/labels.length;
    return labels.map((s,i)=>chip(s,34+w*i,48,w-8,[blue,lemon,mint,rose][i],Math.min(29,(w-15)/Math.max(1,s.length*.84)))).join('');
  }
  const pair=(heading,a,b)=>text(heading,270,36,26)+chip(a,28,73,484,'#e3f3ff',26)+chip(b,28,160,484,'#fff0c8',26);
  const table=(a,b)=>{
    const w=492/a.length;
    return [a,b].map((row,j)=>row.map((s,i)=>chip(s,24+i*w,60+j*66,w-5,i===0?lemon:j?mint:blue,Math.min(26,(w-12)/Math.max(1,s.length*.82)))).join('')).join('');
  };
  const dots=(n,y,c,cols=12)=>repeat(n,i=>'<circle cx="'+(270+((i%cols)-(cols-1)/2)*Math.min(40,465/cols))+'" cy="'+(y+Math.floor(i/cols)*39)+'" r="14" fill="'+c+'" stroke="'+navy+'" stroke-width="2"/>');
  function numberline(min,max,x) {
    return line(46,141,494,141,navy,4)+[min,x,max].map((t,i)=>{
      const u=46+448*(t-min)/(max-min);
      return line(u,128,u,156,navy,3)+text(t,u,i===1?98:193,28);
    }).join('');
  }
  const pairs={
    '11-02':['괄호가 정하는 묶음','18 − 7 + 3','18 − (7 + 3)'],
    '11-03':['24 ÷ 4 × 2','24 ÷ 4 = □','□ × 2 = ?'],
    '11-04':['낱장과 봉지','낱장 5장  ＋  4장씩 3봉지','사용한 2장을 빼기'],
    '11-05':['사탕 나누기','18개 ÷ 3명 = □개','12 + □ − 4'],
    '11-06':['계산 순서 찾기','30 − (2 + 4) × 3 + 8 ÷ 2','30 − □ × 3 + △'],
    '11-07':['안내장 수 세기','6장씩 4묶음  ＋  낱장 9장','나누어 준 5장 빼기'],
    '11-08':['괄호의 위치','(8 + 4) × 2','8 + (4 × 2)'],
    '11-09':['두 계산을 비교해 보기','40 − (12 ÷ 3) × 2','40 − 12 ÷ (3 × 2)'],
    '12-05':['같은 길이의 끈으로 자르기','24 cm = □ cm × ?조각','36 cm = □ cm × ?조각'],
    '12-10':['곱셈과 나눗셈','4 × 7 = 28','28 ÷ 4 = □     28 ÷ 7 = △'],
    '14-07':['100칸 눈금으로 비교하기','3/5 = □/100','0.58 = △/100'],
    '16-06':['1 m × 1 m 정사각형','가로 100 cm  ×  세로 100 cm','1 cm² 타일 □개'],
    '16-07':['매트 두 장','1 m² = 100 cm × 100 cm','2 m² = □ cm² × 2'],
    '16-09':['같은 평행사변형의 두 밑변','6 cm × 4 cm','8 cm × □ cm'],
    '17-04':['넓이가 같은 두 쉼터','□ m × △ m = 48 m²','(□ + △) × 2 = 둘레'],
    '21-08':['한 칸에 10명','43 = 10 × □ + △','가득 찬 칸과 남은 사람이 탈 칸'],
    '22-03':['리본 세 가닥','1과 1/4 m  ×  3','□/4 m  ×  3'],
    '22-05':['8 m의 1과 3/4배','8 m의 1배','8 m의 3/4배'],
    '22-08':['가분수로 바꾸기','1과 1/2  ×  1과 1/3','□/2  ×  △/3'],
    '24-05':['40의 1.25배','40 × 1   +   40 × 0.25','40  +  □'],
    '24-07':['0.08의 반','8/100 × 1/2','□/100'],
    '24-08':['곱의 크기 되돌리기','32 × 15 = 480','3.2 × 0.15 = 480 ÷ □'],
    '24-09':['한 바퀴와 반 바퀴','0.35 km × 2','0.35 km × 0.5'],
    '24-11':['어림으로 오류 찾기','0.7 × 0.08 = 0.56일까?','0.08보다 클까, 작을까?'],
    '26-09':['다른 자료도 만들어 보기','(□ + △ + ○) ÷ 3 = 7','□ + △ + ○ = ?'],
    '27-03':['장식 무게 더하기','296 g + 0.25 g × 12','합계와 300 g 비교하기']
  };
  const tables={
    '12-06':[['첫 종','4분','8분','?','16분'],['둘째 종','6분','?','18분','?']],
    '12-07':[['행사 가','6일','12일','18일','?'],['행사 나','8일','16일','?','32일']],
    '12-09':[['말 가','3','6','9','…'],['말 나','5','10','15','…']],
    '16-16':[['가로','1','2','3','4'],['세로','?','?','?','?']],
    '21-05':[['묶음','22','23','24'],['컵','220','230','?']],
    '21-06':[['연필','전체','한 묶음','나머지'],['자루','298','10','?']],
    '21-09':[['필요','81명','90명'],['10개씩','?묶음','?묶음']],
    '22-09':[['전체','회원','출석'],['24명','전체의 3/4','회원의 2/3']],
    '24-10':[['곱할 수','0.5','1.5','2.5'],['0.4배','?','?','?']],
    '26-07':[['눈','7','짝수','6 이하'],['가능성','?','?','?']],
    '26-08':[['30회','빨강','파랑'],['횟수','23','?']]
  };
  const drawings={
    '11-01':()=>dots(18,45,blue,9)+repeat(3,i=>chip('?',42+158*i,149,138,'#fff2cc')),
    '12-01':()=>dots(15,43,rose,5)+text('4개씩 묶기',270,208),
    '12-02':()=>dots(18,63,mint,6)+text('한 줄에 몇 개씩 놓을 수 있을까?',270,224),
    '12-04':()=>dots(12,35,rose,6)+dots(18,133,blue,6),
    '12-08':()=>dots(16,30,rose,8)+dots(24,121,blue,8),
    '14-09':()=>cards(['0.75','3/4','6/8','7/10'])+text('같은 값의 새 카드  □/12',270,185),
    '16-04':()=>repeat(5,i=>box(67+i*82,34,74,74,mint))+poly('181,140 255,140 181,214',lemon)+poly('285,140 285,214 211,214',lemon),
    '16-15':()=>box(162,102,216,144,blue)+poly('162,102 270,30 378,102',lemon)+dash(270,30,270,102)+text('2 m',336,54)+text('6 m',270,140)+text('4 m',421,187),
    '16-17':()=>poly('60,174 380,174 172,94')+dash(172,94,172,174)+text('12 cm',235,218)+text('3 cm',217,81),
    '17-02':()=>box(70,32,400,194,mint)+poly('232,224 432,224 345,74',lemon)+dash(345,74,345,224)+text('전체 48 m²',176,92)+text('4 m',332,252)+text('3 m',386,140),
    '21-01':()=>line(60,135,480,135,navy,4)+repeat(5,i=>line(60+105*i,120,60+105*i,150,navy,3)+text(i===0?75:i===4?79:'?',60+i*105,192,28)),
    '21-07':()=>numberline(400,500,449)+text('백의 자리까지 반올림',270,42),
    '21-11':()=>numberline(70,90,80)+text('80으로 반올림되는 자연수',270,42),
    '23-01':()=>poly('44,202 175,202 109,63')+text('→',270,157,42)+poly('340,202 471,202 405,63',lemon),
    '23-02':()=>box(71,42,105,175,blue)+box(289,76,175,105,lemon)+text('3 × 5',124,141)+text('5 × 3',376,139),
    '23-03':()=>poly('48,202 213,202 48,70',blue)+poly('325,202 490,202 325,70',lemon)+
      text('ㄱ',34,227)+text('ㄴ',224,227)+text('ㄷ',48,53)+text('ㄹ',311,227)+text('ㅁ',501,227)+text('ㅂ',325,53),
    '23-09':()=>line(72,62,310,202,navy,3)+line(204,214,474,54,navy,3)+
      [[72,62],[310,202],[204,214],[474,54],[191,132],[339,134]].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="10" fill="'+(i>3?'#af245b':navy)+'"/>').join('')+text('두 중점',265,88),
    '23-10':()=>box(45,55,152,152,mint)+poly('297,207 481,207 389,47.65',lemon),
    '23-11':()=>poly('94,201 350,201 438,71 182,71')+text('모서리를 따라 짝을 찾아 봐.',270,242,22),
    '24-03':()=>repeat(3,i=>chip('1.25 L',36+159*i,86,147,blue))+text('세 병의 양',270,205),
    '26-01':()=>dots(15,39,mint,5)+repeat(3,i=>chip('?',46+155*i,177,135,lemon)),
    '26-05':()=>box(125,38,290,184,'#fff2dd')+dots(8,91,'#eb5c67',4)+text('빨간 공만 있어요',270,202)
  };
  const body = pairs[key] ? pair(...pairs[key]) : tables[key] ? table(...tables[key]) : drawings[key]();
  return svgWrap(body,0,0,540,270);
}

// 실험 창은 수업 판서, 정답 공개 상태, 학생 독서 기록을 건드리지 않는다.
function attachModel() {
  const l=book.lessons.find(x=>x.id===lessonId);
  if (!l) return;
  const key=l.id.slice(3);
  const kind=key.startsWith('23-') || key==='27-02' ? '도형 움직이기'
    : /^@(bar|area|grid):/.test(l.visual) && [4,5,8].includes(l.ch) || ['14-07','14-09','22-03','22-05','22-08','22-09'].includes(key) ? '분수 조각 옮기기'
    : ['16-14','16-15','17-02'].includes(key) ? '도형 나누기' : '';
  if (!kind) return;
  const btn=document.createElement('button');
  btn.className='modelOpen';
  btn.textContent=kind;
  btn.onclick=()=>openMathDesk(l,kind);
  $('book').querySelector('.sceneHolder').append(btn);
}
function openMathDesk(l,kind) {
  const dlg=document.createElement('dialog');
  dlg.id='mathDesk';
  dlg.setAttribute('aria-labelledby','modelTitle');
  dlg.innerHTML='<div class="modelHead"><h2 id="modelTitle">'+kind+'</h2><button autofocus>닫기 ×</button></div><p>'+richText(l.task)+'</p><div id="experiment"></div><div id="modelKeys"></div><p id="modelMessage" aria-live="polite"></p>';
  document.body.append(dlg);
  dlg.querySelector('button').onclick=()=>dlg.close();
  dlg.onclose=()=>dlg.remove();
  dlg.showModal();
  if (kind.startsWith('도형 움직')) shapeLab(l.id.slice(3));
  else if (kind.startsWith('분수')) fractionLab(l);
  else areaLab(l.id.slice(3));
}
function modelControls(html,run) {
  $('modelKeys').innerHTML=html;
  $('modelKeys').onclick=e=>{
    const b=e.target.closest('[data-do]');
    if (b) run(b.dataset.do);
  };
}
function shapeLab(key) {
  const n=key==='27-02'?8:Number(key.slice(-2));
  const options = {triangle:'삼각형',square:'정사각형',rect:'직사각형',equal:'정삼각형',para:'평행사변형',points:'대응점'};
  let shape=({1:'triangle',2:'rect',3:'triangle',4:'rect',5:'points',6:'points',7:'square',8:'points',9:'points',10:'square',11:'para',12:'points'})[n];
  let turns=0,shift=0,fold='',angle=180;
  const polygon={triangle:'-84,60 84,60 -84,-60',square:'-67,67 67,67 67,-67 -67,-67',rect:'-84,50 84,50 84,-50 -84,-50',equal:'-78,45 78,45 0,-90.1',para:'-114,40 54,40 114,-40 -54,-40'};
  const svg=$('experiment');
  const btn=(key,s)=>'<button data-do="'+key+'">'+s+'</button>';
  modelControls('<select aria-label="실험 도형" id="shapePick">'+Object.entries(options).map(([k,s])=>'<option value="'+k+'">'+s+'</option>').join('')+'</select>'+
    btn('move','겹치기')+btn('turn','90° 돌리기')+btn('half','반 바퀴')+btn('y','세로축 접기')+btn('x','가로축 접기')+btn('reset','처음으로'),change);
  $('modelKeys').insertAdjacentHTML('afterend','<label id="foldScale" hidden>접는 각도 <input id="hinge" type="range" min="0" max="180" step="5" value="180"><output id="degrees"></output></label>');
  $('hinge').oninput=e=>{angle=+e.target.value;paint()};
  $('shapePick').value=shape;
  $('shapePick').onchange=e=>{shape=e.target.value;change('reset');};
  function change(act) {
    if (act==='reset') {turns=0;shift=0;fold='';}
    if (act==='move') shift=shift?0:1;
    if (act==='turn'||act==='half') {turns=(turns+(act==='turn'?1:2))%4;fold='';}
    if (act==='x'||act==='y') {fold=fold===act?'':act;turns=0;angle=180;if(fold)shift=1;}
    paint();
  }
  function paint(){
    const base=shape==='points'||n>3||shape==='equal';
    const center=base||shift?270:142;
    const mobile=base||shift?center:398;
    const degrees=turns*90;
    const points=key==='27-02'?[[-4,2]]:n===6?[[0,-2],[2,-4]]:n===9?[[-3,-2],[1,3]]:n===12?[[-2,-1]]:[[-3,n===8?-1:0]];
    const target=n===9?[[3,2],[-1,-1]]:n===12?[[2,0]]:[];
    const dot=([x,y],c)=>'<circle cx="'+(x*23)+'" cy="'+(y*23)+'" r="8" stroke="#241b4c" stroke-width="2" fill="'+c+'"/>';
    function piece(color,isBase){
      const p=polygon[shape];
      if(!p)return points.map(pt=>dot(pt,color)).join('');
      const angle=n===2&&isBase&&shape==='rect'&&!fold?90:0;
      const labels=n===3&&shape==='triangle'&&(!isBase||!shift)?(isBase?['ㄱ','ㄴ','ㄷ']:shift&&!fold&&!degrees?['ㄱ·ㄹ','ㄴ·ㅁ','ㄷ·ㅂ']:['ㄹ','ㅁ','ㅂ']).map((s,i)=>'<text x="'+[-85,85,-85][i]+'" y="'+[86,86,-70][i]+'" fill="#302348" font-size="21" text-anchor="middle">'+s+'</text>').join(''):'';
      return '<g transform="rotate('+angle+')"><polygon points="'+p+'" fill="'+color+'" fill-opacity=".55" stroke="'+(isBase?'#38529c':'#ad3924')+'" stroke-width="3"/>'+labels+
        (shape==='triangle'?'<path d="M-84 -60 V60" stroke="#14745c" stroke-width="6"/>':'')+
        (shape==='square'?dot([-67/23,-67/23],color):'')+'</g>';
    }
    let grid='';
    if(shape==='points')for(let i=-5;i<=5;i++){
      grid+=line(270+23*i,17,270+23*i,247,'#c8d3e6',1);
      grid+=line(155,132+23*i,385,132+23*i,'#c8d3e6',1);
    }
    const axes=line(mobile-119,132,mobile+119,132,fold==='x'?'#174e66':'#98a1b4',2,'5 4')+line(mobile,13,mobile,251,fold==='y'?'#174e66':'#98a1b4',2,'5 4');
    const paper=!!fold&&shape!=='points';
    $('foldScale').hidden=!paper;
    $('hinge').value=angle;
    $('degrees').textContent=angle+'°';
    const xAxis=fold==='x', c=paper?Math.cos(angle*Math.PI/180):-1;
    const clipRegion=xAxis ? rect(-140,-140,280,140) : rect(-140,-140,140,280);
    const layer=piece('#ff935e',false);
    const folding=paper ? '<defs><clipPath id="paperHalf">'+clipRegion+'</clipPath></defs><g clip-path="url(#paperHalf)">'+layer+'</g>' : layer;
    const transform='translate('+mobile+' 132) rotate('+degrees+') scale('+(fold==='y'?c:1)+' '+(xAxis?c:1)+')';
    svg.innerHTML=svgWrap(grid+axes+'<g transform="translate('+center+' 132)">'+piece('#5cafff',true)+(shape==='points'?target.map(pt=>dot(pt,'#e9e8ff')).join(''):'')+'</g><g transform="'+transform+'">'+folding+'</g><circle cx="'+mobile+'" cy="132" r="4" fill="#27133a"/>',0,0,540,265);
    const move=$('modelKeys').querySelector('[data-do=move]');
    move.hidden=base||!!fold;
    move.textContent=shift?'나란히':'겹치기';
    $('modelMessage').textContent=(fold?(fold==='y'?'세로':'가로')+'축을 따라 접은 모습':degrees+'° 회전')+' · 파란 원본과 주황색 도형을 비교해 보세요.';
  }
  paint();
}
function fractionLab(l){
  const fractions=Array.from(l.task.matchAll(/(\d+)\/(\d+)/g),m=>[+m[1],+m[2]]);
  const dens=[...new Set([...fractions.map(f=>f[1]),2,3,4,5,6,7,8,9,10,12,15,18,20,24])].filter(x=>x>=2&&x<=36);
  let d=dens[0], pieces=[];
  const svg=$('experiment');
  modelControls('<select id="sliceCount" aria-label="분모">'+dens.map(v=>'<option value="'+v+'">1/'+v+' 조각</option>').join('')+'</select><button data-do="add">한 조각 더하기</button><button data-do="pop">한 조각 빼기</button><button data-do="clear">비우기</button>',act=>{
    if(act==='clear')pieces=[];
    if(act==='pop')pieces.pop();
    if(act==='add')pieces.push(d);
    paint();
  });
  $('sliceCount').onchange=e=>{d=+e.target.value;paint();};
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  function paint(){
    let a=0,b=1;
    for(const den of pieces){
      a=a*den+b;b*=den;
      const g=gcd(a,b);a/=g;b/=g;
    }
    const msg=$('modelMessage');
    if (a>2*b) {pieces.pop();paint();msg.textContent+=' · 두 줄이 가득 차요. 먼저 한 조각을 빼세요.';return;}
    let x=0,html='';
    for(const y of [102,177]){
      html+=rect(20,y,500,60,'#f5f2fa',6,'#3c345b',2);
      for(let j=1;j<d;j++)html+=line(20+j*500/d,y,20+j*500/d,y+60,'#cec7da',1);
    }
    for(const v of pieces){
      let end=x+1/v;
      for(let j=0;j<2;j++){
        let s=Math.max(x,j),t=Math.min(end,j+1);
        if(t>s+0.00001)html+=rect(20+(s-j)*500,102+75*j,(t-s)*500,60,['#78c6fa','#66d7ba','#ffbe83'][v%3],3,'#282849',1.5);
      }
      x=end;
    }
    const piece=rect(270-250/d,18,500/d,54,'#ffd771',5,'#443370',2);
    svg.innerHTML=svgWrap(html+'<g id="dragPiece">'+piece+'</g>',0,0,540,254);
    msg.textContent='합계 '+(b===1?a:a+'/'+b)+' · 노란 조각을 아래로 옮기거나 버튼을 누르세요.';
    const source=$('dragPiece');
    let anchor;
    source.onpointerdown=e=>{anchor=[e.clientX,e.clientY];source.setPointerCapture(e.pointerId)};
    source.onpointermove=e=>{if(!anchor)return;const z=540/source.ownerSVGElement.getBoundingClientRect().width;
      source.setAttribute('transform','translate('+(e.clientX-anchor[0])*z+' '+(e.clientY-anchor[1])*z+')')};
    source.onpointerup=e=>{
      if(anchor&&e.clientY>anchor[1]+15)pieces.push(d);
      anchor=null;paint();
    };
    source.onpointercancel=()=>{anchor=null;paint()};
  }
  paint();
}
function areaLab(key) {
  const from=key==='16-14', subtract=key==='17-02';
  const a=from?6:subtract?4:6, b=from?8:subtract?8:6, h=from?5:subtract?3:2;
  let apart=false;
  modelControls('<button data-do="split">나누기</button><button data-do="sum">다시 합치기</button><button data-do="count">넓이 계산</button>',act=>{
    if(act==='count'){
      $('modelMessage').textContent=from?'6 × 5 ÷ 2 + 8 × 5 ÷ 2 = 35 m²':subtract?'48 − 4 × 3 ÷ 2 = 42 m²':'6 × 4 + 6 × 2 ÷ 2 = 30 m²';
      return;
    }
    apart=act==='split';paint();
  });
  function paint(){
    const p=(pts,c,dx=0,dy=0)=>'<polygon points="'+pts+'" fill="'+c+'" stroke="#382857" stroke-width="3" transform="translate('+dx+' '+dy+')"/>';
    const gold='#ffd479',sea='#75cecf';
    const s=apart?36:0;
    let diagram=from?p('132,56 312,56 72,206',gold,-s)+p('72,206 312,56 312,206',sea,s)
      :subtract?p('66,32 322,32 322,224 66,224',sea)+p('150,224 278,224 214,128',gold,apart?206:0)
      :p('165,120 363,120 363,252 165,252',sea)+p('165,120 363,120 264,54',gold,0,-s);
    if (subtract&&apart) diagram+=p('150,224 278,224 214,128','#fff');
    $('experiment').innerHTML=svgWrap(diagram,0,0,540,270);
    $('modelMessage').textContent=from?'삼각형 두 개의 밑변은 '+a+' m와 '+b+' m, 공통 높이는 '+h+' m예요.':
      (subtract?'전체 48 m²에서 노란 부분을 빼요.':'파란 직사각형과 노란 삼각형의 넓이를 더해요.');
  }
  paint();
}
