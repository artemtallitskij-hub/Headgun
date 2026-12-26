// модели из assets/m: ящики, стол, куст, щиток, аптечка, бинт
const Props={zones:[],cache:{},bushes:[],
nearTable(x,z){return[[1,1],[5,2],[2,5],[6,6]].some(([i,j])=>Math.hypot(x-Bots.mid(i)-1.2,z-Bots.mid(j)-1.35)<1.9);},
load(n,cb){(this.cache[n]||(this.cache[n]=new Promise((ok,no)=>new THREE.GLTFLoader().load('assets/m/'+n+'.glb',d=>{
  d.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material;m.metalness=Math.min(m.metalness,.3);if(m.map)m.map.encoding=THREE.LinearEncoding;if(n==='bush'){m.side=THREE.DoubleSide;m.alphaTest=.4;m.transparent=false;}o.castShadow=true;});
  d.scene.updateMatrixWorld(true);this.bake(d.scene);ok(d.scene);},undefined,no)))).then(s=>cb(s.clone(true))).catch(e=>console.warn(n,e));},
bake(root){const list=[];root.traverse(o=>{if(o.isSkinnedMesh)list.push(o);});
 for(const o of list){o.skeleton.update();const g=o.geometry.clone(),n=g.attributes.position.count,a=new Float32Array(n*3),v=V();
  for(let i=0;i<n;i++){v.fromBufferAttribute(o.geometry.attributes.position,i);o.boneTransform(i,v);v.toArray(a,i*3);}
  g.setAttribute('position',new THREE.BufferAttribute(a,3));g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
  const m=new THREE.Mesh(g,o.material);m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);m.castShadow=true;
  // к какой из трёх аптечек относится сетка, видно по её костям
  for(let b=o.skeleton.bones[0];b;b=b.parent)if(/^medkit_large/.test(b.name))m.userData.big=true;
  o.parent.add(m);o.parent.remove(o);}},
// подгоняет под размер; низ модели в нуле. Один размер s: по самой длинной стороне
fit(o,s){const g=new THREE.Group(),h=new THREE.Group();h.add(o);g.add(h);
 const b=new THREE.Box3().setFromObject(h),z=b.getSize(V()),c=b.getCenter(V());
 const k=Array.isArray(s)?V(1,1,1).multiplyScalar(Math.min(s[0]/z.x,s[1]/z.y,s[2]/z.z)):V(1,1,1).multiplyScalar(s/Math.max(z.x,z.y,z.z));
 h.scale.copy(k);h.position.set(-c.x*k.x,-b.min.y*k.y,-c.z*k.z);return g;},
put(n,scene,x,y,z,s,a=0){this.load(n,o=>{const g=this.fit(o,s);g.userData.prop=1;g.position.set(x,y,z);g.rotation.y=a;scene.add(g);});},
solid(scene,x,z,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial());m.visible=false;m.position.set(x,h/2,z);m.updateMatrixWorld();scene.add(m);World.meshes.push(m);World.boxes.push(new THREE.Box3().setFromObject(m));},
// щиток: тонкой стороной к стене, a = куда смотрит лицо
panel(scene,x,z,a){this.load('panel',o=>{const w=new THREE.Group();w.add(o);const s=new THREE.Box3().setFromObject(w).getSize(V());
 if(s.z<s.x)w.rotation.y=Math.PI/2;w.updateMatrixWorld(true);
 const c=new THREE.Box3().setFromObject(w).getCenter(V()),p=V();let sum=0;
 w.traverse(m=>{if(!m.isMesh)return;const at=m.geometry.attributes.position;for(let i=0;i<at.count;i++)sum+=p.fromBufferAttribute(at,i).applyMatrix4(m.matrixWorld).x-c.x;});
 if(sum<0){const f=new THREE.Group();f.add(w);f.rotation.y=Math.PI;o=f;}else o=w;
 const g=this.fit(o,.9),half=new THREE.Box3().setFromObject(g).getSize(V()).x/2;
 g.position.set(x+Math.cos(a)*half,.9,z-Math.sin(a)*half);g.rotation.y=a;scene.add(g);});},
surface(p){if(MODE==='war')return'gravel';if(isBot())return'carpet';
 const z=this.zones.find(z=>Math.abs(p.x-z[0])<z[2]/2&&Math.abs(p.z-z[1])<z[3]/2);return z?z[4]:'other';},
// мебель; bad = «поломанная»: провалилась в пол или стену и перекосилась
furniture(scene,n,x,z,a,bad){const size={chair:[1,1,1],sofa:[2.1,1.2,2.1],shelf:[2,1.9,2],wardrobe:[2,2.2,2]}[n];
 this.load(n,o=>{const g=this.fit(o,size),s=new THREE.Box3().setFromObject(g).getSize(V());g.rotation.y=a;g.position.set(x,0,z);
  if(bad){g.position.y=-s.y*(.2+Math.random()*.3);g.rotation.x=(Math.random()-.5)*.7;g.rotation.z=(Math.random()<.5?-1:1)*(.2+Math.random()*.35);}
  scene.add(g);g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),c=b.getCenter(V()),d=b.getSize(V());
  if(b.max.y>.3)this.solid(scene,c.x,c.z,d.x*.8,b.max.y,d.z*.8);});},
scatter(scene){const names=['chair','sofa','shelf','wardrobe'],used=[...this.bushes];
 for(let i=0,t=0;i<28&&t<600;t++){const c=Math.random()*64|0;if(c===24||c===31)continue;
  const sx=Math.random()<.5?-1:1,sz=Math.random()<.5?-1:1,bad=i%3===0;
  // поломанные уходят прямо в стену клетки
  const x=Bots.mid(c%8)+sx*(bad?1.8:1.1),z=Bots.mid(c/8|0)+sz*1.1;
  if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<2)||(!bad&&World.boxes.some(b=>b.min.y<.5&&b.max.y<2.9&&x>b.min.x-.6&&x<b.max.x+.6&&z>b.min.z-.6&&z<b.max.z+.6)))continue;
  used.push([x,z]);this.furniture(scene,names[i++%4],x,z,(Math.random()*4|0)*Math.PI/2,bad);}},
// зелень: кусты на стенах (приплюснуты к стене) и мелкие кусты вдоль стен на полу
greenery(scene){
 for(const m of World.meshes){const{width:w,height:h,depth:d}=m.geometry.parameters;if(h!==3||Math.min(w,d)!==.3)continue;
  const alongZ=w===.3,len=Math.max(w,d);
  for(let t=-len/2+.7;t<len/2-.5;t+=1.5)for(const side of[-1,1]){
   const x=m.position.x+(alongZ?side*.2:t),z=m.position.z+(alongZ?t:side*.2);
   if(Math.abs(x)>14.9||Math.abs(z)>14.9)continue;
   if(Math.random()<.35){const y=.3+Math.random()*1.3,s=.9+Math.random()*.6,a=alongZ?side*Math.PI/2:side<0?Math.PI:0;
    this.load('bush',o=>{const g=this.fit(o,s);g.scale.z=.3;g.rotation.y=a;g.position.set(x,y,z);scene.add(g);});}
   else if(Math.random()<.15&&!this.nearTable(x,z))this.put('bush',scene,x+(alongZ?side*.25:0),0,z+(alongZ?0:side*.25),.5+Math.random()*.4,t);}}},
init(scene){
 // серые кубы заменяем ящиками и столом (кубы остаются невидимыми для столкновений и пуль)
 let n=0;for(const m of World.meshes){const{width:w,height:h,depth:d}=m.geometry.parameters,p=m.position;
  if(w===1.2&&d===1.2){m.visible=false;const y=p.y-h/2;
   // большой ящик — вторая модель, низкий — первая; столкновения подгоняем под то, что видно
   this.load(isBot()?(n++%2?'crate1':'crate2'):h<1?'crate1':'crate2',o=>{const g=this.fit(o,[w,h,d]),z=new THREE.Box3().setFromObject(g).getSize(V());
    g.position.set(p.x,y,p.z);scene.add(g);m.scale.set(z.x/w,z.y/h,z.z/d);p.y=y+z.y/2;m.updateMatrixWorld();World.boxes[World.meshes.indexOf(m)].setFromObject(m);});}
  if(!isBot()&&((w===5&&h===.25)||(w===.2&&h===.8))){m.visible=false;}}
 if(MODE==='war'||MODE==='sand'){}else if(!isBot()){
  for(let i=World.meshes.length-1;i>=0;i--){const m=World.meshes[i],q=m.geometry.parameters;
   if((q.width===5&&q.height===.25)||(q.width===.2&&q.height===.8)){scene.remove(m);World.meshes.splice(i,1);World.boxes.splice(i,1);}}
  this.load('table',o=>{const g=this.fit(o,[5,1.1,3]),z=new THREE.Box3().setFromObject(g).getSize(V());g.position.set(0,0,-14);scene.add(g);this.solid(scene,0,-14,z.x,z.y,z.z);});
  // участки пола под разные шаги: x, z, ширина, длина, звук, цвет
  for(const[x,z,w,d,k,c]of[[-12,6,12,12,'grass',0x4f7a35],[12,8,12,10,'gravel',0x77716a],[0,6,8,8,'tile',0xc9c4b4],[8,-9,8,6,'carpet',0x7a3b3b]]){
   this.zones.push([x,z,w,d,k]);const f=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshLambertMaterial({color:c,map:World.tex}));
   f.rotation.x=-Math.PI/2;f.position.set(x,.005,z);f.receiveShadow=true;scene.add(f);}
  for(const[x,z]of[[-15,3],[-13,9],[-9,7],[-16,10],[-10,2]])this.put('bush',scene,x,0,z,2.6,x);
  this.furniture(scene,'sofa',4,9,Math.PI);this.furniture(scene,'chair',1.8,-11,0);this.furniture(scene,'shelf',14,-4,-Math.PI/2);
  this.furniture(scene,'wardrobe',-18.8,-3,Math.PI/2);this.furniture(scene,'chair',6,3,.6,true);this.furniture(scene,'wardrobe',19.6,4,-Math.PI/2,true);
  this.panel(scene,-4.8,-5,0);this.panel(scene,-19.75,-8,0);
 }else{
  for(const[i,j]of[[1,1],[5,2],[2,5],[6,6]]){const x=Bots.mid(i)+1.2,z=Bots.mid(j)+1.35;this.put('table',scene,x,0,z,[1.1,.8,.6]);this.solid(scene,x,z,1.1,.8,.6);}
  for(const[i,j]of[[0,1],[7,2],[3,6],[4,1]])if(!this.nearTable(Bots.mid(i)-.9,Bots.mid(j)-.9))this.put('bush',scene,Bots.mid(i)-.9,0,Bots.mid(j)-.9,1.8,i);
  this.scatter(scene);this.greenery(scene);
  for(const v of[-7,5]){this.panel(scene,-14.85,v,0);this.panel(scene,14.85,v,Math.PI);}
 }
 // аптечка (средняя из трёх в файле) и бинт
 const medkit=(s,cb)=>this.load('medkit',o=>{o.updateMatrixWorld(true);const list=[];o.traverse(c=>{if(c.userData.big&&c.isMesh)list.push(c);});const g=new THREE.Group();for(const m of list)g.attach(m);if(!list.length)return;cb(this.fit(g,s));});
 for(const k of Combat.kits)medkit(.45,g=>{k.clear();g.position.y=-.11;k.add(g);});
 medkit(.22,g=>{const p=Medic.props.med;p.material.visible=false;p.clear();g.position.y=-.06;p.add(g);});
 this.load('band',o=>{const g=this.fit(o,.09),p=Medic.props.band;p.material.visible=false;g.position.y=-.03;p.add(g);});
}};
