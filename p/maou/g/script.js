const $=s=>document.querySelector(s), FX='../../shared/ui/campaign_ui/effect_bundles/', SK='../../shared/ui/skins/default/';
const CARD='../../shared/cards/', INFO='../../shared/ui/units/infopics/';
const CAP=9, COST=[0,1,2,3];                       // 落子 1、进敌阵 2、王手 3
/* 四种棋子：每深入一排，效果叠一份 */
const KIND={
  spear:{n:'枪',src:'击败以步兵为主的军队',sh:'敌军近战防御<br>-3',fx:'敌军近战防御',v:-3,u:'',i:'defence.webp'},
  horse:{n:'骑',src:'击败以骑兵、野兽为主的军队',sh:'敌军移动距离<br>-8%',fx:'敌军战略地图移动距离',v:-8,u:'%',i:'campaign_movement.webp'},
  gun:{n:'铳',src:'击败以远程、火炮为主的军队',sh:'敌城坚持时间<br>-1 回合',fx:'敌方城镇坚持时间',v:-1,u:' 回合',i:'siege_attack.webp'},
  oni:{n:'鬼',src:'击败以怪物、混沌为主的军队',sh:'敌军领导力<br>-3',fx:'敌军领导力',v:-3,u:'',i:'morale.webp'}};
const KS=['spear','horse','gun','oni'];
const GAME={
 nip:{bg:'own/bg.webp',end:'合邦',endIcon:'confederation.webp',endTx:'余下的城池与军队全数并入',f:[
  {id:'kage',n:'影之家',s:'深山隐里 · 与他有灭村血仇',cap:'攻占影之家隐里',img:'s_kage',k:'k1',r:[['icon_effects_ambush.webp','伏击成功概率：+15%']],u:['晓行众（太刀）',CARD+'akatsuki_shu_0.webp']},
  {id:'sanyo',n:'山陽氏',s:'攘夷武家 · 恨他引外洋火器入国',cap:'攻占山陽氏本城',img:'s_sanyo',k:'k2',r:[['charge.webp','冲锋加成：+10%']],u:['雷刃旗本',CARD+'hatamoto_raijin_0.webp']},
  {id:'traitor',n:'逆臣',s:'占据京都 · 当年背叛他的家臣',cap:'攻占京都',img:'s_kyoto',k:'k3',r:[['turns.webp','先手：每回合 +1']],u:['铁炮武士',CARD+'teppo_samurai_0.webp']},
  {id:'miko',n:'御子',s:'与他争夺京都的另一位领主',cap:'攻占御子本城',img:'s_miko',k:'k4',r:[['morale.webp','领导力：+5']],u:['稻荷灵狐使者',CARD+'inari_fox_0.webp']},
  {id:'okumoto',n:'奥本氏',s:'天阳神宫守护 · 视他为渎神者',cap:'攻占天阳神宫',img:'s_okumoto',k:'k5',r:[['replenishment.webp','伤亡补充速率：+5%']],u:['御先烏',CARD+'misaki_crow_0.webp']}]},
 sea:{bg:'own/bg_late.webp',end:'成为仆从国',endIcon:'edict_coc_exploit_vassals.webp',endTx:'每回合进贡，随你出征',f:[
  {id:'yuhai',n:'玉海舰队',s:'震旦水师 · 沈长风',cap:'击败沈长风',img:'l_yuhai',k:'q1',r:[['cargo.webp','港口建筑收入：+15%']],u:['先登斧卫',CARD+'axe_guard_0.webp']},
  {id:'north',n:'卫北列省',s:'震旦长垣 · 飙龙妙影',cap:'攻占南皋',img:'l_north',k:'q2',r:[['armour.webp','护甲：+5']],u:['天廷龙卫',INFO+'wh3_main_cth_inf_dragon_guard_0.webp']},
  {id:'west',n:'卫西列省',s:'震旦西陲 · 铁龙昭明',cap:'攻占上阳',img:'l_west',k:'q3',r:[['treasury.webp','招募成本：-10%']],u:['天舟',INFO+'wh3_main_cth_veh_sky_junk_0.webp']},
  {id:'dread',n:'神佑恶党',s:'黑暗精灵 · 洛克西亚·堕落之心',cap:'击败洛克西亚·堕落之心',img:'l_dread',k:'q4',r:[['nor_pillaging.webp','拦路劫掠收入：+20%']],u:['黑色方舟海盗',INFO+'wh2_main_def_black_ark_corsairs.webp']},
  {id:'eshin',n:'艾辛氏族',s:'斯卡文鼠人 · 死亡大师斯尼奇',cap:'击败死亡大师斯尼奇',img:'l_eshin',k:'q5',r:[['agent.webp','英雄行动成功率：+10%']],u:['艾辛三鼠帮',INFO+'wh2_dlc14_skv_inf_eshin_triads.webp']}]}};
/* st: q=本路三格（我阵、敌阵、王手），cap=都城条件，won=已擒王，lock=未相遇 */
const PRE={
 early:()=>({g:'nip',t:3,mv:2,base:1,hand:{spear:1,horse:0,gun:1,oni:0},sel:2,pick:{h:'spear'},st:[{lock:1},{},{},{lock:1},{lock:1}]}),
 mid:()=>({g:'nip',t:46,mv:5,base:1,hand:{spear:1,horse:1,gun:0,oni:1},sel:2,pick:{f:2,r:1},st:[{won:1,cap:1},{q:['horse',0,0]},{q:['gun','spear',0]},{},{q:[0,'oni',0]}]}),
 late:()=>({g:'sea',t:112,mv:6,base:2,hand:{spear:2,horse:0,gun:2,oni:1},sel:0,pick:null,st:[{q:['horse','gun','oni'],cap:1},{q:['spear',0,0]},{q:[0,'gun',0]},{won:1,cap:1},{lock:1}]})};
let S;
function load(h){S=PRE[h]();S.st=S.st.map(x=>({q:[0,0,0],cap:0,won:0,lock:0,...x}));draw()}
const F=i=>GAME[S.g].f[i], sgn=v=>(v>0?'+':'')+v;
const check=i=>!!S.st[i].q[2];
/* ---------- 棋盘几何：背景图里量出来的格线（图 1672×941 → 面板 1868 宽，上下各裁 25.7） ---------- */
const K=1868/1672, ROW=[151,272,386,507,645];     // 自上而下：敌王、王手、敌阵、我阵
const px=(x,y)=>[26+x*K,16+(y-941/2)*K+500];
function pt(u,row){const y=ROW[row],t=(y-151)/494,l=160-30*t,r=1019+30*t;return px(l+(r-l)*u/5,y)}
const quad=(f,row)=>[pt(f,row),pt(f+1,row),pt(f+1,row+1),pt(f,row+1)];
function m3(q){ // 100×100 方块贴到四边形
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,sx=x0-x1+x2-x3,sy=y0-y1+y2-y3,a=x1-x2,b=x3-x2,c=y1-y2,d=y3-y2,D=a*d-b*c,g=(sx*d-b*sy)/D,h=(a*sy-sx*c)/D;
  return `matrix3d(${(x1-x0+g*x1)/100},${(y1-y0+g*y1)/100},0,${g/100},${(x3-x0+h*x3)/100},${(y3-y0+h*y3)/100},0,${h/100},0,0,1,0,${x0},${y0},0,1)`}
const rowOf=r=>3-r;                                // 棋子格 0/1/2 → 图上第 3/2/1 排，敌王第 0 排
function box(f,row){const q=quad(f,row);return{l:(q[0][0]+q[3][0])/2,r:(q[1][0]+q[2][0])/2,t:q[0][1],b:q[2][1]}}
function piece(f,row,src,cls='',scale=1){const b=box(f,row),m=/own\/(k|q)\d/.exec(src),h=(b.b-b.t)*.97*scale,w=h*(m?m[1]==='k'?.915:1.02:.825),cx=(b.l+b.r)/2;
  return `<div class="pc ${cls}" style="left:${cx-w/2}px;top:${b.b-h-1}px;width:${w}px"><img src="${src}"></div>`}
function mark(f,row,cls,op=1){return `<div class="mk ${cls}" style="transform:${m3(quad(f,row))};opacity:${op}"></div>`}
/* 现在能点哪一格 */
function target(){const p=S.pick;if(!p)return null;
  if(p.h){if(!S.hand[p.h])return null;return S.st.map((s,i)=>!s.lock&&!s.won&&!s.q[0]?[i,0]:0).filter(Boolean)}
  const s=S.st[p.f];return s.q[p.r]&&p.r<2&&!s.q[p.r+1]?[[p.f,p.r+1]]:[]}
const isT=(f,r)=>(target()||[]).some(t=>t[0]===f&&t[1]===r);
const sum=(i,q=S.st[i].q)=>KS.map(k=>[k,q.reduce((a,x,r)=>a+(x===k?r+1:0),0)]).filter(x=>x[1]);
const line=(k,n)=>`${KIND[k].fx}：${sgn(KIND[k].v*n)}${KIND[k].u}`;

function draw(){
  const G=GAME[S.g];$('#win').style.backgroundImage=`url(${G.bg})`;
  let h='';
  ['敌王','王手','敌阵','我阵'].forEach((n,row)=>{const c=row?COST[4-row]:0,y=(pt(0,row)[1]+pt(0,row+1)[1])/2;
    h+=`<div class="rk" style="top:${y-(row?31:16)}px${row?'':';height:32px'}">${n}${row?`<div class="c ${S.mv<c?'no':''}" data-tip="cost${4-row}"><img src="own/icon.webp">${c}</div>`:''}</div>`});
  S.st.forEach((s,i)=>{const f=F(i),b=box(i,0);
    h+=`<div class="np ${i===S.sel?'on':''} ${s.lock?'lock':''} ${s.won?'done':''}" data-f="${i}" style="left:${(b.l+b.r)/2-78}px;top:${b.t-52}px;width:156px"><span>${s.lock?'未相遇':f.n}</span></div>`;
    if(s.won||s.lock)for(let r=0;r<4;r++)if(!(s.won&&r===3))h+=mark(i,r,'shade',s.lock?.62:.5);
    if(s.lock){h+=piece(i,0,`own/${f.k}.webp`,'dim');const m=(b.l+b.r)/2;h+=`<div class="pad" style="left:${m-13}px;top:${(b.t+b.b)/2-10}px;background:url(${SK}lock.webp) center/100% 100%"></div>`}
    else if(s.won)h+=piece(i,3,`own/${f.k}r.webp`,'');
    else{h+=piece(i,0,`own/${f.k}.webp`);
      s.q.forEach((k,r)=>{if(k)h+=piece(i,rowOf(r),`own/${k}${r?'_r':''}.webp`)})}
    if(i===S.sel)h+=`<div class="ptr" style="left:${(b.l+b.r)/2-86}px;top:${b.t-60}px"></div>`});
  if(S.pick&&S.pick.f!=null)h+=mark(S.pick.f,rowOf(S.pick.r),'sel');
  (target()||[]).forEach(([f,r])=>{const k=S.pick.h||S.st[S.pick.f].q[S.pick.r];if(S.mv>=COST[r+1]){h+=mark(f,rowOf(r),'go',.75);
      if(f===S.sel)h+=piece(f,rowOf(r),`own/${k}${r?'_r':''}.webp`,'ghost')}});
  S.st.forEach((s,i)=>{for(let r=-1;r<3;r++){const row=r<0?0:rowOf(r),b=box(i,row);
    h+=`<div class="cell ${isT(i,r)||(r>=0&&s.q[r])||r<0?'act':''}" data-c="${i},${r}" style="left:${b.l}px;top:${b.t}px;width:${b.r-b.l}px;height:${b.b-b.t}px"></div>`}});
  KS.forEach((k,j)=>{const n=S.hand[k],[x,y]=px(172+j*193,786);
    h+=`<div class="tr ${n?'':'none'} ${S.pick&&S.pick.h===k?'on':''}" data-h="${k}" style="left:${x}px;top:${y}px;width:88px;height:104px"><img class="p" src="own/${k}.webp"><div class="s"></div><div class="n">${n}</div><div class="t">${KIND[k].n}<small>${KIND[k].sh}</small></div></div>`});
  $('#board').innerHTML=h;
  $('#res').innerHTML=`<img src="own/icon.webp">${S.mv} / ${CAP}<em>(+${S.base})</em>`;
  /* 提示一行 */
  const [hx,hy]=px(150,735);$('#hint').style.cssText=`left:${hx}px;top:${hy}px;width:${800*K}px`;
  const p=S.pick,t=target();let tip='点一枚俘获的棋子，或点棋盘上自己的棋子';
  if(p&&t.length){const c=COST[t[0][1]+1];tip=S.mv<c?`<span style="color:var(--red)">先手不足：${S.mv} / ${c}</span>`:p.h?`把「${KIND[p.h].n}」落在任一路的亮格，消耗 1 先手`:t[0][1]===2?'推进到王手，消耗 3 先手':'推进到敌阵，消耗 2 先手'}
  else if(p&&!p.h&&p.r===2)tip='此子已经王手，达成右侧条件即可擒王';else if(p)tip=p.h?'我阵没有空格了':'前方有自己的棋子，先推进前面那枚';
  $('#hint').innerHTML=`<span class="bk">${tip}</span>`;
  side();demo();
}
function side(){
  const G=GAME[S.g],i=S.sel,s=S.st[i],f=F(i),L=[];
  const fx=(ic,t,c='')=>`<div class="fx ${c}"><img src="${/^own|\.\./.test(ic)?ic:FX+ic}"><span>${t}</span></div>`;
  $('#scene').style.backgroundImage=`url(own/${f.img}.webp)`;$('#scene').style.filter=s.lock?'grayscale(1) brightness(.45)':'';
  $('#nm').textContent=s.lock?'未相遇':f.n;$('#sub').textContent=s.lock?'在战役地图上遇到该势力后，此路开放':f.s;
  const hd=(y,t)=>`<div class="hd" style="top:${y}px"></div><div class="hdt" style="top:${y}px">${t}</div>`;
  const all=S.st.every(x=>x.won), un=S.g==='nip'&&all;
  if(!s.lock){
    /* 压制效果；选中棋子时把下一步的变化并排写出 */
    let nq=null;const t=(target()||[]).find(x=>x[0]===i);
    if(t&&S.mv>=COST[t[1]+1]&&(S.pick.h||S.pick.f===i)){nq=s.q.slice();if(S.pick.h)nq[0]=S.pick.h;else{nq[S.pick.r+1]=nq[S.pick.r];nq[S.pick.r]=0}}
    const now=Object.fromEntries(sum(i)),nx=nq?Object.fromEntries(sum(i,nq)):now;let e='';
    KS.forEach(k=>{const a=now[k]||0,b=nx[k]||0;if(!a&&!b)return;e+=fx(KIND[k].i,a===b?line(k,a):`${KIND[k].fx}：${a?sgn(KIND[k].v*a)+KIND[k].u:'0'} <span style="color:var(--yellow)">→ ${sgn(KIND[k].v*b)}${KIND[k].u}</span>`)});
    const ck=check(i);
    if(s.won)e=fx(G.endIcon,G.end==='合邦'?'已合邦，此路战事终结':'已成为你的仆从国');
    else{if(!e)e=fx('defence.webp','此路没有你的棋子','dim');
      e+=fx('wallbreaker.webp','王手：攻城时立即造成城墙崩坏',ck?'':'dim')+fx('diplomacy.webp','王手：对其宣战不降低外交评价',ck?'':'dim')}
    L.push(hd(404,s.won?'战局':'压制效果'),`<div class="box" style="top:438px">${e}</div>`);
    const ob=(ok,t,v,ic)=>`<div class="ob ${ok?'ok':''}"><i>${ok?`<img src="${SK}icon_check_green.webp">`:`<img src="${ic}">`}</i><span>${t}<b>${v}</b></span></div>`;
    L.push(hd(590,'擒王条件'),`<div class="box" style="top:624px">${ob(ck||s.won,'此路有棋子王手',(ck||s.won?1:0)+' / 1','own/spear_r.webp')}${ob(s.cap,f.cap,(s.cap?1:0)+' / 1',FX+(/^攻占/.test(f.cap)?'settlement.webp':'melee.webp'))}</div>`);
    L.push(hd(724,'擒王所得'),`<div class="box" style="top:760px">${fx(G.endIcon,(s.won?'已':'')+G.end+'：'+G.endTx,s.won?'':'y')}${f.r.map(r=>fx(r[0],r[1],s.won?'':'pend')).join('')}${fx('unit_capacity.webp','解锁招募：'+f.u[0],'y')}${s.won?'':fx('own/spear.webp','此路棋子全部收回手中','m')}</div>`);
  }
  $('#side').innerHTML=L.join('');
  ['#card','#cardn'].forEach(q=>$(q).style.display=s.lock?'none':'');$('#clock').style.display=s.lock||s.won?'none':'';
  $('#card').style.background=`url("${f.u[1]}") center/100% 100%`;$('#card').className=s.won?'':'off';$('#cardn').textContent=f.u[0];
  const a=$('#act');a.style.display=s.lock?'none':'';
  if(un){a.textContent='布外海之局';a.className='btn'}else{a.textContent=s.won?'已擒王':'擒王';a.className='btn'+(!s.won&&check(i)&&s.cap?'':' off')}
}
function demo(){const s=S.st[S.sel],f=F(S.sel),d=(k,t,off)=>`<div class="d ${off?'off':''}" data-d="${k}">${t}</div>`,no=s.lock||s.won;
  $('#demo').innerHTML=`<span>演示（第 ${S.t} 回合）</span>`+d('turn','结束回合')+d('win',`击败${s.lock?'敌军':f.n}一支军队`,no)+d('cap',f.cap,no||s.cap)+d('lose',`败给${s.lock?'敌军':f.n}`,no)+'<span>　预设</span>'+['early','mid','late'].map((x,i)=>`<div class="d" style="width:110px" data-p="${x}">${['开局','中期','统一后'][i]}</div>`).join('')}
/* ---------- 操作 ---------- */
let wi=0;
function click(e){
  const t=e.target.closest('[data-c],[data-h],[data-f],[data-d],[data-p],#act');hide();if(!t)return;
  if(t.id==='act'){if(t.classList.contains('off'))return;const s=S.st[S.sel];
    if(!s.won){s.q.forEach(k=>k&&S.hand[k]++);s.q=[0,0,0];s.won=1;S.pick=null;if(F(S.sel).id==='traitor')S.base++}
    else{const o=S;S=PRE.late();S.st=S.st.map(()=>({q:[0,0,0],cap:0,won:0,lock:0}));S.st[4].lock=1;S.hand=o.hand;S.mv=o.mv;S.base=o.base;S.t=o.t}
    return draw()}
  const D=t.dataset;
  if(D.p){location.hash=D.p;return}
  if(D.f!=null){S.sel=+D.f;return draw()}
  if(D.h){if(S.hand[D.h])S.pick=S.pick&&S.pick.h===D.h?null:{h:D.h};return draw()}
  if(D.c){const [f,r]=D.c.split(',').map(Number),s=S.st[f];
    if(r>=0&&isT(f,r)){const c=COST[r+1];S.sel=f;if(S.mv>=c){S.mv-=c;if(S.pick.h){s.q[0]=S.pick.h;S.hand[S.pick.h]--}else{s.q[r]=s.q[S.pick.r];s.q[S.pick.r]=0}S.pick={f,r}}return draw()}
    S.sel=f;S.pick=r>=0&&s.q[r]?{f,r}:null;return draw()}
  if(D.d){if(t.classList.contains('off'))return;const s=S.st[S.sel];
    if(D.d==='turn'){S.t++;S.mv=Math.min(CAP,S.mv+S.base)}
    if(D.d==='win'){S.hand[KS[wi++%4]]++;S.mv=Math.min(CAP,S.mv+1)}
    if(D.d==='cap')s.cap=1;
    if(D.d==='lose'){for(let r=2;r>=0;r--)if(s.q[r]){s.q[r]=0;break}S.pick=null}
    draw()}
}
/* ---------- tooltip ---------- */
function tipHTML(t){const D=t.dataset||{};
  if(t.id==='help')return '<h4>天下棋局</h4>打赢一场仗，俘获一枚棋子。棋子落在哪一路，就压制哪一家。<br>越深入，压制越重；抵到敌王面前便是王手。<br><span class="r">败给该势力：此路最前的棋子被夺走</span>';
  if(t.id==='res')return `<h4>先手　${S.mv} / ${CAP}</h4><span class="g">每回合 +${S.base}</span><br><span class="g">打赢一场战斗 +1</span><br><span class="m">用于落子与进子，存满 ${CAP} 点后不再增加</span>`;
  if(D.tip)return `<h4>${['','落子','进入敌阵','王手'][D.tip[4]]}</h4>${['','从手中落到我阵，效果 ×1','棋子翻面，效果 ×2','逼近敌王，效果 ×3；立即破墙，宣战无外交代价'][D.tip[4]]}`;
  if(D.h){const k=KIND[D.h];return `<h4>${k.n}　×${S.hand[D.h]}</h4>我阵　<span class="g">${line(D.h,1)}</span><br>敌阵　<span class="g">${line(D.h,2)}</span><br>王手　<span class="g">${line(D.h,3)}</span><br><span class="m">来源：${k.src}</span>`}
  if(D.c){const [f,r]=D.c.split(',').map(Number),s=S.st[f],n=F(f).n;if(s.lock)return '<h4>未相遇</h4>在战役地图上遇到该势力后，此路开放';
    if(s.won)return `<h4>${n}</h4><span class="g">已擒王，此路终结</span>`;if(r<0)return `<h4>${n}之王</h4>${check(f)?'<span class="g">已被王手</span>':'尚未被王手'}<br><span class="${s.cap?'g':'y'}">${F(f).cap}：${s.cap?1:0} / 1</span>`;
    if(isT(f,r)){const k=S.pick.h||s.q[S.pick.r],c=COST[r+1];return `<h4>${['落子','进入敌阵','王手'][r]}：${KIND[k].n}</h4><span class="g">${line(k,r+1)}</span><br><span class="${S.mv<c?'r':'y'}">先手：${S.mv} / ${c}</span>`}
    const k=s.q[r];if(k)return `<h4>${KIND[k].n}</h4>${n}　<span class="g">${line(k,r+1)}</span><br><span class="r">败给${n}时，最前的棋子被夺走</span>`;return ''}
  if(t.id==='act'){const s=S.st[S.sel];if(!t.classList.contains('off'))return s.won?'<h4>布外海之局</h4>尼朋已定。五路换成外海诸国，手中棋子与先手保留。':`<h4>擒王：${F(S.sel).n}</h4><span class="g">${GAME[S.g].end}：${GAME[S.g].endTx}</span>`;
    if(s.won)return '<h4>已擒王</h4>其王已在你的阵中';return '<h4>还不能擒王</h4>'+(check(S.sel)?'':'<span class="r">此路没有棋子王手</span><br>')+(s.cap?'':`<span class="r">尚未${F(S.sel).cap}</span>`)}
  return ''}
function hide(){$('#tip').style.display='none'}
function move(e){const t=e.target.closest('[data-c],[data-h],[data-tip],#act,#res,#help'),h=t&&tipHTML(t),T=$('#tip');if(!h)return hide();
  T.innerHTML=h;T.style.display='block';const k=fit.k||1,x=e.clientX/k,y=e.clientY/k;T.style.left=Math.min(x+20,1900-T.offsetWidth)+'px';T.style.top=Math.min(y+20,1070-T.offsetHeight)+'px'}
function fit(){const k=fit.k=Math.min(innerWidth/1920,innerHeight/1080);document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(k-1)>.001?`scale(${k})`:''}
addEventListener('resize',fit);fit();
document.addEventListener('click',click);document.addEventListener('mousemove',move);
/* #mid 之后可接步骤，供截图：#mid/check 王手、#mid/won 擒王、#early/drop 落子后 */
function boot(){const [h,step]=location.hash.slice(1).split('/');load(PRE[h]?h:'mid');
  const c=(f,r)=>document.querySelector(`[data-c="${f},${r}"]`).click();
  if(step==='check'||step==='won'){c(2,2);if(step==='won'){document.querySelector('[data-d=cap]').click();$('#act').click()}}
  if(step==='drop')c(2,0)}
addEventListener('hashchange',boot);boot();
