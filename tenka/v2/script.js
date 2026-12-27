/* 天下布武 v2「金屏献城」：数据、规则、渲染 */
const V = 'vanilla/ui/skins/', EB = 'vanilla/ui/campaign ui/effect_bundles/', CG = V + 'default/chaos_gifts/',
      SK = 'vanilla/ui/campaign ui/skull_throne_rituals/dlc26_skull_throne_', C = '../shared/cards/';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const ORDER = ['k', 't', 'n', 's'], RIVAL = { k: 's', s: 'k', t: 'n', n: 't' };

/* ---------- 四神 ---------- */
const GODS = {
  k: { name: '恐虐', key: 'khorne', fin: 'kho', res: '血颅', ric: 'khorne_skulls',
    per: [['weapon_damage', '武器威力', 1], ['armour_piercing', '武器破甲杀伤', 1]],
    miles: [
      { at: 2, ic: SK + 'khorne_recruit_rank_ritual_icon', t: '近战招募等级：+2' },
      { at: 4, ic: SK + 'blood_host_ritual_icon', t: '招募：血骸武士', unit: 1 },
      { at: 7, ic: SK + 'bloodthrister_unit_ritual_icon', t: '战旗：百首幡', d: '持旗部队每击溃一支敌军，近战攻击 +4，最多 +20。' },
      { at: 10, ic: SK + 'ap_replenish_ritual_icon', t: '占领城镇后恢复 50% 移动距离' }],
    uniq: { id: 'u_kho', n: '血骸武士', ty: '近战步兵', d: [['weapon_damage', '武器威力：62'], ['armour', '护甲强度：95'], ['melee', '被动技能：『血怒』']] } },
  t: { name: '奸奇', key: 'tzeentch', fin: 'tze', res: '秘卷', ric: 'grimoires',
    per: [['ranged_damage', '远程威力', 1], ['resistance_magic', '法术抗性', 1]],
    miles: [
      { at: 2, ic: SK + 'income_postbattle_ritual_icon', t: '魔法之风储备：+15' },
      { at: 4, ic: SK + 'blood_host_ritual_icon', t: '招募：诡焰铁炮众', unit: 1 },
      { at: 7, ic: SK + 'summoned_from_beyond_ritual_icon', t: '奇物：九眼镜', d: '装备者所在军队：法术冷却 -15%，战前可看见伏兵。' },
      { at: 10, ic: SK + 'ap_replenish_ritual_icon', t: '行军姿态：秘道' }],
    uniq: { id: 'u_tze', n: '诡焰铁炮众', ty: '远程步兵', d: [['ranged_damage', '远程威力：54'], ['barrier', '魔屏：600'], ['magical_attacks', '魔法攻击']] } },
  n: { name: '纳垢', key: 'nurgle', fin: 'nur', res: '疫种', ric: 'infections',
    per: [['health_character', '生命值', 1], ['replenishment', '补员速率', 1]],
    miles: [
      { at: 2, ic: SK + 'khorne_replenish_growth_ritual_icon', t: '所有行省掌控力：+3' },
      { at: 4, ic: SK + 'blood_host_ritual_icon', t: '招募：腐疫力士', unit: 1 },
      { at: 7, ic: SK + 'summoned_from_beyond_ritual_icon', t: '战旗：瘟幡', d: '持旗部队周围的敌军持续中毒。' },
      { at: 10, ic: SK + 'khorne_replenish_army_health_ritual_icon', t: '免疫所有损耗' }],
    uniq: { id: 'u_nur', n: '腐疫力士', ty: '近战步兵', d: [['health_character', '生命值：11,200'], ['phase_posion', '中毒攻击'], ['resistance_physical', '物理抗性：15%']] } },
  s: { name: '色孽', key: 'slaanesh', fin: 'sla', res: '痴众', ric: 'devotees',
    per: [['battle_movement', '移动速度', 1], ['charge', '冲锋加成', 2]],
    miles: [
      { at: 2, ic: SK + 'income_postbattle_ritual_icon', t: '全派系外交关系：+20' },
      { at: 4, ic: SK + 'blood_host_ritual_icon', t: '招募：极乐骑众', unit: 1 },
      { at: 7, ic: SK + 'summoned_from_beyond_ritual_icon', t: '战旗：千香旗', d: '持旗部队冲锋命中后，目标领导力 -10，持续 15 秒。' },
      { at: 10, ic: SK + 'khorne_recruit_rank_ritual_icon', t: '战后可诱降败军' }],
    uniq: { id: 'u_sla', n: '极乐骑众', ty: '近战骑兵', d: [['battle_movement', '移动速度：98'], ['charge', '冲锋加成：78'], ['devastating_flanker', '属性：致命迂回者']] } }
};
/* 赐福牌：每神 5 张，图标用原版混沌赐福 1–5 级 */
const GIFTS = {
  k: [['锁颅', 'melee', '近战攻击：+8'], ['裂颅', 'weapon_damage', '武器威力：+15%'], ['兽颅', 'armour_piercing', '武器破甲杀伤：+20%'], ['龙颅', 'armour', '护甲强度：+20'], ['鬼颅', 'morale', '领导力：+15']],
  t: [['残卷', 'resistance_magic', '法术抗性：20%'], ['蓝焰卷', 'barrier', '魔屏：+300'], ['占星册', 'resistance_missile', '远程抗性：20%'], ['鸦首', 'ranged_damage', '近战与远程威力：+10%'], ['变易羽', 'magical_attacks', '允许魔法攻击']],
  n: [['腐鼻', 'health_character', '生命值：+15%'], ['赤目', 'attribute_immune_to_psychology', '属性：心理免疫'], ['烂掌', 'phase_posion', '允许中毒攻击'], ['脓颅', 'resistance_physical', '物理抗性：10%'], ['疫首', 'replenishment', '战斗中缓慢恢复']],
  s: [['彩骨', 'battle_movement', '移动速度：+12%'], ['双面', 'defence', '近战防御：+10'], ['千饰', 'charge', '冲锋加成：+30%'], ['花冠', 'attribute_fatigue_immune', '属性：体力充沛'], ['欲面', 'devastating_flanker', '属性：致命迂回者']]
};
const PRICE = [10, 15, 20, 25, 30];
const BAL = [
  { at: 1, ic: 'chaos_gifts', t: '四神资源：每回合 +2' },
  { at: 2, ic: 'undivided_points', t: '赐福花费：-20%' },
  { at: 4, ic: 'resistance_ward_save', t: '全军特效保护：5%' }];

/* ---------- 城池（名称取自 IEE 中文，屏上位置为示意） ---------- */
const CITIES = {
  ukiyo:   { n: '浮世', pv: '净土', lv: 5, x: 88.5, y: 79, own: 1, cap: 1 },
  tower:   { n: '月落之塔', pv: '净土', lv: 2, x: 79.5, y: 86.5, own: 1, k: 'shrine' },
  kaimon:  { n: '海門', pv: '大現州', lv: 3, x: 29, y: 79, own: 1 },
  takasu:  { n: '高須', pv: '大現州', lv: 3, x: 30, y: 62, own: 1 },
  umehara: { n: '梅原', pv: '大現州', lv: 2, x: 17, y: 64, own: 1 },
  tetsu:   { n: '鉄守', pv: '厚木州', lv: 4, x: 43, y: 73, own: 1, cap: 1 },
  kakure:  { n: '故隠里', pv: '厚木州', lv: 2, x: 42, y: 53, own: 1 },
  shizu:   { n: '静川', pv: '厚木州', lv: 2, x: 56, y: 63, own: 1 },
  asigawa: { n: '足川', pv: '暑沢沼', lv: 3, x: 70, y: 61, own: 1 },
  deki:    { n: '溺里', pv: '暑沢沼', lv: 2, x: 58, y: 45, own: 1 },
  fuka:    { n: '深森', pv: '幽林', lv: 1, x: 48, y: 33, own: 1, k: 'shrine' },
  maru:    { n: '丸上', pv: '幽林', lv: 3, x: 28, y: 41, own: 1 },
  palace:  { n: '天阳神宫', pv: '故廷州', lv: 5, x: 75, y: 42, own: 0, by: '白川 秀澄', cap: 1 },
  tatsu:   { n: '立波', pv: '故廷州', lv: 3, x: 64, y: 28, own: 0, by: '白川 秀澄' },
  shrine:  { n: '大社', pv: '嵐浜', lv: 4, x: 13, y: 47, own: 0, by: '御子', k: 'shrine' },
  jakken:  { n: '邪見', pv: '古弥島', lv: 3, x: 87, y: 17, own: 0, by: '清宝天尊信徒' }
};
const UNITS = {
  yari_ashigaru: ['枪足轻', '近战步兵', C + 'yari_ashigaru_0.png'], bow_ashigaru: ['弓足轻', '远程步兵', C + 'bow_ashigaru_0.png'],
  matchlock_ashigaru: ['铁炮足轻', '远程步兵', C + 'matchlock_ashigaru_0.png'], yari_samurai: ['长枪武士', '近战步兵', C + 'yari_samurai_0.png'],
  teppo_samurai: ['铁炮武士', '远程步兵', C + 'teppo_samurai_0.png'], yari_cavalry: ['枪骑马武士', '近战骑兵', C + 'yari_cavalry_0.png'],
  ronin: ['浪人', '近战步兵', 'own/u_ronin.png'], rikishi: ['力士', '近战步兵', 'own/u_rikishi.png']
};
ORDER.forEach(g => { const u = GODS[g].uniq; UNITS[u.id] = [u.n, u.ty, 'own/' + u.id + '.png', g]; });

/* ---------- 状态 ---------- */
let S, sel = { city: null, army: 0, unit: 0 }, tab = 'tenka', hover = null, queue = [];
function fresh() {
  S = { turn: 24, gold: 8460, inc: 1920, res: { k: 96, t: 34, n: 48, s: 22 },
    ded: { ukiyo: 'k', kaimon: 'k', takasu: 'k', tetsu: 't', deki: 'n', tower: 's' }, got: { k: [2], t: [], n: [], s: [], b: [1] }, held: [],
    armies: [
      { n: '久世 景隆', u: [['yari_samurai', 'k0', 'k1', 'k2', 'k3'], ['yari_samurai'], ['ronin', 'k1', 't3'], ['rikishi', 'n0', 'n3', 's1'], ['teppo_samurai', 't1', 't3'], ['matchlock_ashigaru'], ['bow_ashigaru'], ['yari_cavalry', 's0', 's2']] },
      { n: '鬼庭 重政', u: [['u_kho'], ['yari_ashigaru'], ['yari_ashigaru'], ['rikishi'], ['matchlock_ashigaru', 't0'], ['yari_cavalry']] }] };
  S.armies.forEach(a => a.u = a.u.map(([id, ...g]) => ({ id, g })));
}
const cnt = g => Object.values(S.ded).filter(x => x === g).length;
const low = () => Math.min(...ORDER.map(cnt));
const now = c => 10 + 10 * c.lv, per = c => 1 + c.lv, costOf = c => 500 * c.lv;
const income = g => Object.entries(S.ded).reduce((a, [c, x]) => a + (x === g ? per(CITIES[c]) : 0), 0) + (low() >= 1 ? 2 : 0);
const cap = g => 1 + Math.floor(cnt(g) / 2);
const used = g => S.armies.reduce((a, r) => a + r.u.filter(u => u.id === GODS[g].uniq.id).length, 0);
const price = u => Math.round(PRICE[u.g.length] * (low() >= 2 ? .8 : 1));
const gods = u => u.g.map(x => x[0]);
const nOf = (u, g) => gods(u).filter(x => x === g).length;
const fmt = n => n.toLocaleString('en-US');
const cur = () => S.armies[sel.army].u[sel.unit];

/* 不能献祭 / 不能赐福的原因；空串 = 可以 */
function whyDed(g) {
  const c = CITIES[sel.city];
  if (!c) return '先在金屏上选一座城。';
  if (!c.own) return `${c.n}由${c.by}占据，先攻下它。`;
  if (S.ded[sel.city]) return `${c.n}已献给${GODS[S.ded[sel.city]].name}，不能改献。`;
  if (S.gold < costOf(c)) return `国库不足：还差 ${fmt(costOf(c) - S.gold)}。`;
  return '';
}
function whyGift(g, i) {
  const u = cur();
  if (UNITS[u.id][3]) return '专属部队不能再加赐福牌。';
  if (u.g.includes(g + i)) return '这张牌已在此部队上。';
  if (u.g.length >= 5) return '赐福牌已满 5 张。';
  if (gods(u).includes(RIVAL[g])) return `已有${GODS[RIVAL[g]].name}赐福，与${GODS[g].name}互斥。`;
  if (nOf(u, g) === 4 && used(g) >= cap(g)) return `${GODS[g].uniq.n}容量已满：${used(g)}/${cap(g)}。每 2 座${GODS[g].name}祭城，容量 +1。`;
  if (S.res[g] < price(u)) return `${GODS[g].res}不足：还差 ${price(u) - S.res[g]}。`;
  return '';
}

/* ---------- 动作 ---------- */
function dedicate(g) {
  if (whyDed(g)) return;
  const id = sel.city, c = CITIES[id];
  S.gold -= costOf(c); S.res[g] += now(c); S.ded[id] = g; hover = null;
  const n = cnt(g), m = GODS[g].miles.find(m => m.at === n), b = BAL.find(b => b.at === low() && !S.got.b.includes(b.at));
  if (m && !S.got[g].includes(n)) { S.got[g].push(n); if (m.unit) grant(g); queue.push({ g, h: `${GODS[g].name} · 献城 ${n}`, t: m.t, ic: m.ic + '.png', d: m.unit ? (S.held.includes(g) ? '容量已满，空出后立刻入队。' : `已编入${S.armies[0].n}的军队。`) : m.d, card: m.unit && GODS[g].uniq.id }); }
  if (b) { S.got.b.push(b.at); queue.push({ h: `四神均势 · 各 ${b.at} 城`, t: b.t, ic: EB + b.ic + '.png' }); }
  render(id); setTimeout(modal, 750);
}
function grant(g) { if (used(g) >= cap(g) || S.armies[0].u.length >= 9) S.held.push(g); else S.armies[0].u.push({ id: GODS[g].uniq.id, g: [] }); }
function bless(g, i) {
  if (whyGift(g, i)) return;
  const u = cur(); S.res[g] -= price(u); u.g.push(g + i); hover = null;
  const full = nOf(u, g) === 5;
  render(null, u.g.length - 1);
  if (full) {
    const old = UNITS[u.id][0]; $('#panel').dataset.busy = 1; $('#focus').classList.add('evolve', g);
    setTimeout(() => { u.id = GODS[g].uniq.id; u.g = []; delete $('#panel').dataset.busy; render();
      queue.push({ g, evo: 1, h: '蜕变', t: GODS[g].uniq.n, sub: `原${old} · ${GODS[g].uniq.ty}`, card: u.id, rows: GODS[g].uniq.d }); modal(); }, 1500);
  }
}
function turn() {
  S.turn++; S.gold += S.inc; ORDER.forEach(g => S.res[g] += income(g));
  S.held = S.held.filter(g => { if (used(g) < cap(g) && S.armies[0].u.length < 9) { S.armies[0].u.push({ id: GODS[g].uniq.id, g: [] }); return false; } return true; });
  render();
}

/* ---------- 渲染 ---------- */
const eff = (ic, t, c = '') => `<p class="eff ${c}"><img src="${EB}${ic}.png">${t}</p>`;
const pill = (ic, t, c = '') => `<span class="pill ${c}"><img src="${ic}">${t}</span>`;
const tip = (h, b) => ` data-tip="${(`<h4>${h}</h4>` + b).replace(/"/g, '&quot;')}"`;

function render(newCity, newSlot) {
  $('#panel').className = tab; $('#panel').style.display = $('#hud').style.display = '';
  $('#stage').className = tab === 'hud' ? 'is-hud' : '';
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  $('#gold b').textContent = fmt(S.gold); $('#turn').textContent = `第 ${S.turn} 回合`;
  if (tab === 'hud') return hud();
  $('#banners').innerHTML = ORDER.map((g, i) => banner(g, i)).join('');
  if (tab === 'tenka') tenka(newCity); else upgrade(newSlot);
}

function banner(g, i) {
  const G = GODS[g], n = cnt(g), head = `<div class="cloth"></div><img class="crest" src="${V}warhammer3/great_game_ritual_anim/${G.fin}_fin.png"><h2>${G.name}</h2>`;
  const res = `<div class="res"${tip(G.res, `<p>每回合 +${income(g)}</p><p class="dim">来自 ${n} 座祭城${low() >= 1 ? '与四神均势' : ''}。用于兵种升级。</p>`)}>${pill(EB + G.ric + '.png', `${S.res[g]} <u>(+${income(g)})</u>`)}</div>`;
  if (tab === 'tenka') {
    const why = whyDed(g), c = CITIES[sel.city], can = !why, show = c && c.own && !S.ded[sel.city];
    return `<div class="banner b${i} ${g} ${show ? 'lit' : ''}" data-g="${g}">${head}
      <div class="count"${tip(`${G.name}祭城：${n}`, G.per.map(p => eff(p[0], `${p[1]}：+${p[2]}%（每城）`)).join('') + `<p class="dim">按当前持有的祭城计数。丢城回落，夺回恢复。已得的里程碑不收回。</p>`)}><b>${n}</b>${hover === g && can ? `<i>→ ${n + 1}</i>` : ''}</div>
      <div class="pers">${G.per.map(p => eff(p[0], `${p[1]}：+${p[2] * n}%`, n ? '' : 'off')).join('')}</div>
      <div class="miles">${G.miles.map((m, j) => `<div class="mile ${S.got[g].includes(m.at) || n >= m.at ? 'got' : hover === g && n + 1 === m.at ? 'next' : ''} ${j < 3 && n >= G.miles[j + 1].at ? 'thru' : ''}"${tip(`${G.name} ${m.at} 城`, `<p class="g">${m.t}</p>${m.d ? `<p>${m.d}</p>` : ''}${m.unit ? `<p class="dim">${G.uniq.ty}。容量 ${used(g)}/${cap(g)}。</p>` : ''}`)}>
        <span class="node"><img src="${m.ic}.png"></span><em>${m.at}</em><p>${m.t}</p></div>`).join('')}</div>
      ${res}
      <div class="gain">${show ? `<p class="eff"><img src="${EB}${G.ric}.png">立得 +${now(c)}</p><p class="eff"><img src="${EB}${G.ric}.png">每回合 +${per(c)}</p>` : ''}</div>
      <button class="btn-l act" ${can ? '' : 'disabled'}${tip(can ? `将${c.n}献给${G.name}` : '无法献祭', can ? `<p>花费 <img src="${V}default/icon_treasury.png">${fmt(costOf(c))}</p><p class="dim">城池仍归你统治，献后不能改献。</p>` : `<p class="r">${why}</p>`)}>献城${can ? pill(V + 'default/icon_treasury.png', fmt(costOf(c)), 'pay') : ''}</button></div>`;
  }
  const u = cur(), lock = !UNITS[u.id][3] && gods(u).includes(RIVAL[g]), evo = !!UNITS[u.id][3];
  return `<div class="banner b${i} ${g} ${lock || evo ? 'locked' : ''}" data-g="${g}">${head}${res}
    <div class="gifts">${GIFTS[g].map((f, j) => { const why = whyGift(g, j), has = u.g.includes(g + j), pr = u.g.length < 5 && !evo ? price(u) : '';
      return `<button class="gift ${has ? 'has' : ''}" data-i="${j}" ${why ? 'aria-disabled="true"' : ''}${tip(`${G.name} · ${f[0]}`, eff(f[1], f[2]) + (why ? `<p class="${has ? 'dim' : 'r'}">${why}</p>` : nOf(u, g) === 4 ? `<p class="g">第 5 张${G.name}赐福：蜕变为${G.uniq.n}</p>` : ''))}>
        <span class="gi"><img src="${CG}ritual_gift_${G.key}_rank_${j + 1}.png"><img class="hv" src="${CG}ritual_gift_hover_${G.key}_rank_${j + 1}.png"></span>
        <span class="gt"><b>${f[0]}</b><small>${f[2].replace('：', '：<br>')}</small>${has ? '<i class="tick"></i>' : pr && !lock ? `<i class="pr ${S.res[g] < pr ? 'r' : ''}"><img src="${EB}${G.ric}.png">${pr}</i>` : ''}</span></button>`; }).join('')}</div>
    ${lock ? `<div class="chain"></div>` : ''}
    <div class="uniq"${tip(G.uniq.n, `<p>${G.uniq.ty}</p>${G.uniq.d.map(d => eff(d[0], d[1])).join('')}<p class="dim">同一部队集齐 5 张${G.name}赐福后蜕变。每 2 座${G.name}祭城，容量 +1。</p>`)}><img src="own/${G.uniq.id}.png"><p><b>${G.uniq.n}</b><span class="${used(g) >= cap(g) ? 'r' : ''}"><img src="${EB}unit_capacity.png">${used(g)}/${cap(g)}</span></p></div></div>`;
}

function tenka(newCity) {
  $('#stains').innerHTML = Object.entries(S.ded).map(([id, g]) => stain(id, g, id === newCity ? 'grow' : '')).join('') + (hover && sel.city && !whyDed(hover) ? stain(sel.city, hover, 'ghost') : '');
  $('#cities').innerHTML = Object.entries(CITIES).map(([id, c]) => {
    const g = S.ded[id], k = !c.own ? (c.k === 'shrine' ? 'shrine' : c.cap ? 'keep' : 'castle') : c.k || (c.cap ? 'keep' : 'castle');
    return `<button class="city ${sel.city === id ? 'on' : ''} ${c.own ? '' : 'foe'} ${g ? 'ded' : ''}" data-c="${id}" style="left:${c.x}%;top:${c.y}%"${tip(c.n, `<p class="dim">${c.pv} · ${c.lv} 级</p>` + (!c.own ? `<p class="r">由${c.by}占据</p>` : g ? eff(GODS[g].ric, `已献${GODS[g].name}：每回合 +${per(c)}`) : `<p>献城花费 <img src="${V}default/icon_treasury.png">${fmt(costOf(c))}</p>`))}>
      <span class="ring"></span><img class="bld ${k}" src="own/${k}.png">${g ? `<img class="mark" src="${CG}icon_chaos_gifts_${GODS[g].key}.png">` : ''}<b>${c.n}</b></button>`; }).join('');
  const c = CITIES[sel.city], g = S.ded[sel.city];
  $('#city').innerHTML = c ? `<h3>${c.n}</h3><img class="pic" src="own/${c.k || (c.cap ? 'keep' : 'castle')}.png">
      <div class="info"><p>${c.pv} · ${c.lv} 级</p>${!c.own ? `<p class="r">由${c.by}占据</p><p class="dim">攻下后才能献城。</p>`
      : g ? `<p>已献给 <b class="c-${g}">${GODS[g].name}</b></p>${eff(GODS[g].ric, `${GODS[g].res}：每回合 +${per(c)}`)}`
      : `<p>献城花费 <span class="cost ${S.gold < costOf(c) ? 'r' : ''}"><img src="${V}default/icon_treasury.png">${fmt(costOf(c))}</span></p><p class="ask">选一面神旗献出此城</p>`}</div>`
    : `<h3>选择城池</h3><p class="none">在金屏上选一座未献的城。</p>`;
  const m = low();
  $('#balance').innerHTML = `<h3>四神均势</h3><div class="ratio">${ORDER.map((g, i) => `<b class="g${i}">${cnt(g)}</b>`).join('')}</div>
    <div class="bal">${BAL.map(b => `<p class="eff ${m >= b.at ? '' : 'off'}"><em>各 ${b.at}</em><img src="${EB}${b.ic}.png">${b.t}</p>`).join('')}</div>`;
}
const stain = (id, g, cl) => { const c = CITIES[id], z = c.lv >= 4 ? 330 : 270; return `<div class="stain ${g} ${cl}" style="--x:${c.x / 100 * 880}px;--y:${c.y / 100 * 587 - 6}px;--z:${z}px"></div>`; };

function upgrade(newSlot) {
  const u = cur(), U = UNITS[u.id], evo = U[3];
  $('#slots').innerHTML = [0, 1, 2, 3, 4].map(i => { const x = u.g[i], g = x && x[0], f = x && GIFTS[g][x[1]];
    if (evo) return `<div class="slot full ${evo}"><img class="gi" src="${CG}ritual_gift_${GODS[evo].key}_rank_${i + 1}.png"><b>${GIFTS[evo][i][0]}</b></div>`;
    return x ? `<div class="slot full ${g} ${i === newSlot ? 'drop' : ''}"${tip(`${GODS[g].name} · ${f[0]}`, eff(f[1], f[2]))}><img class="gi" src="${CG}ritual_gift_${GODS[g].key}_rank_${+x[1] + 1}.png"><b>${f[0]}</b><small>${f[2].replace('：', '：<br>')}</small></div>`
      : `<div class="slot"${tip('空牌位', '<p>从两侧神旗上选一张赐福牌。</p>')}><img class="gi" src="${CG}ritual_empty_slot_undivided.png">${i === u.g.length ? `<b class="dim">第 ${i + 1} 张</b>` : ''}</div>`; }).join('');
  const lead = ORDER.map(g => [nOf(u, g), g]).sort((a, b) => b[0] - a[0])[0], g = lead[0] ? lead[1] : null;
  const left = evo ? eff('khorne_points', `${GODS[evo].name}专属部队`, 'w') + GODS[evo].uniq.d.map(d => eff(d[0], d[1])).join('') : u.g.length ? u.g.map(x => eff(GIFTS[x[0]][x[1]][1], GIFTS[x[0]][x[1]][2])).join('') : '<p class="none">尚无赐福。</p>';
  const mixed = u.g.length === 5 && !evo && lead[0] < 5;
  const right = evo ? `<p class="none">已蜕变，不再加牌。</p>` : g ? `<h5>${mixed ? '混合赐福' : '蜕变'}</h5>${ORDER.filter(x => nOf(u, x)).map(x => `<p class="prog"><img src="${CG}icon_chaos_gifts_${GODS[x].key}.png">${GODS[x].name} ${nOf(u, x)}/5</p>`).join('')}${mixed ? '<p class="none">保留 5 张牌的效果。</p>' : lead[0] === 5 ? `<p class="goal">化为 <b>${GODS[g].uniq.n}</b></p>` : 5 - lead[0] <= 5 - u.g.length ? `<p class="goal">再 ${5 - lead[0]} 张${GODS[g].name}<br>蜕变为 <b>${GODS[g].uniq.n}</b></p>` : '<p class="none">已无法蜕变。</p>'}` : '<h5>蜕变</h5><p class="none">集齐同一神 5 张赐福，<br>化为该神专属部队。</p>';
  const goal = !evo && g && !mixed && 5 - lead[0] <= 5 - u.g.length;
  $('#focus').className = ''; $('#focus').innerHTML = `<div class="fl"><h3>${U[0]}</h3><p class="dim">${U[1]}</p>${left}</div>
    <div class="fc"><img class="card" src="${U[2]}"><div class="flare"></div></div>
    <div class="fr">${right}${goal ? `<img class="card next" src="own/${GODS[g].uniq.id}.png">` : ''}</div>`;
  $('#army').innerHTML = `<div class="tabs2">${S.armies.map((a, i) => `<button class="btn-m ${i === sel.army ? 'on' : ''}" data-a="${i}">${a.n}</button>`).join('')}</div>
    <div class="row">${S.armies[sel.army].u.map((x, i) => `<button class="uc ${i === sel.unit ? 'on' : ''}" data-u="${i}"${tip(UNITS[x.id][0], `<p class="dim">${UNITS[x.id][1]}</p>` + (UNITS[x.id][3] ? `<p class="g">${GODS[UNITS[x.id][3]].name}专属部队</p>` : x.g.length ? x.g.map(y => eff(GIFTS[y[0]][y[1]][1], GIFTS[y[0]][y[1]][2])).join('') : '<p>尚无赐福</p>'))}><img src="${UNITS[x.id][2]}"><span class="fr2"></span><span class="pips">${(UNITS[x.id][3] ? [UNITS[x.id][3]] : gods(x)).map(y => `<img src="${CG}icon_chaos_gifts_${GODS[y].key}.png">`).join('')}</span></button>`).join('')}</div>`;
}

function modal() {
  const q = queue.shift(), M = $('#modal'); if (!q) { M.className = ''; M.innerHTML = ''; return; }
  M.className = 'show ' + (q.g || '') + (q.evo ? ' evo' : '');
  M.innerHTML = `<div class="box"><h3>${q.h}</h3>${q.card ? `<div class="mc"><div class="halo ${q.g}"></div><img class="card" src="${UNITS[q.card][2]}"></div>` : `<img class="mi" src="${q.ic}">`}
    <h2>${q.t}</h2>${q.sub ? `<p class="dim">${q.sub}</p>` : ''}${q.rows ? `<div class="rows">${q.rows.map(r => eff(r[0], r[1])).join('')}</div>` : ''}${q.d ? `<p>${q.d}</p>` : ''}
    <button class="rnd-l ok"><i></i></button></div>`;
}

/* 战役顶栏 */
function hud() {
  $('#hud').innerHTML = `<div class="shot"></div>
    <div class="top"><span class="tl"></span><span class="tm"><img src="${V}default/icon_treasury.png">${fmt(S.gold)} <u>(+${fmt(S.inc)})</u></span><span class="tr"></span></div>
    <button class="quad"${tip('天下布武', ORDER.map(g => `<h5 class="c-${g}">${GODS[g].name} ${cnt(g)}</h5>` + GODS[g].per.map(p => eff(p[0], `${p[1]}：+${p[2] * cnt(g)}%`)).join('')).join('') + '<p class="dim">点击打开派系面板。</p>')}>
      ${ORDER.map((g, i) => `<b class="g${i}">${cnt(g)}</b>`).join('')}</button>
    <div class="ress">${ORDER.map(g => pill(EB + GODS[g].ric + '.png', `${S.res[g]} <u>(+${income(g)})</u>`)).join('')}</div>
    <div class="events"><h4>事件信息</h4>${[['献城完成', '高須 归于恐虐', 'k'], ['献城完成', '溺里 归于纳垢', 'n'], ['四神均势', '四神资源：每回合 +2', ''], ['蜕变', '血骸武士 加入鬼庭 重政', 'k'], ['里程碑', '近战招募等级：+2', 'k'], ['献城完成', '月落之塔 归于色孽', 's']].map(e => `<p><img src="${CG}icon_chaos_gifts_${e[2] ? GODS[e[2]].key : 'undivided'}.png"><span>${e[0]}<b>${e[1]}</b></span></p>`).join('')}</div>`;
  const q = $('.quad'); showTip(q);
}

/* ---------- 事件 ---------- */
function showTip(el, ev) {
  const T = $('#tip'); if (!el) { T.className = ''; return; }
  T.innerHTML = el.dataset.tip; T.className = 'show';
  const k = $('#stage').getBoundingClientRect().width / 1920, r = el.getBoundingClientRect(), o = $('#stage').getBoundingClientRect();
  let x = (r.right - o.left) / k + 8, y = (r.top - o.top) / k; if (el.classList.contains('quad')) { x = (r.left - o.left + r.width / 2) / k - T.offsetWidth / 2; y = (r.bottom - o.top) / k + 44; }
  if (x + T.offsetWidth > 1910) x = (r.left - o.left) / k - T.offsetWidth - 8;
  T.style.left = Math.max(8, x) + 'px'; T.style.top = Math.max(8, Math.min(y, 1036 - T.offsetHeight)) + 'px';
}
document.addEventListener('mouseover', e => {
  const b = e.target.closest('.act'), g = b && !b.disabled ? b.closest('.banner').dataset.g : null;
  if (tab === 'tenka' && g !== hover && !$('#modal').className) { hover = g; render(); }
  showTip(e.target.closest('[data-tip]'));
});
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let b;
  if ($('#panel').dataset.busy) return;
  if (b = q('.ok')) { showTip(); return modal(); }
  if (b = q('#demo button')) { const d = b.dataset.d; if (d === 'turn') turn(); if (d === 'gold') { S.gold += 5000; render(); } if (d === 'reset') { fresh(); sel = { city: 'asigawa', army: 0, unit: 0 }; queue = []; modal(); render(); } if (d === 'hud' || d === 'tenka') location.hash = d; return; }
  if ($('#modal').className) return;
  if (b = q('[data-tab]')) return location.hash = b.dataset.tab;
  if (q('.quad')) return location.hash = 'tenka';
  if (q('#backbtn')) return location.hash = 'hud';
  if (b = q('.city')) { sel.city = b.dataset.c; return render(); }
  if (b = q('.act')) { const g = b.closest('.banner').dataset.g; if (!b.disabled) dedicate(g); return; }
  if (b = q('.gift')) return bless(b.closest('.banner').dataset.g, +b.dataset.i);
  if (b = q('[data-a]')) { sel.army = +b.dataset.a; sel.unit = 0; return render(); }
  if (b = q('[data-u]')) { sel.unit = +b.dataset.u; return render(); }
});
function route() { showTip(); const h = location.hash.slice(1); tab = h === 'upgrade' || h === 'hud' ? h : h === 'evolve' ? 'upgrade' : 'tenka'; render(); if (h === 'evolve') { fresh(); sel.army = sel.unit = 0; render(); bless('k', 4); } }
function fit() { const k = Math.min(innerWidth / 1920, innerHeight / 1080); $('#stage').style.transform = `translate(${(innerWidth - 1920 * k) / 2}px,${(innerHeight - 1080 * k) / 2}px) scale(${k})`; }
$('#help').dataset.tip = '<h4>天下布武</h4><p>献城：选城，再选神旗。每城立得一笔资源，此后每回合产出。</p><p>兵种升级：花资源给部队加赐福牌，最多 5 张。</p><p>恐虐与色孽、奸奇与纳垢不能在同一部队上共存。</p>';
addEventListener('hashchange', route); addEventListener('resize', fit);
fresh(); sel.city = 'asigawa'; fit(); route();
