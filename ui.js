'use strict';
document.documentElement.classList.add('js');
// Shared tabs: arrow keys, Home/End and native mobile accordion controls.
document.querySelectorAll('[data-tabs]').forEach(group=>{
 const list=group.querySelector(':scope > .tablist');
 const buttons=[...list.children],panels=buttons.map(b=>document.getElementById(b.getAttribute('aria-controls')));
 const mobile=matchMedia('(max-width:699px)');const accordion=group.classList.contains('stepper');
 const toggles=panels.map((panel,i)=>{if(!accordion)return null;const b=document.createElement('button');b.type='button';b.className='mobile-node';b.innerHTML=buttons[i].innerHTML;b.setAttribute('aria-controls',panel.id);panel.before(b);b.addEventListener('click',()=>{if(b.getAttribute('aria-expanded')==='true'&&!panel.hidden){panel.hidden=true;b.setAttribute('aria-expanded','false');}else activate(i);});return b;});
 let selected=0;
 function activate(index){selected=index;group.style.setProperty('--sel',index);group.style.setProperty('--n',buttons.length);buttons.forEach((b,i)=>{b.setAttribute('aria-selected',i===index);b.tabIndex=i===index?0:-1;panels[i].hidden=i!==index;if(toggles[i])toggles[i].setAttribute('aria-expanded',i===index);});}
 buttons.forEach((b,i)=>{b.addEventListener('click',()=>activate(i));b.addEventListener('keydown',e=>{let j;if(e.key==='ArrowRight')j=(i+1)%buttons.length;else if(e.key==='ArrowLeft')j=(i+buttons.length-1)%buttons.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=buttons.length-1;else return;e.preventDefault();activate(j);buttons[j].focus();});});
 function adapt(){list.hidden=accordion&&mobile.matches;list.setAttribute('aria-orientation','horizontal');toggles.forEach(t=>{if(t)t.hidden=!mobile.matches;});activate(selected);}
 mobile.addEventListener('change',adapt);adapt();
});
let current=null,pinned=false,openTimer,closeTimer;
function closeHelp(focus=false){clearTimeout(openTimer);clearTimeout(closeTimer);if(!current)return;const b=current;document.getElementById(b.getAttribute('aria-controls')).hidden=true;b.setAttribute('aria-expanded','false');current=null;pinned=false;if(focus)b.focus();}
function positionHelp(){if(!current)return;const panel=document.getElementById(current.getAttribute('aria-controls'));panel.style.cssText='';if(matchMedia('(min-width:700px)').matches){const f=current.closest('.field'),r=f.getBoundingClientRect(),br=current.getBoundingClientRect();panel.style.left=Math.max(8-r.left,Math.min(0,innerWidth-348-r.left))+'px';panel.style.top=(br.bottom-r.top+8)+'px';const p=panel.getBoundingClientRect();if(p.bottom>innerHeight-8)panel.style.top=Math.max(8-r.top,br.top-r.top-p.height-8)+'px';}}
function openHelp(b,fix=false){if(current!==b){closeHelp();current=b;pinned=fix;}else pinned=pinned||fix;document.getElementById(b.getAttribute('aria-controls')).hidden=false;b.setAttribute('aria-expanded','true');positionHelp();}
document.querySelectorAll('.help').forEach(b=>{const p=document.getElementById(b.getAttribute('aria-controls'));b.addEventListener('click',()=>{if(current===b&&pinned)closeHelp();else openHelp(b,true);});b.addEventListener('pointerenter',()=>{if(!matchMedia('(hover:hover)').matches)return;clearTimeout(closeTimer);openTimer=setTimeout(()=>openHelp(b),120);});function leave(){clearTimeout(openTimer);if(!pinned)closeTimer=setTimeout(()=>closeHelp(),200);}b.addEventListener('pointerleave',leave);p.addEventListener('pointerenter',()=>clearTimeout(closeTimer));p.addEventListener('pointerleave',leave);p.querySelector('.tip-close').addEventListener('click',()=>closeHelp(true));});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&current){e.preventDefault();closeHelp(true);}});
document.addEventListener('click',e=>{if(current&&!current.contains(e.target)&&!document.getElementById(current.getAttribute('aria-controls')).contains(e.target))closeHelp();});
window.addEventListener('resize',positionHelp);window.addEventListener('scroll',positionHelp,{passive:true});
const navLinks=[...document.querySelectorAll('.section-nav a[href^="#"]')];
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){navLinks.forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id));}}),{rootMargin:'-15% 0px -65% 0px'});navLinks.forEach(a=>{const s=document.querySelector(a.hash);if(s)observer.observe(s);});}
function invitation(show){document.getElementById('result-invitation').hidden=!show;document.querySelector('[data-author-link]').hidden=!show;document.getElementById('author-hint').hidden=show;document.querySelectorAll('[data-result-link]').forEach(a=>a.hidden=!show);}
function segments(states,label){return '<div class="segments" role="img" aria-label="'+label+'">'+states.map(x=>'<span class="'+x+'"></span>').join('')+'</div>';}
function resultButtons(){return '<div class="buttons"><button type="button" data-revise>Revisar respostas</button><button type="button" data-restart>Começar de novo</button></div>';}
// Native details stay readable without JavaScript; collapse live panels only on small screens.
const liveMedia=matchMedia('(max-width:999px)');function adaptLive(){document.querySelectorAll('.live details').forEach(d=>d.open=!liveMedia.matches);}liveMedia.addEventListener('change',adaptLive);adaptLive();
document.querySelector('[data-open-checklist]')?.addEventListener('click',()=>document.getElementById('tool-tab-1').click());
