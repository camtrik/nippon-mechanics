const U='../../shared/ui/skins/default/',EB='../../shared/ui/campaign_ui/effect_bundles/',$=q=>document.querySelector(q);
const COST_GIVE=30,TEA_CD=5,DRAIN=4,CAP=400,WIN=24,FUEL=200,HIGH=200;
// 效果行：[图标, 文字, 类别]　类别 b=减益 u=解锁 n=中性
const W=[
 {id:'bowl',n:'夕照',k:'红茶碗',h:92,lore:'那一夜他正用它喝茶。外面火起时，茶还没有凉。',where:'自寺院灰烬中取回',cond:'开局即有',
  room:[['public_order','治安：+2（全派系）']],lord:[['morale','领导力：+10'],['melee','近战防御：+6']],unit:'骨面剑士',uc:'u_blade'},
 {id:'caddy',n:'初雁',k:'肩冲茶入',h:116,lore:'寺院陷落的次日，它就摆在了京都新主人的案上。',where:'背叛的家臣 · 京都',cond:'占领京都',
  room:[['income','建筑收入：+8%（全派系）']],lord:[['melee','近战攻击：+8（武士部队）'],['armour','护甲：+15（武士部队）']],unit:'堕化旗本',uc:'u_hatamoto'},
 {id:'kettle',n:'伏蜘蛛',k:'平釜',h:84,lore:'它的前一位主人抱着它点燃了火药。人没了，釜还在。',where:'山陽氏 · 高須',cond:'占领高須',
  room:[['artillery','火药部队招募费用：-15%（全派系）']],lord:[['ammo','弹药：+25%（火药部队）'],['icon_stat_reload_time_force','装填时间缩减：+10%（火药部队）']],unit:'赤面众',uc:'u_club'},
 {id:'jar',n:'潮见',k:'大叶茶壶',h:138,lore:'随外洋商船而来，壶底至今留着盐渍。',where:'奥本氏 · 辰巳港',cond:'占领辰巳港',
  room:[['trade_agreement','贸易收入：+15%（全派系）']],lord:[['campaign_movement','战役移动距离：+10%'],['charge','冲锋加成：+10%']],unit:'弯角长枪武士',uc:'u_spear'},
 {id:'vase',n:'一声',k:'竹花入',h:146,lore:'阵中截竹而成。竹身有裂，他从来不遮。',where:'芦川寺',cond:'占领芦川寺',
  room:[['growth','增长：+20（所有行省）']],lord:[['replenishment','伤亡补充速率：+12%'],['morale','领导力：+5']],unit:'焰兜武士',uc:'u_flame'},
 {id:'censer',n:'残月',k:'铜香炉',h:112,lore:'夜里点香，烟总是朝寺院旧址的方向飘。',where:'影之家 · 隐里',cond:'占领隐里',
  room:[['technology','研究速度：+10%（全派系）']],lord:[['ranged_damage','远程武器威力：+12%'],['experience','每回合经验值：+150']],unit:'铁面铁炮众',uc:'u_gun'},
 {id:'celadon',n:'雨过',k:'天青瓷瓶',sea:1,h:122,lore:'震旦窑火所出，本该摆在巍京的宫中。',where:'震旦 · 巍京',cond:'占领巍京',
  room:[['diplomacy','与震旦派系外交关系：+20']],lord:[['armour','护甲：+10'],['morale','领导力：+8']]},
 {id:'star',n:'曜夜',k:'星盏',sea:1,h:78,lore:'碗底有一片星空，没有人能烧出第二只。',where:'震旦 · 上阳',cond:'占领上阳',
  room:[['magic_campaign','魔法之风强度上限：+5']],lord:[['magic','法术抗性：+15%'],['charge','冲锋加成：+10%']]},
 {id:'glass',n:'琥珀',k:'南蛮杯',sea:1,h:122,lore:'从旧世界远渡重洋而来，薄得不敢用力握。',where:'旧世界 · 马里恩堡',cond:'占领马里恩堡',
  room:[['artillery','火药部队容量：+2（每支军队）']],lord:[['ranged_damage','射程：+10%（火药部队）'],['ammo','弹药：+15%（火药部队）']]}];
const LORDS=[{n:'久慈 兵卫',a:'铁炮足轻 8　长枪足轻 6　武士 4'},{n:'矶谷 玄',a:'铁炮武士 6　大筒 4　长枪足轻 8'},{n:'水无濑 遥',a:'长枪武士 7　弓足轻 6　枪骑马武士 3'},{n:'佐仓 新九',a:'枪骑马武士 8　武士 6'}];
// 位置（面板内坐标，scene 1400×1014）。y = 搁板上沿
const LAY={side:432,top:195,l:[74,210,346],r:[1056,1186,1316],u:[500,700,900]};
const SLOT={bowl:['l',0],caddy:['l',1],kettle:['l',2],jar:['r',0],vase:['r',1],censer:['r',2],celadon:['u',0],star:['u',1],glass:['u',2]};
const GX=[86,240,1080,1234],GY=672;
const PRE={
 early:{turn:4,embers:45,cd:0,uni:0,lords:2,sel:'bowl',w:{bowl:'room'}},
 mid:{turn:41,embers:168,cd:0,uni:0,lords:3,sel:'kettle',w:{bowl:'fire',caddy:'lost',kettle:'room',jar:0,vase:'room',censer:'fire'}},
 late:{turn:104,embers:62,cd:2,uni:1,lords:4,sel:'celadon',w:{bowl:'fire',caddy:'fire',kettle:1,jar:0,vase:'room',censer:'fire',celadon:'room'}}};
let S,tg;                       // tg：null | 'fire' | 武将序号 | 'back'
const st=id=>{const v=S.w[id];return v===undefined?'lost':v},ware=id=>W.find(w=>w.id===id);
const burnt=()=>W.filter(w=>st(w.id)==='fire').length,drain=()=>burnt()*DRAIN,burnCost=()=>100+20*burnt();
const holder=i=>W.find(w=>st(w.id)===i),tier=()=>S.embers>=HIGH?2:S.embers>0?1:0,TN=['炉火已熄','炉火未熄','炉火正炽'];
function load(k){S=JSON.parse(JSON.stringify(PRE[k]||PRE.mid));tg=null;draw()}
function why(){                 // 按钮不可用的原因；null 表示可用
  const s=st(S.sel),w=ware(S.sel);
  if(s==='lost')return '尚未取得此名物';
  if(s==='fire')return '已归火的名物不能再动';
  if(s==='ash')return '已在炉中焚尽';
  if(tg===null)return typeof s==='number'?'选择茶室中的空位收回':'选择炉火，或选择一位座上武将';
  if(S.cd)return `下次茶会还需 ${S.cd} 回合`;
  const c=cost();if(S.embers<c)return `余烬不足：${S.embers} / ${c}`;
  return null}
function cost(){const w=ware(S.sel);return tg==='fire'?(w.sea?0:burnCost()):COST_GIVE}
function act(){if(why())return;const w=ware(S.sel);S.embers-=cost();
  if(tg==='fire'){if(w.sea){S.w[w.id]='ash';S.embers=Math.min(CAP,S.embers+FUEL)}else S.w[w.id]='fire'}
  else if(tg==='back')S.w[w.id]='room';else S.w[w.id]=tg;
  S.cd=TEA_CD;tg=typeof S.w[w.id]==='number'?'back':null;draw()}
function pick(id){if(ware(id).sea&&!S.uni)return;S.sel=id;tg=typeof st(id)==='number'?'back':null;draw()}
const ic=n=>EB+n+'.webp';
const fx=(l,c='')=>l.map(e=>`<div class="fx ${e[2]||''} ${c}"><img src="${e[0].includes('/')?e[0]:ic(e[0])}"><span>${e[1]}</span></div>`).join('');
const sec=(cls,t,cur,body)=>`<div class="sec ${cls} ${cur}"><div class="h"><span>${t}</span>${cur==='cur'?`<img class="ck" src="${U}icon_check_green_22px.webp">`:''}</div>${body}</div>`;
function fireFx(w){return w.sea?[['replenishment',`余烬：+${FUEL}`],['attrition','此名物永久焚毁','b']]:
 [['unit_capacity',`可招募${w.unit}`,'u'],['melee','魔王武器威力：+5%'],['firebelly',`余烬：每回合 -${DRAIN}`,'b'],['public_order','治安：-2（全派系）','b'],['diplomacy','外交关系：-10（尼朋、震旦）','b'],['attrition','不可复原','b']]}
function draw(){
  const t=tier(),w=ware(S.sel),s=st(S.sel);
  $('#win').className=t===0||S.embers<DRAIN*4&&burnt()?'low':t===2?'high':'';
  $('#res b').textContent=S.embers;$('#res i').textContent=drain()?`(-${drain()})`:'(0)';$('#res i').style.color=drain()?'':'var(--muted)';
  $('#tea b').textContent=S.cd?`下次茶会：${S.cd} 回合`:'可举行茶会';$('#tea b').style.color=S.cd?'':'var(--green)';
  $('#fire').src='own/hearth_'+['out','low','high'][t]+'.webp';$('#hname span').textContent=TN[t];$('#hname').className='tag'+(tg==='fire'?' sel':'');
  $('#hearth').className=(s==='room'?'can ':'')+(tg==='fire'?'tg':'');
  // 名物
  $('#wares').innerHTML=W.map(w=>{const[a,i]=SLOT[w.id],v=st(w.id),x=LAY[a][i],y=a==='u'?LAY.top:LAY.side,lk=w.sea&&!S.uni;
    const c=typeof v==='number'?'lord':v,img=`own/w_${w.id}${v==='fire'?'_e':''}.webp`,sel=S.sel===w.id;
    return `<div class="ware ${c} ${sel?'sel':''}" data-w="${w.id}" style="left:${x-66}px;top:${y-150}px;width:132px;height:150px"><img class="gl" src="${U}dlc23_chd_hell_forge/heat_glow.webp">${v==='ash'?'':`<img class="im" src="${img}" style="height:${w.h}px">`}${lk?`<img class="lk" src="${U}lock.webp">`:''}</div>`+
    (lk?'':`<div class="tag ${sel?'sel':''} ${c==='lost'||c==='ash'?'dim':''}" data-w="${w.id}" style="left:${x-62}px;top:${y+22}px;width:124px;height:34px;line-height:33px">${w.n}</div>`)}).join('')+
    (S.uni?'':'<div id="ulock" style="top:'+(LAY.top+18)+'px">统一尼朋后开启</div>');
  // 武将
  $('#guests').innerHTML=LORDS.map((l,i)=>{if(i>=S.lords)return'';const h=holder(i);
    return `<div class="guest ${tg===i?'tg':''} ${s==='room'&&h?'off':''}" data-g="${i}" data-can="${s==='room'&&!h?1:0}" style="left:${GX[i]}px;top:${GY}px"><img class="cd" src="own/l_${i}.webp"><div class="fr0"></div><div class="fr"></div>${h?`<img class="got" src="own/w_${h.id}.webp">`:''}<div class="tag">${l.n}</div></div>`}).join('');
  // 细节
  const num=typeof s==='number',lost=s==='lost',P=k=>tg===null?'':(k==='fire'&&tg==='fire')||(k==='lord'&&typeof tg==='number')||(k==='room'&&tg==='back')?'pre':'';
  const now=lost?`现持：${w.where}`:s==='room'?'陈设于茶室':num?`已下赐：${LORDS[s].n}`:s==='fire'?'已归火':'已焚毁';
  let h=`<div id="dn">${w.n}</div><div id="dk">${w.k}　<em>${now}</em></div><div id="dl">${w.lore}</div>`+(lost||s==='ash'?'':`<img id="big" class="${w.sea?'sea':''}" src="own/w_${w.id}${s==='fire'?'_e':''}.webp">`);
  if(lost)h+=`<div class="cond"><div class="sl"><img src="${U}icon_pin.webp"></div><div>${w.cond}<b>0 / 1</b></div></div>`;
  h+=sec('','陈设于茶室',s==='room'?'cur':P('room'),fx(w.room));
  h+=sec('','下赐武将',num?'cur':P('lord'),fx([...w.lord,['attrition','该武将战败时，名物归胜者','b']]));
  h+=w.sea?sec('','投入炉火',s==='ash'?'cur':P('fire'),fx(fireFx(w))):
    sec('f','归火',s==='fire'?'cur':P('fire'),fx(fireFx(w))+`<img class="uc" src="own/${w.uc}.webp"><div class="cap">${s==='fire'?'1 / 3':'0 / 3'}</div>`);
  const y=why(),lab=lost?'尚未取得':s==='fire'?'已归火':s==='ash'?'已焚毁':tg==='fire'?(w.sea?'投入炉火':'归火'):tg==='back'?'收回茶室':typeof tg==='number'?`下赐${LORDS[tg].n}`:'举行茶会';
  const hint=s==='room'&&tg===null?'选择炉火，或选择一位座上武将':'';
  h+=`<div id="act"><div id="hint">${hint}</div><div class="btn ${y?'off':''}" data-tip="btn">${lab}</div>${tg!==null&&cost()?`<div class="num cost ${S.embers<cost()?'no':''}"><img src="${U}dlc29_great_temple_of_ulric/icon_winter_rites.webp"><b>${cost()}</b></div>`:''}</div>`;
  $('#det').innerHTML=h;
  $('#demo [data-d=take]').className=lost?'':'off';
}
const row=(c,t)=>`<div class="${c}">${t}</div>`;
function tip(k,el){
  if(el.dataset.w){const w=ware(el.dataset.w),v=st(w.id);if(w.sea&&!S.uni)return'<h4>外海名物</h4>统一尼朋后，可向外海夺取。';
    return`<h4>${w.n}　${w.k}</h4>`+(v==='lost'?row('y','现持：'+w.where):v==='room'?row('g',w.room[0][1]):v==='fire'?row('y','可招募'+w.unit):v==='ash'?row('m','已焚毁'):row('g','已下赐：'+LORDS[v].n)+w.lord.map(e=>row('g',e[1])).join(''))}
  if(el.dataset.g){const i=+el.dataset.g,h=holder(i);return`<h4>${LORDS[i].n}</h4>`+row('m',LORDS[i].a)+(h?row('y','持有：'+h.n)+h.lord.map(e=>row('g',e[1])).join('')+(st(S.sel)==='room'?row('r','一位武将只能持有一件名物'):''):row('','未持有名物'))}
  if(k==='hearth'){const t=tier();return`<h4>${TN[t]}</h4>`+row('','余烬：'+S.embers+' / '+CAP)+[['余烬 '+HIGH+' 以上','归火旧部冲锋加成：+15%，伤亡补充速率：+10%'],['余烬 1 至 '+(HIGH-1),'无附加效果'],['余烬 0','归火旧部每回合损耗：10%，无法补充伤亡']].map((e,i)=>row(2-i===t?(t===2?'g':t===0?'r':'y'):'m',e[0]+'：'+e[1])).join('')}
  if(k==='res')return`<h4>余烬</h4>`+row('g','战斗胜利：+10 至 +40')+row('g','洗劫定居点：+15')+row('g','夷平定居点：+40')+row('r',`归火名物 ${burnt()} 件：每回合 -${drain()}`)+(drain()?row('m',`现有余烬可维持 ${Math.floor(S.embers/drain())} 回合`):'');
  if(k==='tea')return`<h4>茶会</h4>每次茶会处置一件名物，此后 ${TEA_CD} 回合不能再开。`;
  if(k==='btn'){const y=why();return y?row('r',y):`<h4>${$('.btn').textContent}</h4>`+(tg==='fire'?(row('r','此名物不可复原')):tg==='back'?row('r','该武将领导力：-8，持续 10 回合'):row('g','名物随该武将出征'))+row('m',`此后 ${TEA_CD} 回合不能再开茶会`)}
  return{back:'返回',help:'<h4>余烬茶会</h4>夺取散佚的名物，逐件决定陈设、下赐或归火。'}[k]||''}
document.addEventListener('mousemove',e=>{const el=e.target.closest('[data-w],[data-g],[data-tip],#hearth'),T=$('#tip');if(!el){T.style.display='none';return}
  const h=tip(el.id==='hearth'?'hearth':el.dataset.tip,el);if(!h){T.style.display='none';return}
  const k=window.K||1;T.innerHTML=h;T.style.display='block';const X=e.clientX/k,Y=e.clientY/k;T.style.left=Math.min(X+18,1920-364)+'px';T.style.top=(Y+18+T.offsetHeight>1070?Y-14-T.offsetHeight:Y+18)+'px'});
document.addEventListener('click',e=>{const q=c=>e.target.closest(c);let el;
  if(el=q('[data-w]'))pick(el.dataset.w);
  else if(q('#hearth')){if(st(S.sel)==='room'){tg='fire';draw()}}
  else if(el=q('[data-g]')){const i=+el.dataset.g;if(st(S.sel)==='room'&&!holder(i)){tg=i;draw()}else if(holder(i))pick(holder(i).id)}
  else if(q('.btn'))act();
  else if(el=q('[data-d]')){const d=el.dataset.d;
    if(d==='turn'){S.turn++;S.embers=Math.max(0,S.embers-drain());S.cd=Math.max(0,S.cd-1)}
    if(d==='win')S.embers=Math.min(CAP,S.embers+WIN);
    if(d==='take'&&st(S.sel)==='lost')S.w[S.sel]='room';
    draw()}});
function fit(){const k=window.K=Math.min(innerWidth/1920,innerHeight/1080);document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(k-1)>.001?`scale(${k})`:''}
addEventListener('resize',fit);fit();
function boot(){const[a,b]=location.hash.slice(1).split('-');load(a||'mid');if(b==='act'){pick('kettle');tg='fire';draw()}if(b==='done'){pick('kettle');tg='fire';act()}}
addEventListener('hashchange',boot);boot();
