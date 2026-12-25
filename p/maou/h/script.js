// 摆放：[中心x, 底边y, 高]（整页坐标），底边对着画里的搁板前沿
const POS={tachi:[334,331,86],censer:[738,332,150],helmet:[1086,379,200],bowl:[274,543,148],kettle:[641,587,142],bells:[1080,588,174],mirror:[300,757,166],log:[656,757,122],jar:[1080,757,136],
 jade:[350,474,236],chalice:[685,474,232],clock:[1020,474,240],plaque:[250,736,182],canopic:[685,736,182],tankard:[1090,736,176]};
// 木札挂在哪：[左, 上]，尼朋页挂在上方搁板下沿，外海页挂在台沿
const TAG={tachi:[250,164],censer:[566,164],helmet:[868,164],bowl:[138,357],kettle:[444,357],bells:[868,404],mirror:[138,568],log:[444,612],jar:[868,612],
 jade:[268,511],chalice:[603,511],clock:[938,511],plaque:[168,765],canopic:[603,765],tankard:[1008,765]};
const $=s=>document.querySelector(s), S={};
const src=(k)=>`own/o_${k}.webp`, ic=i=>`${E}${i}.webp`, OWN=k=>{const s=S.st[k];return s!==undefined&&typeof s!=='number'};
const given=g=>Object.keys(ITEMS).filter(k=>S.st[k]===g);
const have=()=>Object.keys(ITEMS).filter(OWN).length;
const tier=()=>TIERS.filter(t=>have()>=t.at).length;          // 1–4
const cap=()=>Math.min(3,tier());
const cost=k=>given('tea').length?Math.round(ITEMS[k].cost*.85):ITEMS[k].cost;
const inc=()=>5+Object.keys(ITEMS).filter(k=>S.st[k]==='shelf').reduce((a,k)=>a+(ITEMS[k].page?6:3),0);
const fx=(l,c='')=>l.map(([i,t])=>`<div class="fx ${c}"><i><img src="${ic(i)}"></i><b>${t}</b></div>`).join('');
const cond=(ok,t,v='')=>`<div class="obj ${ok?'done':v?'no':'no bare'}"><i>${ok?'<img src="../../shared/ui/skins/default/icon_check_green.webp">':'<img src="../../shared/ui/skins/default/icon_cross.webp">'}</i><b>${t}<u>${v}</u></b></div>`;
const hd=(t)=>`<div class="hd"><span>${t}</span></div>`;

function load(name){const p=PRESETS[name]||PRESETS.mid;Object.assign(S,JSON.parse(JSON.stringify(p)),{mode:'',msg:''});draw()}
function why(k){const o=ITEMS[k],s=S.st[k];
  if(typeof s==='number')return `使者在途，${s} 回合后送达`;
  if(o.never)return `叛臣不会交出，须攻占${o.seat}`;
  if(S.war.includes(o.holder))return `正与${o.holder}交战，须攻占${o.seat}`;
  if(S.ww<cost(k))return `武威不足，还差 ${cost(k)-S.ww}`;return ''}
function whyGen(g){if(given(g).length>=cap())return tier()<3?`已受赐 ${given(g).length} 件，收藏达到 ${TIERS[tier()].at} 件后可再受赐`:'已受赐 3 件';return ''}

function draw(){
  document.body.dataset.page=S.page;document.body.dataset.mode=S.mode;
  $('#ww').innerHTML=`<i>武威</i>${S.ww} <em>(+${inc()})</em>`;$('#cnt').textContent=`${have()} / 15`;$('#turn').textContent=`第 ${S.turn} 回合`;
  for(let i=0;i<4;i++)$('#t'+i).className='tier'+(i<tier()?' on':'')+(i===tier()-1?' cur':'');
  $('#tab0').className='tab'+(S.page===0?' on':'');$('#tab1').className='tab'+(S.page===1?' on':'')+(S.open?'':' off');
  // 架子
  $('#shelf').innerHTML=Object.entries(ITEMS).filter(([,o])=>o.page===S.page).map(([k,o])=>{const s=S.st[k],own=s==='shelf',g=GENS[s],way=typeof s==='number';
    const [cx,by,h]=POS[k],wd=k==='log'||k==='kettle'||k==='tachi'?340:220,at=`style="left:${TAG[k][0]-cx+wd/2}px;top:${TAG[k][1]-by+h}px"`;
    const tag=own?'':g?`<div class="tag gave" ${at}>已赐${g.n}</div>`:way?`<div class="tag way" ${at}><img src="../../shared/ui/skins/default/icon_hourglass.webp">使者 ${s} 回合</div>`:`<div class="tag${S.war.includes(o.holder)?' war':''}" ${at}>${o.holder}</div>`;
    return `<div class="it ${k} ${own?'own':g?'gone':'far'}${S.sel===k?' sel':''}" data-k="${k}" style="left:${cx-wd/2}px;top:${by-h}px;width:${wd}px;height:${h}px"><div class="sp"><img class="sh" src="own/s_${k}.webp" draggable="false"><img class="ob" src="${src(k)}" draggable="false"></div>${tag}<div class="nm">${o.n}</div></div>`}).join('');
  // 将领
  $('#gens').innerHTML=Object.entries(GENS).map(([g,o])=>{const l=given(g);
    const sl=[0,1,2].map(i=>l[i]?`<div class="sl w-${l[i]}"><img data-k="${l[i]}" src="${src(l[i])}"></div>`:i>=cap()?'<div class="sl lk"></div>':'<div class="sl"></div>').join('');
    return `<div class="gen ${l.length?'back':'away'}${S.sel===g?' sel':''}${S.mode&&whyGen(g)?' full':''}" data-g="${g}"><div class="pic" style="background-image:url(own/c_${g}.webp)"></div><div class="glow"></div><div class="fr"></div><div class="gn">${o.n}</div>${l.length?'':'<div class="aw">未归</div>'}<div class="sls">${sl}</div></div>`}).join('');
  detail();
}
function detail(){
  const k=S.sel,o=ITEMS[k],D=$('#det');
  if(!o){const g=GENS[k],l=given(k);D.className='g';
    D.innerHTML=`<div class="big" style="background-image:url(own/c_${k}.webp)"></div><div class="rb"><span>${g.n}</span></div><div class="sub">${g.r} · <em class="${l.length?'ok':'mu'}">${l.length?'已招募':'未归'}</em></div><div class="lore">${g.lore}</div>
     <div class="cols">${hd('特性')}${fx(g.t,l.length?'':'dim')}${l.length?hd('受赐')+l.map(i=>`<div class="gi" data-k="${i}"><img src="${src(i)}"><span>${ITEMS[i].n}</span></div>`+fx(ITEMS[i].g)).join('')+(l.includes(g.want)?fx([['experience','得到心仪之物，领主等级：+5']],'unit'):''):hd('招募')+cond(0,'受赐任意一件名物','0 / 1')}
     ${l.includes(g.want)?'':`<div class="fx wish"><i><img src="${ic('loyalty')}"></i><b>心仪${ITEMS[g.want].n}：受赐时领主等级 +5</b></div>`}</div>`;return}
  D.className='i';const L=Object.keys(GENS).find(x=>GENS[x].want===k),s=S.st[k],own=s==='shelf',g=GENS[s],y=why(k),w=S.war.includes(o.holder)||o.never;
  let st=own?`<em class="ok">陈列中</em>`:g?`<em class="un">已赐${g.n}</em>`:`持有者：<em class="${w?'bad':'ti'}">${o.holder}</em>`;
  let body=hd('陈列')+fx([...o.d,['icon_income_plus',`每回合武威：+${o.page?6:3}`]],own?'':'dim')+hd('赐予')+fx(o.g,g?'':own?'pend':'dim')+(L?fx([['loyalty',`心仪者：${GENS[L].n}，受赐时领主等级 +5`]],own?'unit':'dim'):'');
  let btn='';
  if(own){btn=S.mode?`<div class="btn" id="act" data-a="cancel">取消</div><div class="hint">点选下方将领</div>`:`<div class="btn" id="act" data-a="give">赐予将领</div>`}
  else if(!g){body+=hd('取得');
    if(typeof s==='number')body+=`<div class="obj info"><i><img src="../../shared/ui/skins/default/icon_hourglass.webp"></i><b>使者归来<u>${s} 回合</u></b></div>`;
    else{ if(!w)body+=cond(S.ww>=cost(k),'武威',`${S.ww} / ${cost(k)}`)+fx([['diplomacy_trespass',`与${o.holder}外交关系：-${o.page?40:25}`]],'bad');
      else body+=cond(0,o.never?'叛臣拒绝任何使者':`正与${o.holder}交战`);
      body+=`<div class="obj info"><i><img src="${ic('siege_attack')}"></i><b>${w?'攻占':'或攻占'}${o.seat}，直接夺取<u>0 / 1</u></b></div>`}
    btn=`<div class="btn${y?' off':''}" id="act" data-a="ask">${typeof s==='number'?'使者在途':'遣使索取'}</div>${o.never||typeof s==='number'?'':`<div class="cost${S.ww<cost(k)?' bad':''}"><img src="own/u_icon.webp">${cost(k)}</div>`}`}
  D.innerHTML=`<div class="big"><img src="${src(k)}" class="${own||g?'':'far'}"></div><div class="rb"><span>${o.n}</span></div><div class="sub">${o.k} · ${st}</div><div class="lore">${o.lore}</div><div class="cols">${body}</div><div class="foot${own?" up":""}">${btn}</div>`;
  $('#seize').textContent=OWN(k)?'攻占持有者居城':`攻占${o.seat}`;$('#seize').classList.toggle('off',OWN(k));
}
function give(k,g){if(S.st[k]!=='shelf'||whyGen(g))return;S.st[k]=g;S.mode='';S.sel=g;draw()}
function next(){S.turn++;S.ww+=inc();for(const k in S.st)if(typeof S.st[k]==='number'&&--S.st[k]<=0){S.st[k]='shelf';S.sel=k;S.page=ITEMS[k].page}draw()}

// 悬停
const T={ww:()=>`<h4>武威</h4>${fx([['icon_income_plus',`每回合：+${inc()}`]])}<p>基础 +5，每件陈列的尼朋名物 +3、外海名物 +6</p><p>赢得战斗 +15，攻占定居点 +20</p>`,
 cnt:()=>`<h4>收藏</h4>${TIERS.map((t,i)=>`<div class="fx ${i<tier()?'':'dim'}"><i>${t.at}</i><b>${t.t}</b></div>`).join('')}<p>赐出的名物仍计入收藏</p>`,
 all:()=>{const l=Object.keys(ITEMS).filter(k=>S.st[k]==='shelf');return `<h4>陈列生效</h4>${l.length?l.map(k=>fx(ITEMS[k].d)).join('')+(tier()>3?fx([['army_morale','全军领导力：+8'],['experience','所有领主招募等级：+3']]):''):'<p>架上没有名物</p>'}`},
 help:()=>`<h4>天下名物</h4><p>花武威遣使索取，或攻占持有者的居城，夺得名物。</p><p>留在架上：全派系得到效果，每回合增加武威。</p><p>赐给将领：只对他的军队生效，效果更强。未归的旧部受赐后招募为领主。赐出后不能收回，将领阵亡时回到架上。</p>`,
 tab1:()=>S.open?'':`<h4>外海</h4><p class="red">统一尼朋后开放</p><p>尼朋定居点 ${S.uni}</p>`};
function tipFor(el){
  const id=el.closest('[data-t]');if(id)return T[id.dataset.t]();
  const ge=el.closest('.gen'),sl=el.closest('.sl img');
  if(sl){const o=ITEMS[sl.dataset.k];return `<h4>${o.n}</h4>${fx(o.g)}`}
  if(ge){const g=ge.dataset.g,o=GENS[g],y=whyGen(g);if(S.mode||drag.on){const it=ITEMS[S.sel];if(y)return `<h4>${o.n}</h4><p class="red">${y}</p>`;
      return `<h4>赐${o.n}</h4>${given(g).length?'':fx([['agent','招募为领主']],'unit')}${fx(it.g)}${o.want===S.sel?fx([['experience','领主等级：+5']],'unit'):''}${fx([...it.d,['icon_income_plus',`每回合武威：+${it.page?6:3}`]].map(([i,t])=>[i,'失去　'+t]),'bad')}`}
    return `<h4>${o.n}</h4><p>${o.r}，${given(g).length?`已受赐 ${given(g).length} / ${cap()}`:'受赐一件名物后招募为领主'}</p>${fx(o.t,given(g).length?'':'dim')}`}
  const i=el.closest('.it');if(i&&!S.mode){const k=i.dataset.k,o=ITEMS[k],s=S.st[k];return `<h4>${o.n}</h4><p>${s==='shelf'?'陈列中，可拖到将领身上赐予':GENS[s]?'已赐'+GENS[s].n:o.holder+' · '+o.seat}</p>${fx(o.d,s==='shelf'?'':'dim')}`}
  const a=el.closest('#act.off');if(a)return `<p class="red">${why(S.sel)}</p>`;return ''}
const tip=$('#tip'),drag={on:0};
let K=1;const pt=e=>[e.clientX/K,e.clientY/K];
function showTip(el,x,y){const h=el&&el.closest?tipFor(el):'';tip.style.display=h?'block':'none';if(!h)return;tip.innerHTML=h;
  tip.style.left=Math.min(x+20,1900-tip.offsetWidth)+'px';tip.style.top=Math.max(8,Math.min(y+18,1068-tip.offsetHeight))+'px'}
document.addEventListener('pointermove',e=>{const [x,y]=pt(e);
  if(drag.k&&!drag.on&&Math.hypot(x-drag.x,y-drag.y)>8&&S.st[drag.k]==='shelf'){drag.on=1;S.sel=drag.k;S.mode='give';draw();$('#ghost').src=src(drag.k);$('#ghost').style.display='block'}
  if(drag.on){$('#ghost').style.left=x-55+'px';$('#ghost').style.top=y-55+'px'}
  showTip(e.target,x,y)});
document.addEventListener('pointerdown',e=>{const i=e.target.closest('.it');if(i){const [x,y]=pt(e);drag.k=i.dataset.k;drag.x=x;drag.y=y}});
document.addEventListener('pointerup',e=>{if(drag.on){$('#ghost').style.display='none';const g=e.target.closest('.gen');drag.on=0;drag.k='';drag.skip=1;setTimeout(()=>drag.skip=0,0);if(g&&!whyGen(g.dataset.g))give(S.sel,g.dataset.g);else{S.mode='';draw()}}drag.k=''});
document.addEventListener('click',e=>{if(drag.skip)return;const t=e.target,c=s=>t.closest(s);
  const a=c('#act');
  if(a){if(a.classList.contains('off'))return;const k=S.sel;if(a.dataset.a==='give')S.mode='give';else if(a.dataset.a==='cancel')S.mode='';else{S.ww-=cost(k);S.st[k]=ITEMS[k].page?6:3}draw()}
  else if(c('.gen')){const g=c('.gen').dataset.g;if(S.mode)give(S.sel,g);else{const m=c('.sl img');S.sel=m?m.dataset.k:g;if(m)S.page=ITEMS[S.sel].page;draw()}}
  else if(c('.it')){S.sel=c('.it').dataset.k;S.mode='';draw()}
  else if(c('.gi')){S.sel=c('.gi').dataset.k;S.page=ITEMS[S.sel].page;draw()}
  else if(c('.tab')){const p=+c('.tab').id.slice(3);if(p&&!S.open)return;S.page=p;S.mode='';S.sel=Object.keys(ITEMS).find(k=>ITEMS[k].page===p&&S.st[k]==='shelf')||(p?'jade':'jar');draw()}
  else if(c('#nx'))next();else if(c('#win1')){S.ww+=15;draw()}
  else if(c('#seize')){const k=S.sel;if(!ITEMS[k]||OWN(k))return;S.st[k]='shelf';S.ww+=20;S.war=S.war.filter(h=>h!==ITEMS[k].holder);draw()}
  else if(c('[data-p]'))location.hash=c('[data-p]').dataset.p;
  showTip(document.elementFromPoint(e.clientX,e.clientY),...pt(e))});
function fit(){K=Math.min(innerWidth/1920,innerHeight/1080);document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(K-1)>.001?`scale(${K})`:''}
addEventListener('resize',fit);fit();
// #mid 之外可带调试动作：#mid,kettle,give,hover=lady
function go(){const [p,...r]=(location.hash.slice(1)||'mid').split(',');load(p);let h;for(const a of r){if(ITEMS[a]||GENS[a]){S.sel=a;if(ITEMS[a])S.page=ITEMS[a].page}else if(a==='give')S.mode='give';else if(a.startsWith('hover='))h=a.slice(6)}draw();
  if(h){const el=document.querySelector(GENS[h]?`.gen[data-g=${h}]`:ITEMS[h]?`.it.${h}`:h);const b=el.getBoundingClientRect();showTip(el,(b.left+b.width*.7)/K,(b.top+b.height*.4)/K)}}
addEventListener('hashchange',go);go();
