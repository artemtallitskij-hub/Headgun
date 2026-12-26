// столкновения: тела и стены
const Col={
CAPS:[[0,0,.13],[1,2,.16],[3,4,.06],[4,5,.06],[6,7,.06],[7,8,.06],[9,10,.09],[10,11,.07],[12,13,.09],[13,14,.07]],
// вытолкнуть точку радиуса rad из тела с точками pts
body(p,rad,pts,k=1){if(p.distanceToSquared(pts[2])>2.3)return;
 for(const[a,b,r]of this.CAPS){const A=pts[a],d=pts[b].clone().sub(A),t=Math.max(0,Math.min(1,p.clone().sub(A).dot(d)/(d.lengthSq()||1))),c=A.clone().addScaledVector(d,t),n=p.clone().sub(c),l=n.length(),min=r+rad;
  if(l<min&&l>1e-4)p.addScaledVector(n,(min-l)/l*k);}},
walls(p,rad){for(const b of World.boxes){if(b.distanceToPoint(p)>=rad)continue;let best=9,ax,to;
  for(const a of['x','y','z'])for(const[edge,s]of[[b.min[a],-1],[b.max[a],1]]){const v=edge+s*rad,d=Math.abs(p[a]-v);if(d<best){best=d;ax=a;to=v;}}p[ax]=to;}},
update(){const list=Combat.enemies.filter(e=>e.pts);
 for(const e of list){
  if(e.r){ // лежащие тела не проходят друг сквозь друга
   for(const o of list)if(o!==e)for(const q of e.r.pts)this.body(q.p,.06,o.pts,.4);}
  else{ // живые не проходят сквозь друг друга и игрока
   for(const o of list)if(o!==e&&!o.r)this.apart(e,o.x,o.z,.5);
   if(!Body.rag&&Math.abs((e.y||0)-Player.pos.y)<1){const d=this.apart(e,Player.pos.x,Player.pos.z,.6);
    if(d){const x=Player.pos.x-d[0],z=Player.pos.z-d[1];if(!Player.hits(x,Player.pos.y+.35,z,1.2)){Player.pos.x=x;Player.pos.z=z;}}}}}},
apart(e,x,z,min){const dx=e.x-x,dz=e.z-z,d=Math.hypot(dx,dz);if(d>=min||d<1e-3)return null;const k=(min-d)/d*.5,mx=dx*k,mz=dz*k;
 if(!Player.hits(e.x+mx,(e.y||0)+.35,e.z+mz,1.2)){e.x+=mx;e.z+=mz;}return[mx,mz];}
};
{const update=Gore.update;Gore.update=function(dt){update.call(this,dt);Col.update();};}
