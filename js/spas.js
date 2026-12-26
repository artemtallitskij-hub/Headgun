// перезарядка SPAS-12 как на видео: поднял, патроны по одному, затвор, назад
const Spas={on:false,phase:'',t:0,need:0,shell:null,
// позы оружия [позиция], [наклон вверх, поворот влево, крен] - крути, если надо
HOLD:{p:[.1,-.11,-.5],r:[.3,.85,.3]},RACK:{p:[.08,-.12,-.46],r:[.8,.3,.15]},
DUR:{lift:.5,shell:.65,rack:.9,back:.3},
left(g){return g.mags.reduce((a,b)=>a+b,0);},
start(){const g=GUNS[2];if(this.on||Arms.reload>0)return;
 this.need=Math.min(g.mag-g.ammo,this.left(g));if(this.need<=0)return;
 this.on=true;Arms.reload=99;this.go('lift');},
go(p){this.phase=p;this.t=0;this.done=false;},
stop(){if(!this.on)return;this.on=false;Arms.reload=0;if(this.shell)this.shell.visible=false;},
insert(g){let i=g.mags.length-1;while(i>=0&&!g.mags[i])i--;if(i<0)return;g.mags[i]--;g.ammo++;this.need--;if(!Sound.play('spas_in',.9))Sound.noise(.06,.5,2500,0,'highpass');},
update(dt){if(!this.on)return;
 if(Arms.cur!==2||Arms.fists||Arms.reload<=0||Body.rag||Combat.hp<=0){this.stop();return;}
 const g=GUNS[2];this.t+=dt;const k=this.t/this.DUR[this.phase];
 // огонь прерывает зарядку, если в трубе уже что-то есть
 if(Input.keys.Fire&&g.ammo&&(this.phase==='lift'||this.phase==='shell')){this.go('back');return;}
 if(this.phase==='shell'&&!this.done&&k>.7){this.done=true;this.insert(g);}
 if(this.phase==='rack'&&!this.done&&k>.45){this.done=true;Sound.noise(.08,.7,1800,0,'highpass');Sound.noise(.08,.7,2600,.22,'highpass');}
 if(k<1)return;
 if(this.phase==='lift')this.go('shell');
 else if(this.phase==='shell')this.go(this.need>0?'shell':'rack');
 else if(this.phase==='rack')this.go('back');
 else this.stop();},
pose(){return this.phase==='rack'?this.RACK:this.phase==='back'?null:this.HOLD;},
// где левая рука (в координатах оружия) и патрон в ней
hand(g,base,cam){
 if(!this.shell){const s=this.shell=new THREE.Group(),cyl=(r,h,c,y)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10),new THREE.MeshLambertMaterial({color:c}));m.position.y=y;s.add(m);};
  cyl(.013,.055,0xa01818,.008);cyl(.0142,.018,0xc8a040,-.028);Arms.gun.add(s);s.rotation.x=-Math.PI/2;}
 const low=Arms.gun.worldToLocal(V(-.22,-.42,-.38).applyQuaternion(base).add(cam.position));
 const k=Math.min(1,this.t/this.DUR[this.phase]),ease=x=>x*x*(3-2*x),port=V(-.01,-.075,.11);
 let h=g.left.clone(),show=false;
 if(this.phase==='lift')h.lerp(low,ease(k));
 else if(this.phase==='shell'){ // снизу к окну, толчок вперёд, обратно вниз
  if(k<.55){h=low.lerp(port,ease(k/.55));show=true;}
  else if(k<.7){h=port.clone().add(V(0,.015,-.04*(k-.55)/.15));show=true;}
  else h=port.clone().add(V(0,.015,-.04)).lerp(low,ease((k-.7)/.3));}
 else if(this.phase==='rack'){const bolt=V(.01,g.muzzle.y+.02,.07);
  if(k<.3)h=low.lerp(bolt,ease(k/.3));else if(k<.8)h=bolt.add(V(0,0,.11*Math.sin(Math.PI*(k-.3)/.5)));else h=bolt.lerp(g.left,ease((k-.8)/.2));}
 this.shell.visible=show;this.shell.position.copy(h).add(V(.015,.04,-.025));
 return h;}};
