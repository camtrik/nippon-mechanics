'use strict';
const V='vanilla/ui/skins/', E=n=>`vanilla/ui/campaign ui/effect_bundles/${n}.png`;
const G={
 kho:{n:'恐虐',res:'首级',long:'khorne',au:'kho',rival:'sla',
  per:[['weapon_damage','近战威力',1],['armour_piercing','近战破甲伤害',1]],
  elite:'赤鬼众',ms:[
   ['招募 赤鬼众',['recruit','立即招募：赤鬼众 1 队，驻浮世']],
   ['斩首大太刀',['item_ability','获得专属武器：斩首大太刀'],['melee','近战攻击：+12（持有者）'],['armour_piercing','近战破甲伤害：+20%（持有者）']],
   ['血祭不止',['campaign_movement','战斗获胜后，军队恢复行动力：+30%'],['experience','部队经验获取：+25%（全派系）']]]},
 tze:{n:'奸奇',res:'鬼火',long:'tzeentch',au:'tzh',rival:'nur',
  per:[['ranged_damage','远程威力',1],['icon_stat_reload_time_force','装弹时间降低',1]],
  elite:'妖铳众',ms:[
   ['招募 妖铳众',['recruit','立即招募：妖铳众 1 队，驻浮世']],
   ['千目远镜',['item_ability','获得专属奇物：千目远镜'],['ranged_damage','射程：+15%（所属军队）'],['magic','魔法之风储备：+8（所属军队）']],
   ['雾中行军',['teleport','解锁行军姿态：雾渡（无视地形）'],['campaign_movement','战役移动范围：+10%（全派系）']]]},
 nur:{n:'纳垢',res:'疫酒',long:'nurgle',au:'nur',rival:'tze',
  per:[['health_character','生命值',1],['replenishment','补员速率',1]],
  elite:'疫力士',ms:[
   ['招募 疫力士',['recruit','立即招募：疫力士 1 队，驻浮世']],
   ['瘴疠马印',['item_ability','获得专属战旗：瘴疠马印'],['resistance_physical','物理抗性：+10%（持旗部队）'],['phase_witch_elf_poison','接触效果：中毒（持旗部队）']],
   ['腐土不退',['attrition','领地内敌军每回合损耗：+6%'],['resistance_ward_save','我军免疫一切损耗']]]},
 sla:{n:'色孽',res:'绮香',long:'slaanesh',au:'sla',rival:'kho',
  per:[['battle_movement','速度',1],['charge','冲锋加成',2]],
  elite:'绮罗骑',ms:[
   ['招募 绮罗骑',['recruit','立即招募：绮罗骑 1 队，驻浮世']],
   ['蛊惑香炉',['item_ability','获得专属奇物：蛊惑香炉'],['morale','敌军领导力：-6（所属军队附近）'],['battle_movement','速度：+8%（所属军队）']],
   ['不战而降',['morale','围城时，守军每回合叛逃：1 队'],['income','外交收入：+20%（全派系）']]]}};
const GK=['kho','tze','nur','sla'], DK=['kho','tze','nur','sla'], MS=[2,4,7];
const FOUR=[[1,'四神同席',['corruption_chaos','每座祭城每回合赐福资源：+1']],[3,'四方争宠',['settlement','每回合可献祭：2 城'],['unit_capacity','四神专属部队容量：各 +1']]];
for(const k of GK){const g=G[k];g.em=V+`warhammer3/great_game_ritual_anim/${k}_fin.png`;g.ic=V+`default/auth_${g.long}_icon.png`;g.at=E('attribute_mark_'+g.long);g.ri=`own/res_${k}.png`;
 g.mi=[`own/card_${k}.png`,`own/item_${k}.png`,`vanilla/ui/campaign ui/skills/campaign_${g.long}_points.png`];}
const SL=[['头兜',1236,262,1052,300],['面甲',704,352,896,352],['胴甲',640,500,784,474],['笼手',1336,640,1262,640],['佩楯',690,790,792,776]];
/* 赐福：神 × 部位 = [名, [图标, 效果]...] */
const BL={
 kho:[['断首前立',['melee','近战攻击：+8']],['怒鬼面',['attribute_causes_fear','特性：引发恐惧'],['morale','领导力：+6']],['铜鬼胴',['armour','护甲：+20']],['刽手笼手',['weapon_damage','武器威力：+15%']],['血裙佩楯',['charge','冲锋加成：+20%']]],
 tze:[['千目兜',['resistance_magic','法术抗性：+20%']],['诡鸟面',['magical_attacks','特性：魔法攻击'],['ammo','弹药：+20%']],['琉璃胴',['barrier','屏障：+800']],['变焰笼手',['ranged_damage','远程威力：+15%']],['雾步佩楯',['attribute_guerrilla_deploy','特性：前锋部署']]],
 nur:[['菌冠兜',['morale','领导力：+10']],['疫笑面',['phase_witch_elf_poison','接触效果：中毒']],['脓胴',['health_character','生命值：+15%']],['锈蚀笼手',['defence','近战防御：+8']],['腐草佩楯',['resistance_physical','物理抗性：+10%']]],
 sla:[['孔雀兜',['melee','近战攻击：+5'],['defence','近战防御：+5']],['绮笑面',['attribute_fatigue_immune','特性：完美活力']],['裸璎胴',['resistance_ward_save','守护抗性：+8%']],['绮丝笼手',['armour_piercing','近战破甲伤害：+18%']],['疾风佩楯',['battle_movement','速度：+15%']]]};
const EL={kho:['赤鬼众','重甲斩杀步兵','card_kho',['weapon_damage','特性：狂暴'],['armour_piercing','武器威力随交战递增']],
 tze:['妖铳众','破甲火枪步兵','card_tze',['barrier','自带屏障'],['magical_attacks','弹丸无视护盾']],
 nur:['疫力士','抗线巨汉步兵','card_nur',['phase_witch_elf_poison','攻击附带中毒'],['resistance_physical','特性：不破']],
 sla:['绮罗骑','高速破甲骑兵','card_sla',['charge','冲锋附带破甲'],['battle_movement','特性：急速撤离']],
 sla2:['绮罗浪人','高速决斗步兵','card_sla2',['melee','特性：先手反击'],['battle_movement','特性：急速撤离']]};
/* 城：x y 为 1920×1080 舞台坐标 */
const C0=()=>({
 ukiyo:{n:'浮世',x:1250,y:655,lv:5,cap:1,own:1,god:'kho'},
 tsuki:{n:'月落之塔',x:895,y:692,lv:3,own:1,god:'tze'},
 tatsu:{n:'立波',x:1378,y:474,lv:4,own:1},
 kyoto:{n:'天阳神宫',x:1080,y:400,lv:5,cap:1,foe:'白川 秀澄'},
 ume:{n:'梅原',x:492,y:682,lv:3,own:1,god:'kho'},
 taisha:{n:'大社',x:742,y:574,lv:4,cap:1,own:1,god:'nur'},
 tetsu:{n:'鉄守',x:586,y:498,lv:3,own:1},
 kaimon:{n:'海門',x:246,y:576,lv:3,own:1,god:'kho'},
 taka:{n:'高須',x:420,y:418,lv:2,own:1},
 koka:{n:'故隠里',x:846,y:366,lv:2,foe:'艾辛氏族'},
 fuka:{n:'深森',x:930,y:212,lv:3,foe:'诸藩大名'},
 maru:{n:'丸上',x:1252,y:226,lv:4,foe:'诸藩大名'},
 shuge:{n:'修気寺',x:470,y:236,lv:3,foe:'清宝天尊信徒'},
 sea:{n:'南皋',x:190,y:410,lv:3,own:1,sea:1}});
const U=(n,im,rk,b={},o={})=>({n,im,rk,b:Object.assign([null,null,null,null,null],b),...o});
const c=n=>`../shared/cards/${n}_0.png`;
const A0=()=>[{n:'久世 景隆的军队',u:[
  U('长枪武士',c('yari_samurai'),5,{0:'kho',1:'kho',2:'kho',4:'kho'}),
  U('铁炮武士',c('teppo_samurai'),4,{0:'tze',1:'tze',3:'tze'}),
  U('晓行众（太刀）',c('akatsuki_shu'),3,{0:'kho',3:'kho',2:'nur'}),
  U('长枪骑兵',c('yari_cavalry'),4,{},{cav:1}),
  U('赤鬼众','own/card_kho.png',6,['kho','kho','kho','kho','kho'],{el:'kho'}),
  U('长枪足轻',c('yari_ashigaru'),2),U('长枪足轻',c('yari_ashigaru'),1),
  U('弓足轻',c('bow_ashigaru'),2,{0:'tze'}),U('铁炮足轻',c('matchlock_ashigaru'),3),
  U('国崩巨鬼',c('kunikuzushi_oni'),3,{},{no:1})]},
 {n:'浮世守军',u:[U('长枪武士',c('yari_samurai'),2),U('弓足轻',c('bow_ashigaru'),1),U('长枪足轻',c('yari_ashigaru'),1),U('铁炮足轻',c('matchlock_ashigaru'),1)]}];
let S;const fresh=()=>({turn:23,gold:9200,rites:1,res:{kho:64,tze:22,nur:40,sla:0},done:{kho:1,tze:0,nur:0,sla:0},four:0,
 city:C0(),first:{},sel:'tatsu',god:null,army:A0(),ai:0,ui:0,slot:3,gu:null,pg:'tenka'});
const $=s=>document.querySelector(s);
const cnt=k=>Object.values(S.city).filter(x=>x.own&&x.god===k).length;
const low=()=>Math.min(...GK.map(cnt));
const yl=x=>x.lv*2+(low()>=1||S.four>=1?1:0);
const inc=k=>Object.values(S.city).filter(x=>x.own&&x.god===k).reduce((a,x)=>a+yl(x),0);
const income=()=>Object.values(S.city).filter(x=>x.own).reduce((a,x)=>a+Math.round(x.lv*160*(x.god?.7:1)),0);
const elites=k=>S.army.flatMap(a=>a.u).filter(u=>u.el&&u.el.slice(0,3)===k).length;
const capOf=k=>cnt(k)+(S.four>=2?1:0);
const maxRites=()=>S.four>=2?2:1;
const gcost=x=>x.lv*500;
const uc=(u,k)=>u.b.filter(b=>b===k).length;
const price=(u,k)=>10+5*uc(u,k);
const elK=(u,k)=>k==='sla'&&!u.cav?'sla2':k;
const fx=(a,cl='')=>`<div class="fxl ${cl}"><img src="${a[0]==='recruit'?V+'default/icon_recruit_without_border.png':a[0].includes('/')?a[0]:E(a[0])}" alt=""><span>${a[1]}</span></div>`;
const gk=k=>`<div class="gk" style="background-image:url('${V}default/auth_counter_frame_${G[k].au}.png');--ic:url('${G[k].ic}')"></div>`;
const T=(h,...l)=>esc(`<h5>${h}</h5>`+l.filter(Boolean).join('<br>'));
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const mask=u=>`-webkit-mask-image:url(${MK[u]});mask-image:url(${MK[u]})`;
const num=n=>`<img src="${V}default/settlement_silver_numeral_${n}.png" alt="${n}">`;

/* 只在内容变化时改 DOM，避免打断动画 */
function set(el,h){if(el._h!==h){el._h=h;el.innerHTML=h}}
function render(){
 $('#stage').dataset.pg=S.pg;
 $('#titletx').textContent=S.pg==='upgrade'?'兵种升级':'天下布武';
 document.querySelectorAll('#tabs .sq').forEach(b=>b.classList.toggle('on',b.dataset.v===S.pg));
 set($('#res'),GK.map(k=>`<div class="chip" data-tip="${T(G[k].res,`献给${G[k].n}的祭城产出，用来给部队加${G[k].n}赐福。`,`<span class='d'>下回合 +${inc(k)}</span>`)}"><img src="${G[k].ri}" alt="">${S.res[k]}<small class="${inc(k)?'':'z'}">(+${inc(k)})</small></div>`).join(''));
 if(S.pg==='tenka')tenka(); if(S.pg==='upgrade')upgrade(); if(S.pg==='hud')hud();
}
/* ---------- 天下布武 ---------- */
function initMap(){
 $('#map').innerHTML=Object.entries(C0()).map(([id])=>GK.map(k=>`<div class="rg" data-id="${id}" data-k="${k}" style="background-image:url('own/map_${k}.jpg');${mask('m_'+id)}"></div>`).join('')+`<div class="rg sel" data-id="${id}" data-k="sel" style="${mask('m_'+id)};display:none"></div>`).join('');
}
function regions(){
 const x=S.city[S.sel],pre=canOffer(x)===''?S.god:null;
 document.querySelectorAll('#map .rg').forEach(d=>{const q=S.city[d.dataset.id],k=d.dataset.k,s=d.dataset.id===S.sel;
  if(k==='sel'){d.style.display=s&&!q.god&&!pre?'':'none';return}
  d.classList.toggle('on',q.god===k);d.classList.toggle('pre',s&&!q.god&&pre===k)});
}
function canOffer(x){ // '' = 可献，否则写缺什么
 if(!x.own)return x.lost?'城已失守，夺回后献祭依旧有效':`由${x.foe}占据，占领后可献祭`;
 if(x.god)return `已献给${G[x.god].n}，不可更改`;
 return '';
}
function offerWhy(x){const a=canOffer(x);if(a)return a;if(!S.god)return '先在下方选一位邪神';
 if(S.rites<=0)return '本回合的献祭次数已用完';if(S.gold<gcost(x))return `金币不足，还差 ${gcost(x)-S.gold}`;return ''}
function tenka(){
 regions();
 set($('#cities'),Object.entries(S.city).map(([id,x])=>{const st=x.own?(x.god?'god':'mine'):'foe';
  const f=x.own?(x.god||'neu'):'foe';
  return `<div class="city ${st} ${id===S.sel?'s':''}" style="left:${x.x}px;top:${x.y}px"><div class="fl" style="background-image:url('own/flag_${f}.png')">${x.own?`<i style="background-image:url('${x.god?G[x.god].ic:V+'default/auth_undivided_icon.png'}')"></i>`:''}</div>
  <div class="nm">${x.sea?'外海 · ':''}${x.n}</div>
  <button data-act="city" data-v="${id}" data-tip="${T(x.n,x.own?(x.god?`献给${G[x.god].n}，每回合${G[x.god].res} +${yl(x)}`:'尚未献祭'):canOffer(x),x.sea?"<span class='d'>尼朋以外的城都从舰队这里选</span>":'')}"></button></div>`}).join(''));
 set($('#dock'),`<div class="slab"></div>`+DK.map((k,i)=>{const g=G[k],n=cnt(k),pv=S.god===k&&!canOffer(S.city[S.sel])?1:0;
  return `<div class="god ${S.god===k?'on':''}" data-act="god" data-v="${k}" style="left:${[84,386,892,1186][i]}px"><div class="bg" style="background-image:url('${V}default/warband_upgrades/background_images_${g.long}.png')"></div><div class="fr"></div>
  <div class="em" style="background-image:url('${g.em}')"></div><div class="ct">${n}</div><div class="gn">${g.n}${pv?`<em>+1</em>`:''}</div>
  <div class="ef" data-tip="${T(g.n+'的常驻加成','每有 1 座祭城：',...g.per.map(p=>`${p[1]} +${p[2]}%`),"<span class='d'>全派系部队生效，失城时回落</span>")}">${g.per.map(p=>fx([p[0],`${p[1]}：+${p[2]*(n+pv)}%`],pv?'pv':n?'':'z')).join('')}</div>
  <div class="tr"><div class="bar"><i style="width:${Math.min(100,barW(n))}%;filter:${{kho:'none',tze:'hue-rotate(225deg) brightness(1.7)',nur:'hue-rotate(80deg) brightness(1.3)',sla:'hue-rotate(300deg) brightness(1.5)'}[k]}"></i></div>${MS.map((m,j)=>{const ok=S.done[k]>j,nx=!ok&&n+pv>=m;
   return `<div class="nd ${ok?'ok':''} ${nx?'nx':''}" style="left:${[20,104,212][j]}px" data-tip="${T(g.ms[j][0],...g.ms[j].slice(1).map(a=>a[1]),ok?"<span class='d'>已领取，失城不收回</span>":`<span class='d'>${g.n}祭城达到 ${m} 座时领取</span>`)}"><i class="${j?'':'unit'}" style="background-image:url('${g.mi[j]}')"></i>${ok?'<s></s>':''}<u>${m}</u></div>`}).join('')}</div></div>`}).join('')
  +`<div id="four"><div class="st"></div><div class="tl">${GK.map(cnt).join(' : ')}</div>${FOUR.map((f,j)=>{const ok=S.four>j;return `<div class="nd ${ok?'ok':''} ${!ok&&S.god&&!canOffer(S.city[S.sel])&&Math.min(...GK.map(k=>cnt(k)+(k===S.god?1:0)))>=f[0]?'nx':''}" style="left:${[40,110][j]}px" data-tip="${T(f[1],...f.slice(2).map(a=>a[1]),ok?"<span class='d'>已领取，失城不收回</span>":`<span class='d'>四神祭城各达到 ${f[0]} 座时领取</span>`)}"><i style="inset:5px;background-image:url('${j?E('settlement'):E('corruption_chaos')}');background-size:26px"></i>${ok?'<s></s>':''}<u>各${f[0]}</u></div>`}).join('')}</div><div class="beam"></div>`);
 const x=S.city[S.sel],why=offerWhy(x),k=S.god,off=canOffer(x);
 const z=2.3,px=-(x.x*z-202)+'px',py=-((x.y+90)*z-120)+'px';
 const show=x.god||(!off&&k);
 let b='';
 if(x.own&&x.god){const g=G[x.god];b=`<div class="rt">已献给${g.n}</div>${fx([g.ri,`每回合${g.res}：+${yl(x)}`])}${fx([g.ic,`${g.n}计数：+1`])}<div class="rt">代价</div>${costs(x,x.god)}`}
 else if(!x.own)b=`<div class="rt">${x.lost?'失守':'敌境'}</div><p class="fxl n" style="justify-content:center;text-align:center">${off}</p>`;
 else if(!k)b=`<div class="rt">献祭</div><p class="fxl n" style="justify-content:center;text-align:center">在下方选一位邪神，将${x.n}献给祂</p>`;
 else{const g=G[k],n=cnt(k);const m=MS.findIndex((v,j)=>S.done[k]<=j&&n+1>=v);const fo=FOUR.findIndex((f,j)=>S.four<=j&&Math.min(...GK.map(q=>cnt(q)+(q===k?1:0)))>=f[0]);
  b=`<div class="rt">献给${g.n}</div>${fx([g.ri,x.paid?`立刻获得${g.res}：0（此城已领过）`:`立刻获得${g.res}：+${x.lv*10}`],x.paid?'n':'')}${fx([g.ri,`每回合${g.res}：+${x.lv*2+(S.four||fo===0||low()>=1?1:0)}`])}${g.per.map(p=>fx([p[0],`${p[1]}：+${p[2]}%（全派系）`])).join('')}${m>=0?fx([m?(m===1?g.mi[1]:g.mi[2]):'recruit',`里程碑：${g.ms[m][0]}`],'n'):''}${fo>=0?fx(['corruption_chaos',`里程碑：${FOUR[fo][1]}`],'n'):''}<div class="rt">代价</div>${costs(x,k)}`}
 set($('#sidein'),`<button class="ar" style="left:-2px" data-act="cyc" data-v="-1" data-tip="上一座城"></button><button class="ar r" style="left:373px" data-act="cyc" data-v="1" data-tip="下一座城"></button>
  <div class="hd">${num(x.lv)}<span>${x.n}</span></div><div class="sub">${x.sea?'外海':x.cap?'行省首府':'城镇'} · ${x.own?'久世 景隆':x.foe||'白川 秀澄'}</div>
  <div class="pic"><div style="transform:translate(${px},${py}) scale(${z});background-image:url('own/map_base.jpg')"></div>${show?`<div style="transform:translate(${px},${py}) scale(${z});background-image:url('own/map_${x.god||k}.jpg')"></div>`:''}<em></em></div>
  <div class="body">${b}</div>
  ${x.own&&!x.god?`<button class="sq go" data-act="offer" aria-disabled="${!!why}" data-tip="${why?T('不能献祭',`<span class='r'>${why}</span>`):T('献祭',`把${x.n}献给${G[k].n}。城仍归你，献祭不可更改。`)}"><b>献祭</b></button><div class="chip cost ${S.gold<gcost(x)?'no':''}"><img src="${V}default/icon_treasury.png" alt="">${gcost(x)}</div>`:''}
  <div class="foot">金币 <b>${S.gold}</b>（+${income()}）　本回合可献祭 <b>${S.rites}/${maxRites()}</b></div>`);
}
const costs=(x,k)=>fx(['income','该城收入：-30%'],'dn')+fx(['public_order','控制力：-4（本行省）'],'dn')+fx(['corruption_'+G[k].long,`${G[k].n}腐蚀：+3（本行省）`],'dn');
const barW=n=>{const p=[[0,0],[2,11],[4,49],[7,95]];for(let i=1;i<4;i++)if(n<=p[i][0]){const[a,b]=[p[i-1],p[i]];return b[1]===a[1]?a[1]:a[1]+(b[1]-a[1])*(n-a[0])/(b[0]-a[0])}return 100};
let busy=false;
function offer(){const x=S.city[S.sel],k=S.god;if(busy||offerWhy(x))return;busy=true;
 S.gold-=gcost(x);S.rites--;
 $('#fx').innerHTML=`<div class="star" style="left:${x.x}px;top:${x.y}px"><i class="c2"></i><i class="c1"></i><i class="em" style="background-image:url('${G[k].em}')"></i></div>`;
 setTimeout(()=>{x.god=k;if(!x.paid){S.res[k]+=x.lv*10;x.paid=1}S.god=null;render()},900);
 setTimeout(()=>{$('#fx').innerHTML='';busy=false;miles();render()},1900);render()}
const Q=[];
function miles(){
 for(const k of GK)while(S.done[k]<3&&cnt(k)>=MS[S.done[k]]){const j=S.done[k]++;const g=G[k];Q.push({k,t:g.ms[j][0],im:g.mi[j],unit:!j,l:g.ms[j].slice(1),s:`${g.n}祭城达到 ${MS[j]} 座`});
  if(!j){const e=EL[k];S.army[1].u.push(U(e[0],`own/${e[2]}.png`,3,[k,k,k,k,k],{el:k,cav:k==='sla'}))}}
 while(S.four<2&&low()>=FOUR[S.four][0]){const f=FOUR[S.four++];if(S.four===2)S.rites++;Q.push({t:f[1],im:'own/i_four.png',l:f.slice(2),s:`四神祭城各达到 ${f[0]} 座`})}
 pop()}
function pop(){const m=$('#modal');if(!Q.length){m.className='';m.innerHTML='';render();return}const q=Q[0];m.className='on';
 m.innerHTML=`<div class="sh"></div><div class="box"><div class="bk"></div><div class="sm" ${q.k?`style="background-image:url('${V}default/warband_upgrades/background_images_${G[q.k].long}.png')"`:''}></div><div class="fm"></div><div class="hd">${q.t}</div>
 <div class="sub" style="top:58px">${q.s}</div>${q.unit?`<div style="position:absolute;left:62px;top:98px;width:110px;height:238px;background:url('${q.im}') center/100% 100%"></div><div style="position:absolute;left:59px;top:95px;width:116px;height:244px;background:url('${V}default/unit_card_frame_plain.png') center/100% 100%"></div>`:`<div style="position:absolute;left:42px;top:140px;width:150px;height:150px;background:url('${q.im}') center/contain no-repeat"></div>`}
 <div style="position:absolute;left:214px;top:${q.l.length>1?160:190}px;width:350px">${q.l.map(a=>fx(a)).join('')}</div><button class="ib okb" data-act="ok"><i></i></button></div>`}
/* ---------- 兵种升级 ---------- */
function initArm(){
 $('#arm').innerHTML=SL.map((s,i)=>GK.map(k=>`<div class="pc" data-i="${i}" data-k="${k}" style="background-image:url('own/arm_${k}.jpg');${mask('am_'+i)}"></div>`).join('')+`<div class="pc hl" data-i="${i}" data-k="hl" style="${mask('am_'+i)};display:none"></div>`).join('');
}
const unit=()=>S.army[S.ai].u[S.ui];
let hov=null;
function pieces(){const u=unit(),pv=hov||S.gu;
 document.querySelectorAll('#arm .pc').forEach(d=>{const i=+d.dataset.i,k=d.dataset.k;
  if(k==='hl'){d.style.display=(!u.el&&!u.no&&i===S.slot&&!u.b[i]&&!pv)?'':'none';return}
  d.classList.toggle('on',u.b[i]===k);d.classList.toggle('pre',!u.b[i]&&i===S.slot&&pv===k&&!hard(u,k))})}
/* 与资源无关的硬性限制 */
function hard(u,k){if(u.no)return '非凡人之躯，不受赐福';if(u.el)return '已蜕变，赐福圆满';
 const r=G[k].rival;if(uc(u,r))return `与${G[r].n}赐福互斥`;
 if(uc(u,k)===4&&elites(k)>=capOf(k))return `容量已满 ${elites(k)}/${capOf(k)}，需再献一城给${G[k].n}`;return ''}
function why(u,k){if(!u.no&&!u.el&&u.b[S.slot])return '此处已有赐福，不可更换';const h=hard(u,k);if(h)return h;const p=price(u,k);if(S.res[k]<p)return `${G[k].res}不足，还差 ${p-S.res[k]}`;return ''}
function upgrade(){
 const a=S.army[S.ai],u=unit();pieces();
 set($('#slots'),SL.map((s,i)=>{const k=u.b[i],y=(s[2]+s[4])/2,dx=s[3]-s[1],dy=s[4]-s[2],L=Math.hypot(dx,dy);
  return `<div class="ln" style="left:${s[1]}px;top:${s[2]}px;width:${L}px;transform-origin:0 50%;transform:rotate(${Math.atan2(dy,dx)}rad)"></div><button class="slot ${k?'':'e'} ${i===S.slot&&!u.no?'s':''}" style="left:${s[1]}px;top:${s[2]}px" data-act="slot" data-v="${i}" data-tip="${k?T(BL[k][i][0],...BL[k][i].slice(1).map(q=>q[1])):T(s[0],'尚无赐福')}"><div class="disc" style="background-image:url('own/p_${k||'base'}_${i}.png')"></div><div class="ring"></div>${k?gk(k):''}<span>${s[0]}</span></button>`}).join(''));
 const n=u.b.filter(Boolean).length;
 set($('#army'),`<div class="uh"><button class="ar" style="left:14px" data-act="army" data-tip="上一支军队"></button>${a.n}<button class="ar r" style="right:14px" data-act="army" data-tip="下一支军队"></button></div><div class="pan" style="inset:20px 0 0 0"></div>
 <div class="cards">${a.u.slice(0,10).map((q,i)=>`<div class="uc ${i===S.ui?'s':''} ${q.no?'x':''} ${q.el?'el':''}" data-act="unit" data-v="${i}" data-tip="${T(q.n,q.no?"<span class='r'>非凡人之躯，不受赐福</span>":q.el?`${G[q.el.slice(0,3)].n}专属部队`:`赐福 ${q.b.filter(Boolean).length}/5`)}"><div class="im" style="background-image:url('${q.im}')"></div><div class="f"></div>${q.el?`<div class="f2" style="background-image:url('${V}default/warband_upgrades/unit_card_torn_active_${G[q.el.slice(0,3)].long}.png')"></div>`:''}<div class="pp">${q.no?'':q.b.map(k=>k?`<i style="background-image:url('${G[k].ic}')"></i>`:'<i class="o"></i>').join('')}</div></div>`).join('')}</div>
 <div class="det"><h3>${u.n}</h3><p>${u.no?'非凡人之躯，不受赐福':u.el?EL[u.el][1]:`赐福 ${n}/5`}</p>${u.b.flatMap((k,i)=>k?BL[k][i].slice(1).map(q=>fx(q)):[]).join('')}</div>`);
 set($('#sidein'),`<div class="hd">${SL[S.slot][0]} · 赐福</div><div class="sub" style="top:120px">${u.b[S.slot]?'此处已有赐福':'同神赐福越多，下一张越贵'}</div>
 <div style="position:absolute;left:0;top:160px;width:420px">${GK.map((k,i)=>{const g=G[k],bl=BL[k][S.slot],w=why(u,k),mine=u.b[S.slot]===k,h=hard(u,k),p=price(u,k),fin=uc(u,k)===4&&!w;
  return `<div class="row ${S.gu===k?'s':''} ${(w&&!mine)?'off':''}" style="top:${i*172}px" data-act="gu" data-v="${k}" data-hv="${k}"><div class="hv"></div><div class="ic"><div class="disc" style="background-image:url('own/p_${k}_${S.slot}.png')"></div><div class="ring"></div>${gk(k)}</div><h4>${bl[0]}</h4><div class="l">${bl.slice(1).map(q=>fx(q)).join('')}</div>
  ${mine?'<div class="st t">已赐福</div>':(h||u.b[S.slot])?`<div class="st">${h||'此处已有赐福'}</div>`:`<button class="sq" data-act="bless" data-v="${k}" aria-disabled="${!!w}" data-tip="${w?T('不能赐福',`<span class='r'>${w}</span>`):fin?T('赐福并蜕变',`集齐 5 张${g.n}赐福，部队蜕变为${EL[elK(u,k)][0]}。`):T('赐福','赐福不可卸下，也不可更换。')}"><b>${uc(u,k)===4?'赐福并蜕变':'赐福'}</b></button><div class="chip cost ${S.res[k]<p?'no':''}"><img src="${g.ri}" alt="">${p}</div>`}<div class="dv"></div></div>`}).join('')}</div>`);evo();
}
function evo(){const u=unit(),mx=!u.el&&u.b.every(Boolean);
 const best=hov||S.gu||GK.reduce((p,k)=>uc(u,k)>uc(u,p)?k:p,'kho');
 const ek=u.el||elK(u,best),e=EL[ek],bk=ek.slice(0,3),has=uc(u,bk)>0||u.el||hov||S.gu;
 set($('#evo'),`<div class="evo ${u.el?'':'no'}" data-tip="${T(e[0],e[1],e[3][1],e[4][1],`<span class='d'>集齐 5 张${G[bk].n}赐福时蜕变，保留等级与赐福。混搭不蜕变。</span>`,`<span class='d'>容量等于${G[bk].n}祭城数</span>`)}">${u.no?'':`<div class="im" style="background-image:url('own/${e[2]}.png')"></div><div class="f"></div><h4>${u.el?'':mx?'混搭圆满':'蜕变：'}${mx?'':e[0]}</h4><p>${mx?'不足 5 张同神赐福，不蜕变':e[1]}</p><div class="pp">${[0,1,2,3,4].map(i=>i<uc(u,bk)?`<i style="background-image:url('${G[bk].ic}')"></i>`:'<i class="o"></i>').join('')}</div><div class="l">${fx(['unit_capacity',`${G[bk].n}专属部队容量：${elites(bk)}/${capOf(bk)}`],elites(bk)>=capOf(bk)&&!u.el?'dn':'n')}${fx(e[3],'n')}</div>`}</div>`)}
function bless(k){const u=unit();if(busy||why(u,k))return;S.res[k]-=price(u,k);const i=S.slot;u.b[i]=k;S.gu=null;hov=null;
 const e=u.b.findIndex(q=>!q);if(uc(u,k)===5)return evolve(u,k);if(e>=0){}
 render();const d=document.querySelector(`#arm .pc[data-i="${i}"][data-k="${k}"]`);d.classList.add('flash');setTimeout(()=>{d.classList.remove('flash');if(e>=0&&S.slot===i&&unit()===u)S.slot=e;render()},950)}
function evolve(u,k){const old={n:u.n,im:u.im},ek=elK(u,k),e=EL[ek];u.el=ek;u.n=e[0];u.im=`own/${e[2]}.png`;render();
 const m=$('#modal');m.className='on ev';
 m.innerHTML=`<div class="evs" style="background-image:url('own/arm_${k}.jpg')"></div><div class="sh"></div><div class="evc"><div class="old" style="background-image:url('${old.im}')"></div><div class="arw"></div><div class="big" style="background-image:url('${u.im}')"></div><div class="bf"></div><div class="bm" style="background-image:url('${G[k].em}')"></div>
 <div class="tx"><h2>${e[0]}</h2><p>${old.n}蜕变 · ${e[1]}</p>${fx(e[3])}${fx(e[4])}${u.b.slice(0,5).flatMap((q,i)=>BL[q][i].slice(1)).map(q=>fx(q)).join('')}<div style="height:10px"></div>${fx(['unit_capacity',`${G[k].n}专属部队容量：${elites(k)}/${capOf(k)}`],'n')}</div><button class="ib okb" style="margin-left:-46px;bottom:-60px" data-act="ok2"><i></i></button></div>`}
/* ---------- 战役界面 ---------- */
function hud(){set($('#hudev'),GK.filter(k=>cnt(k)).map(k=>`<div><img src="${G[k].ri}" alt=""><span>${G[k].n}祭城 ${cnt(k)} 座<br>${G[k].res}：+${inc(k)}</span></div>`).join(''));set($('#hudbar'),`<div class="p1"></div><div class="p2"></div><div class="g" style="left:52px"><img src="${V}default/icon_treasury.png" alt="">${S.gold}<em>(+${income()})</em></div><div class="g" style="left:300px"><img src="${V}default/icon_hourglass.png" alt="" style="height:24px">第 ${S.turn} 回合</div>`
  +GK.map((k,i)=>`<div class="hc" style="left:${32+i*100}px" data-tip="${T(`${G[k].n}祭城 ${cnt(k)}`,...G[k].per.map(p=>`${p[1]}：+${p[2]*cnt(k)}%`),`${G[k].res}：${S.res[k]}（+${inc(k)}）`,S.done[k]<3?`<span class='d'>下一里程碑 ${MS[S.done[k]]}：${G[k].ms[S.done[k]][0]}</span>`:'')}"><div class="b" style="background-image:url('${V}default/auth_counter_frame_back_${G[k].au}.png')"></div><div class="o" style="background-image:url('${V}default/auth_counter_frame_${G[k].au}.png')"></div><div class="n">${cnt(k)}</div><div class="ii" style="background-image:url('${G[k].ic}')"></div>${i<3?'<div class="cc">:</div>':''}</div>`).join(''))}
/* ---------- 操作 ---------- */
const act={
 tab:v=>{location.hash=v},open:()=>{location.hash='tenka'},close:()=>{location.hash='hud'},
 city:v=>{S.sel=v},god:v=>{S.god=S.god===v?null:v},
 cyc:v=>{const o=Object.keys(S.city).filter(i=>S.city[i].own);let i=o.indexOf(S.sel);S.sel=o[(i+ +v+o.length)%o.length]},
 offer,ok:()=>{Q.shift();pop()},ok2:()=>{$('#modal').className='';$('#modal').innerHTML=''},
 unit:v=>{S.ui=+v;S.gu=null;const u=unit(),e=u.b.findIndex(q=>!q);if(e>=0)S.slot=e},
 slot:v=>{S.slot=+v;S.gu=null},gu:v=>{S.gu=S.gu===v?null:v},bless,
 army:()=>{S.ai=1-S.ai;act.unit(0)},
 turn:()=>{S.turn++;S.gold+=income();for(const k of GK)S.res[k]+=inc(k);S.rites=maxRites()},
 rich:()=>{for(const k of GK)S.res[k]+=50},
 take:()=>{const i=Object.keys(S.city).find(i=>S.city[i].lost)||Object.keys(S.city).reverse().find(i=>!S.city[i].own);if(!i)return;const x=S.city[i];x.own=1;delete x.lost;S.sel=i;miles()},
 lose:()=>{const o=Object.keys(S.city).filter(i=>S.city[i].own&&i!=='ukiyo');const i=S.city[S.sel].own&&S.sel!=='ukiyo'?S.sel:o[0];if(!i)return;S.city[i].own=0;S.city[i].lost=1;S.sel=i},
 reset:()=>{const p=S.pg;S=fresh();S.pg=p;$('#modal').className=''}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.getAttribute('aria-disabled')==='true')return;
 if(busy&&b.dataset.act!=='tab')return;act[b.dataset.act](b.dataset.v);render();$('#tip').style.display='none'});
document.addEventListener('mousemove',e=>{
 const h=S.pg==='upgrade'?e.target.closest?.('[data-hv]'):null,hk=h?h.dataset.hv:null;if(hk!==hov){hov=hk;if(S.pg==='upgrade'){pieces();evo()}}
 const t=e.target.closest?.('[data-tip]'),p=$('#tip');if(!t){p.style.display='none';return}
 const s=scale,r=$('#stage').getBoundingClientRect();if(p._t!==t.dataset.tip){p.innerHTML=p._t=t.dataset.tip}p.style.display='block';
 let x=(e.clientX-r.left)/s+22,y=(e.clientY-r.top)/s+18;x=Math.min(x,1920-p.offsetWidth-8);if(y+p.offsetHeight>1072)y=(e.clientY-r.top)/s-p.offsetHeight-12;p.style.left=x+'px';p.style.top=Math.max(4,y)+'px'});
let scale=1;
function fit(){const w=innerWidth,h=innerHeight;scale=(w===1920&&h===1080)?1:Math.min(w/1920,(h-36)/1080);$('#stage').style.transform=`scale(${scale})`;$('#fit').style.width=1920*scale+'px';$('#fit').style.height=1080*scale+'px'}
function route(){const h=location.hash.slice(1);S.pg=h==='upgrade'||h==='evolve'?'upgrade':h==='hud'?'hud':'tenka';$('#modal').className='';hov=null;
 if(h==='evolve'){S.ai=0;act.unit(0);render();bless('kho');return}
 if(S.pg==='tenka'&&!S.god&&!canOffer(S.city[S.sel])&&S.turn===23&&!S.seen){S.god='sla';S.seen=1}
 render()}
S=fresh();for(const i of Object.values(S.city))if(i.god)i.paid=1;const _f=fresh;act.reset=()=>{const p=S.pg;S=_f();for(const i of Object.values(S.city))if(i.god)i.paid=1;S.pg=p;Q.length=0;$('#modal').className='';$('#modal').innerHTML=''};
document.documentElement.style.setProperty('--circ',`url(${MK.circ})`);
initMap();initArm();addEventListener('resize',fit);addEventListener('hashchange',route);fit();route();
