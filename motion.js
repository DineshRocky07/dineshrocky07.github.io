const model = document.getElementById('model');
const layers = [...model.querySelectorAll('[data-layer]')];
const pause = document.getElementById('motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let moving = !reduced.matches, visible = true, start, angle = 0, last = 0, frame;
function draw(){
  layers.forEach((layer,i)=>{
    const theta = angle + .15 + i*.098;
    const c = Math.cos(theta), s = Math.sin(theta);
    const tilt = .48 + .045*Math.sin(angle*2);
    layer.setAttribute('transform', 'matrix('+[c,s*tilt,-s,c*tilt,300,442-23*i].join(' ')+')');
  });
}
function tick(time){
  if(time-last>=32){
    angle += Math.min(50,time-last)*.00018;
    last=time;
    draw();
  }
  frame=requestAnimationFrame(tick);
}
function sync(){
  cancelAnimationFrame(frame);
  pause.textContent=moving?'Pause':'Play';
  pause.setAttribute('aria-label', moving?'Pause rotation':'Start rotation');
  if(visible && moving && start===undefined && !document.hidden)frame=requestAnimationFrame(tick);
}
pause.onclick=()=>{moving=!moving;sync()};
model.onpointerdown=e=>{if(!e.isPrimary)return;start=e.clientX;model.setPointerCapture(e.pointerId);sync()};
model.onpointermove=e=>{
  if(start===undefined || !e.isPrimary)return;
  angle+=(e.clientX-start)*.009;
  start=e.clientX;
  draw();
};
model.onlostpointercapture=()=>{start=undefined;sync()};
reduced.onchange=()=>{moving=!reduced.matches;sync()};
document.addEventListener('visibilitychange',sync);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(model);
sync();

const menu=document.getElementById('menu');
function toggleNav(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.textContent=open?'Close':'Menu';
}
menu.onclick=()=>toggleNav(menu.getAttribute('aria-expanded')!=='true');
document.querySelector('nav').addEventListener('click',e=>{if(e.target.closest('a'))toggleNav(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){toggleNav(false);menu.focus()}
});
