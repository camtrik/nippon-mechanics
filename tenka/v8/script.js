'use strict';
// ───────── 数据 ─────────
const V3='vanilla/ui/skins/warhammer3/',VD='vanilla/ui/skins/default/',VG='vanilla/ui/skins/wh3_dae_main_dae_daemons/',FX='vanilla/ui/campaign ui/effect_bundles/';
const GODS=['k','t','n','s'];
const RIVAL={k:'s',s:'k',t:'n',n:'t'};
const G={
 k:{n:'恐虐',key:'khorne',elite:'ek',per:[['weapon_damage','近战威力',1,'%'],['armour_piercing','近战破甲伤害',1,'%']],
  ms:[{at:2,t:'招募：血狂武士',card:'ek',e:[['unit_capacity','立即招募 1 队血狂武士']]},
      {at:4,t:'千首旗',img:'item_k',e:[['item_ability','获得战旗：千首旗'],['weapon_damage','所属部队近战威力：+15%']]},
      {at:6,t:'血偿',ic:'bst_rampage',e:[['daemonic_gift','每次战斗胜利：恐虐恩宠 +2']]},
      {at:9,t:'颅座垂青',ic:'attribute_unbreakable',e:[['bst_rampage','近战步兵特性：狂怒'],['unit_capacity','血狂武士上限：+2']]}]},
 t:{n:'奸奇',key:'tzeentch',elite:'et',per:[['accuracy','远程伤害',1,'%'],['magic_campaign','魔法之风储备',1,'']],
  ms:[{at:2,t:'招募：妖火铁炮众',card:'et',e:[['unit_capacity','立即招募 1 队妖火铁炮众']]},
      {at:4,t:'百目镜',img:'item_t',e:[['item_ability','获得法器：百目镜'],['magic_campaign','持有者魔法之风储备：+8']]},
      {at:6,t:'诡约',ic:'treasury',e:[['treasury','献城花费：-25%']]},
      {at:9,t:'万变之眼',ic:'magical_attacks',e:[['magical_attacks','远程部队特性：魔法攻击'],['unit_capacity','妖火铁炮众上限：+2']]}]},
 n:{n:'纳垢',key:'nurgle',elite:'en',per:[['health_character','生命值',1,'%'],['replenishment','伤亡补充率',1,'%']],
  ms:[{at:2,t:'招募：腐身力士',card:'en',e:[['unit_capacity','立即招募 1 队腐身力士']]},
      {at:4,t:'腐莲念珠',img:'item_n',e:[['item_ability','获得护符：腐莲念珠'],['resistance_ward_save','持有者守护豁免：+12%']]},
      {at:6,t:'慈父之荫',ic:'public_order',e:[['public_order','已献城市公共秩序：+6']]},
      {at:9,t:'百疫同体',ic:'phase_witch_elf_poison',e:[['phase_witch_elf_poison','近战步兵攻击附带：毒素'],['unit_capacity','腐身力士上限：+2']]}]},
 s:{n:'色孽',key:'slaanesh',elite:'es',per:[['battle_movement','速度',1,'%'],['charge','冲锋加成',2,'%']],
  ms:[{at:2,t:'招募：魅影剑豪',card:'es',e:[['unit_capacity','立即招募 1 队魅影剑豪']]},
      {at:4,t:'绯牙',img:'item_s',e:[['item_ability','获得武器：绯牙'],['battle_movement','持有者速度：+20%']]},
      {at:6,t:'倾国',ic:'diplomacy',e:[['diplomacy','与所有派系的外交关系：+20']]},
      {at:9,t:'极乐疾行',ic:'attribute_guerrilla_deploy',e:[['attribute_guerrilla_deploy','骑兵与浪人特性：先锋部署'],['unit_capacity','魅影剑豪上限：+2']]}]}
};
// 四神同席：看四神里最低的那个数
const QUAD=[{at:1,t:'四神同席',ic:'chaos_gifts',e:[['chaos_gifts','每回合四神恩宠：各 +1']]},
            {at:2,t:'天魔醒刃',img:'item_u',e:[['item_ability','魔器「天魔」升阶'],['weapon_damage','派系领袖武器伤害：+20%']]},
            {at:3,t:'反客为主',ic:'daemonic_gift',e:[['daemonic_gift','所有赐福花费：-1']]}];
const PROV={1:'净土',2:'厚木州',3:'大現州',4:'幽林',5:'古弥島',6:'故廷州',7:'御神森',8:'暑沢沼',9:'嵐浜',10:'鳴海'};
// key:[名, 首府, 港, x, y, 归属]
const CITY={
 '1_1':['浮世',1,1],'1_2':['月落之塔',0,0],'2_1':['故隠里',1,0],'2_2':['鉄守',0,1],'2_3':['静川',0,0],'2_4':['谷矢城',0,0],
 '3_1':['高須',1,0],'3_2':['海門',0,0],'3_3':['梅原',0,0],'4_1':['深森',1,0],'4_2':['丸上',0,1],'5_1':['邪見',1,0],'5_2':['既知倶島',0,0],
 '5_3':['修気寺',0,0],'6_1':['天阳神宫',1,1],'6_2':['立波',0,1],'7_1':['御神木',1,0],'8_1':['足川',1,0],'8_2':['溺里',0,1],'9_1':['大社',1,0],'9_2':['風崖',0,0],'10_1':['小間',1,0]};
const OWNER={2:'骷髅氏族',3:'山陽氏',5:'清宝天尊信徒',6:'白川 秀澄',7:'奥本氏',8:'阳谋孙崽',9:'阳谋孙崽',10:'莉安拉斯家族'};
const CONQUEST=['6_1','8_2','7_1','2_1','2_3','8_1','9_2','2_4','2_2','9_1','5_3','5_1','5_2','10_1'];

const B={
 k1:['颅冢',2,[['weapon_damage','近战威力：+10%']]],
 k2:['饮血太刀',3,[['armour_piercing','近战破甲伤害：+20%']]],
 k3:['裂甲',2,[['melee','近战攻击：+10'],['armour','护甲：-10',-1]]],
 k4:['赤鬼面',3,[['attribute_causes_fear','造成恐惧'],['morale','领导力：+8']]],
 k5:['猛犬',4,[['charge','冲锋加成：+25%'],['vigour','活力消耗：-20%']]],
 t1:['妖火筒',2,[['accuracy','远程伤害：+12%']]],
 t2:['云中目',3,[['archer','射程：+10%'],['accuracy','精准度：+15']]],
 t3:['燃符',3,[['wh3_main_unit_contact_warpflame','攻击附带：亚空间烈焰']]],
 t4:['双首鸦',2,[['ammo','装填时间：-10%'],['armour','护甲：-10',-1]]],
 t5:['裂镜',4,[['barrier','护壁：生命值的 20%'],['magical_attacks','特性：魔法攻击']]],
 n1:['腐莲',2,[['health_character','生命值：+12%']]],
 n2:['锈钟',3,[['phase_witch_elf_poison','攻击附带：毒素']]],
 n3:['蟾酒',2,[['attribute_fatigue_immune','活力消耗：-30%'],['battle_movement','速度：-5%',-1]]],
 n4:['三瘤果',3,[['resistance_ward_save','守护豁免：+8%']]],
 n5:['缝皮',4,[['resistance_physical','物理抗性：+15%'],['replenishment','战斗中恢复生命']]],
 s1:['绢缠刃',2,[['melee','近战攻击：+10']]],
 s2:['苍驹',2,[['battle_movement','速度：+15%'],['armour','护甲：-10',-1]]],
 s3:['白般若',3,[['attribute_immune_to_psychology','免疫心理影响'],['morale','领导力：+6']]],
 s4:['紫烟炉',3,[['defence','近战防御：+12']]],
 s5:['棘爪牡丹',4,[['charge','冲锋加成：+30%'],['armour_piercing','近战破甲伤害：+15%']]]
};
const godOf=b=>b[0], ALL=g=>[1,2,3,4,5].map(i=>g+i);
const U={
 yari_samurai:['枪武士','k','近战步兵'], yari_ashigaru:['枪足轻','n','近战步兵'], matchlock_ashigaru:['铁炮足轻','t','远程步兵'], teppo_samurai:['铁炮武士','t','远程步兵'],
 bow_ashigaru:['弓足轻','t','远程步兵'], ronin:['浪人','s','近战步兵'], yari_cavalry:['枪骑兵','','近战骑兵'], rikishi:['力士','n','近战步兵'],
 ek:['血狂武士','k','恐虐专属部队',[['weapon_damage','近战威力：+30%'],['bst_rampage','特性：狂怒'],['attribute_causes_terror','造成惊骇'],['defence','近战防御：-10',-1]]],
 et:['妖火铁炮众','t','奸奇专属部队',[['accuracy','远程伤害：+30%'],['barrier','护壁：生命值的 35%'],['wh3_main_unit_contact_warpflame','攻击附带：亚空间烈焰']]],
 en:['腐身力士','n','纳垢专属部队',[['health_character','生命值：+40%'],['attribute_causes_fear','造成恐惧'],['phase_witch_elf_poison','攻击附带：毒素'],['battle_movement','速度：-10%',-1]]],
 es:['魅影剑豪','s','色孽专属部队',[['battle_movement','速度：+30%'],['armour_piercing','近战破甲伤害：+30%'],['attribute_guerrilla_deploy','特性：先锋部署']]]
};
const cardImg=u=>['ronin'].includes(u)?'../shared/cards/akatsuki_shu_0.png':u[0]==='e'&&u.length===2||u==='rikishi'?`own/card_${u}.png`:`../shared/cards/${u}_0.png`;

// ───────── 状态 ─────────
let S;
function reset(){
 S={turn:18,gold:7347,income:1313,own:['1_1','1_2','4_1','4_2','3_1','3_2','3_3','6_2'],ded:{'1_1':'k','1_2':'k','4_2':'t','3_3':'n'},everDed:{},order:['1_1','1_2','4_2','3_3'],
  fav:{k:6,t:5,n:4,s:0},got:{k:1,t:0,n:0,s:0},quad:0,
  army:[['yari_samurai',['k1','k3','k2','k4']],['ek',ALL('k')],['yari_samurai',[]],['yari_ashigaru',['n1','n2']],['yari_ashigaru',[]],['rikishi',['n1']],['matchlock_ashigaru',['t1','k3']],['matchlock_ashigaru',[]],['teppo_samurai',['t1']],['bow_ashigaru',[]],['ronin',[]],['yari_cavalry',[]]],
  sel:'3_1',god:null,unit:0,card:'k5',log:[['chaos_gifts','献城：梅原','纳垢'],['unit_capacity','恐虐里程碑','招募：血狂武士']]};
 S.order.forEach(c=>S.everDed[c]=1);
}
const cnt=g=>S.own.filter(c=>S.ded[c]===g).length, minAll=()=>Math.min(...GODS.map(cnt));
const provOf=c=>+c.split('_')[0], isCap=c=>CITY[c][1];
const provCities=p=>Object.keys(CITY).filter(c=>provOf(c)===p);
const provDone=(p,g,extra)=>provCities(p).every(c=>S.own.includes(c)&&(S.ded[c]===g||c===extra));
const yieldCity=c=>isCap(c)?2:1, gainCity=c=>isCap(c)?6:4;
function perTurn(g){let v=0;S.own.forEach(c=>{if(S.ded[c]===g)v+=yieldCity(c)});Object.keys(PROV).forEach(p=>{if(provDone(+p,g))v+=1});if(S.quad>=1)v+=1;return v}
const ritualCost=()=>{const n=S.own.filter(c=>S.ded[c]).length;return Math.round((600+200*n)*(S.got.t>=3?.75:1)/10)*10};
const price=b=>Math.max(1,B[b][1]-(S.quad>=3?1:0));
const capOf=g=>cnt(g)+(S.got[g]>=4?2:0), eliteCount=g=>S.army.filter(a=>a[0]===G[g].elite).length;

function ritualBlock(c,g){
 if(!c)return'先在屏风上选一座城';
 if(!S.own.includes(c))return`未占领：${CITY[c][0]}`;
 if(S.ded[c])return`已献给${G[S.ded[c]].n}`;
 if(!g)return'选择受祭的神';
 if(S.gold<ritualCost())return`金钱不足：还差 ${ritualCost()-S.gold}`;
 return'';
}
function blessBlock(u,b){
 const [id,bs]=S.army[u];
 if(bs.length>=5)return'赐福已满 5 张';
 if(!b)return'选择一张赐福牌';
 const g=godOf(b);
 if(bs.some(x=>godOf(x)===RIVAL[g]))return`已受${G[RIVAL[g]].n}赐福，与${G[g].n}互斥`;
 if(bs.includes(b))return'该赐福已在身';
 if(S.fav[g]<price(b))return`${G[g].n}恩宠不足：还差 ${price(b)-S.fav[g]}`;
 if(bs.length===4&&U[id][1]===g&&bs.every(x=>godOf(x)===g)&&eliteCount(g)>=capOf(g))return`${U[G[g].elite][0]}已达上限 ${eliteCount(g)}/${capOf(g)}，再献一城给${G[g].n}`;
 return'';
}
function checkMilestones(){
 const got=[];
 GODS.forEach(g=>{while(S.got[g]<4&&cnt(g)>=G[g].ms[S.got[g]].at){const m=G[g].ms[S.got[g]++];got.push([g,m]);if(m.card){S.army.splice(1,0,[m.card,ALL(g)]);if(S.army.length>16)S.army.pop();if(S.unit>=1)S.unit++}}});
 while(S.quad<3&&minAll()>=QUAD[S.quad].at)got.push(['u',QUAD[S.quad++]]);
 got.forEach(([g,m])=>S.log.unshift([m.ic||'unit_capacity',g==='u'?'四神同席':G[g].n+'里程碑',m.t]));
 return got;
}
function doRitual(){
 const c=S.sel,g=S.god;if(ritualBlock(c,g))return false;
 S.gold-=ritualCost();S.ded[c]=g;S.order=S.order.filter(x=>x!==c).concat(c);
 if(!S.everDed[c]){S.fav[g]+=gainCity(c);S.everDed[c]=1}
 S.log.unshift(['chaos_gifts','献城：'+CITY[c][0],G[g].n]);
 S.fresh=c;S.god=null;const got=checkMilestones();render();S.fresh=null;announce(got);return true;
}
function doBless(){
 const u=S.unit,b=S.card;if(blessBlock(u,b))return false;
 const g=godOf(b),a=S.army[u];S.fav[g]-=price(b);a[1]=a[1].concat(b);S.card=null;S.freshFold=a[1].length-1;
 let evo=null;
 if(a[1].length===5&&a[1].every(x=>godOf(x)===g)&&U[a[0]][1]===g){evo={from:a[0],to:G[g].elite,g};a[0]=G[g].elite;S.log.unshift(['unit_capacity','蜕变',U[evo.from][0]+' → '+U[evo.to][0]])}
 render(evo);S.freshFold=null;if(evo)evolve(evo);return true;
}
function endTurn(){S.turn++;S.gold+=S.income;GODS.forEach(g=>S.fav[g]+=perTurn(g));render();toast(`第 ${S.turn} 回合`,GODS.filter(g=>perTurn(g)).map(g=>[VG+`icon_dae_${G[g].key}_points.png`,`${G[g].n}恩宠：+${perTurn(g)}`]))}
function conquer(){const c=CONQUEST.find(x=>!S.own.includes(x));if(!c)return;S.own.push(c);S.sel=c;S.god=null;S.log.unshift(['campaign_movement','攻占：'+CITY[c][0],PROV[provOf(c)]]);render()}
function loseCity(){const c=[...S.order].reverse().find(x=>S.own.includes(x));if(!c)return;S.own=S.own.filter(x=>x!==c);delete S.ded[c];S.order=S.order.filter(x=>x!==c);S.sel=c;S.god=null;S.log.unshift(['public_order','失去：'+CITY[c][0],PROV[provOf(c)]]);CONQUEST.includes(c)||CONQUEST.unshift(c);render()}

// ───────── 界面 ─────────
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ico=(p)=>FX+p+'.png';
const line=([i,t,s])=>`<div class="fx ${s===-1?'neg':''}"><img src="${ico(i)}"><span>${t}</span></div>`;
const gi=(g,l)=>`${VG}icon_dae_${G[g].key}_points${l?'_large':''}.png`;
const tips={};let tipN=0;
const tip=h=>{const k='t'+(tipN++);tips[k]=h;return`data-tip="${k}"`};
const th=(t,sub)=>`<div class="tt">${t}</div>${sub?`<div class="ts">${sub}</div>`:''}`;

function render(evo){
 tipN=0;
 // 顶部计数与资源
 $$('.plate').forEach(p=>p.innerHTML=GODS.map((g,i)=>{const c=cnt(g),nx=G[g].ms[S.got[g]];return`<b class="p${i}" ${tip(th(G[g].n+'献城：'+c)+G[g].per.map(p=>line([p[0],`${p[1]}：+${c*p[2]}${p[3]}`])).join('')+(nx?`<div class="ts">${nx.at} 城：${nx.t}</div>`:''))}>${c}</b>`}).join(''));
 $('#quad').innerHTML=QUAD.map((m,i)=>node(m,S.quad>i,`四神各献 ${m.at} 城`,`${m.at}:${m.at}:${m.at}:${m.at}`)).join('');
 $('#res').innerHTML=`<div class="pill gold" ${tip(th('金钱')+line(['income',`每回合收入：+${S.income}`]))}><img src="${VD}icon_treasury.png"><span>${S.gold}</span></div>`+GODS.map(g=>`<div class="pill" ${tip(th(G[g].n+'恩宠','用于兵种赐福')+line(['chaos_gifts',`已献城市每回合产出：+${perTurn(g)}`]))}><img src="${gi(g)}"><span>${S.fav[g]} <i>(+${perTurn(g)})</i></span></div>`).join('');
 renderMap();renderAltar();renderUpgrade(evo);renderHud();
 $('#turn').textContent=`第 ${S.turn} 回合`;
}
function node(m,on,req,th2){return`<div class="node ${on?'on':''}" ${tip(th(m.t,(on?'已获得 · ':'')+req)+m.e.map(line).join(''))}><i class="${m.card?'cd':''}"><img src="${m.card?cardImg(m.card):m.img?`own/${m.img}.png`:ico(m.ic)}"></i><em>${th2}</em></div>`}

const blotOf=c=>Object.keys(CITY).indexOf(c)%4;
function renderMap(){
 const pv=S.sel&&S.god&&!S.ded[S.sel]&&S.own.includes(S.sel)?[[S.sel,S.god,1]]:[];
 $('#stains').innerHTML=S.order.map(c=>[c,S.ded[c]]).concat(S.order.map(c=>[c,S.ded[c],0,1])).concat(pv).map(([c,g,p,core])=>{const [x,y]=POS[c],r=core?(isCap(c)?110:92):isCap(c)?215:180, /* 第二遍补小块，免得后染的盖掉先染的城脚 */l=x-r-MAPX,t=y-r-MAPY;
  return`<div class="stain ${p?'pre':''} ${S.fresh===c?'fresh':''}" style="left:${l}px;top:${t}px;width:${2*r}px;height:${2*r}px;background-image:url(own/map_${g}.jpg);background-position:${-(l+MAPX)}px ${-(t+MAPY)}px;-webkit-mask-image:var(--blot${blotOf(c)});mask-image:var(--blot${blotOf(c)})"></div>`}).join('');
 $('#cities').innerHTML=Object.keys(CITY).map(c=>{const [x,y]=POS[c],o=S.own.includes(c),g=S.ded[c],cap=isCap(c),sel=S.sel===c;
  const t=th(CITY[c][0],PROV[provOf(c)]+(cap?' · 行省首府':''))+(o?(g?line(['chaos_gifts',`已献给${G[g].n}`])+line(['daemonic_gift',`${G[g].n}恩宠：每回合 +${yieldCity(c)}`]):line(['chaos_gifts',S.everDed[c]?'重新献城：不再发放首献恩宠':`献城立得恩宠：+${gainCity(c)}`])+line(['daemonic_gift',`献城后每回合恩宠：+${yieldCity(c)}`])):`<div class="ts">${OWNER[provOf(c)]||'他人'}占据</div>`)
   +(provCities(provOf(c)).length>1?`<div class="ts">${PROV[provOf(c)]}全州献给同一神：每回合恩宠 +1</div>`:'');
  return`<div class="city ${cap?'cap':''} ${o?'own':'foe'} ${g?'ded':''} ${sel?'sel':''}" data-c="${c}" style="left:${x}px;top:${y}px" ${tip(t)}><img class="cs" src="own/castle_${cap?'a':'b'}_${o&&g||'0'}.png"><span class="nm">${g?`<img src="${gi(g)}">`:''}${CITY[c][0]}</span></div>`}).join('');
 // 四神印：围在所选城四周
 const c=S.sel;let h='';
 if(c&&S.own.includes(c)&&!S.ded[c]){const [x,y]=POS[c];const A=[[-92,-6],[-38,-78],[38,-78],[92,-6]];
  h=GODS.map((g,i)=>`<button class="seal ${S.god===g?'on':''}" data-g="${g}" style="left:${x+A[i][0]}px;top:${y+A[i][1]}px" ${tip(godTip(c,g))}><img src="${gi(g,1)}"></button>`).join('')}
 $('#seals').innerHTML=h;
}
function gainLines(c,g){const n=cnt(g),L=[];
 G[g].per.forEach(p=>L.push([p[0],`${p[1]}：+${n*p[2]}${p[3]} → +${(n+1)*p[2]}${p[3]}`]));
 return L}
function favLine(c,g){return`<div class="fx"><img src="${gi(g)}"><span>${G[g].n}恩宠：${S.everDed[c]?'':`+${gainCity(c)}，`}每回合 +${yieldCity(c)+(provCities(provOf(c)).length>1&&provDone(provOf(c),g,c)?1:0)}</span></div>`}
function godTip(c,g){const nx=G[g].ms[S.got[g]];return th(`献给${G[g].n}`,CITY[c][0])+gainLines(c,g).map(line).join('')+favLine(c,g)+(nx&&cnt(g)+1>=nx.at?`<div class="ts">达成里程碑</div>`+nx.e.map(line).join(''):nx?`<div class="ts">再献 ${nx.at-cnt(g)} 城：${nx.t}</div>`:'')}

function renderAltar(){
 const pv=S.sel&&S.god?S.god:null;
 GODS.forEach(g=>{const c=cnt(g),up=pv===g;
  $('#al_'+g).innerHTML=`<div class="emb"><img src="${V3}great_game_ritual_anim/${G[g].key.slice(0,3)}_fin.png"></div><h3>${G[g].n}</h3><div class="num ${up?'up':''}">${up?c+1:c}</div>
   <div class="per">${G[g].per.map(p=>line([p[0],`${p[1]}：+${(up?c+1:c)*p[2]}${p[3]}`])).join('')}</div>
   <div class="track">${G[g].ms.map((m,i)=>node(m,S.got[g]>i,`${G[g].n}献城 ${m.at}`,m.at)).join('')}</div>`;
  $('#al_'+g).classList.toggle('up',up);
 });
 const c=S.sel,own=S.own.includes(c),d=S.ded[c],bl=ritualBlock(c,S.god);
 $('#act').innerHTML=c?`<h2>${CITY[c][0]}</h2><p class="sub">${PROV[provOf(c)]} · ${isCap(c)?'行省首府':'次级定居点'}</p><div class="ag">${!own?`<div class="mut">${OWNER[provOf(c)]||'他人'}占据</div>`:d?`<div class="fx"><img src="${gi(d)}"><span>已献给${G[d].n}，每回合恩宠 +${yieldCity(c)}</span></div>`:S.god?`<div class="fx big"><img src="${gi(S.god)}"><span>献给${G[S.god].n}：${cnt(S.god)} → ${cnt(S.god)+1}</span></div>`+favLine(c,S.god):'<div class="mut">选择受祭的神</div>'}</div>`:'<h2>天下布武</h2><div class="ag"><div class="mut">在屏风上选一座城</div></div>';
 const b=$('#ritual');b.classList.toggle('off',!!bl);b.innerHTML=`<span>献城</span>`;b.dataset.tip=addTip(bl?th('献城')+`<div class="bad">${bl}</div>`:th('献城')+gainLines(c,S.god).map(line).join('')+'<div class="ts">城市仍归你统治，不可改献他神</div>');
 $('#rcost').innerHTML=`<img src="${VD}icon_treasury.png"><span class="${S.gold<ritualCost()?'bad':''}">${ritualCost()}</span>`;
 $('#rcost').style.visibility=own&&!d&&c?'visible':'hidden';b.style.visibility=c&&own&&!d?'visible':'hidden';
}
const addTip=h=>{const k='t'+(tipN++);tips[k]=h;return k};

function renderUpgrade(evo){
 const [id,bs]=S.army[S.unit],u=U[id],el=id.length===2;
 // 屏风五扇
 const pg=S.card&&bs.length<5&&!blessBlock(S.unit,S.card)?S.card:null;
 $('#folds').innerHTML=[0,1,2,3,4].map(i=>{const b=bs[i]||(i===bs.length?pg:null),gh=!bs[i]&&b;const F=FOLD[i];
  return`<div class="fold ${gh?'gh':''} ${S.freshFold===i?'fresh':''} ${evo?'evo':''}" style="left:${F[0]}px;width:${F[1]}px;${b?`background-image:url(own/fold_${godOf(b)}.jpg);background-position:${-F[0]}px ${-FTOP}px`:''}"></div>`}).join('');
 $('#slots').innerHTML=[0,1,2,3,4].map(i=>{const b=bs[i]||(i===bs.length?pg:null),gh=!bs[i]&&b,F=FOLD[i];
  return`<div class="slot ${b?'':'emp'} ${gh?'gh':''} ${i===bs.length&&!b?'next':''}" style="left:${F[0]}px;width:${F[1]}px" ${b?tip(blessTip(b)):tip(th('空赐福位',`第 ${i+1} 张`))}><div class="hang">${b?`<img src="own/bless_${b}.png">`:''}</div>${b?`<div class="bn">${B[b][0]}</div><div class="bf">${B[b][2].map(line).join('')}</div>`:i===bs.length?'<div class="mut hint">选一张赐福牌</div>':''}</div>`}).join('');
 $('#fig').className='fig f_'+id;$('#fig').style.backgroundImage=`url(own/fig_${id}.png)`;
 // 名牌与蜕变
 const pth=u[1],n=bs.filter(b=>godOf(b)===pth).length,ez=pth?U[G[pth].elite]:null,dead=!pth||bs.some(b=>godOf(b)!==pth);
 $('#uname').innerHTML=`<h2>${u[0]}</h2>`;
 const t=el?th(u[0],u[2])+u[3].map(line).join(''):!pth?th('没有蜕变之路','骑兵可受赐福，但不会成为专属部队'):th(`蜕变：${ez[0]}`,dead?'已混入他神赐福，不会蜕变':`集齐 5 张${G[pth].n}赐福`)+`<img class="tcard" src="${cardImg(G[pth].elite)}">`+ez[3].map(line).join('')+`<div class="ts">保留赐福与经验等级 · 上限 ${eliteCount(pth)}/${capOf(pth)}（每献 1 城 +1）</div>`;
 $('#epath').innerHTML=el?`<div class="fx"><img src="${gi(pth)}"><span class="gold">${u[2]}</span></div>`:!pth?`<span class="mut">赐福 ${bs.length}/5 · 没有蜕变之路</span>`:`<span class="${dead?'mut':''}">${G[pth].n}赐福 <b>${n}/5</b></span><img class="ar" src="${VD}tooltip_arrow.png"><span class="${dead?'mut':'gold'}">${ez[0]}</span>`;
 $('#epath').dataset.tip=addTip(t);
 $('#ecard').innerHTML=el||!pth?'':`<img src="${cardImg(G[pth].elite)}"><i></i>`;$('#ecard').className=(el||!pth?'no ':'')+(dead?'dead':'')+` n${n}`;$('#ecard').dataset.tip=$('#epath').dataset.tip;
 // 四神牌池
 GODS.forEach(g=>{const lock=bs.some(b=>godOf(b)===RIVAL[g]);const P=$('#pool_'+g);P.classList.toggle('lock',lock);
  P.innerHTML=`<div class="ph"><img src="${gi(g,1)}"><h3>${G[g].n}</h3><div class="pill"><img src="${gi(g)}"><span>${S.fav[g]} <i>(+${perTurn(g)})</i></span></div></div><div class="pc">${ALL(g).map(b=>{const has=bs.includes(b),bl=blessBlock(S.unit,b),poor=S.fav[g]<price(b);
   return`<div class="bc ${has?'has':''} ${bl&&!has?'no':''} ${S.card===b?'sel':''}" data-b="${b}" ${tip(blessTip(b,has?'已在身':bl))}><img src="own/bless_${b}.png">${has?`<img class="ck" src="${V3}icon_check.png">`:''}<div class="co"><img src="${gi(g)}"><span class="${poor&&!has?'bad':''}">${price(b)}</span></div></div>`}).join('')}</div>${lock?`<div class="chain" ${tip(th(`${G[g].n}赐福`)+`<div class="bad">已受${G[RIVAL[g]].n}赐福，与${G[g].n}互斥</div>`)}></div>`:''}`});
 // 按钮
 const bl=blessBlock(S.unit,S.card),b=$('#bless');b.classList.toggle('off',!!bl);const will=!bl&&bs.length===4&&!dead&&godOf(S.card)===pth&&!el;
 b.innerHTML=`<span>${will?'赐福并蜕变':'赐福'}</span>`;b.dataset.tip=addTip(th(will?'蜕变：'+ez[0]:'赐福')+(bl?`<div class="bad">${bl}</div>`:B[S.card][2].map(line).join('')+(will?ez[3].map(line).join(''):'<div class="ts">赐福不可撤回</div>')));
 $('#bcost').innerHTML=S.card&&!el?`<img src="${gi(godOf(S.card))}"><span class="${S.fav[godOf(S.card)]<price(S.card)?'bad':''}">${price(S.card)}</span>`:'';$('#bcost').style.visibility=S.card&&!el?'visible':'hidden';b.style.visibility=el?'hidden':'visible';
 // 军团
 $('#army').innerHTML=S.army.map(([d,bb],i)=>`<div class="uc ${i===S.unit?'sel':''}" data-u="${i}" ${tip(th(U[d][0],U[d][2])+(d.length===2?U[d][3].map(line).join(''):bb.length?bb.flatMap(x=>B[x][2]).map(line).join(''):'<div class="ts">尚无赐福</div>'))}><div class="pips">${[0,1,2,3,4].map(k=>bb[k]?`<img src="${VG}dp_chaos_icons_${G[godOf(bb[k])].key}.png">`:'<img class="e" src="'+VG+'dp_chaos_icons_bg.png">').join('')}</div><img class="ci" src="${cardImg(d)}"><img class="cf" src="${VD}unit_card_frame_plain.png">${i===S.unit?`<img class="cf" src="${VD}unit_card_selected.png">`:''}</div>`).join('');
}
const blessTip=(b,bl)=>th(B[b][0],`${G[godOf(b)].n}赐福`)+B[b][2].map(line).join('')+(bl?`<div class="bad">${bl}</div>`:'');
function renderHud(){$('#hudgold').innerHTML=`<img src="${VD}icon_treasury.png"><span>${S.gold} <i>(+${S.income})</i></span>`;$('#events').innerHTML=S.log.slice(0,6).map(l=>`<div class="ev"><i><img src="${ico(l[0])}"></i><span>${l[1]}<br><b>${l[2]}</b></span></div>`).join('')}

// ───────── 弹出 ─────────
let toastT;
function toast(t,rows){const e=$('#toast');e.innerHTML=`<h2>${t}</h2>${rows.map(r=>`<div class="fx"><img src="${r[0]}"><span>${r[1]}</span></div>`).join('')}`;e.classList.remove('go');void e.offsetWidth;e.classList.add('go');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('go'),3600)}
function announce(got){if(got.length)toast(got.map(([g,m])=>(g==='u'?'':G[g].n+' · ')+m.t).join('　'),got.flatMap(([g,m])=>m.e.map(l=>[ico(l[0]),l[1]])))}
let evoT;
function evolve(e){const o=$('#evo');$('#evo .old').style.backgroundImage=`url(own/fig_${e.from}.png)`;$('#evo .old').className='fig old f_'+e.from;
 $('#evores').innerHTML=`<h2>蜕变：${U[e.to][0]}</h2>${U[e.to][3].map(line).join('')}`;
 o.classList.remove('go');$('#evores').classList.remove('go');void o.offsetWidth;o.classList.add('go');$('#evores').classList.add('go');$('#fig').classList.add('born');clearTimeout(evoT);evoT=setTimeout(()=>o.classList.remove('go'),2600)}
function closeEvo(){$('#evores').classList.remove('go')}

// ───────── 事件 ─────────
function go(v){document.body.dataset.v=v;$('#stage').className=v;closeEvo();hideTip();if(location.hash.slice(1)!==v)history.replaceState(null,'','#'+v)}
function hideTip(){$('#tip').style.display='none'}
document.addEventListener('mousemove',ev=>{const e=ev.target.closest&&ev.target.closest('[data-tip]'),T=$('#tip');if(!e||!tips[e.dataset.tip]){hideTip();return}
 if(T.dataset.k!==e.dataset.tip||T.style.display==='none'||T.dataset.h!==tips[e.dataset.tip]){T.innerHTML=tips[e.dataset.tip];T.dataset.k=e.dataset.tip;T.dataset.h=tips[e.dataset.tip];T.style.display='block'}
 const s=scale(),r=$('#stage').getBoundingClientRect(),x=(ev.clientX-r.left)/s,y=(ev.clientY-r.top)/s,w=T.offsetWidth,h=T.offsetHeight;T.style.left=Math.min(1910-w,x+24>1910-w?x-w-14:x+24)+'px';T.style.top=Math.max(6,Math.min(1072-h,y+18))+'px'});
document.addEventListener('click',ev=>{const q=s=>ev.target.closest(s);let e;
 if(e=q('[data-go]'))return go(e.dataset.go);
 if(e=q('.seal')){S.god=S.god===e.dataset.g?null:e.dataset.g;return render()}
 if(e=q('.city')){S.sel=e.dataset.c;S.god=null;return render()}
 if(e=q('.alt')){const g=e.dataset.g;if(S.sel&&S.own.includes(S.sel)&&!S.ded[S.sel]){S.god=g;render()}return}
 if(q('#ritual'))return doRitual();
 if(e=q('.uc')){closeEvo();S.unit=+e.dataset.u;if(S.card&&blessBlock(S.unit,S.card))S.card=null;return render()}
 if(e=q('.bc')){if(!e.classList.contains('has'))S.card=S.card===e.dataset.b?null:e.dataset.b;return render()}
 if(q('#bless'))return doBless();
 if(q('#d_turn')||q('#hudturn'))return endTurn();
 if(q('#d_city'))return conquer();
 if(q('#d_lose'))return loseCity();
 if(q('#d_reset')){reset();closeEvo();return render()}
});
const scale=()=>Math.min(innerWidth/1920,innerHeight/1080);
function fit(){const s=scale();$('#stage').style.transform=`translate(${(innerWidth-1920*s)/2}px,${(innerHeight-1080*s)/2}px) scale(${s})`}
addEventListener('resize',fit);addEventListener('hashchange',boot);
function boot(){const h=location.hash.slice(1);
 if(h==='evolve'){go('upgrade');S.unit=0;S.card='k5';doBless();history.replaceState(null,'','#evolve')}
 else go(['tenka','upgrade','hud'].includes(h)?h:'tenka')}
reset();fit();render();boot();
