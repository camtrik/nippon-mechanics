const EB='../../shared/ui/campaign_ui/effect_bundles/',SK='../../shared/ui/skins/default/',CD='../../shared/cards/';
const $=s=>document.querySelector(s);
// 位格 → 誓约回合 / 措手不及回合 / 需已弑神数
const TIER={1:{len:6,stun:1,need:0,n:'神格 I'},2:{len:8,stun:2,need:1,n:'神格 II'},3:{len:10,stun:3,need:3,n:'神格 III'}};
const COME=3,CALM=5;
const GODS=[
 {id:'boar',n:'牙岳主',kind:'山猪之神',t:1,army:[['own/c_boar.webp',1],[CD+'inari_fox_0.webp',8]],
  tr:[['charge','冲锋加成极高，正面撞穿步兵阵线'],['bonus_vs_large','没有飞行，也没有远程部队']],
  win:['wallbreaker','魔王所率军队围城时，立即造成城墙缺口']},
 {id:'crow',n:'夜渡',kind:'三足乌之神',t:1,army:[['own/c_crow.webp',1],[CD+'misaki_crow_0.webp',10]],
  tr:[['battle_movement','全军飞行，近战步兵够不到'],['vision','无法对其设伏']],
  win:['vision','可看见所有立誓派系的领土与军队']},
 {id:'stag',n:'林主',kind:'神鹿',t:2,army:[['own/c_stag.webp',1],[CD+'inari_fox_0.webp',10],[CD+'misaki_crow_0.webp',4]],
  tr:[['hide_forest','战场固定为密林，全军隐匿'],['replenishment','神鹿在林中持续回复生命值']],
  win:['icon_effects_forced_march','魔王所率军队强行军后，仍可发起攻击']},
 {id:'serpent',n:'白濑',kind:'水蛇之神',t:2,army:[['own/c_serpent.webp',1],[CD+'inari_fox_0.webp',6],[CD+'cha_miko_0.webp',6]],
  tr:[['phase_witch_elf_poison','近战攻击附带中毒'],['armour','护甲极厚，普通弹丸难以击穿']],
  win:['phase_witch_elf_poison','全派系远程部队的攻击附带中毒']},
 {id:'dragon',n:'鸣海',kind:'海龙之神',t:3,army:[['own/c_dragon.webp',1],[CD+'misaki_crow_0.webp',10],[CD+'hatamoto_raijin_0.webp',6]],
  tr:[['battle_movement','飞行，吐息可扫平整条战列'],['wh3_dlc27_nor_marauding_ritual_storm','全场暴雨，远程部队射程：-20%']],
  win:['icon_sea_patrol_outposts','军队在海上的移动距离：+50%，免疫海上损耗']},
 {id:'kirin',n:'王瑞',kind:'麒麟',t:3,army:[['own/c_kirin.webp',1],[CD+'kirin_0.webp',2],[CD+'hatamoto_raijin_0.webp',10]],
  tr:[['magic','不断落雷，专打密集阵形'],['resistance_physical','物理抗性：40%']],
  win:['magic','全派系军队获得军队技能「无主之雷」']}];
const G=Object.fromEntries(GODS.map(g=>[g.id,g]));
const FAC={sanyo:{n:'山陽氏',f:0,rk:4},okumoto:{n:'奥本氏',f:1,rk:3},kage:{n:'影之家',f:2,rk:9},miko:{n:'御子',f:3,rk:5},court:{n:'朝廷',f:4,rk:11},traitor:{n:'京都叛臣',f:5,rk:2},yuhai:{n:'玉海舰队',f:6,rk:6},saikai:{n:'西海藩',f:7,rk:8}};
const flag=k=>`own/flag_${FAC[k].f}.webp`;
let S;
const PRE={
 early:{turn:8,me:7,sel:'boar',pick:'okumoto',fac:['okumoto','sanyo','miko','saikai','traitor','kage'],
  war:['traitor','okumoto'],bet:[],vas:[],gods:{crow:{s:'oath',f:'court',left:4}}},
 mid:{turn:46,me:3,sel:'stag',pick:null,fac:['okumoto','miko','yuhai','saikai','traitor','kage'],
  war:['traitor','saikai'],bet:['sanyo','saikai'],vas:[],
  gods:{boar:{s:'slain',f:'sanyo',at:19},crow:{s:'slain',f:'sanyo0',at:33},stag:{s:'oath',f:'okumoto',left:3},serpent:{s:'torn',f:'saikai',left:2,stun:1}}},
 late:{turn:112,me:1,sel:'throne',pick:'yuhai',fac:['yuhai','miko','okumoto','sanyo'],
  war:['okumoto'],bet:['sanyo','okumoto','saikai'],vas:['court','saikai'],cd:0,
  gods:{boar:{s:'slain',f:'sanyo',at:19},crow:{s:'slain',f:'court',at:33},stag:{s:'slain',f:'okumoto',at:49},serpent:{s:'slain',f:'saikai',at:48},dragon:{s:'slain',f:'miko',at:78},kirin:{s:'slain',f:'yuhai',at:96}}}};
PRE.mid.gods.crow.f='court';PRE.mid.bet=['sanyo','court','saikai'];
PRE.late.bet=['sanyo','court','okumoto','saikai','miko','yuhai'];
function load(h){S=JSON.parse(JSON.stringify(PRE[h]||PRE.mid));S.cd=S.cd||0;for(const g of GODS)S.gods[g.id]=S.gods[g.id]||{s:'free'};S.log=null}
const slain=()=>GODS.filter(g=>S.gods[g.id].s=='slain').length;
function st(id){if(id=='throne')return slain()==6?'throne':'locked';const o=S.gods[id];return o.s=='free'&&slain()<TIER[G[id].t].need?'locked':o.s}
const fx=(i,t,c='')=>`<div class="fx ${c}"><img src="${EB}${i}.webp"><span>${t}</span></div>`;
const sk=(i,t,c='')=>`<div class="fx ${c}"><img src="${SK}${i}.webp"><span>${t}</span></div>`;
const hd=t=>`<div class="hd">${t}</div>`;
function no(k){ // 不肯签的理由
 if(S.sel=='throne'){if(S.vas.includes(k))return'已是附庸';if(FAC[k].rk<=S.me)return'军力高于你';return''}
 if(k=='traitor')return'他也背过誓，不信这个';if(k=='kage')return'灭村之仇，不肯签';
 if(S.bet.includes(k))return'被你背誓，不再签';
 for(const g of GODS){const o=S.gods[g.id];if((o.s=='oath'||o.s=='torn')&&o.f==k)return`已由${G[g.id].n}作证`}
 return''}
function army(g,half){return`<div class="cards">${g.army.map(([c,n],i)=>`<div class="card" style="background-image:url('${c}')" data-tip="${i?'随神而来的部队'+(half?'（仓促降临，只来一半）':''):'<b>'+g.n+'</b><br>'+g.tr.map(t=>t[1]).join('<br>')}"><i>${i&&half?Math.ceil(n/2):n}</i></div>`).join('')}</div>`}
function text(k,god,len,by){ // 誓书正文
 const w=k?`<b>${FAC[k].n}</b>`:'<span class="hint">（择一家）</span>';
 if(god=='throne')return`${w}奉誓<br>自今日起为魔王附庸<br>世间无神可证<br>以<b>魔王</b>之名为证`;
 return`魔王与${w}立誓<br>${'〇一二三四五六七八九十'[len]}回合内互不攻伐<br>请<b>${G[god].n}</b>为证<br>背誓者受神罚`}
function row(k){const r=no(k),w=S.war.includes(k);return`<div class="fw ${r?'no':''} ${S.pick==k?'sel':''}" data-f="${k}" ${r?`data-tip="<b>${FAC[k].n}</b><br><span class=r>${r}</span>"`:`data-tip="<b>${FAC[k].n}</b><br>${S.sel=='throne'?'立誓后成为附庸':w?'立誓后立即停战':'立誓后互不攻伐'}"`}><img class="fl" src="${flag(k)}"><div class="nm">${FAC[k].n}</div><div class="st ${w?'w':''}">${w?`<img src="${SK}treaty_war.webp">交战`:S.vas.includes(k)?'附庸':'和平'}</div><div class="rk">${r||'军力第 '+FAC[k].rk}</div></div>`}
let anim='';
function render(){
 const id=S.sel,t=st(id),g=G[id],o=S.gods[id],T=g&&TIER[g.t],n=slain();
 // 场景
 document.querySelectorAll('.sc').forEach(e=>{const s=e.dataset.s;const cur=t=='slain'?id+'_x':id;e.className='sc '+(s==cur?'on ':'')+(s==cur?(t=='torn'&&o.left==0?'here':t):'free')});
 $('#count').innerHTML=`<img src="${EB}devotion.webp">弑神 ${n} / 6`;$('#count').dataset.tip='<b>弑神</b><br>'+`已弑 1 位：神格 II 肯出面作证<br>已弑 3 位：神格 III 肯出面作证<br>已弑 6 位：以魔王之名立誓`;
 $('#turn').innerHTML=`<img src="${SK}icon_hourglass.webp">第 ${S.turn} 回合`;
 document.body.className=t=='slain'?'dead':'';
 // 神名
 $('#gn').textContent=g?g.n:'第六天';
 $('#godsub').textContent=g?`${g.kind} · ${T.n}`:'神位上只剩一把行军凳';
 $('#traits').innerHTML=g&&t!='slain'?g.tr.map(x=>fx(x[0],x[1],'neu')).join(''):'';
 // 誓书
 const P=$('#paper');P.className='';let h='';
 const body=(k,len,hand)=>`<div class="wr">${text(k,id,len)}</div>${k?`<img class="crest" src="${flag(k)}">`:''}${hand?`<img class="hand ${hand}" src="own/hand.webp">`:''}`;
 if(t=='torn'||t=='slain'){const c=body(o.f,T.len,' '),op=anim=='tear'?'':'open';h=['l','r'].map(s=>`<div class="half ${s} ${op}"><div class="pg"></div><div class="mk">${c}</div></div>`).join('');if(t=='slain')P.className='faint'}
 else if(t=='locked'){h=`<div class="sheet"></div>`;P.className='dim'}
 else if(t=='rest'){h=`<div class="sheet"></div>`;P.className='dim'}
 else if(t=='oath')h=`<div class="sheet"></div>`+body(o.f,T.len,anim=='sign'?'pre':' ');
 else if(id=='throne'&&!S.pick&&S.last)h=`<div class="sheet"></div>`+body(S.last,0,anim=='sign'?'pre':' ');
 else h=`<div class="sheet"></div>`+body(S.pick,T?T.len:0,'');
 P.innerHTML=h;
 if(anim){const a=anim;anim='';requestAnimationFrame(()=>setTimeout(()=>{if(a=='tear')document.querySelectorAll('.half').forEach(e=>e.classList.add('open'));else{const e=$('.hand');e&&e.classList.remove('pre')}},60))}
 // 右侧
 let s='',b=null;
 const punish=()=>`<div class="sec">${hd('神罚')}${fx('monster_hunt',`${COME} 回合后，${g.n}降临，追击魔王所率军队`,'bad')}${army(g)}</div>`;
 const gain=c=>`<div class="sec">${hd('弑神所得')}${fx(g.win[0],g.win[1],c)}${fx('diplomacy_trespass','与朝廷、御子、山陽氏的关系：-15',c=='dim'?'dim':'bad')}</div>`;
 if(t=='free'){
  s=`<div class="sec">${hd('与谁立誓')}${S.fac.map(row).join('')}</div>${fx('diplomacy',`誓约 ${T.len} 回合：双方停战，互不攻伐`)}${fx('campaign_movement',`撕毁时：对方全军无法移动，${T.stun} 回合`)}`;
  b=['按血印立誓',!S.pick,'选一个肯立誓的派系',sign]}
 if(t=='oath'){
  s=`<div class="sec">${hd('誓约')}${fx('diplomacy',`与${FAC[o.f].n}互不攻伐，剩余 <b>${o.left} / ${T.len}</b> 回合`,'neu')}</div><div class="sec">${hd('撕毁誓书')}${fx('cotw_force_war',`立即与${FAC[o.f].n}开战，不损失信誉`)}${fx('campaign_movement',`${FAC[o.f].n}措手不及：全军无法移动，${T.stun} 回合`)}${fx('loyalty',`${FAC[o.f].n}不再请神立誓`,'bad')}</div>${punish()}${gain('')}`;
  b=['撕毁誓书',0,'',tear]}
 if(t=='torn'){
  const f=FAC[o.f].n;
  s=`<div class="sec">${hd('神罚')}${o.left?fx('monster_hunt',`${g.n}将于 <b>${o.left}</b> 回合后降临，追击魔王所率军队`,'bad'):fx('monster_hunt',`${g.n}已降临，正在攻击魔王所率军队`,'bad')}${army(g,o.half)}${o.hurt?fx('attrition','神罚缠身：魔王所率军队无法补员','bad'):''}</div><div class="sec">${hd('背誓')}${fx('cotw_force_war',`与${f}交战中`,'neu')}${o.stun?fx('campaign_movement',`${f}措手不及：全军无法移动，剩余 ${o.stun} 回合`):fx('campaign_movement',`${f}已回过神来`,'dim')}</div>${gain('')}${o.left?`<div class="sec">${hd('当场叫阵')}${fx('army',`${g.n}本回合降临，随行部队只来一半`)}</div>`:''}`;
  b=[o.left?'当场叫阵':'神已降临',o.left==0,`${g.n}已经降临`,()=>{o.left=0;o.half=1;render()}]}
 if(t=='slain')
  s=`<div class="sec">${hd('已弑')}${sk('dlc27_hef_asur_domination/ad_eliminated',`第 ${o.at} 回合，背${FAC[o.f].n}之誓，弑${g.n}`,'neu')}</div><div class="sec">${hd('弑神所得')}${fx(g.win[0],g.win[1])}${fx('diplomacy_trespass','与朝廷、御子、山陽氏的关系：-15','bad')}${n<6?fx('loyalty',`${FAC[o.f].n}不再请神立誓`,'bad'):''}</div>`;
 if(t=='rest')
  s=`<div class="sec">${hd('誓约期满')}${fx('turns',`${o.left} 回合后可再请${g.n}作证`,'neu')}</div>${gain('dim')}`;
 if(t=='locked'&&g){
  s=`<div class="sec">${hd('条件')}${fx('devotion',`弑神 <b>${n} / ${T.need}</b>，${g.n}才肯出面`,'neu')}</div><div class="sec">${hd('作证之后')}${fx('diplomacy',`誓约 ${T.len} 回合：双方停战，互不攻伐`,'dim')}${fx('campaign_movement',`撕毁时：对方全军无法移动，${T.stun} 回合`,'dim')}</div>${gain('dim')}`}
 if(id=='throne'){
  const c=t=='locked';
  s=c?`<div class="sec">${hd('条件')}${GODS.map(x=>{const k=st(x.id)=='slain';return`<div class="fx ${k?'':'neu'}"><img src="${SK}${k?'icon_check_green.webp':'icon_cross.webp'}"><span>弑${x.n}</span></div>`}).join('')}</div>`:`<div class="sec">${hd('谁来奉誓')}${S.fac.map(row).join('')}</div>`;
  s+=`<div class="sec">${hd('以魔王之名')}${fx('edict_coc_exploit_vassals',`军力低于你（第 ${S.me}）的派系立誓后，立即成为附庸`,c?'dim':'')}${fx('loyalty','被你背过誓的派系也会签',c?'dim':'')}${fx('turns','每 8 回合可立一份',c?'dim':'neu')}</div>`;
  if(!c)b=['令其立誓',!S.pick||S.cd>0,S.cd?`还需等待 ${S.cd} 回合`:'选一个肯立誓的派系',vassal]}
 $('#side').innerHTML=s+(b?`<div id="act"><div class="btn ${b[1]?'off':''}" ${b[1]?`data-tip="<span class=r>${b[2]}</span>"`:''}>${b[0]}</div></div>`:'');
 if(b&&!b[1])$('#act .btn').onclick=b[3];
 document.querySelectorAll('.fw:not(.no)').forEach(e=>e.onclick=()=>{S.pick=e.dataset.f;render()});
 nav();demo();lines()}
const ORD=['boar','stag','dragon','throne','kirin','serpent','crow'];
function nav(){let h='';ORD.forEach((id,i)=>{const t=st(id),g=G[id],o=S.gods[id],x=960-64+(i-3)*166,sel=S.sel==id?'sel':'';
 const im=t=='slain'?`own/tabx_${id}.webp`:`own/tab_${id}.webp`;
 const T={free:'可请来作证',oath:o&&o.f?`为${FAC[o.f].n}之誓作证，剩余 ${o.left} 回合`:'',torn:o&&o.f?(o.left?`${o.left} 回合后降临`:'已降临'):'',slain:'已弑',rest:'誓约期满，暂不出面',locked:g?`弑神 ${slain()} / ${TIER[g.t].need} 后肯出面`:`弑神 ${slain()} / 6`,throne:'以魔王之名立誓'}[t];
 h+=`<div class="tb ${t} ${sel}" data-g="${id}" style="left:${x}px;background-image:url(${im})" data-tip="<b>${g?g.n:'第六天'}</b>${g?`<span class=m> · ${g.kind}</span>`:''}<br>${T}"></div><div class="tx ${sel}" style="left:${x}px;top:${NY}px">${g?g.n:'第六天'}</div>`;
 if(t=='oath')h+=`<img class="bf" src="${flag(o.f)}" style="left:${x+92}px;top:22px"><div class="badge" style="left:${x+84}px;top:86px"><img src="${SK}icon_hourglass.webp">${o.left}</div>`;
 if(t=='torn')h+=`<div class="badge r" style="left:${x+84}px;top:86px"><img src="${SK}treaty_war.webp">${o.left}</div>`;
 if(t=='rest')h+=`<div class="badge" style="left:${x+84}px;top:86px"><img src="${SK}icon_hourglass.webp">${o.left}</div>`;
 if(t=='locked')h+=`<div class="pad" style="left:${x+45}px;top:58px"></div>`});
 $('#nav').innerHTML=h;document.querySelectorAll('.tb').forEach(e=>e.onclick=()=>{S.sel=e.dataset.g;const c=S.fac.find(k=>!no(k));S.pick=['free','throne'].includes(st(S.sel))?c||null:null;render()})}
const NY=137;
function sign(){const g=G[S.sel];S.gods[g.id]={s:'oath',f:S.pick,left:TIER[g.t].len};S.war=S.war.filter(k=>k!=S.pick);S.pick=null;anim='sign';render()}
function tear(){const g=G[S.sel],o=S.gods[g.id];S.war.push(o.f);S.bet.push(o.f);S.gods[g.id]={s:'torn',f:o.f,left:COME,stun:TIER[g.t].stun};anim='tear';render()}
function vassal(){S.vas.push(S.pick);S.war=S.war.filter(k=>k!=S.pick);S.cd=8;S.last=S.pick;S.pick=null;anim='sign';render()}
const here=()=>GODS.find(g=>S.gods[g.id].s=='torn'&&S.gods[g.id].left==0);
function demo(){const w=here(),D=$('#demo');
 D.innerHTML=`<span>演示</span><div class="d ${w?'off':''}" id="d1" ${w?'data-tip="<span class=r>先打完降临之战</span>"':''}>过一回合</div><div class="d ${w?'':'off'}" id="d2" ${w?'':'data-tip="<span class=r>没有神降临</span>"'}>战场：弑神</div><div class="d ${w?'':'off'}" id="d3" ${w?'':'data-tip="<span class=r>没有神降临</span>"'}>战场：败给神</div>`;
 if(!w)$('#d1').onclick=()=>{S.turn++;if(S.cd)S.cd--;for(const g of GODS){const o=S.gods[g.id];if(o.s=='torn'){if(o.stun)o.stun--;if(o.left)o.left--;if(!o.left)S.sel=g.id}else if(o.s=='oath'&&!--o.left)S.gods[g.id]={s:'rest',left:CALM};else if(o.s=='rest'&&!--o.left)S.gods[g.id]={s:'free'}}render()};
 if(w){$('#d2').onclick=()=>{const o=S.gods[w.id];S.sel=w.id;S.gods[w.id]={s:'slain',f:o.f,at:S.turn};render()};
 $('#d3').onclick=()=>{const o=S.gods[w.id];S.sel=w.id;o.left=5;o.half=0;o.hurt=1;render()}}}
// tooltip
function lines(){}
const tip=$('#tip');
document.addEventListener('mousemove',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(!t){tip.style.display='none';return}
 const k=K();tip.innerHTML=t.dataset.tip;tip.style.display='block';let x=e.clientX/k+20,y=e.clientY/k+20;if(x+tip.offsetWidth>1910)x-=tip.offsetWidth+36;if(y+tip.offsetHeight>1070)y-=tip.offsetHeight+36;tip.style.left=x+'px';tip.style.top=y+'px'});
$('#help').dataset.tip='<b>神前誓书</b><br>请一位神作证，与一派系立誓停战。<br>誓书可随时撕毁：对方措手不及，神则在 3 回合后来追击你。<br>弑尽六神，便以自己的名字立誓。';
$('#back').dataset.tip='返回';
const K=()=>Math.min(innerWidth/1920,innerHeight/1080);
function fit(){const k=K();document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(k-1)>.001?`scale(${k})`:''}
addEventListener('resize',fit);fit();
$('#scenes').innerHTML=[...GODS.map(g=>g.id),...GODS.map(g=>g.id+'_x'),'throne'].map(s=>`<div class="sc" data-s="${s}" style="background-image:url(own/${s}.webp)"></div>`).join('');
function boot(){let h=location.hash.slice(1);const[a,...r]=h.split('.');load(a||'mid');render();for(const x of r){if(x=='tear')tear();if(x=='sign')sign();if(x=='next')$('#d1').click();if(x=='vas')vassal();if(x=='win')$('#d2').click();if(x=='lose')$('#d3').click();if(G[x]||x=='throne'){S.sel=x;S.pick=['free','throne'].includes(st(x))?S.fac.find(k=>!no(k))||null:null;render()}}}
addEventListener('hashchange',boot);boot();
