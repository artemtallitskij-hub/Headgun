// карты без перезагрузки, окопы, режим «Война», экран карт и спавн-меню на полигоне
let level; // создаётся в main.js, когда готова сцена
function sky(){const w=MODE==='war';scene.background=new THREE.Color(w?0x8d9aa0:0x9fb0bd);scene.fog=new THREE.Fog(scene.background,w?18:20,w?60:70);}
function goMode(m){
 MODE=m;if(!Net.on)War.seed=Math.random()*1e9|0;TEAM=War.team||(Math.random()<.5?'red':'blue');Bots.N=m==='war'?16:8;Bots.memo=null;UI.close();Life.revive();Life.score={blue:0,red:0};
 scene.remove(level);level=new THREE.Group();scene.add(level);
 World.boxes=[];World.meshes=[];World.cover=[];Object.assign(Combat,{enemies:[],kits:[],fx:[],decals:[]});
 Props.bushes=[];Props.zones=[];Bots.open=new Set();Bots.C=m==='war'?7:3.75;Medic.drag=null;Brain.trail={red:[],blue:[]};
 Object.assign(Player,{vx:0,vz:0,vy:0,yaw:0,pitch:0});Player.pos.set(0,0,4);War.over=false;
 const rnd=Math.random;let a=War.seed|0;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 try{World.build(level);sky();Combat.init(level);Props.init(level);}finally{Math.random=rnd;}War.ui();
}
const War={over:false,hp:100,
flag(team){return{x:Bots.mid(team==='red'?Bots.N-1:0),z:Bots.mid(Bots.N/2-1)};},
spawns(mine){const out=[];for(const col of[0,7])for(const row of[0,1,2,4,5,6]){if(col===mine&&row===2)continue;out.push([Bots.mid(col),Bots.mid(row),col?'red':'blue']);}return out;},
map(add,g){const C=Bots.C,H=1.9,seen=new Set([0]),st=[0];
 while(st.length){const c=st.at(-1),n=Bots.near(c).filter(n=>!seen.has(n));if(!n.length){st.pop();continue;}const t=n[Math.random()*n.length|0];seen.add(t);st.push(t);Bots.open.add(Bots.key(c,t));}
 const tex=new THREE.TextureLoader().load('assets/soil.jpg');tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
 const soil=new THREE.MeshLambertMaterial({map:tex}),dirt=(x,y,z,w,h,d)=>{add(x,y,z,w,h,d,0x7a5a40);World.meshes.at(-1).material=soil;};
 const W=Bots.N*C;dirt(0,-1,0,W+1,1,W+1);for(const s of[-W/2,W/2]){dirt(s,0,0,1,4,W+1);dirt(0,0,s,W+1,4,1);}
 const wall=new Set();
 for(let c=0;c<Bots.N*Bots.N;c++)for(const n of Bots.near(c)){if(n<c)continue;const k=Bots.key(c,n);if(Math.random()<.35)Bots.open.add(k);if(Bots.open.has(k))continue;
  wall.add(k);const side=n===c+1;dirt(Bots.mid(c%Bots.N)+(side?C/2:0),0,Bots.mid(c/Bots.N|0)+(side?0:C/2),side?2.4:C+2.4,H,side?C+2.4:2.4);}
 // мостики из палет над окопами
 for(let c=0;c<Bots.N*Bots.N;c++)for(const[a,b,x]of[[c-1,c+1,true],[c-Bots.N,c+Bots.N,false]]){
  if(!wall.has(Bots.key(c,a))||!wall.has(Bots.key(c,b))||Math.random()<.4)continue;
  this.pallet(g,Bots.mid(c%Bots.N),H,Bots.mid(c/Bots.N|0),x?C-2.2:1.6,.18,x?1.6:C-2.2);break;}
 // палеты-укрытия и ступеньки наверх
 for(let c=0;c<Bots.N*Bots.N;c++){const col=c%Bots.N;if(col===0||col===Bots.N-1||Math.random()>.3)continue;const x=Bots.mid(col)+1.6,z=Bots.mid(c/Bots.N|0)+1.6;
  this.pallet(g,x,0,z,1.3,.65,1.3);if(Math.random()<.5)this.pallet(g,x-1.3,0,z,1.3,1.3,1.3);}
 // огромные кусты: в окопах (скрывают от ботов) и наверху
 const card=new THREE.PlaneGeometry(1,1),none=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 for(let i=0;i<260;i++){const low=i<110,x=(Math.random()-.5)*(W-4),z=(Math.random()-.5)*(W-4);
  if(Math.abs(Math.abs(x)-(W/2-C/2))<3&&Math.abs(z+C/2)<3)continue;
  const top=World.boxes.some(b=>b.max.y>1&&b.max.y<3&&x>b.min.x&&x<b.max.x&&z>b.min.z&&z<b.max.z);
  Props.put('bush',g,x,top?H:0,z,low?2.6:3.5+Math.random(),i);
  if(low&&!top)for(let j=0;j<2;j++){const m=new THREE.Mesh(card,none);m.position.set(x,.9,z);m.scale.set(1.8,1.8,1);m.rotation.y=j*1.57;m.visible=false;g.add(m);m.updateMatrixWorld();World.cover.push(m);}}
 for(const t of['red','blue']){const f=this.flag(t),col=t==='red'?0xd02020:0x2260e0;
  const pole=new THREE.Mesh(new THREE.BoxGeometry(.1,5,.1),new THREE.MeshBasicMaterial({color:0x222222}));pole.position.set(f.x,2.5,f.z);
  const cloth=new THREE.Mesh(new THREE.BoxGeometry(1.4,.8,.05),new THREE.MeshBasicMaterial({color:col,fog:false}));cloth.position.set(f.x+.75,4.5,f.z);g.add(pole,cloth);}
 const f=this.flag(TEAM);Player.pos.set(f.x,0,f.z);Player.yaw=TEAM==='red'?Math.PI/2:-Math.PI/2;},
// палета заданного размера; y — низ. Столкновения — невидимый блок
pallet(g,x,y,z,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial());m.visible=false;m.position.set(x,y+h/2,z);g.add(m);m.updateMatrixWorld();World.meshes.push(m);World.boxes.push(new THREE.Box3().setFromObject(m));
 const layers=Math.max(1,Math.round(h/.22));
 Props.load('pallet',o=>{for(let i=0;i<layers;i++){const p=Props.fit(o.clone(true),1),s=new THREE.Box3().setFromObject(p).getSize(V());p.userData.prop=1;p.scale.set(w/s.x,h/layers/s.y,d/s.z);p.position.set(x,y+i*h/layers,z);g.add(p);}});},
goal(e){if(e.role===undefined)e.role=Math.random()<.55;
 const f=this.flag(e.role?(e.team==='red'?'blue':'red'):e.team),r=e.role?1:10;return{x:f.x+(Math.random()-.5)*r,z:f.z+(Math.random()-.5)*r};},
end(win,text){if(this.over)return;this.over=true;UI.open('dead');el('h2',UI.box,'text-align:center;margin-top:20vh;color:'+(win?'#6f6':'#f55'),text);
 UI.button('ЕЩЁ РАЗ','left:30%;top:45%;width:40%',()=>goMode('war'));UI.button('ГЛАВНОЕ МЕНЮ','left:30%;top:60%;width:40%',()=>goMode(null));},
// экран карт и спавн на тестовом полигоне
ui(){const test=MODE==='test'||MODE==='sand';Life.scoreBox.style.display=isBot()?'flex':'none';
 for(const b of Arms.bands){b.visible=isBot();b.material.color.set(TEAM==='red'?0xb32020:0x2250c0);}this.sb.style.display=test?'block':'none';this.mb.style.display='none';
 const km=document.querySelector('[data-tap="KeyM"]');if(km)km.style.display=isBot()?'none':'';
 if(!test)return;const c=document.createElement('canvas');c.width=256;c.height=160;const x=c.getContext('2d');
 x.fillStyle='#072033';x.fillRect(0,0,256,160);x.fillStyle='#6cf';x.font='bold 28px sans-serif';x.textAlign='center';x.fillText('ВЫБОР КАРТЫ',128,70);x.font='18px sans-serif';x.fillText('подойди и нажми (T)',128,110);
 const s=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));s.position.set(1.8,1.4,0);s.rotation.y=-.4;level.add(s);this.screen=s;},
menu(title,list){document.exitPointerLock?.();UI.open('maps');el('h2',UI.box,'text-align:center;color:#fff',title);
 list.forEach(([name,fn],i)=>UI.button(name,`left:20%;top:${16+i*11}%;width:60%`,()=>{UI.close();fn();}));},
maps(){this.menu('КАРТА',[['ОКОПЫ — ВОЙНА',()=>goMode('war')],['БЭКРУМС — БОТЫ',()=>goMode('bots')],['ПОЛИГОН',()=>goMode('test')],['ПЕСОЧНИЦА',()=>goMode('sand')],['НАЗАД',()=>{}]]);},
spawnMenu(){const at=()=>({x:Player.pos.x-Math.sin(Player.yaw)*2.5,z:Player.pos.z-Math.cos(Player.yaw)*2.5}),foe=TEAM==='red'?'blue':'red';
 const fig=(bot,team)=>()=>{const p=at();Combat.spawn(p.x,p.z,bot,team);},thing=(n,w,h)=>()=>{const p=at();Props.put(n,level,p.x,0,p.z,w);Props.solid(level,p.x,p.z,w*.8,h,w*.8);};
 this.menu('СПАВН',[['Манекен',fig(false,foe)],['Бот-враг',fig(true,foe)],['Бот-союзник',fig(true,TEAM)],['Ящик',thing('crate1',1,1)],['Куст',()=>{const p=at();Props.put('bush',level,p.x,0,p.z,2.5);}],['Палета',()=>{const p=at();this.pallet(level,p.x,0,p.z,1.3,.4,1.3);}],['НАЗАД',()=>{}]]);},
update(dt){const P=Player,d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 // игрока ранили: свои рядом идут прикрывать
 if(Combat.hp<this.hp)for(const e of Combat.enemies)if(e.bot&&e.team===TEAM&&d(e,P.pos)<18){const f=Combat.enemies.filter(o=>o.team!==TEAM&&o.hp>0).sort((a,b)=>d(a,P.pos)-d(b,P.pos))[0];if(f){e.last={x:f.x,z:f.z};e.memory=8;}}
 this.hp=Combat.hp;
 if(MODE==='test'||MODE==='sand'){const near=this.screen&&d(P.pos,this.screen.position)<3;this.mb.style.display=near?'block':'none';if(near&&Input.taps.KeyT)this.maps();if(Input.taps.KeyN)this.spawnMenu();}
 if(MODE!=='war'||this.over)return;const foe=TEAM==='red'?'blue':'red',foes=Combat.enemies.filter(e=>e.team===foe);
 if(d(P.pos,this.flag(foe))<3)this.end(true,'ПОБЕДА: точка захвачена');
 else if(foes.every(e=>e.hp<=0))this.end(true,'ПОБЕДА: враги уничтожены');
 else if(foes.some(e=>e.hp>0&&!e.r&&d(e,this.flag(TEAM))<2))this.end(false,'ПОРАЖЕНИЕ: твою точку захватили');}
};
{const btn=(t,css,fn)=>{const b=el('button',document.body,'position:fixed;width:auto;height:auto;z-index:5;display:none;padding:10px 14px;background:#000a;color:#fff;border:1px solid #6cf;'+css,t);b.onpointerdown=e=>{e.stopPropagation();fn();};return b;};
 War.sb=btn('СПАВН (N)','left:8px;top:56px',()=>War.spawnMenu());War.mb=btn('🗺 ВЫБРАТЬ КАРТУ (T)','left:50%;top:60%;transform:translateX(-50%)',()=>War.maps());
 const up=Combat.update;Combat.update=function(dt,cam){up.call(this,dt,cam);War.update(dt);};
 const die=Life.die;Life.die=function(){if(MODE!=='war')return die.call(this);War.end(false,'ПОРАЖЕНИЕ: ты погиб');};}

// ===== 30 участников, скрытие невидимого, меню серверов =====
War.cfg={total:60,mark:20,friends:[]};
War.spawns=function(mine){const out=[],n=this.cfg.total/2,N=Bots.N,m=N/2-1;
 for(const col of[N-1,0]){const team=col?'red':'blue';let need=n-(team===TEAM?1:0);
  for(const c of[col,col?col-1:1])for(const r of[0,1,-1,2,-2,3,-3,4])for(const off of[-1.1,1.1])if(need>0&&!(c===col&&!r&&(team===TEAM))){out.push([Bots.mid(c),Bots.mid(m+r)+off,team]);need--;}}
 return out;};
// есть ли прямая видимость (по коробкам — намного дешевле, чем по сеткам)
const losRay=new THREE.Ray(),losHit=new THREE.Vector3();
function clear(from,to,extra){losRay.origin.copy(from);losRay.direction.copy(to).sub(from);const d=losRay.direction.length();losRay.direction.normalize();
 const stop=b=>losRay.intersectBox(b,losHit)&&losHit.distanceTo(from)<d;
 return !World.boxes.some(stop)&&!(extra&&World.cover.some(m=>stop(m.userData.box||(m.userData.box=new THREE.Box3().setFromObject(m)))));}
// боты ищут цель не каждый кадр, а ~4 раза в секунду
Bots.foe=function(e,cam){const now=performance.now();let c=e.fc;
 if(!c||now>c.until||(c.t.bot&&c.t.bot.r)||(c.t.player&&Combat.hp<=0)){
  const list=[];if(e.team!==TEAM&&Combat.hp>0)list.push({player:true,x:Player.pos.x,z:Player.pos.z,at:cam.position});
  for(const o of Combat.enemies)if(o.team!==e.team&&!o.r)list.push({bot:o,x:o.x,z:o.z,at:o.pts[1]});
  list.sort((a,b)=>Math.hypot(a.x-e.x,a.z-e.z)-Math.hypot(b.x-e.x,b.z-e.z));
  const from=V(e.x,e.r?e.pts[1].y+.2:(e.y||0)+1.6,e.z);let seen;
  for(const t of list){const dx=t.at.x-e.x,dz=t.at.z-e.z,d=Math.hypot(dx,dz);if(d>=25)break;
   if(((dx*Math.sin(e.yaw)+dz*Math.cos(e.yaw))/(d||1)>.3||d<2.5||e.r)&&clear(from,t.at,true)){seen=t;seen.see=true;break;}}
  c=e.fc={t:seen||list[0]||{x:e.home[0],z:e.home[1]},until:now+200+Math.random()*150};}
 const t=c.t;if(t.player){t.x=Player.pos.x;t.z=Player.pos.z;}else if(t.bot){t.x=t.bot.x;t.z=t.bot.z;t.at=t.bot.pts[1];}return t;};
// кого не видно — не рисуется
let cullT=0;const look=new THREE.Vector3();
War.cull=function(dt){cam.getWorldDirection(look);const again=(cullT-=dt)<=0;if(again)cullT=.1;
 for(const e of Combat.enemies){
  if(again){const p=e.pts[2],d=p.distanceTo(cam.position);let vis=d<3;
   if(!vis&&d<60&&p.clone().sub(cam.position).normalize().dot(look)>.2){const sx=(p.z-cam.position.z)/d*.4,sz=(cam.position.x-p.x)/d*.4;
    vis=[e.pts[0],p,e.pts[1].clone().add(V(sx,0,sz)),e.pts[1].clone().add(V(-sx,0,-sz)),e.pts[11]].some(q=>clear(cam.position,q));}
   e.hidden=!vis;e.far=d>22;}
  const set=(o,h)=>o.traverse(x=>x.layers.set(h?1:0));
  for(const m of e.fig.meshes)set(m,e.hidden);if(e.gun)set(e.gun,e.hidden||e.far);
  if(e.tag){e.tag.visible=!e.hidden;e.tag.position.copy(e.pts[0]).y+=.45;}}
 if(again)for(const o of level.children)if(o.userData.prop)o.visible=Math.hypot(o.position.x-cam.position.x,o.position.z-cam.position.z)<45;};
const step=War.update;War.update=function(dt){step.call(this,dt);this.cull(dt);};
// друзья пока играют ботами: занимают места в твоей команде, над ними имя
const enter=goMode;goMode=function(m){enter(m);if(m!=='war')return;
 Combat.enemies.filter(e=>e.team===TEAM).slice(0,War.cfg.friends.length).forEach((e,i)=>{const c=document.createElement('canvas');c.width=256;c.height=48;const x=c.getContext('2d');
  x.font='bold 30px sans-serif';x.textAlign='center';x.fillStyle='#7f7';x.fillText(War.cfg.friends[i],128,34);
  e.tag=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));e.tag.scale.set(1.4,.26,1);level.add(e.tag);});};
