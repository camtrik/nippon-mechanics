'use strict';
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
let S = fresh(), view = 'campaign', queue = [], busy = false, pend = null, dropCity = null, bumpGod = null, pasted = null, seen = null;
const ic = (n, c = 'ic') => `<img decoding="sync" class="${c}" src="ui/${n}.png" alt="">`, pt = g => `icon_dae_${G[g].v}_points`;
const im = (src, x, y, w, h, c = '') => `<img decoding="sync" class="abs ${c}" src="${src}" alt="" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">`;
const at = (x, y, w, h) => `left:${x}px;top:${y}px;` + (w ? `width:${w}px;` : '') + (h ? `height:${h}px;` : '');

/* ---- 规则 ---- */
const cities = g => Object.keys(S.c).filter(k => S.c[k].god === g).sort((a, b) => (S.c[a].at || 0) - (S.c[b].at || 0));
const num = g => cities(g).filter(k => S.c[k].own).length;
const low = () => Math.min(...GODS.map(num));
const has = k => !!S.mile[k];
const yieldOf = k => (CITY[k].cap ? 2 : 1) + (has('all2') ? 1 : 0);
const firstOf = (k, g) => (CITY[k].cap ? 3 : 2) * (has('sla5') && g === 'sla' ? 2 : 1);
const inc = g => cities(g).filter(k => S.c[k].own).reduce((a, k) => a + yieldOf(k), 0);
const price = (k, g) => S.c[k].god && has('tze5') ? 0 : Math.round((1500 + 500 * num(g)) * (has('all1') ? .8 : 1) / 50) * 50;
const stage = g => NODES.filter(n => has(g + n)).length;
const fused = g => S.units.filter(u => u.god === g).length;
const cur = () => S.units.find(u => u.id === S.u) || S.units[0];
const uname = u => u.god ? G[u.god].unit : UNIT[u.k][0];
const ucard = u => `art/${u.god ? G[u.god].card : 'card_' + u.k}.webp`;
const lead = u => { if (u.god) return u.god; let m = null, n = 0; for (const g of GODS) { const c = u.b.filter(b => b[0] === g).length; if (c > n) { n = c; m = g; } } return m; };
const cost = (u, g) => Math.max(1, (COST[u.b.length] || 5) - (UNIT[u.k] && UNIT[u.k][1] === g ? 1 : 0));
const pure = (u, g) => u.b.length === 4 && u.b.every(b => b[0] === g);
function block(u, g, i) {
  if (u.god) return '已经蜕变，不再接受赐福';
  if (u.b.some(b => b[0] === g && b[1] === i)) return '已贴上';
  if (u.b.length >= 5) return '赐福牌已满';
  if (u.b.some(b => b[0] === RIVAL[g])) return `${G[g].n}与${G[RIVAL[g]].n}互为宿敌，不能共存`;
  if (S.fav[g] < cost(u, g)) return `${G[g].n}赐福不足`;
  if (pure(u, g) && fused(g) >= num(g)) return `${G[g].unit}已达容量上限`;
  return '';
}
const canOffer = (k, g) => { const c = S.c[k]; if (!c.own) return '此城不在治下'; if (c.god === g) return `此城已献给${G[g].n}`; if (S.gold < price(k, g)) return '金钱不足'; return ''; };
function log(i, a, b) { S.log.unshift([i, a, b, 1]); S.log.slice(1).forEach(l => l[3] = 0); }
function addUnit(g) { S.units.push({ id: S.nid++, k: 'katana_samurai', god: g, b: [0, 1, 2, 3, 4].map(i => [g, i]) }); }
function miles() {
  for (const g of GODS) NODES.forEach((n, i) => { if (num(g) >= n && !has(g + n)) { S.mile[g + n] = 1; if (MILE[g][i].unit) addUnit(g); queue.push({ g, i }); } });
  for (let n = 1; n <= 3; n++) if (low() >= n && !has('all' + n)) { S.mile['all' + n] = 1; queue.push({ all: n }); }
}
function offer(k, g) {
  const c = S.c[k]; if (canOffer(k, g)) return false;
  const got = c.first ? 0 : firstOf(k, g); S.gold -= price(k, g); c.god = g; S.fav[g] += got; c.first = 1; c.at = ++S.nid;
  log('event_ritual_positive', `献给${G[g].n}`, CITY[k].n); dropCity = k; bumpGod = g; miles(); return true;
}
function endTurn() {
  S.turn++; S.gold += income(); GODS.forEach(g => S.fav[g] += inc(g));
  if (!S.c.altdorf.own) { S.c.altdorf.own = 1; S.gold += 1800; log('event_city_positive', '攻占城市！', '阿尔道夫'); } else log('event_ritual_neutral', '诸神赐福', '第' + S.turn + '回合');
  bumpGod = null; draw(); $$('.favn').forEach(e => { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); });
}
const income = () => 2846;
function apply(u, g, i) {
  if (block(u, g, i)) return false;
  const p = pure(u, g); S.fav[g] -= cost(u, g); u.b.push([g, i]); pasted = u.b.length - 1; if (p) { u.god = g; log('event_military_positive', '部队蜕变', G[g].unit); } return true;
}

/* ---- 战役界面 ---- */
function med(g, x, y) {
  const k = g === 'tze' ? 'tzh' : g;
  return `<div class="med" data-t="count:${g}" style="${at(x, y)}">${im(`ui/w3_realm_icon_${G[g].v}.png`, 0, 4, 34, 34)}${im(`ui/auth_counter_frame_${k}.png`, 32, 1, 40, 40)}<div class="n cnt ${bumpGod === g ? 'bump' : ''}" data-g="${g}">${num(g)}</div></div>`;
}
function hud() {
  const c = S.c[S.sel], C = CITY[S.sel], P = PROV[C.prov];
  let h = '';
  for (const k of Object.keys(CITY)) if (CITY[k].lx) {
    const t = CITY[k], s = S.c[k], w = t.n.length * 22 + 54;
    if (s.god) h += `<img decoding="sync" class="rift" src="ui/w3_rift_icon_${s.god}.png" style="${at(t.x, t.y)}">`;
    h += `<div class="city ${S.sel === k ? 'sel' : ''}" style="${at(t.lx, t.ly)}"><button data-city="${k}" data-t="city:${k}" style="width:${w + 90}px"><span class="rib ${s.own ? '' : 'foe'}" style="width:${w}px">${t.n}</span>${ic('settlement_wall_integrity_' + (s.own ? 'green' : 'red'), 'wall')}<img decoding="sync" class="crest" src="art/crest_${s.own ? 'kuze' : 'emp'}.png">${s.god ? `<img decoding="sync" class="god" src="ui/w3_realm_icon_${G[s.god].v}.png" style="left:${w + 34}px">` : ''}</button></div>`;
  }
  h += '<div id="hud">';
  /* 左上菜单 */
  h += `<div class="abs" style="${at(0, 0, 420, 46)}background:url(ui/bar_mid.png) 0 0/320px 46px"></div>${im('ui/chs_bar_top_left_corner.png', 412, 0, 139, 52)}`;
  [['icon_menu', '菜单'], ['icon_question_mark', '帮助'], ['icon_events', '事件'], ['icon_camera_settings_small', '镜头设置'], ['icon_provinces', '行省'], ['icon_forces', '军队'], ['icon_stats_reset_small', '重新开始', 'reset']].forEach((b, i) =>
    h += `<button class="rs" ${b[2] ? `id="${b[2]}"` : ''} data-t="txt:${b[1]}" style="${at(18 + i * 54, 4)}">${ic(b[0], '')}</button>`);
  /* 顶栏：金钱与四神赐福 */
  h += im('ui/topbar.png', 566, 0, 860, 48) + `<div class="abs" data-t="gold" style="${at(634, 7)}font-size:22px;line-height:36px;white-space:nowrap">${ic('icon_treasury')} <span id="gold">${S.gold}</span> <span class="g">(+${income()})</span></div>`;
  GODS.forEach((g, i) => h += `<div class="abs" data-t="fav:${g}" style="${at(884 + i * 118, 7)}font-size:22px;line-height:36px;white-space:nowrap">${ic(pt(g))} <span class="favn" style="display:inline-block" data-g="${g}">${S.fav[g]}</span>${inc(g) ? ` <span class="g" style="font-size:18px">(+${inc(g)})</span>` : ''}</div>`);
  /* 四神献城数 */
  h += `<div class="abs" data-t="all" style="${at(727, 38, 467, 71)}background:url(ui/chs_bar_small_buttons.png)"></div>`;
  GODS.forEach((g, i) => { h += med(g, 797 + i * 86, 53); if (i) h += `<div class="col" style="${at(787 + i * 86, 53)}">:</div>`; });
  /* 右上 */
  h += `${im('ui/chs_bar_top_right.png', 1508, 0, 289, 60)}<div class="abs" style="${at(1794, 0, 126, 45)}background:url(ui/bar_mid.png) 0 0/320px 46px"></div>`;
  ['icon_missions', 'icon_forces', 'icon_provinces', 'icon_agent'].forEach((b, i) => h += `<button class="rs" style="${at(1640 + i * 50, 4)}">${ic(b, '')}</button>`.replace('<img decoding="sync" class=""', '<img decoding="sync" width="32" height="32" class=""'));
  h += im('art/crest_kuze.png', 1854, 0, 54, 62);
  h += `<div class="panel" style="position:absolute;${at(1560, 58, 360, 258)}"><img decoding="sync" src="art/minimap.webp" class="abs" style="left:-20px;top:-20px;width:340px;height:238px;object-fit:cover"></div>`;
  /* 事件 */
  h += `<div class="panel" style="position:absolute;${at(1560, 318, 360, 300)}"><div class="o" style="position:absolute;left:0;right:0;top:-18px;text-align:center;font-size:23px">事件信息</div>${im('ui/separator_skull2.png', -8, 14, 316, 14)}<div class="abs" style="left:-14px;top:30px;width:322px;height:224px;overflow:hidden">${S.log.slice(0, 3).map(l => `<div class="ev ${l[3] ? 'new' : ''}"><img decoding="sync" src="ui/${l[0]}.png">${l[1]}<br>${l[2]}</div>`).join('')}</div></div>`;
  /* 结束回合 */
  h += im('ui/end_turn_dial.png', 1652, 798, 236, 245) + im('ui/end_turn_dial_skip_frame.png', 1826, 877, 57, 75);
  h += `<button id="endturn" data-t="txt:结束回合" class="abs" style="${at(1728, 867, 95, 95)}background:url(ui/button_round_extra_large_active.png)">${im('ui/icon_end_turn.png', 16, 16, 63, 63)}</button>`;
  [[1704, 766, 'icon_tech', '科技'], [1775, 766, 'icon_diplomacy', '外交'], [1648, 809, 'icon_objectives', '目标'], [1622, 877, 'icon_missions', '任务']].forEach(b => h += `<button class="rh" data-t="txt:${b[3]}" style="${at(b[0], b[1])}">${ic(b[2], '')}</button>`);
  h += `<button class="rh" id="hudtenka" data-t="txt:天下布武" style="${at(1637, 944)}"><img decoding="sync" src="art/icon_king.png" style="height:44px"></button>`;
  h += `<div class="abs" style="${at(1786, 978, 90, 40)}font-size:23px;line-height:38px" data-t="txt:当前回合">${im('ui/icon_hourglass.png', 0, 4, 21, 30)}<span style="position:absolute;left:28px" id="turn">${S.turn}</span></div>`;
  h += `<div class="abs" style="${at(1690, 1024, 159, 48)}background:url(ui/end_turn_notifications.png) -43px -195px;text-align:center;line-height:46px;font-size:21px">可献祭城市</div>` + `<button class="abs" id="prevcity" style="${at(1645, 1026, 49, 45)}background:url(ui/button_cycle_arrow_active.png)"></button><button class="abs" id="nextcity" style="${at(1846, 1026, 49, 45)}background:url(ui/arrow_r_active.png)"></button>`;
  h += left(c, C, P) + bottom(C, P) + '</div>';
  $('#campaign').innerHTML = h;
}
function sec(y, h, t, body) { return `<div class="box" style="${at(-18, y, 296, h)}"></div><div class="abs" style="${at(-18, y, 296, h)}">${body}<div class="boxt" style="top:-4px;width:240px">${t}</div></div>`; }
function left(c, C, P) {
  let b, why = !c.own;
  if (why) b = `<div class="r" style="position:absolute;left:0;right:0;top:40px;text-align:center;line-height:27px">${C.n}<br>不在治下</div>`;
  else if (c.god) b = `<div class="${c.god}" style="position:absolute;left:0;right:0;top:36px;text-align:center;line-height:27px">${C.n}<br>已献给${G[c.god].n}</div><div class="abs" style="left:0;right:0;top:92px;text-align:center">${ic(pt(c.god))} <span class="g">(+${yieldOf(S.sel)})</span></div>`;
  else b = `<div class="g" style="position:absolute;left:0;right:0;top:36px;text-align:center;line-height:27px">${C.n}<br>尚未献城</div><div class="abs" data-t="yield" style="left:60px;right:60px;top:92px;text-align:center">${ic('icon_dae_undivided_points_large')} ${firstOf(S.sel)} <span class="g">(+${yieldOf(S.sel)})</span></div>`;
  GODS.forEach((g, i) => {
    const no = canOffer(S.sel, g), p = price(S.sel, g), x = 10 + i * 70;
    b += `<button class="orb ${c.god === g ? 'own' : ''}" data-offer="${g}" data-t="offer:${g}" ${no ? 'aria-disabled="true"' : ''} style="${at(x + 2, 122)}"><img decoding="sync" class="im" src="art/orb_${g}.png">${ic('button_round_medium_frame', 'f')}${c.god === g ? '<img decoding="sync" class="sel" src="ui/w3_button_round_large_frame.png" style="filter:brightness(2.4)">' : ''}</button>`;
    b += c.god === g ? im('ui/icon_check.png', x + 14, 178, 38, 38) : `<div class="pill" style="${at(x - 2, 184, 72)}"><span class="${!why && S.gold < p ? 'r' : why ? 'dim' : ''}">${p}</span></div>`;
  });
  b += `<button class="btnL" id="open" data-t="open" style="left:34px;top:222px;width:228px">天下布武</button>`;
  let h = `<div class="panel" id="left" style="position:absolute;${at(-6, 366, 332, 732)}">` + sec(-4, 278, '献城', b);
  h += sec(284, 88, '收入', `<div class="abs" style="left:18px;top:36px;font-size:21px">${ic('icon_income_plus')} ${P.inc}</div>`);
  h += sec(382, 90, '掌控力', `${im('ui/icon_public_order_' + (P.po < 0 ? 'negative' : 'positive') + '.png', 20, 42, 26, 26)}${im('ui/province_control_bar.png', 58, 43, 184, 26)}${im('ui/province_control_bar_tracker.png', 58 + 92 + P.po * .9 - 9, 35, 18, 42)}<span class="${P.po < 0 ? 'r' : 'g'}" style="position:absolute;left:250px;top:42px">${P.po > 0 ? '+' : ''}${P.po}</span>`);
  const gc = { kho: 'kho', tze: 'tze', nur: 'nur', sla: 'sla' };
  h += sec(482, 104, '腐蚀', ['vmp', 'skv', 'kho', 'nur', 'sla', 'tze', 'chs'].map((k, i) => { const v = gc[k] ? P.c.filter(q => S.c[q].god === k && S.c[q].own).length * 6 : 0; return `<img decoding="sync" class="abs" src="ui/icon_corruption_${k}.png" style="left:${16 + i * 39}px;top:36px;width:26px;${v ? '' : 'filter:grayscale(1) brightness(.6)'}"><span class="abs ${v ? '' : 'dim'}" style="left:${9 + i * 39}px;width:40px;top:64px;text-align:center">${v}</span>`; }).join(''));
  h += sec(596, 90, '行省效果', `<div class="abs" style="left:0;right:0;top:36px;display:flex;justify-content:center;gap:10px">${P.c.filter(q => S.c[q].god && S.c[q].own).map(q => `<img decoding="sync" style="pointer-events:auto" data-t="txt:${CITY[q].n}已献给${G[S.c[q].god].n}" src="ui/${pt(S.c[q].god)}.png">`).join('')}</div>`);
  return h + '</div>';
}
function bottom(C, P) {
  let h = `<div class="panel" style="position:absolute;${at(548, 782, 824, 214)}"></div><div class="abs" style="${at(787, 756, 346, 54)}background:url(ui/cycle.png);text-align:center;font-size:25px;line-height:51px">${C.prov}</div>`;
  h += `<button class="abs" id="pprev" style="${at(738, 758, 49, 45)}background:url(ui/button_cycle_arrow_active.png)"></button><button class="abs" id="pnext" style="${at(1134, 758, 49, 45)}background:url(ui/arrow_r_active.png)"></button>`;
  const tot = P.c.reduce((a, k) => a + CITY[k].b.length, 0), gap = 26; let x = 960 - (tot * 82 + gap * (P.c.length - 1)) / 2;
  P.c.forEach(k => {
    const t = CITY[k], s = S.c[k], w = t.b.length * 82 - 6;
    h += `<button class="btnM ${S.sel === k ? 'on' : ''}" data-city="${k}" style="left:${x}px;top:826px;width:${w}px">${t.n}</button>` + (t.cap ? im('ui/settlement_capital_plaque.png', x + w / 2 - 52, 801, 104, 35) : '');
    t.b.forEach((b, i) => h += `<div class="bl" style="left:${x + i * 82 + 1}px;top:874px"><img decoding="sync" class="i" src="ui/${b}.png">${im(`ui/settlement_silver_numeral_${t.lv[i]}.png`, 8, 50, [0, 12, 21, 29][t.lv[i]], 19)}</div>`);
    if (s.god) h += im(`ui/${pt(s.god)}.png`, x + w - 24, 830, 26, 26);
    x += w + gap + 6;
  });
  h += `<div class="abs" style="${at(726, 1009, 467, 71)}background:url(ui/chs_bar_small_buttons.png)"></div>`;
  ['icon_province_view', 'icon_recruit', 'icon_agent', 'icon_growth', 'icon_missions'].forEach((b, i) => h += `<button class="abs" style="${at(838 + i * 50, 1023, 44, 44)}background:url(ui/button_square_togle_${i ? 'active' : 'selected'}.png) center/44px;display:grid;place-items:center"><img decoding="sync" src="ui/${b}.png" style="max-width:32px;max-height:32px"></button>`);
  return h;
}

/* ---- 派系界面 ---- */
const HY = -40, BAY = { kho: [38.4, 73, 448], tze: [491.2, 531, 898], nur: [953, 982, 1368], sla: [1413.7, 1451, 1820] }, PIL = { kho: 37, tze: 489, nur: 940, sla: 1409, und: 1851 };
const ny = n => 846 - n * 128;
function node(x, y, icon, n, g, key, tip) {
  const v = g === 'tze' ? 'tzh' : g, on = has(key), prev = g === 'und' ? low() : num(g);
  const nx = !on && (g === 'und' ? n === [1, 2, 3].find(q => !has('all' + q)) : n === NODES.find(q => !has(g + q)));
  return `<div class="node ${on ? 'on' : nx ? 'next' : 'off'}" data-node="${key}" data-t="${tip}" style="${at(x - 30, y - 30)}">${ic('button_round__medium_spike_frame', 'bg')}<img decoding="sync" class="i ${icon.includes("uni_") ? "u" : ""}" src="${icon}"><div class="c" style="background-image:url(ui/auth_counter_frame_${v}.png)">${n}</div></div>`;
}
const uy = n => 846 - n * 213, YS = g => g === 'und' ? [uy, 3] : [ny, 5];
const fillH = (g, v) => { const [ys, max] = YS(g), H = 848 - ys(max) + 34; return v <= 0 ? 0 : Math.min(H - 26, 848 - ys(Math.min(v, max)) - 10); };
function track(g, v) {
  const [ys, max] = YS(g), x = PIL[g], top = ys(max) - 34, H = 848 - top, f = fillH(g, v);
  return `<div class="track" style="${at(x - 19, top, 38, H)}">${im('ui/w3_daemon_army_ability_bar_back.png', 6, 8, 26, H - 16)}<div class="fill" data-fill="${g}" style="height:${f}px;background:url(ui/vfill_${g}.png) center/13px 76px"></div><div class="fr"></div></div>`;
}
function frame(tab) {
  $('#pin').className = tab; let h = `<div id="title" class="abs">灭法四天</div>`;
  h += `<button class="tab ${tab === 'tenka' ? 'on' : ''}" data-tab="tenka" style="left:600px">天下布武</button><button class="tab ${tab === 'upgrade' ? 'on' : ''}" data-tab="upgrade" style="left:966px">兵种升级</button>`;
  GODS.forEach((g, i) => h += `<div class="res" data-t="fav:${g}" style="${at(46 + i * 134, 34)}background:url(ui/w3_points_${G[g].v}_banner.png)"><span class="favn" style="display:inline-block" data-g="${g}">${S.fav[g]}</span> <i class="g">${inc(g) ? `(+${inc(g)})` : ''}</i></div>`);
  h += `<button class="rs" data-t="help:${tab}" style="${at(1842, 30)}">${ic('icon_question_mark', '')}</button>`;
  return h + `<button class="rl" id="close" data-t="txt:返回战役" style="${at(929, 1000)}">${ic('icon_check', '')}</button>`;
}
const snap = () => ({ st: Object.fromEntries(GODS.map(g => [g, stage(g)])), n: { ...Object.fromEntries(GODS.map(g => [g, num(g)])), und: low() } });
function tenka() {
  const now = snap(), old = seen || now;
  let h = '';
  for (const g of GODS) {
    const b = BAY[g], st = old.st[g], c = b[0] + 222;
    for (let n = 1; n <= 3; n++) h += `<img decoding="sync" class="stat" data-st="${g}${n}" src="art/st${n}_${g}.webp" style="${at(b[0], 45.2 + HY, 445, 963)}opacity:${n === st ? 1 : 0}">`;
    h += `<div class="abs" data-t="deva:${g}" style="${at(b[1] + 60, 280, b[2] - b[1] - 120, 480)}"></div>`;
  }
  for (const g of GODS) {
    const b = BAY[g], c = b[0] + 222, L = cities(g);
    const more = L.length > 6 ? L.length - 5 : 0;   // 梁上挂得下六块，再多就收成一块
    L.slice(more ? more : 0).forEach((k, i) => { const s = [[1, 0], [0, 0], [0, 1], [1, 1], [0, 2], [1, 2]][i], x = s[0] ? b[1] + 6 + s[1] * 46 : b[2] - 50 - s[1] * 46, lost = !S.c[k].own; h += `<div class="tagx ${lost ? 'lost' : ''} ${dropCity === k ? 'drop' : ''}" data-tag="${k}" data-t="tag:${k}" style="${at(x, 112, 44, 148)}"><img decoding="sync" src="art/tag_${lost ? 'lost' : g}.png" style="width:44px;height:148px"><span class="w">${CITY[k].n}</span></div>`; });
    if (more) h += `<div class="tagx" data-t="rest:${g}" style="${at(b[1] + 98, 112, 44, 148)}"><img decoding="sync" src="art/tag_${g}.png" style="width:44px;height:148px"><span class="w">另${'零一二三四五六七八九十'[more] || more}座</span></div>`;
    h += track(g, old.n[g]); [2, 4].forEach(n => h += im(`ui/slot_pip_${num(g) >= n ? 'lit' : 'empty'}.png`, PIL[g] - 8, ny(n) - 8, 16, 16));
    NODES.forEach((n, i) => h += node(PIL[g], ny(n), MILE[g][i].unit ? `art/uni_${g}.png` : MILE[g][i].ic, n, g, g + n, `mile:${g}:${i}`));
    h += im(`ui/button_upgrade_${G[g].v}.png`, PIL[g] - 31, 852, 63, 63);
    h += `<div class="big" data-t="count:${g}" style="${at(c - 71, 772)}">${im(`ui/medal_${G[g].v}.png`, 0, 0, 141, 131)}<div class="n cnt ${bumpGod === g ? 'bump' : ''}" data-g="${g}">${num(g)}</div></div>`;
    h += `<div class="plate ${g}" style="${at(c - 125, 896)}">${G[g].n}</div><div class="eff ${num(g) ? 'g' : 'dim'}" style="${at(c - 150, 946, 300)}">${G[g].per.map(p => `${ic(p[0])}${p[1]}：+${p[2] * num(g)}%`).join('<br>')}</div>`;
  }
  h += track('und', old.n.und); COMBO.forEach((m, i) => h += node(PIL.und, uy(i + 1), m.ic, i + 1, 'und', 'all' + (i + 1), 'combo:' + i));
  h += im('ui/button_upgrade_undivided.png', PIL.und - 31, 852, 63, 63) + `<div class="abs" data-t="all" style="${at(PIL.und - 31, 852, 63, 63)}"></div>`;
  $('#chrome').innerHTML = frame('tenka'); $('#pbody').innerHTML = h; seen = now;
  if (JSON.stringify(old) !== JSON.stringify(now)) setTimeout(() => {
    for (const g of [...GODS, 'und']) { const f = $(`[data-fill=${g}]`); if (f) f.style.height = fillH(g, now.n[g]) + 'px'; }
    for (const g of GODS) if (old.st[g] !== now.st[g]) { for (let n = 1; n <= 3; n++) { const e = $(`[data-st=${g}${n}]`); if (e) e.style.opacity = +(n === now.st[g]); } if (now.st[g] > old.st[g] && $('#pbody')) { const e = document.createElement('div'); e.className = 'full'; e.style.pointerEvents = 'none'; $('#pbody').appendChild(e); fx(g, BAY[g][0] + 222, 850, 420, e); setTimeout(() => e.remove(), 1900); } }
  }, 260);
}
function eff(g, i, c = 'g') { const t = TAL[g][i]; return `<div class="${c}" style="white-space:nowrap">${ic(t[1])} ${t[2]}</div>`; }
function upgrade() {
  const u = cur(), g0 = lead(u), full = g0 && u.b.every(b => b[0] === g0);
  let h = `<div class="full" style="background:rgba(0,0,0,${g0 ? .58 : .3})"></div>`;
  if (g0) h += `<img decoding="sync" src="art/gaze${Math.max(1, stage(g0))}_${g0}.webp" class="abs" id="gaze" style="left:326px;top:-92px;width:900px">`;
  h += im('ui/nag_lord_of_undeath_panel_darkener.png', 0, 0, 1888, 1056);
  /* 左：部队 */
  h += `<div class="box" style="${at(28, 150, 384, 800)}"></div><div class="boxt" style="left:220px;top:145px;width:310px">久世景隆的军队</div>`;
  S.units.slice(0, 15).forEach((w, i) => {
    const x = 50 + i % 5 * 68, y = 194 + (i / 5 | 0) * 154;
    h += `<button class="uc" data-u="${w.id}" data-t="unit:${w.id}" style="${at(x, y)}"><img decoding="sync" class="p" src="${ucard(w)}">${ic('unit_card_frame_plain', 'fr')}${ic('unit_card_selected_hover', 'fr h')}${w.id === u.id ? ic('unit_card_selected', 'fr') : ''}${[0, 1, 2, 3, 4].map(n => w.b[n] ? `<img decoding="sync" class="mk" src="ui/dp_chaos_icons_${G[w.b[n][0]].v}.png" style="left:${n * 12 - 1}px">` : `<img decoding="sync" class="mk" src="ui/slot_pip_empty.png" style="left:${n * 12 - 1}px;opacity:.8">`).join('')}</button>`;
  });
  h += `<div class="boxt" style="left:220px;top:664px;width:310px">赐福效果</div><div class="abs" style="${at(54, 710, 340, 230)}font-size:21px;line-height:38px">${u.b.map(b => eff(b[0], b[1])).join('') || '<div class="dim">尚无赐福</div>'}</div>`;
  /* 中：部队与赐福牌位 */
  const cx = 776, two = !u.god && g0 && full;
  h += `<div class="abs" style="${at(cx - 140, 452, 280, 39)}background:url(ui/subtitle.png);text-align:center;font-size:23px;line-height:37px" id="uname">${uname(u)}</div>`;
  const card = (x, src, gh, id) => `<div class="card ${gh}" id="${id}" style="${at(x, 498)}" data-t="${gh ? 'target:' + g0 : 'unit:' + u.id}"><img decoding="sync" class="p" src="${src}"><img decoding="sync" class="fr" src="ui/unit_card_frame_plain.png"></div>`;
  h += card(two ? cx - 200 : cx - 63, ucard(u), '', 'ucard');
  if (two) {
    h += im('ui/arrow_r_active.png', cx - 25, 608, 49, 45) + card(cx + 74, `art/${G[g0].card}.webp`, 'ghost', 'utarget');
    h += `<div class="abs ${g0}" style="${at(cx + 54, 498 + 232, 166)}text-align:center;font-size:20px">${G[g0].unit}</div><div class="pill" style="${at(cx + 97, 503, 80)}" data-t="cap:${g0}">${ic('unit_cap_icon')}<span class="${fused(g0) >= num(g0) ? 'r' : ''}">${fused(g0)}/${num(g0)}</span></div>`;
  }
  for (let i = 0; i < 5; i++) { const b = u.b[i], x = cx - 235 + i * 97; h += `<div class="slot ${pasted === i ? 'paste' : ''}" style="${at(x, 778)}" ${b ? `data-t="tal:${b[0]}:${b[1]}"` : 'data-t="slot"'}>${b ? `<img decoding="sync" class="t" src="art/tal_${b[0]}_${b[1]}.webp"><div class="nm ink-${b[0]}">${TAL[b[0]][b[1]][0]}</div>` : '<div class="e"></div>'}</div>`; }
  /* 右：四神赐福牌 */
  GODS.forEach((g, r) => {
    const y = 146 + r * 202, ch = !u.god && u.b.some(b => b[0] === RIVAL[g]);
    h += `<div class="abs" style="${at(1168, y - 6, 700, 196)}border:14px solid transparent;border-image:url(ui/box.png) 30 fill stretch"></div>`;
    h += `<div class="big" data-t="fav:${g}" style="${at(1172, y + 4)}">${im(`ui/tab_upgrade_frame_${G[g].v}.png`, 0, 0, 141, 131)}${im(`ui/button_upgrade_${G[g].v}.png`, 40, 31, 63, 63)}</div>`;
    h += `<div class="abs" style="${at(1180, y + 136, 112)}text-align:center;font-size:23px;font-weight:600;white-space:nowrap">${ic(pt(g))} ${S.fav[g]} <span class="g" style="font-weight:400;font-size:18px">${inc(g) ? `(+${inc(g)})` : ''}</span></div>`;
    TAL[g].forEach((t, i) => {
      const no = block(u, g, i), used = u.b.some(b => b[0] === g && b[1] === i), n = cost(u, g), open = !u.god && u.b.length < 5 && !ch && !used;
      h += `<button class="tal ${used ? 'used' : ''}" data-tal="${g}:${i}" data-t="tal:${g}:${i}" ${no ? 'aria-disabled="true"' : ''} style="${at(1318 + i * 90, y + 6)}"><img decoding="sync" class="t" src="art/tal_${g}_${i}.webp" ${open ? 'style="filter:none"' : ''}><div class="nm ink-${g}">${t[0]}</div>${open ? `<div class="co ${S.fav[g] < n ? 'no' : ''}">${ic(pt(g))} ${n}</div>` : ''}${used ? ic('icon_check', 'ck') : ''}${ch ? ic('w3_notcompatible_lord_overlay', 'ch') : ''}</button>`;
    });
  });
  $('#chrome').innerHTML = frame('upgrade'); $('#pbody').innerHTML = h; pasted = null;
}

/* ---- 弹窗 ---- */
function modal(h) { $('#modal').innerHTML = h; $('#modal').classList.remove('hide'); hideTip(); }
function shut() { $('#modal').classList.add('hide'); $('#modal').innerHTML = ''; busy = false; next(); }
const yn = `<button class="rb" id="yes" style="left:calc(50% - 76px);bottom:-20px">${ic('icon_check', '')}</button><button class="rb" id="no" style="left:calc(50% + 20px);bottom:-20px">${ic('icon_cross', '')}</button>`;
function askOffer(g) {
  const k = S.sel, c = S.c[k], p = price(k, g), n = num(g) + 1; if (canOffer(k, g)) return; pend = () => { const t = CITY[k]; offer(k, g); draw(); fx(g, t.x, t.y + 40, 230); setTimeout(next, 1500); busy = true; setTimeout(() => { busy = false; next(); }, 1450); };
  const m = NODES.indexOf(n), a = Object.fromEntries(GODS.map(q => [q, num(q) + (q === g ? 1 : 0) - (c.god === q ? 1 : 0)]));
  modal(`<div class="dlg" style="width:700px;height:440px"><div class="dt">献给${G[g].n}</div><div class="abs" style="left:0;right:0;top:14px;text-align:center;font-size:23px">将<span class="y">${CITY[k].n}</span>献给<span class="${g}">${G[g].n}</span>？</div>
   <img decoding="sync" class="abs" src="art/orb_${g}.png" style="left:26px;top:76px;width:110px"><img decoding="sync" class="abs" src="ui/w3_button_round_large_frame.png" style="left:18px;top:68px;width:126px">
   <div class="abs" style="left:176px;top:62px;font-size:21px;line-height:34px;white-space:nowrap">花费：${ic('icon_income')} ${p}<br>${c.first ? '<span class="dim">此城已领过首次献城的赐福</span>' : `首次献城：${ic(pt(g))} <span class="g">+${firstOf(k, g)}</span>`}<br>每回合：${ic(pt(g))} <span class="g">+${yieldOf(k)}</span><br>${G[g].per.map(q => `${ic(q[0])} <span class="g">${q[1]}：+${q[2]}%</span>`).join('　')}${m >= 0 && !has(g + n) ? `<br><span class="y">${G[g].deva}·${STAGE[m + 1]}</span>　${MILE[g][m].fx}` : ''}</div>
   <div class="abs" style="left:0;right:0;top:276px;text-align:center;font-size:28px;font-weight:600">${GODS.map(q => `<span class="${q}">${a[q]}</span>`).join('<span class="dim"> : </span>')}</div>${yn}</div>`);
}
function askFuse(u, g, i) {
  pend = () => { apply(u, g, i); draw(); fuseFx(g); };
  modal(`<div class="dlg" style="width:620px;height:430px"><div class="dt">蜕变</div><div class="abs" style="left:0;right:0;top:10px;text-align:center;font-size:23px">${uname(u)}将蜕变为<span class="${g}">${G[g].unit}</span></div>
   <div class="card" style="left:120px;top:52px"><img decoding="sync" class="p" src="${ucard(u)}"><img decoding="sync" class="fr" src="ui/unit_card_frame_plain.png"></div><img decoding="sync" class="abs" src="ui/arrow_r_active.png" style="left:256px;top:160px"><div class="card" style="left:314px;top:52px"><img decoding="sync" class="p" src="art/${G[g].card}.webp"><img decoding="sync" class="fr" src="ui/unit_card_frame_plain.png"></div>${yn}</div>`);
}
function next() {
  if (busy || !queue.length || !$('#modal').classList.contains('hide')) return; busy = true; const q = queue.shift(), a = q.all, m = a ? COMBO[a - 1] : MILE[q.g][q.i];
  modal(`<div class="dlg" id="event" style="width:800px;height:700px"><div class="dt">${a ? m.n : G[q.g].deva + '·' + STAGE[q.i + 1]}</div><div class="abs" style="left:18px;top:6px;width:704px;height:398px;background:#000"><img decoding="sync" class="abs" style="left:2px;top:2px;width:700px;height:394px" src="art/${a ? 'ev_all' + a : 'ev' + (q.i + 1) + '_' + q.g}.webp"></div><div class="abs" style="left:14px;top:2px;width:712px;height:406px;border:30px solid transparent;border-image:url(ui/panel_back_border.png) 30 stretch"></div>
   <div class="abs dim" style="left:44px;right:44px;top:436px;text-align:center;font-size:21px;line-height:31px">${m.t}</div><div class="box" style="left:18px;top:512px;width:704px;height:74px"></div><div class="abs" style="left:18px;top:512px;width:704px;height:74px;display:flex;align-items:center;justify-content:center;gap:14px;font-size:22px;line-height:28px"><img decoding="sync" src="${m.unit ? `art/uni_${q.g}.png` : m.ic}" style="height:50px"><span class="g">${m.fx}</span></div>
   <button class="btnL" id="ok" style="left:255px;top:600px;width:230px">收下</button></div>`);
}
function fx(g, x, y, w, layer = $('#campaign')) { const e = document.createElement('img'); e.src = `art/fx_${g}.webp`; e.className = 'fx'; const H = w * 2; e.style.cssText = `left:${x - w / 2}px;top:${y - H}px;width:${w}px;height:${H}px`; layer.appendChild(e); setTimeout(() => e.remove(), 1800); }
function fuseFx(g) { const c = $('#ucard'); if (!c) return; c.classList.add('flash'); fx(g, 776, 800, 330, $('#pbody')); $('#uname').classList.add('flash'); }

/* ---- 提示框 ---- */
const tipFn = {
  txt: a => a, gold: () => `<h4>金钱</h4>每回合收入：<span class="g">+${income()}</span>`,
  fav: g => `<h4>${G[g].n}赐福</h4>${ic(pt(g))} ${S.fav[g]}　每回合：<span class="g">+${inc(g)}</span><div class="sp"></div>${cities(g).map(k => S.c[k].own ? `<p>${CITY[k].n}：<span class="g">+${yieldOf(k)}</span></p>` : `<p class="dim">${CITY[k].n}：已失守</p>`).join('') || '<p class="dim">尚无祭城</p>'}<div class="sp"></div><p>用来为部队贴上${G[g].n}的赐福牌</p>`,
  count: g => `<h4>献给${G[g].n}的城市：${num(g)}</h4>${G[g].per.map(p => `<p class="g">${ic(p[0])} ${p[1]}：所有部队+${p[2] * num(g)}%</p>`).join('')}<div class="sp"></div><p>${ic('unit_cap_icon')} ${G[g].unit}：${fused(g)}/${num(g)}</p>${nextMile(g)}`,
  all: () => `<h4>四神献城</h4><p>${GODS.map(g => `<span class="${g}">${G[g].n} ${num(g)}</span>`).join('　')}</p><div class="sp"></div>${COMBO.map((m, i) => `<p class="${has('all' + (i + 1)) ? 'g' : 'dim'}">四神各${i + 1}座：${m.fx.replace('<br>', '，')}</p>`).join('')}`,
  city: k => { const s = S.c[k], c = CITY[k]; return `<h4>${c.n}</h4><p>行省：${c.prov}</p><p>${s.own ? s.god ? `<span class="${s.god}">已献给${G[s.god].n}</span>` : '<span class="g">尚未献城</span>' : '<span class="r">瑞克领</span>'}</p>`; },
  tag: k => { const s = S.c[k], c = CITY[k]; return `<h4>${c.n}</h4><p>${c.prov}${c.cap ? '首府' : ''}</p>` + (s.own ? `<p>${ic(pt(s.god))} 每回合：<span class="g">+${yieldOf(k)}</span></p>` : `<p class="r">已失守，不计入献城数</p><p>收复后仍归${G[s.god].n}</p>`); },
  rest: g => `<h4>献给${G[g].n}的城市</h4>` + cities(g).slice(0, -5).map(k => `<p class="${S.c[k].own ? '' : 'dim'}">${CITY[k].n}${S.c[k].own ? '' : '（已失守）'}</p>`).join(''),
  offer: g => { const k = S.sel, c = S.c[k], w = canOffer(k, g); return `<h4>献给${G[g].n}</h4><p>${c.first ? '<span class="dim">此城已领过首次献城的赐福</span>' : `首次献城：${ic(pt(g))} <span class="g">+${firstOf(k, g)}</span>`}</p><p>每回合：${ic(pt(g))} <span class="g">+${yieldOf(k)}</span></p>${G[g].per.map(p => `<p class="g">${ic(p[0])} ${p[1]}：所有部队+${p[2]}%</p>`).join('')}${nextMile(g)}${w ? `<div class="sp"></div><p class="r">${w}</p>` : ''}`; },
  yield: () => `<h4>献城所得</h4><p>首次献城：<span class="g">+${firstOf(S.sel)}</span></p><p>每回合：<span class="g">+${yieldOf(S.sel)}</span></p><div class="sp"></div><p>献给哪位神，便得哪位神的赐福</p>`,
  open: () => `<h4>天下布武</h4>查看四神献城、里程碑与兵种升级`,
  mile: (g, i) => { i = +i; const m = MILE[g][i], n = NODES[i]; return `<h4>${G[g].deva}·${STAGE[i + 1]}</h4><p class="${has(g + n) ? 'g' : ''}">${m.fx}</p><div class="sp"></div><p class="${has(g + n) ? 'dim' : num(g) >= n ? 'g' : 'r'}">${has(g + n) ? '已达成' : `献给${G[g].n}的城市：${num(g)}/${n}`}</p>`; },
  combo: i => { i = +i; const m = COMBO[i]; return `<h4>${m.n}</h4><p class="${has('all' + (i + 1)) ? 'g' : ''}">${m.fx}</p><div class="sp"></div>${has('all' + (i + 1)) ? '<p class="dim">已达成</p>' : GODS.map(g => `<p class="${num(g) > i ? 'g' : 'r'}">献给${G[g].n}的城市：${num(g)}/${i + 1}</p>`).join('')}`; },
  deva: g => `<h4>${G[g].deva}</h4><p class="${g}">${G[g].n}${stage(g) ? '·' + STAGE[stage(g)] : ''}</p>${nextMile(g)}`,
  unit: id => { const u = S.units.find(w => w.id === +id); return `<h4>${uname(u)}</h4>${u.god ? `<p class="${u.god}">${G[u.god].n}神赐部队</p>` : `<p>${ic('dp_chaos_icons_' + G[UNIT[u.k][1]].v)} 贴${G[UNIT[u.k][1]].n}赐福牌时花费-1</p>`}${u.b.length ? '<div class="sp"></div>' + u.b.map(b => eff(b[0], b[1])).join('') : ''}`; },
  target: g => `<h4>${G[g].unit}</h4><p>${G[g].utype}</p><div class="sp"></div><p>集齐5张${G[g].n}赐福牌后蜕变</p><p>${ic('unit_cap_icon')} ${fused(g)}/${num(g)}</p>`,
  cap: g => `<h4>部队容量</h4><p>${G[g].unit}：${fused(g)}/${num(g)}</p><div class="sp"></div><p>每有一座献给${G[g].n}的城市，容量+1</p>`,
  slot: () => `<h4>空赐福位</h4><p>每支部队最多5张赐福牌</p>`,
  tal: (g, i) => { const t = TAL[g][+i], u = cur(), w = block(u, g, +i); return `<h4>${t[0]}</h4>${eff(g, +i)}<div class="sp"></div><p class="dim">${t[3]}</p>${w ? `<div class="sp"></div><p class="${w === '已贴上' ? 'g' : 'r'}">${w}</p>` : pure(u, g) ? `<div class="sp"></div><p class="${g}">贴上后蜕变为${G[g].unit}</p>` : ''}`; },
  help: t => t === 'tenka' ? '<h4>天下布武</h4><p>每献一座城，对应神像前便多一块城名木札</p><p>城数不会被消耗；城市失守后不计数，收复后恢复</p><p>已达成的里程碑不会收回</p>' : `<h4>兵种升级</h4><p>每支部队最多5张赐福牌，贴上后不能取下</p><p>恐虐与色孽、奸奇与纳垢不能共存</p><p>集齐同一位神的5张，蜕变为该神的神赐部队</p>`
};
function nextMile(g) { const i = NODES.findIndex(n => !has(g + n)); return i < 0 ? '' : `<div class="sp"></div><p>下一里程碑：<span class="y">${NODES[i]}座</span></p><p>${MILE[g][i].fx}</p>`; }
let mx = 0, my = 0, scale = 1, tipEl = null;
function hideTip() { $('#tip').classList.add('hide'); tipEl = null; }
function showTip(e) {
  const t = e.target.closest && e.target.closest('[data-t]'); if (!t) return hideTip();
  const r = $('#stage').getBoundingClientRect(); mx = (e.clientX - r.left) / scale; my = (e.clientY - r.top) / scale; const T = $('#tip');
  if (tipEl !== t) { tipEl = t; const [k, ...a] = t.dataset.t.split(':'); T.innerHTML = tipFn[k](...a); T.classList.remove('hide'); T.style.minWidth = k === 'txt' ? '0' : '220px'; }
  const w = T.offsetWidth, h = T.offsetHeight; T.style.left = Math.min(mx + 22, 1912 - w) + 'px'; T.style.top = (my + 26 + h > 1072 ? Math.max(6, my - h - 10) : my + 26) + 'px';
}

/* ---- 画面切换与输入 ---- */
function draw() { hideTip(); hud(); $('#panel').classList.toggle('hide', view === 'campaign'); if (view === 'tenka') tenka(); if (view === 'upgrade') upgrade(); }
function go(v) { if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v); view = v; draw(); if (v === 'tenka' && dropCity) setTimeout(() => { dropCity = null; bumpGod = null; }, 1300); }
function route() { const v = location.hash.slice(1); view = ['campaign', 'tenka', 'upgrade'].includes(v) ? v : 'campaign'; draw(); }
function cycle(d) { const L = Object.keys(CITY).filter(k => CITY[k].lx && S.c[k].own && !S.c[k].god), A = L.length ? L : Object.keys(CITY).filter(k => CITY[k].lx), i = A.indexOf(S.sel); S.sel = A[(i + d + A.length) % A.length]; draw(); }
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let b;
  if (q('#modal')) { if (q('#yes')) { const p = pend; pend = null; $('#modal').classList.add('hide'); p(); } else if (q('#no')) { pend = null; shut(); } else if (q('#ok')) { shut(); draw(); } return; }
  if ((b = q('[data-tag]')) && CITY[b.dataset.tag].lx) { S.sel = b.dataset.tag; return go('campaign'); }
  if (b = q('[data-city]')) { S.sel = b.dataset.city; return draw(); }
  if ((b = q('[data-offer]')) && !b.ariaDisabled) return askOffer(b.dataset.offer);
  if (q('#open') || q('#hudtenka')) return go('tenka');
  if (q('#close')) return go('campaign');
  if (b = q('[data-tab]')) return go(b.dataset.tab);
  if (q('#endturn')) return endTurn();
  if (q('#reset')) { S = fresh(); seen = null; queue = []; busy = false; dropCity = bumpGod = null; return go('campaign'); }
  if (q('#prevcity')) return cycle(-1); if (q('#nextcity')) return cycle(1);
  if (q('#pprev') || q('#pnext')) { S.sel = CITY[S.sel].prov === '韦斯特领' ? 'altdorf' : 'marienburg'; return draw(); }
  if (b = q('[data-u]')) { S.u = +b.dataset.u; return draw(); }
  if ((b = q('[data-tal]')) && !b.ariaDisabled) { const [g, i] = b.dataset.tal.split(':'), u = cur(); if (pure(u, g)) return askFuse(u, g, +i); apply(u, g, +i); return draw(); }
});
document.addEventListener('mousemove', showTip); document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#modal').classList.contains('hide')) { if ($('#no')) $('#no').click(); } else if (view !== 'campaign') go('campaign'); } });
function fit() { scale = Math.min(innerWidth / 1920, innerHeight / 1080); $('#stage').style.transform = `translate(${(innerWidth - 1920 * scale) / 2}px,${(innerHeight - 1080 * scale) / 2}px) scale(${scale})`; }
for (const g of GODS) { for (const n of [1, 2, 3]) for (const p of ['st', 'gaze', 'ev']) new Image().src = `art/${p}${n}_${g}.webp`; for (const n of [0, 1, 2, 3, 4, 5]) new Image().src = `art/tal_${g}_${n}.webp`; new Image().src = `art/fx_${g}.webp`; new Image().src = `art/${G[g].card}.webp`; }
for (const u of ['art/hall.webp', 'art/tag_lost.png', 'ui/tab_hover.png', 'ui/btnL_hover.png', 'ui/btnR_hover.png']) new Image().src = u;
addEventListener('resize', fit); addEventListener('hashchange', route); fit(); route();
