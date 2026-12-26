// ранения: артерия и лёгкое
const Gore={
LUNG:150,pieces:[],hud:null,me:{},
// пустышки на случай, если их вызывает другой файл
bits(){},cut(){},guts(){},blowHead(){},
// куда попали: возвращает урон
hit(e,h,g,dir){const f=e.fig,o=h.object,l=o.worldToLocal(h.point.clone()),base=o.userData.head?(g.pellets?40:100):g.dmg;
 if(o===f.head){
  if(g.pellets&&h.distance<9){Life.spurt(h.point,1);e.artery=false;e.hp=0;return 200;} // дробовик в упор в голову
  if(l.y<-.04){e.artery=true;e.bleed[0]=1;Life.spurt(h.point,1);return g.pellets?8:25;}
  return base;}
 if(o===f.torso){
  if(l.y>.02){if(!e.lungT)e.lungT=this.LUNG;e.bleed[1]=1;}
  else if(l.y<-.08||(g.pellets&&h.distance<7))e.bleed[1]=1;}
 return base;},
reset(e){e.artery=false;e.lungT=0;},
twitch(r){for(const q of r.pts)if(Math.random()<.12){q.o.x+=(Math.random()-.5)*.035;q.o.y-=Math.random()*.025;q.o.z+=(Math.random()-.5)*.035;}},
update(dt){
 for(const e of Combat.enemies){
  if(e.artery){
   if(!e.bleed[0])e.artery=false; // перевязали
   else{e.hp-=5*dt;e.hp=Math.min(e.hp,34);e.aid=0;Life.spurt(e.fig.head.position,dt*3);if(!e.r)e.r=Rag.make(e.pts,V(0,0,0));this.twitch(e.r);}}
  if(e.lungT){if(!e.bleed[1])e.lungT=0;else if((e.lungT-=dt)<=0)e.hp=0;}
  if(e.hp<=0&&!e.r){e.r=Rag.make(e.pts,V(0,0,0));Sound.thud();}}
 this.player(dt);},
// ранения игрока лечатся бинтом или аптечкой
player(dt){const m=this.me;if(!this.hud)this.hud=el('div',document.getElementById('hud'),'position:absolute;left:8px;top:52px;white-space:pre;font:bold 13px monospace;color:#f66;text-shadow:0 0 3px #000');
 const text=[];
 if(Combat.hp<=0){this.hud.textContent='';return;}
 if(m.artery){if(!Body.bleed[0])m.artery=false;else{Combat.hp-=3*dt;Player.shake=Math.max(Player.shake,.6);if(Body.rag)this.twitch(Body.r);text.push('СОННАЯ АРТЕРИЯ: бинт на голову СРОЧНО');}}
 if(m.lung){if(!Body.bleed[1])m.lung=0;else{if((m.lung-=dt)<=0)Combat.hp=0;const s=Math.max(0,Math.ceil(m.lung));text.push('ПРОБИТО ЛЁГКОЕ: бинт на грудь '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0'));}}
 this.hud.textContent=text.join('\n');}
};
{const damage=Body.damage,revive=Life.revive;
Body.damage=function(){const old=this.part.slice();damage.call(this);const i=this.part.findIndex((v,k)=>v<old[k]),m=Gore.me;
 if(i===0&&Math.random()<.25){m.artery=true;this.bleed[0]=1;if(!this.rag)this.start(false);}
 else if(i===1&&Math.random()<.4){if(!m.lung)m.lung=Gore.LUNG;this.bleed[1]=1;}};
Life.revive=function(){Gore.me={};revive.call(this);};}
