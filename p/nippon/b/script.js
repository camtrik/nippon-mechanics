/* ---------- 数据 ---------- */
const E='../../shared/ui/campaign_ui/effect_bundles/',K='../../shared/ui/skins/default/',U='../../shared/ui/units/icons/',C='../../shared/cards/';
const TN=['小神','明神','大明神'];               // 神格由镇魂时的怨决定：1–3 / 4–7 / 8
const tier=r=>r>=8?2:r>=4?1:0;
// 每位亡魂：生前是谁、当日旧部、三档数值。g=镇守本省，s=请出去打仗
const SP={
 grimgor:{n:'格里姆格·铁皮',who:'兽人战将',lv:'传奇领主',start:3,place:'高须滩',foe:'铁皮小子',
  cards:['wh_main_grn_black_orc','wh_main_grn_orc_boyz_big_uns','wh_main_grn_trolls','wh_main_grn_boar_boyz','wh_main_grn_giant'],
  g:[['charge','守军冲锋加成：+$%',[10,15,25]],['experience','新募近战步兵等级：+$',[1,2,3]]],
  s:[['charge','全军冲锋加成：+$%',[10,15,25]],['attribute_causes_fear','全军可引发恐惧',0]]},
 delf:{n:'瓦拉克斯·夜鳞',who:'恐惧领主',lv:'24 级',start:2,place:'辰凑外海',foe:'瓦拉克斯的黑色方舟',
  cards:['wh2_main_def_black_ark_corsairs','wh2_main_def_black_ark_corsairs_handbows','wh2_main_def_black_guard','wh2_main_def_dark_riders'],
  g:[['income','港口收入产值：+$%',[10,20,30]],['attrition','外邦军队在本省遭受损耗',0]],
  s:[['morale','敌方领导力：-$',[4,6,8]],['armour_piercing','全军武器破甲杀伤：+$%',[5,10,15]]]},
 norse:{n:'哈尔瓦德·断角',who:'掠夺者氏族长',lv:'9 级',start:1,place:'梅原',foe:'断角部落',
  cards:['wh_dlc08_nor_marauder_berserkers','wh_dlc08_nor_marauder_champions','wh_dlc08_nor_ice_wolves','wh_dlc08_nor_ice_trolls'],
  g:[['melee','守军近战攻击：+$',[4,6,9]],['morale','守军免疫恐惧与惊骇',0]],
  s:[['melee','全军近战攻击：+$',[4,6,9]],['vigour','全军体力消耗：-$%',[15,25,40]]]},
 skaven:{n:'斯奎克·裂爪',who:'斯卡文军阀',lv:'17 级',start:2,place:'出木里',foe:'艾辛氏族',
  cards:['wh2_main_skv_inf_death_runners','wh2_main_skv_inf_gutter_runners','wh2_main_skv_inf_night_runners','wh2_main_skv_inf_clanrats'],
  g:[['icon_effects_ambush','伏击成功概率：+$%',[15,25,40]],['vision','敌方英雄在本省必被发现',0]],
  s:[['attribute_guerrilla_deploy','全军可先锋部署',0],['campaign_movement','全军移动速度：+$%',[5,8,12]]]},
 samurai:{n:'鹭沼 玄播',who:'武士大将 · 自家',lv:'6 级',start:1,place:'京都北野',foe:'',
  cards:['yari_samurai_0','teppo_samurai_0','yari_ashigaru_0','bow_ashigaru_0'],own:1,
  g:[['public_order','掌控力：+$',[4,6,8]],['replenishment','补员速率：+$%',[5,8,12]]],
  s:[['morale','全军领导力：+$',[6,9,12]],['character','同行领主永不溃逃',0]]},
 ogre:{n:'戈尔格·铁肚',who:'暴君',lv:'31 级',start:3,place:'神树原',foe:'铁肚部族',
  cards:['wh3_main_ogr_inf_ogres_0','wh3_main_ogr_inf_ironguts_0','wh3_main_ogr_inf_leadbelchers_0','wh3_main_ogr_inf_gnoblars_0'],
  g:[['growth','发展：+$',[20,30,50]],['siege_building_health','城墙与塔楼生命值：+$%',[15,25,40]]],
  s:[['weapon_damage','全军武器威力：+$%',[6,9,14]],['wallbreaker','破坏城门与城墙伤害：+$%',[25,40,60]]]},
 cathay:{n:'严朔',who:'经略使',lv:'19 级',start:2,place:'天阳参道',foe:'震旦东海水师',
  cards:['wh3_main_cth_inf_dragon_guard_0','wh3_main_cth_inf_jade_warriors_0','wh3_main_cth_inf_crane_gunners_0','wh3_main_cth_inf_jade_warrior_crossbowmen_0'],
  g:[['construction','建筑成本：-$%',[10,15,25]],['trade_agreement','贸易收入：+$%',[10,15,25]]],
  s:[['resistance_missile','全军远程抗性：$%',[8,12,20]],['ranged_damage','全军远程威力：+$%',[6,9,14]]]},
 helf:{n:'艾兰迪尔',who:'精灵王子',lv:'22 级',start:2,place:'白砂浜',foe:'旭日之塔守军',
  cards:['wh2_dlc15_hef_inf_silverin_guard','wh3_dlc27_hef_inf_ships_company','wh2_dlc10_hef_inf_shadow_warriors','wh2_dlc15_hef_inf_rangers'],
  g:[['vision','本省周边敌军全部可见',0],['resistance_magic','守军法术抗性：$%',[10,15,25]]],
  s:[['defence','全军近战防御：+$',[4,6,9]],['magic','魔法之风储备：+$',[6,10,15]]]}
};
const ORDER=['samurai','norse','skaven','grimgor','delf','cathay','helf','ogre'];
const ARMY=[['九重军','samurai_taisho_0'],['御影军','samurai_taisho_black_0'],['神乐军','cha_miko_0']];
// 八座社的龛口（面板坐标），按入座顺序
const NICHE=[[842, 447, 156, 141, 4], [1100, 447, 152, 141, 4], [1359, 447, 154, 141, 4], [1614, 447, 149, 141, 4], [842, 162, 159, 144, 4], [1099, 162, 154, 144, 4], [1356, 162, 156, 144, 4], [1613, 162, 154, 144, 4]];
const GPOS=[[6,205,282,415],[272,205,282,415],[178,88,230,338]],SOLO=[96,140,330,484];

/* ---------- 预设 ---------- */
// st: none 未死 | wild 作祟 | god 入社 | out 随军 | ret 归途
const P={
 early:{turn:9,sel:'norse',sp:{samurai:{st:'god',tier:0,seat:0},norse:{st:'wild',rage:2,land:1,army:0}}},
 mid:{turn:47,sel:'grimgor',sp:{samurai:{st:'god',tier:1,seat:0},norse:{st:'god',tier:0,seat:1},skaven:{st:'god',tier:1,seat:2},
   grimgor:{st:'wild',rage:5,land:1,army:0},delf:{st:'wild',rage:3,land:0},ogre:{st:'wild',rage:6,land:1}}},
 late:{turn:118,sel:'ogre',sp:{samurai:{st:'god',tier:1,seat:0},norse:{st:'god',tier:1,seat:1},skaven:{st:'god',tier:1,seat:2},grimgor:{st:'god',tier:2,seat:3},
   delf:{st:'god',tier:2,seat:4},cathay:{st:'god',tier:1,seat:5},helf:{st:'god',tier:0,seat:6},ogre:{st:'wild',rage:8,land:1,army:1}}}
};
let S,pick=0,note='';
function load(k){
 S=JSON.parse(JSON.stringify(P[k]));S.key=k;S.battle=null;S.fest=0;pick=0;note='';
 ORDER.forEach(o=>S.sp[o]=S.sp[o]||{st:'none'});draw();
}
const $=i=>document.getElementById(i),of=st=>ORDER.filter(k=>S.sp[k].st===st);
const fmt=(l,t)=>l[1].replace('$',l[2]?l[2][t]:'');
const seated=()=>of('god').length,festReady=()=>seated()===8&&!S.battle&&S.fest<=0;

/* ---------- 动作 ---------- */
const freeSeat=()=>[0,1,2,3,4,5,6,7].find(i=>!ORDER.some(k=>S.sp[k].seat===i));
const A={
 quell(k){S.battle={t:'quell',k};note=`${ARMY[S.sp[k].army][0]}在${SP[k].place}与亡魂开战`},
 call(k){S.battle={t:'call',k,army:pick};S.sp[k].st='out';note=`${SP[k].n}随${ARMY[pick][0]}出阵，社已空`},
 raze(k){const o=S.sp[k];S.sp[k]={st:'wild',rage:3,land:1};note=`社已撤，${SP[k].n}重回${SP[k].place}作祟`},
 fest(){S.battle={t:'fest',army:pick};ORDER.forEach(k=>S.sp[k].st='out');note=`御灵会：八位御灵随${ARMY[pick][0]}出阵`},
 win(){const b=S.battle;S.battle=null;
  if(b.t==='quell'){const o=S.sp[b.k],t=tier(o.rage);S.sp[b.k]={st:'god',tier:t,seat:freeSeat()};note=`镇魂得胜，${SP[b.k].n}入社，为${TN[t]}`}
  else{(b.t==='fest'?ORDER:[b.k]).forEach(k=>{S.sp[k].st='ret';S.sp[k].back=5});if(b.t==='fest')S.fest=20;note=b.t==='fest'?'大胜，八位御灵五回合后归社':`得胜，${SP[b.k].n}五回合后归社`}},
 lose(){const b=S.battle;S.battle=null;
  if(b.t==='quell'){const o=S.sp[b.k];o.rage=Math.min(8,o.rage+3);o.army=undefined;note=o.rage>=8?`镇魂战败，${SP[b.k].n}已化妖`:`镇魂战败，${SP[b.k].n}的怨 +3`}
  else{const ks=b.t==='fest'?[]:[b.k];ks.forEach(k=>S.sp[k]={st:'wild',rage:5,land:1});if(b.t==='fest'){ORDER.forEach(k=>{S.sp[k].st='ret';S.sp[k].back=5});S.fest=20;note='战败，八位御灵五回合后归社'}else note=`战败，${SP[b.k].n}怨恨复起，回到${SP[b.k].place}作祟`}},
 turn(){S.turn++;S.fest=Math.max(0,S.fest-1);ORDER.forEach(k=>{const o=S.sp[k];if(o.st==='wild')o.rage=Math.min(8,o.rage+1);if(o.st==='ret'&&--o.back<=0){o.st='god';delete o.back}});
  const h=of('wild').filter(k=>S.sp[k].rage===8);note=h.length?`${SP[h[0]].n}已化妖，率旧部攻打${S.sp[h[0]].land?'你':'敌人'}的城`:`第 ${S.turn} 回合`},
 kill(){const k=ORDER.find(k=>S.sp[k].st==='none');S.sp[k]={st:'wild',rage:SP[k].start,land:1,army:0};S.sel=k;note=`${SP[k].n}战死于${SP[k].place}，化作怨灵`},
 march(k){S.sp[k].army=0;note=`${ARMY[0][0]}抵达${SP[k].place}`},
 take(k){S.sp[k].land=1;note=`${SP[k].place}已归你，作祟的苦头也归你了`},
 lost(k){S.sp[k]={st:'wild',rage:5,land:0};note=`${SP[k].place}失守，社被毁，${SP[k].n}转去祸害新主人`}
};
function act(a,k){A[a](k);if(S.sel&&S.sp[S.sel].st==='none')S.sel=null;draw()}

/* ---------- 画面 ---------- */
const fx=(i,t,c='',n='')=>`<div class="fx ${c}"><img src="${E}${i}.webp"><div>${t}${n?` <span class="n">${n}</span>`:''}</div></div>`;
const obj=(ok,i,t,v)=>`<div class="obj ${ok?'done':''}"><div class="slot"><img src="${ok?K+'icon_check_green_22px.webp':i}"></div><div>${t}<span class="v">${v}</span></div></div>`;
const btn=(t,a,k,why,cls='')=>`<div class="btn ${cls} ${why?'off':''}" ${why?'':`onclick="act('${a}','${k||''}')"`} data-tip="${why||TIP[a]||''}">${t}</div>`;
const TIP={quell:'<b>镇魂</b>与亡魂和他当日的旧部再战一场。<br><em>得胜：在此立社，亡魂成神</em><br><i>战败：怨 +3</i>',
 call:'<b>请神出阵</b>下一场战斗中，此神与选定的军队并肩作战。<br><em>得胜：五回合后归社</em><br><i>战败：回到战死之地作祟，怨 5</i><br><i>离社期间，本省失去庇护</i>',
 raze:'<b>撤社</b>腾出一座社。<br><i>此神回到战死之地作祟，怨 3</i>',
 fest:'<b>御灵会</b>八位御灵同赴下一场战斗。<br><i>战后八社皆空，五回合后归社</i>'};

function draw(){
 const w=of('wild'),out=S.battle&&S.battle.t!=='quell'?of('out'):[];
 if(!S.sel||S.sp[S.sel].st==='none')S.sel=w[0]||of('god')[0]||null;
 $('inside').textContent=`八所御灵 ${seated()} / 8`;
 /* 怨灵 */
 $('ghosts').innerHTML=w.map((k,i)=>{const o=S.sp[k],p=w.length===1?SOLO:GPOS[i]||GPOS[2],sel=k===S.sel;
  return `<div class="ghost ${sel?'':'idle'} ${o.rage>=8?'r3':''}" style="left:${p[0]}px;top:${p[1]}px;width:${p[2]}px;height:${p[3]}px;z-index:${sel?5:3-i}" onclick="sel('${k}')">
  <img class="fig" src="own/g_${k}.webp"><div class="gl ${sel?'on2':''}" style="top:${i===2&&w.length>2?-26:p[3]-72}px"><b>${SP[k].n}</b><div class="rg ${o.rage>=8?'hot':''}"><img src="own/flame.webp">${o.rage} / 8</div>${S.battle&&S.battle.k===k?'<div class="st">镇魂战</div>':''}</div></div>`}).join('');
 /* 出阵的神站在鸟居下 */
 $('gate').innerHTML=out.map((k,i)=>{const f=out.length>1,W=f?250:290,x=f?20+i*222:478,y=f?(i%2?195:240):180;
  return `<div class="ghost" style="left:${x}px;top:${y}px;width:${W}px;height:${W*1.5}px;z-index:${f&&i%2?1:2}" onclick="sel('${k}')"><img class="fig" src="own/g_${k}.webp">${f?'':`<div class="gl" style="top:${W*1.5-60}px">${SP[k].n}<div class="st">随${ARMY[S.battle.army][0]}出阵</div></div>`}</div>`}).join('');
 /* 社 */
 $('shrines').className=S.battle&&S.battle.t==='fest'?'hush':'';
 $('shrines').innerHTML=NICHE.map((n,i)=>{const k=ORDER.find(k=>S.sp[k].seat===i),d=`left:${n[0]}px;top:${n[1]}px;width:${n[2]}px;height:${n[3]}px`;
  if(!k)return `<div class="sh" style="${d}" data-tip="<b>空社</b>镇服一位怨灵，他便在此入座。"></div>`;
  const o=S.sp[k],aw=o.st!=='god';
  return `<div class="sh on ${aw?'away':''} ${k===S.sel?'sel':''}" style="${d}" onclick="sel('${k}')"><img class="wp" src="own/w_${k}.webp"><div class="nm ${k===S.sel?'on2':''}" style="top:${n[3]+n[4]}px"><b>${SP[k].n}</b><small>${o.st==='ret'?`归途 ${o.back} 回合`:o.st==='out'?'出阵':TN[o.tier]}</small></div></div>`}).join('');
 board();demo();
 const f=$('fest'),why=S.battle?'战斗尚未结束':S.fest>0?`冷却：${S.fest} 回合`:seated()<8?`需八位御灵在社：${seated()} / 8`:'';
 f.className='btn '+(why?'off':'');f.textContent=S.fest>0?`御灵会（${S.fest}）`:'御灵会';f.dataset.tip=TIP.fest+(why?`<br><i>${why}</i>`:'');f.onclick=why?null:()=>act('fest');
 $('note').textContent=note;
}
function sel(k){S.sel=k;draw()}
function board(){
 const k=S.sel;['A','B','C','D'].forEach(c=>$('col'+c).innerHTML='');if(!k)return;
 const o=S.sp[k],p=SP[k],wild=o.st==='wild',t=wild?tier(o.rage):o.tier,hot=wild&&o.rage>=8;
 const own=wild?o.land:1;
 let a=`<div class="name">${p.n}</div><div class="sub">${p.who} · ${p.lv}<br><span class="m">${p.own?'战死':'被你斩'}于</span> ${p.place}</div>`;
 if(wild){
  a+=`<div class="meter">${[...Array(8)].map((_,i)=>`<div class="f ${i<o.rage?(hot?'hot':''):'no'}" style="left:${i*47}px"></div>`).join('')}
   <div class="t ${t===0?'now':''}" style="left:0;width:136px">小神</div><div class="t ${t===1?'now':''}" style="left:141px;width:183px">明神</div><div class="t ${t===2?'now':''}" style="left:314px;width:72px">大明神</div></div>
   <div class="state ${hot?'bad':''}">${hot?`已化妖，正在攻打${own?'你':'敌人'}的城`:`怨 ${o.rage} / 8，每回合 +1，${8-o.rage} 回合后化妖`}</div>`;
 }else a+=`<div class="state">${TN[t]} · ${o.st==='god'?`镇守${p.place}一省`:o.st==='out'?`随${ARMY[S.battle.army][0]}出阵`:`${o.back} 回合后归社`}</div><img class="rel ${o.st==='god'?'':'dim'}" src="own/w_${k}.webp">`;
 $('colA').innerHTML=a;
 if(wild){
  const c=own?'bad':'';
  $('colB').innerHTML=`<div class="hd">${own?'作祟':'祸害敌人'}</div>`+fx('public_order_outraged',`掌控力：-${o.rage*2}`,c)+fx('growth',`发展：-${o.rage*5}`,c)+(o.rage>=4?fx('attrition','驻留本省的军队遭受损耗',c):'')+
   `<div class="hd">镇魂条件</div>`+obj(own,E+'settlement.webp',`${p.place}归你所有`,own?'':`${p.foe||'敌人'}占据`)+obj(o.army!==undefined,E+'army.webp','领主率军抵达',o.army!==undefined?ARMY[o.army][0]:'0 / 1');
  const nx=t<2?t+1:null;
  const L=l=>fx(l[0],fmt(l,t),'',nx&&l[2]?`（${TN[nx]} ${/[+-]\$/.exec(l[1])?/[+-]/.exec(l[1])[0]:''}${l[2][nx]}${l[1].includes('%')?'%':''}）`:'');
  $('colC').innerHTML=`<div class="hd w">${TN[t]} · 镇守</div>`+p.g.map(L).join('')+fx('siege_defence',`守城战：${p.n}现身助战`)+`<div class="hd w">${TN[t]} · 出阵</div>`+p.s.map(L).join('')+fx('character',`${p.n}亲自上阵（${[20,30,40][t]} 级）`);
  const n=[8,14,20][t],in_=S.battle&&S.battle.k===k,why=in_?'镇魂战正在进行':S.battle?'战斗尚未结束':!own?`${p.place}不归你所有`:o.army===undefined?`没有领主在${p.place}`:'';
  $('colD').innerHTML=`<div class="lab">${p.own?'同死的旧部':'当日的旧部'} · ${n} 队</div><div class="cards">${p.cards.map(c=>`<div class="uc shade"><img src="${p.own?C:U}${c}.webp"></div>`).join('')}</div>
   <div class="lab" style="margin-top:8px">统兵：${o.army!==undefined?ARMY[o.army][0]:'无'}　<span class="rd">${hot?"败退：他继续攻城":"败退：怨 +3"}</span></div><div class="acts">${btn(in_?'镇魂战进行中':'镇魂','quell',k,why)}</div>`;
 }else{
  const off=o.st!=='god';
  $('colB').innerHTML=`<div class="hd">镇守本省</div>`+(off?`<div class="fx bad"><img src="${K}icon_hourglass.webp" style="object-fit:contain"><div>社空，庇护中断</div></div>`:p.g.map(l=>fx(l[0],fmt(l,t))).join('')+fx('siege_defence',`守城战：${p.n}现身助战`))+`<div class="hd">请神之后</div>`+fx('public_order_happy','得胜：五回合后归社','y')+fx('public_order_outraged',S.battle&&S.battle.t==='fest'?'战败：五回合后归社':'战败：化作怨灵，怨 5',S.battle&&S.battle.t==='fest'?'y':'bad')+(off?'':fx('siege_defence','离社期间，本省失去庇护','bad'));
  $('colC').innerHTML=`<div class="hd">随军出阵</div>`+p.s.map(l=>fx(l[0],fmt(l,t))).join('')+fx('character',`${p.n}亲自上阵（${[20,30,40][t]} 级）`)+(k==='grimgor'?fx('morale','对阵格里姆格本人时，全军领导力：+10','y'):'');
  const why=o.st==='ret'?`归途中，还需 ${o.back} 回合`:S.battle?(o.st==='out'?`已随${ARMY[S.battle.army][0]}出阵`:'战斗尚未结束'):'';
  $('colD').innerHTML=`<div class="cards">${ARMY.map((r,i)=>`<div class="army ${i===(S.battle&&S.battle.army!==undefined?S.battle.army:pick)?'sel':''}" onclick="pickA(${i})"><div class="c"><img src="${C}${r[1]}.webp"><div class="sl"></div></div><div class="an">${r[0]}</div></div>`).join('')}</div>
   <div class="acts">${btn('撤社','raze',k,why,'sm')}${btn('请神出阵','call',k,why,'main')}</div>`;
 }
}
function pickA(i){if(S.battle)return;pick=i;draw()}
function demo(){
 const k=S.sel,o=k&&S.sp[k],b=S.battle,d=[];const B=(t,a,x)=>d.push(`<div class="btn sm" onclick="act('${a}','${x||''}')">${t}</div>`);
 d.push('<span>演示</span>');
 if(b){B(b.t==='quell'?'镇魂战：得胜':'此战：得胜','win');B(b.t==='quell'?'镇魂战：败退':'此战：战败','lose')}
 else{
  B('过一回合','turn');
  if(of('none').length&&of('wild').length<3)B('斩下一名敌将','kill');
  if(o&&o.st==='wild'&&!o.land)B(`攻占${SP[k].place}`,'take',k);
  if(o&&o.st==='wild'&&o.land&&o.army===undefined)B(`军队抵达${SP[k].place}`,'march',k);
  if(o&&o.st==='god')B(`丢掉${SP[k].place}`,'lost',k);
 }
 d.push('<span>局面</span>');[['early','开局'],['mid','中期'],['late','后期']].forEach(([h,t])=>d.push(`<div class="btn sm ${S.key===h?'sel':''}" onclick="go('${h}')">${t}</div>`));
 $('demo').innerHTML=d.join('');
}
function go(h){if(location.hash==='#'+h)load(h);else location.hash=h}

/* ---------- 提示框、缩放、启动 ---------- */
$('help').dataset.tip='<b>御灵社</b>死在战场上的领主会化作怨灵，祸害占着那块地的人，不论那人是谁。<br>去镇魂、立社，他就成为你的守护神。';
addEventListener('mousemove',e=>{const n=e.target.closest&&e.target.closest('[data-tip]'),t=$('tip');if(!n||!n.dataset.tip){t.style.display='none';return}
 t.innerHTML=n.dataset.tip;t.style.display='block';const k=scale(),x=e.clientX/k,y=e.clientY/k,W=t.offsetWidth,H=t.offsetHeight;t.style.left=Math.min(x+18,1910-W)+'px';t.style.top=(y+18+H>1070?y-H-12:y+18)+'px'});
const scale=()=>Math.min(innerWidth/1920,innerHeight/1080);
function fit(){const k=scale();document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(k-1)>.001?`scale(${k})`:''}
function boot(){const h=location.hash.slice(1);load(P[h]?h:h==='festival'?'late':'mid');
 if(h==='quell')act('quell','grimgor');
 if(h==='out'){act('quell','grimgor');act('win');S.sel='grimgor';act('call','grimgor')}
 if(h==='god'){S.sel='skaven';draw()}
 if(h==='festival'){act('quell','ogre');act('win');act('fest')}
 if(h==='tip'){const b=document.querySelector('#colD .btn'),r=b.getBoundingClientRect();b.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,clientX:r.x+60,clientY:r.y-200}))}}
addEventListener('resize',fit);addEventListener('hashchange',boot);fit();boot();
