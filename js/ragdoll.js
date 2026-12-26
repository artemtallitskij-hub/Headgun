// 15 точек: 0 голова,1 грудь,2 таз, 3-5 левая рука, 6-8 правая, 9-11 левая нога, 12-14 правая
const Rag={
STAND:[[0,1.68,0],[0,1.35,0],[0,.95,0],[-.22,1.42,0],[-.3,1.12,0],[-.33,.84,.03],[.22,1.42,0],[.3,1.12,0],[.33,.84,.03],[-.11,.9,0],[-.13,.49,.03],[-.14,.07,0],[.11,.9,0],[.13,.49,.03],[.14,.07,0]],
// пара точек и тип: 0 жёсткая связь, 1 только «не ближе»
LINKS:[[0,1],[1,2],[1,3],[1,6],[3,6],[2,9],[2,12],[9,12],[2,3],[2,6],[1,9],[1,12],[3,9],[6,12],[0,3],[0,6],[3,4],[4,5],[6,7],[7,8],[9,10],[10,11],[12,13],[13,14],
 [3,5],[6,8],[9,11],[12,14],[0,2],[10,13,1],[1,10,1],[1,13,1]],
make(pos,vel){const pts=pos.map(p=>({p:p.clone(),o:p.clone().addScaledVector(vel,-1/60)}));
 const links=this.LINKS.map(([a,b,m])=>[a,b,pos[a].distanceTo(pos[b])*(m?.65:1),m]);return{pts,links,acc:0};},
push(r,point,dir,power){for(const q of r.pts){const w=Math.max(0,1-q.p.distanceTo(point)/.7);q.o.addScaledVector(dir,-power*w*.5/60);}},
update(r,dt){let hit=0;r.acc+=dt;const near=World.boxes.filter(b=>b.distanceToPoint(r.pts[2].p)<2.5);while(r.acc>1/60){r.acc-=1/60;
 for(const q of r.pts){const v=q.p.clone().sub(q.o).multiplyScalar(.985);q.o.copy(q.p);q.p.add(v).y-=23/3600;}
 for(let n=0;n<6;n++){
  for(const[a,b,len,min]of r.links){const A=r.pts[a].p,B=r.pts[b].p,d=B.clone().sub(A),l=d.length()||1;if(min&&l>=len)continue;d.multiplyScalar((l-len)/l*.5);A.add(d);B.sub(d);}
  for(const q of r.pts)for(const b of near){const e=b.clone().expandByScalar(.09),p=q.p;if(!e.containsPoint(p))continue;
   let best=9,ax,to;for(const k of['x','y','z'])for(const s of[e.min[k],e.max[k]])if(Math.abs(p[k]-s)<best){best=Math.abs(p[k]-s);ax=k;to=s;}
   if(n===0)hit=Math.max(hit,Math.abs(p[ax]-q.o[ax]));p[ax]=to;q.o[ax]=to;q.o.lerp(p,.4);}
 }}return hit;}
};
class Figure{
 constructor(scene,skin,shirt,pants){this.meshes=[];
  const add=(geo,c)=>{const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:c}));m.castShadow=true;m.frustumCulled=false;scene.add(m);this.meshes.push(m);return m;};
  const box=(w,h,d,c)=>add(new THREE.BoxGeometry(w,h,d),c);
  // 6 частей: голова, тело, руки, ноги
  this.head=add(new THREE.CylinderGeometry(.14,.14,.25,16),skin);this.torso=box(.42,.6,.22,shirt);
  this.arms=[box(.18,.62,.18,skin),box(.18,.62,.18,skin)];this.legs=[box(.2,.88,.2,pants),box(.2,.88,.2,pants)];
  Skin.camo(this.torso,...this.arms,...this.legs);
 }
 draw(p){const[h,c,pv]=p;this.head.position.copy(h);
  const y=c.clone().sub(pv).normalize(),x=p[6].clone().sub(p[3]);x.addScaledVector(y,-x.dot(y)).normalize();
  this.torso.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,x.clone().cross(y)));
  this.torso.position.copy(pv).addScaledVector(y,.28);this.head.quaternion.copy(this.torso.quaternion);
  const limb=(m,a,b,len)=>{const d=b.clone().sub(a),k=Math.max(.75,Math.min(1.08,d.length()/len));d.normalize();m.scale.y=k;m.position.copy(a).addScaledVector(d,len*k/2);const side=x.clone().negate();side.addScaledVector(d,-side.dot(d)).normalize();m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,d,side.clone().cross(d)));};
  limb(this.arms[0],p[3],p[5],.62);limb(this.arms[1],p[6],p[8],.62);limb(this.legs[0],p[9],p[11],.88);limb(this.legs[1],p[12],p[14],.88);}
}
// шаги: стопа стоит на месте, пока тело не уйдёт, потом переставляется по дуге
const Gait={update(o,base,yaw,vx,vz,dt){const r=V(Math.cos(yaw),0,-Math.sin(yaw));
 if(!o.f)o.f=[0,1].map(i=>({p:base.clone().addScaledVector(r,i?.14:-.14),t:1,a:V(0,0,0),b:V(0,0,0)}));
 const fast=Math.hypot(vx,vz)>3;
 o.f.forEach((f,i)=>{const want=base.clone().addScaledVector(r,i?.14:-.14),d=Math.hypot(f.p.x-want.x,f.p.z-want.z);
  if(d>1.2){f.p.copy(want);f.t=1;}
  if(f.t>=1&&d>(fast?.45:.25)&&(o.f[1-i].t>=1||o.f[1-i].t>.7)){f.t=0;f.a.copy(f.p);f.b.copy(want).add(V(vx*.17,0,vz*.17));}
  if(f.t<1){f.t=Math.min(1,f.t+dt/(fast?.17:.26));f.p.lerpVectors(f.a,f.b,f.t);f.p.y=base.y+Math.sin(f.t*Math.PI)*(fast?.28:.14);}
  else f.p.y=base.y;});
 return o.f.map(f=>f.p.clone().add(V(0,.07,0)));}};
