const Sound={ac:null,
get(){const a=this.ac||(this.ac=new (window.AudioContext||window.webkitAudioContext)());
 if(!this.filter){const f=this.filter=a.createBiquadFilter();f.type='lowpass';f.frequency.value=20000;f.connect(a.destination);this.out=f;}if(a.state!=='running')a.resume();return a;},
noise(dur,vol,freq,delay=0,type='lowpass'){const a=this.get(),n=a.sampleRate*dur|0,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
 const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type=type;f.frequency.value=freq;g.gain.value=vol;s.connect(f).connect(g).connect(this.out);s.start(a.currentTime+delay);},
tone(f0,f1,dur,vol){const a=this.get(),o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(this.out);o.start();o.stop(t+dur);},
shot(i,v=1){this.noise(.3,.7*v,i?4500:2200);this.tone(i?220:140,35,.2,.8*v);this.noise(.5,.12*v,900,.08);},
reload(){[0,.5,1.3].forEach(t=>this.noise(.06,.5,2500,t,'highpass'));},
step(v){this.noise(.09,v,v>.3?900:400);},scream(){this.tone(620,300,.7,.35);this.tone(930,420,.55,.15);this.noise(.5,.15,1800);},thud(){this.noise(.25,.7,300);},hurt(){this.tone(160,60,.25,.5);this.noise(.1,.4,900);},
med(){for(let i=0;i<6;i++)this.noise(.18,.2,3000,i*.3,'bandpass');},heart(){this.tone(60,40,.12,.7);}
};

// настоящие звуки из assets/s; пока файл не загрузился, играет старый синтезированный
Object.assign(Sound,{buf:null,loop:null,kind:'',
load(){if(this.buf)return;this.buf={};const a=this.get();
 for(const n of['shell','reload','grass','ak1','gravel','carpet','ak2','other','mag','glock','tile','punch','spas','spas_in','scream1','scream2','tired','nervous'])
  fetch('assets/s/'+n+'.mp3?v=9').then(r=>r.arrayBuffer()).then(d=>a.decodeAudioData(d,b=>this.buf[n]=b)).catch(()=>{});},
play(n,vol=1,delay=0,loop=false,cut=0){this.load();const b=this.buf[n];if(!b)return null;const a=this.get(),s=a.createBufferSource(),g=a.createGain();
 s.buffer=b;s.loop=loop;g.gain.value=vol;s.connect(g).connect(this.out);const t=a.currentTime+delay;
 if(cut){g.gain.setValueAtTime(vol,t+cut-.015);g.gain.linearRampToValueAtTime(0,t+cut);s.start(t,0,cut);}else s.start(t,loop?Math.random()*b.duration:0);return{s,g};},
gunReload(i,v=1){if(!this.play(i===1?'mag':'reload',v))this.reload();},
walk(on){const P=Player,move=on&&!Body.rag&&P.ground&&!P.slide&&P.speed>.5,kind=move?Props.surface(P.pos):'';
 if(kind!==this.kind||(kind&&!this.loop)){if(this.loop){this.loop.s.stop();this.loop=null;}this.kind=kind;if(kind)this.loop=this.play(kind,0,0,true);}
 if(this.loop){const run=P.speed>4;this.loop.g.gain.value=run?.9:P.stance?.2:.55;this.loop.s.playbackRate.value=run?1.35:P.stance?.75:1;}}
});
const synthShot=Sound.shot;
Sound.shot=function(i,v=1){ // на ПК (есть мышь) берём из файла только первые 0.1 с
 const cut=i===1&&matchMedia('(any-pointer:fine)').matches?.1:0;
 if(i===2){const s=this.play('spas',v);if(s){s.s.playbackRate.value=.96+Math.random()*.08;return;}}
 const p=this.play(i===1?'glock':Math.random()<.5?'ak1':'ak2',v,0,false,cut);if(!p){synthShot.call(this,i,v);return;}
 // каждый выстрел звучит чуть по-разному: высота ±7%, бас и верха гуляют
 const a=this.get(),bass=a.createBiquadFilter(),top=a.createBiquadFilter(),r=()=>Math.random();
 p.s.playbackRate.value=.93+r()*.14;
 bass.type='lowshelf';bass.frequency.value=220;bass.gain.value=-2+r()*9;
 top.type='highshelf';top.frequency.value=3500;top.gain.value=-5+r()*7;
 p.g.disconnect();p.g.connect(bass).connect(top).connect(this.out);};
Sound.step=()=>{};
addEventListener('pointerdown',()=>Sound.load(),{once:true});

// крики и дыхание из файлов
const synthScream=Sound.scream;
Object.assign(Sound,{cry:null,cryEnd:0,air:null,airKind:'',tiredness:0,
scream(){const t=this.get().currentTime;if(t<this.cryEnd)return;const p=this.play(Math.random()<.5?'scream1':'scream2',.6,0,false,1.8);if(!p){return;}this.cry=p;this.cryEnd=t+12;},
breath(dt,live){if(Combat.hp<=0){this.tiredness=0;}
 if(live)this.tiredness=Math.max(0,Math.min(8,this.tiredness+(Player.running&&Player.speed>4?dt:-dt*.7)));
 const quiet=!live||Combat.hp<=0||Life.muffle||Life.out>0;
 if((Life.muffle||Combat.hp<=0)&&this.cry){this.cry.s.stop();this.cry=null;this.cryEnd=0;}
 const kind=quiet?'':Combat.hp<60||Body.bleed.some(v=>v)?'nervous':this.tiredness>3||(this.airKind==='tired'&&this.tiredness>0)?'tired':'';
 if(kind!==this.airKind||(kind&&!this.air)){if(this.air)this.air.s.stop();this.air=null;this.airKind=kind;if(kind)this.air=this.play(kind,.7,0,true);}}
});

// боты звучат как игрок: крики, шаги, тяжёлое дыхание раненого; чем дальше, тем тише
Object.assign(Sound,{voices:0,
bots(dt,live){const P=Player,t=this.get().currentTime;
 const list=Combat.enemies.filter(e=>e.bot).map(e=>{const p=e.pts[2],d=Math.hypot(p.x-P.pos.x,p.z-P.pos.z);return{e,d,v:Math.max(0,1-d/18)};}).sort((a,b)=>a.d-b.d);
 let steps=0,air=0;
 for(const{e,d,v}of list){const s=e.snd||(e.snd={hp:e.hp,cry:0,next:0,x:e.x,z:e.z,step:null,air:null});
  const moved=Math.hypot(e.x-s.x,e.z-s.z)/Math.max(dt,.001);s.x=e.x;s.z=e.z;
  const hurt=e.hp<s.hp,died=hurt&&e.hp<=0;s.hp=e.hp;s.next-=dt;
  // крик: от ранения, при смерти и время от времени у тяжелораненого
  if(live&&v>0&&(died||(e.hp>0&&t>=s.cry&&(hurt||(e.downed&&s.next<=0))))){
   const p=this.play(Math.random()<.5?'scream1':'scream2',v*.7,0,false,died?1.2:1.8);if(p){p.s.playbackRate.value=.85+Math.random()*.3;s.cry=t+7;s.next=8+Math.random()*5;}}
  const walk=live&&e.hp>0&&!e.r&&moved>.5&&moved<12&&d<11&&steps<3;if(walk)steps++;
  if(walk&&!s.step)s.step=this.play('carpet',0,0,true);
  if(!walk&&s.step){s.step.s.stop();s.step=null;}
  if(s.step){s.step.g.gain.value=v*.5;s.step.s.playbackRate.value=moved>3.5?1.35:1;}
  const breathe=live&&e.hp>0&&e.hp<60&&d<6&&!air;if(breathe)air=1;
  if(breathe&&!s.air)s.air=this.play('nervous',0,0,true);
  if(!breathe&&s.air){s.air.s.stop();s.air=null;}
  if(s.air)s.air.g.gain.value=v*.5;}}
});
