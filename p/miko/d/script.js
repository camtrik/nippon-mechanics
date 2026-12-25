// ---------- 数据 ----------
const FX='../../shared/ui/campaign_ui/effect_bundles/', SK='../../shared/ui/skins/default/';
const HOURGLASS=SK+'icon_hourglass.webp', BELL='own/ic_bell.webp', DEAD='own/ic_dead.webp', SHRINE='own/ic_shrine.webp', HOME='own/ic_home.webp';
const LIMIT=8, YOKAI_REST=5, BASE=5, PER=5;            // 离社满 8 回合作祟；妖怪散会后歇 5 回合；铃音每回合 基础 5 + 每座神在之省 5
// 神：home 是所镇守的省；妖怪没有 home。fx=[图标,文字,是否不利]；face=头像取景（占整图比例：中心 x、中心 y、宽）
const G={
 fox:{n:'灵狐',home:'大現州',fx:['income.webp','所有省份收入：+4%'],unit:['稻荷灵狐','inari_fox_0'],face:[0.76,0.57,0.42]},
 crow:{n:'神乌',home:'厚木州',fx:['campaign_movement.webp','战略地图移动距离：+5%（所有军团）'],unit:['御先烏','misaki_crow_0'],face:[0.26,0.25,0.44]},
 stag:{n:'白鹿',home:'净土',fx:['replenishment.webp','伤亡补充速率：+6%（所有军团）'],face:[0.27,0.52,0.42]},
 tree:{n:'木灵',home:'御神森',fx:['public_order.webp','治安：+2（所有省份）'],face:[0.43,0.28,0.42]},
 boar:{n:'山猪',home:'幽林',fx:['charge.webp','冲锋加成：+10%（所有军团）'],face:[0.22,0.42,0.46]},
 wolf:{n:'风狼',home:'嵐浜',fx:['battle_movement.webp','速度：+5%（所有军团）'],face:[0.24,0.42,0.42]},
 tortoise:{n:'岩龟',home:'古弥島',fx:['armour.webp','护甲：+8（所有军团）'],face:[0.19,0.55,0.42]},
 serpent:{n:'白蛇',home:'暑沢沼',fx:['magic_campaign.webp','魔法之风强度储量：+8（所有军团）'],face:[0.65,0.2,0.44]},
 dragon:{n:'海龙',home:'鳴海',fx:['admiral.webp','战略地图移动距离：在海上时 +20%'],face:[0.57,0.36,0.44]},
 kirin:{n:'麒麟',home:'故廷州',fx:['diplomacy.webp','与尼朋派系的外交关系：+30'],unit:['麒麟','kirin_0'],face:[0.17,0.3,0.42]},
 oni:{n:'大鬼',fx:['melee.webp','近战攻击：+4（所有军团）'],unit:['国崩巨鬼','kunikuzushi_oni_0'],face:[0.48,0.24,0.4]},
 cat:{n:'猫又',fx:['concealment.webp','伏击成功率：+10%'],face:[0.78,0.6,0.4]},
 lantern:{n:'付丧神',fx:['construction.webp','建造花费：-8%（所有建筑）'],face:[0.5,0.5,0.62]},
};
const ORDER=['crow','tree','boar','wolf','fox','stag','tortoise','serpent','dragon','kirin','oni','cat','lantern'];
const HALL=['丰穰殿','讨伐殿','幽明殿'];
const T={
 1:{n:'山麓',cost:30,delib:2,rest:4,seats:3,halls:[
  {per:['income.webp',v=>`所有省份收入：+${2*v}%`],dec:['五谷之议',[['treasury.webp','国库：+3000'],['growth.webp','增长：+30（所有省份），持续 5 回合']],5]},
  {per:['morale.webp',v=>`领导力：+${2*v}（所有军团）`],dec:['举兵之议',[['campaign_movement.webp','战略地图移动距离：+20%（所有军团），持续 5 回合']],5]},
  {per:['variable_upkeep.webp',v=>`维持费：-${4*v}%（神使与妖怪）`],dec:['夜行之议',[['army.webp','御子的军团获得 3 队妖怪部队']],0]}]},
 2:{n:'中腹',cost:60,delib:3,rest:6,seats:2,halls:[
  {per:['growth.webp',v=>`增长：+${15*v}（所有省份）`],dec:['结缘之议',[['diplomacy.webp','与尼朋派系的外交关系：+40，持续 10 回合']],10]},
  {per:['weapon_damage.webp',v=>`武器威力：+${5*v}%（所有军团）`],dec:['天罚之议',[['attrition.webp','尼朋境内敌军每回合损耗 10%，持续 4 回合']],4]},
  {per:['experience.webp',v=>`招募等级：+${v}（神使与妖怪）`],dec:['隐路之议',[['teleport.webp','御子的军团可在神在之省间传送，持续 6 回合']],6]}]},
 3:{n:'奥宫',cost:120,delib:4,rest:8,seats:1,halls:[
  {per:['income.webp',v=>`所有省份收入：+${12*v}%`],dec:['国见之议',[['construction.webp','建造花费：-40%（所有建筑），持续 8 回合']],8]},
  {per:['resistance_physical.webp',v=>`物理抗性：+${8*v}%（所有军团）`],dec:['征讨之议',[['weapon_damage.webp','武器威力：+20%（所有军团），持续 8 回合']],8]},
  {per:['unit_capacity.webp',v=>`招募容量：+${2*v}（神使与妖怪）`],dec:['渡海之议',[['admiral.webp','所有军团免疫海上损耗，持续 10 回合'],['army.webp','神使可在尼朋之外招募，持续 10 回合']],10]}]},
};
// 每层座位在殿内的位置 [left, bottom 相对殿顶的 y, 宽]
const SEATPOS={1:[[0,478,150],[178,614,150],[0,750,150]],2:[[0,524,200],[128,752,200]],3:[[28,742,274]]};
const HX=[385,730,1075];
// ---------- 三个预设 ----------
const P={
 early:{turn:4,bells:45,own:['厚木州','御神森'],done:{1:0,2:0,3:0},tier:1,
  seat:{'1-2-0':['cat',1]},delib:{},rest:{},bless:{},dec:[],sel:'oni',at:'1-2-1'},
 mid:{turn:38,bells:84,own:['厚木州','御神森','幽林','嵐浜','大現州'],done:{1:4,2:1,3:0},tier:2,
  seat:{'2-0-0':['fox',3],'2-1-0':['boar',6],'2-1-1':['wolf',4],'1-2-0':['oni',2],'1-2-1':['cat',1]},delib:{'2-1':0},rest:{'1-0':2},bless:{tree:[2,1]},dec:[['五谷之议',2,['growth.webp','增长：+30（所有省份）']]],sel:'crow',at:'2-0-1'},
 late:{turn:92,bells:168,own:Object.values(G).map(g=>g.home).filter(Boolean),done:{1:9,2:5,3:1},tier:3,
  seat:{'3-0-0':['kirin',3],'2-0-0':['fox',4],'2-2-0':['serpent',5],'2-2-1':['tree',2],'1-1-0':['tortoise',9],'1-1-1':['crow',3],'1-2-0':['cat',2]},delib:{'3-0':1,'2-2':1},rest:{'3-1':3},bless:{stag:[4,1]},dec:[['征讨之议',3,['weapon_damage.webp','武器威力：+20%（所有军团）']]],sel:'dragon',at:'3-2-0'},
};
// ---------- 状态 ----------
let S,tab='gods';
const $=s=>document.querySelector(s), key=(t,h,s)=>`${t}-${h}${s===undefined?'':'-'+s}`;
function load(n){S=JSON.parse(JSON.stringify(P[n]));tab='gods';closeConfirm();$('#mountain').classList.add('now');render();requestAnimationFrame(()=>requestAnimationFrame(()=>$('#mountain').classList.remove('now')))}
const where=g=>Object.keys(S.seat).find(k=>S.seat[k][0]===g);
const awayGods=()=>Object.values(S.seat).filter(([g])=>G[g].home);
const present=()=>S.own.length-awayGods().length;
const income=()=>BASE+PER*present();
const inHall=(t,h)=>[...Array(T[t].seats).keys()].map(i=>S.seat[key(t,h,i)]).filter(Boolean);
function reqs(t){return t===1?[]:t===2?[['山麓决议',S.done[1],2,'own/ic_mirror.webp'],['控制省份',S.own.length,4,SHRINE]]:[['中腹决议',S.done[2],2,'own/ic_mirror.webp'],['收复故廷州（京都）',S.own.includes('故廷州')?1:0,1,SHRINE]]}
const open=t=>reqs(t).every(r=>r[1]>=r[2]);
function status(g){const k=where(g);if(k)return'seat';if(G[g].home&&!S.own.includes(G[g].home))return'locked';if(S.bless[g])return'bless';return'home'}
const left=n=>LIMIT-n;   // 距作祟
// 默认挑最接近坐满的殿
function firstSeat(t){if(!open(t))return null;const hs=[0,1,2].filter(h=>!S.rest[key(t,h)]&&inHall(t,h).length<T[t].seats).sort((a,b)=>inHall(t,b).length-inHall(t,a).length||a-b);if(!hs.length)return null;for(let i=0;;i++)if(!S.seat[key(t,hs[0],i)])return key(t,hs[0],i)}
function pickSeat(){if(S.sel&&status(S.sel)==='home'){if(!S.at||S.at[0]!=S.tier||S.seat[S.at]||S.rest[S.at.slice(0,3)])S.at=firstSeat(S.tier)}else if(S.sel&&status(S.sel)==='seat')S.at=where(S.sel);else S.at=null}
// 能不能请：返回缺什么
function blockInvite(){const g=S.sel,st=status(g);if(st==='locked')return`收复${G[g].home}后可邀`;if(st==='bless')return`${S.bless[g][0]} 回合后可再邀`;
 if(!open(S.tier))return`${T[S.tier].n}尚未开启`;if(!S.at)return`${T[S.tier].n}没有空席`;const c=T[S.tier].cost;if(S.bells<c)return`铃音不足：${S.bells} / ${c}`;return null}
// ---------- 操作 ----------
function invite(){if(blockInvite())return;const[t,h]=S.at.split('-').map(Number);S.bells-=T[t].cost;S.seat[S.at]=[S.sel,0];if(inHall(t,h).length===T[t].seats)S.delib[key(t,h)]=T[t].delib;render()}
function recall(){const k=where(S.sel),[t,h]=k.split('-');delete S.seat[k];delete S.delib[key(t,h)];S.bless[S.sel]=[2,0];render()}   // 中途送归：没有神归，歇 2 回合
function decide(t,h){const d=T[t].halls[h].dec;for(let s=0;s<T[t].seats;s++){const k=key(t,h,s),[g,n]=S.seat[k];delete S.seat[k];S.bless[g]=G[g].home?[Math.max(1,Math.min(n,LIMIT)),1]:[YOKAI_REST,0]}
 delete S.delib[key(t,h)];S.rest[key(t,h)]=T[t].rest;S.done[t]++;d[1].forEach(x=>{const m=x[1].match(/，持续 (\d+) 回合/);S.dec.push([d[0],m?+m[1]:0,[x[0],x[1].replace(/，持续.*/,'')]])});tab='fx';closeConfirm();render()}
function endTurn(){S.turn++;S.bells+=income();for(const k in S.seat)S.seat[k][1]++;for(const k in S.delib)if(S.delib[k]>0)S.delib[k]--;
 for(const k in S.rest)if(--S.rest[k]<=0)delete S.rest[k];for(const k in S.bless)if(--S.bless[k][0]<=0)delete S.bless[k];S.dec=S.dec.map(d=>[d[0],d[1]-1,d[2]]).filter(d=>d[1]>0);render()}
// ---------- 画 ----------
const nb=x=>x.replace(/（[^）<]*）(，)?|持续 \d+ 回合/g,m=>`<span class="nb">${m}</span>`);
const row=(ic,tx,c='')=>`<div class="fx ${c}"><img src="${ic.includes('/')?ic:FX+ic}"><span class="tx">${nb(tx)}</span></div>`;
// 同名效果合并：文字里唯一的带符号数字相加
function merge(list){const M=new Map;for(const[ic,tx]of list){const m=tx.match(/[+-]\d+/),k=tx.replace(/[+-]\d+/,'#'),o=M.get(k)||{ic,v:0};o.v+=+m[0];M.set(k,o)}
 return[...M].filter(([,o])=>o.v).map(([k,o])=>{const good=(o.v>0)!==/^(维持费|建造花费)/.test(k);return row(o.ic,k.replace('#',(o.v>0?'+':'')+o.v),good?'':'bad')}).join('')}
function face(g){const[x,y,w]=G[g].face,r=G[g].r||1,W=58/w,H=W/r;return`background-image:url(own/g_${g}.webp);background-size:${W}px ${H}px;background-position:${Math.min(0,Math.max(58-W,29-x*W))}px ${Math.min(0,Math.max(78-H,39-y*H))}px`}
function turnsTag(g,n,extra=''){if(!G[g].home)return'';const l=left(n);return l>0?`<span class="tag ${l<=2?'bad':''}" ${extra}><img src="${HOURGLASS}">${l}</span>`:`<span class="tag bad" ${extra}><img src="${DEAD}">作祟</span>`}
function render(){pickSeat();const t=S.tier,L=T[t],op=open(t);
 $('#mountain').style.transform=`translateY(${-(3-t)*1010}px)`;[1,2,3].forEach(i=>$('#sc'+i).classList.toggle('locked',!open(i)));
 $('#res-n').innerHTML=`${S.bells} <span class="g">(+${income()})</span>`;$('#tier-name').textContent=L.n;
 $('#tier-req').innerHTML=op?'':reqs(t).map(r=>`<span class="${r[1]>=r[2]?'g':''}"><img src="${r[1]>=r[2]?SK+'icon_check_green_22px.webp':r[3]}">${r[0]} <em class="${r[1]>=r[2]?'g':'y'}">${Math.min(r[1],r[2])} / ${r[2]}</em></span>`).join('');
 // 左侧导航
 let y=92;$('#nav').innerHTML=[3,2,1].map(i=>{const h=[0,214,188,156][i],n=T[i].seats,o=open(i);let s=`<div class="nv ${i===t?'on':''} ${o?'':'locked'}" data-tier="${i}" data-tip="tier" style="top:${y}px;height:${h}px"><b style="top:34px">${T[i].n}</b>`;
  if(!o)s+=`<i class="lk" style="top:${(h+44)/2-8}px"></i>`;else for(let a=0;a<3;a++)for(let b=0;b<n;b++)s+=`<i class="pip ${S.seat[key(i,a,b)]?'f':''}" style="left:${18+a*23}px;top:${66+b*24}px"></i>`;y+=h+6;return s+'</div>'}).join('');
 // 三殿
 $('#halls').innerHTML=L.halls.map((H,h)=>{const hk=key(t,h),c=inHall(t,h).length,rest=S.rest[hk],full=c===L.seats,dl=S.delib[hk];
  let s=`<div class="hall ${rest?'rest':''}" style="left:${HX[h]}px"><div class="hdbg"></div><div class="plate" data-tip="hall" data-h="${h}"><b>${HALL[h]}</b></div>
  <div class="seatfx fx ${c?'':'dim'}" data-tip="hall" data-h="${h}"><img src="${FX+H.per[0]}"><span class="tx">${H.per[1](c||1)}</span></div><div class="rule"></div><div class="cnt">${c}/${L.seats}</div>`;
  SEATPOS[t].forEach(([x,b,w],i)=>{const k=key(t,h,i),o=S.seat[k],gh=!o&&S.at===k&&S.sel&&status(S.sel)==='home',g=o?o[0]:gh?S.sel:null,on=S.at===k,TH=w*1.2;
   s+=`<div class="seat ${o?'lit':''} ${gh?'ghost':''} ${on?'on':''} ${rest||!op?'shut':''}" data-seat="${k}" data-tip="seat" style="left:${x}px;top:${b-TH}px;width:${w}px;height:${TH}px;z-index:${i+1}"><i class="dais"></i><i class="sel" style="left:${w*.01}px;bottom:${w*.19}px;width:${w}px;height:${w*.47}px"></i>`;
   if(g)s+=`<i class="god" style="left:${w*.09}px;bottom:${w*.2}px;width:${w*.82}px;height:${w}px;background-image:url(own/g_${g}.webp)"></i>`;
   if(o)s+=turnsTag(g,o[1],`style="top:${TH-4}px"`)||`<span class="tag" style="top:${TH-4}px;color:var(--muted)">${G[g].n}</span>`;
   else if(op&&!rest)s+=`<span class="tag ${S.bells<L.cost?'bad':''}" style="top:${TH-4}px"><img class="bell" src="${BELL}">${L.cost}</span>`;
   s+='</div>'});
  const d=H.dec,why=!op?'未开启':rest?`散会，${rest} 回合后重开`:!full?`还缺 ${L.seats-c} 席`:dl>0?`议事中，剩余 ${dl} 回合`:'';
  s+=`<div class="dec ${full&&op?'':'idle'}" data-tip="dec" data-h="${h}"><div class="rb"><b>${d[0]}</b></div>${d[1].map(r=>row(r[0],d[1].length===1?r[1].replace('，持续','<br>持续'):r[1])).join('')}<div class="btn ${why?'off':''}" data-dec="${h}">${why||'决议'}</div></div></div>`;return s}).join('');
 // 右栏
 document.querySelectorAll('.tab').forEach(e=>e.classList.toggle('on',e.dataset.tab===tab));
 $('#side-body').innerHTML=tab==='gods'?gods():effects();
 $('#demo-t').textContent=`第 ${S.turn} 回合`;
}
function portrait(g,cls='',attr=''){const st=status(g),k=where(g);let mk='';
 if(st==='seat'){const n=S.seat[k][1];mk=G[g].home?`<span class="mk"><img src="${left(n)>0?HOURGLASS:DEAD}"><em class="${left(n)<=2?'bad':''}">${left(n)>0?left(n):''}</em></span>`:`<span class="mk"><img src="own/ic_lamp.webp"></span>`}
 else if(st==='bless')mk=`<span class="mk"><img src="${HOME}">${S.bless[g][0]}</span>`;else if(st==='locked')mk=`<img class="lk" src="${SK}lock.webp">`;
 return`<div class="pt ${cls} ${st==='locked'?'locked':st==='seat'||st==='bless'?'away':''}" ${attr}><i class="pic" style="${face(g)}"></i><i class="fr"></i><i class="se"></i>${mk}</div>`}
const homeName=g=>G[g].home?(G[g].home==='故廷州'?'故廷州 · 京都':G[g].home):'隐里 · 无社之妖';
function gods(){const g=S.sel,D=G[g],st=status(g);
 let s=ORDER.map((k,i)=>portrait(k,k===g?'on':'',`data-god="${k}" data-tip="god" style="left:${i<10?(i%5)*78+4:(i-10)*78+82}px;top:${(i/5|0)*86}px"`)).join('');
 const n=st==='seat'?S.seat[where(g)][1]:0;
 const stx=st==='locked'?`<span class="r">未收复</span>`:st==='bless'?`<span class="y">${S.bless[g][1]?'神归':'歇息'}，剩余 ${S.bless[g][0]} 回合</span>`:st==='seat'?(D.home?(left(n)>0?`<span class="${left(n)<=2?'r':'y'}">离社 ${n} 回合</span>`:`<span class="r">离社 ${n} 回合，作祟中</span>`):`<span class="y">在席 ${n} 回合</span>`):`<span class="g">${D.home?'神在':'可邀'}</span>`;
 s+=`<div id="det" class="${st==='locked'?'locked':''}"><div class="hero"><i class="bgp"></i><i class="fig" style="background-image:url(own/g_${g}.webp)"></i><div class="nm">${D.n}</div><div class="hm">${homeName(g)}</div><div class="st">${stx}</div></div>`;
 s+=`<div class="sub"><b>在席</b></div><div class="rows" ${D.unit?'style="width:246px"':''}>${row(D.fx[0],D.fx[1])}${D.unit?row('unit_capacity.webp',`招募容量：+2（${D.unit[0]}）`):''}</div>`;
 s+=D.home?`<div class="sub"><b>代价</b></div><div class="rows" ${D.unit?'style="width:246px"':''}>${row('growth.webp',`增长：-30（${D.home}）`,'bad')}${row('public_order.webp',`治安：-4（${D.home}）`,'bad')}${row(BELL,`铃音：-${PER}`,'bad')}${row('cotw_force_rebellion.webp',`满 ${LIMIT} 回合作祟，妖怪起兵`,'bad')}</div>`
  :`<div class="sub"><b>代价</b></div><div class="rows" ${D.unit?'style="width:246px"':''}>${row('diplomacy.webp','与尼朋派系的外交关系：-15','bad')}${row('public_order.webp','治安：-1（所有省份）','bad')}</div>`;
 if(D.unit)s+=`<i id="ucard" style="top:172px;background-image:url(../../shared/cards/${D.unit[1]}.webp);${st==='locked'?'filter:grayscale(1) brightness(.5)':''}"></i>`;
 s+='</div>';
 if(st==='seat')s+=`<div id="act" class="btn" data-act="recall" data-tip="recall">送归</div>`;
 else{const b=blockInvite();s+=`<div id="act" class="btn ${b?'off':''}" data-act="invite" data-tip="invite">${b&&!b.startsWith('铃音')?b:'迎神'}${st==='home'&&S.at?`<span class="tag ${S.bells<T[S.tier].cost?'bad':''}"><img class="bell" src="${BELL}">${T[S.tier].cost}</span>`:''}</div>`}
 return s}
function effects(){let s='<div id="fxl">';const a=[];
 for(const t of[3,2,1])T[t].halls.forEach((H,h)=>{const c=inHall(t,h).length;if(c)a.push([H.per[0],H.per[1](c)])});
 for(const k in S.seat)a.push(G[S.seat[k][0]].fx);
 const y=Object.values(S.seat).filter(([g])=>!G[g].home).length;if(y)a.push(['diplomacy.webp',`与尼朋派系的外交关系：-${15*y}`],['public_order.webp',`治安：-${y}（所有省份）`]);
 s+=`<div class="sub" style="margin-top:0"><b>在席</b></div><div class="rows">${merge(a)||row('character.webp','没有神在席','n')}</div>`;
 if(S.dec.length)s+=`<div class="sub"><b>决议</b></div><div class="rows">${S.dec.map(d=>row(d[2][0],d[2][1]+(d[1]?`<span class="y">　${d[1]} 回合</span>`:''))).join('')}</div>`;
 const aw=awayGods().sort((p,q)=>q[1]-p[1]);if(aw.length)s+=`<div class="sub"><b>神无之省</b></div><div class="rows">${aw.map(([g,n])=>row(DEAD,left(n)>0?`${G[g].home}：<span class="${left(n)<=2?'r':'y'}">${left(n)} 回合后作祟</span>`:`${G[g].home}：作祟中，妖怪起兵`,left(n)>0?'n':'bad')).join('')}</div>`;
 const bl=Object.keys(S.bless).filter(g=>S.bless[g][1]);if(bl.length)s+=`<div class="sub"><b>神归之省</b></div><div class="rows">${bl.map(g=>row(HOME,`${G[g].home}：增长 +40，治安 +4<span class="y">　${S.bless[g][0]} 回合</span>`)).join('')}</div>`;
 return s+'</div>'}
// ---------- 确认框 ----------
function askDecide(h){const t=S.tier,d=T[t].halls[h].dec,gs=inHall(t,h);
 $('#confirm').innerHTML=`<h4>${d[0]}</h4><div class="cols"><div><div class="sub"><b>决议</b></div><div class="rows">${d[1].map(r=>row(r[0],r[1])).join('')}${row(HOURGLASS,`${HALL[h]}散会 ${T[t].rest} 回合`,'n')}${row(T[t].halls[h].per[0],T[t].halls[h].per[1](gs.length).replace(/^/,'失去　'),'bad')}</div></div>
 <div><div class="sub"><b>归社</b></div>${gs.map(([g,n])=>`<div class="home">${portrait(g).replace(/<span class="mk">.*?<\/span>/,'')}<div>${G[g].home?`<b style="font:600 17px/24px var(--head);color:var(--title)">${G[g].home}</b>${row('growth.webp','增长：+40')}${row('public_order.webp','治安：+4')}<span class="y">持续 ${Math.max(1,Math.min(n,LIMIT))} 回合，其间不可再邀</span>`:`<b style="font:600 17px/24px var(--head);color:var(--title)">${G[g].n}</b><br><span class="y">返回隐里，${YOKAI_REST} 回合后可再邀</span>`}</div></div>`).join('')}</div></div>
 <div class="bt"><div class="btn" data-ok="${h}">决议</div><div class="btn" data-no="1">返回</div></div>`;
 $('#confirm').style.display=$('#shade').style.display='block';$('#tip').style.display='none'}
function closeConfirm(){$('#confirm').style.display=$('#shade').style.display='none'}
// ---------- 提示框 ----------
function tipHtml(e){const k=e.dataset.tip,t=S.tier;
 if(k==='res')return`<h4>铃音</h4>${row(BELL,`故隠里的神乐：+${BASE}`)}${row(SHRINE,`神在之省 ${present()} 处：+${PER*present()}`)}${awayGods().length?row(DEAD,`神无之省 ${awayGods().length} 处：+0`,'n'):''}${row('melee.webp','御子的军团每次获胜：+15')}`;
 if(k==='help')return`<h4>神议</h4><p>用铃音邀神入席。神在席时赐福整个派系，其镇守之省则成神无之地。</p><p>一殿坐满并议事完毕，即可决议，众神随后归社。</p>`;
 if(k==='tier'){const i=+e.dataset.tier;return`<h4>${T[i].n}</h4>${row(BELL,`每席：${T[i].cost}`,'n')}${row(HOURGLASS,`满席后议事 ${T[i].delib} 回合`,'n')}${open(i)?'':reqs(i).map(r=>row(r[3],`${r[0]}：${Math.min(r[1],r[2])} / ${r[2]}`,r[1]>=r[2]?'':'bad')).join('')}`}
 if(k==='hall'){const H=T[t].halls[e.dataset.h];return`<h4>${HALL[e.dataset.h]}</h4><p>每席</p>${row(H.per[0],H.per[1](1))}`}
 if(k==='dec'){const h=e.dataset.h,d=T[t].halls[h].dec,c=inHall(t,h).length;return`<h4>${d[0]}</h4>${d[1].map(r=>row(r[0],r[1])).join('')}${row(c===T[t].seats?SK+'icon_check_green_22px.webp':'own/ic_mirror.webp',`满席：${c} / ${T[t].seats}`,c===T[t].seats?'':'bad')}${row(HOURGLASS,`议事：${T[t].delib} 回合`,'n')}${row(HOME,'众神归社，归途之省得神归','n')}`}
 if(k==='seat'){const o=S.seat[e.dataset.seat],[tt,h]=e.dataset.seat.split('-');if(!open(t))return`<h4>空席</h4>${reqs(t).map(r=>row(r[3],`${r[0]}：${Math.min(r[1],r[2])} / ${r[2]}`,r[1]>=r[2]?'':'bad')).join('')}`;if(S.rest[key(tt,h)])return`<h4>${HALL[h]}</h4>${row(HOURGLASS,`散会，${S.rest[key(tt,h)]} 回合后重开`,'n')}`;
  if(!o)return`<h4>空席</h4>${row(T[t].halls[h].per[0],T[t].halls[h].per[1](1))}${row(BELL,`花费：${T[t].cost}`,S.bells<T[t].cost?'bad':'n')}`;return godTip(o[0])}
 if(k==='god')return godTip(e.dataset.god);
 if(k==='recall')return`<h4>送归</h4><p>提前离席，得不到神归，2 回合后可再邀。</p>`;
 if(k==='invite'){const b=blockInvite();if(b)return`<h4>迎神</h4><p class="r">${b}</p>`;const g=S.sel;return`<h4>${G[g].n}入席</h4>${row(...G[g].fx)}${G[g].home?row(DEAD,`${G[g].home}成为神无之省`,'bad'):row('diplomacy.webp','与尼朋派系的外交关系：-15','bad')}`}
}
function godTip(g){const st=status(g),n=st==='seat'?S.seat[where(g)][1]:0;return`<h4>${G[g].n}</h4><p class="m">${homeName(g)}</p>${row(...G[g].fx)}${st==='locked'?row(SHRINE,`收复${G[g].home}：0 / 1`,'bad'):st==='bless'?row(HOME,`${S.bless[g][0]} 回合后可再邀`,'n'):st==='seat'&&G[g].home?row(left(n)>0?HOURGLASS:DEAD,left(n)>0?`${left(n)} 回合后，${G[g].home}作祟`:`${G[g].home}作祟中`,left(n)<=2?'bad':'n'):''}`}
let K=1;
addEventListener('mousemove',ev=>{const e=ev.target.closest('[data-tip]'),T0=$('#tip');if(!e||$('#shade').style.display==='block'){T0.style.display='none';return}
 T0.innerHTML=tipHtml(e);T0.style.display='block';const x=ev.clientX/K,y=ev.clientY/K,w=T0.offsetWidth,h=T0.offsetHeight;T0.style.left=(x+22+w>1910?x-w-14:x+22)+'px';T0.style.top=Math.min(y+18,1070-h)+'px'});
addEventListener('click',ev=>{const q=s=>ev.target.closest(s);let e;
 if(e=q('[data-ok]'))return decide(S.tier,+e.dataset.ok);if(q('[data-no]'))return closeConfirm();if($('#shade').style.display==='block')return;
 if(q('#demo-btn'))return endTurn();
 if(e=q('[data-dec]')){if(!e.classList.contains('off'))askDecide(+e.dataset.dec);return}
 if(e=q('[data-tier]')){S.tier=+e.dataset.tier;S.at=null;return render()}
 if(e=q('[data-tab]')){tab=e.dataset.tab;return render()}
 if(e=q('[data-act]')){if(!e.classList.contains('off'))e.dataset.act==='invite'?invite():recall();return}
 if(e=q('[data-god]')){S.sel=e.dataset.god;const k=where(S.sel);if(k)S.tier=+k[0];return render()}
 if(e=q('[data-seat]')){const k=e.dataset.seat;tab='gods';if(S.seat[k])S.sel=S.seat[k][0];else if(open(S.tier)&&!S.rest[k.slice(0,3)]){if(status(S.sel)!=='home')S.sel=ORDER.find(g=>status(g)==='home')||S.sel;S.at=k}return render()}
});
function fit(){K=Math.min(innerWidth/1920,innerHeight/1080);document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(K-1)>.001?`scale(${K})`:''}
addEventListener('resize',fit);fit();
// #mid 之后可接 +ask：直接打开第一个能开的决议确认框（截图用）
const boot=()=>{const[a,b]=location.hash.slice(1).split('+');load(P[a]?a:'mid');if(b==='ask'){const e=document.querySelector('[data-dec]:not(.off)');e&&askDecide(+e.dataset.dec)}if(b==='fx'){tab='fx';render()}};
addEventListener('hashchange',boot);
// 立绘长宽比（头像取景要用），图载完再画
Promise.all(ORDER.map(g=>new Promise(r=>{const i=new Image;i.onload=()=>{G[g].r=i.width/i.height;r()};i.onerror=r;i.src=`own/g_${g}.webp`}))).then(boot);boot();
