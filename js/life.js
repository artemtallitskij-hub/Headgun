const Life={downed:false,out:0,fainted:false,muffle:false,deaths:0,score:{blue:0,red:0},cry:0,drip:0,
noise(x,z,r,team){for(const e of Combat.enemies)if(e.bot&&e.team!==team&&Math.hypot(e.x-x,e.z-z)<r){e.last={x,z};e.memory=10;}},
init(){const bar=el('div',document.body,'position:fixed;left:8px;top:8px;z-index:3;display:flex;gap:8px;font:13px monospace;text-shadow:0 0 3px #000');
 const b=el('div',bar,'padding:6px 10px;background:#7a0b0b;border:1px solid #fff6','☰ меню');b.onpointerdown=()=>this.pause();
 this.top=el('div',bar,'padding:6px;white-space:pre');
 {const s=this.scoreBox=el('div',document.body,'position:fixed;left:50%;top:6px;transform:translateX(-50%);display:flex;z-index:2;font:bold 24px system-ui;text-align:center;pointer-events:none');
  const cell=(bg,t)=>{const c=el('div',s,`background:${bg};min-width:64px;padding:2px 8px;border-bottom:3px solid ${TEAM===t?'#ffd23c':'transparent'}`);el('div',c,'font-size:10px',(t==='blue'?'СИНИЕ':'КРАСНЫЕ')+(TEAM===t?' · ТЫ':''));return el('div',c,'','0');};
  this.blue=cell('#1c4fd8dd','blue');this.red=cell('#c42a2add','red');}this.drops=el('div',document.getElementById('hud'),'position:absolute;inset:0;opacity:0');
 for(let i=0;i<14;i++){const s=6+Math.random()*22;el('i',this.drops,`position:absolute;left:${Math.random()*100}%;top:${Math.random()*100}%;width:${s}px;height:${s*1.4}px;border-radius:50%;background:#7a0000bb`);}},
pause(){UI.open('pause');UI.button('ПРОДОЛЖИТЬ','left:30%;top:35%;width:40%',()=>UI.close());UI.button('ГЛАВНОЕ МЕНЮ','left:30%;top:52%;width:40%',()=>goMode(null));UI.button('НАСТРОЙКИ','left:30%;top:69%;width:40%',()=>Settings.open());},
die(){this.deaths++;UI.open('dead');el('h2',UI.box,'text-align:center;margin-top:22vh;color:#f44','ТЫ ПОГИБ');
 UI.button('ВОЗРОДИТЬСЯ','left:30%;top:45%;width:40%',()=>{this.revive();UI.close();});UI.button('ГЛАВНОЕ МЕНЮ','left:30%;top:60%;width:40%',()=>goMode(null));},
revive(){Combat.hp=100;Body.part.fill(100);Body.bleed.fill(0);Body.inv={tour:2,band:3,med:1};Body.busy=0;Body.rag=false;this.downed=false;this.out=0;this.fainted=false;
 for(const g of GUNS){g.ammo=g.mag;g.mags=Array(g.name==='AK-47'?4:g.pellets?3:6).fill(g.mag);}
 Player.stance=0;Player.pos.set(isBot()?Bots.mid(TEAM==='red'?7:0):0,0,isBot()?Bots.mid(3):4);},
// струйка крови прямо из раны
spurt(pos,dt){if(Math.random()>dt*22)return;const r=()=>Math.random()-.5;Combat.bit(pos.clone().add(V(r()*.05,r()*.12,r()*.05)),0x8a0000,.012+Math.random()*.014,V(r()*.5,.2+Math.random()*.4,r()*.5),.55);
 if(Math.random()<.04)Combat.decal(V(pos.x+r()*.3,.012,pos.z+r()*.3),.03+Math.random()*.05,0x6a0000,V(0,1,0));},
wounds(dt,cam){const own=i=>i===0?V(0,-.1,-.2).applyQuaternion(cam.quaternion).add(cam.position):i===1?Body.fig.torso.position:i<4?Arms.arms[i-2].hand.position.clone().lerp(Arms.arms[i-2].arm.position,.6):Body.fig.legs[i-4].position;
 Body.bleed.forEach((v,i)=>{if(v)this.spurt(own(i),dt);});
 for(const e of Combat.enemies){if(!e.bot||e.pts[1].distanceTo(cam.position)>15)continue;const f=e.fig,m=[f.head,f.torso,...f.arms,...f.legs];e.bleed.forEach((v,i)=>{if(v)this.spurt(m[i].position,dt);});}},
faint(sec){if(this.out>0||Combat.hp<=0)return;this.out=sec;UI.mode&&UI.close();Manual.stop();Medic.drag=null;if(!Body.rag)Body.start(false);},
unconscious(dt){if(!this.dark)this.dark=el('div',document.getElementById('hud'),'position:absolute;inset:0;background:#000;display:flex;align-items:center;justify-content:center;opacity:0');
 if(Combat.hp<=18&&!this.fainted){this.fainted=true;this.faint(10);}if(Combat.hp>40)this.fainted=false;
 if(this.out>0){this.out=Math.max(0,this.out-dt);Input.keys={};Input.taps={};Input.moveX=Input.moveY=Input.lookX=Input.lookY=0;if(!Body.rag)Player.stance=2;}
 this.dark.textContent=this.out>0?'БЕЗ СОЗНАНИЯ '+Math.ceil(this.out):'';this.dark.style.opacity=this.out>0?Math.min(.96,this.out/2):0;},
update(dt){const P=Player,bleeding=Body.bleed.map((v,i)=>v?NAMES[i]:'').filter(Boolean);
 if(!this.downed&&Combat.hp<=35&&Combat.hp>0){this.downed=true;this.cry=0;if(!Body.rag)Body.start(false);}
 if(this.downed){if(Combat.hp>55)this.downed=false;else if(!Body.rag)P.stance=2;}
 this.muffle=!!Input.keys.KeyF;
 if(this.downed&&!this.out&&(this.cry-=dt)<=0){this.cry=2.2+Math.random();
  if(this.muffle)Sound.tone(220,150,.25,.06);else{Sound.scream();this.noise(P.pos.x,P.pos.z,18,TEAM);}}
 if(bleeding.length&&(this.drip-=dt)<=0){this.drip=.45;const at=V(P.pos.x+Math.random()*.4-.2,.012,P.pos.z+Math.random()*.4-.2);Combat.decal(at,.04+Math.random()*.07,0x6a0000,V(0,1,0));
  Combat.bit(P.pos.clone().add(V(0,P.eye*.6,0)),0x8a0000,.035,V(0,0,0),.4);}
 this.drops.style.opacity=bleeding.length?.5+Math.sin(performance.now()/300)*.3:0;
 Arms.arms.forEach((a,i)=>a.arm.material.color.set(Body.bleed[2+i]?0xcc4444:0xffffff));
 if(this.blue){this.blue.textContent=this.score.blue;this.red.textContent=this.score.red;}
 this.top.textContent=`смертей ${this.deaths}`+(this.downed?'\nРАНЕН: держи F / «рот», чтобы не кричать. Лечись':'');}
};
