const Medic={item:null,prog:0,drag:null,two:false,rescuer:null,info:'',
PTS:[0,1,4,7,10,13],
hold(k){if(!Body.inv[k])return;this.item=this.item===k?null:k;this.prog=0;Manual.stop();Sound.noise(.15,.25,1500);},
partOf(e,mesh){const f=e.fig;return Math.max(0,[f.head,f.torso,...f.arms,...f.legs].indexOf(mesh));},
init(scene){Body.use=k=>this.hold(k);
 const top=o=>{o.renderOrder=9;o.visible=false;scene.add(o);return o;};
 this.dots=this.PTS.map(()=>top(new THREE.Mesh(new THREE.SphereGeometry(.085,12,10),new THREE.MeshBasicMaterial({depthTest:false,transparent:true,opacity:.85}))));
 const M=c=>new THREE.MeshLambertMaterial({color:c}),B=(w,h,d,c)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));
 this.props={tour:top(new THREE.Mesh(new THREE.TorusGeometry(.05,.015,8,20),M(0x222222))),band:top(new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.07,14),M(0xf2eee0))),med:top(B(.14,.09,.11,0xdddddd))};
 this.props.med.add(B(.08,.095,.025,0x229944));
 this.hand=el('div',document.body,'position:fixed;width:44px;height:44px;margin:-22px;border-radius:50%;background:#000a;border:2px solid #fff;font-size:24px;line-height:42px;text-align:center;display:none;pointer-events:none','✋');},
// лечим часть i у цели t (без t лечим себя)
apply(k,t,i){const part=t?t.part:Body.part,bleed=t?t.bleed:Body.bleed;
 if(i===undefined){i=bleed.findIndex((v,j)=>v&&(k!=='tour'||j>1));if(k==='med')i=part.indexOf(Math.min(...part));}
 if(i<0||(k==='tour'&&(i<2||!bleed[i]))||(k==='band'&&!bleed[i]))return;
 if(k==='med'){part[i]=100;if(t)t.hp=Math.min(100,t.hp+60);else Combat.hp=Math.min(100,Combat.hp+60);}else bleed[i]=0;
 if(t&&k!=='med')t.hp=Math.min(100,t.hp+12);
 if(!--Body.inv[k])this.item=null;Sound.reload();},
update(dt,cam){const P=Player,I=Input,fwd=V(0,0,-1).applyQuaternion(cam.quaternion);
 const angle=p=>fwd.angleTo(p.clone().sub(cam.position));
 // на кого смотрим
 let look=null,best=.45;for(const e of Combat.enemies){const p=e.pts[1],d=p.distanceTo(cam.position),a=angle(p);if(d<3&&a<best){best=a;look=e;}}
 this.info='';let aimed=-1;
 if(look&&look.bot&&look.team===TEAM){const b=look.bleed.map((v,i)=>v?NAMES[i]:'').filter(Boolean);this.info='Союзник: '+(look.hp<=0?'мёртв':look.downed?'тяжело ранен':look.hp<100?'ранен':'цел');}
 const treat=this.item&&look&&look.hp>0;
 if(treat){let min=.16;this.PTS.forEach((n,i)=>{const a=angle(look.pts[n]);if(a<min){min=a;aimed=i;}});}
 this.dots.forEach((d,i)=>{d.visible=!!treat;if(!treat)return;d.position.copy(look.pts[this.PTS[i]]);d.material.color.set(i===aimed?0xffee33:look.bleed[i]?0xff2222:0xffffff);d.scale.setScalar(i===aimed?1.5:1);});
 if(this.item){const can=!treat||aimed>=0;
  if(I.keys.Fire&&can){this.prog+=dt/ITEMS[this.item].time;if(this.prog>=1){this.apply(this.item,treat?look:null,treat?aimed:undefined);this.prog=0;}}else this.prog=0;
  if(this.item)this.info=ITEMS[this.item].name+(this.prog?' '+(this.prog*100|0)+'%':treat?': наведи на шарик и держи огонь':': держи огонь — на себя')+'\n'+this.info;}
 for(const k in this.props){const o=this.props[k];o.visible=k===this.item;const hand=Arms.arms[1].hand;o.position.set(0,.065,-.02).applyQuaternion(hand.quaternion).add(hand.position);o.quaternion.copy(hand.quaternion);}
 // перетаскивание
 const can=!this.drag&&look&&look.r&&look.hp>0;
 this.hand.style.display=can?'block':'none';
 if(can){const n=look.pts[1].clone().project(cam);this.hand.style.left=(n.x+1)*50+'%';this.hand.style.top=(1-n.y)*50+'%';}
 if(I.taps.KeyE)this.drag=this.drag?null:can?look:null;
 if(this.drag){const e=this.drag;
  if(!e.r||e.hp<=0||Body.rag||this.downedSelf||Math.hypot(e.pts[1].x-P.pos.x,e.pts[1].z-P.pos.z)>2.6)this.drag=null;
  else{this.two=!this.item&&angle(e.pts[1])<.6;const q=e.r.pts[1],dir=V(q.p.x-P.pos.x,0,q.p.z-P.pos.z).normalize();
   const to=P.pos.clone().addScaledVector(dir,.75);to.y=P.pos.y+.4;q.p.lerp(to,Math.min(1,dt*9));q.o.lerp(q.p,.6);e.down=Math.max(e.down||0,1);}}
 if(!this.drag)this.two=false;
 this.rescue(dt);},
// союзный бот тащит тебя в укрытие и лечит
rescue(dt){const P=Player;let r=this.rescuer;
 if(!Life.downed||Body.rag||Combat.hp<=0){if(r)r.rescue=false;this.rescuer=null;return;}
 if(!r||r.r||r.hp<=0){if(r)r.rescue=false;r=this.rescuer=Combat.enemies.find(e=>e.bot&&e.team===TEAM&&!e.r&&Math.hypot(e.x-P.pos.x,e.z-P.pos.z)<15);if(!r)return;r.rescue=true;r.spot=null;r.work=0;}
 const go=(x,z,s)=>{const dx=x-r.x,dz=z-r.z,d=Math.hypot(dx,dz)||1;r.yaw=Math.atan2(dx,dz);r.vx=dx/d*s;r.vz=dz/d*s;const free=(a,b)=>!P.hits(a,.4,b,1.2);
   if(free(r.x+r.vx*dt,r.z))r.x+=r.vx*dt;if(free(r.x,r.z+r.vz*dt))r.z+=r.vz*dt;return d;};
 if(!r.spot){const c=Bots.cell(P.pos.z)*8+Bots.cell(P.pos.x);
  if(Math.hypot(r.x-P.pos.x,r.z-P.pos.z)>.9){go(P.pos.x,P.pos.z,3);return;}
  const score=n=>Math.min(99,...Combat.enemies.filter(e=>e.bot&&e.team!==TEAM&&e.hp>0).map(e=>Math.hypot(e.x-Bots.mid(n%8),e.z-Bots.mid(n/8|0))));
  const n=Bots.near(c).filter(n=>Bots.open.has(Bots.key(c,n))).sort((a,b)=>score(b)-score(a))[0]??c;r.spot={x:Bots.mid(n%8),z:Bots.mid(n/8|0),t:8};}
 if((r.spot.t-=dt)>0&&Math.hypot(r.x-r.spot.x,r.z-r.spot.z)>.6){go(r.spot.x,r.spot.z,1.1);
  const to=V(r.x-r.vx*.7,P.pos.y,r.z-r.vz*.7);if(!P.hits(to.x,to.y+.1,to.z,.5))P.pos.lerp(to,Math.min(1,dt*5));this.info='Тебя тащат в укрытие';}
 else{r.spot.t=0;r.vx=r.vz=0;this.info='Союзник тебя лечит';if((r.work+=dt)>3){Body.bleed.fill(0);Body.part=Body.part.map(v=>Math.max(v,60));Combat.hp=Math.max(Combat.hp,65);}}}
};
