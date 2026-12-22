(() => {
  const root = document.documentElement
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const still = document.querySelector('#still')
  const canMove = () => !reduced.matches && !root.hasAttribute('data-still')
  const updateOption = () => {
    still.checked = !canMove()
    still.disabled = reduced.matches
    still.parentElement.title = reduced.matches ? '기기의 동작 줄이기 설정이 켜져 있습니다.' : ''
    if (!canMove()) {
      document.querySelector('.duck-desk')?.classList.remove('sleepy','looking')
      document.getAnimations?.().forEach(a => {
        if (a.id === 'project-flight') a.cancel()
      })
    }
  }
  still.addEventListener('change', () => {
    root.toggleAttribute('data-still', still.checked)
    try { localStorage.setItem('winoise-still', String(still.checked)) } catch {}
    updateOption()
  })
  reduced.addEventListener?.('change', updateOption)
  updateOption()

  // Each URL remains a normal document. Share only the geometry of a deliberate
  // navigation, never stale scroll coordinates on reload or history traversal.
  const key = 'winoise-arrival'
  const tabs = document.querySelector('.tabs [aria-current]')
  const project = document.querySelector('.project[data-project]')
  const articleImage = project?.querySelector('.mast-art img')
  const rect = el => {
    if (!el) return null
    const {x,y,width,height} = el.getBoundingClientRect()
    return {x,y,width,height}
  }
  const inView = r => r && r.width && r.height && r.y < innerHeight && r.y + r.height > 0
  const visit = performance.getEntriesByType('navigation')[0]?.type
  let pending
  function clearWait() {
    clearTimeout(pending)
    document.querySelector('.wait-duck')?.remove()
  }
  function imageFlight(from, to) {
    if (!canMove() || !to?.animate || !inView(from)) return
    const end = rect(to)
    if (!inView(end)) return
    const dx = from.x + from.width/2 - end.x - end.width/2
    const dy = from.y + from.height/2 - end.y - end.height/2
    to.animate([
      {transform:'translate('+dx+'px,'+dy+'px) scale('+(from.width/end.width)+')',opacity:.68},
      {transform:'none',opacity:1}
    ], {id:'project-flight',duration:350,easing:'cubic-bezier(.2,.76,.25,1)'})
  }
  function enter(saved) {
    if (!saved || saved.url !== location.href || Date.now()-saved.at > 10000 ||
        visit !== 'navigate' || location.hash || saved.width !== innerWidth) return
    if (saved.kind === 'switch') scrollTo(0,saved.y)
    if (!canMove()) return
    if (saved.kind === 'switch') {
      root.style.setProperty('--dir',saved.direction)
      root.classList.add('switching')
    } else if (saved.kind === 'project' && articleImage) {
      root.classList.add('hero-arrival')
      imageFlight(saved.image,articleImage)
    } else if (saved.kind === 'list') {
      const card = [...document.querySelectorAll('.tile')].find(el=>el.dataset.project===saved.name)
      if (card) {
        if (!inView(rect(card))) card.scrollIntoView({block:'center'})
        imageFlight(saved.image, card.querySelector('.shotbox'))
      }
    } else {
      if (saved.kind === 'next' || saved.kind === 'prev')
        root.style.setProperty('--page-x',saved.kind === 'next'?'22px':'-22px')
      else root.style.setProperty('--page-y','7px')
      root.classList.add('navigating')
    }
    if (tabs && inView(saved.tab) && saved.tabLabel !== tabs.textContent) {
      const target = rect(tabs)
      root.style.setProperty('--nav-x',(saved.tab.x-target.x)+'px')
      root.style.setProperty('--nav-scale',(saved.tab.width+6)/(target.width+6))
      root.classList.add('moving-nav')
    }
    setTimeout(()=>root.classList.remove('switching','navigating','moving-nav','hero-arrival'),500)
  }
  try {
    const saved=sessionStorage.getItem(key)
    sessionStorage.removeItem(key)
    if (saved) enter(JSON.parse(saved))
  } catch { /* Navigation also works with storage disabled. */ }

  document.addEventListener('click', e=>{
    const link=e.target.closest('a[href]')
    if (!link || e.defaultPrevented || e.button!==0 || e.metaKey || e.altKey || e.ctrlKey ||
        e.shiftKey || link.target || link.hasAttribute('download') || link.hash ||
        link.origin !== location.origin || link.protocol !== location.protocol) return
    if (link.matches('.project-views [aria-current]')) { e.preventDefault(); return }
    const state = {url:link.href,at:Date.now(),y:scrollY,width:innerWidth,tab:rect(tabs),
      tabLabel:tabs?.textContent,kind:link.rel || 'page'}
    if (link.closest('.project-views')) {
      state.kind='switch'
      state.direction=link.matches(':last-child')?-1:1
    } else if (link.matches('.tile')) {
      state.kind='project'
      state.image=rect(link.querySelector('.shotbox'))
    } else if (project && link.matches('.project-nav a')) {
      state.kind='list'
      state.name=project.dataset.project
      state.image=rect(articleImage)
    }
    try { sessionStorage.setItem(key,JSON.stringify(state)) } catch {}
    clearWait()
    pending=setTimeout(()=>{
      if (document.visibilityState!=='visible') return
      document.body.append(document.querySelector('#waiting').content.cloneNode(true))
      pending=setTimeout(clearWait,4500)
    },650)
  })
  window.addEventListener('pagehide',clearWait)
  window.addEventListener('pageshow',e=>{
    clearWait()
    if(e.persisted) {
      root.classList.remove('switching','navigating','moving-nav','hero-arrival')
      try { sessionStorage.removeItem(key) } catch {}
    }
  })

  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries=>{
      let count=0
      for(const entry of entries) {
        if (!entry.isIntersecting) continue
        const el=entry.target
        reveal.unobserve(el)
        if (!canMove() || location.hash || (el.matches('.tile') && !document.querySelector('.more'))) continue
        el.style.setProperty('--delay', Math.min(count++,3)*55+'ms')
        el.classList.add('is-revealed')
      }
    },{threshold:.06})
    document.querySelectorAll('.feed .row,.gamecard,.more .tile,.story-end').forEach(el=>reveal.observe(el))
  }

  const desk=document.querySelector('.duck-desk')
  if (desk) {
    let idle
    function wake(){
      clearTimeout(idle)
      desk.classList.remove('sleepy')
      idle=setTimeout(()=>{
        if(canMove() && !document.hidden && inView(rect(desk))) {
          desk.classList.remove('looking')
          desk.classList.add('sleepy')
        }
      },18000)
    }
    desk.addEventListener('pointermove',e=>{
      if (!canMove() || e.pointerType==='touch') return
      const area=rect(desk)
      desk.style.setProperty('--look-x',Math.round(((e.clientX-area.x)/area.width-.5)*10)+'px')
      desk.style.setProperty('--look-y',Math.round(((e.clientY-area.y)/area.height-.4)*8)+'px')
      desk.classList.add('looking')
    })
    desk.addEventListener('pointerleave',()=>desk.classList.remove('looking'))
    for(const name of ['pointermove','keydown','pointerdown','scroll','visibilitychange'])
      document.addEventListener(name,wake,{passive:true})
    wake()
  }

  // Leave the prose visible from the first paint. A table of contents is
  // generated from the author's existing Markdown headings.
  for(const pair of document.querySelectorAll('.prose .pair.boards')) {
    const [left,right]=pair.querySelectorAll('img')
    if(!right) continue
    const compare=document.createElement('details')
    compare.className='wipe'
    compare.innerHTML='<summary>변경 전후 겹쳐 보기</summary><div class="wipe-images"></div><label>변경 전 <input type="range" min="0" max="100" value="50" aria-label="변경 후 화면 비율"> 변경 후</label>'
    const pane=compare.querySelector('.wipe-images')
    pane.append(left.cloneNode(),right.cloneNode())
    const range=compare.querySelector('input')
    range.oninput=()=>pane.style.setProperty('--split',range.value+'%')
    pair.after(compare)
  }

  const prose=document.querySelector('.reading .prose')
  const toc=document.querySelector('.contents')
  let links=[], sections=[], bar
  if(prose) {
    bar=document.createElement('div')
    bar.className='read-progress'
    bar.setAttribute('aria-hidden','true')
    document.body.append(bar)
    sections=[...prose.querySelectorAll('h2')]
    if(sections.length>1){
      const outline=document.createElement('details')
      outline.className='read-toc'
      const summary=document.createElement('summary')
      summary.textContent='이 글의 목차'
      outline.append(summary)
      links=sections.map((heading,i)=>{
        if(!heading.id) heading.id='section-'+(i+1)
        const a=document.createElement('a')
        a.textContent=heading.textContent
        a.href='#'+encodeURIComponent(heading.id)
        outline.append(a)
        return a
      })
      const wide=matchMedia('(min-width:1360px)')
      outline.open=wide.matches
      wide.addEventListener?.('change',()=>outline.open=wide.matches)
      prose.before(outline)
    }
  } else if(toc) {
    links=[...toc.querySelectorAll('a[href^="#"]:not(.nav-top)')]
    sections=links.map(a=>document.getElementById(decodeURIComponent(a.hash.slice(1))))
  }
  if(prose || toc){
    let frame, last=-1
    function sync(){
      frame=0
      const atEnd=Math.ceil(innerHeight+scrollY)>=document.documentElement.scrollHeight-1
      if(bar){
        const article=prose.closest('article').getBoundingClientRect()
        const progress=Math.max(0,Math.min(1,-article.top/Math.max(1,article.height-innerHeight)))
        bar.style.transform='scaleX('+progress+')'
      }
      if(!links.length) return
      let current=0
      for(let i=0;i<sections.length;i++)
        if(sections[i] && sections[i].getBoundingClientRect().top<innerHeight*.32) current=i
      if(atEnd) current=links.length-1
      if(last===current) return
      links[last]?.removeAttribute('aria-current')
      links[current].setAttribute('aria-current','location')
      last=current
    }
    const schedule=()=>{if(!frame) frame=requestAnimationFrame(sync)}
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    window.addEventListener('load',schedule)
    if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.querySelector('main'))
    sync()
  }
})()
