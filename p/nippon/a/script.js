const FX='../../shared/ui/campaign_ui/effect_bundles/',SK='../../shared/ui/skins/default/';
const $=q=>document.querySelector(q);
const RANK=['小神','明神','大明神'],rk=w=>w>=8?2:w>=4?1:0;
const SHOW=[40,70,110],ORDER=[2,4,6],CURSE=[6,8,10],LIMIT=10;
// 每位神：在社一条、出阵一条规则、作祟一条规则；f = 小图取景 [放大倍数, 左%, 上%]
const GOD={
 boar:{n:'山猪神',home:0,rest:['construction','本省建筑花费',['-10%','-20%','-30%']],march:['wallbreaker','攻城时城门开战即破，无需攻城器械'],curse:['ruin_spread','所在地每回合毁去一座建筑'],bad:'城门开战即破'},
 crow:{n:'御先乌',home:1,rest:['vision','本省与邻省视野',['+30%','+60%','全开']],march:['campaign_movement','全军可翻越山岭，不受地形阻挡'],curse:['campaign_movement','所在地所有军队移动力：-50%']},
 serpent:{n:'大蛇神',home:2,rest:['income','本省农田收入',['+10%','+20%','+30%']],march:['artillery','战场必降大雨，敌我火器射程：-40%'],curse:['attrition','所在地洪水不退，驻军每回合损耗：10%']},
 fox:{n:'灵狐',home:3,rest:['growth','本省增长',['+20','+40','+60']],march:['icon_effects_ambush','行军时敌军看不见，伏击成功率：+30%'],curse:['income','所在地收入与增长归零']},
 koma:{n:'狛犬',home:4,rest:['siege_defence','本省驻军队数',['+2','+4','+6']],march:['attribute_unbreakable','守方时，神舆周围的部队不会溃逃'],curse:['replenishment','所在地所有军队无法补员与招募']},
 kirin:{n:'麒麟',home:5,rest:['magic_campaign','本省魔法之风',['+5','+10','+15']],march:['magic','每 60 秒落雷，击中敌军最密集处'],curse:['attrition','所在地雷暴不息，军队每回合损耗：15%']}
};
const CROP={ // 小图取景：[取景宽占全图%, 中心x%, 中心y%]
 boar:{rest:[22,31,43],march:[24,18,44],curse:[20,26,30]},crow:{rest:[18,28,28],march:[14,24,31],curse:[18,30,18]},
 serpent:{rest:[26,42,49],march:[18,22,20],curse:[20,26,28]},fox:{rest:[18,25,33],march:[17,17,29],curse:[14,22,36]},
 koma:{rest:[22,38,31],march:[18,22,18],curse:[20,29,22]},kirin:{rest:[16,35,25],march:[16,23,20],curse:[14,26,21]}
};
const PN=['高须','海门','深森','御神森','大社','天阳神宫','香江','南皋'];
let S,sel,preset='mid',msg='',nid=1;
const mk=(k,o={})=>Object.assign({id:nid++,k,w:0,st:'rest',home:GOD[k]?GOD[k].home:null,away:0,army:null,loc:null,left:0,copy:false},o);
function load(p){
  preset=p;nid=1;
  const own=n=>PN.map((_,i)=>i<n), army=PN.map(()=>null);
  if(p==='early'){S={own:[1,1,0,0,0,0,0,0],army,g:[mk('boar',{w:2}),mk('crow',{w:0}),mk('serpent',{w:1}),mk('fox',{w:1}),mk('koma',{w:3}),mk('kirin',{w:4})]};S.army[0]='高须众';sel={g:1}}
  else if(p==='late'){S={own:[1,1,1,1,1,1,1,1],army,g:[mk('boar',{w:9}),mk('crow',{w:5}),mk('serpent',{w:6}),mk('fox',{w:4}),mk('koma',{w:0,kept:6,st:'curse',home:4,away:7,left:8,loc:{t:'enemy',n:'长城北门'}}),mk('kirin',{w:8,st:'march',away:3,army:'神宫备',loc:{t:'enemy',n:'蔚京近郊'}}),mk('fox',{w:0,st:'march',copy:true,home:null,army:'远征先手',loc:{t:'void',i:6}})]};S.army[0]='高须众';sel={g:7}}
  else{S={own:[1,1,1,1,0,0,0,0],army,g:[mk('boar',{w:5,st:'march',away:4,army:'高须众',loc:{t:'enemy',n:'大社山门'}}),mk('crow',{w:3}),mk('serpent',{w:1}),mk('fox',{w:6}),mk('koma',{w:3}),mk('kirin',{w:4})]};S.army[1]='海门众';sel={g:1}}
  msg={early:'第 6 回合。高须众停在高须，山猪神还在社里。',mid:'第 41 回合。高须众抬着山猪神围住大社。',late:'第 118 回合。灵狐的分灵渡海到了香江。'}[p];
  draw(true)
}
const god=id=>S.g.find(g=>g.id===id);
const homeOwned=g=>g.copy||S.own[g.home];
const residents=i=>S.g.find(g=>g.st==='rest'&&g.home===i);
const away=i=>S.g.find(g=>g.st!=='rest'&&!g.copy&&g.home===i);
const limit=()=>{const n=new Set(S.g.filter(g=>!g.copy&&g.home!==null&&S.own[g.home]).map(g=>g.id)).size;return n>=6?3:n>=3?2:1};
const out=()=>S.g.filter(g=>g.st!=='rest');
const locName=g=>g.loc.t==='home'?PN[g.home]:g.loc.t==='void'?PN[g.loc.i]:g.loc.n;
const ic=(n)=>`<img src="${n.includes('/')?n:FX+n+'.webp'}">`;
const fx=(i,t,c='')=>`<div class="fx ${c}">${ic(i)}<div class="t">${t}</div></div>`;
const tip=t=>`data-tip="${t.replace(/"/g,'&quot;')}"`;
const art=(k,st)=>`own/${k}_${st}.webp`;
function crop(k,st,w,h){ // 从场景画里取头部小图
  const c=(CROP[k]||{})[st]||[36,34,30],W=w*100/c[0],H=W*9/16; // c=[取景宽占全图%, 中心x%, 中心y%]
  const cl=(p,box,full)=>Math.min(0,Math.max(box-full,box/2-full*p/100));
  return `background-image:url(${art(k,st)});background-size:${W}px ${H}px;background-position:${cl(c[1],w,W)}px ${cl(c[2],h,H)}px`}

function view(){ // 当前选中：神，或空省
  if(sel.g){const g=god(sel.g);if(g)return{g}}
  return{p:sel.p??0}}
let lastArt='';
function setArt(k,off){
  const u=k==='void'?'own/void.webp':k;
  if(u!==lastArt){
    const a=$('#art'),b=$('#art2');
    if(lastArt){b.style.transition='none';b.style.backgroundImage=a.style.backgroundImage;b.classList.add('on');b.offsetWidth;b.style.transition='';b.classList.remove('on')}
    a.style.backgroundImage=`url(${u})`;lastArt=u}
  $('#art').className=off?'off':''}

function draw(){
  const v=view(),g=v.g,lim=limit(),o=out();
  // 画面
  g?setArt(art(g.k,g.st),!homeOwned(g)):setArt('void',false);
  // 左上神舆架
  let h='';
  for(let i=0;i<3;i++){const y=88+i*96,x=o[i];
    if(x){const cur=g&&x.id===g.id;
      h+=`<div class="slot ${cur?'on':''}" style="top:${y}px" data-g="${x.id}" ${tip(`<h4>${GOD[x.k].n}${x.copy?' · 分灵':''}</h4>${x.st==='curse'?`<span class=r>作祟于${locName(x)}，还有 ${x.left} 回合</span><br>击败它，神会回到神舆上`:`${x.army}抬着，现在${locName(x)}${x.copy?'':`<br>离社 ${x.away} 回合`}`}`)}><div class="fr"></div><div class="pt" style="${crop(x.k,x.st,54,54)}"></div><div class="n">${GOD[x.k].n}${x.copy?'分灵':''}</div><div class="s ${x.st==='curse'?'r':''}">${x.st==='curse'?`作祟 · ${locName(x)}`:`${x.army} · ${locName(x)}`}</div></div>`}
    else if(i<lim)h+=`<div class="slot free" style="top:${y}px" ${tip('<h4>空的神舆</h4>选一座有军队停驻的社，请神上舆')}><div class="fr"></div><img class="ic" src="own/ic_mikoshi.webp"><div class="n">空神舆</div><div class="s">可请一位神</div></div>`;
    else h+=`<div class="slot lk" style="top:${y}px" ${tip(`<h4>神舆尚未造成</h4>境内有神之省：<span class=r>${S.g.filter(g=>!g.copy&&g.home!==null&&S.own[g.home]).length} / ${i===1?3:6}</span>`)}><div class="fr"></div><img class="ic" src="own/ic_mikoshi.webp"><div class="n">神舆未成</div><div class="s">有神之省 ${S.g.filter(g=>!g.copy&&g.home!==null&&S.own[g.home]).length} / ${i===1?3:6}</div></div>`}
  $('#slots').innerHTML=h;
  // 右栏
  $('#info').innerHTML=g?infoGod(g):infoVoid(v.p);
  // 操作
  $('#act').innerHTML=g?actGod(g,lim,o):actVoid(v.p);
  // 下排
  h='';
  PN.forEach((n,i)=>{const own=S.own[i],r=residents(i),a=away(i);let cls='',in_='',pl='',pc='',t='',id=r?r.id:a?a.id:0;
    const on=g?(!g.copy&&g.home===i):v.p===i;
    if(!own){cls='lk';in_=(r?`<div class="pic" style="${crop(r.k,'rest',134,140)}"></div>`:`<div class="pic" style="background-image:url(own/niche.webp);background-size:140px 140px;background-position:center"></div>`);pl=r?GOD[r.k].n:'无神';t=`<h4>${n}</h4><span class=r>未占领</span><br>${r?`攻下它，${GOD[r.k].n}便归你供奉`:'这片土地没有神，占领后须抬一位神来安座'}`}
    else if(r){in_=`<div class="pic" style="${crop(r.k,'rest',134,140)}"></div>`;pl=`${GOD[r.k].n} · ${r.w}`;t=`<h4>${n} · ${GOD[r.k].n}</h4>神威 ${r.w} / 10（${RANK[rk(r.w)]}）<br>${S.army[i]?`<span class=g>${S.army[i]}停驻于此，可以请神</span>`:'<span class=m>没有军队停驻</span>'}`}
    else{cls='em';in_=`<div class="pic" style="background-image:url(own/niche.webp);background-size:140px 140px;background-position:center"></div>`;
      if(a){pc=a.away>=LIMIT||a.st==='curse'?'r':'y';pl=a.st==='curse'?`神在作祟`:a.away>=LIMIT?'空社 · 妖怪作乱':`空社 ${a.away} / ${LIMIT}`;t=`<h4>${n}</h4>${GOD[a.k].n}离社 ${a.away} 回合<br><span class=r>公共秩序：-${Math.min(a.away,LIMIT)}</span><br>${a.away>=LIMIT?'<span class=r>妖怪正在作乱</span>':`满 ${LIMIT} 回合，妖怪作乱`}`}
      else{{const c=S.g.find(x=>x.st==='march'&&x.loc.t==='void'&&x.loc.i===i);pl=c?'神舆已到':'无神';pc=c?'y':'r'}t=`<h4>${n}</h4><span class=r>这里没有神</span><br>抬一位神到此安座`}}
    h+=`<div class="hk ${cls} ${g&&g.st==='march'&&g.loc.t==='void'&&g.loc.i===i?'to':''} ${on?'on':''}" style="left:${i*216}px" data-${id?'g':'p'}="${id||i}" ${tip(t)}>${in_}${own&&a?`<img class="mk" src="own/${a.st==='curse'?'ic_curse':'ic_mikoshi'}.webp">`:''}<div class="fr"></div>${own?'':`<img class="lock" src="${SK}icon_padlock.webp">`}<div class="pv">${n}</div><div class="pl ${pc}">${pl}</div></div>`});
  $('#shrines').innerHTML=h;
  demo(g)
}
const secs=(g,on)=>{const G=GOD[g.k],r=rk(g.w),R=(a,t)=>a[r];
  const H=(k,icn,t,b)=>`<div class="sec ${k} ${on===k?'on':''}"><div class="h"><img src="own/${icn}.webp"><span>${t}</span></div>${b}</div>`;
  const cr=CURSE[r];
  return H('rest','ic_shrine','在社，保一省平安',fx(G.rest[0],`${G.rest[1]}：${G.rest[2][r]}`)+fx('public_order',`本省公共秩序：+${ORDER[r]}`))
  +H('march','ic_mikoshi','上舆，随军出阵',fx(G.march[0],G.march[1])+fx('general_ability',`神明在神舆处显现：${SHOW[r]} 秒，每战一次`)+(on==='march'&&!g.copy?fx('public_order_outraged',`${PN[g.home]}空社 ${g.away} 回合，公共秩序：-${Math.min(g.away,LIMIT)}`,'bad'):on==='march'?fx('own/ic_shrine.webp','本社仍有神坐镇，不会空社'):''))
  +H('curse','ic_curse','落地，化为祟神',fx(G.curse[0],G.curse[1],'bad')+fx('attribute_causes_terror',`不分敌我，见军队就打，${on==='curse'?`还有 ${g.left}`:`持续 ${cr}`} 回合`,'bad')+(on==='curse'?(g.copy?'':fx('public_order_outraged',`${PN[g.home]}空社 ${g.away} 回合，公共秩序：-${Math.min(g.away,LIMIT)}`,'bad'))+fx('own/bell.webp',`亲手击败它：神回到神舆，神威留下 ${Math.floor((g.kept||0)/2)} 点`,'y'):''))};
function infoGod(g){const G=GOD[g.k],ow=homeOwned(g);
  const st=!ow?`<span class=m>${PN[g.home]}尚未占领</span>`:g.st==='rest'?`坐镇${PN[g.home]}`:g.st==='march'?`在${g.army}的神舆上 · ${locName(g)}`:`<span class=r>正在${locName(g)}作祟</span>`;
  let b='';for(let i=1;i<=10;i++)b+=`<i class="${i===4||i===8?'big':''} ${i<=g.w?'':'no'}"></i>`;
  const nx=g.w<4?`再得 ${4-g.w} 点升为明神`:g.w<8?`再得 ${8-g.w} 点升为大明神`:'满 8 点可以分灵';
  return `<div id="rib" class="${ow?'':'off'}">${G.n}${g.copy?' · 分灵':''}</div><div id="sub">${st}</div><div id="bells" ${tip(`<h4>神威 ${g.w} / 10</h4>抬着神打赢一仗：<span class=g>+1</span><br>以少胜多，或击败传奇领主：<span class=g>+2</span><br>落地作祟：<span class=r>归零</span>，由你亲手镇伏则留一半<br><span class=y>${nx}</span>`)}><u>神威</u>${b}<b>${RANK[rk(g.w)]}</b></div>${secs(g,ow?g.st:'')}`}
function infoVoid(i){const ow=S.own[i];
  return `<div id="rib" class="off">${PN[i]}</div><div id="sub">${ow?'<span class=r>没有神的土地</span>':'<span class=m>尚未占领</span>'}</div>
  <div class="sec ${ow?'on curse':''}" style="margin-top:26px"><div class="h"><img src="own/ic_curse.webp"><span>没有神坐镇</span></div>${fx('public_order_outraged','公共秩序：-6','bad')}${fx('growth','本省增长归零','bad')}${fx('instability','每回合有 10% 可能妖怪作乱','bad')}</div>
  <div class="sec ${ow?'on rest':''}" style="margin-top:22px"><div class="h"><img src="own/ic_shrine.webp"><span>抬一位神来安座</span></div>${fx('own/ic_mikoshi.webp','从本社直接抬来：神迁到这里，本社从此空着','y')}${fx('own/bell.webp','从大明神处分灵：本社不空，分灵从 0 点神威养起','y')}</div>`}
const rq=(ok,i,t,b)=>`<div class="rq ${ok?'ok':''}">${ic(i)}${t} <b>${b}</b></div>`;
const bt=(a,t,ok,tp,cost)=>`<div class="btn ${ok?'':'off'}" ${ok?`data-a="${a}"`:''} ${tip(tp)}>${t}${cost||''}</div>`;
function actGod(g,lim,o){const G=GOD[g.k];
  if(!homeOwned(g))return `<div id="req">${rq(0,'settlement','占领'+PN[g.home],'0 / 1')}</div><div id="bt">${bt('','请神上舆',0,`<h4>请神上舆</h4><span class=r>须先占领${PN[g.home]}</span>`)}</div>`;
  if(g.st==='rest'){const ar=S.army[g.home],fr=o.length<lim,ok=ar&&fr;
    const why=`${ar?`<span class=g>${ar}停驻于${PN[g.home]}</span>`:`<span class=r>${PN[g.home]}没有军队停驻</span>`}<br>${fr?`<span class=g>有空的神舆</span>`:'<span class=r>没有空的神舆</span>'}`;
    return `<div id="req" class="w">${rq(ar,'army',ar?ar+'停驻':'军队停驻'+PN[g.home],ar?'1 / 1':'0 / 1')}${rq(fr,'own/ic_mikoshi.webp','空神舆',`${lim-o.length} / 1`)}</div><div id="bt">${bt('raise','请神上舆',ok,`<h4>请神上舆</h4>${G.n}离开${PN[g.home]}，随军出征<br><span class=r>空社期间公共秩序逐回合下降，满 ${LIMIT} 回合妖怪作乱</span><br>${why}`)}${g.w>=4?bt('split','请分灵上舆',ok&&g.w>=8,`<h4>请分灵上舆</h4>本尊留在社里，军队抬走一位新的${G.n}<br>${g.w>=8?'<span class=g>神威已满 8 点</span>':`<span class=r>神威须满 8 点，现在 ${g.w}</span>`}<br>${why}`,`<div class="cost ${g.w>=8?'':'no'}"><img src="own/bell.webp">5</div>`):''}</div>`}
  if(g.st==='march'){const t=g.loc.t,can=t==='home'||t==='void',put=t==='enemy';
    return `<div id="req">${rq(can||put,can?'settlement':'diplomacy_trespass',g.army+'所在',locName(g)+(t==='enemy'?'（敌境）':t==='void'?'（无神）':t==='road'?'（启程）':'（本社）'))}</div><div id="bt">${bt('seat','安座',can,`<h4>安座</h4>${t==='void'?`${G.n}从此坐镇${PN[g.loc.i]}`:`${G.n}回到${PN[g.home]}，神威化作本省的保佑`}<br>${can?'<span class=g>可以安座</span>':`<span class=r>须把神舆抬到${g.copy?'':'本社，或'}你占领的无神之省</span>`}`)}${bt('drop','搁下神舆',put,`<h4>搁下神舆</h4>把神扔在${put?locName(g):'敌境'}，全军脱身<br><span class=r>${G.n}化为祟神，作祟 ${CURSE[rk(g.w)]} 回合，神威归零</span><br>${put?'<span class=g>正在敌境</span>':'<span class=r>须在敌境</span>'}`)}</div>`}
  return `<div id="req">${rq(0,'attribute_causes_terror','击败祟神','0 / 1')}</div><div id="bt">${bt('find','定位祟神',1,`<h4>定位祟神</h4>镜头移到${locName(g)}<br>击败它：神回到神舆，神威留一半<br>${g.copy?'放着不管：分灵就此消散':`放着不管：${g.left} 回合后自归${PN[g.home]}，神威归零`}<br><span class=r>被尼朋别家击败：神归别家供奉</span>`)}</div>`}
function actVoid(i){if(!S.own[i])return `<div id="req">${rq(0,'settlement','占领'+PN[i],'0 / 1')}</div><div id="bt">${bt('','安座',0,`<h4>安座</h4><span class=r>须先占领${PN[i]}</span>`)}</div>`;
  const c=S.g.find(g=>g.st==='march'&&g.loc.t==='void'&&g.loc.i===i);
  return `<div id="req">${rq(c,'own/ic_mikoshi.webp','神舆抬到'+PN[i],c?'1 / 1':'0 / 1')}</div><div id="bt">${bt('seatv','安座',c,`<h4>安座</h4>${c?`${GOD[c.k].n}从此坐镇${PN[i]}`:`<span class=r>没有神舆在${PN[i]}</span>`}`)}</div>`}

function act(a){let g=view().g;
  if(a==='seatv'){g=S.g.find(g=>g.st==='march'&&g.loc.t==='void'&&g.loc.i===sel.p);a='seat'}
  const G=GOD[g.k];
  if(a==='raise'){g.st='march';g.away=0;g.army=S.army[g.home];S.army[g.home]=null;g.loc={t:'home'};msg=`${g.army}抬起${G.n}。${PN[g.home]}的社空了。`}
  if(a==='split'){const n=mk(g.k,{st:'march',copy:true,home:null,army:S.army[g.home],loc:{t:'road',n:PN[g.home]+'城下'}});S.army[g.home]=null;g.w-=5;S.g.push(n);sel={g:n.id};msg=`${G.n}分灵上舆，本尊仍在${PN[g.home]}。`}
  if(a==='seat'){const i=g.loc.t==='void'?g.loc.i:g.home;S.army[i]=g.army;g.home=i;g.copy=false;g.st='rest';g.away=0;g.army=null;g.loc=null;sel={g:g.id};msg=`${G.n}在${PN[i]}安座。`}
  if(a==='drop')curse(g,true);
  if(a==='find')msg=`镜头移到${locName(g)}：祟神正在那里游荡。`;
  draw()}
function curse(g,by){g.st='curse';g.left=CURSE[rk(g.w)];const n=locName(g);if(g.loc.t==='home')g.loc={t:'enemy',n:PN[g.home]+'城外'};if(g.loc.t==='void')g.loc={t:'enemy',n:PN[g.loc.i]+'城外'};g.kept=g.w;g.w=0;g.army=null;msg=by?`神舆搁在了${n}。${GOD[g.k].n}化为祟神。`:`神舆被砸毁。${GOD[g.k].n}就地翻脸，化为祟神。`}
const FOE=['大社山门','长城北门','蔚京近郊'];
const D={
 move:{n:g=>g&&g.st==='rest'&&!S.army[g.home]?'调军入省':'行军',ok:g=>g&&homeOwned(g)&&(g.st==='march'||g.st==='rest'&&!S.army[g.home]),t:'带神舆的军队走 2 回合：本社、敌境、你占领的无神之省轮着走',f:g=>{
  if(g.st==='rest'){S.army[g.home]=PN[g.home]+'众';msg=`${S.army[g.home]}进驻${PN[g.home]}。`;return}
  const L=[];if(!g.copy)L.push({t:'home'});L.push({t:'enemy',n:S.own[6]||g.home>3?FOE[2]:FOE[0]});
  S.own.forEach((o,i)=>{if(o&&!residents(i)&&!away(i))L.push({t:'void',i})});
  let i=L.findIndex(l=>l.t===g.loc.t&&(l.i??-1)===(g.loc.i??-1));g.loc=L[(i+1)%L.length];if(!g.copy)g.away+=2;msg=`${g.army}抬着${GOD[g.k].n}到了${locName(g)}。`}},
 win:{n:g=>g&&g.st==='curse'?'击败祟神':'打赢一仗',ok:g=>g&&(g.st==='curse'||g.st==='march'),t:'按以少胜多算，神威 +2；选中祟神时改为击败它',f:g=>{
  if(g.st==='curse'){g.st='march';g.w=Math.floor((g.kept||0)/2);g.army=g.army||'讨伐队';msg=`祟神镇伏，${GOD[g.k].n}回到神舆上，神威留下 ${g.w} 点。`;return}
  const b=rk(g.w);g.w=Math.min(10,g.w+2);msg=`${g.army}打赢了，${GOD[g.k].n}神威 +2${rk(g.w)>b?`，升为${RANK[rk(g.w)]}`:''}。`}},
 lose:{n:()=>'神舆被毁',ok:g=>g&&g.st==='march',t:'战斗中神舆这队人被打光，或全军战败',f:g=>curse(g)},
 turn:{n:()=>'过一回合',ok:()=>1,t:'离社与作祟的回合数各走一格',f:()=>{msg='过了一回合。';[...S.g].forEach(g=>{
  if(g.st==='march'&&!g.copy){g.away++;if(g.away===LIMIT)msg=`${PN[g.home]}空社满 ${LIMIT} 回合，妖怪作乱。`}
  if(g.st==='curse'){g.away++;if(--g.left<=0){if(g.copy){S.g=S.g.filter(x=>x!==g);msg='分灵消散了。';if(sel.g===g.id)sel={p:6}}else{g.st='rest';g.away=0;g.loc=null;msg=`${GOD[g.k].n}气消了，自己回了${PN[g.home]}，神威归零。`}}}})}},
 take:{n:()=>{const i=S.own.findIndex(o=>!o);return i<0?'攻下一省':'攻下'+PN[i]},ok:()=>S.own.some(o=>!o),t:'尼朋各省的神随城一起归你，海外之地没有神',f:()=>{const i=S.own.findIndex(o=>!o);S.own[i]=1;const r=residents(i);if(r)sel={g:r.id};else sel={p:i};msg=r?`${PN[i]}归你，${GOD[r.k].n}从此由你供奉。`:`${PN[i]}归你，可这里没有神。`}}
};
function demo(g){$('#demo').innerHTML=`<div id="log">${msg}</div><div id="dr"><span>大地图演示</span>${Object.keys(D).map(k=>`<div class="db ${D[k].ok(g)?'':'off'}" data-d="${k}" ${tip(D[k].t)}>${D[k].n(g)}</div>`).join('')}</div>`}

document.addEventListener('click',e=>{const c=q=>e.target.closest(q);let t;
  if(t=c('[data-a]')){act(t.dataset.a)}
  else if(t=c('[data-d]')){const d=D[t.dataset.d],g=view().g;if(d.ok(g)){d.f(g);draw()}}
  else if(t=c('[data-g]')){sel={g:+t.dataset.g};draw()}
  else if(t=c('[data-p]')){sel={p:+t.dataset.p};draw()}
  hideTip()});
$('#help').dataset.tip='<h4>神舆出阵</h4>军队到神的本社，请神上舆，带去打仗<br>打赢得神威，抬回社里保佑一省<br>战场上，神舆抬到哪，神就在哪显现<br><span class=r>神舆被毁或战败，神就地化为祟神</span><br>神威满 8 点可以分灵，抬去海外无神之地';
$('#back').dataset.tip='返回';
const T=$('#tip'),hideTip=()=>T.style.display='none';
let K=1;
document.addEventListener('mousemove',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(!t)return hideTip();
  T.innerHTML=t.dataset.tip;T.style.display='block';const x=e.clientX/K,y=e.clientY/K,w=T.offsetWidth,h=T.offsetHeight;
  T.style.left=Math.min(x+18,1910-w)+'px';T.style.top=(y+20+h>1074?Math.max(6,y-h-12):y+20)+'px'});
function fit(){K=Math.min(innerWidth/1920,innerHeight/1080);document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(K-1)>.001?`scale(${K})`:''}
addEventListener('resize',fit);fit();
// hash：early / mid / late；另有 curse（mid 里神舆被毁之后）、void（late 里看香江）
function go(){const h=location.hash.slice(1);load(h==='early'?'early':h==='late'||h==='void'?'late':'mid');
  if(h==='curse'){curse(god(1));draw()}if(h==='void'){sel={p:7};draw()}}
addEventListener('hashchange',go);go();
