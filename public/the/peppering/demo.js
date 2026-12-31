'use strict';
(() => {
 const get = id => document.getElementById(id);
 const tool = get('sandbox'), buttons = tool.querySelectorAll('[data-request]');
 const initial = ['Waiting for a request','What would Jupi allow?', 'Try the photo first. Then see what happens when the tool asks for more.'];
 let used=false, log=[], recent=null;
 const states={
  photo:['Allowed once','Jupi lets the photo through.','The tool gets one copy of DogDo.jpg. It could caption it “Pepper has the last word.” A second read would need permission.'],
  repeat:['Denied','That permission is spent.','Jupi already let the tool read this photo once. Reset the demo to start a new job.'],
  album:['Denied','The album stays private.','Jupi blocks the list. The tool gets no filenames or thumbnails. Pepper has no decoy to flag here.'],
  bone:['Denied · Review requested','Pepper spotted a decoy request.','Jupi blocked Treat Budget. An automatic preview could have asked for it. Check the activity before drawing conclusions.']
 };
 function show([label,headline,detail],status){
  get('decision').dataset.status=status;
  get('state').textContent=label;
  get('outcome').textContent=headline;
  get('meaning').textContent=detail;
  get('events').replaceChildren(...log.map(entry=>{
   const li=document.createElement('li'), value=document.createElement('span');
   li.textContent=entry.time+'  '+entry.name;
   value.textContent=entry.result+(entry.count>1?' ×'+entry.count:'');
   li.append(value);return li;
  }));
 }
 function highlight(which){buttons.forEach(b=>b.toggleAttribute('data-active',b===which))}
 buttons.forEach(btn=>btn.addEventListener('click',()=>{
  const name=btn.dataset.request, key=name==='photo'&&used?'repeat':name;
  if (key==='photo') used=true;
  let now=new Date();
  let entry={time:now.toTimeString().slice(0,8),name:{photo:'Photo',bone:'Treat Budget',album:'Album'}[name],result:key==='bone'?'Flagged':key==='photo'?'Allowed':'Denied',count:1,at:now.getTime()};
  if(key==='bone'){
   if(recent&&entry.at-recent.at<10000){recent.count++;recent.time=entry.time;entry=recent;log=log.filter(row=>row!==entry)}
   else recent=entry;
  }
  log.unshift(entry);log.length=Math.min(3,log.length);
  show(states[key],key==='bone'?'review':key==='photo'?'allow':'deny');highlight(btn);
 }));
 get('reset').addEventListener('click',()=>{log=[];recent=null;used=false;highlight(null);show(initial,'ready')});
 tool.hidden=false;
})();
