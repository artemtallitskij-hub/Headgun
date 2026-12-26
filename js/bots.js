const Bots={N:8,C:3.75,open:new Set(),
mid(i){return (i-(this.N-1)/2)*this.C;},cell(v){return Math.max(0,Math.min(this.N-1,Math.floor(v/this.C+this.N/2)));},
key(a,b){return a<b?a+'-'+b:b+'-'+a;},
near(c){const N=this.N,x=c%N,z=c/N|0;return[x>0&&c-1,x<N-1&&c+1,z>0&&c-N,z<N-1&&c+N].filter(n=>n!==false);},
map(add,scene){const seen=new Set([0]),st=[0];
 while(st.length){const c=st.at(-1),n=this.near(c).filter(n=>!seen.has(n));if(!n.length){st.pop();continue;}const t=n[Math.random()*n.length|0];seen.add(t);st.push(t);this.open.add(this.key(c,t));}
 for(let c=24;c<31;c++)this.open.add(this.key(c,c+1)); // главный коридор
 const Y=0xc8b75a,rnd=()=>Math.random()-.5;for(const s of[-15,15]){add(s,0,0,.3,3,30,Y);add(0,0,s,30,3,.3,Y);}
 for(let c=0;c<64;c++)for(const n of this.near(c)){if(n<c)continue;const k=this.key(c,n);if(Math.random()<.04)this.open.add(k);if(this.open.has(k))continue;
  const side=n===c+1,x=this.mid(c%8)+(side?1.875:0),z=this.mid(c/8|0)+(side?0:1.875);
  const wall=(off,len,h)=>add(x+(side?0:off),0,z+(side?off:0),side?.3:len,h,side?len:.3,Y);
  if(Math.random()<.1){this.open.add(k); // пролом
   wall(-1.33,1.2,3);wall(1.33,1.2,1.6+Math.random());wall(-.55,.35,.35);
   for(let i=0;i<3;i++)add(x+rnd()*1.6,0,z+rnd()*1.6,.3,.12+Math.random()*.15,.25,0x9a8c50);
  }else wall(0,4.05,3);}
 // укрытия: шкафы и ящики по углам клеток
 for(let c=0;c<64;c++)if(Math.random()<.2){const x=this.mid(c%8)+(rnd()<0?-1.15:1.15),z=this.mid(c/8|0)+(rnd()<0?-1.15:1.15);
  if(Math.random()<.5)add(x,0,z,.9,2,.6,0x6d6f62);else add(x,0,z,1.2,1.1,1.2,0x8a6a3a);}
 for(let c=0;c<64;c++)if(c!==24&&c!==31&&Math.random()<.4){const x=this.mid(c%8)+(rnd()<0?-1.15:1.15),z=this.mid(c/8|0)+(rnd()<0?-1.15:1.15),h=Math.random()<.5?1.1:.6;
  if(World.boxes.some(b=>b.min.y<.5&&b.max.y<2.9&&x>b.min.x-.7&&x<b.max.x+.7&&z>b.min.z-.7&&z<b.max.z+.7))continue;
  add(x,0,z,1.2,h,1.2,0x8a6a3a);if(h>1&&Math.random()<.4)add(x,h,z,1.2,.6,1.2,0x8a6a3a);}
 // заросли: за ними боты тебя не видят, пройти можно
 const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');
 for(let i=0;i<170;i++){const a=Math.random()*7,d=Math.sqrt(Math.random())*54;g.fillStyle=`hsl(${80+Math.random()*45} 55% ${25+Math.random()*30}%)`;g.beginPath();g.ellipse(64+Math.cos(a)*d,64+Math.sin(a)*d,11,5,Math.random()*3,0,7);g.fill();}
 const leaf=new THREE.PlaneGeometry(1,1),lm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),alphaTest:.5,side:THREE.DoubleSide});
 const card=(x,y,z,s,a)=>{const m=new THREE.Mesh(leaf,lm);m.position.set(x,y,z);m.scale.set(s,s,1);m.rotation.y=a;scene.add(m);return m;};
 for(let i=0;i<14;i++){const x=this.mid(Math.random()*8|0)+rnd()*3,z=this.mid(Math.random()*8|0)+rnd()*3;
  if(Props.nearTable(x,z))continue;Props.bushes.push([x,z]);
  for(let j=0;j<4;j++){const m=card(x+rnd()*.3,.55,z+rnd()*.3,1.2+Math.random()*.3,j*.8);m.visible=false;World.cover.push(m);}
  Props.put('bush',scene,x,0,z,1.8,i);}
 for(let i=0;i<20;i++){const s=rnd()<0?-14.5:14.5,t=rnd()*28,side=rnd()<0;if(!Props.nearTable(side?s:t,side?t:s))Props.put('bush',scene,side?s:t,0,side?t:s,1+Math.random()*.8,i);}
 for(let c=0;c<64;c++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.8),new THREE.MeshBasicMaterial({color:0xfffbe8}));m.rotation.x=Math.PI/2;m.position.set(this.mid(c%8),2.99,this.mid(c/8|0));scene.add(m);}
 add(0,3,0,30,.2,30,0xd8d0a0);scene.add(new THREE.HemisphereLight(0xfffbe0,0xd8c880,.8));
 Player.pos.set(this.mid(TEAM==='red'?7:0),0,this.mid(3));Player.yaw=TEAM==='red'?Math.PI/2:-Math.PI/2;},
path(from,to){const k=from*1000+to,memo=this.memo||(this.memo=new Map());if(memo.has(k))return memo.get(k);const prev={[to]:to},q=[to];for(const c of q)for(const n of this.near(c))if(!(n in prev)&&this.open.has(this.key(c,n))){prev[n]=c;q.push(n);}memo.set(k,prev[from]);return prev[from];},
pose(e,dt=0){const s=Math.sin(e.yaw),c=Math.cos(e.yaw),base=V(e.x,e.y||0,e.z);
 const p=Rag.STAND.map(([x,y,z],i)=>{if(e.bot&&[4,5,7,8].includes(i)){y=i%3===2?1.3:1.18;z=i%3===2?(i===8?.3:.52):.2;x=i===5?.02:i===8?.1:x*.8;}
  return V(e.x+x*c+z*s,y+(e.y||0),e.z-x*s+z*c);});
 const feet=Gait.update(e,base,e.yaw,e.vx||0,e.vz||0,dt),bob=(feet[0].y+feet[1].y-.14)*.25;
 p.slice(0,9).forEach(v=>v.y+=bob);p[0].x+=(e.vx||0)*.03;p[1].x+=(e.vx||0)*.02;
 [[9,feet[1]],[12,feet[0]]].forEach(([i,f])=>{const[k,ft]=Arms.ik(p[i],f,V(s,0,c),.45);p[i+1]=k;p[i+2]=ft;});
 if(e.bot)BotGuns.hands(e,p);
 return p;},
rise(e){const pv=e.r.pts[2].p;e.from=e.pts.map(v=>v.clone());e.x=pv.x;e.z=pv.z;e.y=Body.floor({x:e.x,z:e.z},pv.y);e.vx=e.vz=e.vy=0;e.r=null;e.f=null;e.tackle=false;e.up=.8;},
fly(e,dt){const P=Player;e.leap-=dt;e.vx=e.lx;e.vz=e.lz;
 const nx=e.x+e.lx*dt,nz=e.z+e.lz*dt;if(!P.hits(nx,(e.y||0)+.35,nz,1.2)){e.x=nx;e.z=nz;}
 e.vy-=13*dt;e.y=(e.y||0)+e.vy*dt;const g=Body.floor({x:e.x,z:e.z},e.y-e.vy*dt),land=e.y<=g;if(land){e.y=g;e.vy=0;}
 e.pts=this.pose(e,dt);const s=Math.sin(e.yaw),c=Math.cos(e.yaw);
 e.pts.forEach(v=>{const h=Math.max(0,v.y-e.y-.9);v.x+=s*h*.6;v.z+=c*h*.6;}); // корпус вперёд
 e.fig.draw(e.pts);
 if(Math.hypot(e.x-P.pos.x,e.z-P.pos.z)<.75&&Math.abs(e.y-P.pos.y)<1.3&&Combat.hp>0){
  e.leap=0;this.knock(e,false);e.tackle=true;e.down=1.8;
  if(!Body.rag)Body.start(false);Body.hurtOnce=true;Body.damage();}
 else if(land)e.leap=0;},
knock(e,low){const P=Player,d=V(-Math.sin(P.yaw),0,-Math.cos(P.yaw));
 e.r=Rag.make(e.pts,V(0,0,0));e.down=3;e.ready=.5;
 e.r.pts.forEach((q,i)=>{const leg=i>8&&i%3!==0;q.o.addScaledVector(d,-(low?(leg?5:-1.2):3)/60);});Sound.thud();},
update(dt,cam){const P=Player;
 for(const e of Combat.enemies){
  if(e.remote){War.remote(e,dt);continue;}
  const dist=Math.hypot(e.x-P.pos.x,e.z-P.pos.z);
  if(e.r){const pv=e.r.pts[2].p,pin=!e.tackle&&(Body.rag||P.stance===2)&&Math.hypot(pv.x-P.pos.x,pv.z-P.pos.z)<.9;
   Rag.update(e.r,dt);e.pts=e.r.pts.map(q=>q.p);e.fig.draw(e.pts);
   if(e.hp<=0){if(!e.counted){e.counted=true;Life.score[e.team==='red'?'blue':'red']++;}if(MODE!=='war'&&(e.dead=(e.dead||9)-dt)<=0){e.x=e.home[0];e.z=e.home[1];Combat.stand(e);}}
   else{if(e.bot&&e.hp<=35)e.downed=true;
    if(e.downed){if(e.bleed.some(v=>v))e.hp-=1.2*dt;// раненый бот сам перевязывается и встаёт (пока его не тащат и не держат)
     if(!pin&&Medic.drag!==e)e.aid=(e.aid||0)+dt;
     if(e.aid>6){e.bleed.fill(0);e.part.fill(100);e.hp=60;}
     if(e.hp>55){e.downed=false;e.aid=0;}e.down=1;e.ready=.5;}
    if(pin){e.ready=.5;e.down=Math.max(e.down,1);}else{e.ready-=dt;if((e.down-=dt)<=0)this.rise(e);}
    if(e.bot&&!pin&&e.ready<=0){const foe=this.foe(e,cam);if(foe.see)this.fire(e,e.pts[1],foe);}}
  }else{
   if(e.bot&&e.hp<=35){e.downed=true;this.knock(e,false);}
   else if(dist<.75&&P.slide>0)this.knock(e,true);
   else if(dist<.75&&(Body.rag||(!P.ground&&P.vy<0&&P.pos.y>.2)))this.knock(e,false);
   else if(e.up>0){ // плавно поднимается с пола
     e.up=Math.max(0,e.up-dt);const k=1-e.up/.8,to=this.pose(e,dt);e.pts=to.map((v,i)=>e.from[i].clone().lerp(v,k*k*(3-2*k)));e.fig.draw(e.pts);}
   else if(e.leap>0)this.fly(e,dt);
   else{if(e.bot&&!e.rescue){e.ready-=dt;e.memory=(e.memory||0)-dt;const foe=this.foe(e,cam);Brain.body(e,foe,dt);if(foe.see&&foe.player)Brain.see(e,foe);
     let goal,face,move=1.7,side=0;
     e.duck=e.busy>0||(foe.see&&e.hp<70);
     BotAI.sense(e,foe,dt);const hide=BotAI.cover(e,foe,dt);
     if(foe.see&&!hide){e.guessed=false;e.last={x:foe.x,z:foe.z};e.memory=10;goal=foe;const d=Math.hypot(foe.x-e.x,foe.z-e.z);face=Math.atan2(foe.x-e.x,foe.z-e.z);
      side=BotAI.strafe(e,foe,dt);move=e.hp<40?-1.6:d>9?2.6:d<3?-1:0;
      if(Math.abs(Math.atan2(Math.sin(face-e.yaw),Math.cos(face-e.yaw)))<.3)this.fire(e,V(e.x,1.45+(e.y||0),e.z),foe);
      // прыжок на игрока
      e.jc=(e.jc??2+Math.random()*3)-dt;
      if(foe.player&&e.jc<=0&&d>1.2&&d<4.5&&e.hp>35&&!e.vy&&!Body.rag){const v=Math.min(7,d/.6);e.yaw=face;e.lx=Math.sin(face)*v;e.lz=Math.cos(face)*v;e.vy=4.2;e.leap=1;e.jc=6+Math.random()*4;Sound.thud();}}
     else{e.react=.45;
      const loot=hide||BotGuns.want(e);
      if(loot){goal=loot;move=2.8;}
      else if(e.memory>0){goal=BotAI.flank(e,Brain.chase(e));move=3.2;}
      else{if(!e.patrol||Math.hypot(e.patrol.x-e.x,e.patrol.z-e.z)<1.2)e.patrol=MODE==='war'?War.goal(e):Brain.patrol();goal=e.patrol;move=MODE==='war'?2.4:1.2;}
      let tx=goal.x,tz=goal.z;const c=this.cell(e.z)*Bots.N+this.cell(e.x),n=this.path(c,this.cell(goal.z)*Bots.N+this.cell(goal.x));
      if(n!==c&&n!==undefined){tx=this.mid(n%this.N);tz=this.mid(n/this.N|0);const mx=this.mid(c%this.N),mz=this.mid(c/this.N|0);if(n%this.N===c%this.N?Math.abs(e.x-mx)>.6:Math.abs(e.z-mz)>.6){tx=mx;tz=mz;}}
      face=Math.atan2(tx-e.x,tz-e.z);
      if(hide){move=3.4;if(Math.hypot(hide.x-e.x,hide.z-e.z)<.35){move=0;face=Math.atan2(e.threat.x-e.x,e.threat.z-e.z);}
       if(foe.see){e.last={x:foe.x,z:foe.z};e.memory=10;this.fire(e,V(e.x,1.45+(e.y||0),e.z),foe);}}
      // дошёл до шума: оглядывается по сторонам
      if(!loot&&e.memory>0&&Math.hypot(e.last.x-e.x,e.last.z-e.z)<1.3){move=0;face=e.yaw+Math.sin(e.memory*1.7)*2;}
      else if(!hide)face+=Math.sin(performance.now()/600+e.home[1])*.5;}
     const turn=Math.atan2(Math.sin(face-e.yaw),Math.cos(face-e.yaw));e.yaw+=Math.max(-4*dt,Math.min(4*dt,turn));
     const a=side?e.yaw+side*Math.PI/2:e.yaw,sp=side&&!move?1.2:move;
     e.vx=Math.sin(a)*sp;e.vz=Math.cos(a)*sp;
     const nx=e.x+e.vx*dt,nz=e.z+e.vz*dt,free=(x,z)=>!P.hits(x,(e.y||0)+.35,z,1.2);
     const ground=Body.floor({x:e.x,z:e.z},e.y||0);if((e.y||0)<=ground&&!free(nx,nz)&&!P.hits(nx,ground+1.3,nz,.6))e.vy=5.4;
     if(free(nx,nz)){e.x=nx;e.z=nz;}else if(free(nx,e.z))e.x=nx;else if(free(e.x,nz))e.z=nz;else{if(!e.vy)e.patrol=null;e.vx=e.vz=0;}}
    {e.vy=(e.vy||0)-13*dt;e.y=(e.y||0)+e.vy*dt;const g=Body.floor({x:e.x,z:e.z},e.y-e.vy*dt);if(e.y<=g){e.y=g;e.vy=0;}}
    e.pts=this.pose(e,dt);e.fig.draw(e.pts);}
  }
  if(e.gun)BotGuns.draw(e);
 }},
// ближайший противник другой команды: сначала видимые
foe(e,cam){const list=[];if(Combat.hp<=0){}else
 if(e.team!==TEAM)list.push({x:Player.pos.x,z:Player.pos.z,at:cam.position,player:true});
 for(const o of Combat.enemies)if(o.team!==e.team&&!o.r)list.push({x:o.x,z:o.z,at:o.pts[1],bot:o});
 list.sort((a,b)=>Math.hypot(a.x-e.x,a.z-e.z)-Math.hypot(b.x-e.x,b.z-e.z));
 const from=V(e.x,e.r?e.pts[1].y+.2:1.6,e.z),block=[...World.meshes,...World.cover];
 for(const t of list){const to=t.at.clone().sub(from),d=to.length(),front=(to.x*Math.sin(e.yaw)+to.z*Math.cos(e.yaw))/(d||1);if(d<25&&(front>.3||d<2.5||e.r)&&!new THREE.Raycaster(from,to.normalize(),0,d).intersectObjects(block).length){t.see=true;return t;}}
 return list[0]||{x:e.home[0],z:e.home[1]};},
fire(e,from,foe){if(e.bot&&(e.busy>0||!e.ammo))return;if(e.ready>0||(e.react-=.016)>0)return;e.react=.2+Math.random()*.35;e.ammo--;
 const to=foe.at.clone().sub(from),d=to.length();to.normalize();
 Sound.shot(0,Math.max(.08,.5-d*.02));Combat.muzzle(from.clone().addScaledVector(to,.6),to);Combat.tracer(from.clone().addScaledVector(to,.6),foe.at.clone());
 if(foe.player){if(Math.random()<.4-Player.speed*.03-Player.stance*.07)Body.damage();}
 else if(Math.random()<.4){const o=foe.bot,i=Math.random()*6|0;o.bleed[i]=1;o.part[i]=Math.max(0,o.part[i]-40);o.hp-=34;if(o.hp<=0&&!o.r){o.r=Rag.make(o.pts,V(0,0,0));Rag.push(o.r,o.pts[1],to,3);}}}
};
