const Input={keys:{},taps:{},lookX:0,lookY:0,moveX:0,moveY:0,active:false};
(()=>{
let mobile=matchMedia('(pointer:coarse)').matches;
try{const d=localStorage.getItem('device');if(d)mobile=d==='phone';}catch(e){}
document.body.classList.toggle('mobile',mobile);
// выбор «телефон / компьютер» без перезапуска
Input.setDevice=phone=>{mobile=phone;document.body.classList.toggle('mobile',phone);Input.keys={};Input.taps={};Input.moveX=Input.moveY=0;
 if(phone)document.exitPointerLock?.();try{localStorage.setItem('device',phone?'phone':'pc');}catch(e){}};
addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat&&Input.active&&!UI.mode)Life.pause();});
const start=document.getElementById('start');
start.onclick=()=>{start.style.display='none';Input.active=true;
 if(!mobile)document.body.requestPointerLock?.();
 else document.documentElement.requestFullscreen?.().catch(()=>{});};
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&!mobile&&!Input.ui){start.style.display='flex';Input.active=false;Input.keys={};}});
addEventListener('keydown',e=>{if(!e.repeat)Input.taps[e.code]=true;Input.keys[e.code]=true;if(e.code==='Space')e.preventDefault();});
addEventListener('keyup',e=>Input.keys[e.code]=false);
addEventListener('mousemove',e=>{if(document.pointerLockElement){Input.lookX+=e.movementX;Input.lookY+=e.movementY;}});
addEventListener('mousedown',e=>{if(document.pointerLockElement){e.preventDefault();Input.keys[['Fire','Hand','Aim'][e.button]]=true;}});
addEventListener('mouseup',e=>Input.keys[['Fire','Hand','Aim'][e.button]]=false);
addEventListener('contextmenu',e=>e.preventDefault());
for(const b of document.querySelectorAll('button')){
 const {hold,tap}=b.dataset;
 b.onpointerdown=()=>{if(hold)Input.keys[hold]=true;else Input.taps[tap]=true;};
 b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{if(hold)Input.keys[hold]=false;};
}
const stick=document.getElementById('stick'),knob=document.getElementById('knob');
let sid=null,lid=null,lx=0,ly=0;
const move=e=>{const r=stick.getBoundingClientRect();let x=(e.clientX-r.left-65)/50,y=(e.clientY-r.top-65)/50;const l=Math.max(1,Math.hypot(x,y));x/=l;y/=l;Input.moveX=x;Input.moveY=-y;knob.style.transform=`translate(${x*40}px,${y*40}px)`;};
const stop=()=>{sid=null;Input.moveX=Input.moveY=0;knob.style.transform='';};
stick.onpointerdown=e=>{sid=e.pointerId;stick.setPointerCapture(sid);move(e);};
stick.onpointermove=e=>{if(e.pointerId===sid)move(e);};
stick.onpointerup=stick.onpointercancel=stop;
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.target.tagName==='CANVAS'){lid=e.pointerId;lx=e.clientX;ly=e.clientY;}});
addEventListener('pointermove',e=>{if(e.pointerId===lid){Input.lookX+=(e.clientX-lx)*2;Input.lookY+=(e.clientY-ly)*2;lx=e.clientX;ly=e.clientY;}});
})();

// настройка расположения кнопок: меню → «КНОПКИ», тащи пальцем
const Layout={key:'layout1',pos:{},on:false,drag:null,
items(){return[...document.querySelectorAll('button'),document.getElementById('stick'),typeof UI!=='undefined'&&UI.bar].filter(Boolean);},
id(b){return typeof UI!=='undefined'&&b===UI.bar?'bar':b.id||b.dataset.hold||b.dataset.tap||b.textContent;},
apply(){for(const b of this.items()){const p=this.pos[this.id(b)];b.style.translate=p?`${p[0]*innerWidth}px ${p[1]*innerHeight}px`:'';}},
save(){try{localStorage.setItem(this.key,JSON.stringify(this.pos));}catch(e){}},
edit(){UI.close();this.on=true;this.was=Input.active;Input.active=false;Input.keys={};
 this.panel=el('div',document.body,'position:fixed;left:50%;top:40%;transform:translateX(-50%);z-index:20;display:flex;gap:8px;font:14px monospace;color:#fff');
 const btn=(t,f)=>{const d=el('div',this.panel,'padding:12px 16px;background:#222;border:1px solid #fff8',t);d.onclick=f;};
 btn('ГОТОВО',()=>this.done());btn('СБРОС',()=>{this.pos={};this.apply();this.save();});
 for(const b of this.items())b.style.outline='2px dashed #fc3';},
done(){this.on=false;this.drag=null;this.panel.remove();for(const b of this.items())b.style.outline='';this.save();Input.active=this.was;}};
try{Layout.pos=JSON.parse(localStorage.getItem(Layout.key))||{};}catch(e){}
for(const type of['pointerdown','pointermove','pointerup','pointercancel'])addEventListener(type,e=>{
 if(!Layout.on||Layout.panel.contains(e.target))return;
 e.stopImmediatePropagation();e.preventDefault();
 if(type==='pointerdown'){const b=Layout.items().find(b=>b.contains(e.target));
  if(b){const p=Layout.pos[Layout.id(b)]||[0,0];Layout.drag={b,pid:e.pointerId,x:e.clientX,y:e.clientY,p};}}
 else if(Layout.drag&&e.pointerId===Layout.drag.pid){
  if(type!=='pointermove'){Layout.drag=null;return;}
  const d=Layout.drag;Layout.pos[Layout.id(d.b)]=[d.p[0]+(e.clientX-d.x)/innerWidth,d.p[1]+(e.clientY-d.y)/innerHeight];Layout.apply();}},true);
addEventListener('resize',()=>Layout.apply());

// весь экран на телефоне: с первого касания, в меню и в игре; если вышел — вернётся по следующему нажатию
function goFull(){
 if(!matchMedia('(pointer:coarse)').matches||document.fullscreenElement||document.webkitFullscreenElement)return;
 const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;
 if(f)try{f.call(d,{navigationUI:'hide'})?.catch(()=>{});}catch(e){}}
for(const t of['touchend','click'])addEventListener(t,goFull,true);

// настройки: вкладка в главном меню и в меню паузы
const Settings={v:{quality:matchMedia('(pointer:coarse)').matches?'mid':'high',flicker:1,blur:1,shake:1},box:null,
save(){try{localStorage.setItem('settings',JSON.stringify(this.v));}catch(e){}},
open(){this.close();const inGame=!!MODE;
 const box=this.box=document.body.appendChild(document.createElement('div'));
 box.style.cssText='position:fixed;inset:0;z-index:10000;background:#120303f2;overflow:auto;touch-action:pan-y;color:#fff;font:15px system-ui;padding:16px';
 const col=box.appendChild(document.createElement('div'));col.style.cssText='max-width:460px;margin:0 auto';
 const add=(text,fn,head)=>{const d=col.appendChild(document.createElement('div'));d.textContent=text;
  d.style.cssText=head?'font:bold 22px system-ui;margin:4px 0 12px':'padding:11px 14px;margin:6px 0;background:#0008;border-left:4px solid #f22;white-space:pre-wrap';if(fn)d.onclick=fn;};
 const pick=(label,key,list)=>{const i=Math.max(0,list.findIndex(o=>o[0]===this.v[key]));
  add(label+': '+list[i][1],()=>{this.v[key]=list[(i+1)%list.length][0];this.save();if(typeof applyGraphics==='function')applyGraphics();this.open();});};
 const power=[[1,'обычно'],[.5,'слабо'],[0,'выкл']],phone=document.body.classList.contains('mobile');
 add('НАСТРОЙКИ',null,true);
 pick('Графика','quality',[['low','низкая (быстрее)'],['mid','средняя'],['high','высокая']]);
 pick('Мерцание камеры','flicker',power);pick('Размытие в движении','blur',power);pick('Тряска камеры','shake',power);
 add('Управление: '+(phone?'телефон':'компьютер'),()=>{Input.setDevice(!phone);this.open();});
 if(inGame&&phone)add('Расположение кнопок',()=>{this.close();Layout.edit();});
 if(!phone)add(['W A S D — идти · Shift — бежать','ЛКМ — стрелять / удар / лечить · ПКМ — прицел','Колесо (нажать) — ручная перезарядка · R — перезарядка','1 AK · 2 Glock · 3 бинт · 4 жгут · 5 аптечка · 6 кулаки · 7 SPAS','G — жгут · B — бинт · H — аптечка','Space — прыжок / встать; на бегу — нырок','C — присесть · Z — лечь; на бегу — подкат · V — упасть','Q / E — выглянуть · E — тащить раненого','F — не кричать · M — здоровье · P — меню · Esc — мышь'].join('\n'));
 add('НАЗАД',()=>this.close());},
close(){if(this.box){this.box.remove();this.box=null;}}};
try{Object.assign(Settings.v,JSON.parse(localStorage.getItem('settings'))||{});}catch(e){}
// кнопка только в главном меню (в паузе своя): меню само вставляет её в себя
const cfgBtn=(()=>{const b=document.createElement('div');b.textContent='⚙ НАСТРОЙКИ';
 b.style.cssText='position:fixed;right:12px;top:12px;z-index:9999;padding:12px 16px;background:#000a;border-left:4px solid #f22;color:#fff;font:15px system-ui;cursor:pointer';
 b.onclick=e=>{e.stopPropagation();Settings.open();};return b;})();
