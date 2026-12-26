// оружие ботов: АК или дробовик + глок, перезарядка, смена, подбор с убитых
const BotGuns={
MAG:[30,17,8],SPARE:[90,Infinity,24],
reset(e){e.w0=Math.random()<.3?2:0;e.w=e.w0;e.am=[30,17,8];e.ammo=e.am[e.w];e.spare=this.SPARE[e.w0];e.looted=false;e.job='';e.hide=e.threat=null;e.prevHp=100;e.focus=0;},
dry(e){return e.spare<=0&&(e.w===e.w0?e.ammo:e.am[e.w0])<=0;},
swap(e,w){e.am[e.w]=e.ammo;e.next=w;e.job='swap';e.busy=.6;},
// труп рядом, чьё оружие пригодится, когда свои патроны кончились
want(e){if(!this.dry(e))return null;let best=null,bd=20;
 for(const o of Combat.enemies){if(o===e||!o.r||o.hp>0||o.looted||!o.am)continue;const p=o.pts[2],d=Math.hypot(p.x-e.x,p.z-e.z);if(d<bd){bd=d;best={x:p.x,z:p.z,o,d};}}
 return best;},
body(e,foe,dt){
 const near=Math.hypot(e.x-Player.pos.x,e.z-Player.pos.z)<10;
 if(e.busy>0){
  if((e.busy-=dt)>0)return;
  if(e.job==='reload'){
   if(e.w===2){if(e.spare>0){e.ammo++;e.spare--;if(near)Sound.noise(.06,.3,2500,0,'highpass');}
     if(e.ammo<8&&e.spare>0&&!(foe.see&&e.ammo>1)){e.busy=.55;return;}}
   else{const n=Math.min(this.MAG[e.w]-e.ammo,e.spare);e.ammo+=n;e.spare-=e.w===1?0:n;}}
  else if(e.job==='swap'){e.w=e.next;e.ammo=e.am[e.w];}
  else if(e.job==='heal')e.hp=100;
  e.job='';return;}
 const loot=this.want(e);
 if(loot&&loot.d<1.4){const o=loot.o;o.looted=true;e.w0=o.w0;e.am[e.w0]=this.MAG[e.w0];e.spare=this.SPARE[e.w0];this.swap(e,e.w0);return;}
 const spare=e.w===1?Infinity:e.spare,d=Math.hypot(foe.x-e.x,foe.z-e.z);
 if(!e.ammo){
  // враг близко: быстрее достать пистолет, чем перезаряжаться
  if(e.w!==1&&((foe.see&&d<10)||spare<=0))this.swap(e,1);else this.reload(e,near);}
 else if(!foe.see){
  if(e.w===1&&!this.dry(e))this.swap(e,e.w0);
  else if(e.ammo<this.MAG[e.w]*.4&&spare>0)this.reload(e,near);
  else if(e.hp<70){e.job='heal';e.busy=3;}}},
reload(e,near){e.job='reload';e.busy=e.w===2?.55:e.w===1?1.6:2.4;if(near&&e.w!==2)Sound.gunReload(0,.3);},
fire(e,from,foe){if(e.bot&&(e.busy>0||!e.ammo))return;if(e.ready>0||(e.react-=.016)>0)return;
 const to=foe.at.clone().sub(from),d=to.length();to.normalize();
 const sg=e.w===2;if(sg&&d>12)return;
 e.react=sg?.9+Math.random()*.4:e.w===1?.3+Math.random()*.3:.2+Math.random()*.35;e.ammo--;
 const start=from.clone().addScaledVector(to,.6);
 Sound.shot(e.w,Math.max(.08,.5-d*.02));Combat.muzzle(start,to);
 for(let i=0;i<(sg?5:1);i++)Combat.tracer(start,foe.at.clone().add(V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(sg?.7:0)));
 const boost=(sg?(d<6?2:1):1)*(.6+Math.min(e.focus||0,2)*.3),weak=e.w===1?.7:1;
 if(foe.player){if(Math.random()<(.4-Player.speed*.03-Player.stance*.07)*boost*weak){Body.damage();if(sg&&d<4)Body.damage();}}
 else if(Math.random()<.4*boost*weak){const o=foe.bot,i=Math.random()*6|0;o.bleed[i]=1;o.part[i]=Math.max(0,o.part[i]-40);o.hp-=sg?50:34;if(o.hp<=0&&!o.r){o.r=Rag.make(o.pts,V(0,0,0));Rag.push(o.r,o.pts[1],to,3);}}},
// левая рука тянется к поясу и обратно, пока идёт перезарядка
hands(e,p){if(!(e.busy>0)||(e.job!=='reload'&&e.job!=='swap'))return;
 const T=e.job==='swap'?.6:e.w===2?.55:e.w===1?1.6:2.4,k=Math.sin(Math.PI*Math.max(0,Math.min(1,1-e.busy/T)));
 p[5].lerp(p[2],k*.85);p[4].lerp(p[1],k*.25);if(e.job==='swap'){p[8].lerp(p[2],k*.7);}},
draw(e){const src=GUNS[e.w].obj.children[0];
 if(e.shown!==e.w&&src){e.gun.clear();e.gun.add(src.clone());e.shown=e.w;}
 e.gun.visible=!e.looted;
 if(e.r){e.gun.position.copy(e.pts[8]).y+=.05;e.gun.rotation.set(0,e.yaw,1.4);return;}
 e.gun.position.copy(e.pts[5]).lerp(e.pts[8],.6);if(e.busy>0&&e.job==='reload')e.gun.position.copy(e.pts[8]);e.gun.position.y+=.05;
 const r=e.busy>0&&e.job==='reload';e.gun.rotation.set(r?.45:0,e.yaw+Math.PI,r?.6:0,'YXZ');}
};
Brain.body=(e,foe,dt)=>BotGuns.body(e,foe,dt);
Bots.fire=(e,from,foe)=>BotGuns.fire(e,from,foe);

// тактика: укрытия, реакция на попадания, связь, фланги, уклонение
const BotAI={
sense(e,foe,dt){
 e.focus=foe.see?(e.focus||0)+dt:0;
 // попали, а врага не видит: разворачивается к ближайшему противнику и ищет его
 if(e.hp<(e.prevHp??100)&&!foe.see){const t=foe.bot||Combat.hp>0&&e.team!==TEAM;if(t){e.last={x:foe.x,z:foe.z};e.memory=8;e.yaw=Math.atan2(foe.x-e.x,foe.z-e.z);}}
 if(e.hp<(e.prevHp??100)){e.under=2.5;const t=foe.see?foe:(foe.bot||e.team!==TEAM?foe:null);
  if(t){e.threat={x:t.x,z:t.z};for(const o of Combat.enemies)if(o!==e&&o.bot&&o.team===e.team&&Math.hypot(o.x-e.x,o.z-e.z)<12){o.last={x:t.x,z:t.z};o.memory=8;}}}
 e.under=(e.under||0)-dt;e.prevHp=e.hp;
 if(foe.see){ // сообщает своим рядом
  for(const o of Combat.enemies)if(o!==e&&o.bot&&o.team===e.team&&!(o.memory>6)&&Math.hypot(o.x-e.x,o.z-e.z)<14){o.last={x:foe.x,z:foe.z};o.memory=8;}
  e.threat={x:foe.x,z:foe.z};}},
hidden(x,z,t){const from=V(t.x,1.55,t.z),to=V(x,1.3,z).sub(from),d=to.length();
 return new THREE.Raycaster(from,to.normalize(),0,d).intersectObjects(World.meshes).length>0;},
// точка, где враг не видит: нужна при перезарядке, ранении и пустом оружии
cover(e,foe,dt){
 const need=e.threat&&(e.busy>0||e.hp<50||!e.ammo||e.under>0&&(e.hp<85||!foe.see));
 if(!need){e.hide=null;return null;}
 e.think=(e.think||0)-dt;
 if(e.think<=0){e.think=1;
  if(!e.hide||!this.hidden(e.hide.x,e.hide.z,e.threat)){
   e.hide=null;const start=Bots.cell(e.z)*Bots.N+Bots.cell(e.x),q=[[start,0]],seen=new Set([start]);
   for(const[c,n]of q){
    for(const[ox,oz]of[[0,0],[1.1,1.1],[-1.1,1.1],[1.1,-1.1],[-1.1,-1.1]]){const x=Bots.mid(c%Bots.N)+ox,z=Bots.mid(c/Bots.N|0)+oz;
     if(!Player.hits(x,.35,z,1.2)&&this.hidden(x,z,e.threat)){e.hide={x,z};break;}}
    if(e.hide)break;
    if(n<3)for(const m of Bots.near(c))if(!seen.has(m)&&Bots.open.has(Bots.key(c,m))){seen.add(m);q.push([m,n+1]);}}}}
 return e.hide;},
// каждый третий не бежит в лоб, а заходит сбоку
flank(e,g){if(e.id===undefined)e.id=Math.random();
 if(e.id>.35||Math.hypot(g.x-e.x,g.z-e.z)<6)return g;
 const c=Bots.cell(g.z)*Bots.N+Bots.cell(g.x),n=Bots.near(c).filter(n=>Bots.open.has(Bots.key(c,n)));
 if(!n.length)return g;const m=n[n.length*e.id/.36|0];return{x:Bots.mid(m%Bots.N),z:Bots.mid(m/Bots.N|0)};},
// непредсказуемое уклонение, чаще когда ты целишься в бота
strafe(e,foe,dt){e.st=(e.st||0)-dt;
 if(e.st<=0){const dx=e.x-Player.pos.x,dz=e.z-Player.pos.z,d=Math.hypot(dx,dz)||1,
   aimed=foe.player&&(-Math.sin(Player.yaw)*dx-Math.cos(Player.yaw)*dz)/d>.97;
  e.st=aimed?.25+Math.random()*.35:.6+Math.random()*1.2;e.sd=!aimed&&Math.random()<.25?0:Math.random()<.5?-1:1;}
 return e.sd;}
};
