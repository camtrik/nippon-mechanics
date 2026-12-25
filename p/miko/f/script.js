const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const UI='../../shared/ui/skins/default/',EB='../../shared/ui/campaign_ui/effect_bundles/',CARD='../../shared/cards/';
const DIR=['东','南','西','北'],PH=['朝','昼','夕','夜'];
const CAP=12,NEED=8;                       // 神羽上限；夜战要的妖怪队数
const COST={lead:3,hold:4,dusk:5};
const SITES={
 a:{name:'谷矢城',who:'野伏',gar:9,rein:0,next:'b'},
 b:{name:'京都',who:'叛将',gar:16,rein:1,next:'c'},
 c:{name:'高须城',who:'魔王',gar:20,rein:2,next:null}};
const C=(n,k)=>({n,k});
const PRE={
 early:{site:'a',phase:0,left:1,f:3,wins:1,kyoto:false,armies:[
  {name:'御子本队',b:0,side:2,cards:[C('samurai_taisho',1),C('yari_ashigaru',4),C('bow_ashigaru',3),C('misaki_crow',2),C('inari_fox',1)],hum:8,yok:3},
  {name:'狐火众',b:1,side:3,cards:[C('cha_miko',1),C('yari_ashigaru',2),C('inari_fox',3),C('misaki_crow',2)],hum:3,yok:5}]},
 mid:{site:'b',phase:0,left:2,f:7,wins:5,kyoto:false,armies:[
  {name:'御子本队',b:0,side:2,cards:[C('samurai_taisho',1),C('yari_samurai',5),C('teppo_samurai',4),C('inari_fox',5),C('kirin',4)],hum:10,yok:9},
  {name:'狐火众',b:1,side:3,cards:[C('cha_miko',1),C('bow_ashigaru',4),C('inari_fox',7),C('misaki_crow',5)],hum:5,yok:12},
  {name:'国崩众',b:2,side:1,cards:[C('samurai_taisho_black',1),C('yari_cavalry',4),C('matchlock_ashigaru',7),C('kunikuzushi_oni',4)],hum:12,yok:4}]},
 late:{site:'c',phase:2,left:4,f:8,wins:13,kyoto:true,cdHold:8,armies:[
  {name:'御子本队',b:0,side:2,cards:[C('samurai_taisho',1),C('hatamoto_raijin',4),C('teppo_samurai',5),C('inari_fox',4),C('kirin',6)],hum:10,yok:10},
  {name:'狐火众',b:1,side:0,cards:[C('cha_miko',1),C('yari_samurai',3),C('inari_fox',8),C('misaki_crow',8)],hum:4,yok:16},
  {name:'国崩众',b:2,side:1,cards:[C('samurai_taisho_black',1),C('yari_cavalry',5),C('teppo_samurai',4),C('kunikuzushi_oni',10)],hum:10,yok:10}]}};
const BN=['own/b_crow.webp','own/b_fox.webp','own/b_oni.webp'];
const T={
 back:{t:'背日',s:'太阳在我军背后，守军睁不开眼',pic:'t_back',fx:[['accuracy','敌军远程命中：-30%'],['melee','敌军近战攻击：-8'],['morale','敌军士气：-8'],['charge','冲锋加成：+20%']]},
 face:{t:'逆日',s:'圣日一脉迎日而战，先折三分',pic:'t_face',fx:[['accuracy','我军远程命中：-20%','bad'],['morale','我军士气：-6','bad']]},
 side:{t:'侧日',s:'太阳在侧面，谁也不占便宜',pic:'t_side',fx:[['','无增减','no']]},
 night:{t:'夜战',s:'天黑了，轮到妖怪走在前面',pic:'t_night',fx:[['wh3_dlc29_army_reinforcement','双方援军都不能到场'],['attribute_guerrilla_deploy','妖怪部队：先锋部署','un']]},
 dark:{t:'入夜',s:'随军的妖怪太少，带不了夜路',pic:'t_night',fx:[['','无增减','no']]}};
let S;
const clone=o=>JSON.parse(JSON.stringify(o));
const stOf=(a,side=a.side)=>S.phase==3?(a.yok>=NEED?'night':'dark'):side==S.phase?'back':(side+2)%4==S.phase?'face':'side';
const till=p=>p==S.phase?0:S.left+2*((p-S.phase+3)%4);
const cur=()=>S.armies[S.sel];

function load(h){h=PRE[h]?h:'mid';S=Object.assign({sel:0,mode:'',cdHold:0,cdDusk:0,ang:0,done:false},clone(PRE[h]));S.ang=90+90*S.phase;S.armies.forEach(a=>a.led=false);
 document.body.classList.add('still');$('#report').style.display='none';render();$$('.mb.s').forEach(b=>b.classList.toggle('on',b.dataset.h==h));setTimeout(()=>document.body.classList.remove('still'),60)}

/* 三足：为什么不能用 */
function why(k){const w=[];const a=cur();
 if(S.done)w.push('没有可打的城');
 if(k=='hold'&&S.wins<3)w.push(`背日得胜 ${S.wins} / 3 场`);
 if(k=='dusk'&&!S.kyoto)w.push('尚未拿下京都');
 if(k=='lead'&&a.led)w.push('这支军队本回合已被引过路');
 if(k!='lead'&&S.phase==3)w.push('太阳已经落山');
 if(k=='hold'&&S.cdHold)w.push(`还要歇 ${S.cdHold} 回合`);
 if(k=='dusk'&&S.cdDusk)w.push(`还要歇 ${S.cdDusk} 回合`);
 if(S.f<COST[k])w.push(`神羽 ${S.f} / ${COST[k]}`);
 return w}
const LEG={
 lead:{nm:'引路',ic:'own/i_lead.webp',d:()=>`神乌带「${cur().name}」翻山越岭，本回合落到敌城的任意一面。落脚后仍可进攻。`,lim:'只能引两回合行军以内的军队'},
 hold:{nm:'驻日',ic:'own/i_hold.webp',d:()=>'太阳在原处多停 2 回合。',lim:'用后歇 8 回合'},
 dusk:{nm:'唤夜',ic:'own/i_dusk.webp',d:()=>'太阳立刻落山，入夜 2 回合，随后天亮。',lim:'用后歇 8 回合'}};
const LX=[18.4,49.9,81.4]; // 三个槽的中心 x%，出图后按图校准
const LEGY=157;

function render(){
 const a=cur(),st=stOf(a),site=SITES[S.site];
 for(let i=0;i<4;i++){const e=$('#sc'+i);const u=`own/v_${S.site}${'eswn'[i]}.webp`;if(e.getAttribute('src')!=u)e.src=u;e.classList.toggle('on',i==S.phase)}
 $('#orbit').style.transform=`rotate(${S.ang}deg)`;$('#tok').style.transform=`rotate(${-S.ang}deg)`;$('#tok').src=S.phase==3?'own/moon.webp':'own/sun.webp';
 const R=345,rb=RB,pos=(i,r)=>[R+r*[1,0,-1,0][i],R+r*[0,1,0,-1][i]];
 $('#bosses').innerHTML=PH.map((n,i)=>{const[x,y]=pos(i,rb);return`<div class="boss${i==S.phase?' cur':''}" style="left:${x}px;top:${y}px"><b>${n}</b><i>${till(i)} 回合后</i></div>`}).join('');
 // 背日 / 逆日两面的牌子，与太阳剩余回合
 let m='';
 if(S.phase<3&&!S.done){const[x,y]=AP[S.phase],[u,v]=AP[(S.phase+2)%4];m+=`<div class="lab back" style="left:${x}px;top:${y+17}px"><span>背日</span></div><div class="lab face" style="left:${u}px;top:${v+17}px"><span>逆日</span></div>`}
 $('#marks').querySelectorAll('.lab').forEach(e=>e.remove());$('#marks').insertAdjacentHTML('afterbegin',m);
 const by={};S.armies.forEach(b=>(by[b.side]??=[]).push(b));
 S.armies.forEach((b,i)=>{let e=$('#ar'+i);if(!e){e=document.createElement('div');e.id='ar'+i;e.className='army';e.innerHTML='<img>';$('#marks').append(e);
   e.onclick=()=>{S.sel=i;S.mode='';render()};e.onmousemove=ev=>tip(ev,armyTip(S.armies[i]));e.onmouseleave=hide}
  const g=by[b.side],k=g.indexOf(b)-(g.length-1)/2;let[x,y]=AP[b.side];if(b.side%2)x+=k*70;else{x+=k*52;y+=k*30}
  e.style.left=x+'px';e.style.top=y+'px';e.classList.toggle('on',i==S.sel);e.style.display='';e.firstChild.src=BN[b.b]});
 $$('.army').forEach(e=>{if(+e.id.slice(2)>=S.armies.length)e.style.display='none'});
 $('#seats').innerHTML=[0,1,2,3].map(i=>{const[x,y]=AP[i],n=(by[i]||[]).length;return`<div class="seat${i==a.side?' here':''}" data-i="${i}" style="left:${x+(n?64*n:0)}px;top:${y}px"><img src="${BN[a.b]}"></div>`}).join('');
 $('#mirror').classList.toggle('choose',S.mode=='lead');
 $$('.seat').forEach(e=>{const i=+e.dataset.i;e.onclick=()=>lead(i);e.onmousemove=ev=>{right(stOf(a,i),i);tip(ev,`<h4>落到${DIR[i]}面</h4>${stLine(stOf(a,i))}`)};e.onmouseleave=()=>{hide();right(stOf(cur()),cur().side)}});
 const nr=S.phase==3&&a.yok>=NEED;
 $('#foe .nm').textContent=site.name;
 $('#foe .ln').innerHTML=S.mode=='lead'?'<span class="no">选择落脚的一面</span>':S.done?'<span class="no">已取下</span>':`${site.who} · 守军 ${site.gar}`+(site.rein?` · ${nr?'<span class="no">援军被隔开</span>':'援军 '+site.rein+' 支'}`:'');
 // 三足
 $('#legs').innerHTML=Object.keys(LEG).map((k,i)=>{const w=why(k),L=LEG[k];const locked=(k=='hold'&&S.wins<3)||(k=='dusk'&&!S.kyoto),cd=k=='hold'?S.cdHold:k=='dusk'?S.cdDusk:0;
  const ct=locked?`<div class="ct lock">${k=='hold'?`背日得胜 ${S.wins} / 3`:'拿下京都'}</div>`:cd?`<div class="ct lock"><img src="${UI}icon_cooldown.webp">${cd} 回合</div>`:`<div class="ct${S.f<COST[k]?' bad':''}"><img src="own/i_feather.webp">${COST[k]}</div>`;
  return`<div class="leg${w.length?' off':''}${S.mode==k?' on':''}" data-k="${k}" style="left:${5.3*LX[i]-40}px;top:${LEGY-40}px"><img class="ic" src="${L.ic}">${locked?`<img class="lk" src="${UI}lock.webp">`:''}<div class="nm">${L.nm}</div>${ct}</div>`}).join('');
 $$('.leg').forEach(e=>{const k=e.dataset.k;e.onclick=()=>use(k);e.onmousemove=ev=>{const w=why(k),L=LEG[k];tip(ev,`<h4>${L.nm}</h4>${L.d()}<div class="m">${L.lim}</div><div class="y">花费神羽 ${COST[k]}</div>${w.map(x=>`<div class="r">${x}</div>`).join('')}`,true)};e.onmouseleave=hide});
 // 左列
 $('#armies').innerHTML=S.armies.map((b,i)=>{const s=stOf(b);return`<div class="row${i==S.sel?' on':''}" data-i="${i}"><img class="bn" src="${BN[b.b]}"><div class="nm">${b.name}</div><div class="st ${s}">${T[s].t}</div><div class="hy">人 ${b.hum} 队　妖怪 ${b.yok} 队</div><div class="at">${S.done?'驻在'+site.name:site.name+DIR[b.side]+'面'}</div></div>`}).join('');
 $$('.row').forEach(e=>e.onclick=()=>{S.sel=+e.dataset.i;S.mode='';render()});
 $('#cnt').innerHTML=`<span class="${a.yok>=NEED?'':'side'}">${a.yok>=NEED?'妖怪够 8 队，昼夜都能打':'妖怪不足 8 队，入夜打不了夜战'}</span>`;
 $('#cards').innerHTML=a.cards.map(c=>`<div class="card"><img class="c" src="${CARD}${c.n}_0.webp"><div class="n">${c.k}</div></div>`).join('');
 $('#res b').textContent=`${S.f} / ${CAP}`;
 right(st,a.side);
 $('#d-fight').classList.toggle('off',S.done);$('#d-march').classList.toggle('off',S.done)}

const fxl=f=>f.map(([i,t,c])=>`<div class="fx ${c||''}">${i?`<img src="${EB}${i}.webp">`:''}${t}</div>`).join('');
const stLine=s=>`<div class="${s}">${T[s].t}</div>`+fxl(T[s].fx);
const armyTip=b=>`<h4>${b.name}</h4>人 ${b.hum} 队，妖怪 ${b.yok} 队`+stLine(stOf(b));
function right(st,side){const a=cur(),t=T[st];
 $('#pimg').src=`own/${t.pic}.webp`;$('#ptitle').textContent=t.t;$('#ptitle').className=st;$('#psub').textContent=t.s;
 const ok=st=='back'||st=='night',ck=UI+(ok?'icon_check_green_22px.webp':'icon_cross_red_22px.webp');
 let c=S.phase==3?`<div class="obj${ok?' ok':''}"><div class="slot"><img src="${ck}"></div><div>妖怪部队<span class="v">${a.yok} / ${NEED}</span></div></div>`
  :`<div class="obj${ok?' ok':''}"><div class="slot"><img src="${ck}"></div><div>我军在${DIR[side]}面，太阳在${DIR[S.phase]}面</div></div>`;
 c+=`<div class="obj"><div class="slot"><img src="${UI}icon_cooldown.webp"></div><div>${S.phase==3?'天亮':side==S.phase?'太阳离开'+DIR[side]+'面':side==3?'入夜':'太阳转到'+DIR[side]+'面'}<span class="v">${S.phase==3||side==S.phase?S.left:till(side)} 回合后</span></div></div>`;
 $('#cond').innerHTML=c;$('#fx').innerHTML=fxl(t.fx);
 const g=st=='back'?2:st=='night'?1:0;
 $('#gain').innerHTML=(g?`<div class="fx"><img src="own/i_feather.webp">神羽：+${g}</div>`:`<div class="fx no">不掉神羽</div>`)+(st=='back'&&S.wins<3?`<div class="fx un"><img src="own/i_hold.webp">驻日：背日得胜 ${S.wins} / 3</div>`:'')+(S.site=='b'&&!S.kyoto?`<div class="fx un"><img src="own/i_dusk.webp">解锁：唤夜</div>`:'')}

function use(k){if(why(k).length)return;hide();
 if(k=='lead'){S.mode=S.mode=='lead'?'':'lead';return render()}
 S.mode='';S.f-=COST[k];
 if(k=='hold'){S.left+=2;S.cdHold=8}
 else{S.ang+=90*(3-S.phase);S.phase=3;S.left=2;S.cdDusk=8}
 render()}
function lead(i){const a=cur();S.f-=COST.lead;a.side=i;a.led=true;S.mode='';hide();render()}
function turn(){S.mode='';S.armies.forEach(a=>a.led=false);if(S.cdHold)S.cdHold--;if(S.cdDusk)S.cdDusk--;if(--S.left<=0){S.phase=(S.phase+1)%4;S.ang+=90;S.left=2}}
function fight(){if(S.done)return;const a=cur(),st=stOf(a),site=SITES[S.site],win=st!='face',g=st=='back'?2:st=='night'?1:0;
 const L=[];
 if(g)L.push(`<div class="fx"><img src="own/i_feather.webp">神羽：+${Math.min(g,CAP-S.f)}</div>`);
 if(win&&S.site=='b'&&!S.kyoto)L.push(`<div class="fx un"><img src="own/i_dusk.webp">解锁：唤夜</div>`);
 if(st=='back'&&S.wins==2)L.push(`<div class="fx un"><img src="own/i_hold.webp">解锁：驻日</div>`);
 if(st=='face')L.push(`<div class="fx bad"><img src="${EB}casualties.webp">守军居高临日，箭箭不空</div><div class="fx no">等太阳转过去，或请神乌引路</div>`);
 if(win&&!g)L.push('<div class="fx no">不掉神羽</div>');
 S.f=Math.min(CAP,S.f+g);if(st=='back')S.wins++;if(win&&S.site=='b')S.kyoto=true;
 $('#rpic').src=`own/${T[st].pic}.webp`;$('#rt').textContent=win?`${T[st].t}得胜 · 取下${site.name}`:`${site.name}城下失利`;$('#rb').innerHTML=L.join('');
 $('#report').style.display='block';S.mode='';render();
 $('#rok').onclick=()=>{$('#report').style.display='none';
  if(win){if(site.next){S.site=site.next;[2,3,1].forEach((d,i)=>{if(S.armies[i])S.armies[i].side=d})}else S.done=true}
  turn();render()}}

/* 悬停框 */
function tip(e,h,up){const t=$('#tip'),k=scale;t.innerHTML=h;t.style.display='block';let x=e.clientX/k+22,y=e.clientY/k+18;if(x+370>1910)x=e.clientX/k-382;if(up||y+t.offsetHeight>1070)y=Math.max(10,e.clientY/k-t.offsetHeight-14);t.style.left=x+'px';t.style.top=y+'px'}
const hide=()=>$('#tip').style.display='none';
$('#tok').parentNode.style.pointerEvents='none';
$('#help').onmousemove=e=>tip(e,'<h4>背日而战</h4>太阳每 2 回合转一面：东、南、西，然后入夜。<br>开战时太阳在我军背后，敌人睁不开眼。<br>入夜不分方向，妖怪够 8 队就能打夜战。<br><span class="m">攻城、野战、守城都算。</span>');$('#help').onmouseleave=hide;
$('#res').onmousemove=e=>tip(e,'<h4>神羽</h4><div class="g">背日得胜：+2</div><div class="g">夜战得胜：+1</div><div class="m">最多存 12 根</div>');$('#res').onmouseleave=hide;
$('#d-turn').onclick=()=>{turn();render()};
$('#d-march').onclick=()=>{if(S.done)return;const a=cur();a.side=(a.side+1)%4;turn();render()};
$('#d-fight').onclick=fight;
$$('.mb.s').forEach(b=>b.onclick=()=>{location.hash=b.dataset.h;load(b.dataset.h)});
let scale=1;
const RB=300;
const AP=[[545,385],[345,550],[145,385],[345,196]]; // 四面营地（东南西北），军旗脚踩的点

function fit(){scale=Math.min(innerWidth/1920,innerHeight/1080);document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(scale-1)>.001?`scale(${scale})`:''}
addEventListener('resize',fit);fit();
/* #mid?lead 之类只给截图用：先载入预设再执行一串操作 */
const[h,ops]=location.hash.slice(1).split('?');load(h);
(ops||'').split(',').forEach(o=>{if(!o)return;if(o=='lead'||o=='hold'||o=='dusk')use(o);else if(o[0]=='s')lead(+o[1]);else if(o=='fight')fight();else if(o=='turn'){turn();render()}else if(o[0]=='a'){S.sel=+o[1];render()}});
addEventListener('hashchange',()=>load(location.hash.slice(1).split('?')[0]));
