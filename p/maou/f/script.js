// 天下名物：夺来 → 摆着（全派系）或赐出去（一支军队）→ 花威势定品
const UI='../../shared/ui/', FX=UI+'campaign_ui/effect_bundles/', SK=UI+'skins/default/';
const GRADE=['名物','大名物','天下名物'], RAISE=[40,80], CAP=200, WIN=6, WIN_BONUS=[3,5,8], TURN=[0,1,2], CITY=10;
// k = 摆在名物间（全派系），g = 赐给将领（该将领的军队）；数值依次为 名物 / 大名物 / 天下名物
const I={
 mask:{n:'无相',t:'忍面',own:'影之家',at:'隐里',cost:30,q:'影之家只听戴这副面具的人。换谁来戴都一样。',
  k:[['agent','英雄行动成功率',[5,8,12],'%']],g:[['icon_effects_ambush','伏击成功率',[10,15,25],'%'],['stalking','战役地图视野',[10,20,30],'%']]},
 tachi:{n:'断桥',t:'太刀',own:'前将军家',at:'鞆浦',cost:30,q:'历代将军的佩刀。将军被他逐出京城时，只带走了它。',
  k:[['experience','领主获得经验',[10,15,25],'%']],g:[['melee','近战攻击',[3,5,8],''],['weapon_damage','武器威力',[5,8,12],'%']]},
 caddy:{n:'一国',t:'茶入',own:'叛臣',at:'京都',cost:0,q:'他说这只小罐值一国，它就值一国。叛臣进京，先拿走的就是它。',
  k:[['income','建筑收入',[4,6,10],'%'],['public_order','控制力',[2,3,5],'']],g:[['variable_upkeep','全军维持费',[-8,-12,-20],'%'],['morale','领导力',[4,6,10],'']]},
 mirror:{n:'不照',t:'铜镜',own:'奥本氏',at:'天阳神宫',cost:45,q:'神官说凡人照不出影子。他想亲自照一照。',
  k:[['technology','研究速度',[5,8,12],'%']],g:[['resistance_magic','法术抗性',[8,12,18],'%']]},
 globe:{n:'掌中天下',t:'地球仪',own:'',at:'',cost:0,q:'外洋商人送的。他转了一圈，问尼朋在哪里，然后笑了。',
  k:[['campaign_movement','海上移动范围',[10,15,20],'%'],['trade_agreement','港口收入',[10,20,30],'%']],g:[['campaign_movement','移动范围',[5,8,12],'%'],['nor_spoils','劫掠收入',[20,35,50],'%']]},
 bell:{n:'不鸣',t:'梵钟',own:'北岭寺',at:'北岭',cost:30,q:'山下几万户人听它起居。他说，以后听他的。',
  k:[['growth','所有省份增长',[10,20,30],'']],g:[['army_morale','敌军领导力',[-2,-4,-6],'']]},
 gun:{n:'一番筒',t:'外洋长铳',own:'',at:'',cost:0,q:'他买下的第一支。名门武士笑过它，只笑过一次。',
  k:[['merc','火器部队招募费用',[-10,-15,-20],'%']],g:[['icon_stat_reload_time_force','火器部队装填时间',[-8,-12,-18],'%'],['ammo','火器部队弹药',[10,20,30],'%']]},
 conch:{n:'归潮',t:'法螺',own:'山陽氏',at:'梅原',cost:45,q:'山陽氏吹它驱赶外洋的船。船还是来了。',
  k:[['experience','近战步兵招募等级',[1,2,3],'']],g:[['replenishment','补员速率',[4,6,10],'%'],['charge','冲锋加成',[6,10,15],'%']]},
 helm:{n:'北颅',t:'北地铁盔',own:'北海船团',at:'北海岸',cost:30,q:'北方人只跟戴这顶盔的人走，不问他是哪里人。',
  k:[['trait_chaos','混沌部队招募费用',[-10,-15,-20],'%']],g:[['defence','混沌部队近战防御',[3,5,8],''],['charge','混沌部队冲锋加成',[8,12,20],'%']]},
 jade:{n:'青龙璧',t:'玉璧',sea:1,own:'玉海',at:'震旦',cost:60,q:'龙帝的赏赐，只给守海的人。海已经守不住了。',
  k:[['trade_agreement','贸易收入',[10,15,25],'%']],g:[['resistance_missile','远程抗性',[5,8,12],'%']]},
 clock:{n:'报时人',t:'机关钟',sea:1,own:'帝国',at:'玛丽恩堡',cost:60,q:'没有人拉绳，它自己会走。他说这才像个国家。',
  k:[['construction','建造费用',[-8,-12,-20],'%']],g:[['artillery','火炮射程',[5,8,12],'%']]},
 astro:{n:'白鸟',t:'星盘',sea:1,own:'高等精灵',at:'洛瑟恩',cost:60,q:'精灵说人类读不懂它。他说，那就拿来看看。',
  k:[['campaign_movement','全军移动范围',[3,5,8],'%']],g:[['magic','魔法之风储备',[5,8,12],'']]},
};
const L={old:{n:'权藤胜重',r:'老将'},low:{n:'草间藤八',r:'出身草履'},gun:{n:'桐生千佳',r:'铁炮头'},north:{n:'黑部宗近',r:'北地归来'},foreign:{n:'弥玄',r:'异邦武士'}};
// w: hall 在名物间 / away 在别家 / lord 名 / coming 使者带回（cd 回合）；s: 军力高于持有者
const PRE={
 early:{turn:4,v:35,uni:0,sel:'tachi',lord:'old',lords:['old','gun'],it:{globe:'hall',gun:'hall'},gr:{},s:{tachi:1,helm:1,bell:1}},
 mid:{turn:46,v:96,uni:0,sel:'tachi',lord:'low',lords:['old','low','gun','north'],it:{globe:'hall',tachi:'hall',mask:'hall',bell:'hall',conch:'hall',gun:'gun',helm:'north',mirror:2},gr:{globe:1,gun:1},s:{mirror:1}},
 late:{turn:103,v:148,uni:1,sel:'clock',lord:'foreign',lords:['old','low','gun','north','foreign'],it:{globe:'hall',mask:'hall',bell:'hall',mirror:'hall',caddy:'hall',conch:'hall',jade:'hall',tachi:'low',gun:'gun',helm:'north'},gr:{globe:2,gun:2,caddy:2,tachi:1,helm:1,bell:1},s:{clock:1,astro:0}},
};
let S;
const $=q=>document.querySelector(q);
const load=h=>{const p=PRE[h]||PRE.mid;S={...p,lords:[...p.lords],it:{},gr:{},s:{...p.s},say:''};for(const k in I){S.it[k]=p.it[k]??'away';S.gr[k]=p.gr[k]||0}draw()};
const where=k=>{const w=S.it[k];return w==='hall'?'hall':w==='away'?'away':typeof w==='number'?'coming':'lord'};
const held=l=>Object.keys(I).find(k=>S.it[k]===l);
const mine=()=>Object.keys(I).filter(k=>['hall','lord'].includes(where(k)));
const perTurn=()=>Object.keys(I).reduce((a,k)=>a+(where(k)==='hall'?TURN[S.gr[k]]:0),0);
const gain=n=>{S.v=Math.min(CAP,S.v+n)};
const num=(v,u)=>(v>0?'+':'−')+Math.abs(v)+u;
const eff=(rows,g,on,nx)=>rows.map(([ic,n,v,u])=>`<div class="eff ${on?'':'dim'}"><img src="${FX+ic}.webp"><span>${n}：${num(v[g],u)}${nx&&g<2?` <i>→ ${num(v[g+1],u)}</i>`:''}</span></div>`).join('');
const cond=(ok,t,v)=>`<div class="cond ${ok?'ok':''}"><img src="${SK+(ok?'icon_check_green_22px':'icon_padlock')}.webp"><span>${t}${v?` <b>${v}</b>`:''}</span></div>`;
const gems=g=>[0,1,2].map(i=>`<img class="gem" src="${SK}cp1_cth_shang_yang/top_bar_mission_${i<=g?'complete':'incomplete'}.webp">`).join('');
const btn=(id,t,cost,why)=>`<div class="bw"><div class="btn ${why?'off':''}" id="${id}" ${why?`data-why="${why}"`:''}>${t}</div>${cost?`<div class="cost ${S.v<cost?'r':''}"><img src="own/icon.webp">${cost}</div>`:''}</div>`;

function whyAsk(k){const o=I[k];if(o.sea&&!S.uni)return'先统一尼朋';if(k==='caddy')return'叛臣不会交出来，只能打下京都';if(!S.s[k])return`军力要高于${o.own}`;if(S.v<o.cost)return`威势不足，还差 ${o.cost-S.v}`;return''}
function whyGive(){const l=S.lord,h=held(l);return h?`${L[l].n}已经有「${I[h].n}」，一人只受一件`:''}
function whyRaise(k){const g=S.gr[k];if(g>1)return'已是天下名物';return S.v<RAISE[g]?`威势不足，还差 ${RAISE[g]-S.v}`:''}

function draw(){
 $('#res').innerHTML=`<img src="own/icon.webp"><span>${S.v}</span><b>(+${perTurn()})</b>`;
 $('#count').innerHTML=`<em>名物</em><span>${mine().length} / 12</span>`;
 $('#items').innerHTML=Object.keys(I).filter(k=>where(k)==='hall').map(k=>`<img class="it" src="own/it_${k}.webp" style="left:${POS[k][0]}px;top:${POS[k][1]}px">${S.sel===k?`<img class="it sel" src="own/hl_${k}.webp" style="left:${POS[k][0]}px;top:${POS[k][1]}px">`:''}`).join('');
 $('#tags').innerHTML=Object.keys(I).map(k=>{const p=POS[k],w=where(k),o=I[k],lock=o.sea&&!S.uni;
  const sub=w==='hall'?gems(S.gr[k]):w==='lord'?`在${L[S.it[k]].n}军中`:w==='coming'?`${S.it[k]} 回合后送到`:k==='caddy'?'叛臣 · 京都':o.own;
  return `<div class="hot ${S.sel===k?'sel':''}" data-k="${k}" style="left:${p[0]}px;top:${p[1]}px;width:${p[2]}px;height:${p[3]}px"></div>
  <div class="tag ${w} ${lock?'lock':''} ${S.sel===k?'sel':''}" data-k="${k}" style="left:${p[4]-85}px;top:${p[5]}px">${lock?`<img src="${SK}icon_padlock.webp">`:""}<b>${o.n}</b><span>${sub}</span></div>`}).join('');
 $('#lords').innerHTML=S.lords.map((l,i)=>{const h=held(l);return `<div class="gen ${S.lord===l?'sel':''}" data-l="${l}" style="left:${lordX(i)}px"><div class="card" style="background-image:url(own/lord_${l}.webp)"></div><div class="cf"></div>
  <div class="ln">${L[l].n}</div><div class="lr">${L[l].r}</div><div class="slot">${h?`<img src="own/ic_${h}.webp">`:''}</div><div class="lh ${h?'g':''}">${h?`${I[h].n}`:'未受赐'}</div></div>`}).join('');
 detail();
 $('#demo').innerHTML=`<em>演示</em><a data-d="turn">结束回合</a><a data-d="win">${L[S.lord].n}打赢一场</a>${['away','coming'].includes(where(S.sel))&&!(I[S.sel].sea&&!S.uni)?`<a data-d="city">打下${I[S.sel].at}</a>`:''}<em class="r">第 ${S.turn} 回合</em>${['early','mid','late'].map((h,i)=>`<a data-h="${h}" class="${cur()===h?'on':''}">${['开局','中期','统一后'][i]}</a>`).join('')}<u>${S.say}</u>`;
 bind();
}
const cur=()=>PRE[location.hash.slice(1)]?location.hash.slice(1):'mid';
function detail(){
 const k=S.sel,o=I[k],g=S.gr[k],w=where(k),own=w==='hall'||w==='lord';let act='';
 if(w==='hall'){const r=whyRaise(k),gv=whyGive();
  act=btn('raise',g>1?'已是天下名物':`定为${GRADE[g+1]}`,g>1?0:RAISE[g],r)+btn('give',`赐予${L[S.lord].n}`,0,gv)}
 else if(w==='lord'){act=btn('raise',g>1?'已是天下名物':`定为${GRADE[g+1]}`,g>1?0:RAISE[g],whyRaise(k))}
 else if(w==='away'){act=btn('ask',`向${o.own}索取`,o.cost,whyAsk(k))}
 const need=own?'':w==='coming'?`<div class="sec"><span>取得</span></div>${cond(1,'对方已答应交出')}<div class="cond"><img src="${SK}icon_hourglass.webp" class="hg"><span>使者归来 <b>${S.it[k]} 回合</b></span></div>`
  :`<div class="sec"><span>取得</span></div>${o.sea?cond(S.uni,'统一尼朋'):''}${k==='caddy'?cond(0,'占领京都','0 / 1'):cond(!!S.s[k],`军力高于${o.own}`)+cond(S.v>=o.cost,'威势',`${S.v} / ${o.cost}`)+`<div class="or">或直接打下${o.at}</div>`}`;
 $('#detail').innerHTML=`<div class="rib"></div><div class="dn">${o.n}</div><div class="dk">${o.t}　${own?gems(g)+'　'+GRADE[g]:`在${o.own}手中 · ${o.at}`}</div><div class="q">${o.q}</div>
 ${need}<div class="sec"><span>摆在名物间</span><s>全派系</s></div>${eff(o.k,g,w==='hall')}${w==='hall'&&TURN[g]?`<div class="eff"><img src="own/icon.webp"><span>威势：每回合 +${TURN[g]}</span></div>`:''}
 <div class="sec"><span>赐给将领</span><s>${w==='lord'?L[S.it[k]].n+'的军队':'该将领的军队'}</s></div>${eff(o.g,g,w==='lord')}<div class="eff ${w==='lord'?'':'dim'}"><img src="own/icon.webp"><span>该将领每打赢一场，威势 +${WIN_BONUS[g]}</span></div>
 ${own&&g<2?`<div class="sec"><span>定为${GRADE[g+1]}后</span></div>${eff(w==='hall'?o.k:o.g,g+1,0)}<div class="eff dim"><img src="own/icon.webp"><span>${w==='hall'?`威势：每回合 +${TURN[g+1]}`:`该将领每打赢一场，威势 +${WIN_BONUS[g+1]}`}</span></div>`:''}
 ${w==='hall'?'':`<div class="pic ${w}"><img src="own/hl_${k}.webp"></div>`}<div class="act">${act}</div>`;
}
function bind(){
 document.querySelectorAll('[data-k]').forEach(e=>{e.onclick=()=>{S.sel=e.dataset.k;S.say='';draw()};e.onmouseenter=()=>{document.querySelectorAll(`.tag[data-k=${e.dataset.k}]`).forEach(x=>x.classList.add('hov'))};e.onmouseleave=()=>document.querySelectorAll('.hov').forEach(x=>x.classList.remove('hov'))});
 document.querySelectorAll('[data-l]').forEach(e=>{const l=e.dataset.l,h=held(l);e.onclick=()=>{S.lord=l;draw()};hint(e,`<h4>${L[l].n}</h4>${h?eff(I[h].g,S.gr[h],1)+`<p class="r">若战死，「${I[h].n}」归胜者。</p>`:'<p>还没有受赐名物。</p>'}`)});
 const on=(id,f,t)=>{const e=$('#'+id);if(!e)return;const why=e.dataset.why;if(!why)e.onclick=()=>{f();$('#tip').style.display='none';draw()};hint(e,(why?`<p class="r">${why}</p>`:'')+t)};
 const k=S.sel,g=S.gr[k],o=I[k];
 on('raise',()=>{S.v-=RAISE[g];S.gr[k]++;S.say=`「${o.n}」定为${GRADE[S.gr[k]]}`},g>1?'':`<h4>定为${GRADE[g+1]}</h4>${eff(where(k)==='lord'?o.g:o.k,g,1,1)}<p>他说值多少，就值多少。</p>`);
 on('give',()=>{S.it[k]=S.lord;S.say=`「${o.n}」赐予${L[S.lord].n}`},`<h4>赐予${L[S.lord].n}</h4>${eff(o.g,g,1)}<p class="r">名物间不再提供：</p>${o.k.map(e=>`<div class="eff bad"><img src="${FX+e[0]}.webp"><span>${e[1]}：${num(e[2][g],e[3])}</span></div>`).join('')}<p class="r">赐出后不能收回。若战死，名物归胜者。</p>`);
 on('ask',()=>{S.v-=o.cost;S.it[k]=3;S.say=`使者去了${o.at}`},`<h4>向${o.own}索取</h4><p>3 回合后送到名物间。</p>`);
 hint($('#res'),`<h4>威势</h4><p>每打赢一场：+${WIN}</p><p>每占领一座定居点：+${CITY}</p><p>摆着的大名物、天下名物：每回合 +1、+2</p><p>受赐将领打赢，另加 +3 / +5 / +8</p><p>上限 ${CAP}</p>`);
 hint($('#count'),`<h4>名物</h4><p>尼朋 9 件，外洋 3 件。统一尼朋后可以取外洋的。</p>`);
 hint($('#help'),`<h4>天下名物</h4><p>打下持有者的城，或花威势索取，把各家的镇家之宝收进名物间。</p><p>摆着，全派系受益。赐给将领，他的军队得到更强的效果。</p><p>花威势定品，效果变强。</p>`);
 document.querySelectorAll('[data-h]').forEach(e=>e.onclick=()=>{location.hash=e.dataset.h;load(e.dataset.h)});
 document.querySelectorAll('[data-d]').forEach(e=>e.onclick=()=>{const d=e.dataset.d;
  if(d==='turn'){const p=perTurn();S.turn++;gain(p);S.say=p?`威势 +${p}`:'';for(const x in I)if(where(x)==='coming'){S.it[x]--;if(!S.it[x]){S.it[x]='hall';S.say+=`　「${I[x].n}」送到`}}}
  if(d==='win'){const h=held(S.lord),b=h?WIN_BONUS[S.gr[h]]:0;gain(WIN+b);S.say=`威势 +${WIN+b}`+(b?`（「${I[h].n}」+${b}）`:'')}
  if(d==='city'){gain(CITY);S.it[k]='hall';S.say=`威势 +${CITY}　「${o.n}」入名物间`}
  draw()});
}
function hint(e,html){if(!e)return;e.onmouseenter=()=>{const t=$('#tip');t.innerHTML=html;t.style.display='block';const r=e.getBoundingClientRect(),K=scale;let x=r.left/K+r.width/K/2-t.offsetWidth/2,y=r.top/K-t.offsetHeight-8;if(e.classList.contains('btn')){x=r.left/K-t.offsetWidth-10;y=r.bottom/K-t.offsetHeight+4}if(y<10)y=r.bottom/K+8;x=Math.max(30,Math.min(1890-t.offsetWidth,x));t.style.left=x+'px';t.style.top=y+'px'};e.onmouseleave=()=>$('#tip').style.display='none'}
let scale=1;function fit(){scale=Math.min(innerWidth/1920,innerHeight/1080);document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(scale-1)>.001?`scale(${scale})`:''}
addEventListener('resize',fit);addEventListener('hashchange',()=>load(cur()));
// 每件器物：左上 x,y，宽，高（own/it_*.webp 的位置），名牌中心 x，名牌 y
const POS={"mask": [67, 176, 117, 167, 125, 336], "tachi": [188, 227, 324, 116, 350, 336], "bell": [45, 366, 167, 200, 128, 560], "gun": [212, 448, 318, 118, 368, 560], "globe": [559, 160, 281, 405, 699, 560], "caddy": [923, 210, 152, 133, 999, 336], "mirror": [1149, 176, 165, 167, 1231, 336], "conch": [874, 428, 243, 144, 1006, 560], "helm": [1131, 370, 198, 196, 1230, 560], "jade": [341, 571, 160, 158, 421, 735], "clock": [601, 566, 159, 163, 680, 735], "astro": [840, 564, 145, 168, 912, 735]};
const lordX=i=>120+i*250;
fit();load(cur());
// #give：截图用，悬停在「赐予」上
if(location.hash==='#give'){load('mid');const b=$('#give');b.onmouseenter()}
