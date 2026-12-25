const S='../../shared/',B=S+'ui/campaign_ui/effect_bundles/',K=S+'ui/skins/default/';
const $=id=>document.getElementById(id);
function fit(){const k=Math.min(innerWidth/1920,innerHeight/1080);document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(k-1)>.001?`scale(${k})`:''}
addEventListener('resize',fit);fit();

/* ---------- 数值 ---------- */
const MAXH=10, LURE=2, INJ=5, CD=2;
const TIERS=[{at:3,name:'不知去向',ret:2,ld:4},{at:6,name:'生死未卜',ret:4,ld:8,nor:1},{at:10,name:'世人皆信他死了',ret:6,ld:12,nor:1,join:2}];
const MASKS=[[0,2],[1,3],[3,4],[5,5],[8,6]];           // 揭面取胜次数 → 面具数
const tierOf=h=>[...TIERS].reverse().find(t=>h>=t.at)||{at:0,name:'刚刚离军',ret:0,ld:0};
const U={ // 两种部队，规则一样
  ash:{n:'铁炮足轻',img:S+'cards/matchlock_ashigaru_0.webp',k:'火器部队'},
  tep:{n:'铁炮武士',img:S+'cards/teppo_samurai_0.webp',k:'火器部队'},
  ozu:{n:'大筒众',img:'own/card_ozutsu.webp',k:'火器部队'},
  aka:{n:'赤鬼众',img:'own/card_akaoni.webp',k:'混沌部队'},
  hor:{n:'弯角武士',img:'own/card_horn.webp',k:'混沌部队'},
  oni:{n:'国崩鬼',img:S+'cards/kunikuzushi_oni_0.webp',k:'混沌部队'}};
const POOL=[['志贺','风崖',7,3,8],['蓑田','足川',8,7,9],['荒牧','丸上',6,1,7]]; // 可授面的大将：名、地、部队数、坐标

/* ---------- 三个时期 ---------- */
// 坐标只用来算路程：路程 = 他从上次现身处走到那支军要几回合
const A=(name,place,units,x,y,foe)=>({name,place,units,x,y,foe:foe||null});
const PRE={
 early:{turn:1,hide:10,wins:0,present:null,crow:null,inj:0,cd:0,from:[0,0],sel:0,
   ret:['ash','tep','aka','ash','hor','oni'],
   army:[A('久濑','谷矢城',5,1,0),A('桐野','静川',8,3,1)]},
 mid:{turn:38,hide:6,wins:3,present:null,crow:0,inj:0,cd:0,from:[5,5],sel:0,
   ret:['tep','aka','ozu','hor','tep','oni'],
   army:[A('久濑','深森',6,5,1,{n:'叛臣军',u:19}),A('桐野','高须',14,4,4),A('鬼塚','京都城外',18,10,6),A('荒牧','足川',9,11,9)]},
 late:{turn:106,hide:0,wins:9,present:3,crow:3,inj:0,cd:0,from:[12,3],sel:3,
   ret:['tep','aka','ozu','oni','hor','tep'],
   army:[A('久濑','京都',9,2,2),A('桐野','风崖',12,4,5),A('鬼塚','南海',20,9,1),A('荒牧','玉海沿岸',19,12,3),A('志贺','玉海沿岸',7,13,5,{n:'玉海舰队',u:20}),A('蓑田','艾利提斯海',11,8,10)]}
};
let s;
const load=k=>{s=JSON.parse(JSON.stringify(PRE[k]||PRE.mid));s.last=null;closeAll();render()};
const maxMask=()=>MASKS.filter(m=>s.wins>=m[0]).pop()[1];
const nextMask=()=>MASKS.find(m=>s.wins<m[0]);
const dist=a=>Math.min(10,Math.max(1,Math.round(Math.hypot(a.x-s.from[0],a.y-s.from[1]))));
const hidden=()=>s.present===null&&!s.inj;

/* ---------- 操作 ---------- */
function whyReveal(){const a=s.army[s.sel];
  if(!a)return'这副面具还没有人戴';
  if(s.inj)return`魔王负伤，还需 ${s.inj} 回合`;
  if(s.present===s.sel)return'魔王已在此军中';
  if(s.present!==null)return'魔王正在别的军中，先隐去';
  if(!a.foe)return'此军没有临战';
  if(s.hide<dist(a))return`路程 ${dist(a)} 回合，才隐伏 ${s.hide} 回合，他还没赶到`;
  return''}
function whyLure(){const a=s.army[s.sel];
  if(!a)return'这副面具还没有人戴';
  if(!hidden())return s.inj?'魔王负伤':'魔王就在军前，人人都看得见';
  if(s.crow===s.sel)return'敌人已经以为他在此军';
  if(s.hide<LURE)return`隐伏不足：${s.hide} / ${LURE}`;
  return''}
function whyVanish(){
  if(s.army[s.present].foe)return'临战时不能隐去';
  if(s.cd)return`揭面后还需 ${s.cd} 回合`;return''}
function reveal(){if(whyReveal())return;const a=s.army[s.sel],t=tierOf(s.hide);
  s.last={tier:t,hide:s.hide};s.present=s.sel;s.crow=s.sel;s.hide=0;s.cd=CD;a.join=t.ret;render()}
function lure(){if(whyLure())return;s.hide-=LURE;s.crow=s.sel;render()}
function vanish(){if(whyVanish())return;const a=s.army[s.present];s.from=[a.x,a.y];s.present=null;s.hide=0;s.last=null;render()}
function mask(){const p=POOL.find(p=>!s.army.some(a=>a.name===p[0]));if(!p||s.army.length>=maxMask())return;
  s.army.push(A(p[0],p[1],p[2],p[3],p[4]));s.sel=s.army.length-1;render()}
/* 面板外发生的事 */
function turn(){s.turn++;
  if(s.inj){s.inj--;if(!s.inj)s.hide=0}else if(s.present===null)s.hide=Math.min(MAXH,s.hide+1);
  if(s.cd)s.cd--;
  const c=s.army[s.crow];if(c&&!c.foe&&s.present===null)c.foe={n:'叛臣军',u:16};   // 敌军扑向他们以为他在的那支军
  render()}
function attack(){const a=s.army[s.sel];if(a&&!a.foe){a.foe={n:'敌军',u:17};render()}}
function win(){const a=s.army[s.sel];if(!a||!a.foe)return;a.foe=null;
  if(s.present===s.sel&&s.last){s.wins++;if(s.last.tier.join)a.units=Math.min(20,a.units+s.last.tier.join);s.last=null}
  a.join=0;render()}
function lose(){const i=s.sel,a=s.army[i];if(!a||!a.foe)return;
  if(s.present===i){s.present=null;s.inj=INJ;s.hide=0;s.last=null;s.cd=0;s.from=[a.x,a.y]}
  else if(s.present!==null&&s.present>i)s.present--;
  s.army.splice(i,1);s.crow=s.crow===i?null:s.crow>i?s.crow-1:s.crow;s.sel=Math.max(0,Math.min(i,s.army.length-1));render()}

/* ---------- 画面 ---------- */
const fx=(i,t,c='',tip='')=>`<div class="fx ${c}" ${tip?`data-tip="${tip}"`:''}><img src="${B+i}.webp" alt="">${t}</div>`;
const obj=(src,t,tip='')=>`<div class="obj" ${tip?`data-tip="${tip}"`:''}><div class="slot"><img src="${src}" alt=""></div><div>${t}</div></div>`;
const esc=t=>t.replace(/"/g,'&quot;');
function tierTip(t){return esc(`<b>${t.name}</b>隐伏满 ${t.at} 回合后揭面：`+fx('join_army',`随行部队：${t.ret} 队`)+fx('morale',`敌军领导力：−${t.ld}`)+(t.nor?fx('campaign_movement','敌军无法撤退'):'')+(t.join?fx('merc',`战胜后归降：${t.join} 队敌军`):''))}
const X0=72,W=296,barL=115,barW=750;   // 头盔列与条的位置
function render(){
  const mm=maxMask(),nm=nextMask(),t=tierOf(s.hide),a=s.army[s.sel],hid=hidden();
  $('res').innerHTML=`<div class="res" data-tip="${esc('<b>面具</b>戴上同一副面具的大将。魔王可以是其中任何一个。')}"><img src="${K}dlc29_nag_mortarchs/icon_follower_nameless.webp" alt="">面具 ${s.army.length} / ${mm}</div>`+
    `<div class="res" data-tip="${esc(nm?`<b>揭面取胜</b>再胜 ${nm[0]-s.wins} 次，多一副面具。`:'<b>揭面取胜</b>面具已全部解锁。')}"><img src="${K}bar_top_center_swords.webp" alt="">揭面取胜 ${s.wins}${nm?' / '+nm[0]:''}</div>`+
    (hid?`<div class="res" data-tip="${esc('<b>主君不在</b>隐伏期间，全境公共秩序下降。他回到军中即恢复。')}"><img src="${B}public_order_outraged.webp" alt=""><span class="r">公共秩序 −2</span></div>`:'');
  // 隐伏条
  const cw=barW/MAXH;let g=`<div class="hd">${s.inj?`<span class="r">魔王负伤</span>　还需 ${s.inj} 回合`:s.present!==null?`魔王现身于 <span class="y">${s.army[s.present].place}</span>`:`魔王隐伏　<span class="y">${s.hide}</span> / ${MAXH} 回合`}</div><div class="bar"></div>`;
  for(let i=0;i<MAXH;i++)g+=`<div class="cell ${i<s.hide?'on':''}" style="left:${barL+i*cw+2}px;top:47px;width:${cw-4}px;background-position:${-i*37}px 0"></div>`;
  for(const q of TIERS){const x=barL+q.at*cw;g+=`<div class="sep" style="left:${x-(q.at===MAXH?11:6)}px;top:43px"></div><div class="tier ${s.hide>=q.at?'on':''}" style="left:${x-(q.at===MAXH?140:100)}px" data-tip="${tierTip(q)}">${q.name}</div>`}
  $('gauge').innerHTML=g;
  // 头盔架：保留节点，揭面时黑面换朱面有过渡
  const st=$('stands');if(!st.children.length)for(let i=0;i<6;i++){const d=document.createElement('div');d.className='stand';d.style.left=X0+i*W+'px';
    d.innerHTML=`<div class="fig"><img class="e" src="own/stand.webp" alt=""><img class="b" src="own/helm_black.webp" alt=""><img class="c" src="own/helm_red.webp" alt=""></div><div class="tag"></div><div class="fo"></div>`;
    d.onclick=()=>{if(i<maxMask()){s.sel=i;closeAll();render()}};st.append(d)}
  [...st.children].forEach((d,i)=>{const q=s.army[i],lk=i>=mm,here=s.present===i;
    d.className='stand'+(i===s.sel&&!lk?' sel':'')+(lk?' lockd':'');
    d.querySelector('.e').classList.toggle('hidden',!!q);d.querySelector('.b').classList.toggle('hidden',!q||here);d.querySelector('.c').classList.toggle('hidden',!q||!here);
    let h;if(q){const ds=dist(q),ok=s.hide>=ds;h=`<div class="nm">${here?'魔王':q.name} · ${q.place}</div><div class="sb">`+(here?`<img src="${K}icon_army.webp" alt="">${q.units}　<span class="y">魔王在此</span>`:`<img src="${K}icon_army.webp" alt="">${q.units}　`+(hid?`<img src="${B}campaign_movement.webp" alt=""><span class="${ok?'g':'r'}">路程 ${ds}</span>`:`<span class="m">${s.present!==null?'替身':'无主'}</span>`))+'</div>'}
    else if(lk){const need=MASKS.find(m=>m[1]===i+1)[0];h=`<div class="nm l">未有人肯戴</div><div class="sb l"><img src="${K}lock.webp" alt="" style="width:14px;height:18px">揭面取胜 ${s.wins} / ${need}</div>`}
    else h=`<div class="nm y">空面具</div><div class="sb">可授予一名大将</div>`;
    d.querySelector('.tag').innerHTML=h;
    d.querySelector('.fo').innerHTML=q&&q.foe?`<div class="foe"><img src="${K}bar_top_center_swords.webp" alt="">${q.foe.n} ${q.foe.u} 队</div>`:'';
    d.dataset.tip=lk?`<b>空架</b>揭面取胜 ${MASKS.find(m=>m[1]===i+1)[0]} 次后，会多一名旧部肯戴上他的面具。`:''});
  // 鸦：世人以为他在哪。没人知道时停在空架上
  const ci=s.crow??Math.min(5,s.army.length);$('crow').style.left=X0+ci*W+CROW.x+'px';$('crow').style.top=(s.crow===null?CROW.ye:CROW.y)+'px';
  $('crow').dataset.tip=s.crow===null?'<b>鸦</b>停在空架上：世人以为他死了，没有人在找他。':s.present===s.crow?`<b>鸦</b>魔王就在${s.army[ci].place}，天下皆知。`:`<b>鸦</b>敌人以为魔王在${s.army[ci].place}，附近的敌军会先攻打那支军。`;
  // 左：选中的军
  let L='';
  if(a){const here=s.present===s.sel,ds=dist(a);
    L=`<div class="h">${here?'魔王':a.name}<em>${a.place}</em></div>`;
    L+=obj(K+'icon_army.webp',`${a.units} 队`+(here&&a.join?` <span class="g">+ 魔王 + 随行 ${a.join} 队</span>`:''));
    L+=a.foe?obj(K+'bar_top_center_swords.webp',`${a.foe.n}来攻 <span class="v r">${a.foe.u} 队</span>`):obj(K+'bar_top_center_swords.webp','<span class="m">没有临战</span>');
    if(!here&&hid)L+=obj(s.hide>=ds?K+'icon_check_green_22px.webp':B+'campaign_movement.webp',`赶路所需隐伏回合 <span class="v ${s.hide>=ds?'g':'r'}">${s.hide} / ${ds}</span>`,`路程从他上次现身的地方算起。`);
    if(s.crow===s.sel)L+=here?obj(B+'vision.webp','天下都知道他在这里'):obj(B+'vision.webp','<span class="y">敌人以为魔王在此</span>，会先攻打此军');
    else if(hid)L+=`<div style="margin:6px 0 0 20px"><div class="btn ${whyLure()?'off':''}" id="b-lure" data-tip="${esc('<b>放出风声</b>'+(whyLure()?`<span class="r">${whyLure()}</span>`:'让鸦落到此军。附近的敌军改打这里，别处的守军会空出来。'))}">放出风声<span class="cost ${s.hide<LURE?'r':''}">隐伏 −${LURE}</span></div></div>`;
  }else L=`<div class="h">空面具</div>${obj(K+'dlc29_nag_mortarchs/icon_follower_nameless.webp','让一名大将戴上同样的面具')}${obj(K+'icon_army.webp','他的军团仍归他带，随时可以是魔王')}<div style="margin:12px 0 0 20px"><div class="btn" id="b-mask">授予面具</div></div>`;
  $('d-army').innerHTML=L;
  // 中：随行
  const cur=s.last?s.last.tier:t,un=cur.ret;
  $('d-ret').innerHTML=`<div class="h">随行部队<em>${un} / 6 队，只在揭面那一战出现</em></div><div class="cards">`+s.ret.map((r,i)=>{const on=i<un,nd=TIERS.find(q=>q.ret>i).at;
    return`<div class="card ${on?'':'off'}" data-i="${i}" data-tip="${esc(on?`<b>${U[r].n}</b>${U[r].k}<br><span class="m">点击更换</span>`:`<b>${U[r].n}</b><span class="r">隐伏满 ${nd} 回合才能带上</span>`)}"><div class="pic"><img src="${U[r].img}" alt=""></div>${on?'':`<img class="lk" src="${K}lock.webp" alt="">`}<div class="cap">${on?U[r].n:`隐伏 ${nd}`}</div></div>`}).join('')+'</div>';
  // 右：揭面 / 隐去
  let R;const here=s.present===s.sel;
  if(here&&!s.last){const w=whyVanish();
    R=`<div class="h">隐去</div>`+fx('subterfuge','魔王离开此军，由替身戴面具接手')+fx('turns','隐伏：每回合 +1')+fx('vision','敌人仍以为他在此军')+fx('public_order_outraged','全境公共秩序：−2','bad')+
      `<div style="margin:16px 0 0 60px"><div class="btn big ${w?'off':''}" id="b-van" data-tip="${esc('<b>隐去</b>'+(w?`<span class="r">${w}</span>`:'从这一刻起，没有人知道他在哪支军里。'))}">隐去</div></div>`}
  else{const w=s.last&&here?'已经揭面':whyReveal(),dead=!cur.ret;
    R=`<div class="h">揭面<em class="${cur.ret?'y':''}">${cur.name}</em></div>`+
      fx('character','魔王亲自率领此军')+(dead?fx('morale',`随行与震慑：隐伏满 3 回合`,'off'):fx('join_army',`随行部队：${cur.ret} 队`)+fx('morale',`敌军领导力：−${cur.ld}`+(cur.nor?'，且无法撤退':'')))+
      (cur.join?fx('merc',`战胜后归降：${cur.join} 队敌军`):'')+
      fx('wound_time',`若战败，魔王负伤 ${INJ} 回合，此军溃散`,'bad')+
      `<div style="margin:10px 0 0 60px"><div class="btn big ${w?'off':''}" id="b-rev" data-tip="${esc('<b>揭面</b>'+(w?`<span class="r">${w}</span>`:'面具下就是魔王。隐伏归零，天下都知道他在这里。'))}">${s.last&&here?'已揭面':'揭面'}${w?'':`<span class="cost">隐伏 −${s.hide}</span>`}</div></div>`}
  $('d-act').innerHTML=R;
  // 演示
  $('demo').innerHTML=`<span>演示　第 ${s.turn} 回合</span>`+[['过一回合',turn,1],['敌军来攻此军',attack,a&&!a.foe],['此战得胜',win,a&&a.foe],['此战落败',lose,a&&a.foe&&s.army.length>1]].map((b,i)=>`<div class="btn ${b[2]?'':'off'}" data-d="${i}">${b[0]}</div>`).join('');
  [turn,attack,win,lose].forEach((f,i)=>{const b=document.querySelector(`[data-d="${i}"]`);if(!b.classList.contains('off'))b.onclick=f});
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};on('b-rev',reveal);on('b-lure',lure);on('b-van',vanish);on('b-mask',mask);
  document.querySelectorAll('.card:not(.off)').forEach(c=>c.onclick=e=>{e.stopPropagation();pick(+c.dataset.i,c)});
  $('tip').style.display='none';
}
function pick(i,el){if(s.last)return;const p=$('picker');p.innerHTML='<div class="ph">更换随行</div><div class="cards">'+Object.entries(U).map(([k,u])=>`<div class="card" data-k="${k}"><div class="pic"><img src="${u.img}" alt=""></div><div class="cap">${u.n}</div></div>`).join('')+'</div>';
  p.style.display='block';p.style.left='640px';p.style.top='420px';p.querySelectorAll('.card').forEach(c=>c.onclick=()=>{s.ret[i]=c.dataset.k;closeAll();render()});$('tip').style.display='none'}
function closeAll(){$('picker').style.display='none';$('tip').style.display='none'}
document.addEventListener('click',e=>{if(!e.target.closest('#picker'))$('picker').style.display='none'});
$('help').dataset.tip='<b>魔王何在</b>世人以为他死了。几名大将戴着同一副面具，他可以是其中任何一个。<br>他离军越久，揭面那一战越狠。<br>鸦停在哪里，敌人就以为他在哪里。';
$('back').dataset.tip='返回';
$('crow').onclick=()=>{if(s.crow!==null){s.sel=s.crow;render()}};
/* tooltip */
document.addEventListener('mousemove',e=>{const t=e.target.closest&&e.target.closest('[data-tip]'),p=$('tip');if(!t||!t.dataset.tip){p.style.display='none';return}
  const k=Math.min(innerWidth/1920,innerHeight/1080);p.innerHTML=t.dataset.tip;p.style.display='block';let x=e.clientX/k+18,y=e.clientY/k+18;
  if(x+p.offsetWidth>1910)x=e.clientX/k-p.offsetWidth-12;if(y+p.offsetHeight>1070)y=e.clientY/k-p.offsetHeight-12;p.style.left=x+'px';p.style.top=y+'px'});
const CROW={x:100,y:192,ye:236};
/* #early #mid #late；#reveal #lure 是截图用的中间状态 */
function go(){const h=location.hash.slice(1);load(PRE[h]?h:'mid');if(h==='reveal')reveal();if(h==='lure'){s.sel=2;render();lure()}if(h==='won'){reveal();win()}}
addEventListener('hashchange',go);go();
