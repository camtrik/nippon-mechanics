/* 数值集中在这里，README 的表与此一致 */
const N={gild:100,gildStep:20,douse:30,douseStep:15,income:8,tInk:8,tGold:12,back:60,units:4,th:[2,4,7],dip:10};
const FX='../../shared/ui/campaign_ui/effect_bundles/';
const DEF=[
 [{n:'净土',cap:'浮世',g:['technology','研究速度：+10%'],a:['melee','旧部近战攻击：+5']},
  {n:'大現州',cap:'高須',g:['ammo','铁炮、大筒弹药：+15%'],a:['campaign_movement','旧部军团战役移动距离：+10%']},
  {n:'厚木州',cap:'故隠里',g:['icon_stat_reload_time_force','铁炮、大筒装填时间：-10%'],a:['armour','旧部护甲：+10']},
  {n:'故廷州·京都',cap:'天阳神宫',foe:'叛臣占据',g:['diplomacy','与尼朋各派系外交：+20'],a:['morale','旧部领导力：+10']},
  {n:'御神森',cap:'御神木',g:['replenishment','补员速率：+8%'],a:['resistance_physical','旧部物理抗性：+10%']},
  {n:'嵐浜',cap:'大社',g:['trade_agreement','贸易收入：+20%'],a:['charge','旧部冲锋加成：+15%']}],
 [{n:'艾利提斯',cap:'艾利提斯失落群岛',g:['technology','研究速度：+10%'],a:['resistance_magic','旧部法术抗性：+15%']},
  {n:'巨龙群岛',cap:'巨龙群岛',g:['growth','增长：+20（全派系）'],a:['bonus_vs_large','旧部对大型加成：+12']},
  {n:'巨蛇河口',cap:'巨蛇河口',g:['trade_agreement','贸易收入：+25%'],a:['melee','旧部近战防御：+6']},
  {n:'玉江三角洲',cap:'玉江三角洲',g:['income','全派系建筑收入：+10%'],a:['weapon_damage','旧部武器威力：+10%']},
  {n:'天廷河原',cap:'天廷河原',g:['growth','增长：+30（全派系）'],a:['vigour','旧部体力消耗：-25%']},
  {n:'京畿路·巍京',cap:'巍京',g:['diplomacy','与震旦各派系外交：+40'],a:['attribute_causes_terror','旧部属性：引发恐惧']}]];
const TH={gold:[['ammo','铁炮、大筒弹药：+20%'],['ranged_damage','铁炮、大筒威力：+15%'],['diplomacy','与外海各派系外交：+40']],
          ash:[['weapon_damage','旧部武器威力：+10%'],['replenishment','旧部胜战后补员：+15%'],['attribute_unbreakable','旧部属性：不溃']]};
const L=(st,own=1)=>({st,own:!!own,lit:st=='ash'});
const PRE={
 early:()=>({turn:2,gold:100,tab:0,sel:2-1,s:[[L('ink',0),L('ink'),L('ink',0),L('ink',0),L('ink',0),L('ink',0)],Array.from({length:6},()=>L('ink',0))],c:[[],[]]}),
 mid:()=>({turn:41,gold:165,tab:0,sel:2,s:[[L('gold'),L('ash'),L('ink'),L('ink',0),L('ink',0),L('ink',0)],Array.from({length:6},()=>L('ink',0))],c:[[4,3],[]]}),
 late:()=>({turn:118,gold:310,tab:1,sel:2,s:[[L('gold'),L('ash'),L('ash'),L('gold'),L('gold'),L('ash')],[L('gold'),L('ash'),L('ink'),L('ink',0),L('ink',0),L('ink',0)]],c:[[7,null,4,null,8],[5,2]]})};
let S,anim=null;
const $=q=>document.querySelector(q);
const all=()=>[...S.s[0],...S.s[1]];
const cnt=k=>all().filter(l=>l.st==k).length;
const gildCost=()=>N.gild+N.gildStep*cnt('gold');
const douseCost=()=>N.douse+N.douseStep*cnt('ash');
const income=()=>N.income*cnt('gold');
const unified=()=>S.s[0].every(l=>l.own);
/* 折缝：只有魔王亲手点的火会蔓延，延烧成的焦土不再往外烧 */
function sync(){S.s.forEach((s,k)=>{for(let i=0;i<5;i++){const a=s[i],b=s[i+1],live=(a.st=='ash'&&a.lit&&b.st!='ash')||(b.st=='ash'&&b.lit&&a.st!='ash');
  if(!live)S.c[k][i]=null;else if(S.c[k][i]==null)S.c[k][i]=lim(k,i)}})}
const cold=(k,i)=>S.s[k][i].st=='ash'?i+1:i;           /* 折缝没焦的那一扇 */
const lim=(k,i)=>S.s[k][cold(k,i)].st=='gold'?N.tGold:N.tInk;

const art=(k,i,st)=>`url(own/l${k}${i}_${st}.webp)`;
function burnLayer(k,i,p,right){           /* p：烧进这一扇的比例 */
  const x=p*286;return `<div class="burn ${right?'flip':''}"><div class="cut" style="-webkit-mask-position:${x-1125}px 0;mask-position:${x-1125}px 0"><div class="im" style="background-image:${art(k,i,'ash')}"></div></div></div><div class="edge ${right?'flip':''}" style="${right?'right':'left'}:${x-75}px"></div>`}
function gildLayer(k,i,p){const x=p*286;return `<div class="burn"><div class="cut" style="-webkit-mask-position:${x-1125}px 0;mask-position:${x-1125}px 0"><div class="im" style="background-image:${art(k,i,'gold')}"></div></div></div>`}

function draw(){
  const k=S.tab;
  $('#res span').innerHTML=`${S.gold} <i>(+${income()})</i>`;
  $('#tabs').innerHTML=['尼朋六扇','外海六扇'].map((t,j)=>{const lock=j==1&&!unified();const m=Math.min(...S.c[j].filter(v=>v!=null));
    return `<div class="tab ${k==j?'on':''} ${lock?'off':''}" style="left:${j*330+5}px" data-tab="${j}" ${lock?'data-tip="lock"':m<99?`data-tip="tabfire${j}"`:''}>${lock?'<img src="../../shared/ui/skins/default/lock.webp">':''}${t}${m<99&&k!=j?`<b><img src="own/ic_ember.webp">${m} 回合</b>`:''}</div>`}).join('');
  $('#screen').innerHTML=S.s[k].map((l,i)=>{const d=DEF[k][i],b=i%2;let lay='';
    if(anim&&anim.k==k&&anim.i==i){lay=anim.to=='ash'?burnLayer(k,i,anim.p,anim.right):gildLayer(k,i,anim.p)}
    else{if(i>0&&S.c[k][i-1]!=null&&l.st!='ash')lay+=burnLayer(k,i,.05+.42*(1-S.c[k][i-1]/lim(k,i-1)),0);
         if(i<5&&S.c[k][i]!=null&&l.st!='ash')lay+=burnLayer(k,i,.05+.42*(1-S.c[k][i]/lim(k,i)),1)}
    const mk=!l.own?(d.foe?`<div class="mk r">${d.foe}</div>`:`<div class="mk"><img src="../../shared/ui/skins/default/lock.webp">未取得</div>`):l.st=='ink'&&!(anim&&anim.i==i)?`<div class="mk y"><img src="../../shared/ui/skins/default/cp1_cth_shang_yang/icon_alert_message.webp">待定夺</div>`:'';
    return `<div class="leaf ${b?'b':'a'} ${l.st} ${l.own?'':'far'} ${S.sel==i?'sel':''}" style="left:${i*286}px" data-leaf="${i}" data-tip="leaf${i}"><div class="pic"><div class="im base" style="background-image:${art(k,i,l.st)}"></div>${lay}</div><div class="fr"></div><div class="hl"></div><div class="np ${d.n.length>5?'long':''}">${d.n}</div>${mk}</div>`}).join('');
  $('#creases').innerHTML=S.c[k].map((v,i)=>{if(v==null)return '';const c=douseCost(),off=S.gold<c||v==lim(k,i);
    return `<div class="cr ${v<=3?'hot':''}" style="left:${102+(i+1)*286}px" data-tip="cr${i}"><div class="n">${v}</div><img class="hg" src="../../shared/ui/skins/default/icon_hourglass.webp"><div class="sb ${off?'off':''}" data-douse="${i}" data-tip="ds${i}"><img src="own/ic_bucket.webp">压火<div class="cost ${S.gold<c?'no':''}"><img src="own/ic_gold.webp">${c}</div></div></div>`}).join('');
  side();
}
const fx=(ic,t,c='')=>`<div class="fx ${c}"><img src="${ic.startsWith('own')?ic:FX+ic+'.webp'}" alt=""><span>${t}</span></div>`;
function side(){
  const k=S.tab,i=S.sel,l=S.s[k][i],d=DEF[k][i],g=gildCost();
  const canG=l.own&&l.st=='ink'&&S.gold>=g,canA=l.own&&l.st!='ash';
  $('#act-gold').className='act'+(l.st=='ash'||!l.own?' dim':'');
  $('#act-gold').innerHTML=`<div class="card"><img src="../../shared/cards/teppo_samurai_0.webp"></div><div class="body"><div class="rib gold">人治天下</div><div class="rows">${fx(...d.g)}${fx('income','该地建筑收入：+25%')}${fx('public_order','该地公共秩序：+4')}${fx('own/ic_gold.webp',`金箔：每回合 +${N.income}`)}</div>
    <div class="btn ${canG?'':'off'}" data-do="gild" data-tip="gild">${l.st=='gold'?'已贴金':'贴金'}${l.st=='ink'?`<div class="cost ${S.gold<g?'no':''}"><img src="own/ic_gold.webp">${g}</div>`:''}</div></div>`;
  $('#act-ash').className='act'+(!l.own?' dim':'');
  $('#act-ash').innerHTML=`<div class="body"><div class="rib ash">旧部归来</div><div class="rows">${fx('army',l.st=='ash'&&!l.lit?'旧部未归':`旧部武士归队：${N.units} 队`,l.st=='ash'&&!l.lit?'bad':'u')}${fx(...d.a)}${fx('income','该地建筑收入：-50%','bad')}${fx('public_order','该地公共秩序：-6','bad')}${fx('corruption_chaos','该地混沌腐蚀：+4','bad')}</div>
    <div class="btn ${canA?'':'off'}" data-do="burn" data-tip="burn">${l.st=='ash'?'已成焦土':'放火'}</div></div><div class="card"><img src="own/card_ash.webp"><div class="cnt">${l.st=='ash'&&!l.lit?0:N.units} 队</div></div>`;
  const near=[i-1,i].filter(j=>j>=0&&j<5&&S.c[k][j]!=null&&l.st!='ash').map(j=>S.c[k][j]);
  let st=!l.own?[`取得${d.cap} 0 / 1`,d.foe?'r':'y']:l.st=='gold'?['已贴金','g']:l.st=='ash'?[l.lit?'焦土':'延烧成焦土','r']:['待定夺','y'];
  if(near.length&&l.own)st=[`${Math.min(...near)} 回合后烧到`,Math.min(...near)<=3?'r':st[1]];
  $('#sel').className=l.st=='ash'?'ash':'';$('#sel').innerHTML=`${d.n}<small class="${st[1]}">${st[0]}</small>`;
  for(const w of ['gold','ash']){const n=cnt(w);
    $('#sum-'+w).innerHTML=`<div class="hd"><img src="own/ic_${w=='gold'?'screen_gold':'screen_ash'}.webp">${w=='gold'?'金屏':'焦屏'}<b>${n} / 12</b></div>`+TH[w].map((t,j)=>`<div class="th ${n>=N.th[j]?'on':''}"><div class="k">${N.th[j]}</div>${t[1]}</div>`).join('')+(w=='ash'&&n?`<div class="dip"><img src="${FX}diplomacy.webp"><span>与各派系外交：-${N.dip*n}</span></div>`:'')}
  $('#d-take').className='mb'+(l.own?' off':'');
}
function run(i,to,right,done){const t0=performance.now(),k=S.tab,D=to=='ash'?1700:1100;(function f(){const p=Math.min(1,(performance.now()-t0)/D);anim={k,i,to,right,p:.05+p*1.2};if(p<1){draw();setTimeout(f,24)}else{anim=null;done();draw()}})()}
function act(w){if(anim)return;const k=S.tab,i=S.sel,l=S.s[k][i];
  if(w=='gild'){const g=gildCost();if(!l.own||l.st!='ink'||S.gold<g)return;S.gold-=g;run(i,'gold',0,()=>{l.st='gold';[i-1,i].forEach(j=>{if(S.c[k][j]!=null)S.c[k][j]=N.tGold});sync()})}
  if(w=='burn'){if(!l.own||l.st=='ash')return;if(l.st=='gold')S.gold+=N.back;run(i,'ash',i<5&&S.s[k][i+1].st=='ash'&&!(i>0&&S.s[k][i-1].st=='ash'),()=>{l.st='ash';l.lit=true;sync()})}}
function turn(){if(anim)return;S.turn++;S.gold+=income();const hit=[];
  S.c.forEach((c,k)=>c.forEach((v,i)=>{if(v!=null){c[i]=v-1;if(c[i]<=0)hit.push([k,cold(k,i),S.s[k][i+1].st=='ash'])}}));
  const here=hit.filter(h=>h[0]==S.tab);
  const fin=()=>{hit.forEach(([k,i])=>{const l=S.s[k][i];if(l.st!='ash'){l.st='ash';l.lit=false}});S.c.forEach((c,k)=>c.forEach((v,i)=>{if(v!=null&&v<=0)c[i]=null}));sync()};
  if(here.length)run(here[0][1],'ash',here[0][2],fin);else{fin();draw()}}

/* tooltip */
function tip(id){const k=S.tab,l=S.s[k][S.sel],d=DEF[k][S.sel];
  if(id=='res')return `<h4>金箔</h4>金屏：<span class="g">每回合 +${income()}</span><br>占领定居点：<span class="g">+15</span><br>洗劫定居点：<span class="g">+30</span><br>拆毁神社：<span class="g">+40</span>`;
  if(id=='help')return `<h4>天下图屏风</h4>取得一地首府，便可定夺屏风上的那一扇。贴金归人治，放火唤旧部，二者只能择一。焦屏的火会烧向相邻的扇面。`;
  if(id=='lock')return `<h4>外海六扇</h4>统一尼朋后展开<br><span class="r">已取得 ${S.s[0].filter(x=>x.own).length} / 6</span>`;
  if(id.startsWith('tabfire'))return `火势将在 ${Math.min(...S.c[+id.slice(7)].filter(v=>v!=null))} 回合后越过折缝`;
  if(id=='gild'){if(l.st=='gold')return '这一扇已经贴金';if(l.st=='ash')return '<span class="r">焦屏无法再贴金</span>';if(!l.own)return `<span class="r">需取得：${d.cap}</span>`;
    return S.gold<gildCost()?`<span class="r">金箔不足：${S.gold} / ${gildCost()}</span>`:`<h4>贴金</h4>花费 ${gildCost()} 金箔。每多一扇金屏，下一扇花费 +${N.gildStep}。<br>相邻的火势退回 ${N.tGold} 回合。`}
  if(id=='burn'){if(l.st=='ash')return '这一扇已成焦土';if(!l.own)return `<span class="r">需取得：${d.cap}</span>`;
    return `<h4>放火</h4>旧部武士 ${N.units} 队可立即招募，旧部武士单位上限 +${N.units}。${l.st=='gold'?`<br><span class="g">熔回金箔：+${N.back}</span>`:''}<br><span class="r">无法复原。火会烧向相邻的扇面。</span>`}
  if(id.startsWith('ds')){const i=+id.slice(2);if(S.c[k][i]==lim(k,i))return '火势尚未抬头';return S.gold<douseCost()?`<span class="r">金箔不足：${S.gold} / ${douseCost()}</span>`:`<h4>压火</h4>这道折缝的火势退回 ${lim(k,i)} 回合。每多一扇焦屏，花费 +${N.douseStep}。`}
  if(id.startsWith('cr')){const i=+id.slice(2),t=DEF[k][cold(k,i)];return `<h4>火势</h4>${S.c[k][i]} 回合后烧到${t.n}。<br><span class="r">延烧成的焦土不会唤回旧部，也不再往外烧。</span>`}
  if(id.startsWith('leaf')){const i=+id.slice(4),x=S.s[k][i],t=DEF[k][i];if(!x.own)return `<h4>${t.n}</h4>${t.foe?'<span class="r">背叛魔王的家臣据守于此</span><br>':''}<span class="y">需取得：${t.cap}</span>${x.st=='ink'?'<br>火若先烧到，守军兵力 -50%，此扇再不能贴金。':''}`;return `<h4>${t.n}</h4>${{ink:'<span class="y">待定夺：贴金或放火</span>',gold:`<span class="g">${t.g[1]}</span>`,ash:`<span class="g">${t.a[1]}</span>`}[x.st]}`}
  return ''}
const T=$('#tip');let tipEl=null;
document.addEventListener('mousemove',e=>{const el=e.target.closest('[data-tip]');if(!el){T.style.display='none';return}
  T.innerHTML=tip(el.dataset.tip);T.style.display='block';const z=scale(),x=e.clientX/z+18,y=e.clientY/z+20;
  T.style.left=Math.min(x,1920-T.offsetWidth-8)+'px';T.style.top=Math.min(y,1080-T.offsetHeight-8)+'px'});
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let el;if(anim)return;
  if(el=q('[data-douse]')){const i=+el.dataset.douse,c=douseCost(),k=S.tab;if(S.gold>=c&&S.c[k][i]<lim(k,i)){S.gold-=c;S.c[k][i]=lim(k,i);draw()}return}
  if(el=q('[data-tab]')){const j=+el.dataset.tab;if(j==1&&!unified())return;S.tab=j;draw();return}
  if(el=q('[data-do]'))return act(el.dataset.do);
  if(el=q('[data-leaf]')){S.sel=+el.dataset.leaf;draw();return}
  if(q('#d-turn'))return turn();
  if(q('#d-take')){S.s[S.tab][S.sel].own=true;draw()}});
const scale=()=>Math.min(innerWidth/1920,innerHeight/1080);
function fit(){const k=scale();document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(k-1)>.001?`scale(${k})`:''}
function load(){const h=location.hash.slice(1).split('-');anim=null;S=(PRE[h[0]]||PRE.mid)();sync();
  if(h[1]=='burning')anim={k:S.tab,i:S.sel,to:'ash',right:0,p:.55};   /* 截图用：定格在烧到一半 */
  if(h[1]=='tip'){draw();T.innerHTML=tip(h[2]);T.style.display='block';T.style.left=(+h[3]||900)+'px';T.style.top=(+h[4]||600)+'px';return}
  draw()}
addEventListener('resize',fit);addEventListener('hashchange',load);fit();load();
