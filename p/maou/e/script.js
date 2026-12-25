'use strict';
/* ================= 数据 ================= */
const EB='../../shared/ui/campaign_ui/effect_bundles/', SK='../../shared/ui/skins/default/', CD='../../shared/cards/';
const HOUSE=['鹫尾','灰原','浪江','桐野','犬饲','鹤见','蓑田','竹生','槌田','时雨','山际','石动','扇屋','九十九','真锅','千草','鸦谷','荒砥'];   // 顺序 = own/crest_00…17
const BAY=['铁炮众','先手众','奉行众'], BX=[[296,718,1135],[310,734,1156],[319,747,1154]], CLOTH=['a','b','c'], BXL=[275,695,1117];
const ORD=['一番席','二番席','三番席'];
const UNIT=[{n:'铁炮武士',c:CD+'teppo_samurai_0.webp',e:'烬甲铁炮众',ec:'own/card_gun.webp'},
            {n:'枪武士',c:CD+'yari_samurai_0.webp',e:'烬甲武士',ec:'own/card_blade.webp'},
            {n:'枪骑马武士',c:CD+'yari_cavalry_0.webp',e:'烬甲母衣众',ec:'own/card_cav.webp'}];
const FLOOR=[
 {n:'初层',t:'石垣',cap:3,cost:40,tax:100,fx:[['icon_stat_reload_time_force','铁炮部队装填速度',3,'%'],['melee','近战步兵近战攻击',2,''],['income','全派系建筑收入',3,'%']]},
 {n:'二层',t:'武者溜',cap:2,cost:80,tax:200,fx:[['ammo','铁炮部队弹药',10,'%'],['charge','近战步兵冲锋加成',6,'%'],['construction','全派系建造费用',-4,'%']]},
 {n:'三层',t:'评定间',cap:1,cost:150,tax:400,fx:[['ranged_damage','铁炮部队远程武器威力',8,'%'],['weapon_damage','近战步兵武器威力',8,'%'],['campaign_movement','全军战役移动距离',5,'%']]},
 {n:'天主',t:'望海',cap:0}];
const R={burnDrop:35,burnCd:4,burnOrder:-2,burnDip:-6,evictDrop:25,winDrop:8,winGain:10,passive:5,liveRise:1,emberRise:2,reset:40,quell:50,sail:60,sailT:10};
const POS={3:[[18,176],[200,346],[18,516]],2:[[24,226],[194,446]],1:[[109,330]]};
const SEAPOS=[[850,330],[1090,440],[1330,330]];

/* ================= 状态 ================= */
let S, sel, view;
const L=(h,t)=>({h,k:'live',t}), E=(h,t)=>({h,k:'ember',t}), _=null;
const PRE={
 early:{turn:8,might:65,heart:12,cd:0,kyoto:0,unify:0,open:1,view:0,sel:'0-1-1',f:[[[L(0,5),_,_],[E(1,8),_,_],[L(17,2),_,_]],[[_,_],[_,_],[_,_]],[[_],[_],[_]]],sea:[_,_,_]},
 mid:{turn:46,might:135,heart:74,cd:0,kyoto:0,unify:0,open:2,view:1,sel:'1-1-0',f:[[[L(0,43),L(4,30),E(7,24)],[E(1,46),L(5,33),L(8,12)],[L(17,40),L(6,28),_]],[[L(3,15),E(9,17)],[L(2,19),_],[L(10,9),_]],[[_],[_],[_]]],sea:[_,_,_]},
 late:{turn:112,might:185,heart:47,cd:2,kyoto:1,unify:1,open:4,view:3,sel:'3-1-0',f:[[[L(0,109),L(4,96),E(7,90)],[E(1,112),L(5,99),L(8,78)],[L(17,106),L(6,94),E(13,60)]],[[L(3,81),E(9,83)],[E(2,85),L(11,52)],[L(10,75),_]],[[E(14,31)],[_],[L(15,22)]]],sea:[{h:16,k:'ember',left:6,b:1},_,_]}};
function load(k){const p=PRE[k]||PRE.mid; S=JSON.parse(JSON.stringify(p)); view=S.view; sel=S.sel; hideEvent(); draw(true)}

/* ================= 规则 ================= */
const all=()=>S.f.flatMap((fl,f)=>fl.flatMap((b,i)=>b.map((o,j)=>o&&{...o,f,i,j,id:`${f}-${i}-${j}`}).filter(Boolean)));
const live=()=>all().filter(o=>o.k=='live'), ember=()=>all().filter(o=>o.k=='ember');
const rise=()=>live().length?live().length*R.liveRise+ember().length*R.emberRise:0;
const tax=()=>live().reduce((a,o)=>a+FLOOR[o.f].tax,0);
/* 最可疑者：席次最高，同层在席最久 */
const suspect=()=>live().sort((a,b)=>b.f-a.f||b.t-a.t)[0];
const count=f=>S.f[f].flat().filter(Boolean).length, capOf=f=>FLOOR[f].cap*3;
const power=(f,i)=>S.f[f][i].reduce((a,o)=>a+(o?(o.k=='ember'?2:1):0),0);
const free=()=>{const g=S.gone||[],p=HOUSE.map((_,i)=>i).filter(i=>!all().some(o=>o.h==i)&&!S.sea.some(o=>o&&o.h==i)); return p.filter(i=>!g.includes(i)).concat(p.filter(i=>g.includes(i)))};
const NEED=[null,()=>[['席位','初层入席',count(0),6]],()=>[['席位','二层入席',count(1),4],['京都','夺回京都',S.kyoto,1]],()=>[['席位','三层入席',count(2),3],['天下','统一尼朋',S.unify,1]]];
const met=f=>NEED[f]().every(n=>n[2]>=n[3]);
function unlock(){let was=S.open; while(S.open<4&&met(S.open)) S.open++; return S.open>was}
const heart=d=>{S.heart=Math.max(0,Math.min(100,S.heart+d)); if(!live().length) S.heart=0};
const at=id=>{const [f,i,j]=id.split('-').map(Number); return f==3?S.sea[i]:S.f[f][i][j]};
const sgn=(v,u='')=>(v>0?'+':v<0?'−':'+')+Math.abs(v)+u;

const ACT={
 seat(){const [f,i,j]=sel.split('-').map(Number); S.might-=FLOOR[f].cost; S.f[f][i][j]={h:free()[0],k:'live',t:0}; const o=S.open; if(unlock()) event('up',o)},
 burn(){const o=at(sel); o.k='ember'; S.cd=R.burnCd; heart(-R.burnDrop); event('burn',o.h)},
 evict(){const [f,i,j]=sel.split('-').map(Number); (S.gone||(S.gone=[])).push(at(sel).h); S.f[f][i][j]=null; heart(-R.evictDrop)},
 sail(){const [f,i,j]=sel.split('-').map(Number),o=at(sel),b=S.sea.indexOf(null); if(o.k=='live') S.might-=R.sail; S.sea[b]={h:o.h,k:o.k,left:R.sailT,b:i}; S.f[f][i][j]=null; heart(0); view=3; sel=`3-${b}-0`},
 turn(){S.turn++; S.might+=R.passive; if(S.cd) S.cd--; S.f.flat(2).forEach(o=>o&&o.t++); heart(rise());
   S.sea=S.sea.map(o=>o&&(--o.left>0?o:null));
   const u=suspect(); if(S.heart>=100&&u){(S.gone||(S.gone=[])).push(u.h); S.f[u.f][u.i][u.j]=null; S.heart=live().length?R.reset:0; view=u.f; sel=u.id; event('rebel',u.h)}},
 win(){S.might+=R.winGain; heart(-R.winDrop)},
 war(){ if(S.open==1){S.might+=120} else if(S.open==2) S.kyoto=1; else if(S.open==3) S.unify=1; const o=S.open; if(unlock()) event('up',o)}
};
/* 每个动作为什么不能点 */
function block(a){const o=at(sel),f=+sel[0];
 if(a=='seat'){ if(f>=S.open) return '此层尚未筑成'; if(S.might<FLOOR[f].cost) return `武威不足：${S.might} / ${FLOOR[f].cost}`; if(!free().length) return '没有可授席的武将'}
 if(a=='burn'&&S.cd) return `赐火冷却中：${S.cd} 回合`;
 if(a=='sail'){ if(!S.sea.includes(null)) return '三艘唐船都已出海'; if(o.k=='live'&&S.might<R.sail) return `武威不足：${S.might} / ${R.sail}`}
 return ''}

/* ================= 画面 ================= */
const $=q=>document.querySelector(q), D=(c,h='',a='')=>`<div class="${c}" ${a}>${h}</div>`;
const pad=n=>String(n).padStart(2,'0');
const crest=(h,k)=>`own/crest_${pad(h)}${k=='ember'?'_e':''}.webp`;
const banner=(o,b,x,y,w)=>D('ban',D('cr','',`style="left:29%;top:29%;width:42%;height:26%;background-image:url(${crest(o.h,o.k)})"`),`style="left:${x}px;top:${y}px;width:${w}px;height:${Math.round(w*BANR)}px;background-image:url(own/ban_${o.k=='ember'?'e':CLOTH[b]}.webp)"`);
let BANR=1.65;
const fx=(ic,t,c='')=>`<div class="fx ${c}"><img src="${ic.includes('/')?ic:EB+ic+'.webp'}">${D('tx',t)}</div>`;
const num=(ic,t,c='',tip='')=>`<span class="num ${c}" ${tip?`data-tip="${tip}"`:''}><img src="${ic}">${t}</span>`;
const obj=n=>{const ok=n[2]>=n[3]; return D('obj'+(ok?' ok':''),D('slot',`<img src="${ok?SK+'icon_check_green.webp':n[0]=='席位'?SK+'icon_banner.webp':EB+(n[0]=='京都'?'settlement':'army')+'.webp'}">`)+`<span>${n[1]}<span class="v">${n[2]} / ${n[3]}</span></span>`)};
const val=(e,p)=>`${e[1]}：${sgn(e[2]*p,e[3])}`;

function drawTower(){let h='';
 for(let f=0;f<4;f++){const F=FLOOR[f],shut=f>=S.open; let c=`<img class="bg" src="own/${shut?'locked':f==3?'top':'floor'+(f+1)}.webp">`;
  c+=D('fl-title'+(shut?' two':''),`${F.n} · ${F.t}`)+(shut?D('fl-need',NEED[f]().map(n=>`<span class="${n[2]>=n[3]?'g':'r'}">${n[1]}：${n[2]} / ${n[3]}</span>`).join('')):'');
  if(f<3) for(let i=0;i<3;i++){const p=shut?1:power(f,i),e=F.fx[i],n=S.f[f][i].filter(Boolean).length;
    let b=D('pl')+D('nm',BAY[i])+D('ef'+(p&&!shut?'':' zero'),`<img src="${EB+e[0]}.webp">${p?val(e,p):e[1]+'：0'+e[3]}`)+D('rope')+D('pg',`${n}/${F.cap}`);
    S.f[f][i].forEach((o,j)=>{const id=`${f}-${i}-${j}`,[x,y]=POS[F.cap][j],u=suspect();
      b+=D('seat'+(sel==id?' on':''),D('slot')+(!o&&!shut&&S.might>=F.cost?D('can'):'')+D('hl')+(o?banner(o,i,24,-32,112):'')
        +(o&&u&&u.id==id&&S.heart>=50?D('sus'):'')
        +(shut?'':D('tag',o?(o.k=='live'?num(SK+'icon_treasury.webp',F.tax):''):num('own/icon_might.webp',F.cost,S.might<F.cost?'bad':''))),`style="left:${x}px;top:${y}px" data-seat="${id}" data-tip="seat"`)});
    c+=D('bay',b,`style="left:${(shut?BXL:BX[f])[i]}px"`)}
  else if(!shut){c+=D('','','id="maou"')+D('ribbon','魔王')+D('lordfx',fx('army_morale','全军领导力：+8')+fx('icon_dragonships','解锁：遣为先锋，至多三路','un'));
    S.sea.forEach((o,i)=>{const id=`3-${i}-0`,[x,y]=SEAPOS[i]; c+=D('seat'+(sel==id?' on':''),D('slot','','style="background-image:url(own/berth.webp)"')+D('hl')+(o?banner(o,o.b,24,-32,112):'')+(o?D('tag',num(SK+'icon_hourglass.webp',o.left)):''),`style="left:${x}px;top:${y}px" data-seat="${id}" data-tip="seat"`)})}
  h+=D('floor'+(shut?' shut':''),c,`style="top:${(3-f)*1080}px"`)}
 $('#tower').innerHTML=h; $('#tower').style.transform=`translateY(${-(3-view)*1080}px)`}

function drawNav(){let h='';
 /* x,y,宽,高,屋檐占高（源图像素, 显示像素） */
 const G=[[10,596,152,164,0,0],[16,440,140,152,40,17],[26,316,120,120,38,16],[32,196,108,116,140,46]];
 for(let f=0;f<4;f++){const [x,y,w,hh,rs,rd]=G[f],shut=f>=S.open; h+=D('n'+(shut?'':' open')+(view==f?' on':''),'',`style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px;border-width:${rd}px 0 3px;border-image:url(own/nav${f+1}.webp) ${rs} 0 6 fill/${rd}px 0 3px stretch" data-floor="${f}" data-tip="floor"`);
  const top=y+rd+8,cx=x+w/2; h+=D('lb',FLOOR[f].n,`style="left:${x}px;top:${top}px;width:${w}px"`);
  if(shut){h+=`<i style="left:${cx-11}px;top:${top+24}px;background-image:url(${SK}lock.webp)"></i>`; continue}
  const put=(o,i,j)=>{h+=`<i style="left:${cx-12+(i-1)*30}px;top:${top+26+j*30}px;background-image:url(${o?crest(o.h,o.k):SK+'dlc23_tower_of_zharr/tower_nav_seat_slot.webp'})"></i>`};
  if(f<3) S.f[f].forEach((b,i)=>b.forEach((o,j)=>put(o,i,j))); else S.sea.forEach((o,i)=>put(o,i,0))}
 $('#nav').innerHTML=h}

function drawTop(){const e=ember().length;
 $('#top-left').innerHTML=num('own/icon_might.webp',`${S.might} <span class="g">(+${R.passive})</span>`,'','might')+num(SK+'icon_treasury.webp',`<span class="g">+${tax()}</span>`,'','tax')
  +num(EB+'public_order.webp',e?`<span class="r">−${e*2}</span>`:'0','','order')+num(EB+'diplomacy.webp',e?`<span class="r">−${e*6}</span>`:'0','','dip')+num(SK+'icon_hourglass.webp',S.turn,'','turn')}

const cardH=(i,k,cls='')=>`<div class="card ${cls}" style="background-image:url('${k=='ember'?UNIT[i].ec:UNIT[i].c}')">${D('cap',k=='ember'?'+2':'+1')}</div>`;
const btn=(a,t,cost='')=>{const b=block(a); return D('btn'+(b?' off':''),t+cost,`data-act="${a}" data-tip="act"`)};
function drawSide(){const [f,i,j]=sel.split('-').map(Number),o=at(sel),F=FLOOR[f]; let h='';
 const hd=(a,b)=>D('hd',`<b>${a}</b><span>${b}</span>`), st=t=>D('strip',t);
 if(f==3){
  if(S.open<4){h=hd('天主','尚未筑成')+st('重建条件')+NEED[3]().map(obj).join('')}
  else if(o){h=hd(HOUSE[o.h]+'氏',`${ORD[i].replace('席','船')} · 先锋`)+D('cards',cardH(o.b,o.k).replace(/<div class="cap".*?<\/div>/,''))+st('先锋')
    +fx('army','外海登陆军势：20 队')+fx('turns',`剩余：${o.left} 回合`,'un')+fx('variable_upkeep','维持费：−100%')
    +(o.k=='ember'?fx('attrition','期满后化为灰烬','bad'):fx('settlement','期满后据地自立，成为藩属'))}
  else h=hd('空船',ORD[i].replace('席','船'))+st('遣为先锋')+fx('army','外海登陆军势：20 队')+fx('variable_upkeep','维持费：−100%')+fx('turns',`持续：${R.sailT} 回合`,'un')+st('可遣之将')+D('roster',all().sort((a,b)=>b.f-a.f).map(o=>`<a data-pick="${o.id}" data-tip="pick" style="background-image:url(${crest(o.h,o.k)}),url(${SK}dlc23_tower_of_zharr/seat_slot.webp)"></a>`).join(''))}
 else if(f>=S.open) h=hd(`${F.n} · ${BAY[i]}`,'尚未筑成')+st('重建条件')+NEED[f]().map(obj).join('')+st('每席')+fx(F.fx[i][0],val(F.fx[i],1),'no');
 else if(!o){h=hd('空席',`${F.n} · ${BAY[i]} · ${ORD[j]}`)+D('cards',cardH(i,'live'))+st('授席')
   +fx(F.fx[i][0],val(F.fx[i],1))+fx('treasury',`每回合上缴：+${F.tax}`)+fx('unit_capacity',`${UNIT[i].n}容量：+1`)+fx('loyalty','每回合异心：+1','bad')
   +btn('seat','授席',num('own/icon_might.webp',F.cost,S.might<F.cost?'bad':''))+(free().length?D('lore',`待席：${HOUSE[free()[0]]}氏`):'')}
 else {const E_=o.k=='ember',u=suspect(); 
  h=hd(HOUSE[o.h]+'氏',`${F.n} · ${BAY[i]} · ${E_?'烬将':'在席 '+o.t+' 回合'}`);
  if(!E_){h+=st('在席')+fx(F.fx[i][0],val(F.fx[i],1))+fx('treasury',`每回合上缴：+${F.tax}`)
    +st('赐火')+D('cards',cardH(i,'live','old')+D('arrow')+cardH(i,'ember'))
    +fx(F.fx[i][0],val(F.fx[i],2))+fx('unit_capacity',`${UNIT[i].e}容量：+2`)+fx('loyalty',`异心：−${R.burnDrop}`)
    +fx('treasury',`每回合上缴：−${F.tax}`,'bad')+fx('public_order','全境治安：−2','bad')+fx('diplomacy','外交关系：−6（混沌除外）','bad')+fx('loyalty','每回合异心：+1（余众畏惧）','bad')
    +btn('burn','赐火',S.cd?num(SK+'icon_hourglass.webp',S.cd):'')
    +(S.open<4?st('改易')+fx('loyalty',`异心：−${R.evictDrop}`)+fx('cotw_force_rebellion','该将率 10 队投敌','bad')+btn('evict','改易')
      :st('去留')+fx('loyalty',`改易异心：−${R.evictDrop}`)+fx('cotw_force_rebellion','改易后率 10 队投敌','bad')+fx('army',`先锋：20 队，${R.sailT} 回合`,'un')+D('two',btn('evict','改易')+btn('sail','遣为先锋',num('own/icon_might.webp',R.sail,S.might<R.sail?'bad':''))))}
  else{h+=D('cards',cardH(i,'ember'))+st('烬席')+fx(F.fx[i][0],val(F.fx[i],2))+fx('unit_capacity',`${UNIT[i].e}容量：+2`)+fx('loyalty','不会谋反')
    +fx('public_order','全境治安：−2','bad')+fx('diplomacy','外交关系：−6（混沌除外）','bad')+fx('loyalty','每回合异心：+2（余众畏惧）','bad')
    +(S.open==4?btn('sail','遣为先锋'):'')}}
 $('#side').innerHTML=D('in',h)}

function drawFuse(){const u=suspect(),v=S.heart,x=40+1050*v/100;
 $('#fuse').innerHTML=D('lab',`<img src="${EB}loyalty.webp"><b>异心</b><span class="${v>=70?'r':'y'}">${v} / 100</span><span class="m">(+${rise()})</span>`,'style="left:6px" data-tip="heart"')
  +D('lab',u?`<span class="m">燃尽时谋反</span><i style="width:26px;height:26px;background:url(${crest(u.h,'live')}) center/contain no-repeat"></i><b>${HOUSE[u.h]}氏</b>`:'<span class="m">席上已无活人</span>','style="right:170px" data-tip="suspect"')
  +D('tray')+D('fresh')+D('ash','',`style="clip-path:inset(0 ${1050*(1-v/100)}px 0 0)"`)+(v?D('coal','',`style="left:${x-60}px"`):'')+D('gun')}

function draw(snap){$('#tip').style.display='none'; const t=$('#tower'); t.classList.toggle('snap',!!snap); drawTower(); drawNav(); drawTop(); drawSide(); drawFuse(); if(snap) t.offsetHeight}

/* ================= 事件框 ================= */
function event(k,a){const M={
  rebel:['家臣谋反','own/rebel.webp',`${HOUSE[a]}氏连夜出城，举旗自立。`,[['cotw_force_rebellion','叛军：20 队','bad'],['settlement','该氏领地倒戈：1 处','bad'],['own/icon_might.webp',`平叛可得武威：+${R.quell}`,'']]],
  burn:['赐火','own/burn.webp',`${HOUSE[a]}氏受火不退。灰烬落尽，起身的已不是活人。`,[['loyalty',`异心：−${R.burnDrop}`,''],['public_order','全境治安：−2','bad'],['diplomacy','外交关系：−6（混沌除外）','bad']]],
  up:[FLOOR[a]?.n+'落成','own/'+(a==3?'top':'floor'+(a+1))+'.webp',a==3?'天守再成，自此处可望外海。':'焦木撤去，新柱立起。天守又高一层。',a==3?[['army_morale','全军领导力：+8',''],['icon_dragonships','解锁：遣为先锋','un']]:[['office',`新增席位：${FLOOR[a]?.cap*3}`,'un']]]}[k];
 if(k=='up'){view=a; sel=`${a}-0-0`}
 $('#event').innerHTML=D('box',D('pic'+(k=='up'?' wide':''),'',`style="background-image:url(${M[1]})"`)+D('fr')+D('pl')+D('tt',M[0])+D('tx',M[2])+D('fxs',M[3].map(e=>fx(...e)).join(''))+D('btn','继续','data-act="close"'));
 $('#event').classList.add('on'); document.body.classList.add('modal')}
function hideEvent(){$('#event').classList.remove('on'); document.body.classList.remove('modal')}

/* ================= 提示框 ================= */
function tipText(el){const k=el.dataset.tip;
 if(k=='might') return `<b>武威</b>胜仗、攻占尼朋定居点、降服大名、平定叛乱时获得。用于授席。`;
 if(k=='tax') return `<b>上缴</b>${live().length} 名在席家臣每回合合计上缴 ${tax()}。烬将不上缴。`;
 if(k=='order') return `<b>全境治安</b>${ember().length} 名烬将，每名 −2。`;
 if(k=='dip') return `<b>外交关系</b>${ember().length} 名烬将，每名 −6。对混沌派系无影响。`;
 if(k=='turn') return `<b>回合</b>${S.turn}`;
 if(k=='heart') return `<b>异心</b><span class="r">在席家臣：每回合 +${live().length}</span><br><span class="r">烬将：每回合 +${ember().length*2}</span><br><span class="g">魔王赢得战斗：−${R.winDrop}</span>`;
 if(k=='suspect'){const u=suspect(); return u?`<b>${HOUSE[u.h]}氏</b>${FLOOR[u.f].n}在席 ${u.t} 回合。席次最高、在席最久者最先谋反。`:''}
 if(k=='help') return `<b>天守再起</b>以武威授席，每席皆有加成。家臣会生异心；赐火可绝异心，但不可挽回。`;
 if(k=='floor'){const f=+el.dataset.floor; return `<b>${FLOOR[f].n} · ${FLOOR[f].t}</b>`+(f>=S.open?NEED[f]().map(n=>`<span class="${n[2]>=n[3]?'g':'r'}">${n[1]}：${n[2]} / ${n[3]}</span>`).join('<br>'):f<3?`入席：${count(f)} / ${capOf(f)}`:`出海：${S.sea.filter(Boolean).length} / 3`)}
 if(k=='act') return {seat:'<b>授席</b>家臣入席，异心随之增长。',burn:'<b>赐火</b>不可挽回。烬将不谋反，也不能改易。',evict:`<b>改易</b><span class="g">异心：−${R.evictDrop}</span><br><span class="r">该将率 10 队投敌，席位空出</span>`,sail:`<b>遣为先锋</b>离席登船，率 20 队登陆外海，持续 ${R.sailT} 回合。席位空出。`}[el.dataset.act]+(block(el.dataset.act)?`<br><span class="r">${block(el.dataset.act)}</span>`:'');
 if(k=='pick'){const o=at(el.dataset.pick); return `<b>${HOUSE[o.h]}氏</b>${FLOOR[+el.dataset.pick[0]].n} · ${o.k=='ember'?'烬将':'在席 '+o.t+' 回合'}`}
 if(k=='seat'){const id=el.dataset.seat,[f,i,j]=id.split('-').map(Number),o=at(id); if(f==3) return o?`<b>${HOUSE[o.h]}氏</b>出海，剩余 ${o.left} 回合`:'<b>空船</b>';
  if(f>=S.open) return `<b>${BAY[i]} · ${ORD[j]}</b><span class="r">此层尚未筑成</span>`;
  return o?`<b>${HOUSE[o.h]}氏</b>${o.k=='ember'?'烬将，抵两席':`在席 ${o.t} 回合`}`:`<b>${BAY[i]} · ${ORD[j]}</b>空席，授席需武威 ${FLOOR[f].cost}`}
 return ''}
addEventListener('mousemove',e=>{const el=e.target.closest('[data-tip]'),T=$('#tip'); if(!el){T.style.display='none';return}
 const s=tipText(el); if(!s){T.style.display='none';return} T.innerHTML=s; T.style.display='block';
 let x=e.clientX/K+22,y=e.clientY/K+18; x=Math.min(x,1910-T.offsetWidth); y=Math.min(y,1070-T.offsetHeight); T.style.left=x+'px'; T.style.top=y+'px'});
addEventListener('click',e=>{const a=e.target.closest('[data-act]'),s=e.target.closest('[data-seat]'),f=e.target.closest('[data-floor]');
 if(a){const k=a.dataset.act; if(k=='close'){hideEvent();draw();return} if($('#event').classList.contains('on')) return; if(['seat','burn','evict','sail'].includes(k)&&block(k)) return; ACT[k](); draw(); return}
 if($('#event').classList.contains('on')) return;
 if(s){sel=s.dataset.seat; draw(); return}
 const p=e.target.closest('[data-pick]'); if(p){goto(+p.dataset.pick[0],p.dataset.pick); return}
 if(f){goto(+f.dataset.floor)}});
function goto(f,id){view=f; const t=$('#tower'); t.classList.remove('snap'); t.style.transform=`translateY(${-(3-f)*1080}px)`;
 const u=suspect(); sel=id?id:f==3?`3-${Math.max(0,S.sea.findIndex(Boolean))}-0`:u&&u.f==f?u.id:(()=>{for(let i=0;i<3;i++)for(let j=0;j<FLOOR[f].cap;j++) if(!S.f[f][i][j]) return `${f}-${i}-${j}`; return `${f}-0-0`})();
 const tr=t.style.transform; drawTower(); t.style.transform=tr; drawNav(); drawSide()}
addEventListener('wheel',e=>{if($('#event').classList.contains('on')) return; const n=Math.max(0,Math.min(3,view+(e.deltaY<0?1:-1))); if(n!=view) goto(n)});
let K=1; function fit(){K=Math.min(innerWidth/1920,innerHeight/1080); document.body.style.transformOrigin='0 0'; document.body.style.transform=Math.abs(K-1)>.001?`scale(${K})`:''}
addEventListener('resize',fit);
/* hash：early / mid / late；后面可接 :动作,动作 供截图用，如 #mid:burn */
function boot(){const [k,acts]=(location.hash.slice(1)||'mid').split(':'); load(k); if(acts) acts.split(',').forEach(a=>{ if(a=='close') hideEvent(); else if(/^\d-/.test(a)){sel=a;view=+a[0]} else if(/^v\d/.test(a)) {view=+a[1]} else ACT[a]()}); draw(true)}
addEventListener('hashchange',boot); fit(); boot();
