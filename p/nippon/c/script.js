const S='../../shared/ui/',D=S+'skins/default/',E=S+'campaign_ui/effect_bundles/';
const ic={wood:E+'resource_timber.webp',beam:'own/i_beam.webp',paper:'own/i_paper.webp',keep:'own/i_keep.webp',eye:E+'vision.webp',turn:D+'icon_hourglass.webp',lock:D+'lock.webp'};
/* 五处工事：城势、实造木料、解锁所需陷城数、守城战效果。糊纸一律 10 木料。 */
const PARTS=[
 {k:'keep',  n:'天守',  v:35,c:90,need:3,x:1300,y:150,fx:[E+'morale.webp','我军领导力：+12']},
 {k:'turret',n:'隅橹',  v:20,c:50,need:1,x:1334,y:600,fx:[E+'siege_defence.webp','箭塔：+2']},
 {k:'wall',  n:'石垣',  v:15,c:40,need:0,x:1000,y:600,fx:[E+'resistance_missile.webp','我军远程抗性：+20%']},
 {k:'gate',  n:'大手门',v:15,c:40,need:0,x:640, y:760,fx:[E+'defence.webp','我军近战防御：+8']},
 {k:'fence', n:'马防栅',v:10,c:30,need:0,x:1000,y:806,fx:[E+'charge.webp','敌军冲锋加成：-30%']}];
const PC=10;
const U=S+'units/icons/',C='../../shared/cards/';
const T={
 umehara:{n:'梅原',o:'山陽氏 · 尼朋',u:7,w:0,lord:0,cards:[C+'yari_ashigaru_0.webp',C+'bow_ashigaru_0.webp',C+'yari_samurai_0.webp'],pic:'ev_open2',who:'守军'},
 tetsumori:{n:'鉄守',o:'骷髅氏族 · 斯卡文鼠人',u:14,w:2,lord:1,race:['斯卡文生性怯懦',-10],cards:[U+'wh2_main_skv_inf_clanrats_shields.webp',U+'wh2_main_skv_inf_stormvermin_halberds.webp',U+'wh2_main_skv_inf_gutter_runners.webp'],who:'鼠人'},
 taniyajo:{n:'谷矢城',o:'骷髅氏族 · 斯卡文鼠人',u:11,w:1,lord:0,race:['斯卡文生性怯懦',-10],cards:[U+'wh2_main_skv_inf_clanrats_shields.webp',U+'wh2_main_skv_inf_gutter_runners.webp'],who:'鼠人'},
 kaimon:{n:'海門',o:'恐虐流亡者 · 恐虐恶魔',u:19,w:2,lord:1,brave:1,cards:[U+'wh3_main_kho_mon_bloodthirster_0.webp',U+'wh3_main_kho_inf_bloodletters_0.webp',U+'wh3_main_kho_inf_flesh_hounds_of_khorne_0.webp',U+'wh3_main_kho_cav_skullcrushers_0.webp'],who:'恶魔'}};
const NEXT=['taniyajo','tetsumori','umehara','kaimon'];
const PRE={
 early:{turn:5, wood:20, inc:10,took:0,t:'umehara',siege:1,relief:3,b:{fence:'scaf'},next:0},
 mid:  {turn:34,wood:70, inc:25,took:3,t:'tetsumori',siege:3,relief:2,b:{fence:'real',wall:'real',gate:'scaf',turret:'paper'},next:0},
 late: {turn:88,wood:240,inc:60,took:9,t:'kaimon',siege:4,relief:0,b:{fence:'real',wall:'real',gate:'real',turret:'real',keep:'real'},next:0}};
let G;
const $=s=>document.querySelector(s), P=k=>PARTS.find(p=>p.k==k);
/* ---------- 规则 ---------- */
const renown=()=>Math.min(G.took,5)*5;
const sum=s=>PARTS.reduce((a,p)=>a+(G.b[p.k]==s?p.v:0),0);
const threat=()=>sum('real')+sum('paper')+renown();
function resolveRows(){const t=T[G.t],r=[[E+'army.webp','驻军 '+t.u+' 队',t.u*3]];
 if(t.w)r.push([E+'siege_building_health.webp','城墙 '+['','I','II','III'][t.w]+' 级',t.w*10]);
 if(t.lord)r.push([E+'character.webp','领主驻守',20]);
 if(t.race)r.push([E+'morale.webp',...t.race]);
 r.push([E+'supplies.webp','断粮 '+G.siege+' 回合',-5*G.siege]);return r}
const resolve=()=>Math.max(5,resolveRows().reduce((a,r)=>a+r[2],0));
const built=()=>PARTS.some(p=>['real','paper'].includes(G.b[p.k]));
const working=()=>PARTS.find(p=>G.b[p.k]=='scaf');
const chance=()=>T[G.t].brave||!built()||threat()<resolve()?0:100-sum('paper');
const refund=()=>PARTS.reduce((a,p)=>a+(G.b[p.k]=='real'?p.c:0),0);
/* ---------- 画面 ---------- */
const row=(i,t,c='g')=>`<div class="fx ${c}"><img src="${i}"><span>${t}</span></div>`;
function layers(){for(const [lay,pre] of [['#night','n_'],['#dawn','d_']]){const L=$(lay);
 for(const p of PARTS)for(const s of ['scaf','real','paper']){if(pre=='d_'&&s=='scaf')continue;const b=BOX[p.k],m=new Image();
  m.src=`own/${pre}${s}_${p.k}.webp`;m.className='sp';m.dataset.k=p.k;m.dataset.s=s;m.style.cssText=`left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;height:${b[3]}px`;L.append(m)}}}
function draw(){
 document.querySelectorAll('.sp').forEach(m=>m.classList.toggle('on',G.t&&G.b[m.dataset.k]==m.dataset.s));
 $('#r-wood span').innerHTML=`木料 ${G.wood} <em>(+${G.inc})</em>`;$('#r-name span').textContent='陷城 '+G.took;
 const t=T[G.t];
 if(!t){$('#town').innerHTML='<div class="hd">没有围城</div><div class="sub">军队围攻定居点时，可在城外筑城。</div>';$('#tags').innerHTML='';$('#verdict').innerHTML='';demo();return}
 $('#town').innerHTML=`<div class="hd">${t.n}</div><div class="sub">${t.o}</div><div class="cards">${t.cards.map(c=>`<img src="${c}">`).join('')}</div>`
  +(t.brave?row(E+'attribute_causes_terror.webp','恶魔不降，只会出击','r'):resolveRows().map(r=>row(r[0],`${r[1]}：${r[2]>0?'+':''}${r[2]}`,r[2]>0?'r':'g')).join(''))
  +(G.relief?row(ic.turn,`敌方援军：${G.relief} 回合后抵达`,'y'):'');
 $('#tags').innerHTML=PARTS.map(p=>{const s=G.b[p.k],lock=G.took<p.need;
  const w=working(),noR=lock||s=='real'||(s!='scaf'&&(G.wood+(s=='paper'?PC:0)<p.c||(w&&w!=p))),noP=lock||t.brave||s=='real'||s=='scaf'||(s!='paper'&&G.wood<PC);
  let st=lock?`<img src="${ic.lock}"><span class="m">陷城 ${G.took}/${p.need}</span>`:s=='real'?`<span class="g">实造 · 城势 +${p.v}</span>`:s=='paper'?`<span class="y">纸糊 · 城势 +${p.v}</span>`:s=='scaf'?`<img src="${ic.turn}"><span class="y">下回合完工</span>`:`<span>城势 +${p.v}</span>`;
  const bs=s=='real'||lock?'':`<div class="bs"><div class="rb ${s=='scaf'?'sel':noR?'off':''}" data-a="real"><i></i><img src="${ic.beam}"><s>实造 <b class="${G.wood+(s=='paper'?PC:0)<p.c&&s!='scaf'?'r':''}">${p.c}</b></s></div><div class="rb ${s=='paper'?'sel':noP?'off':''}" data-a="paper"><i></i><img src="${ic.paper}"><s>糊纸 <b class="${G.wood<PC&&s!='paper'?'r':''}">${PC}</b></s></div></div>`;
  return `<div class="tag" data-k="${p.k}" style="left:${p.x}px;top:${p.y}px"><div class="nm">${p.n}</div><div class="st">${st}</div>${bs}</div>`}).join('');
 const th=threat(),re=resolve(),ch=chance(),W=348,mx=Math.max(120,th,re),seg=(x,w,src,f='')=>`<i style="left:${6+x/mx*W}px;width:${w/mx*W}px;background-image:url(${src});filter:${f}"></i>`;
 const a=sum('real'),b=sum('paper'),n=renown(),red=D+'compass_power_bar_fill.webp',grn=S+'skins/wh3_main_theme_badlands_green/compass_power_bar_fill.webp';
 const off=[];const on=PARTS.map(p=>G.b[p.k]=='real'?row(p.fx[0],p.fx[1]):G.b[p.k]=='paper'?row(p.fx[0],`${p.n}是纸糊的，战场上没有`,'off'):'').join('');
 $('#verdict').innerHTML=`<div data-tip="threat"><div class="bl"><span>城势</span><b class="${ch||t.brave?'g':'r'}">${th}</b></div><div class="bar">${seg(0,a,grn)}${seg(a,b,grn,'grayscale(1) brightness(1.7)')}${seg(a+b,n,grn,'hue-rotate(-32deg) saturate(1.2) brightness(1.25)')}</div></div>`
  +`<div data-tip="resolve"><div class="bl"><span>守军胆气</span><b>${t.brave?'不降':re}</b></div><div class="bar">${seg(0,t.brave?mx:re,red)}</div></div>`
  +`<div class="sec"><div class="hd cool">开城投降<b>${ch}%</b></div>`
  +(ch?row(E+'settlement.webp',`不战取得${t.n}，建筑完好`)+(refund()?row(ic.wood,`实造木料全数运走：+${refund()}`):'')+row(ic.keep,G.took<5?'以后每座城的城势：+5':'陷城数：+1'):row(E+'settlement.webp',t.brave?'恶魔不会投降':'城势须不低于守军胆气','off'))
  +(ch&&b?row(ic.eye,`纸糊部分被看破的可能：${b}%`,'r'):'')+`</div>`
  +`<div class="sec"><div class="hd">出城来攻<b>${100-ch}%</b></div>`+row(E+'siege_attack.webp','守军离城，攻打你的城','y')+on+`</div>`
  +`<div class="btn ${built()?'':'off'}" id="go">伐木亮城</div><div class="why">${built()?(working()?`${working().n}尚未完工，不计入城势`:'每座城只有一次机会'):'至少先造好一处'}</div>`;
 demo();
}
function demo(){const so=G.fight,idle=!G.t,dawn=document.body.classList.contains('dawn');
 $('#demo').innerHTML=`<span>演示 · 第 ${G.turn} 回合</span><div class="btn ${so||dawn?'off':''}" data-d="turn">结束回合</div><div class="btn ${so?'':'off'}" data-d="win">守城战：获胜</div><div class="btn ${so?'':'off'}" data-d="lose">守城战：战败</div><div class="btn ${idle&&!dawn?'':'off'}" data-d="next">围攻下一座城</div>`}
/* ---------- 操作 ---------- */
function act(k,a){const s=G.b[k],p=P(k);
 if(a=='paper'){if(s=='paper'){delete G.b[k];G.wood+=PC}else{G.b[k]='paper';G.wood-=PC}}
 else{if(s=='scaf'){delete G.b[k];G.wood+=p.c}else{if(s=='paper')G.wood+=PC;G.b[k]='scaf';G.wood-=p.c}}
 draw()}
function reveal(force){hide();const t=T[G.t],roll=force||(Math.random()*100<chance()?'open':'sortie'),why=t.brave?'brave':threat()<resolve()?'weak':'seen';
 const w=working();if(w){delete G.b[w.k];G.wood+=w.c}
 document.body.classList.add('dawn');draw();
 setTimeout(()=>roll=='open'?opened():sortie(why),window.FAST?0:3200)}
function opened(){const t=T[G.t],r=refund(),paper=sum('paper');G.wood+=r;G.took++;
 pop(t.who=='鼠人'?'ev_open':'ev_open2','开城投降',paper?`清早推窗，对面山上多了一座城。${t.n}开门请降，没有人看出墙是纸糊的。`:`清早推窗，对面山上多了一座城。${t.n}开门请降。`,
  row(E+'settlement.webp',`取得${t.n}，建筑完好`)+(r?row(ic.wood,`木料：+${r}`):'')+row(ic.keep,`陷城：${G.took}（城势 +${renown()}）`),'收下此城',()=>{G.t=null;G.b={};back()})}
const fightPic=t=>t.brave?'ev_khorne2':t.who=='鼠人'?'ev_sortie':'ev_sortie2';
function sortie(why){const t=T[G.t];
 const tx={brave:`${t.n}的恶魔看见了城，也看见了血。它们冲上山来。`,weak:`${t.n}的守军数了数城上的旗，决定出来打。`,seen:`风掀起一角白纸，城上的窗是画的。${t.n}的守军冲上山来。`}[why];
 G.fight=1;
 const pap=PARTS.filter(p=>G.b[p.k]=='paper');
 PARTS.forEach(p=>{if(G.b[p.k]=='paper')delete G.b[p.k]});
 pop(fightPic(t),why=='seen'?'纸城被看破':'出城来攻',tx,
  PARTS.map(p=>G.b[p.k]=='real'?row(p.fx[0],p.fx[1]):'').join('')+(why=='seen'?row(E+'morale.webp','敌军领导力：+10','r'):'')+(pap.length?row(E+'attrition.webp',`烧毁：${pap.map(p=>p.n).join('、')}`,'r'):''),'守城迎战',demo)}
function fightEnd(win){const t=T[G.t],r=Math.floor(refund()/2);G.fight=0;
 if(win){G.wood+=r;G.took++}G.b={};
 pop(win?fightPic(t):'ev_lost',win?'敌军溃于城下':'城破',win?`守军死在你的墙下，${t.n}已是空城。`:`你的城被踏平，${t.n}解围。`,
  win?row(E+'settlement.webp',`取得${t.n}`)+(r?row(ic.wood,`拆下一半木料：+${r}`):'')+row(ic.keep,`陷城：${G.took}（城势 +${renown()}）`):row(ic.wood,'筑城木料全数损失','r')+row(E+'siege_attack.webp',`${t.n}之围已解`,'r'),'返回',()=>{G.t=null;back()});demo()}
function back(){document.body.classList.remove('dawn');draw()}
function turn(){G.turn++;G.wood=Math.min(400,G.wood+G.inc);
 if(G.t){G.siege++;const w=working();if(w)G.b[w.k]='real';if(G.relief){G.relief--;if(!G.relief){draw();return relief()}}}draw()}
function relief(){const t=T[G.t];document.body.classList.add('dawn');const p=PARTS.filter(p=>G.b[p.k]=='paper');p.forEach(q=>delete G.b[q.k]);G.fight=1;
 demo();pop(fightPic(t),'援军抵达',`${t.n}的援军到了，城里城外一同杀来。`,PARTS.map(p=>G.b[p.k]=='real'?row(p.fx[0],p.fx[1]):'').join('')+(p.length?row(E+'attrition.webp',`烧毁：${p.map(q=>q.n).join('、')}`,'r'):''),'守城迎战',demo)}
let cb;
function pop(pic,h,tx,ef,b,f){cb=f;$('#event').innerHTML=`<div class="bd"></div><img class="pic" src="own/${pic}.webp"><h3>${h}</h3><div class="tx">${tx}</div><div class="ef">${ef}</div><div class="btn" id="ok">${b}</div>`;$('#event').className='on'+(/^ev_(open|k)/.test(pic)&&!G.fight||h=='敌军溃于城下'?' good':'')}
/* ---------- 提示框 ---------- */
function tipFor(el){
 const g=el.closest('[data-k]'),b=el.closest('.rb');
 if(g){const p=P(g.dataset.k),s=G.b[p.k],t=T[G.t];
  if(b&&b.dataset.a=='real'){const w=working();return `<h4>实造${p.n}</h4>`+row(ic.wood,`木料：${p.c}`,G.wood+(s=='paper'?PC:0)<p.c&&s!='scaf'?'r':'')+row(ic.turn,'下回合完工，每回合只能实造一处','')+row(ic.keep,`城势：+${p.v}`)+row(p.fx[0],'守城战 '+p.fx[1])
    +(s=='scaf'?'<p class="y">再点一次停工，退还木料</p>':G.wood+(s=='paper'?PC:0)<p.c?`<p class="r">木料不足：${G.wood+(s=='paper'?PC:0)}/${p.c}</p>`:w?`<p class="r">${w.n}正在施工</p>`:'')}
  if(b)return `<h4>糊纸充${p.n}</h4>`+row(ic.wood,`木料：${PC}`,'')+row(ic.turn,'立刻完成','')+row(ic.keep,`城势：+${p.v}`)+row(ic.eye,`被看破的可能：+${p.v}%`,'r')+row(p.fx[0],'守城战中不存在','r')
    +(s=='paper'?'<p class="y">再点一次拆掉，退还木料</p>':t.brave?'<p class="r">恶魔不降，纸城吓不住它们</p>':s=='scaf'?'<p class="r">正在实造</p>':G.wood<PC?`<p class="r">木料不足：${G.wood}/${PC}</p>`:'');
  return `<h4>${p.n}</h4>`+row(ic.keep,`城势：+${p.v}`)+row(p.fx[0],'守城战 '+p.fx[1])+(G.took<p.need?`<p class="r">须先以一夜城拿下 ${p.need} 座城：${G.took}/${p.need}</p>`:'')}
 if(el.closest('#r-wood'))return `<h4>木料</h4>`+row(ic.wood,`每回合：+${G.inc}（领内林地）`)+row(ic.wood,'军队在林地扎营伐木：每回合 +20')+row(ic.wood,'攻陷后「拆屋取材」：+80')+'<p class="m">上限 400</p>';
 if(el.closest('#r-name'))return `<h4>陷城</h4>`+row(ic.keep,`以一夜城拿下的城：${G.took}`,'')+row(ic.keep,`每座城的城势：+${renown()}（每陷一城 +5，最多 +25）`)+row(ic.lock,'陷 1 城可造隅橹，陷 3 城可造天守','y');
 if(el.closest('[data-tip=threat]'))return `<h4>城势 ${threat()}</h4>`+row(ic.beam,`实造：+${sum('real')}`)+row(ic.paper,`纸糊：+${sum('paper')}`,'y')+row(ic.keep,`威名：+${renown()}`)+'<p class="m">城势不低于守军胆气，守军才会开城</p>';
 if(el.closest('[data-tip=resolve]'))return `<h4>守军胆气 ${T[G.t].brave?'':resolve()}</h4>`+(T[G.t].brave?'<p>恶魔与不死者从不投降</p>':resolveRows().map(r=>row(r[0],`${r[1]}：${r[2]>0?'+':''}${r[2]}`,r[2]>0?'r':'g')).join(''));
 if(el.closest('#go'))return `<h4>伐木亮城</h4><p>一夜砍光山前的树，天亮时守军便看见这座城。</p>`+(built()?'':'<p class="r">至少先造好一处工事</p>');
 if(el.closest('#help'))return `<h4>一夜城</h4><p>围城时在树林后筑城。实造要木料和时间，守城战里有用；糊纸便宜，立刻就有，但会被看破。</p><p>伐木亮城后，守军或开城，或出来攻你的城。</p>`;
 if(el.closest('#back'))return '<h4>返回</h4>'}
const hide=()=>$('#tip').style.display='none';
let kx=1;
addEventListener('mousemove',e=>{const h=e.target.closest&&tipFor(e.target);const t=$('#tip');if(!h)return hide();t.innerHTML=h;t.style.display='block';
 const x=e.clientX/kx,y=e.clientY/kx;t.style.left=Math.min(x+22,1920-392)+'px';t.style.top=Math.max(8,Math.min(y+18,1072-t.offsetHeight))+'px'});
addEventListener('click',e=>{const el=e.target;if(el.closest('.off'))return;const b=el.closest('.rb'),d=el.closest('[data-d]');
 if(el.id=='ok'){$('#event').className='';const f=cb;cb=null;f&&f();return}
 if($('#event').classList.contains('on'))return;
 if(b){act(b.closest('[data-k]').dataset.k,b.dataset.a);hide()}
 else if(el.closest('#go'))reveal();
 else if(d&&!document.body.classList.contains('dawn')||d&&G.fight){const a=d.dataset.d;
  if(a=='turn')turn();if(a=='win')fightEnd(1);if(a=='lose')fightEnd(0);
  if(a=='next'){G.t=NEXT[G.next++%NEXT.length];G.siege=0;G.relief=T[G.t].brave?0:4;G.b={};draw()}}});
function load(){const [h,x]=(location.hash.slice(1)||'mid').split('-');G=JSON.parse(JSON.stringify(PRE[h]||PRE.mid));document.body.classList.remove('dawn');$('#event').className='';draw();
 /* 截图用：#mid-open / #mid-seen / #late-fight 直接到结果，#mid-dawn 停在亮城画面，#mid-tip 停在提示框 */
 if(x){if(x=='tip'){const r=document.querySelector('[data-k=keep] [data-a=paper]');$('#tip').innerHTML=tipFor(r);$('#tip').style.cssText+='display:block;left:1330px;top:330px'}
  else if(x=='dawn')document.body.classList.add('dawn');else{window.FAST=1;reveal(x=='open'?'open':'sortie');window.FAST=0}}}
function fit(){kx=Math.min(innerWidth/1920,innerHeight/1080);document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(kx-1)>.001?`scale(${kx})`:''}
addEventListener('resize',fit);addEventListener('hashchange',load);fit();layers();load();
