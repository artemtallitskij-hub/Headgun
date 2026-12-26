// огромные окопы, песочница, метки, перезарядка, мультиплеер (WebRTC через PeerJS)
// --- ромбики над своими и подписи ---
const marks=[];
War.marks=function(){let n=0;cam.updateMatrixWorld();
 for(const e of Combat.enemies){if(!e.pts||e===Net.me||e.team!==TEAM||e.hp<=0||!isBot()&&!e.remote&&!e.isHost)continue;
  const head=e.pts[0].clone();head.y+=.45;const d=head.distanceTo(cam.position),hurt=e.hp<70,far=War.cfg.mark>0&&d>War.cfg.mark;
  const p=head.project(cam);if(p.z>1||(!hurt&&!far&&d>12))continue;
  let x=p.x/2,y=p.y/2;const qx=x,qy=y;for(let i=0;i<5;i++){const k=1.11/(1+.22*(x*x+y*y));x=qx*k;y=qy*k;}
  if(Math.abs(x)>.5||Math.abs(y)>.5)continue;
  const m=marks[n]||(marks[n]=el('div',document.body,'position:fixed;z-index:2;pointer-events:none;transform:translate(-50%,-100%);text-align:center;font:11px system-ui;text-shadow:0 0 3px #000;white-space:pre'));n++;
  const info=d<12?'\n'+['AK-47','Glock','SPAS-12'][e.w||0]+(e.med?' ✚':'')+(e.job==='reload'&&e.busy>0?' ⟳ перезарядка':''):'';
  m.textContent=(War.cfg.mark>0&&(hurt||far)?'◆':'')+(e.nick?' '+e.nick:'')+info;m.style.color=hurt&&War.cfg.mark>0?'#ff4040':'#fff';
  m.style.left=(x+.5)*100+'%';m.style.top=(.5-y)*100+'%';m.style.display='block';}
 for(;n<marks.length;n++)marks[n].style.display='none';};
const step2=War.update;War.update=function(dt){if(Net.on!=='client')step2.call(this,dt);else this.cull(dt);this.marks();};
// перезарядка бота видна: оружие наклоняется
const gunDraw=BotGuns.draw;BotGuns.draw=function(e){gunDraw.call(this,e);if(e.job==='reload'&&e.busy>0&&!e.r){e.gun.rotateX(-.8);e.gun.rotateZ(.7);}};
const reset=BotGuns.reset;BotGuns.reset=function(e){reset.call(this,e);e.med=Math.random()<.35;};
// --- сеть ---
const Net={on:null,peer:null,conns:[],me:null,timer:0,code:'',badge:null,
stop(){clearInterval(this.timer);if(this.peer)this.peer.destroy();if(this.badge)this.badge.remove();Object.assign(this,{on:null,peer:null,conns:[],me:null,badge:null});War.team=null;},
say(t){if(!this.badge)this.badge=el('div',document.body,'position:fixed;right:8px;top:8px;z-index:10002;padding:6px 10px;background:#000c;color:#7f7;font:bold 15px monospace');this.badge.textContent=t;},
state(e){return[+e.x.toFixed(2),+(e.y||0).toFixed(2),+e.z.toFixed(2),+e.yaw.toFixed(2),Math.round(e.hp),e.w||0,e.job==='reload'&&e.busy>0?1:0,e.ammo,e.med?1:0,e.nick||''];},
myState(){return[Player.pos.x,Player.pos.y,Player.pos.z,Player.yaw+Math.PI,Math.round(Combat.hp),Arms.cur===1?1:Arms.cur>1?2:0,Arms.reload>0?1:0,GUNS[Arms.cur].ammo||0,Body.inv.med>0?1:0];},
apply(e,s){e.net=s;[,,,,e.hp,e.w]=s;e.job=s[6]?'reload':'';e.busy=s[6];if(e.ammo>s[7]&&!e.hidden&&e.pts){const d=V(Math.sin(s[3]),0,Math.cos(s[3]));Combat.muzzle(e.pts[1].clone().addScaledVector(d,.6),d);Sound.shot(0,.15);}e.ammo=s[7];e.med=!!s[8];if(s[9])e.nick=s[9];},
// кукла: бот под управлением другого устройства
puppet(e,dt){const s=e.net;if(!s)return;const k=Math.min(1,dt*12),ox=e.x,oz=e.z;
 e.x+=(s[0]-e.x)*k;e.y=s[1];e.z+=(s[2]-e.z)*k;e.yaw=s[3];e.vx=(e.x-ox)/(dt||1);e.vz=(e.z-oz)/(dt||1);
 if(e.hp<=0){if(!e.r)e.r=Rag.make(e.pts,V(0,0,0));Rag.update(e.r,dt);e.pts=e.r.pts.map(q=>q.p);}else{if(e.r){e.r=null;Gore.reset(e);}e.pts=this.pose?this.pose(e,dt):Bots.pose(e,dt);}
 e.fig.draw(e.pts);if(e.gun)BotGuns.draw(e);},
list(){return Combat.enemies.filter(e=>!e.isHost);},
peerNew(id){if(typeof Peer==='undefined'){alert('Не загрузилась сетевая библиотека, проверь интернет');return null;}
 const p=id?new Peer(id):new Peer();p.on('error',e=>this.say('Ошибка сети: '+e.type));return p;},
host(s){this.stop();this.on='host';this.name=s.name;War.seed=Math.random()*1e9|0;War.team=null;War.cfg={total:s.total,mark:s.mark,friends:[]};
 goMode(s.mode);this.open(1);},
// хост занимает первое свободное место в общем списке
open(n){if(n>this.SLOTS){this.say('Все места серверов заняты');return;}
 const p=this.peer=this.peerNew('headgun-v1-'+n);if(!p)return;p.off('error');
 p.on('error',x=>{if(x.type==='unavailable-id'){p.destroy();this.open(n+1);}else this.say('Ошибка сети: '+x.type);});
 p.on('open',()=>{this.code=n;this.say('СЕРВЕР №'+n+' в списке');});
 p.on('connection',c=>{let e=null;
  c.on('data',m=>{if(m.t==='info')c.send({t:'info',name:this.name,mode:MODE,players:this.conns.length+1});
    else if(m.t==='hi'&&!e){e=this.list().find(o=>o.bot&&o.team===TEAM&&!o.remote);if(!e){Combat.spawn(Player.pos.x+1,Player.pos.z,true,TEAM);e=Combat.enemies.at(-1);}
     e.remote=true;e.nick=String(m.name).slice(0,16);e.netHp=100;e.hp=100;e.net=this.state(e);c.slotE=e;this.conns.push(c);this.say('Сервер №'+this.code+' · зашёл '+e.nick);
     c.send({t:'start',mode:MODE,cfg:War.cfg,seed:War.seed,team:TEAM,slot:this.list().indexOf(e)});}
    else if(m.t==='me'&&e){e.net=m.s;e.netHp=m.s[4];e.w=m.s[5];e.job=m.s[6]?'reload':'';e.busy=m.s[6];e.med=!!m.s[8];}
    else if(m.t==='hit'){const o=this.list()[m.i];if(o&&!o.remote){o.hp-=m.d;if(o.hp<=0&&!o.r)o.r=Rag.make(o.pts,V(0,0,0));}}});
  c.on('close',()=>{if(e){e.remote=false;e.nick='';}this.conns=this.conns.filter(x=>x!==c);});});
 this.timer=setInterval(()=>{if(!this.conns.length)return;const all=this.list().map(e=>this.state(e)),h=this.myState();h[9]='ХОСТ';for(const c of this.conns)if(c.open)c.send({t:'s',all,h});},80);},
SLOTS:12,
browse(found){this.stop();const p=this.peer=this.peerNew();if(!p)return;p.off('error');p.on('error',()=>{});
 p.on('open',()=>{for(let n=1;n<=this.SLOTS;n++){const c=p.connect('headgun-v1-'+n,{reliable:true});c.on('open',()=>c.send({t:'info'}));c.on('data',m=>{if(m.t==='info')found(n,m);});}});},
join(code,name){this.stop();const p=this.peer=this.peerNew();if(!p)return;this.say('Подключаюсь…');
 p.on('open',()=>{const c=p.connect('headgun-v1-'+code,{reliable:true});this.conns=[c];let hostFig=null;
  c.on('open',()=>c.send({t:'hi',name}));
  c.on('close',()=>{this.say('Хост отключился');});
  c.on('data',m=>{
   if(m.t==='start'){this.on='client';War.cfg=m.cfg;War.seed=m.seed;War.team=m.team;goMode(m.mode);
     while(this.list().length<=m.slot)Combat.spawn(0,0,true,TEAM);this.me=this.list()[m.slot];Player.pos.set(this.me.x,0,this.me.z);this.say('СЕРВЕР '+code);
     this.timer=setInterval(()=>{if(c.open)c.send({t:'me',s:this.myState()});},80);}
   else if(this.on!=='client')return;
   else if(m.t==='s'){while(this.list().length<m.all.length)Combat.spawn(0,0,true,TEAM==='red'?'blue':'red');
     if(!hostFig||!Combat.enemies.includes(hostFig)){Combat.spawn(m.h[0],m.h[2],true,TEAM);hostFig=Combat.enemies.at(-1);hostFig.isHost=true;}
     this.list().forEach((e,i)=>{const s=m.all[i];if(!s||e===this.me)return;this.apply(e,s);e.snapHp=s[4];});this.apply(hostFig,m.h);}
   else if(m.t==='hurt'){if(Combat.hp<=0)return;Combat.hp-=m.d;Combat.hurt=.4;Player.shake=.5;if(Combat.hp<=0){Combat.hp=0;Life.die();}}
   else if(m.t==='end')War.end(m.win,m.text);});});}
};
// хост: чужие игроки; клиент: все боты приходят с хоста
const sim=Bots.update;Bots.update=function(dt,cam){
 if(Net.on!=='client')return sim.call(this,dt,cam);
 const c=Net.conns[0];Net.list().forEach((e,i)=>{if(e===Net.me){e.pts.forEach(p=>p.y=-50);e.fig.draw(e.pts);if(e.gun)e.gun.position.y=-50;return;}
  if(e.snapHp!==undefined&&e.hp<e.snapHp&&c.open){c.send({t:'hit',i,d:e.snapHp-e.hp});e.snapHp=e.hp;}Net.puppet(e,dt);});
 for(const e of Combat.enemies)if(e.isHost)Net.puppet(e,dt);};
War.remote=function(e,dt){
 const d=(e.base??e.hp)-e.hp;if(d>0)for(const c of Net.conns)if(c.open&&c.slotE===e)c.send({t:'hurt',d});
 e.hp=e.base=e.netHp;Net.puppet(e,dt);
 if(MODE==='war'&&e.hp>0&&Math.hypot(e.x-War.flag(TEAM==='red'?'blue':'red').x,e.z-War.flag('red').z)<3)War.end(true,'ПОБЕДА: точка захвачена');};
const finish=War.end;War.end=function(win,text){if(this.over)return;if(Net.on==='host')for(const c of Net.conns)if(c.open)c.send({t:'end',win,text});finish.call(this,win,text);
 if(Net.on){UI.box.innerHTML='';el('h2',UI.box,'text-align:center;margin-top:20vh;color:'+(win?'#6f6':'#f55'),text);UI.button('ГЛАВНОЕ МЕНЮ','left:30%;top:55%;width:40%',()=>goMode(null));}};
const die2=Life.die;Life.die=function(){if(!Net.on||MODE!=='war')return die2.call(this);UI.open('dead');el('h2',UI.box,'text-align:center;margin-top:25vh;color:#f55','ТЫ ПОГИБ · матч идёт без тебя');UI.button('ГЛАВНОЕ МЕНЮ','left:30%;top:55%;width:40%',()=>goMode(null));};
const enter2=goMode;goMode=function(m){if(m===null)Net.stop();marks.forEach(x=>x.style.display='none');enter2(m);};
// --- меню серверов ---
War.net=function(back){
 const box=el('div',document.body,'position:fixed;inset:0;z-index:10001;background:#160505;color:#fff;overflow:auto;padding:16px;font:16px system-ui;touch-action:pan-y');
 const col=el('div',box,'max-width:420px;margin:0 auto');let list=[];
 try{const d=JSON.parse(localStorage.getItem('hg-servers'));if(Array.isArray(d))list=d;}catch(e){}
 const save=()=>{try{localStorage.setItem('hg-servers',JSON.stringify(list));}catch(e){}};
 const row='position:static;height:auto;border-radius:6px;display:block;width:100%;box-sizing:border-box;margin:6px 0;padding:10px;background:#222;color:#fff;border:1px solid #888;font:inherit';
 const btn=(t,fn)=>{el('button',col,row,t).onclick=fn;};
 const field=(label,tag)=>{el('div',col,'margin-top:8px',label);return el(tag,col,row);};
 const pick=(label,opts)=>{const s=field(label,'select');for(const[v,t]of opts)el('option',s,'',t).value=v;return s;};
 const names={war:'Война',sand:'Песочница',bots:'Боты (бэкрумс)',test:'Полигон'};
 let nick='';try{nick=localStorage.getItem('hg-nick')||'';}catch(e){}
 const home=()=>{col.innerHTML='';el('h2',col,'','СЕРВЕРЫ ОНЛАЙН');
  const who=field('Твоё имя','input');who.value=nick;who.oninput=()=>{nick=who.value;try{localStorage.setItem('hg-nick',nick);}catch(e){}};
  const online=el('div',col,''),status=el('div',online,'padding:10px;color:#aaa','Ищу серверы…');
  Net.browse((n,m)=>{if(!online.isConnected)return;status.remove();el('button',online,row,`▶ №${n} ${m.name} · ${names[m.mode]||m.mode} · игроков: ${m.players}`).onclick=()=>{box.remove();Net.join(n,nick.trim()||'Игрок');};});
  setTimeout(()=>{if(status.isConnected)status.textContent='Пока никого нет. Создай сервер или нажми «Обновить».';},6000);
  btn('⟳ ОБНОВИТЬ',home);
  el('h2',col,'','МОИ СЕРВЕРЫ');
  list.forEach((v,i)=>{btn(`ЗАПУСТИТЬ ${v.name} · ${names[v.mode]}`,()=>{box.remove();Net.host({mark:20,...v});});btn('удалить «'+v.name+'»',()=>{list.splice(i,1);save();home();});});
  btn('+ СОЗДАТЬ СЕРВЕР',form);btn('← назад',()=>{Net.stop();box.remove();back();});};
 const form=()=>{col.innerHTML='';el('h2',col,'','НОВЫЙ СЕРВЕР');
  const name=field('Название','input'),mode=pick('Режим',Object.entries(names)),total=pick('Команды в войне',[[60,'30 на 30'],[40,'20 на 20'],[20,'10 на 10']]),mark=pick('Ромбики над своими',[[20,'дальше 20 м'],[10,'дальше 10 м'],[35,'дальше 35 м'],[0,'выключены']]);
  btn('СОЗДАТЬ',()=>{list.push({name:name.value.trim()||'Мой сервер',mode:mode.value,total:+total.value,mark:+mark.value});save();home();});btn('← назад',home);};
 home();};
