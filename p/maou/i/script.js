const UI='../../shared/ui/skins/default/',EB='../../shared/ui/campaign_ui/effect_bundles/',CARD='../../shared/cards/';
const $=s=>document.querySelector(s);
/* 每家的城是示例，取自 IEE 尼朋地图和原版战略地图 */
const NIP={
 san:{n:'山陽氏',port:'鉄守',land:'高須',f:1},
 oku:{n:'奥本氏',port:'天阳神宫',land:'御神木',f:0},
 trt:{n:'京都叛臣',port:'辰巳湊',land:'京都',f:2},
 kag:{n:'影之家',port:'丸神',land:'深森',f:3},
 mik:{n:'御子',port:'出里',land:'大社',f:4}};
const SEA={
 nor:{n:'卫北列省',port:'海祺',land:'南皋',f:1},
 wes:{n:'卫西列省',port:'星坡',land:'上阳',f:2},
 yuh:{n:'玉海舰队',port:'抚州',land:'伏鸿',f:0},
 nag:{n:'纳迦隆德',port:'卡隆德·卡尔',land:'海格·葛雷夫',f:3},
 esh:{n:'艾辛氏族',port:'明珠',land:'上吴',f:4}};
const c=(war,lands,arm,worn,max=arm)=>({war,lands,arm,max,worn:!!worn,vassal:false});
/* phase: alive 在世 / dead 藏身 / strike 归来首战
   war: 在世时表示与魔王交战；藏身时表示正在争头盔（除持盔者外） */
const PRE={
 early:()=>({set:NIP,key:'early',turn:3,phase:'dead',holder:'trt',rumor:30,men:3,lost:null,sel:'trt',route:'land',why:'世人都说，魔王死在了京都。',
  cl:{san:c(1,4,4),oku:c(1,5,4),trt:c(1,6,5,1),kag:c(1,3,3),mik:c(0,2,2)}}),
 mid:()=>({set:NIP,key:'mid',turn:46,phase:'alive',holder:null,rumor:0,men:0,lost:'oku',sel:'oku',route:'port',why:'魔王亲征御神木，败给奥本氏。',
  cl:{san:c(1,6,5),oku:c(1,7,6),trt:c(1,4,4,1),kag:c(1,3,4),mik:c(0,5,4)}}),
 late:()=>({set:SEA,key:'late',turn:118,phase:'dead',holder:'yuh',rumor:70,men:7,lost:null,sel:'yuh',route:'port',why:'头盔易主：玉海舰队从卫北列省手里夺走头盔。',
  cl:{nor:c(1,5,3,1,7),wes:c(1,9,7),yuh:c(1,3,2,0,6),nag:c(1,7,5),esh:c(0,6,4)}})};
let S;
const LAY={x:[170,408,655,902,1140],y:[552,540,532,540,552],h:400,pole:186,labY:612,own:[665,948]};
/* 归来时把中间的旗挪开，露出劈开的口子 */
const X=i=>(S.phase==='strike'?[160,398,822,992,1164]:LAY.x)[i];
const C=id=>S.cl[id],N=id=>S.set[id].n,ids=()=>Object.keys(S.cl);
const foes=()=>ids().filter(i=>C(i).war&&!C(i).vassal);
const hunters=()=>foes().filter(i=>i!==S.holder);
const join=a=>a.map(N).join('、');
const POOL={port:['matchlock_ashigaru','matchlock_ashigaru','teppo_samurai','matchlock_ashigaru','teppo_samurai','kunikuzushi_oni','teppo_samurai','kunikuzushi_oni'],
 land:['chaos2','chaos2','chaos1','chaos2','chaos1','chaos3','chaos1','chaos3']};
const CN={matchlock_ashigaru:'铁炮足轻',teppo_samurai:'铁炮武士',kunikuzushi_oni:'国崩鬼',chaos1:'混沌武者',chaos2:'异变足轻',chaos3:'混沌战猪'};
const card=k=>k.startsWith('chaos')?`own/card_${k}.webp`:`${CARD}${k}_0.webp`;
const esc=s=>s.replace(/"/g,'&quot;');

function flags(){
 const k=ids();return k.map((id,i)=>{const o=C(id),hold=S.holder===id,x=X(i),y=LAY.y[i];
  const torn=o.arm<=o.max/2||o.vassal,war=S.phase==='dead'&&o.war&&!hold;
  const hx=S.holder?X(k.indexOf(S.holder)):x,rot=war?(hx>x?5:-5):0;
  const h=LAY.h,w=Math.round(h*(S.set===NIP?204:237)/760);let st;
  if(o.vassal)st='<span class="g">已臣服</span>';
  else if(hold)st=`<span class="y">持有头盔</span>`;
  else if(war)st=`<img src="${UI}treaty_war.webp"><span class="r">攻打${N(S.holder)}</span>`;
  else if(o.war)st=`<img src="${UI}treaty_war.webp"><span class="r">与你交战</span>`;
  else st='<span class="m">与你无战事</span>';
  const tip=`<b>${N(id)}</b>领地 ${o.lands}，军团 ${o.arm}`+(o.worn?`<br><span class="r">已经「杀」过魔王一次，不会再信</span>`:'')+(hold?'<br>拿着头盔的人，就是众矢之的':'');
  return `<div class="flag ${S.sel===id?'sel':''}" data-c="${id}" data-tip="${esc(tip)}" style="left:${x-w/2}px;top:${y-h}px;width:${w}px;height:${h}px;transform:rotate(${rot}deg)"><img src="own/flag_${S.set===NIP?'a':'c'}${S.set[id].f}${torn?'_torn':''}.webp"></div>
  <div class="lab ${S.sel===id?'sel':''}" data-c="${id}" data-tip="${esc(tip)}" style="left:${x-110}px;top:${LAY.labY}px"><div class="n">${N(id)}</div><div class="c"><img src="${EB}settlement.webp"><span>${o.lands}</span><img src="${UI}icon_army.webp"><span>${o.arm}</span></div><div class="s">${st}</div></div>`}).join('')}

function crows(){const n=Math.min(10,Math.round(S.rumor/10));let h='';
 const PX=[292,1018,542,780,76,1236,486,830,338,966];
 for(let i=0;i<n;i++){const p=[0,2,1,4,3,1,3,0,2,4][i],[w,H,f]=CW[p],k=CK*(1-(i%3)*.05);h+=`<img class="crow" src="own/crow${p}.webp" style="left:${PX[i]-w*k/2}px;top:${LAY.pole-H*k*f}px;width:${w*k}px;height:${H*k}px">`}
 return h}
/* 乌鸦：宽、高、脚在图里的高度比例 */
const CW=[[201,233,.647],[120,248,.638],[234,249,.687],[118,267,.63],[254,277,.72]],CK=.34;
function own(){const dead=S.phase==='dead',[x,y]=LAY.own,w=dead?170:262,h=dead?138:259;
 return `<div id="seat" style="left:${x-w/2}px;top:${y-h}px;width:${w}px"><img src="own/seat_${dead?'down':'up'}.webp"></div>
 <div class="lab" style="left:${x+w/2+14}px;top:${y-84}px;text-align:left;cursor:default"><div class="n">魔王</div><div class="s" style="justify-content:flex-start">${dead?'<span class="y">世人以为他死了</span>':S.phase==='strike'?'<span class="g">回来了</span>':'<span class="g">在世</span>'}</div></div>`}
/* 头盔 367×420。在谁手里就立在谁的旗下 */
function helmet(){if(S.holder){const i=ids().indexOf(S.holder),w=132;return [X(i)-w/2,612-w*420/367,w]}
 const w=176;return [LAY.own[0]-131-w-6,LAY.own[1]-w*420/367,w]}

const hd=t=>`<div class="hd">${t}</div>`;
const fx=(ic,t,k='')=>`<div class="row fx ${k}"><img src="${ic}"><div>${t}</div></div>`;
const ob=(ok,t,v,ic)=>`<div class="row ob ${ok?'done':''}"><div class="slot"><img src="${ok?UI+'icon_check_green_22px.webp':(ic||UI+'icon_cross_red_22px.webp')}"></div><div class="tx">${t}<span class="v">${v}</span></div></div>`;

function deathChecks(id){const o=C(id);return {helm:!S.holder,lost:S.lost===id,foe:foes().length>=2,fresh:!o.worn}}
function sideAlive(){const id=S.sel,o=C(id),k=deathChecks(id),others=foes().filter(i=>i!==id),ok=k.helm&&k.lost&&k.foe&&k.fresh;
 const miss=[];if(!k.helm)miss.push(`头盔还在${N(S.holder)}手里`);if(!k.lost)miss.push(`魔王还没有败给${N(id)}`);if(!k.fresh)miss.push(`${N(id)}已经上过一次当`);if(!k.foe)miss.push('至少要与两家交战');
 let h=`<div class="rib">${N(id)}</div><div class="sub">${o.vassal?'附庸':o.war?'与你交战':'与你无战事'}</div>`;
 if(o.vassal)return h+hd('附庸')+fx(EB+'confederation.webp',`${N(id)}随你出征，提供三成收入`)+fx(EB+'diplomacy.webp','附庸不会去争头盔，也不能让魔王「死」在他手里','dim');
 h+=hd('诈死条件')+ob(k.lost,`魔王亲征，败给${N(id)}`,k.lost?'1 / 1':'0 / 1')+ob(k.foe,'与你交战的势力',`${foes().length} / 2`)+ob(k.helm,'头盔在魔王手里',k.helm?'1 / 1':'0 / 1')+ob(k.fresh,`${N(id)}没有「杀」过魔王`,k.fresh?'':'上过当了');
 h+=hd('世人信了以后');
 h+=fx(EB+'diplomacy.webp',`与你停战：${join(foes())||'无'}`,foes().length?'':'dim');
 h+=fx(UI+'treaty_war.webp',others.length?`向${N(id)}宣战：${join(others)}`:`没有人会去争${N(id)}的头盔`,others.length?'':'dim');
 h+=fx(EB+'icon_effects_ambush.webp','魔王藏身，可以从任一势力的城外归来');
 h+=fx(EB+'merc.webp','每回合来投的旧部：+1 队（最多 8 队）');
 h+=fx(EB+'army.webp','魔王这支军团的残部就地解散','bad');
 h+=`<div class="btn act ${ok?'':'off'}" id="die" style="top:760px" data-tip="${esc(ok?`<b>死在${N(id)}手里</b>头盔留给${N(id)}，另外 ${others.length} 家都会去抢`:'<b>还不能死</b>'+miss.map(x=>`<span class="r">${x}</span>`).join('<br>'))}">死在${N(id)}手里</div>`;
 return h}
function sideDead(){const id=S.sel,o=C(id),set=S.set[id],hold=S.holder===id,am=S.rumor<50;
 let h=`<div class="rib">${N(id)}</div><div class="sub">${hold?`持有头盔，正被 ${hunters().length} 家攻打`:o.war?`正在攻打${N(S.holder)}`:'没有去争头盔'}</div>`;
 h+=hd('从哪里回来');
 h+=[['port',UI+'icon_port.webp',`${set.port}外的港口`,'外洋商船送来火器部队'],['land','../../shared/ui/campaign_ui/climate_types/mountain.webp',`${set.land}后的山路`,'山里收拢的混沌部队']].map(([r,ic,a,b])=>`<div class="route ${S.route===r?'on':''}" data-r="${r}"><img class="ic" src="${ic}"><div class="a">${a}</div><div class="b">${b}</div>${S.route===r?`<img class="ck" src="${UI}icon_check_green.webp">`:''}</div>`).join('');
 h+=hd(`来投的旧部<span class="v" style="letter-spacing:0;margin-left:14px;font-size:18px">${S.men} / 8</span>`);
 h+='<div class="cards">'+POOL[S.route].map((k,i)=>`<img class="${i<S.men?'':'wait'}" src="${card(k)}" data-tip="${esc(`<b>${CN[k]}</b>`+(i<S.men?'<span class="g">随魔王一起归来</span>':`再藏 ${i-S.men+1} 回合来投`))}">`).join('')+'</div>';
 h+=hd('归来首战');
 h+=am?fx(EB+'icon_effects_ambush.webp',`对${N(id)}的首战按伏击战开打`):fx(EB+'icon_effects_ambush.webp','首战不再是伏击战（风声已到 50）','dim');
 if(hold){h+=fx(EB+'confederation.webp',o.lands<=3?`胜利后取回头盔，${N(id)}臣服为附庸`:`胜利后取回头盔，${N(id)}全军领导力：-8（5 回合）`);if(o.lands>3)h+=fx(EB+'confederation.webp',`只剩 3 块领地时，首战得胜即臣服（现在 ${o.lands}）`,'dim')}
 else h+=fx(EB+'morale.webp',`头盔仍在${N(S.holder)}手里`,'bad');
 h+=fx(UI+'treaty_war.webp',`重新与你交战：${join(foes())}${o.war?'':'、'+N(id)}`,'bad');
 const pl=!hold&&S.rumor+20<100&&!o.vassal;
 h+=`<div class="half" style="top:826px"><div class="btn ${pl?'':'off'}" id="plant" data-tip="${esc(hold?`<b>送出头盔</b><span class="r">头盔已经在${N(id)}手里</span>`:pl?`<b>送出头盔</b>把头盔偷出来，丢进${N(id)}营里。其他人转头去打这一家<br><span class="r">风声：+20</span>`:'<b>送出头盔</b><span class="r">风声太大，经不起再传</span>')}">把头盔送过去</div><div class="btn ${o.vassal?'off':''}" id="ret" data-tip="${esc(o.vassal?`<b>归来</b><span class="r">${N(id)}已经是附庸</span>`:`<b>归来</b>带 ${S.men} 队旧部，出现在${S.route==='port'?set.port:set.land}城外`)}">从这里归来</div></div>`;
 return h}
function sideStrike(){const id=S.sel,o=C(id),set=S.set[id],city=S.route==='port'?set.port:set.land,hold=S.holder===id;
 let h=`<div class="rib">魔王归来</div><div class="sub">${city}城外，${S.am?N(id)+'的人还以为他死了':N(id)+'已经听到风声'}</div>`;
 h+=hd('随他回来')+'<div class="cards">'+POOL[S.route].slice(0,S.men).map(k=>`<img src="${card(k)}" data-tip="${esc(`<b>${CN[k]}</b>`)}">`).join('')+'</div>';
 h+=hd('归来首战')+ob(false,`攻下${city}`,'0 / 1',UI+'icon_war_coor_target_offensive.webp');
 h+=S.am?fx(EB+'icon_effects_ambush.webp','按伏击战开打'):fx(EB+'icon_effects_ambush.webp','对方已有防备，按攻城战开打','dim');
 h+=hd('胜利后');
 h+=fx(EB+'settlement.webp',`占领${city}`);
 h+=hold?fx(EB+'confederation.webp',o.lands<=3?`取回头盔，${N(id)}臣服为附庸`:`取回头盔，${N(id)}全军领导力：-8（5 回合）`):fx(EB+'morale.webp',`头盔仍在${N(S.holder)}手里`,'bad');
 h+=`<div class="btn act" id="go" style="top:760px" data-tip="在战略地图上找到魔王">定位魔王</div>`;
 return h}

function render(){
 const k=S.key;$('#bg').style.backgroundImage=`url(own/${S.phase==='strike'?'bg_'+S.route:'bg'}.webp)`;
 const hp=helmet();
 let h=$('#helmet');const keep=h;
 const box=document.createElement('div');box.innerHTML=flags()+crows()+own()+`<div id="pole" style="left:46px;top:${LAY.pole-70}px;width:1240px;height:80px" data-tip="${esc(`<b>风声 ${S.rumor} / 100</b>`+(S.phase==='dead'?'每藏一回合 +10，送出头盔 +20<br>到 50：归来首战不再是伏击<br><span class="r">到 100：世人知道他还活着，仇家一齐重新开战</span>':'魔王藏身后，乌鸦才会聚过来'))}"></div>`;
 [...$('#stage').children].forEach(e=>{if(e!==keep)e.remove()});
 [...box.children].forEach(e=>$('#stage').appendChild(e));
 if(!keep){h=document.createElement('div');h.id='helmet';h.innerHTML='<img src="own/helmet.webp">';$('#stage').appendChild(h)}else $('#stage').appendChild(h);
 h.style.width=hp[2]+'px';h.style.left=hp[0]+'px';h.style.top=hp[1]+'px';
 $('#chips').innerHTML=`<div class="chip"><img src="${UI}icon_turns_counter.webp">第 ${S.turn} 回合</div>`+(S.phase==='dead'?`<div class="chip" data-tip="${esc(`<b>风声 ${S.rumor} / 100</b>横杆上每只乌鸦是 10 点<br>每藏一回合 +10，送出头盔 +20<br>到 50：归来首战不再是伏击<br><span class="r">到 100：世人知道他还活着，仇家一齐重新开战</span>`)}"><img src="own/icon_crow.webp" style="filter:brightness(4.5);width:26px;height:26px">风声 <span class="${S.rumor>=50?'r':'y'}">${S.rumor} / 100</span></div>`:'');
 $('#log').textContent=S.why;
 $('#side').innerHTML=S.phase==='alive'?sideAlive():S.phase==='dead'?sideDead():sideStrike();
 const b=(id,t,ok,tip,cl='')=>`<div class="btn ${cl} ${ok?'':'off'}" id="${id}" data-tip="${esc(tip)}">${t}</div>`,o=C(S.sel),al=S.phase==='alive';
 $('#demo').innerHTML='演示'+b('d_turn','过一回合',S.phase!=='strike','战略地图上过去一回合')+b('d_war',`与${N(S.sel)}开战`,al&&!o.war&&!o.vassal,al?(o.war?'已经在交战':'多一个仇家，死的时候就多一家去抢'):'魔王在世时才能宣战')
  +b('d_lose',`败给${N(S.sel)}`,al&&o.war&&S.lost!==S.sel,al?'魔王亲征，这一仗输了':'魔王在世时才能打')+b('d_win',S.phase==='strike'?'打赢首战':`打赢${N(S.sel)}`,S.phase==='strike'||(al&&o.war&&!o.vassal),S.phase==='strike'?'归来首战得胜':'击败这一家的军团。这一家持有头盔的话，会夺回来')
  +'<span style="width:30px"></span>局面'+['early','mid','late'].map((x,i)=>`<div class="btn sm ${k===x?'on':''}" data-p="${x}">${['开局','中期','后期'][i]}</div>`).join('');
}
const wear=(o,a,l)=>{o.arm=Math.max(1,o.arm-a);o.lands=Math.max(1,o.lands-l)};
function pass(){const h=S.holder,t=hunters().sort((a,b)=>C(b).arm-C(a).arm)[0];if(!t)return;S.holder=t;S.why=`头盔易主：${N(t)}从${N(h)}手里夺走头盔。`}
function turn(){S.turn++;
 if(S.phase!=='dead'){S.lost=null;S.why='';return}
 S.rumor+=10;const got=S.men<8;S.men=Math.min(8,S.men+1);
 const hu=hunters(),h=C(S.holder);S.why='';
 if(hu.length){wear(h,hu.length>1?1:S.turn%2,1);const t=hu[S.turn%hu.length];wear(C(t),1,0);
  if(h.arm<=1&&hu.length)pass();else S.why=`${N(S.holder)}又丢了一城${got?'，一队旧部来投':''}。`}
 if(S.rumor>=100){const w=foes().length;S.phase='alive';S.rumor=0;S.men=0;S.lost=null;S.sel=S.holder;S.why=`风声传遍了：魔王还活着。${w} 家一齐重新开战，头盔也没拿回来。`}}
const ACT={
 die(){const id=S.sel;S.holder=id;C(id).worn=true;S.phase='dead';S.rumor=0;S.men=0;S.lost=null;S.route='port';S.why=`魔王死在了${N(id)}手里。${hunters().length} 家都要来抢这顶头盔。`},
 plant(){const f=S.holder;S.holder=S.sel;C(S.sel).war=1;C(f).war=1;S.rumor+=20;S.why=`一夜之间，头盔到了${N(S.sel)}营里。`},
 ret(){S.am=S.rumor<50;S.phase='strike';S.rumor=0;C(S.sel).war=1;S.why='阵幕被一刀劈开。'},
 go(){S.why=`魔王就在${S.route==='port'?S.set[S.sel].port:S.set[S.sel].land}城外。`},
 d_turn:turn,
 d_war(){C(S.sel).war=1;S.why=`与${N(S.sel)}开战。现在有 ${foes().length} 家要取魔王的性命。`},
 d_lose(){S.lost=S.sel;S.why=`魔王亲征，败给${N(S.sel)}。`},
 d_win(){const id=S.sel,o=C(id),strike=S.phase==='strike',hold=S.holder===id,city=S.route==='port'?S.set[id].port:S.set[id].land;let t=strike?`魔王拿下${city}`:`魔王击败了${N(id)}`;
  if(hold){S.holder=null;t+='，取回头盔'}
  if(strike&&hold&&o.lands<=3){o.vassal=true;o.war=0;t+=`。${N(id)}臣服`}else{wear(o,1,strike?1:0)}
  S.lost=null;S.men=0;S.phase='alive';S.why=t+'。'}};
document.addEventListener('click',e=>{const t=e.target.closest('[data-c],[data-r],[data-p],.btn');if(!t||t.classList.contains('off'))return;
 if(t.dataset.c){if(S.phase==='strike')return;S.sel=t.dataset.c}
 else if(t.dataset.r)S.route=t.dataset.r;
 else if(t.dataset.p){location.hash=t.dataset.p;load(t.dataset.p);return}
 else if(ACT[t.id])ACT[t.id]();else return;
 $('#tip').style.display='none';render()});
const HELP='<b>魔王已死</b>1. 魔王亲征时输给谁，就能「死」在谁手里，头盔归他<br>2. 仇家与你停战，一起去打拿着头盔的人<br>3. 风声到 100 之前，从一座城外杀回来，取回头盔<br><span class="m">同一家只会信一次</span>';
document.addEventListener('mousemove',e=>{const t=e.target.closest('[data-tip]'),p=$('#tip');if(!t){p.style.display='none';return}
 const k=fit.k||1,x=e.clientX/k,y=e.clientY/k;p.innerHTML=t.dataset.tip==='help'?HELP:t.dataset.tip;p.style.display='block';
 p.style.left=Math.min(x+18,1900-p.offsetWidth)+'px';p.style.top=(y+20+p.offsetHeight>1070?y-p.offsetHeight-12:y+20)+'px'});
/* #mid~die~d_turn 这种写法用来截操作中的图 */
function load(h){const a=(h||'mid').split('~');S=(PRE[a[0]]||PRE.mid)();a.slice(1).forEach(x=>{if(S.set[x])S.sel=x;else if(x==='port'||x==='land')S.route=x;else if(ACT[x])ACT[x]()});const g=$('#helmet');if(g)g.remove();render()}
function fit(){const k=fit.k=Math.min(innerWidth/1920,innerHeight/1080);document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(k-1)>.001?`scale(${k})`:''}
addEventListener('resize',fit);addEventListener('hashchange',()=>load(location.hash.slice(1)));fit();load(location.hash.slice(1));
