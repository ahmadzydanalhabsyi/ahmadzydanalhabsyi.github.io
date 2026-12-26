const button=document.querySelector('.menu-toggle');
const nav=document.getElementById('site-nav');
if(button&&nav){
  const desktop=window.matchMedia('(min-width: 1101px)');
  const isOpen=()=>button.getAttribute('aria-expanded')==='true';
  function close(returnFocus=false){
    if(returnFocus)button.focus();
    nav.classList.remove('open');
    button.setAttribute('aria-expanded','false');
  }
  button.addEventListener('click',()=>{
    if(isOpen())close();
    else{nav.classList.add('open');button.setAttribute('aria-expanded','true')}
  });
  nav.addEventListener('click',e=>{
    const link=e.target.closest('a');
    if(!link||!isOpen())return;
    const destination=new URL(link.href);
    if(destination.pathname===location.pathname&&destination.hash){
      const target=document.getElementById(decodeURIComponent(destination.hash.slice(1)));
      if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}
    }else if(link.hasAttribute('download'))button.focus();
    close();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&isOpen()){e.preventDefault();close(true)}
  });
  desktop.addEventListener('change',e=>{if(e.matches)close()});
  document.addEventListener('click',e=>{
    if(isOpen()&&!nav.contains(e.target)&&!button.contains(e.target))close();
  });
  document.addEventListener('focusin',e=>{
    if(isOpen()&&!nav.contains(e.target)&&!button.contains(e.target))close();
  });
}

document.querySelectorAll('[data-gallery]').forEach(gallery=>{
 const slides=[...gallery.querySelectorAll('.gallery-slide')];
 const prev=gallery.querySelector('.gallery-prev'),next=gallery.querySelector('.gallery-next'),counter=gallery.querySelector('.gallery-counter');
 let index=0;
 function go(step){if(slides.length<2)return;index=(index+step+slides.length)%slides.length;slides.forEach((s,i)=>s.hidden=i!==index);counter.textContent=(index+1)+' / '+slides.length;}
 prev?.addEventListener('click',()=>go(-1));next?.addEventListener('click',()=>go(1));
 gallery.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(e.key==='ArrowLeft'?-1:1)}});
});
function backdrop(frame,src){
 frame.style.setProperty('--backdrop','url("'+src+'")');
}
document.querySelectorAll('.media-open[data-src]').forEach(el=>{if(!el.closest('[data-gallery]'))backdrop(el,el.dataset.src)});
const dialog=document.getElementById('media-dialog');
if(dialog&&typeof dialog.showModal==='function'){
 const stage=dialog.querySelector('.dialog-stage'),media=stage.querySelector('.dialog-original'),fill=stage.querySelector('.dialog-fill');
 const count=dialog.querySelector('.dialog-count'),caption=dialog.querySelector('.dialog-caption');
 let items=[],index=0,trigger,series,album,start;
 function render(){
  const data=(series?trigger:items[index]).dataset;
  media.src=data.src;
  media.alt=data.alt||'Supporting image';
  media.hidden=false;
  fill.src=data.src;fill.hidden=false;
  caption.textContent=data.caption||'';
  count.textContent=items.length>1?(index+1)+' / '+items.length:'';
  stage.querySelectorAll('.step').forEach(b=>b.hidden=items.length<2);
 }
 function move(delta){
  if(items.length<2)return;
  index=(index+delta+items.length)%items.length;
  if(series)items[index].click();
  else{
   if(album)album.querySelector(delta<0?'.gallery-prev':'.gallery-next').click();
   if(album)trigger=items[index];
  }
  render();
 }
 document.addEventListener('click',e=>{
  const control=e.target.closest('.media-open');
  if(!control)return;
  trigger=control;
  series=control.closest('[data-series]');
  album=control.closest('[data-gallery]');
  const group=album||control.closest('.design-views,[data-award],.credential-card');
  items=series?[...series.querySelectorAll('.photo-thumb')]:group?[...group.querySelectorAll('.media-open,[data-award-extra]')]:[control];
  index=series?items.findIndex(b=>b.getAttribute('aria-pressed')==='true'):items.indexOf(control);
  render();
  dialog.showModal();
 });
 stage.querySelector('.back').onclick=()=>move(-1);
 stage.querySelector('.forward').onclick=()=>move(1);
 dialog.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
 });
 stage.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 stage.addEventListener('touchcancel',()=>start=null);
 stage.addEventListener('touchend',e=>{
  if(!start)return;
  const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
  start=null;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)move(dx>0?-1:1);
 },{passive:true});
 dialog.querySelector('.dialog-close').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{
  media.removeAttribute('src');media.hidden=true;fill.removeAttribute('src');fill.hidden=true;
  trigger?.focus({preventScroll:true});trigger=start=null;
 });
}

// Keyboard navigation shared by the software explorer and study panels. Selection reveals practical use and evidence.
document.querySelectorAll('[data-software], [data-study]').forEach(explorer=>{
 const tabs=[...explorer.querySelectorAll('[role=tab]')];
 function select(index,focus=false){
  tabs.forEach((tab,i)=>{
   const active=i===index;
   tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;
   document.getElementById(tab.getAttribute('aria-controls')).hidden=!active;
  });
  if(focus)tabs[index].focus();
 }
 tabs.forEach((tab,i)=>{
  tab.addEventListener('click',()=>select(i));
  tab.addEventListener('keydown',e=>{
   let next=i;
   if(e.key==='ArrowRight')next=(i+1)%tabs.length;
   else if(e.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;
   else if(e.key==='Home')next=0;
   else if(e.key==='End')next=tabs.length-1;
   else return;
   e.preventDefault();select(next,true);
  });
 });
 select(0);
 explorer.classList.add("interactive");
});
const courses=document.getElementById('additional-courses');
if(courses){
 const reveal=hash=>{
  if(!hash||!hash.startsWith('#course-'))return;
  const target=document.getElementById(hash.slice(1));
  if(target&&courses.contains(target))courses.open=true;
 };
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const u=new URL(a.href);if(u.origin===location.origin&&u.pathname.replace(/index\.html$/,'')===location.pathname.replace(/index\.html$/,''))reveal(u.hash);});
 window.addEventListener('hashchange',()=>reveal(location.hash));
 reveal(location.hash);
}

document.querySelectorAll('[data-series]').forEach(series=>{
 const buttons=[...series.querySelectorAll('.photo-thumb')];
 const selected=series.querySelector('.photo-focus'), image=selected.querySelector('img');
 function pick(index,focus){
  const next=buttons[index], thumb=next.querySelector('img');
  for(const button of buttons)button.setAttribute('aria-pressed',String(button===next));
  selected.dataset.src=image.src=thumb.src;
  backdrop(selected,thumb.src);
  selected.dataset.alt=image.alt=thumb.alt;
  selected.dataset.caption=next.dataset.caption;
  series.querySelector('figcaption span').textContent=(index+1)+' / '+buttons.length;
  series.querySelector('figcaption p').textContent=next.dataset.caption;
  if(focus)next.focus();
 }
 buttons.forEach((button,index)=>{
  button.addEventListener('click',()=>pick(index,false));
  button.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();
   pick(e.key==='Home'?0:e.key==='End'?buttons.length-1:(index+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length,true);
  });
 });
});

// One test date follows the reader across all three measures and both treatment routes.
const waterMonitors=[...document.querySelectorAll('[data-water]')];
function selectTest(which){
 for(const chart of waterMonitors){
  const days=[...chart.querySelectorAll('[data-day]')];
  for(const day of days)day.setAttribute('aria-pressed',String(day.dataset.day===which));
  for(const value of chart.querySelectorAll('[data-water-read]'))value.hidden=value.dataset.waterRead!==which;
  chart.querySelector('.water-title strong').textContent=days[Number(which)].lastElementChild.textContent+' Dec 2025';
 }
}
for(const chart of waterMonitors){
 for(const day of chart.querySelectorAll('[data-day]')){
  day.addEventListener('click',()=>selectTest(day.dataset.day));
  day.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   const neighbor=e.key==='ArrowRight'?day.nextElementSibling:day.previousElementSibling;
   if(!neighbor?.matches('[data-day]'))return;
   e.preventDefault();neighbor.focus();neighbor.click();
  });
 }
}

const model=document.querySelector('[data-model]');
if(model){
 const range=model.querySelector('input[type="range"]');
 const lines=[...model.querySelectorAll('[data-curve]')];
 const rows=[...model.querySelectorAll('[data-case]')];
 function updateModel(){
  const i=range.valueAsNumber;
  const metric=model.querySelector('input[name="variable"]:checked').value;
  for(const row of rows)row.hidden=row!==rows[i];
  model.querySelector('[data-heating]').textContent=rows[i].dataset.hv;
  range.setAttribute('aria-valuetext',rows[i].dataset.hv);
  model.style.setProperty('--cursor',(i/(rows.length-1))*100+'%');
  for(const line of lines){
   line.hidden=line.dataset.curve!==metric;
   line.querySelectorAll('.case-point').forEach((dot,k)=>dot.classList.toggle('active',k===i));
  }
 }
 model.addEventListener('input',updateModel);
 model.addEventListener('change',updateModel);
 for(const axis of model.querySelectorAll('.case-axis')){
  function selectPoint(e){
   const rect=axis.getBoundingClientRect();
   range.value=Math.round((e.clientX-rect.left)/rect.width*(rows.length-1));updateModel();
  }
  axis.addEventListener('pointerdown',e=>{if(e.button!==0)return;axis.setPointerCapture(e.pointerId);selectPoint(e)});
  axis.addEventListener('pointermove',e=>{if(axis.hasPointerCapture(e.pointerId))selectPoint(e)});
 }
 updateModel();
}

const heat=document.querySelector('[data-heat]');
if(heat){
 const panels=[...heat.querySelectorAll('[data-balance]')];
 const getValue=name=>heat.querySelector('input[name="'+name+'"]:checked').value;
 const days=[...heat.querySelectorAll('input[name="day"]')].map(input=>input.dataset.date);
 function highlight(panel,stream){
  panel.classList.toggle('tracing',!!stream);
  panel.querySelectorAll('[data-ribbon]').forEach(path=>path.classList.toggle('traced',path.dataset.ribbon===stream));
  panel.querySelectorAll('[data-stream]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.stream===stream)));
 }
 function updateHeat(){
  const vessel=getValue('vessel'),key=vessel+'-'+days[getValue('day')];
  const active=heat.querySelector('[data-balance]:not([hidden])');
  const traced=active?.querySelector('[data-stream][aria-pressed="true"]')?.dataset.stream;
  panels.forEach(panel=>{
   panel.hidden=panel.dataset.balance!==key;
   if(!panel.hidden)highlight(panel,active?.dataset.balance.startsWith(vessel+'-')?traced:null);
  });
 }
 heat.addEventListener('change',updateHeat);
 heat.addEventListener('click',e=>{
  const panel=e.target.closest('[data-balance]');
  if(!panel)return;
  const el=e.target.closest('[data-stream],[data-ribbon]');
  if(!el)return;
  const key=el.dataset.stream||el.dataset.ribbon;
  const previous=panel.querySelector('[data-stream][aria-pressed="true"]')?.dataset.stream;
  highlight(panel,key===previous?null:key);
 });
 updateHeat();
}


// Full lists remain available if scripting is disabled.
const communityGrid=document.querySelector('.community-grid');
if(communityGrid&&communityGrid.children.length>4){
 const more=document.createElement('button');
 more.type='button';more.className='button secondary community-more';
 communityGrid.id='activity-list';more.setAttribute('aria-controls',communityGrid.id);
 function expand(open){
  communityGrid.classList.toggle('compact',!open);
  more.setAttribute('aria-expanded',String(open));
  more.textContent=open?'Show fewer activities':'View all '+communityGrid.children.length+' activities';
 }
 expand(false);communityGrid.after(more);
 more.onclick=()=>{
  const open=communityGrid.classList.contains('compact');
  expand(open);
  if(open){
   const first=communityGrid.children[4];
   first.tabIndex=-1;first.focus({preventScroll:true});first.scrollIntoView({block:'nearest'});
  }else more.scrollIntoView({block:'center'});
 };
}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
if('IntersectionObserver' in window&&!reduceMotion.matches){
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
   observer.unobserve(e.target);
   if(!reduceMotion.matches)e.target.animate([{opacity:.3,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'});
  }
 });
 document.querySelectorAll('.section-head,.experience-entry,.community-card,.degree-panel,.article-section,.skill-group').forEach(el=>observer.observe(el));
}
for(const menu of document.querySelectorAll('.site-nav,.toc')){
 const sections=[...menu.querySelectorAll('a[href*="#"]')].map(a=>[a,document.getElementById(a.hash.slice(1))]).filter(([,s])=>s);
 if(!sections.length)continue;
 let scheduled=false,current;
 function mark(){
  scheduled=false;
  let active,top=-Infinity;
  for(const [a,s] of sections){
   const pos=s.getBoundingClientRect().top;
   if(pos<=Math.max(110,innerHeight*.24)&&pos>top){top=pos;active=a}
  }
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)active=sections.at(-1)[0];
  if(current===active)return;
  current?.removeAttribute('aria-current');active?.setAttribute('aria-current','location');current=active;
 }
 function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(mark)}}
 window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);mark();
}

// A short, replayable demonstration of each project plate, including on touchscreens.
const plates=[...document.querySelectorAll('.project-card .plate')];
if(plates.length && typeof Element.prototype.animate==='function'){
 const running=new WeakMap();
 function playPlate(svg,delay=0){
  running.get(svg)?.forEach(a=>a.cancel());
  const animations=[];
  running.set(svg,animations);
  const animate=(el,frames,offset=0,duration=1250)=>{
   animations.push(el.animate(frames,{duration,delay:delay+offset,easing:'cubic-bezier(.28,.12,.22,1)',fill:'backwards'}));
  };
  animate(svg,[{opacity:1},{opacity:.72,offset:.12},{opacity:1}],0,1100);
  const streams=svg.querySelectorAll('.stream');
  if(streams.length){
   streams.forEach((el,i)=>{
    animate(el,[{clipPath:'inset(0 100% 0 0) fill-box'},{clipPath:'inset(0 0% 0 0) fill-box'}],(i<4?0:590)+i%4*60,760);
   });
   return;
  }
  const trace=svg.querySelector('.trace');
  if(trace){
   const length=trace.getTotalLength();
   animate(trace,[{strokeDasharray:length+'px',strokeDashoffset:length},{strokeDasharray:length+'px',strokeDashoffset:0}]);
   svg.querySelectorAll('circle').forEach((el,i)=>animate(el,[{opacity:.15},{opacity:1}],i*34,310));
   return;
  }
  for(const [selector,peak] of [['.needle','rotate(110deg)'],['.measure','translateX(-20px)'],['.spring','scaleY(.48)'],['.layer','translateY(-9px)'],['.layer.copper','translateY(9px)']]){
   const part=svg.querySelector(selector);
   if(part)animate(part,[{transform:'none'},{transform:peak,offset:.48},{transform:'none'}],150,1400);
  }
  svg.querySelectorAll('path:not(.needle,.spring,.layer,.measure)').forEach(el=>{
   const length=el.getTotalLength();
   animate(el,[{strokeDasharray:length+'px',strokeDashoffset:length},{strokeDasharray:length+'px',strokeDashoffset:0}],0,980);
  });
 }
 if('IntersectionObserver' in window){
  const watch=new IntersectionObserver(entries=>{
   entries.forEach((entry,i)=>{
    if(entry.intersectionRatio>=.65&&!reduceMotion.matches){
     playPlate(entry.target,120+i*95);
    }
   });
  },{threshold:.65});
  plates.forEach(svg=>watch.observe(svg));
 }
 const heading=document.querySelector('.projects-section .section-head, .catalog-heading');
 if(heading){
  const replay=document.createElement('button');
  replay.type='button';
  replay.className='replay-plates';
  replay.innerHTML='<span aria-hidden="true">↻</span> Replay animations';
  const actions=document.createElement('div');
  actions.className='project-actions';
  actions.append(replay);
  const catalogLink=heading.querySelector('.all-projects');
  if(catalogLink)actions.append(catalogLink);
  heading.append(actions);
  replay.addEventListener('click',()=>plates.forEach((svg,i)=>playPlate(svg,i*90)));
 }
 reduceMotion.addEventListener('change',()=>plates.forEach(svg=>running.get(svg)?.forEach(a=>a.cancel())));
}
