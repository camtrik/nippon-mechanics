(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const H = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
let S = START(), shown = { ...S.n }, view = 'campaign', raf = 0;
const fmt = (n) => String(Math.round(n));

/* ---------- 规则 ---------- */
const perTurn = (g) => 3 * S.farN[g] + Object.entries(S.city).reduce((a, [k, v]) => a + (v === g ? (CITY[k].cap ? 6 : 3) : 0), 0);
const gain = (c) => (CITY[c].cap ? 40 : 20);
const keep = (c) => (CITY[c].cap ? 6 : 3);
const cost = (c, g) => Math.round(((CITY[c].cap ? 2000 : 1000) + 100 * S.n[g]) * (S.city[c] && S.city[c] !== g ? 2 : 1) * (S.top4 >= 4 ? .5 : 1));
const income = () => 900 + Object.entries(CITY).reduce((a, [k, v]) => a + (v.own ? v.income : 0), 0);
const min4 = () => Math.min(...GODS.map((g) => S.n[g]));
const blessCost = (u) => Math.round(LAYER_COST[Math.min(4, u[1].length)] * (S.top4 >= 3 ? .8 : 1));
const pure = (u) => u[1].length && u[1].every((b) => b[0] === u[1][0][0]) ? u[1][0][0] : null;
function why(u, g, i) {                       // 不能贴的原因，能贴返回空
  const d = U[u[0]];
  if (d.lord) return '人物不能受赐福';
  if (S.top[g] < 1) return '献出第一座城后开启';
  if (d.elite) return '已蜕变';
  if (u[1].some((b) => b[0] === RIVAL[g])) return `与${G[RIVAL[g]].name}赐福相斥`;
  if (i != null && u[1].some((b) => b[0] === g && b[1] === i)) return '已贴上';
  if (u[1].length >= 5) return '五层已满';
  if (S.res[g] < blessCost(u)) return `${G[g].name}赐福不足`;
  return '';
}
const log = (i, a, b) => { S.log.unshift([i, a, b]); S.log.length = Math.min(4, S.log.length); };
function claim(g) {
  const out = [];
  while (S.top[g] < 5 && S.n[g] >= STEP[S.top[g]]) {
    const k = S.top[g]++; out.push({ g, k });
    const add = k === 1 ? 1 : k === 4 ? 3 : 0; for (let i = 0; i < add && S.army.length < 20; i++) S.army.push([G[g].unit, GODS.length ? [0, 1, 2, 3, 4].map((x) => [g, x]) : []]);
    log('img/event_rift_positive.png', `${G[g].name}塔：${LAYER[k]}`, G[g].mile[k][2]);
  }
  while (S.top4 < 4 && min4() >= STEP4[S.top4]) { out.push({ g: null, k: S.top4 }); log('img/event_great_game_neutral.png', '四神并献', MILE4[S.top4][2]); S.top4++; }
  return out;
}
function sacrifice(c, g) {
  const old = S.city[c], p = cost(c, g);
  if (!CITY[c].own || old === g || S.gold < p) return null;
  S.gold -= p; if (old) S.n[old]--; S.city[c] = g; S.n[g]++;
  let first = false; if (!S.paid[c]) { S.paid[c] = 1; S.res[g] += gain(c); first = true; }
  log('img/event_rift_negative.png', `城市献祭：${G[g].name}`, CITY[c].name);
  return { first, miles: claim(g) };
}
function endTurn() {
  S.turn++; S.gold += income(); GODS.forEach((g) => { S.res[g] += perTurn(g); });
  log('img/event_money_positive.png', '赐福入库', GODS.filter((g) => perTurn(g)).map((g) => `<img src="${G[g].chip}" alt="">+${perTurn(g)}`).join(' '));
}
function bless(ui, g, i) {
  const u = S.army[ui]; if (why(u, g, i)) return null;
  S.res[g] -= blessCost(u); u[1].push([g, i]);
  if (u[1].length === 5 && pure(u)) { const from = u[0]; u[0] = G[g].unit; log('img/event_military_positive.png', '部队蜕变', G[g].unitName); return { evolve: g, from }; }
  return {};
}

/* ---------- 五重塔 ---------- */
const LINE = [1440, 1150, 955, 755, 565, 345, 0], EAVE = [415, 385, 350, 318, 280], BODY = [240, 214, 194, 174, 152, 46], DOOR = [1346, 1104, 908, 712, 512], UP = 50;
function makeTower(sc) {
  const t = H(`<div class="tower" style="width:${1024 * sc}px;height:${1536 * sc}px"><img class="tw" src="img/tw_base.webp" style="bottom:0;width:${1024 * sc}px;height:${96 * sc}px" alt=""></div>`);
  t.sc = sc; t.ruin = []; t.fill = []; t.now = [];
  for (let i = 0; i < 6; i++) {
    const h = (LINE[i] - (i < 5 ? LINE[i + 1] - UP : 0)) * sc, b = (1536 - LINE[i]) * sc, st = `bottom:${b}px;width:${1024 * sc}px;height:${h}px`;
    const r = H(`<img class="tw" src="${RUIN[i]}" style="${st}" alt="">`), f = H(`<img class="tw" style="${st}" alt="" hidden>`);
    t.append(r, f); t.ruin.push(r); t.fill.push(f); t.now.push(null);
  }
  t.fire = H('<div class="fire" hidden></div>'); t.append(t.fire);
  t.set = (ls, fireG) => {                    // ls: 五层的 {g, f}，f 为 0..1
    let fire = null;
    ls.forEach((l, i) => {
      const r = t.ruin[i], f = t.fill[i], on = l && l.f > 0; f.hidden = !on; r.style.visibility = on && l.f >= 1 ? 'hidden' : '';
      if (on) { const src = G[l.g].tw[i]; if (t.now[i] !== src) { f.src = src; t.now[i] = src; }
        const full = LINE[i] - LINE[i + 1], img = full + UP; f.style.clipPath = l.f >= 1 ? 'none' : `inset(${(img - full * l.f) * sc}px 0 0 0)`; }
      if (on && (l.f < 1 || !ls[i + 1] || !(ls[i + 1].f > 0))) fire = { i, f: l.f, g: l.g };
    });
    const all = ls.every((l) => l && l.f >= 1), one = all && ls.every((l) => l.g === ls[0].g);
    t.fill[5].hidden = !one; t.ruin[5].style.visibility = one ? 'hidden' : ''; if (one) t.fill[5].src = G[ls[0].g].tw[5];
    if (!fire || one || fireG === false) { t.fire.hidden = true; return; }
    const { i, f, g } = fire, y = LINE[i] - (LINE[i] - LINE[i + 1]) * f, b0 = BODY[i], b1 = BODY[i + 1], e = EAVE[i] * .96;
    const w = f < .42 ? b0 : f < .6 ? b0 + (e - b0) * (f - .42) / .18 : e + (b1 + 26 - e) * (f - .6) / .4;
    Object.assign(t.fire.style, { left: `${(512 - w) * sc}px`, width: `${2 * w * sc}px`, bottom: `${(1536 - y) * sc - 5}px`, backgroundImage: fixUrl(`url(${G[g].fire})`) }); t.fire.hidden = false;
  };
  return t;
}
const layersOf = (g, c, top) => STEP.map((s, i) => { const p = i ? STEP[i - 1] : 0; return { g, f: i < top ? 1 : Math.max(0, Math.min(1, (c - p) / (s - p))) }; });

/* ---------- 提示框 ---------- */
const TIP = {};
let tipSeq = 0;
const tip = (title, body) => { const k = 't' + (++tipSeq); TIP[k] = [title, body]; return `data-tip="${k}"`; };
const line = (ic, tx, cl = '') => `<div class="ln ${cl}">${ic ? `<img src="${ic}" alt="">` : ''}<span>${tx}</span></div>`;
function showTip(e) {
  const t = e.target.closest && e.target.closest('[data-tip]'), box = $('#tip'); if (!t || !TIP[t.dataset.tip]) { box.hidden = true; return; }
  const [a, b] = TIP[t.dataset.tip]; if (box.k !== t.dataset.tip) { box.innerHTML = `<div class="th">${a}</div>${b ? `<div class="tb">${b}</div>` : ''}`; box.k = t.dataset.tip; }
  box.hidden = false; const r = $('#stage').getBoundingClientRect(), k = r.width / 1920; let x = (e.clientX - r.left) / k + 22, y = (e.clientY - r.top) / k + 20;
  x = Math.min(x, 1920 - box.offsetWidth - 10); if (y + box.offsetHeight > 1070) y = Math.max(8, (e.clientY - r.top) / k - box.offsetHeight - 14); box.style.left = x + 'px'; box.style.top = y + 'px';
}
document.addEventListener('mousemove', showTip); document.addEventListener('mouseleave', () => { $('#tip').hidden = true; });

const perLines = (g, n) => G[g].per.map(([ic, tx, v, u]) => line(ic, `${tx}：+${n * v}${u}`, n ? 'good' : 'dimx')).join('');
const cityNames = (g) => {
  const own = Object.keys(S.city).filter((c) => S.city[c] === g).map((c) => CITY[c].name), all = own.concat(S.far[g]), rest = S.n[g] - all.length;
  return all.length ? all.slice(0, 12).join('、') + (rest > 0 ? `，另有 ${rest} 城` : '') : '尚无献城';
};
const godTip = (g) => tip(`${G[g].name}：献城 ${S.n[g]}`, G[g].per.map(([ic, tx, v, u]) => line(ic, `${tx}：+${S.n[g] * v}${u}（每城 +${v}${u}）`, S.n[g] ? 'good' : 'dimx')).join('') + `<hr>` + line(G[g].res, `${G[g].name}赐福：${S.res[g]}（每回合 <i class="good">+${perTurn(g)}</i>）`) + `<div class="sm">${cityNames(g)}</div>`);
const ratio = () => GODS.map((g, i) => `${i ? '<u>:</u>' : ''}<span class="gcount" data-god="${g}" ${godTip(g)}><img src="${G[g].mark}" alt=""><b>${S.n[g]}</b></span>`).join('');

/* ---------- 战役 ---------- */
function renderCampaign() {
  $('#treasury').innerHTML = `<span ${tip('国库', line('img/icon_income_plus.png', `每回合收入：+${income()}`, 'good'))}><img src="img/icon_treasury.png" alt=""><b>${S.gold}</b> <i class="good">(+${income()})</i></span>`;
  $('#ratio-top').innerHTML = ratio(); $('#ratio-panel').innerHTML = ratio();
  $('#turn b').textContent = S.turn;
  $('#cities').innerHTML = Object.entries(CITY).map(([k, c]) => { const g = S.city[k];
    return `<div class="city ${c.own ? 'own' : 'foe'} ${k === S.sel ? 'sel' : ''}" data-city="${k}" style="left:${c.x}px;top:${c.y}px">${g ? `<img class="rift" src="${G[g].rift}" ${tip(`献予${G[g].name}`, line(G[g].res, `每回合 +${keep(k)}`, 'good'))} alt="">` : ''}
      <div class="plate"><span>${c.name}</span><div class="shd"><img src="${c.own ? 'img/faction_icon_back_enemy.png' : 'img/faction_icon_back_neutral.png'}" alt=""><img src="${c.own ? 'img/icon_dae_undivided_points_large.png' : 'img/icon_corruption_vmp.png'}" alt=""><img src="img/faction_icon_frame.png" alt=""></div></div>${c.cap ? '<img class="capm" src="img/settlement_capital_plaque.png" alt="">' : ''}</div>`; }).join('');
  $('#events').innerHTML = S.log.map((l) => `<div class="ev"><img src="${l[0]}" alt=""><div><b>${l[1]}</b><span>${l[2]}</span></div></div>`).join('');
  renderSide(); renderProv();
}
function renderSide() {
  const c = CITY[S.sel], g0 = S.city[S.sel];
  const btn = (g) => { const p = cost(S.sel, g), cur = g0 === g, poor = S.gold < p, off = !c.own || cur || poor;
    const nx = STEP[S.top[g]], mile = S.top[g] < 5 && S.n[g] + 1 >= nx;
    const body = cur ? line(G[g].res, `每回合 +${keep(S.sel)}`, 'good') : [
      S.paid[S.sel] ? '' : line(G[g].res, `${G[g].name}赐福：+${gain(S.sel)}`, 'good'), line(G[g].res, `每回合${G[g].name}赐福：+${keep(S.sel)}`, 'good'), perLinesOne(g),
      mile ? line(G[g].mile[S.top[g]][0], `${LAYER[S.top[g]]}：${G[g].mile[S.top[g]][2]}`, 'gold') : '', g0 ? line(G[g0].mark, `${G[g0].name}献城 -1`, 'bad') : '', S.paid[S.sel] && !cur ? line('', '此城已领过首献赐福', 'sm') : '', poor ? line('', '国库不足', 'bad') : ''].join('');
    return `<div class="sg ${cur ? 'cur' : ''}"><button class="b-rl ${cur ? 'sel' : ''}" data-sac="${g}" ${off ? 'disabled' : ''} ${tip(cur ? `已献予${G[g].name}` : `献予${G[g].name}`, body)}><img src="${G[g].btn}" alt=""></button>
      <div class="pill ${poor && !cur ? 'poor' : ''}">${cur ? '<img src="img/icon_check_green_22px.png" alt="">' : `<img src="img/icon_income.png" alt=""><b>${p}</b>`}</div></div>`; };
  const pub = c.pub, corr = [['img/icon_corruption_kho.png', c.corr[0]], ['img/icon_corruption_tze.png', c.corr[1]], ['img/icon_corruption_nur.png', c.corr[2]], ['img/icon_corruption_sla.png', c.corr[3]], ['img/icon_corruption_chs.png', 0], ['img/icon_corruption_vmp.png', 0]];
  const sec = (t, h, body, cls = '') => `<div class="sec ${cls}" style="height:${h}px"><div class="secb"></div><div class="ttl">${t}</div>${body}</div>`;
  const st = !c.own ? '<p class="bad">不在治下</p>' : g0 ? `<p style="color:${G[g0].color}">${c.name}已献予${G[g0].name}</p><p class="res"><img src="${G[g0].res}" alt=""><b>${S.res[g0]}</b><i class="good">(+${perTurn(g0)})</i></p>` : `<p class="good">${c.name}</p><p class="res">尚未献祭</p>`;
  $('#side-body').innerHTML =
    sec('城市献祭', c.own ? 250 : 128, `<div class="st">${st}</div>${c.own ? `<div class="sgs">${GODS.map(btn).join('')}</div>` : ''}<button class="b-md open" data-go="tenka" ${tip('天下布武', GODS.map((g) => line(G[g].mark, `${G[g].name}献城 ${S.n[g]}`)).join(''))}>天下布武</button>`, 'sac')
    + sec('收入', 82, `<div class="row"><img src="img/icon_income_plus.png" alt=""><b>${c.income}</b></div>`)
    + sec('掌控力', 88, `<div class="row"><img src="${pub < 0 ? 'img/icon_public_order_negative.png' : 'img/icon_public_order_neutral.png'}" alt=""><div class="pob"><img src="img/province_control_bar.png" alt=""><img class="trk" style="left:${80 + pub * .8}px" src="img/province_control_bar_tracker.png" alt=""></div><img src="${pub < 0 ? 'img/icon_public_order_arrow_down.png' : 'img/icon_public_order_arrow_up.png'}" alt=""><b>${pub < 0 ? -3 : 2}</b></div>`)
    + sec('腐蚀', 102, `<div class="corr">${corr.map(([i, v]) => `<span class="${v ? '' : 'z'}"><img src="${i}" alt=""><b>${v}</b></span>`).join('')}</div>`);
}
const perLinesOne = (g) => G[g].per.map(([ic, tx, v, u]) => line(ic, `全军${tx}：+${v}${u}`, 'good')).join('');
function renderProv() {
  const c = CITY[S.sel], [pn, ks] = PROV[c.prov];
  $('#prov-body').innerHTML = `<button class="b-arrow" style="left:84px;top:-22px" data-cyc="-1"></button><div class="b-cyc pt">${pn}</div><button class="b-arrow r" style="right:84px;top:-22px" data-cyc="1"></button>` + ks.map((k, i) => { const q = CITY[k], g = S.city[k];
    return `<div class="set" style="left:${ks.length > 1 ? 18 + i * 352 : 196}px">${q.cap ? '<img class="capo" src="img/settlement_capital_plaque.png" alt="">' : ''}<button class="b-sm ${k === S.sel ? 'sel' : ''}" data-city="${k}">${q.name}</button>
      <div class="own">${g ? `<img src="${G[g].chip}" alt="">` : ''}<img src="img/settlement_wall_integrity_green.png" alt=""></div>
      <div class="slots">${[0, 1, 2, 3].map((j) => { const b = q.b[j]; return b ? `<div class="bd"><img src="img/building_frame.png" alt=""><img src="${b[0]}" alt=""><img class="num" src="${NUMERAL[b[1]]}" alt=""></div>` : `<div class="bd e"><img src="img/build_slot_empty.png" alt=""></div>`; }).join('')}</div></div>`; }).join('');
}

/* ---------- 天下布武 ---------- */
const CX = [226, 590, 1330, 1694], MID = 960, towers = {};
function buildTenka() {
  const tk = $('#tk'); tk.innerHTML = '';
  GODS.forEach((g, i) => { const t = towers[g] = makeTower(.398); t.style.left = CX[i] - 1024 * .398 / 2 + 'px'; t.style.top = '152px'; t.nodes = H('<div class="nodes"></div>'); t.append(t.nodes); tk.append(t); });
  tk.append(H(`<img id="kuze" src="img/kuze_back.webp" alt="">`), H('<div id="band"><div class="bandbg f-tile"></div><div class="bandfr"></div><div id="cols"></div></div>'));
}
function drawTowers() {
  GODS.forEach((g) => { const t = towers[g], top = shown[g] >= S.n[g] ? S.top[g] : Math.min(S.top[g], STEP.filter((s) => s <= shown[g]).length); t.set(layersOf(g, shown[g], top)); });
}
function renderNodes() {
  GODS.forEach((g) => { const t = towers[g], sc = t.sc;
    t.nodes.innerHTML = STEP.map((s, k) => { const m = G[g].mile[k], done = k < S.top[g], nx = k === S.top[g], y = DOOR[k] * sc;
      const tp = tip(`${G[g].name}塔：${LAYER[k]}`, line(done ? 'img/icon_check_green_22px.png' : G[g].mark, `献城 ${s}`, done ? 'good' : '') + line(m[0], m[2], done ? 'good' : ''));
      return `<div class="node ${done ? 'done' : nx ? 'next' : ''}" style="top:${y}px" ${tp}>${done ? '' : `<div class="pl"><b>${s}</b></div><div class="md"><img src="${nx ? m[0] : m[1]}" alt=""></div>`}</div>`; }).join(''); });
}
function renderTenka() {
  renderNodes(); drawTowers();
  const col = (x, h) => `<div class="col" style="left:${x - 182 - 44}px">${h}</div>`;
  const next = (ic, a, b) => `<div class="nx"><div class="md"><img src="${ic}" alt=""></div><div><b>${a}</b><span>${b}</span></div></div>`;
  $('#cols').innerHTML = GODS.map((g, i) => { const k = S.top[g], m = G[g].mile[k];
    return col(CX[i], `<div class="hd" ${godTip(g)}><img src="${G[g].resL}" alt=""><b>${G[g].name}</b><em>${S.n[g]}</em></div><div class="pr">${perLines(g, S.n[g])}</div>` + (k < 5 ? next(m[0], `再献 ${STEP[k] - S.n[g]} 城`, m[2]) : next('img/icon_check_green.png', '五层已成', '常驻加成仍随献城递增')));
  }).join('') + (() => { const n = min4(), k = S.top4, got = k ? MILE4.slice(0, k).slice(-2).map((m) => line(m[4], m[3], 'good')).join('') : line('', '取四神献城数中最低者', 'dimx');
    return col(MID, `<div class="hd mid" ${tip('四神并献', line('', '取四神献城数中最低的一个') + '<hr>' + MILE4.map((m, i) => line(i < k ? 'img/icon_check_green_22px.png' : m[4], `各献 ${STEP4[i]} 城：${m[2]}`, i < k ? 'good' : '')).join(''))}><img src="img/icon_dae_undivided_points_large.png" alt=""><b>四神并献</b><em>${n}</em></div><div class="pr">${got}</div>` + (k < 4 ? next(MILE4[k][0], `四神各献 ${STEP4[k]} 城`, MILE4[k][2]) : next('img/icon_check_green.png', '四重皆成', '')));
  })();
}
function animateTowers() {
  cancelAnimationFrame(raf); const from = { ...shown }, t0 = performance.now(), D = 1100; const dif = GODS.filter((g) => from[g] !== S.n[g]); if (!dif.length) { drawTowers(); return; }
  const step = (t) => { const k = Math.min(1, (t - t0) / D), e = k * k * (3 - 2 * k); dif.forEach((g) => { const a = shown[g]; shown[g] = from[g] + (S.n[g] - from[g]) * e;
    STEP.forEach((s, i) => { if (a < s && shown[g] >= s) flash(towers[g], i, g); }); }); drawTowers(); if (k < 1) raf = requestAnimationFrame(step); else { dif.forEach((g) => { shown[g] = S.n[g]; }); drawTowers(); } };
  raf = requestAnimationFrame(step);
}
function flash(t, i, g) { const sc = t.sc, f = H(`<img class="flash" src="${G[g].flash}" style="left:${512 * sc - 300}px;top:${LINE[i + 1] * sc - 60}px" alt="">`); t.append(f); setTimeout(() => f.remove(), 900); }

/* ---------- 兵种升级 ---------- */
let upT = null;
function buildUpgrade() { $('#up').innerHTML = '<div id="u-army"></div><div id="u-mid"></div><div id="u-right"></div>'; upT = makeTower(.425); upT.id = 'utower'; }
function statsOf(u) { const b = { ...U[u[0]].s }, add = {}; if (!U[u[0]].elite) u[1].forEach(([g, i]) => { const e = G[g].bless[i][3]; if (e && b[e[0]] != null) add[e[0]] = (add[e[0]] || 0) + (e[2] ? Math.round(U[u[0]].s[e[0]] * e[1]) : e[1]); }); return [b, add]; }
function renderUpgrade() {
  const u = S.army[S.unit], d = U[u[0]], g = S.god, [b, add] = statsOf(u);
  const pips = (q) => q[1].map(([x], i) => `<img class="pip" style="bottom:${7 + i * 22}px" src="${G[x].chip}" alt="">`).join('');
  $('#u-army').innerHTML = `<div class="secb"></div><div class="ttl">久世景隆军</div><div class="cards">${S.army.map((q, i) => `<div class="uc ${i === S.unit ? 'sel' : ''} ${U[q[0]].lord ? 'lord' : ''}" data-unit="${i}" ${tip(U[q[0]].name, q[1].length ? q[1].map(([x, j]) => line(G[x].chip, G[x].bless[j][0] + '　' + G[x].bless[j][1])).join('') : '')}><img src="${U[q[0]].card}" alt=""><i></i>${pips(q)}</div>`).join('')}</div>
    <div class="info"><div class="big"><img src="${d.card}" alt=""><i></i></div><div class="nm">${d.name}</div><div class="stats">${STAT.filter(([k]) => b[k] != null).map(([k, n, ic]) => `<div class="ln"><img src="${ic}" alt=""><span>${n}</span><b class="${add[k] ? 'good' : ''}">${b[k] + (add[k] || 0)}</b></div>`).join('')}</div></div>`;
  // 塔
  const mid = $('#u-mid'); mid.innerHTML = ''; mid.append(upT);
  const ls = [0, 1, 2, 3, 4].map((i) => (u[1][i] ? { g: u[1][i][0], f: 1 } : null)); upT.set(ls);
  const sc = upT.sc, top = 162;
  mid.insertAdjacentHTML('beforeend', d.lord ? '' : [0, 1, 2, 3, 4].map((i) => { const e = u[1][i], y = top + DOOR[i] * sc;
    if (e) { const q = G[e[0]].bless[e[1]]; return `<div class="lay" style="top:${y}px" ${tip(q[0], line(q[2], q[1], 'good'))}><img class="tk" src="${q[4]}" alt=""><div><b>${q[0]}</b><span class="good">${q[1]}</span></div></div>`; }
    return i === u[1].length ? `<div class="sock" style="top:${y}px"><img src="${S.top[g] && !u[1].some((x) => x[0] === RIVAL[g]) ? G[g].slot : 'img/ritual_empty_slot_undivided.png'}" alt=""></div>` : ''; }).join(''));
  const p = pure(u), tg = d.elite || p || (u[1].length ? null : g), E = tg && U[G[tg].unit];
  mid.insertAdjacentHTML('beforeend', d.lord ? '<div class="goal"><div class="secb"></div><p>久世景隆与九条幽蝶不受赐福</p></div>' : d.elite ? `<div class="goal"><div class="secb"></div><div class="gc"><img src="${d.card}" alt=""><i></i></div><p><b>${d.name}</b><span>${G[d.elite].name}塔五层已成</span></p></div>`
    : u[1].length && !p ? `<div class="goal"><div class="secb"></div><div class="gc"><img src="${d.card}" alt=""><i></i></div><p><b>${d.name}</b><span>赐福混搭，五层满后不再蜕变</span></p><em>${u[1].length}<small>/5</small></em></div>`
    : `<div class="goal"><div class="secb"></div><div class="gc ${u[1].length ? '' : 'off'}"><img src="${E.card}" alt=""><i></i></div><p><b>${E.name}</b><span>集齐五张${G[tg].name}赐福后蜕变</span></p><em>${u[1].length}<small>/5</small></em></div>`);
  // 右侧赐福
  const c = blessCost(u), gen = why(u, g);
  $('#u-right').innerHTML = `<div class="gtabs">${GODS.map((x) => `<button class="gt ${x === g ? 'sel' : ''}" data-god="${x}" ${tip(`${G[x].name}赐福`, line(G[x].res, `${S.res[x]}（每回合 <i class="good">+${perTurn(x)}</i>）`) + (S.top[x] < 1 ? line('', '献出第一座城后开启', 'bad') : '') + line(G[RIVAL[x]].mark, `与${G[RIVAL[x]].name}相斥`))}><img class="fr" src="${G[x].tab}" alt=""><span class="orb"></span><img class="ic" src="${G[x].btn}" alt="">${S.top[x] < 1 ? '<img class="ch" src="img/dae_gift_locked_chains.png" alt="">' : ''}<span class="gn"><img src="${G[x].res}" alt="">${S.res[x]}</span></button>`).join('')}</div>
    <div class="list"><div class="secb"></div><div class="ttl">${G[g].name}赐福</div><div class="lh"><img src="${G[g].res}" alt="">每回合<i class="good">+${perTurn(g)}</i>${gen && !/不足/.test(gen) ? `<span class="${d.elite ? 'gold' : 'bad'}">${gen}</span>` : ''}</div>
    ${G[g].bless.map((q, i) => { const w = why(u, g, i), has = w === '已贴上' || (d.elite === g), lockd = S.top[g] < 1;
      return `<div class="br ${has ? 'has' : w ? 'no' : ''}" data-bl="${i}"><img class="tk" src="${lockd ? G[g].locked : w && !has && !/不足/.test(w) ? q[5] : q[4]}" alt=""><div class="bt"><b>${q[0]}</b><div class="ln ${w && !has ? 'dimx' : 'good'}"><img src="${q[2]}" alt=""><span>${q[1]}</span></div></div>${has ? '<img class="ok" src="img/icon_check_green.png" alt="">' : `<button class="b-lg buy" data-buy="${i}" ${w ? 'disabled' : ''} ${tip(q[0], line(q[2], q[1], 'good') + (w ? line('', w, 'bad') : ''))}><img src="${G[g].res}" alt=""><span class="${/不足/.test(w) ? 'bad' : ''}">${c}</span></button>`}</div>`; }).join('')}</div>`;
}

/* ---------- 弹窗 ---------- */
const queue = [];
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="abs dim"></div>${html}`; m.hidden = false; $('#tip').hidden = true; }
function closeModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; if (queue.length) queue.shift()(); }
function askSac(g) {
  const c = S.sel, q = CITY[c], p = cost(c, g), old = S.city[c], nx = STEP[S.top[g]], k = S.top[g];
  modal(`<div class="dlg" style="width:560px;height:${old ? 520 : 500}px"><div class="f-tile in"></div><div class="f-smoke in2"></div><div class="f-border"></div><img class="em" src="${G[g].fin}" alt=""><h2>将${q.name}献予${G[g].name}</h2>
    <div class="ls">${line('img/icon_income.png', `国库：-${p}`, 'bad')}${S.paid[c] ? '' : line(G[g].res, `${G[g].name}赐福：+${gain(c)}`, 'good')}${line(G[g].res, `每回合${G[g].name}赐福：+${keep(c)}`, 'good')}${line(G[g].mark, `${G[g].name}献城：${S.n[g]} → ${S.n[g] + 1}`, 'good')}${old ? line(G[old].mark, `${G[old].name}献城：${S.n[old]} → ${S.n[old] - 1}`, 'bad') : ''}${k < 5 && S.n[g] + 1 >= nx ? line(G[g].mile[k][0], `${LAYER[k]}：${G[g].mile[k][2]}`, 'gold') : ''}</div>
    <div class="yn"><button class="b-rl" data-yes="1"><img src="img/icon_check.png" alt=""></button><button class="b-rl" data-no="1"><img src="img/icon_cross.png" alt=""></button></div></div>`);
  $('[data-yes]').onclick = () => { const r = sacrifice(c, g); if (r) { r.miles.forEach((m) => queue.push(() => mileDlg(m))); } render(); if (r) burst(c, g); closeModal(); };
  $('[data-no]').onclick = closeModal;
}
function burst(c, g) { const e = $(`.city[data-city="${c}"]`); if (e) { const f = H(`<img class="flash big" src="${G[g].flash}" alt="">`); e.append(f); setTimeout(() => f.remove(), 900); } }
function mileDlg({ g, k }) {
  const m = g ? G[g].mile[k] : MILE4[k], un = g && (k === 1 || k === 4), t = g ? `${G[g].name}塔：${LAYER[k]}` : '四神并献';
  modal(`<div class="dlg ev2" data-mile="${g || 'all'}-${k}"><div class="f-tile in"></div><div class="f-border"></div><div class="tt">${t}</div><div class="pic"><img class="pb" src="img/bg_ruins.jpg" alt="">${g ? '<div class="mt"></div>' : '<img class="kz" src="img/kuze_back.webp" alt="">'}</div><div class="f-in"></div>
    <div class="rw">${un ? `<div class="gc"><img src="${G[g].card}" alt=""><i></i></div>` : `<div class="md"><img src="${m[0]}" alt=""></div>`}<b class="gold">${m[2]}</b></div><button class="b-lg go" data-ok="1">继续</button></div>`);
  if (g) { const t2 = makeTower(.322); $('.mt').append(t2); t2.set(layersOf(g, STEP[k], k + 1)); }
  $('[data-ok]').onclick = closeModal;
}
function askEvolve(i) {
  const u = S.army[S.unit], g = S.god;
  modal(`<div class="dlg" style="width:560px;height:410px"><div class="f-tile in"></div><div class="f-smoke in2"></div><div class="f-border"></div><img class="em" src="${G[g].fin}" alt=""><h2>${U[u[0]].name}将蜕变为${G[g].unitName}</h2>
    <div class="ls">${line(G[g].res, `${G[g].name}赐福：-${blessCost(u)}`, 'bad')}${line(G[g].bless[i][2], `${G[g].bless[i][0]}　${G[g].bless[i][1]}`, 'good')}</div><div class="yn"><button class="b-rl" data-yes="1"><img src="img/icon_check.png" alt=""></button><button class="b-rl" data-no="1"><img src="img/icon_cross.png" alt=""></button></div></div>`);
  $('[data-yes]').onclick = () => { closeModal(); doBless(i); }; $('[data-no]').onclick = closeModal;
}
function doBless(i) {
  const g = S.god, n = S.army[S.unit][1].length, r = bless(S.unit, g, i); if (!r) return; render(); flash(upT, Math.min(4, n), g);
  if (r.evolve) setTimeout(() => evolveDlg(r.evolve, r.from, S.army[S.unit][1].slice()), 750);
}
function evolveDlg(g, from, was = [0, 1, 2, 3, 4].map((x) => [g, x])) {
  const e = U[G[g].unit], o = U[from];
  modal(`<div class="dlg evo" data-evo="${g}"><div class="f-tile in"></div><div class="f-border"></div><div class="tt">部队蜕变</div><div class="pic"><img class="pb" src="img/bg_court.jpg" alt=""><div class="mt"></div></div><div class="f-in"></div>
    <div class="c0"><img src="${o.card}" alt=""><i></i></div><div class="c1"><img src="${G[g].big}" alt=""><i></i></div>
    <div class="toks">${was.map(([, x], k) => `<img style="top:${DOOR[k] * .355 - 27}px" src="${G[g].bless[x][4]}" ${tip(G[g].bless[x][0], line(G[g].bless[x][2], G[g].bless[x][1], 'good'))} alt="">`).join('')}</div>
    <div class="en"><span>${o.name}</span><b style="color:${G[g].color}">${e.name}</b></div><div class="es">${STAT.filter(([k]) => e.s[k] != null).map(([k, n, ic]) => `<div class="ln"><img src="${ic}" alt=""><span>${n}</span>${o.s[k] != null ? `<u>${o.s[k]}</u>` : ''}<b class="${(o.s[k] || 0) < e.s[k] ? 'good' : (o.s[k] || 0) > e.s[k] ? 'bad' : ''}">${e.s[k]}</b></div>`).join('')}</div>
    <button class="b-lg go" data-ok="1">继续</button></div>`);
  const t = makeTower(.355); $('.evo .mt').append(t); t.set(layersOf(g, 30, 5)); $('[data-ok]').onclick = closeModal;
}

/* ---------- 切换与绑定 ---------- */
function render() { Object.keys(TIP).forEach((k) => delete TIP[k]); renderCampaign(); renderTools(); if (view === 'tenka') renderTenka(); if (view === 'upgrade') renderUpgrade(); $('#tip').hidden = true; }
function renderTools() {
  const again = (k) => `<button class="${k}" data-reset="1" ${tip('重新开始', '')}><img src="img/icon_stats_reset_all.png" alt=""></button>`;
  $('#ptools').innerHTML = again('b-rs') + `<button class="b-rs" ${tip('天下布武', line('', '向四神献出治下城市，每座城使对应的塔升高。塔成一层，即得一赏。') + line('', '献城数不会消耗。每座城首次献祭时立得赐福，此后每回合产出赐福。') + line('', '赐福可贴于部队，至多五张。五张同属一神，部队便会蜕变。'))}><img src="img/icon_question_mark.png" alt=""></button>`;
  $('#menu').innerHTML = [['img/icon_menu.png', '菜单'], ['img/icon_advisor.png', '顾问'], ['img/icon_question_mark.png', '帮助'], ['img/icon_camera_settings.png', '镜头'], ['img/icon_objectives_small.png', '目标'], ['img/icon_events.png', '事件']].map(([i, t]) => `<button class="b-rm" ${tip(t, '')}><img src="${i}" alt=""></button>`).join('') + again('b-rm');
  $('#tabs-prov').innerHTML = ['img/icon_province_view.png', 'img/icon_garrison_view.png', 'img/icon_building_browser.png', 'img/icon_recruit.png'].map((i, k) => `<button class="b-tg ${k ? '' : 'sel'}"><img src="${i}" alt=""></button>`).join('');
  $('#top-tabs').innerHTML = ['img/icon_events.png', 'img/icon_provinces.png', 'img/icon_objectives_small.png', 'img/icon_diplomacy.png'].map((i, k) => `<button class="b-tg ${k ? '' : 'sel'}"><img src="${i}" alt=""></button>`).join('');
  const P = [[20, 158], [8, 100], [28, 46], [76, 8]], I = ['img/icon_objectives.png', 'img/icon_diplomacy.png', 'img/icon_tech.png', 'img/icon_dae_undivided_points_large.png'];
  $('#dial-btns').innerHTML = P.map(([x, y], k) => `<button class="b-hud" style="left:${x}px;top:${y}px" ${k === 3 ? 'data-go="tenka"' : ''} ${tip(['目标', '外交', '科技', '天下布武'][k], '')}><img src="${I[k]}" alt=""></button>`).join('');
  $('#notif').textContent = Object.keys(CITY).some((c) => CITY[c].own && !S.city[c]) ? '可献祭城市' : '结束回合';
}
function go(v, fromHash) {
  if (!['campaign', 'tenka', 'upgrade'].includes(v)) v = 'campaign';
  view = v; $('#panel').hidden = v === 'campaign'; $('#pg-tenka').hidden = v !== 'tenka'; $('#pg-upgrade').hidden = v !== 'upgrade';
  $$('#ptabs button').forEach((b) => b.classList.toggle('sel', b.dataset.go === v)); if (!fromHash && location.hash !== '#' + v) location.hash = v;
  render(); if (v === 'tenka') animateTowers();
}
window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (v !== view) go(v, true); });
document.addEventListener('click', (e) => {
  const q = (a) => e.target.closest(`[${a}]`); let t;
  if (!$('#modal').hidden && !e.target.closest('#modal')) return;
  if ((t = q('data-reset'))) { S = START(); shown = { ...S.n }; queue.length = 0; go(view); return; }
  if ((t = q('data-go'))) return go(t.dataset.go);
  if ((t = q('data-sac')) && !t.disabled) return askSac(t.dataset.sac);
  if ((t = q('data-city'))) { S.sel = t.dataset.city; return render(); }
  if ((t = q('data-next'))) { const a = Object.keys(CITY).filter((c) => CITY[c].own && !S.city[c]); if (a.length) { S.sel = a[(a.indexOf(S.sel) + +t.dataset.next + a.length * 2) % a.length]; render(); } return; }
  if ((t = q('data-cyc'))) { const a = Object.keys(PROV), i = a.indexOf(CITY[S.sel].prov); S.sel = PROV[a[(i + +t.dataset.cyc + a.length) % a.length]][1][0]; return render(); }
  if ((t = q('data-unit'))) { S.unit = +t.dataset.unit; const g = pure(S.army[S.unit]); if (g) S.god = g; return render(); }
  if ((t = q('data-buy')) && !t.disabled) { const u = S.army[S.unit], i = +t.dataset.buy; if (why(u, S.god, i)) return; if (u[1].length === 4 && pure(u) === S.god) return askEvolve(i); return doBless(i); }
  if ((t = q('data-god')) && view === 'upgrade') { S.god = t.dataset.god; return render(); }
});
$('#pclose').onclick = () => go('campaign');
$('#skip').onclick = $('#end').onclick = () => { endTurn(); render(); $$('#ratio-top .gcount').forEach((e) => { const g = e.dataset.god, v = perTurn(g); if (!v) return; const f = H(`<i class="fl good"><img src="${G[g].res}" alt="">+${v}</i>`); e.append(f); setTimeout(() => f.remove(), 1400); }); };
function fit() { const k = Math.min(innerWidth / 1920, innerHeight / 1080); $('#stage').style.transform = `translate(${(innerWidth - 1920 * k) / 2}px,${(innerHeight - 1080 * k) / 2}px) scale(${k})`; }
addEventListener('resize', fit); fit(); buildTenka(); buildUpgrade();
if (/late/.test(location.search)) { S = LATE(); shown = { ...S.n }; }
go(location.hash.slice(1) || 'campaign', true);
window.KZ = { get s() { return S; }, set(s) { S = s; shown = { ...S.n }; go(view); }, late() { this.set(LATE()); }, start() { this.set(START()); }, cost, perTurn, evolveDlg, mileDlg };
})();
