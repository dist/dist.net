'use strict'
const $ = id => document.getElementById(id)
const steps = [...document.querySelectorAll('[data-step]')]
const modes = [...document.querySelectorAll('[data-view]')]
const frames = framesForComparison
const description = ['The film starts at eight seconds.', 'The image turns upside down.', 'The title stays on its own layer.', 'The opening moves half a second earlier.', 'The picture returns upright. The title and timing stay.']
let step = -1, saved = false, cursor = 0, draft = ''
const historyOfCommands = []
const time = ms => '00:' + (ms / 1000).toFixed(3).padStart(6,'0')
function moveLine() {
  const amount=Number($('wipe').value)
  $('scene').style.setProperty('--pos',amount+'%')
  $('wipe').setAttribute('aria-valuetext',amount+'% cut A, '+(100-amount)+'% cut B')
  $('leftTag').hidden=amount<25
  $('rightTag').hidden=amount>75
}
function view(next) {
  step=next
  const comparing=step===-1, frame=frames[comparing?3:step]
  $('scene').classList.toggle('solo',!comparing)
  $('original').style.transform=frame.flipped?'scaleY(-1)':'none'
  $('restored').style.transform=frames[4].flipped?'scaleY(-1)':'none'
  $('caption').textContent=frame.title
  $('mark').textContent='IN  '+time(frame.markMs)
  const text=step<3 && !comparing?'0'+(step+1):step===4?'B':'A'
  $('leftTag').textContent=text+' · '+(frame.flipped?'Inverted':'Upright')
  if(comparing) moveLine()
  else $('leftTag').hidden=false
  $('scene').setAttribute('aria-label', comparing?'Cut A upside down on the left. Cut B upright on the right.':description[step])
  $('scene').setAttribute('role','group')
  steps.forEach((b,i)=>{
    b.setAttribute('aria-pressed',String(step===i))
    b.classList.toggle('pair',comparing && i>=3)
  })
  modes.forEach(b=>b.setAttribute('aria-pressed',String(({both:-1,a:3,b:4})[b.dataset.view]===step)))
  $('steps').lastElementChild.querySelector('small').textContent=saved?'Cut B · Kept':'Cut B · Preview'
  $('memo').textContent=comparing?'Compare decisions 04 and 05. Only the picture changes.':description[step]
  $('status').textContent=comparing?(saved?'Both cuts are kept for this visit.':'Both views keep the title and the 7.500 s mark.'):step===4?(saved?'Cut B is kept beside A until reload.':'Previewing B. Cut A is unchanged.'):description[step]
  $('keep').disabled=saved
  $('keep').textContent=saved?'Both kept ✓':'Keep both'
  $('inspector').textContent=(comparing?[frames[3],frames[4]]:[frame]).map(f=>[
    'Revision  '+f.seq, 'Picture   '+(f.flipped?'inverted':'upright'), 'Title     '+(f.title||'none'), 'Mark      '+time(f.markMs)
  ].join('\n')).join('\n\n')+'\n\nChoice    '+(saved?'Both cuts kept':'Preview only')
}
function compare() { $('wipe').value='50';view(-1) }
function keep() { saved=true;compare() }
function reset() {
  saved=false;historyOfCommands.length=0;cursor=0;draft=''
  $('inspector').parentElement.open=false
  $('command').value='';hint();compare()
}
const commands=new Map([
  ['compare',compare],['show a',()=>view(3)],['show b',()=>view(4)],
  ['undo the flip',()=>view(4)],['put the water back',()=>view(4)],
  ['keep both',keep],['reset',reset]
])
steps.forEach((b,i)=>{
  commands.set('step '+(i+1),()=>view(i))
  b.onclick=()=>view(i)
  b.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault()
    const n=Math.min(4, Math.max(0,i+(e.key==='ArrowUp'?-1:1)))
    steps[n].focus();view(n)
  }
})
modes.forEach(b=>b.onclick=()=>({both:compare,a:()=>view(3),b:()=>view(4)})[b.dataset.view]())
$('wipe').oninput=moveLine
$('keep').onclick=keep
$('reset').onclick=reset
const field=$('command')
const normalized=()=>field.value.toLowerCase().trim().replace(/[.?!]+$/,'').replace(/\s+/g,' ')
const match=()=>[...commands.keys()].find(key=>key.startsWith(normalized()))
function hint(){
  const q=normalized(),exact=commands.has(q)
  $('hint').classList.toggle('ready',exact)
  $('hint').textContent=!q?'Try “show A”, “compare” or “keep both”. Use ↑ and ↓ to recall commands.':exact?'Ready. Press Enter or Go to apply.':match()?'Try “'+match()+'”. Press → at the end to complete it.':'Try “undo the flip”, “step 2”, “compare” or “reset”.'
}
field.oninput=()=>{cursor=historyOfCommands.length;hint()}
field.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='ArrowRight' && field.selectionStart===field.value.length && normalized() && match()){
    e.preventDefault();field.value=match();hint();return
  }
  if(!['ArrowUp','ArrowDown'].includes(e.key)||!historyOfCommands.length)return
  e.preventDefault()
  if(cursor===historyOfCommands.length)draft=field.value
  cursor=Math.max(0,Math.min(historyOfCommands.length,cursor+(e.key==='ArrowUp'?-1:1)))
  field.value=historyOfCommands[cursor]??draft;hint()
}
$('bar').onsubmit=e=>{
  e.preventDefault()
  const key=normalized(),action=commands.get(key)
  if(!action){$('status').textContent='Choose a command from the hint below.';field.focus();return}
  if(key!=='reset'&&historyOfCommands.at(-1)!==key)historyOfCommands.push(key)
  if(historyOfCommands.length>20)historyOfCommands.shift()
  cursor=historyOfCommands.length
  field.value='';hint();action()
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.isComposing){field.value='';hint();view(3)}
})
reset()
