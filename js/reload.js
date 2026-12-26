// ручная 3D-перезарядка: колесо мыши (зажать) или кнопка «рука» + джойстик
const Manual={on:false,step:0,hand:null,aim:null,vel:null,mark:null,
TEXT:['Поднеси руку к магазину','Выдерни магазин вниз','Возьми новый из подсумка','Вставь магазин','Потяни затвор на себя'],
start(){const g=GUNS[Arms.cur];if(g.pellets){Combat.reload();return;}if(this.on||Arms.reload>0||!g.mags.length)return;
 this.on=true;this.step=0;this.pull=false;Arms.reload=99;this.aim=g.left.clone();this.hand=g.left.clone();this.vel=V(0,0,0);
 if(!this.mark){this.mark=new THREE.Mesh(new THREE.TorusGeometry(.025,.003,6,20),new THREE.MeshBasicMaterial({color:0xffcc33,depthTest:false,transparent:true}));this.mark.renderOrder=9;Arms.gun.add(this.mark);}},
stop(){this.on=false;Arms.reload=0;if(this.mark)this.mark.visible=false;},
target(){const g=GUNS[Arms.cur],m=g.magC,bolt=V(.04,g.muzzle.y,.02);
 return[m,m.clone().add(V(0,-.17,0)),V(-.2,-.24,.14),m,this.pull?bolt.add(V(0,0,.09)):bolt][this.step];},
update(dt){const I=Input,mobile=document.body.classList.contains('mobile');
 if((I.keys.Hand||I.taps.Hand)&&!this.on)this.start();
 if(!this.on)return;
 if(I.taps.KeyC||I.taps.Space||Body.rag){this.stop();return;}
 if(I.keys.Hand){this.aim.x+=I.lookX*.0009;this.aim.y-=I.lookY*.0009;I.lookX=I.lookY=0;}
 if(mobile){this.aim.x+=I.moveX*.35*dt;this.aim.y+=I.moveY*.35*dt;}
 const t=this.target();this.aim.z=damp(this.aim.z,t.z,6,dt);
 // желейная рука + дрожь от ранения
 this.vel.addScaledVector(this.aim.clone().sub(this.hand),140*dt).multiplyScalar(Math.exp(-11*dt));this.hand.addScaledVector(this.vel,dt);
 const k=Body.hurtArm(2)*.006;this.hand.x+=(Math.random()-.5)*k;this.hand.y+=(Math.random()-.5)*k;
 this.mark.visible=true;this.mark.position.copy(t);
 if(Math.hypot(this.hand.x-t.x,this.hand.y-t.y,(this.hand.z-t.z)*.5)<.045){Sound.noise(.08,.6,2500,0,'highpass');
  if(this.step===3)Sound.play('mag');
  if(this.step<4)this.step++;else if(!this.pull)this.pull=true;else{this.pull=false;Combat.swap();this.stop();}}
}};
