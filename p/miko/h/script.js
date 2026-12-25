const $=s=>document.querySelector(s),E='../../shared/ui/campaign_ui/effect_bundles/',D='../../shared/ui/skins/default/',C='../../shared/cards/';
const COST={swap:3,turn:1,all:6},GAIN={fake:2,real:4},REST=4;
const X=[34,490,946,1402];                       // 四列左边
const Y={
 fox:{n:'妖狐',s:'迷途',need:0,l:[['campaign_movement','追手原地迷路：4 回合不能移动'],['concealment','不开战，护军脱身']]},
 snow:{n:'雪女',s:'冻毙',need:0,l:[['casualties','开战前，追手全军生命：-30%'],['attrition','追手冰霜损耗：3 回合']]},
 tengu:{n:'大天狗',s:'神隐',need:2,l:[['character','追手领主失踪：8 回合'],['army_morale','本场战斗追手领导力：-15']]},
 oni:{n:'鬼',s:'破轿',need:5,l:[['icon_effects_ambush','本场战斗：由我方伏击'],['join_army','本场战斗：2 队国崩巨鬼助战']]}
};
const ORDER=['fox','snow','tengu','oni'];
const PRE={
 early:{phase:0,fire:1,foil:0,crow:2,sel:3,swapCd:0,allCd:0,h:{s:'home',next:2,p:0,out:0,n:14,full:14,held:0},
  c:[{lock:5},{lock:2},{pl:'隐里外',d:6,a:{occ:'miko',e:9,g:'御子',k:0}},{pl:'深森',d:4,a:{occ:'fox',e:3,g:'白川',k:0}}]},
 mid:{phase:0,fire:3,foil:3,crow:1,sel:3,swapCd:0,allCd:0,h:{s:'march',next:0,p:3,out:3,n:19,full:19,held:0},
  c:[{lock:5},{pl:'深森',d:5,a:{occ:'fox',e:3,g:'白川',k:0}},{pl:'梅原',d:4,a:{occ:'miko',e:19,g:'御子',k:0}},{pl:'京都西山',d:1,a:{occ:'tengu',e:4,g:'藤冈',k:0}}]},
 late:{phase:1,fire:7,foil:11,crow:0,sel:2,swapCd:0,allCd:0,h:{s:'march',next:0,p:5,out:5,n:20,full:20,held:0},
  c:[{pl:'京都',d:7,a:{occ:'oni',e:6,g:'岩室',k:0}},{pl:'高须',d:5,a:{occ:'snow',e:5,g:'白川',k:0}},{pl:'丸上',d:3,a:{occ:'miko',e:20,g:'御子',k:0}},{pl:'魔王城下',d:1,a:{occ:'fox',e:4,g:'藤冈',k:0}}]}
};
const WHO=[{t:'京都追手',c:'京都',cards:['samurai_taisho_0','yari_cavalry_0','yari_samurai_0','teppo_samurai_0','yari_ashigaru_0','bow_ashigaru_0']},
           {t:'魔王追手',c:'魔王本城',cards:['samurai_taisho_black_0','yari_cavalry_0','teppo_samurai_0','teppo_samurai_0','matchlock_ashigaru_0','yari_ashigaru_0']}];
let S;
const real=()=>S.c.findIndex(c=>c.a&&c.a.occ==='miko'),out=()=>S.h.s!=='home',W=()=>WHO[S.phase],
 seat=o=>S.c.findIndex(c=>c.a&&c.a.occ===o),nm=o=>o==='miko'?'御子':Y[o].n;
const eff=(i,t,k='')=>`<div class="eff ${k}"><img src="${i.includes('/')?i:E+i+'.webp'}">${t}</div>`;
const fire='own/icon_fire.webp';

function why(a){const c=S.c[S.sel];
 if(!c.a)return '这顶还没上路';
 if(a==='crow'){if(S.crow===S.sel)return '神乌已停在这顶上';if(c.a.k)return `这顶刚被掀过，${c.a.k} 回合内没人信`;
  if(S.h.s==='held'||S.h.s==='back')return '追手已经不追了，等他们回城';
  if(S.h.s==='march'&&S.fire<COST.turn)return `还缺 ${COST.turn-S.fire} 点狐火`;return ''}
 if(a==='swap'){if(S.sel===real())return '御子就坐在这顶里';if(S.swapCd)return `${S.swapCd} 回合后才能再换`;if(S.fire<COST.swap)return `还缺 ${COST.swap-S.fire} 点狐火`;return ''}
 if(a==='all'){if(S.foil<9)return `需要敌军扑空 ${S.foil} / 9 次`;if(S.allCd)return `${S.allCd} 回合后才能再用`;if(S.fire<COST.all)return `还缺 ${COST.all-S.fire} 点狐火`;return ''}
}
const eta=()=>S.h.s==='march'?Math.max(1,Math.abs(S.c[S.crow].d-S.h.p)):0;

function draw(){
 $('#r-fire b').textContent=`狐火 ${S.fire}`;$('#r-foil b').textContent=`敌军扑空 ${S.foil}`;
 const R=real();
 $('#cols').innerHTML=S.c.map((c,i)=>{
  const a=c.a,img=!a?'p_cover':a.k?'p_empty':'p_'+a.occ;
  return `<div class="col ${i===S.sel?'sel':''} ${a?'':'lock'} ${a&&a.k?'known':''} ${a&&a.occ==='miko'?'real':''}" data-i="${i}" style="left:${X[i]}px">
   <div class="lit" style="background-image:url(own/${img}.webp)"></div>${S.crow===i&&a?'<div class="crow"></div>':''}
   <div class="pl">${a?`<b>${c.pl} · ${a.occ==='miko'?'御子真身':a.g+'军'}</b><div><span data-tip="护军"><img src="${E}army.webp">${a.e} / 20</span><span data-tip="dist"><img src="${D}icon_hourglass.webp">距${W().c} ${c.d} 回合</span></div>`
     :`<b>还停在隐里</b><div><span><img src="${D}lock.webp">敌军扑空 ${S.foil} / ${c.lock}</span></div>`}</div><div class="sel-m"></div></div>`}).join('');
 // 追手在画面里的位置：从右边京都方向往神乌停的那顶走
 const h=S.h,H=$('#hunt'),T=$('#huntTag');
 if(h.s==='home'){H.style.opacity=0;H.style.left='1640px';H.style.top='470px';H.style.width='300px';H.style.height='100px';T.style.display='none'}
 else{const tx=X[S.crow]+330,k=h.s==='march'?Math.min(1,h.p/S.c[S.crow].d):h.s==='held'?1:.35,w=330+k*170,x=1660+(tx-1660)*k;
  H.style.opacity=h.s==='march'?1:.55;H.style.width=w+'px';H.style.height=w/3+'px';H.style.left=x+'px';H.style.top=(578-w/3)+'px';
  T.style.display='flex';T.style.left=Math.min(x+20,1600)+'px';T.style.top=(560-w/3)+'px';
  T.innerHTML=`<img src="${D}icon_hourglass.webp">`+(h.s==='march'?`${W().t}：${eta()} 回合后掀帘`:h.s==='held'?`${W().t}：迷路 ${h.held} 回合`:`${W().t}：回城中`)}
 // 帘后坐谁
 const c=S.c[S.sel],a=c.a;
 $('#faces').innerHTML=ORDER.map(o=>{const y=Y[o],lk=S.foil<y.need,at=seat(o),k=at>=0?S.c[at].a.k:0,on=a&&a.occ===o&&!k;
  return `<div class="face ${on?'on':''} ${lk||k?'off':''}" data-o="${o}"><div class="pic" style="background-image:url(own/f_${o}.webp)"></div><div class="fr"></div>${lk?'<div class="lk"></div>':''}<b>${y.n}</b><em>${lk?`扑空 ${S.foil} / ${y.need}`:k?`歇 ${k} 回合`:on?'坐在这顶':at>=0?'在'+S.c[at].pl:'空闲'}</em></div>`}).join('');
 // 效果
 let t,l;
 if(!a){t='还没上路';l=eff(D+'lock.webp',`解锁条件：敌军扑空 ${S.foil} / ${c.lock}`,'g')+eff('army','解锁后：第'+(S.sel?'三':'四')+'支军团可以抬御舆','n')}
 else if(a.occ==='miko'){t='敌军掀帘：御子真身';l=eff('siege_attack','照常开战，由御子亲自领军','n')+eff(fire,`击退追手，狐火：+${GAIN.real}`)+eff('health_character','战败：御子负伤 8 回合','r')+eff('subterfuge',`战败：其余御舆 ${REST} 回合内没人信`,'r')}
 else if(a.k){t='已被掀过';l=eff('subterfuge',`${a.k} 回合内没人信这顶`,'r')+eff('turns',`${Y[a.occ].n}歇 ${a.k} 回合后回到轿中`,'n')}
 else{const y=Y[a.occ];t=`敌军掀帘：${y.n} · ${y.s}`;l=y.l.map(v=>eff(v[0],v[1])).join('')+eff(fire,`狐火：+${GAIN.fake}`)+eff('subterfuge',`之后 ${REST} 回合没人信这顶`,'r')}
 $('#fx-t').textContent=t;$('#fx-l').innerHTML=l;
 const act=(id,k,txt,cost)=>{const e=$(id),w=why(k);e.classList.toggle('off',!!w);e.querySelector('.btn').textContent=txt;const q=e.querySelector('.cost');q.style.display=cost?'flex':'none';q.classList.toggle('no',S.fire<cost);q.innerHTML=`<img src="${fire}">${cost}`};
 act('#a-crow','crow',h.s==='march'?'引神乌改停这顶':'让神乌停在这顶',h.s==='march'?COST.turn:0);
 act('#a-swap','swap','真身换到这里',COST.swap);act('#a-all','all','四舆会合',COST.all);
 // 追手
 $('#foe-t').textContent=W().t;
 $('#foe-l').innerHTML=(h.s==='home'?eff(D+'icon_hourglass.webp',`<span>${h.next} 回合后出城，扑向<u>${S.c[S.crow].pl}</u></span>`,'n')
  :h.s==='march'?eff(D+'icon_hourglass.webp',`<span>${eta()} 回合后到<u>${S.c[S.crow].pl}</u>，掀开${nm(S.c[S.crow].a.occ)}的帘子</span>`,'n')
  :h.s==='held'?eff('campaign_movement',`迷路，还有 ${h.held} 回合`):eff('campaign_movement',`回城，还有 ${h.held} 回合`,'n'))
  +eff('siege_defence',out()?`${W().c}守军：-50%（追手在外）`:`${W().c}守军：满员`,out()?'':'r')
  +(S.crow===R&&h.s!=='held'&&h.s!=='back'?eff('subterfuge','神乌还停在真身上','r'):'');
 $('#foe-c').innerHTML=W().cards.map(x=>`<img src="${C}${x}.webp">`).join('')+`<span>${h.n} 队</span>`;
 document.querySelector('[data-d=siege]').classList.toggle('off',!S.c[R]||S.c[R].d>1);
}
function pop(img,t,p,l,b=[['继续']]){$('#pop').style.display=$('#dim').style.display='block';$('#pop-img').style.backgroundImage=`url(own/${img}.webp)`;$('#pop h2').textContent=t;$('#pop p').textContent=p;$('#pop-l').innerHTML=l;
 $('#pop-b').innerHTML='';b.forEach(([n,f])=>{const d=document.createElement('div');d.className='btn';d.textContent=n;d.onclick=()=>{$('#pop').style.display=$('#dim').style.display='none';f&&f();draw()};$('#pop-b').append(d)})}
const home=n=>S.h={...S.h,s:'home',next:n,p:0,out:0,held:0,n:S.h.full};
function unlock(){let g='';S.c.forEach((c,i)=>{if(c.lock&&S.foil>=c.lock){S.c[i]={pl:'隐里外',d:7,a:{occ:'',e:3,g:i?'藤冈':'岩室',k:0}};const o=ORDER.find(o=>S.foil>=Y[o].need&&seat(o)<0);S.c[i].a.occ=o;g+=eff('army',`又一支军团抬起御舆，坐着${nm(o)}`,'y')}});
 ORDER.forEach(o=>{if(Y[o].need&&Y[o].need===S.foil)g+=eff('character',`${Y[o].n}肯坐御舆了`,'y')});if(S.foil===9)g+=eff('teleport','解锁：四舆会合','y');return g}
function lift(i,byHunt){const c=S.c[i],a=c.a;
 if(a.occ==='miko'){const win=()=>{S.fire+=GAIN.real;if(byHunt)home(8)},lose=()=>{S.c.forEach(x=>{if(x.a&&x.a.occ!=='miko')x.a.k=REST});a.e=Math.max(2,a.e-8);S.crow=real();if(byHunt){S.h.s='back';S.h.held=c.d}};
  pop('e_miko','帘后是真身',`${c.pl}，敌军掀开轿帘，这一次御子就坐在里面。`,eff(fire,`击退追手，狐火：+${GAIN.real}`)+eff('health_character','战败：御子负伤 8 回合','r')+eff('subterfuge',`战败：其余御舆 ${REST} 回合内没人信`,'r'),[['击退追手（演示）',win],['战败（演示）',lose]]);return}
 const y=Y[a.occ],o=a.occ;S.fire+=GAIN.fake;S.foil++;a.k=REST;
 if(byHunt){const h=S.h;if(o==='fox'){h.s='held';h.held=4}else{h.s='back';h.held=c.d;h.after=o==='tengu'?8:6;h.n=o==='oni'?Math.round(h.n/2):o==='snow'?Math.round(h.n*.7):h.n}}
 const TX={fox:'帘子掀开，里面坐着一只戴冠的狐狸。等他们回过神来，来路已经不见了。',snow:'帘子一动，寒气先出来。前排的人再也没有放下手里的枪。',tengu:'轿顶裂开，黑翼卷走了马上的领主。没有人看清他往哪边去了。',oni:'轿子从里面被撑碎了。坐在里面的那位站了起来，手里提着抬杠。'};
 const g=unlock();if(S.crow===i&&S.h.s==='home')S.crow=real();
 pop('e_'+o,`${c.pl}扑空`,TX[o],y.l.map(v=>eff(v[0],v[1])).join('')+eff(fire,`狐火：+${GAIN.fake}`)+g);draw()}
function turn(){const h=S.h;S.c.forEach(c=>{if(c.a&&c.a.k)c.a.k--});if(S.swapCd)S.swapCd--;if(S.allCd)S.allCd--;
 if(h.s==='home'){if(--h.next<=0){h.s='march';h.p=0;h.out=0}}
 else if(h.s==='held'){if(--h.held<=0){h.s='back';h.held=S.c[S.crow].d;h.after=6;S.crow=real()}}
 else if(h.s==='back'){if(--h.held<=0){home(h.after||6);S.crow=real()}}
 else{const d=S.c[S.crow].d;h.p+=Math.sign(d-h.p);h.out++;if(h.p===d){draw();return lift(S.crow,true)}
  if(h.out>=10){h.s='back';h.held=h.p;h.after=6}}
 draw()}
const DO={
 crow(){if(S.h.s==='march')S.fire-=COST.turn;S.crow=S.sel},
 swap(){const r=real(),a=S.c[r].a;S.c[r].a=S.c[S.sel].a;S.c[S.sel].a=a;S.fire-=COST.swap;S.swapCd=3},
 all(){const r=S.c[real()];S.fire-=COST.all;S.allCd=10;S.c.forEach(c=>{if(c.a){c.pl=r.pl;c.d=r.d}});S.h.p=Math.min(S.h.p,r.d)}
};
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let x;
 if(x=q('#demo i')){if(x.dataset.p){location.hash=x.dataset.p;return load()}if($('#pop').style.display==='block'||x.classList.contains('off'))return;
  const d=x.dataset.d;if(d==='turn')return turn();if(d==='lift'){const a=S.c[S.sel].a;if(a&&!a.k)lift(S.sel,S.h.s==='march'&&S.crow===S.sel);return}
  if(d==='siege'){const o=out(),w=W().c;return pop('e_kyoto',`御子在${w}城下`,o?`追手还在外面掀别人的帘子。${w}城墙上，人只有一半。`:`追手没有出城，${w}满员守着。`,eff('siege_defence',o?`${w}守军：-50%（追手在外）`:`${w}守军：满员`,o?'':'r')+eff('army',`御子亲军：${S.c[real()].a.e} 队`,'n'),[['攻下此城（演示）',()=>{if(!S.phase){const f=S.fire,n=S.foil;S=JSON.parse(JSON.stringify(PRE.late));S.fire=f;S.foil=Math.max(n,5);home(6);S.crow=real()}}],['收兵',null]])}}
 if($('#pop').style.display==='block')return;
 if(x=q('.col')){S.sel=+x.dataset.i;return draw()}
 if(x=q('.face')){const o=x.dataset.o;if(tipFace(o).ok){const t=S.c[S.sel].a,at=seat(o);if(at>=0)S.c[at].a.occ=t.occ;t.occ=o;draw()}return}
 if(x=q('.act')){const k=x.id.slice(2);if(!why(k)){DO[k]();draw()}}
});
function tipFace(o){const y=Y[o],a=S.c[S.sel].a,at=seat(o);let w='';if(S.foil<y.need)w=`需要敌军扑空 ${S.foil} / ${y.need} 次`;else if(!a)w='这顶还没上路';else if(a.occ==='miko')w='御子坐在这顶里，先把真身换走';else if(a.k)w=`这顶刚被掀过，还要 ${a.k} 回合`;else if(a.occ===o)w='';else if(at>=0&&S.c[at].a.k)w=`刚现过形，还要歇 ${S.c[at].a.k} 回合`;
 return{ok:!w&&a&&a.occ!==o,h:`<b>${y.n} · ${y.s}</b>${y.l.map(v=>`<div class="g">${v[1]}</div>`).join('')}${w?`<div class="r">${w}</div>`:a.occ===o?'':'<div>点击：请上这顶'+(at>=0?`，和${S.c[at].pl}那顶对调`:'')+'</div>'}`}}
const TIP={'#a-crow':()=>`<b>神乌</b>追手只认神乌。它停在哪顶，他们就往哪顶去。${S.h.s==='march'?'<br>追手已经出城，改停要花 1 点狐火。':''}`,'#a-swap':()=>`<b>真身换到这里</b>御子的军团和这支军团对调位置，轿里的人跟着军团走。`,
 '#a-all':()=>`<b>四舆会合</b>另外三支抬舆的军团立刻赶到真身旁边，可以一同参战。`,'#r-fire':()=>`<b>狐火</b>敌军掀开假舆：+${GAIN.fake}<br>真身击退追手：+${GAIN.real}`,
 '#r-foil':()=>`<b>敌军扑空</b>2 次：第三顶御舆、大天狗<br>5 次：第四顶御舆、鬼<br>9 次：四舆会合`,'#help':()=>`<b>御驾疑踪</b>几支军团抬着同样的御舆，只有一顶坐着御子。<br>追手跟着神乌走，掀开帘子才知道里面是谁。<br>追手在外时，${W().c}守军减半。`};
document.addEventListener('mousemove',e=>{const T=$('#tip');let h='';for(const k in TIP)if(e.target.closest(k)){h=TIP[k]();const w=k.startsWith('#a-')&&why(k.slice(3));if(w)h+=`<div class="r">${w}</div>`}
 const f=e.target.closest('.face');if(f)h=tipFace(f.dataset.o).h;
 if(!h||$('#pop').style.display==='block'){T.style.display='none';return}T.innerHTML=h;T.style.display='block';const k=Math.min(innerWidth/1920,innerHeight/1080),x=e.clientX/k,y=e.clientY/k;T.style.left=Math.min(x+18,1910-T.offsetWidth)+'px';T.style.top=(y+20+T.offsetHeight>1070?y-T.offsetHeight-12:y+20)+'px'});
function load(){const[p,...steps]=location.hash.slice(1).split('-');S=JSON.parse(JSON.stringify(PRE[p]||PRE.mid));$('#pop').style.display=$('#dim').style.display='none';draw();
 steps.forEach(s=>{if(s==='turn')turn();else if(s==='ok')$('#pop-b .btn').click();else if(/^s\d$/.test(s)){S.sel=+s[1];draw()}else if(DO[s]&&!why(s)){DO[s]();draw()}else if(s==='tip')$('#a-all .btn').dispatchEvent(new MouseEvent('mousemove',{bubbles:true,clientX:1560,clientY:930}));else if(s==='siege')document.querySelector('[data-d=siege]').click()})}
addEventListener('hashchange',load);
function fit(){const k=Math.min(innerWidth/1920,innerHeight/1080);document.body.style.transformOrigin='0 0';document.body.style.transform=Math.abs(k-1)>.001?`scale(${k})`:''}
addEventListener('resize',fit);fit();load();
