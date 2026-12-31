'use strict'
;(() => {
  const $=id=>document.getElementById(id)
  const field=$('user'), choice=$('choice'), box=$('box'), editor=$('editor')
  const canvas=!!field.closest('#say')
  const examples={en:'What is six times seven?',clj:'(* 6 (+ 3 4))',math:'√(144) + 5 × 6'}
  const names={en:'English',clj:'Clojure',math:'Math',text:'Plain text'}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const buttons=Array.from(document.querySelectorAll('[data-example]'))
  for(let i=0;!canvas && i<7;i++) {
    const ring=document.createElementNS('http://www.w3.org/2000/svg','ellipse')
    for (const [k,v] of Object.entries({cx:24,cy:24,rx:9,ry:22,transform:'rotate('+i*180/7+' 24 24)'})) ring.setAttribute(k,v)
    $('emblem').append(ring)
  }

  let composing=false, playing=false, timer, original, feedback
  const scroll=()=>{ $('glyphs').style.transform='translateX('+(-field.scrollLeft)+'px)' }
  function pop(node) {
    if(!reduced.matches) node.animate([{opacity:.33,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:160})
  }
  // The input owns focus, selections, edits and undo. Only the decoration is mirrored.
  function paint(value, tokens, last) {
    editor.classList.remove('painted')
    if(!value || composing || /[^\x20-\x7e√×÷−²³π±≤≥≠∫∞∑∇∂α-ωΑ-Ω]/u.test(value)) return
    const fragment=document.createDocumentFragment()
    function add(start,end,style) {
      if(start>=end) return
      const span=document.createElement('span')
      span.className=style
      if (last && end===value.length && !reduced.matches) {
        const entering=document.createElement('span')
        entering.className='fresh'
        entering.textContent=value.slice(-1)
        span.append(value.slice(start,end-1),entering)
      } else span.textContent=value.slice(start,end)
      fragment.append(span)
    }
    let p=0
    for (const t of tokens) {
      add(p,t.start,'')
      add(t.start,t.end,t.color)
      p=t.end
    }
    add(p,value.length,'')
    $('glyphs').replaceChildren(fragment)
    editor.classList.add('painted')
    scroll()
    requestAnimationFrame(scroll)
  }

  function render(last=false) {
    if(composing) return
    const value=field.value
    const {mode,tokens,hint,result,error}=THELanguage.inspect(value,choice.value)
    const changed=box.dataset.mode!==mode
    box.dataset.mode=mode
    $('language').textContent=choice.value==='auto' && !value.trim()?'Detect language':names[mode]
    $('auto').hidden=choice.value!=='auto'
    $('hint').textContent=hint
    $('hint').classList.toggle('bad',error)
    if (!canvas) $('clear').disabled=!value
    else box.toggleAttribute('data-typing',!!value && !field.readOnly)
    const next=result??''
    const answer=$('answer')
    const newResult=answer.textContent!==next
    answer.hidden=!next
    if(newResult) answer.textContent=next
    if(newResult && next) pop(answer)
    for(const b of buttons) b.toggleAttribute('data-active',value===examples[b.dataset.example] && mode===b.dataset.example)
    if(changed) pop($('language'))
    paint(value,tokens,last)
    clearTimeout(feedback)
    feedback=setTimeout(()=>{$('feedback').textContent=value?names[mode]+'. '+hint:''},350)
  }

  function stopDemo(restore) {
    if(!playing) return
    clearTimeout(timer)
    playing=false
    $('play').lastElementChild.textContent='Play demo'
    $('play').querySelector('path').setAttribute('d','M6 4.6Q6 2.9 7.6 3.8L20 11Q21.5 12 20 13L7.6 20.2Q6 21.1 6 19.4Z')
    if(restore) {
      field.value=original.value
      choice.value=original.mode
      render()
      field.setSelectionRange(original.start,original.end)
    }
  }
  function playDemo() {
    if(playing) return stopDemo(true)
    original={value:field.value,mode:choice.value,start:field.selectionStart,end:field.selectionEnd}
    playing=true
    $('play').lastElementChild.textContent='Stop demo'
    $('play').querySelector('path').setAttribute('d','M4 4h16v16H4Z')
    choice.value='auto'
    let i=0, pos=0
    const sequence=Object.values(examples)
    function type() {
      if (i===sequence.length) return stopDemo(true)
      const text=sequence[i]
      pos=reduced.matches ? text.length : pos+1
      field.value=text.slice(0,pos)
      render(true)
      if(pos===text.length) {
        i++
        pos=0
        timer=setTimeout(type,1900)
      } else timer=setTimeout(type,65)
    }
    type()
  }
  if(!canvas) $('play').onclick=playDemo
  for(const b of buttons) b.onclick=()=>{
    stopDemo(false)
    choice.value='auto'
    field.value=examples[b.dataset.example]
    render()
    field.focus({preventScroll:true})
    field.setSelectionRange(field.value.length,field.value.length)
    pop(editor)
  }
  if(!canvas) $('clear').onclick=()=>{
    stopDemo(false)
    field.value=''
    render()
    field.focus({preventScroll:true})
  }
  field.addEventListener('focus',()=>stopDemo(true))
  field.addEventListener('compositionstart',()=>{composing=true;editor.classList.remove('painted')})
  field.addEventListener('compositionend',()=>{composing=false;render()})
  field.addEventListener('input',e=>{
    if (!e.isComposing) render(e.inputType==='insertText' && field.selectionEnd===field.value.length)
  })
  choice.onfocus=()=>stopDemo(true)
  choice.onchange=()=>{render();field.focus({preventScroll:true})}
  window.addEventListener('keydown',e=>{if(e.key==='Escape' && !e.isComposing) stopDemo(true)})
  field.addEventListener('scroll',scroll)
  window.addEventListener('resize',scroll)
  document.fonts.ready.then(scroll)
  if(canvas){
    window.canvasInput={
      refresh(){ if(!field.value || field.readOnly) render() },
      answer(q){
        const info=THELanguage.inspect(q,choice.value)
        if(info.result!==undefined) return info.result
        if(info.mode==='clj') return info.error||info.hint.startsWith('Close') ? info.hint : 'I can preview arithmetic here. I don’t run Clojure programs.'
        if(info.mode==='math') return info.error||info.hint.startsWith('Close') ? info.hint : 'Try a numeric expression like 6 × 7.'
      }
    }
  }
  render()
})()
