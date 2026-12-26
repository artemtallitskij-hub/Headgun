const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const Player={pos:new THREE.Vector3(0,0,4),vy:0,vx:0,vz:0,yaw:0,pitch:0,stance:0,eye:1.6,lean:0,bob:0,speed:0,ground:true,running:false,aimX:0,aimY:0,ads:false,
hits(x,y,z,h,r=.28){const b=new THREE.Box3(new THREE.Vector3(x-r,y+.02,z-r),new THREE.Vector3(x+r,y+h,z+r));return World.boxes.some(o=>o.intersectsBox(b));},
setStance(s){const h=[1.75,1.2,.6][s];if(!this.hits(this.pos.x,this.pos.y,this.pos.z,h))this.stance=s;},
shake:0,rc:0,slide:0,tilt:0,lastYaw:0,
// наклон камеры: сила на стрейфе и на поворотах
TILT:{strafe:.012,turn:.025,max:.1},
look(){const I=Input,K=I.keys;
 this.ads=!!K.Aim;const sens=this.ads?.0013:.0022;
 this.yaw-=I.lookX*sens;this.pitch=Math.max(-1.45,Math.min(1.45,this.pitch-I.lookY*sens));I.lookX=I.lookY=0;},
update(dt,cam){
 const I=Input,K=I.keys;this.look();
 const back=this.rc*Math.min(1,dt*7);this.pitch-=back;this.rc-=back;const legs=Math.min(Body.part[4],Body.part[5]);
 if(I.taps.KeyV){Body.start(false);return;}
 // подкат: бег + лечь
 if(I.taps.KeyZ&&this.running&&this.ground&&this.speed>4){delete I.taps.KeyZ;this.stance=2;this.slide=1.1;this.vx*=1.45;this.vz*=1.45;this.shake=.6;Sound.noise(.9,.35,1400);}
 if(I.taps.KeyC)this.setStance(this.stance===1?0:1);
 if(I.taps.KeyZ)this.setStance(this.stance===2?1:2);
 if(I.taps.Space){if(this.stance)this.setStance(0);else if(this.ground){if(this.running&&this.speed>4.5){Body.start(true);return;}this.vy=4.8*Math.sqrt(Real.slow());}}
 let mx=(K.KeyD?1:0)-(K.KeyA?1:0)+I.moveX,my=(K.KeyW?1:0)-(K.KeyS?1:0)+I.moveY;
 if(Manual.on&&document.body.classList.contains('mobile'))mx=my=0;
 const l=Math.max(1,Math.hypot(mx,my));mx/=l;my/=l;
 this.running=this.stance===0&&my>.3&&legs>30&&(K.ShiftLeft||I.moveY>.95)&&!K.Fire&&!this.ads;
 const sp=this.running?5.6*Real.legs()*Real.slow():[3,1.6,.8][this.stance]*Real.legs()*Real.slow()*(Medic.drag?(Medic.two?.6:.4):1),s=Math.sin(this.yaw),c=Math.cos(this.yaw);
 const k=this.ground?5.5:.7;const ox=this.vx,oz=this.vz;
 this.vx=damp(this.vx,(mx*c-my*s)*sp,k,dt);this.vz=damp(this.vz,(-mx*s-my*c)*sp,k,dt);
 if(this.slide>0){const d=Math.exp(-1.4*dt);this.vx=ox*d;this.vz=oz*d;this.running=false;this.slide-=dt;
  if(this.stance!==2)this.slide=0;else if(this.slide<=0||Math.hypot(this.vx,this.vz)<1.5){this.slide=0;this.setStance(1);}}
 const h=[1.75,1.2,.6][this.stance],p=this.pos;
 for(const [a,v]of[['x',this.vx],['z',this.vz]]){
  const n=p.clone();n[a]+=v*dt;
  if(!this.hits(n.x,p.y,n.z,h))p[a]=n[a];
  else if(this.ground&&!this.hits(n.x,p.y+.3,n.z,h)){p[a]=n[a];p.y+=.3;}
 }
 this.vy-=18*dt;const ny=p.y+this.vy*dt;
 if(this.hits(p.x,ny,p.z,h)){if(this.vy<-3.5){this.shake=Math.min(1.2,-this.vy*.18);this.eye-=Math.min(.35,-this.vy*.05);Sound.thud();} // тяжёлое приземление
   this.ground=this.vy<0;this.vy=0;}else{p.y=ny;this.ground=false;}
 this.speed=Math.hypot(this.vx,this.vz);if(this.ground)this.bob+=this.speed*dt*2.2;
 let want=((K.KeyE?1:0)-(K.KeyQ?1:0));
 if(want&&this.hits(p.x+c*want*.45,p.y+this.eye-.2,p.z-s*want*.45,.3,.12))want=0;
 this.lean=damp(this.lean,want,9,dt);
 this.eye=damp(this.eye,this.slide>0?.7:[1.6,1.05,.42][this.stance],this.slide>0?12:8,dt);
 const amp=Math.min(this.speed/5,1)*(this.ground&&!this.slide?1:0);
 cam.position.set(p.x+c*this.lean*.4+c*Math.cos(this.bob)*.03*amp,p.y+this.eye-(Real.limp||0)*.12-Math.abs(this.lean)*.08+Math.abs(Math.sin(this.bob))*.07*amp,p.z-s*this.lean*.4-s*Math.cos(this.bob)*.03*amp);
 const T=this.TILT,turn=(this.yaw-this.lastYaw)/Math.max(dt,.001);this.lastYaw=this.yaw;
 this.tilt=damp(this.tilt,Math.max(-T.max,Math.min(T.max,-(this.vx*c-this.vz*s)*T.strafe+turn*T.turn)),7,dt);
 cam.rotation.set(this.pitch,this.yaw,this.tilt-this.lean*.25+(this.slide>0?.12:0)+Math.cos(this.bob)*.015*amp+(Real.limp||0)*.05,'YXZ');
}};
