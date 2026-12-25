const $=s=>document.querySelector(s), EB='../../shared/ui/campaign_ui/effect_bundles/', DF='../../shared/ui/skins/default/', CD='../../shared/cards/';
const ROM=['I','II','III'], RN=['受祀','明神','大明神'];
/* need：受日所需聚神，每升一阶 +2。cap：各阶累计上限 */
const G={
 crow:{n:'御先乌',need:2,cap:[2,4,6],art:CD+'misaki_crow_0.webp',r:[[['campaign_movement','全军战役移动距离：+5%']],[['concealment','全军伏击成功率：+10%']],[['campaign_movement','常夜首回合移动：+30%']]]},
 fox:{n:'稻荷灵狐',need:3,cap:[2,4,6],art:CD+'inari_fox_0.webp',r:[[['growth','增长：+10（己方省份）']],[['income','定居点收入：+8%']],[['treasury','常夜不再减少定居点收入']]]},
 armour:{n:'付丧铠',need:4,cap:[2,4,6],art:'own/card_armour.webp',r:[[['armour','全军护甲：+5']],[['variable_upkeep','兵种维持费：-5%']],[['replenishment','常夜中补员速率：+10%']]]},
 koma:{n:'狛犬',need:5,cap:[1,3,5],art:'own/card_koma.webp',r:[[['siege_defence','守城时士气：+8']],[['public_order','治安：+3（己方省份）']],[['public_order','常夜不再降低治安']]]},
 oni:{n:'国崩巨鬼',need:7,cap:[1,2,3],art:CD+'kunikuzushi_oni_0.webp',r:[[['weapon_damage','鬼兵种武器威力：+10%']],[['siege_attack','攻城时城墙立即破损']],[['morale','常夜中敌军士气：再 -4']]]},
 kirin:{n:'麒麟',need:9,cap:[1,2,3],art:CD+'kirin_0.webp',r:[[['magic_campaign','魔法之风储量：+10']],[['resistance_magic','全军法术抗性：+10%']],[['magic_campaign','常夜中每回合聚神：+1']]]}};
/* 场上站位（面板内坐标）：x 左缘，b 脚底 y，h 高；tag 名牌偏移 */
const POS={kirin:{x:50,b:856,h:286,z:3},fox:{x:338,b:806,h:222,z:2},crow:{x:570,b:752,h:214,z:1},armour:{x:1078,b:752,h:208,z:1},koma:{x:1296,b:806,h:204,z:2},oni:{x:1510,b:860,h:286,z:3}};
const PRE={
 early:{turn:3,light:65,prov:1,shr:1,night:0,n:0,g:0,cd:0,glow:0,kyoto:0,done:0,sel:'crow',rk:{}},
 mid:{turn:46,light:44,prov:4,shr:3,night:1,n:4,g:6,cd:0,glow:0,kyoto:0,done:0,sel:'koma',rk:{crow:1,fox:1}},
 late:{turn:118,light:126,prov:14,shr:9,night:0,n:0,g:0,cd:0,glow:0,kyoto:1,done:1,sel:'kirin',rk:{crow:3,fox:2,armour:2,koma:2,oni:1,kirin:1}}};
let S,wins=0;
const rk=k=>S.rk[k]||0, capL=()=>S.done?150:100, cost=()=>8+S.prov, gain=()=>4+Math.min(S.shr,8), need=k=>G[k].need+2*rk(k);
const maxed=k=>rk(k)>=3, here=k=>S.night&&!maxed(k)&&S.g>=need(k), left=()=>Math.floor(S.light/cost());
const CLOSE=20, slots=()=>S.done?2:1;
function load(h){S=JSON.parse(JSON.stringify(PRE[h]||PRE.mid));S.picks=[];S.dawn=null;S.msg='';wins=0;if(S.night&&here(S.sel))S.picks=[S.sel];draw()}
const fx=(ic,t,c='')=>`<div class="fx ${c}"><img src="${EB}${ic}.webp"><span>${t}</span></div>`;
const obj=(ok,ic,t,v)=>`<div class="obj ${ok?'ok':''}"><div class="slot"><img src="${ok?DF+'icon_check_green_22px.webp':ic}"></div><span>${t}<b>${v}</b></span></div>`;

function draw(){
 if(S.night&&!S.dawn&&!S.picks.length&&here(S.sel))S.picks=[S.sel];
 const n=S.night, d=S.dawn;
 $('#sc-day').classList.toggle('on',!n&&!d);$('#sc-night').classList.toggle('on',!!n&&!d);$('#sc-dawn').classList.toggle('on',!!d);
 $('#v-light').textContent=`${S.light} / ${capL()}`;
 $('#v-delta').innerHTML=d?'':n?`<span class="r">(-${cost()})</span>`:`<span class="g">(+${gain()})</span>`;
 /* 左：天色 */
 $('#sky-name').textContent=d?'天明':n?'常夜':'天明';
 let e='';
 if(n&&!d){
  $('#sky-sub').textContent=`第 ${S.n} 回合 · 尼朋全境`+(S.done?'与御子所到之地':'');
  e+=fx('variable_upkeep','妖怪维持费：-40%')+fx('unit_capacity','妖怪可在任意己方省份招募')+fx('concealment','全军伏击成功率：+25%')+fx('morale',`夜幕下敌军士气：${rk('oni')>2?-10:-6}`);
  if(rk('armour')>2)e+=fx('replenishment','全军补员速率：+10%');
  if(rk('koma')<3)e+=fx('public_order',`治安：-${S.n}（每回合 -1）`,'bad');
  if(rk('fox')<3)e+=fx('income',`定居点收入：-${Math.min(40,S.n*5)}%（每回合 -5%）`,'bad');
  e+=fx('diplomacy',`人类派系好感：-${S.n*4}（每回合 -4）`,'bad');
 }else{
  $('#sky-sub').textContent=S.cd?`${S.glow<0?'失日':'余晖'}剩余 ${S.cd} 回合`:'镜光普照';
  e+=fx('public_order','治安：+2')+fx('growth','增长：+15')+fx('diplomacy','人类派系好感：+10');
  if(S.glow>0)e+=fx('public_order',`治安（余晖）：+${S.glow}`);
  if(S.glow<0)e+=fx('public_order',`治安（失日）：${S.glow}`,'bad');
  e+=fx('variable_upkeep','妖怪维持费：+15%','bad')+fx('replenishment','妖怪补员速率：-50%','bad');
 }
 $('#sky-fx').innerHTML=e;
 $('#goal').innerHTML=S.done?obj(1,'','夺回京都','1 / 1')+obj(1,'','持有京都时开门','1 / 1')+fx('magic_campaign','日辉上限：+50')+fx('unit_capacity','每次开门可照两位')
  :obj(S.kyoto,DF+'dlc29_nag_mortarchs/icon_nag_objective_mortarchs.webp','夺回京都',`${S.kyoto} / 1`)+obj(0,'own/icon_sun.webp','持有京都时开门','0 / 1')+fx('magic_campaign','日辉上限：+50','off')+fx('unit_capacity','每次开门可照两位','off');
 /* 场上 */
 for(const k in G){
  const el=$('#g_'+k), on=d?d.k.includes(k)||d.present.includes(k)||rk(k)>2:n?here(k)||maxed(k):rk(k)>0;
  const f=el.querySelector('.fig');
  f.style.filter=d?(d.k.includes(k)?'brightness(1.18) saturate(1.05)':'brightness(.5) saturate(.6)'):on?(n?'brightness(.95)':'brightness(1.02) saturate(.85)'):'grayscale(1) brightness(.24)';
  f.style.opacity=on?1:.72;
  if(d&&!on)f.style.opacity=.3;$('#b_'+k).classList.toggle('on',!!d&&d.k.includes(k));el.querySelector('.sh').style.opacity=on?.85:.4;
  el.classList.toggle('sel',d?d.k.includes(k):S.sel===k||S.picks.includes(k));el.classList.toggle('away',!on);
  el.querySelectorAll('.pips i').forEach((p,i)=>p.classList.toggle('on',i<rk(k)));
  const nd=el.querySelector('.need');nd.className='need'+(here(k)?' ok':'');nd.style.display=d||maxed(k)?'none':'flex';
  nd.innerHTML=`<img src="own/icon_bell.webp">${n&&!d?S.g+' / ':''}${need(k)}`;
 }
 /* 右：所选神 */
 const k=S.sel,g=G[k],r=rk(k);
 $('#g-name').textContent=g.n;
 $('#g-sub').innerHTML=d&&d.k.includes(k)?`<span class="y">受日，晋为${RN[r-1]}</span>`:maxed(k)?'<span class="g">神格已满</span>':n&&!d?(here(k)?'<span class="g">已到场</span>':`<span class="y">未到场 · 还差聚神 ${need(k)-S.g}</span>`):r?`<span class="g">${RN[r-1]}</span>`:'<span class="m">未受祀</span>';
 $('#g-ranks').innerHTML=[0,1,2].map(i=>{const on=i<r,nx=i===r;return `<div class="rk ${on?'on':nx?'next':''}"><div class="mir"></div><div><h4>${RN[i]}${on?'':`<i><img src="own/icon_bell.webp">${g.need+2*i}</i>`}</h4>${fx('unit_capacity',`${g.n}上限：+${g.cap[i]-(i?g.cap[i-1]:0)}`,on?'':'off')}${g.r[i].map(x=>fx(x[0],x[1],on?'':'off')).join('')}</div></div>`}).join('');
 $('#g-art').src=g.art;$('#g-unit').classList.toggle('off',!r);$('#g-cap').textContent=r?g.cap[r-1]:0;
 /* 日辉槽 + 按钮 */
 $('#g-fill i').style.width=742*S.light/capL()+'px';
 const lf=Math.max(0,n?left():Math.floor((S.light-CLOSE)/cost()));
 $('#g-num').textContent=d?'':lf;
 $('#g-l').innerHTML=d?'':'日辉';
 $('#g-r').innerHTML=d?'':`${n?'可支':'入夜可支'} <span class="${lf<2?'r':'y'}">${lf} 回合</span>`;
 $('#res-g').style.display=n&&!d?'flex':'none';$('#v-g').textContent=S.g;$('#v-gd').innerHTML=`<span class="g">(+${rk('kirin')>2?2:1})</span>`;
 $('#side').classList.toggle('on',!n&&!d);$('#side2').classList.toggle('on',!!d);
 const a=action();$('#act').classList.toggle('off',!a.ok);$('#act-t').textContent=a.t;$('#act-cost').style.display=!n&&!d?'flex':'none';
 $('#act-cost').innerHTML=`<img src="own/icon_sun.webp"><span class="${S.light<CLOSE?'r':''}">${CLOSE}</span>`;
 $('#d-win').classList.toggle('off',!!d||wins>=2);$('#d-end').classList.toggle('off',!!d);$('#d-kyo').classList.toggle('off',!!S.kyoto||!!d);
}
function action(){
 if(S.dawn)return{ok:1,t:'天明'};
 if(!S.night){
  if(S.cd)return{ok:0,t:'闭门入夜',why:`${S.glow<0?'失日未复':'余晖未尽'}，还需 ${S.cd} 回合`};
  if(S.light<CLOSE)return{ok:0,t:'闭门入夜',why:`日辉不足：${S.light} / ${CLOSE}`};
  return{ok:1,t:'闭门入夜'};
 }
 const any=Object.keys(G).some(here);
 if(!any)return{ok:1,t:'开门',none:1};
 if(!S.picks.length)return{ok:0,t:'开门',why:'请选择一位已到场的神'};
 return{ok:1,t:'开门 · 照见'+S.picks.map(k=>G[k].n).join('、')};
}
function act(){
 const a=action();if(!a.ok)return;
 if(S.dawn){S.dawn=null;S.night=0;S.n=0;S.g=0;S.picks=[];hide();return draw()}
 if(!S.night){S.night=1;S.n=1;S.g=0;S.glow=0;S.light-=CLOSE;S.picks=[];wins=0;hide();return draw()}
 const present=Object.keys(G).filter(here),ks=S.picks.slice();
 ks.forEach(k=>S.rk[k]=rk(k)+1);if(ks.length)S.sel=ks[ks.length-1];
 S.dawn={k:ks,present,g:S.g};S.glow=S.g;S.cd=5;S.night=0;S.n=0;
 if(S.kyoto&&!S.done)S.done=1;
 S.g=0;hide();draw();
}
function pick(k){
 S.sel=k;
 if(S.night&&!S.dawn&&here(k)){const i=S.picks.indexOf(k);if(slots()===1)S.picks=[k];else if(i>=0)S.picks.splice(i,1);else{S.picks.push(k);if(S.picks.length>2)S.picks.shift()}}
 else if(S.night&&slots()===1)S.picks=[];
 draw();
}
function end(){
 if(S.dawn)return;S.turn++;wins=0;
 if(S.night){
  S.light-=cost();
  if(S.light<0){S.light=0;S.night=0;S.n=0;S.g=0;S.picks=[];S.cd=8;S.glow=-8}
  else{S.n++;S.g+=1+(rk('kirin')>2?1:0)}
 }else{S.light=Math.min(capL(),S.light+gain());if(S.cd&&!--S.cd)S.glow=0}
 draw();
}
function win(){if(S.dawn||wins>=2)return;wins++;if(S.night)S.g++;else S.light=Math.min(capL(),S.light+5);draw()}
/* 提示框 */
const row=(a,b,c='')=>`<p>${a}：<span class="${c}">${b}</span></p>`;
const TIP={
 light:()=>['日辉',S.night?row('每回合消耗',`-${cost()}`,'r')+row('　基础','-8','r')+row(`　己方省份 ${S.prov}`,`-${S.prov}`,'r')+'<p>日辉耗尽时石门自开，诸神散去，治安 -8，持续 8 回合。</p>':row('每回合获得',`+${gain()}`,'g')+row('　御子持镜','+4','g')+row(`　神社 ${S.shr}`,`+${Math.min(S.shr,8)}（至多 +8）`,'g')+row('　天明时获胜','+5','g')],
 gauge:()=>TIP.light(),
 gather:()=>['聚神',row('常夜每回合',`+${rk('kirin')>2?2:1}`,'g')+row('常夜中获胜','+1（每回合至多 +2）','g')+'<p>聚神达到要求，该神到场。开门后清空。</p>'],
 help:()=>['天岩户','<p>闭门入夜，妖怪下山助战，百姓受苦。</p><p>开门天明，只有受日之神晋升神格。</p>'],
 back:()=>['返回','']};
function tipAct(){const a=action();if(S.dawn)return['天明','<p>诸神归山。</p>'];
 let b=a.why?`<p class="r">${a.why}</p>`:'';
 if(!S.night)b+=`<p>藏镜于岩户，尼朋入夜。</p>`+row('消耗','每回合 '+cost()+' 日辉','r')+row('可支',Math.max(0,Math.floor((S.light-CLOSE)/cost()))+' 回合','y');
 else b+=(a.none?'<p class="r">尚无神到场，无神受日。</p>':S.picks.map(k=>fx('unit_capacity',`${G[k].n}晋为${RN[rk(k)]}`,'un')+fx(...G[k].r[rk(k)][0])).join(''))+fx('public_order',`治安：+${S.g}，5 回合`)+fx('magic_campaign',`5 回合内不能再次闭门`,'bad')+(slots()>1?'<p class="m">可选两位。</p>':'');
 return[S.night?'开门':'闭门入夜',b]}
function tipGod(k){const r=rk(k);if(maxed(k))return[G[k].n,'<p class="g">神格已满</p>'];
 return[G[k].n,row('下一阶',RN[r],'y')+row('聚神',`${S.night?S.g:0} / ${need(k)}`,here(k)?'g':'y')+fx('unit_capacity',`${G[k].n}上限：+${G[k].cap[r]-(r?G[k].cap[r-1]:0)}`)+fx(...G[k].r[r][0])+(S.night?'':'<p class="m">常夜中才会到场。</p>')]}
function show(t,x,y){const T=$('#tip');$('#tip-t').textContent=t[0];$('#tip-b').innerHTML=t[1];T.style.display='block';const h=T.offsetHeight;T.style.left=Math.min(x+22,1920-410)+'px';T.style.top=Math.max(8,Math.min(y+22,1070-h))+'px'}
const hide=()=>$('#tip').style.display='none';
const at=e=>{const k=Math.min(innerWidth/1920,innerHeight/1080);return[e.clientX/k,e.clientY/k]};
const bind=(el,f)=>{el.addEventListener('mousemove',e=>show(f(),...at(e)));el.addEventListener('mouseleave',hide)};

for(const k in G){
 const p=POS[k],el=document.createElement('div');el.className='gst';el.id='g_'+k;
 el.innerHTML=`<img class="sh" src="own/${k}.webp"><img class="fig" src="own/${k}.webp"><div class="pips"><i></i><i></i><i></i></div><div class="tag"><span>${G[k].n}</span></div><div class="need"></div>`;
 $('#field').append(el);
 const bm=new Image;bm.src='own/beam.webp';bm.className='beam';bm.id='b_'+k;$('#win').append(bm);
 const im=el.querySelector('.fig');
 const lay=()=>{const w=Math.round(p.h*im.naturalWidth/im.naturalHeight);el.style.cssText=`left:${p.x}px;top:${p.b-p.h}px;width:${w}px;height:${p.h}px;z-index:${p.z}`;im.style.height=p.h+'px';im.style.width=w+'px';const sh=el.querySelector('.sh');sh.style.height=p.h+'px';sh.style.width=w+'px';
  const cx=p.x+w/2,dx=Math.max(-420,Math.min(420,933-cx));bm.style.left=cx-240+'px';bm.style.top=p.b-538+'px';bm.style.transform=`skewX(${-Math.atan(dx/528)*57.3}deg)`;
  const c=w/2+(p.dx||0),t=p.h+(p.ty??2);
  el.querySelector('.tag').style.cssText=`left:${c-95}px;top:${t}px`;
  el.querySelector('.pips').style.cssText=`left:${c-86}px;top:${t+37}px`;
  el.querySelector('.need').style.cssText+=`;left:${c+4}px;top:${t+37}px`};
 im.complete&&im.naturalWidth?lay():im.onload=()=>{lay();draw()};
 el.addEventListener('click',()=>pick(k));bind(el,()=>tipGod(k));
}
document.querySelectorAll('[data-tip]').forEach(el=>bind(el,()=>TIP[el.dataset.tip]()));
bind($('#act'),tipAct);$('#act').addEventListener('click',act);
$('#d-end').onclick=end;$('#d-win').onclick=win;$('#d-kyo').onclick=()=>{if(!S.kyoto&&!S.dawn){S.kyoto=1;S.prov++;draw()}};
function fit(){const k=Math.min(innerWidth/1920,innerHeight/1080);document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(k-1)>.001?`scale(${k})`:''}
addEventListener('resize',fit);fit();
/* #dawn、#tip、#night 供截图：中期开门后；按钮提示；统一后的常夜 */
function route(){document.body.classList.add('now');setTimeout(()=>document.body.classList.remove('now'),300);const h=location.hash.slice(1);if(h==='dawn'){load('mid');act()}else if(h==='tip'){load('mid');show(tipAct(),1090,880)}else if(h==='night'){load('late');act();for(let i=0;i<4;i++){win();win();end()}pick('oni');pick('armour')}else load(h||'mid')}
addEventListener('hashchange',route);route();
