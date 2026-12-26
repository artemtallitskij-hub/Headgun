// реализм: вес, ранения, оглушение, следы крови
const Real={deaf:0,t:0,drip:0,ring:null,
weight(){const I=Body.inv;let kg=8+I.band*.1+I.tour*.1+I.med*1.5;
 GUNS.forEach((g,i)=>{for(const n of[g.ammo,...g.mags])kg+=i===2?n*.045:i?.1+n*.012:.3+n*.017;});return kg;},
slow(){return Math.max(.7,Math.min(1,1.18-this.weight()*.018));},
legs(){return .45+.55*Math.min(Body.part[4],Body.part[5])/100;},
stun(v){this.deaf=Math.min(1,this.deaf+v);},
// пятно крови на стене за целью и на полу под ней
blood(p,dir){const C=Combat,down=V(0,-1,0);
 for(const[d,far,r]of[[dir,2.5,.14],[down,2.5,.09]]){const h=new THREE.Raycaster(p,d,0,far).intersectObjects(World.meshes,false)[0];
  const at=h?h.point:d===down?V(p.x,.001,p.z):null;if(!at)continue;const n=h?h.face.normal:V(0,1,0);
  for(let i=0;i<5;i++){const j=V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(r*2.5);j.addScaledVector(n,-j.dot(n));
   C.decal(at.clone().add(j),r*(i?.15+Math.random()*.35:1),0x4a0505,n);}}},
label:null,
update(dt,live){this.t+=dt;
 if(!this.label){const l=this.label=document.createElement('div');l.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);color:#fff;font:13px monospace;text-shadow:0 0 3px #000;pointer-events:none;z-index:5';document.body.appendChild(l);}
 const w='снаряжение '+this.weight().toFixed(1)+' кг';if(this.label.textContent!==w)this.label.textContent=w;if(!live){if(this.ring)this.ring.g.gain.value=0;return;}
 this.deaf=Math.max(0,this.deaf-dt*.11);
 const a=Sound.get();if(Sound.filter)Sound.filter.frequency.value=600+19400*Math.pow(1-this.deaf,3);
 if(!this.ring){const o=a.createOscillator(),g=a.createGain();o.frequency.value=4300;g.gain.value=0;o.connect(g).connect(a.destination);o.start();this.ring={g};}
 this.ring.g.gain.value=Math.max(0,this.deaf-.25)*.05;
 // раненые руки трясут прицел, раненые ноги качают камеру
 const arm=1-Math.min(Body.part[2],Body.part[3])/100,leg=1-Math.min(Body.part[4],Body.part[5])/100;
 Player.yaw+=Math.sin(this.t*2.3)*Math.cos(this.t*3.7)*arm*.09*dt;Player.pitch+=Math.sin(this.t*3.1)*arm*.07*dt;
 // капли крови под ранеными
 if((this.drip-=dt)<0){this.drip=.45;const list=Combat.enemies.filter(e=>e.hp>0&&e.bleed.some(v=>v)).map(e=>e.pts[2]);
  if(Body.bleed.some(v=>v))list.push(Player.pos);
  for(const p of list)Combat.decal(V(p.x+(Math.random()-.5)*.4,Math.max(0,Math.floor(p.y))+.004,p.z+(Math.random()-.5)*.4),.02+Math.random()*.04,0x4a0505,V(0,1,0));}
 this.limp=leg>.2&&Player.ground&&Player.speed>.3?Math.max(0,Math.sin(Player.bob))*leg:0;}};
