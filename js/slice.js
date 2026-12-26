// пулевые раны и урон (без расчленёнки)
Gore.hole=function(e,o,point,normal,r){const m=new THREE.Mesh(this.holeGeo||(this.holeGeo=new THREE.CircleGeometry(1,9)),
  this.holeMat||(this.holeMat=new THREE.MeshPhongMaterial({color:0x2a0000,shininess:90,polygonOffset:true,polygonOffsetFactor:-3})));
 m.position.copy(o.worldToLocal(point.clone())).addScaledVector(normal,.003);m.quaternion.setFromUnitVectors(V(0,0,1),normal);m.scale.setScalar(r);
 o.add(m);(e.holes||(e.holes=[])).push({o,m});};
Gore.hit=function(e,h,g,dir){const f=e.fig,o=h.object,y=o.worldToLocal(h.point.clone()).y;
 this.hole(e,o,h.point,h.face.normal,g.pellets?.014:g.name==='AK-47'?.022:.017);
 let base=o.userData.head?(g.pellets?40:100):g.dmg;
 if(o===f.head&&y<-.04){e.artery=true;e.bleed[0]=1;Life.spurt(h.point,1);base=g.pellets?8:25;}
 else if(o===f.torso&&y>.02){if(!e.lungT)e.lungT=this.LUNG;e.bleed[1]=1;}
 return base;};
{const reset=Gore.reset;Gore.reset=function(e){for(const x of e.holes||[])x.o.remove(x.m);e.holes=[];reset.call(this,e);};}
