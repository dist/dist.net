(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const palette = [
    ['#ffbf76','#ff5945','#351126'], ['#8deee7','#2ca2fc','#0c203c'],
    ['#dfafff','#9762ff','#221041'], ['#ffe685','#ff8034','#391725'],
    ['#95f7c1','#3bcab8','#102d36']
  ];
  let deck=[],current=0,timer=null,x0;
  const number=n=>String(n).padStart(2,'0');
  const svgNS='http://www.w3.org/2000/svg';
  function paint(i) {
    const svg=el('wave');
    svg.replaceChildren();
    const [a,b,bg]=palette[i%palette.length];
    const screen=document.querySelector('.deck');
    screen.style.setProperty('--light',a);
    screen.style.setProperty('--hot',b);
    screen.style.setProperty('--deep',bg);
    const add=(tag,attrs,parent=svg)=>{
      const node=document.createElementNS(svgNS,tag);
      for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
      parent.append(node);
      return node;
    };
    const grad=add('linearGradient',{id:'rays',x1:'10%',x2:'85%',y1:'80%',y2:'5%'});
    for(const [offset,color] of [[0,b],[.52,a],[1,b]])add('stop',{offset,'stop-color':color},grad);
    for(let j=0;j<8;j++)add('circle',{cx:326,cy:250,r:68+31*j,stroke:a,opacity:.11,'stroke-dasharray':'2 7'});
    const phase=.74*i;
    function position(t,u){
      const q=t*Math.PI*2;
      const envelope=Math.sin(Math.PI*t)**1.4;
      const x=18+t*618+51*Math.sin(2*q-u+phase)*envelope;
      const y=250+envelope*(148*Math.sin(1.42*q+phase+u*1.8)+57*Math.cos(2*q+phase-u))+22*u;
      return [x,y];
    }
    for(let n=0;n<66;n++){
      const line=[];
      for(let step=0;step<=148;step++)line.push(position(step/148,n/32.5-1).map(v=>v.toFixed(1)).join(' '));
      add('path',{d:'M'+line.join('L'),stroke:'url(#rays)','stroke-width':n%8?1.12:2.15,opacity:n%8?.67:.97});
    }
    for(const t of [.02,.24,.59,.81,.99]){
      const [cx,cy]=position(t,0);
      add('circle',{cx,cy,r:13,fill:bg,stroke:a,'stroke-width':2});
      add('circle',{cx,cy,r:5,fill:'#fff8df'});
    }
  }
  function show(index) {
    current=Math.min(deck.length-1,Math.max(0,index));
    const [part,heading,story,accent]=deck[current];
    el('part').textContent=part;
    el('headline').textContent=heading;
    if(accent){
      const em=document.createElement('em');
      em.textContent=accent;
      el('headline').append(' ',em);
    }
    el('story').textContent=story;
    el('position').textContent=number(current+1)+' / '+number(deck.length);
    el('previous').disabled=current===0;
    el('next').disabled=current===deck.length-1;
    document.querySelector('.stage').classList.toggle('long',heading.length>28||story.length>170);
    [...el('progress').children].forEach((btn,i)=>btn.setAttribute('aria-current',String(i===current)));
    const active=el('progress').children[current];
    if(active)el('progress').scrollLeft=active.offsetLeft-el('progress').offsetLeft-(el('progress').clientWidth-active.offsetWidth)/2;
    paint(current);
    if(timer!==null)play(current!==deck.length-1);
  }
  function play(playing) {
    clearTimeout(timer);
    timer=null;
    if(playing&&current===deck.length-1)show(0);
    if(playing)timer=setTimeout(()=>show(current+1),Math.max(6500,deck[current][2].length*62));
    el('play').textContent=playing?'Ⅱ Pause':'▶ Play';
    el('play').setAttribute('aria-label',playing?'Pause slides':'Play slides');
  }
  function move(i) {play(false);show(i)}
  function load(rows,example=false) {
    play(false);
    deck=rows;
    el('example').hidden=example;
    el('try-cells').hidden=!example;
    el('notice').textContent='';
    el('progress').replaceChildren();
    deck.forEach((row,i)=>{
      const button=document.createElement('button');
      button.type='button';
      button.setAttribute('aria-label','Slide '+(i+1)+' · '+row[0]);
      button.title=row[0];
      button.addEventListener('click',()=>move(i));
      el('progress').append(button);
    });
    show(0);
  }
  function example(){
    load([
      ['Cells  /  A working example','Follow a','Mix two inputs. Change one setting. See how much of the original signal reaches the other side.','signal.'],
      ['01  /  Inputs','Start with','Set input A to 0.70 and input B to 0.20. Turn on the analog mixer.','two values.'],
      ['02  /  Method','Give A','Set the weight to 65%. The mixer takes 65% of A and 35% of B.','more weight.'],
      ['03  /  Result','The output is','0.65 × 0.70 + 0.35 × 0.20 = 0.525. The result is closer to A because A has the larger weight.','0.525.'],
      ['04  /  Repeat','Try an','Set the weight to 50%. The output moves to 0.450. This example simulates a mixer in your browser.','even split.']
    ],true);
  }
  function text(value){
    if(typeof value==='string'||typeof value==='number')return String(value).trim();
    if(Array.isArray(value))return value.map(text).filter(Boolean).join('\n');
    if(value&&typeof value==='object')return Object.entries(value).map(([k,v])=>{
      const line=text(v);return line?k.replaceAll('_',' ')+' — '+line:'';
    }).filter(Boolean).join('\n');
    return '';
  }
  function fromPrint(data){
    if(!data||!['dist-blueprint-draft','dist-print-draft'].includes(data.format)||data.version!=='0.1')throw Error();
    const rows=[];
    function add(part,title,body){
      let words=text(body);
      if(!words)return;
      let n=0;
      while(words.length){
        let size=words.length;
        if(size>280){
          const space=words.lastIndexOf(' ',280);
          size=space>155?space:280;
        }
        if(rows.length===48)throw RangeError();
        rows.push([part+(n++?' · continued':''),title,words.slice(0,size)]);
        words=words.slice(size).trimStart();
      }
    }
    const title=text(data.title);
    if(title.length>160)throw RangeError();
    const fields=data.measurements||{};
    add('Print  /  Question',title||'The question',[data.problem,data.desired_outcome]);
    add('Requirements','What you need',[data.requirements,data.software_and_automation]);
    add('Method','How it works',data.methodology);
    add('Evidence','Starting point',fields.baseline);
    add('Evidence','Results',fields.results);
    add('Scope','Limits',fields.limitations);
    add('Repeat','Try it again',data.replication_steps);
    add('References','Sources and credits',[data.contributors,data.references]);
    if(!rows.length)throw Error();
    if(!text([data.problem,data.desired_outcome]))rows.unshift(['Print',title||'Experiment','A walkthrough of the saved experiment.']);
    if(rows.length===1)rows.push(['Print','Next step','Add a method and measurements to your Print, then open the file again.']);
    load(rows);
  }
  el('previous').onclick=()=>move(current-1);
  el('next').onclick=()=>move(current+1);
  el('play').onclick=()=>play(timer===null);
  el('example').onclick=example;
  el('open-print').onclick=()=>el('print-file').click();
  el('print-file').onchange=async event=>{
    const file=event.target.files[0];
    event.target.value='';
    if(!file)return;
    play(false);
    try {
      if(file.size>256000)throw Error();
      fromPrint(JSON.parse(await file.text()));
    }catch(error){
      el('notice').textContent=error instanceof RangeError?'Use a shorter Print with a title up to 160 characters and up to 48 slides.':'Choose a completed DIST Print or a Cells JSON file, up to 256 KB. This file could not be presented.';
    }
  };
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.target.matches('input,textarea,select'))return;
    const jump={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:deck.length-1};
    if(Object.hasOwn(jump,event.key)){event.preventDefault();move(jump[event.key])}
    if(event.key===' '&&!event.target.closest('button,a')){event.preventDefault();play(timer===null)}
  });
  const stage=document.querySelector('.stage');
  stage.addEventListener('touchstart',e=>{x0=e.touches.length===1?e.touches[0]:null},{passive:true});
  stage.addEventListener('touchend',e=>{
    if(!x0)return;
    const dx=e.changedTouches[0].clientX-x0.clientX,dy=e.changedTouches[0].clientY-x0.clientY;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4)move(current+(dx<0?1:-1));
    x0=null;
  },{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)play(false)});
  example();
  if(location.hash==='#open'){
    el('notice').textContent='Choose Open a Print to load a saved JSON file from your device.';
    el('open-print').focus({preventScroll:true});
  }
  if(location.hash==='#play')play(true);
  if(location.hash==='#cells'){
    try{
      const draft=sessionStorage.getItem('dist.cells.slides');
      sessionStorage.removeItem('dist.cells.slides');
      if(!draft)throw Error();
      fromPrint(JSON.parse(draft));play(true);
    }catch{el('notice').textContent='Open your saved Cells Print to play it again. The example is shown below.'}
  }
})();
