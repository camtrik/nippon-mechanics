'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const G = ['kho', 'tze', 'nur', 'sla'], RIVAL = { kho: 'sla', sla: 'kho', tze: 'nur', nur: 'tze' };
const UI = 'own/ui/', RING = [2, 5, 9], ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
const ico = (n, d) => `<img src="own/fx/${n}.png" alt="">${d || ''}`;

/* ---------- 数据 ---------- */
const GOD = {
  kho: { n: '恐虐', res: '血税', fit: '近战武士', q: [-1, -1],
    per: [['melee', '近战威力', 1, '%'], ['ap', '近战破甲伤害', 1, '%']],
    unit: { n: '血祭武者', t: '巨刃近战步兵', fx: [['attr', '属性：狂怒'], ['attr', '属性：引发恐惧'], ['ap', '近战破甲伤害：+20%']] },
    ms: [['招募：血祭武者', '立即加入 1 队，容量 +2'], ['战旗：千人斩大旗', '持旗部队近战威力：+15%'], ['修罗战场', '战胜后恢复行动力：+25%']],
    msi: ['recruit', 'item', 'skull'],
    bl: [['断首刃', [['melee', '近战威力：+10%']]], ['赤鬼面', [['attr', '属性：引发恐惧']]], ['血铸胴', [['armour', '护甲：+15']]], ['相杀双刃', [['melee', '近战攻击：+8']]], ['颅念珠', [['attr', '属性：狂怒']]]] },
  tze: { n: '奸奇', res: '咒火', fit: '远程部队', q: [1, -1],
    per: [['ranged', '远程伤害', 1, '%'], ['reload', '装填时间缩短', 1, '%']],
    unit: { n: '咒火铁炮众', t: '魔焰远程步兵', fx: [['barrier', '屏障：+600'], ['magic', '属性：魔法攻击'], ['ranged', '远程破甲伤害：+20%']] },
    ms: [['招募：咒火铁炮众', '立即加入 1 队，容量 +2'], ['宝物：观世镜', '魔法之风储备上限：+10'], ['翻云覆雨', '伏击成功率：+30%']],
    msi: ['recruit', 'item', 'skull'],
    bl: [['附骨咒火', [['magic', '属性：魔法攻击'], ['ranged', '远程伤害：+5%']]], ['窥命镜', [['ranged', '射程：+10%']]], ['蓝焰铳口', [['reload', '装填时间缩短：+15%']]], ['三羽签', [['rmissile', '远程抗性：+15%']]], ['莲障', [['barrier', '屏障：+400']]]] },
  nur: { n: '纳垢', res: '疫谷', fit: '力士', q: [-1, 1],
    per: [['health', '生命值', 1, '%'], ['replen', '伤亡补员率', 1, '%']],
    unit: { n: '疫体力士', t: '重型近战步兵', fx: [['poison', '属性：中毒攻击'], ['rphys', '物理抗性：+20%'], ['health', '战斗中持续恢复生命']] },
    ms: [['招募：疫体力士', '立即加入 1 队，容量 +2'], ['宝物：不朽俵', '领主军伤亡补员率：+15%'], ['丰穰疫土', '祭城增长：+40']],
    msi: ['recruit', 'item', 'skull'],
    bl: [['疫蝇', [['poison', '属性：中毒攻击']]], ['鼓腹', [['health', '生命值：+12%']]], ['腐酒瓢', [['replen', '战斗中持续恢复生命']]], ['烂莲', [['rphys', '物理抗性：+10%']]], ['锈钟', [['morale', '领导力：+10']]]] },
  sla: { n: '色孽', res: '绮香', fit: '浪人与骑兵', q: [1, 1],
    per: [['speed', '速度', 1, '%'], ['charge', '冲锋加成', 2, '%']],
    unit: { n: '艳刃浪人', t: '极速近战步兵', fx: [['speed', '速度：+25%'], ['ap', '属性：破甲攻击'], ['attr', '属性：先锋部署']] },
    ms: [['招募：艳刃浪人', '立即加入 1 队，容量 +2'], ['宝物：惑心笛', '交战敌军领导力：-6'], ['极乐行军', '战役移动距离：+20%']],
    msi: ['recruit', 'item', 'skull'],
    bl: [['疾刃', [['charge', '冲锋加成：+15%'], ['melee', '近战攻击：+4']]], ['无相面', [['defence', '近战防御：+8']]], ['夜蝶', [['speed', '速度：+12%']]], ['醉香炉', [['defence', '接战敌军近战防御：-6']]], ['绝息笛', [['attr', '属性：先锋部署']]]] }
};
const PRICE = [20, 32, 44, 60, 84], COMBO = [1, 2, 5];
const COMBOFX = [['四神入席', '每回合四种资源各：+4', '四种资源每回合 +4'], ['互为掣肘', '四种专属部队容量各：+1', '四种部队容量 +1'], ['天下布武', '全军领导力：+8', '全军领导力 +8']];
const city = (n, th, lv, inc, port, god) => ({ n, th, lv, inc, port, god: god || null, paid: !!god });
const POOL = () => [city('天阳神宫', 'castle', 5, 760), city('大社', 'shrine', 4, 480), city('御神木', 'shrine', 3, 350), city('足川', 'castle', 2, 250), city('溺里', 'port', 2, 260, 1), city('既知倶島', 'port', 3, 360, 1), city('修気寺', 'tower', 2, 240), city('邪見', 'tower', 3, 330)];
const unit = (n, img, fit, b, evo) => ({ n, img, fit, b: b || [], evo: evo || null });
const fresh = () => ({
  turn: 38, gold: 7347, base: -2403, res: { kho: 146, tze: 72, nur: 40, sla: 58 }, got: { kho: 1, tze: 1, nur: 0, sla: 0 },
  c: [city('高須', 'castle', 3, 370), city('立波', 'port', 3, 390, 1), city('故隠里', 'shrine', 2, 250), city('梅原', 'castle', 2, 260), city('小間', 'port', 2, 280, 1), city('風崖', 'tower', 1, 150),
    city('浮世', 'port', 4, 620, 1, 'kho'), city('鉄守', 'castle', 3, 380, 0, 'kho'), city('谷矢城', 'castle', 3, 360, 0, 'kho'), city('丸上', 'castle', 2, 270, 0, 'kho'),
    city('月落之塔', 'tower', 3, 340, 0, 'tze'), city('静川', 'shrine', 2, 270, 0, 'tze'), city('深森', 'shrine', 2, 240, 0, 'nur'), city('海門', 'port', 3, 400, 1, 'sla')],
  pool: POOL(),
  u: [unit('铁炮武士', 'teppo_samurai', 'tze', ['tze1', 'tze2', 'tze3', 'tze5']), unit('枪武士', 'yari_samurai', 'kho', ['kho1', 'kho3', 'tze4']), unit('力士众', 'rikishi', 'nur', ['nur2']),
    unit('浪人众', 'akatsuki_shu', 'sla', ['sla1', 'sla3']), unit('枪骑武者', 'yari_cavalry', 'sla'), unit('持枪足轻', 'yari_ashigaru', null), unit('铁炮足轻', 'matchlock_ashigaru', 'tze'), unit('弓足轻', 'bow_ashigaru', 'tze'),
    unit('血祭武者', 'evo_kho', null, ['kho1', 'kho2', 'kho3', 'kho4', 'kho5'], 'kho'), unit('咒火铁炮众', 'evo_tze', null, ['tze1', 'tze2', 'tze3', 'tze4', 'tze5'], 'tze'), unit('国崩鬼', 'kunikuzushi_oni', 'x')],
  sc: 0, sg: 'kho', su: 0, sb: 'tze4', evo: null
});
let S = fresh(), view = 'tenka', scr = { left: 0 };

/* ---------- 规则 ---------- */
const cnt = g => S.c.filter(c => c.god === g).length, total = () => S.c.filter(c => c.god).length;
const minC = () => Math.min(...G.map(cnt)), combo = i => minC() >= COMBO[i];
const instant = c => 20 + 10 * c.lv, perTurn = c => 2 + 2 * c.lv;
const resInc = g => S.c.filter(c => c.god === g).reduce((a, c) => a + perTurn(c), 0) + (combo(0) ? 4 : 0);
const goldInc = () => S.base + S.c.reduce((a, c) => a + Math.round(c.inc * (c.god ? .7 : 1)), 0);
const ritualCost = c => (800 + 200 * total()) * (c && c.god ? 2 : 1);
const cap = g => S.got[g] * 2 + (combo(1) ? 1 : 0), used = g => S.u.filter(u => u.evo === g).length;
const price = (u, g) => u.b.length > 4 ? 0 : Math.round(PRICE[u.b.length] * (u.fit === g ? .75 : 1));
function whyRitual(c, g) {
  if (!c) return '先选一座城';
  if (c.god === g) return `此城已归${GOD[g].n}`;
  if (cnt(g) >= 9) return `${GOD[g].n}九座已满`;
  if (S.gold < ritualCost(c)) return `金币不足，还差 ${ritualCost(c) - S.gold}`;
  return '';
}
function whyBless(u, id) {
  const g = id.slice(0, 3);
  if (u.fit === 'x') return '鬼怪不受赐福';
  if (u.evo) return '已经蜕变';
  if (u.b.includes(id)) return '已有这张赐福';
  if (u.b.length >= 5) return '赐福已满 5 张';
  if (u.b.some(b => b.startsWith(RIVAL[g]))) return `与${GOD[RIVAL[g]].n}赐福互斥`;
  if (u.b.length === 4 && u.b.every(b => b.startsWith(g)) && used(g) >= cap(g)) return cap(g) ? `${GOD[g].unit.n}容量已满 ${used(g)}/${cap(g)}` : `先向${GOD[g].n}献满 2 座城`;
  const p = price(u, g);
  if (S.res[g] < p) return `${GOD[g].res}不足，还差 ${p - S.res[g]}`;
  return '';
}
function claim(g) {
  const out = [];
  while (S.got[g] < 3 && cnt(g) >= RING[S.got[g]]) {
    const k = S.got[g]++; out.push(GOD[g].ms[k]);
    if (k === 0) S.u.push(unit(GOD[g].unit.n, 'evo_' + g, null, [1, 2, 3, 4, 5].map(i => g + i), g));
  }
  return out;
}
function ritual() {
  const c = S.c[S.sc], g = S.sg; if (whyRitual(c, g)) return false;
  const m0 = COMBO.map((_, i) => combo(i));
  S.gold -= ritualCost(c); if (!c.paid) { S.res[g] += instant(c); c.paid = true; }
  c.god = g; c.seq = ++seq;
  const ms = claim(g), idx = cnt(g) - 1, nc = COMBO.findIndex((_, i) => combo(i) && !m0[i]);
  const nx = S.c.findIndex(x => !x.god); if (nx >= 0) S.sc = nx;
  render(); burst(g, seatPos(g, idx)); const st = $(`.seat[data-g=${g}][data-i="${idx}"]`); if (st) st.classList.add('drop');
  if (ms.length) toast(ms[0][0], ms[0][1]); else if (nc >= 0) toast(COMBOFX[nc][0], COMBOFX[nc][1]);
  return true;
}
function bless() {
  const u = S.u[S.su], id = S.sb, g = id.slice(0, 3); if (whyBless(u, id)) return false;
  S.res[g] -= price(u, g); u.b.push(id);
  const pure = u.b.length === 5 && u.b.every(b => b.startsWith(g));
  if (pure) { S.evo = { g, from: u.n, img: u.img }; u.n = GOD[g].unit.n; u.img = 'evo_' + g; u.evo = g; u.fit = null; }
  else { const nx = [1, 2, 3, 4, 5].map(i => g + i).find(i => !u.b.includes(i)); if (nx) S.sb = nx; }
  render(); burst(g, talPos(id)); return true;
}
let seq = 0;
S.c.forEach(c => { if (c.god) c.seq = ++seq; });

/* ---------- 画面 ---------- */
const src = u => `own/cards/${u}.png`;
const effs = (l, k) => l.map(e => `<div class="eff ${k || (/领导力：-|防御：-/.test(e[1]) ? '' : '')}">${ico(e[0])}${e[1]}</div>`).join('');
const C = 460;
function polar(g, r, off) { const a = Math.PI / 4 + off * Math.PI / 180, q = GOD[g].q; return [C + q[0] * r * Math.sin(a), C + q[1] * r * Math.cos(a)]; }
function seatPos(g, i) {
  if (i < 2) return polar(g, 173, [-22.5, 22.5][i]);
  if (i < 5) return polar(g, 266, [-30, 0, 30][i - 2]);
  return polar(g, 377, [-33.75, -11.25, 11.25, 33.75][i - 5]);
}
function talPos(id) {
  const q = GOD[id.slice(0, 3)].q, p = [[100, 312], [168, 292], [236, 248], [304, 180], [370, 90]][id[3] - 1];
  return [C + q[0] * p[0], C + q[1] * p[1]];
}
const R = n => [0, 190, 226, 268, 304, 344, 376, 408, 440, 900][Math.min(9, n)]; /* 染色半径，按圈推进 */
const prevR = { kho: 0, tze: 0, nur: 0, sla: 0 };
function maskCss(g) {
  const from = { sla: 90, nur: 180, kho: 270, tze: 0 }[g];
  const m = `conic-gradient(from ${from}deg at 527px 509px, transparent 0deg, #000 1deg, #000 89deg, transparent 90deg, transparent 360deg)`; /* mask */
  return `mask-image:radial-gradient(circle at 527px 509px, #000 calc(var(--r) - 40px), transparent var(--r)), ${m};mask-composite:intersect`; /* mask */
}
function mandalaBase(dimAll) {
  return `<img class="full" src="own/mandala_a.png" alt="">` + G.map(g => `<div class="rev" data-rev="${g}" style="--r:${prevR[g]}px;opacity:${dimAll};${maskCss(g)}"></div>`).join('');
}
function cornerHtml(g, on) {
  const q = GOD[g].q, l = q[0] < 0 ? -34 : 920 - 180, t = q[1] < 0 ? -34 : 920 - 188;
  const nl = q[0] < 0 ? 128 : 920 - 128 - 74, nt = q[1] < 0 ? -8 : 920 - 76;
  return `<div class="corner ${on ? 'on' : ''}" data-god="${g}" style="left:${l}px;top:${t}px"><img class="d" src="own/corner_${g}.png" alt=""></div><div class="num" style="left:${nl}px;top:${nt}px">${cnt(g)}</div>`;
}
function animR() { requestAnimationFrame(() => requestAnimationFrame(() => G.forEach(g => { const r = R(cnt(g)); const e = $(`[data-rev=${g}]`); if (e) e.style.setProperty('--r', r + 'px'); prevR[g] = r; }))); }

function renderTenka() {
  const c = S.c[S.sc];
  let h = mandalaBase(1);
  for (const g of G) {
    h += cornerHtml(g, S.sg === g);
    const own = S.c.filter(x => x.god === g).sort((a, b) => a.seq - b.seq), n = own.length;
    for (let i = 0; i < 9; i++) {
      const [x, y] = seatPos(g, i), ms = RING.indexOf(i + 1), next = i === n && c && c.god !== g, m = ms >= 0;
      h += `<div class="seat ${m ? 'm' : ''}" data-god="${g}" data-g="${g}" data-i="${i}" style="left:${x}px;top:${y}px">`;
      if (i < n) h += `<img class="md" src="own/medal_${g}.png" alt=""><span>${own[i].n}</span>`;
      else {
        h += `<img class="${next ? '' : 'idle'}" src="own/seat_${m ? 'ms' : 'n'}.png" alt="">`;
        if (next) h += `<img class="act" src="own/seat_${m ? 'ms' : 'n'}_on.png" alt="">`;
        if (next && S.sg === g) h += `<img class="ghost" src="own/medal_${g}.png" alt=""><span>${c.n}</span>`;
        else if (m) h += `<img class="ri" src="${msIcon(g, ms)}" alt="">`;
      }
      h += '</div>';
    }
  }
  h += `<img id="sword" src="own/sword.png" alt=""><div id="pips" data-tip="combo">${COMBO.map((_, i) => `<img src="${UI}pip_${combo(i) ? 'on' : 'off'}.png" alt="">`).join('')}</div>`;
  $('#mandala').innerHTML = h; animR();

  $('#left').innerHTML = `<div class="in"><h2>治下城市</h2><div style="text-align:center;font-size:16px;color:#a99a80">已献 ${total()} · 未献 ${S.c.length - total()}</div><div class="scroll" id="list" style="top:66px;height:714px"><div id="roll">` +
    S.c.map((x, i) => [x, i]).sort((a, b) => (a[0].god ? 1 : 0) - (b[0].god ? 1 : 0)).map(([x, i]) => `<button class="city ${i === S.sc ? 'on' : ''} ${x.god ? 'done' : ''}" data-city="${i}"><img class="th" src="own/thumb_${x.th}.jpg" alt=""><b>${x.n}</b><span>等级 ${ROMAN[x.lv]}${x.port ? ' · 港口' : ''}</span>${x.god ? `<img class="g" src="${UI}god_${x.god}.png" alt="">` : ''}</button>`).join('') + '</div></div><div class="sbar" id="sbar"></div></div>';

  const g = S.sg, d = GOD[g], n = cnt(g), can = c && c.god !== g, why = whyRitual(c, g);
  $('#right').innerHTML = `<div class="in"><div class="ghead"><img src="${UI}god_${g}.png" alt=""><b>${d.n}</b><span>已献 ${n} / 9 座</span></div>
  <h3>全军加成</h3>${d.per.map(p => `<div class="eff ${n ? '' : 'off'}">${ico(p[0])}${p[1]}：+${n * p[2]}${p[3]}${can && n < 9 ? ` <u>→ +${(n + 1) * p[2]}${p[3]}</u>` : ''}</div>`).join('')}
  <h3>里程碑</h3>${d.ms.map((m, i) => `<div class="ms ${S.got[g] > i ? '' : 'off'}"><div class="ic"><img src="own/seat_ms.png" alt=""><img class="sm" src="${msIcon(g, i)}" alt="">${S.got[g] > i ? `<img class="ck" src="${UI}icon_check_green_22px.png" alt="">` : ''}</div><b><i>${Math.min(n, RING[i])}/${RING[i]}</i>${m[0]}</b><span>${m[1]}</span></div>`).join('')}
  <h3 data-tip="combo">四神制衡</h3>${COMBO.map((k, i) => [k, i]).filter(([k, i]) => i === Math.min(2, COMBO.filter((_, x) => combo(x)).length) || i === COMBO.filter((_, x) => combo(x)).length - 1).slice(-2).map(([k, i]) => `<div class="eff ${combo(i) ? '' : 'off'}" data-tip="combo"><img src="${UI}pip_${combo(i) ? 'on' : 'off'}.png" alt="" style="filter:none">各 ${k} 座：${COMBOFX[i][2]}</div>`).join('')}
  <div class="foot"><h3>${c ? (c.god ? '改献 ' : '献祭 ') + c.n : '献祭'}</h3>${c && c.god === g ?
      `<div class="eff"><img src="own/res_${g}.png" alt="">${d.res}：每回合 +${perTurn(c)}</div><div class="eff bad">${ico('income')}本城收入：-30%</div>` :
      c ? `${c.paid ? '<div class="eff off">' + `<img src="own/res_${g}.png" alt="">` + '改献不再给一次性资源</div>' : `<div class="eff"><img src="own/res_${g}.png" alt="">${d.res}：立即 +${instant(c)}</div>`}<div class="eff"><img src="own/res_${g}.png" alt="">${d.res}：每回合 +${perTurn(c)}</div><div class="eff bad">${ico('income')}本城收入：-30%（-${Math.round(c.inc * .3)}）</div><div class="eff bad">${ico('order')}公共秩序：-4</div>` : ''}
  <div class="why">${why}</div><button class="big ${why ? 'no' : ''}" id="go" style="margin-top:2px"><i>${c && c.god && c.god !== g ? '改献' : '献祭'}</i><span class="cost ${c && S.gold < ritualCost(c) ? 'red' : ''}"><img src="${UI}icon_income.png" alt="">${ritualCost(c)}</span></button><div style="height:26px"></div></div></div>`;
}
function msIcon(g, i) { return [UI + 'icon_recruit.png', `own/item_${g}.png`, `${UI}skill_${g}.png`][i]; }

function renderUpgrade() {
  const u = S.u[S.su], sel = S.sb, sg = sel.slice(0, 3);
  let h = mandalaBase(.75);
  for (const g of G) {
    const blocked = u.b.some(b => b.startsWith(RIVAL[g])) || u.fit === 'x';
    h += cornerHtml(g, !blocked && (sg === g || u.b.some(b => b.startsWith(g)))).replace(/<div class="num".*?<\/div>/, '');
    for (let i = 1; i <= 5; i++) {
      const id = g + i, [x, y] = talPos(id), have = u.b.includes(id), w = whyBless(u, id);
      h += `<div class="tal ${id === sel ? 'sel' : ''} ${have ? 'have' : !w ? '' : /不足/.test(w) ? 'poor' : 'off'}" data-bl="${id}" style="left:${x}px;top:${y}px"><img class="t" src="own/tal/${id}.png" alt=""><div class="fr"></div>${have ? `<img class="st" src="${UI}icon_check_green.png" alt="">` : blocked ? `<img class="st" src="${UI}icon_padlock.png" alt="">` : ''}</div>`;
    }
  }
  h += `<div id="uc"><img src="${src(u.img)}" alt="" style="width:160px;height:347px"><img class="fr" src="own/cardframe.png" alt=""></div>`;
  $('#mandala').innerHTML = h; animR();

  $('#left').innerHTML = `<div class="in"><h2>本阵军势</h2><div class="scroll" id="list" style="top:46px;height:750px"><div id="roll" class="roster" style="padding-top:4px">` + S.u.map((x, i) => `<div class="uc ${i === S.su ? 'on' : ''} ${x.fit === 'x' ? 'no' : ''}" data-unit="${i}"><img class="c" src="${src(x.img)}" alt=""><div class="f"></div><div class="p">${x.fit === 'x' ? '' : [0, 1, 2, 3, 4].map(k => `<img src="${x.b[k] ? `${UI}god_${x.b[k].slice(0, 3)}.png` : UI + 'pip_off.png'}" alt="">`).join('')}</div></div>`).join('') + '</div></div><div class="sbar" id="sbar"></div></div>';

  const g = sg, d = GOD[g], b = d.bl[sel[3] - 1], why = whyBless(u, sel), have = u.b.includes(sel);
  const dom = u.evo || (u.b.length && u.b.every(x => x[0] === u.b[0][0]) ? u.b[0].slice(0, 3) : null), t = u.evo ? null : dom && dom === g ? dom : !u.b.length ? g : null;
  $('#right').innerHTML = `<div class="in"><h2>${u.n}</h2><div class="slots">${[0, 1, 2, 3, 4].map(k => u.b[k] ? `<div data-tipbl="${u.b[k]}"><img src="own/tal/${u.b[k]}.png" alt=""></div>` : `<div><img class="e" src="own/tal/kho1.png" alt="" style="filter:brightness(0) opacity(.55)"></div>`).join('')}</div>
  ${u.b.length ? `<div style="height:${u.evo ? 'auto' : 'auto'}">${effs(u.b.flatMap(x => GOD[x.slice(0, 3)].bl[x[3] - 1][1]))}</div>` : `<p class="dim" style="text-align:center;padding:4px 0">${u.fit === 'x' ? '鬼怪不受赐福' : '尚未受赐福'}</p>`}
  <div class="foot">` + (u.evo ? `<h3>${d2(u.evo).unit.n}</h3>${effs(d2(u.evo).unit.fx)}<div class="eff off">${ico('capacity')}容量：${used(u.evo)} / ${cap(u.evo)}</div><div style="height:14px"></div>` :
    `<h3>${have ? '已受赐福' : '选中赐福'}</h3><div class="pick"><img src="own/tal/${sel}.png" alt=""><b>${b[0]}</b>${effs(b[1])}${u.fit === g ? `<p>对口兵种，价格 <span class="grn">-25%</span></p>` : ''}</div>
     ${t ? `<h3>蜕变</h3><div class="goal"><img class="c" src="${src('evo_' + t)}" alt=""><b>${d2(t).unit.n}</b><p>${d2(t).n}赐福 ${u.b.length} / 5</p><p>容量 ${used(t)} / ${cap(t)}</p>${effs(d2(t).unit.fx.slice(0, 2))}</div>` : ''}
     <div class="why">${why}</div><button class="big ${why ? 'no' : ''}" id="go" style="margin-top:2px"><i>赐福</i>${u.b.length < 5 && !have ? `<span class="cost ${S.res[g] < price(u, g) ? 'red' : ''}"><img src="own/res_${g}.png" alt="">${price(u, g)}</span>` : ''}</button><div style="height:26px"></div>`) + '</div></div>';
}
const d2 = g => GOD[g];

function renderEvolve() {
  const e = $('#evolve'); e.className = S.evo ? 'on' : ''; if (!S.evo) { e.innerHTML = ''; return; }
  const { g, from, img } = S.evo, d = GOD[g];
  e.innerHTML = `<div class="bk"></div><img class="au" src="own/aura_${g}.png" alt=""><div class="rib">${d.n}赐福 · 蜕变</div><img class="old" src="${src(img)}" alt=""><div class="oldf"></div><img class="ar" src="${UI}arrow.png" alt=""><img class="new" src="own/evo_${g}_big.png" alt=""><img class="nf" src="own/cardframe.png" alt="">
  <div class="tx"><h2>${d.unit.n}</h2><p>${from} → ${d.unit.t}</p>${effs(d.unit.fx)}<div class="eff">${ico('capacity')}保留 5 张${d.n}赐福</div><div class="eff off">${ico('capacity')}容量：${used(g)} / ${cap(g)}</div></div><button class="big" id="evok"><i>确认</i></button>`;
  place($('#evolve .nf'), 834, 258, 252, 546);
}
/* 把画框的开口对准目标矩形；FRAME 由 gen/prep.py 量出 */
const FRAME = { w: 620, h: 1376, x: 70, y: 215, iw: 479, ih: 1103 };
function place(el, x, y, w, h) { const sx = w / FRAME.iw, sy = h / FRAME.ih; el.style.cssText = `left:${x - FRAME.x * sx}px;top:${y - FRAME.y * sy}px;width:${FRAME.w * sx}px;height:${FRAME.h * sy}px;max-width:none`; }

function chips() {
  $('#chipsL').innerHTML = `<div class="chip r" data-tip="gold"><img src="${UI}icon_income.png" alt="" style="width:32px;height:32px;margin-top:-16px">${S.gold}<em>(+${goldInc()})</em></div><div class="chip r" data-tip="turn"><img src="${UI}icon_hourglass.png" alt="" style="height:30px;margin-top:-15px">回合 ${S.turn}</div>`;
  $('#chipsR').innerHTML = G.map(g => `<div class="chip r" data-tipres="${g}"><img src="own/res_${g}.png" alt="">${S.res[g]}<em>(+${resInc(g)})</em></div>`).join('');
}
const HOLD = { x: 711, y: 33, w: 460, h: 152, fs: 17, lh: 20, s: [105, 180, 278, 353].map(x => [x - 26, 44, 52, 80, 56]) };
function renderHud() {
  $('#hudview').innerHTML = `<img class="bg" src="own/hud_bg.jpg" alt=""><div id="hold" data-go="tenka" style="left:${HOLD.x}px;top:${HOLD.y}px;width:${HOLD.w}px;height:${HOLD.h}px"><img src="own/hud.png" alt="">` +
    G.map((g, i) => { const s = HOLD.s[i] || [0, 0, 0, 0, 0]; return `<div class="hg" data-tiphud="${g}" style="left:${s[0]}px;top:${s[1]}px;width:${s[2]}px;height:${s[3]}px"><img src="${UI}god_${g}.png" alt="" style="left:${s[2] * .14}px;top:${s[2] * .14}px;width:${s[2] * .72}px;height:${s[2] * .72}px"><b style="left:0;width:100%;top:${s[4]}px;font-size:${HOLD.fs || 20}px;line-height:${HOLD.lh || 24}px">${cnt(g)}</b></div>`; }).join('') +
    [0, 1, 2].map(i => HOLD.s[i + 1] ? `<div class="co" style="left:${(HOLD.s[i][0] + HOLD.s[i][2] / 2 + HOLD.s[i + 1][0] + HOLD.s[i + 1][2] / 2) / 2 - 3}px;top:${HOLD.s[i][1] + HOLD.s[i][4] - 2}px;font-size:${HOLD.fs || 20}px;line-height:${HOLD.lh || 24}px">:</div>` : '').join('') + '</div>' +
    ` <div class="hudgold">${S.gold} <em>(+${goldInc()})</em></div><div id="ev" style="left:1660px;top:296px;width:246px">` + S.c.filter(c => c.god).sort((a, b) => b.seq - a.seq).slice(0, 7).map(c => `<div class="ln"><img src="own/medal_${c.god}.png" alt="">${c.n}<br><span>献予${GOD[c.god].n}</span></div>`).join('') + '</div>';
}

function render() {
  $('#panelview').style.display = view === 'hud' ? 'none' : ''; $('#hudview').style.display = view === 'hud' ? '' : 'none';
  chips(); renderHud();
  if (view === 'tenka') renderTenka(); else if (view === 'upgrade') renderUpgrade();
  renderEvolve();
  const uc = $('#uc .fr'); if (uc) place(uc, 0, 0, 160, 347);
  $('#tab0').classList.toggle('on', view === 'tenka'); $('#tab1').classList.toggle('on', view === 'upgrade');
  $('#demo').innerHTML = `演示 <button data-demo="turn"><i>推进回合</i></button><button data-demo="take"><i>攻占一城</i></button><button data-demo="lose"><i>丢失祭城</i></button><button data-demo="reset"><i>重来</i></button>`;
  $('#demo').style.display = S.evo ? 'none' : 'flex'; $('#demo').className = view === 'hud' ? 'h' : ''; scroll(0); hideTip();
}
function scroll(dy) {
  const l = $('#list'), r = $('#roll'), b = $('#sbar'); if (!l || view === 'hud') return;
  const max = Math.max(0, r.scrollHeight - l.clientHeight); scr[view] = Math.min(max, Math.max(0, (scr[view] || 0) + dy));
  r.style.transform = `translateY(${-scr[view]}px)`;
  if (!max) { b.innerHTML = ''; return; }
  const H = l.clientHeight, hh = 90; b.style.cssText = `top:${l.offsetTop}px;height:${H}px`;
  b.innerHTML = `<img src="${UI}slider_handle.png" alt="" style="height:${hh}px;top:${(H - hh) * scr[view] / max}px">`;
}
function burst(g, p) { const i = document.createElement('img'); i.className = 'burst'; i.src = `own/aura_${g}.png`; i.style.left = p[0] + 'px'; i.style.top = p[1] + 'px'; $('#mandala').append(i); setTimeout(() => i.remove(), 1350); }
let tt; function toast(a, b) { const t = $('#toast'); t.innerHTML = `<b>${a}</b><span>${b}</span>`; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }

/* ---------- 提示 ---------- */
const HR = '<hr>';
function tipFor(el) {
  const D = el.dataset;
  if (D.g && D.i !== undefined) {
    const g = D.g, i = +D.i, own = S.c.filter(x => x.god === g).sort((a, b) => a.seq - b.seq), k = RING.indexOf(i + 1), m = k >= 0 ? `${HR}<b>${GOD[g].ms[k][0]}</b><div class="eff ${S.got[g] > k ? '' : 'off'}">${ico('capacity')}${GOD[g].ms[k][1]}</div>` : '';
    return own[i] ? `<b>${own[i].n} · ${GOD[g].n}祭城</b><div class="eff"><img src="own/res_${g}.png" alt="">${GOD[g].res}：每回合 +${perTurn(own[i])}</div><div class="eff bad">${ico('income')}本城收入：-30%</div><div class="eff bad">${ico('order')}公共秩序：-4</div><p>失去此城后计数回落，已领的里程碑保留。</p>${m}` : `<b>${GOD[g].n} · 第 ${i + 1} 座</b><p>还需再献 ${i + 1 - own.length} 座城</p>${m}`;
  }
  if (D.god) return `<b>${GOD[D.god].n}</b>${GOD[D.god].per.map(p => `<div class="eff">${ico(p[0])}${p[1]}：每座 +${p[2]}${p[3]}</div>`).join('')}<p>已献 ${cnt(D.god)} / 9 座</p>`;
  if (D.city !== undefined) { const c = S.c[D.city]; return `<b>${c.n}</b><div class="eff off">${ico('income')}收入：${Math.round(c.inc * (c.god ? .7 : 1))}</div>` + (c.god ? `<p>已献予${GOD[c.god].n}。可付双倍金币改献，不再给一次性资源。</p>` : `<div class="eff">${ico('capacity')}献祭立即得资源：+${instant(c)}</div><div class="eff">${ico('capacity')}每回合资源：+${perTurn(c)}</div>`); }
  if (D.bl || D.tipbl) { const id = D.bl || D.tipbl, g = id.slice(0, 3), b = GOD[g].bl[id[3] - 1], w = D.bl ? whyBless(S.u[S.su], id) : ''; return `<b>${b[0]}</b>${effs(b[1])}${w ? `<p class="red">${w}</p>` : D.bl ? `<p><img src="own/res_${g}.png" alt="" style="display:inline;width:26px;height:26px;vertical-align:-7px;object-fit:contain"> ${price(S.u[S.su], g)} ${GOD[g].res}</p>` : ''}`; }
  if (D.unit !== undefined) { const u = S.u[D.unit]; return `<b>${u.n}</b>` + (u.fit === 'x' ? '<p class="red">鬼怪不受赐福</p>' : u.evo ? `<p>${GOD[u.evo].unit.t}</p>` : `<p>赐福 ${u.b.length} / 5</p>${u.fit ? `<p>${GOD[u.fit].n}赐福价格 <span class="grn">-25%</span></p>` : ''}`); }
  if (D.tip === 'combo') return `<b>四神制衡　${G.map(cnt).join(' : ')}</b>` + COMBO.map((n, i) => `<div class="eff ${combo(i) ? '' : 'off'}"><img src="${UI}pip_${combo(i) ? 'on' : 'off'}.png" alt="">四神各 ${n} 座：${COMBOFX[i][1]}</div>`).join('') + (combo(2) ? '' : '');
  if (D.tip === 'gold') return `<b>金币</b><p>每回合 +${goldInc()}</p><p>祭城收入 -30%。每多一座祭城，下次献祭贵 200。</p>`;
  if (D.tip === 'turn') return `<b>回合 ${S.turn}</b>`;
  if (D.tipres) { const g = D.tipres; return `<b>${GOD[g].res}</b><p>用于${GOD[g].n}赐福。</p><div class="eff"><img src="own/res_${g}.png" alt="">祭城：每回合 +${resInc(g) - (combo(0) ? 4 : 0)}</div>${combo(0) ? `<div class="eff"><img src="${UI}pip_on.png" alt="">四神入席：每回合 +4</div>` : ''}`; }
  if (D.tiphud) { const g = D.tiphud, n = cnt(g), k = RING.findIndex(r => r > n); return `<b>${GOD[g].n}祭城：${n}</b>${GOD[g].per.map(p => `<div class="eff">${ico(p[0])}${p[1]}：+${n * p[2]}${p[3]}</div>`).join('')}${k >= 0 ? `${HR}<div class="eff off">${ico('capacity')}再献 ${RING[k] - n} 座：${GOD[g].ms[k][0]}</div>` : ''}`; }
  if (el.id === 'help') return `<b>${view === 'upgrade' ? '兵种升级' : '天下布武'}</b>` + (view === 'upgrade' ? '<p>选一队兵，花邪神资源加赐福，最多 5 张。</p><p>对角两神互斥：恐虐与色孽，奸奇与纳垢。</p><p>集齐同一神 5 张，蜕变为该神专属部队，占用容量。</p>' : '<p>选一座城，献给四神之一。城仍归你治下。</p><p>每神九座，按圈坐满：2、5、9 座各领一次里程碑。</p><p>四神同时坐满，另得制衡奖励。</p>');
  if (el.id === 'go') { const w = view === 'tenka' ? whyRitual(S.c[S.sc], S.sg) : whyBless(S.u[S.su], S.sb); return w ? `<p class="red">${w}</p>` : ''; }
  return '';
}
const SEL = '[data-tip],[data-tipres],[data-tiphud],[data-tipbl],[data-city],[data-unit],[data-bl],[data-god],#help,#go';
let scale = 1;
const hideTip = () => { $('#tip').style.display = 'none'; };
function showTip(el, x, y) { const h = tipFor(el), t = $('#tip'); if (!h) return hideTip(); t.innerHTML = h; t.style.display = 'block'; t.style.left = Math.min(1920 - 362, x + 22) + 'px'; if (el.dataset.tiphud) y = 172; /* 顶栏提示落到牌子下面，不挡别的计数 */
  t.style.top = Math.max(6, Math.min(1074 - t.offsetHeight, y + 18)) + 'px'; }
document.addEventListener('mousemove', e => { const el = e.target.closest && e.target.closest(SEL); if (el) showTip(el, (e.clientX - ox) / scale, (e.clientY - oy) / scale); else hideTip(); });

/* ---------- 操作 ---------- */
function go(v) { view = v; S.evo = null; if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v); render(); }
function demo(k) {
  if (k === 'turn') { S.turn++; S.gold += goldInc(); G.forEach(g => S.res[g] += resInc(g)); }
  if (k === 'take') { const c = S.pool.shift(); if (!c) { toast('尼朋已尽归治下', '没有可攻占的城'); return; } S.c.push(c); S.sc = S.c.length - 1; if (view === 'tenka') scr.tenka = 9999; toast('攻占 ' + c.n, '等级 ' + ROMAN[c.lv]); }
  if (k === 'lose') { const l = S.c.filter(c => c.god === S.sg); const c = l[l.length - 1]; if (c) { S.c.splice(S.c.indexOf(c), 1); c.god = null; S.pool.unshift(c); S.sc = Math.max(0, S.c.findIndex(x => !x.god)); toast('失去 ' + c.n, '计数回落，里程碑保留'); } else toast('没有可丢的祭城', GOD[S.sg].n + '计数为 0'); }
  if (k === 'reset') { S = fresh(); S.c.forEach(c => { if (c.god) c.seq = ++seq; }); }
  render();
}
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let el;
  if ((el = q('[data-demo]'))) return demo(el.dataset.demo);
  if (q('#evok')) { S.evo = null; return render(); }
  if (S.evo) return;
  if ((el = q('[data-go]'))) return go(el.dataset.go);
  if (q('#go')) return view === 'tenka' ? ritual() : bless();
  if ((el = q('[data-city]'))) { S.sc = +el.dataset.city; return render(); }
  if ((el = q('[data-unit]'))) { S.su = +el.dataset.unit; const u = S.u[S.su], g = u.b.length ? u.b[0].slice(0, 3) : u.fit && u.fit !== 'x' ? u.fit : S.sb.slice(0, 3); S.sb = g + ([1, 2, 3, 4, 5].find(i => !u.b.includes(g + i)) || 1); return render(); }
  if ((el = q('[data-bl]'))) { S.sb = el.dataset.bl; return render(); }
  if ((el = q('[data-god]'))) { const g = el.dataset.god; if (view === 'tenka') S.sg = g; else { const u = S.u[S.su]; S.sb = g + ([1, 2, 3, 4, 5].find(i => !u.b.includes(g + i)) || 1); } return render(); }
});
document.addEventListener('wheel', e => { if (e.target.closest('#left')) scroll(e.deltaY > 0 ? 72 : -72); });
let ox = 0, oy = 0;
function fit() { scale = Math.min(innerWidth / 1920, innerHeight / 1080); ox = (innerWidth - 1920 * scale) / 2; oy = (innerHeight - 1080 * scale) / 2; $('#stage').style.transform = `translate(${ox}px,${oy}px) scale(${scale})`; }
addEventListener('resize', fit); fit();
function boot() {
  const h = location.hash.slice(1); S.evo = null;
  if (h === 'evolve') { view = 'upgrade'; S = fresh(); S.c.forEach(c => { if (c.god) c.seq = ++seq; }); S.su = 0; S.sb = 'tze4'; bless(); return; }
  view = ['tenka', 'upgrade', 'hud'].includes(h) ? h : 'tenka'; render();
}
addEventListener('hashchange', boot); boot();
