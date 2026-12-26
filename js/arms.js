const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// если пушка смотрит задом, прибавь Math.PI к rot
// желейность: STIFF меньше = дольше болтается, DAMP меньше = сильнее пружинит
const JELLY={STIFF:60,DAMP:10,MAX:.9,sx:0,sy:0,vx:0,vy:0,yaw:0,pitch:0};
const GUNS=[
 {name:'AK-47',file:'assets/ak-47.glb',len:.8,rot:Math.PI/2,auto:true,rate:.1,mag:30,reserve:90,dmg:40,kick:1,
  hip:V(0,-.17,-.48),ads:V(0,-.125,-.42),right:V(.01,-.02,.15),left:V(-.02,.03,-.13),muzzle:V(0,.075,-.42)},
 {name:'Glock 17',file:'assets/g17.glb',len:.22,rot:0,auto:false,rate:.13,mag:17,reserve:68,dmg:26,kick:.7,
  hip:V(0,-.14,-.45),ads:V(0,-.085,-.4),right:V(.01,-.035,.06),left:V(-.025,-.045,.055),muzzle:V(0,.05,-.12)},
 {name:'SPAS-12',file:'assets/spas12.glb',len:.75,rot:Math.PI,auto:false,rate:.9,mag:8,dmg:14,kick:1.9,pellets:9,
  hip:V(0,-.17,-.52),ads:V(0,-.1,-.5),right:V(.01,-.035,.3),left:V(-.02,0,-.07),muzzle:V(0,.064,-.38)}];
const Arms={fists:false,punch:0,side:1,cur:0,draw:0,kick:0,ry:0,t:0,reload:0,
init(scene){
 const mat=c=>new THREE.MeshLambertMaterial({color:c});
 const cloth=mat(0x2c3328),glove=mat(0x151515);
 const box=(w,h,d,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m.clone());scene.add(o);return o;};
 this.arms=[-1,1].map(side=>({side,arm:box(.1,1,.1,cloth),hand:box(.085,.085,.11,mat(0xb58a6c))}));
 for(const a of this.arms){Skin.camo(a.arm);
  {const band=new THREE.Mesh(new THREE.BoxGeometry(.108,.16,.108),mat(TEAM==='red'?0xb32020:0x2250c0));band.position.y=.05;a.arm.add(band);(this.bands||(this.bands=[])).push(band);}}
 this.gun=new THREE.Group();scene.add(this.gun);
 for(const g of GUNS){
  g.magC=g.name==='AK-47'?V(0,-.09,-.02):V(0,-.085,.055);g.ammo=g.mag;g.mags=Array(g.name==='AK-47'?4:g.pellets?3:6).fill(g.mag);g.obj=new THREE.Group();this.gun.add(g.obj);
  new THREE.GLTFLoader().load(g.file,d=>{
   d.scene.updateMatrixWorld(true);Props.bake(d.scene);
   const h=new THREE.Group();h.add(d.scene);h.rotation.y=g.rot;
   const w=new THREE.Group();w.add(h);
   let b=new THREE.Box3().setFromObject(w);const k=g.len/(b.max.z-b.min.z);
   h.scale.setScalar(k);h.position.copy(b.getCenter(V()).multiplyScalar(-k));
   d.scene.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;const m=o.material;m.metalness=Math.min(m.metalness,.35);if(m.map)m.map.encoding=THREE.LinearEncoding;});
   w.updateMatrixWorld(true);const parts=[];
   d.scene.traverse(o=>{if(/^bm_magazine/.test(o.name)&&!/^bm_magazine/.test(o.parent.name))parts.push(o);});
   if(parts.length){const mg=new THREE.Group();w.add(mg);mg.updateMatrixWorld();parts.forEach(n=>mg.attach(n));g.magNode=mg;g.magC=new THREE.Box3().setFromObject(mg).getCenter(V());}
   g.obj.add(w);
   g.ads.y=-new THREE.Box3().setFromObject(h).max.y-.012;
  },undefined,()=>g.obj.add(new THREE.Mesh(new THREE.BoxGeometry(.05,.07,g.len),mat(0x222428))));
 }
 this.mag=new THREE.Mesh(new THREE.BoxGeometry(.028,.13,.06),mat(0x17181a));this.gun.add(this.mag);
 this.flash=new THREE.PointLight(0xffaa44,0,7);this.gun.add(this.flash);
 this.q=new THREE.Quaternion();this.r=new THREE.Quaternion();this.off=GUNS[0].hip.clone();
},
jelly(dt,cam){const J=JELLY,P=Player,m=P.ads?.35:1,lim=v=>Math.max(-J.MAX,Math.min(J.MAX,v));
 // быстрый разворот оставляет оружие позади, пружина возвращает
 J.sx=lim(J.sx-(P.yaw-J.yaw)*m);J.sy=lim(J.sy-(P.pitch-J.pitch)*m);J.yaw=P.yaw;J.pitch=P.pitch;
 for(let n=0;n<4;n++){const h=dt/4;J.vx+=(-J.STIFF*J.sx-J.DAMP*J.vx)*h;J.vy+=(-J.STIFF*J.sy-J.DAMP*J.vy)*h;J.sx+=J.vx*h;J.sy+=J.vy*h;}
 return cam.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(J.sy,J.sx,J.sx*.5,'YXZ')));},
place(o,a,b){const d=b.clone().sub(a);o.position.copy(a).addScaledVector(d,.5);o.scale.y=d.length();o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());},
ik(s,t,pole,L){const dir=t.clone().sub(s),d=Math.min(dir.length(),L*2-.001);dir.normalize();
 const x=d/2,y=Math.sqrt(Math.max(0,L*L-x*x));
 const side=pole.clone().addScaledVector(dir,-pole.dot(dir)).normalize();
 return[s.clone().addScaledVector(dir,x).addScaledVector(side,y),s.clone().addScaledVector(dir,d)];},
update(dt,cam){
 const P=Player,g=GUNS[this.cur];this.t+=dt;this.kick=damp(this.kick,0,9,dt);
 GUNS.forEach((x,i)=>x.obj.visible=i===this.cur);this.flash.position.copy(g.muzzle);this.gun.visible=!Medic.item&&!Medic.two&&!this.fists;this.punch=Math.max(0,this.punch-dt);
 Spas.update(dt);
 if(this.reload>0&&!Manual.on&&!Spas.on&&(this.reload-=dt)<=0)Combat.swap();
 const amp=Math.min(P.speed/5,1),run=P.running,rl=this.reload>0||Body.busy>0,sway=P.ads?.2:1;
 const goal=(P.ads?g.ads:g.hip).clone();if(run)goal.add(V(-.07,-.08,.08));
 goal.x+=Math.cos(P.bob)*(run?.07:.015)*amp*sway;
 goal.y+=(Math.abs(Math.sin(P.bob))*(run?.06:.015)*amp+Math.sin(this.t*1.7)*.004)*sway-(P.ground?0:P.vy*.008)-(rl?.1:0);
 goal.z+=this.kick*.11;const j=P.ads?.25:1;goal.x+=(Math.random()-.5)*this.kick*.045*j;goal.y+=(Math.random()-.5)*this.kick*.045*j;
 const hl=Body.hurtArm(2),hr=Body.hurtArm(3),t=this.t;
 goal.y-=hl*.08+hr*.035;goal.x+=Math.sin(t*23)*(hl*.008+hr*.005);goal.y+=Math.sin(t*31)*(hl*.008+hr*.005);
 this.draw-=dt;if(this.draw>0){goal.y-=this.draw*.7;goal.z+=this.draw*(this.cur===1?0:.5);}
 if(Life.muffle)goal.add(V(.03,-.08,.04));
 if(Manual.on)goal.set(.06,-.13,-.44);
 const sp=Spas.on?Spas.pose():null;if(sp)goal.set(...sp.p);
 this.off.lerp(goal,1-Math.exp(-14*dt));

 const k=this.kick*(P.ads?.5:1),rot=new THREE.Quaternion().setFromEuler(new THREE.Euler((run?-.35:k*.38)+(rl?.3:0)-hl*.12+Math.sin(t*19)*(hl+hr)*.025,(run?.8+Math.sin(P.bob)*.15:k*this.ry)+Math.sin(t*27)*(hl+hr)*.02,(rl?.4:run?.25:0)+k*this.ry*2,'YXZ'));
 if(Spas.on)sp?rot.setFromEuler(new THREE.Euler(sp.r[0]+k*.2,sp.r[1],sp.r[2],'YXZ')):rot.identity();
 this.r.slerp(rot,1-Math.exp(-16*dt));const base=this.jelly(dt,cam);this.q.copy(base).multiply(this.r);
 this.gun.position.copy(this.off).applyQuaternion(base).add(cam.position);
 this.gun.quaternion.copy(this.q);this.gun.updateMatrixWorld();

 const body=new THREE.Quaternion().setFromEuler(new THREE.Euler(P.pitch*.6,P.yaw,-P.lean*.25,'YXZ'));
 const w=(x,y,z)=>V(x,y,z).applyQuaternion(body);
 // анимация магазина: вниз, в карман, обратно, затвор
 const man=Manual.on,q=!man&&this.reload>0?1-this.reload/2.2:-1;
 const drop=q<0?0:q<.35?q/.35:q<.6?1:Math.max(0,1-(q-.6)/.25);
 let show=!(q>.38&&q<.58),off=V(0,-drop*.25,0);
 if(man){const s=Manual.step;show=s!==2;if(s===1||s===3)off=Manual.hand.clone().sub(g.magC);else off.set(0,0,0);if(s===1&&off.y>0)off.set(0,0,0);}
 if(g.magNode){g.magNode.position.copy(off);g.magNode.visible=show;}
 this.mag.visible=!g.magNode&&!g.pellets&&(man||q>=0)&&show;this.mag.position.copy(g.magC).add(off);
 for(const a of this.arms){
  const s=w(a.side*.24,-.27,.05).add(cam.position);
  const grip=a.side>0?g.right:Spas.on?Spas.hand(g,base,cam):man?Manual.hand:q<0?g.left:q<.88?g.magC.clone().add(off):V(0,.06,.02);
  const hold=Medic.drag&&(a.side<0||Medic.two)?Medic.drag.pts[1].clone().add(V(a.side*.08,0,0)):Medic.item&&a.side>0?V(Math.cos(P.bob)*.02*amp,-.16+Math.abs(Math.sin(P.bob))*.025*amp+Medic.prog*.05,-.38).applyQuaternion(base).add(cam.position):null;
  // стойка с кулаками; бьющая рука вылетает вперёд и к центру
  const hit=a.side===this.side?Math.sin(Math.PI*(1-this.punch/.3))*(this.punch>0):0;
  const fist=this.fists&&!hold?V(a.side*(.17-.14*hit),-.17+.08*hit+Math.abs(Math.sin(P.bob))*.025*amp,-.4-.38*hit).applyQuaternion(base).add(cam.position):null;
  const hand=hold?hold:fist&&!(a.side<0&&Life.muffle)?fist:a.side<0&&Life.muffle?V(-.015,-.085,-.17).applyQuaternion(cam.quaternion).add(cam.position):this.gun.localToWorld(grip.clone()),dir=s.clone().sub(hand).normalize();
  this.place(a.arm,hand,hand.clone().addScaledVector(dir,.55));a.hand.position.copy(hand);a.hand.quaternion.copy(this.fists||Medic.item&&a.side>0?base:this.q);
 }
}};
