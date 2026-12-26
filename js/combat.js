const Combat={hp:100,kills:0,enemies:[],kits:[],fx:[],decals:[],cool:0,held:false,hurt:0,
init(scene){this.scene=scene;
 const bot=isBot();
 const mine=TEAM==='red'?7:0; // клетка старта игрока
 (MODE==='sand'?[]:MODE==='war'?War.spawns(mine):bot?[[0,0],[0,3],[0,5],[0,7],[7,0],[7,3],[7,5],[7,7]].filter(([i,j])=>i!==mine||j!==3).map(([i,j])=>[Bots.mid(i),Bots.mid(j),i?'red':'blue']):[[-2,-4],[2,-6],[0,-12],[8,-16],[-8,-16],[-14,-4]]).forEach(([x,z,team])=>this.spawn(x,z,bot,team));
 for(const[x,z]of[[-3,-7],[12,3],[-12,-12]]){const k=new THREE.Group();
  const box=(w,h,d,c)=>k.add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c})));
  box(.4,.2,.3,0xdddddd);box(.2,.21,.07,0x229944);box(.07,.212,.2,0x229944);k.position.set(x,.11,z);scene.add(k);this.kits.push(k);}
},
spawn(x,z,bot,team){const e={team,home:[x,z],x,z,bot,yaw:0,walk:0,react:1,fig:bot?new Figure(this.scene,0xb58a6c,team==='red'?0x9a1c1c:0x1c3f9a,0x1c1c20):new Figure(this.scene,0xd9b98c,0xd9b98c,0xc9a97c)};
 for(const m of e.fig.meshes)m.userData.e=e;e.fig.head.userData={e,head:true};
 if(bot)for(const a of e.fig.arms){const band=new THREE.Mesh(new THREE.BoxGeometry(.2,.13,.2),new THREE.MeshLambertMaterial({color:team==='red'?0xd02020:0x2260e0}));band.position.y=-.12;a.add(band);}
 if(bot){e.gun=new THREE.Group();this.scene.add(e.gun);}
 this.enemies.push(e);this.stand(e);},
stand(e){e.up=e.leap=e.aid=0;e.tackle=false;e.y=0;e.vy=0;e.part=Array(6).fill(100);e.bleed=Array(6).fill(0);e.downed=false;e.rescue=false;e.ammo=30;e.busy=0;e.duck=false;e.guessed=false;e.counted=false;e.f=null;e.memory=0;e.vx=e.vz=0;e.hp=100;e.dead=0;e.r=null;if(e.bot)BotGuns.reset(e);Gore.reset(e);e.ready=.5;e.pts=Bots.pose(e);e.fig.draw(e.pts);},
glow(color,size,pos,additive,opacity){if(!this.tex){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
  r.addColorStop(0,'#fff');r.addColorStop(.35,'#fff9');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64);this.tex=new THREE.CanvasTexture(c);}
 const m=new THREE.Sprite(new THREE.SpriteMaterial({map:this.tex,color,opacity,transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending}));
 m.scale.setScalar(size);m.position.copy(pos);this.scene.add(m);return m;},
puff(pos,color,size,vel,life,op){this.fx.push({m:this.glow(color,size,pos,false,op),vel,life,max:life,op,g:-.2,grow:.35});},
muzzle(pos,dir){const flash=(p,s,c)=>this.fx.push({m:this.glow(c,s,p,true,1),vel:V(0,0,0),life:.045,g:0});
 flash(pos,.2+Math.random()*.08,0xffa030);flash(pos,.09,0xfff2c0);
 for(let i=1;i<4;i++)flash(pos.clone().addScaledVector(dir,i*.05),.11-i*.022,0xff8020);
 // языки пламени крестом, как в HL2
 const side=V(1,0,0).applyQuaternion(Arms.gun.quaternion),up=V(0,1,0).applyQuaternion(Arms.gun.quaternion);
 for(const d of[side,up,side.clone().negate(),up.clone().negate()])flash(pos.clone().addScaledVector(d,.045),.06,0xffb040);
 this.puff(pos,0xbbbbbb,.07,dir.clone().multiplyScalar(.5),.8,.25);},
tracer(a,b){const m=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),new THREE.LineBasicMaterial({color:0xffe0a0,transparent:true,opacity:.6}));this.scene.add(m);this.fx.push({m,vel:V(0,0,0),life:.05,g:0});},
box:null,disc:null,mats:{},
mat(c,decal){const k=c+(decal?'d':'');return this.mats[k]||(this.mats[k]=new THREE.MeshBasicMaterial(decal?{color:c,polygonOffset:true,polygonOffsetFactor:-2}:{color:c}));},
bit(pos,color,size,vel,life){if(this.fx.length>220)return;this.box||(this.box=new THREE.BoxGeometry(1,1,1));const m=new THREE.Mesh(this.box,this.mat(color));m.scale.setScalar(size);m.position.copy(pos);this.scene.add(m);this.fx.push({m,vel,life});},
decal(pos,r,color,normal){this.disc||(this.disc=new THREE.CircleGeometry(1,9));const m=new THREE.Mesh(this.disc,this.mat(color,true));m.scale.setScalar(r);
 m.position.copy(pos).addScaledVector(normal,.006);m.quaternion.setFromUnitVectors(V(0,0,1),normal);this.scene.add(m);this.decals.push(m);if(this.decals.length>240)this.scene.remove(this.decals.shift());},
shoot(){const g=GUNS[Arms.cur];
 if(!g.ammo){if(!this.held)Sound.noise(.04,.4,3000,0,'highpass');return;}
 g.ammo--;this.cool=g.rate;Arms.kick=g.kick;Arms.flash.intensity=4;Sound.shot(Arms.cur);Sound.play('shell',.5,.35);Life.noise(Player.pos.x,Player.pos.z,30,TEAM);Player.shake=g.kick;Real.stun((Arms.cur===1?.035:Arms.cur===2?.16:.06)*(isBot()?1.3:1));
 Arms.ry=(Math.random()-.5)*.25;Player.pitch+=.028*g.kick;Player.rc+=.016*g.kick;Player.yaw+=(Math.random()-.5)*.022*g.kick;
 const from=Arms.gun.localToWorld(g.muzzle.clone()),dir=V(0,0,-1).applyQuaternion(Arms.gun.quaternion);
 const rnd=()=>Math.random()-.5;
 // разброс: меньше в прицеле, больше на ходу и в прыжке
 const spread=(Player.ads?.035:.1)+Math.min(Player.speed,5)*.015+(Player.ground?0:.08);
 dir.x+=rnd()*spread;dir.y+=rnd()*spread;dir.z+=rnd()*spread;dir.normalize();
 this.muzzle(from,dir);
 this.bit(from,0xc8a040,.018,V(1.5+rnd(),1.5,rnd()).applyQuaternion(Arms.gun.quaternion),.7);
 // дробь: у дробовика несколько пуль веером
 for(let n=0;n<(g.pellets||1);n++){const d=dir.clone();if(g.pellets){d.x+=rnd()*.11;d.y+=rnd()*.11;d.z+=rnd()*.11;d.normalize();}this.pellet(from,d,g,n);}
},
pellet(from,dir,g,n){const rnd=()=>Math.random()-.5;
 const ray=new THREE.Raycaster(from,dir);
 const h=ray.intersectObjects([...World.meshes,...this.enemies.flatMap(e=>e.fig.meshes)],false)[0];
 if(n<3)this.tracer(from,h?h.point:from.clone().addScaledVector(dir,40));
 for(const o of this.enemies)if(o.bot&&o.team!==TEAM&&o.pts&&ray.ray.distanceToPoint(o.pts[1])<1.2){o.under=2.5;o.threat=o.last={x:Player.pos.x,z:Player.pos.z};o.memory=8;}
 if(!h)return;const e=h.object.userData.e;
 if(!e){for(let i=0;i<8;i++)this.bit(h.point,0xffd060,.012,h.face.normal.clone().multiplyScalar(2).add(V(rnd()*4,rnd()*4,rnd()*4)),.25);this.puff(h.point,0x999999,.08,V(0,.3,0),.7,.5);}
 if(!e){this.decal(h.point,.055,0x6a6258,h.face.normal);this.decal(h.point.clone().addScaledVector(h.face.normal,.002),.028,0x0a0a0a,h.face.normal);for(let i=0;i<5;i++)this.bit(h.point,0x999999,.025,V(rnd()*2,rnd()*2+1,rnd()*2),.4);return;}
 {const i=Medic.partOf(e,h.object);e.part[i]=Math.max(0,e.part[i]-(g.pellets?10:40));if(Math.random()<(g.pellets?.15:.7))e.bleed[i]=1;}
 e.hp-=Gore.hit(e,h,g,dir);if(n%4===0)Real.blood(h.point,dir);
 for(let i=0;i<5;i++)this.bit(h.point,0xd9b98c,.02,V(rnd()*2,rnd()*2+1,rnd()*2),.4);
 if(e.hp<=0&&!e.r){e.r=Rag.make(e.pts,V(0,0,0));Sound.thud();}
 if(e.r)Rag.push(e.r,h.point,dir,3.5*g.kick/(g.pellets?3:1));
},
punch(cam){this.cool=.42;Arms.punch=.3;Arms.side*=-1;Player.shake=.25;Sound.noise(.12,.25,900);
 const dir=V(0,0,-1).applyQuaternion(cam.quaternion),ray=new THREE.Raycaster(cam.position.clone(),dir,0,1.7);
 const h=ray.intersectObjects([...World.meshes,...this.enemies.flatMap(e=>e.fig.meshes)],false)[0];if(!h)return;
 if(!Sound.play('punch',1))Sound.thud();Player.shake=.6;const e=h.object.userData.e;if(!e)return;
 const i=Medic.partOf(e,h.object);e.part[i]=Math.max(0,e.part[i]-20);e.hp-=h.object.userData.head?40:20;
 if(e.hp<=0&&!e.r)e.r=Rag.make(e.pts,V(0,0,0));
 if(e.r)Rag.push(e.r,h.point,dir,2.5);},
reload(){const g=GUNS[Arms.cur];if(Arms.reload>0||!g.mags.length)return;
 if(g.pellets){Spas.start();return;}
 Arms.reload=2.2;Sound.gunReload(Arms.cur);},
swap(){const g=GUNS[Arms.cur],old=g.ammo;g.ammo=g.mags.shift();if(old)g.mags.push(old);Arms.reload=0;},
update(dt,cam){const I=Input,K=I.keys,P=Player;this.cool-=dt;this.hurt=Math.max(0,this.hurt-dt);
 for(let i=0;i<7;i++)if(I.taps['Digit'+(i+1)])UI.pick(i);
 if(I.taps.KeyM&&!isBot())UI.health();
 if(I.taps.KeyR&&!Arms.fists)this.reload();
 if(Arms.fists&&K.Fire&&this.cool<=0&&!Medic.item&&!Medic.two&&Body.busy<=0)this.punch(cam);
 if(!Arms.fists&&K.Fire&&this.cool<=0&&Arms.reload<=0&&!P.running&&Body.busy<=0&&!Medic.item&&!Medic.two&&Arms.draw<=0&&(GUNS[Arms.cur].auto||!this.held))this.shoot();
 this.held=K.Fire;
 for(const k of this.kits)if(k.visible&&Math.hypot(k.position.x-P.pos.x,k.position.z-P.pos.z)<.8){k.visible=false;Body.inv.med++;Body.inv.band+=2;Body.inv.tour++;Sound.reload();}
Bots.update(dt,cam);
 for(let i=this.fx.length-1;i>=0;i--){const f=this.fx[i];f.vel.y-=(f.g??9)*dt;if(f.grow){f.m.scale.addScalar(f.grow*dt);f.m.material.opacity=f.op*Math.max(0,f.life/f.max);}f.m.position.addScaledVector(f.vel,dt);if((f.life-=dt)<0){this.scene.remove(f.m);if(f.m.isSprite)f.m.material.dispose();if(f.m.isLine){f.m.geometry.dispose();f.m.material.dispose();}this.fx.splice(i,1);}}
}};
