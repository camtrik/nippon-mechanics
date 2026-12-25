/* 火中天守 —— 预览逻辑。数值全部集中在 RULE / FLOORS，README 的表照这里写。 */
const S = '../../shared/ui/skins/default/', FX = '../../shared/ui/campaign_ui/effect_bundles/';
const RULE = { base: 2, min: 10, dead: 1, live: -1, call: 8, pay: 3, dowse: 15, dowseCost: 50, dowseCd: 3, burnAt: 80, max: 100, cool: 10, markup: .2, markupMax: 3, cap: 500 };
const TH = [20, 40, 60, 80];               // 各层着火线
const CN = ['一', '二', '三', '四'];
// 效果：[图标, 文字, 数值, 单位]，亡者在着火层数值翻倍
const FLOORS = [
  { name: '武具之间', cost: 40, full: ['morale', '领导力：所有部队', 4, ''], seats: [
    { n: '铁炮奉行', live: ['ranged_damage', '远程威力：铁炮部队', 10, '%'], dead: ['weapon_damage', '武器威力：黑甲混沌武士部队', 6, '%'] },
    { n: '枪大将', live: ['defence', '近战防御：足轻部队', 6, ''], dead: ['charge', '冲锋加成：黑甲混沌武士部队', 8, ''] },
    { n: '大筒奉行', live: ['ammo', '弹药容量：大筒部队', 20, '%'], dead: ['armour', '护甲强度：黑甲混沌武士部队', 8, ''] }] },
  { name: '评定之间', cost: 60, full: ['income', '产值序列建筑产值：', 8, '%'], seats: [
    { n: '勘定奉行', live: ['income', '产值序列建筑产值：', 10, '%'], dead: ['treasury', '洗劫城镇收入：', 20, '%'] },
    { n: '普请奉行', live: ['construction', '建筑成本：所有建筑', -10, '%'], dead: ['siege_attack', '攻城塔：预先制造数量', 1, ''] },
    { n: '兵粮奉行', live: ['replenishment', '补员速率：所有部队', 6, '%'], dead: ['merc_replen', '战后补员：黑甲混沌武士部队', 8, '%'] }] },
  { name: '阵触之间', cost: 90, full: ['campaign_movement', '战略地图移动距离：', 8, '%'], seats: [
    { n: '先阵大将', live: ['campaign_movement', '战略地图移动距离：', 5, '%'], dead: ['battle_movement', '移动速度：黑甲混沌武士部队', 5, '%'] },
    { n: '军监', live: ['experience', '新募部队等级：', 1, ''], dead: ['morale', '领导力：交战的敌方部队', -3, '', 1] },
    { n: '母衣众笔头', live: ['mount', '冲锋加成：枪骑马武士部队', 10, ''], dead: ['melee', '近战攻击：黑甲混沌武士部队', 5, ''] }] },
  { name: '御座之间', cost: 160, full: ['melee', '近战攻击：魔王麾下所有部队', 6, ''], seats: [
    { n: '笔头家老', live: ['diplomacy', '外交立场：与尼朋诸家外交', 20, ''], dead: ['unit_capacity', '本地招募容量：', 1, ''] },
    { n: '叛臣旧座', kyoto: true, live: ['public_order', '公共秩序：所有行省', 3, ''], dead: ['resistance_physical', '物理抗性：魔王麾下所有部队', 5, '%'], deadBtn: '押入火中' }] }
];
const PRESET = {
  early: { turn: 4, pay: 66, fire: 10, kyoto: false, burns: 0, cool: 0, cd: 0, inc: 18, s: ['L..', '...', '...', '..'], sel: [0, 1] },
  mid:   { turn: 38, pay: 104, fire: 34, kyoto: false, burns: 0, cool: 0, cd: 0, inc: 34, s: ['DDD', 'LLD', 'L..', '..'], sel: [2, 1] },
  late:  { turn: 112, pay: 118, fire: 70, kyoto: true, burns: 1, cool: 0, cd: 0, inc: 6, s: ['DDD', 'DDD', 'DDD', 'L.'], sel: [3, 1] }
};
let G, tab = 'seat', placed = false;
const $ = s => document.querySelector(s);
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };

/* ---------- 规则 ---------- */
const all = () => G.s.flatMap((f, i) => f.map((v, j) => ({ i, j, v })));
const count = v => all().filter(x => x.v === v).length;
const isFull = i => G.s[i].every(v => v !== '.');
const open = i => !G.cool && (i === 0 || (open(i - 1) && isFull(i - 1)));
const burning = i => !G.cool && G.fire >= TH[i];
const trend = () => RULE.base + count('D') * RULE.dead + count('L') * RULE.live;
const upkeep = () => count('L') * RULE.pay;
const price = i => Math.round(FLOORS[i].cost * (1 + RULE.markup * Math.min(G.burns, RULE.markupMax)));
const val = (f, k = 1) => { const v = f[2] * k; return (v > 0 ? '+' : '') + v + f[3]; };
const row = (f, k = 1, cls = 'g') => `<div class="fx ${cls}"><img src="${FX}${f[0]}.webp"><span>${f[1].replace(/：(.*)/, '：<u>$1')}<b>${val(f, k)}</b>${f[1].includes('：') ? '</u>' : ''}</span></div>`;
const seatFx = (i, j) => { const v = G.s[i][j], d = FLOORS[i].seats[j]; return v === '.' ? '' : v === 'L' ? row(d.live) : row(d.dead, burning(i) ? 2 : 1); };

function forecast() {
  if (G.cool) return ['余烬冷却', `${G.cool} 回合`];
  const t = trend(), n = TH.findIndex(x => G.fire < x), goal = n < 0 ? RULE.max : TH[n];
  if (t <= 0) return [G.fire <= RULE.min ? '火势已压住' : '火势回落', ''];
  return [n < 0 ? '焚城' : `烧至${CN[n]}层`, `${Math.ceil((goal - G.fire) / t)} 回合`];
}
function lack(i, j, kind) {           // 返回不能做的原因
  const d = FLOORS[i].seats[j];
  if (G.cool) return [`余烬未冷：还需 ${G.cool} 回合`];
  if (!open(i)) return [`需要${CN[i - 1]}层满席：${G.s[i - 1].filter(v => v !== '.').length}/${G.s[i - 1].length}`];
  if (d.kyoto && !G.kyoto) return ['需要攻下京都：0/1'];
  if (placed) return ['本回合已安置过一席'];
  if (kind === 'L' && burning(i)) return ['此层着火，生者无法入座'];
  if (kind === 'L' && G.pay < price(i)) return [`恩赏不足：还差 ${price(i) - G.pay}`];
  return null;
}
function seat(kind) {
  const [i, j] = G.sel; if (lack(i, j, kind) || G.s[i][j] !== '.') return;
  if (kind === 'L') G.pay -= price(i); else G.fire = Math.min(RULE.max, G.fire + RULE.call);
  G.s[i][j] = kind; placed = true; draw();
}
function dismiss() { const [i, j] = G.sel; if (G.s[i][j] === 'L') { G.s[i][j] = '.'; draw(); } }
const dowseLack = () => G.cool ? ['余烬未冷'] : G.cd ? [`冷却：${G.cd} 回合`] : G.fire <= RULE.min ? ['火势已在最低'] : G.pay < RULE.dowseCost ? [`恩赏不足：还差 ${RULE.dowseCost - G.pay}`] : null;
function dowse() { if (dowseLack()) return; G.pay -= RULE.dowseCost; G.fire = Math.max(RULE.min, G.fire - RULE.dowse); G.cd = RULE.dowseCd; draw(); }
const burnLack = () => G.cool ? [`余烬未冷：还需 ${G.cool} 回合`] : G.fire < RULE.burnAt ? [`需要火势：${G.fire}/${RULE.burnAt}`] : null;
function burn() {
  const d = count('D'), l = count('L'), n = d + l;
  G.s = FLOORS.map(f => f.seats.map(() => '.')); G.burns++; G.fire = RULE.min; G.cool = RULE.cool; G.cd = 0; G.army = n; G.sel = [0, 0]; draw(); return n;
}
function endTurn() {
  G.turn++; placed = false;
  const gain = G.inc; G.pay = Math.min(RULE.cap, G.pay + gain - upkeep());
  if (G.cd) G.cd--;
  let gone = null;
  if (G.pay < 0) { const l = all().filter(x => x.v === 'L').pop(); if (l) { G.s[l.i][l.j] = '.'; gone = FLOORS[l.i].seats[l.j].n; } G.pay = 0; }
  if (G.cool) { G.cool--; draw(); return; }
  G.fire = Math.max(RULE.min, Math.min(RULE.max, G.fire + trend()));
  if (G.fire >= RULE.max) { const n = burn(); return event('burnt', n); }
  const lost = all().filter(x => x.v === 'L' && burning(x.i));
  lost.forEach(x => G.s[x.i][x.j] = 'D');
  draw();
  if (lost.length) event('ashes', lost.map(x => FLOORS[x.i].seats[x.j].n));
  else if (gone) event('left', gone);
}

/* ---------- 弹窗 ---------- */
function event(kind, a) {
  const box = $('#dlg'); let t, body, btn = `<div class="btn" data-x>确认</div>`, img = 'own/ev_ashes.webp';
  const spoils = n => row(['unit_capacity', '黑甲混沌武士加入魔王麾下：', n, ' 队']) + row(['melee', '近战攻击：所有部队', 10, '']) + row(['morale', '领导力：所有部队', 10, '']) + `<div class="turns"><img src="${S}icon_hourglass.webp">10 回合</div>`;
  if (kind === 'ask') {
    img = 'own/ev_burn.webp'; t = '焚城';
    body = `<div class="two"><div>${spoils(count('D') + count('L'))}</div><div>` +
      `<div class="fx r"><img src="own/i_seat.webp"><span>天守全部席位清空</span></div><div class="fx r"><img src="own/i_keep.webp"><span>余烬未冷，${RULE.cool} 回合内不可安置</span></div>` +
      `<div class="fx r"><img src="own/i_pay.webp"><span>生者赐座花费：<b>+${RULE.markup * 100}%</b></span></div></div></div>`;
    btn = `<div class="btn" data-burn>点火</div><div class="btn" data-x>作罢</div>`;
  }
  if (kind === 'burnt') { img = 'own/ev_burn.webp'; t = '天守焚毁'; body = `<p>火从石垣一路烧上御座。座中之人披着余烬走下城来，仍听魔王号令。</p>` + spoils(a); }
  if (kind === 'ashes') { t = '归火'; body = `<p>火烧过了座席。座中之人没有起身，也没有再呼吸。</p>` + a.map(n => `<div class="fx y"><img src="own/i_dead.webp"><span>${n}：生者 → 亡者</span></div>`).join(''); }
  if (kind === 'left') { img = 'own/ev_left.webp'; t = '去职'; body = `<p>恩赏已尽，座席空了。</p><div class="fx r"><img src="own/i_live.webp"><span>${a}：离席</span></div>`; }
  box.innerHTML = `<div class="art" style="background-image:url(${img})"></div><div class="plate2">${t}</div><div class="bd">${body}</div><div class="bt">${btn}</div>`;
  $('#veil').className = 'on';
  box.querySelectorAll('[data-x]').forEach(b => b.onclick = () => $('#veil').className = '');
  const b = box.querySelector('[data-burn]'); if (b) b.onclick = () => { const n = burn(); event('burnt', n); };
}

/* ---------- 绘制 ---------- */
const FLOOR_Y = window.KEEP.y;        // 天守图上各层下沿 / 顶端
function fireY(f) {                   // 火势 → 画面 y
  const p = [[0, FLOOR_Y[0] + 90], [20, FLOOR_Y[0]], [40, FLOOR_Y[1]], [60, FLOOR_Y[2]], [80, FLOOR_Y[3]], [100, FLOOR_Y[4]]];
  for (let k = 1; k < p.length; k++) if (f <= p[k][0]) { const [a, b] = [p[k - 1], p[k]]; return b[1] + (a[1] - b[1]) * (b[0] - f) / (b[0] - a[0]); }
  return FLOOR_Y[4];
}
function tag(icon, txt, cls = '') { return `<div class="tag ${cls}"><img src="own/${icon}.webp">${txt}</div>`; }

function draw() {
  const [fi, si] = G.sel, F = FLOORS[fi], hot = burning(fi), op = open(fi);
  const t = trend(), up = upkeep();
  $('#pay').innerHTML = `<img src="own/i_pay.webp">${G.pay}<i class="${up ? 'r' : 'g'}">(${up ? '-' + up : 0})</i>`;
  $('#fire').innerHTML = `<img src="own/i_fire.webp">${G.fire}<i class="${G.cool ? 'g' : t > 0 ? 'r' : 'g'}">(${G.cool ? 0 : (t > 0 ? '+' : '') + (G.fire + t < RULE.min ? RULE.min - G.fire : t)})</i>`;

  /* 左：天守 */
  let built = 0; while (built < 4 && open(built)) built++;
  $('#k-built').style.setProperty('--h', (built ? FLOOR_Y[built] - 70 : 1010) + 'px');
  $('#k-built').style.opacity = built ? 1 : 0;
  $('#k-burn').style.setProperty('--h', fireY(G.fire) - 70 + 'px');
  const nav = $('#nav'); nav.innerHTML = '';
  FLOORS.forEach((f, i) => {
    const h = FLOOR_Y[i] - FLOOR_Y[i + 1], W = window.KEEP.win[i];
    const pips = G.s[i].map((v, j) => `<img style="left:${W[i === 3 ? j * 2 : j]}px;top:${W[3] - FLOOR_Y[i + 1]}px" src="own/${v === 'L' ? 'i_live' : v === 'D' ? 'i_dead' : open(i) && !(f.seats[j].kyoto && !G.kyoto) ? 'i_seat' : 'i_lock'}.webp" class="pp ${v === '.' ? 'e' : ''}">`).join('');
    const n = el(`<div class="lv ${i === fi ? 'on' : ''} ${open(i) ? '' : 'lk'}" style="top:${FLOOR_Y[i + 1]}px;height:${h}px">${pips}<div class="lp" style="top:${W[3] - FLOOR_Y[i + 1] - 19}px">${CN[i]}层</div></div>`);
    n.onclick = () => { G.sel = [i, Math.max(0, G.s[i].indexOf('.'))]; tab = 'seat'; draw(); };
    tip(n, () => `<h4>${CN[i]}层 · ${f.name}</h4>` + (open(i) ? f.seats.map((d, j) => `<div class="k">${d.n}</div>` + (seatFx(i, j) || '<div class="fx m"><span>空席</span></div>')).join('') : `<div class="fx r"><img src="own/i_lock.webp"><span>${lack(i, 0, 'D')[0]}</span></div>`));
    nav.append(n);
  });
  const fc = forecast(); /* 石垣上的预告 */
  $('#fline').innerHTML = `<img src="own/i_fire.webp">${fc[1] ? `<em>${fc[1]}后</em>` : ''}<span>${fc[0]}</span>`;

  /* 中：层内 */
  document.querySelectorAll('#room .bg').forEach(b => b.classList.toggle('on', b.dataset.k === (G.cool || !op ? 'ruin' : (hot ? 'b' : 'n') + (fi + 1))));
  const filled = G.s[fi].filter(v => v !== '.').length, full = isFull(fi);
  $('#head').innerHTML = `<div class="ht">${CN[fi]}层 · ${F.name}</div><div class="hs">${G.cool ? `<div class="fx m"><img src="${S}icon_hourglass.webp"><span>余烬未冷：${G.cool} 回合</span></div>` : op ? `<div class="cnt">${filled}/${F.seats.length}</div>${row(F.full, 1, full ? 'g' : 'm')}` : `<div class="fx r"><img src="own/i_lock.webp"><span>${lack(fi, 0, 'D')[0]}</span></div>`}</div>`;
  const bays = $('#bays'); bays.innerHTML = '';
  const cols = fi === 3 ? [[0, 0], [1, 'M'], [2, 1]] : [[0, 0], [1, 1], [2, 2]];
  cols.forEach(([c, j]) => {
    if (j === 'M') {
      const m = el(`<div class="bay" style="left:${window.ROOM.x[c]}px"><div class="nm lord">魔王</div>${op ? '<div class="fig maou"></div>' : ''}</div>`); bays.append(m); return;
    }
    const v = G.s[fi][j], d = F.seats[j], no = !op || (d.kyoto && !G.kyoto), on = j === si;
    const id = `${fi + 1}${j + 1}`;
    const warn = v === 'L' && (hot || G.fire + t >= TH[fi]);
    const b = el(`<div class="bay ${on ? 'on' : ''} ${v} ${no ? 'no' : ''}" style="left:${window.ROOM.x[c]}px"><div class="nm">${d.n}</div>
      <div class="ef">${seatFx(fi, j)}</div>
      <div class="cush"></div>${v === '.' ? '' : `<div class="fig" style="background-image:url(own/${v === 'L' ? 'l' : 'd'}${id}.webp)"></div>`}
      <div class="ft">${no ? tag('i_lock', op ? '攻下京都 0/1' : G.cool ? '余烬' : '未开', 'm') : v === '.' ? (hot ? tag('i_lock', '着火', 'm') : tag('i_pay', price(fi), G.pay < price(fi) ? 'r' : '')) + tag('i_fire', '+' + RULE.call) : warn ? tag('i_fire', '本回合归火', 'r') : tag(v === 'L' ? 'i_live' : 'i_dead', v === 'L' ? '生者' : '亡者', v === 'L' ? '' : 'o')}</div></div>`);
    b.onclick = () => { G.sel = [fi, j]; tab = 'seat'; draw(); };
    bays.append(b);
  });

  /* 右：页签 + 内容 */
  document.querySelectorAll('.tb').forEach(x => x.classList.toggle('on', x.dataset.t === tab));
  { const h = tab === 'seat' ? seatPane(fi, si) : tab === 'keep' ? keepPane() : helpPane(), k = h.indexOf('</div>') + 6; $('#side-body').innerHTML = h.slice(0, k) + `<div id="pane">${h.slice(k)}</div>`; }   // 首个 div 是标题，其余可滚动
  bindPane(fi, si);
  btn($('#b-dowse'), dowseLack(), dowse, () => `<h4>泼水</h4>` + `<div class="fx g"><img src="own/i_fire.webp"><span>火势：<b>-${RULE.dowse}</b></span></div><div class="fx ${G.pay < RULE.dowseCost ? 'r' : ''}"><img src="own/i_pay.webp"><span>花费恩赏：<b>${RULE.dowseCost}</b></span></div><div class="fx"><img src="${S}icon_hourglass.webp"><span>冷却：<b>${RULE.dowseCd} 回合</b></span></div>`);
  $('#b-dowse + .cost').innerHTML = `<img src="own/i_pay.webp">${RULE.dowseCost}`; $('#b-dowse + .cost').classList.toggle('r', G.pay < RULE.dowseCost);
  btn($('#b-burn'), burnLack(), () => event('ask'), () => `<h4>焚城</h4>` + row(['unit_capacity', '黑甲混沌武士加入魔王麾下：', count('D') + count('L'), ' 队']) + row(['melee', '近战攻击：所有部队', 10, '']) + row(['morale', '领导力：所有部队', 10, '']) + `<div class="fx r"><img src="own/i_seat.webp"><span>天守全部席位清空</span></div>`);
  $('#b-burn + .cost').innerHTML = `<img src="own/i_fire.webp">${Math.min(G.fire, RULE.max)}/${RULE.burnAt}`; $('#b-burn + .cost').classList.toggle('r', !!burnLack());
  $('#demo b').textContent = `第 ${G.turn} 回合`;
}

function choice(i, j, k) {
  const d = FLOORS[i].seats[j], live = k === 'L', x = lack(i, j, k), hot = burning(i), p = price(i);
  return `<div class="sub"><img src="own/${live ? 'i_live' : 'i_dead'}.webp"><span>${live ? '生者' : '亡者'}</span></div>
    ${row(live ? d.live : d.dead, !live && hot ? 2 : 1)}
    ${live ? `<div class="fx g"><img src="own/i_fire.webp"><span>火势：每回合<b>-1</b></span></div><div class="fx r"><img src="own/i_pay.webp"><span>恩赏：每回合<b>-${RULE.pay}</b></span></div>`
           : `<div class="fx r"><img src="own/i_fire.webp"><span>火势：立即<b>+${RULE.call}</b>，每回合<b>+1</b></span></div><div class="fx r"><img src="own/i_lock.webp"><span>入座后不可撤下</span></div>`}
    <div class="act"><div class="btn ${x ? 'off' : ''}" data-k="${k}">${live ? '赐座' : d.deadBtn || '召回'}</div><div class="cost ${live && G.pay < p ? 'r' : ''}">${live ? `<img src="own/i_pay.webp">${p}` : `<img src="own/i_fire.webp">+${RULE.call}`}</div></div>`;
}
function seatPane(i, j) {
  const d = FLOORS[i].seats[j], v = G.s[i][j], hot = burning(i);
  let h = `<div class="big">${d.n}</div>`;
  if (v === '.') return h + `<div class="st">${CN[i]}层 · ${G.cool ? '余烬未冷' : !open(i) ? '未开' : d.kyoto && !G.kyoto ? '叛臣仍据京都' : '空席'}</div>` + choice(i, j, 'L') + choice(i, j, 'D');
  h += `<div class="st">${CN[i]}层 · ${v === 'L' ? '生者在座' : '亡者在座'}${hot ? ' · <i class="r">着火</i>' : ''}</div>`;
  h += `<div class="sub"><img src="own/${v === 'L' ? 'i_live' : 'i_dead'}.webp"><span>${v === 'L' ? '生者' : '亡者'}</span></div>` + seatFx(i, j);
  if (v === 'L') h += `<div class="fx g"><img src="own/i_fire.webp"><span>火势：每回合<b>-1</b></span></div><div class="fx r"><img src="own/i_pay.webp"><span>恩赏：每回合<b>-${RULE.pay}</b></span></div>` + (hot ? `<div class="fx r"><img src="own/i_dead.webp"><span>火未退下此层，回合结束时归火</span></div>` : '') + `<div class="act"><div class="btn" data-out>撤座</div></div>` +
      `<div class="sub"><img src="own/i_dead.webp"><span>若归火</span></div>` + row(d.dead, 2, 'm');
  else h += `<div class="fx ${hot ? 'o' : 'm'}"><img src="own/i_fire.webp"><span>${hot ? '此层着火：效果翻倍' : `火势 ${TH[i]} 时效果翻倍`}</span></div><div class="fx r"><img src="own/i_fire.webp"><span>火势：每回合<b>+1</b></span></div><div class="fx m"><img src="own/i_lock.webp"><span>焚城之前不可撤下</span></div>`;
  return h;
}
function keepPane() {
  const nb = TH.filter((_, i) => burning(i)).length; let h = '<div class="big">生效中</div>', h0 = h;
  if (G.cool) h += `<div class="sub"><img src="own/i_burn.webp"><span>焚城</span></div>` + row(['melee', '近战攻击：所有部队', 10, '']) + row(['morale', '领导力：所有部队', 10, '']) + `<div class="fx"><img src="${S}icon_hourglass.webp"><span>剩余 ${G.cool} 回合</span></div>`;
  if (nb) h += `<div class="sub"><img src="own/i_fire.webp"><span>着火 ${nb} 层</span></div>` + row(['public_order_outraged', '公共秩序：所有行省', -2 * nb, ''], 1, 'r') + row(['diplomacy', '外交立场：与尼朋诸家外交', -10 * nb, ''], 1, 'r');
  FLOORS.forEach((f, i) => { const r = f.seats.map((_, j) => seatFx(i, j)).join(''); if (r) h += `<div class="sub"><img src="own/i_keep.webp"><span>${CN[i]}层 · ${f.name}</span></div>` + (isFull(i) ? row(f.full) : '') + r; });
  if (G.burns) h += `<div class="sub"><img src="own/i_burn.webp"><span>已焚城 ${G.burns} 次</span></div><div class="fx r"><img src="own/i_pay.webp"><span>生者赐座花费：<b>+${RULE.markup * 100 * Math.min(G.burns, 3)}%</b></span></div>`;
  return h === h0 ? h + '<div class="st">天守空无一人</div>' : h;
}
function helpPane() {
  const l = (i, t) => `<div class="fx hp"><img src="${i.includes('/') ? i : 'own/' + i + '.webp'}"><span>${t}</span></div>`;
  return `<div class="big">说明</div><div class="sub"><img src="own/i_pay.webp"><span>恩赏</span></div>` + l('i_pay', '获胜、占领城镇和没收寺社领可得恩赏') + l('i_live', '生者每人每回合领 3 点，领不到便离席') +
    `<div class="sub"><img src="own/i_fire.webp"><span>火势</span></div>` + l('i_fire', '每回合自燃 2 点，亡者添 1，生者减 1') + l('i_keep', '20、40、60、80 时依次烧至一至四层') + l('i_dead', '着火层：亡者效果翻倍，生者归火') + l('i_burn', '满 100 时天守自行焚毁') +
    `<div class="sub"><img src="own/i_seat.webp"><span>席位</span></div>` + l('i_seat', '每回合可安置一席') + l('i_keep', '一层满席，上一层才会重建');
}
function btn(b, no, fn, info) { b.classList.toggle('off', !!no); b.onclick = () => { if (!no) fn(); }; tip(b, () => info() + (no ? `<div class="no">${no[0]}</div>` : '')); }
function bindPane(i, j) {
  document.querySelectorAll('#side-body [data-k]').forEach(b => { const k = b.dataset.k, no = lack(i, j, k); b.onclick = () => seat(k); tip(b, () => `<h4>${k === 'L' ? '赐座' : FLOORS[i].seats[j].deadBtn || '召回'}</h4>` + (no ? `<div class="no">${no[0]}</div>` : `<div class="fx m"><span>每回合可安置一席</span></div>`)); });
  const o = $('#side-body [data-out]'); if (o) { o.onclick = dismiss; tip(o, () => `<h4>撤座</h4><div class="fx m"><span>恩赏不退还</span></div>`); }
}

/* ---------- 原版 tooltip 框 ---------- */
function tip(n, f) {
  n.onmouseenter = () => { const t = $('#tip'); t.innerHTML = f(); t.className = 'on'; };
  n.onmousemove = e => { const k = fitK, t = $('#tip'); let x = e.clientX / k + 22, y = e.clientY / k + 18; if (x + t.offsetWidth > 1910) x = e.clientX / k - t.offsetWidth - 14; if (y + t.offsetHeight > 1070) y = 1070 - t.offsetHeight; t.style.left = x + 'px'; t.style.top = y + 'px'; };
  n.onmouseleave = () => $('#tip').className = '';
}
let fitK = 1;
function fit() { fitK = Math.min(innerWidth / 1920, innerHeight / 1080); document.body.style.transformOrigin = '0 0'; document.body.style.transform = Math.abs(fitK - 1) > .001 ? `scale(${fitK})` : ''; }
function load() {
  const [k, act] = location.hash.slice(1).split('-'), p = PRESET[k] || PRESET.mid;
  G = { ...p, s: p.s.map(x => [...x]), sel: [...p.sel] }; placed = false; tab = 'seat'; $('#veil').className = ''; $('#tip').className = '';
  draw();
  if (act === 'keep' || act === 'help') { tab = act; draw(); }          // 下面几个只供截图
  if (act === 'dead') seat('D');
  if (act === 'live') seat('L');
  if (act === 'end') { endTurn(); }
  if (act === 'ask') { G.sel = [3, 1]; seat('D'); endTurn(); event('ask'); }
  if (act === 'fire') { seat('D'); endTurn(); $('#veil').className = ''; }
  if (act === 'burnt') { burn(); }
  if (act === 'f1' || act === 'f2') { G.sel = [+act[1] - 1, 0]; draw(); }
}
document.querySelectorAll('.tb').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
$('#help').onclick = () => { tab = 'help'; draw(); };
$('#demo').onclick = endTurn;
tip($('#pay'), () => `<h4>恩赏</h4><div class="fx r"><img src="own/i_live.webp"><span>生者领受：<b>-${upkeep()}</b></span></div><div class="fx m"><img src="own/i_pay.webp"><span>获胜、占领城镇、没收寺社领可得，上限 ${RULE.cap}</span></div>`);
tip($('#fire'), () => `<h4>火势</h4><div class="fx r"><img src="own/i_fire.webp"><span>自燃：<b>+${RULE.base}</b></span></div><div class="fx r"><img src="own/i_dead.webp"><span>亡者：<b>+${count('D')}</b></span></div><div class="fx g"><img src="own/i_live.webp"><span>生者：<b>-${count('L')}</b></span></div>`);
addEventListener('resize', fit); addEventListener('hashchange', load); fit(); load();
