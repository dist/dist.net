const printer=document.querySelector('#print'),copy=document.querySelector('#share'),message=document.querySelector('#status');
printer.hidden=false;
printer.onclick=()=>window.print();
if(navigator.clipboard){
 copy.hidden=false;
 copy.onclick=async()=>{
  const link=document.querySelector('link[rel=canonical]').href+'?path='+pathNow().id+'#work';
  try {await navigator.clipboard.writeText(link);message.textContent='Profile link copied.'}
  catch {message.textContent=link}
 };
}
const routes=JSON.parse(document.getElementById('routes').textContent)
const pathNow=()=>routes.find(p=>p.id===new URL(location.href).searchParams.get('path'))||routes[0]
function render(){
 const current=pathNow()
 document.querySelectorAll('.record').forEach(el=>{el.hidden=!current.topics.some(t=>t.id===el.id)})
 document.querySelectorAll('[data-path]').forEach(a=>{a.setAttribute('aria-current',a.dataset.path===current.id?'true':'false')})
 const steps=document.querySelector('.steps')
 steps.replaceChildren()
 for(const t of current.topics){
  if(steps.childNodes.length)steps.append(document.createTextNode(' → '))
  const a=document.createElement('a');a.href='#'+t.id;a.textContent=t.title;steps.append(a)
 }
 message.textContent=''
}
document.querySelectorAll('[data-path]').forEach(a=>a.addEventListener('click',e=>{
 if(location.protocol==='file:'||!(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)){
  e.preventDefault()
  if(location.protocol==='file:'){location.href=a.href;return}
  history.pushState(null,'',a.href)
  render()
  if(a.closest('nav'))document.querySelector('#work').scrollIntoView()
 }
}))
addEventListener('popstate',render)
render()
