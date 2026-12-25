/* 百面神乐：数据 + 规则 + 渲染。规则数字与 README 一致 */
const UI='../../shared/ui/', EB=UI+'campaign_ui/effect_bundles/', ICO=k=>EB+k+'.webp';
const KN={g:'神面',o:'鬼面',m:'人面'}, PLACE={g:'供奉之地',o:'随行军队',m:'潜入城市'};
const BASE={g:60,o:100,m:80}, ROOT=10, HALF=5, FIX=120, SHOW=300, SHOWT=20, NEED=6;
const G='g',R='r',Y='y';
/* 效果行：[图标, 文字, 色]；最后一条 root 是生根后追加 */
const W3=['wood','神木：每回合 +3',G], M2=['wood','神木：每回合 -2',R], PO=['public_order','治安：-2（全派系）',R];
const YK={
 fox:{n:'白狐',come:'开局即在隐里',f:[0.501,0.203,0.125],
  g:{n:'稻荷明神',e:[['growth','增长：+20（所在行省）',G],['income','建筑收入：+8%（所在行省）',G],W3],root:['merc_replen','解锁招募：稻荷灵狐'],card:['inari_fox','稻荷灵狐']},
  o:{n:'九尾',e:[['magic','魔法之风：+10（所在军队）',G],['morale','敌军领导力：-6（所在军队周围）',G],PO],root:['character','获得传奇英雄：九尾']},
  m:{n:'白拍子',e:[['diplomacy','外交关系：+20（所在派系）',G],['subterfuge','获得视野（所在城市周边）',G],M2],root:['diplomacy','外交关系：+15（人类派系）']}},
 tengu:{n:'大天狗',come:'开局即在隐里',f:[.502,.252,.14],
  g:{n:'神乌明神',e:[['public_order','治安：+3（所在行省）',G],['campaign_movement','战役移动距离：+8%（所在行省的军队）',G],W3],root:['merc_replen','解锁招募：御先烏'],card:['misaki_crow','御先烏']},
  o:{n:'黑翼',e:[['campaign_movement','战役移动距离：+15%（所在军队）',G],['charge','冲锋加成：+15%（所在军队飞行部队）',G],PO],root:['character','获得传奇英雄：黑翼']},
  m:{n:'山伏',e:[['cotw_open_gates','围攻时城门自开（所在城市）',G],['subterfuge','获得视野（所在城市周边）',G],M2],root:['stalking','伏击成功率：+15%（全派系）']}},
 oni:{n:'山鬼',come:'占领一处矿山',f:[.506,.189,.155],
  g:{n:'金山明神',e:[['construction','建筑费用：-15%（所在行省）',G],['income','矿业收入：+25%（所在行省）',G],W3],root:['armour','护甲：+10（所在行省部队）']},
  o:{n:'赤角',e:[['melee','武器威力：+15%（所在军队）',G],['charge','冲锋加成：+20%（所在军队）',G],PO],root:['merc_replen','解锁招募：国崩巨鬼'],card:['kunikuzushi_oni','国崩巨鬼']},
  m:{n:'力士',e:[['diplomacy','外交关系：+25（所在派系）',G],['morale','驻军领导力：-8（所在城市）',G],M2],root:['melee','近战攻击：+6（全派系足轻）']}},
 kappa:{n:'河童',come:'占领一处河港',f:[.492,.183,.17],
  g:{n:'水分明神',e:[['growth','增长：+30（所在行省）',G],['public_order','治安：+2（所在行省）',G],W3],root:['growth','增长：+10（全派系）']},
  o:{n:'川太郎',e:[['attrition','敌军补员率：-12%（所在军队周围）',G],['battle_movement','速度：+10%（所在军队）',G],PO],root:['character','获得传奇英雄：川太郎']},
  m:{n:'药师',e:[['replenishment','补员率：+8%（全派系）',G],['subterfuge','获得视野（所在城市周边）',G],M2],root:['health_character','伤兵恢复：+10%（全派系）']}},
 spider:{n:'络新妇',come:'占领一处丝织地',f:[.5,.2,.14],
  g:{n:'机织明神',e:[['income','贸易收入：+15%（所在行省）',G],['construction','建造时间：-1 回合（所在行省）',G],W3],root:['resource_dyes','丝织品产量：+50%（全派系）']},
  o:{n:'八足',e:[['campaign_movement','敌军移动距离：-15%（所在军队周围）',G],['morale','敌军领导力：-4（所在军队周围）',G],PO],root:['character','获得传奇英雄：八足']},
  m:{n:'绢商',e:[['treasury','窃取所在城市收入：20%',G],['subterfuge','获得视野（所在城市周边）',G],M2],root:['treasury','贸易收入：+10%（全派系）']}},
 snow:{n:'雪女',come:'占领一处雪山行省',f:[0.503,0.150,0.144],
  g:{n:'白山明神',e:[['attrition','入侵敌军损耗：+4%（所在行省）',G],['siege_defence','围城坚守：+4 回合（所在行省）',G],W3],root:['resistance_physical','驻军物理抗性：+10%']},
  o:{n:'吹雪',e:[['phase_frostbite','近战附带冻伤（所在军队）',G],['attrition','敌军损耗：+6%（所在军队周围）',G],PO],root:['character','获得传奇英雄：吹雪']},
  m:{n:'新妇',e:[['diplomacy','外交关系：+40（所在派系）',G],['subterfuge','获得视野（所在城市周边）',G],M2],root:['diplomacy','与所在派系缔结军事同盟']}},
 armor:{n:'古铠',come:'击败背叛者的主力',f:[0.501,0.272,0.137],
  g:{n:'守户明神',e:[['siege_defence','驻军护甲：+15（所在行省）',G],['public_order','治安：+3（所在行省）',G],W3],root:['settlement','驻军规模：+2 队（全派系）']},
  o:{n:'空铠',e:[['armour','护甲：+15（所在军队）',G],['morale','领导力：+6（所在军队）',G],PO],root:['character','获得传奇英雄：空铠']},
  m:{n:'旧武士',e:[['morale','驻军领导力：-8（所在城市）',G],['experience','招募等级：+2（全派系武士）',G],M2],root:['variable_upkeep','维持费：-8%（全派系武士）']}},
 tree:{n:'古杉',come:'拥有 10 座神社',f:[0.494,0.217,0.139],
  g:{n:'御神木',w:6,e:[['public_order','治安：+4（所在行省）',G],['corruption_x','混沌腐化：-5（所在行省）',G],['wood','神木：每回合 +6',G]],root:['wood','刻面花费：-10%（全派系）']},
  o:{n:'迷林',e:[['stalking','伏击成功率：+25%（所在军队）',G],['hide_forest','部队在林中隐蔽（所在军队）',G],PO],root:['character','获得传奇英雄：迷林']},
  m:{n:'樵翁',e:[['construction','建筑费用：-5%（全派系）',G],['subterfuge','获得视野（所在城市周边）',G],M2],root:['technology','研究速度：+8%（全派系）']}}
};
const ORDER=['fox','tengu','oni','kappa','spider','snow','armor','tree'];
/* 开演结果：full 独占鳌头，half 并列第一时各取一半 */
const REALM={
 g:{n:'神之国',full:[['public_order','治安：+6（全派系）',G],['growth','增长：+30（全派系）',G]],half:[['public_order','治安：+3（全派系）',G],['growth','增长：+15（全派系）',G]]},
 o:{n:'夜之国',full:[['melee','武器威力：+12%（妖怪部队）',G],['variable_upkeep','维持费：-20%（妖怪部队）',G]],half:[['melee','武器威力：+6%（妖怪部队）',G],['variable_upkeep','维持费：-10%（妖怪部队）',G]]},
 m:{n:'人之国',full:[['income','建筑收入：+15%（全派系）',G],['diplomacy','外交关系：+40（人类派系）',G]],half:[['income','建筑收入：+7%（全派系）',G],['diplomacy','外交关系：+20（人类派系）',G]]},
 all:{n:'三界同席',full:[['public_order','治安：+4（全派系）',G],['income','建筑收入：+10%（全派系）',G],['merc_replen','解锁招募：麒麟（上限 2）',Y]]}};
const PRE={
 early:{turn:4,wood:100,shrines:2,kyoto:false,sel:'fox',pick:'g',arrived:['fox','tengu'],w:{},
  T:{g:['隐里','足川'],o:['御子亲军'],m:['高洲（背叛者）','京都（背叛者）']}},
 mid:{turn:38,wood:165,shrines:5,kyoto:false,sel:'oni',pick:'o',arrived:['fox','tengu','oni','kappa','spider'],
  w:{fox:{k:'g',t:10,at:'隐里'},spider:{k:'m',t:10,at:'京都（背叛者）'},tengu:{k:'o',t:7,at:'神乌队'},kappa:{k:'g',t:2,at:'辰港'}},
  T:{g:['梅原','足川','高洲','隐里','辰港'],o:['御子亲军','神乌队'],m:['京都（背叛者）','今津（魔王）']}},
 late:{turn:96,wood:460,shrines:11,kyoto:true,sel:'armor',pick:'m',arrived:ORDER.slice(),
  w:{fox:{k:'g',t:10,at:'隐里'},kappa:{k:'g',t:10,at:'辰港'},tengu:{k:'o',t:10,at:'神乌队'},oni:{k:'o',t:10,at:'御子亲军'},spider:{k:'m',t:10,at:'京都'},armor:{k:'m',t:10,at:'今津',crack:3},snow:{k:'g',t:4,at:'白山'}},
  T:{g:['京都','梅原','高洲','白山'],o:['御子亲军','神乌队','渡海军'],m:['玉海港（震旦）','南皋（震旦）','山陽城（山陽氏）']}}};
let S,ti=0,hist='';
const $=i=>document.getElementById(i);
function load(h){const p=PRE[h]||PRE.mid;S=JSON.parse(JSON.stringify(p));S.id=PRE[h]?h:'mid';S.show=0;S.realm=null;S.lead=null;S.note='';ti=0;render()}
/* ---------- 规则 ---------- */
const rooted=k=>S.w[k]&&S.w[k].t>=ROOT, intact=k=>rooted(k)&&!S.w[k].crack;
const nRoot=()=>ORDER.filter(rooted).length;
const mult=()=>1+.1*nRoot()-(intact('tree')&&S.w.tree.k=='g'?.1:0);
const cost=t=>Math.round(BASE[t]*mult());
const seats=()=>2+(S.shrines>=5)+(S.kyoto?1:0);
const used=()=>ORDER.filter(k=>S.w[k]&&!rooted(k)).length;
function income(){let a=[['基础',4],['神社 '+S.shrines+' 座',2*S.shrines]],g=0,m=0;
 for(const k of ORDER){const w=S.w[k];if(!w||w.crack)continue;if(w.k=='g')g+=YK[k].g.w||3;if(w.k=='m'&&w.t<ROOT)m-=2}
 if(g)a.push(['神面',g]);if(m)a.push(['人面',m]);return{n:a.reduce((s,x)=>s+x[1],0),a}}
const off=k=>S.w[k].t<HALF?40:80;
const tally=()=>{const c={g:0,o:0,m:0};ORDER.forEach(k=>{if(intact(k))c[S.w[k].k]++});return c};
function realm(){const c=tally(),x=Math.max(c.g,c.o,c.m);if(!x)return null;const top=['g','o','m'].filter(t=>c[t]==x);
 if(top.length==3)return x>=2?{n:REALM.all.n,e:REALM.all.full,all:1}:{n:'神、夜、人各半',e:top.map(t=>REALM[t].half[0])};
 if(top.length==1)return{n:REALM[top[0]].n,e:REALM[top[0]].full};
 return{n:top.map(t=>REALM[t].n.slice(0,1)).join('、')+'各半',e:top.flatMap(t=>REALM[t].half)}}
/* ---------- 图形件 ---------- */
function fig(k,opt={}){ // 1000×1000 坐标系，外层用 transform 缩放
 const y=YK[k],w=S.w[k],t=opt.type||(w&&w.k),[cx,cy,mw]=y.f;let h='<img class="yk" src="own/y_'+k+'.webp">';
 if(w&&!opt.type){const st=opt.th?(w.t>=2?1:0):w.t>=ROOT?2:w.t>=HALF?1.5:w.t>=2?1:0; if(st)h+=rootImg(w.k,st,cx,cy,mw)}
 if(t&&w&&w.crack)h+=[0,1].map(i=>`<img class="mk ck c${i}" src="own/m_${k}_${t}.webp" style="left:${(cx-mw/2)*1000}px;top:${cy*1000}px;width:${mw*1000}px">`).join('');
 else if(t)h+=`<img class="mk ${opt.type&&!w?'pre':''}" src="own/m_${k}_${t}.webp" style="left:${(cx-mw/2)*1000}px;top:${cy*1000}px;width:${mw*1000}px">`;
 return h}
function rootImg(t,st,cx,cy,mw){const r=RG[t][st==1?0:1],s=mw*1000/r.ow*1.04*(st==1.5?.94:1);
 return `<img class="rt rt-${t}" src="own/r_${t}_${st==1?0:1}.webp" style="left:${cx*1000-r.ox*s}px;top:${cy*1000-r.oy*s}px;width:${r.w*s}px;${st==1.5?'-webkit-mask-image:linear-gradient(#000 38%,transparent 66%);mask-image:linear-gradient(#000 38%,transparent 66%)':st==2?'-webkit-mask-image:linear-gradient(#000 60%,transparent 94%);mask-image:linear-gradient(#000 60%,transparent 94%)':''}">`}
const wic='<img class="wi" src="own/i_timber.webp">';
const line=e=>`<div class="ef ${e[2]||Y}"><img src="${e[0]=='wood'?'own/i_timber.webp':e[0]=='corruption_x'?ICO('corruption'):ICO(e[0])}"><span>${e[1]}</span></div>`;
/* ---------- 渲染 ---------- */
function render(){
 const inc=income(),k=S.sel,y=YK[k],w=S.w[k],here=S.arrived.includes(k),r=w&&w.t>=ROOT;
 document.body.className=S.show?'dawn':'';
 $('wood').innerHTML=wic+`<b>${S.wood}</b><i class="${inc.n>=0?'gc':'rc'}">(${inc.n>=0?'+':''}${inc.n})</i>`;
 $('wood').dataset.tip='神木|'+inc.a.map(x=>`${x[0]}：<i class="${x[1]<0?'rc':'gc'}">${x[1]<0?'':'+'}${x[1]}</i>`).join('<br>')+'<hr>另有来源：修复被焚的神社一次 +25。每多一面生根，刻面花费 +10%。';
 $('seat').innerHTML=`<img class="wi" src="own/i_root.webp"><span>神乐席</span><b>${used()} / ${seats()}</b>`;
 $('seat').dataset.tip='神乐席|未生根的面各占一席，生根后让出。<br>'+[['开局 2 席',1],['拥有 5 座神社 +1 席',S.shrines>=5],['收复京都 +1 席',S.kyoto]].map(a=>`<i class="${a[1]?'gc':'mc'}">${a[0]}</i>`).join('<br>');
 $('turn').textContent='第 '+S.turn+' 回合';
 /* 舞台 */
 $('fig').innerHTML=here?fig(k,{type:w?null:S.pick}):fig(k);$('fig').className=here?'':'dark';
 $('yname').textContent=here?(r&&!w.crack?y[w.k].n:y.n):y.n;
 let st='',gem='';
 if(!here)st=`<i class="mc">尚未现身　${y.come}</i>`;
 else if(!w)st='<i class="mc">素面 · 尚未赐面</i>';
 else st=`<img class="ti" src="own/i_${w.k}.webp">${KN[w.k]} · ${r&&!w.crack?'本为'+y.n:y[w.k].n}　<i class="mc">${w.at}</i>`;
 $('ystate').innerHTML=st;
 if(w){for(let i=0;i<ROOT;i++)gem+=`<img src="${UI}skins/default/dlc27_hef_asur_domination/dlc27_dilemma_${i<w.t?'active':'inactive'}.webp" class="${i<w.t?'on':''}">`;
  $('gems').innerHTML=gem;$('gtext').innerHTML=w.crack?`<i class="rc">面裂：${w.crack} 回合内不修补，${y.n}将离席作乱</i>`:r?'<i class="yc">已生根，不可再摘</i>':`<i class="yc">${ROOT-w.t} 回合后生根，此后不可再摘</i>`;if(S.lead==k)$('gtext').innerHTML=`<i class="yc">领舞中，${S.show} 回合后面将脱落</i>`}
 else{$('gems').innerHTML='';$('gtext').innerHTML=here?`<i class="mc">戴面 ${ROOT} 回合后生根</i>`:''}
 $('gems').dataset.tip='生根|戴满 10 回合，面与妖合为一体：追加生根效果，让出神乐席，不可再摘。唯有领舞岩户神乐，面才会脱落。';
 /* 三面 */
 ['g','o','m'].forEach(t=>{const d=y[t],on=w?w.k==t:S.pick==t,dim=!here||(w&&w.k!=t);const el=$('row_'+t);
  el.className='row '+(on&&here?'on ':'')+(dim?'dim':'')+(w&&w.crack&&w.k==t?' broke':'');
  el.querySelector('.rm').src=`own/m_${k}_${t}.webp`;
  el.querySelector('.rm').className='rm '+(w&&w.k==t?'gone':'');
  el.querySelector('.rh').innerHTML=`${KN[t]} · ${d.n}`;
  el.querySelector('.rc0').innerHTML=w?(w.k==t?`<i class="${w.crack?'rc':r?'yc':'gc'}">${w.crack?'面裂':r?'已生根':'佩戴中'}</i>`:''):wic+`<i class="${S.wood<cost(t)?'rc':''}">${cost(t)}</i>`;
  el.querySelector('.re').innerHTML=d.e.filter(e=>!(r&&w.k==t&&e===M2)).map(line).join('')+`<div class="ef ${r&&w.k==t&&!w.crack?'g':'y'}" ${d.card?`data-card="${d.card[0]}" data-cn="${d.card[1]}"`:''}><img src="${ICO(d.root[0]).replace(/.*wood\.webp/,'own/i_timber.webp')}"><span>生根：${d.root[1]}</span></div>`;
  el.dataset.tip=!here?`${KN[t]}|${y.n}尚未现身。`:w?(w.k==t?'':`${KN[t]} · ${d.n}|<i class="rc">${r?'面已生根，不可再换。':'须先摘下现在的面。'}</i>`):'';
 });
 /* 去处与按钮 */
 const ty=w?w.k:S.pick,L=S.T[ty];if(ti>=L.length)ti=0;
 $('plab').textContent=PLACE[ty];$('pval').textContent=w?w.at:L[ti];
 const cyc=here&&!w&&L.length>1;$('al').className='arr l'+(cyc?'':' no');$('ar').className='arr'+(cyc?'':' no');
 let bt='',c=0,why=[];
 if(!here){bt='赐面';why.push(`${y.n}尚未现身：${y.come}`)}
 else if(!w){bt='赐'+KN[ty];c=cost(ty);if(used()>=seats())why.push('神乐席已满：摘下一面，或等一面生根')}
 else if(w.crack){bt='修补面具';c=FIX}
 else if(r){bt='已生根';why.push('面已生根，不可再摘')}
 else{bt='摘面';c=off(k)}
 if(c&&S.wood<c)why.push(`神木不足：${S.wood} / ${c}`);
 $('go').innerHTML=bt+(c?`<span class="bc">${wic}<b class="${S.wood<c?'rc':''}">${c}</b></span>`:'');
 $('go').className='btn'+(why.length?' off':'');
 $('go').dataset.tip=why.length?`${bt}|<i class="rc">${why.join('<br>')}</i>`:!w?`赐${KN[ty]}|${y.n}以「${y[ty].n}」之名前往${L[ti]}。<br>占用一席神乐席，${ROOT} 回合后生根。`:w.crack?`修补面具|面具复原，恢复${y[w.k].n}的全部效果。`:`摘面|${y.n}恢复素面，失去现有效果，可另赐一面。<br><i class="yc">戴满 5 回合后，摘面花费由 40 升为 80。</i>`;
 $('go').onclick=why.length?null:act;
 /* 御客一列 */
 $('list').innerHTML=ORDER.map((q,i)=>{const a=S.arrived.includes(q),v=S.w[q];
  return `<div class="slot ${q==k?'sel':''} ${a?'':'lk'}" data-k="${q}" data-tip="${YK[q].n}|${!a?'<i class=rc>尚未现身</i><br>条件：'+YK[q].come:!v?'素面，尚未赐面':KN[v.k]+' · '+YK[q][v.k].n+'<br>'+v.at+'<br>'+(v.crack?'<i class=rc>面裂，剩 '+v.crack+' 回合</i>':v.t>=ROOT?'<i class=yc>已生根</i>':'生根 '+v.t+' / '+ROOT)}">
  <div class="pw"><div class="pf" style="--cx:${YK[q].f[0]*1000}px;--cy:${YK[q].f[1]*1000}px;--z:${.135/YK[q].f[2]}">${fig(q,{th:1})}</div></div>
  ${q==k?`<img class="gl" src="${UI}skins/default/dlc29_nag_mortarchs/candidate_portrait_selected.webp">`:''}<div class="fr"></div>
  ${!a?`<img class="lc" src="${UI}skins/default/lock.webp">`:v?(v.crack?'<img class="bd" src="own/i_crack.webp">':v.t>=ROOT?'<img class="bd" src="own/i_root.webp">':`<div class="bn">${v.t}/${ROOT}</div>`):''}</div>`}).join('');
 document.querySelectorAll('.slot').forEach(e=>e.onclick=()=>{S.sel=e.dataset.k;S.note='';ti=0;render()});
 /* 岩户神乐 */
 const ct=tally(),n=ct.g+ct.o+ct.m,rl=S.show?S.realm:realm();
 $('tl').innerHTML=['g','o','m'].map(t=>`<div data-tip="${KN[t]}|已生根且完好：${ct[t]}"><img src="own/i_${t}.webp"><b>${ct[t]}</b></div>`).join('');
 const cd=(ok,x,v)=>`<div class="cd ${ok?'ok':''}"><img src="${UI}skins/default/${ok?'icon_check_green_22px':'bullet_point_tick'}.webp" class="${ok?'':'un'}"><span>${x}</span><b>${v}</b></div>`;
 $('cond').innerHTML=S.show?`<div class="cd ok"><img src="${UI}skins/default/icon_hourglass.webp"><span>神乐余韵</span><b>${S.show} 回合</b></div>`+cd(1,'领舞',YK[S.lead][S.w[S.lead].k].n):cd(S.kyoto,'收复京都',(S.kyoto?1:0)+' / 1')+cd(n>=NEED,'生根且完好的面',n+' / '+NEED)+cd(intact(k),'领舞',intact(k)?y[w.k].n:'须选已生根者');
 $('rn').innerHTML=rl?(S.show?'':'<i class="mc">此刻开演　</i>')+rl.n:'<i class="mc">尚无生根的面</i>';
 $('reff').innerHTML=rl?rl.e.map(line).join(''):'';
 const kir=[...$('reff').children].find(e=>e.textContent.includes('麒麟'));if(kir){kir.dataset.card='kirin';kir.dataset.cn='麒麟'}
 const wy=[];if(S.show)wy.push('神乐余韵未尽：'+S.show+' 回合');else{if(!S.kyoto)wy.push('须收复京都');if(n<NEED)wy.push(`生根且完好的面不足：${n} / ${NEED}`);if(!intact(k))wy.push('须选一只面已生根且完好的妖怪领舞');if(S.wood<SHOW)wy.push(`神木不足：${S.wood} / ${SHOW}`)}
 $('show').innerHTML='开演'+`<span class="bc">${wic}<b class="${S.wood<SHOW?'rc':''}">${SHOW}</b></span>`;$('show').className='btn'+(wy.length?' off':'');
 $('show').dataset.tip='岩户神乐|'+(wy.length?`<i class="rc">${wy.join('<br>')}</i>`:`在京都开演，持续 ${SHOWT} 回合。最多的一种面决定天下的样貌，三种齐平则三界同席。<br><i class="yc">余韵尽时，领舞者${intact(k)?'「'+y[w.k].n+'」':''}的面脱落，可重新赐面。</i>`);
 $('show').onclick=wy.length?null:()=>{S.wood-=SHOW;S.realm=realm();S.show=SHOWT;S.lead=k;S.note='岩户已开，日光重临京都。';render()};
 $('note').textContent=S.note;
 $('d2').className='demo'+(S.shrines>=12&&S.arrived.length==8?' no':'');
 bindTips();
}
function act(){const k=S.sel,w=S.w[k],y=YK[k];
 if(!w){S.wood-=cost(S.pick);S.w[k]={k:S.pick,t:0,at:S.T[S.pick][ti]};S.note=`${y.n}戴上了${KN[S.pick]}，前往${S.T[S.pick][ti]}。`}
 else if(w.crack){S.wood-=FIX;delete w.crack;S.note=`${y[w.k].n}的面具已复原。`}
 else{S.wood-=off(k);delete S.w[k];S.pick=w.k;S.note=`${y.n}摘下了面具。`}
 render()}
function endTurn(){S.turn++;S.wood=Math.max(0,S.wood+income().n);const m=[];
 for(const k of ORDER){const w=S.w[k];if(!w)continue;
  if(w.crack){w.crack--;if(!w.crack){delete S.w[k];S.arrived=S.arrived.filter(x=>x!=k);m.push(`${YK[k].n}的面碎了，化作敌军作乱。`)}}
  else if(w.t<ROOT){w.t++;if(w.t==ROOT)m.push(`${YK[k].n}的${KN[w.k]}已生根，从此便是${YK[k][w.k].n}。`)}}
 if(S.show&&!--S.show){S.realm=null;const q=S.lead;S.lead=null;if(rooted(q)){delete S.w[q];m.push(`神乐余韵已尽，${YK[q].n}的面脱落，可重新赐面。`)}}
 S.note=m.join('　');render()}
function conquer(){if(S.shrines>=12&&S.arrived.length==8)return;S.shrines++;S.wood+=25;const q=ORDER.find(k=>!S.arrived.includes(k)&&(k!='tree'||S.shrines>=10));
 if(q)S.arrived.push(q);if(S.shrines>=8&&!S.kyoto){S.kyoto=true;S.note='京都已收复。'+(q?YK[q].n+'来到隐里。':'')}else S.note=q?YK[q].n+'来到隐里，等待赐面。':'神社已修复，神木 +25。';render()}
/* ---------- tooltip ---------- */
function bindTips(){document.querySelectorAll('[data-tip],[data-card]').forEach(e=>{e.onmouseenter=()=>tip(e);e.onmouseleave=()=>{const p=e.parentElement&&e.parentElement.closest('[data-tip]');$('tip').style.display='none';if(p&&p.matches(':hover'))tip(p)}})}
function tip(e){const c=e.dataset.card,T=$('tip');if(!c&&!e.dataset.tip)return;
 if(c)T.innerHTML=`<div class="tt">${e.dataset.cn}</div><img class="uc" src="../../shared/cards/${c}_0.webp"><div class="tb">${c=="kirin"?"三界同席期间可招募":"生根后可在有神社的行省招募"}</div>`;
 else{const[a,b]=e.dataset.tip.split('|');T.innerHTML=`<div class="tt">${a}</div><div class="tb">${b}</div>`}
 T.style.display='block';const s=document.body.getBoundingClientRect().width/1920||1,r=e.getBoundingClientRect(),W=T.offsetWidth,H=T.offsetHeight;
 let x=r.left/s+r.width/s/2-W/2,y=r.top/s-H-8;if(y<8)y=r.bottom/s+8;if(c){x=c=='kirin'?r.right/s-60:r.left/s-W-190;y=r.top/s-H/2}T.style.left=Math.max(8,Math.min(1912-W,x))+'px';T.style.top=Math.max(8,Math.min(1072-H,y))+'px'}
function boot(){
 ['g','o','m'].forEach(t=>$('row_'+t).onclick=()=>{if(S.arrived.includes(S.sel)&&!S.w[S.sel]){S.pick=t;ti=0;render()}});
 $('al').onclick=()=>{const n=S.T[S.pick].length;if(!S.w[S.sel]){ti=(ti+n-1)%n;render()}};$('ar').onclick=()=>{const n=S.T[S.pick].length;if(!S.w[S.sel]){ti=(ti+1)%n;render()}};
 $('d1').onclick=endTurn;$('d2').onclick=conquer;
 const go=()=>{const[a,...m]=location.hash.slice(1).split('-');load(a||'mid');
  /* 截图用：#mid-tengu、#late-fix-show 之类，依次执行 */
  m.forEach(x=>{if(YK[x])S.sel=x;else if(x=='act'){render();act()}else if(x=='show')$('show').click();else if('gom'.includes(x))S.pick=x;else if(x=='turn')endTurn();render()});if(m.includes('tip'))setTimeout(()=>tip(document.querySelector('#row_'+S.pick+' [data-card]')||$('go')),300)};
 addEventListener('hashchange',go);go()}
