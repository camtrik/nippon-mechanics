const EB='../../shared/ui/campaign_ui/effect_bundles/',SK='../../shared/ui/skins/default/';
const $=s=>document.querySelector(s),R=['','I','II','III','IV','V'];
const FAC={miko:'御子',trait:'逆臣',maou:'魔王',sanyo:'山陽氏'};
/* 城：名，等级，地图坐标 */
const C={
 kami:['御神木',2,175,690],kaze:['風崖',1,205,850],fuka:['深森',3,370,790],yashiro:['大社',3,318,535],
 maru:['丸上',3,590,668],shizu:['静川',2,700,770],taka:['高須',3,500,425],kyo:['京都',5,680,335],
 ashi:['足川',2,935,470],kai:['海門',3,985,600],ume:['梅原',2,935,262],tani:['谷矢城',3,1138,192],
 tetsu:['鉄守',4,1330,290],tatsu:['立波',2,1300,425],deki:['溺里',2,1190,822],
 lw:['狼岩',0,455,622],ls:['沉杉沼',0,200,165],lg:['枯野',0,1425,158]};
for(const c in C){C[c][2]=Math.round(C[c][2]*.7148);C[c][3]=Math.round(C[c][3]*.7148)}
const ROAD=[['fuka','kami'],['fuka','kaze'],['kami','kaze'],['fuka','maru'],['fuka','yashiro'],['kami','yashiro'],['yashiro','taka'],['maru','shizu'],['maru','yashiro'],['shizu','ashi'],['shizu','kai'],['taka','kyo'],['ashi','kyo'],['ashi','kai'],['ashi','ume'],['kyo','ume'],['ume','tani'],['ashi','tatsu'],['kai','tatsu'],['tani','tetsu'],['tatsu','tetsu'],['kai','deki'],['tatsu','deki'],
 ['fuka','lw'],['yashiro','lw'],['maru','lw'],['yashiro','ls'],['taka','ls'],['tani','lg'],['tetsu','lg']];
const NB={};for(const[a,b]of ROAD){(NB[a]=NB[a]||[]).push(b);(NB[b]=NB[b]||[]).push(a)}
const G={
 boar:{n:'岩牙',k:'猪神',w:44,gap:36,fx:[['join_army','岩牙加入御子军团作战'],['wallbreaker','御子军团攻城时，城墙立即破口'],['charge','冲锋加成：+30%（军团内妖怪部队）']],
  cu:['ruin_spread','踏平沿途每一座仇家的城'],inc:'每踏平一城，怨再 +1',
  crop:[.20,.20]},
 wolf:{n:'夜追',k:'狼神',w:36,gap:34,fx:[['join_army','夜追加入御子军团作战'],['icon_effects_ambush','伏击成功率：+25%（御子军团）'],['campaign_movement','战略地图移动距离：+20%（御子军团）']],
  cu:['assassin','咬光沿途仇家的守军，城留给你收'],inc:'每咬光一城守军，怨再 +1',crop:[.2,.2]},
 snake:{n:'沼主',k:'蛇神',w:46,gap:44,fx:[['join_army','沼主加入御子军团作战'],['attrition','御子军团免疫损耗'],['replenishment','伤亡补充率：+20%（御子军团）']],
  cu:['income','盘住仇家本城，仇家全境收入：-50%'],inc:'路上不伤人，盘城时怨照涨',crop:[.2,.2]},
 stag:{n:'枯角',k:'鹿神',w:26,gap:30,fx:[['join_army','枯角加入御子军团作战'],['morale','敌军领导力：-8（御子所在省）'],['growth','御子军团在敌境也能补员']],
  cu:['attrition','沿途各省颗粒无收，驻军每回合损耗 10%'],inc:'不攻城，走得久，怨涨得慢',crop:[.2,.2]}};
const RK=[0,6,15],rank=p=>p>=15?3:p>=6?2:1;
const own=(m)=>Object.fromEntries(Object.entries(m).flatMap(([f,l])=>l.split(' ').map(c=>[c,f])));
const PRE={
 early:()=>({turn:8,sel:'boar',army:'fuka',ow:own({miko:'fuka kami kaze',sanyo:'yashiro maru shizu',trait:'taka kyo ashi ume',maou:'kai tatsu tetsu tani deki'}),mk:{},
  g:{boar:{st:'army',y:0,p:0},wolf:{st:'wild',at:'lw',y:4,p:0},snake:{st:'wild',at:'ls',y:6,p:0},stag:{st:'wild',at:'lg',y:8,p:0}},
  log:['spirit_essence_bundle','岩牙随御子离开京都。另外三位神流落在外，<b>镇下来就归御子</b>']}),
 mid:()=>({turn:47,sel:'boar',army:'fuka',ow:own({miko:'fuka kami kaze yashiro',trait:'maru shizu taka kyo ashi ume',maou:'kai tatsu tetsu tani deki'}),mk:{shizu:'ruin',ashi:'ruin'},
  g:{boar:{st:'curse',at:'ashi',foe:'trait',from:'maru',trail:['maru','shizu','ashi'],y:7,p:7},wolf:{st:'city',at:'yashiro',root:3,y:0,p:4},snake:{st:'army',y:0,p:6},stag:{st:'wild',at:'lg',y:8,p:0}},
  log:['ruin_spread','岩牙踏平了<b>足川</b>，怨 +2。下一座是京都']}),
 late:()=>({turn:96,sel:'stag',army:'ashi',ow:own({miko:'fuka kami kaze yashiro maru shizu taka kyo ashi',maou:'kai ume tatsu tetsu tani deki'}),mk:{},
  g:{boar:{st:'army',y:0,p:16},wolf:{st:'city',at:'yashiro',root:2,y:0,p:11},snake:{st:'curse',at:'tetsu',foe:'maou',from:'deki',trail:['deki','tatsu','tetsu'],y:8,p:9},stag:{st:'city',at:'kyo',root:3,y:0,p:13}},
  log:['income','沼主盘住了<b>鉄守</b>，魔王全境收入 -50%']})};
PRE.late0=PRE.late;
const CAP={trait:'kyo',maou:'tetsu',sanyo:'yashiro',miko:'fuka'};
let S,place=false,fight=false;

/* ---------- 规则 ---------- */
function bfs(a,ok){const q=[[a]],seen={[a]:1};while(q.length){const p=q.shift(),l=p[p.length-1];if(p.length>1&&ok(l))return p;if(p.length>1&&!C[l][1])continue;for(const n of NB[l])if(!seen[n]){seen[n]=1;q.push([...p,n])}}return null}
const live=(c,f)=>S.ow[c]===f&&!S.mk[c];
function route(id,at,foe,y){ // 祟神接下来的路
  if(y>=10||!foe)return bfs(at,c=>S.mk[c]!=='ruin'&&S.ow[c])||[at];
  if(id==='snake'&&at===CAP[foe]&&S.ow[at]===foe)return[at];
  const cap=CAP[foe];
  if(at!==cap&&S.ow[cap]===foe&&(id==='snake'||!S.mk[cap]))return bfs(at,c=>c===cap)||[at];
  return bfs(at,c=>live(c,foe)&&c!==at)||[at]}
function foeOf(c){ // 最可能来占这座城的人：最近的敌家
  const p=bfs(c,x=>S.ow[x]&&S.ow[x]!=='miko');return p?S.ow[p[p.length-1]]:null}
const herd=y=>Math.min(19,y*2);
const near=(a,b)=>a===b||NB[a].includes(b);
function step(id){const g=G[id],s=S.g[id];if(s.st!=='curse')return;
  const wasMad=s.y>=10,p=route(id,s.at,s.foe,s.y),nx=p[1];let add=1,t='';
  if(nx){s.at=nx;s.trail.push(nx);const o=S.ow[nx],hit=wasMad?S.mk[nx]!=='ruin':live(nx,s.foe);
    if(wasMad&&hit){S.mk[nx]='ruin';t=`<span class="r">${g.n}不认人了，踏平了${FAC[o]}的${C[nx][0]}</span>`}
    else if(id==='boar'&&hit){S.mk[nx]='ruin';add=2;t=nx===CAP[s.foe]?`岩牙撞进了${FAC[s.foe]}的本城，<b>${C[nx][0]}</b>成了废墟`:`岩牙踏平了<b>${C[nx][0]}</b>`}
    else if(id==='wolf'&&hit){S.mk[nx]='empty';add=2;t=`夜追咬光了<b>${C[nx][0]}</b>的守军，城空了`}
    else if(id==='stag'&&hit){S.mk[nx]='wither';t=`枯角走过<b>${C[nx][0]}</b>，田地全枯了`}
    else if(id==='snake'&&nx===CAP[s.foe])t=`沼主盘住了<b>${C[nx][0]}</b>，${FAC[s.foe]}全境收入 -50%`;
    else t=`${g.n}到了<b>${C[nx][0]}</b>`}
  else t=`${g.n}还盘在<b>${C[s.at][0]}</b>`;
  const y0=s.y;s.y=Math.min(10,s.y+add);if(!wasMad)t+=`，怨 +${s.y-y0}`;
  if(s.y>=10&&!wasMad)t+='。<span class="r">怨已满，它不再认人</span>';
  S.log=[wasMad?'run_amok':g.cu[0],t]}
function endTurn(){S.turn++;S.log=['turns','岛上无事'];for(const id in S.g){const s=S.g[id];if(s.st==='city'&&s.root<3){s.root++;if(s.root===3)S.log=['spirit_essence_bundle',`${G[id].n}在<b>${C[s.at][0]}</b>安了家`]}}
  const o=Object.keys(S.g).filter(i=>i!==S.sel);for(const id of[...o,S.sel])step(id);draw()}
function seize(){const id=S.sel,s=S.g[id],c=s.at,f=foeOf(c);S.ow[c]=f;delete S.mk[c];
  if(S.army===c){S.army=NB[c].find(x=>S.ow[x]==='miko')||S.army}
  if(s.root<3){s.st='rest';delete s.at;S.log=['icon_effects_raiding',`${FAC[f]}攻下${C[c][0]}。${G[id].n}还没安家，退回了隐里`]}
  else{s.st='curse';s.foe=f;s.from=c;s.trail=[c];s.y=C[c][1];S.log=['bestial_rage',`${FAC[f]}攻下了<b>${C[c][0]}</b>，<span class="r">${G[id].n}成了祟神，怨 ${s.y}</span>`]}
  draw()}
function march(){const s=S.g[S.sel],p=bfs(S.army,x=>near(x,s.at));if(p)S.army=p[p.length-1];S.log=['campaign_movement',`御子军团抵达<b>${C[S.army][0]}</b>，${G[S.sel].n}就在一步之外`];draw()}
function result(win){const id=S.sel,s=S.g[id],g=G[id];fight=false;
  if(win){const r=rank(s.p);s.p+=s.y;const y=s.y,nr=rank(s.p);s.y=0;delete s.at;delete s.trail;s.st=Object.values(S.g).some(x=>x.st==='army')?'rest':'army';
    S.log=['spirit_essence_bundle',`${g.n}镇住了，${y} 点怨化为神格${nr>r?`，<span class="g">升到 ${R[nr]} 阶</span>`:''}。它${s.st==='army'?'跟着御子走了':'回了隐里，等候安置'}`]}
  else{s.y=Math.min(10,s.y+1);const b=NB[S.army].find(x=>S.ow[x]==='miko'&&x!==s.at);if(b)S.army=b;S.log=['public_order_outraged',`<span class="r">御子军团败退，${g.n}的怨 +1</span>`]}
  draw()}
function put(c){const id=S.sel,s=S.g[id];s.st='city';s.at=c;s.root=0;place=false;S.log=['settlement',`${g_(id)}住进了<b>${C[c][0]}</b>，3 回合后安家`];draw()}
const g_=id=>G[id].n;
function join(){const s=S.g[S.sel];for(const i in S.g)if(S.g[i].st==='army')S.g[i].st='rest';s.st='army';delete s.at;place=false;S.log=['join_army',`${g_(S.sel)}随御子军团出征`];draw()}

/* ---------- 画面 ---------- */
const canPut=c=>C[c][1]&&S.ow[c]==='miko'&&S.mk[c]!=='ruin'&&!Object.values(S.g).some(s=>s.st==='city'&&s.at===c);
function foot(path,id,op){const g=G[id],B=$('#tracks');const D=id==='snake'?2:1;
  for(let i=1;i<path.length;i++){const[,,x1,y1]=C[path[i-1]],[,,x2,y2]=C[path[i]],L=Math.hypot(x2-x1,y2-y1),nx=-(y2-y1)/L,ny=(x2-x1)/L,b=(i%2?1:-1)*L*.10;
    const P=t=>[x1+(x2-x1)*t+nx*b*4*t*(1-t),y1+(y2-y1)*t+ny*b*4*t*(1-t)];const n=Math.max(2,Math.floor((L-54)/g.gap));
    for(let k=0;k<=n;k++){const t=(27+(L-54)*k/n)/L,[x,y]=P(t),[xa,ya]=P(t+.02),a=Math.atan2(ya-y,xa-x)*180/Math.PI+90,o=id==='snake'?0:(k%2?6:-6);
      const e=new Image();e.src=`own/track_${id}.webp`;e.className='trk';e.style.cssText=`width:${g.w*.62}px;left:${x+nx*o}px;top:${y+ny*o}px;transform:translate(-50%,-50%) rotate(${a}deg);opacity:${op}`;B.append(e)}}}
const ico=(i)=>`<img src="${EB+i}.webp">`;
const fx=(i,t,c='')=>`<div class="fx ${c}">${ico(i)}<div>${t}</div></div>`;
function stat(id){const s=S.g[id];return s.st==='army'?'随军':s.st==='rest'?'在隐里':s.st==='city'?(s.root<3?`入住${C[s.at][0]}`:`住${C[s.at][0]}`):s.st==='wild'?`流落 · 怨 ${s.y}`:`作祟 · 怨 ${s.y}`}
const mad=s=>s.st==='curse'||s.st==='wild';
let hov=null;
function draw(){
  document.body.classList.toggle('placing',place);
  const id=S.sel,s=S.g[id],g=G[id],bad=mad(s);
  /* 画 */
  const src=`own/${id}_${bad?'b':'a'}.webp`,A=$('#artA'),B=$('#artB');
  if(!A.src.endsWith(src)){B.src=A.src||src;B.style.transition='none';B.style.opacity=1;A.src=src;requestAnimationFrame(()=>requestAnimationFrame(()=>{B.style.transition='';B.style.opacity=0}))}
  $('#art').className=s.st==='wild'?'wild':'';
  /* 左列 */
  $('#gods').innerHTML=Object.keys(G).map(i=>{const q=S.g[i],b=mad(q);return`<div class="god ${i===id?'on':''} s-${q.st}" data-g="${i}"><div class="pic" style="background-image:url(own/${i}_${b?'b':'a'}_p.webp);background-size:100% 100%"></div><div class="sel"></div><div class="fr"></div><div class="cap">${stat(i)}</div></div>`}).join('');
  /* 注连绳 */
  if(!$('#shides').children.length)$('#shides').innerHTML=Array.from({length:10},(_,k)=>`<div class="s" style="left:${28+k*52.2}px;top:${26+[0,3,6,8,9,9,8,6,3,0][k]}px"><img class="w" src="own/shide_w${k%2+1}.webp"><img class="b" src="own/shide_b${k%2+1}.webp"></div>`).join('');
  document.querySelectorAll('#shides .s').forEach((e,k)=>{const on=k<s.y;e.querySelector('.b').style.opacity=on?1:0;e.querySelector('.w').style.opacity=on?0:1});
  $('#ynum').innerHTML=`怨 ${s.y?`<b>${s.y}</b>`:0} / 10`;
  /* 说明 */
  const r=rank(s.p);let h=`<div id="ribbon" class="${bad?'':'calm'}"></div><div id="nm2">${g.n}</div>`;
  h+=`<div class="sub">${g.k}<i>|</i>${s.st==='wild'?'尚未归御子':`神格 ${R[r]}　${r<3?`<span style="color:var(--yellow)">${s.p}</span> / ${RK[r]}`:'已满'}`}<i>|</i><span style="color:var(--${bad?'red':'green'})">${bad?(s.y>=10?'失控':s.st==='wild'?`盘踞${C[s.at][0]}`:'作祟'):stat(id)}</span></div>`;
  let b='';
  if(bad){const p=s.st==='wild'?[s.at]:route(id,s.at,s.foe,s.y),goal=p[p.length-1],ok=near(S.army,s.at),n2=rank(s.p+s.y);
    h+=`<div class="hd"><span>作 祟</span></div>`;
    if(s.st==='wild')h+=fx('skin_wolf_werekin','守在原地，见人就咬','n');
    else if(s.y>=10)h+=fx('run_amok','不再认人，扑向最近的城，御子的城也不放过','bad')+fx('cotw_give_war_coordination_target',`下一座：${C[goal][0]}（${FAC[S.ow[goal]]}）`,'n');
    else h+=fx(g.cu[0],g.cu[1],'')+fx('cotw_give_war_coordination_target',p.length>1?`仇家：${FAC[s.foe]}，去向 ${C[goal][0]}<span class="q">${p.length-1} 回合后到</span>`:`仇家：${FAC[s.foe]}，已盘住${C[s.at][0]}`,'n')+fx('bestial_rage',`怨每回合 +1，满 10 失控`,'bad');
    h+=`<div class="hd calm"><span>镇 祟</span></div>`+fx('campaign_movement',`御子军团与它相邻<span class="v ${ok?'ok':'no'}">${ok?'1 / 1':'0 / 1'}</span>`,'n')
     +fx('monster_hunt',`对手：${g.n}与兽群 <span class="v" style="margin:0">${herd(s.y)}</span> 队`,'n')
     +fx('spirit_essence_bundle',`打赢后神格 +${s.y}（${s.p+s.y>=15?'':''}${R[r]}${n2>r?` → ${R[n2]}`:` ${s.p+s.y} / ${RK[r]||15}`}）`);
    b=`<div class="btn ${ok&&!fight?'':'off'}" data-a="fight">镇祟</div>`}
  else{
    h+=`<div class="hd calm"><span>随 军</span></div>`+g.fx.map((f,i)=>fx(f[0],f[1]+(i+1>r?`<span class="q" style="color:var(--lock)">神格 ${R[i+1]}</span>`:''),i+1>r||s.st!=='army'&&false?'lk':'')).join('');
    h+=`<div class="hd"><span>城被占时</span></div>`+fx(g.cu[0],g.cu[1]);
    if(s.st==='city'){const f=foeOf(s.at);h+=s.root<3?fx('turns',`安家<span class="v">${s.root} / 3</span> 回合，之后才会成祟`,'n'):fx('bestial_rage',`谁占${C[s.at][0]}，它就找谁　起始怨 ${C[s.at][1]}`,'y')}
    else h+=fx('settlement','先安置到一座城里，等人来占','n');
    b=`<div class="btn ${place?'on':''}" data-a="place">${place?'取消':s.st==='city'?'换一座城':'安置到城中'}</div><div class="btn ${s.st==='army'?'off':''}" data-a="join">随军</div>`}
  $('#info').innerHTML=h+`<div id="btns">${b}</div>`;
  drawMap();
  $('#log').innerHTML=place?`${ico('settlement')}<div>为${g.n}选一座御子的城。<b>城越大，起始的怨越高</b></div>`:fight?`${ico('monster_hunt')}<div>御子军团对上${g.n}的兽群，<b>战斗开始</b></div>`:`${ico(S.log[0])}<div>${S.log[1]}</div>`;
  $('#log').innerHTML+=`<div class="turn">第 ${S.turn} 回合</div>`;
  /* 演示钮 */
  const adj=bad&&near(S.army,s.at),f=s.st==='city'?foeOf(s.at):null;
  $('#demo').innerHTML=`<span>演示：</span><div class="btn ${fight?'off':''}" data-a="end">结束回合</div><div class="btn ${f&&!fight?'':'off'}" data-a="seize">${f?`${FAC[f]}攻下${C[s.at][0]}`:'敌军占城'}</div><div class="btn ${bad&&!adj&&!fight?'':'off'}" data-a="march">御子军团赶到</div><div class="btn ${fight?'':'off'}" data-a="win">镇祟获胜</div><div class="btn ${fight?'':'off'}" data-a="lose">镇祟战败</div><span style="margin-left:18px">局面：</span><div class="btn s" data-p="early">前期</div><div class="btn s" data-p="mid">中期</div><div class="btn s" data-p="late">后期</div>`}
function drawMap(){const id=S.sel,s=S.g[id],B=$('#tracks');B.innerHTML='';
  for(const i in S.g){const q=S.g[i];if(q.st!=='curse')continue;if(q.trail.length>1)foot(q.trail,i,place?.18:i===id?.95:.55);if(i===id&&!place)foot(route(i,q.at,q.foe,q.y),i,.62)}
  if(place&&hov&&canPut(hov)){const f=foeOf(hov);if(f){const o=S.ow[hov];S.ow[hov]=f;foot(route(id,hov,f,C[hov][1]),id,.85);S.ow[hov]=o}}
  $('#nodes').innerHTML=Object.entries(C).map(([c,[n,t,x,y]])=>{const m=S.mk[c],img=!t?'grove':m==='ruin'?'ruin':['','t1','t3','t4','t4','t5'][t],w=!t?84:m==='ruin'?78:[0,60,72,80,98,122][t];
    return`<div class="city ${canPut(c)?'can':'no'} ${hov===c?'hov':''}" data-c="${c}" style="left:${x}px;top:${y}px"><div class="ring"></div><img class="ic" src="own/${img}.webp" style="width:${w}px">${m==='ruin'||!t?'':`<img class="fl" src="own/flag_${S.ow[c]}.webp" style="left:${-w/2-20}px;top:-46px">`}${m==='empty'?`<img class="st" src="${EB}assassin.webp" style="left:${w/2-8}px;top:-30px">`:m==='wither'?`<img class="st" src="${EB}attrition.webp" style="left:${w/2-8}px;top:-30px">`:''}<div class="lb ${m==='ruin'?'r':''}">${n}${t?`<i>${m==='ruin'?'废墟':R[t]}</i>`:''}</div></div>`}).join('');
  const T=[];const at={};
  const add=(c,img,h,extra,k)=>{const n=at[c]=(at[c]||0)+1,[,,x,y]=C[c],f=x>940?-1:1;T.push([k,x+[0,48,-54,60][n]*f,y+[0,2,8,30][n],img,h,extra])};
  for(const i in S.g){const q=S.g[i];if(q.at)add(q.at,`own/pc_${i}${mad(q)?'_b':''}.webp`,mad(q)?92:78,mad(q)?q.y:'',i)}
  add(S.army,'own/pc_army.webp',74,'','army');
  const box=$('#toks');const seen={};
  for(const[k,x,y,img,h,e]of T){seen[k]=1;let d=box.querySelector(`[data-t="${k}"]`);if(!d){d=document.createElement('div');d.className='tok';d.dataset.t=k;d.style.left=x+'px';d.style.top=y+'px';box.append(d)}
    d.style.left=x+'px';d.style.top=y+'px';d.style.zIndex=Math.round(y);const hh=`<img src="${img}" style="height:${h}px">${e!==''?`<div class="yb" style="top:${-h-10}px">怨 ${e}</div>`:''}`;if(d.dataset.h!==hh){d.innerHTML=hh;d.dataset.h=hh}}
  box.querySelectorAll('.tok').forEach(d=>{if(!seen[d.dataset.t])d.remove()})}

/* ---------- 点与悬停 ---------- */
document.addEventListener('click',e=>{const q=x=>e.target.closest(x);let t;
  if(t=q('[data-p]')){location.hash=t.dataset.p;load();return}
  if(t=q('.btn')){if(t.classList.contains('off'))return;const a=t.dataset.a;hide();
    ({end:endTurn,seize,march,win:()=>result(1),lose:()=>result(0),place(){place=!place;hov=null;draw()},join,fight(){fight=true;draw()}})[a]();return}
  if(fight)return;
  if(t=q('.god')){S.sel=t.dataset.g;place=false;draw();return}
  if(t=q('.tok')){if(t.dataset.t!=='army'){S.sel=t.dataset.t;place=false;draw()}return}
  if((t=q('.city'))&&place&&canPut(t.dataset.c)){hide();put(t.dataset.c)}});
const tip=$('#tip');function hide(){tip.style.display='none'}
const why={
 place:'',join:s=>s.st==='army'?'<span class="r">已在御子军团中</span>':(()=>{const o=Object.keys(S.g).find(i=>S.g[i].st==='army');return o?`御子军团只带得动一位神，<span class="y">${G[o].n}</span>会回到隐里`:'加入御子军团作战'})(),
 fight:s=>near(S.army,s.at)?`与${g_(S.sel)}和 ${herd(s.y)} 队兽群交战`:`<span class="r">缺：御子军团与它相邻（现在${C[S.army][0]}）</span>`,
 end:()=>'作祟的神走一步，怨上涨',seize:s=>s.st==='city'?(s.root<3?'<span class="r">还没安家，占了也不会成祟</span>':'玩家把城让出去，或在外交里卖掉，结果都一样'):'<span class="r">缺：选中的神须住在城里</span>',
 march:s=>mad(s)?(near(S.army,s.at)?'<span class="r">已经相邻</span>':'大地图上走到祟神旁边'):'<span class="r">缺：选中一位作祟的神</span>',
 win:()=>fight?'怨全数化为神格':'<span class="r">缺：先点镇祟</span>',lose:()=>fight?'它继续走，怨 +1':'<span class="r">缺：先点镇祟</span>'};
function tipOf(t){const s=S.g[S.sel];
  if(t.id==='help')return`<h4>祟神</h4>让神住进一座城。<br>谁占了那座城，神就成祟，踏向谁家本城。<br>怨满 10，它连御子的城也踏。<br>御子去镇下它，<span class="g">怨全数化为神格</span>。`;
  if(t.id==='rope')return`<h4>怨</h4>成祟时等于失守城的等级，每回合 +1。<br><span class="r">越高，兽群越多，满 10 失控。</span><br><span class="g">镇下时有多少怨，就得多少神格。</span>`;
  if(t.dataset.a){const w=why[t.dataset.a];if(t.dataset.a==='place')return place?null:`<h4>安置到城中</h4>住满 3 回合安家，之后谁占这座城，它就找谁`;return`<h4>${t.textContent}</h4>${w(s)}`}
  if(t.dataset.g){const i=t.dataset.g;return`<h4>${G[i].n}<span class="m" style="font-size:15px">　${G[i].k}</span></h4>${stat(i)}<br>作祟时：<span class="g">${G[i].cu[1]}</span><br><span class="m">${G[i].inc}</span>`}
  if(t.dataset.t){const i=t.dataset.t;if(i==='army'){const a=Object.keys(S.g).find(k=>S.g[k].st==='army');return`<h4>御子军团</h4>随军的神：${a?`<span class="g">${G[a].n}</span>`:'无'}`}const q=S.g[i];return`<h4>${G[i].n}</h4>${stat(i)}${mad(q)?`<br>兽群 ${herd(q.y)} 队`:''}`}
  if(t.dataset.c){const c=t.dataset.c,[n,l]=C[c],m=S.mk[c];if(!l)return place?null:`<h4>${n}</h4>荒弃的神域，不是城`;let h=`<h4>${n}<span class="m" style="font-size:15px">　${m==='ruin'?'废墟':`${FAC[S.ow[c]]} · ${R[l]} 级`}</span></h4>`;
    if(place){if(!canPut(c))return h+`<span class="r">${S.ow[c]!=='miko'?'不是御子的城':'已有神住着'}</span>`;const f=foeOf(c),o=S.ow[c];S.ow[c]=f;const p=route(S.sel,c,f,l);S.ow[c]=o;
      return h+`最近的敌人：<span class="y">${FAC[f]}</span><br>城被占后，${g_(S.sel)}以<span class="r">怨 ${l}</span> 成祟<br>去向：${C[p[p.length-1]][0]}，${p.length-1} 回合后到`}
    if(m==='empty')h+='<span class="g">守军全灭</span>';if(m==='wither')h+='<span class="r">颗粒无收，驻军每回合损耗 10%</span>';if(m==='ruin')h+='可重新殖民';
    const w=Object.keys(S.g).find(i=>S.g[i].st==='city'&&S.g[i].at===c);if(w)h+=`住着${G[w].n}`;return h}}
let last;
document.addEventListener('mousemove',e=>{const k=+document.body.dataset.k||1,x=e.clientX/k,y=e.clientY/k,t=e.target.closest('#help,#rope,.btn[data-a],.god,.tok,.city');
  const c=e.target.closest('.city');const h=c?c.dataset.c:null;if(place&&h!==hov){hov=h;drawMap()}
  const v=t&&tipOf(t);if(!v){hide();return}if(v!==last){tip.innerHTML=v;last=v}tip.style.display='block';
  const w=tip.offsetWidth,hh=tip.offsetHeight;tip.style.left=Math.min(x+22,1908-w)+'px';tip.style.top=(y+24+hh>1070?y-hh-14:y+24)+'px'});

function fit(){const k=Math.min(innerWidth/1920,innerHeight/1080);document.body.dataset.k=k;document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(k-1)>.001?`scale(${k})`:''}
function load(){const h=(location.hash||'#mid').slice(1);S=PRE[PRE[h]?h:'mid']();place=fight=false;hov=null;$('#toks').innerHTML='';hide();
  if(h==='place'){S.g.snake.st='army';S.sel='snake';place=true;hov=null}
  draw();if(h==='place')demoPlace()}
/* #place：截图用，停在「安置」进行到一半 */
function demoPlace(){hov='fuka';drawMap();const e=document.querySelector('.city[data-c="fuka"]');tip.innerHTML=tipOf(e);tip.style.display='block';const b=e.getBoundingClientRect(),k=+document.body.dataset.k||1;tip.style.left=b.left/k+56+'px';tip.style.top=b.top/k-150+'px'}
addEventListener('resize',fit);addEventListener('hashchange',load);fit();load();
