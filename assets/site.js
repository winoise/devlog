const picker=document.querySelector('#color')
const choices=document.querySelector('#choices')
function palette(open){
 choices.hidden=!open
 picker.setAttribute('aria-expanded',String(open))
}
function recolor(color){
 const buttons=[...choices.querySelectorAll('button')]
 const current=buttons.find(b=>b.dataset.color===color)||buttons.find(b=>b.dataset.color==='#67E2C1')
 document.documentElement.style.setProperty('--accent',current.dataset.color)
 picker.title='테마 색상 선택 · '+current.dataset.color
 picker.setAttribute('aria-label',picker.title)
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===current)))
}
picker.parentElement.hidden=false
let initial='#67E2C1'
try { initial=localStorage.getItem('winoise-color') || initial } catch {}
recolor(initial)
picker.onclick=()=>palette(choices.hidden)
choices.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 recolor(b.dataset.color)
 try { localStorage.setItem('winoise-color',b.dataset.color) } catch {}
 palette(false)
 picker.focus()
})
document.addEventListener('click',e=>{if(!e.target.closest('.themes'))palette(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('.themes'))palette(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!choices.hidden){palette(false);picker.focus()}})



// Both alternatives remain legible if scripting is disabled.
for (const group of document.querySelectorAll('[data-compare]')) {
  const controls = group.querySelector('.switches')
  const buttons = [...controls.querySelectorAll('button')]
  const panels = [...group.querySelectorAll('[data-result]')]
  if (!buttons.length || panels.length !== buttons.length) continue
  function choose(index) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
    panels.forEach((result, i) => { result.hidden = i !== index })
  }
  buttons.forEach((button, index) => {
    button.setAttribute('aria-controls',panels[index].id)
    button.addEventListener('click', () => choose(index))
  })
  choose(0)
  controls.hidden = false
}
