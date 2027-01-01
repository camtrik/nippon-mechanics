/* 灭法魔王派系机制预览：战役界面、天下布武、兵种升级 */
const $ = s => document.querySelector(s);
const U = n => `img/ui/${n}.png`, GEN = n => `img/gen/${n}`;
const im = (n, w, st = '') => `<img src="${U(n)}" ${w ? `width="${w}"` : ''} style="${st}">`;
const px = (l, t, w, h) => `left:${l}px;top:${t}px;` + (w ? `width:${w}px;` : '') + (h ? `height:${h}px;` : '');
let S = START(), tab = 'campaign', hot = null, lockUI = false;
const sg = n => (n > 0 ? '+' : '') + n;

/* ---------- 规则 ---------- */
const cnt = g => S.roll[g].length;
const counts = () => GODS.map(cnt);
const minCnt = () => Math.min(...counts());
const sealAt = () => SEAL.filter(s => minCnt() >= s.n).length;
const perMul = () => (S.seal >= 4 ? 2 : 1);
const income = g => S.roll[g].reduce((a, k) => a + (CITY[k].cap ? 2 : 1), 0) + (S.seal >= 1 ? 1 : 0);
const gift = k => (CITY[k].cap ? 4 : 2);
const cost = g => Math.round((1500 + 500 * cnt(g)) * (S.seal >= 3 ? .7 : 1) * (S.mile.tze >= 3 ? .5 : 1) / 50) * 50;
const goldInc = () => Object.keys(CITY).filter(k => S.city[k].own).reduce((a, k) => a + CITY[k].inc, 0);
const allUnits = () => S.army.flatMap(a => a.units);
const unitOf = id => allUnits().find(u => u.id === id);
const godsOf = u => [...new Set(u.b.map(b => b.slice(0, 3)))];
const eliteUsed = g => allUnits().filter(u => u.elite === g).length;
const isPure = u => u.b.length === 5 && godsOf(u).length === 1;
const unitName = u => (u.elite ? ELITE[u.elite].n : UNIT[u.k][0]);
const unitCat = u => (u.elite ? ELITE[u.elite].cat : UNIT[u.k][1]);
const unitImg = u => (u.elite ? GEN(`elite_${u.elite}.jpg`) : `img/units/${u.k}.jpg`);
/* 一张赐福为什么贴不上：null 表示可以贴 */
function whyNot(u, key) {
  const g = key.slice(0, 3), b = BLESS[key];
  if (u.elite) return '神赐部队不再接受赐福';
  if (u.b.includes(key)) return '已贴在这支部队身上';
  if (u.b.length >= 5) return '五张赐福已满';
  if (u.b.some(x => x.slice(0, 3) === G[g].rival)) return `${G[G[g].rival].name}与${G[g].name}不能共存`;
  if (S.res[g] < b.c) return `${G[g].res}不足`;
  if (u.b.length === 4 && godsOf(u).length === 1 && godsOf(u)[0] === g && eliteUsed(g) >= cnt(g)) return `${ELITE[g].n}部队容量不足`;
  return null;
}
function log(i, a, b) { S.log.unshift({ i, a, b, fresh: 1 }); S.log = S.log.slice(0, 5); }
function recruit(g) {
  S.army[0].units.push({ id: ++S.uid, k: null, elite: g, xp: 6, b: [], fresh: 1 });
  log(`cat:${ELITE[g].cat}`, '部队招募', ELITE[g].n);
}
/* 献祭：首次给立即奖励；改献只换归属 */
function offer(k, g) {
  const c = S.city[k], first = !c.claimed, price = cost(g), out = { k, g, first, gain: 0, miles: [], seals: [], from: c.god };
  if (!c.own || c.god === g || S.gold < price) return null;
  S.gold -= price;
  if (c.god) S.roll[c.god] = S.roll[c.god].filter(x => x !== k);
  S.roll[g].push(k); c.god = g; S.newMark.push(k);
  if (first) { c.claimed = true; out.gain = gift(k); S.res[g] += out.gain; }
  log(`god:${g}`, first ? '城市献祭' : '改献', `${CITY[k].name}，${G[g].name}`);
  G[g].mile.forEach((m, i) => { if (cnt(g) >= m.n && S.mile[g] <= i) { S.mile[g] = i + 1; out.miles.push([g, i]); if (m.type === 'recruit') recruit(g); } });
  while (S.seal < sealAt()) { out.seals.push(S.seal); S.seal++; S.newSeal = S.seal; }
  return out;
}
function paste(u, key) {
  const g = key.slice(0, 3); S.res[g] -= BLESS[key].c; u.b.push(key); u.just = key;
  return isPure(u) ? g : null;
}
function endTurn() {
  S.turn++; S.gold += goldInc(); GODS.forEach(g => { S.res[g] += income(g); });
  S.log.forEach(l => { l.fresh = 0; });
  if (!S.city.skeggi.own) { S.city.skeggi.own = true; log('ico:icon_marker', '占领城镇', '斯科吉，地峡海岸'); }
}

/* ---------- 小件 ---------- */
const icon = n => (n === 'icon_marker' ? 'icon_province_view' : n);
const effRow = (e, cls = 'pos') => `<div class="eff ${cls}"><span class="ib"><img src="${U(e[0])}"></span><span>${e[1]}</span></div>`;
const resImg = (g, w) => im(G[g].resIcon, w || G[g].rw);
const plate = (x, y, mark) => `<div class="plate" style="${px(x, y)}" data-tip="ratio">${GODS.map((g, i) =>
  `<i style="left:${PL[i]}%;background-image:url(${U('icon_dae_' + G[g].en + '_points_large')})"></i><b class="cnt-${g} ${mark === g ? 'bump' : ''}" style="left:${PL[i]}%">${cnt(g)}</b>`).join('')}</div>`;
const PL = [27.4, 42.6, 57.6, 72.6];
const resBar = (x, y, gap) => GODS.map((g, i) => `<div class="rs" style="${px(x + i * gap, y)}" data-tip="res:${g}">${resImg(g)}<span class="res-${g}">${S.res[g]}</span><small class="pos">(${sg(income(g))})</small></div>`).join('');
const goldBar = (x, y) => `<div class="rs" style="${px(x, y)}" data-tip="gold">${im('icon_treasury')}<span id="gold">${S.gold}</span><small class="pos">(${sg(goldInc())})</small></div>`;

/* ---------- 战役 ---------- */
const POS = { hexoatl: [846, 428, 950, 700, 470], gates: [396, 158, 500, 372, 320], ridge: [1398, 314, 1512, 520, 320], skeggi: [990, 246, 1085, 232, 220] };
let fxGod = null, fxNew = null;
function drawCampaign() {
  const k = S.sel, C = CITY[k], c = S.city[k];
  const labs = Object.keys(POS).map(id => {
    const o = S.city[id], p = POS[id];
    const au = o.god ? `<img class="aura ${fxNew === id ? 'new' : ''}" src="${GEN('aura_' + o.god + '.jpg')}" style="${px(p[2] - p[4] / 2, p[3] - p[4] * .77, p[4], p[4])}">` : '';
    return au + `<div class="lab ${o.own ? '' : 'foe'} ${id === k ? 'sel' : ''}" style="${px(p[0], p[1], 240)}" data-act="city:${id}" data-tip="city:${id}">
      <div class="rib"></div>${CITY[id].cap ? `<img class="cap" src="${U('settlement_capital_plaque')}">` : ''}
      <div class="cr"><img class="m" src="${o.own ? GEN('mon.png') : U('foe_flag')}"><img class="f" src="${U(o.own ? 'faction_icon_frame' : 'faction_icon_frame_enemy')}"></div>
      <div class="t">${CITY[id].name}</div>${o.god ? `<img class="gd" src="${U('icon_dae_' + G[o.god].en + '_points_large')}">` : ''}</div>`;
  }).join('');
  const st = !c.own ? `<p class="neg">不在治下</p><p class="dim">${C.foe}</p>`
    : c.god ? `<p class="pos">已献予${G[c.god].name}</p><p style="display:flex;justify-content:center;align-items:center;gap:6px">${resImg(c.god)}<span>${C.cap ? '+2' : '+1'}</span></p>`
      : `<p class="pos">城镇尚未献祭</p><p class="dim">${C.name}</p>`;
  const four = GODS.map(g => {
    const p = cost(g), mine = c.god === g, no = !c.own || mine || S.gold < p;
    return `<div data-tip="offer:${g}"><button class="rnd god-${g} ${mine ? 'sel' : ''}" ${no && !mine ? 'disabled' : ''} data-act="${no ? '' : 'offer:' + g}"><img class="ring" src="${U('button_round_medium_frame')}">${im('icon_chaos_gifts_' + G[g].en, 40)}</button>
      <span class="pill">${mine ? im('icon_check_green_22px', 18) : im('icon_treasury', 18) + `<span class="${S.gold < p ? 'neg' : ''}">${p}</span>`}</span></div>`;
  }).join('');
  const corr = [['kho', 'kho'], ['tze', 'tze'], ['nur', 'nur'], ['sla', 'sla'], ['chs', null], ['vmp', null], ['skv', null]].map(([n, g]) => {
    const v = g && c.god === g ? 24 : (g && c.own && k === 'hexoatl' ? 4 : 0);
    return `<div style="text-align:center;width:30px;${v ? '' : 'opacity:.4'}">${im('icon_corruption_' + n, 26, 'margin:auto')}<span>${v}</span></div>`;
  }).join('');
  const tlb = ['icon_menu', 'icon_advisor', 'icon_question_mark', 'icon_encyclopedia', 'icon_camera_settings_small', 'icon_options', 'icon_objectives_small', 'icon_quick_save'];
  $('#campaign').innerHTML = `<div id="map"></div>${labs}
  <img class="army" src="${GEN('army.png')}" style="position:absolute;${px(448, 588, 128)}"><div class="who" style="${px(386, 558)}">『灭法魔王』久世 景隆</div>
  <div id="tl"><div class="bar"></div><img class="end" src="${U('bar_top_left_corner')}">
    ${tlb.map((n, i) => `<button class="rnd sm" style="left:${12 + i * 42}px">${im(n)}</button>`).join('')}
    <button class="rnd sm" id="reset" style="left:${12 + 8 * 42}px" data-act="reset" data-tip="reset">${im('icon_stats_reset_all')}</button></div>
  <div id="tc"><img src="${U('bar_top_mid')}" style="position:absolute;left:541px;top:0">${goldBar(612, 2)}${resBar(840, 2, 122)}${plate(760, 36, fxGod)}</div>
  <div id="tr"><img class="bar" src="${U('bar_top_right')}">
    ${['icon_objectives_small', 'icon_army', 'icon_marker_settlement'].map((n, i) => `<button class="sqr ${i === 2 ? 'sel' : ''}" style="position:absolute;right:${150 - i * 44}px;top:3px">${im(n, 26)}</button>`).join('')}
    <div id="mini"><img src="${U('radar_camera')}" style="position:absolute;left:118px;top:92px"></div>
    <img src="${GEN('mon.png')}" width="50" style="position:absolute;right:7px;top:3px"><img src="${U('faction_icon_frame')}" width="66" style="position:absolute;right:-1px;top:-6px">
    <div id="ev"><div class="tile"></div><div class="smoke"></div><div class="frame"></div><div class="hd" style="top:12px">事件信息</div>
      ${S.log.map((l, i) => `<div class="it ${l.fresh ? 'new' : ''}" style="top:${56 + i * 58}px"><div class="ic">${evIcon(l.i)}<img src="${U('button_round_hud_frame')}" style="max-width:52px;max-height:52px"></div><div class="tx">${l.a}<br><span class="or">${l.b}</span></div></div>`).join('')}</div></div>
  <div id="prov"><div class="tile"></div><div class="smoke"></div><div class="frame"></div>
    <div class="sec mech"><div class="bd"></div><div class="hd">四神血判</div>${st}<div class="four">${four}</div>
      <button class="wide" id="open" style="width:226px;margin:10px 0 0 4px" data-act="open:tenka" data-tip="open"><span>天下布武</span></button></div>
    <div class="sec"><div class="bd"></div><div class="hd">收入</div><div class="rowf">${im('icon_income_plus')}<span>${c.own ? C.inc : 0}</span></div></div>
    <div class="sec"><div class="bd"></div><div class="hd">掌控力</div><div class="rowf">${im('icon_public_order_neutral')}<div style="position:relative;width:142px;height:22px;background:url(${U('province_control_bar')})"><img src="${U('province_control_bar_tracker')}" style="position:absolute;top:-5px;left:${C.ctl[1]}%"></div><span class="${C.ctl[0] < 0 ? 'neg' : 'pos'}">${sg(C.ctl[0])}</span></div></div>
    <div class="sec"><div class="bd"></div><div class="hd">腐蚀</div><div class="rowf" style="height:50px;gap:1px;padding:0;justify-content:space-between">${corr}</div></div></div>
  <div id="bot"><div class="pan"><div class="tile"></div><div class="smoke"></div><div class="frame"></div></div>
    <img class="strip" src="${U('bar_small_central_left')}"><img class="btns" src="${U('bar_small_buttons')}">
    <div class="btns">${['icon_marker_settlement', 'icon_army', 'icon_growth', 'icon_treasury', 'icon_banner'].map((n, i) => `<button class="sqr ${i ? '' : 'sel'}" style="left:${112 + i * 51}px">${im(n, 26)}</button>`).join('')}</div>
    <div class="tab ttl">${C.prov}</div>
    <div class="cityt" style="${px(790, 836, 340)}"><span>${C.name}</span></div>${C.cap ? `<img src="${U('settlement_capital_plaque')}" style="position:absolute;left:908px;top:811px">` : ''}
    ${[0, 1, 2, 3, 4].map(i => `<div style="position:absolute;${px(752 + i * 86, 896, 74, 74)}${C.bld && C.bld[i] ? `background:url(${U('bld_' + C.bld[i])})` : `background:url(${U('selectable_slot')}) center/74px`}"></div>`).join('')}</div>
  <div id="dial"><img src="${U('end_turn_dial')}" style="position:absolute;right:0;bottom:36px">
    <button class="rnd xl" id="endturn" style="position:absolute;right:66px;bottom:127px" data-act="end" data-tip="end">${im('icon_end_turn')}</button>
    <button class="rnd hud" style="position:absolute;right:196px;bottom:50px">${im('icon_diplomacy')}</button>
    <button class="rnd hud" style="position:absolute;right:226px;bottom:106px">${im('icon_tech')}</button>
    <button class="rnd hud" style="position:absolute;right:212px;bottom:168px">${im('icon_objectives')}</button>
    <button class="rnd hud" id="hudopen" style="position:absolute;right:166px;bottom:214px" data-act="open:tenka" data-tip="open"><img src="${GEN('mon.png')}" width="38"><img src="${U('button_round_hud_frame')}"></button>
    <div style="position:absolute;right:14px;bottom:4px;width:226px;height:44px;border:9px solid;border-image:url(${U('tooltip_frame')}) 7 fill/7px;text-align:center;font-size:17px;line-height:26px">第 <span id="turn">${S.turn}</span> 回合</div></div>`;
}
const evIcon = i => { const [t, n] = i.split(':'); return `<img src="${U(t === 'god' ? 'button_upgrade_' + G[n].en : t === 'cat' ? 'cat_' + n : icon(n))}">`; };

/* ---------- 派系大界面 ---------- */
function shell(body) {
  $('#panel').innerHTML = `<div class="back"></div><div class="in"><div class="wall"></div><div class="frame" style="z-index:3"></div></div>
   <div id="body">${body}</div>
   <div style="position:absolute;left:0;top:0;width:1920px;height:0;z-index:4"><div class="ttl" style="position:absolute;left:576px;top:4px;width:769px;height:69px">四神血判</div>
    ${goldBar(58, 100)}${plate(760, 72, fxGod)}
    <button class="tab ${tab === 'tenka' ? 'sel' : ''}" style="${px(404, 90)}position:absolute" data-act="open:tenka" id="tabT">天下布武</button>
    <button class="tab ${tab === 'upgrade' ? 'sel' : ''}" style="${px(1150, 90)}position:absolute" data-act="open:upgrade" id="tabU">兵种升级</button>
    ${resBar(1510, 100, 91)}
    <button class="rnd sm" style="position:absolute;left:1786px;top:36px" data-act="reset" data-tip="reset">${im('icon_stats_reset_all')}</button>
    <button class="rnd sm" style="position:absolute;left:1830px;top:36px" data-tip="help">${im('icon_question_mark')}</button>
    <button class="rnd lg" id="close" style="position:absolute;left:928px;top:1000px" data-act="close" data-tip="close"><img src="${U('button_round_large_frame')}">${im('icon_check')}</button></div>`;
}
const QUAD = { tze: 0, sla: 90, nur: 180, kho: 270 };            // 四神在伞连判状上的象限，宿敌相对
const ang = (g, i) => QUAD[g] + 9 + 8 * i;
function drawTenka() {
  const blk = (g, x, y, r) => `<div class="blk ${r ? 'r' : ''}" style="${px(x, y)}" data-hot="${g}"><div class="bg" style="background-image:url(${U('mark_background_' + G[g].en)})"></div><div class="ln"></div><div class="hh"></div>
     ${im('icon_dae_' + G[g].en + '_points_large', 0).replace('<img', '<img class="gi"')}<div class="gn">${G[g].name}</div><div class="ct">${cnt(g)}</div>
     <div class="ef">${G[g].per.map(p => effRow([p[0], `${p[1]}：+${cnt(g) * p[2] * perMul()}%`], cnt(g) ? 'pos' : 'dim')).join('')}</div>
     <img src="${U('separator_skull')}" style="position:absolute;left:138px;top:126px">
     ${G[g].mile.map((m, i) => { const on = S.mile[g] > i; return `<div class="ml ${on ? '' : 'no'}" style="top:${146 + i * 84}px" data-tip="mile:${g}:${i}"><div class="pl"><span>${m.n}</span></div>
        ${m.type === 'recruit' ? `<div class="cd"><img src="${GEN('elite_' + g + '.jpg')}" style="left:2px;top:2px;width:32px;height:74px;object-fit:cover"><img src="${U('unit_card_frame_plain')}" width="36" height="78"></div>` : `<div class="rg"><img src="${U('building_frame_circular')}" width="62"><img src="${U(m.icon)}" style="max-width:44px;max-height:44px"></div>`}
        <div class="nm ${on ? 'gold' : ''}">${m.name}</div><div class="sb">${m.sub}</div>${on ? im('icon_check', 34).replace('<img', '<img class="ck"') : im('padlock', 26).replace('<img', '<img class="ck"')}</div>`; }).join('')}</div>`;
  const sig = GODS.map(g => S.roll[g].slice(0, 10).map((k, i) => {
    const a = ang(g, i), top = a > 270 || a < 90, rot = top ? a : a - 180, y0 = top ? -350 : 154;
    return `<div class="sig ${S.newMark.includes(k) ? 'new' : ''}" style="transform:rotate(${rot}deg)"><div style="top:${y0}px" data-tip="sig:${k}" data-act="goto:${k}">
      <img class="nmi" src="${GEN('name_' + k + '.png')}" style="top:${top ? 40 : 6}px"><img class="th" src="${GEN('thumb_' + g + '.png')}" style="top:${top ? -2 : 152}px"></div></div>`;
  }).join('')).join('');
  const mk = { tze: [706, 122], sla: [706, 706], nur: [122, 706], kho: [122, 122] };
  const mlk = GODS.map(g => G[g].mile.map((m, i) => {
    const a = ang(g, m.n - 1) * Math.PI / 180, r = 372, on = S.mile[g] > i;
    return `<div class="mlk ${on ? '' : 'no'}" style="${px(414 + r * Math.sin(a), 414 - r * Math.cos(a))}" data-tip="mile:${g}:${i}"><img src="${U('dp_medal')}" width="50"><b>${m.n}</b></div>`;
  }).join('')).join('');
  const sc = [[1, 0], [1, 1], [0, 0], [0, 1]];                       // 天右上 下右下 布左上 武左下
  const seal = SEAL.map((s, i) => `<i class="${S.seal > i ? 'on' : ''} ${S.newSeal === i + 1 ? 'new' : ''}" style="left:${sc[i][0] * 50}%;top:${sc[i][1] * 50}%;background-position:${sc[i][0] * 100}% ${sc[i][1] * 100}%"></i>`).join('');
  shell(blk('kho', 52, 172) + blk('nur', 52, 590) + blk('tze', 1422, 172, 1) + blk('sla', 1422, 590, 1)
    + `<div id="paper"><img class="bg" src="${GEN('paper.png')}"><img class="ink" src="${GEN('contract_ink.png')}">
      ${GODS.map(g => `<img class="mk mk-${g}" src="${U('mark_of_chaos_exalted_hero_' + G[g].en)}" style="${px(...mk[g])}">`).join('')}
      <div class="seal" data-tip="seal">${seal}</div>${sig}${mlk}</div>`);
  S.newMark = []; S.newSeal = 0;
}
function drawUpgrade(anim) {
  const u = unitOf(S.unit), gods = godsOf(u), lead = u.elite || (gods.length === 1 ? gods[0] : null), n = u.b.length;
  const card = v => `<div class="uc ${v.id === S.unit ? 'sel' : ''}" data-act="unit:${v.id}" data-tip="unit:${v.id}" data-uid="${v.id}"><img class="im" src="${unitImg(v)}"><img class="fr" src="${U('unit_card_frame_plain')}">
     <img class="hv" src="${U('unit_card_hover')}"><img class="sl" src="${U('unit_card_selected')}">${v.xp ? `<img class="xp" src="${U('experience_' + v.xp)}">` : ''}
     <div class="bp">${v.elite ? '' : v.b.map(b => `<img src="${U('dp_chaos_icons_' + G[b.slice(0, 3)].en)}">`).join('')}</div>${v.elite ? `<img class="el" src="${U('icon_dae_' + G[v.elite].en + '_points_large')}">` : ''}</div>`;
  const army = (a, y, h) => `<div class="force" style="top:${y}px;height:${h}px"><div class="tile"></div><div class="frame"></div><div class="hd" style="top:7px">${a.lord}</div><div class="grid">${a.units.map(card).join('')}</div></div>`;
  const r0 = Math.max(2, Math.ceil(S.army[0].units.length / 5)), h0 = 62 + r0 * 138, h1 = 62 + 138;
  const slots = [0, 1, 2, 3, 4].map(i => { const b = u.elite ? u.elite + (i + 1) : u.b[i]; return `<div class="slot ${u.elite ? 'ash' : ''} ${b && u.just === b ? 'new' : ''}" style="${px(RX[i] - 48, RY[i])}" ${b ? `data-tip="bless:${b}:slot"` : ''}>${b ? ofuda(b, '', 'hang') : `<img class="em" src="${GEN('hang_' + (i % 3) + '.png')}">`}</div>`; }).join('');
  const el = lead && ELITE[lead];
  const mixed = gods.length > 1;
  const target = u.elite ? '' : lead ? `<div class="big" style="${px(978, 490)}" data-tip="elite:${lead}"><img class="im" src="${GEN('elite_' + lead + '.jpg')}" style="filter:grayscale(.8) brightness(${.28 + n * .1})"><div class="fr"></div>
      <img src="${U('great_game_ritual_locked_chains')}" style="position:absolute;left:8px;top:96px"><div class="cat"><img src="${U('cat_' + el.cat)}"></div></div>
      <div class="nmb" style="${px(928, 920, 296)}"><span>${el.n}</span></div>`
    : `<div class="big" style="${px(978, 490)}" data-tip="${mixed ? 'mixed' : 'none'}"><div class="im" style="background:url(${U('mark_background_undivided')}) center/100% 100%"></div><img src="${U('icon_dae_undivided_points_large')}" width="96" style="position:absolute;left:50px;top:160px;opacity:${mixed ? .9 : .35}"><div class="fr"></div></div>
      <div class="nmb" style="${px(928, 920, 296)}"><span class="dim">${mixed ? '兼奉二神' : '尚无赐福'}</span></div>`;
  const effs = (u.elite ? [1, 2, 3, 4, 5].map(i => u.elite + i) : u.b).flatMap(b => BLESS[b].eff);
  const midTop = u.elite ? `<div class="gold" style="font-size:20px;line-height:36px;margin-bottom:4px">神赐部队</div>` : `<div style="text-align:center;font:600 30px/36px UI;margin-bottom:4px">${n} / 5</div>`;
  const cap = lead ? `<div class="eff" style="justify-content:center;color:${eliteUsed(lead) >= cnt(lead) ? '#ff3b26' : '#fff8d7'}" data-tip="cap:${lead}">部队容量 ${eliteUsed(lead)}/${cnt(lead)}</div>` : '';
  const pool = ['kho', 'sla', 'tze', 'nur'].map((g, r) => {
    const lock = !u.elite && u.b.some(b => b.slice(0, 3) === G[g].rival), y = 172 + r * 207;
    return `<div class="pool ${lock ? 'lock' : ''}" data-god="${g}"><div class="row" style="top:${y - 3}px;background-image:url(${U('boon_background_image_' + G[g].en)})"></div><div class="ln" style="top:${y - 3}px"></div><div style="position:absolute;${px(1230, y + 16, 141, 131)}background:url(${U('tab_upgrade_frame_' + G[g].en)})" data-tip="pool:${g}"><img src="${U('button_upgrade_' + G[g].en)}" style="position:absolute;left:36px;top:32px;${lock ? 'filter:grayscale(1) brightness(.5)' : ''}"></div>
      <div class="rs" style="${px(1262, y + 146)}">${resImg(g)}<span>${S.res[g]}</span></div>
      ${[1, 2, 3, 4, 5].map((i, c) => { const b = g + i, why = whyNot(u, b), poor = S.res[g] < BLESS[b].c;
        return `<div style="position:absolute;${px(1375 + c * 99, y)}" class="cell">${ofuda(b, `data-act="${why ? '' : 'bless:' + b}" data-tip="bless:${b}"`, (u.b.includes(b) ? 'used' : why ? 'no' : 'ok'))}
          <span class="pill" style="position:absolute;left:18px;top:171px;width:60px">${resImg(g, Math.round(G[g].rw * .74))}<span class="${poor ? 'neg' : ''}">${BLESS[b].c}</span></span></div>`; }).join('')}
      ${lock ? `<img src="${U('rival_chain')}" style="position:absolute;left:1372px;top:${y + 38}px">` : ''}</div>`;
  }).join('');
  const same = anim === 'burn';
  shell(army(S.army[0], 172, h0) + army(S.army[1], 172 + h0 + 10, h1)
    + `<div id="forge" class="${same ? 'burn' : ''}"><div class="shade" style="${px(446, 168, 760, 822)}"></div><img src="${GEN('rope.png')}" class="rope" style="position:absolute;${px(452, 150, 768)}">${slots}
      <img class="burst" src="${GEN('burst.jpg')}" style="${px(436, 140, 800)}">
      <div class="big cur" style="${px(u.elite ? 604 : 498, 490)}" data-tip="unit:${u.id}"><img class="im" src="${same ? S.oldImg : unitImg(u)}">${same ? `<img class="im nw" src="${GEN('elite_' + u.toElite + '.jpg')}">` : ''}<div class="fr"></div><div class="cat"><img src="${U('cat_' + (same ? ELITE[u.toElite].cat : unitCat(u)))}"></div></div>
      <div class="nmb" style="${px(u.elite ? 554 : 448, 920, 296)}"><span>${same ? ELITE[u.toElite].n : unitName(u)}</span></div>
      <div style="position:absolute;${px(u.elite ? 826 : 712, 500, 248)}">${midTop}${effs.map(e => effRow(e)).join('')}${u.elite ? `<div style="color:#a79c84;margin-top:12px">${ELITE[u.elite].t}</div>` : ''}${u.elite ? '' : `<div style="margin-top:8px">${cap}</div>`}</div>
      ${same ? '' : target}</div>` + pool);
  u.just = null; allUnits().forEach(v => { v.fresh = 0; });
}
const RX = [577, 706, 836, 966, 1095], RY = [246, 260, 265, 260, 246];
const ofuda = (b, attr = '', cls = '') => { const g = b.slice(0, 3); return `<div class="ofu ${g} ${cls}" ${attr} data-b="${b}"><img class="pp" src="${GEN((cls === 'hang' ? 'hang_' : 'ofuda_') + (b[3] % 3) + '.png')}"><img class="gl" src="${GEN('bl_' + b + '.png')}"><b>${BLESS[b].n}</b></div>`; };

/* ---------- 弹窗 ---------- */
function confirmBox(html, yes) {
  hideTip();
  $('#modal').className = 'on';
  $('#modal').innerHTML = `<div class="veil"></div><div class="dlg"><div class="tile" style="opacity:1"></div><div class="smoke" style="height:200px"></div><div class="frame"></div><div class="bod">${html}</div>
    <div class="bt"><button class="rnd lg" id="yes" style="left:152px"><img src="${U('button_round_large_frame')}">${im('icon_check')}</button><button class="rnd lg" id="no" style="left:265px"><img src="${U('button_round_large_frame')}">${im('icon_cross')}</button></div></div>`;
  $('#yes').onclick = () => { closeModal(); yes(); }; $('#no').onclick = closeModal;
}
function closeModal() { $('#modal').className = ''; $('#modal').innerHTML = ''; hideTip(); }
function ceremony(o) {
  const g = o.g, arr = [[-34, -262], [10, -205], [70, -35], [8, 30], [-34, 10], [-182, 32], [-324, -35], [-176, -205]];
  const row = [];
  if (o.gain) row.push(effRow([G[g].resIcon, `${G[g].res}：+${o.gain}`]));
  row.push(...G[g].per.map(p => effRow([p[0], `${p[1]}：+${p[2] * perMul()}%`])));
  const ms = o.miles.map(([mg, i]) => { const m = G[mg].mile[i]; return `<div data-tip="mile:${mg}:${i}">${m.type === 'recruit' ? `<img src="${GEN('elite_' + mg + '.jpg')}" width="112" style="margin:auto;height:243px"><img src="${U('unit_card_frame_big')}" style="position:absolute;left:69px;top:-5px"><div class="gold" style="font-size:20px;margin-top:10px">招募：${m.name}</div>`
    : `<img src="${U(m.icon)}" style="margin:60px auto 20px"><div class="gold" style="font-size:20px">${m.name}</div>`}</div>`; });
  ms.push(...o.seals.map(i => `<div data-tip="seal"><div style="width:190px;height:190px;margin:10px auto 0;background:url(${GEN('sealcard.png')}) center/190px;position:relative">${[0, 1, 2, 3].map(c => `<i style="position:absolute;left:${31 + [64, 64, 0, 0][c]}px;top:${31 + [0, 64, 0, 64][c]}px;width:64px;height:64px;background:url(${GEN('seal.png')}) ${[100, 100, 0, 0][c]}% ${[0, 100, 0, 100][c]}%/200% 200%;mix-blend-mode:multiply;opacity:${c <= i ? 1 : .14}"></i>`).join('')}</div>
    <div style="margin:4px 0 0"><div class="eff pos" style="justify-content:center;font-size:18px;white-space:nowrap">${im(SEAL[i].eff[0][0], 24)}${SEAL[i].eff[0][1]}</div></div></div>`));
  $('#modal').className = 'on';
  $('#modal').innerHTML = `<div class="veil" style="opacity:.8"></div><div class="cere"><img class="fl" src="${GEN('aura_' + g + '.jpg')}" style="mix-blend-mode:screen;width:980px">
    <div class="star">${arr.map((p, i) => `<img src="${U('back_star_arrow_' + (i + 1))}" style="${px(p[0], p[1])}">`).join('')}<img src="${U('back_star_circle_2')}" style="left:-162px;top:-162px"></div>
    <div class="fin"><img src="${U(g + '_fin')}"></div><div class="pt"><span>${CITY[o.k].name}${o.first ? '归于' : '改归'}${G[g].name}</span></div>
    <div class="rw">${row.join('')}</div><div class="ms">${ms.join('')}</div>
    <button class="rnd lg ok" id="ok"><img src="${U('button_round_large_frame')}">${im('icon_check')}</button></div>`;
  $('#ok').onclick = closeModal;
}

/* ---------- 提示框 ---------- */
const TT = (h, b) => `<div class="bx">${h ? `<h4><span>${h}</span></h4>` : ''}${b}</div>`;
const TIP = {
  ratio: () => TT('四神献城', GODS.map(g => `<div class="eff"><span class="ib">${im('icon_dae_' + G[g].en + '_points')}</span><span>${G[g].name}：${cnt(g)}</span></div>`).join('') + `<p>每献一城，对应神祇的加成便增长一分。献城数不会消耗，失去城市后随之回落</p>`),
  res: g => TT(G[g].res, `<div class="eff"><span class="ib">${resImg(g, 24)}</span><span>${S.res[g]}</span></div><p>献予${G[g].name}的城市每回合产出，用于在兵种升级中贴上${G[g].name}赐福</p><div class="eff pos" style="margin-top:6px">每回合${sg(income(g))}</div>`),
  gold: () => TT('国库', `<p>${S.gold}</p><div class="eff pos">每回合${sg(goldInc())}</div>`),
  reset: () => TT('', '<p>重新开始</p>'), close: () => TT('', '<p>返回战役</p>'), end: () => TT('结束回合', '<p>四神将为各自的祭城送来赐福</p>'),
  open: () => TT('天下布武', '<p>查看四神血判、里程碑与兵种升级</p>'),
  help: () => tab === 'tenka' ? TT('天下布武', '<p>城市之名写入血判，归于一神。同一城市仅首次献祭带来立即奖励，改献他神只转移归属</p><p>一神之名满三、六、十，得其里程碑。四神俱足，天下布武印便落下一字</p>')
    : TT('兵种升级', '<p>每支部队至多贴五张赐福。恐虐与色孽、奸奇与纳垢不能共存</p><p>集齐同一神祇的五张赐福，部队蜕变为该神的专属部队</p>'),
  city: k => { const c = S.city[k]; return TT(CITY[k].name, `<p>行省：${CITY[k].prov}</p>` + (!c.own ? `<p class="neg">${CITY[k].foe}</p>` : c.god ? effRow([`icon_dae_${G[c.god].en}_points`, `已献予${G[c.god].name}`], '') : '<p>尚未献祭</p>')); },
  sig: k => { const g = S.city[k].god; return TT(CITY[k].name, `<p>行省：${CITY[k].prov}</p>` + effRow([G[g].resIcon, `${G[g].res}：每回合+${CITY[k].cap ? 2 : 1}`])); },
  offer: g => {
    const k = S.sel, c = S.city[k], p = cost(g), next = G[g].mile[S.mile[g]];
    if (!c.own) return TT(`献予${G[g].name}`, '<p class="neg">城市不在治下</p>');
    if (c.god === g) return TT(`已献予${G[g].name}`, effRow([G[g].resIcon, `${G[g].res}：每回合+${CITY[k].cap ? 2 : 1}`]));
    return TT(`${c.god ? '改献' : '献予'}${G[g].name}`, `<p class="fl">${G[g].ask}</p>` + (c.claimed ? '' : effRow([G[g].resIcon, `${G[g].res}：立即+${gift(k)}`])) + effRow([G[g].resIcon, `${G[g].res}：每回合+${CITY[k].cap ? 2 : 1}`])
      + G[g].per.map(e => effRow([e[0], `${e[1]}：全派系+${e[2] * perMul()}%`])).join('') + (next ? `<p class="dim">距『${next.name}』尚需${next.n - cnt(g)}城</p>` : '')
      + (S.gold < p ? '<p class="neg">国库不足</p>' : ''));
  },
  mile: a => { const [g, i] = a.split(':'), m = G[g].mile[i], on = S.mile[g] > i;
    return TT(m.name, `<p>${G[g].name}献城达到${m.n}</p>` + (m.type === 'recruit' ? effRow([m.icon, `立即招募一队${m.name}`]) : m.eff.map(e => effRow(e)).join('')) + (on ? '<p class="gold">已达成</p>' : `<p class="neg">当前：${cnt(g)}/${m.n}</p>`)); },
  seal: () => TT('天下布武印', SEAL.map((s, i) => `<p class="${S.seal > i ? 'gold' : ''}" style="margin-top:7px">${s.ch}　四神各献${s.n}城</p>` + effRow(s.eff[0], S.seal > i ? 'pos' : 'dim')).join('')),
  unit: id => { const u = unitOf(+id); return TT(unitName(u), u.elite ? [1, 2, 3, 4, 5].flatMap(i => BLESS[u.elite + i].eff).map(e => effRow(e)).join('') + `<p class="fl">${ELITE[u.elite].t}</p>` : (u.b.length ? u.b.map(b => effRow([`dp_chaos_icons_${G[b.slice(0, 3)].en}`, BLESS[b].n], '')).join('') : '<p>尚无赐福</p>')); },
  elite: g => TT(ELITE[g].n, `<p class="fl">${ELITE[g].t}</p><p>集齐${G[g].name}五张赐福后蜕变，并保留全部赐福效果</p>`),
  mixed: () => TT('兼奉二神', '<p>赐福词条照常生效，但不会引来蜕变</p>'), none: () => TT('', '<p>贴上赐福后，部队将显露蜕变的方向</p>'),
  cap: g => TT('部队容量', `<p>每座献予${G[g].name}的城市可供养一队${ELITE[g].n}</p>`),
  pool: g => TT(`${G[g].name}赐福`, `<p>不能与${G[G[g].rival].name}赐福共存</p>`),
  bless: a => { const [b, slot] = a.split(':'), v = BLESS[b], w = slot ? null : whyNot(unitOf(S.unit), b);
    return TT(v.n, v.eff.map(e => effRow(e)).join('') + `<p class="fl">${v.t}</p>` + (w ? `<p class="neg">${w}</p>` : '')); },
};
let tipKey = '';
function showTip(el, e) {
  const [k, ...r] = el.dataset.tip.split(':'), t = $('#tip'); const h = TIP[k](r.join(':'));
  if (h !== tipKey) { t.innerHTML = h; tipKey = h; } t.style.display = 'block'; moveTip(e);
}
function moveTip(e) {
  const t = $('#tip'), s = scale, x = (e.clientX - ox) / s, y = (e.clientY - oy) / s, w = t.offsetWidth, h = t.offsetHeight;
  t.style.left = Math.max(4, x + 22 + w > 1912 ? x - w - 14 : x + 22) + 'px'; t.style.top = Math.max(4, Math.min(1076 - h, y + 18)) + 'px';
}
function hideTip() { $('#tip').style.display = 'none'; tipKey = ''; }

/* ---------- 操作 ---------- */
function draw(anim) {
  hideTip();
  document.body.dataset.tab = tab;
  if (tab === 'campaign') { $('#panel').className = ''; drawCampaign(); } else { $('#panel').className = 'on'; tab === 'tenka' ? drawTenka() : drawUpgrade(anim); }
}
function go(t) { tab = t; if (location.hash !== '#' + t) history.replaceState(null, '', '#' + t); hideTip(); if (t !== 'campaign' && !$('#map')) { const m = S.newMark; drawCampaign(); S.newMark = m; } draw(); }
const ACT = {
  open: t => go(t), close: () => go('campaign'),
  city: k => { S.sel = k; draw(); },
  goto: k => { if (POS[k]) { S.sel = k; go('campaign'); } },
  unit: id => { S.unit = +id; draw(); },
  reset: () => { S = START(); lockUI = false; draw(); },
  end: () => { endTurn(); draw(); S.log.forEach(l => { l.fresh = 0; }); },
  offer: g => {
    const k = S.sel, c = S.city[k], re = !!c.god;
    confirmBox(`将${CITY[k].name}${re ? '改' : ''}献予${G[g].name}？<div class="ls">` + (c.claimed ? '' : effRow([G[g].resIcon, `${G[g].res}：立即+${gift(k)}`]))
      + effRow([G[g].resIcon, `${G[g].res}：每回合+${CITY[k].cap ? 2 : 1}`]) + (re ? effRow([G[c.god].resIcon, `${G[c.god].res}：每回合-${CITY[k].cap ? 2 : 1}`], 'neg') : '') + `<div class="eff"><span class="ib">${im('icon_treasury')}</span><span>花费：${cost(g)}</span></div></div>`,
      () => { const o = offer(k, g); if (!o) return; fxGod = g; fxNew = k; draw(); fxGod = fxNew = null; ceremony(o); });
  },
  bless: b => {
    const u = unitOf(S.unit), g = b.slice(0, 3); if (whyNot(u, b) || lockUI) return;
    const last = u.b.length === 4 && godsOf(u).length === 1 && godsOf(u)[0] === g;
    if (!last) { paste(u, b); hideTip(); draw(); return; }
    confirmBox(`贴上『${BLESS[b].n}』后，${unitName(u)}将蜕变为${ELITE[g].n}。<br>蜕变不可逆转。`, () => {
      S.oldImg = unitImg(u); paste(u, b); u.toElite = g; lockUI = true; draw('burn'); const s0 = S;
      setTimeout(() => { if (S !== s0) return; u.elite = g; u.k = null; u.b = []; u.toElite = null; lockUI = false; log(`cat:${ELITE[g].cat}`, '部队蜕变', ELITE[g].n); if (tab === 'upgrade') draw(); }, 2500);
    });
  },
};
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled || !el.dataset.act) return; const [k, ...r] = el.dataset.act.split(':'); ACT[k](r.join(':')); });
document.addEventListener('mousemove', e => {
  const el = e.target.closest && e.target.closest('[data-tip]'); if (el) showTip(el, e); else hideTip();
  const h = e.target.closest && e.target.closest('[data-hot]'), g = h ? h.dataset.hot : null;
  if (g !== hot) { hot = g; document.querySelectorAll('.mk').forEach(m => m.classList.toggle('hot', !!g && m.classList.contains('mk-' + g))); }
});
let scale = 1, ox = 0, oy = 0;
function fit() { scale = Math.min(innerWidth / 1920, innerHeight / 1080); ox = (innerWidth - 1920 * scale) / 2; oy = (innerHeight - 1080 * scale) / 2; $('#stage').style.transform = `translate(${ox}px,${oy}px) scale(${scale})`; }
addEventListener('resize', fit); fit();
const fromHash = () => { const h = location.hash.slice(1); return ['campaign', 'tenka', 'upgrade'].includes(h) ? h : 'campaign'; };
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if ($('#modal').className) { const b = $('#no') || $('#ok'); b.click(); } else if (tab !== 'campaign') go('campaign'); });
addEventListener('hashchange', () => { if (fromHash() !== tab) go(fromHash()); });
go(fromHash());
