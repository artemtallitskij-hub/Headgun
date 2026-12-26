// кровь: вытянутые капли, кляксы где упали, подтёки на стенах, растущие лужи, туман
const Blood={drops:[],marks:[],mats:null,
RED:new Set([0x8a0000,0x4a0505,0x6a0000,0xd9b98c]),
init(){this.geo=new THREE.PlaneGeometry(2,2);this.dropGeo=new THREE.SphereGeometry(1,5,4);
 this.dropMat=new THREE.MeshPhongMaterial({color:0x5c0303,shininess:90,specular:0x552222});
 this.mats=[0,1,2,3,4,5].map(n=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  const dot=(x,y,r,a=1)=>{g.fillStyle=`rgba(${70+Math.random()*30|0},0,0,${a})`;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
  if(n===5){g.fillStyle='#3d0101';g.beginPath();for(let i=0;i<=16;i++){const a=i/16*6.283,r=50+Math.sin(a*3+1)*6+Math.sin(a*5)*4;g.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r);}g.fill();}
  else{for(let i=0;i<14;i++)dot(64+(Math.random()-.5)*34,64+(Math.random()-.5)*34,8+Math.random()*14,.9);
   for(let i=0;i<26;i++){const a=Math.random()*7,d=28+Math.random()*32;dot(64+Math.cos(a)*d,64+Math.sin(a)*d,1+Math.random()*4);
    if(i%4===0){g.strokeStyle='rgba(75,0,0,.85)';g.lineWidth=2;g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.cos(a)*d,64+Math.sin(a)*d);g.stroke();}}}
  return new THREE.MeshPhongMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,shininess:70,specular:0x331111,polygonOffset:true,polygonOffsetFactor:-2});});},
mark(p,n,r,kind=Math.random()*5|0){const m=new THREE.Mesh(this.geo,this.mats[kind]);
 m.position.copy(p).addScaledVector(n,.006+Math.random()*.003);m.quaternion.setFromUnitVectors(V(0,0,1),n);m.rotateZ(Math.random()*7);m.scale.set(r,r,1);
 Combat.scene.add(m);this.marks.push(m);if(this.marks.length>220)Combat.scene.remove(this.marks.shift());return m;},
drop(p,vel,size){if(this.drops.length>160)return;const m=new THREE.Mesh(this.dropGeo,this.dropMat);m.position.copy(p);m.scale.setScalar(size*.45);Combat.scene.add(m);this.drops.push({m,v:vel.clone(),s:size*.45,life:2});},
// попадание: туман, брызги по ходу пули, пятно на стене и подтёки
spray(p,dir){
 for(let i=0;i<10;i++)this.drop(p,dir.clone().multiplyScalar(1+Math.random()*3).add(V(Math.random()-.5,Math.random()*1.2-.3,Math.random()-.5)),.012+Math.random()*.02);
 const h=new THREE.Raycaster(p,dir,0,3).intersectObjects(World.meshes,false)[0];if(!h)return;const n=h.face.normal;
 this.mark(h.point,n,.2+Math.random()*.15);
 if(Math.abs(n.y)<.5)for(let i=0;i<3;i++){const x=(Math.random()-.5)*.2,m=this.mark(h.point.clone().add(V(n.z*x,-.05,n.x*x)),n,.015,5);m.rotation.set(0,Math.atan2(n.x,n.z),0);this.drops.push({drip:m,top:m.position.y,len:0,max:.1+Math.random()*.3,life:9});}},
update(dt){this.drops=this.drops.filter(d=>{d.life-=dt;
  if(d.drip){d.len=Math.min(d.max,d.len+dt*.06);d.drip.scale.y=.015+d.len/2;d.drip.position.y=Math.max(.02,d.top-d.len/2);return d.life>0&&d.len<d.max;}
  const m=d.m,old=m.position.clone();d.v.y-=9.8*dt;m.position.addScaledVector(d.v,dt);
  const sp=d.v.length();m.quaternion.setFromUnitVectors(V(0,0,1),d.v.clone().normalize());m.scale.set(d.s,d.s,d.s*(1+Math.min(sp,4)*.8));
  const p=m.position,box=World.boxes.find(b=>b.containsPoint(p));let hit=false;
  if(box){const top=old.y>=box.max.y,n=top?V(0,1,0):old.x<box.min.x?V(-1,0,0):old.x>box.max.x?V(1,0,0):V(0,0,old.z<box.min.z?-1:1);
   const at=p.clone();if(top)at.y=box.max.y;else if(n.x)at.x=n.x<0?box.min.x:box.max.x;else at.z=n.z<0?box.min.z:box.max.z;this.mark(at,n,d.s*4);hit=true;}
  else if(p.y<=.004){this.mark(V(p.x,.001,p.z),V(0,1,0),d.s*(3+Math.random()*3));hit=true;}
  if(hit||d.life<=0){Combat.scene.remove(m);return false;}return true;});
 // лужи растекаются под лежащими ранеными
 for(const e of Combat.enemies){const r=e.r;if(!r||e.hp>35||!e.bleed.some(v=>v))continue;r.age=(r.age||0)+dt;if(r.age<1.2)continue;
  if(!r.pool){const p=r.pts[1].p;r.pool=this.mark(V(p.x,Body.floor({x:p.x,z:p.z},p.y)+.002,p.z),V(0,1,0),.05,5);}
  const s=Math.min(.4,r.pool.scale.x+dt*.03);r.pool.scale.set(s,s,1);}}
};
{const bit=Combat.bit,decal=Combat.decal,update=Gore.update;
Combat.bit=function(pos,color,size,vel,life){if(!Blood.RED.has(color))return bit.call(this,pos,color,size,vel,life);if(!Blood.mats)Blood.init();Blood.drop(pos,vel,size);};
Combat.decal=function(pos,r,color,normal){if(!Blood.RED.has(color))return decal.call(this,pos,r,color,normal);if(!Blood.mats)Blood.init();Blood.mark(pos,normal,r*1.5);};
Real.blood=(p,dir)=>{if(!Blood.mats)Blood.init();Blood.spray(p,dir);};
Gore.update=function(dt){if(!Blood.mats)Blood.init();update.call(this,dt);Blood.update(dt);};}
