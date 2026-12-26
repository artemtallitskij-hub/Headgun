const renderer=new THREE.WebGLRenderer({antialias:false,stencil:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));const PHONE=matchMedia('(pointer:coarse)').matches;renderer.shadowMap.enabled=!PHONE;if(PHONE)renderer.setPixelRatio(1);
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>location.reload(),1500);});document.body.prepend(renderer.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(90,1,.04,100);
Arms.init(scene);UI.init();Layout.apply();Body.init(scene);Life.init();Medic.init(scene);
const SHAKE=.035; // сила тряски камеры
const target=new THREE.WebGLRenderTarget(1,1,{samples:PHONE?0:2});
const post=new THREE.ShaderMaterial({uniforms:{map:{value:target.texture},time:{value:0},blur:{value:new THREE.Vector2()},zoom:{value:0},flicker:{value:0},flash:{value:0},glitch:{value:0}},
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`uniform sampler2D map;uniform float time;uniform vec2 blur;uniform float zoom,flicker,flash,glitch;varying vec2 v;
float hash(vec2 q){return fract(sin(dot(q,vec2(12.99,78.23)))*43758.5);}
void main(){vec2 p=v-.5;float r=dot(p,p);vec2 u=p*(1.+.22*r)/1.11+.5;
u.x+=blur.x*(v.y-.5)*.35; // rolling shutter
u.x+=glitch*.035*(step(.86,hash(vec2(floor(v.y*36.),floor(time*30.))))-.5); // сбой матрицы при ранении
vec2 ca=p*r*.012;
vec3 c=vec3(texture2D(map,u+ca).r,texture2D(map,u).g,texture2D(map,u-ca).b);
// моушен блюр: смаз по повороту камеры и от центра на бегу
vec2 d=blur+p*r*zoom;
if(dot(d,d)>1e-6){vec3 sum=c;for(int i=0;i<8;i++)sum+=texture2D(map,u+d*(float(i)/7.-.5)).rgb;c=sum/9.;}
c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.8);c=(c-.5)*1.12+.5;
// автоэкспозиция, пересвет и резкость дешёвой камеры
float lum=0.;for(int i=0;i<3;i++)for(int j=0;j<3;j++)lum+=dot(texture2D(map,vec2(float(i),float(j))*.25+.25).rgb,vec3(.3,.6,.1));lum/=9.;
vec3 near=(texture2D(map,u+vec2(.0016,0.)).rgb+texture2D(map,u-vec2(.0016,0.)).rgb)*.5;
c+=(texture2D(map,u).rgb-near)*.6;
c*=clamp(.38/(lum+.05),.82,1.5);
c=mix(c,1.-exp(-c*1.7),smoothstep(.55,1.,max(c.r,max(c.g,c.b))));
float nz=fract(sin(dot(v*(time+1.),vec2(12.99,78.23)))*43758.5)-.5;
c+=nz*(.05+.1*(1.-clamp(lum*2.5,0.,1.)));
// мягкие края дешёвого объектива
vec3 soft=(texture2D(map,u+vec2(.0035,.0035)).rgb+texture2D(map,u-vec2(.0035,.0035)).rgb+texture2D(map,u+vec2(.0035,-.0035)).rgb+texture2D(map,u-vec2(.0035,-.0035)).rgb)*.25;
c=mix(c,soft,smoothstep(.1,.4,r)*.6);
// сжатие видео: квадраты и цветной шум в тенях
float dark=1.-clamp(lum*2.2,0.,1.);
vec2 cell=floor(v*vec2(160.,90.));
c+=(vec3(hash(cell+time),hash(cell+time+1.7),hash(cell+time+3.1))-.5)*(.02+.05*dark);
c=floor(c*56.+.5)/56.;
// быстрое мерцание и бегущие полосы на открытой местности
c*=1.+flicker*(.09*sin(time*157.)+.05*sin(v.y*34.-time*90.));
// пересвет, пока камера подстраивает экспозицию
c=c*(1.+flash*.8)+flash*.1;
gl_FragColor=vec4(c*1.05*(1.-r*.85),1.);}`});
const pScene=new THREE.Scene(),pCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);pScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),post));
function resize(){renderer.setSize(innerWidth,innerHeight);const s=renderer.getDrawingBufferSize(new THREE.Vector2());target.setSize(s.x,s.y);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
// качество графики из настроек
function applyGraphics(){const q=Settings.v.quality;renderer.setPixelRatio(q==='low'?.65:q==='mid'?1:Math.min(devicePixelRatio,1.5));
 renderer.shadowMap.enabled=q==='high';scene.traverse(o=>{if(o.material)for(const x of[].concat(o.material))x.needsUpdate=true;});resize();}
applyGraphics();
level=new THREE.Group();scene.add(level);sky();World.build(level);Combat.init(level);Props.init(level);War.ui();const rec=document.getElementById('rec'),stat=document.getElementById('stat'),blood=document.getElementById('blood');let last=performance.now();
const cross=document.getElementById('cross'),aimRay=new THREE.Raycaster();let aimText='';
function crosshair(){
 const from=Arms.gun.localToWorld(GUNS[Arms.cur].muzzle.clone()),dir=V(0,0,-1).applyQuaternion(Arms.gun.quaternion);
 aimRay.set(from,dir);const h=aimRay.intersectObjects([...World.meshes,...Combat.enemies.flatMap(e=>e.fig.meshes)],false)[0];
 const pt=h?h.point:from.addScaledVector(dir,40);cam.updateMatrixWorld();const n=pt.clone().project(cam);
 // поправка на «рыбий глаз»
 const qx=n.x/2,qy=n.y/2;let x=qx,y=qy;for(let i=0;i<5;i++){const k=1.11/(1+.22*(x*x+y*y));x=qx*k;y=qy*k;}
 cross.style.display=n.z<1&&Math.abs(x)<.5&&Math.abs(y)<.5?'block':'none';
 cross.style.left=(x+.5)*100+'%';cross.style.top=(.5-y)*100+'%';
 const f=v=>v.toArray().map(c=>c.toFixed(1)).join('  ');
 aimText='\nXYZ  '+f(Player.pos)+'\nприцел  '+(h?f(h.point)+'  '+h.distance.toFixed(1)+' м':'—');
}
// сила моушен блюра (0 - выключить)
const BLUR=.8;let byaw=0,bpitch=0;
function motionBlur(dt){const dy=Player.yaw-byaw,dp=Player.pitch-bpitch;byaw=Player.yaw;bpitch=Player.pitch;
 const u=post.uniforms,f=cam.fov*Math.PI/180,k=dt?BLUR*(Settings.v.quality==='low'?0:Settings.v.blur)*Math.min(1,1/60/dt):0,cl=x=>Math.max(-.07,Math.min(.07,x));
 u.blur.value.set(cl(-dy/(f*cam.aspect)*k),cl(dp/f*k));
 u.zoom.value=damp(u.zoom.value,Player.running&&Player.speed>4?.14*BLUR*(Settings.v.quality==='low'?0:Settings.v.blur):0,6,dt);}
// нагрудная камера: удары шагов, дыхание, дрожь рук и тела
const Chest={t:0,y:0,vy:0,r:0,vr:0,step:0,air:false,fall:0,
update(dt,cam){const P=Player;this.t+=dt;const t=this.t,run=P.speed>4;
 const n=Math.floor(P.bob/Math.PI);
 if(n!==this.step){this.step=n;if(P.ground&&P.speed>.5){this.vy-=run?.55:.18;this.vr+=(n%2?1:-1)*(run?.3:.09);}}
 if(this.air&&P.ground)this.vy-=Math.min(1.4,this.fall*.22);this.air=!P.ground;this.fall=Math.max(0,-P.vy);
 this.vy+=(-170*this.y-13*this.vy)*dt;this.y+=this.vy*dt;this.vr+=(-130*this.r-11*this.vr)*dt;this.r+=this.vr*dt;
 const a=P.ads?.35:1,tired=1+Math.min(Sound.tiredness||0,6)*.45;
 cam.position.y+=this.y*.35;
 cam.rotation.x+=(this.y*.9+Math.sin(t*1.6*Math.sqrt(tired))*.006*tired+Math.sin(t*7.3)*.0012)*a;
 cam.rotation.y+=(Math.sin(t*.83)*.004*tired+Math.sin(t*9.1)*.001)*a;
 cam.rotation.z+=(this.r+Math.sin(t*.57)*.006)*a;}};
// открытая местность: сколько свободного места вокруг камеры
const FLICKER=1; // сила мерцания (0 - выключить)
const Sky={ray:new THREE.Ray(),hit:new THREE.Vector3(),t:0,want:0,open:0,adapt:0,
free(x,y,z,far){const r=this.ray;r.origin.copy(cam.position);r.direction.set(x,y,z).normalize();
 return !World.boxes.some(b=>r.intersectBox(b,this.hit)&&this.hit.distanceTo(r.origin)<far);},
update(dt){
 if((this.t-=dt)<=0){this.t=.2;let n=0;for(let i=0;i<8;i++){const a=i*Math.PI/4;if(this.free(Math.cos(a),0,Math.sin(a),6))n++;}
  this.want=Math.max(0,Math.min(1,(n/8-.4)/.45))*(this.free(0,1,0,30)?1:.7);}
 this.open=damp(this.open,this.want,6,dt);this.adapt=damp(this.adapt,this.open,1.4,dt);
 const u=post.uniforms;u.flicker.value=this.open*FLICKER*Settings.v.flicker;u.flash.value=Math.max(0,this.open-this.adapt)*.7;
 u.glitch.value=Math.min(1,Math.max(Combat.hurt*2,Player.shake-.6));}};
function loop(now){
 requestAnimationFrame(loop);
 const dt=Math.max(0,Math.min((now-last)/1000,.033));last=now;Arms.flash.intensity*=Math.exp(-30*dt);
 const live=Input.active&&Combat.hp>0&&UI.mode!=='pause';
 if(live){Life.unconscious(dt);Manual.update(dt);}
 Sound.walk(live);Sound.breath(dt,live);Sound.bots(dt,live);Real.update(dt,live);
 if(Body.rag){if(live)Body.ragStep(dt,cam);}else Player.update(live?dt:0,cam);
 const sh=Player.shake*SHAKE*Settings.v.shake;cam.rotation.x+=(Math.random()-.5)*sh;cam.rotation.y+=(Math.random()-.5)*sh;cam.rotation.z+=(Math.random()-.5)*sh*2;Player.shake=damp(Player.shake,0,9,dt);
 // защита от белого экрана: если позиция сломалась, ставим игрока заново
 if(!isFinite(cam.position.x+cam.position.y+cam.position.z+cam.quaternion.w+Arms.off.x+Arms.q.w)){Life.revive();Object.assign(Player,{yaw:0,pitch:0,eye:1.6,lean:0,bob:0,vx:0,vz:0,vy:0,rc:0,shake:0,slide:0});Arms.off.copy(GUNS[0].hip);Arms.q.identity();Arms.r.identity();Object.assign(JELLY,{sx:0,sy:0,vx:0,vy:0,yaw:0,pitch:0});cam.position.copy(Player.pos).y+=1.6;cam.quaternion.identity();}
 if(live&&!Body.rag)Chest.update(dt,cam);
 cam.updateMatrixWorld();Arms.update(dt,cam);Body.draw(dt);if(live){Body.update(dt);Combat.update(dt,cam);Gore.update(dt);Combat.hp=Math.max(0,Combat.hp);Life.update(dt);Medic.update(dt,cam);Life.wounds(dt,cam);if(Combat.hp<=0)Life.die();}else if(Net.on){Bots.update(dt,cam);War.update(dt);}
 cam.fov=damp(cam.fov,Player.ads?62:90,12,dt);cam.updateProjectionMatrix();
 const g=GUNS[Arms.cur];
 stat.textContent=Manual.on?Manual.TEXT[Manual.step]+'\n(C — отмена)':Medic.info;UI.hud();
 blood.style.opacity=Math.max(Combat.hurt*1.6,(60-Combat.hp)/70);
 crosshair();motionBlur(live?dt:0);Sky.update(live?dt:0);Input.taps={};post.uniforms.time.value=now/1000%10;
 rec.textContent='● REC  HEAD GUN 01\n'+new Date().toLocaleString('ru-RU')+aimText;
 renderer.setRenderTarget(target);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(pScene,pCam);
}
requestAnimationFrame(loop);
