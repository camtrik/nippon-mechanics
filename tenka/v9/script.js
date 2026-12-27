const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const K='vanilla/ui/skins/wh3_main_theme_khorne_red/';
let S;const INC=2313;
function reset(){
 S={turn:46,gold:9347,res:{kho:62,tze:44,nur:31,sla:0},ritual:0,city:'taisha',god:null,claimed:{},bal:{},log:[],unit:'u4',card:null,fresh:null,tab:S?S.tab:'tenka',busy:false,
  cities:CITIES.map(c=>({...c,god:c.g||null,used:!!c.g})),
  army:[['yari_ashigaru'],['yari_ashigaru'],['yari_ashigaru',['nur0']],['yari_samurai',['kho1','kho3']],['yari_samurai',['kho0','kho1','kho2','kho3']],['matchlock_ashigaru'],['matchlock_ashigaru',['tze0','tze1']],['teppo_samurai',['tze0','kho1']],['bow_ashigaru'],['rikishi',['nur0','nur2']],['yari_cavalry'],['yari_cavalry']]
   .map((a,i)=>({id:'u'+i,base:a[0],cards:a[1]||[],elite:null}))};
 // 开局已有 2:1:1:0，恐虐第一档已领
 S.claimed={kho2:1}; addElite('kho');
}
const cnt=g=>S.cities.filter(c=>c.own&&c.god===g).length;
const minc=()=>Math.min(...ORDER.map(cnt));
const has=(g,at)=>!!S.claimed[g+at];
const income=g=>{let s=S.cities.filter(c=>c.own&&c.god===g).reduce((a,c)=>a+TIER[c.t].per,0);if(has('nur',7))s=Math.ceil(s*1.5);if(S.bal[1])s+=3;return s};
const instant=c=>c.used?0:TIER[c.t].now*(has('sla',7)?2:1);
const rites=()=>S.bal[3]?2:1;
const price=u=>{let p=PRICE[u.cards.length];return has('tze',7)?Math.round(p*.8):p};
const used=g=>S.army.filter(u=>u.elite&&u.elite.slice(0,3)===g).length;
const city=()=>S.cities.find(c=>c.id===S.city), unit=()=>S.army.find(u=>u.id===S.unit);
const cd=id=>({g:id.slice(0,3),i:+id[3],d:CARDS[id.slice(0,3)][+id[3]]});
const pure=u=>u.cards.length===5&&u.cards.every(c=>c.slice(0,3)===u.cards[0].slice(0,3))?u.cards[0].slice(0,3):null;
const eliteKey=(g,u)=>g==='sla'&&u.base==='yari_cavalry'?'slac':g;
function addElite(g){S.army.push({id:'e'+Date.now()+Math.random(),base:null,cards:[0,1,2,3,4].map(i=>g+i),elite:g})}
function claim(){ // 达到就发，失城不收回
 const got=[];
 ORDER.forEach(g=>GOD[g].ms.forEach(m=>{if(cnt(g)>=m.at&&!S.claimed[g+m.at]){S.claimed[g+m.at]=1;got.push(m);if(m.at===2)addElite(g)}}));
 BAL.forEach(b=>{if(minc()>=b.at&&!S.bal[b.at]){S.bal[b.at]=1;got.push(b)}});
 return got}
/* 不能做的原因，空串＝可以做 */
function whyRite(){const c=city();
 if(!c)return'先在屏风上选一座城';if(!c.own)return'「'+c.n+'」不在我方治下';if(!S.god)return'选择一位邪神';
 if(c.god===S.god)return'此城已归'+GOD[S.god].n;if(S.ritual>=rites())return'本回合已献城，下回合再来';
 if(S.gold<TIER[c.t].gold)return'金币不足：还差 '+(TIER[c.t].gold-S.gold);return''}
function whyCard(id,u=unit()){const c=cd(id);
 if(u.elite)return'专属部队不再接受赐福';if(u.cards.includes(id))return'已获得';
 if(u.cards.some(x=>x.slice(0,3)===RIVAL[c.g]))return GOD[c.g].n+'与'+GOD[RIVAL[c.g]].n+'互斥';
 if(u.cards.length>=5)return'5 张赐福已满';if(S.res[c.g]<price(u))return GOD[c.g].n+'恩赐不足：还差 '+(price(u)-S.res[c.g]);return''}
const im=(s,c='')=>`<img class="${c}" src="${s}" alt="" draggable="false">`;
const eb=i=>EB+i+'.png';
const row=(i,t,c='up')=>`<div class="fx ${c}">${im(eb(i))}<span>${t}</span></div>`;
const tip=(h,...b)=>`data-tip="${('<b>'+h+'</b>'+b.join('')).replace(/"/g,'&quot;')}"`;
const pic=u=>u.elite?'own/'+ELITE[u.elite].img+'.jpg':'own/u_'+u.base+'.jpg';
const small=u=>u.elite?'own/s_'+ELITE[u.elite].img+'.png':(u.base==='rikishi'?'own/s_u_rikishi.png':'../shared/cards/'+u.base+'_0.png');
const nm=u=>u.elite?ELITE[u.elite].n:BASE[u.base][0];

function render(){
 const st=$('#stage');st.dataset.tab=S.tab;
 $$('.tab').forEach(t=>t.classList.toggle('on',t.dataset.go===S.tab));
 $('#res').innerHTML=`<div class="chip gold" ${tip('金币','献城要付金币')}>${im(DF+'icon_treasury.png')}<span>${S.gold}</span></div>`+ORDER.map(g=>`<div class="chip" ${tip(GOD[g].n+'恩赐','用来给部队赐福',row('corruption_'+{kho:'khorne',tze:'tzeentch',nur:'nurgle',sla:'slaanesh'}[g],'每回合：+'+income(g)))}>${im(GOD[g].icon)}<span>${S.res[g]} <i>(+${income(g)})</i></span></div>`).join('');
 plaque($('#plaque'));plaque($('#hudplaque'));
 if(S.tab==='tenka')renderTenka();if(S.tab==='upgrade')renderUp();if(S.tab==='hud')renderHud();
 $('#turn').textContent='第 '+S.turn+' 回合';
 bindTips();
}
function plaque(el){el.innerHTML=ORDER.map((g,i)=>{const n=cnt(g),pv=S.tab==='tenka'&&!whyRite()&&S.god===g;
 return`<div class="pq p${i}" ${tip(GOD[g].n+'：祭城 '+n,...GOD[g].per.map(p=>row(p[0],p[1]+'：+'+n*p[2]+p[3])),next(g))}>${im(GOD[g].icon)}<span class="${pv?'pv':''}">${n+(pv?1:0)}</span></div>`}).join('')}
const next=g=>{const m=GOD[g].ms.find(m=>!has(g,m.at));return m?`<div class="dim">再献 ${m.at-cnt(g)} 城：${m.n}</div>`:''};
function renderTenka(){
 // 污染：每座祭城把屏风的一块换成该神的画
 $('#taints').innerHTML=S.cities.filter(c=>c.own&&(c.god||(c.id===S.city&&S.god&&!whyRite()))).map(c=>{const pv=!whyRite()&&c.id===S.city,g=pv?S.god:c.god,R=c.t==='cap'?TR*1.2:TR;
  return`<div class="taint m${S.cities.indexOf(c)%4} ${pv?'pv':''} ${S.fresh===c.id?'fresh':''}" style="left:${c.x*SW-R}px;top:${c.y*SH-R}px;width:${2*R}px;height:${2*R}px;background-image:url(own/screen_${g}.jpg);background-size:${SW}px ${SH}px;background-position:${-(c.x*SW-R)}px ${-(c.y*SH-R)}px"></div>`}).join('');
 $('#cities').innerHTML=S.cities.map(c=>{const sel=c.id===S.city;
  const st=!c.own?`<div class="down">敌方领地</div>`:c.god?row({kho:'corruption_khorne',tze:'corruption_tzeentch',nur:'corruption_nurgle',sla:'corruption_slaanesh'}[c.god],GOD[c.god].n+'恩赐：每回合 +'+TIER[c.t].per)+row('public_order','公共秩序：−'+ORDER_PENALTY,'down'):'<div class="dim">尚未献祭</div>';
  return`<div class="city ${sel?'sel':''} ${c.own?'':'foe'} ${c.t}" data-city="${c.id}" style="left:${c.x*SW}px;top:${c.y*SH}px" ${tip(c.n,`<div class="dim">${c.p} · ${TIER[c.t].n}</div>`,st)}>
   ${sel?im('vanilla/ui/skins/default/dlc25_tamurkhans_chieftains/deference_4_flag_back.png','ring'):''}<div class="hit"></div><div class="plate">${c.own&&c.god?im(GOD[c.god].icon):''}<span>${c.n}</span></div></div>`}).join('');
 $('#bays').innerHTML=ORDER.map((g,i)=>{const G=GOD[g],n=cnt(g),c=city(),sel=S.god===g,ok=c&&c.own&&c.god!==g&&S.ritual<rites()&&S.gold>=TIER[c.t].gold,pv=sel&&ok?1:0;
  return`<div class="bay b${i} ${sel?'sel':''} ${ok?'':'off'}" data-god="${g}">
   ${im('own/bay.png','bg')}${im('own/v_'+g+'.png','ves')}
   <div class="gn">${G.n}</div><div class="num ${pv?'pv':''}">${n+pv}</div>
   <div class="rows">${G.per.map(p=>row(p[0],`${p[1]}：+${(n+pv)*p[2]}${p[3]}`,n+pv?'up':'dim')).join('')}</div>
   <div class="ms"><div class="line"></div><div class="fill" style="width:${Math.min(1,(n+pv)/7)*284}px"></div>${G.ms.map((m,k)=>`<div class="node n${k} ${has(g,m.at)?'got':n+pv>=m.at?'will':''}" ${tip(m.n,`<div class="dim">${G.n}祭城达到 ${m.at}${has(g,m.at)?' · 已获得':''}</div>`,row(...m.t))}>${im('own/'+m.ic+'.png','ic')}${im('own/ring.png','rg')}<b>${m.at}</b></div>`).join('')}</div></div>`}).join('');
 // 契状
 const c=city(),why=whyRite(),T=c?TIER[c.t]:null;
 $('#deed').innerHTML=im('own/deed.png','bg')+(c?`<div class="dn">${c.n}</div><div class="ds">${c.p} · ${T.n}</div>
  <div class="gain">${S.god&&c.own&&c.god!==S.god?`${c.used?'':`<div>${im(GOD[S.god].icon)}立即获得：<em>+${instant(c)}</em></div>`}<div>${im(GOD[S.god].icon)}每回合：<em>+${T.per}</em></div><div>${im(eb('public_order'))}公共秩序：<s>−${ORDER_PENALTY}</s></div>`
   :`<p>${!c.own?'敌方领地<br>攻占后方可献祭':c.god?'已归'+GOD[c.god].n+(S.god?'':'<br>可改献另一位邪神'):'选择一位邪神<br>接受此城'}</p>`}</div>`:'')+
  `<div class="seal ${S.fresh&&S.fresh===S.city?'hit':''} ${c&&c.own&&c.god&&!S.god?'':'hide'}">${c&&c.god?im(DF+'chaos_gifts/icon_chaos_gifts_'+CORR[c.god].slice(11)+'.png'):''}</div>`;
 const b=$('#rite');b.classList.toggle('off',!!why);b.querySelector('span').textContent=c&&c.god&&c.god!==S.god&&S.god?'改献此城':'献祭仪式';
 b.dataset.tip=why?`<b>献祭仪式</b><div class="down">${why}</div>`:`<b>献祭仪式</b><div class="dim">把「${c.n}」献给${GOD[S.god].n}，统治权不变${c.used?'；改献不再立即给恩赐':''}</div>`;
 $('#cost').innerHTML=im(DF+'icon_treasury.png')+`<span class="${T&&S.gold<T.gold?'down':''}">${T?T.gold:'—'}</span>`;
 {const l=Math.max(0,rites()-S.ritual),e=$('#left');e.innerHTML=im(DF+'icon_hourglass.png')+`<span class="${l?'':'down'}">${l}</span>`;e.dataset.tip=`<b>本回合可献城：${l}</b><div class="dim">每回合 ${rites()} 次</div>`}
 const mn=minc();
 $('#bal').innerHTML=`<div class="bt" ${tip('四神制衡','<div class="dim">四神祭城数都达到同一数字时，魔王得利</div>')}>四神制衡</div>`+BAL.map((b,k)=>`<div class="bn k${k} ${S.bal[b.at]?'got':''}" ${tip(b.n,`<div class="dim">四神祭城各达到 ${b.at}${S.bal[b.at]?' · 已获得':'（现在最少：'+mn+'）'}</div>`,row(...b.t))}>${im('own/'+b.ic+'.png','ic')}${im('own/ring.png','rg')}<b>${[b.at,b.at,b.at,b.at].join(' : ')}</b></div>`).join('');
 S.fresh=null;
}
function renderUp(){
 const u=unit();
 $('#hands').innerHTML=ORDER.map(g=>{const riv=!u.elite&&u.cards.some(c=>c.slice(0,3)===RIVAL[g]),full=u.elite||u.cards.length>=5;
  return`<div class="hand h_${g} ${riv?'fold':''}"><div class="hh">${im(GOD[g].icon)}<span>${GOD[g].n}</span>${riv?'<i>与'+GOD[RIVAL[g]].n+'互斥</i>':full?'':`<div class="next">下一张${im(GOD[g].icon)}<b class="${S.res[g]<price(u)?'down':''}">${price(u)}</b></div>`}</div>
   ${CARDS[g].map((d,i)=>{const id=g+i,why=whyCard(id),own=u.cards.includes(id)&&!u.elite;
    return`<div class="card ${S.card===id?'sel':''} ${riv?'back':own?'own':why?'off':''}" data-card="${id}" style="left:${i*109}px" ${tip(d[0],row(d[1],/^[+−]/.test(d[3])?d[2]+'：'+d[3]:d[2]),why&&!own?`<div class="down">${why}</div>`:own?'<div class="dim">已赐予这支部队</div>':`<div class="cst">${im(GOD[g].icon)}${price(u)}</div>`)}>
     ${im(riv?'own/cardback.png':'own/c_'+id+'.jpg','art')}${own?im(DF+'icon_check_green_22px.png','ck'):''}
     <div class="cv">${riv?'':im(eb(d[1]))+'<span>'+d[3]+'</span>'}</div></div>`}).join('')}</div>`}).join('');
 // 中央部队
 const g0=pure(u)||(u.cards[0]&&!u.elite&&u.cards.every(c=>c.slice(0,3)===u.cards[0].slice(0,3))?u.cards[0].slice(0,3):null);
 $('#uart').innerHTML=im(pic(u),'pic')+im('own/uframe.png','fr');
 $('#uname').innerHTML=`<b>${nm(u)}</b><i>${u.elite?ELITE[u.elite].c:BASE[u.base][1]}</i>`;
 // 同名数值合成一行
 const L=[],add=(i,t)=>{const m=t.match(/^(.+：)([+−])(\d+)(%?)$/),o=m&&L.find(x=>x.k===m[1]&&x.p===m[4]&&x.s===m[2]);if(o)o.v+=+m[3];else L.push(m?{i,k:m[1],s:m[2],v:+m[3],p:m[4]}:{i,t})};
 if(u.elite)ELITE[u.elite].fx.forEach(f=>add(f[0],f[1]));
 u.cards.map(c=>cd(c).d).forEach(d=>add(d[1],/^[+−]/.test(d[3])?d[2]+'：'+d[3]:d[2]));
 const list=L.map(x=>row(x.i,x.t||x.k+x.s+x.v+x.p)).join('');
 $('#ufx').innerHTML=list||'<div class="dim">尚无赐福</div>';
 $('#slots').innerHTML=[0,1,2,3,4].map(i=>{const id=u.cards[i];const pv=!id&&i===u.cards.length&&S.card&&!whyCard(S.card);
  return`<div class="slot ${S.freshCard===id&&id?'fresh':''} ${pv?'pv':''}">${im('own/slot.png','sb')}${id?im('own/c_'+id+'.jpg','art'):pv?im('own/c_'+S.card+'.jpg','art'):''}</div>`}).join('');
 S.freshCard=null;
 // 右侧：蜕变目标
 const tg=u.elite?u.elite.slice(0,3):S.card&&!u.cards.length?S.card.slice(0,3):g0;
 if(tg){const e=ELITE[eliteKey(tg,u)],k=u.cards.filter(c=>c.slice(0,3)===tg).length,cap=cnt(tg),us=used(tg);
  $('#goal').innerHTML=u.elite?`<div class="gt">专属部队</div><div class="gc">${GOD[tg].n}容量：${us} / ${cap}</div>`:
   `<div class="gt">集齐 5 张蜕变　${k} / 5</div><div class="gp ${k>=5?'':'dimmed'}">${im('own/s_'+e.img+'.png')}</div><div class="gnm">${e.n}</div><div class="gc ${us>=cap?'down':''}" ${tip('部队容量','<div class="dim">每座祭城供养 1 队专属部队</div>')}>容量：${us} / ${cap}</div>`;
 }else $('#goal').innerHTML=u.cards.length?`<div class="gt">混搭赐福</div><div class="gc dim">不会蜕变</div>`:`<div class="gt">集齐同一神 5 张</div><div class="gc dim">蜕变为专属部队</div>`;
 // 按钮
 const b=$('#bless'),lab=b.querySelector('span'),c2=$('#bcost');let why='',txt='赐福';
 const pg=!u.elite&&pure(u);
 if(pg){txt='蜕变';why=used(pg)>=cnt(pg)?GOD[pg].n+'专属部队容量已满，再献 1 城':'';c2.innerHTML=''}
 else{why=u.elite?'专属部队不再接受赐福':u.cards.length>=5?'5 张赐福已满':!S.card?'先选一张赐福牌':whyCard(S.card);
  c2.innerHTML=!u.elite&&u.cards.length<5&&S.card?(S.card?im(GOD[S.card.slice(0,3)].icon):'')+`<span class="${S.card&&S.res[S.card.slice(0,3)]<price(u)?'down':''}">${price(u)}</span>`:''}
 lab.textContent=txt;b.classList.toggle('off',!!why);c2.style.visibility=c2.innerHTML?'visible':'hidden';
 const sc=S.card&&cd(S.card).d;
 b.dataset.tip=why?`<b>${txt}</b><div class="down">${why}</div>`:pg?`<b>蜕变</b><div class="dim">成为「${ELITE[eliteKey(pg,u)].n}」，保留全部赐福</div>`:`<b>${sc[0]}</b>`+row(sc[1],/^[+−]/.test(sc[3])?sc[2]+'：'+sc[3]:sc[2]);
 $('#army').innerHTML=S.army.map(x=>`<div class="uc ${x.id===S.unit?'sel':''}" data-unit="${x.id}" ${tip(nm(x),`<div class="dim">${x.elite?ELITE[x.elite].c:BASE[x.base][1]}</div>`)}>${im(small(x))}<div class="pips">${x.elite?im(GOD[x.elite.slice(0,3)].icon,'big'):x.cards.map(c=>im(GOD[c.slice(0,3)].icon)).join('')}</div></div>`).join('');
}
function renderHud(){
 $('#hudgold').innerHTML=`${S.gold} (${im(DF+'icon_income.png')}<i>${INC}</i>)`;
 const last=S.log.slice(-7).reverse();
 $('#feed').innerHTML=(last.length?last:[{i:'corruption_khorne',a:'「梅原」归于恐虐'},{i:'corruption_nurgle',a:'「鉄守」归于纳垢'},{i:'corruption_tzeentch',a:'「丸上」归于奸奇'},{i:'corruption_khorne',a:'「高須」归于恐虐'}]).map(l=>`<div class="ev">${im(eb(l.i))}<span>${l.a}</span></div>`).join('');
}
const wait=ms=>new Promise(r=>setTimeout(r,FAST?0:ms));let FAST=/fast/.test(location.search);
const CORR={kho:'corruption_khorne',tze:'corruption_tzeentch',nur:'corruption_nurgle',sla:'corruption_slaanesh'};
async function doRite(){ if(whyRite()||S.busy)return;S.busy=true;const c=city(),g=S.god,ins=instant(c);
 S.gold-=TIER[c.t].gold;S.res[g]+=ins;c.god=g;c.used=true;S.ritual++;S.fresh=c.id;S.log.push({i:CORR[g],a:`「${c.n}」归于${GOD[g].n}`});
 const got=claim();S.god=null;render();await wait(1000);S.busy=false;
 for(const m of got)await banner(m.n,row(...m.t),'own/'+m.ic+'.png')}
async function doBless(){const u=unit();if(S.busy)return;
 if(!u.elite&&pure(u)){if(used(pure(u))<cnt(pure(u)))return evolve(u);return}
 if(!S.card||whyCard(S.card))return;const g=S.card.slice(0,3);S.res[g]-=price(u);u.cards.push(S.card);S.freshCard=S.card;S.card=null;render();
 const p=pure(u);if(p&&used(p)<cnt(p)){S.busy=true;await wait(650);S.busy=false;await evolve(u)}}
async function evolve(u){S.busy=true;const g=pure(u),k=eliteKey(g,u),old=pic(u);
 const v=$('#evo'),was=nm(u);v.className='on g_'+g;$('#evo .old').src=old;$('#evo .new').src='own/'+ELITE[k].img+'.jpg';
 $('#evo .en').textContent=ELITE[k].n;$('#evo .ef').innerHTML=ELITE[k].fx.map(f=>row(f[0],f[1])).join('');$('#evo .eg').innerHTML=im(GOD[g].icon)+'「'+was+'」受'+GOD[g].n+'恩赐，蜕变为';
 u.elite=k;S.card=null;S.log.push({i:CORR[g],a:`部队蜕变：${ELITE[k].n}`});render();bindTips();S.busy=false;
 await new Promise(r=>{$('#evo .ok').onclick=()=>{v.className='';r()}})}
function banner(h,b,i){return new Promise(r=>{const e=$('#ban');$('#ban .bi').innerHTML=im(i,'ic')+im('own/ring.png','rg');$('#ban .bh').textContent=h;$('#ban .bb').innerHTML=b;e.classList.add('on');bindTips();$('#ban .ok').onclick=()=>{e.classList.remove('on');r()}})}
function endTurn(){ORDER.forEach(g=>S.res[g]+=income(g));S.gold+=INC;S.turn++;S.ritual=0;render()}
async function conquer(){let c=city();if(!c||c.own)c=S.cities.find(x=>!x.own);if(!c)return;c.own=true;S.city=c.id;S.log.push({i:'military',a:`攻占「${c.n}」`});render()}
function lose(){const c=city();if(!c||!c.own)return;c.own=false;c.god=null;S.god=null;S.log.push({i:'military',a:`失去「${c.n}」`});render()}
function go(t){S.tab=t;if(location.hash.slice(1)!==t)history.replaceState(null,'','#'+t);render()}
function bindTips(){if(MX)requestAnimationFrame(()=>showTip({target:document.elementFromPoint(...MX),clientX:MX[0],clientY:MX[1]}))}
let MX=null;function showTip(e){const t=e.target&&e.target.closest&&e.target.closest('[data-tip]'),el=$('#tip');if(!t){el.style.display='none';return}
 if(el.dataset.k!==t.dataset.tip){el.innerHTML='<div>'+t.dataset.tip+'</div>';el.dataset.k=t.dataset.tip}
 el.style.display='block';const r=$('#stage').getBoundingClientRect(),z=r.width/1920;let x=(e.clientX-r.left)/z+22,y=(e.clientY-r.top)/z+22;
 if(x+el.offsetWidth>1910)x-=el.offsetWidth+40;if(y+el.offsetHeight>1070)y-=el.offsetHeight+34;el.style.left=x+'px';el.style.top=y+'px'}
document.addEventListener('mousemove',e=>{MX=[e.clientX,e.clientY];showTip(e)});
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let t;if(S.busy)return;
 if(t=q('[data-go]'))return go(t.dataset.go);
 if(t=q('[data-city]')){S.city=t.dataset.city;return render()}
 if(t=q('[data-god]')){S.god=S.god===t.dataset.god?null:t.dataset.god;return render()}
 if(t=q('[data-unit]')){S.unit=t.dataset.unit;S.card=null;return render()}
 if(t=q('[data-card]')){const u=unit(),id=t.dataset.card;if(u.elite||u.cards.includes(id)||u.cards.length>=5||u.cards.some(x=>x.slice(0,3)===RIVAL[id.slice(0,3)]))return;S.card=S.card===id?null:id;return render()}
 if(q('#rite'))return doRite();if(q('#bless'))return doBless();
 if(t=q('[data-demo]'))return({turn:endTurn,take:conquer,lose,reset(){reset();render()}})[t.dataset.demo]()});
function fit(){const z=Math.min(innerWidth/1920,innerHeight/1080),s=$('#stage');s.style.transform=`translate(${(innerWidth-1920*z)/2}px,${(innerHeight-1080*z)/2}px) scale(${z})`}
addEventListener('resize',fit);
function boot(){fit();reset();const h=location.hash.slice(1);S.tab=['tenka','upgrade','hud'].includes(h)?h:'tenka';
 if(h==='evolve'){S.tab='upgrade';render();S.card='kho4';FAST=true;doBless();return}
 render()}
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(['tenka','upgrade','hud'].includes(h)){S.tab=h;render()}});
boot();
