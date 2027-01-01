'use strict';
let S = freshState();
const $ = s => document.querySelector(s), V = n => `url(img/v/${n}.png)`, W = n => `url(img/v/${n}.webp)`;
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const ico = (n, c = '') => `<i class="ico ${c}" style="background-image:${V(n)}"></i>`;
const res = g => `icon_dae_${LONG[g]}_points`;
const CNUM = ['', '一', '二', '三', '四', '五', '六'];

/* ── 规则 ── */
const cnt = g => S.offer[g].length;
const owner = c => ORDER.find(g => S.offer[g].includes(c));
const cost = g => RULE.baseCost + RULE.stepCost * cnt(g);
const low = () => Math.min(...ORDER.map(cnt));
const cardCost = (g, i) => Math.round(CARD[g][i].c * (S.oath >= 2 ? .8 : 1));
const godsOf = u => [...new Set(u.b.map(b => b[0]))];
const pure = u => u.b.length === RULE.slots && godsOf(u).length === 1 ? u.b[0][0] : null;
const lockOf = (u, g) => godsOf(u).includes(RIVAL[g]) ? RIVAL[g] : null;

function canOffer(c, g) { return CITY[c].r && owner(c) !== g && S.gold >= cost(g); }
function offer(c, g) {
  const from = owner(c), first = !S.gifted[c], got = [];
  S.gold -= cost(g);
  if (from) S.offer[from] = S.offer[from].filter(x => x !== c);
  S.offer[g].push(c);
  if (first) { S.res[g] += RULE.firstGift; S.gifted[c] = 1; }
  RULE.nodes.forEach((n, i) => {
    if (cnt(g) >= n && !S.claimed[g].includes(n)) {
      S.claimed[g].push(n); got.push({ g, i });
      if (GOD[g].nodes[i].unit) S.army.push({ u: GOD[g].nodes[i].unit, b: CARD[g].map((_, k) => [g, k]), nu: 1 });
    }
  });
  let oath = 0;
  while (S.oath < 3 && low() >= RULE.oath[S.oath]) { S.oath++; oath = S.oath; }
  S.fresh = { g, c }; S.open = g;
  S.log.unshift({ ic: res(g), a: from ? '改献仪式' : '献城仪式', b: CITY[c].n });
  return { first, from, got, oath };
}
function endTurn() {
  S.turn++; S.gold += S.income;
  ORDER.forEach(g => S.res[g] += cnt(g) * RULE.perTurn);
  S.log.unshift({ ic: 'icon_events', a: '四神赐福', b: `第${S.turn}回合` });
}
function bless(k, g, i) {
  const u = S.army[k];
  if (UNIT[u.u].god || u.b.length >= RULE.slots || lockOf(u, g) || u.b.some(b => b[0] === g && b[1] === i) || S.res[g] < cardCost(g, i)) return null;
  S.res[g] -= cardCost(g, i); u.b.push([g, i]);
  const p = pure(u);
  if (p) { const old = u.u; u.u = 'u_' + p; u.nu = 1; return { evo: p, old }; }
  return {};
}

/* ── 战役 ── */
function god4(fn) { return ORDER.map(fn).join(''); }
function drawTop(bump) {
  $('#gold').textContent = S.gold; $('#income').textContent = S.income;
  $('#tally').innerHTML = god4((g, i) => `<div data-g="${g}" data-tip="tally:${g}" style="left:${[63, 107.5, 151.5, 196][i]}px"><i style="background-image:${V('realm_icon_' + LONG[g])}"></i><b>${cnt(g)}</b></div>`);
  $('#stock').innerHTML = god4(g => `<div data-r="${g}" data-tip="res:${g}">${ico(res(g))}<b style="font-weight:400">${S.res[g]}</b></div>`);
  $('#p-stock').innerHTML = god4(g => `<div data-r="${g}" data-tip="res:${g}">${ico(res(g))}<b style="font-weight:400">${S.res[g]}</b><span class="g" style="font-size:17px">(+${cnt(g) * RULE.perTurn})</span></div>`);
  if (bump) bump.forEach(q => document.querySelectorAll(q).forEach(e => e.classList.add('bump')));
}
function drawCampaign() {
  const c = CITY[S.city], g = owner(S.city);
  $('#view').innerHTML || Object.keys(REGION).forEach(r => $('#view').append(el(`<i data-r="${r}" style="background-image:url(img/camp_${r}.webp)"></i>`)));
  document.querySelectorAll('#view i').forEach(e => e.classList.toggle('on', e.dataset.r === c.r));
  $('#labels').innerHTML = REGION[c.r].map(k => { const o = CITY[k], w = owner(k); return `<div class="label ${k === S.city ? 'sel' : ''}" data-city="${k}" data-tip="city:${k}" style="left:${o.x}px;top:${o.y}px"><span class="crest"><i></i></span><span class="nm">${o.n}</span>${w ? `<i class="mk" style="background-image:${V('realm_icon_' + LONG[w])},${V('unit_cat_holder_round')}"></i>` : ''}</div>`; }).join('');
  /* 小地图 */
  const pos = { west: [-120, -60], desert: [-160, -330], snow: [-430, -20] }[c.r], m = $('#radar .map');
  m.style.backgroundPosition = `${pos[0]}px ${pos[1]}px`;
  m.innerHTML = REGION[c.r].map((k, i) => `<i style="left:${[70, 132, 200][i]}px;top:${[92, 112, 70][i]}px;background-image:${owner(k) ? V('dp_chaos_icons_' + LONG[owner(k)]) : V('icon_provinces')}"></i>`).join('');
  $('#feed .list').innerHTML = S.log.slice(0, 4).map(e => `<div><span class="rnd"><i style="background-image:${V(e.ic)}"></i></span><span>${e.a}<br>${e.b}</span></div>`).join('');
  drawProvince(c, g); drawSettle(c); drawDial();
}
function drawProvince(c, g) {
  const cor = [['icon_corruption_kho', g === 'kho' ? 24 : 0], ['icon_corruption_tze', g === 'tze' ? 24 : 0], ['icon_corruption_nur', g === 'nur' ? 24 : 0], ['icon_corruption_sla', g === 'sla' ? 24 : 0], ['icon_corruption_chs', 6], ['icon_corruption_vmp', 0], ['icon_corruption_skv', 0]];
  $('#province .body').innerHTML = `
  <div class="sec" id="rite-sec"><h5>天下布武</h5>
    <div class="st" id="fate">${g ? `已献于${ico('realm_icon_' + LONG[g])}<span class="g">${GOD[g].name}</span>` : '<span class="g">尚未献祭</span>'}</div>
    <div class="four">${god4((x, i) => { const sel = g === x, poor = S.gold < cost(x); return `<div class="offer" style="left:${i * 57}px"><button class="rb M ${sel ? 'sel' : ''}" id="offer-${x}" data-tip="offer:${x}" ${sel || poor ? 'disabled' : ''}><i style="background-image:${V('button_upgrade_' + LONG[x])}"></i></button>${sel ? '<i class="cur"></i>' : `<span class="cost ${poor ? 'r' : ''}">${ico('icon_treasury')}${cost(x)}</span>`}</div>`; })}</div>
    <button class="tb" id="open-panel" data-tip="open">四神金屏</button>
  </div>
  <div class="sec" style="height:94px"><h5>收入</h5><div class="row1">${ico('icon_income_plus')}${c.inc}</div><div class="row1 d">${ico('checkbox_selected')}搜集收入</div></div>
  <div class="sec" style="height:68px"><h5>掌控力</h5><div class="po">${ico(c.po < 0 ? 'icon_public_order_negative' : c.po > 9 ? 'icon_public_order_positive' : 'icon_public_order_neutral')}<i class="bar0"></i><i class="trk" style="left:${94 + c.po}px"></i><span class="n">${c.po}</span></div></div>
  <div class="sec" style="height:80px;margin-top:21px"><h5>腐蚀</h5><div class="cor">${cor.map(([i, v]) => `<div class="${v ? '' : 'z'}">${ico(i)}${v}</div>`).join('')}</div></div>`;
}
function drawSettle(c) {
  $('#settle').innerHTML = `<div class="box"><i class="frame"></i></div><div class="title">${c.p}</div><button class="ar l" data-step="-1"></button><button class="ar r" data-step="1"></button><i class="cap"></i><div class="town">${c.n}</div>
  <div class="slots">${c.b.map((b, i) => `<div class="slot">${b ? `<i style="background-image:${V('building_frame')}"></i><i style="background-image:${V('b_' + b)}"></i><i style="background-image:${V('building_frame_plain')}"></i><span class="t">${i ? 'II' : 'IV'}</span>` : `<i style="background-image:${V('build_slot_empty')}"></i>`}</div>`).join('')}</div>
  <div class="foot">${['icon_province_view', 'icon_building_browser', 'icon_diplomacy', 'icon_objectives', 'icon_details'].map((n, i) => `<button class="sb ${i ? '' : 'sel'}"><i style="background-image:${V(n)}"></i></button>`).join('')}</div>`;
}
function drawDial() {
  const B = [['icon_objectives', 26, 196], ['icon_diplomacy', 18, 136], ['byobu', 42, 78], ['icon_treasury_finance_button', 92, 38], ['icon_province_view', 154, 26]];
  $('#dial').innerHTML = `<i class="plate"></i>${B.map(([n, x, y]) => `<button class="rb H ${n === 'byobu' ? 'lit' : ''}" ${n === 'byobu' ? 'id="hud-open" data-tip="open"' : ''} style="left:${x}px;top:${y}px"><i class="f"></i><i style="position:relative;background-image:${n === 'byobu' ? 'url(img/icon_byobu.png);background-size:44px' : V(n)}"></i></button>`).join('')}
  <button class="end" id="end-turn" data-tip="end"><i></i></button><div class="turn">${ico('icon_turns_counter')}<span id="turn">${S.turn}</span></div><div class="note">结束回合</div>`;
}

/* ── 屏风 ── */
const LEAF = 180, HOT = 13, SHUT = 79.8, EYE = 2300;
let ang = {};
function leafImg(g, i, skip) { const c = S.offer[g][i]; return `url(img/leaf/${g}_${c && !skip ? c : 'blank'}.webp)`; }
function layScreen(node, w, a, x0) {
  const rad = a * Math.PI / 180, cs = Math.cos(rad) * w / (1 - Math.sin(rad) * w / EYE), n = node.children.length;
  node.style.left = x0 + 'px'; node.style.width = cs * n + 'px';
  [...node.children].forEach((e, i) => {
    const odd = i % 2, x = i * cs;
    e.style.left = (odd ? x + cs - w : x) + 'px';
    e.style.transformOrigin = odd ? '100% 50%' : '0 50%';
    e.style.transform = `perspective(${EYE}px) rotateY(${odd ? a : -a}deg)`;
    e.style.filter = `brightness(${odd ? 1 - a / 200 : 1 - a / 900})`;
  });
  return cs * n;
}
function drawTenka() {
  const fr = S.fresh;
  $('#hall').innerHTML = god4(g => `<div class="scrn" data-g="${g}">${Array.from({ length: RULE.leaves }, (_, i) => { const c = S.offer[g][i], nu = fr && fr.g === g && fr.c === c; return `<div class="leaf" data-tip="leaf:${g}:${i}" data-leaf="${c || ''}" style="background-image:${leafImg(g, i, nu)}">${nu ? `<i class="nu" style="background-image:${leafImg(g, i)}"></i>` : ''}</div>`; }).join('')}</div>`);
  $('#hall').insertAdjacentHTML('beforeend', god4(g => `<i class="shade" data-g="${g}"></i>`));
  $('#heads').innerHTML = god4(g => `<div class="head4" data-g="${g}" data-tip="god:${g}"><i class="em" style="background-image:${V({ kho: 'kho_fin', tze: 'tze_fin', nur: 'nur_fin', sla: 'sla_fin' }[g])}"></i><b class="n">${cnt(g)}</b><span class="gn">${GOD[g].name}</span><div class="per">${GOD[g].per.map(p => `<span>${ico(p.ic)}${p.t}：+${p.v * cnt(g)}%</span>`).join('')}</div></div>`);
  $('#nodes').innerHTML = god4(g => GOD[g].nodes.map((n, i) => { const on = S.claimed[g].includes(RULE.nodes[i]); return `<div class="node ${on ? '' : 'no'}" data-g="${g}" data-i="${i}" data-tip="node:${g}:${i}"><span class="rnd"><i style="background-image:${V(n.ic)}"></i><b>${RULE.nodes[i]}</b></span><div class="tx"><h6>${n.t}</h6>${n.fx.map(f => `<div class="fx">${ico(f[0])}${f[1]}</div>`).join('')}</div></div>`; }).join(''));
  const RX = [[287, 47], [453, 47], [618, 41]];
  $('#oath').innerHTML = `<i class="bl"></i>${RX.map(([x, y], i) => `<i class="rn ${S.oath > i ? 'on' : ''}" style="left:${x}px;top:${y}px;width:108px;background-image:url(img/rune${i}.webp)"></i>`).join('')}${OATH.map((o, i) => `<div class="osw ${S.oath > i ? '' : 'no'}" data-tip="oath:${i}" style="left:${RX[i][0] - 21}px;top:-16px;width:150px;height:92px">${o.t}<span>四神各${CNUM[RULE.oath[i]]}城</span></div>`).join('')}`;
  layTenka();
}
function layTenka() {
  const gap = 36, wd = a => { const r = a * Math.PI / 180; return Math.cos(r) * LEAF / (1 - Math.sin(r) * LEAF / EYE) * RULE.leaves; }, tot = ORDER.reduce((s, g) => s + wd(ang[g]), 0) + gap * 3;
  let x = (1872 - tot) / 2;
  ORDER.forEach(g => {
    const s = $(`.scrn[data-g=${g}]`), w = layScreen(s, LEAF, ang[g], x), h = $(`.head4[data-g=${g}]`), op = ang[g] < 40;
    h.style.left = x + 'px'; h.style.width = w + 'px'; h.classList.toggle('op', op); const sh = $(`.shade[data-g=${g}]`); sh.style.left = x - 6 + 'px'; sh.style.width = w + 12 + 'px';
    document.querySelectorAll(`.node[data-g=${g}]`).forEach((n, i) => {
      const step = w / 3; n.style.left = x + step * i + 'px'; n.style.width = step + 'px';
      n.querySelector('.rnd').style.left = (op ? 4 : step / 2 - 30) + 'px'; n.querySelector('.tx').style.display = op ? '' : 'none';
    });
    x += w + gap;
  });
}
let raf;
function openScreen(g, now) {
  S.open = g; cancelAnimationFrame(raf);
  const from = { ...ang }, t0 = performance.now(), go = k => { ORDER.forEach(x => { const to = x === g ? HOT : SHUT; ang[x] = from[x] === undefined || now ? to : from[x] + (to - from[x]) * k; }); layTenka(); };
  if (now) return go(1);
  const step = t => { let k = Math.min(1, (t - t0) / 620); go(k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2); if (k < 1) raf = requestAnimationFrame(step); };
  raf = requestAnimationFrame(step);
}

/* ── 兵种升级 ── */
const cardBg = (u, big) => `url(img/unit/${u}${big ? '_l' : ''}.webp)`;
function drawUpgrade(anim) {
  const u = S.army[S.unit], d = UNIT[u.u], gs = godsOf(u), p = gs.length === 1 ? gs[0] : null, full = u.b.length >= RULE.slots;
  const add = {}; u.b.forEach(([g, i]) => { if (!d.god) Object.entries(CARD[g][i].s).forEach(([k, v]) => add[k] = (add[k] || 0) + v); });
  const st = STAT.filter(s => d.s[s[0]] !== undefined);
  $('#who').innerHTML = `<div class="barh">${ico('parchment_header_max')}部队状态</div><div class="card" style="background-image:${cardBg(u.u, 1)}"></div><div class="nm" id="unit-name">${d.n}</div><div class="kd">${d.k}</div>
  <div class="pips">${u.b.map(([g, i]) => `<i class="pip" data-tip="card:${g}:${i}" style="background-image:${V('dp_chaos_icons_' + LONG[g])}"></i>`).join('')}</div>
  <div class="stats">${st.map(([k, ic, t, mx]) => { const v = d.s[k] + (add[k] || 0); return `<div class="st1">${ico(ic)}${t}<span class="v">${v}${add[k] ? ` <em>(+${add[k]})</em>` : ''}</span><span class="m"><i style="width:${Math.round(Math.min(1, v / mx) * 54)}px"></i></span></div>`; }).join('')}</div>
  <div class="eff" style="top:${322 + st.length * 26}px"><div class="barh">${ico('parchment_header_max')}赐福效果</div><div style="padding:6px 4px">${u.b.length ? u.b.map(([g, i]) => CARD[g][i].fx.map(f => `<div class="fx">${ico(f[0])}${f[1]}</div>`).join('')).join('') : '<span class="d">尚无赐福</span>'}</div></div>`;
  const nm = d.god ? d.n : p ? UNIT['u_' + p].n : '混沌赐福';
  $('#folds').innerHTML = `<div class="plq" id="fold-title" data-tip="${p ? 'evo:' + p : 'mix'}">${u.b.length || d.god ? nm : '赐福之屏'}<b>${u.b.length}/${RULE.slots}</b></div><div class="stagef"><div class="scrn" style="height:560px">${Array.from({ length: 5 }, (_, i) => { const b = u.b[i], nu = anim && i === u.b.length - 1; return `<div class="fold" data-fold="${b ? b[0] : ''}" ${b ? `data-tip="card:${b[0]}:${b[1]}"` : ''} style="background-image:url(img/fold/${b && !nu ? b[0] + '_' + i : 'blank'}.webp)">${nu ? `<i class="nu" style="background-image:url(img/fold/${b[0]}_${i}.webp)"></i>` : '<i class="gh"></i>'}</div>`; }).join('')}</div></div>
  ${Array.from({ length: 5 }, (_, i) => { const b = u.b[i]; return `<i class="seal ${anim && i === u.b.length - 1 ? 'nu' : ''}" ${b ? `data-tip="card:${b[0]}:${b[1]}"` : ''} style="left:${44 + i * 185}px;background-image:${V(b ? `ritual_gift_${LONG[b[0]]}_rank_${b[1] + 1}` : 'ritual_empty_slot_undivided')}"></i>`; }).join('')}`;
  layScreen($('#folds .scrn'), 188, 11, 8);
  if (d.god) S.tab = d.god;
  $('#gods').innerHTML = god4((g, i) => { const lk = lockOf(u, g); return `<button class="gt ${S.tab === g ? 'sel' : ''}" data-god="${g}" data-tip="tab:${g}" style="top:${i * 158}px;background-image:${V('tab_upgrade_frame_' + LONG[g])}"><i style="background-image:${V('button_upgrade_' + LONG[g])}"></i>${lk ? '<i class="ch"></i>' : ''}</button>`; });
  const g = S.tab, lk = lockOf(u, g);
  $('#cards').innerHTML = `<div class="hd">${GOD[g].name}赐福<span>${ico(res(g))}<b style="font-weight:400" id="res-now">${S.res[g]}</b></span></div><div class="why" id="why">${lk ? `${GOD[lk].name}的宿敌：此部队不受其赐福` : !d.god && full ? '赐福已满' : ''}</div>` + CARD[g].map((c, i) => {
    const has = u.b.some(b => b[0] === g && b[1] === i), pr = cardCost(g, i), poor = S.res[g] < pr, off = has || lk || full || poor || d.god;
    return `<button class="bc ${has ? 'has' : ''} ${poor && !has ? 'poor' : ''}" id="bless-${g}-${i}" data-bless="${i}" data-tip="card:${g}:${i}" ${off ? 'disabled' : ''}><i class="bk" style="background-image:${W('boon_background_image_' + LONG[g])}"></i><i class="gi" style="background-image:${V(`ritual_gift_${LONG[g]}_rank_${i + 1}`)}"></i><h6>${c.t}</h6><div class="fs">${c.fx.map(f => `<div class="fx">${ico(f[0])}${f[1]}</div>`).join('')}</div><span class="c">${has ? ico('icon_check_green') : `${ico(res(g))}${pr}`}</span><i class="ln"></i></button>`;
  }).join('');
  $('#army').innerHTML = S.army.map((a, k) => { const n = a.nu; a.nu = 0; return `<div class="uc ${k === S.unit ? 'sel' : ''} ${n ? 'nu' : ''}" data-unit="${k}" data-tip="unit:${k}" style="background-image:${cardBg(a.u)}"><i class="fr"></i><span class="mk">${a.b.map(b => `<i style="background-image:${V('dp_chaos_icons_' + LONG[b[0]])}"></i>`).join('')}</span></div>`; }).join('') + Array.from({ length: Math.max(0, 20 - S.army.length) }, () => '<div class="uc slot0"></div>').join('');
}

/* ── 弹窗 ── */
function askOffer(g) {
  const c = S.city, from = owner(c), first = !S.gifted[c], n = cnt(g) + 1;
  $('#dialog').innerHTML = `<div class="veil"></div><div class="dlg"><i class="frame"></i><div class="ti">${from ? '改献' : '献城'}：${CITY[c].n}</div><i class="em" style="background-image:${V({ kho: 'kho_fin', tze: 'tze_fin', nur: 'nur_fin', sla: 'sla_fin' }[g])}"></i>
  <div class="tx"><p>${from ? `从${GOD[from].name}手中收回${CITY[c].n}，改献于${GOD[g].name}` : `将${CITY[c].n}献于${GOD[g].name}`}</p>
  ${first ? `<div class="fx g">${ico(res(g))}${GOD[g].name}赐福：+${RULE.firstGift}</div>` : ''}<div class="fx g">${ico(res(g))}${GOD[g].name}赐福：每回合+${RULE.perTurn}</div>${from ? `<div class="fx r">${ico(res(from))}${GOD[from].name}赐福：每回合-${RULE.perTurn}</div>` : ''}<div class="fx">${ico('icon_provinces')}${GOD[g].name}献城：${n - 1} → ${n}</div>${RULE.nodes.includes(n) && !S.claimed[g].includes(n) ? `<div class="fx o">${ico('icon_check_green_22px')}『${GOD[g].nodes[RULE.nodes.indexOf(n)].t}』</div>` : ''}</div>
  <div class="c">${ico('icon_treasury')}${cost(g)}</div>
  <button class="rb L" id="dlg-ok" style="left:206px"><i style="background-image:${V('icon_check')}"></i></button><button class="rb L" id="dlg-no" style="left:331px"><i style="background-image:${V('icon_cross')}"></i></button></div>`;
  $('#dialog').classList.add('on'); tip();
  $('#dlg-no').onclick = () => $('#dialog').classList.remove('on');
  $('#dlg-ok').onclick = () => { $('#dialog').classList.remove('on'); const r = offer(c, g); drawTop([`#tally [data-g=${g}] b`, `[data-r=${g}] b`]); drawCampaign(); cityRite(c, g); eventOffer(c, g, r); };
}
function cityRite() {}
function eventBox(title, pic, lore, rows, btn, done) {
  $('#event').innerHTML = `<div class="veil"></div><div class="evt"><i class="frame"></i><div class="ti">${title}</div><div class="pic">${pic}</div><i class="pf"></i><div class="lo">${lore}</div><div class="rw">${rows}</div><button class="tb" id="evt-ok">${btn}</button></div>`;
  $('#event').classList.add('on'); tip();
  $('#evt-ok').onclick = () => { $('#event').classList.remove('on'); done && done(); };
}
function eventOffer(c, g, r) {
  const n = S.offer[g].length, lo = Math.max(0, Math.min(n - 1, 5));
  const leaves = Array.from({ length: 6 }, (_, i) => `<div class="leaf" style="background-image:${leafImg(g, i, i === lo && n <= 6)}">${i === lo && n <= 6 ? `<i class="nu" style="background-image:${leafImg(g, i)}"></i>` : ''}</div>`).join('');
  const rows = [r.first ? `<div class="fx g">${ico(res(g))}${GOD[g].name}赐福：+${RULE.firstGift}</div>` : `<div class="fx d">${ico(res(g))}此城早已受过神恩，不再降下赐福</div>`,
    ...r.got.map(x => `<div class="fx">${ico('icon_check_green_22px')}${GOD[x.g].name}${RULE.nodes[x.i]}城：『${GOD[x.g].nodes[x.i].t}』</div>`),
    r.oath ? `<div class="fx">${ico('icon_check_green_22px')}四神各${CNUM[RULE.oath[r.oath - 1]]}城：魔刃铭文『${OATH[r.oath - 1].t}』</div>` : ''].join('');
  eventBox(`${CITY[c].n}献于${GOD[g].name}`, `<div class="in"><div class="scrn" id="evt-scr" style="top:36px;height:380px"></div></div><i class="ember" style="left:0;right:0;bottom:0;height:420px"></i>`, GOD[g].lore, rows, '献祭完成');
  const s = $('#evt-scr'); s.innerHTML = leaves; s.querySelectorAll('.leaf').forEach(e => { e.style.width = '134px'; e.style.height = '372px'; }); layScreen(s, 134, 14, 24);
}
function eventEvo(g, old) {
  eventBox(`蜕变：${UNIT['u_' + g].n}`, `<i class="art" style="background-image:url(img/evo_${g}.webp)"></i><i class="ember" style="left:0;right:0;bottom:0;height:430px"></i>`, GOD[g].evo,
    `<div class="fx">${ico('icon_check_green_22px')}『${UNIT[old].n}』蜕变为『${UNIT['u_' + g].n}』</div><div class="fx g">${ico(res(g))}保留全部五张${GOD[g].name}赐福</div><i class="mini" style="right:128px;background-image:${cardBg(old)}"></i><i class="arw"></i><i class="mini" style="right:16px;background-image:${cardBg('u_' + g)}"></i>`, '听凭驱策');
}

/* ── 提示框 ── */
const fxs = a => a.map(f => `<div class="fx">${ico(f[0], 's')}${f[1]}</div>`).join('');
const TIP = {
  gold: () => `<h6>${ico('icon_treasury')}国库</h6>每回合收入：<span class="g">+${S.income}</span>`,
  tally: g => `<h6>${ico('realm_icon_' + LONG[g])}${GOD[g].name}献城：${cnt(g)}</h6>${fxs(GOD[g].per.map(p => [p.ic, `${p.t}：+${p.v * cnt(g)}%`]))}${nextNode(g)}`,
  res: g => `<h6>${ico(res(g))}${GOD[g].name}赐福：${S.res[g]}</h6>每回合：<span class="g">+${cnt(g) * RULE.perTurn}</span>（献城 ${cnt(g)}）<br>用于为部队贴上${GOD[g].name}赐福牌`,
  god: g => `<h6>${GOD[g].name}献城：${cnt(g)}</h6>每座献城：${fxs(GOD[g].per.map(p => [p.ic, `${p.t}：+${p.v}%`]))}<div class="fx">${ico(res(g), 's')}${GOD[g].name}赐福：每回合+${RULE.perTurn}</div>${nextNode(g)}`,
  offer: g => { const c = CITY[S.city], o = owner(S.city), first = !S.gifted[S.city]; if (o === g) return `<h6>${GOD[g].name}</h6>${c.n}已献于${GOD[g].name}<div class="fx">${ico(res(g), 's')}${GOD[g].name}赐福：每回合+${RULE.perTurn}</div>`;
    return `<h6>${o ? '改献' : '献祭'}于${GOD[g].name}</h6>城市仍归己方治下<hr>${first ? `<div class="fx">${ico(res(g), 's')}${GOD[g].name}赐福：+${RULE.firstGift}</div>` : '<div class="no">此城已受过首次献祭的赐福</div>'}<div class="fx">${ico(res(g), 's')}${GOD[g].name}赐福：每回合+${RULE.perTurn}</div>${fxs(GOD[g].per.map(p => [p.ic, `${p.t}：+${p.v}%`]))}${S.gold < cost(g) ? '<hr><div class="r">金币不足</div>' : ''}`; },
  city: k => { const o = owner(k); return `<h6>${CITY[k].n}</h6>${CITY[k].p}<br>${o ? `已献于${GOD[o].name}` : '尚未献祭'}`; },
  leaf: (g, i) => { const c = S.offer[g][i], n = RULE.nodes.indexOf(+i + 1); return c ? `<h6>${CITY[c].n}</h6>已献于${GOD[g].name}<div class="fx">${ico(res(g), 's')}${GOD[g].name}赐福：每回合+${RULE.perTurn}</div>` : `<h6>第${CNUM[+i + 1]}扇</h6>再向${GOD[g].name}献上 ${+i + 1 - cnt(g)} 城${n >= 0 ? `<hr><div class="o">『${GOD[g].nodes[n].t}』</div>${fxs(GOD[g].nodes[n].fx)}` : ''}`; },
  node: (g, i) => { const n = GOD[g].nodes[i], on = S.claimed[g].includes(RULE.nodes[i]); return `<h6>${n.t}</h6>${n.sub ? n.sub + '<br>' : ''}${GOD[g].name}献城：${Math.min(cnt(g), RULE.nodes[i])}/${RULE.nodes[i]}<hr>${fxs(n.fx)}${on ? '<div class="g">已达成</div>' : ''}`; },
  oath: i => { const n = RULE.oath[i], on = S.oath > i; return `<h6>魔刃铭文『${OATH[i].t}』</h6>四神各献${CNUM[n]}城${god4(g => `<div class="fx ${cnt(g) >= n ? '' : 'r'}">${ico('realm_icon_' + LONG[g], 's')}${GOD[g].name}献城：${Math.min(cnt(g), n)}/${n}</div>`)}<hr>${fxs(OATH[i].fx)}${on ? '<div class="g">已铭刻</div>' : ''}`; },
  card: (g, i) => { const u = S.army[S.unit], c = CARD[g][i], lk = lockOf(u, g); return `<h6>${c.t}</h6>${fxs(c.fx)}${lk ? `<hr><div class="r">已受${GOD[lk].name}赐福，${GOD[g].name}与其势同水火</div>` : ''}`; },
  tab: g => { const u = S.army[S.unit], lk = lockOf(u, g); return `<h6>${GOD[g].name}赐福</h6>集齐五张，蜕变为『${UNIT['u_' + g].n}』${lk ? `<hr><div class="r">已受${GOD[lk].name}赐福，${GOD[g].name}与其势同水火</div>` : ''}`; },
  evo: g => `<h6>${UNIT['u_' + g].n}</h6>集齐五张${GOD[g].name}赐福后蜕变<br>${UNIT['u_' + g].k}`,
  mix: () => `<h6>赐福之屏</h6>五扇皆出自同一位神，部队便会蜕变；混杂两神之笔，只留赐福`,
  unit: k => { const u = S.army[k], d = UNIT[u.u]; return `<h6>${d.n}</h6>${d.k}${u.b.length ? `<br>赐福 ${u.b.length}/${RULE.slots}` : ''}`; },
  open: () => `<h6>四神金屏</h6>检视四神献城与里程碑，为部队施加赐福`,
  end: () => `<h6>结束回合</h6>${god4(g => `<div class="fx">${ico(res(g), 's')}${GOD[g].name}赐福：+${cnt(g) * RULE.perTurn}</div>`)}`,
  close: () => '返回战略地图', reset: () => '重新开始', help: () => `<h6>天下布武</h6>每献一城，便在该神的金屏上多画一扇`
};
function nextNode(g) { const i = RULE.nodes.findIndex(n => !S.claimed[g].includes(n)); return i < 0 ? '' : `<hr>献城 ${RULE.nodes[i]}：<span class="o">『${GOD[g].nodes[i].t}』</span>`; }
let scale = 1, tipKey = '';
function tip(key, e) {
  const t = $('#tip'); if (!key) { t.classList.remove('on'); tipKey = ''; return; }
  if (key !== tipKey) { const [f, ...a] = key.split(':'); t.innerHTML = TIP[f](...a); t.classList.add('on'); tipKey = key; }
  const r = $('#stage').getBoundingClientRect(), x = (e.clientX - r.left) / scale, y = (e.clientY - r.top) / scale, w = t.offsetWidth, h = t.offsetHeight;
  t.style.left = Math.min(1920 - w - 6, x + 22) + 'px'; t.style.top = (y + 26 + h > 1076 ? Math.max(4, y - h - 14) : y + 26) + 'px';
}

/* ── 导航与事件 ── */
function show(v, push = true) {
  const p = $('#panel'), was = p.className; p.className = v === 'campaign' ? '' : `on v-${v}`;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('sel', b.dataset.go === v)); tip();
  if (v === 'campaign') { drawTop(); drawCampaign(); }
  if (v === 'tenka') { ORDER.forEach(g => ang[g] = g === S.open ? HOT : SHUT); drawTop(); drawTenka(); S.fresh = null; }
  if (v === 'upgrade') { drawTop(); drawUpgrade(); }
  if (push && location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
}
const route = () => show(['tenka', 'upgrade'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'campaign', false);
addEventListener('hashchange', route);
function fit() { scale = Math.min(innerWidth / 1920, innerHeight / 1080); const s = $('#stage'); s.style.transform = `scale(${scale})`; s.style.left = (innerWidth - 1920 * scale) / 2 + 'px'; s.style.top = (innerHeight - 1080 * scale) / 2 + 'px'; }
addEventListener('resize', fit);

document.addEventListener('mousemove', e => {
  const t = e.target.closest && e.target.closest('[data-tip]'); tip(t && t.dataset.tip, e);
  const b = e.target.closest && e.target.closest('.bc'), gh = document.querySelectorAll('#folds .fold')[S.army[S.unit].b.length], i = gh && gh.querySelector('.gh');
  document.querySelectorAll('.gh.on').forEach(x => (x !== i || !b || b.disabled) && x.classList.remove('on'));
  if (b && !b.disabled && i) { i.style.backgroundImage = `url(img/fold/${S.tab}_${S.army[S.unit].b.length}.webp)`; i.classList.add('on'); }
});
let busy = false;
document.addEventListener('click', e => {
  if (busy) return;
  const q = s => e.target.closest(s); let t;
  if ((t = q('[data-city]'))) { S.city = t.dataset.city; drawCampaign(); }
  else if ((t = q('[data-step]'))) { S.city = TOUR[(TOUR.indexOf(S.city) + +t.dataset.step + TOUR.length) % TOUR.length]; drawCampaign(); }
  else if ((t = q('[id^=offer-]'))) t.disabled || askOffer(t.id.slice(6));
  else if (q('#open-panel') || q('#hud-open')) show('tenka');
  else if (q('#end-turn')) { endTurn(); drawTop(ORDER.map(g => `#stock [data-r=${g}] b`).concat('#gold')); drawCampaign(); }
  else if (q('#p-close')) show('campaign');
  else if ((t = q('[data-go]'))) show(t.dataset.go);
  else if (q('[data-reset]')) { S = freshState(); show('campaign'); }
  else if ((t = q('#hall .scrn, .head4, .node'))) t.dataset.g !== S.open && openScreen(t.dataset.g);
  else if ((t = q('[data-god]'))) { S.tab = t.dataset.god; drawUpgrade(); }
  else if ((t = q('[data-unit]'))) { S.unit = +t.dataset.unit; const u = S.army[S.unit]; if (u.b.length) S.tab = u.b[u.b.length - 1][0]; drawUpgrade(); }
  else if ((t = q('[data-bless]'))) { const r = bless(S.unit, S.tab, +t.dataset.bless); if (r) { const g = S.tab; drawTop([`#p-stock [data-r=${g}] b`]); if (r.evo) { const k = S.unit, st = S; S.army[k].u = r.old; drawUpgrade(true); S.army[k].u = 'u_' + r.evo; S.army[k].nu = 1; busy = true; setTimeout(() => { busy = false; if (st !== S) return; S.unit = k; if ($('#panel').classList.contains('v-upgrade')) { drawUpgrade(); eventEvo(r.evo, r.old); } }, 1500); } else drawUpgrade(true); } }
});
addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#dialog').classList.contains('on')) $('#dialog').classList.remove('on'); else if ($('#event').classList.contains('on')) $('#evt-ok').click(); else show('campaign'); } });
document.addEventListener('contextmenu', e => e.preventDefault());

(function init() {
  $('#hud-tl .row').innerHTML = ['icon_menu', 'icon_question_mark', 'icon_details', 'icon_eventfeed_filters', 'icon_events', 'icon_provinces'].map((n, i) => `<button class="rb S" style="left:${16 + i * 41}px"><i style="background-image:${V(n)};background-size:${n === 'icon_details' || n === 'icon_eventfeed_filters' ? 30 : 38}px"></i></button>`).join('') + `<button class="rb S" data-reset id="reset" data-tip="reset" style="left:${16 + 6 * 41}px"><i style="background-image:${V('icon_stats_reset_small')}"></i></button>`;
  $('#hud-tr .row').innerHTML = ['icon_events', 'icon_provinces', 'icon_treasury_finance_button'].map((n, i) => `<button class="rb S" style="left:${120 + i * 42}px"><i style="background-image:${V(n)}"></i></button>`).join('');
  $('#p-tools').innerHTML = `<button class="rb S" data-reset data-tip="reset" style="left:0"><i style="background-image:${V('icon_stats_reset_small')}"></i></button><button class="rb S" data-tip="help" style="left:46px"><i style="background-image:${V('icon_question_mark')}"></i></button>`;
  fit(); drawTop(); drawCampaign(); route();
})();
