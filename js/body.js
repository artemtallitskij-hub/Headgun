// 15 частей: 0 голова,1 грудь,2 таз, 3-8 руки (плечо, предплечье, кисть), 9-14 ноги (бедро, голень, стопа)
const ITEMS={tour:{name:'жгут',time:2.5},band:{name:'бинт',time:2},med:{name:'аптечка',time:4}};
const Body={rag:false,busy:0,using:null,inv:{tour:2,band:3,med:1},bleed:Array(6).fill(0),part:Array(6).fill(100),t:0,step:0,beat:0,
init(scene){
 this.fig=new Figure(scene,0xb58a6c,isBot()?(TEAM==='red'?0x9a1c1c:0x1c3f9a):0x3a4232,0x2b2f36);
 const hud=document.getElementById('body');
 this.cells=[[22,0,18,18],[17,20,28,36],[2,20,13,36],[47,20,13,36],[17,58,13,40],[32,58,13,40]].map(([x,y,w,h])=>el('i',hud,`left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:0`));
},
hurtArm(i){return Math.min(1,(100-this.part[i])/100+this.bleed[i]*.4);},
pose(dt=0){const P=Player,s=P.stance,f=V(-Math.sin(P.yaw),0,-Math.cos(P.yaw)),r=V(-f.z,0,f.x),dir=V(P.vx,0,P.vz).normalize(),sl=P.slide>0,amp=sl?0:Math.min(P.speed/4,1);
 const at=(x,y,z)=>P.pos.clone().addScaledVector(r,x).addScaledVector(f,z).add(V(0,y,0));
 // высота и сдвиг вперёд: голова, грудь, таз
 const T=[[[1.66,0],[1.28,-.22],[.9,-.18]],[[1.1,0],[.82,-.24],[.48,-.3]],[[.42,0],[.22,-.34],[.18,-.8]]][s];
 if(sl)T.splice(0,3,[.75,0],[.45,-.35],[.2,-.4]);
 const p=T.map(([y,z])=>at(0,y,z)),[,c,pv]=p;
 for(const k of[-1,1]){const sh=c.clone().addScaledVector(r,k*.22).add(V(0,s===2?0:.1,0));p.push(sh,sh.clone().add(V(0,-.2,0)).addScaledVector(r,k*.08),sh.clone().add(V(0,-.26,0)).addScaledVector(f,.25));}
 const walk=!sl&&s<2&&P.ground,feet=walk&&Gait.update(this,P.pos,P.yaw,P.vx,P.vz,dt);
 for(const k of[-1,1]){const hip=pv.clone().addScaledVector(r,k*.11),ph=P.bob+(k>0?Math.PI:0);
  const t=at(k*.15,0,sl?(k>0?.45:.25):[.04,-.1,-1.65][s]).addScaledVector(dir,Math.cos(ph)*.38*amp);
  t.y=P.ground?this.floor(t,P.pos.y)+.07+Math.max(0,-Math.sin(ph))*.2*amp:P.pos.y+.3;
  if(walk)t.copy(feet[k>0?1:0]).addScaledVector(f,.06);
  const[knee,foot]=Arms.ik(hip,t,sl?V(0,1,0):s===2?V(0,-1,0):f.clone().addScaledVector(r,k*.15),.45);p.push(hip,knee,foot);}
 return p;},
start(dive){const P=Player,p=this.pose(),f=V(-Math.sin(P.yaw),0,-Math.cos(P.yaw));
 this.r=Rag.make(p,V(P.vx,dive?3.8:1,P.vz));
 if(dive)for(const[i,k]of[[0,3],[1,2],[3,2],[6,2],[2,1]])this.r.pts[i].o.addScaledVector(f,-k/60);
 else Rag.push(this.r,p[0],f,1.5);
 this.hurtOnce=false;this.rag=true;this.t=0;P.running=false;P.stance=1;Sound.noise(.4,.3,1200);},
ragStep(dt,cam){const P=Player;P.look();this.t+=dt;
 const hit=Rag.update(this.r,dt);if(hit>.09)Sound.thud();if(hit>.13&&!this.hurtOnce){this.hurtOnce=true;this.damage();}
 const[h,c,pv]=this.r.pts.map(q=>q.p);P.pos.set(pv.x,Math.max(0,pv.y-.2),pv.z);P.speed=0;
 const roll=(h.x-c.x)*Math.cos(P.yaw)-(h.z-c.z)*Math.sin(P.yaw);
 cam.position.set(h.x-Math.sin(P.yaw)*.1,h.y+.1,h.z-Math.cos(P.yaw)*.1);cam.rotation.set(P.pitch,P.yaw,-roll*1.6,'YXZ');
 const still=pv.distanceTo(this.r.pts[2].o)<.008,I=Input.taps;
 if(this.t>1&&(still&&this.t>2||I.Space||I.KeyC||I.KeyZ||I.KeyV)){this.rag=false;P.stance=2;P.eye=cam.position.y-P.pos.y;P.vx=P.vz=P.vy=0;if(P.hits(P.pos.x,P.pos.y,P.pos.z,.6))P.pos.y+=.25;}
},
damage(){const i=Math.random()*6|0;if(i===0&&Math.random()<.6)Life.faint(7);this.part[i]=Math.max(0,this.part[i]-35);if(Math.random()<.6)this.bleed[i]=1;
 Combat.hp-=[30,20][i]||8;Combat.hurt=.5;Player.shake=1;Real.stun(.55);Sound.hurt();
 const now=performance.now();if(now-(this.yell||0)>900){this.yell=now;
  if(Life.muffle)Sound.tone(220,150,.2,.06);else{Sound.scream();Life.noise(Player.pos.x,Player.pos.z,18,TEAM);}}},
fits(k,i){return k==='tour'?i>1&&this.bleed[i]:k==='band'?this.bleed[i]:false;},
use(k){if(this.busy>0||!this.inv[k])return;
 if(k==='med'?Combat.hp>=100:!this.bleed.some((_,i)=>this.fits(k,i)))return;
 this.using=k;this.busy=ITEMS[k].time;Sound.med();},
update(dt){const I=Input.taps,P=Player;
 if(I.KeyG)this.use('tour');if(I.KeyB)this.use('band');if(I.KeyH)this.use('med');if(Life.muffle)return;
 if(this.busy>0&&(this.busy-=dt)<=0){const k=this.using;this.inv[k]--;
  if(k==='med'){Combat.hp=Math.min(100,Combat.hp+60);this.part=this.part.map(v=>Math.min(100,v+60));}
  else{const i=this.bleed.findIndex((_,i)=>this.fits(k,i));if(i>=0)this.bleed[i]=0;}}
 Combat.hp-=this.bleed.reduce((a,b)=>a+b,0)*.8*dt;
 const s=Math.floor(P.bob/Math.PI);if(P.slide>0)this.step=s;if(s!==this.step&&P.ground&&P.speed>.5){const run=P.speed>4,v=run?.45:P.stance?.03:.09;Sound.step(v);Life.noise(P.pos.x,P.pos.z,run?15:P.stance?1.5:4,TEAM);}this.step=s;
 if(Combat.hp<40&&(this.beat-=dt)<=0){Sound.heart();this.beat=.8;}
},
floor(v,y){let h=0;for(const b of World.boxes)if(v.x>b.min.x&&v.x<b.max.x&&v.z>b.min.z&&v.z<b.max.z&&b.max.y<=y+.45)h=Math.max(h,b.max.y);return h;},
draw(dt){this.fig.draw(this.rag?this.r.pts.map(q=>q.p):this.pose(dt));
 this.fig.head.visible=false;if(!this.rag)this.fig.torso.position.y-=.04;for(const m of this.fig.arms)m.visible=false; // свои руки рисует Arms
 this.cells.forEach((d,i)=>d.style.background=this.bleed[i]?'#e11':`hsl(${this.part[i]*1.1} 60% 45%)`);
}};
