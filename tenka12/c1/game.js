const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
let S;                                   // 全部战局状态
const ALLC = () => PROVINCES.flatMap(p => p.cities);
const city = id => ALLC().find(c => c.id === id);
const provOf = id => PROVINCES.findIndex(p => p.cities.some(c => c.id === id));

function newGame() {
  let uid = 0; const mk = (k, bless = []) => k[0] === '@' ? { id: ++uid, form: k.slice(1), key: null, bless: [], born: 1 } : { id: ++uid, key: k, form: null, bless };
  S = { turn: 44, gold: 9000, fav: { kho: 40, tze: 38, nur: 34, sla: 0 }, own: {}, ever: {}, claimed: { kho: 1, tze: 1, nur: 1, sla: 0, keep: 0 }, sel: 'marienburg', prov: 0,
    army: ARMIES.map(a => ({ name: a.name, units: a.units.map(k => mk(k)) })), unit: 1, raise: {}, log: [], busy: false };
  ALLC().forEach(c => { S.own[c.id] = c.god || null; S.ever[c.id] = !!c.god; });
  S.army[0].units[0].bless = [{ g: 'kho', n: 0 }, { g: 'kho', n: 1 }];
  S.log = [{ i: 'event_city_positive', a: '占领城镇', b: '玛丽恩堡，韦斯特领' }, { i: 'event_military_positive', a: '部队招募', b: '久世景隆' }, { i: 'event_diplomacy_negative', a: '宣战', b: '布列塔尼亚王国' }];
}
/* ---------- 规则 ---------- */
const count = g => Object.values(S.own).filter(x => x === g).length;
const counts = () => Object.fromEntries(GODS.map(g => [g, count(g)]));
const reach = k => k === 'keep' ? Math.min(...GODS.map(count)) : count(k);
const cost = g => { const c = 1500 + 500 * count(g); return S.claimed.tze >= 3 ? c * .75 : c; };
const favIn = g => ALLC().filter(c => S.own[c.id] === g).reduce((a, c) => a + TIER[c.tier].turn, 0);
const income = () => ALLC().reduce((a, c) => a + c.gold, 0) - 230;
const units = () => S.army.flatMap(a => a.units);
const unit = id => units().find(u => u.id === id);
const uname = u => u.form ? FORM[u.form].name : UNIT[u.key][0];
const ucls = u => u.form ? FORM[u.form].cls : UNIT[u.key][1];
const ucard = u => u.form ? FORM[u.form].card : `art/uc_${u.key}.webp`;

function whyOffer(id, g) {
  if (S.own[id] === g) return `${city(id).name}已归${GOD[g].name}`;
  if (S.gold < cost(g)) return '资金不足，无法献祭';
  return null;
}
function offer(id, g) {                  // 献祭：返回本次发放的内容
  if (whyOffer(id, g)) return null;
  const c = city(id), first = !S.ever[id], out = { id, g, from: S.own[id], first, gain: 0, miles: [] };
  S.gold -= cost(g); S.own[id] = g; S.ever[id] = true;
  if (first) { out.gain = TIER[c.tier].first; S.fav[g] += out.gain; }
  for (const k of [g, 'keep']) while (S.claimed[k] < 3 && reach(k) >= STEPS[k][S.claimed[k]]) {
    const i = S.claimed[k]++, m = MILE[k][i]; if (!(k in S.raise)) S.raise[k] = i; out.miles.push([k, i]);
    if (m.recruit) S.army[0].units.push({ id: Math.max(...units().map(u => u.id)) + 1, form: m.recruit, key: null, bless: [], born: 1 });
  }
  S.log.unshift({ i: 'event_rite_positive', a: `献祭${GOD[g].name}`, b: `${c.name}，${PROVINCES[provOf(id)].name}` });
  out.miles.forEach(([k, i]) => S.log.unshift({ i: 'event_ritual_positive', a: '天下布武', b: MILE[k][i].name }));
  return out;
}
function endTurn() {
  S.turn++; S.gold += income(); GODS.forEach(g => S.fav[g] += favIn(g));
  const t = GODS.reduce((a, g) => a + favIn(g), 0); if (t) S.log.unshift({ i: 'event_province_positive', a: '祭城供奉', b: `第${S.turn}回合` });
}
const capMax = () => 3 + (S.claimed.keep >= 2 ? 1 : 0), capUsed = g => units().filter(u => u.form === g).length;   // 四神专属部队每神容量
function whyBless(uid, g, n) {
  const u = unit(uid);
  if (u.form) return '已受神恩蜕变';
  if (u.bless.some(b => b.g === g && b.n === n)) return '已贴上';
  if (u.bless.length >= 5) return '赐福牌已满';
  if (u.bless.some(b => b.g === RIVAL[g])) return `已受${GOD[RIVAL[g]].name}赐福，${GOD[g].name}不容`;
  if (u.bless.length === 4 && u.bless.every(b => b.g === g) && capUsed(g) >= capMax()) return `${FORM[g].name}容量已满`;
  if (S.fav[g] < BCOST[n]) return `${GOD[g].fav}不足`;
  return null;
}
function bless(uid, g, n) {
  if (whyBless(uid, g, n)) return null;
  const u = unit(uid); S.fav[g] -= BCOST[n]; u.bless.push({ g, n });
  const pure = u.bless.length === 5 && u.bless.every(b => b.g === g);
  if (pure) { u.was = u.key; u.form = g; }
  return { pure };
}

/* ---------- 组件 ---------- */
const ic = (n, w = 24) => `<img src="ui/eb/${n}.png" style="width:${w}px">`;
const favImg = (g, h = 26) => `<img src="${GOD[g].favIcon}" style="height:${h}px">`;
const mark = (g, w) => `<img src="ui/w3/reign_of_chaos_${g}_symbol.png"${w ? ` style="width:${w}px;height:${w}px"` : ''}>`;
const plus = n => `<span class="${n ? 'g' : 'm'}">(+${n})</span>`;
const plate = (x, y) => `<div class="plate" style="left:${x}px;top:${y}px" data-count>${GODS.map((g, i) => `<span data-tip="god:${g}" style="left:${[72, 123, 174, 225][i]}px"><img src="ui/w3/realm_icon_${LONG[g]}.png"><b class="num" data-c="${g}">${count(g)}</b></span>`).join('')}</div>`;
const sect = (t, body, h, style = '') => `<div class="sect" style="height:${h}px;margin-bottom:26px;${style}"><i></i><h4>${t}</h4><div>${body}</div></div>`;

/* ---------- 战役 ---------- */
function renderCampaign() {
  const p = PROVINCES[S.prov], c = city(S.sel), own = S.own[S.sel], god = own && GOD[own];
  const cap = p.cities, wid = cap.map(x => x.cap ? 380 : 270), W = wid.reduce((a, b) => a + b) + 60, x0 = (1290 - W) / 2;
  $('#campaign').innerHTML = `
  <div id="map" class="abs" style="transform:translateX(${p.ox}px)"><img src="art/map_${p.id}.webp" width="2272" height="1080">
    ${p.cities.map(q => { const g = S.own[q.id]; return `<div class="city ${q.id === S.sel ? 'sel' : ''}" style="left:${q.x}px;top:${q.y}px">
      ${q.id === S.sel ? '<div class="ring"><img src="ui/d/end_turn_selected_spinner.png"></div>' : ''}
      ${g ? `<img class="fire" src="art/fx_${g}.webp">` : ''}
      <div class="hit" data-city="${q.id}" data-tip="city:${q.id}"></div>
      <div class="lab" style="pointer-events:none"><div class="scroll">${q.name}</div><img class="shield" src="art/crest_shield.webp"><img class="tier" src="ui/d/settlement_silver_numeral_${q.tier}.png">${g ? `<img class="mark" src="ui/w3/rift_icon_${g}.png" style="width:56px;height:58px;top:-2px;left:216px">` : ''}</div></div>`; }).join('')}
    <div class="army" style="left:${[1010, 1330, 1290][S.prov]}px;top:${[610, 640, 640][S.prov]}px">${S.prov === 0 ? '<img src="art/army_banner.webp"><div class="nm">久世 景隆</div>' : ''}</div>
  </div>
  <div class="abs topL"><div class="bar" style="left:0;width:240px"></div><img class="abs" src="art/bar_oni.png" style="left:216px;top:0">
    <div class="bts">${[['ui/d/icon_menu.png', '菜单'], ['ui/d/icon_question_mark.png', '帮助'], ['ui/d/icon_events.png', '事件'], ['ui/w3/icon_stats_reset_small.png', '重新开始', 'reset']].map(b => `<button class="rb t" ${b[2] ? `id="${b[2]}"` : ''} data-tip="t:${b[1]}"><img src="${b[0]}"></button>`).join('')}</div></div>
  <div class="abs topC"><div class="bar"><img src="ui/w3/bar_top_c_l.png"><i></i><img src="ui/w3/bar_top_c_r.png"></div>
    <div class="res" style="left:30px" data-tip="gold"><span class="chest"><img src="ui/d/icon_treasury_finance_button.png" style="width:34px"></span><span class="num" id="gold">${S.gold}</span>${`<span class="g">(+${income()})</span>`}</div>
    ${GODS.map((g, i) => `<div class="res" style="left:${[226, 320, 748, 846][i]}px" data-tip="fav:${g}">${favImg(g, 25)}<span class="num" data-f="${g}">${S.fav[g]}</span></div>`).join('')}
    ${plate(408, 0)}</div>
  <div class="abs topR"><div class="bar" style="right:0;width:360px"></div><img class="abs" src="art/bar_oni.png" style="right:340px;top:0;transform:scaleX(-1)">
    <div class="mini"><div class="pic" style="background-image:url(art/mm_${p.id}.webp)"></div>${p.cities.map(q => `<img class="mk" src="ui/x/mk_${S.own[q.id] || 'own'}.png" style="left:${q.mx}%;top:${q.my}%">`).join('')}<div class="fr"></div></div>
    <div class="abs" style="right:84px;top:3px;display:flex;gap:9px">${['ui/d/icon_events.png', 'ui/d/icon_provinces.png', 'ui/d/icon_objectives_small.png'].map(i => `<button class="rb t"><img src="${i}"></button>`).join('')}</div>
    <img class="abs" src="art/crest.webp" style="right:8px;top:0;width:66px">
    <div class="ev"><div class="abs b-tile" style="inset:-4px 0 0 0;opacity:.8;height:212px"></div><div class="abs b-panel" style="inset:-14px 0 0 0;height:226px"></div><div class="abs" style="left:0;right:0;top:4px"><div class="hd">事件信息</div><div class="bar"><img src="ui/d/parchment_header_max.png">世界事件</div>
      <ul>${S.log.slice(0, 2).map(l => `<li><img src="ui/mi/${l.i}.png"><span>${l.a}<br>${l.b}</span></li>`).join('')}</ul></div></div></div>

  <div class="abs prov"><div class="bg b-tile"></div><div class="fr"></div><div class="in">
    ${sect('献祭城市', `<div style="padding-top:22px;text-align:center"><div style="font-size:22px">${c.name}</div>
      <div id="own" style="font-size:20px;margin:1px 0 9px" class="${own ? 'g' : 'm'}">${own ? `已归${god.name}` : '尚未献祭'}</div>
      <div class="offer">${GODS.map(g => { const w = whyOffer(S.sel, g); return `<div data-tip="offer:${g}"><button class="rb ${w && own !== g ? 'off' : g} ${own === g ? 'sel' : ''}" data-offer="${g}"><img src="ui/wu/button_upgrade_${LONG[g]}.png" style="width:50px"></button><div class="pill">${own === g ? `${favImg(g, 19)}<span class="g">+${TIER[c.tier].turn}</span>` : `<img src="ui/d/icon_income.png" style="width:19px"><span class="num ${S.gold < cost(g) ? 'r' : ''}">${cost(g)}</span>`}</div></div>`; }).join('')}</div>
      <button class="btn ${Object.keys(S.raise).length ? 'rot' : ''}" data-go="tenka" data-tip="entry" style="margin-top:12px;width:236px"><span>天下布武</span></button></div>`, 232)}
    ${sect('收入', `<div class="line" style="padding:21px 0 0 18px;height:52px;gap:7px"><img src="ui/d/icon_income_plus.png" style="width:28px">${p.cities.reduce((a, q) => a + q.gold, 0)}${GODS.filter(g => p.cities.some(q => S.own[q.id] === g)).map(g => `<span style="margin-left:3px;display:flex;align-items:center;gap:4px">${favImg(g, 24)}<span class="g">+${p.cities.filter(q => S.own[q.id] === g).reduce((a, q) => a + TIER[q.tier].turn, 0)}</span></span>`).join('')}</div>`, 64)}
    ${sect('掌控力', `<div class="line" style="padding:23px 0 0 18px;height:58px;gap:14px"><img src="ui/d/icon_public_order_neutral.png"><div style="position:relative;width:180px;height:26px;background:url(ui/d/province_control_bar.png) center/180px 26px"><img src="ui/d/province_control_bar_tracker.png" style="position:absolute;left:${96 + 9 * S.claimed.keep}px;top:-9px;width:19px;height:44px"></div><span class="g">+${2 + (S.claimed.keep ? 3 : 0)}</span></div>`, 70)}
    ${sect('腐蚀', `<div style="display:flex;justify-content:space-evenly;padding-top:19px;font-size:19px;text-align:center">${GODS.map(g => { const n = p.cities.filter(q => S.own[q.id] === g).length * 12; return `<div class="${n ? '' : 'm'}"><img src="ui/d/icon_corruption_${g}.png" style="${n ? '' : 'filter:grayscale(1) brightness(.5);'}margin:auto">${n}</div>`; }).join('')}</div>`, 74, 'margin-bottom:0')}
  </div></div>

  <div class="abs pp"><div class="bg b-tile" style="opacity:.94"></div><div class="smoke"></div><div class="bg b-panel"></div>
    <button class="arr" style="left:420px" data-prov="-1"></button><button class="arr" style="left:821px;transform:scaleX(-1)" data-prov="1"></button><div class="ttl">${p.name}</div>
    ${cap.map((q, i) => { const x = x0 + wid.slice(0, i).reduce((a, b) => a + b, 0) + 30 * i, n = q.cap ? 8 : 6; return `<div class="ct" style="left:${x}px;width:${wid[i]}px">${q.cap ? '<img class="abs" src="ui/d/settlement_capital_plaque.png" style="left:50%;margin-left:-52px;top:-27px"><img class="abs" src="ui/d/settlement_wall_integrity_green.png" style="left:-22px;top:62px">' : ''}<button class="nm ${q.id === S.sel ? 'sel' : ''}" data-city="${q.id}"><span>${q.name}</span></button>
      <div class="slots">${Array.from({ length: n }, (_, k) => q.b[k] ? `<div class="slot"><img class="f" src="ui/d/building_frame.png"><img class="ic" src="ui/bi/${q.b[k]}.png"><img class="nb" src="ui/d/settlement_silver_numeral_${k ? Math.max(1, q.tier - 1 - k % 2) : q.tier}.png"></div>` : '<div class="slot empty"></div>').join('')}</div></div>`; }).join('')}
    <div class="bot"><i></i></div><div class="bots">${['icon_provinces', 'icon_building_browser', 'icon_province_details'].map((i, k) => `<button class="sq ${k ? '' : 'sel'}"><img src="ui/d/${i}.png" style="max-width:38px"></button>`).join('')}</div></div>

  <div class="abs end"><img class="dial" src="ui/d/end_turn_dial.png"><button class="go" id="endturn" data-tip="end" style="left:109px;top:81px"><img src="ui/d/icon_end_turn.png"></button>
    ${[['tenka', 'ui/w3/fe_mp_battle_type_icon_unfortified_settlement_small.png', '天下布武', 70, 2], ['upgrade', 'ui/cg/icon_chaos_gifts_undivided.png', '兵种升级', 20, 50], ['', 'ui/w3/icon_objectives.png', '目标', 10, 114]].map(b => `<button class="rb h" ${b[0] ? `data-go="${b[0]}"` : ''} data-tip="t:${b[2]}" style="position:absolute;left:${b[3]}px;top:${b[4]}px"><img src="${b[1]}" style="width:44px"></button>`).join('')}
    <div class="abs" style="left:192px;top:204px;display:flex;align-items:center;gap:4px;font-size:21px"><img src="ui/d/icon_turns_counter.png" style="height:28px"><span class="num" id="turn">${S.turn}</span></div>
    <img class="abs" src="ui/w3/end_turn_dial_skip_frame.png" style="left:214px;top:92px"><button class="abs skip" style="left:216px;top:92px" data-tip="t:跳过提醒"></button><div class="note"><span>${ALLC().some(q => !S.own[q.id]) ? '尚有未献之城' : '结束回合'}</span></div></div>`;
}

/* ---------- 天下布武：四塔与天守 ---------- */
const TW = { kho: [518, 712, 490, 0], tze: [478, 699, 490, 1], keep: [516, 701, 552, 2], nur: [464, 855, 500, 3], sla: [520, 704, 490, 4] };   // 原宽、原高、展示高、列
const GROUND = 822, COLX = [50, 414, 778, 1142, 1506];
function gauge(k, x) {
  const st = STEPS[k], n = reach(k), seg = 284 / 3, f = i => 334 - seg * (i + 1); let h = 0;
  for (let i = 0, a = 0; i < 3; a = st[i++]) h += Math.max(0, Math.min(1, (n - a) / (st[i] - a))) * seg;
  return `<div class="gauge" style="left:${x}px;top:${GROUND - 438 + 22}px"><div class="back"></div><div class="fill" style="background-image:url(ui/x/fill_${k}.png);top:${334 - h}px;height:${h}px"></div><img class="fram" src="ui/st/skull_bar_frame.png">
    ${[0, 1, 2].map(i => `<div class="node ${S.claimed[k] > i ? '' : 'no'}" style="top:${f(i) + (i === 2 ? 14 : 0)}px" data-tip="mile:${k}:${i}" data-ghost="${k}:${i + 1}"><img class="hole" src="ui/d/button_round_hud_frame_back.png"><img class="ic" src="${MILE[k][i].icon}"><div class="pn num">${st[i]}</div></div>`).join('')}</div>`;
}
function frame(tab, bg, body) {
  return `<img class="bgi" src="art/${bg}.webp">${body}<div class="edge"></div><div class="fr"></div>
    <div class="ptitle">灭法魔城</div>
    <div class="tabs"><button class="tab ${tab === 'tenka' ? 'sel' : ''}" data-go="tenka"><span>天下布武</span></button><button class="tab ${tab === 'upgrade' ? 'sel' : ''}" data-go="upgrade"><span>兵种升级</span></button></div>
    ${GODS.map((g, i) => `<div class="fav" style="left:${[56, 300, 1386, 1630][i]}px" data-tip="fav:${g}">${favImg(g, 27)}<span class="num" data-f="${g}">${S.fav[g]}</span>${plus(favIn(g))}</div>`).join('')}
    <button class="rb l abs" id="close" style="left:929px;top:1008px"><img src="ui/d/icon_check.png"></button>`;
}
function renderTenka() {
  const pend = S.raise; S.raise = {};
  const tw = Object.keys(TW).map(k => { const [w, h, H, c] = TW[k], s = H / h, now = S.claimed[k], W = w * s, cx = COLX[c] + (k === 'keep' ? 198 : 222), from = pend[k];
    const img = (i, cls, st = '') => `<img class="${cls}" src="art/tw_${k}_${i}.webp" style="width:${W}px;height:${H}px;${st}" ${cls === 'ghost' ? `data-g="${k}:${i}"` : ''}>`;
    return `<div class="tw" style="left:${cx - W / 2}px;top:${GROUND - H}px;width:${W}px;height:${H}px;z-index:${k === 'keep' ? 1 : 2}" data-tw="${k}" data-stage="${now}"><div class="hit" data-tip="tower:${k}" style="height:${TOPS[k][now] * s}px"></div>
      ${from != null ? img(from, 'sp') : ''}${img(now, from != null ? 'sp rise' : 'sp', from != null ? `--cut:${100 - 100 * TOPS[k][from] / h}%` : '')}${[1, 2, 3].filter(i => i > now).map(i => img(i, 'ghost')).join('')}
      ${from != null ? (k === 'keep' ? GODS : [k]).map((g, i) => `<img class="blaze" src="art/fx_${g}.webp" style="width:${k === 'keep' ? 210 : 300}px;height:${H * 1.15}px;${k === 'keep' ? `left:${20 + 20 * i}%` : ''}">`).join('') : ''}</div>`; }).join('');
  $('#panel').innerHTML = frame('tenka', 'bg_tenka', `<div id="scene">
    ${tw}
    <img class="mist" src="ui/x/mist.png" style="top:700px;height:190px;z-index:3"><img class="mist" src="ui/x/mist.png" style="top:730px;height:170px;z-index:3;animation-duration:31s;animation-direction:alternate-reverse">
    ${Object.keys(TW).map(k => gauge(k, COLX[TW[k][3]] + (k === 'keep' ? -26 : 6))).join('')}
    ${Object.keys(TW).map(k => { const x = COLX[TW[k][3]] + 32, n = reach(k), next = STEPS[k].find(v => v > n);
      return `<div class="god" style="left:${x - 6}px;top:772px" data-tip="tower:${k}"><div class="sect"><i></i><h4 style="top:-16px">${k === 'keep' ? '灭法天守' : GOD[k].name}</h4><div>${k === 'keep'
        ? `<div style="text-align:center;padding:2px 14px 0 0;font-size:20px;line-height:30px"><div>四神献城均达 <span class="y num">${next || STEPS.keep[2]}</span> 座</div><div style="display:flex;justify-content:center;gap:17px;margin-top:6px">${GODS.map(g => `<span style="display:flex;align-items:center;gap:3px" class="num ${next && count(g) < next ? 'm' : 'g'}">${mark(g, 25)}${count(g)}</span>`).join('')}</div></div>`
        : GOD[k].per.map(e => `<div class="line ${n ? 'g' : 'm'}">${ic(e[0])}${e[1]}：+${e[2] * n}%</div>`).join('') + `<div class="line">${favImg(k, 24)}每回合<span class="${favIn(k) ? 'g' : 'm'}">+${favIn(k)}</span></div>`}</div></div>
        <div class="med"><img src="ui/${k === 'keep' ? 'dae/icon_dae_undivided_points_large' : `w3/reign_of_chaos_${k}_symbol`}.png"><b class="num" data-c="${k}">${n}</b></div></div>`; }).join('')}
  </div>${plate(787, 146)}`);
}
const TOPS = { kho: [254, 379, 550, 708], tze: [199, 321, 490, 695], nur: [227, 401, 619, 851], sla: [208, 310, 492, 700], keep: [232, 316, 463, 697] };

/* ---------- 兵种升级 ---------- */
const lead = u => { const c = {}; u.bless.forEach(b => c[b.g] = (c[b.g] || 0) + 1); return Object.keys(c).sort((a, b) => c[b] - c[a]); };
const gift = (g, n, sfx = '') => `ui/cg/ritual_gift${sfx}_${LONG[g]}_rank_${n + 1}.png`;
const giftList = '`ui/cg/ritual_gift${sg}_${g}_rank_${n}.png` `ui/cg/ritual_empty_slot_${g}.png`';
function renderUpgrade(fx = {}) {
  const u = unit(S.unit), L = lead(u), pure = L.length === 1, tgt = u.form || (pure ? L[0] : null), cx = 840, cy = 560, R = 262;
  const fxl = u.bless.map(b => `<div class="line g">${ic(BLESS[b.g][b.n][1])}${BLESS[b.g][b.n][2]}</div>`).join('');
  const pos = i => { const a = (-90 + 72 * i) * Math.PI / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
  const card = (v, sel) => `<div class="uc" data-unit="${v.id}" data-tip="unit:${v.id}"><img class="pic" src="${ucard(v)}"><img class="f" src="ui/d/unit_card_frame_plain.png">${sel ? '<div class="s"></div>' : ''}<div class="pips">${v.bless.map(b => `<img src="ui/dae/dp_chaos_icons_${LONG[b.g]}.png">`).join('')}</div></div>`;
  $('#panel').innerHTML = frame('upgrade', 'bg_hall', `
  <div class="side" style="left:44px;width:430px"><div class="bg b-tile"></div><div class="fr2"></div><div style="position:absolute;left:22px;right:22px;top:22px">
    ${S.army.map(a => `<div class="hdr">${a.name}<span class="n num">${a.units.length}/20</span></div><div class="cards">${a.units.map(v => card(v, v.id === S.unit)).join('')}</div>`).join('')}</div></div>
  <img class="abs" src="ui/cg/ritual_circle.png" style="left:${cx - 330}px;top:${cy - 330}px;width:660px;height:660px;opacity:.55">
  <img class="abs" id="light" src="ui/cg/ritual_light.png" style="left:${cx - 330}px;top:${cy - 330}px;width:660px;height:660px;opacity:${u.form && !u.born ? .85 : u.bless.length * .13};transition:opacity .6s">
  <div class="bigc ${fx.morph ? 'morph' : ''}" style="left:${cx - 96}px;top:${cy - 196}px;width:192px;height:392px" data-tip="unit:${u.id}"><img src="${ucard(u)}" style="left:7px;top:7px;width:178px;height:378px"><img src="ui/d/unit_card_frame_plain.png" style="left:0;top:0;width:192px;height:392px"></div>
  ${[0, 1, 2, 3, 4].map(i => { const [x, y] = pos(i), b = u.bless[i]; return `<div class="bslot" style="left:${x}px;top:${y}px" ${b ? `data-tip="b:${b.g}:${b.n}"` : ''}><img src="${b ? gift(b.g, b.n, '_selected') : `ui/cg/ritual_empty_slot_${tgt && !u.form ? LONG[tgt] : 'undivided'}.png`}" ${fx.slot === i ? 'class="stamp"' : ''} ${u.form && u.born ? 'style="opacity:.3"' : ''}></div>`; }).join('')}
  <div class="abs" style="left:${cx - 151}px;top:868px;width:302px;height:54px;background:url(ui/w3/upgrade_subtitle.png);text-align:center;line-height:52px;font-size:23px" id="uname">${uname(u)}</div>
  <div class="abs num" style="left:${cx - 151}px;top:926px;width:302px;text-align:center;font-size:20px">${u.form ? `<span class="g">${u.born ? '四神专属部队' : `已蜕变，原为${UNIT[u.was][0]}`}</span>` : `赐福牌 <span class="${u.bless.length === 5 ? 'g' : ''}">${u.bless.length}/5</span>`}</div>
  ${u.form ? '' : `<img class="abs" src="ui/dae/dp_arrow.png" style="left:1168px;top:470px;width:52px"><div class="abs" style="left:1230px;top:262px;width:170px">
    ${tgt ? `<div class="abs" data-tip="form:${tgt}" style="left:14px;top:60px;width:142px;height:290px"><img src="${FORM[tgt].card}" style="position:absolute;left:5px;top:5px;width:132px;height:280px;filter:brightness(${.28 + .12 * u.bless.length}) saturate(${.2 + .16 * u.bless.length})"><img src="ui/d/unit_card_frame_plain.png" style="position:absolute;left:0;top:0;width:142px;height:290px"></div><div class="uname" style="top:362px;font-size:21px">${FORM[tgt].name}</div><div class="uname num y" style="top:392px;font-size:19px">${GOD[tgt].name} ${u.bless.length}/5</div>`
      : `<div class="abs" style="left:14px;top:60px;width:142px;height:290px"><img src="ui/d/unit_card_unknown.png" style="position:absolute;left:0;top:0;width:142px;height:290px;opacity:.8">${L.length > 1 ? '<img src="ui/w3/dae_gift_locked_chains.png" style="position:absolute;left:-10px;top:64px;width:162px">' : ''}</div><div class="uname m" style="top:362px;font-size:20px">${L.length > 1 ? '神恩混杂' : '未受赐福'}</div>`}</div>`}
  ${fxl ? `<div class="sect" style="position:absolute;left:1160px;top:${u.form ? 440 : 772}px;width:278px;height:${34 + 31 * u.bless.length}px"><i></i><h4>赐福</h4><div style="padding:22px 0 0 18px">${fxl}</div></div>` : ''}
  <div class="side pool" style="left:1446px;width:430px"><div class="bg b-tile"></div><div class="fr2"></div><div style="position:absolute;left:20px;right:20px;top:22px">
    ${GODS.map(g => { const riv = !u.form && u.bless.some(b => b.g === RIVAL[g]); return `<div class="hdr" style="padding-left:44px"><img src="ui/dae/icon_dae_${LONG[g]}_points.png" style="position:absolute;left:10px;top:5px">${GOD[g].name}<span class="n" style="display:flex;align-items:center;gap:6px;height:36px">${favImg(g, 24)}<span class="num" data-f="${g}">${S.fav[g]}</span></span></div>
      <div class="row" style="margin-bottom:54px">${BLESS[g].map((b, n) => { const w = whyBless(u.id, g, n), has = u.bless.some(z => z.g === g && z.n === n); return `<div class="bl ${has ? 'own' : w ? 'off' : 'on'}" data-bless="${g}:${n}" data-tip="b:${g}:${n}"><div class="i" style="background-image:url(${gift(g, n)})"></div>${has ? '<img class="ck" src="ui/d/icon_check_green.png">' : ''}<div class="pill">${favImg(g, 20)}<span class="num ${!has && S.fav[g] < BCOST[n] ? 'r' : ''}">${BCOST[n]}</span></div></div>`; }).join('')}
      ${riv ? `<div class="lock" data-tip="rival:${g}"><img src="ui/w3/great_game_ritual_locked_chains.png" style="transform:translate(-50%,-50%) rotate(90deg) scale(.62,1.5)"><img src="ui/d/icon_padlock.png" style="width:52px"></div>` : ''}</div>`; }).join('')}</div></div>
  ${plate(787, 146)}`);
}

/* ---------- 提示框 ---------- */
const H = (t, r = '', i = '') => `<div class="h">${i}${t}${r ? `<em>${r}</em>` : ''}</div>`;
const L_ = (i, t, c = 'g') => `<p class="l ${c}">${i}<span>${t}</span></p>`;
const TIP = {
  t: a => H(a),
  gold: () => H('国库') + L_('<img src="ui/d/icon_income_plus.png">', `每回合：+${income()}`),
  fav: g => H(GOD[g].fav, `${GOD[g].name}赐福`, favImg(g, 26)) + ALLC().filter(c => S.own[c.id] === g).map(c => L_(favImg(g, 20), `${c.name}：每回合+${TIER[c.tier].turn}`)).join('') + `<p>用于为部队贴${GOD[g].name}赐福牌</p>`,
  god: g => H(`献予${GOD[g].name}：${count(g)}座`, '', `<img src="ui/w3/realm_icon_${LONG[g]}.png">`) + GOD[g].per.map(e => L_(ic(e[0]), `${e[1]}：+${e[2] * count(g)}%（全派系部队）`, count(g) ? 'g' : '')).join('') + ALLC().filter(c => S.own[c.id] === g).map(c => `<p>${c.name}，${PROVINCES[provOf(c.id)].land}</p>`).join(''),
  tower: k => k === 'keep' ? H('灭法天守', '', '<img src="ui/dae/icon_dae_undivided_points.png">') + '<p>四座魔塔彼此牵制，天守才能立得住。四神献城数全部达到要求时加高一层</p>' : TIP.god(k),
  mile: a => { const [k, i] = a.split(':'), m = MILE[k][i], n = STEPS[k][i], ok = S.claimed[k] > i; return H(m.name, m.kind) + m.fx.map(f => L_(ic(f[0]), f[1], ok ? 'g' : '')).join('') + '<div class="sep"></div>' + (ok ? '<p class="g">已达成</p>' : `<p class="r">${k === 'keep' ? `四神献城各达${n}座` : `献予${GOD[k].name}${n}座城`}（${reach(k)}/${n}）</p>`); },
  city: id => { const c = city(id), g = S.own[id]; return H(c.name, NUM[c.tier] + '级') + `<p>行省：${PROVINCES[provOf(id)].name}</p>` + (g ? L_(favImg(g, 20), `祭城，归于${GOD[g].name}：每回合+${TIER[c.tier].turn}`) : '<p>尚未献祭</p>'); },
  offer: g => { const c = city(S.sel), w = whyOffer(S.sel, g), n = count(g), t = TIER[c.tier], hit = STEPS[g].indexOf(n + 1); if (S.own[S.sel] === g) return H(`${c.name}已归${GOD[g].name}`) + L_(favImg(g, 20), `${GOD[g].fav}：每回合+${t.turn}`);
    return H(`献祭${GOD[g].name}`, '', mark(g, 28)) + (S.ever[S.sel] ? '<p>此城早已献过，不再给予立即奖励</p>' : L_(favImg(g, 20), `${GOD[g].fav}：立即获得+${t.first}`)) + L_(favImg(g, 20), `${GOD[g].fav}：每回合+${t.turn}`) + GOD[g].per.map(e => L_(ic(e[0]), `${e[1]}：+${e[2]}%（全派系部队）`)).join('') + (hit >= 0 && S.claimed[g] <= hit ? L_(`<img src="ui/d/icon_check_green_22px.png">`, `里程碑：${MILE[g][hit].name}`, 'y') : '') + (S.own[S.sel] ? `<p class="r">${GOD[S.own[S.sel]].name}将失去此城</p>` : '') + (w ? `<div class="sep"></div><p class="r">${w}</p>` : ''); },
  entry: () => H('天下布武') + '<p>查看四神魔塔、献城加成与兵种升级</p>',
  end: () => H('结束回合', `第${S.turn}回合`) + GODS.filter(favIn).map(g => L_(favImg(g, 20), `${GOD[g].fav}：+${favIn(g)}`)).join(''),
  unit: id => { const u = unit(+id); return H(uname(u), ucls(u)) + (u.form ? `<p>${FORM[u.form].d}</p>` : '') + (u.bless.length ? u.bless.map(b => L_(ic(BLESS[b.g][b.n][1]), BLESS[b.g][b.n][2])).join('') : u.form ? '' : '<p>尚未贴上赐福牌</p>'); },
  b: a => { const [g, n] = a.split(':'), b = BLESS[g][n], w = whyBless(S.unit, g, +n), has = unit(S.unit).bless.some(z => z.g === g && z.n === +n); return H(b[0], `${GOD[g].name}赐福牌`) + L_(ic(b[1]), b[2]) + (w && !has ? `<div class="sep"></div><p class="r">${w}</p>` : ''); },
  form: g => H(FORM[g].name, FORM[g].cls) + `<p>${FORM[g].d}</p><p class="w">部队容量：${capUsed(g)}/${capMax()}</p><div class="sep"></div><p class="y">集齐5张${GOD[g].name}赐福牌后蜕变</p>`,
  rival: g => H(GOD[g].name, '互斥') + `<p class="r">此部队已受${GOD[RIVAL[g]].name}赐福，${GOD[g].name}不容</p>`,
};
let tipEl = null;
function showTip(e) {
  const t = e.target.closest?.('[data-tip]'), box = $('#tip');
  if (!t || S.busy) { box.style.display = 'none'; tipEl = null; return; }
  const [k, ...r] = t.dataset.tip.split(':');
  if (t !== tipEl) { box.innerHTML = `<div class="f"></div><div class="c">${TIP[k](r.join(':'))}</div>`; box.style.width = k === 't' ? 'max-content' : ''; box.style.display = 'block'; tipEl = t; }
  const s = scale(), b = $('#stage').getBoundingClientRect(), x = (e.clientX - b.left) / s, y = (e.clientY - b.top) / s, w = box.offsetWidth, h = box.offsetHeight;
  box.style.left = Math.min(x + 22, 1912 - w) + 'px'; box.style.top = (y + 26 + h > 1072 ? Math.max(8, y - h - 14) : y + 26) + 'px';
}
/* ---------- 弹窗与仪式 ---------- */
function modal(html) { return new Promise(res => { const m = $('#modal'); m.innerHTML = `<div class="shade"></div>${html}`; m.className = 'on'; $('#tip').style.display = 'none'; const done = v => { m.className = ''; m.innerHTML = ''; removeEventListener('keydown', k); res(v); }; const k = e => { if (e.key === 'Escape') done(false); if (e.key === 'Enter') done(true); }; addEventListener('keydown', k); $$('[data-r]', m).forEach(b => b.onclick = () => done(b.dataset.r === '1')); }); }
const ask = (text, extra = '') => modal(`<div class="box" id="ask" style="width:620px;height:236px;margin:-118px 0 0 -310px"><div class="bg b-tile"></div><div class="fr"></div><div style="position:absolute;left:30px;right:30px;top:44px;text-align:center;font-size:23px">${text}</div><div style="position:absolute;left:30px;right:30px;top:90px;display:flex;justify-content:center;align-items:center;gap:26px;font-size:21px">${extra}</div><div style="position:absolute;left:0;right:0;bottom:22px;display:flex;justify-content:center;gap:44px"><button class="rb l" data-r="1" id="yes"><img src="ui/d/icon_check.png"></button><button class="rb l" data-r="0" id="no"><img src="ui/d/icon_cross.png"></button></div></div>`);
function mileEvent(k, i) {
  const m = MILE[k][i], [w, h, , ] = TW[k], s = Math.min(340 / TOPS[k][i + 1], 560 / w), P = h * s;
  return modal(`<div class="box" id="event" style="width:860px;height:848px;margin:-404px 0 0 -430px"><div class="bg b-tile"></div><div class="fr"></div><div class="t">${m.ev[0]}</div>
    <div style="position:absolute;left:44px;top:50px;width:772px;height:434px;overflow:hidden"><img src="art/bg_tenka.webp" style="position:absolute;left:${{ kho: 0, tze: -240, keep: -380, nur: -560, sla: -760 }[k]}px;top:-330px;width:1534px">
      <img src="art/tw_${k}_${i + 1}.webp" style="position:absolute;left:${386 - w * s / 2}px;top:${412 - P}px;width:${w * s}px;height:${P}px">${(k === 'keep' ? GODS : [k, k]).map((g, j, a) => `<img src="art/fx_${g}.webp" class="fire" style="left:${k === 'keep' ? [20, 150, 480, 610][j] : [70, 540][j]}px;top:150px;width:150px;height:300px">`).join('')}</div>
    <div class="b-panel" style="position:absolute;left:34px;top:40px;width:792px;height:454px"></div>
    <div class="sect" style="position:absolute;left:40px;right:40px;top:504px;height:136px"><i></i><div style="padding:30px 40px;text-align:center;color:#c9c0a8;font-size:21px;line-height:33px">${m.ev[1]}</div></div>
    <div class="sect" style="position:absolute;left:40px;right:40px;top:650px;height:${m.fx.length > 1 ? 92 : 62}px"><i></i><div style="padding:${m.fx.length > 1 ? 15 : 15}px 0 0 28px">${m.fx.map(f => `<div class="line g">${ic(f[0])}${f[1]}</div>`).join('')}</div></div>
    <button class="btn" data-r="1" id="evok" style="position:absolute;left:270px;width:320px;bottom:26px"><span>天下布武</span></button></div>`);
}
async function rite(html, ms) { const r = $('#rite'); r.innerHTML = html; r.className = 'on'; let skip; const p = new Promise(z => skip = z); r.onclick = () => skip(); await Promise.race([sleep(ms), p]); r.className = ''; r.innerHTML = ''; }
function offerRite(g, text, sub) {
  $('#tip').style.display = 'none'; tipEl = null;
  const cx = 960, cy = 440, D = [[0, -178], [126, -126], [178, 0], [126, 126], [0, 178], [-126, 126], [-178, 0], [-126, -126]], Z = [[68, 252], [165, 170], [254, 70], [170, 166], [68, 252], [172, 170], [254, 70], [166, 170]], F = { kho: 258, nur: 272, sla: 326, tze: 274 }[g] * 1.25;
  return rite(`<div class="shade" style="animation:fadein .3s both"></div>
    <div class="star" style="left:0;top:0">${D.map((d, i) => `<img src="ui/gg/back_star_arrow_${i + 1}.png" style="left:${cx + d[0] - Z[i][0] / 2}px;top:${cy + d[1] - Z[i][1] / 2}px;--dx:${-d[0]}px;--dy:${-d[1]}px;animation:shoot .45s ${.15 + .03 * i}s cubic-bezier(.2,.9,.3,1.1) both">`).join('')}<img src="ui/gg/back_star_circle_2.png" style="left:${cx - 178}px;top:${cy - 178}px;width:356px;animation:stamp .4s both"></div>
    <img src="art/fx_${g}.webp" style="left:${cx - 330}px;top:${cy - 520}px;width:660px;height:860px;mix-blend-mode:screen;animation:blaze2 2.5s .3s both">
    <img src="ui/gg/${g}_fin.png" style="left:${cx - F / 2}px;top:${cy - F / 2}px;width:${F}px;animation:stamp .5s .42s cubic-bezier(.2,.8,.3,1.2) both">
    <img src="ui/x/holder_${g}.png" style="left:${cx - 560}px;top:636px;width:1120px;height:226px;animation:wide .5s .6s both">
    <div style="left:0;width:1920px;top:706px;text-align:center;font-size:40px;font-weight:500;text-shadow:0 2px 4px #000,0 0 10px #000;animation:fadein .4s .8s both">${text}</div>
    <div style="left:0;width:1920px;top:764px;display:flex;justify-content:center;align-items:center;gap:8px;font-size:25px;text-shadow:0 2px 3px #000,0 0 8px #000;animation:fadein .4s 1s both">${sub}</div>`, 2600);
}

/* ---------- 操作 ---------- */
function bump(sel) { $$(sel).forEach(e => { e.classList.remove('bump'); void e.offsetWidth; e.style.display = 'inline-block'; e.classList.add('bump'); }); }
async function doOffer(g) {
  if (S.busy || whyOffer(S.sel, g)) return;
  const id = S.sel, c = city(id), first = !S.ever[id];
  const ok = await ask(`将${c.name}献祭给${GOD[g].name}？`, `<span style="display:flex;align-items:center;gap:6px"><img src="ui/d/icon_income.png">${cost(g)}</span>${S.own[id] ? `<span class="r">${GOD[S.own[id]].name}将失去此城</span>` : ''}${first ? '' : '<span class="m">无立即奖励</span>'}`);
  if (!ok) return;
  S.busy = true; const o = offer(id, g);
  await offerRite(g, `${c.name}献于${GOD[g].name}`, o.gain ? `${favImg(g, 32)}<span class="g">+${o.gain}</span>` : `${favImg(g, 32)}每回合<span class="g">+${TIER[c.tier].turn}</span>`);
  S.busy = false; renderCampaign(); bump(`#campaign [data-c="${g}"], #campaign [data-f="${g}"]`);
  for (const [k, i] of o.miles) await mileEvent(k, i);
}
async function doEnd() {
  if (S.busy) return; S.busy = true; $('#tip').style.display = 'none';
  const b = $('#endturn'); b.classList.add('wait'); b.innerHTML = '<img src="ui/d/end_turn_selected_spinner.png" class="sp" style="width:95px"><img src="ui/d/icon_end_turn.png">';
  await sleep(900); endTurn(); S.busy = false; renderCampaign(); GODS.filter(favIn).forEach(g => bump(`#campaign [data-f="${g}"]`)); bump('#gold,#turn');
}
async function doBless(g, n) {
  if (S.busy) return; const u = unit(S.unit), i = u.bless.length, r = bless(S.unit, g, n); if (!r) return;
  if (!r.pure) { renderUpgrade({ slot: i }); return; }
  S.busy = true; u.form = null; renderUpgrade({ slot: i }); await sleep(620); u.form = g;
  await offerRite(g, FORM[g].name, `${UNIT[u.was][0]}已蜕变`); S.busy = false; renderUpgrade({ morph: 1 });
  S.log.unshift({ i: 'event_military_positive', a: '部队蜕变', b: FORM[g].name });
}
function gotoProv(d) { if (S.busy) return; S.prov = (S.prov + d + PROVINCES.length) % PROVINCES.length; S.sel = PROVINCES[S.prov].cities[0].id; $('#map').classList.add('flip'); setTimeout(() => { renderCampaign(); const m = $('#map'); m.classList.add('flip'); void m.offsetWidth; m.classList.remove('flip'); }, 280); }

const TABS = ['tenka', 'upgrade'];
function route() {
  const h = location.hash.slice(1), t = TABS.includes(h) ? h : 'campaign', p = $('#panel'); $('#tip').style.display = 'none'; tipEl = null;
  if (t === 'campaign') { p.hidden = true; p.innerHTML = ''; $('#campaign').hidden = false; renderCampaign(); }
  else { p.hidden = false; $('#campaign').hidden = true; t === 'tenka' ? renderTenka() : renderUpgrade(); }
}
const go = h => { if (location.hash.slice(1) === h) route(); else location.hash = h; };
document.addEventListener('click', e => {
  const q = s => e.target.closest(s), a = q('[data-offer]'), b = q('[data-bless]'), c = q('[data-city]'), u = q('[data-unit]'), v = q('[data-prov]'), n = q('[data-go]');
  if ($('#modal').className || $('#rite').className) return;
  if (a) return doOffer(a.dataset.offer);
  if (b) { const [g, i] = b.dataset.bless.split(':'); return doBless(g, +i); }
  if (c) { S.sel = c.dataset.city; return renderCampaign(); }
  if (u) { S.unit = +u.dataset.unit; return renderUpgrade(); }
  if (v) return gotoProv(+v.dataset.prov);
  if (n) return go(n.dataset.go);
  if (q('#close')) return go('campaign');
  if (q('#endturn')) return doEnd();
  if (q('#reset')) ask('重新开始这局战役？').then(ok => { if (ok) { newGame(); go('campaign'); } });
});
document.addEventListener('mousemove', showTip);
document.addEventListener('mouseover', e => { const t = e.target.closest?.('[data-ghost]'); $$('.ghost.on').forEach(x => x.classList.remove('on')); if (t) $(`.ghost[data-g="${t.dataset.ghost}"]`)?.classList.add('on'); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').className && location.hash.slice(1) !== 'campaign') go('campaign'); });
const scale = () => Math.min(innerWidth / 1920, innerHeight / 1080);
const fit = () => { const s = scale(); $('#stage').style.transform = `scale(${s}) translate(-50%,-50%)`; };
addEventListener('resize', fit); addEventListener('hashchange', route);
newGame(); fit(); route();
