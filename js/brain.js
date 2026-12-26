// память ботов: где тебя видели, куда ты обычно ходишь, твой свежий след
const Brain={data:{heat:Array(64).fill(0),next:{}},trail:{red:[],blue:[]},prev:null,t:0,
load(){try{const d=JSON.parse(localStorage.getItem('bodycam-brain'));if(d&&d.heat&&d.heat.length===64&&d.next)this.data=d;}catch(e){}},
save(){try{localStorage.setItem('bodycam-brain',JSON.stringify(this.data));}catch(e){}},
cellOf(p){return Bots.cell(p.z)*8+Bots.cell(p.x);},
// бот увидел игрока: запомнить и передать своим по рации
see(e,foe){const now=performance.now(),c=this.cellOf(foe),tr=this.trail[e.team],last=tr.at(-1);
 if(!last||Math.hypot(last.x-foe.x,last.z-foe.z)>1){tr.push({x:foe.x,z:foe.z,t:now});if(tr.length>40)tr.shift();}
 if(MODE!=='war'&&this.prev!==c){if(this.prev!==null&&now-this.t<6000){const n=this.data.next[this.prev]||(this.data.next[this.prev]={});n[c]=(n[c]||0)+1;}
  this.data.heat[c]++;this.prev=c;this.save();}
 this.t=now;
 for(const o of Combat.enemies)if(o!==e&&o.bot&&o.team===e.team&&!(o.memory>8)){o.last={x:foe.x,z:foe.z};o.memory=9;}},
// потерял из виду: идём по следу, потом туда, куда ты обычно уходишь отсюда
chase(e){const tr=this.trail[e.team],now=performance.now();
 const p=tr.find(p=>now-p.t<10000&&p.t>(e.mark||0));
 if(p){if(Math.hypot(p.x-e.x,p.z-e.z)<1.2)e.mark=p.t;return p;}
 if(MODE!=='war'&&Math.hypot(e.last.x-e.x,e.last.z-e.z)<1.3&&!e.guessed){const n=this.data.next[this.cellOf(e.last)];
  if(n){const c=+Object.keys(n).sort((a,b)=>n[b]-n[a])[0];e.guessed=true;e.last={x:Bots.mid(c%8),z:Bots.mid(c/8|0)};e.memory=8;}}
 return e.last;},
// патруль: чаще заглядывать туда, где тебя часто встречали
patrol(){const h=this.data.heat,sum=h.reduce((a,v)=>a+v+1,0);let r=Math.random()*sum,c=0;while(c<63&&(r-=h[c]+1)>0)c++;return{x:Bots.mid(c%8),z:Bots.mid(c/8|0)};},
// как игрок: патроны, перезарядка, лечение
body(e,foe,dt){if(e.ammo===undefined)e.ammo=30;
 if(e.busy>0){if((e.busy-=dt)<=0){if(e.job==='reload')e.ammo=30;else e.hp=100;}return;}
 if(!e.ammo||(!foe.see&&e.ammo<10)){e.job='reload';e.busy=2.4;if(Math.hypot(e.x-Player.pos.x,e.z-Player.pos.z)<10)Sound.gunReload(0,.3);}
 else if(!foe.see&&e.hp<70&&e.med!==false){e.med=false;e.job='heal';e.busy=3;}}
};
Brain.load();
