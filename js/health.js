const NAMES=['Голова','Тело','Левая рука','Правая рука','Левая нога','Правая нога'];
const el=(tag,parent,css,text='')=>{const d=parent.appendChild(document.createElement(tag));d.style.cssText=css;d.textContent=text;return d;};
const UI={mode:null,sel:2,
init(){this.box=el('div',document.body,'position:fixed;inset:0;background:#000c;display:none;z-index:5;touch-action:none');
 this.bar=el('div',document.body,'position:fixed;left:50%;bottom:6px;transform:translateX(-50%);display:flex;gap:4px;z-index:2;white-space:pre');
 this.slots=[0,1,2,3,4,5,6].map(i=>{const s=el('div',this.bar,'width:54px;height:46px;background:#0009;border:2px solid #fff4;font:10px monospace;text-align:center;padding-top:2px');s.onpointerdown=()=>this.pick(i);return s;});this.bar.prepend(this.slots[5]);this.bar.insertBefore(this.slots[6],this.slots[2]);},
pick(i){if(i===5){Medic.item=null;Manual.stop();Arms.reload=0;Arms.fists=true;return;}
  const w=i===6?2:i<2?i:-1;
  if(w>=0){Medic.item=null;if(Arms.cur===w&&!Arms.fists)return;
  if(w!==1&&Body.rag){Sound.noise(.1,.3,600);return;} // АК за спиной, прижат телом
  Manual.stop();Arms.reload=0;Arms.fists=false;Arms.cur=w;Arms.draw=.5;Sound.noise(.3,.3,1500);}else Body.use(['band','tour','med'][i-2]);},
hud(){this.slots.forEach((s,i)=>{const g=GUNS[i];
 if(i===6){const q=GUNS[2];s.textContent=`7 SPAS\n${q.ammo}\n${q.mags.map(n=>'▁▃▅▇█'[Math.min(4,n/q.mag*4|0)]).join('')}`;s.style.borderColor=Arms.cur===2&&!Medic.item&&!Arms.fists?'#fc3':'#fff4';return;}
 if(i===5){s.textContent='6\nкулаки';s.style.borderColor=Arms.fists&&!Medic.item?'#fc3':'#fff4';return;}
 s.textContent=i<2?`${i+1} ${i?'Glock':'AK'}\n${g.ammo}\n${g.mags.map(n=>'▁▃▅▇█'[Math.min(4,n/g.mag*4|0)]).join('')}`:`${i+1}\n${ITEMS[['band','tour','med'][i-2]].name}\nx${Body.inv[['band','tour','med'][i-2]]}`;
 s.style.borderColor=(i<2?i===Arms.cur&&!Medic.item&&!Arms.fists:Medic.item===['band','tour','med'][i-2])?'#fc3':'#fff4';});},
open(mode){this.mode=mode;Input.ui=true;Input.keys={};this.box.style.display='block';this.box.innerHTML='';document.exitPointerLock?.();},
close(){this.mode=null;Input.ui=false;this.box.style.display='none';if(!document.body.classList.contains('mobile'))document.body.requestPointerLock?.();},
button(text,css,fn){const b=el('div',this.box,'position:absolute;padding:8px;border:1px solid #fff8;background:#222;text-align:center;'+css,text);b.onclick=fn;return b;},
health(){this.open('health');this.draw();},
draw(){this.box.innerHTML='';
 [[42,8,16,13],[38,22,24,27],[26,22,11,27],[63,22,11,27],[38,50,11.5,28],[50.5,50,11.5,28]].forEach(([x,y,w,h],i)=>
  this.button(`${NAMES[i]} ${Body.part[i]|0}%${Body.bleed[i]?' 🩸':''}`,`left:${x}%;top:${y}%;width:${w}%;height:${h}%;box-sizing:border-box;font-size:11px;background:hsl(${Body.part[i]*1.1} 60% 30%);${i===this.sel?'border:3px solid #fff':''}`,()=>{this.sel=i;this.draw();}));
 const set=(v,b)=>()=>{const i=this.sel;Body.part[i]=v;Body.bleed[i]=b;if(!v&&i<2)Combat.hp=0;this.draw();};
 [['ранить',set(50,1)],['сломать',set(15,0)],['уничтожить',set(0,1)],['вылечить',set(100,0)],['закрыть',()=>this.close()]]
  .forEach(([t,f],n)=>this.button(t,`left:${2+n*19.6}%;bottom:8%;width:17%;box-sizing:border-box;font-size:12px`,f));}
};
