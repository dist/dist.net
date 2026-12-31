(() => {
  'use strict';
  const el = id => document.getElementById('nf-'+id)
  const cells = [...document.querySelectorAll('[data-cell]')]
  const knobs = ['a','b','weight']
  const on = name => cells.find(b=>b.dataset.cell===name).getAttribute('aria-pressed')==='true'
  const unit = id => Number(el(id).value)/100
  const config = () => ({cells:cells.filter(b=>on(b.dataset.cell)).map(b=>b.dataset.cell),
                         a:unit('a'),b:unit('b'),weight:unit('weight')})
  const prob = x=>Math.sin(Math.PI*x/2)**2
  const fmt = n=>n.toFixed(2)
  let result=0, channel=null, timer=null, pending=''
  function listen(enabled) {
    if(!enabled) {
      channel?.close()
      channel=null
      clearTimeout(timer)
      el('receipt').value=''
      return
    }
    if(channel)return
    try {
      channel=new BroadcastChannel('dist-cells-signal-v1')
      el('send').disabled=false
      channel.onmessage=({data})=>{
        if(data?.kind==='sent' && Number.isInteger(data.value) && data.value>=0 && data.value<=100 && typeof data.id==='string' && data.id.length<60) {
          el('a').value=data.value
          update()
          el('receipt').value='Received A = '+fmt(unit('a'))+'. Local output = '+result.toFixed(3)+'.'
          channel.postMessage({kind:'received',id:data.id})
        } else if(data?.kind==='received' && pending && data.id===pending){
          clearTimeout(timer)
          el('receipt').value='Received by another tab.'
        }
      }
    } catch {
      el('send').disabled=true
      el('receipt').value='This browser cannot connect tabs. The local model still works.'
    }
  }
  el('send').onclick=()=>{
    clearTimeout(timer)
    pending=Date.now()+'-'+Math.random()
    channel.postMessage({kind:'sent',id:pending,value:Number(el('a').value)})
    el('receipt').value='Waiting for another tab…'
    timer=setTimeout(()=>{el('receipt').value='No reply yet. Open a second tab with Network on, then send again.'},1400)
  }
  function update(){
    const {a,b,weight:w}=config()
    const mix=on('analog'), quantum=on('quantum')
    cells.forEach(item=>{el(item.dataset.cell).hidden=!on(item.dataset.cell)})
    listen(on('network'))
    const analog=x=>mix ? w*x+(1-w)*b : x
    const output=x=>quantum ? prob(analog(x)) : analog(x)
    result=output(a)
    el('av').value=fmt(a)
    el('bv').value=fmt(b)
    el('wv').value=Math.round(w*100)+'%'
    el('out').value=quantum?(result*100).toFixed(1)+'%':result.toFixed(3)
    el('mode').textContent=quantum?'Chance of 1':mix?'Analog output':'Direct output'
    el('shots').value=''
    const path=['Input A',...(mix?['Mix A + B']:[]),...(quantum?['Qubit']:[]),'Output']
    el('path').textContent=path.join('   →   ')
    el('equation').textContent=(mix?'x = '+fmt(w)+' × '+fmt(a)+' + '+fmt(1-w)+' × '+fmt(b)+' = '+analog(a).toFixed(3):'x = '+fmt(a))+(quantum?'   ·   P(1) = sin²(πx / 2)':'')
    const y=n=>(196-n*186).toFixed(3)
    el('curve').setAttribute('d',Array.from({length:141},(_,i)=>(i?'L':'M')+4*i+' '+y(output(i/140))).join(' '))
    el('reference').setAttribute('d','M0 196L560 10')
    el('guide').setAttribute('d','M'+560*a+' 206V'+y(result)+'H0')
    for(const id of ['dot','halo']){
      el(id).setAttribute('cx',560*a)
      el(id).setAttribute('cy',y(result))
    }
  }
  el('measure').onclick=()=>{
    let ones=0
    for(let i=0;i<100;i++)if(Math.random()<result)ones++
    el('shots').value=ones+' ones · '+(100-ones)+' zeros'
  }
  function apply(s) {
    if(!Array.isArray(s?.cells)||s.cells.length>3||!s.cells.every(c=>cells.some(b=>b.dataset.cell===c))
       ||!knobs.every(id=>Number.isFinite(s[id])&&s[id]>=0&&s[id]<=1))throw Error('Invalid settings')
    for(const b of cells)b.setAttribute('aria-pressed',String(s.cells.includes(b.dataset.cell)))
    for(const id of knobs)el(id).value=Math.round(s[id]*100)
    update()
  }
  function openPreset(){
    const target=location.hash.slice(1)
    if(['analog','quantum','network'].includes(target)){
      apply({a:.7,b:.2,weight:.65,cells:target==='network'?['network']:[target]})
    }
    if(target==='signal'&&location.search){
      const params=new URLSearchParams(location.search)
      if(!params.has('cells'))return
      try{
        const values=Object.fromEntries(knobs.map(id=>[id,params.has(id)?Number(params.get(id)):NaN]))
        apply({...values,cells:params.get('cells').split(',').filter(Boolean)})
      }catch{el('message').value='These settings could not be opened. Try a saved Cells Print.'}
    }
  }
  for(const b of cells)b.onclick=()=>{
    b.setAttribute('aria-pressed',String(!on(b.dataset.cell)))
    update()
  }
  for(const name of knobs)el(name).oninput=update
  function buildPrint(){
    const settings=config()
    const url=new URL('/cells/',location.origin)
    url.search=new URLSearchParams({...settings,cells:settings.cells.join(',')})
    url.hash='signal'
    const draft={format:'dist-blueprint-draft',version:'0.1',status:'personal-draft',
      title:'Signal path',problem:'How does a signal change along this path?',desired_outcome:'',
      requirements:{materials:[],equipment:['Web browser'],energy:'',land:'',skills:[]},
      software_and_automation:settings.cells,methodology:[el('path').textContent,el('equation').textContent],
      measurements:{baseline:['Input A = '+settings.a],results:[el('mode').textContent+' = '+result.toFixed(5)],
        limitations:['Browser simulation. No measured hardware. Network links operate between browser tabs.']},
      replication_steps:['Open '+url.href],references:[url.href],contributors:[],license:'To be selected by the author',
      dist_cells:settings}
    return draft
  }
  const playSlides=el('slides')
  if(playSlides)playSlides.onclick=()=>{
    try{
      sessionStorage.setItem('dist.cells.slides',JSON.stringify(buildPrint()))
      location.assign('/slides/#cells')
    }catch{el('message').value='Save your Print, then open the file in Slides.'}
  }
  el('export').onclick=()=>{
    const draft=buildPrint()
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)+'\n'],{type:'application/json'}))
    link.download='DIST-Cells-Print.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),8000)
    el('message').value='Print prepared. Open the JSON file here to bring this setup back.'
  }
  el('restore').onclick=()=>el('file').click()
  el('file').onchange=async()=>{
    const file=el('file').files[0]
    el('file').value=''
    if(!file)return
    try{
      if(file.size>256000)throw Error()
      const data=JSON.parse(await file.text())
      if(data.format!=='dist-blueprint-draft'||data.version!=='0.1')throw Error()
      apply(data.dist_cells)
      el('message').value='Signal restored from your Print.'
    }catch{el('message').value='Choose a JSON Print saved from this signal demo.'}
  }
  window.addEventListener('hashchange',openPreset)
  window.addEventListener('pagehide',()=>listen(false))
  window.addEventListener('pageshow',()=>listen(on('network')))
  update()
  openPreset()
})();
