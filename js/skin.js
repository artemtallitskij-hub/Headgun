// текстуры с одинаковым масштабом на любой поверхности (не растягиваются)
const Skin={cache:{},
canvas(draw){const c=document.createElement('canvas');c.width=c.height=256;draw(c.getContext('2d'));return new THREE.CanvasTexture(c);},
camoTex:null,
camo(...meshes){if(!this.camoTex){const t=this.camoTex=new THREE.TextureLoader().load('assets/camo.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.7,.7);t.anisotropy=4;}
 for(const m of meshes){m.material.map=this.camoTex;m.material.color.set(0xffffff);m.material.needsUpdate=true;}},
tex(name){if(this.cache[name])return this.cache[name];let t;
 const noise=(g,base,n,d)=>{g.fillStyle=base;g.fillRect(0,0,256,256);for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?`rgba(0,0,0,${d})`:`rgba(255,255,255,${d})`;g.fillRect(Math.random()*256,Math.random()*256,2,2);}};
 if(name==='wall')t=new THREE.TextureLoader().load('assets/wall.jpg');
 else if(name==='floor')t=this.canvas(g=>noise(g,'#a8975a',9000,.12)); // ковролин
 else t=this.canvas(g=>{noise(g,'#e8e2c8',3000,.06);g.strokeStyle='#aaa58c';g.lineWidth=4;for(const v of[0,128,256]){g.beginPath();g.moveTo(v,0);g.lineTo(v,256);g.moveTo(0,v);g.lineTo(256,v);g.stroke();}});
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return this.cache[name]=t;},
box(w,h,d,tile){const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,size=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
 for(let i=0;i<24;i++){const[a,b]=size[i/4|0];uv.setXY(i,uv.getX(i)*a/tile,uv.getY(i)*b/tile);}return g;},
// снаряжение бойца: всё крепится к 6 частям тела
soldier(fig,team){const col=team==='red'?0xb32020:0x2250c0,M=c=>new THREE.MeshLambertMaterial({color:c});
 const add=(to,geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,z);m.castShadow=true;to.add(m);},B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
 add(fig.head,new THREE.SphereGeometry(.165,14,8,0,Math.PI*2,0,Math.PI/2),0x2f3626,0,.035,0); // каска
 for(const x of[-.05,.05])add(fig.head,B(.035,.025,.01),0x111111,x,0,.14);
 add(fig.head,B(.16,.06,.02),0x3a3f30,0,-.07,.135); // маска
 add(fig.torso,B(.46,.38,.27),0x2b3022,0,.06,0); // бронежилет
 for(const x of[-.13,0,.13])add(fig.torso,B(.1,.13,.06),0x3d4430,x,-.05,.16);
 add(fig.torso,B(.44,.07,.25),0x151515,0,-.24,0);add(fig.torso,B(.14,.09,.02),col,0,.17,.14);
 for(const a of fig.arms){add(a,B(.205,.11,.205),col,0,-.14,0);add(a,B(.19,.11,.19),0x171717,0,.27,0);}
 for(const l of fig.legs){add(l,B(.22,.13,.25),0x14110e,0,.39,.02);add(l,B(.21,.12,.06),0x2b3022,0,0,.11);}}
};
