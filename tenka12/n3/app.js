const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const V=n=>`img/v/${n}.webp`, I=n=>`img/g/${n}.webp`, bg=u=>`background-image:url(${u})`, ico=(n,w=24,h=w)=>`<b class="ico" style="${bg(V(n))};width:${w}px;height:${h}px"></b>`;
const MS=[1,3,6,10], CC=[4,6,8,10,12];
let S,tips=[],busy=false,queue=[],preview=null;
const seen={};
/* ---------- 状态 ---------- */
function reset(){
  S={turn:38,gold:9400,res:{kho:12,tze:9,nur:7,sla:6},sel:'marien',unit:0,view:'campaign',claimed:{kho:[1,3],tze:[1],nur:[1,3],sla:[1]},combo:[1],
    seq:100,city:CITY0.map((c,i)=>({...c,t:c.x?50+i:i,first:!!c.g,b:c.b&&[...c.b]})),
    unitList:UNIT0.map(([t,s])=>t[0]=='@'?{t:null,elite:t.slice(1),s:Array(5).fill(t.slice(1))}:{t,elite:null,s:(s||[0,0,0,0,0]).map(x=>x||null)}),
    log:[{i:'sym_nur',t:'城市献祭',d:'暮光要塞'},{i:'icon_missions',t:'攻占城镇',d:'哥隆尼'},{i:'icon_missions',t:'攻占行省首府',d:'玛丽恩堡'}]};
  for(const g of GODS) seen[g]=null;
}
const held=g=>S.city.filter(c=>c.own&&c.g==g).sort((a,b)=>a.t-b.t), cnt=g=>held(g).length, low=()=>Math.min(...GODS.map(cnt));
const yieldOf=c=>c.cap?2:1, firstOf=c=>c.cap?6:3;
const income=g=>held(g).reduce((a,c)=>a+yieldOf(c),0)+(S.combo.includes(1)?1:0);
const price=g=>Math.round((800+400*cnt(g))*(S.combo.includes(3)?.75:1)/50)*50;
const goldIn=()=>S.city.filter(c=>c.own).reduce((a,c)=>a+(c.inc||210),0);
const filled=u=>u.s.filter(Boolean).length, cardCost=u=>Math.max(2,(CC[filled(u)]||0)-(S.combo.includes(6)?2:0));
const lead=u=>{const n={};u.s.forEach(g=>g&&(n[g]=(n[g]||0)+1));return Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||null};
const pure=u=>new Set(u.s.filter(Boolean)).size<=1;
const uname=u=>u.elite?ELITE[u.elite][0]:UN[u.t], uimg=u=>u.elite?I('u_'+u.elite):V('u_'+u.t);
const fmt=n=>String(n);
/* ---------- 献祭 ---------- */
function why(c,g){ if(!c||!c.own) return '仅可献祭己方城镇'; if(c.g==g) return `已献予${GN[g]}`; if(S.gold<price(g)) return '资金不足'; return '' }
function sacrifice(id,g){
  const c=S.city.find(x=>x.id==id); if(why(c,g)) return false;
  S.gold-=price(g); const old=c.g; c.g=g; c.t=++S.seq; let gain=0;
  if(!c.first){ c.first=true; gain=firstOf(c); S.res[g]+=gain }
  S.log.unshift({i:'sym_'+g,t:old?'改献城市':'城市献祭',d:c.n,n:1});
  const ev=[]; const n=cnt(g);
  MILE[g].forEach(m=>{ if(n>=m[0]&&!S.claimed[g].includes(m[0])){ S.claimed[g].push(m[0]); ev.push({g,m});
    if(m[4]=='elite'&&S.unitList.length<19) S.unitList.push({t:null,elite:g,s:Array(5).fill(g),fresh:1}); S.log.unshift({i:'sym_'+g,t:`${GN[g]}：${m[0]}城`,d:m[2],n:1}) }});
  COMBO.forEach(m=>{ if(low()>=m[0]&&!S.combo.includes(m[0])){ S.combo.push(m[0]); ev.push({g:'und',m}); S.log.unshift({i:'auth_undivided_icon',t:`四神各${m[0]}城`,d:m[2],n:1}) }});
  queue.push(...ev); return {gain,ev};
}
function endTurn(){
  if(busy) return; S.log.forEach(l=>l.n=0);
  const got={}; GODS.forEach(g=>{got[g]=income(g);S.res[g]+=got[g]}); const gi=goldIn(); S.gold+=gi; S.turn++;
  const e=S.city.find(c=>c.x&&!c.own); if(e){ e.own=1; S.log.unshift({i:'icon_missions',t:'攻占城镇',d:e.n,n:1}) }
  drawCampaign(); GODS.forEach(g=>floatAt('#res_'+g,'+'+got[g])); floatAt('#gold','+'+gi); $$('.resn').forEach(x=>x.classList.add('pop'));
}
/* ---------- 赐福 ---------- */
function whyCard(u,i,g){
  if(u.elite) return '已经蜕变'; if(u.s[i]) return u.s[i]==g?'已赐福':'该位置已有赐福牌';
  if(!S.claimed[g].includes(1)) return `尚未向${GN[g]}献祭城市`; if(u.s.includes(RIVAL[g])) return `与${GN[RIVAL[g]]}赐福牌互斥`;
  if(S.res[g]<cardCost(u)) return `${RES[g]}不足`; return '';
}
function paste(ui,i,g){
  const u=S.unitList[ui]; if(whyCard(u,i,g)) return false;
  S.res[g]-=cardCost(u); u.s[i]=g;
  if(filled(u)==5&&pure(u)){ u.elite=g; return 'elite' } return 'card';
}
/* ---------- 提示框 ---------- */
const T=f=>(tips.push(f),`data-tip="${tips.length-1}"`);
const box=(h,b,f)=>`<div class="h">${h}</div>${b?`<div class="b">${b}</div>`:''}${f?`<div class="sep"></div><div class="f">${f}</div>`:''}`;
const lines=s=>s.split('\n').map(x=>`<div class="grn">${x}</div>`).join('');
let mx=0,my=0;
function showTip(e){
  const t=e.target.closest?.('[data-tip]'), b=$('#tip'); if(!t){b.style.display='none';return}
  if(b._t!==t){ b._t=t; b.innerHTML=tips[+t.dataset.tip]() } b.style.display='block'; const k=scale(), x=(e.clientX-ox)/k,y=(e.clientY-oy)/k;
  let L=x+22,Tp=y+24; if(L+b.offsetWidth>1912) L=x-b.offsetWidth-14; if(Tp+b.offsetHeight>1072) Tp=Math.max(6,y-b.offsetHeight-14); b.style.left=L+'px'; b.style.top=Tp+'px';
}
function sacTip(c,g){
  const w=why(c,g), n=cnt(g), m=MILE[g].find(m=>m[0]==n+1&&!S.claimed[g].includes(m[0])), q=c&&c.own&&c.g!=g&&COMBO.find(m=>!S.combo.includes(m[0])&&GODS.every(x=>cnt(x)+(x==g?1:0)-(c.g==x?1:0)>=m[0]));
  let b=''; if(c&&c.own&&c.g!=g){
    b+=c.first?`<div class="gry">首次献祭奖励已领取</div>`:`<div>立即获得：${ico('res_'+g,26)} <span class="grn">+${firstOf(c)}</span></div>`;
    b+=`<div>每回合：${ico('res_'+g,26)} <span class="grn">+${yieldOf(c)}</span></div>`;
    PER[g].forEach(p=>b+=`<div>${ico(p[0],22)} ${p[1]}：<span class="grn">+${p[2]}${p[3]}</span> <span class="gry">（全派系）</span></div>`);
    if(m) b+=`<div class="ylw">${m[0]}城：${m[2]}</div>`; if(q) b+=`<div class="ylw">四神各${q[0]}城：${q[2]}</div>` }
  if(w) b+=`<div class="red">${w}</div>`; else b+=`<div>花费：${ico('icon_income',22)} ${price(g)}</div>`;
  return box((c&&c.g&&c.g!=g?'改献于':'献祭给')+`<span class="${g}">${GN[g]}</span>`,b,c&&c.own&&c.g!=g?'城市仍归你统治':'' );
}
function countTip(g){ const n=cnt(g),nx=MILE[g].find(m=>!S.claimed[g].includes(m[0]));
  return box(`<span class="${g}">${GN[g]}</span>献城：${n}`,PER[g].map(p=>`<div>${ico(p[0],22)} ${p[1]}：<span class="grn">+${p[2]*n}${p[3]}</span></div>`).join('')+(nx?`<div class="ylw">${nx[0]}城：${nx[2]}</div>`:''),'失去祭城会减少计数，已得的奖励不收回') }
function resTip(g){ return box(`<span class="${g}">${RES[g]}</span>`,`<div>现有：${S.res[g]}</div><div>每回合：<span class="grn">+${income(g)}</span></div>`,`${GN[g]}的赐福资源，用来为部队贴上${GN[g]}赐福牌`) }
/* ---------- 战役界面 ---------- */
function counter(x,y){ // 小屏风：四神献城数
  const k=PLQ.k; let h=`<div class="a" id="plaque" data-act="open" style="left:${x-PLQ.w*k/2}px;top:${y}px;width:${PLQ.w*k}px;height:${PLQ.h*k}px;cursor:pointer;background:url(${I('plaque')}) 0 0/100% 100%">`;
  GODS.forEach((g,i)=>{ const X=PLQ.x[i]*k,W=201*k,Y=201*k,H=330*k;
    h+=`<div class="a c" id="cnt_${g}" ${T(()=>countTip(g))} style="left:${X}px;top:${Y}px;width:${W}px;height:${H}px"><b class="a" style="left:0;top:7px;width:${W}px;height:30px;background:url(${V(AUTH[g])}) center/30px no-repeat"></b><span style="position:absolute;left:0;top:41px;width:${W}px;font:700 30px/38px Sans">${cnt(g)}</span></div>`;
    if(i<3) h+=`<div class="a c" style="left:${(PLQ.x[i]+216)*k-10}px;top:${Y+39}px;width:20px;font:700 24px/36px Sans">:</div>` });
  return h+'</div>';
}
function drawCampaign(){
  const c=S.city.find(x=>x.id==S.sel); let h=`<div class="a" style="left:0;top:0;width:1920px;height:1080px;background:url(${I('map')}) 0 0/100% 100%"></div>`;
  /* 祭城的火柱 */
  S.city.filter(c=>c.x&&c.own&&c.g).forEach(c=>{const s=c.cap?1.15:.85; h+=`<img class="pillar" src="${I('smoke_'+c.g)}" style="left:${c.fx-110*s}px;top:${c.fy-275*s}px;width:${220*s}px;height:${310*s}px">`});
  /* 城牌 */
  S.city.filter(c=>c.x).forEach(c=>{ h+=`<div class="city ${c.own?'':'en'} ${c.id==S.sel?'sel':''}" data-act="city" data-id="${c.id}" ${T(()=>box(c.n,`<div>行省：${c.pv}</div><div>${c.own?`收入：${ico('icon_income',22)} ${c.inc}`:'<span class="red">巴托尼亚</span>'}</div>${c.g?`<div class="${c.g}">已献予${GN[c.g]}</div><div>每回合：${ico('res_'+c.g,26)} <span class="grn">+${yieldOf(c)}</span></div>`:c.own?'<div class="gry">尚未献祭</div>':''}`))} style="left:${c.x-60}px;top:${c.y}px;width:260px">
    ${c.cap?`<div class="a" style="left:-22px;top:-8px;width:112px;height:90px;${bg(V('citybar_capital_wh3_dlc20_chs_chaos_large'))}"></div>`:''}
    <div class="pl">${c.n}</div>
    <div class="a" style="left:-1px;top:3px;width:72px;height:74px;background:url(${V('faction_icon_frame')}) 0 0 no-repeat"></div>
    <div class="a" style="left:8px;top:13px;width:52px;height:52px;background:url(${c.own?I('emblem'):V('faction_icon_back_enemy')}) center/contain no-repeat"></div>${c.own?'':`<div class="a" style="left:14px;top:18px;width:40px;height:40px;background:url(${V('icon_at_war')}) center/contain no-repeat"></div>`}
    </div>` });
  /* 顶栏左 */
  h+=`<div class="a" style="left:0;top:0;width:426px;height:46px;background:url(${V('bar_top_left')}) 0 0 repeat-x"></div><div class="a" style="left:425px;top:0;width:139px;height:52px;${bg(V('chs_bar_top_left_corner'))}"></div>`;
  [['icon_menu','菜单','menu'],['icon_advisor','顾问'],['icon_question_mark','帮助'],['icon_encyclopedia','百科全书'],['icon_camera_settings','镜头设置'],['icon_options','选项'],['icon_events','事件信息']].forEach((b,i)=>h+=`<div class="btn b38" ${b[2]?`data-act="${b[2]}"`:''} ${T(()=>box(b[1]))} style="left:${16+i*53}px;top:3px"><i style="${bg(V(b[0]))}"></i></div>`);
  /* 顶栏中 */
  const w=900,x0=(1920-w)/2;
  h+=`<div class="nine" style="left:${x0}px;top:-3px;width:${w}px;height:56px;border-width:0 34px;border-image:url(${V('bar_top_center')}) 5 132 23 132 fill / 0 34px"></div>`;
  h+=`<div class="a" style="left:${x0+48}px;top:4px;width:38px;height:38px;${bg(V('button_round_small_active'))}"></div><div class="a" style="left:${x0+54}px;top:10px;width:26px;height:26px;${bg(V('icon_treasury'))}"></div>
   <div class="a" id="gold" ${T(()=>box('国库',`<div>现有：${S.gold}</div><div>每回合：<span class="grn">+${goldIn()}</span></div>`))} style="left:${x0+92}px;top:8px;font-size:22px;line-height:30px;white-space:nowrap">${fmt(S.gold)} <span class="grn" style="font-size:20px">(+${goldIn()})</span></div>`;
  GODS.forEach((g,i)=>h+=`<div class="a resn" id="res_${g}" ${T(()=>resTip(g))} style="left:${x0+300+i*138}px;top:8px;font-size:22px;line-height:30px;white-space:nowrap">${ico('res_'+g,g=='kho'?40:29,28)} <span>${S.res[g]}</span> <span class="grn" style="font-size:20px">(+${income(g)})</span></div>`);
  h+=counter(960,PLQ.y);
  /* 顶栏右、小地图、事件 */
  h+=`<div class="a" style="left:1631px;top:0;width:289px;height:60px;${bg(V('chs_bar_top_right'))}"></div>`;
  [['icon_events','事件信息'],['icon_forces','军队'],['icon_provinces','行省'],['icon_factions','派系']].forEach((b,i)=>h+=`<div class="btn b38" ${T(()=>box(b[1]))} style="left:${1740+i*43}px;top:2px"><i style="${bg(V(b[0]))}"></i></div>`);
  h+=`<div class="a" style="left:1564px;top:58px;width:348px;height:236px;background:url(${I('minimap')}) center/100% 100%"></div><div class="nine" style="left:1552px;top:46px;width:372px;height:260px;border-width:20px;border-image:url(${V('panel_back_frame')}) 20"></div>`;
  S.city.filter(c=>c.x).forEach(c=>h+=`<div class="a" style="left:${1554+c.mm[0]}px;top:${48+c.mm[1]}px;width:20px;height:20px;background:url(${V(c.own?(c.g?AUTH[c.g]:'icon_provinces'):'icon_cross_red_22px')}) center/contain no-repeat"></div>`);
  const L=S.log.slice(0,5), lh=56+L.length*64;
  h+=`<div class="back" style="left:1560px;top:312px;width:360px;height:${lh}px"></div><div class="smoke" style="left:1560px;top:312px;width:360px;height:150px"></div><div class="nine" style="left:1552px;top:304px;width:372px;height:${lh+14}px;border-width:20px;border-image:url(${V('panel_back_frame')}) 20"></div><div class="a c org" style="left:1560px;top:320px;width:360px;font-size:22px">事件信息</div>`;
  h+=`<div class="a" style="left:1560px;top:0">`+L.map((l,i)=>`<div class="log ${l.n?'new':''}" style="top:${354+i*64}px"><div class="d"><i style="${bg(V(l.i))}"></i></div><div class="t">${l.t}<br>${l.d}</div></div>`).join('')+'</div>';
  /* 左侧行省面板 */
  h+=drawLeft(c)+drawProvince(c)+drawDial();
  $('#campaign').innerHTML=h;
}
const sec=(y,hh,t,body)=>`<div class="nine redfr" style="left:6px;top:${y+12}px;width:306px;height:${hh-12}px"></div><div class="sect-t" style="top:${y}px">${t}</div><div class="a" style="left:0;top:${y}px;width:318px;height:${hh}px">${body}</div>`;
function drawLeft(c){
  const X=0,Y=352; let h=`<div class="a" id="left" style="left:${X}px;top:${Y}px;width:322px;height:728px"><div class="back" style="left:0;top:8px;width:316px;height:720px"></div><div class="smoke" style="left:0;top:8px;width:316px;height:200px"></div><div class="nine" style="left:-12px;top:0;width:336px;height:748px;border-width:20px;border-image:url(${V('panel_back_frame')}) 20"></div>`;
  const st=!c.own?`<span class="red">敌方城镇</span>`:c.g?`<span class="${c.g}">已献予${GN[c.g]}</span>`:`<span class="grn">${c.n}尚未献祭</span>`;
  let b=`<div class="a c" style="left:0;top:38px;width:318px;font-size:21px">${st}</div>`;
  GODS.forEach((g,i)=>{ const x=17+i*72, w=why(c,g), here=c.own&&c.g==g, off=!!w&&!here;
    b+=`<div class="btn b63 ${here?'sel':off?'off':''}" id="sac_${g}" ${w?'':`data-act="sac" data-g="${g}"`} data-g="${g}" ${T(()=>sacTip(c,g))} style="left:${x}px;top:70px"><i style="${bg(V('btnicon_'+g))};${off?'opacity:.4':''}"></i></div>`;
    if(!here) b+=`<div class="pillbox" style="left:${x-3}px;top:128px;width:69px"></div><div class="cost" style="left:${x-3}px;top:128px;width:69px">${ico('icon_income',19)}<span class="${S.gold<price(g)?'red':''}">${price(g)}</span></div>`;
    else b+=`<div class="cost" style="left:${x-3}px;top:128px;width:69px">${ico('res_'+g,22)}<span class="grn">+${yieldOf(c)}</span></div>` });
  b+=`<div class="btn bm" id="toPanel" data-act="open" ${T(()=>box('四神屏风','查看献城奖励，为部队贴上赐福牌'))} style="left:24px;top:166px;width:270px">四神屏风</div>`;
  h+=sec(18,216,'天下布武',b);
  h+=sec(244,98,'收入',`<div class="a" style="left:36px;top:36px;font-size:22px">${ico('icon_income_plus',28)} ${c.own?c.inc:0}</div><div class="a gry" style="left:34px;top:64px;font-size:20px">${ico('checkbox_selected',28,26)} 搜集收入</div>`);
  h+=sec(352,88,'掌控力',`<div class="a" style="left:34px;top:42px">${ico(c.g?'icon_public_order_negative':'icon_public_order_neutral',28)}</div><img class="a" src="${V('province_control_bar')}" style="left:70px;top:44px;width:180px;height:26px"><img class="a" src="${V('province_control_bar_tracker')}" style="left:${c.g?134:176}px;top:39px;width:18px;height:36px"><div class="a" style="left:254px;top:43px;font-size:20px">${ico(c.g?'icon_public_order_arrow_down':'icon_public_order_arrow_up',22)}${c.g?-2:1}</div>`);
  const cor={kho:4,tze:4,nur:4,sla:4,chs:6}; h+=sec(450,96,'腐蚀',['vmp','skv','kho','tze','nur','sla','chs'].map((k,i)=>{const v=k=='chs'?12:c.g==k?20:0;return `<div class="a c" style="left:${12+i*42}px;top:36px;width:42px;${v?'':'opacity:.42'}"><div style="height:30px;background:url(${V('icon_corruption_'+k)}) center/28px no-repeat"></div><div style="font-size:20px">${v}</div></div>`}).join(''));
  h+=sec(556,158,'行省效果',c.g?`<div class="a" ${T(()=>box(`<span class="${c.g}">${GN[c.g]}祭城</span>`,`<div>每回合：${ico('res_'+c.g,26)} <span class="grn">+${yieldOf(c)}</span></div><div>${GN[c.g]}腐蚀：<span class="grn">+4</span></div><div>掌控力：<span class="red">-2</span></div>`))} style="left:132px;top:44px;width:56px;height:56px;background:url(${V('fin_'+c.g)}) center/contain no-repeat"></div>`:`<div class="a c gry" style="left:0;top:50px;width:318px">无</div>`);
  return h+'</div>';
}
function drawProvince(c){
  const X=520,Y=716,W=820; let h=`<div class="a" style="left:${X}px;top:${Y}px;width:${W}px;height:364px"><div class="back" style="left:8px;top:16px;width:804px;height:290px"></div><div class="smoke" style="left:8px;top:16px;width:804px;height:150px"></div><div class="nine" style="left:0;top:8px;width:820px;height:306px;border-width:20px;border-image:url(${V('panel_back_frame')}) 20"></div>`;
  h+=`<div class="a c" style="left:227px;top:-14px;width:366px;height:60px;line-height:56px;font-size:24px;${bg(V('button_cycle_active'))}">${c.pv}</div><div class="btn" data-act="cyc" data-d="-1" style="left:186px;top:-6px;width:49px;height:45px;${bg(V('button_cycle_arrow_active'))}"></div><div class="btn" data-act="cyc" data-d="1" style="left:585px;top:-6px;width:49px;height:45px;${bg(V('button_cycle_arrow_active'))};transform:scaleX(-1)"></div>`;
  if(c.cap) h+=`<div class="a" style="left:358px;top:48px;width:104px;height:35px;${bg(V('settlement_capital_plaque'))}"></div>`;
  h+=`<div class="a c" style="left:140px;top:78px;width:540px;height:38px;line-height:34px;font-size:21px;border-style:solid;border-width:0 24px;border-image:url(${V('button_square_medium_text_active')}) 0 24 10 24 fill / 0 24px">${c.n}</div>`;
  if(c.g) h+=`<div class="a" style="left:96px;top:128px;width:34px;height:34px;background:url(${V('sym_'+c.g)}) center/contain no-repeat"></div>`;
  for(let i=0;i<10;i++){ const n=c.b[i],x=140+i%5*110,y=126+(i>4)*86; h+=`<div class="a" style="left:${x+18}px;top:${y}px;width:74px;height:74px">`+(n?`<img src="${V('building_frame')}" class="a"><img src="${V('b_'+n)}" class="a" style="left:0;top:0;width:74px;height:74px">`:i<c.b.length+2?`<img src="${V('building_frame')}" class="a"><img src="${V('icon_padlock')}" class="a" style="left:18px;top:18px">`:`<img src="${V('build_slot_empty')}" class="a" style="left:5px;top:5px">`)+'</div>' }
  h+=`<div class="a" style="left:40px;top:306px;width:740px;height:58px;${bg(V('chs_bar_small_central_left'))}"></div>`;
  ['icon_province_details','icon_garrison_view','icon_building_browser','icon_recruit','icon_rename'].forEach((n,i)=>h+=`<div class="btn b55 ${i?'':'sel'}" style="left:${244+i*70}px;top:310px"><i style="${bg(V(n))}"></i></div>`);
  return h+'</div>';
}
function drawDial(){
  const X=1684,Y=822; let h=`<div class="a" style="left:${X}px;top:${Y}px;width:236px;height:258px"><img class="a" src="${V('end_turn_dial')}" style="left:0;top:0"><div class="btn b95" id="endTurn" data-act="end" ${T(()=>box('结束回合',GODS.map(g=>`<div>${ico('res_'+g,26)} <span class="grn">+${income(g)}</span></div>`).join('')))} style="left:76px;top:69px"><i style="${bg(V('icon_end_turn'))}"></i></div>`;
  [['icon_diplomacy','外交',-34,150],['icon_offices','派系',-46,84],['icon_objectives','目标与胜利条件',-22,20]].forEach(b=>h+=`<div class="btn b63" ${T(()=>box(b[1]))} style="left:${b[2]}px;top:${b[3]}px"><i style="${bg(V(b[0]))};background-size:48px 48px"></i></div>`);
  h+=`<div class="btn b63" id="hudBtn" data-act="open" ${T(()=>box('四神屏风','查看献城奖励，为部队贴上赐福牌'))} style="left:28px;top:-24px"><i style="background:url(${I('emblem')}) center/46px no-repeat"></i></div>`;
  h+=`<div class="a" style="left:170px;top:184px;font-size:21px">${ico('icon_turns_counter',20,28)} <span id="turn">${S.turn}</span></div>`;
  return h+`<div class="nine" style="left:-24px;top:212px;width:264px;height:46px;border-width:12px;border-image:url(${V('tooltip_frame')}) 12 fill"></div><div class="a c" style="left:-24px;top:222px;width:264px">未移动领主</div></div>`;
}
/* ---------- 派系面板 ---------- */
const SX=140,SY=226,FR=[0,.25,.37,.49,.57,.65,.73,.8,.87,.94,1], fr=n=>FR[Math.min(10,n)], PD=50;
const lineY=(r,H)=>(H+2*PD)*(1-r)-PD;
function head(tab){
  let h=`<div class="nine fr" style="left:4px;top:4px;width:1912px;height:1072px;border-image:url(${V('panel_back_frame')}) 20"></div><div class="title">四神屏风</div>
  <div class="btn tab ${tab=='tenka'?'sel':''}" id="tabTenka" data-act="tab" data-t="tenka" style="left:606px;top:74px">天下布武</div><div class="btn tab ${tab=='upgrade'?'sel':''}" id="tabUp" data-act="tab" data-t="upgrade" style="left:960px;top:74px">兵种升级</div>`;
  GODS.forEach((g,i)=>h+=`<div class="a resn" id="pres_${g}" ${T(()=>resTip(g))} style="left:${46+i*138}px;top:86px;font-size:22px;line-height:30px;white-space:nowrap">${ico('res_'+g,g=='kho'?40:29,28)} <span>${S.res[g]}</span> <span class="grn" style="font-size:20px">(+${income(g)})</span></div>`);
  h+=`<div class="a" style="left:726px;top:1009px;width:467px;height:71px;${bg(V('chs_bar_small_buttons'))}"></div><div class="btn b63" id="close" data-act="close" ${T(()=>box('返回战役'))} style="left:928px;top:1012px"><i style="${bg(V('icon_check'))}"></i></div>`;
  return h;
}
const mileTip=(g,m)=>{ const ok=S.claimed[g].includes(m[0]); return box(`<span class="${g}">${GN[g]}</span>：${m[0]}城`,lines(m[3]).replace(/grn/g,ok?'grn':'gry'),ok?'已获得':`还需献祭${m[0]-cnt(g)}座城市`) };
const comTip=m=>{ const ok=S.combo.includes(m[0]); return box(`四神各${m[0]}城：${m[2]}`,lines(m[3]).replace(/grn/g,ok?'grn':'gry'),ok?'已获得':GODS.filter(g=>cnt(g)<m[0]).map(g=>`${GN[g]}还需${m[0]-cnt(g)}城`).join('　')) };
function drawTenka(){
  let h=head('tenka')+`<img class="a" src="${I('screen')}" style="left:${SX}px;top:${SY}px;width:1640px;height:${SCREEN_H}px">`;
  GODS.forEach((g,i)=>{ const [x,y,w,H]=PANELS[i], n=cnt(g), old=seen[g]??n, r=fr(old), L=SX+x, Tp=SY+y;
    h+=`<div class="fanl" id="fan_${g}" ${T(()=>countTip(g))} style="left:${L}px;top:${Tp}px;width:${w}px;height:${H}px"><div class="lay" style="${bg(I('ghost_'+g))}"></div><div class="lay paint" style="${bg(I('god_'+g))};-webkit-mask-image:url(${PAINT_MASK});mask-image:url(${PAINT_MASK});-webkit-mask-position:0 ${lineY(r,H)-1.1*H}px;mask-position:0 ${lineY(r,H)-1.1*H}px"></div>${n<10?`<div class="ember" style="top:${lineY(r,H)-38}px"></div>`:''}</div>`;
    /* 里程碑 */
    MILE[g].forEach((m,k)=>{ const ok=S.claimed[g].includes(m[0]), yy=Tp+Math.max(2,lineY(fr(m[0]),H)+(k==3?54:4));
      h+=`<div class="ntx ${ok?'':'lk'}" style="left:${L+44}px;top:${yy+27}px;width:212px;padding-left:50px;${bg(V('strip_'+g))};${ok?'':'filter:grayscale(.7) brightness(.62)'}"></div><div class="ntx ${ok?'':'lk'}" style="left:${L+94}px;top:${yy+27}px">${m[0]}城　${m[2]}</div>
       <div class="node" data-m="${g}${m[0]}" ${T(()=>mileTip(g,m))} style="left:${L-2}px;top:${yy-6}px;${bg(V(ok?`gift_${g}_${m[1]}`:`gift_lock_${g}`))}"></div>` });
    /* 祭城名札 */
    held(g).forEach((c,k)=>{ const yy=Tp+H-TAGH-4-(k>>1)*112-(k%2)*50; if(k<10) h+=`<div class="tag ${k>=old?'new':''}" ${T(()=>box(c.n,`<div class="${g}">已献予${GN[g]}</div><div>每回合：${ico('res_'+g,26)} <span class="grn">+${yieldOf(c)}</span></div>`))} style="left:${L+w-46-(k%2)*40}px;top:${yy}px;height:${TAGH}px"><img src="${I('tag_'+g)}"><span${c.n.length>4?' style="font-size:16px;line-height:18px;letter-spacing:0"':''}>${c.n}</span></div>` });
    /* 神徽、计数、每城加成 */
    const cx=L+w/2; h+=`<div class="a" style="left:${cx-68}px;top:${SY-66}px;width:136px;height:136px;pointer-events:none;background:url(${V('fin_'+g)}) center/contain no-repeat"></div>`;
    h+=`<div class="a" ${T(()=>countTip(g))} style="left:${cx-76}px;top:${SY+SCREEN_H-66}px;width:153px;height:141px;${bg(V('eye_bg'))}"></div><div class="cnt" id="big_${g}" style="left:${cx-60}px;top:${SY+SCREEN_H-12}px;width:120px;pointer-events:none">${n}</div>`;
    if(i<3) h+=`<div class="cnt" style="left:${SX+(PANELS[i][0]+PANELS[i][2]+PANELS[i+1][0])/2-20}px;top:${SY+SCREEN_H+6}px;width:40px;font-size:38px">:</div>`;
    PER[g].forEach((p,k)=>h+=`<div class="bon ${k?'':'r'}" style="${k?`left:${cx+54}px`:`left:${cx-54-150}px;width:150px`};top:${SY+SCREEN_H+8}px">${ico(p[0],20)} ${p[1]}<br><span class="grn">+${p[2]*n}${p[3]}</span></div>`);
  });
  COMBO.forEach((m,i)=>{ const x=SX+(PANELS[i][0]+PANELS[i][2]+PANELS[i+1][0])/2,y=SY-50, ok=S.combo.includes(m[0]);
    h+=`<div class="node" data-c="${m[0]}" ${T(()=>comTip(m))} style="left:${x-50}px;top:${y}px;${bg(V(ok?'gift_und_'+m[1]:'gift_lock_und'))}"></div><div class="nine" style="left:${x-58}px;top:${y-30}px;width:116px;height:34px;border-width:7px;border-image:url(${V('w3_upgrade_subtitle')}) 18 26 12 26 fill"></div><div class="a c ${ok?'':'gry'}" style="left:${x-58}px;top:${y-26}px;width:116px;font-size:18px;pointer-events:none">${[m[0],m[0],m[0],m[0]].join(' : ')}</div>` });
  $('#panel').innerHTML=h;
  /* 新献的城在打开面板时才烧进画里 */
  setTimeout(()=>GODS.forEach((g,i)=>{ const n=cnt(g), old=seen[g]??n, H=PANELS[i][3], f=$('#fan_'+g); if(!f) return; seen[g]=n; if(old==n) return;
    const p=$('.paint',f),e=$('.ember',f),y=lineY(fr(n),H); p.style.webkitMaskPosition=p.style.maskPosition=`0 ${y-1.1*H}px`; if(e){ e.classList.add('hot'); e.style.top=y-38+'px'; setTimeout(()=>e.classList.remove('hot'),2600) } }),120);
}
const PX=396,PY=196,PW=216,PG=8,BW=14,IW=PW-2*BW,PIC=IW*5,PHH=Math.round(PIC*9/16),PH=PHH+2*16,JW=PW*5+PG*4-2*BW,JI=JW/5,JH=Math.round(JW*9/16);
function pf(l,t,w,h,id=''){ return `<div class="pf" ${id} style="left:${l}px;top:${t}px;width:${w}px;height:${h}px;border-width:46px;border-image:url(${I('pframe')}) 56 / 46px"></div>` }
function drawUpgrade(joined){
  const ui=S.unit,u=S.unitList[ui],L=lead(u),el=u.elite; let h=head('upgrade');
  /* 军队 */
  h+=`<div class="back" style="left:36px;top:178px;width:344px;height:822px"></div><div class="nine redfr" style="left:34px;top:176px;width:348px;height:826px"></div><div class="sect-t" style="left:64px;top:166px;width:288px">久世景隆的军队</div>`;
  S.unitList.forEach((q,i)=>h+=`<div class="ucard ${i==ui?'sel':''}" data-act="unit" data-i="${i}" ${T(()=>box(uname(q),q.elite?`<div class="${q.elite}">${GN[q.elite]}</div>`:q.s.map((g,k)=>g?`<div>${ico('pt_'+g,22)} ${CARDS[g][k][2]}</div>`:'').join('')||'<div class="gry">无赐福牌</div>'))} style="left:${46+i%5*66}px;top:${212+(i/5|0)*156}px"><div class="im" style="${bg(uimg(q))}"></div><div class="fm"></div>${q.elite?`<div class="a" style="left:-7px;top:-9px;width:74px;height:148px;background:url(${V('cardglow_'+q.elite)}) center/100% 100%;pointer-events:none"></div>`:''}<div class="pp">${q.s.map(g=>g?`<i style="${bg(V('pt_'+g))}"></i>`:'').join('')}</div></div>`);
  /* 五枚续绘 */
  const jx=PX+BW, iw=joined?JI:IW, pc=joined?JW:PIC, ph=joined?JH:PHH;
  for(let i=0;i<5;i++){ const g=u.s[i], l=joined?jx+i*JI:PX+i*(PW+PG)+BW;
    h+=`<div class="slot" id="slot${i}" style="left:${l}px;top:${PY+16}px;width:${iw}px;height:${ph}px">
      <div class="sl" style="background-image:url(${I(g?'pan_'+g:L&&pure(u)?'pang_'+L:'pan_blank')});background-position:${-i*iw}px 0;background-size:${pc}px ${ph}px"></div><div class="sl pv" style="opacity:0;background-size:${PIC}px ${PHH}px;background-position:${-i*IW}px 0"></div>
      ${g&&!joined?`<div class="a" style="left:0;bottom:0;width:100%;height:110px;background:url(${V('gradient_tile')}) 0 0/100% 100%;transform:scaleY(-1)"></div><div class="a c ${g}" style="left:0;bottom:38px;width:100%;font-size:22px">${CARDS[g][i][0]}</div><div class="a c" style="left:0;bottom:12px;width:100%;font-size:17px;line-height:24px;white-space:nowrap">${CARDS[g][i][2]}</div>`:''}<div class="flash" id="fl${i}"></div></div>`;
    if(!joined) h+=pf(PX+i*(PW+PG),PY,PW,PH,`id="pf${i}"`);
  }
  if(joined){ h+=pf(PX,PY,JW+2*BW,JH+32);
    h+=`<div class="a c" style="left:${PX+319}px;top:${PY+JH+44}px;width:473px;height:51px;line-height:46px;font-size:26px;${bg(V('red_banner_large'))}">${ELITE[el][0]}</div><div class="a c gry" style="left:${PX}px;top:${PY+JH+104}px;width:1112px;font-size:21px">${ELITE[el][2]}</div>` }
  else for(let i=0;i<5;i++) ['kho','tze','sla','nur'].forEach((g,k)=>{ const x=PX+i*(PW+PG)+16+(k%2)*92,y=PY+PH-2+(k>1)*106,w=whyCard(u,i,g),own=u.s[i]==g,riv=u.s.includes(RIVAL[g]),lk=riv||!S.claimed[g].includes(1),taken=u.s[i]&&!own;
      h+=`<div class="gift ${w?'off':''} ${taken||(w&&!own&&!lk)?'dim':''}" data-slot="${i}" data-g="${g}" ${w?'':'data-act="paste"'} ${T(()=>cardTip(u,i,g))} style="left:${x}px;top:${y}px;${bg(V(own?`gifts_${g}_${i+1}`:lk?`gift_lock_${g}`:`gift_${g}_${i+1}`))}"></div>`;
      if(!u.s[i]&&!riv) h+=`<div class="cost" style="left:${x}px;top:${y+82}px;width:92px;pointer-events:none">${ico('res_'+g,g=='kho'?30:22,21)} <span class="${S.res[g]<cardCost(u)?'red':''}">${cardCost(u)}</span></div>` });
  /* 右栏 */
  const RX=1532; h+=`<div class="back" style="left:${RX}px;top:178px;width:354px;height:822px"></div><div class="nine redfr" style="left:${RX-2}px;top:176px;width:358px;height:826px"></div><div class="sect-t" style="left:${RX+48}px;top:166px;width:256px">${uname(u)}</div>`;
  h+=`<div class="a" style="left:${RX+30}px;top:222px;width:120px;height:260px;background:url(${uimg(u)}) 0 0/100% 100%"></div><div class="nine" style="left:${RX+27}px;top:219px;width:126px;height:266px;border-width:8px;border-image:url(${V('unit_card_frame_plain')}) 5"></div>`;
  if(!el){ const t=L&&pure(u)?L:null;
    h+=`<div class="a" style="left:${RX+159}px;top:334px;width:34px;height:36px;background:url(${V('button_cycle_arrow_active')}) center/contain no-repeat;transform:scaleX(-1)"></div>`;
    h+=t?`<div class="a" ${T(()=>box(`<span class="${t}">${ELITE[t][0]}</span>`,`<div>${ELITE[t][1]}</div>`,ELITE[t][2]))} style="left:${RX+204}px;top:222px;width:120px;height:260px;background:url(${I('u_'+t)}) 0 0/100% 100%;filter:grayscale(.85) brightness(.55)"></div>`:`<div class="a" style="left:${RX+204}px;top:222px;width:120px;height:260px;background:url(${V('unit_card_slot')}) 0 0/100% 100%"></div>`;
    h+=`<div class="nine" style="left:${RX+201}px;top:219px;width:126px;height:266px;border-width:8px;border-image:url(${V('unit_card_frame_plain')}) 5"></div>`;
    h+=`<div class="a c ${t||'gry'}" style="left:${RX+184}px;top:492px;width:160px;font-size:20px">${t?ELITE[t][0]:pure(u)?'未蜕变':'不会蜕变'}</div><div class="a c" style="left:${RX+184}px;top:518px;width:160px;font-size:20px">${t?`${filled(u)} / 5`:''}</div>`;
  } else h+=`<div class="a ${el}" style="left:${RX+176}px;top:226px;font-size:22px">${GN[el]}</div><div class="a" style="left:${RX+176}px;top:258px;font-size:20px">${ELITE[el][1]}</div><div class="a" style="left:${RX+176}px;top:300px;width:130px;height:130px;background:url(${V('fin_'+el)}) center/contain no-repeat"></div>`;
  h+=`<div class="sect-t" style="left:${RX+48}px;top:566px;width:256px">效果</div>`;
  const ef=u.s.map((g,k)=>g&&[g,CARDS[g][k]]).filter(Boolean);
  h+=ef.length?ef.map(([g,c],k)=>`<div class="a" style="left:${RX+22}px;top:${612+k*46}px;width:310px;height:40px;background:url(${V('strip_'+g)}) 0 50%/420px 35px no-repeat"></div><div class="eff" style="left:${RX+60}px;top:${617+k*46}px;color:#efe6cc">${ico(c[1],24)} ${c[2]}</div>`).join(''):`<div class="a c gry" style="left:${RX}px;top:616px;width:354px">无赐福牌</div>`;
  $('#panel').innerHTML=h;
}
function cardTip(u,i,g){ const c=CARDS[g][i],w=whyCard(u,i,g),own=u.s[i]==g; let b=`<div class="grn">${ico(c[1],24)} ${c[2]}</div>`;
  if(!u.s[i]) b+=`<div>花费：${ico('res_'+g,g=='kho'?34:24,24)} ${cardCost(u)}</div>`; if(w&&!own) b+=`<div class="red">${w}</div>`;
  const n=u.s.filter(x=>x==g).length; return box(`<span class="${g}">${c[0]}</span>`,b,own?'已赐福':pure(u)&&(!lead(u)||lead(u)==g)?`集齐五张${GN[g]}赐福牌，蜕变为${ELITE[g][0]}（${n}/5）`:'') }
/* ---------- 演出 ---------- */
function floatAt(sel,t){ const e=$(sel); if(!e) return; const k=scale(),r=e.getBoundingClientRect(),d=document.createElement('div'); d.className='float'; d.textContent=t; d.style.left=(r.left-ox)/k+30+'px'; d.style.top=(r.bottom-oy)/k+4+'px'; $('#stage').appendChild(d); setTimeout(()=>d.remove(),1700) }
function ritual(c,g,again,gain){
  busy=true; const r=$('#ritual'); r.className=''; r.style.display='block';
  r.innerHTML=`<div class="shade"></div><div class="a" style="inset:0;background:url(${V('bg_vignette')}) 0 0/100% 100%"></div><div class="a spin" style="left:502px;top:62px;width:916px;height:916px;opacity:.55;${bg(V('ritual_circle'))}"></div><div class="a spin lit" style="left:502px;top:62px;width:916px;height:916px;${bg(V('ritual_light'))}"></div>
  <div class="a in1" style="left:710px;top:180px;width:500px;height:500px;background:url(${V('fin_'+g)}) center/contain no-repeat"></div><div class="a c in2" style="left:${960-355}px;top:700px;width:710px;height:76px;line-height:70px;font-size:36px;background:url(${V('red_banner_large')}) center/100% 100%">${c.n}${again?'改献于':'献予'}${GN[g]}</div>
  ${gain?`<div class="a c in2" style="left:660px;top:786px;width:600px;font-size:28px;line-height:40px">${ico('res_'+g,g=='kho'?54:40,38)} <span class="grn">+${gain}</span></div>`:''}`;
  const end=()=>{ if(!busy) return; busy=false; clearTimeout(ritual.t); r.classList.add('out'); setTimeout(()=>{r.style.display='none';r.innerHTML=''},400); drawCampaign(); const n=$('#cnt_'+g); n&&n.classList.add('pop'); next() };
  r.onclick=end; ritual.t=setTimeout(end,2300);
}
function next(){ const e=queue.shift(), p=$('#popup'); if(!e){p.style.display='none';p.innerHTML='';return}
  const u=e.g=='und',m=e.m,key=(u?'c':e.g)+m[0], X=530,Y=112,W=860,H=884;
  p.innerHTML=`<div class="shade" style="opacity:.55"></div><div class="a" style="left:${X}px;top:${Y}px;width:${W}px;height:${H}px"><div class="back" style="left:8px;top:8px;width:${W-16}px;height:${H-16}px;opacity:.97"></div><div class="smoke" style="left:8px;top:8px;width:${W-16}px;height:200px"></div><div class="nine" style="left:0;top:0;width:${W}px;height:${H}px;border-width:20px;border-image:url(${V('panel_back_frame')}) 20"></div>
   <div class="a c" style="left:158px;top:-24px;width:544px;height:59px;line-height:62px;font-size:25px;${bg(V('w3_panel_title'))}">${m[2]}</div>
   <div class="a" style="left:40px;top:62px;width:780px;height:439px;background:url(${I(u?'hall':m[4]?'pan_'+e.g:'ev_'+e.g)}) center/cover"></div>${u?GODS.map((g,i)=>`<div class="a" style="left:${74+i*180}px;top:190px;width:172px;height:172px;background:url(${V('fin_'+g)}) center/contain no-repeat"></div>`).join(''):''}<div class="nine" style="left:34px;top:56px;width:792px;height:451px;border-width:10px;border-image:url(${V('panel_metal_frame')}) 10"></div>
   <div class="nine redfr" style="left:34px;top:518px;width:792px;height:112px"></div><div class="a c" style="left:60px;top:556px;width:740px;font-size:21px;line-height:32px;color:#b9b09a">${TALE[key]}</div>
   <div class="nine redfr" style="left:34px;top:640px;width:792px;height:134px"></div><div class="a" style="left:52px;top:657px;width:100px;height:100px;${bg(V(u?'gift_und_'+m[1]:`gift_${e.g}_${m[1]}`))}"></div><div class="a" style="left:170px;top:${706-(m[3].split('\n').length+1)*15}px;font-size:21px;line-height:30px"><div class="${u?'ylw':e.g}">${u?'四神各':GN[e.g]+'：'}${m[0]}城</div>${lines(m[3])}</div>
   <div class="btn bl" id="evGo" data-act="evgo" data-t="${m[4]?'upgrade':'tenka'}" style="left:78px;top:796px">${m[4]?'查看部队':'查看屏风'}</div><div class="btn bl" id="evOk" data-act="evok" style="left:444px;top:796px">继续</div></div>`;
  p.style.display='block';
}
function ask(title,body,yes){ const d=$('#dialog'),W=560,H=272+(body.match(/<div/g)||[]).length*27,X=680,Y=Math.round(440-H/2); 
  d.innerHTML=`<div class="shade" style="opacity:.35"></div><div class="a" style="left:${X}px;top:${Y}px;width:${W}px;height:${H}px"><div class="back" style="left:8px;top:8px;width:${W-16}px;height:${H-16}px;opacity:.96"></div><div class="smoke" style="left:8px;top:8px;width:${W-16}px;height:180px"></div><div class="nine" style="left:0;top:0;width:${W}px;height:${H}px;border-width:20px;border-image:url(${V('panel_back_frame')}) 20"></div>
  <div class="a c" style="left:20px;top:40px;width:${W-40}px;font-size:25px;line-height:34px">${title}</div><img class="a" src="${V('separator_skull2')}" style="left:120px;top:84px"><div class="a c" style="left:20px;top:112px;width:${W-40}px;font-size:20px;line-height:29px">${body}</div>
  <div class="btn b63" id="yes" style="left:${W/2-92}px;top:${H-96}px"><i style="${bg(V('icon_check'))}"></i></div><div class="btn b63" id="no" style="left:${W/2+29}px;top:${H-96}px"><i style="${bg(V('icon_cross'))}"></i></div></div>`;
  d.style.display='block'; const off=()=>{d.style.display='none';d.innerHTML=''}; $('#no').onclick=off; $('#yes').onclick=()=>{off();yes()} }
/* ---------- 画面切换 ---------- */
function show(v){ S.view=v; tips.length>4000&&(tips=[]); const p=$('#panel'); if(v=='campaign'){ p.classList.remove('on'); p.innerHTML=''; drawCampaign() } else { p.classList.add('on'); v=='tenka'?drawTenka():drawUpgrade(!!S.unitList[S.unit].elite) }
  if(location.hash!='#'+v) history.replaceState(null,'','#'+v); $('#tip').style.display='none' }
const ACT={
  city:e=>{S.sel=e.dataset.id;drawCampaign()}, cyc:e=>{const L=S.city.filter(c=>c.x&&c.own),i=L.findIndex(c=>c.id==S.sel);S.sel=L[(i+ +e.dataset.d+L.length)%L.length].id;drawCampaign()},
  sac:e=>{const g=e.dataset.g,c=S.city.find(x=>x.id==S.sel),ag=!!c.g; ask(`将${c.n}${ag?'改献于':'献予'}<span class="${g}">${GN[g]}</span>？`,`${c.first?'<div class="gry">首次献祭奖励已领取</div>':`<div>立即获得：${ico('res_'+g,g=='kho'?36:26,26)} <span class="grn">+${firstOf(c)}</span></div>`}<div>每回合：${ico('res_'+g,g=='kho'?36:26,26)} <span class="grn">+${yieldOf(c)}</span></div><div>花费：${ico('icon_income',22)} ${price(g)}</div>`,()=>{const r=sacrifice(c.id,g); r&&ritual(c,g,ag,r.gain)})},
  open:()=>show('tenka'), close:()=>show('campaign'), tab:e=>show(e.dataset.t), end:endTurn,
  unit:e=>{S.unit=+e.dataset.i;S.unitList[S.unit].fresh=0;show('upgrade')},
  paste:e=>{ if(busy) return; const i=+e.dataset.slot,g=e.dataset.g,u=S.unitList[S.unit],r=paste(S.unit,i,g); if(!r) return; if(r=='elite') u.elite=null; drawUpgrade(false); $('#fl'+i).classList.add('on'); $('#pres_'+g).classList.add('pop'); if(r=='elite') transform(g,u) },
  evok:next, evgo:e=>{ const t=e.dataset.t; if(t=='upgrade') S.unit=S.unitList.length-1; show(t); next() },
  menu:()=>ask('重新开始？','',()=>{reset();show('campaign')}),
};
function transform(g,u){ busy=true; $$('.gift,.cost').forEach(x=>x.style.display='none'); const jx=PX+BW;
  setTimeout(()=>{ for(let i=0;i<5;i++){ $('#pf'+i).style.opacity=0; const q=$('#slot'+i),z=$('.sl',q); q.style.left=jx+i*JI+'px'; q.style.width=JI+'px'; q.style.height=JH+'px'; z.style.backgroundPosition=`${-i*JI}px 0`; z.style.backgroundSize=`${JW}px ${JH}px`; $$('.a',q).forEach(x=>x.style.display='none'); $('#fl'+i).classList.remove('on') } },650);
  setTimeout(()=>{ for(let i=0;i<5;i++) $('#fl'+i).classList.add('on') },1250);
  setTimeout(()=>{ busy=false; u.elite=g; if(S.view=='upgrade') drawUpgrade(true) },1900) }
/* ---------- 输入 ---------- */
let ox=0,oy=0; const scale=()=>Math.min(innerWidth/1920,innerHeight/1080);
function fit(){ const k=scale(); ox=(innerWidth-1920*k)/2; oy=(innerHeight-1080*k)/2; $('#stage').style.transform=`translate(${ox}px,${oy}px) scale(${k})` }
addEventListener('resize',fit);
$('#stage').addEventListener('click',e=>{ const t=e.target.closest('[data-act]'); if(!t||busy&&!t.closest('#ritual')) return; $('#tip').style.display='none'; $('#tip')._t=null; ACT[t.dataset.act](t) });
$('#stage').addEventListener('mousemove',e=>{ showTip(e);
  const q=e.target.closest?.('.gift'), k=q&&!S.unitList[S.unit].s[+q.dataset.slot]&&!S.unitList[S.unit].s.includes(RIVAL[q.dataset.g])?q.dataset.slot+q.dataset.g:null; if(k===preview) return; preview=k;
  $$('.pv').forEach(x=>x.style.opacity=0); if(k){ const s=$(`#slot${k[0]} .pv`); if(s){ s.style.backgroundImage=`url(${I('pan_'+k.slice(1))})`; s.style.opacity=.7 } }
  });
/* 指着献祭按钮时，顶栏先显示献祭后的计数 */
let pg=null; $('#stage').addEventListener('mouseover',e=>{ if(S.view!='campaign') return; const b=e.target.closest?.('[data-act="sac"]'), g=b?b.dataset.g:null; if(g===pg) return; pg=g; const c=S.city.find(x=>x.id==S.sel);
  GODS.forEach(x=>{ const t=$(`#cnt_${x} span`); if(!t) return; const d=!g?0:(x==g?1:0)-(c.g==x?1:0); t.textContent=cnt(x)+d; t.className=d>0?'grn':d<0?'red':'' }) });
addEventListener('keydown',e=>{ if(e.key!='Escape') return; if($('#dialog').style.display=='block') $('#no').click(); else if(S.view!='campaign') show('campaign') });
addEventListener('hashchange',()=>{ const v=location.hash.slice(1); if(['campaign','tenka','upgrade'].includes(v)&&v!=S.view) show(v) });
const TAGH=112, PLQ={w:1213,h:597,k:.27,y:36,x:[160,391,621,852]}, AUTH={kho:'auth_khorne_icon',tze:'auth_tzeentch_icon',nur:'auth_nurgle_icon',sla:'auth_slaanesh_icon'};
reset(); fit(); show(['tenka','upgrade'].includes(location.hash.slice(1))?location.hash.slice(1):'campaign');
