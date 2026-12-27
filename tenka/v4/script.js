const $ = (q, r = document) => r.querySelector(q), V = 'vanilla/ui/skins/default/', FX = 'vanilla/fx/';
const img = (src, cls = '') => `<img src="${src}" class="${cls}" alt="" draggable="false">`;
const godIcon = (g, c = '') => img(`${V}chaos_gifts/icon_chaos_gifts_${GODS[g].key}.png`, 'gi ' + c);
const chip = (g, c = '') => img(`own/chip_${g}.png`, 'chip ' + c);
const fxl = (i, t, c = 'up') => `<div class="fx ${c}">${img(FX + i + '.png')}<span>${t}</span></div>`;
const SHOT = location.hash.slice(1);
let S, view = 'tenka', busy = false;

function fresh() {
  const s = { turn: 24, gold: 9400, income: 1850, chips: { kho: 64, tze: 38, nur: 0, sla: 22 }, sel: 'ukiyo', pick: null, unit: 0, card: null, claimed: {}, conquest: CONQUEST.slice(), uid: 0,
    log: [{ g: 'sla', a: '献城礼成！', b: '海門归于色孽' }, { g: 'tze', a: '献城礼成！', b: '月落之塔归于奸奇' }, { g: 'kho', a: '献城礼成！', b: '鉄守归于恐虐' }, { g: 'kho', a: '恐虐：2城', b: '立即招募：赤怒武者' }],
    cities: CITIES.map(([id, name, kind, god]) => ({ id, name, kind, god, paid: !!god })), army: [] };
  s.army = ARMY.map(([u, c]) => ({ id: s.uid++, u, cards: c.slice() }));
  s.claimed.kho2 = true;
  return s;
}
// ---- 规则 ----
const held = g => S.cities.filter(c => c.god === g).length;
const counts = () => Object.fromEntries(ORDER.map(g => [g, held(g)]));
const low = () => Math.min(...ORDER.map(held));
const together = n => low() >= n;
const have = id => !!S.claimed[id];
const ritualGold = () => have('tze6') ? RITUAL_GOLD / 2 : RITUAL_GOLD;
function offer(c, g) {
  const k = KIND[c.kind], like = k.like === g, n = counts(), top = Math.max(...Object.values(n));
  const base = k.now, love = like ? 15 : 0, trail = Math.min(15, 5 * (top - n[g]));
  return { base, love, trail, now: c.paid ? 0 : base + love + trail, turn: k.turn + (like ? 2 : 0) };
}
const income = g => S.cities.filter(c => c.god === g).reduce((a, c) => a + offer(c, g).turn, 0) + (together(1) ? 3 : 0);
const cap = held, used = g => S.army.filter(a => UNITS[a.u].god === g).length;
const price = a => Math.round(PRICE[Math.min(4, a.cards.length)] * (together(2) ? .8 : 1));
const cardOf = id => ({ g: id.slice(0, 3), i: +id.slice(3), c: GODS[id.slice(0, 3)].cards[+id.slice(3)] });
const pure = a => { const s = new Set(a.cards.map(x => x.slice(0, 3))); return s.size === 1 ? [...s][0] : null; };
const turnsInto = (a, g) => g === 'sla' ? (UNITS[a.u].cav ? 'u_sla_cav' : 'u_sla_ronin') : GODS[g].unit;
const upkeep = a => UNITS[a.u].god || together(3) ? 0 : a.cards.length * UPKEEP;
function whyNotCity() {
  const c = S.cities.find(x => x.id === S.sel);
  if (!c) return '先从下方选一座城'; if (!S.pick) return '再选一位邪神';
  if (S.gold < ritualGold()) return `金币不足：还差${ritualGold() - S.gold}`; return '';
}
function whyNotCard(a, id) {
  if (!a) return '先从下方选一支部队';
  if (UNITS[a.u].god) return '已经蜕变，不能再贴牌';
  if (id) {
    const g = id.slice(0, 3), r = GODS[g].rival;
    if (a.cards.includes(id)) return '这张牌已经贴过';
    if (a.cards.length >= 5) return '已贴满5张';
    if (a.cards.some(x => x.startsWith(r))) return `已受${GODS[r].name}赐福，${GODS[g].name}拒绝同席`;
    if (S.chips[g] < price(a)) return `${GODS[g].chip}不足：还差${price(a) - S.chips[g]}`;
    if (a.cards.length === 4 && pure(a) === g && used(g) >= cap(g)) return `${UNITS[turnsInto(a, g)].name}容量已满：再献一城给${GODS[g].name}`;
    return '';
  }
  return a.cards.length >= 5 ? '已贴满5张' : '从四神手中选一张牌';
}
function recruit(u) { const g = UNITS[u].god; if (used(g) < cap(g)) { S.army.push({ id: S.uid++, u, cards: [] }); return true; } S.chips[g] += 40; return false; }
function claimMilestones(g) {
  const out = [];
  for (const m of GODS[g].ms) { const id = g + m.n; if (held(g) >= m.n && !S.claimed[id]) { S.claimed[id] = true; out.push({ g, m, ok: m.unit ? recruit(m.unit) : true }); } }
  return out;
}
function doDedicate() {
  const c = S.cities.find(x => x.id === S.sel), g = S.pick; if (whyNotCity()) return null;
  const before = low(), o = offer(c, g);
  S.gold -= ritualGold(); S.chips[g] += o.now; c.god = g; c.paid = true; S.log.push({ g, a: '献城礼成！', b: `${c.name}归于${GODS[g].name}` });
  const got = claimMilestones(g), t = TOGETHER.find(x => x.n === low() && low() > before);
  if (t) got.push({ t });
  const next = S.cities.find(x => !x.god); S.sel = next ? next.id : null; S.pick = null;
  return { got, o };
}
function doCard() {
  const a = S.army.find(x => x.id === S.unit), id = S.card; if (!id || whyNotCard(a, id)) return null;
  const g = id.slice(0, 3); S.chips[g] -= price(a); a.cards.push(id); S.card = null;
  if (a.cards.length === 5 && pure(a)) { const from = a.u; a.u = turnsInto(a, pure(a)); return { from, a }; }
  return { a };
}
function doTurn() {
  for (const g of ORDER) S.chips[g] += income(g); S.turn++; S.gold += S.income;
  if (S.conquest.length) { const [id, name, kind, paid] = S.conquest.shift(); S.cities.push({ id, name, kind, god: null, paid: !!paid }); if (!S.sel) S.sel = id; }
}
function doLose() { const l = S.cities.filter(c => c.god); const c = l[l.length - 1]; if (!c) return; S.cities.splice(S.cities.indexOf(c), 1); c.god = null; S.conquest.push([c.id, c.name, c.kind, true]); return c; }

// ---- 画面 ----
const btn = (cls, label, off, on, attr = '') => `<button class="btn ${cls}${off ? ' off' : ''}${on ? ' on' : ''}" ${attr}>${label}</button>`;
const tile = (c, cls = '') => `<div class="tile ${cls}" data-city="${c.id}" data-tip="city:${c.id}">${img(`own/tile_${c.kind}.png`)}${!c.god && KIND[c.kind].like ? img(`${V}auth_${GODS[KIND[c.kind].like].key}_icon.png`, 'mark') : ''}<b>${c.name}</b></div>`;
const cardImg = id => `own/card_${id}.png`;
const cardLabel = c => `<span class="cl"><i>${c[2]}</i><i class="v">${c[3]}</i></span>`;

function resBar() {
  $('#res').innerHTML = `<div class="holder gold" data-tip="gold">${img(V + 'icon_treasury.png')}<span>${S.gold} <em>(+${S.income})</em></span></div>`;
}
const poor = g => { const a = S.army.find(x => x.id === S.unit); return view === 'upgrade' && a && !UNITS[a.u].god && a.cards.length < 5 && S.chips[g] < price(a); };
const stock = g => `<div class="holder ${poor(g) ? 'bad' : ''}" data-tip="chip:${g}">${chip(g)}<span>${S.chips[g]} <em>(+${income(g)})</em></span></div>`;
function blockTenka(g) {
  const G = GODS[g], n = held(g), c = S.cities.find(x => x.id === S.sel), o = c && offer(c, g), L = S.cities.filter(x => x.god === g);
  const slots = Array.from({ length: 6 }, (_, i) => { const m = G.ms.find(x => x.n === i + 1), city = L[i];
    return `<div class="slot" ${m ? `data-tip="ms:${g}:${m.n}"` : ''}>${city ? tile(city, 'sm') : img('own/tile_slot.png', 'empty')}${m ? `<span class="ms ${S.claimed[g + m.n] ? 'got' : ''}">${S.claimed[g + m.n] ? img(V + 'icon_check.png') : m.unit ? img(UNITS[m.unit].img, 'uc') : img(FX + m.icon + '.png')}</span>` : ''}</div>`; }).join('');
  return `<div class="hd" data-tip="god:${g}">${godIcon(g)}<h2>${G.name}</h2><strong>${n}</strong></div>${stock(g)}
   <div class="fxs" data-tip="god:${g}">${G.per.map(p => fxl(p[0], `${p[1]}：+${p[2] * n}${p[3]}`, n ? 'up' : 'dim')).join('')}${fxl('unit_capacity', `${UNITS[G.unit].name}容量：${used(g)}/${cap(g)}`, 'plain')}</div>
   ${btn('med offer', o ? `<span>献给${G.name}</span><u></u>${chip(g)}<span>+${o.now}</span><u></u>${img(V + 'icon_hourglass.png', 'hg')}<span>+${o.turn}</span>` : `献给${G.name}`, !c, S.pick === g, `data-pick="${g}" data-tip="offer:${g}"`)}
   <div class="track">${slots}</div>${L.length > 6 ? `<span class="more">+${L.length - 6}</span>` : ''}`;
}
function blockUp(g) {
  const G = GODS[g], a = S.army.find(x => x.id === S.unit), r = a && !UNITS[a.u].god && a.cards.some(x => x.startsWith(G.rival));
  return `<div class="hd" data-tip="god:${g}">${godIcon(g)}<h2>${G.name}</h2><strong>${held(g)}</strong></div>${stock(g)}
   <div class="fan ${r ? 'shut' : ''}">${G.cards.map((c, i) => { const id = g + i, own = a && a.cards.includes(id), k = i - 2.5;
    return `<div class="card ${own ? 'gone' : ''} ${S.card === id ? 'on' : ''} ${!own && whyNotCard(a, id) ? 'no' : ''}" data-card="${id}" data-tip="card:${id}" style="left:${i * 90}px;top:${(k * k * 2.2).toFixed(1)}px"><div style="transform:rotate(${k * 2.2}deg)">${img(own ? 'own/card_slot.png' : cardImg(id))}</div>${cardLabel(c)}</div>`; }).join('')}
    ${r ? `<div class="lock">${img(V + 'dlc26_the_skull_throne/t1_plate_locked_overlay.png')}<span>${GODS[G.rival].name}在席</span></div>` : ''}</div>`;
}
function centerTenka() {
  const n = counts(), c = S.cities.find(x => x.id === S.sel), l = low(), why = whyNotCity();
  return `<div class="ratio" data-tip="ratio">${ORDER.map((g, i) => `<span class="c${i}">${img(`${V}auth_${GODS[g].key}_icon.png`)}<b>${n[g]}</b></span>`).join('')}${[0, 1, 2].map(i => `<i class="s${i}">:</i>`).join('')}</div>
   <div class="tog">${TOGETHER.map(t => `<div class="tn ${l >= t.n ? 'got' : ''}" data-tip="tog:${t.n}">${img(V + 'auth_counter_frame_und.png')}<b>${t.n}</b><span>${t.t}</span></div>`).join('')}</div>
   ${c ? `<div class="big" data-tip="city:${c.id}">${img(`own/tile_${c.kind}.png`)}</div><h3>${c.name}</h3><div class="kind">${KIND[c.kind].name}${KIND[c.kind].like ? `，${img(`${V}auth_${GODS[KIND[c.kind].like].key}_icon.png`)}${GODS[KIND[c.kind].like].name}偏好` : ''}</div>
     <div class="fxs mid">${fxl('public_order', '掌控力：-4', 'down')}${fxl('corruption_chaos', '混沌腐蚀：+3', 'down')}</div>` : '<div class="none">治下城市均已献出</div>'}
   <div class="go">${btn('large', '举行献城仪式', !!why, false, 'data-go="city" data-tip="gocity"')}<div class="cost ${S.gold < ritualGold() ? 'bad' : ''}">${img(V + 'icon_treasury.png')}<span>${ritualGold()}</span></div></div>`;
}
function centerUp() {
  const a = S.army.find(x => x.id === S.unit); if (!a) return '<div class="none">选择一支部队</div>';
  const U = UNITS[a.u], g = U.god || pure(a), pick = S.card && cardOf(S.card), after = pick && !U.god ? (a.cards.length ? (pure(a) === pick.g ? pick.g : null) : pick.g) : g;
  const tgt = !U.god && after ? UNITS[turnsInto(a, after)] : null, why = whyNotCard(a, S.card), n = a.cards.length;
  const slots = Array.from({ length: 5 }, (_, i) => { const id = a.cards[i] || (i === n && S.card);
    return `<div class="bs ${i === n && S.card ? 'pend' : ''}" ${id ? `data-tip="card:${id}"` : ''}><div>${img(id ? cardImg(id) : 'own/card_slot.png')}</div>${id ? cardLabel(cardOf(id).c) : ''}</div>`; }).join('');
  const costG = pick ? pick.g : null;
  return `<div class="pair ${U.god ? 'solo' : ''}"><div class="uc big1" data-tip="unit:${a.id}">${img(U.img)}${img(V + 'unit_card_frame_plain.png', 'fr')}</div>
    ${U.god ? '' : `<div class="arrow ${tgt ? 'lit' : ''}">${img('own/arrow.png')}<b>${after ? Math.min(5, a.cards.filter(x => x.startsWith(after)).length + (pick ? 1 : 0)) : 0}/5</b></div>
    ${n || pick ? `<div class="upk" data-tip="upk">${img(FX + 'variable_upkeep.png')}<span>+${together(3) ? 0 : (n + (pick && !why ? 1 : 0)) * UPKEEP}%</span></div>` : ''}
    <div class="uc big1 tgt ${tgt ? '' : 'void'}" data-tip="${tgt ? 'target:' + turnsInto(a, after) : 'mixed'}">${tgt ? img(tgt.img) : img('own/unit_unknown.png')}${img(V + 'unit_card_frame_plain.png', 'fr')}${tgt ? '' : img(V + 'padlock.png', 'pl')}</div>`}</div>
   <div class="names ${U.god ? 'solo' : ''}"><h3>${U.name}</h3>${U.god ? '' : `<h3 class="t">${tgt ? tgt.name : '不会蜕变'}</h3>`}</div>
   ${U.god && !n ? `<div class="fxs ufx">${U.fx.map(f => fxl(f[0], f[1])).join('')}</div>` : `<div class="slots">${slots}</div>`}
   <div class="go">${btn('large', n === 4 && pick && pure(a) === pick.g ? '献上第五张：蜕变' : '贴上赐福牌', !S.card || !!why, false, 'data-go="card" data-tip="gocard"')}${U.god || n > 4 ? '' : `<div class="cost ${pick && S.chips[pick.g] < price(a) ? 'bad' : ''}">${costG ? chip(costG) : img(FX + 'chaos_gifts.png')}<span>${price(a)}</span></div>`}</div>`;
}
function rack() {
  if (view === 'upgrade') return `<h4>久世 景隆的军团</h4><div class="row units">` + S.army.map(a => { const U = UNITS[a.u];
    return `<div class="uc rackc ${a.id === S.unit ? 'sel' : ''}" data-unit="${a.id}" data-tip="unit:${a.id}">${img(U.img)}${img(V + (a.id === S.unit ? 'unit_card_selected.png' : 'unit_card_frame_plain.png'), 'fr')}
     <div class="pips">${U.god ? img(`${V}auth_${GODS[U.god].key}_icon.png`) : a.cards.map(x => img(`${V}auth_${GODS[x.slice(0, 3)].key}_icon.png`)).join('')}</div></div>`; }).join('') + '</div>';
  const L = S.cities.filter(c => !c.god);
  return `<h4>未献之城</h4><div class="row">${L.map(c => tile(c, c.id === S.sel ? 'sel' : '')).join('')}</div>`;
}
function hud() {
  const n = counts();
  $('#hud').innerHTML = `${img('own/hud_bg.jpg', 'bg')}<div class="bar" data-tab="tenka">${img('own/hud_bar.png', 'fr')}${ORDER.map((g, i) => `<span class="c${i}" data-tip="god:${g}">${img(`${V}auth_${GODS[g].key}_icon.png`)}<b>${n[g]}</b></span>`).join('')}${[0, 1, 2].map(i => `<i class="s${i}">:</i>`).join('')}</div>
   <div class="events">${S.log.slice(-5).reverse().map(x => `<div>${godIcon(x.g)}<p><b>${x.a}</b>${x.b}</p></div>`).join('')}</div>
   <button class="round lg open" data-tab="tenka" data-tip="open"><img src="${V}chaos_gifts/icon_chaos_gifts_undivided.png" alt=""></button>
   <button class="endturn" id="endturn" data-tip="endturn"></button>${img(V + 'auth_undivided_icon.png', 'emblem')}<span class="gold">${S.gold} <em>(+${S.income})</em></span>`;
}
const HANDPOS = g => busy === g ? 'pull' : view === 'tenka' ? (S.pick === g ? 'reach' : '') : 'hold';
function render() {
  document.body.dataset.view = view;
  const a = S.army.find(x => x.id === S.unit);
  $('#blocks').innerHTML = ORDER.map(g => `<section class="god ${g} ${view} ${S.pick === g ? 'on' : ''}">${view === 'upgrade' ? blockUp(g) : blockTenka(g)}</section>`).join('');
  if (!$('#hands').children.length) $('#hands').innerHTML = ORDER.map(g => img(`own/hand_${g}.png`, 'hand ' + g)).join('');
  ORDER.forEach(g => { const r = view === 'upgrade' && a && !UNITS[a.u].god && a.cards.some(x => x.startsWith(GODS[g].rival)); $('.hand.' + g).className = `hand ${g} ${r ? 'away' : HANDPOS(g)}`; });
  $('#center').className = view; $('#center').innerHTML = view === 'upgrade' ? centerUp() : centerTenka();
  document.querySelectorAll('#tabs .btn').forEach(b => b.classList.toggle('on', b.dataset.tab === view));
  resBar(); $('#rack').innerHTML = rack(); if (view === 'hud') hud();
}
function go(v) { view = v; S.pick = S.card = null; tipOff(); render(); history.replaceState(null, '', '#' + v); }

// ---- 弹窗 ----
const box = (h, cls = '') => { $('#modal').className = 'show ' + cls; $('#modal').innerHTML = h; };
const okBtn = `<button class="round lg ok" data-close="1"><img src="${V}icon_check.png" alt=""></button>`;
let queue = [];
function nextModal() {
  const q = queue.shift(); if (!q) { $('#modal').className = ''; $('#modal').innerHTML = ''; return; }
  if (q.t) return box(`<div class="win">${img(V + 'path_to_glory/boon_background_image_undivided.png', 'boon')}<h2>四神同席：${q.t.t}</h2><div class="sep"></div><p class="s">四神皆已得${q.t.n}城</p><div class="fxs">${q.t.fx.map(f => fxl(f[0], f[1])).join('')}</div>${okBtn}</div>`);
  if (q.evo) { const { from, a } = q.evo, U = UNITS[a.u], g = U.god;
    return box(`<div class="evo ${g}">${img(`${V}path_to_glory/boon_background_image_${GODS[g].key}.png`, 'band')}${img(`own/hand_${g}.png`, 'ehand')}
      <div class="uc old">${img(UNITS[from].img)}${img(V + 'unit_card_frame_plain.png', 'fr')}</div>${img('own/arrow.png', 'ar')}
      <div class="uc new">${img(U.img)}${img(V + 'unit_card_selected.png', 'fr')}</div>
      <div class="txt"><p class="s">${UNITS[from].name}承尽${GODS[g].name}五赐</p><h2>${U.name}</h2><div class="sep"></div><div class="fxs">${U.fx.map(f => fxl(f[0], f[1])).join('')}${fxl('variable_upkeep', '赐福牌不再增加维持费')}</div>
      <div class="kept">${a.cards.map(x => img(cardImg(x))).join('')}</div></div>${okBtn}</div>`, 'dark'); }
  const { g, m, ok } = q, U = m.unit && UNITS[m.unit];
  box(`<div class="win">${img(`${V}path_to_glory/boon_background_image_${GODS[g].key}.png`, 'boon')}<h2>${GODS[g].name}：${m.n}城</h2><div class="sep"></div>
   ${U ? `<div class="uc mid1">${img(U.img)}${img(V + 'unit_card_frame_plain.png', 'fr')}</div>` : ''}<div class="fxs">${U ? (ok ? fxl('wh3_cp1_unit_reward', m.t) : fxl('chaos_gifts', `容量已满，改得${GODS[g].chip}：+40`)) : `<h3>${m.t}</h3>` + m.fx.map(f => fxl(f[0], f[1])).join('')}</div>${okBtn}</div>`);
}
function show(list) { queue.push(...list); if (!$('#modal').classList.contains('show')) nextModal(); }

// ---- 提示 ----
function tipHtml(k) {
  const [t, a, b] = k.split(':'), P = (x, c = '') => `<p class="${c}">${x}</p>`, H = x => `<h5>${x}</h5>`;
  if (t === 'god') { const G = GODS[a], n = held(a), nx = G.ms.find(m => !S.claimed[a + m.n]);
    return H(`${G.name}：${n}城`) + G.per.map(p => fxl(p[0], `${p[1]}：+${p[2] * n}${p[3]}`)).join('') + P(`每城：${G.per.map(p => `${p[1]}+${p[2]}${p[3]}`).join('，')}`, 's') + P('按当前持有的祭城计算，失城即减', 's') + (nx ? P(`${nx.n}城：${nx.t}`, 'y') : '') + P(`宿敌：${GODS[G.rival].name}`, 's'); }
  if (t === 'ms') { const m = GODS[a].ms.find(x => x.n == b), d = S.claimed[a + b]; return H(`${GODS[a].name}：${b}城`) + (m.unit ? fxl(m.icon, m.t) : `<p class="y">${m.t}</p>` + m.fx.map(f => fxl(f[0], f[1])).join('')) + P(d ? '已领取，失城不收回' : `还差${b - held(a)}城`, d ? 's' : 'r'); }
  if (t === 'tog') { const x = TOGETHER[a - 1]; return H(`四神同席：${x.t}`) + x.fx.map(f => fxl(f[0], f[1], low() >= x.n ? 'up' : 'dim')).join('') + P(`四神各有${x.n}城时生效`, low() >= x.n ? 's' : 'r'); }
  if (t === 'ratio') return H('四神计数') + P(ORDER.map(g => `${GODS[g].name}${held(g)}`).join(' : ')) + P('献城只计数，不消耗', 's');
  if (t === 'city') { const c = S.cities.find(x => x.id === a); if (!c) return ''; const K = KIND[c.kind];
    return H(c.name) + P(K.name, 's') + (c.god ? fxl('chaos_gifts', `${GODS[c.god].chip}：每回合+${offer(c, c.god).turn}`) + fxl('public_order', '掌控力：-4', 'down') + fxl('corruption_chaos', '混沌腐蚀：+3', 'down') : P(K.like ? `${GODS[K.like].name}格外想要此城` : '四神皆出高价', 'y') + (c.paid ? P('曾经献出，不再有立即奖励', 'r') : '')); }
  if (t === 'offer') { const c = S.cities.find(x => x.id === S.sel); if (!c) return P('先从下方选一座城', 'r'); const o = offer(c, a), G = GODS[a];
    return H(`献给${G.name}`) + `<div class="kv"><span>${KIND[c.kind].name}</span><b>+${c.paid ? 0 : o.base}</b>${o.love && !c.paid ? `<span>${G.name}偏好</span><b>+${o.love}</b>` : ''}${o.trail && !c.paid ? `<span>落后加价</span><b>+${o.trail}</b>` : ''}<span>立即获得${G.chip}</span><b>${o.now}</b><span>此后每回合</span><b>${o.turn}</b></div>` + P('献城数落后的邪神每差1城加价5，最多15', 's'); }
  if (t === 'chip') { const G = GODS[a]; return H(G.chip) + P(`每回合+${income(a)}`, 'g') + P(`用来换${G.name}的赐福牌`, 's'); }
  if (t === 'gold') return H('金币') + P(`献城仪式耗费${ritualGold()}`);
  if (t === 'gocity') { const w = whyNotCity(), c = S.cities.find(x => x.id === S.sel); return H('举行献城仪式') + (w ? P(w, 'r') : P(`${c.name}归于${GODS[S.pick].name}，城仍由你统治`) + P('献出后不可改换', 's')); }
  if (t === 'gocard') { const u = S.army.find(x => x.id === S.unit), w = whyNotCard(u, S.card); return H('贴上赐福牌') + (w ? P(w, 'r') : P(`贴给${UNITS[u.u].name}`) + P('贴上后不可撤下', 's')); }
  if (t === 'card') { const { g, c } = cardOf(a), u = S.army.find(x => x.id === S.unit), w = u.cards.includes(a) ? '' : whyNotCard(u, a); return H(`${c[0]}（${GODS[g].name}）`) + fxl(c[1], `${c[2]}：${c[3]}`) + (UNITS[u.u].god || together(3) ? '' : fxl('variable_upkeep', `维持费：+${UPKEEP}%`, 'down')) + (u.cards.includes(a) ? P('已贴上', 's') : w ? P(w, 'r') : P(`${GODS[g].chip}：${price(u)}`, 'y')); }
  if (t === 'unit') { const u = S.army.find(x => x.id === +a), U = UNITS[u.u]; return H(U.name) + (U.fx || []).map(f => fxl(f[0], f[1])).join('') + u.cards.map(x => { const c = cardOf(x).c; return fxl(c[1], `${c[2]}：${c[3]}`); }).join('') + (upkeep(u) ? fxl('variable_upkeep', `维持费：+${upkeep(u)}%`, 'down') : '') + P(U.god ? `${GODS[U.god].name}专属部队` : `赐福牌：${u.cards.length}/5`, 's'); }
  if (t === 'target') { const U = UNITS[a]; return H(U.name) + U.fx.map(f => fxl(f[0], f[1])).join('') + P(`集齐${GODS[U.god].name}5张赐福牌后蜕变`, 'y') + P(`容量：${used(U.god)}/${cap(U.god)}`, used(U.god) < cap(U.god) ? 's' : 'r'); }
  if (t === 'upk') return fxl('variable_upkeep', `维持费：+${upkeep(S.army.find(x => x.id === S.unit))}%`, 'down') + P(together(3) ? '四神同席：赐福牌不再增加维持费' : `每张赐福牌+${UPKEEP}%，蜕变后清零`, 's');
  if (t === 'mixed') return H('不会蜕变') + P(S.army.find(x => x.id === S.unit).cards.length ? '两神混搭只叠加词条' : '同一邪神集齐5张才会蜕变', 's');
  return { help: H('天下布武') + P('献城换神筹，神筹换赐福牌。') + P('同一邪神集齐5张，部队蜕变。') + P('纳垢与奸奇、恐虐与色孽不能同席。', 's'), back: P('返回战役地图'), open: H('天下布武') + P('打开面板'), endturn: P('结束回合') }[t] || '';
}
const tip = $('#tip'); let tipKey = '';
function tipOff() { tip.className = ''; tipKey = ''; }
document.addEventListener('mousemove', e => {
  const el = e.target.closest && e.target.closest('[data-tip]'); if (!el || busy) return tipOff();
  if (el.dataset.tip !== tipKey) { tipKey = el.dataset.tip; tip.innerHTML = tipHtml(tipKey); if (!tip.innerHTML) return tipOff(); tip.className = 'show'; }
  const r = $('#stage').getBoundingClientRect(), k = r.width / 1920, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k, w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.left = Math.min(x + 22, 1912 - w) + 'px'; tip.style.top = (y + 24 + h > 1072 ? Math.max(6, y - h - 12) : y + 24) + 'px';
});

// ---- 操作 ----
const wait = ms => new Promise(r => setTimeout(r, ms));
async function ritual() {
  const g = S.pick, c = S.cities.find(x => x.id === S.sel); if (whyNotCity()) return;
  const slot = document.querySelectorAll(`.god.${g} .slot`)[Math.min(5, held(g))], big = $('.big'), k = $('#stage').getBoundingClientRect(), s = k.width / 1920;
  const rc = e => { const r = e.getBoundingClientRect(); return [(r.left - k.left) / s, (r.top - k.top) / s, r.width / s, r.height / s]; };
  const A = rc(big), B = rc(slot), f = $('#fly'); tipOff(); busy = g;
  f.innerHTML = img(`own/tile_${c.kind}.png`); Object.assign(f.style, { left: A[0] + 'px', top: A[1] + 'px', width: A[2] + 'px' }); f.className = 'on'; big.style.visibility = 'hidden';
  $('.hand.' + g).className = `hand ${g} grab`; await wait(420);
  Object.assign(f.style, { left: B[0] + 'px', top: B[1] + 'px', width: B[2] + 'px' }); f.className = 'on move'; $('.hand.' + g).className = `hand ${g} pull`; await wait(620);
  const r = doDedicate(); f.className = ''; f.innerHTML = ''; busy = false; render(); show(r.got);
}
async function paste() {
  const a = S.army.find(x => x.id === S.unit); if (!S.card || whyNotCard(a, S.card)) return;
  const g = S.card.slice(0, 3); tipOff(); busy = g; $('.hand.' + g).className = `hand ${g} grab`; await wait(360);
  const r = doCard(); busy = false; render(); if (r.from) show([{ evo: r }]);
}
document.addEventListener('click', e => {
  if (busy) return; const q = s => e.target.closest(s); let el;
  if ((el = q('[data-close]'))) return nextModal();
  if ($('#modal').classList.contains('show')) return;
  if ((el = q('[data-tab]'))) return go(el.dataset.tab);
  if (q('#back')) return go('hud');
  if (q('#endturn')) { doTurn(); return render(); }
  if ((el = q('[data-go]'))) return el.classList.contains('off') ? 0 : el.dataset.go === 'city' ? ritual() : paste();
  if (view === 'tenka' && (el = q('#rack [data-city]'))) { S.sel = el.dataset.city; tipOff(); return render(); }
  if ((el = q('[data-pick]'))) { if (!el.classList.contains('off')) { S.pick = S.pick === el.dataset.pick ? null : el.dataset.pick; tipOff(); render(); } return; }
  if ((el = q('[data-unit]'))) { S.unit = +el.dataset.unit; S.card = null; return render(); }
  if ((el = q('#blocks [data-card]'))) { if (!el.classList.contains('no') && !el.classList.contains('gone')) { S.card = S.card === el.dataset.card ? null : el.dataset.card; render(); } }
});
$('#d_turn').onclick = () => { doTurn(); render(); }; $('#d_lose').onclick = () => { doLose(); render(); }; $('#d_reset').onclick = () => { S = fresh(); queue = []; $('#modal').className = ''; render(); };
document.addEventListener('mousemove', e => $('#demo').classList.toggle('peek', e.clientY > innerHeight - 40));
function fit() { const k = Math.min(innerWidth / 1920, innerHeight / 1080), x = (innerWidth - 1920 * k) / 2; $('#stage').style.transform = `translate(${x}px,${(innerHeight - 1080 * k) / 2}px) scale(${k})`; $('#demo').className = x >= 76 ? 'side' : innerHeight - 1080 * k >= 60 ? 'side bot' : ''; }
addEventListener('resize', fit); fit();
S = fresh(); view = ['tenka', 'upgrade', 'hud'].includes(SHOT) ? SHOT : SHOT === 'evolve' ? 'upgrade' : 'tenka';
if (view === 'upgrade') S.card = 'kho1';
render(); if (SHOT === 'evolve') { const r = doCard(); render(); show([{ evo: r }]); }
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (['tenka', 'upgrade', 'hud'].includes(h) && h !== view) go(h); });
