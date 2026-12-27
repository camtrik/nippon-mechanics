'use strict';
/* ---------- 数据 ---------- */
const V = 'vanilla/ui/skins/default/', CG = V + 'chaos_gifts/', EB = 'vanilla/ui/campaign ui/effect_bundles/';
const GO = ['kho', 'tze', 'nur', 'sla'];
const G = {
  kho: { n: '恐虐', long: 'khorne', res: '战血', foe: 'sla', ri: EB + 'khorne_points.png',
    per: [['weapon_damage', '武器威力', 1], ['armour_piercing', '武器破甲杀伤', 1]],
    unit: 'u_kho', un: '赤颅武者',
    mil: [{ at: 2, t: '赤颅武者', k: 'unit', e: [['merc_replen', '立即招募：赤颅武者 1 队']] },
      { at: 5, t: '血海大纛', k: '战旗', e: [['weapon_damage', '武器威力：+15%'], ['charge', '被动技能：『狂暴』']] },
      { at: 9, t: '杀伐不息', k: '派系', e: [['campaign_movement', '获胜后战役移动范围恢复：+25%']] }],
    cards: [['饮血', 'melee', '近战攻击：+8'], ['碎颅', 'armour_piercing', '武器破甲杀伤：+20%'], ['血铠', 'armour', '护甲：+15'], ['怒面', 'charge', '冲锋加成：+20%'], ['狂颅', 'weapon_damage', '被动技能：『狂暴』']] },
  tze: { n: '奸奇', long: 'tzeentch', res: '诡焰', foe: 'nur', ri: EB + 'tzeentch_points.png',
    per: [['armour_piercing_ranged', '远程破甲杀伤', 1], ['icon_stat_reload_time_force', '装弹时间降低', 1]],
    unit: 'u_tze', un: '幻火铁炮众',
    mil: [{ at: 2, t: '幻火铁炮众', k: 'unit', e: [['merc_replen', '立即招募：幻火铁炮众 1 队']] },
      { at: 5, t: '千目镜', k: '附魔物品', e: [['magic', '魔法之风法力储量：+15'], ['barrier', '魔屏生命值：所属军队+15%']] },
      { at: 9, t: '早有定数', k: '派系', e: [['income', '献城费用：-50%']] }],
    cards: [['幻焰', 'ranged_damage', '武器与远程威力：+12%'], ['千目', 'resistance_missile', '远程抗性：+15%'], ['晶壁', 'barrier', '魔屏生命值：+20%'], ['魔火绳', 'magical_attacks', '解锁属性：魔法攻击'], ['命爪', 'resistance_magic', '法术抗性：+20%']] },
  nur: { n: '纳垢', long: 'nurgle', res: '腐种', foe: 'tze', ri: EB + 'nurgle_points.png',
    per: [['health_character', '生命值', 1], ['replenishment', '补员速率', 1]],
    unit: 'u_nur', un: '腐岳力士',
    mil: [{ at: 2, t: '腐岳力士', k: 'unit', e: [['merc_replen', '立即招募：腐岳力士 1 队']] },
      { at: 5, t: '疫蝇幡', k: '战旗', e: [['resistance_physical', '物理抗性：+10%'], ['phase_witch_elf_poison', '接触效果：『中毒』']] },
      { at: 9, t: '不朽之躯', k: '派系', e: [['variable_upkeep', '维护费：所有部队-10%']] }],
    cards: [['腐心', 'health_character', '生命值：+15%'], ['疫镰', 'phase_witch_elf_poison', '接触效果：『中毒』'], ['锈腹', 'resistance_physical', '物理抗性：+10%'], ['蝇群', 'defence', '近战防御：+8'], ['菌颅', 'attribute_causes_fear', '解锁属性：引发恐惧']] },
  sla: { n: '色孽', long: 'slaanesh', res: '魅香', foe: 'kho', ri: EB + 'slaanesh_points.png',
    per: [['battle_movement', '移动速度', 1], ['charge', '冲锋加成', 2]],
    unit: 'u_sla', un: '艳刃浪人',
    mil: [{ at: 2, t: '艳刃浪人', k: 'unit', e: [['merc_replen', '立即招募：艳刃浪人 1 队']] },
      { at: 5, t: '鸩香炉', k: '附魔物品', e: [['morale', '领导力：附近敌军-6']] },
      { at: 9, t: '极乐行军', k: '派系', e: [['campaign_movement', '战役移动范围：所有军队+15%']] }],
    cards: [['月距', 'battle_movement', '移动速度：+15%'], ['薄刃', 'weapon_damage', '武器威力：+15%'], ['无垢面', 'defence', '近战防御：+10'], ['魅香', 'morale', '领导力：+10'], ['月舌', 'charge', '冲锋加成：+25%']] }
};
const EVO = {
  kho: { d: '甲已长进肉里，摘不下来了。', s: [['生命值', 8640], ['护甲', 100], ['领导力', 90], ['移动速度', 38], ['近战攻击', 58], ['近战防御', 26], ['武器威力', 64], ['冲锋加成', 46]], e: [['charge', '被动技能：『狂暴』'], ['armour_piercing', '破甲'], ['attribute_causes_fear', '引发恐惧']] },
  tze: { d: '弹丸出膛之前，结果已经写好。', s: [['生命值', 6320], ['护甲', 70], ['领导力', 75], ['移动速度', 34], ['射程范围', 160], ['近战防御', 30], ['远程威力', 148], ['弹药', 22]], e: [['barrier', '魔屏生命值：1,200'], ['magical_attacks', '魔法攻击'], ['armour_piercing_ranged', '破甲远程']] },
  nur: { d: '倒不下的横纲，土俵早已烂透。', s: [['生命值', 11200], ['护甲', 60], ['领导力', 100], ['移动速度', 26], ['近战攻击', 38], ['近战防御', 44], ['武器威力', 58], ['冲锋加成', 18]], e: [['phase_witch_elf_poison', '接触效果：『中毒』'], ['resistance_physical', '物理抗性：25%'], ['attribute_causes_fear', '引发恐惧']] },
  sla: { d: '他只在意下一刀够不够美。', s: [['生命值', 6880], ['护甲', 55], ['领导力', 80], ['移动速度', 52], ['近战攻击', 62], ['近战防御', 48], ['武器威力', 52], ['冲锋加成', 58]], e: [['armour_piercing', '破甲'], ['battle_movement', '地形适性'], ['weapon_damage', '对步兵加成：+16']] }
};
const BAL = [
  { at: 1, t: '四席俱全', e: [['undivided_points', '赐福消耗：-20%']] },
  { at: 3, t: '左右逢源', e: [['undivided_points', '宿敌神赐福可施加于同一部队']] },
  { at: 5, t: '反客为主', e: [['undivided_points', '每回合赐福资源：+50%']] }];
const COST = [10, 15, 20, 25, 30];
/* 城：t cap 首府 / port 港 / minor；own 我方；g 归属；x y 为棋子底座中心 */
const CITY0 = [
  { id: 'ukiyo', n: '浮世', t: 'cap', own: 1, g: 'kho', x: 1335, y: 882 },
  { id: 'tetsu', n: '鉄守', t: 'port', own: 1, g: 'kho', x: 395, y: 890 },
  { id: 'tsuki', n: '月落之塔', t: 'minor', own: 1, g: 'tze', x: 1570, y: 852 },
  { id: 'tani', n: '谷矢城', t: 'minor', own: 1, g: 'nur', x: 560, y: 838 },
  { id: 'shizu', n: '静川', t: 'minor', own: 1, g: null, x: 455, y: 782 },
  { id: 'kokaku', n: '古隠里', t: 'port', own: 1, g: null, x: 745, y: 885 },
  { id: 'takasu', n: '高巣', t: 'cap', own: 1, g: null, x: 882, y: 826 },
  { id: 'kaimon', n: '海門', t: 'port', own: 1, g: null, x: 1003, y: 892 },
  { id: 'umehara', n: '梅原', t: 'minor', own: 1, g: null, x: 1172, y: 836 },
  { id: 'jingu', n: '天阳神宫', t: 'cap', own: 0, x: 1245, y: 768 },
  { id: 'tatsu', n: '辰湊', t: 'port', own: 0, x: 1392, y: 778 },
  { id: 'shinboku', n: '御神木', t: 'cap', own: 0, x: 1082, y: 758 },
  { id: 'taisha', n: '大社', t: 'cap', own: 0, x: 640, y: 768 },
  { id: 'fuka', n: '深森', t: 'minor', own: 0, x: 1490, y: 742 },
  { id: 'jakken', n: '邪見', t: 'cap', own: 0, x: 800, y: 750 }];
const INST = { minor: 20, port: 20, cap: 35 }, YIELD = { minor: 3, port: 3, cap: 5 }, FEE = { minor: 1500, port: 1500, cap: 3000 }, TAX = { minor: 240, port: 320, cap: 480 };
const TN = { minor: '城镇', port: '港口', cap: '行省首府' };
const UNIT0 = [
  { n: '赤颅武者', c: 'u_kho', evo: 'kho', b: [0, 1, 2, 3, 4].map(i => 'kho' + i), r: 3 },
  { n: '长枪武士', c: 'yari_samurai_0', b: ['kho0', 'kho1', 'kho2', 'kho3'], r: 7 },
  { n: '铁炮武士', c: 'teppo_samurai_0', b: ['kho0', 'tze0'], r: 5 },
  { n: '雷刃旗本', c: 'hatamoto_raijin_0', b: [], r: 6 },
  { n: '骑马武士', c: 'yari_cavalry_0', b: ['sla0'], r: 4 },
  { n: '浪人众', c: 'akatsuki_shu_0', b: [], r: 5 },
  { n: '铁炮足轻', c: 'matchlock_ashigaru_0', b: ['tze0', 'tze1'], r: 3 },
  { n: '弓足轻', c: 'bow_ashigaru_0', b: [], r: 2 },
  { n: '长枪足轻', c: 'yari_ashigaru_0', b: ['kho2', 'nur0'], r: 2 },
  { n: '长枪足轻', c: 'yari_ashigaru_0', b: [], r: 1 },
  { n: '国崩鬼', c: 'kunikuzushi_oni_0', b: [], r: 4, no: '妖怪不受赐福' },
  { n: '稻荷神使', c: 'inari_fox_0', b: [], r: 3, no: '神使不受赐福' }];

/* ---------- 状态与规则 ---------- */
let S;
function fresh() {
  S = { turn: 38, gold: 9800, res: { kho: 46, tze: 34, nur: 30, sla: 0 }, city: CITY0.map(c => ({ ...c })), unit: UNIT0.map(u => ({ ...u, b: [...u.b] })),
    claimed: { kho: 1, tze: 0, nur: 0, sla: 0 }, bal: 0, selC: 'umehara', selG: 'sla', selU: 1, selB: 'kho4', log: [{ i: G.kho.ri, t: '献城：鉄守归恐虐' }, { i: V + 'icon_alert_message.png', t: '里程碑：招募赤颅武者' }] };
}
fresh();
const $ = s => document.querySelector(s), fmt = n => n.toLocaleString('en-US'), sg = n => (n >= 0 ? '+' : '') + n;
const cnt = g => S.city.filter(c => c.own && c.g === g).length;
const top4 = () => Math.max(...GO.map(cnt)), min4 = () => Math.min(...GO.map(cnt));
const neglect = g => 5 * (top4() - cnt(g));
const instant = (c, g) => INST[c.t] + neglect(g);
const boost = () => S.bal >= 3 ? 1.5 : 1;
const income = g => Math.floor(S.city.filter(c => c.own && c.g === g).reduce((a, c) => a + YIELD[c.t], 0) * boost());
const goldInc = () => 420 + S.city.filter(c => c.own).reduce((a, c) => a + Math.round(TAX[c.t] * (c.g ? .75 : 1)), 0);
const fee = c => FEE[c.t] * (S.claimed.tze >= 3 ? .5 : 1);
const cap = g => cnt(g), used = g => S.unit.filter(u => u.evo === g).length;
const price = u => u.b.length >= 5 ? null : Math.round(COST[u.b.length] * (S.bal >= 1 ? .8 : 1));
const bg = id => id.slice(0, 3), bi = id => +id[3], card = id => G[bg(id)].cards[bi(id)];
/* 牌不能用的原因；null = 可用 */
function why(u, id) {
  const g = bg(id);
  if (u.no) return u.no;
  if (u.evo) return '已蜕变';
  if (u.b.includes(id)) return '已持有此牌';
  if (u.b.length >= 5) return '赐福牌已满：5/5';
  const foe = G[g].foe;
  if (S.bal < 2 && u.b.some(b => bg(b) === foe)) return `已受${G[foe].n}赐福，与${G[g].n}互斥`;
  if (u.b.length === 4 && u.b.every(b => bg(b) === g) && used(g) >= cap(g)) return `${G[g].un}容量已满：${used(g)}/${cap(g)}`;
  const p = price(u);
  if (S.res[g] < p) return `${G[g].res}不足：还差 ${p - S.res[g]}`;
  return null;
}
function whyCity() {
  const c = S.city.find(c => c.id === S.selC);
  if (!c) return '先选一座城';
  if (c.g) return '此城已献';
  if (!S.selG) return '选择受献之神';
  if (S.gold < fee(c)) return `金币不足：还差 ${fmt(fee(c) - S.gold)}`;
  return null;
}
function checkMilestones() {
  for (const g of GO) while (S.claimed[g] < 3 && cnt(g) >= G[g].mil[S.claimed[g]].at) {
    const m = G[g].mil[S.claimed[g]++];
    if (m.k === 'unit') S.unit.unshift({ n: G[g].un, c: G[g].unit, evo: g, b: [0, 1, 2, 3, 4].map(i => g + i), r: 1 }), S.selU++;
    S.log.unshift({ i: G[g].ri, t: `里程碑：${m.k === 'unit' ? '招募' : ''}${m.t}` });
    toast(CG + `ritual_gift_${G[g].long}_rank_${[1, 3, 5][S.claimed[g] - 1]}.png`, `${G[g].n} ${m.at} 城`, m.t, m.e);
  }
  while (S.bal < 3 && min4() >= BAL[S.bal].at) {
    const m = BAL[S.bal++]; S.log.unshift({ i: EB + 'undivided_points.png', t: `四神均势：${m.t}` });
    toast(CG + `ritual_gift_undivided_rank_${[1, 3, 5][S.bal - 1]}.png`, `四神各 ${m.at} 城`, m.t, m.e);
  }
}
function devote() {
  if (whyCity()) return;
  const c = S.city.find(c => c.id === S.selC), g = S.selG;
  S.gold -= fee(c); S.res[g] += instant(c, g); c.g = g; S.selG = null;
  S.log.unshift({ i: G[g].ri, t: `献城：${c.n}归${G[g].n}` });
  checkMilestones(); render(); pulse('#city_' + c.id, 'born'); pulse('#seat_' + g + ' .num', 'pop');
}
function bless() {
  const u = S.unit[S.selU], id = S.selB; if (!u || !id || why(u, id)) return;
  const g = bg(id); S.res[g] -= price(u); u.b.push(id); S.selB = null;
  const evo = u.b.length === 5 && u.b.every(b => bg(b) === g);
  render(); pulse('#slot' + (u.b.length - 1), 'born');
  if (evo) { const old = { n: u.n, c: u.c }; u.evo = g; u.n = G[g].un; u.c = G[g].unit; S.log.unshift({ i: G[g].ri, t: `蜕变：${old.n}成为${u.n}` }); setTimeout(() => evolve(g, old, u), NOANIM ? 0 : 650); }
}
function nextTurn() { S.turn++; S.gold += goldInc(); GO.forEach(g => S.res[g] += income(g)); render(); }
function conquer() { const c = S.city.find(c => !c.own); if (!c) return; c.own = 1; c.g = null; S.selC = c.id; S.log.unshift({ i: V + 'icon_alert_message.png', t: `攻占：${c.n}` }); render(); pulse('#city_' + c.id, 'born'); }
function lose() { const l = S.city.filter(c => c.own && c.g); const c = l[l.length - 1]; if (!c) return; S.log.unshift({ i: V + 'icon_alert_message.png', t: `失守：${c.n}` }); c.own = 0; c.g = null; if (S.selC === c.id) S.selC = null; render(); }

/* ---------- 绘制 ---------- */
const NOANIM = /noanim/.test(location.hash);
const eff = (i, t, cls = 'up') => `<div class="eff ${cls}"><img src="${EB + i}.png">${t}</div>`;
const pulse = (s, c) => { const e = $(s); if (e) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); } };
const cityImg = c => c.g ? `own/castle_${c.g}.png` : `own/castle_${c.t}.png`;
const pill = (id, img, v, inc) => `<div class="pill" data-tip="${id}"><img class="pi" src="${img}"><b>${fmt(v)}</b><i>(${sg(inc)})</i></div>`;
const ratio = () => GO.map(g => `<span class="rg" data-tip="god:${g}"><img src="${CG}icon_chaos_gifts_${G[g].long}.png"><b>${cnt(g)}</b></span>`).join('<em>:</em>');

function render() {
  document.body.dataset.page = page;
  $('#res').innerHTML = pill('gold', V + 'icon_treasury.png', S.gold, goldInc()) + GO.map(g => pill('res:' + g, G[g].ri, S.res[g], income(g))).join('');
  $('#ratio').innerHTML = `<div class="rr">${ratio()}</div><div class="bal">${BAL.map((m, i) => `<img data-tip="bal:${i}" class="${S.bal > i ? 'got' : ''}" src="${CG}${S.bal > i ? `ritual_gift_undivided_rank_${[1, 3, 5][i]}` : 'ritual_slot_locked_objective_undivided'}.png">`).join('')}</div>`;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.go === page));
  renderTenka(); renderUp(); renderHud();
}
function renderTenka() {
  const c = S.city.find(c => c.id === S.selC), can = c && !c.g;
  $('#seats').innerHTML = GO.map((g, i) => {
    const n = cnt(g), d = G[g];
    return `<div class="seat ${S.selG === g ? 'on' : ''} ${S.selG && S.selG !== g ? 'off' : ''} ${can ? 'can' : ''}" id="seat_${g}" data-seat="${g}" style="left:${SEATX[i] - 215}px">
      <div class="plate"><img class="gi" src="${CG}icon_chaos_gifts_${d.long}.png" data-tip="god:${g}"><div class="gn">${d.n}</div><div class="num" data-tip="god:${g}">${n}</div>
      <div class="per">${d.per.map(p => eff(p[0], `${p[1]}：+${n * p[2]}%`, n ? 'up' : 'nil')).join('')}</div>
      <div class="track"><div class="bk"></div><div class="fl" style="width:${Math.min(n, 9) / 9 * 318}px;background-image:url(${CG}souls_bar_fill_${d.long}.png)"></div><div class="fr"></div>
      ${d.mil.map((m, k) => `<div class="node ${S.claimed[g] > k ? 'got' : ''}" style="left:${m.at / 9 * 318}px" data-tip="mil:${g}:${k}"><img src="${CG}ritual_gift_${d.long}_rank_${[1, 3, 5][k]}.png"><span>${m.at}</span></div>`).join('')}</div></div>
      ${can ? `<div class="bid" data-tip="bid:${g}"><img src="${d.ri}">+${instant(c, g)}</div>` : ''}</div>`;
  }).join('');
  document.querySelectorAll('.lit').forEach(e => { e.classList.toggle('on', e.dataset.g === S.selG); });
  $('#shade').classList.toggle('on', !!S.selG);
  $('#cities').innerHTML = S.city.map(c => `<div class="city ${c.t} ${c.own ? '' : 'foe'} ${c.g ? 'given' : ''} ${S.selC === c.id ? 'on' : ''}" id="city_${c.id}" style="left:${c.x}px;top:${c.y}px;z-index:${c.y};--s:${(.7 + (c.y - 745) / 150 * .34).toFixed(2)}" ${c.own ? `data-city="${c.id}"` : ''} data-tip="city:${c.id}">
    <img class="ring" src="${CG}ritual_light.png"><img class="cs" src="${cityImg(c)}"><div class="cn">${c.g ? `<img src="${EB}attribute_mark_${G[c.g].long}.png">` : ''}${c.n}</div></div>`).join('');
  const w = whyCity(), g = S.selG; let h = '';
  if (!c) h = '<div class="ask">选择桌上一座城</div>';
  else if (c.g) h = `<div class="ci"><img src="${cityImg(c)}"><div><b>${c.n}</b><span>${TN[c.t]}　已献${G[c.g].n}</span></div></div><div class="gain">${eff(G[c.g].long + '_points', `${G[c.g].res}：每回合+${Math.floor(YIELD[c.t] * boost())}`)}</div><div class="lossx">${eff('income', '城镇收入：-25%', 'down')}${eff('corruption_' + G[c.g].long, `${G[c.g].n}腐蚀：+3`, 'down')}</div>`;
  else h = `<div class="ci"><img src="${cityImg(c)}"><div><b>${c.n}</b><span>${TN[c.t]}</span></div></div>` + (g ? `<div class="gain">${eff(G[g].long + '_points', `${G[g].res}：+${instant(c, g)}`)}${eff(G[g].long + '_points', `${G[g].res}：每回合+${Math.floor(YIELD[c.t] * boost())}`)}</div>
    <div class="lossx">${eff('income', '城镇收入：-25%', 'down')}${eff('corruption_' + G[g].long, `${G[g].n}腐蚀：+3`, 'down')}</div>` : '<div class="ask in">将此城献给哪一席？</div>');
  $('#act').innerHTML = h + (c && c.g ? '' : `<button class="btn ${w ? 'dis' : ''}" id="devote" data-tip="devote">献祭${c && g ? `给${G[g].n}` : ''}</button>${c ? `<div class="cost ${S.gold < fee(c) ? 'bad' : ''}"><img src="${V}icon_treasury.png">${fmt(fee(c))}</div>` : ''}`);
}
function cardHtml(id, cls, tip) { return `<div class="bc ${cls || ''}" ${tip || ''}><img src="own/card_${id}.png"><img class="cf" src="${V}unit_card_frame_plain.png"><span>${card(id)[0]}</span></div>`; }
function renderUp() {
  const u = S.unit[S.selU], p = price(u);
  $('#hands').innerHTML = GO.map(g => {
    const d = G[g], shut = u.no || u.evo || (S.bal < 2 && u.b.some(b => bg(b) === d.foe)), mine = u.b.filter(b => bg(b) === g).length;
    return `<div class="hand h_${g} ${shut ? 'shut' : ''}"><img class="arm" src="own/hand_${g}.png"><div class="hh" data-tip="god:${g}"><img src="${CG}icon_chaos_gifts_${d.long}.png"><b>${d.n}</b></div>
      <div class="cards">${d.cards.map((_, i) => { const id = g + i, w = why(u, id), has = u.b.includes(id); return has ? `<div class="bc gone" data-tip="card:${id}"><img src="own/slot.png"></div>` : cardHtml(id, (w ? 'dis ' : '') + (S.selB === id ? 'on' : ''), `data-card="${id}" data-tip="card:${id}"`); }).join('')}</div>
      <div class="evo ${u.evo === g ? 'done' : ''}" data-tip="evo:${g}"><img class="uc" src="own/${d.unit}.png"><img class="uf" src="${V}unit_card_frame_plain.png"><div class="et">五牌蜕变</div><b>${d.un}</b><div class="cap ${used(g) >= cap(g) ? 'full' : ''}"><img src="${EB}unit_capacity.png">部队容量：${used(g)}/${cap(g)}</div>${mine ? `<div class="mn">${mine}/5</div>` : ''}</div></div>`;
  }).join('');
  const sel = S.selB;
  $('#mid').innerHTML = `<div class="un">${u.n}</div><div class="big"><img class="uc" src="own/${u.c}.png"><img class="uf" src="${V}unit_card_frame_plain.png"></div>
    <div class="el">${u.no ? `<div class="none">${u.no}</div>` : ''}${u.evo ? eff('undivided_points', '已蜕变为专属部队', 'gold') + EVO[u.evo].e.map(e => eff(...e)).join('') : ''}${u.evo ? '' : u.b.map(b => eff(card(b)[1], card(b)[2])).join('')}${sel ? eff(card(sel)[1], card(sel)[2], 'pre') : ''}${sel && u.b.length === 4 && u.b.every(b => bg(b) === bg(sel)) ? eff(G[bg(sel)].long + '_points', `五牌蜕变：${G[bg(sel)].un}`, 'gold') : ''}${!u.no && !u.b.length && !sel ? '<div class="none">尚无赐福</div>' : ''}</div>
    <div class="slots">${[0, 1, 2, 3, 4].map(i => u.b[i] ? `<div id="slot${i}" class="sl">${cardHtml(u.b[i], '', `data-tip="card:${u.b[i]}"`)}</div>` : i === u.b.length && sel ? `<div id="slot${i}" class="sl ghost">${cardHtml(sel)}</div>` : `<div id="slot${i}" class="sl"><div class="bc"><img src="own/slot.png"></div></div>`).join('')}</div>`
    + (u.evo || u.no ? '' : `<button class="btn ${!sel ? 'dis' : ''}" id="bless" data-tip="bless">施加赐福</button>${p ? `<div class="cost">${sel ? `<img src="${G[bg(sel)].ri}">` : `<img src="${EB}undivided_points.png">`}${p}</div>` : ''}`);
  $('#roster').innerHTML = S.unit.map((u, i) => `<div class="ru ${i === S.selU ? 'on' : ''} ${u.no ? 'no' : ''}" data-unit="${i}" data-tip="unit:${i}"><img class="uc" src="own/${u.c}.png"><img class="uf" src="${V}unit_card_frame_plain.png"><img class="us" src="${V}unit_card_selected.png"><div class="pips">${u.no ? '' : [0, 1, 2, 3, 4].map(k => u.b[k] ? `<img src="${EB}attribute_mark_${G[bg(u.b[k])].long}.png">` : `<img class="e" src="${EB}undivided_points.png">`).join('')}</div></div>`).join('');
}
function renderHud() {
  $('#hudbar .rr').innerHTML = ratio();
  $('#hg').innerHTML = `<img src="${V}icon_treasury.png"><b>${fmt(S.gold)}</b><i>(${sg(goldInc())})</i>`;
  const c = S.city.find(c => c.id === 'tani');
  $('#ht').innerHTML = `<div class="hn"><b>${c.n}</b><span>${c.own ? TN[c.t] : '已失守'}</span></div>` + (c.own && c.g ? eff(G[c.g].long + '_points', `${G[c.g].res}：每回合+${Math.floor(YIELD[c.t] * boost())}`) + eff('corruption_' + G[c.g].long, `${G[c.g].n}腐蚀：+3`, 'down') : '');
  $('#ev').innerHTML = S.log.slice(0, 5).map(l => `<div class="ev"><img src="${l.i}"><span>${l.t}</span></div>`).join('');
}
function toast(img, k, t, e) { toastQ.push([img, k, t, e]); if (toastQ.length === 1 && !$('#toast').classList.contains('show')) nextToast(); }
let toastQ = [], toastT;
function nextToast() {
  const q = toastQ.shift(), el = $('#toast'); if (!q) { el.classList.remove('show'); return; }
  el.innerHTML = `<img class="ti" src="${q[0]}"><div class="tk">${q[1]}</div><div class="tt">${q[2]}</div><div class="te">${q[3].map(x => eff(...x)).join('')}</div>`;
  el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(nextToast, 2600);
}
function evolve(g, old, u) {
  const d = EVO[g];
  $('#evolve').innerHTML = `<div class="veil"></div><div class="ep"><div class="pic" style="background-image:url(own/scene_${g}.jpg)"></div><div class="pic dk" style="background-image:url(own/scene_${g}.jpg)"></div><div class="fr"></div><div class="et">${G[g].un}</div>
    <div class="from"><img class="uc" src="own/${old.c}.png"><img class="uf" src="${V}unit_card_frame_plain.png"></div><img class="ar" src="${V}dlc23_tower_of_zharr/effect_entry_arrow.png"><div class="to"><img class="uc" src="own/${G[g].unit}.png"><img class="uf" src="${V}unit_card_frame_plain.png"></div>
    <div class="ed">${d.d}</div><div class="es">${d.s.map(s => `<div><span>${s[0]}</span><b>${fmt(s[1])}</b></div>`).join('')}</div><div class="ee">${d.e.map(e => eff(...e)).join('')}</div><button class="btn" id="evoOk">收入麾下</button></div>`;
  $('#evolve').classList.add('show');
}

/* ---------- 悬停提示 ---------- */
function tip(k) {
  const [a, b, c] = k.split(':'), g = G[b], T = (t, x, s) => `<div class="th">${t}</div>${s ? `<div class="ts">${s}</div>` : ''}${x}`;
  if (a === 'gold') return T('国库', eff('income', `每回合：${sg(goldInc())}`));
  if (a === 'res') return T(g.res, `${eff(g.long + '_points', `祭城产出：每回合+${income(b)}`)}<p>献城时立即获得，祭城每回合产出。用于施加${g.n}赐福牌。</p>`);
  if (a === 'god') return T(`${g.n}　祭城：${cnt(b)}`, g.per.map(p => eff(p[0], `${p[1]}：所有部队+${cnt(b) * p[2]}%`)).join('') + `<div class="ts2">每座祭城</div>` + g.per.map(p => eff(p[0], `${p[1]}：+${p[2]}%`)).join('') + eff('unit_capacity', `${g.un}容量：+1`) + `<p>失去祭城会减少计数，已得的里程碑不收回。</p>`);
  if (a === 'mil') { const m = g.mil[c], ok = S.claimed[b] > c; return T(m.t, m.e.map(e => eff(...e)).join('') + `<p class="${ok ? 'ok' : 'warn'}">${ok ? '已获得' : `需要${g.n}祭城：${cnt(b)}/${m.at}`}</p>`, m.k === 'unit' ? '专属部队' : m.k === '派系' ? '派系效果' : m.k); }
  if (a === 'bal') { const m = BAL[b], ok = S.bal > b; return T(m.t, m.e.map(e => eff(...e)).join('') + `<p class="${ok ? 'ok' : 'warn'}">${ok ? '已获得' : `需要四神各有祭城：${min4()}/${m.at}`}</p>`, '四神均势'); }
  if (a === 'bid') { const ci = S.city.find(x => x.id === S.selC); return T(`${g.n}的出价`, eff(g.long + '_points', `${TN[ci.t]}：+${INST[ci.t]}`) + eff(g.long + '_points', `冷落加注：+${neglect(b)}`, neglect(b) ? 'up' : 'nil') + '<p>每比祭城最多的神少 1 座，出价 +5。</p>'); }
  if (a === 'city') { const x = S.city.find(q => q.id === b); if (!x.own) return T(x.n, '<p class="warn">尚未攻占</p>', TN[x.t]); return T(x.n, x.g ? eff(G[x.g].long + '_points', `${G[x.g].res}：每回合+${Math.floor(YIELD[x.t] * boost())}`) + eff('income', '城镇收入：-25%', 'down') + eff('corruption_' + G[x.g].long, `${G[x.g].n}腐蚀：+3`, 'down') : `<div class="eff"><img src="${V}icon_treasury.png">献城费用：${fmt(fee(x))}</div>`, TN[x.t] + (x.g ? `　已献${G[x.g].n}` : '')); }
  if (a === 'devote') { const w = whyCity(); return w ? T('献祭', `<p class="warn">${w}</p>`) : T('献祭', '<p>城仍归我方统治。每城只能献一次，不可改献。</p>'); }
  if (a === 'bless') return S.selB ? T('施加赐福', `<p>赐福牌不可取下。同神五牌即蜕变。</p>`) : T('施加赐福', '<p class="warn">先选一张赐福牌</p>');
  if (a === 'card') { const u = S.unit[S.selU], w = why(u, b), d = card(b), q = G[bg(b)], p = price(u); return T(d[0], eff(d[1], d[2]) + (p && !u.evo && !u.no && !u.b.includes(b) ? `<div class="eff"><img src="${q.ri}">${q.res}：${p}</div>` : '') + (w && w !== '已蜕变' ? `<p class="${u.b.includes(b) ? 'ok' : 'warn'}">${w}</p>` : ''), q.n + '赐福'); }
  if (a === 'evo') return T(g.un, EVO[b].e.map(e => eff(...e)).join('') + `<p>集齐${g.n}五张赐福牌即蜕变，保留经验等级。</p>` + (used(b) >= cap(b) ? `<p class="warn">容量已满：每座${g.n}祭城+1</p>` : ''), `专属部队　容量 ${used(b)}/${cap(b)}`);
  if (a === 'unit') { const u = S.unit[b]; return T(u.n, u.no ? `<p class="warn">${u.no}</p>` : u.evo ? EVO[u.evo].e.map(e => eff(...e)).join('') : u.b.map(x => eff(card(x)[1], card(x)[2])).join('') || '<p>尚无赐福</p>', `等级 ${u.r}`); }
  if (a === 'open') return T('天下布武', '<p>打开派系面板</p>');
  if (a === 'help') return T('天下布武', '<p>选一座城，再选一席，把城献出去。四神给你资源，用资源给部队施加赐福牌。</p>');
}
function place(e, x, y) { const t = $('#tip'); t.style.left = Math.min(x + 22, 1920 - t.offsetWidth - 8) + 'px'; t.style.top = Math.max(6, Math.min(y + 22, 1036 - t.offsetHeight - 6)) + 'px'; }
let scale = 1, ox = 0, oy = 0;
function fit() { scale = Math.min(innerWidth / 1920, innerHeight / 1080); ox = (innerWidth - 1920 * scale) / 2; oy = (innerHeight - 1080 * scale) / 2; $('#stage').style.transform = `translate(${ox}px,${oy}px) scale(${scale})`; }
addEventListener('resize', fit);
addEventListener('mousemove', e => { const el = e.target.closest && e.target.closest('[data-tip]'), t = $('#tip'); if (!el) { t.classList.remove('show'); return; } const h = tip(el.dataset.tip); if (h !== t._h) t.innerHTML = t._h = h; t.classList.add('show'); place(e, (e.clientX - ox) / scale, (e.clientY - oy) / scale); });
addEventListener('click', e => {
  $('#tip').classList.remove('show');
  const q = s => e.target.closest(s); let x;
  if (q('#evoOk')) { $('#evolve').classList.remove('show'); S.selU = Math.max(0, S.selU); render(); return; }
  if ((x = q('[data-go]'))) { go(x.dataset.go); return; }
  if ((x = q('[data-demo]'))) { ({ turn: nextTurn, conq: conquer, lose, reset: () => { fresh(); render(); } })[x.dataset.demo](); return; }
  if (q('#devote')) return devote();
  if (q('#bless')) return bless();
  if ((x = q('[data-city]'))) { S.selC = x.dataset.city; S.selG = null; return render(); }
  if ((x = q('[data-seat]'))) { const c = S.city.find(c => c.id === S.selC); if (c && !c.g) { S.selG = S.selG === x.dataset.seat ? null : x.dataset.seat; render(); } return; }
  if ((x = q('[data-card]'))) { if (!why(S.unit[S.selU], x.dataset.card)) { S.selB = S.selB === x.dataset.card ? null : x.dataset.card; render(); } return; }
  if ((x = q('[data-unit]'))) { S.selU = +x.dataset.unit; S.selB = null; return render(); }
});
let page = 'tenka';
const SEATX = [293, 752, 1187, 1668];
function go(p) { page = p; $('#tip').classList.remove('show'); history.replaceState(null, '', '#' + p); render(); }
function route() { const h = location.hash.slice(1).split('-')[0]; page = ['tenka', 'upgrade', 'hud'].includes(h) ? h : 'tenka';
  if (h === 'evolve') { fresh(); page = 'upgrade'; render(); bless(); return; }
  render(); }
addEventListener('hashchange', () => { $('#evolve').classList.remove('show'); route(); });
fit(); route();
