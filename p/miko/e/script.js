// 迁宫：御子派系机制预览。数值都是提案值。
const UI = '../../shared/ui/skins/default/', FX = '../../shared/ui/campaign_ui/effect_bundles/', CARD = '../../shared/cards/';
const $ = s => document.querySelector(s), R = ['', 'I', 'II', 'III'];
const FORM = 20, SEATS = 2, UP = [40, 70, 110];                 // 式年回合、随驾名额、各阶花费

// ---------- 数据 ----------
const ST = [
  { n: '隐里', prov: '隐里省', inc: 6, ld: 2 },
  { n: '神乌岭', prov: '神乌岭省', inc: 8, ld: 4, cost: 60, perk: ['replenishment', '御子军补员速率：+5%'] },
  { n: '镜湖', prov: '镜湖省', inc: 10, ld: 6, cost: 80, perk: ['diplomacy', '与尼朋派系外交关系：+15'] },
  { n: '望京台', prov: '望京台省', inc: 12, ld: 8, cost: 100, perk: ['morale', '京都守军领导力：-8'] },
  { n: '京都', prov: '京都省', inc: 14, ld: 10, cost: 120, perk: ['public_order', '全派系治安：+3'] },
];
const BR_COST = 150, DEST = ['玉海北岸', '东洋诸屿', '龙巢海岸'];
const p = (a, f) => l => f.replace('%n', a[l - 1]);
const HALL = {
  main: { n: '正殿', ic: 'main', fl: '八咫镜供奉于此。镜在何处，朝廷便在何处。' },
  kirin: {
    n: '麟社', ic: 'kirin', unit: '麒麟', card: CARD + 'kirin_0.webp', cap: [1, 1, 2], fl: '麒麟只在有德之主的檐下停步。它已许久不曾在人间落脚。',
    req: ['座元宫', [1, 2, 3], s => s.sites.length, '已留下元宫'],
    cur: [['unit_capacity', '麒麟招募容量：+%n', [1, 1, 2]], ['magic_campaign', '魔法之风储备上限：+%n', [5, 10, 15]]],
    left: [['corruption', '混沌腐蚀：-%n', [2, 4, 6]], ['replenishment', '部队补员速率：+%n%', [4, 8, 12]]],
  },
  crow: {
    n: '御先社', ic: 'crow', unit: '御先烏', card: CARD + 'misaki_crow_0.webp', cap: [1, 2, 4], fl: '京都易主之夜，正是神乌引御子入山。如今它在檐上等着下一程。',
    req: ['', [2, 5, 10], s => s.wins, '御子率军获胜'],
    cur: [['unit_capacity', '御先烏招募容量：+%n', [1, 2, 4]], ['campaign_movement', '御子军战略地图移动距离：+%n%', [5, 10, 15]]],
    left: [['campaign_movement', '己方军队移动距离：+%n%', [10, 15, 25]], ['army', '伏击成功率：+%n%', [10, 15, 20]]],
  },
  fox: {
    n: '稻荷社', ic: 'fox', unit: '稻荷灵狐', card: CARD + 'inari_fox_0.webp', cap: [1, 2, 4], fl: '商人与农人最先找来。只要有灯火和油豆腐，灵狐就肯留下。',
    req: ['', [1, 2, 4], s => s.shrines, '拥有神社建筑'],
    cur: [['unit_capacity', '稻荷灵狐招募容量：+%n', [1, 2, 4]], ['income', '全派系定居点收入：+%n%', [4, 8, 12]]],
    left: [['growth', '增长：+%n', [20, 35, 50]], ['income', '定居点收入：+%n%', [8, 15, 25]]],
  },
  oni: {
    n: '鬼镇堂', ic: 'oni', unit: '国崩巨鬼', card: CARD + 'kunikuzushi_oni_0.webp', cap: [1, 2, 3], fl: '世人拿豆子赶它们，御子请它们入堂。受祀则神，遭嫌则妖。',
    req: ['', [5, 10, 18], s => s.rank, '御子等级'],
    cur: [['unit_capacity', '国崩巨鬼招募容量：+%n', [1, 2, 3]], ['charge', '妖怪部队冲锋加成：+%n%', [5, 10, 15]], ['public_order', '全派系治安：-%n', [1, 2, 3], 1]],
    left: [['attrition', '敌军在本省受到损耗：%n%', [4, 7, 10]], ['public_order', '治安：+%n', [1, 2, 3]]],
  },
  koma: {
    n: '狛犬门', ic: 'koma', unit: '狛犬', card: 'own/card_koma.webp', cap: [1, 2, 4], fl: '一开口，一闭口，守门的石兽从不离开自己的门。除非御子开口。',
    req: ['', [3, 6, 12], s => s.towns, '拥有定居点'],
    cur: [['unit_capacity', '狛犬招募容量：+%n', [1, 2, 4]], ['siege_defence', '行宫所在省驻军：+%n 队', [2, 4, 6]]],
    left: [['siege_defence', '驻军：+%n 队', [2, 3, 5]], ['public_order', '治安：+%n', [2, 4, 6]]],
  },
};
const ORDER = ['main', 'kirin', 'crow', 'fox', 'oni', 'koma'], SUB = ORDER.slice(1);

// 每个地点的画里，各社所在的位置：[x, y, 半径]（面板坐标）
const SPOT = window.SPOTS;

// ---------- 三个预设 ----------
const PRE = {
  early: { turn: 6, st: 0, wood: 64, stay: 6, lv: { kirin: 0, crow: 0, fox: 1, oni: 0, koma: 0 }, sites: [], branches: [], wins: 3, shrines: 1, rank: 4, towns: 2, next: false, sel: 'crow' },
  mid: {
    turn: 47, st: 2, wood: 118, stay: 13, lv: { kirin: 1, crow: 2, fox: 1, oni: 0, koma: 2 },
    sites: [{ st: 0, h: { fox: 1, crow: 1 } }, { st: 1, h: { fox: 2, oni: 1 } }], branches: [], wins: 9, shrines: 4, rank: 13, towns: 7, next: true, sel: 'main'
  },
  late: {
    turn: 118, st: 4, wood: 264, stay: 20, lv: { kirin: 3, crow: 2, fox: 3, oni: 2, koma: 3 },
    sites: [{ st: 0, h: { fox: 1, crow: 1 } }, { st: 1, h: { fox: 2, oni: 1 } }, { st: 2, h: { crow: 2, fox: 1, koma: 2 } }, { st: 3, h: { kirin: 2, oni: 2, crow: 1 } }],
    branches: [{ n: '大源州', h: { koma: 3, fox: 2 } }, { n: '阿势川', h: { oni: 3, crow: 2, kirin: 2 } }], wins: 31, shrines: 11, rank: 28, towns: 22, next: true, sel: 'main'
  },
};
let S, plan = null, dest = 0, panel = false, evt = null;
const load = k => { S = JSON.parse(JSON.stringify(PRE[k])); plan = null; dest = 0; panel = false; evt = null; draw(); };

// ---------- 规则 ----------
const worn = () => S.stay > FORM;
const capital = () => S.st === 4;
const income = () => ST[S.st].inc + 2 * (S.sites.length + S.branches.length);
const cost = () => capital() ? BR_COST : ST[S.st + 1].cost;
const built = () => SUB.filter(k => S.lv[k] > 0);
const reqOf = (k, l) => { const r = HALL[k].req, c = r[2](S); return { t: r[3], c, m: r[1][l - 1], ok: c >= r[1][l - 1] }; };
const moveReq = () => capital()
  ? [{ t: '行宫停驻回合', c: S.stay, m: FORM, ok: S.stay >= FORM }, { t: '已启摄社', c: built().length, m: 3, ok: built().length >= 3 }]
  : [{ t: '占领「' + ST[S.st + 1].n + '」', c: S.next ? 1 : 0, m: 1, ok: S.next }, { t: '行宫停驻回合', c: Math.min(S.stay, 5), m: 5, ok: S.stay >= 5 }, { t: '已启摄社', c: built().length, m: 3, ok: built().length >= 3 }];
const half = v => worn() ? Math.max(1, Math.floor(v / 2)) : v;
const lines = (k, l, kind, live) => HALL[k][kind].map(([ic, t, a, bad]) => [ic, t.replace('%n', live ? half(a[l - 1]) : a[l - 1]), bad]);

// ---------- 小件 ----------
const row = ([ic, t, bad], c = '') => `<div class="fx ${bad ? 'bad' : ''} ${c}"><img src="${ic === 'wood' ? 'own/ic_wood' : FX + ic}.webp"><span>${t}</span></div>`;
const head = (t, c = '') => `<div class="gh ${c}">${t}</div>`;
const rq = r => `<div class="rq ${r.ok ? 'ok' : ''}"><i></i><span>${r.t}</span><b>${r.c} / ${r.m}</b></div>`;
const btn = (id, t, c, on, tip) => `<div class="btnwrap" ${tip ? `data-tip="${tip}"` : ''}><div class="btn ${on ? '' : 'off'}" id="${id}">${t}</div>${c ? `<div class="price ${c > S.wood ? 'bad' : ''}"><img src="own/ic_wood.webp">${c}</div>` : ''}</div>`;
const T = (h, b) => (`<h4>${h}</h4>` + b).replace(/"/g, '&quot;');
const miss = rs => rs.filter(r => !r.ok).map(r => `<p class=bad>${r.t}：${r.c} / ${r.m}</p>`).join('') + (cost() > S.wood ? `<p class=bad>御木不足：${S.wood} / ${cost()}</p>` : '');

// ---------- 画面 ----------
function drawScene() {
  $('#scene').style.backgroundImage = `url(own/scene${S.st}.webp)`;
  $('#dark').innerHTML = SUB.map(k => {
    const [x, y, r] = SPOT[S.st][k], mask = `radial-gradient(ellipse ${r * 1.15}px ${r}px at ${x}px ${y}px,#000 45%,transparent 100%)`;
    return S.lv[k] ? '' : `<div class="dk" style="background-image:url(own/scene${S.st}.webp);-webkit-mask-image:${mask};mask-image:${mask}"></div>`;
  }).join('');
  if (!plan && S.sel !== 'main') {          // 选中一座社时，画里其余部分压暗
    const [x, y, r] = SPOT[S.st][S.sel], mask = `radial-gradient(ellipse ${r * 1.7}px ${r * 1.5}px at ${x}px ${y}px,transparent 45%,#000 100%)`;
    $('#dark').innerHTML += `<div class="dk soft" style="background-image:url(own/scene${S.st}.webp);-webkit-mask-image:${mask};mask-image:${mask}"></div>`;
  }
  $('#spots').innerHTML = ORDER.map(k => { const [x, y, r] = SPOT[S.st][k]; return `<div class="spot" data-k="${k}" style="left:${x - r * .8}px;top:${y - r * .8}px;width:${r * 1.6}px;height:${r * 1.6}px" data-tip="${medTip(k)}"></div>`; }).join('');
}
function medTip(k) {
  const h = HALL[k];
  if (k === 'main') return T('正殿', `<p>行宫：${ST[S.st].n}</p><p>${capital() ? '式年迁宫' : '下一站：' + ST[S.st + 1].n}</p>`);
  const l = S.lv[k]; let b = l ? lines(k, l, 'cur', 1).map(x => `<p class=${x[2] ? 'bad' : 'good'}>${x[1]}</p>`).join('') : '<p class=dim>尚未启用</p>';
  if (l < 3) { const r = reqOf(k, l + 1); b += `<p class=${r.ok ? 'dim' : 'bad'}>${R[l + 1]} 阶需要　${r.t}：${r.c} / ${r.m}</p>`; }
  if (plan) b = l ? `<p>${plan.includes(k) ? (capital() ? '留在京都，阶数保留' : '随驾，阶数保留') : (capital() ? '分祀，成为' : '留祀，成为') + (capital() ? DEST[dest] : ST[S.st].prov) + '镇守'}</p>` + lines(k, l, 'left').map(x => `<p class=good>${x[1]}</p>`).join('') : '<p class=dim>尚未启用，不参与迁宫</p>';
  return T(h.n + (l ? ' ' + R[l] : ''), b);
}
function drawArc() {
  $('#arc').innerHTML = ORDER.map((k, i) => {
    const a = (i - 2.5) * .122, l = k === 'main' ? 0 : S.lv[k]; let x = -421 + 1374 * Math.cos(a), y = 552 + 1355 * Math.sin(a), tag = '';
    if (plan && l) { const go = plan.includes(k); x += go ? 34 : -80; tag = `<img class="tg" src="own/ic_${go ? 'mikoshi' : 'torii'}.webp">`; }
    const next = l < 3 && k !== 'main' ? reqOf(k, l + 1) : null, can = !plan && next && next.ok && S.wood >= UP[l];
    const st = (plan ? plan.includes(k) || k === 'main' : S.sel === k) ? 'sel' : (k === 'main' || l ? 'on' : 'lock');
    return `<div class="med ${st} ${plan && !l && k !== 'main' ? 'mute' : ''} ${plan ? (plan.includes(k) ? 'go' : 'stay') : ''}" data-k="${k}" style="left:${x - 79}px;top:${y - 79}px" data-tip="${medTip(k)}">
      <img class="ring" src="own/med_${st}.webp"><img class="em" src="own/ic_${HALL[k].ic}.webp">${k !== 'main' ? `<div class="bead ${l ? '' : 'no'}">${l ? R[l] : ''}</div>` : ''}${can ? `<img class="upic" src="${UI}dlc29_great_temple_of_ulric/sanctuary_upgrade_available.webp">` : ''}${tag}</div>`;
  }).join('');
}
function drawHall(k) {
  const h = HALL[k], l = S.lv[k], n = l + 1, r = l < 3 ? reqOf(k, n) : null, on = r && r.ok && S.wood >= UP[l];
  const tip = r && !on ? T('无法' + (l ? '升阶' : '启社'), (r.ok ? '' : `<p class=bad>${r.t}：${r.c} / ${r.m}</p>`) + (S.wood < UP[l] ? `<p class=bad>御木不足：${S.wood} / ${UP[l]}</p>` : '')) : '';
  $('#info').innerHTML = `<div class="name">${h.n}</div><div class="fl">${h.fl}</div>
   <div class="tiers">${[1, 2, 3].map(i => `<div class="t ${i <= l ? 'a' : ''} ${i === n ? 'n' : ''}">${R[i]}</div>${i < 3 ? `<i class="${i < l ? 'a' : ''}"></i>` : ''}`).join('')}</div>
   <div class="col">
    ${head('现行效果', 'g')}${l ? lines(k, l, 'cur', 1).map(x => row(x)).join('') + (worn() ? row(['construction', '神木朽坏，摄社效果减半', 1]) : '') : '<div class="none">尚未启用</div>'}
    ${l < 3 ? head('下一阶效果') + lines(k, n, 'cur').map(x => row(x, 'next')).join('') : ''}
    ${head(capital() ? '分祀一省时' : '留祀' + ST[S.st].prov + '时', 'y')}${lines(k, l || 1, 'left').map(x => row(x, l ? '' : 'next')).join('')}
   </div>
   <div class="card ${l ? '' : 'off'}"><img src="${h.card}"><div>${h.unit}</div></div>
   ${r ? `<div class="req"><u>升至 ${R[n]} 阶的条件</u>${rq(r)}</div>` : '<div class="req"><u>已至最高阶</u><div class="rq ok"><i></i><span>迁宫时随驾可保留阶数</span></div></div>'}
   <div class="btns">${r ? btn('up', l ? '升阶' : '启社', UP[l], on, tip) : ''}</div>`;
}
function drawMain() {
  const s = ST[S.st], c = capital(), nx = ST[S.st + 1], rs = moveReq();
  $('#info').innerHTML = `<div class="name">正殿</div><div class="fl">${HALL.main.fl}</div>
   <div class="tiers way"><div class="t a"></div><i class="a"></i><div class="t n"></div><span class="l">${s.n}</span><span class="r">${c ? '式年迁宫' : nx.n}</span></div>
   <div class="col wide"><div class="half">
     ${head('现行效果', 'g')}
     ${row(['wood', `御木：每回合 +${income()}`])}${row(['morale', `御子军领导力：+${s.ld}`])}${row(['public_order', '行宫所在省治安：+3'])}
     ${worn() ? row(['construction', '神木朽坏，摄社效果减半', 1]) : ''}
    </div><div class="half">
     ${head(c ? '式年迁宫后' : '迁至' + nx.n + '后', 'y')}
     ${c ? row(['wood', '御木：每回合 +' + (income() + 2)]) + row(['resource_bastion', '在一省立分社']) + row(['construction', '神木更新，重计 20 回合'])
      : row(['wood', '御木：每回合 +' + (nx.inc + 2 * (S.sites.length + S.branches.length + 1))]) + row(['morale', `御子军领导力：+${nx.ld}`]) + row(nx.perk) + row(['resource_bastion', s.n + '成为元宫'])}
    </div>
    <div class="stay"><img src="${UI}icon_hourglass.webp"><span>行宫停驻</span><b class="${worn() ? 'bad' : S.stay >= FORM ? 'warn' : ''}">${S.stay} / ${FORM}</b><span class="dim">满 20 回合后神木朽坏</span></div>
    ${S.sites.length ? `<div class="past">${head('已留下的' + (S.branches.length ? '元宫与分社' : '元宫'))}${[...S.sites.map(x => [ST[x.st].n, x.h]), ...S.branches.map(x => [x.n, x.h])].map(([n, o]) => `<div class="pl" data-tip="${T(n, Object.entries(o).map(([k, l]) => `<p class=name2>${HALL[k].n} ${R[l]}</p>` + lines(k, l, 'left').map(x => `<p class=good>${x[1]}</p>`).join('')).join(''))}"><b>${n}</b>${Object.entries(o).map(([k, l]) => `<span><img src="own/ic_${HALL[k].ic}.webp">${R[l]}</span>`).join('')}</div>`).join('')}</div>` : ''}
   </div>
   <div class="req"><u>${c ? '式年迁宫的条件' : '迁宫条件'}</u>${rs.map(rq).join('')}</div>
   <div class="btns">${btn('prep', c ? '择定分祀' : '择定随驾', 0, built().length > 0, built().length ? '' : T('无法择定', '<p class=bad>尚无已启用的摄社</p>'))}</div>`;
}
function drawPlan() {
  const c = capital(), from = c ? DEST[dest] : ST[S.st].prov, go = built().filter(k => plan.includes(k)), stay = built().filter(k => !plan.includes(k)), rs = moveReq();
  const need = Math.min(SEATS, built().length), okN = go.length === need, on = rs.every(r => r.ok) && S.wood >= cost() && okN;
  const lost = stay.flatMap(k => lines(k, S.lv[k], 'cur').filter(x => !x[2]).map(x => [x[0], x[1].replace('+', '-'), 1]));
  const tip = on ? '' : T('无法迁宫', (okN ? '' : `<p class=bad>${c ? '留京' : '随驾'}之社：${go.length} / ${need}</p>`) + miss(rs));
  const item = k => `<div class="hd"><img src="own/ic_${HALL[k].ic}.webp"><b>${HALL[k].n}</b><s>${R[S.lv[k]]}</s></div>`;
  $('#info').innerHTML = `<div class="name">${c ? '式年迁宫' : '迁宫至' + ST[S.st + 1].n}</div>
   <div class="col two"><div class="half">
     ${head(`<img src="own/ic_torii.webp">${c ? '分祀' : '留祀' + from}　${stay.length}`, 'g big')}
     ${c ? `<div class="dest"><i id="dl" class="cy l"></i><span>${from}</span><i id="dr" class="cy"></i></div>` : ''}
     ${stay.length ? stay.map(k => item(k) + lines(k, S.lv[k], 'left').map(x => row(x)).join('')).join('') : '<div class="none">无</div>'}
    </div><div class="half">
     ${head(`<img src="own/ic_mikoshi.webp">${c ? '留在京都' : '随驾'}　${go.length} / ${need}`, 'y big')}
     ${go.length ? go.map(k => item(k) + row(['construction', '阶数与效果保留'])).join('') : '<div class="none">尚未选择</div>'}
     ${stay.length ? head('失去', 'r') + lost.map(x => row(x)).join('') : ''}
    </div></div>
   <div class="req"><u>${c ? '式年迁宫的条件' : '迁宫条件'}</u>${rs.map(rq).join('')}</div>
   <div class="btns two">${btn('cancel', '返回', 0, 1)}${btn('go', c ? '迁宫' : '启驾', cost(), on, tip)}</div>`;
}
function drawRoad() {
  const n = S.st, w = [0, 25, 50, 75, 100][n];
  $('#fill').style.width = w + '%';
  $('#nodes').innerHTML = ST.map((s, i) => {
    const site = S.sites.find(x => x.st === i), here = i === n;
    let b = here ? '<p>行宫所在</p>' : site ? '<p>元宫</p>' + Object.entries(site.h).map(([k, l]) => `<p class=name2>${HALL[k].n} ${R[l]}</p>` + lines(k, l, 'left').map(x => `<p class=good>${x[1]}</p>`).join('')).join('') : '<p class=dim>尚未抵达</p>';
    if (s.perk) b += `<p class=${i <= n ? 'good' : 'dim'}>抵达后　${s.perk[1]}</p>`;
    return `<div class="nd ${i <= n ? 'a' : ''} ${here ? 'h' : ''}" style="left:${i * 25}%" data-tip="${T(s.n, b)}"><i></i>${here ? '<img src="own/ic_mikoshi.webp">' : ''}<span>${s.n}</span></div>`;
  }).join('');
}
function drawList() {
  $('#list').style.display = $('#veil').style.display = panel ? 'block' : 'none'; if (!panel) return;
  const site = (t, h) => `<h3>${t}</h3>` + Object.entries(h).map(([k, l]) => `<h5>${HALL[k].n} ${R[l]}</h5>` + lines(k, l, 'left').map(x => row(x)).join('')).join('');
  $('#lbody').innerHTML = `<h3>行宫　${ST[S.st].n}</h3>` + row(['wood', `御木：每回合 +${income()}`]) + row(['morale', `御子军领导力：+${ST[S.st].ld}`]) + row(['public_order', '行宫所在省治安：+3'])
    + ST.slice(1, S.st + 1).map(s => row(s.perk)).join('') + built().map(k => `<h5>${HALL[k].n} ${R[S.lv[k]]}</h5>` + lines(k, S.lv[k], 'cur', 1).map(x => row(x)).join('')).join('')
    + S.sites.map(x => site('元宫　' + ST[x.st].n, x.h)).join('') + S.branches.map(x => site('分社　' + x.n, x.h)).join('');
}
function drawEvt() {
  $('#evt').style.display = evt ? 'block' : 'none'; if (!evt) return;
  $('#et').textContent = evt.t; $('#ed').textContent = evt.d;
  $('#ee').innerHTML = evt.rows.map(g => `<div><h5>${g[0]}</h5>${g.slice(1).map(x => row(x)).join('')}</div>`).join('');
}
function draw() {
  drawScene(); drawArc(); plan ? drawPlan() : S.sel === 'main' ? drawMain() : drawHall(S.sel); drawRoad(); drawList(); drawEvt();
  $('#wood').innerHTML = `${S.wood} <em>(+${income()})</em>`; $('#turn').textContent = '第 ' + S.turn + ' 回合';
  $('#res').dataset.tip = T('御木', `<p>正殿：每回合 +${ST[S.st].inc}</p><p>元宫与分社：每回合 +${2 * (S.sites.length + S.branches.length)}</p><p>御子率军获胜：+10 至 +25</p><p>占领有神社的定居点：+20</p>`).replace(/&quot;/g, '"');
  $('#own').classList.toggle('no', capital() || S.next);
}

// ---------- 操作 ----------
function move() {
  const c = capital(), left = {}; built().filter(k => !plan.includes(k)).forEach(k => left[k] = S.lv[k]);
  const where = c ? DEST[dest] : ST[S.st].n, rows = [];
  Object.entries(left).forEach(([k, l]) => rows.push([`${HALL[k].n} ${R[l]}　${c ? '分祀' : '留祀'}${where}`, ...lines(k, l, 'left')]));
  S.wood -= cost();
  if (c) { S.branches.push({ n: where, h: left }); DEST.splice(dest, 1); if (!DEST.length) DEST.push('远洋新领'); dest = 0; } else { S.sites.push({ st: S.st, h: left }); S.st++; S.next = false; rows.push([S.st < 4 ? '行宫　' + ST[S.st].n : '御子还京', ['wood', `御木：每回合 +${income()}`], ST[S.st].perk]); }
  Object.keys(left).forEach(k => S.lv[k] = 0); S.stay = 0; plan = null; S.sel = 'main';
  evt = c ? { t: where + '分社落成', d: '旧殿拆下的神木运往远方，立起新的社殿。京都的正殿换上新木，香气如初。', rows }
    : { t: S.st === 4 ? '御子还京' : where + '元宫落成', d: S.st === 4 ? '出逃那夜熄灭的灯火，一盏一盏重新点起。八咫镜回到了它离开的地方。' : '御子携镜启程，留下的神明在旧殿受祀。山路上铃声渐远，乡人仍每夜为它们掌灯。', rows };
}
const toggle = k => { if (k === 'main' || !S.lv[k]) return; plan.includes(k) ? plan = plan.filter(x => x !== k) : plan.length < SEATS ? plan.push(k) : plan = [plan[1], k]; };
document.addEventListener('click', e => {
  const t = e.target, k = t.closest('[data-k]')?.dataset.k, id = t.closest('[id]')?.id;
  if (evt) { if (id === 'eok') { evt = null; draw(); } return; }
  if (panel) { if (id === 'veil' || id === 'lclose') { panel = false; draw(); } return; }
  if (t.classList.contains('off')) return;
  if (k) plan ? toggle(k) : S.sel = k;
  else if (id === 'up') { S.wood -= UP[S.lv[S.sel]]; S.lv[S.sel]++; }
  else if (id === 'prep') plan = built().sort((a, b) => S.lv[b] - S.lv[a]).slice(0, SEATS);
  else if (id === 'cancel') plan = null;
  else if (id === 'go') move();
  else if (id === 'dl') dest = (dest + DEST.length - 1) % DEST.length;
  else if (id === 'dr') dest = (dest + 1) % DEST.length;
  else if (id === 'all') panel = true;
  else if (id === 'end') { S.turn++; S.stay++; S.wood += income(); }
  else if (id === 'win') { S.wood += 20; S.wins++; }
  else if (id === 'own') { if (t.classList.contains('no')) return; S.next = true; S.towns++; S.wood += 20; }
  else if (t.dataset.p) { location.hash = t.dataset.p; return; }
  else return;
  hideTip(); draw();
});

// ---------- tooltip ----------
const tipEl = $('#tip'), hideTip = () => tipEl.style.display = 'none';
document.addEventListener('mousemove', e => {
  const o = e.target.closest?.('[data-tip]'); if (!o || !o.dataset.tip || evt) return hideTip();
  tipEl.innerHTML = o.dataset.tip; tipEl.style.display = 'block';
  const k = scale(), x = e.clientX / k, y = e.clientY / k;
  const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
  tipEl.style.left = (x + 20 + w > 1910 ? x - w - 14 : x + 20) + 'px'; tipEl.style.top = Math.max(10, y + 20 + h > 1050 ? y - h - 14 : y + 20) + 'px';
});
document.addEventListener('mouseover', e => { const k = e.target.closest?.('[data-k]')?.dataset.k; document.querySelectorAll('.med').forEach(m => m.classList.toggle('hov', m.dataset.k === k)); });

const scale = () => Math.min(innerWidth / 1920, innerHeight / 1080);
function fit() { const k = scale(); document.body.style.transformOrigin = '0 0'; document.body.style.transform = Math.abs(k - 1) > .001 ? `scale(${k})` : ''; }
function route() {
  const h = location.hash.slice(1) || 'mid'; load(PRE[h] ? h : h.startsWith('late') ? 'late' : h.startsWith('early') ? 'early' : 'mid');
  if (h.includes('plan')) { plan = h === 'late-plan' ? ['fox', 'crow'] : ['crow', 'koma']; draw(); }
  if (h.includes('event')) { plan = ['crow', 'koma']; move(); draw(); }
  if (h.includes('list')) { panel = true; draw(); }
  const m = h.match(/sel-(\w+)/); if (m) { S.sel = m[1]; draw(); }
}
addEventListener('resize', fit); addEventListener('hashchange', route); fit(); route();
