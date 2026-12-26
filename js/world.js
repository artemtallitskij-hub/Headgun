const World={boxes:[],meshes:[],cover:[],
build(scene){
 scene.background=new THREE.Color(0x9fb0bd);scene.fog=new THREE.Fog(0x9fb0bd,20,70);
 scene.add(new THREE.HemisphereLight(0xdde8ff,0x444033,isBot()?.6:.8));
 const sun=new THREE.DirectionalLight(0xfff0d8,isBot()?.55:.8);sun.position.set(8,15,6);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25});sun.shadow.mapSize.set(1024,1024);scene.add(sun);
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 for(let i=0;i<4000;i++){const v=(isBot()?200:150)+Math.random()*50|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(Math.random()*128,Math.random()*128,2,2);}
 this.tex=new THREE.CanvasTexture(c);this.tex.wrapS=this.tex.wrapT=THREE.RepeatWrapping;
 const add=(x,y,z,w,h,d,color)=>{
  const bot=MODE==='bots';
  const kind=!bot?null:color===0xc8b75a?'wall':y===3?'ceil':h===1&&y===-1?'floor':null;
  const t=kind?Skin.tex(kind):this.tex;
  const m=new THREE.Mesh(Skin.box(w,h,d,kind==='ceil'?2.4:kind==='wall'?1.6:2),new THREE.MeshLambertMaterial({color:kind?0xffffff:color,map:t}));
  m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;scene.add(m);this.meshes.push(m);
  this.boxes.push(new THREE.Box3().setFromObject(m));};
 if(MODE==='war'){War.map(add,scene);return;}
 if(MODE==='sand'){add(0,-1,0,80,1,80,0x6f7f55);for(const s of[-40,40]){add(s,0,0,.5,3,80,0x9a8f80);add(0,0,s,80,3,.5,0x9a8f80);}return;}
 add(0,-1,0,40,1,40,0x8a8a80);
 if(isBot()){Bots.map(add,scene);return;}
 for(const s of[-20,20]){add(s,0,0,.5,4,40,0x9a8f80);add(0,0,s,40,4,.5,0x9a8f80);}
 add(-5,0,-6,.4,3,6,0xb08060);add(-2,0,-9,6,3,.4,0xb08060);
 add(5,0,-5,1.2,1.2,1.2,0x9c7a45);add(6.4,0,-5,1.2,.6,1.2,0x9c7a45);
 add(0,.8,-14,5,.25,3,0x667788);for(const x of[-2.4,2.4])add(x,0,-14,.2,.8,3,0x556070);
 for(let i=0;i<6;i++)add(10,0,-2-i*.6,3,(i+1)*.25,.6,0x999999);
 for(const[x,z]of[[-10,4],[9,8],[-8,-14],[12,-12]])add(x,0,z,1,2.2,1,0x5f7350);
}};
