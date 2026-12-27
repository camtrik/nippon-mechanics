// 四神旗帐：状态、计算、绘制
const $ = s => document.querySelector(s), el = id => document.getElementById(id);
const S = { turn: 12, gold: 7347, res: { kho: 34, tze: 26, nur: 12, sla: 0 }, done: 0, city: null, god: null,
  unit: 0, pool: 'kho', gift: null, pull: null, claimed: { kho: [], tze: [], nur: [], sla: [], all: [] }, log: [] };
CITIES.forEach(c => { if (c.k in SETOWN) { c.own = 1; c.god = SETOWN[c.k]; c.given = c.god ? 1 : 0; } });

const count = g => CITIES.filter(c => c.own && c.god === g).length;
const low = () => Math.min(...GODS.map(count));
const has = (who, at) => S.claimed[who].includes(at);
const slots = () => 1 + (has('all', 1) ? 1 : 0);
const turnRes = c => c.lv * CITY.turn + (has('nur', 6) ? 1 : 0);
const nowRes = c => c.given ? 0 : Math.round(c.lv * CITY.now * (has('tze', 6) ? 1.5 : 1));
const income = g => CITIES.filter(c => c.own && c.god === g).reduce((s, c) => s + turnRes(c), 0);
const price = u => Math.round(PRICE[u.f.length] * (has('all', 2) ? 0.8 : 1));
const elites = g => UNITS.filter(u => u.god === g).length;
const mainGod = u => { const m = GODS.map(g => [u.f.filter(f => f[0] === g).length, g]).sort((a, b) => b[0] - a[0])[0]; return m[0] ? { g: m[1], n: m[0] } : null; };
const cardOf = u => u.god ? `own/${G[u.god].unit.card}.png` : CARD(u.c);
const nameOf = u => u.god ? G[u.god].unit.n : u.n;
const catOf = u => u.god ? G[u.god].unit.cat : u.cat;

// 不能做的原因；null = 可以
function whyNoRite(c = S.city, g = S.god) {
  if (!c) return '先在屏风上选一座自己的城';
  if (!c.own) return '这座城不在你手里';
  if (c.god) return `已献给${G[c.god].n}，一城只献一神`;
  if (S.done >= slots()) return '本回合的献城次数已用完';
  if (S.gold < c.lv * CITY.gold) return `金币不足，还差 ${c.lv * CITY.gold - S.gold}`;
  if (!g) return '再点一面神旗，选献给谁';
  return null;
}
function whyNoGift(u, g, i) {
  if (u.god) return '已经蜕变，不再插旗';
  if (u.f.some(f => f[0] === g && f[1] === i)) return '这面旗已在背上';
  if (u.f.length >= 5) return '五个旗座已插满';
  const foe = G[g].foe;
  if (!has('all', 4) && u.f.some(f => f[0] === foe)) return `已有${G[foe].n}赐福，与${G[g].n}互斥`;
  const p = price(u);
  if (S.res[g] < p) return `${G[g].res}不足，还差 ${p - S.res[g]}`;
  return null;
}
function whyNoEvolve(u) {
  const m = mainGod(u);
  if (!m || m.n < 5) return '要同一位神的 5 面旗';
  if (elites(m.g) >= count(m.g)) return `${G[m.g].unit.n}容量已满（${elites(m.g)}/${count(m.g)}），再献 1 城给${G[m.g].n}`;
  return null;
}

// ── 操作 ──
function note(icon, a, b) { S.log.unshift({ icon, a, b, t: S.turn }); S.log = S.log.slice(0, 6); }
function claim(silent) {
  GODS.forEach(g => G[g].ms.forEach(m => {
    if (count(g) < m.at || has(g, m.at)) return;
    S.claimed[g].push(m.at);
    if (m.kind === 'unit' && !(silent && g === 'kho')) UNITS.push({ a: 0, n: '', c: '', god: g, cat: '', f: [] });
    if (!silent) { popups.push({ type: 'ms', g, m }); note(V + `auth_${G[g].long}_icon.png`, `${G[g].n}里程碑`, m.t); }
  }));
  JOINT.forEach(m => {
    if (low() < m.at || has('all', m.at)) return;
    S.claimed.all.push(m.at);
    if (!silent) { popups.push({ type: 'joint', m }); note(V + 'auth_undivided_icon.png', '四神同席', m.t); }
  });
}
const popups = [];
function rite() {
  const c = S.city, g = S.god;
  if (whyNoRite()) return;
  S.gold -= c.lv * CITY.gold; S.res[g] += nowRes(c); c.god = g; c.given = 1; c.fresh = 1; S.done++;
  note(V + `auth_${G[g].long}_icon.png`, '献城', `${c.n}归${G[g].n}`);
  claim(); draw(); delete c.fresh; setTimeout(nextPop, popups.length ? 900 : 0);
}
function plant() {
  const u = UNITS[S.unit];
  if (S.pull !== null) { u.f.splice(S.pull, 1); S.pull = null; return draw(); }
  const m = mainGod(u);
  if (u.f.length === 5 && !whyNoEvolve(u)) return evolve();
  if (!S.gift || whyNoGift(u, ...S.gift)) return;
  S.res[S.gift[0]] -= price(u); u.f.push(S.gift); u.fresh = 1; S.gift = null; draw(); delete u.fresh;
}
function evolve() {
  const u = UNITS[S.unit], g = mainGod(u).g; u.from = { n: u.n, c: u.c }; u.god = g; S.gift = null;
  note(V + `auth_${G[g].long}_icon.png`, '部队蜕变', G[g].unit.n);
  popups.push({ type: 'evo', g, u }); draw(); nextPop();
}
function turn() { S.turn++; S.done = 0; GODS.forEach(g => S.res[g] += income(g)); S.gold += 1313; draw(); }
function take() { const c = CITIES.find(c => c.lost) || NEXT.map(k => CITIES.find(c => c.k === k)).find(c => !c.own) || CITIES.find(c => !c.own); if (!c) return; c.own = 1; c.lost = 0; S.city = c; claim(); note(V + 'icon_treasury.png', '攻占', c.n); draw(); nextPop(); }
function lose() { const c = [...CITIES].reverse().find(c => c.own && c.god) || CITIES.find(c => c.own); if (!c) return; c.own = 0; c.lost = 1; if (S.city === c) S.city = null; note(V + 'icon_treasury.png', '失守', c.n); draw(); }

// ── 绘制 ──
const eff = (ic, t, cls = '') => `<p class="ef ${cls}"><img src="${ic.includes('/') ? ic : EF + ic + '.png'}" alt=""><span>${t}</span></p>`;
const soul = g => `<img class="soul" src="${V}icon_soul_hybrid_${G[g].long}.png" alt="">`;
const card = (src, hi, cls = '') => `<div class="cd ${hi ? 'hi' : ''} ${cls}"><img class="c" src="${src}" alt=""><div class="fr"></div></div>`;
const node = (who, i, on) => `${V}chaos_gifts/${on ? `ritual_gift_${who}_rank_${i}` : `ritual_empty_slot_${who}`}.png`;

function drawRes() {
  el('res').innerHTML = GODS.map(g => `<div class="pill" data-tip="res:${g}">${soul(g)}<b>${S.res[g]}</b><i>(+${income(g)})</i></div>`).join('');
  el('purse').innerHTML = `<div class="pill gold"><img class="soul" src="${V}icon_treasury.png" alt=""><b>${S.gold}</b></div><div class="pill turn"><img class="soul hg" src="${V}icon_hourglass.png" alt=""><b>第 ${S.turn} 回合</b></div>`;
}
function drawMap() {
  el('map').innerHTML = CITIES.map((c, i) => {
    const st = c.own ? (c.god || 'no') : 'no';
    return `<button class="city ${c.cap ? 'cap' : 'town'} ${c.own ? 'own' : 'far'} ${S.city === c ? 'sel' : ''} ${c.fresh ? 'fresh' : ''}" style="left:${c.x}%;top:${c.y}%" data-city="${i}" data-tip="city:${i}">
      <img class="ring" src="${V}building_frame_selected_circular.png" alt=""><img class="keep" src="own/${c.cap ? 'castle' : 'town'}_${st}.png" alt="">${c.own && c.god ? `<img class="flag" src="own/sashi_${c.god}.png" alt="">` : ''}
      <span>${c.n}</span></button>`;
  }).join('');
}
function drawBanners() {
  el('banners').innerHTML = GODS.map((g, i) => {
    const d = G[g], n = count(g), pv = S.god === g && !whyNoRite();
    const seg = [0, ...d.ms.map(m => m.at)]; let k = 0; while (k < 4 && n >= seg[k + 1]) k++;
    const fill = k >= 4 ? 1 : (k + (n - seg[k]) / (seg[k + 1] - seg[k])) / 4;
    return `<button class="banner b${i} ${S.god === g ? 'sel' : S.god ? 'dim' : ''}" data-god="${g}" data-tip="god:${g}">
      <img class="cloth" src="own/banner_${g}.png" alt=""><img class="sig" src="vanilla/ui/skins/warhammer3/great_game_ritual_anim/${g}_fin.png" alt="">
      <div class="bt"><h3>${d.n}</h3><div class="num">${n}${pv ? `<em>+1</em>` : ''}</div>
      ${d.per.map(p => eff(p[0], `${p[1]}：+${p[2] * n}%`, n ? '' : 'off')).join('')}</div>
      <div class="lad"><div class="rail"><img src="own/bar_back.png" alt=""><div style="width:${fill * 100}%"><img src="${V}chaos_gifts/souls_bar_fill_${d.long}.png" alt=""></div></div>
      ${d.ms.map((m, j) => { const on = has(g, m.at); return `<div class="ms ${on ? 'on' : ''} ${pv && n + 1 === m.at && !on ? 'hit' : ''}" data-tip="ms:${g}:${j}"><img src="${node(d.long, [1, 2, 3, 5][j], on)}" alt=""><b>${m.at}</b><span>${m.t.replace('：', '<br>')}</span></div>`; }).join('')}</div>
    </button>`;
  }).join('');
}
function drawAltar() {
  const c = S.city, g = S.god, why = whyNoRite(), a = el('altar');
  if (!c) { a.innerHTML = `<p class="ask">在屏风上选一座城，再点一面神旗。</p>`; return; }
  const cost = c.lv * CITY.gold, free = !c.god;
  const show = free ? g : c.god;
  a.innerHTML = `<div class="who"><img class="keep" src="own/${c.cap ? 'castle' : 'town'}_${c.god || 'no'}.png" alt="">${show ? `<img class="flag ${free ? 'ghost' : ''}" src="own/sashi_${show}.png" alt="">` : ''}</div>
    <div class="hd"><h2>${c.n}</h2><p>${c.cap ? '行省首府' : '小型聚落'} · ${c.lv} 级${c.god ? ` · 归${G[c.god].n}` : ''}</p></div>
    <div class="cols">${show ? `
      <div>${free ? eff(V + `icon_soul_hybrid_${G[show].long}.png`, c.given ? '本城已领过献祭赏赐' : `立刻获得${G[show].res}：+${nowRes(c)}`, c.given ? 'off' : '') : ''}
        ${eff(V + `icon_soul_hybrid_${G[show].long}.png`, `每回合${G[show].res}：+${turnRes(c)}`)}
        ${eff('unit_capacity', `${G[show].unit.n}容量：+1`)}</div>
      <div>${eff('income', `本城收入：-${CITY.income}%`, 'bad')}${eff('public_order_outraged', `公共秩序：-${CITY.order}`, 'bad')}${eff('corruption_' + G[show].long, `${G[show].n}腐蚀：+${CITY.corr}`, 'bad')}</div>`
      : `<p class="ask in">点左右任一面神旗，看这座城能换来什么。</p>`}</div>
    ${free ? `<div class="buy" data-tip="rite"><button class="btn" data-act="rite" ${why ? 'disabled' : ''}>献祭</button><div class="pill tag ${S.gold < cost ? 'no' : ''}"><img class="soul" src="${V}icon_treasury.png" alt=""><b>${cost}</b></div></div>` : ''}
    <div class="left" data-tip="slots"><img src="${V}icon_hourglass.png" alt="">本回合可献城：${Math.max(0, slots() - S.done)}</div>`;
}
function drawJoint() {
  const n = low();
  el('joint').innerHTML = `<div class="ratio">${GODS.map(g => `<b class="${g}">${count(g)}</b>`).join('<i>:</i>')}</div><h4>四神同席</h4>
    <div class="jn">${JOINT.map((m, j) => { const on = has('all', m.at); return `<div class="ms ${on ? 'on' : ''}" data-tip="joint:${j}"><img src="${node('undivided', [1, 3, 5][j], on)}" alt=""><b>各 ${m.at}</b><span>${m.t.replace('：', '<br>')}</span></div>`; }).join('')}</div>`;
}
function drawRoster() {
  el('roster').innerHTML = `<h2>麾下部队</h2>` + ARMIES.map((a, ai) => `<h4>${a}</h4><div class="cards">${UNITS.map((u, i) => u.a !== ai ? '' : `
    <button class="uc ${i === S.unit ? 'sel' : ''}" data-unit="${i}" data-tip="unit:${i}">${card(cardOf(u), i === S.unit)}
    <div class="pips">${u.god ? `<img class="big" src="${V}auth_${G[u.god].long}_icon.png" alt="">` : u.f.map(f => `<img src="${V}auth_${G[f[0]].long}_icon.png" alt="">`).join('')}</div></button>`).join('')}</div>`).join('');
}
function drawRack() {
  const u = UNITS[S.unit], m = mainGod(u), full = u.f.length === 5, why = full ? whyNoEvolve(u) : null, r = el('rack');
  const g = u.god || (m && m.g);
  const next = !u.god && !full && S.gift && !whyNoGift(u, ...S.gift) ? u.f.length : -1;
  // 从中间往两边插
  const pos = [2, 1, 3, 0, 4];
  let btn;
  if (u.god) btn = '';
  else if (S.pull !== null) btn = `<button class="btn" data-act="plant">拔下此旗</button>`;
  else if (full) btn = `<button class="btn go" data-act="plant" ${why ? 'disabled' : ''}>蜕变</button>`;
  else { const w = S.gift ? whyNoGift(u, ...S.gift) : 1; const pg = S.gift ? S.gift[0] : S.pool; btn = `<button class="btn" data-act="plant" ${w ? 'disabled' : ''}>插旗</button><div class="pill tag ${S.res[pg] < price(u) ? 'no' : ''}">${soul(pg)}<b>${price(u)}</b></div>`; }
  r.innerHTML = `<div class="poles">${[0, 1, 2, 3, 4].map(i => { const f = u.f[i] || (i === next ? S.gift : null), gh = !u.f[i] && i === next;
      return `<button class="pole s${pos[i]} ${f ? '' : 'empty'} ${gh ? 'ghost' : ''} ${u.fresh && i === u.f.length - 1 ? 'fresh' : ''} ${S.pull === i ? 'sel' : ''}" ${u.f[i] && !u.god ? `data-pull="${i}"` : ''} data-tip="slot:${i}"><img class="p" src="own/${f ? 'sashi_' + f[0] : 'pole'}.png" alt="">${f ? `<img class="ic" src="${AB + G[f[0]].gifts[f[1]][1]}.png" alt="">` : ''}</button>`; }).join('')}</div>
    ${card(cardOf(u), u.god || full && !why, 'big')}
    <div class="plate"><b>${nameOf(u)}</b></div>
    <div class="have">${u.god ? G[u.god].unit.traits.map(t => eff(t[0], t[1], 'gold')).join('') : ''}${u.f.map(f => eff(G[f[0]].gifts[f[1]][2], G[f[0]].gifts[f[1]][3])).join('') || (u.god ? '' : '<p class="none">背上还没有旗</p>')}</div>
    <div class="buy" data-tip="plant">${btn}</div>
    ${u.god ? '' : `<div class="goal" data-tip="goal">${full ? (why ? `<span class="no">${why}</span>` : `<span class="ok">五旗同神，可以蜕变为${G[m.g].unit.n}</span>`) : m ? `${G[m.g].n} ${m.n}/5　集齐蜕变为${G[m.g].unit.n}${u.f.length > m.n ? '<span class="no">　已混插，无法蜕变</span>' : ''}` : '集齐同一位神的 5 面旗，蜕变为专属部队'}</div>`}`;
}
function drawPool() {
  const g = S.pool, d = G[g], u = UNITS[S.unit];
  el('pool').innerHTML = `<h2>赐福旗</h2><div class="gt">${GODS.map(k => { const foe = !u.god && !has('all', 4) && u.f.some(f => f[0] === G[k].foe);
      return `<button class="${k === g ? 'sel' : ''} ${foe ? 'foe' : ''}" data-pool="${k}" data-tip="pool:${k}"><img class="k" src="${V}button_round_large_${k === g ? 'selected' : foe ? 'inactive' : 'active'}.png" alt=""><img class="g" src="${V}chaos_gifts/icon_chaos_gifts_${G[k].long}.png" alt=""><span>${G[k].n}</span></button>`; }).join('')}</div>
    <div class="gl" style="--w:url(${V}warband_upgrades/background_images_${d.long}.png)">${d.gifts.map((f, i) => { const w = whyNoGift(u, g, i), own = u.f.some(x => x[0] === g && x[1] === i), sel = S.gift && S.gift[0] === g && S.gift[1] === i;
      return `<button class="gift ${sel ? 'sel' : ''} ${own ? 'own' : w ? 'lock' : ''}" data-gift="${i}" data-tip="gift:${i}"><i class="ico"><img src="${AB + f[1]}.png" alt=""><img class="rim" src="${V}building_frame${sel ? '_selected' : ''}_circular.png" alt=""></i><b>${f[0]}</b>${eff(f[2], f[3])}${own ? `<img class="ck" src="${V}icon_check_green_22px.png" alt="">` : u.god || u.f.length > 4 ? '' : `<div class="pill tag ${S.res[g] < price(u) ? 'no' : ''}">${soul(g)}<b>${price(u)}</b></div>`}</button>`; }).join('')}</div>
    <div class="ev">${card(`own/${d.unit.card}.png`, 0, 'mini')}<h3>${d.unit.n}</h3><p class="sub">五旗同神即可蜕变</p>${d.unit.traits.map(t => eff(t[0], t[1])).join('')}${eff('unit_capacity', `容量：${elites(g)}/${count(g)}`, elites(g) >= count(g) ? 'bad' : 'plain')}</div>`;
}
function drawHud() {
  const cell = g => `<div class="ct ${g}" data-tip="god:${g}"><img class="r" src="${V}auth_counter_frame_${G[g].cf}.png" alt=""><img class="s" src="${V}auth_${G[g].long}_icon.png" alt=""><b>${count(g)}</b></div>`;
  el('counter').innerHTML = `<div class="barbg"></div>${cell('kho')}<i class="c1">:</i>${cell('tze')}<button data-go="tenka" data-tip="open"><img class="k" src="${V}button_round_large_active.png" alt=""><img class="g" src="${V}chaos_gifts/icon_chaos_gifts_undivided.png" alt=""></button>${cell('nur')}<i class="c2">:</i>${cell('sla')}`;
  el('coin').innerHTML = `<b>${S.gold}</b> (<i>+1313</i>)`;
  el('log').innerHTML = `<h3>事件信息</h3><h3>升级</h3><h3>世界事件</h3>` + S.log.map(e => `<div class="en"><img src="${e.icon}" alt=""><b>${e.a}</b><span>${e.b}</span></div>`).join('');
}
function draw() { drawRes(); drawMap(); drawBanners(); drawAltar(); drawJoint(); drawRoster(); drawRack(); drawPool(); drawHud(); hideTip(); }

// ── 弹窗 ──
function nextPop() {
  const p = popups.shift(), o = el('pop'); if (!p) { o.className = ''; o.innerHTML = ''; return; }
  const ok = `<button class="round" data-act="ok"><img src="${V}button_round_medium_active.png" alt=""><img src="${V}icon_check.png" alt=""></button>`;
  if (p.type === 'evo') {
    const d = G[p.g].unit;
    o.className = 'on evo e-' + p.g; o.innerHTML = `<div class="box"><img class="art" src="own/evo_${p.g}.jpg" alt=""><div class="cap"><b>部队蜕变</b></div>
      <div class="from">${card(CARD(p.u.from.c), 0, 'mini old')}<img class="ar" src="${V}dlc23_tower_of_zharr/effect_entry_arrow.png" alt="">${card(`own/${d.card}.png`, 1, 'mini')}</div>
      <div class="tx"><h2>${d.n}</h2><p class="fl">${d.line}</p>${d.traits.map(t => eff(t[0], t[1])).join('')}${eff('item_ability', '保留 5 面赐福旗与经验等级')}</div>${ok}</div>`;
  } else {
    const m = p.m, joint = p.type === 'joint', who = joint ? 'undivided' : G[p.g].long;
    const img = m.kind === 'unit' ? card(`own/${G[p.g].unit.card}.png`, 1, 'mini') : `<img class="coin" src="${m.img || node(who, joint ? { 1: 1, 2: 3, 4: 5 }[m.at] : { 6: 3, 9: 5 }[m.at] || 2, true)}" alt="">`;
    o.className = 'on mile'; o.innerHTML = `<div class="box" style="--w:url(${V}warband_upgrades/background_images_${who}.png)"><div class="cap"><b>${joint ? '四神同席' : G[p.g].n + '的回礼'}</b></div>${img}<h2>${m.t}</h2>${m.d.map(t => eff('general_ability', t)).join('')}${ok}</div>`;
  }
}

// ── 悬停提示 ──
const TIP = {
  back: () => ['返回战役地图'], open: () => ['四神旗帐', '点击打开'],
  res: g => [G[g].res, `祭城每回合产出：+${income(g)}`, `用来给部队插${G[g].n}的赐福旗`],
  city: i => { const c = CITIES[i]; return [c.n, `${c.cap ? '行省首府' : '小型聚落'} · ${c.lv} 级`, c.own ? (c.god ? `归${G[c.god].n}，每回合${G[c.god].res} +${turnRes(c)}` : '尚未献祭') : c.god ? `!已失守，夺回后仍归${G[c.god].n}` : '!不在你手里']; },
  god: g => [`${G[g].n}：${count(g)} 座祭城`, ...G[g].per.map(p => `每座祭城，全派系${p[1]}：+${p[2]}%`), `每座祭城，${G[g].unit.n}容量：+1`, '!失去祭城，计数随之回落；已领的里程碑不收回'],
  ms: (g, j) => { const m = G[g].ms[j]; return [m.t, ...m.d, has(g, m.at) ? '已领取' : `!需要${G[g].n}祭城：${count(g)}/${m.at}`]; },
  joint: j => { const m = JOINT[j]; return [m.t, ...m.d, has('all', m.at) ? '已领取' : `!需要四神各有 ${m.at} 座祭城（现在最少 ${low()}）`]; },
  slots: () => ['献城次数', `每回合可献：${slots()}`, has('all', 1) ? '四神同席已加 1 次' : '四神各有 1 座祭城时 +1'],
  rite: () => { const w = whyNoRite(); return ['献祭', w ? '!' + w : `${S.city.n}归${G[S.god].n}，此后不可改献`]; },
  unit: i => { const u = UNITS[i]; return [nameOf(u), catOf(u), u.god ? '已蜕变' : `赐福旗：${u.f.length}/5`]; },
  slot: i => { const u = UNITS[S.unit], f = u.f[i]; if (!f) return ['空旗座', `第 ${i + 1} 面旗消耗：${Math.round(PRICE[i] * (has('all', 2) ? 0.8 : 1))}`]; const x = G[f[0]].gifts[f[1]]; return [`${G[f[0]].n} · ${x[0]}`, x[3], u.god ? '已融入血肉' : '点击可拔下，不返还资源']; },
  pool: g => { const u = UNITS[S.unit], foe = G[g].foe; return [G[g].n, `持有${G[g].res}：${S.res[g]}`, has('all', 4) ? '四神同席：宿敌可以同插' : `!与${G[foe].n}互斥${u.f.some(f => f[0] === foe) ? '，这支部队已有其旗' : ''}`]; },
  gift: i => { const u = UNITS[S.unit], x = G[S.pool].gifts[i], w = whyNoGift(u, S.pool, i); return [x[0], x[3], w ? '!' + w : `消耗${G[S.pool].res}：${price(u)}`]; },
  plant: () => { const u = UNITS[S.unit]; if (u.god) return ['已蜕变']; if (S.pull !== null) return ['拔下此旗', '!不返还资源']; if (u.f.length === 5) { const w = whyNoEvolve(u); return ['蜕变', w ? '!' + w : '换成专属部队，不可逆转']; } if (!S.gift) return ['插旗', '!先在右侧选一面赐福旗']; const w = whyNoGift(u, ...S.gift); return ['插旗', w ? '!' + w : `消耗${G[S.gift[0]].res}：${price(u)}`]; },
  goal: () => ['蜕变', '任何兵种都能蜕变', '容量等于该神的祭城数', '混插两神满 5 面，只保留赐福，不蜕变']
};
function hideTip() { el('tip').className = ''; }
function showTip(e) {
  const t = e.target.closest && e.target.closest('[data-tip]'); if (!t) return hideTip();
  const [k, ...a] = t.dataset.tip.split(':'), L = TIP[k](...a), o = el('tip');
  o.innerHTML = `<h5>${L[0]}</h5>` + L.slice(1).map(x => x[0] === '!' ? `<p class="no">${x.slice(1)}</p>` : `<p>${x}</p>`).join('');
  o.className = 'on'; const s = scale, r = t.getBoundingClientRect(), b = el('stage').getBoundingClientRect(), w = o.offsetWidth, h = o.offsetHeight;
  let x = (r.right - b.left) / s + 10, y = (r.top - b.top) / s; if (x + w > 1910) x = (r.left - b.left) / s - w - 10; if (y + h > 1070) y = 1070 - h; o.style.left = Math.max(6, x) + 'px'; o.style.top = Math.max(6, y) + 'px';
}
let scale = 1;
function fit() { scale = Math.min(innerWidth / 1920, innerHeight / 1080); el('stage').style.transform = `translate(${(innerWidth - 1920 * scale) / 2}px,${(innerHeight - 1080 * scale) / 2}px) scale(${scale})`; }
function go(p) { document.body.className = p; S.gift = null; S.pull = null; document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('sel', b.dataset.go === p)); draw(); }
const ACT = { rite, plant, turn, take, lose, ok: nextPop };
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let t;
  if ((t = q('[data-act]'))) { if (!t.disabled) ACT[t.dataset.act](); }
  else if ((t = q('[data-go]'))) location.hash = t.dataset.go;
  else if ((t = q('[data-city]'))) { S.city = CITIES[t.dataset.city]; draw(); }
  else if ((t = q('[data-god]'))) { S.god = S.god === t.dataset.god ? null : t.dataset.god; draw(); }
  else if ((t = q('[data-unit]'))) { S.unit = +t.dataset.unit; S.gift = S.pull = null; const u = UNITS[S.unit], m = mainGod(u); S.pool = u.god || (m ? m.g : S.pool); draw(); }
  else if ((t = q('[data-pool]'))) { S.pool = t.dataset.pool; S.gift = null; S.pull = null; draw(); }
  else if ((t = q('[data-gift]'))) { const i = +t.dataset.gift; S.pull = null; S.gift = whyNoGift(UNITS[S.unit], S.pool, i) ? null : [S.pool, i]; draw(); }
  else if ((t = q('[data-pull]'))) { S.gift = null; const i = +t.dataset.pull; S.pull = S.pull === i ? null : i; draw(); }
});
document.addEventListener('mouseover', showTip);
addEventListener('resize', fit); addEventListener('hashchange', route);
function route() {
  const h = location.hash.slice(1) || 'tenka', p = h === 'evolve' ? 'upgrade' : ['tenka', 'upgrade', 'hud'].includes(h) ? h : 'tenka';
  go(p);
  if (p === 'tenka' && !S.city) { S.city = CITIES.find(c => c.k === '6_2'); S.god = 'nur'; draw(); }
  if (h === 'upgrade') { S.gift = [S.pool, 3]; if (whyNoGift(UNITS[S.unit], ...S.gift)) S.gift = null; draw(); }
  if (h === 'milestone') rite();
  if (h === 'evolve') { S.gift = ['kho', 3]; plant(); plant(); }
}
claim(true); note(V + 'auth_nurgle_icon.png', '献城', '风挂归纳垢'); note(V + 'auth_khorne_icon.png', '恐虐里程碑', '招募：血狩武士'); note(V + 'auth_khorne_icon.png', '献城', '丸上归恐虐');
fit(); route();
