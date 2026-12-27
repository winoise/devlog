// Small explanatory models. Only a user's play request advances a sequence.
(() => {
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)')
  const moving = () => !prefersStill.matches && !document.documentElement.hasAttribute('data-still')
  const sequences = {
    combat: {
      title:'검으로 공격하면 어떤 순서로 처리될까?',
      steps:[
        ['공격 입력','검을 장착하면 베기 능력을 얻습니다. 약공격 입력으로 그 능력의 발동을 요청합니다.'],
        ['발동 조건','GAS가 달리기 등 발동을 막는 상태 태그를 확인합니다. 여기서는 공격 가능한 상태를 가정합니다.'],
        ['자세 재생','베기 애니메이션을 재생합니다. 전진 여부와 부위별 자세는 루트 모션과 커브로 조절합니다.'],
        ['타격 판정','이전 프레임과 현재 프레임의 칼날 사이를 검사해 맞은 대상과 부위를 구합니다.'],
        ['피해 계산','부위 배율과 피해 유형별 저항을 적용합니다. 체력이 남은 몬스터의 피격 반응으로 이어집니다.'],
        ['반응 선택','서버가 반응 프로필을 위에서부터 검사합니다. 조건이 맞는 첫 규칙에 따라 움찔하거나 물러납니다.']
      ],
      ids:['weapons','abilities','layers','combat','combat','reactions']
    },
    mine: {
      title:'지뢰 스킬의 발동 순서',
      steps:[
        ['설치','설치한 위치에 아이콘이 나타납니다. 설치자는 남은 지뢰 수와 재사용 대기 시간을 확인할 수 있습니다.'],
        ['대기','지뢰는 설치한 자리에 남아 있습니다. 아직 상대에게 스턴이나 피해를 주지 않습니다.'],
        ['발동','상대가 지뢰를 밟으면 지뢰가 튀어 오르고, 밟은 플레이어의 시야가 가려집니다.'],
        ['피격 효과','지뢰를 밟은 캐릭터는 스턴으로 움직임이 제한되고 일정 시간에 걸쳐 피해를 받습니다.']
      ]
    },
    serve: {
      title:'두 직원이 같은 진열대를 고르지 않도록',
      steps:[
        ['재고 확인','예시로 진열대 A는 비어 있고 B에는 간식이 2개 남아 있습니다. 직원은 빈자리가 많은 곳부터 확인합니다.'],
        ['A 담당','첫 직원이 A를 맡아 점유 표시를 남깁니다. 필요한 간식의 재고가 가장 많은 곳을 수급처로 고릅니다.'],
        ['B 담당','두 번째 직원은 이미 담당자가 있는 A를 건너뛰고 B를 맡습니다.'],
        ['간식 운반','두 직원이 각자 맡은 진열대로 이동합니다. 다른 직원의 이동이 끝나기 전에도 목적지를 나눌 수 있습니다.']
      ]
    },
    paths: {
      title:'두 닭이 같은 칸에 도착한다면?',
      steps:[
        ['출발','동선을 이해하기 위한 예시입니다. 두 닭이 같은 교차점을 향해 출발합니다.'],
        ['접근','두 닭 모두 교차점까지 한 칸 남았습니다. 다음 차례에 갈 칸이 겹칩니다.'],
        ['충돌','같은 순간 같은 칸으로 들어가려 합니다. 빨간 X는 두 동선이 겹친 지점입니다.'],
        ['우회','출발 전에 2번 닭의 길을 왼쪽으로 한 칸 돌립니다. 2번이 교차점에 도착할 때는 1번이 이미 지나간 뒤입니다.']
      ]
    }
  }
  const diagram = (label,markup) =>
    '<svg class="diagram" viewBox="0 0 380 178" role="img" aria-label="'+label+'">'+markup+'</svg>'
  const note = (x,y,label,fill='currentColor') =>
    '<text x="'+x+'" y="'+y+'" fill="'+fill+'" text-anchor="middle">'+label+'</text>'
  function token(x,y,n,color) {
    return '<g class="token" style="transform:translate('+x+'px,'+y+'px)"><circle r="13" fill="'+color+'" stroke="#152038" stroke-width="2"/>'+note(0,5,n,'#152038')+'</g>'
  }
  function route(key,index) {
    const mint='var(--accent)',gold='#ffc76a'
    if(key==='serve'){
      let rows=''
      for(let i=0;i<2;i++){
        const y=65+i*66
        const busy=index>i
        const hue=i?gold:mint
        rows+='<path d="M80 '+y+'H269" stroke="'+hue+'" stroke-width="3" opacity="'+(busy?1:.3)+'" stroke-dasharray="6 5"/>'+
          '<rect x="20" y="'+(y-19)+'" width="68" height="38" rx="6" fill="#344568"/>'+
          note(54,y+5,i?'재고 5':'재고 8')+
          '<rect x="266" y="'+(y-19)+'" width="100" height="38" rx="6" fill="#263754" stroke="'+(busy?hue:'#607398')+'"/>'+
          note(316,y+5,(i?'B · ':'A · ')+(busy?(i+1)+'번 담당':i?'2개':'비어 있음'),busy?hue:'currentColor')+
          token(index===3?246:busy?110:174,y,i+1,hue)
      }
      return diagram('직원별 진열대 선택 예시',note(54,25,'수급처')+note(174,25,'직원')+note(316,25,'진열대')+rows)
    }
    const detour=index===3
    const a=[74,132,190,190][index],b=[25,57,89,57][index]
    const board='<path d="M45 9H335V169H45Z M45 41H335 M45 73H335 M45 105H335 M45 137H335 M103 9V169 M161 9V169 M219 9V169 M277 9V169" stroke="#415374" fill="none"/>'
    const collision='<path d="M178 77l24 24m0-24l-24 24" stroke="#ff8187" stroke-width="7" stroke-linecap="round"/>'
    return diagram('두 닭의 교차 동선과 우회 경로',board+
      '<path d="M74 89H306" stroke="'+mint+'" stroke-width="4" fill="none"/>'+
      '<path d="'+(detour?'M190 25V57H132V153H190':'M190 25V153')+'" stroke="'+gold+'" stroke-width="4" stroke-dasharray="6 3" fill="none"/>'+
      token(a,89,1,mint)+token(detour?132:190,b,2,gold)+(index===2?collision:''))
  }
  function sequence(el,key){
    const {title,steps,ids}=sequences[key]
    const isMap=key==='serve'||key==='paths'
    el.innerHTML='<div class="lab-title"><h3>'+title+'</h3><button class="play" type="button">▶ 재생</button></div>'+
      (isMap?'<div class="map"></div><small>이해를 돕기 위해 구성한 '+(key==='serve'?'재고와 이동 경로':'이동 경로')+' 예시입니다.</small>':'')+
      '<div role="group" class="track" aria-label="단계 선택">'+steps.map(([label],i)=>
        '<button type="button"><small>0'+(i+1)+'</small>'+label+'</button>').join('')+'</div>'+
      '<div class="lab-result" aria-live="polite" aria-atomic="true"><p></p>'+(ids?'<a class="link">관련 설명 ↓</a>':'')+'</div>'
    const nodes=[...el.querySelectorAll('.track button')]
    const play=el.querySelector('.play'), output=el.querySelector('.lab-result')
    let timer=0,index=0
    function select(i){
      index=i
      nodes.forEach((btn,n)=>{
        btn.setAttribute('aria-pressed',String(i===n))
        btn.classList.toggle('complete',n<i)
      })
      output.querySelector('p').textContent=steps[i][1]
      if(ids) output.querySelector('a').href='#'+ids[i]
      if(isMap){
        const map=el.querySelector('.map')
        const old=[...map.querySelectorAll('.token')].map(n=>n.style.transform)
        map.innerHTML=route(key,i)
        if(moving()) map.querySelectorAll('.token').forEach((n,k)=>{
          if(old[k] && n.animate) n.animate([{transform:old[k]},{transform:n.style.transform}],{duration:360,easing:'ease-in-out'})
        })
      }
      if(moving() && output.animate) output.animate([{opacity:.45},{opacity:1}],{duration:180})
    }
    function stop(){
      clearInterval(timer)
      timer=0
      play.textContent=moving()?'▶ 재생':'다음 단계'
    }
    nodes.forEach((n,i)=>n.onclick=()=>{stop();select(i)})
    play.onclick=()=>{
      if(timer){stop();return}
      if(!moving()){select((index+1)%steps.length);return}
      if(index===steps.length-1) select(0)
      play.textContent='Ⅱ 정지'
      timer=setInterval(()=>{
        select(index+1)
        if(index===steps.length-1)stop()
      },2600)
    }
    document.addEventListener('visibilitychange',stop)
    window.addEventListener('pagehide',stop)
    document.querySelector('#still').addEventListener('change',stop)
    prefersStill.addEventListener?.('change',stop)
    stop()
    select(0)
  }
  function angles(el,turn){
    const title=turn?'조준과 몸의 방향 비교':'골반과 무릎 아래의 경사 비교'
    const labels=turn?['조준 방향','몸의 방향']:['골반 아래','무릎 아래']
    const start=turn?[45,0]:[10,25]
    el.innerHTML='<h3>'+title+'</h3><div class="map"></div>'+
      labels.map((name,i)=>'<label class="axis">'+name+'<input type="range" min="'+(turn?-90:-25)+'" max="'+(turn?90:35)+'" step="5" value="'+start[i]+'"><output></output></label>').join('')+
      '<p class="angle-readout"></p><small>원리를 보여 주기 위해 한 축의 회전만 사용한 예시입니다.</small>'
    const inputs=[...el.querySelectorAll('input')]
    const map=el.querySelector('.map')
    const delta=el.querySelector('.angle-readout')
    function draw(){
      const [a,b]=inputs.map(input=>Number(input.value))
      inputs.forEach(n=>{n.nextElementSibling.value=n.value+'°';n.setAttribute('aria-valuetext',n.value+'도')})
      if(turn){
        delta.textContent='메시의 회전 보정　'+b+'° − ('+a+'°) = '+(b-a)+'°'
        map.innerHTML=diagram('위에서 본 조준 방향과 몸의 방향',
          '<circle cx="190" cy="98" r="69" fill="none" stroke="#425373" stroke-dasharray="4 5"/>'+
          '<g transform="rotate('+b+' 190 98)" fill="#f9bc64"><rect x="156" y="86" width="68" height="27" rx="11"/><circle cx="190" cy="97" r="17" stroke="#17213a" stroke-width="4"/><path d="M186 76V53H179L190 39L201 53H194V76Z"/></g>'+
          '<path d="M190 98V21m-8 10l8-10 8 10" transform="rotate('+a+' 190 98)" stroke="var(--accent)" stroke-width="5" fill="none"/>'+
          note(55,155,'조준 '+a+'°','var(--accent)')+note(325,155,'몸 '+b+'°','#ffc76a'))
      }else{
        // ProneDegrees, single-axis pitch. The surface normal is (-sin θ, 0, cos θ).
        const rad=Math.PI/180
        const rootZ=Math.cos(a*rad),kneeZ=Math.cos(b*rad)
        const pitch=rootZ>kneeZ ? Math.atan2(Math.sin(b*rad),rootZ)
          : rootZ<kneeZ ? -Math.atan2(Math.sin(a*rad),kneeZ) : 0
        const diff=Math.round(pitch/rad*10)/10
        delta.textContent='무릎 보정각 (보간 전)　'+diff+'°'
        const y1=96+Math.tan(a*Math.PI/180)*100,y2=96-Math.tan(b*Math.PI/180)*100
        map.innerHTML=diagram('골반과 무릎 아래의 지면 경사',
          '<path d="M30 '+y1+'H90L190 96L290 '+y2+'H350V178H30Z" fill="#283b55"/>'+
          '<path d="M30 '+y1+'H90L190 96L290 '+y2+'H350" fill="none" stroke="#5b7196" stroke-width="3"/>'+
          '<path d="M90 '+y1+'L190 96" stroke="var(--accent)" stroke-width="5"/>'+
          '<path d="M190 96L290 '+y2+'" stroke="#ffcc73" stroke-width="5"/>'+
          note(88,Math.max(16,y1-18),'골반 아래','var(--accent)')+note(292,Math.max(16,y2-18),'무릎 아래','#ffcc73'))
      }
    }
    inputs.forEach(n=>n.addEventListener('input',draw))
    draw()
  }
  for(const lab of document.querySelectorAll('[data-demo]')){
    const key=lab.dataset.demo
    if(sequences[key]) sequence(lab,key)
    else angles(lab,key==='turn')
    lab.hidden=false
  }
})()
