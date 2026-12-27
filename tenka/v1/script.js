const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const ico = i => `<img class="ic" src="${FX}${i}.png" alt="">`;
const line = (i, t, c = 'good') => `<div class="fxl ${c}">${ico(i)}<span>${t}</span></div>`;
const res = g => `<img class="res" src="own/res_${g}.png" alt="">`;
const other = g => G[g].rival;
let S, view = 'tenka', lastPage = 'tenka';

function fresh() {
  S = { turn: 28, gold: 7347, inc: 1313, sel: null, unit: 0, res: { kho: 96, tze: 64, nur: 48, sla: 22 }, got: { kho: [2], tze: [], nur: [], sla: [] }, bal: [1], log: [['kho', '御神木献给恐虐'], ['kho', '招募：血狂武者'], ['sla', '梅原献给色孽']],
    cities: CITIES0.map(c => ({ id: c[0], n: c[1], prov: c[2], t: c[3], x: c[4], y: c[5], own: c[6], god: c[7], paid: !!c[7], cd: { '7_1': 7, '3_3': 4 }[c[0]] || 0 })),
    units: UNITS0.map((u, i) => ({ ...u, id: i, b: [...u.b] })) };
}
// ---------- 规则 ----------
const mine = c => c.own === 'me';
const cnt = g => S.cities.filter(c => mine(c) && c.god === g).length;
const cap = g => 1 + (S.got[g].includes(2) ? 1 : 0) + (S.got[g].includes(6) ? 2 : 0);
const evoGod = u => u.evo && u.evo.split('-')[0];
const used = g => S.units.filter(u => evoGod(u) === g).length;
const yieldOf = g => { let y = S.cities.filter(c => mine(c) && c.god === g).reduce((a, c) => a + RITE_TURN * c.t, 0); return S.got.nur.includes(9) ? Math.round(y * 1.5) : y; };
const minCnt = () => Math.min(...GODS.map(cnt));
const bal = n => minCnt() >= n; // 同席加成按当前计数，跌破即失效
const price = (g, i) => Math.round(CARDS[g][i][1] * (bal(2) ? .8 : 1));
const waitT = () => RITE_WAIT - (S.got.tze.includes(9) ? 5 : 0);
const gold = c => RITE_GOLD * c.t;
const gain = c => c.paid ? 0 : RITE_BASE + RITE_GAIN * c.t;
const selC = () => S.cities.find(c => c.id === S.sel);
function whyRite(g) {
  const c = selC();
  if (!c) return '先在图上选一座自己的城市';
  if (!mine(c)) return `${c.n}不在你的治下`;
  if (c.god === g) return `${c.n}已献给${G[g].n}`;
  if (c.cd > 0) return `${c.cd} 回合后才能改献`;
  if (S.gold < gold(c)) return `资金不足：还差 ${gold(c) - S.gold}`;
  return '';
}
const holds = (u, g) => u.b.filter(b => b[0] === g).length;
const evoKey = (u, g) => EVO[`${g}-${u.cls}`] ? `${g}-${u.cls}` : null;
function whyCard(g, i) {
  const u = S.units[S.unit];
  if (u.cls === 'beast') return '灵兽不受赐福';
  if (u.evo) return '已是神赐部队，不再接受赐福';
  if (u.b.some(b => b[0] === g && b[1] === i)) return '该部队已有这张牌';
  if (u.b.length >= 5) return '赐福牌已满 5 张';
  if (holds(u, other(g)) && !bal(4)) return `宿敌互斥：该部队已有${G[other(g)].n}的牌`;
  if (S.res[g] < price(g, i)) return `${G[g].res}不足：还差 ${price(g, i) - S.res[g]}`;
  if (holds(u, g) === 4 && evoKey(u, g) && used(g) >= cap(g)) return `${EVO[evoKey(u, g)].n}容量已满：${used(g)}/${cap(g)}`;
  return '';
}
const uInfo = u => u.evo ? { n: EVO[u.evo].n, img: EVO[u.evo].img, c: EVO[u.evo].c } : { n: u.n, img: u.img, c: CLS[u.cls] };

// ---------- 画面 ----------
const btn = (act, v, label, why, extra = '') => `<button class="btn ${extra} ${why ? 'off' : ''}" data-act="${act}" data-v="${v}" data-tip="${act}:${v}">${label}</button>`;
function track(g) {
  const n = cnt(g), pos = [0, ...STEPS]; let f = 0;
  for (let k = 0; k < 4; k++) { const a = pos[k], b = pos[k + 1]; if (n >= b) f = k + 1; else if (n > a) { f = k + (n - a) / (b - a); break; } }
  const w = f >= 4 ? 100 : f * 25;
  const im = { 2: V + 'icon_recruit.png', 4: `own/relic_${g}.png`, 6: V + 'icon_recruit.png', 9: G[g].sym };
  return `<div class="track"><div class="bar"><i class="${g}" style="width:${w}%"></i></div>${STEPS.map((s, k) => {
    const st = S.got[g].includes(s) ? 'got' : (S.got[g].length === k ? 'next' : 'far');
    return `<div class="node ${st}" style="left:${(k + 1) * 25}%" data-tip="step:${g}:${s}"><img class="${s === 2 || s === 6 ? 'rc' : ''}" src="${im[s]}" alt="">${st === 'got' ? `<img class="ok" src="${V}icon_check_green_22px.png" alt="">` : ''}<b>${s}</b></div>`;
  }).join('')}</div>`;
}
function stepLines(g, s) {
  const e = EVO[FIRST[g]];
  if (s === 2) return [['unit_capacity', `招募：${e.n} 1 队`], ['unit_capacity', `${G[g].n}专属部队容量：+1`]];
  if (s === 6) return [['unit_capacity', `招募：${e.n} 1 队`], ['unit_capacity', `${G[g].n}专属部队容量：+2`]];
  return s === 4 ? G[g].item[2] : G[g].last[1];
}
const stepName = (g, s) => s === 4 ? `${G[g].item[1]}「${G[g].item[0]}」` : s === 9 ? G[g].last[0] : `${EVO[FIRST[g]].n} 1 队，容量 +${s === 2 ? 1 : 2}`;
function seatHead(g) {
  return `<div class="head"><div class="num" data-tip="count:${g}"><b>${cnt(g)}</b><u>座</u></div><div class="hn"><h2>${G[g].n}</h2><div class="stock" data-tip="res:${g}">${res(g)}<span>${S.res[g]}</span><em>(+${yieldOf(g)})</em></div></div></div>`;
}
function seatTenka(g) {
  const c = selC(), why = whyRite(g), n = cnt(g), can = c && !why, next = STEPS.find(s => !S.got[g].includes(s));
  const per = G[g].per.map(p => line(p[0], `${p[1]}：+${p[2] * n}${p[3]}${can ? `<u> → +${p[2] * (n + 1)}${p[3]}</u>` : ''}`, n || can ? 'good' : 'none')).join('');
  return `${seatHead(g)}<div class="per" data-tip="count:${g}">${per}</div>${track(g)}
    <div class="nxt">${next ? `<span>${next} 座</span>${stepName(g, next)}` : '里程碑已全部达成'}</div>
    <div class="rite">${can ? `<div class="gain">${gain(c) ? `<span>立得${res(g)}<b>+${gain(c)}</b></span>` : '<span>改献不立得</span>'}<span>每回合${res(g)}<b>+${RITE_TURN * c.t}</b></span></div>` : ''}${btn('rite', g, `献给${G[g].n}`, why)}</div>`;
}
function seatUp(g) {
  const u = S.units[S.unit];
  return `${seatHead(g)}<div class="hand">${CARDS[g].map((c, i) => {
    const why = whyCard(g, i), own = u.b.some(b => b[0] === g && b[1] === i), poor = S.res[g] < price(g, i);
    return `<button class="hc ${why ? 'off' : ''} ${own ? 'own' : ''}" style="--i:${i}" data-act="card" data-v="${g}:${i}" data-tip="card:${g}:${i}"><img src="own/hana_${g}_${i}.png" alt="${c[0]}"><span class="cost ${poor && !own ? 'bad' : ''}">${own ? `<img src="${V}icon_check_green_22px.png" alt="">` : price(g, i)}</span></button>`;
  }).join('')}</div>
  <div class="capl" data-tip="cap:${g}">${ico('unit_capacity')}专属部队：<b class="${used(g) >= cap(g) ? 'full' : ''}">${used(g)}/${cap(g)}</b></div>`;
}
function drawSeats() {
  $('#seats').innerHTML = GODS.map(g => {
    const u = S.units[S.unit], dim = view === 'upgrade' && !u.evo && u.cls !== 'beast' && holds(u, other(g)) && !bal(4);
    return `<div class="seat ${g} ${dim ? 'barred' : ''}" data-g="${g}"><div class="decor"></div>${view === 'upgrade' ? seatUp(g) : seatTenka(g)}</div>`;
  }).join('');
}
const rot = s => (s.charCodeAt(0) * 47 + s.charCodeAt(s.length - 1) * 83) % 360;
function drawMap() {
  $('#stains').innerHTML = S.cities.filter(c => c.god).map(c => { const w = 130 + c.t * 26; return `<img class="stain ${mine(c) ? '' : 'lost'}" data-id="${c.id}" src="own/stain_${c.god}.jpg" style="left:${c.x}px;top:${c.y}px;width:${w}px;transform:translate(-50%,-50%) rotate(${rot(c.id)}deg)" alt="">`; }).join('');
  $('#cities').innerHTML = S.cities.map(c => {
    const k = c.t >= 4 ? 3 : c.t >= 2 ? 2 : 1;
    return `<button class="city t${k} ${mine(c) ? 'me' : 'foe'} ${S.sel === c.id ? 'sel' : ''} ${mine(c) && !c.god ? 'free' : ''}" style="left:${c.x}px;top:${c.y}px" data-act="city" data-v="${c.id}" data-tip="city:${c.id}"><img class="cas" src="own/castle_${k}.png" alt="">${c.god ? `<span class="flag"><img src="own/banner_${c.god}.png" alt=""><img class="sym" src="${G[c.god].sym}" alt=""></span>` : ''}<span class="nm">${c.n}</span></button>`;
  }).join('');
  const c = selC(), r = $('#ring'); r.className = c ? 'on' : ''; if (c) { r.style.left = c.x + 'px'; r.style.top = c.y + 'px'; }
}
function plaque(cls) {
  return `<div class="plaque ${cls}">${GODS.map(g => `<div class="cell" data-tip="count:${g}"><img src="${G[g].sym}" alt="${G[g].n}"><b data-n="${g}">${cnt(g)}</b></div>`).join('')}</div>`;
}
function drawFoot() {
  if (view === 'upgrade') {
    $('#foot').innerHTML = `<div class="roster" style="--w:${Math.min(76, Math.floor((930 - 9 * (S.units.length - 1)) / S.units.length))}px">${S.units.map((u, i) => { const f = uInfo(u), eg = evoGod(u); return `<button class="uc ${i === S.unit ? 'sel' : ''} ${u.cls === 'beast' ? 'beast' : ''}" data-act="unit" data-v="${i}" data-tip="unit:${i}"><img class="pic" src="${f.img}" alt="${f.n}"><span class="pips">${eg ? `<img class="god" src="${G[eg].sym}" alt="">` : [0, 1, 2, 3, 4].map(k => u.b[k] ? `<img src="own/hana_${u.b[k][0]}_${u.b[k][1]}.png" alt="">` : `<i></i>`).join('')}</span></button>`; }).join('')}</div>`;
    return;
  }
  const c = selC(); let t;
  if (!c) t = `<div class="hint">选一座治下城市，再选一席献上</div>`;
  else {
    const st = !mine(c) ? `<span class="foe">${c.own}</span>` : c.god ? `<img src="${G[c.god].sym}" alt=""><span>${G[c.god].n}祭城${c.cd ? `，${c.cd} 回合后可改献` : '，可改献'}</span>` : '<span>未献祭</span>';
    t = `<img class="pic" src="own/castle_${c.t >= 4 ? 3 : c.t >= 2 ? 2 : 1}.png" alt=""><div class="cn"><b>${c.n}</b><span>${c.prov}　${c.t} 级</span></div><div class="st">${st}</div>${mine(c) ? `<div class="pay" data-tip="pay">献祭费用 <img src="${V}icon_income.png" alt=""><b class="${S.gold < gold(c) ? 'bad' : ''}">${gold(c)}</b></div>` : ''}`;
  }
  $('#foot').innerHTML = `<div class="cbar">${t}</div>${plaque('in')}<div class="bal"><span class="bl">四神同席</span>${BALANCE.map(b => `<div class="bn ${bal(b.need) ? 'got' : ''}" data-tip="bal:${b.need}"><b>${b.need}</b></div>`).join('')}</div>`;
}
function drawBench() {
  const u = S.units[S.unit], f = uInfo(u), tot = {};
  u.b.forEach(([g, i]) => CARDS[g][i][2].forEach(e => { const k = e[1]; tot[k] = tot[k] || { i: e[0], v: 0, s: e[3], a: e.length > 2 }; if (e.length > 2) tot[k].v += e[2]; }));
  let own = '';
  if (u.evo) EVO[u.evo].fx.forEach(x => { const m = x[1].match(/^(.+)：\+(\d+)(%?)$/); if (m && tot[m[1]]) tot[m[1]].v += +m[2]; else own += line(x[0], x[1]); });
  const fx = own + Object.entries(tot).map(([k, o]) => line(o.i, o.a ? `${k}：+${o.v}${o.s}` : k)).join('');
  const slots = u.cls === 'beast' || (u.evo && !u.b.length) ? '' : [0, 1, 2, 3, 4].map(k => { const b = u.b[k]; return `<div class="slot" data-k="${k}" ${b ? `data-tip="card:${b[0]}:${b[1]}:own"` : ''}>${b ? `<img src="own/hana_${b[0]}_${b[1]}.png" alt="">` : ''}</div>`; }).join('');
  let ev = '';
  if (u.evo) ev = `<h3>已蜕变</h3><div class="evo1"><img src="${G[evoGod(u)].sym}" alt=""><span>${EVO[u.evo].c}</span></div>`;
  else if (u.cls !== 'beast') {
    const ks = GODS.map(g => [g, evoKey(u, g)]).filter(x => x[1]);
    ev = `<h3>集齐五张蜕变</h3><div class="evos">${ks.map(([g, k]) => { const h = holds(u, g), bar = holds(u, other(g)) && !bal(4); return `<div class="ev ${bar ? 'shut' : ''} ${h ? 'hot' : ''}" data-tip="evo:${k}"><div class="fr"><img src="${EVO[k].img}" alt=""></div><b class="${g}">${h}/5</b><span>${EVO[k].n}</span></div>`; }).join('')}</div>`;
  } else ev = '<h3>灵兽不受赐福</h3>';
  $('#bench').innerHTML = `<div class="star"></div><div class="big"><img src="${f.img}" alt=""><i></i></div><div class="uname"><b>${f.n}</b><span>${f.c}</span></div><div class="fxs"><h3>赐福效果</h3>${fx || '<div class="none">尚无赐福</div>'}</div><div class="evb">${ev}</div><div class="slots">${slots}</div>`;
}
function drawHud() {
  $('#hud').innerHTML = `<div class="shot"></div><div class="goldt">${S.gold} (<img src="${V}icon_income.png" alt=""><i>+${S.inc}</i>)</div>
   <button class="hp" data-act="open" data-tip="open">${plaque('')}</button>
   <div class="log">${S.log.slice(-7).reverse().map(l => `<div><img src="${G[l[0]].sym}" alt=""><span>${l[1]}</span></div>`).join('')}</div>
   <button class="endturn" data-act="turn" data-tip="end"></button>
   <div class="ctip"><h5>浮世<span>净土　4 级</span></h5>${(c => c.god && mine(c) ? line(G[c.god].corr, `${G[c.god].n}祭城`, 'plain') + `<div class="fxl good">${res(c.god)}<span>${G[c.god].res}：每回合 +${RITE_TURN * c.t}</span></div>` : line('public_order_unhappy', '已失守', 'badt'))(S.cities[0])}</div>`;
}
function draw() {
  $('#stage').className = view === 'hud' ? 'is-hud' : 'is-' + view;
  $$('#tabs .btn').forEach(b => b.classList.toggle('on', b.dataset.v === view));
  $('#gold span').innerHTML = `${S.gold} <em>(+${S.inc})</em>`; $('#turn span').textContent = `第 ${S.turn} 回合`;
  $$('.creep').forEach(e => { e.style.opacity = Math.min(1, cnt(e.dataset.g) / 6); });
  if (view === 'hud') drawHud(); else { drawSeats(); drawMap(); drawBench(); drawFoot(); }
}
// ---------- 提示 ----------
function tipHtml(k) {
  const [a, g, s, x] = k.split(':'), H = (t, sub = '') => `<h4>${t}${sub ? `<span>${sub}</span>` : ''}</h4>`;
  if (a === 'gold') return H('资金') + `<p>下回合收入 +${S.inc}</p>`;
  if (a === 'turn') return H(`第 ${S.turn} 回合`);
  if (a === 'close') return H('返回战役地图');
  if (a === 'open') return H('天下布武', '四神献城数') + GODS.map(q => `<div class="fxl good"><img class="ic" src="${G[q].sym}" alt=""><span>${G[q].n} ${cnt(q)}　${G[q].per.map(p => `${p[1]} +${p[2] * cnt(q)}%`).join('，')}</span></div>`).join('') + '<p>点击打开派系面板</p>';
  if (a === 'end') return H('结束回合') + GODS.map(q => `<div class="fxl good">${res(q)}<span>${G[q].res} +${yieldOf(q)}</span></div>`).join('');
  if (a === 'pay') return H('献祭费用') + '<p>每级 500 资金。首次献祭立得赐福资源，改献只换归属。</p>';
  if (a === 'res') return H(G[g].res, `${G[g].n}赐福资源`) + `<div class="fxl good">${res(g)}<span>每回合 +${yieldOf(g)}，来自 ${cnt(g)} 座祭城</span></div><p>用于兵种升级</p>`;
  if (a === 'count') return H(`${G[g].n}：${cnt(g)} 座祭城`) + '<p>每座祭城，全派系：</p>' + G[g].per.map(p => line(p[0], `${p[1]}：+${p[2]}${p[3]}`)).join('') + '<p>失城则计数回落，已领里程碑保留</p>';
  if (a === 'cap') return H(`${G[g].n}专属部队`, `${used(g)}/${cap(g)}`) + '<p>献城 2 座：容量 +1</p><p>献城 6 座：容量 +2</p>';
  if (a === 'step') { const n = +s, got = S.got[g].includes(n); return H(`献满 ${n} 座`, got ? '已达成' : `${cnt(g)}/${n}`) + (n === 4 || n === 9 ? `<p>${stepName(g, n)}</p>` : '') + stepLines(g, n).map(l => line(l[0], l[1], got ? 'good' : 'none')).join(''); }
  if (a === 'bal') { const b = BALANCE.find(q => q.need == g), on = bal(b.need); return H(b.t, on ? '生效中' : `最少一席 ${minCnt()}/${b.need}`) + `<p>四神各有 ${b.need} 座祭城时生效</p>` + b.fx.map(l => line(l[0], l[1], on ? 'good' : 'none')).join(''); }
  if (a === 'city') { const c = S.cities.find(q => q.id === g); return H(c.n, `${c.prov}　${c.t} 级`) + (mine(c) ? (c.god ? line(G[c.god].corr, `${G[c.god].n}祭城`, 'plain') + `<div class="fxl good">${res(c.god)}<span>${G[c.god].res}：每回合 +${RITE_TURN * c.t}</span></div>${c.cd ? `<p>${c.cd} 回合后可改献</p>` : ''}` : `<div class="fxl"><img class="ic" src="${V}icon_income.png" alt=""><span>献祭费用：${gold(c)}</span></div>${line('chaos_gifts', `立得赐福资源：+${gain(c)}`)}${line('chaos_gifts', `每回合赐福资源：+${RITE_TURN * c.t}`)}`) : `<p class="bad">${c.own}占据</p>` + (c.god ? `<p>${G[c.god].n}祭城，收复后重新计数</p>` : '')); }
  if (a === 'rite') { const why = whyRite(g), c = selC(); return H(`献给${G[g].n}`, c && mine(c) ? c.n : '') + (why ? `<p class="bad">${why}</p>` : `<div class="fxl badt"><img class="ic" src="${V}icon_income.png" alt=""><span>资金：-${gold(c)}</span></div>${gain(c) ? `<div class="fxl good">${res(g)}<span>${G[g].res}：立得 +${gain(c)}</span></div>` : ''}<div class="fxl good">${res(g)}<span>${G[g].res}：每回合 +${RITE_TURN * c.t}</span></div>${G[g].per.map(p => line(p[0], `${p[1]}：+${p[2]}${p[3]}（全派系）`)).join('')}${c.god ? `<div class="fxl badt"><img class="ic" src="${G[c.god].sym}" alt=""><span>${G[c.god].n}祭城：-1</span></div>` : ''}<p>城市仍归你统治，${waitT()} 回合内不可改献</p>`); }
  if (a === 'unit') { const u = S.units[+g], f = uInfo(u); return H(f.n, f.c) + (u.evo || u.cls === 'beast' ? '' : `<p>赐福牌 ${u.b.length}/5</p>`); }
  if (a === 'evo') { const e = EVO[`${g}`]; return H(e.n, e.c) + e.fx.map(l => line(l[0], l[1])).join('') + '<p>保留已有的五张赐福</p>'; }
  if (a === 'card') { const c = CARDS[g][+s], u = S.units[S.unit], why = x ? '' : whyCard(g, +s), k = evoKey(u, g), last = !why && !x && holds(u, g) === 4;
    return `<div class="ct"><img src="own/hana_${g}_${s}.png" alt=""><div>${H(c[0], `${G[g].n}赐福牌`)}${c[2].map(e => line(e[0], e.length > 2 ? `${e[1]}：+${e[2]}${e[3]}` : e[1])).join('')}${x ? '' : `<div class="fxl ${S.res[g] < price(g, +s) ? 'badt' : ''}">${res(g)}<span>${price(g, +s)}</span></div>`}${last ? (k ? `<p class="gold">第五张：蜕变为${EVO[k].n}</p>` : `<p>${CLS[u.cls]}不能蜕变为${G[g].n}部队，只留词条</p>`) : ''}${why ? `<p class="bad">${why}</p>` : ''}</div></div>`; }
  return '';
}
let tipEl = null;
function place(e) {
  const t = $('#tip'), r = $('#stage').getBoundingClientRect(), k = r.width / 1920, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k;
  t.style.left = Math.min(1910 - t.offsetWidth, x + 22) + 'px'; t.style.top = Math.min(1070 - t.offsetHeight, y + 22) + 'px';
}
document.addEventListener('mousemove', e => {
  const el = e.target.closest && e.target.closest('[data-tip]');
  if (el !== tipEl) { tipEl = el; const h = el ? tipHtml(el.dataset.tip) : ''; $('#tip').innerHTML = h; $('#tip').className = h ? 'on' : ''; }
  if (el) place(e);
});
// ---------- 动作 ----------
const queue = []; let busy = false;
const sleep = ms => new Promise(r => setTimeout(r, FAST ? 0 : ms));
let FAST = /fast/.test(location.search);
const box = el => { const r = el.getBoundingClientRect(), s = $('#stage').getBoundingClientRect(), k = s.width / 1920; return { x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k }; };
function popup(p) { queue.push(p); if (!$('#pop').className) nextPop(); }
function nextPop() {
  const p = queue.shift(), el = $('#pop');
  if (!p) { el.className = ''; el.innerHTML = ''; return; }
  el.className = 'on';
  el.innerHTML = `<div class="veil"></div><div class="win ${p.g || ''}"><div class="wt">${p.t}</div>${p.img ? `<div class="wi ${p.unit ? 'unit' : ''}"><img src="${p.img}" alt="">${p.unit ? '<i></i>' : ''}</div>` : ''}<div class="wx"><h2>${p.h}</h2>${p.sub ? `<p>${p.sub}</p>` : ''}${p.lines.map(l => line(l[0], l[1])).join('')}</div><button class="okb" data-act="ok"><img src="${V}icon_check.png" alt="确定"></button></div>`;
}
function milestones() {
  for (const g of GODS) for (const s of STEPS) if (cnt(g) >= s && !S.got[g].includes(s)) {
    S.got[g].push(s); S.log.push([g, `献满 ${s} 座：${stepName(g, s)}`]);
    if (s === 2 || s === 6) S.units.push({ n: '', evo: FIRST[g], cls: '', b: [], id: S.units.length });
    const e = EVO[FIRST[g]];
    popup({ g, t: `${G[g].n}　献满 ${s} 座`, img: s === 2 || s === 6 ? e.img : s === 4 ? `own/relic_${g}.png` : G[g].sym, unit: s === 2 || s === 6, h: s === 4 ? G[g].item[0] : s === 9 ? G[g].last[0] : e.n, sub: s === 4 ? G[g].item[1] : s === 9 ? '' : e.c, lines: stepLines(g, s) });
  }
  for (const b of BALANCE) if (bal(b.need) && !S.bal.includes(b.need)) { S.bal.push(b.need); popup({ t: '四神同席', h: b.t, img: V + 'chaos_gifts/ritual_mid.png', sub: `四神各有 ${b.need} 座祭城`, lines: b.fx }); }
}
async function rite(g) {
  const c = selC(); if (busy || whyRite(g)) return; busy = true;
  const add = gain(c), old = c.god; S.gold -= gold(c); S.res[g] += add; c.god = g; c.paid = true; c.cd = waitT(); S.log.push([g, `${c.n}${old ? '改献' : '献给'}${old ? '给' : ''}${G[g].n}`]);
  const f = document.createElement('div'); f.className = `burst ${g}`; f.style.left = c.x + 'px'; f.style.top = c.y + 'px'; $('#fx').append(f);
  await sleep(420); draw();
  const st = $(`.stain[data-id="${c.id}"]`), fl = $(`.city[data-v="${c.id}"] .flag`); st && st.classList.add('grow'); fl && fl.classList.add('drop'); $(`.seat.${g} .num`).classList.add('bump');
  await sleep(900); f.remove(); busy = false; milestones(); draw();
}
async function addCard(g, i) {
  const u = S.units[S.unit]; if (busy || whyCard(g, i)) return; busy = true;
  const k = u.b.length, from = box($(`[data-tip="card:${g}:${i}"]`)), to = box($(`.slot[data-k="${k}"]`));
  S.res[g] -= price(g, i); u.b.push([g, i]);
  const im = new Image(); im.src = `own/hana_${g}_${i}.png`; im.className = 'fly'; Object.assign(im.style, { left: from.x + 'px', top: from.y + 'px', width: from.w + 'px', height: from.h + 'px' }); $('#fx').append(im); im.offsetWidth;
  Object.assign(im.style, { left: to.x + 'px', top: to.y + 'px', width: to.w + 'px', height: to.h + 'px' });
  await sleep(480); draw(); im.remove();
  const key = evoKey(u, g);
  if (u.b.length === 5 && holds(u, g) === 5 && key) await evolve(u, g, key);
  busy = false; draw();
}
async function evolve(u, g, key) {
  const big = box($('.big')), sl = $$('.slot img');
  const f = document.createElement('div'); f.className = `burst big ${g}`; f.style.left = big.x + big.w / 2 + 'px'; f.style.top = big.y + big.h / 2 + 'px'; $('#fx').append(f);
  sl.forEach((im, i) => { const b = box(im), c = im.cloneNode(); c.className = 'fly slow'; Object.assign(c.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' }); im.style.opacity = 0; $('#fx').append(c); c.offsetWidth; setTimeout(() => Object.assign(c.style, { left: big.x + big.w / 2 - 20 + 'px', top: big.y + big.h / 2 - 32 + 'px', width: '40px', height: '64px', opacity: 0 }), i * 90); });
  $('.big').classList.add('white'); await sleep(1250);
  const was = u.n; u.evo = key; S.log.push([g, `${was}蜕变为${EVO[key].n}`]); draw(); $('.big').classList.add('reveal');
  await sleep(700); $('#fx').innerHTML = '';
  popup({ g, t: '蜕变', img: EVO[key].img, unit: true, h: EVO[key].n, sub: `${was}　→　${EVO[key].c}`, lines: [...EVO[key].fx, ['chaos_gifts', `保留${G[g].n}五张赐福`]] });
}
const ACT = {
  tab: v => { location.hash = v; }, hud: () => { location.hash = 'hud'; }, open: () => { location.hash = lastPage; },
  city: v => { S.sel = v; draw(); }, rite, unit: v => { S.unit = +v; draw(); },
  card: v => { const [g, i] = v.split(':'); return addCard(g, +i); }, ok: () => { nextPop(); draw(); },
  turn: () => { S.turn++; S.gold += S.inc; GODS.forEach(g => { S.res[g] += yieldOf(g); }); S.cities.forEach(c => { if (c.cd) c.cd--; }); draw(); },
  lose: () => { const c = S.cities.find(q => q.id === S.sel && mine(q) && q.god) || S.cities.filter(q => mine(q) && q.god).pop(); if (c) { c.own = '白川秀澄'; S.sel = c.id; S.log.push([c.god, `${c.n}失守`]); draw(); } },
  retake: () => { const c = S.cities.find(q => !mine(q) && q.god); if (c) { c.own = 'me'; S.sel = c.id; S.log.push([c.god, `收复${c.n}`]); milestones(); draw(); } },
  rich: () => { GODS.forEach(g => { S.res[g] += 100; }); draw(); }, reset: () => { fresh(); queue.length = 0; $('#pop').className = ''; $('#pop').innerHTML = ''; draw(); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; if (busy && !/^(ok)$/.test(b.dataset.act)) return; if (b.classList.contains('off')) return; tipEl = null; $('#tip').className = ''; ACT[b.dataset.act](b.dataset.v); });
function route() {
  const h = location.hash.slice(1); view = ['tenka', 'upgrade', 'hud'].includes(h.split('-')[0]) ? h.split('-')[0] : 'tenka';
  if (view !== 'hud') lastPage = view; draw();
}
function fit() {
  const w = innerWidth, h = innerHeight, k = Math.min(w / 1920, (h >= w * 9 / 16 - 1 ? h : h - 46) / 1080);
  $('#stage').style.transform = `scale(${k})`; $('#wrap').style.width = 1920 * k + 'px'; $('#wrap').style.height = 1080 * k + 'px';
}
addEventListener('resize', fit); addEventListener('hashchange', route);
fresh(); fit(); route();
// 截图用直达：#tenka-sel 选中深森；#upgrade-evolve 直接演示蜕变
if (/^#tenka-sel/.test(location.hash)) { S.sel = '4_1'; draw(); }
if (/^#upgrade-evolve/.test(location.hash)) { FAST = true; $("#pop").parentNode.parentNode.classList.add("fast"); addCard("kho", 4); }
