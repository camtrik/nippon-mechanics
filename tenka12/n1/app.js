'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const V = n => `img/v/${n}.png`, IMG = (n,s='') => `<img src="${n}" alt="" style="${s}">`;
const FXI = n => n==='oni'?'img/g/hud_oni.png':V(n==='recruit'?'recruit_s':n==='replenish'||n==='growth'||n==='treasury'||n==='income_plus'||n==='hourglass'||n.startsWith('stat_')||n.startsWith('public_')||n.startsWith('corruption')||n.startsWith('dae_')?'icon_'+n:n);
const fx = e => `<div class="fx ${e.cls===undefined?'pos':e.cls}">${IMG(FXI(e.icon))}<span>${e.text}</span></div>`;
const ptsIcon = g => V(`icon_dae_${g}_points`), symIcon = g => V('icon_corruption_'+GOD[g].sym);
const box = (l,t,w,h) => `left:${l}px;top:${t}px;width:${w}px;height:${h}px`;

let S;
function reset(){
  S = {turn:38, gold:14000, income:3870, region:'empire', city:'altdorf', cities:CITIES(), army:ARMY(), unit:1, seq:20,
    pts:{khorne:14,tzeentch:22,nurgle:18,slaanesh:9}, claimed:{khorne:[2],tzeentch:[],nurgle:[1],slaanesh:[],undivided:[1]},
    log:[{i:'icon_events',t:'京都来信<br>白川秀澄闭门不出'},{i:'icon_forces',t:'部队招募<br>铁炮足轻'},{i:'icon_provinces',t:'占领城镇<br>阿尔道夫，瑞克领'},{i:'icon_provinces',t:'占领城镇<br>努恩，威森领'},{i:'icon_events',t:'已宣战<br>帝国'}],
    freshTags:new Set(), freshMiles:new Set(), freshSeat:null, turns:0, spin:0};
}
const count = g => S.cities.filter(c=>c.own&&c.god===g).length;
const minCount = () => Math.min(...GODS.map(count));
const perTurn = g => count(g)*(PER_CITY+(S.claimed.undivided.includes(4)?1:0));
const cost = g => OFFER_BASE+OFFER_STEP*count(g);
const cityOf = id => S.cities.find(c=>c.id===id);
const unitOf = id => S.army.find(u=>u.id===id);
const unitName = u => u.evo?GOD[u.evo].unit:UNITS[u.type];
const unitImg = u => u.evo?`img/g/e_${u.evo}.png`:`img/g/u_${u.type}.png`;

/* ---------- 机制 ---------- */
function canOffer(c,g){
  if(!c||!c.own) return '城镇不在我方治下';
  if(c.god===g) return `此城已献于${GOD[g].name}`;
  if(S.gold<cost(g)) return '你的资金不足';
  return '';
}
function offer(id,g){
  const c=cityOf(id); if(canOffer(c,g)) return null;
  S.gold-=cost(g); const first=!c.gifted&&!c.god, before=c.god;
  c.god=g; c.seq=++S.seq; c.gifted=true; c.corr=Math.min(100,c.corr+15); c.ctrl-=8;
  if(first) S.pts[g]+=FIRST_GIFT;
  S.freshTags.add(id);
  const got=[];
  for(const m of GOD[g].miles) if(count(g)>=m.n&&!S.claimed[g].includes(m.n)){ S.claimed[g].push(m.n); S.freshMiles.add(g+m.n); got.push({g,m}); if(m.recruit) recruit(g); }
  for(const m of UNDIVIDED) if(minCount()>=m.n&&!S.claimed.undivided.includes(m.n)){ S.claimed.undivided.push(m.n); S.freshMiles.add('undivided'+m.n); got.push({g:'undivided',m}); }
  S.log.unshift({god:g,t:`献祭城镇<br>${c.name}，${GOD[g].name}`}); for(const x of got) S.log.unshift({i:'icon_objectives',t:`里程碑达成<br>${x.m.name}`});
  return {c,g,first,before,got};
}
function recruit(g){ if(S.army.length<19){ S.army.push({id:Math.max(...S.army.map(u=>u.id))+1,type:null,gifts:GIFT_COST.map((_,i)=>({g,i})),evo:g}); } }
function endTurn(){
  S.turn++; S.gold+=S.income; const out={};
  for(const g of GODS){ out[g]=perTurn(g); S.pts[g]+=out[g]; }
  S.log.unshift({i:'icon_tech',t:`祭城供奉<br>四神赐福+${GODS.reduce((a,g)=>a+out[g],0)}`});
  return out;
}
const rivalOn = (u,g) => u.gifts.some(x=>x.g===RIVAL[g]);
function canGift(u,g,i){
  if(!u) return '未选择部队';
  if(u.evo) return '部队已经蜕变，无法再承受赐福';
  if(u.gifts.some(x=>x.g===g&&x.i===i)) return '部队已拥有此赐福';
  if(rivalOn(u,g)) return `部队拥有${GOD[RIVAL[g]].name}赐福，无法共存`;
  if(u.gifts.length>=5) return '赐福已满';
  if(S.pts[g]<GIFT_COST[i]) return `${GOD[g].name}赐福不足`;
  return '';
}
function gift(uid,g,i){
  const u=unitOf(uid); if(canGift(u,g,i)) return false;
  S.pts[g]-=GIFT_COST[i]; u.gifts.push({g,i}); S.freshSeat=u.gifts.length-1; S.turns++;
  return true;
}
const completes = (u,g) => u&&!u.evo&&u.gifts.length===4&&u.gifts.every(x=>x.g===g);
const isPure = u => u.gifts.length===5&&u.gifts.every(x=>x.g===u.gifts[0].g);

// 同名效果合并成一行，数值相加
function merged(L){ const o=[]; for(const e of L){ const m=e.text.match(/^(.+：)(\+?)(\d+)(%?)$/), k=m?m[1]+m[2]+m[4]:e.text, p=o.find(q=>q.k===k); if(!p) o.push({...e,k,m}); else if(m){ p.v=(p.v||+p.m[3])+ +m[3]; p.text=m[1]+m[2]+p.v+m[4]; } } return o; }
const unitFx = u => u.evo?GOD[u.evo].ufx:merged(u.gifts.flatMap(x=>GOD[x.g].gifts[x.i].fx));
/* ---------- 提示框 ---------- */
const TT = (title,body,right='') => `<div class="bx"><div class="th"><span>${title}</span><span style="font-size:15px;color:#e9d9ae">${right}</span></div>${body}</div>`;
const plain = t => `<div class="bx"><p>${t}</p></div>`;
const TIP = {
  t: t => plain(t),
  gold: () => TT('国库',fx({icon:'treasury',text:`${S.gold}`,cls:''})+fx({icon:'income_plus',text:`每回合+${S.income}`})),
  god: g => { const G=GOD[g],n=count(g),nx=G.miles.find(m=>!S.claimed[g].includes(m.n));
    return TT(G.name,`<p>献城：${n}</p>${G.per(n).map(fx).join('')}<hr>${fx({icon:`dae_${g}_points`,text:`${G.name}赐福：${S.pts[g]}（每回合+${perTurn(g)}）`,cls:''})}${nx?`<p class="yel">献城达到${nx.n}：${nx.name}</p>`:''}`)},
  per: g => TT(`${GOD[g].name}献城加成`,`<p class="dim">每献1座城</p>${GOD[g].per(1).map(fx).join('')}<hr><p class="dim">当前合计</p>${GOD[g].per(count(g)).map(fx).join('')}`),
  pts: g => TT(`${GOD[g].name}赐福`,`<p>为部队施加${GOD[g].name}赐福牌时消耗</p><hr><p>现有：${S.pts[g]}</p>${fx({icon:`dae_${g}_points`,text:`${count(g)}座祭城每回合+${perTurn(g)}`})}`),
  offer: g => { const c=cityOf(S.city),G=GOD[g],why=canOffer(c,g),first=c&&!c.gifted&&!c.god;
    let b=`<p>将${c.name}献给${G.name}，城镇仍归我方统治</p><hr>`;
    if(c.god!==g){ if(first) b+=fx({icon:`dae_${g}_points`,text:`立即获得${G.name}赐福：+${FIRST_GIFT}`}); else b+=`<p class="yel">此城已领过首次献祭的赐福</p>`;
      b+=fx({icon:`dae_${g}_points`,text:`每回合${G.name}赐福：+${PER_CITY}`})+G.per(1).map(fx).join('')+fx({icon:'corruption_'+G.sym,text:`${G.name}腐蚀：+15`,cls:'neg'});
      const m=G.miles.find(m=>m.n===count(g)+1&&!S.claimed[g].includes(m.n)); if(m) b+=`<hr><p class="yel">达成里程碑：${m.name}</p>${m.fx.map(fx).join('')}`; }
    if(why) b+=`<hr><p class="${c.god===g?'yel':'neg'}">${why}</p>`;
    return TT(`献于${G.name}`,b,c.god===g?'':`<span class="${S.gold<cost(g)?'neg':''}">${cost(g)}</span>`)},
  mile: a => { const [g,n]=a.split('|'), L=g==='undivided'?UNDIVIDED:GOD[g].miles, m=L.find(x=>x.n==n), got=S.claimed[g].includes(+n);
    const need=g==='undivided'?`四神各献${n}座城`:`向${GOD[g].name}献${n}座城`, now=g==='undivided'?minCount():count(g);
    return TT(m.name,m.fx.map(e=>fx({...e,cls:got?'pos':'dim'})).join('')+`<hr><p class="${got?'pos':'yel'}">${need}（${Math.min(now,n)}/${n}）</p>`)},
  tag: id => { const c=cityOf(id),g=c.god; return TT(c.name,`<p class="dim">行省：${c.prov}</p>${fx({icon:`dae_${g}_points`,text:`每回合${GOD[g].name}赐福：+${PER_CITY}`})}${GOD[g].per(1).map(fx).join('')}<p class="dim">失守时城札摘下，夺回后重新挂上</p>`,GOD[g].name)},
  slot: a => { const [g,n]=a.split('|'); return plain(`空置的城札<br><span class="dim">向${GOD[g].name}献出第${n}座城后挂上</span>`)},
  undiv: () => TT('四神并献',`<p>四神献城数同时达到指定数目时，发放无分奖励</p><hr><p>当前四神各有：${minCount()}座</p>`),
  city: id => { const c=cityOf(id); return TT(c.name,`<p class="dim">行省：${c.prov}</p>${c.own?(c.god?fx({icon:'corruption_'+GOD[c.god].sym,text:`献于${GOD[c.god].name}，每回合赐福+${PER_CITY}`}):'<p>尚未献祭</p>'):'<p class="neg">敌方城镇</p>'}`)},
  gift: a => { const [g,i]=a.split('|'),G=GOD[g],x=G.gifts[i],u=unitOf(S.unit),why=canGift(u,g,+i);
    return TT(x.name,x.fx.map(fx).join('')+`<p class="dim" style="max-width:380px">${x.lore}</p>`+(why?`<hr><p class="${/已拥有|已经蜕变/.test(why)?'yel':'neg'}">${why}</p>`:completes(u,g)?`<hr><p class="yel">集齐五张${G.name}赐福，${unitName(u)}将蜕变为${G.unit}</p>`:''),`${G.name}赐福`)},
  seat: k => { const u=unitOf(S.unit),x=u&&u.gifts[k]; if(!x) return plain('空置的赐福位'); const y=GOD[x.g].gifts[x.i]; return TT(y.name,y.fx.map(fx).join('')+`<p class="dim" style="max-width:380px">${y.lore}</p>`,`${GOD[x.g].name}赐福`)},
  evo: g => { const G=GOD[g]; return TT(G.unit,`<p class="dim">${G.role}</p>${G.ufx.map(fx).join('')}<p class="dim" style="max-width:380px">${G.ulore}</p><hr><p class="yel">集齐五张${G.name}赐福后蜕变</p>${(u=>u&&!u.evo&&u.gifts.some(x=>x.g!==g)?`<p class="neg">${unitName(u)}已有他神赐福，不会蜕变</p>`:'')(unitOf(S.unit))}`)},
  unit: id => { const u=unitOf(+id); if(u.evo) return TIP.evoUnit(u); return TT(unitName(u),(u.gifts.length?unitFx(u).map(fx).join(''):'<p class="dim">尚无赐福</p>'),`${u.gifts.length}/5`)},
  evoUnit: u => { const G=GOD[u.evo]; return TT(G.unit,`<p class="dim">${G.role}</p>${G.ufx.map(fx).join('')}<p class="dim" style="max-width:380px">${G.ulore}</p>`,G.name)}
};
const tipEl=$('#tip'); let tipKey='';
document.addEventListener('mousemove',e=>{ mouse=[e.clientX,e.clientY]; showTip(e.target.closest?e.target.closest('[data-tip]'):null); });
document.addEventListener('mouseleave',()=>showTip(null));
let mouse=[0,0], scale=1, ox=0, oy=0;
function showTip(t){
  if(!t){ tipEl.hidden=true; tipKey=''; return; }
  const k=t.dataset.tip; if(k!==tipKey){ const i=k.indexOf(':'); tipEl.innerHTML=TIP[k.slice(0,i<0?undefined:i)](i<0?'':k.slice(i+1)); tipKey=k; tipEl.hidden=false; }
  const w=tipEl.offsetWidth,h=tipEl.offsetHeight; let x=(mouse[0]-ox)/scale+22,y=(mouse[1]-oy)/scale+20;
  if(x+w>1910) x=(mouse[0]-ox)/scale-w-14; if(y+h>1070) y=Math.max(8,1070-h);
  tipEl.style.left=Math.max(6,x)+'px'; tipEl.style.top=y+'px';
}

/* ---------- 战役 ---------- */
function rTop(){
  const mk=(i,tip,id='')=>`<button class="rs" ${id?`id="${id}"`:''} data-tip="t:${tip}" style="left:PXpx;top:3px"><i style="background-image:url(${V(i)})"></i></button>`;
  const a=[['icon_menu','菜单'],['icon_encyclopedia','百科'],['icon_question_mark','帮助'],['icon_camera_settings','镜头设置'],['icon_details','查找'],['icon_options','选项'],['icon_events','重新开始','reset']];
  $('#tl').innerHTML=`<div style="${box(0,0,330,46)};background:url(${V('bar_top_left')}) 0 0/189px 46px"></div>${cornerL()}`+a.map((x,i)=>mk(...x).replace('PX',14+i*42)).join('');
  $('#reset i').style.backgroundImage=`url(${V('icon_stats_reset_all')})`;
  $('#tr').innerHTML=`<div style="${box(110,0,310,46)};background:url(${V('bar_top_left')}) 0 0/189px 46px"></div>${cornerR()}`+[['icon_events','事件'],['icon_forces','军队'],['icon_provinces','行省'],['icon_records','派系']].map((x,i)=>`<button class="sq" data-tip="t:${x[1]}" style="left:${150+i*48}px;top:-4px"><i style="background-image:url(${V(x[0])});background-size:${x[0]==='icon_records'?'32px':'auto'}"></i></button>`).join('')+`<div style="${box(350,-4,64,64)}" data-tip="t:灭法魔王 久世景隆">${IMG('img/g/flag.png','left:0;top:0;width:64px;height:64px')}</div>`;
  $('#tc').innerHTML=`<div class="bar"></div><div class="res" data-tip="gold" style="left:96px;top:9px">${IMG(V('icon_treasury'))}<span id="gold">${S.gold}</span><span class="pos" style="font-size:16px">(+${S.income})</span></div>
   <div class="god4" id="god4" style="left:326px;top:1px">${GODS.map((g,i)=>`${i?'<span class="sep">:</span>':''}<div class="cell" data-tip="god:${g}" id="top-${g}">${IMG(V(`icon_dae_${g}_points_large`),'width:34px;height:34px')}<b>${count(g)}</b></div>`).join('')}</div>`;
}
const cornerL=()=>IMG('img/g/corner.png','left:316px;top:-4px'), cornerR=()=>IMG('img/g/corner.png','left:27px;top:-4px;transform:scaleX(-1)');
function rMap(){
  if(!$('#maps').children.length) $('#maps').innerHTML=REGIONS.map(r=>`<img id="map-${r}" src="img/g/map_${r}.webp" alt="">`).join('');
  REGIONS.forEach(r=>$('#map-'+r).classList.toggle('on',S.region===r));
  $('#plates').innerHTML=S.cities.filter(c=>c.region===S.region).map(c=>{ const w=c.name.length*18+44;
    return `<div class="plate ${c.own?'own':'foe'} ${S.city===c.id?'on':''}" id="city-${c.id}" ${c.own?`data-city="${c.id}"`:''} data-tip="city:${c.id}" style="left:${c.x-w/2}px;top:${c.y}px;width:${w+30}px">
     <div class="scroll" style="width:${w+30}px">${c.name}</div>${IMG(c.own?'img/g/flag.png':V('icon_cross_red'),c.own?'left:-14px;top:-9px;width:58px;height:58px':'left:2px;top:8px')}
     <div class="extra" style="left:${w+40}px">${c.god?IMG(V(`icon_dae_${c.god}_points_large`),'width:40px;height:40px;margin-top:-5px'):''}</div></div>`}).join('');
  $('#mini').innerHTML=`${IMG(V('mini_'+S.region),'left:5px;top:5px;width:266px;height:196px')}${S.cities.filter(c=>c.region===S.region).map(c=>`<div class="pin" style="left:${20+c.x/1920*220}px;top:${22+c.y/1080*210}px">${IMG(V(c.own?'icon_provinces':'icon_cross_red'),`width:24px;height:24px;${S.city===c.id?'filter:brightness(1.7)':''}`)}</div>`).join('')}<div class="frame9" style="border-width:34px"></div>`;
}
function rEvents(){
  $('#events').innerHTML=`<div class="tile"></div><div class="hd" style="left:28px;top:10px;width:220px">事件信息</div><div class="list">${S.log.slice(0,5).map(e=>`<div class="ev"><div class="rs"><i style="background:url(${e.god?symIcon(e.god):V(e.i)}) 50% 50%/${e.god?'26px':'30px'} no-repeat"></i></div><p>${e.t}</p></div>`).join('')}</div><div class="frame9"></div>`;
}
const sec=(h,title,body)=>`<div class="sec" style="height:${h}px"><div class="sb"></div><div class="hd">${title}</div>${body}</div>`;
function rLeft(){
  const c=cityOf(S.city); const cor=[['vmp',0],['skv',0],['kho',c.god==='khorne'?c.corr:0],['nur',c.god==='nurgle'?c.corr:0],['sla',c.god==='slaanesh'?c.corr:0],['tze',c.god==='tzeentch'?c.corr:0],['chs',c.god?0:c.corr]];
  const st=c.god?`<span class="pos">${c.name}<br>已献于${GOD[c.god].name}</span>`:`<span class="yel">${c.name}<br>尚未献祭</span>`;
  const btn=GODS.map((g,i)=>{ const why=canOffer(c,g), mine=c.god===g, poor=S.gold<cost(g);
    return `<div class="offer" style="left:${7+i*57}px" data-tip="offer:${g}">${mine?IMG(V('state_frame_selected'),'left:-10px;top:-10px;width:76px;height:76px'):''}<button id="offer-${g}" data-offer="${g}" ${why?'disabled':''} style="background-image:url(${mine?V(`god_${g}_selected`):why?V('button_round_large_inactive'):V(`god_${g}_active`)})">${IMG(V('button_upgrade_'+g),`left:8px;top:8px;width:40px;height:40px;${why&&!mine?'filter:grayscale(.8) brightness(.7)':''}`)}${IMG(V('button_round_large_frame'),'left:-1px;top:-1px;width:58px;height:58px')}</button>
     <div class="cost" style="left:-1px;top:51px;width:58px">${mine?'<span class="pos" style="font-size:13px">已献</span>':`${IMG(V('icon_treasury'))}<span class="${poor?'neg':''}" style="font-size:13px">${cost(g)}</span>`}</div></div>`}).join('');
  $('#left').innerHTML=`<div class="back"></div><div class="fr"></div>`+
   sec(230,'献祭仪式',`<div class="c" style="${box(0,28,240,46)}">${st}</div>${btn}<button class="txt" id="open-tenka" data-tip="t:查看四神献城与里程碑" style="left:16px;top:174px;width:208px">天下布武</button>`)+
   sec(66,'收入',`<div class="res" style="left:26px;top:30px;font-size:16px">${IMG(V('icon_income_plus'))}<span>${c.income}</span></div>${c.god?`<div class="res" style="left:122px;top:30px;font-size:16px" data-tip="pts:${c.god}">${IMG(ptsIcon(c.god))}<span class="pos">+${PER_CITY}</span></div>`:''}`)+
   sec(66,'掌控力',`${IMG(V(c.ctrl<0?'icon_public_order_negative':'icon_public_order_positive'),'left:16px;top:30px')}${IMG(V('province_control_bar'),'left:48px;top:32px')}${IMG(V('province_control_bar_tracker'),`left:${48+71+c.ctrl/100*68-8}px;top:27px`)}${IMG(V(c.god?'icon_public_order_arrow_down':'icon_public_order_arrow_up'),'left:192px;top:30px')}<div style="left:214px;top:31px">${c.god?-2:1}</div>`)+
   sec(78,'腐蚀',cor.map((x,i)=>`<div class="c" style="${box(8+i*32,28,32,46)}">${IMG(V('icon_corruption_'+x[0]),`left:3px;top:0;${x[1]?'':'filter:grayscale(1) brightness(.55)'}`)}<div style="left:0;width:32px;top:25px;font-size:15px;${x[1]?'':'color:#8f8773'}">${x[1]}</div></div>`).join(''));
}
function rProv(){
  const c=cityOf(S.city),b=c.b||[]; let s='';
  for(let i=0;i<10;i++){ const x=78+(i%5)*98,y=94+Math.floor(i/5)*80; if(b[i]) s+=`<div class="slot" style="left:${x}px;top:${y}px">${IMG(V('b_'+b[i]),'width:75px;height:75px')}${IMG(V('settlement_silver_numeral_'+(i?2:3)),'left:6px;bottom:6px')}</div>`; else if(i===b.length) s+=`<div class="slot" style="left:${x}px;top:${y}px">${IMG(V('building_frame'),'width:75px;height:75px')}${IMG(V('icon_build'),'left:23px;top:23px')}</div>`; else if(i<7) s+=`<div class="slot" style="left:${x}px;top:${y}px">${IMG(V('building_frame'),'width:75px;height:75px')}${IMG(V('icon_padlock'),'left:12px;top:12px;width:54px')}</div>`; }
  $('#prov').innerHTML=`<div class="tile" style="inset:22px 6px 6px"></div>${IMG('img/v/prov_bg.webp','left:8px;top:58px;width:624px;height:205px;opacity:.38')}<div style="${box(6,22,628,242)};border:80px solid transparent;border-image:url(${V('parchment_divider_2')}) 60 stretch;opacity:.35"></div>${s}
   <div class="frame9" style="inset:18px 0 0"></div>
   <div style="${box(137,-6,366,60)};background:url(${V('button_cycle_active')});text-align:center;font-size:20px;font-weight:500;line-height:54px">${c.prov}</div>
   <button id="prev-city" data-tip="t:上一座城镇" style="${box(90,1,49,45)};background:url(${V('button_cycle_arrow_active')})"></button><button id="next-city" data-tip="t:下一座城镇" style="${box(501,1,49,45)};background:url(${V('button_cycle_arrow_active')});transform:scaleX(-1)"></button>
   ${IMG(V('settlement_capital_plaque'),'left:268px;top:34px')}<div class="txt c" style="left:120px;top:54px;width:400px;font-size:16px;height:40px;line-height:20px">${c.name}</div>
   ${c.god?IMG(V(`icon_dae_${c.god}_points_large`),'left:26px;top:104px;width:44px;height:44px'):''}`;
  $('#bottom').innerHTML=`${IMG(V('chs_bar_small_central_left'),'left:0;bottom:-8px;width:740px;height:58px')}${IMG('img/g/barbtn.png','left:136px;bottom:-10px;width:467px')}`+[['icon_province_view','建筑'],['icon_garrison_view','驻军'],['icon_building_browser','建筑浏览'],['icon_recruit','招募'],['icon_objectives','目标']].map((x,i)=>`<button class="sq ${i?'':'on'}" data-tip="t:${x[1]}" style="left:${210+i*66}px;top:12px"><i style="background-image:url(${V(x[0])});background-size:44px"></i></button>`).join('');
}
const DX=178,DY=172;
function rDial(){
  const hud=[['tenka','img/g/hud_wheel.png','天下布武'],['upgrade','img/g/hud_cards.png','兵种升级'],['',V('icon_diplomacy'),'外交'],['',V('icon_objectives'),'目标'],['',V('icon_tech'),'科技']];
  const ang=[-128,-94,196,164,-162]; const R=118;
  $('#dial').innerHTML=`${IMG(V('end_turn_dial'),`left:${DX-125}px;top:${DY-117}px`)}`+hud.map((h,i)=>{ const a=ang[i]*Math.PI/180,x=DX+Math.cos(a)*R-27,y=DY+Math.sin(a)*R-27; return `<button class="hudb" ${h[0]?`id="hud-${h[0]}"`:''} data-tip="t:${h[2]}" style="left:${x}px;top:${y}px">${IMG(V('button_round_hud_frame'),'left:0;top:0')}<i style="background:url(${h[1]}) 50% 50%/42px no-repeat"></i></button>`}).join('')+
   `<button id="end-turn" data-tip="t:结束回合" style="${box(DX-47,DY-47,95,95)};background:url(${V('button_round_extra_large_active')})">${IMG(V('icon_end_turn'),'left:14px;top:14px;width:67px')}</button>
   <div class="res" style="left:${DX+66}px;top:${DY+84}px;font-size:18px">${IMG(V('icon_hourglass'))}<span id="turn">${S.turn}</span></div>
   <div style="${box(DX-110,DY+112,228,44)};background:url(${V('panel_back_tile')}) 0 0/100% 100%"></div><div class="c" style="${box(DX-110,DY+112,228,44)};border:12px solid transparent;border-image:url(${V('panel_back_inner_frame')}) 12 stretch"></div><div class="c" style="${box(DX-110,DY+123,228,22)};font-size:17px">结束回合</div>`;
}
/* ---------- 大界面：天下布武 ---------- */
// 五根柱对准底图里四尊像与法轮的位置
const COL={khorne:{x:266,w:36},tzeentch:{x:580,w:34},nurgle:{x:1356,w:37},slaanesh:{x:1652,w:38}};
const LIT={khorne:[95,440],tzeentch:[425,755],centre:[700,1225],nurgle:[1165,1530],slaanesh:[1480,1800]};
const lit=n=>n?Math.min(1,.18+.82*n):0;
function rHallArt(){
  const a=$('#art-hall'); if(a.children.length<2) a.innerHTML+=Object.entries(LIT).map(([g,[x0,x1]])=>`<img id="lit-${g}" src="img/g/lit_${g}.webp" alt="" style="left:${x0}px;top:60px;width:${x1-x0}px;height:800px;opacity:0;position:absolute">`).join('');
  for(const g of GODS) $('#lit-'+g).style.opacity=lit(count(g)/GOD[g].sacred);
  $('#lit-centre').style.opacity=lit(minCount()/4);
}
function mile(g,m,x,y){ const got=S.claimed[g].includes(m.n), L=g==='undivided'?UNDIVIDED:GOD[g].miles, next=!got&&L.find(k=>!S.claimed[g].includes(k.n))===m, f=S.freshMiles.has(g+m.n);
  return `<div class="mile ${got?'got':next?'next':'lock'} ${f?'fresh':''}" id="mile-${g}-${m.n}" data-tip="mile:${g}|${m.n}" style="left:${x-28}px;top:${y}px"><div class="face"></div>${IMG(FXI(m.icon),'left:8px;top:8px;width:40px;height:40px;object-fit:contain').replace('<img','<img class="ic"')}${got?IMG(V('icon_check_22px'),'').replace('<img','<img class="ok"'):''}<div class="n">${m.n}</div></div>`; }
function rHall(){
  let h='';
  for(const g of GODS){ const G=GOD[g],{x,w}=COL[g],n=count(g),W=Math.max(G.sacred*w,224),bw=Math.max(W+36,276),L=S.cities.filter(c=>c.own&&c.god===g).sort((a,b)=>a.seq-b.seq),x0=x-G.sacred*w/2;
    h+=`<div class="idol" data-tip="god:${g}" style="left:${x-140}px;width:280px"></div>`;
    for(let i=0;i<Math.max(G.sacred,0);i++){ const c=L[i],m=G.miles.find(m=>m.n===i+1);
      h+=c?`<div class="tag ${S.freshTags.has(c.id)?'fresh':''}" data-tip="tag:${c.id}" style="left:${x0+i*w+(w-36)/2}px;top:698px">${IMG(`img/g/tag_${g}.png`)}<span>${c.name}</span></div>`:`<div class="tag none" data-tip="slot:${g}|${i+1}" style="left:${x0+i*w+(w-36)/2}px;top:698px">${IMG('img/g/tag_none.png')}</div>`;
      if(m) h+=mile(g,m,x0+i*w+w/2,824); }
    h+=`<div class="beam" data-tip="god:${g}" style="left:${x-bw/2}px;top:660px;width:${bw}px">${IMG(V(`icon_dae_${g}_points_large`),'width:34px;height:34px;margin-left:-12px')}<span class="nm">${G.name}</span><span class="ct" id="hall-${g}">${n}</span></div>`;
    h+=`<div data-tip="per:${g}" style="left:${x-112}px;top:906px;width:230px">${G.per(n).map((e,i)=>`<div class="fx pos">${IMG(FXI(e.icon))}<span>${G.short[i*2+1]}：+${n*G.mult[i]}%</span></div>`).join('')}</div>`;
    h+=`<div class="res" data-tip="pts:${g}" style="left:${x-114}px;top:960px;font-size:16px">${IMG(ptsIcon(g))}<span>赐福 ${S.pts[g]}</span><span class="pos">(+${perTurn(g)})</span></div>`;
  }
  const mn=minCount();
  h+=`<div class="idol" data-tip="undiv" style="left:780px;width:360px"></div><div class="beam" data-tip="undiv" style="left:820px;top:744px;width:280px">${IMG(V('icon_dae_undivided_points_large'),'width:34px;height:34px;margin-left:-12px')}<span class="nm">四神并献</span><span class="ct" id="hall-undivided">${mn}</span></div>`;
  h+=UNDIVIDED.map((m,i)=>mile('undivided',m,960+(i-1)*96,812)).join('');
  h+=`<div class="god4 c" style="left:826px;top:904px;width:268px;justify-content:center" id="hall-ratio">${GODS.map((g,i)=>`${i?'<span class="sep">:</span>':''}<div class="cell" data-tip="god:${g}" style="padding:4px 2px">${IMG(symIcon(g))}<b style="font-size:26px">${count(g)}</b></div>`).join('')}</div>`;
  $('#hall').innerHTML=h; rHallArt();
  if(!$('#big').hidden&&S.view==='tenka'){ setTimeout(()=>{S.freshTags.clear();S.freshMiles.clear()},50); }
}
/* ---------- 大界面：兵种升级 ---------- */
const POOL={khorne:[46,178],tzeentch:[46,506],slaanesh:[1308,178],nurgle:[1308,506]};
function pool(g){
  const G=GOD[g],[x,y]=POOL[g],u=unitOf(S.unit),right=x>900,n=u&&!u.evo?u.gifts.filter(q=>q.g===g).length:u&&u.evo===g?5:0,blocked=u&&!u.evo&&rivalOn(u,g), mix=u&&!u.evo&&u.gifts.length&&u.gifts.some(q=>q.g!==g);
  const ux=right?462:18, tx=right?18:114;
  let h=`<div class="pool" id="pool-${g}" style="left:${x}px;top:${y}px"><div class="bk"></div>`;
  h+=G.gifts.map((q,i)=>{ const why=canGift(u,g,i),done=/已拥有/.test(why)||(u&&u.evo===g),off=blocked||(u&&u.evo&&!done)||(u&&u.gifts.length>=5&&!done),poor=!off&&!done&&S.pts[g]<GIFT_COST[i];
    return `<div class="gift ${done?'done':off?'off':poor?'poor':''}" data-tip="gift:${g}|${i}" style="left:${tx+i*87}px;top:58px"><button id="gift-${g}-${i}" data-gift="${g}|${i}" ${why?'disabled':''}>${IMG(`img/g/gift_${g}_${i+1}.png`).replace('<img','<img class="g"')}</button>${done?IMG(V('icon_check')).replace('<img','<img class="chk"').replace('style=""','style="left:15px;top:15px"'):''}<div class="cost">${IMG(ptsIcon(g))}<span class="${poor?'neg':''}">${GIFT_COST[i]}</span></div></div>`}).join('');
  h+=`<div class="ucard" data-tip="evo:${g}" style="left:${ux}px;top:58px;width:88px;height:191px">${IMG(`img/g/e_${g}.png`,n===5?'':`filter:brightness(${(.45+n*.1).toFixed(2)}) saturate(${(.3+n*.13).toFixed(2)})`).replace('<img','<img class="p"')}<div class="frm"></div></div>`;
  h+=`<div class="sbar" id="bar-${g}" data-tip="evo:${g}" style="left:${tx+4}px;top:236px"><div class="bk"></div><div class="fl" style="width:${n/5*282}px;background-image:url(${V('souls_bar_fill_'+g)})"></div><div class="fr"></div></div><div style="left:${tx+8}px;top:208px;font-size:17px;white-space:nowrap" class="${n===5?'yel':mix?'dim':''}">${G.unit}</div><div style="left:${tx+314}px;top:238px;font-size:17px;white-space:nowrap" class="${n===5?'yel':''}">${n}/5</div>`;
  if(blocked) h+=`<div data-tip="t:${GOD[RIVAL[g]].name}与${G.name}的赐福无法共存" class="lock" style="left:${tx-6}px;top:46px;width:446px;height:150px">${IMG(V('notcompatible_lord_overlay'),'left:-6px;top:-8px;width:458px;height:160px')}${IMG(V('chain_lock'),'left:173px;top:16px;width:100px;height:120px')}</div>`;
  h+=`<div class="beam" data-tip="pts:${g}" style="width:558px">${IMG(V(`icon_dae_${g}_points_large`),'width:32px;height:32px;margin-left:-10px')}<span class="nm">${G.name}赐福</span><span style="margin-left:auto;font-size:15px" class="pos">(+${perTurn(g)})</span>${IMG(ptsIcon(g))}<span style="font-size:22px;font-weight:700;margin-right:-10px" id="pts-${g}">${S.pts[g]}</span></div>`;
  return h+'</div>';
}
function rForge(turning){
  const u=unitOf(S.unit); let h=GODS.map(pool).join('');
  h+=`<div id="wheel" style="transform:rotate(${(S.spin||0)*45}deg)">${IMG('img/g/wheel.webp','left:0;top:0;width:700px;height:700px')}</div>`;
  h+=`<div class="ucard heart ${turning?'turn':''}" id="heart" data-tip="unit:${u.id}" style="left:888px;top:302px;width:144px;height:312px">${IMG(unitImg(u)).replace('<img','<img class="p"')}<div class="frm"></div>${u.evo?`<div style="inset:-14px -12px;border:20px solid transparent;border-image:url(${V('card_frame_'+u.evo)}) 12 stretch"></div>`:''}</div>`;
  const pure=!u.evo&&u.gifts.length&&u.gifts.every(q=>q.g===u.gifts[0].g)?u.gifts[0].g:null;
  for(let k=0;k<5;k++){ const a=(-90+72*k)*Math.PI/180,x=960+Math.cos(a)*216-48,y=458+Math.sin(a)*216-48,q=u.gifts[k];
    h+=`<div class="seat ${S.freshSeat===k?'fresh':''}" id="seat-${k}" data-tip="seat:${k}" style="left:${x}px;top:${y}px">${q?'':IMG(V(pure?'slot_'+pure:'ritual_empty_slot_undivided'))}${q?IMG(`img/g/gift_${q.g}_${q.i+1}.png`).replace('<img','<img class="g"'):''}</div>`; }
  S.freshSeat=null;
  const sub=u.evo?`<span class="yel">${GOD[u.evo].role}</span>`:pure?`<span>${GOD[pure].name}赐福 ${u.gifts.length}/5</span>`:`<span class="dim">赐福 ${u.gifts.length}/5</span>`;
  const m=unitFx(u);
  h+=`<div class="beam c" style="left:800px;top:716px;width:320px;justify-content:center"><span class="nm" id="unit-name">${unitName(u)}</span></div>${IMG(V('black_text_banner'),'left:620px;top:760px;width:680px;height:76px')}<div class="c" style="left:760px;top:763px;width:400px">${sub}</div>`;
  h+=`<div id="unit-fx" style="left:630px;top:786px;width:660px;height:76px;display:flex;flex-wrap:wrap;justify-content:center;align-content:flex-start;gap:1px 22px">${m.slice(0,9).map(e=>fx(e)).join('').replaceAll('class="fx','style="font-size:15px;line-height:22px" class="fx')}</div>`;
  const w=66,x0=960-S.army.length*w/2;
  h+=`<div style="left:${x0-34}px;top:860px;width:${S.army.length*w+62}px;height:148px;border:30px solid transparent;border-image:url(${V('parchment_divider')}) 30 fill stretch"></div>`;
  h+=S.army.map((q,i)=>`<div class="ucard" id="card-${q.id}" data-unit="${q.id}" data-tip="unit:${q.id}" style="left:${x0+i*w}px;top:869px;width:60px;height:130px">${IMG(unitImg(q)).replace('<img','<img class="p"')}<div class="frm"></div>${q.id===S.unit?'<div class="sel"></div>':''}${q.gifts.length?'<div class="pb"></div>':''}<div class="pips">${q.gifts.map(z=>IMG(symIcon(z.g))).join('')}</div></div>`).join('');
  $('#forge').innerHTML=h;
  // 每贴一张牌法轮转一格
  if(S.spin!==S.turns){ $('#wheel').getBoundingClientRect(); $('#wheel').style.transform=`rotate(${S.turns*45}deg)`; S.spin=S.turns; }
}
/* ---------- 切换 ---------- */
function rTabs(){ $('#tabs').innerHTML=[['tenka','四神献城',10],['upgrade','兵种升级',384]].map(t=>`<button class="tab ${S.view===t[0]?'on':''}" id="tab-${t[0]}" style="left:${t[2]}px">${t[1]}</button>`).join(''); }
function go(v,push=true){
  S.view=v; const big=v!=='campaign'; $('#big').hidden=!big; showTip(null);
  $('#art-hall').classList.toggle('on',v==='tenka'); $('#art-forge').classList.toggle('on',v==='upgrade'); $('#hall').hidden=v!=='tenka'; $('#forge').hidden=v!=='upgrade';
  if(big) rTabs(); if(push&&location.hash!=='#'+v) history.replaceState(null,'','#'+v); render();
}
function render(){ rTop(); rMap(); rEvents(); rLeft(); rProv(); rDial(); if(S.view==='tenka') rHall(); if(S.view==='upgrade') rForge(); }
function selectCity(id){ const c=cityOf(id); if(!c||!c.own||!c.region) return; S.city=id; S.region=c.region; render(); }
function cycle(d){ const L=S.cities.filter(c=>c.own&&c.region),i=L.findIndex(c=>c.id===S.city); selectCity(L[(i+d+L.length)%L.length].id); }
/* ---------- 弹窗 ---------- */
let onYes=null;
function ask(title,body,yes){ onYes=yes; $('#veil').hidden=false; const d=$('#dlg'); d.hidden=false; d.className='box';
  d.innerHTML=`<div class="tile"></div><div class="frame9"></div><div class="ttl" style="left:-84px">${title}</div><div class="flow" style="padding:50px 40px 92px;text-align:center;line-height:27px;font-size:17px">${body}</div><button class="rl" id="yes" style="left:212px;bottom:18px"><i style="background-image:url(${V('icon_check')})"></i></button><button class="rl" id="no" style="left:326px;bottom:18px"><i style="background-image:url(${V('icon_cross')})"></i></button>`;
  d.style.top=Math.round((1080-d.offsetHeight)/2-20)+'px'; }
function closeAsk(){ $('#dlg').hidden=true; $('#dlg').innerHTML=''; if($('#evt').hidden) $('#veil').hidden=true; onYes=null; }
let evDone=null;
function event_(title,img,text,rows,btn,done){ evDone=done; $('#veil').hidden=false; const e=$('#evt'); e.hidden=false; e.className='box';
  e.innerHTML=`<div class="tile"></div><div class="frame9"></div><div class="ttl" style="left:46px">${title}</div><div class="pic">${img}</div><div class="pf"></div>
   <div class="flow" style="padding:492px 42px 92px"><div class="para flow">${text?`<p>${text}</p>`:''}<div class="flow" style="display:flex;flex-direction:column;align-items:center;margin-top:${text?8:0}px">${rows}</div></div></div><button class="big" id="evt-ok" style="left:261px;bottom:28px">${btn}</button>`;
  e.style.top=Math.round((1080-e.offsetHeight)/2+14)+'px'; }
function closeEvent(){ const d=evDone; evDone=null; $('#evt').hidden=true; $('#evt').innerHTML=''; $('#veil').hidden=true; d&&d(); }
function askOffer(g){
  const c=cityOf(S.city),G=GOD[g]; if(canOffer(c,g)) return; const first=!c.gifted&&!c.god;
  ask('献祭城镇',`将${c.name}${c.god?`改献于`:'献于'}${G.name}？<div class="flow" style="display:flex;flex-direction:column;align-items:center;margin-top:10px">${fx({icon:'treasury',text:`${cost(g)}`,cls:''})}${first?fx({icon:`dae_${g}_points`,text:`${G.name}赐福：+${FIRST_GIFT}`}):`<div class="flow yel">此城已领过首次献祭的赐福</div>`}</div>`,()=>{ const r=offer(c.id,g); closeAsk(); if(r) offered(r); });
}
function offered(r){
  render(); const G=GOD[r.g]; const b=$('#burst'); b.innerHTML=`<div class="godburst" style="${box(r.c.x-120,r.c.y-190,240,240)}">${IMG(V('mark_'+r.g),'left:0;top:0;width:240px;height:240px')}</div>`; $('#top-'+r.g).classList.add('pulse');
  clearTimeout(offered.t); offered.t=setTimeout(()=>{ b.innerHTML='';
    const rows=(r.first?fx({icon:`dae_${r.g}_points`,text:`${G.name}赐福：+${FIRST_GIFT}`}):'')+fx({icon:'corruption_'+G.sym,text:`${G.name}献城：${count(r.g)}`,cls:''})+r.got.map(x=>`<div class="flow yel" style="margin-top:6px">里程碑达成：${x.m.name}</div>${x.m.fx.map(fx).join('')}`).join('');
    event_(`${r.c.name}献城`,IMG(`img/g/ev_${r.g}.webp`,'width:776px;height:436px'),r.got.length>1?'':G.ev,rows,'天下又近一步',()=>{}); },1500);
}
function doEnd(){ const o=endTurn(); render(); $('#burst').innerHTML=GODS.map((g,i)=>`<div class="floater pos" style="left:${902+i*76}px;top:64px;animation-delay:${i*.12}s">${IMG(ptsIcon(g))}<span>+${o[g]}</span></div>`).join(''); setTimeout(()=>{ if($('.floater')) $('#burst').innerHTML=''; },2800); }
function doGift(g,i){
  const u=unitOf(S.unit); if(canGift(u,g,i)) return; const put=()=>{ gift(u.id,g,i); if(isPure(u)) transform(u,g); else rForge(); };
  if(completes(u,g)) ask('蜕变',`${unitName(u)}将蜕变为${GOD[g].unit}，此后不再承受赐福<div class="flow" style="display:flex;justify-content:center;margin-top:8px">${fx({icon:`dae_${g}_points`,text:`${GIFT_COST[i]}`,cls:''})}</div>`,()=>{ closeAsk(); put(); }); else put();
}
function transform(u,g){
  const from=unitName(u); rForge(); // 先让第五张牌落位，再点燃
  setTimeout(()=>{ u.evo=g; S.turns+=2; rForge(true);
    $('#forge').insertAdjacentHTML('beforeend',`<div class="flame" style="${box(646,390,627,158)}">${IMG(V('skulls_throne_anim_text_holder'))}</div>`);
    S.log.unshift({god:g,t:`部队蜕变<br>${GOD[g].unit}`});
    setTimeout(()=>event_('蜕变',`${IMG(`img/g/ev_${g}.webp`,'width:776px;height:436px;filter:brightness(.55)')}<div class="ucard" style="${box(300,24,172,372)}">${IMG(`img/g/e_${g}.png`).replace('<img','<img class="p"')}<div class="frm"></div></div>`,GOD[g].ulore,`<div class="flow yel">${from}蜕变为${GOD[g].unit}</div>${GOD[g].ufx.map(fx).join('')}`,'甚好',()=>rForge()),1750);
  },650);
}
/* ---------- 输入 ---------- */
document.addEventListener('click',e=>{ const t=e.target.closest('button,[data-city],[data-unit]'); if(!t||t.disabled) return; const id=t.id;
  if(id==='yes') return onYes&&onYes(); if(id==='no') return closeAsk(); if(id==='evt-ok') return closeEvent();
  if(!$('#veil').hidden) return;
  if(t.dataset.offer) return askOffer(t.dataset.offer);
  if(t.dataset.gift){ const [g,i]=t.dataset.gift.split('|'); return doGift(g,+i); }
  if(t.dataset.city) return selectCity(t.dataset.city);
  if(t.dataset.unit){ S.unit=+t.dataset.unit; return rForge(); }
  if(id==='open-tenka'||id==='hud-tenka'||id==='tab-tenka') return go('tenka');
  if(id==='hud-upgrade'||id==='tab-upgrade') return go('upgrade');
  if(id==='close') return go('campaign'); if(id==='end-turn') return doEnd(); if(id==='prev-city') return cycle(-1); if(id==='next-city') return cycle(1);
  if(id==='reset') return ask('重新开始','重新开始战役？',()=>{ closeAsk(); reset(); go('campaign'); });
});
document.addEventListener('keydown',e=>{ if(e.key!=='Escape') return; if(!$('#dlg').hidden) closeAsk(); else if(!$('#evt').hidden) closeEvent(); else if(S.view!=='campaign') go('campaign'); });
function fit(){ scale=Math.min(innerWidth/1920,innerHeight/1080); ox=(innerWidth-1920*scale)/2; oy=(innerHeight-1080*scale)/2; $('#stage').style.transform=`translate(${ox}px,${oy}px) scale(${scale})`; }
addEventListener('resize',fit); fit();
addEventListener('hashchange',()=>{ const v=location.hash.slice(1); if(['campaign','tenka','upgrade'].includes(v)&&v!==S.view) go(v,false); });
reset(); go(['tenka','upgrade'].includes(location.hash.slice(1))?location.hash.slice(1):'campaign');
