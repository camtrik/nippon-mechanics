'use strict';
const D = 'vanilla/ui/skins/default/', FX = 'vanilla/ui/campaign ui/effect_bundles/', PT = 'vanilla/ui/skins/wh3_dae_main_dae_daemons/';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ───────── 数据 ───────── */
const ORDER = ['kho', 'tze', 'nur', 'sla'];
const GOD = {
  kho: { n: '恐虐', v: 'khorne', res: '血髓', rival: 'sla', unit: '血狂武士', kind: '重甲近战步兵',
    per: [['weapon_damage', '近战威力', 1, '%'], ['armour_piercing', '近战破甲伤害', 1, '%']],
    mile: [[2, 'unit', '招募：血狂武士', '立即招募一队，占专属部队上限'],
           [4, 'i_kho1', '战旗：百首旗', [['melee', '近战攻击：+8'], ['attribute_causes_terror', '属性：引起恐惧']]],
           [7, 'i_kho2', '血战不休', [['charge', '冲锋加成：+15%（全派系）'], ['P', '每场胜仗：血髓 +20']]]] },
  tze: { n: '奸奇', v: 'tzeentch', res: '诡火', rival: 'nur', unit: '诡火铁炮', kind: '远程步兵',
    per: [['ranged_damage', '远程伤害', 1, '%'], ['icon_stat_reload_time_force', '装填时间缩减', 1, '%']],
    mile: [[2, 'unit', '招募：诡火铁炮', '立即招募一队，占专属部队上限'],
           [4, 'i_tze1', '宝物：千目镜', [['magic', '魔法之风储备：+10'], ['resistance_magic', '法术抗性：+15%']]],
           [7, 'i_tze2', '天机尽泄', [['barrier', '远程兵种获得屏障：生命值的 15%'], ['campaign_movement', '战役视野：+30%']]]] },
  nur: { n: '纳垢', v: 'nurgle', res: '瘴种', rival: 'tze', unit: '腐岳力士', kind: '巨躯近战步兵',
    per: [['health_character', '生命值', 1, '%'], ['replenishment', '伤亡补员率', 1, '%']],
    mile: [[2, 'unit', '招募：腐岳力士', '立即招募一队，占专属部队上限'],
           [4, 'i_nur1', '战旗：蝇帷旗', [['resistance_physical', '物理抗性：+10%'], ['phase_witch_elf_poison', '毒素攻击']]],
           [7, 'i_nur2', '瘟土', [['replenishment', '伤亡补员率：+10%（全派系）'], ['corruption_nurgle', '敌军在我方领土承受损耗']]]] },
  sla: { n: '色孽', v: 'slaanesh', res: '靡香', rival: 'kho', unit: '绝艳浪人', kind: '疾速近战步兵',
    per: [['battle_movement', '移动速度', 1, '%'], ['charge', '冲锋加成', 2, '%']],
    mile: [[2, 'unit', '招募：绝艳浪人', '立即招募一队，占专属部队上限'],
           [4, 'i_sla1', '宝物：无痛面', [['melee', '近战攻击：+10'], ['attribute_fatigue_immune', '属性：永不疲惫']]],
           [7, 'i_sla2', '极乐行军', [['campaign_movement', '战役移动距离：+15%'], ['vigour', '活力损耗：-25%']]]] }
};
const UNDIV = [[1, 'i_un1', '四犬同席', '四神各献 1 城', [['ALL', '四种赐福资源：每回合各 +2']]],
               [2, 'i_un2', '竞价', '四神各献 2 城', [['item_ability', '赐福牌花费：-20%']]],
               [4, 'i_un3', '八方来朝', '四神各献 4 城', [['unit_capacity', '四神专属部队上限：各 +2']]]];
const COST = [10, 15, 20, 25, 30], GAIN = { cap: [60, 6], min: [40, 4] }, REDO = 5;

const TILES = {
  kho: [['断首', [['weapon_damage', '近战威力：+12%']]], ['破铠', [['armour_piercing', '近战破甲伤害：+20%']]], ['血沸', [['melee', '近战攻击：+8']]],
        ['铜甲', [['armour', '护甲：+20']]], ['怒冲', [['charge', '冲锋加成：+25%']]]],
  tze: [['诡焰', [['magical_attacks', '属性：魔法攻击'], ['ranged_damage', '远程伤害：+10%']]], ['千目', [['ranged_damage', '远程破甲伤害：+15%'], ['melee', '近战攻击：+4']]],
        ['羽化', [['resistance_missile', '远程抗性：+15%']]], ['幻壁', [['barrier', '屏障：生命值的 15%']]], ['窥时', [['icon_stat_reload_time_force', '装填时间缩减：+15%'], ['defence', '近战防御：+5']]]],
  nur: [['锈甲', [['resistance_physical', '物理抗性：+10%']]], ['恶疫', [['phase_witch_elf_poison', '毒素攻击']]], ['肥躯', [['health_character', '生命值：+15%']]],
        ['蛆愈', [['stat_healing_received', '脱战时持续恢复生命值']]], ['死寂', [['morale', '领导力：+12']]]],
  sla: [['疾影', [['battle_movement', '移动速度：+12%']]], ['穿心', [['armour_piercing', '冲锋时破甲伤害：+25%']]], ['妙痛', [['vigour', '活力损耗：-40%'], ['morale', '领导力：+4']]],
        ['迷香', [['defence', '附近敌军近战防御：-6']]], ['极刃', [['melee', '近战攻击：+10']]]]
};
const EVO = {
  kho: [['attribute_immune_to_psychology', '属性：狂暴'], ['armour_piercing', '破甲巨刃，攻击波及周围敌人'], ['weapon_damage', '伤亡越重，近战威力越高']],
  tze: [['barrier', '自带屏障，脱战后恢复'], ['magical_attacks', '诡火弹：命中后击穿敌方屏障'], ['resistance_magic', '法术抗性：+25%']],
  nur: [['attribute_unbreakable', '属性：不可击溃'], ['phase_witch_elf_poison', '毒素攻击'], ['health_character', '腐躯：生命值远超同阶步兵']],
  sla: [['battle_movement', '居合：冲锋后短时间内移速与近战攻击提升'], ['armour_piercing', '近战破甲伤害高'], ['attribute_fatigue_immune', '属性：永不疲惫']]
};
const BASE = {
  yari_ashigaru: ['枪足轻', '近战步兵'], bow_ashigaru: ['弓足轻', '远程步兵'], matchlock_ashigaru: ['铁炮足轻', '远程步兵'], yari_samurai: ['枪武士', '重甲近战步兵'],
  teppo_samurai: ['铁炮武士', '远程步兵'], yari_cavalry: ['骑马武者', '近战骑兵'], rikishi: ['力士', '巨躯近战步兵'], ronin: ['浪人', '近战步兵']
};
/* 定居点：名字、首府、画在屏风上的位置（百分比），o=已占领，g=归属神，t=献祭回合 */
const CITY0 = [
  ['1_1', '浮世', 1, 1, 'tze', 30], ['1_2', '月落之塔', 0, 1, 'tze', 40], ['4_2', '丸上', 0, 1, 'nur', 32], ['3_1', '高须', 1, 1, 'kho', 28],
  ['6_1', '天阳神宫', 1, 1], ['6_2', '龙凑', 0, 1], ['4_1', '深森', 1, 1], ['3_3', '梅原', 0, 1], ['3_2', '海门', 0, 1],
  ['7_1', '御神木', 1], ['8_2', '出来里', 0], ['2_1', '小隐里', 1], ['2_3', '静川', 0], ['8_1', '苇川', 1], ['2_4', '谷矢城', 0], ['2_2', '铁守', 0],
  ['9_2', '风阴', 0], ['9_1', '大社', 1], ['5_3', '修气寺', 0], ['5_1', '邪见', 1], ['5_2', '既知俱岛', 0]
];
const POS = {'1_1': [0.73, 0.905], '1_2': [0.866, 0.765], '2_1': [0.452, 0.505], '2_2': [0.203, 0.399], '2_3': [0.257, 0.509], '2_4': [0.4, 0.385], '3_1': [0.485, 0.672], '3_2': [0.15, 0.629], '3_3': [0.187, 0.742], '4_1': [0.363, 0.781], '4_2': [0.628, 0.812], '5_1': [0.328, 0.15], '5_2': [0.481, 0.095], '5_3': [0.318, 0.268], '6_1': [0.812, 0.585], '6_2': [0.785, 0.695], '7_1': [0.755, 0.49], '8_1': [0.578, 0.405], '8_2': [0.612, 0.535], '9_1': [0.622, 0.168], '9_2': [0.645, 0.292]};

/* ───────── 状态 ───────── */
let S;
function reset() {
  S = {
    turn: 42, sel: '3_3', god: null, tab: 'tenka', unit: 3, pick: null, hist: [],
    res: { kho: 64, tze: 85, nur: 20, sla: 0 }, claimed: { tze2: 1 },
    city: CITY0.map(([k, n, cap, o, g, t]) => ({ k, n, cap: !!cap, own: !!o, god: g || null, t: t || 0, paid: !!g })),
    army: [
      { b: 'yari_ashigaru', c: [] }, { b: 'bow_ashigaru', c: ['tze0', 'tze2', 'tze1', 'tze3'] }, { b: 'matchlock_ashigaru', c: [] },
      { b: 'yari_samurai', c: ['kho0', 'kho1', 'kho3', 'kho2'] }, { b: 'teppo_samurai', c: ['tze1', 'tze4'] },
      { b: 'yari_cavalry', c: ['kho4', 'nur2'] }, { b: 'rikishi', c: ['nur2', 'nur0', 'nur4'] }, { b: 'ronin', c: [] },
      { e: 'tze', c: [] }
    ]
  };
}
const count = g => S.city.filter(c => c.own && c.god === g).length;
const minc = () => Math.min(...ORDER.map(count));
const has = k => !!S.claimed[k];
const income = g => S.city.filter(c => c.own && c.god === g).reduce((a, c) => a + GAIN[c.cap ? 'cap' : 'min'][1], 0) + (has('un1') ? 2 : 0);
const cap = g => count(g) + (has('un4') ? 2 : 0);
const used = g => S.army.filter(u => u.e === g).length;
const cost = n => COST[n] * (has('un2') ? .8 : 1);
const city = k => S.city.find(c => c.k === k);
const gods = u => [...new Set(u.c.map(x => x.slice(0, 3)))];
const uname = u => u.e ? GOD[u.e].unit : BASE[u.b][0];
const ukind = u => u.e ? GOD[u.e].kind : BASE[u.b][1];
const ucard = u => u.e ? `own/card_e_${u.e}.png` : `own/card_${u.b}.png`;
const ubig = u => u.e ? `own/big_e_${u.e}.jpg` : `own/big_${u.b}.jpg`;
const pure = u => u.c.length === 5 && gods(u).length === 1;

/* ───────── 小件 ───────── */
const ic = (k, g) => k === 'P' || k === 'ALL' ? '' : `<img src="${FX}${k}.png" alt="">`;
const pt = (g, l) => `${PT}icon_dae_${GOD[g].v}_points${l ? '_large' : ''}.png`;
const line = (k, t, cls = 'good', g) => `<p class="fx ${cls}">${k === 'P' ? `<img src="${pt(g || 'kho')}" alt="">` : k === 'ALL' ? `<img src="${D}chaos_gifts/icon_chaos_gifts_undivided.png" class="wide" alt="">` : ic(k)}<span>${t}</span></p>`;
const lines = (a, cls, g) => a.map(([k, t]) => line(k, t, cls || (/-6$/.test(t) || !/[：:]-/.test(t) ? 'good' : 'good'), g)).join('');
const chip = (g, v, cls = '') => `<b class="chip ${cls}"><img src="${pt(g)}" alt="">${v}</b>`;
const hr = `<img class="hr" src="${D}candidate_divider.png" alt="">`;

/* ───────── 犬神四座（两页共用） ───────── */
function dogs() {
  $('#dogs').innerHTML = ORDER.map(g => {
    const G = GOD[g], n = count(g), u = S.army[S.unit], locked = S.tab === 'upgrade' && !u.e && gods(u).includes(G.rival);
    const cl = ['dog', g, n ? 'on' : 'off', S.tab === 'tenka' && S.god === g ? 'sel' : '', locked ? 'locked' : ''].join(' ');
    const plinth = `<div class="plinth"><div class="num" data-tip="count:${g}">${n}</div>
      <div class="info"><h3>${G.n}<span data-tip="res:${g}">${chip(g, S.res[g])}<i>(+${income(g)})</i></span></h3>
      ${G.per.map(p => line(p[0], `${p[1]}：+${n * p[2]}${p[3]}`, n ? 'good' : 'dim')).join('')}</div>
      <div class="miles">${G.mile.map((m, i) => `<div class="mile ${has(g + m[0]) ? 'got' : ''} ${!has(g + m[0]) && m[0] === (G.mile.find(x => !has(g + x[0])) || [])[0] ? 'next' : ''}" data-tip="mile:${g}:${i}">
        <img src="${m[1] === 'unit' ? `own/ic_e_${g}.png` : `own/${m[1]}.png`}" alt=""><b>${m[0]}</b></div>`).join('')}</div></div>`;
    const rack = `<div class="rack"><div class="tiles">${TILES[g].map((t, i) => {
        const id = g + i, own = u.c.includes(id), full = u.e || u.c.length >= 5;
        const poor = !own && !full && !locked && S.res[g] < cost(u.c.length);
        return `<div class="tile ${own ? 'own' : ''} ${S.pick === id ? 'pick' : ''} ${full && !own ? 'full' : ''} ${poor ? 'poor' : ''}" data-tile="${id}" data-tip="tile:${id}"><img src="own/t_${id}.png" alt=""><span>${t[0]}</span></div>`; }).join('')}</div>
      <div class="foot"><span data-tip="res:${g}">${G.n}　${chip(g, S.res[g])}<i>(+${income(g)})</i></span><span data-tip="cap:${g}"><img src="${FX}unit_capacity.png" alt="">${G.unit}：${used(g)}/${cap(g)}</span></div>
      ${locked ? `<img class="lockchain" src="${D}dlc29_nag_mortarchs/chains_locked.png" alt=""><div class="lockhit" data-tip="lock:${g}"></div>` : ''}</div>`;
    return `<div class="${cl}" data-god="${g}"><img class="statue" src="own/dog_${g}.png" alt="">${S.tab === 'tenka' ? plinth : rack}</div>`;
  }).join('');
}

/* ───────── 天下布武 ───────── */
const SCR = { x: 480, y: 146, w: 960, h: 640 };
const ANCHOR = { kho: [328, 250], nur: [333, 738], sla: [1620, 236], tze: [1596, 742] };
const xy = k => [SCR.x + POS[k][0] * SCR.w, SCR.y + POS[k][1] * SCR.h];
function chain(g, k, ghost, isNew) {
  const [x, y] = xy(k), [ax, ay] = ANCHOR[g], L = Math.hypot(x - ax, y - ay), a = Math.atan2(y - ay, x - ax);
  return `<div class="chain ${g} ${ghost ? 'ghost' : ''} ${isNew ? 'new' : ''}" style="left:${ax}px;top:${ay}px;width:${L.toFixed(1)}px;transform:rotate(${a}rad)"><i></i></div>`;
}
let fresh = null;
function map() {
  const s = city(S.sel);
  let h = S.city.filter(c => c.own && c.god && !(c === s && S.god && S.god !== c.god)).map(c => chain(c.god, c.k, false, fresh === c.k)).join('');
  if (s && s.own && S.god && s.god !== S.god) h += chain(S.god, s.k, true);
  $('#chains').innerHTML = h;
  $('#cities').innerHTML = S.city.map(c => {
    const [x, y] = xy(c.k);
    return `<div class="city ${c.cap ? 'cap' : ''} ${c.own ? 'own' : 'foe'} ${c.god && c.own ? 'held ' + c.god : ''} ${S.sel === c.k ? 'sel' : ''}" style="left:${x}px;top:${y}px" data-city="${c.k}" data-tip="city:${c.k}">
      ${S.sel === c.k ? `<img class="ring" src="${D}building_frame_selected_circular.png" alt="">` : ''}<img class="keep" src="own/castle_${c.cap ? 'major' : 'minor'}.png" alt="">
      ${c.own && c.god ? `<img class="mark" src="${pt(c.god, 1)}" alt="">` : ''}<span>${c.n}</span></div>`;
  }).join('');
  const m = minc(), nx = UNDIV.find(u => !has('un' + u[0]));
  $('#blade .nodes').innerHTML = UNDIV.map((u, i) => `<div class="node n${i} ${has('un' + u[0]) ? 'got' : ''} ${u === nx ? 'next' : ''}" data-tip="un:${i}"><img src="own/${u[1]}.png" alt=""><span>四神各 ${u[0]} 城　<b>${ORDER.filter(g => count(g) >= u[0]).length}/4</b></span></div>`).join('');
  board();
}
function can() {
  const c = city(S.sel);
  if (!c) return '先在屏风上选一座城';
  if (!c.own) return `尚未占领${c.n}`;
  if (!S.god) return '再选一位邪神';
  if (c.god === S.god) return `${c.n}已献给${GOD[S.god].n}`;
  if (c.god && S.turn - c.t < REDO) return `还需 ${REDO - S.turn + c.t} 回合才能改献`;
  return '';
}
function board() {
  const c = city(S.sel), g = S.god, G = g && GOD[g], no = can();
  $('#board .c1').innerHTML = c ? `<img src="own/castle_${c.cap ? 'major' : 'minor'}.png" class="${c.own ? '' : 'foe'}" alt=""><div><h3>${c.n}</h3><p>${c.cap ? '行省首府' : '小型定居点'}</p>
    <p>${!c.own ? '<span class="bad">尚未占领</span>' : c.god ? `<img src="${pt(c.god)}" alt="">已献给${GOD[c.god].n}` : '尚未献祭'}</p></div>` : '';
  $('#board .c2').innerHTML = `<h4>献给</h4><div class="gods">${ORDER.map(k => `<div class="gbtn ${S.god === k ? 'sel' : ''} ${c && c.god === k ? 'now' : ''}" data-god="${k}" data-tip="god:${k}"><img src="${pt(k, 1)}" alt=""></div>`).join('')}</div>`;
  let h = '';
  if (c && c.own && g && c.god !== g) {
    const [a, b] = GAIN[c.cap ? 'cap' : 'min'];
    h = `<div>${c.god ? line('P', `${GOD[c.god].n}献城数：-1`, 'bad', c.god) : ''}
      ${line('P', c.paid ? `${G.res}：每回合 +${b}` : `${G.res}：立即 +${a}，每回合 +${b}`, 'good', g)}
      ${G.per.map(p => line(p[0], `${p[1]}：+${p[2]}${p[3]}`)).join('')}</div>
      <div>${line('public_order', '公共秩序：-20', 'bad')}${line('corruption_' + G.v, `${G.n}腐蚀：+3`, 'bad')}
      ${(m => m ? line('wh3_cp1_unit_reward', m[2], 'gold') : '')(G.mile.find(m => m[0] === count(g) + 1 && !has(g + m[0])))}</div>`;
  } else if (c && c.own && c.god && (!g || g === c.god)) {
    h = `<div>${line('P', `${GOD[c.god].res}：每回合 +${GAIN[c.cap ? 'cap' : 'min'][1]}`, 'good', c.god)}${line('corruption_' + GOD[c.god].v, `${GOD[c.god].n}腐蚀：+3`, 'bad')}</div>`;
  } else h = `<div class="hint">${c && !c.own ? '占领后才能献祭' : '选一位邪神，把这座城锁给它'}</div>`;
  $('#board .c3').innerHTML = h;
  $('#board .c4').innerHTML = `<button class="act ${no ? 'off' : ''}" data-act="offer" data-tip="offer">${c && c.god && g && c.god !== g ? '改献' : '献祭'}</button>`;
}
function offer() {
  const no = can(); if (no) return toast(no, 1);
  const c = city(S.sel), g = S.god, G = GOD[g], out = [];
  if (!c.paid) { S.res[g] += GAIN[c.cap ? 'cap' : 'min'][0]; c.paid = true; out.push(`${G.res} +${GAIN[c.cap ? 'cap' : 'min'][0]}`); }
  c.god = g; c.t = S.turn; fresh = c.k;
  S.hist.unshift([g, `${c.n}献给${G.n}`]);
  out.push(...claim());
  S.god = null; draw(); fresh = null;
  const d = $('.dog.' + g); d.classList.add('roar'); setTimeout(() => d.classList.remove('roar'), 900);
  toast(`<b>${c.n}</b>　归于${G.n}${out.length ? '<br>' + out.join('　') : ''}`);
}
function claim() {
  const out = [];
  for (const g of ORDER) for (const m of GOD[g].mile) if (count(g) >= m[0] && !has(g + m[0])) {
    if (m[1] === 'unit') { if (used(g) >= cap(g)) continue; S.army.push({ e: g, c: [] }); }
    S.claimed[g + m[0]] = 1; out.push(m[2]); S.hist.unshift([g, m[2]]);
  }
  for (const u of UNDIV) if (minc() >= u[0] && !has('un' + u[0])) { S.claimed['un' + u[0]] = 1; out.push(u[2]); S.hist.unshift([null, u[2]]); }
  return out;
}

/* ───────── 兵种升级 ───────── */
function canBless() {
  const u = S.army[S.unit], p = S.pick; if (u.e) return '已蜕变，不能再加赐福牌';
  if (pure(u)) return used(gods(u)[0]) >= cap(gods(u)[0]) ? `${GOD[gods(u)[0]].unit}已达上限，再献一城给${GOD[gods(u)[0]].n}` : '';
  if (u.c.length >= 5) return '赐福牌已满 5 张';
  if (!p) return '先选一张赐福牌';
  const g = p.slice(0, 3);
  if (u.c.includes(p)) return '这张牌已在该部队身上';
  if (gods(u).includes(GOD[g].rival)) return `${GOD[g].n}与${GOD[GOD[g].rival].n}互斥`;
  if (S.res[g] < cost(u.c.length)) return `${GOD[g].res}不足，还差 ${cost(u.c.length) - S.res[g]}`;
  return '';
}
const tile = id => TILES[id.slice(0, 3)][+id[3]];
function upg() {
  const u = S.army[S.unit], gs = gods(u), one = gs.length === 1 ? gs[0] : null, p = S.pick && !u.c.includes(S.pick) && !u.e ? S.pick : null, no = canBless();
  const pg = p && p.slice(0, 3), mix = p && u.c.length && !(one === pg);
  $('#uinfo').innerHTML = `<h2>${uname(u)}</h2><p class="sub">${ukind(u)}</p>${hr}
    ${u.e ? lines(EVO[u.e]) + (u.c.length ? hr : '') : ''}
    ${u.c.length ? u.c.map(id => `<div class="got"><img src="own/t_${id}.png" alt=""><div>${lines(tile(id)[1])}</div></div>`).join('') : u.e ? '' : '<p class="none">尚无赐福</p>'}
    ${u.e ? '' : `<div class="goal" data-tip="${one ? 'evo:' + one : 'evo'}">${one ? `<img src="own/card_e_${one}.png" alt=""><div><h4>蜕变：${GOD[one].unit}</h4><p>${GOD[one].n}赐福牌　<b>${u.c.length}/5</b></p></div>` :
      gs.length ? `<div><h4>混合赐福</h4><p>不会蜕变，词条照常叠加</p></div>` : `<div><h4>集齐同一神 5 张</h4><p>蜕变为该神的专属部队</p></div>`}</div>`}`;
  const cur = $('#portrait .cur'); cur.src = ubig(u); $('#portrait .next').className = 'next';
  $('#slots').innerHTML = [0, 1, 2, 3, 4].map(i => u.c[i] ? `<div class="slot" data-tip="tile:${u.c[i]}"><img src="own/t_${u.c[i]}.png" alt=""></div>` :
    `<div class="slot"><img src="own/slot_empty.png" alt="">${i === u.c.length && p && !no ? `<img class="ghost" src="own/t_${p}.png" alt="">` : ''}</div>`).join('');
  let r;
  if (u.e) r = `<img class="emb" src="vanilla/ui/skins/warhammer3/great_game_ritual_anim/${u.e}_fin.png" alt=""><h2>${GOD[u.e].unit}</h2><p class="sub">${GOD[u.e].n}专属部队</p>${hr}<p class="mid">占用上限　${used(u.e)}/${cap(u.e)}</p><p class="none">每献一城给${GOD[u.e].n}，上限 +1</p>`;
  else if (pure(u)) r = `<img class="emb" src="vanilla/ui/skins/warhammer3/great_game_ritual_anim/${one}_fin.png" alt=""><h2>${GOD[one].unit}</h2><p class="sub">五牌已齐</p>${hr}<p class="mid">占用上限　${used(one)}/${cap(one)}</p>${no ? `<p class="bad mid">${no}</p>` : ''}<button class="act ${no ? 'off' : ''}" data-act="evolve" data-tip="bless">蜕变</button>`;
  else if (p) { const t = tile(p), c = cost(u.c.length), bad = S.res[pg] < c;
    r = `<img class="bigtile" src="own/t_${p}.png" alt=""><h2>${t[0]}</h2><p class="sub">${GOD[pg].n}赐福牌</p>${hr}<div class="eff">${lines(t[1])}</div>
      ${gs.includes(GOD[pg].rival) ? `<p class="bad mid">${no}</p>` : mix ? `<p class="bad mid">混搭后不再蜕变</p>` : u.c.length === 4 ? `<p class="gold mid">第 5 张：蜕变为${GOD[pg].unit}</p>` : `<p class="mid">${GOD[pg].n}　${u.c.length} → ${u.c.length + 1}/5</p>`}
      <button class="act ${no ? 'off' : ''}" data-act="bless" data-tip="bless">赐福</button><div class="price">${chip(pg, c, bad ? 'bad' : '')}</div>`; }
  else r = `<p class="none big">${u.c.length >= 5 ? '赐福牌已满 5 张' : '选一张赐福牌'}</p>`;
  $('#tinfo').innerHTML = r;
  $('#roster').innerHTML = S.army.map((a, i) => `<div class="unit ${i === S.unit ? 'sel' : ''}" data-unit="${i}" data-tip="unit:${i}"><img class="card" src="${ucard(a)}" alt=""><div class="pips">${a.e ? `<img src="${pt(a.e)}" alt="">` : a.c.map(x => `<img src="${pt(x.slice(0, 3))}" alt="">`).join('')}</div>${i === S.unit ? `<img class="sf" src="${D}dlc25_gunnery_school/frame_unit_card_selected.png" alt="">` : ''}</div>`).join('');
}
function bless() {
  const no = canBless(); if (no) return toast(no, 1);
  const u = S.army[S.unit], g = S.pick.slice(0, 3); S.res[g] -= cost(u.c.length); u.c.push(S.pick); S.pick = null; draw();
  const sl = $$('#slots .slot')[u.c.length - 1]; if (sl) sl.classList.add('drop');
  if (pure(u) && !canBless()) setTimeout(evolve, 500); else if (pure(u)) toast(canBless(), 1);
}
let busy = false;
function evolve() {
  const no = canBless(); if (no) return toast(no, 1);
  const u = S.army[S.unit], g = gods(u)[0]; if (busy || u.e) return; busy = true;
  const A = 'vanilla/ui/skins/warhammer3/great_game_ritual_anim/';
  $('#portrait .next').src = `own/big_e_${g}.jpg`;
  $('#fx').innerHTML = `<img class="wheel" src="${A}back_star_circle_1.png" alt=""><img class="god" src="${A}${g}_fin.png" alt=""><img class="glint" src="${A}glint.png" alt="">`;
  $('#panel').classList.add('evolving', 'ev-' + g); $('#portrait .next').classList.add('show');
  const fin = () => { u.e = g; S.hist.unshift([g, `${uname({ b: u.b })}蜕变为${GOD[g].unit}`]); $('#panel').classList.remove('evolving', 'ev-' + g); $('#fx').innerHTML = ''; busy = false; draw(); toast(`<b>${BASE[u.b][0]}</b>　蜕变为${GOD[g].unit}`); };
  if (window.__freeze) return; setTimeout(fin, 2600);
}

/* ───────── 战役界面 ───────── */
function hud() {
  $('#plaque .cells').innerHTML = ORDER.map(g => `<div data-tip="count:${g}"><img src="${pt(g, 1)}" alt=""><b>${count(g)}</b></div>`).join('');
  $('#events .list').innerHTML = (S.hist.length ? S.hist : [['tze', '招募：诡火铁炮'], ['tze', '月落之塔献给奸奇'], ['nur', '丸上献给纳垢'], ['tze', '浮世献给奸奇'], ['kho', '高须献给恐虐']]).slice(0, 6)
    .map(([g, t]) => `<div><i style="background-image:url('${D}button_round_medium_active.png')"></i><img src="${g ? pt(g, 1) : D + 'chaos_gifts/icon_chaos_gifts_undivided.png'}" alt=""><span>${t}</span></div>`).join('');
  $('#cityTip').innerHTML = tipHTML('count:tze');
}
function endTurn() { S.turn++; for (const g of ORDER) S.res[g] += income(g); const o = claim(); draw(); toast(`第 ${S.turn} 回合　${ORDER.map(g => `${GOD[g].res} +${income(g)}`).join('　')}${o.length ? '<br>' + o.join('　') : ''}`); }

/* ───────── 提示 ───────── */
function tipHTML(k) {
  const [t, a, b] = k.split(':'), G = GOD[a];
  if (t === 'count') { const n = count(a), nx = G.mile.find(m => !has(a + m[0])); return `<h4><img src="${pt(a)}" alt="">${G.n}：${n} 城</h4><p>按当前持有的祭城计数，失城会回落</p>${G.per.map(p => line(p[0], `${p[1]}：+${n * p[2]}${p[3]}`, n ? 'good' : 'dim')).join('')}${line('P', `${G.res}：每回合 +${income(a)}`, income(a) ? 'good' : 'dim', a)}${nx ? `<p class="gold">${nx[0]} 城　${nx[2]}</p>` : ''}`; }
  if (t === 'res') return `<h4>${G.res}</h4><p>用于购买${G.n}赐福牌</p>${S.city.filter(c => c.own && c.god === a).map(c => line('P', `${c.n}：+${GAIN[c.cap ? 'cap' : 'min'][1]}`, 'good', a)).join('') || '<p class="bad">没有献给它的城</p>'}${has('un1') ? line('ALL', '四犬同席：+2') : ''}`;
  if (t === 'cap') return `<h4>${G.unit}上限：${used(a)}/${cap(a)}</h4><p>每持有一座献给${G.n}的城，上限 +1</p>`;
  if (t === 'mile') { const m = G.mile[b]; return `<h4>${m[2]}</h4>${typeof m[3] === 'string' ? `<p>${m[3]}</p>${lines(EVO[a])}` : lines(m[3], 'good', a)}<p class="${has(a + m[0]) ? 'gold' : ''}">${has(a + m[0]) ? '已获得，失城不收回' : `需要献给${G.n} ${m[0]} 城（现 ${count(a)}）`}</p>`; }
  if (t === 'un') { const u = UNDIV[a]; return `<h4>${u[2]}</h4>${lines(u[4])}<p>${ORDER.map(g => `<span class="${count(g) >= u[0] ? 'gold' : 'dimt'}"><img src="${pt(g)}" alt="">${count(g)}/${u[0]}</span>`).join('　')}</p><p class="${has('un' + u[0]) ? 'gold' : ''}">${has('un' + u[0]) ? '已获得，失城不收回' : '需要' + u[3]}</p>`; }
  if (t === 'city') { const c = city(a), [x, y] = GAIN[c.cap ? 'cap' : 'min']; return `<h4>${c.n}</h4><p>${c.cap ? '行省首府' : '小型定居点'}</p>${!c.own ? '<p class="bad">尚未占领</p>' : c.god ? line('P', `${GOD[c.god].res}：每回合 +${y}`, 'good', c.god) + `<p>第 ${c.t} 回合献给${GOD[c.god].n}</p>` : `<p>尚未献祭</p>`}${!c.paid ? `<p>首次献祭：资源 +${x}，每回合 +${y}</p>` : c.own && !c.god ? '<p class="bad">首献奖励已领过</p>' : ''}`; }
  if (t === 'god') return `<h4>${G.n}</h4>${G.per.map(p => line(p[0], `每城${p[1]}：+${p[2]}${p[3]}`)).join('')}<p>产出${G.res}，专属部队为${G.unit}</p>`;
  if (t === 'tile') { const g = a.slice(0, 3), u = S.army[S.unit], x = tile(a); return `<h4>${x[0]}</h4>${lines(x[1])}${u.c.includes(a) ? '<p class="gold">已赐福</p>' : u.e ? '<p class="bad">已蜕变，不能再加赐福牌</p>' : u.c.length >= 5 ? '<p class="bad">赐福牌已满 5 张</p>' : `<p>第 ${u.c.length + 1} 张花费　${chip(g, cost(u.c.length), S.res[g] < cost(u.c.length) ? 'bad' : '')}</p>${S.res[g] < cost(u.c.length) ? `<p class="bad">${GOD[g].res}不足，还差 ${cost(u.c.length) - S.res[g]}</p>` : ''}`}`; }
  if (t === 'lock') return `<h4>${G.n}已锁住</h4><p class="bad">该部队已有${GOD[G.rival].n}赐福牌，两神互斥</p>`;
  if (t === 'evo') return a ? `<h4>${G.unit}</h4><p>${G.kind}</p>${lines(EVO[a])}<p>集齐${G.n} 5 张后蜕变，保留 5 张牌的效果</p>${used(a) >= cap(a) ? `<p class="bad">上限已满（${used(a)}/${cap(a)}）</p>` : ''}` : '<h4>蜕变</h4><p>5 张须出自同一神。混搭只叠加效果</p>';
  if (t === 'unit') { const u = S.army[a]; return `<h4>${uname(u)}</h4><p>${ukind(u)}</p><p>${u.e ? GOD[u.e].n + '专属部队' : `赐福牌 ${u.c.length}/5`}</p>`; }
  if (t === 'offer') return can() ? `<h4>无法献祭</h4><p class="bad">${can()}</p>` : `<h4>献祭</h4><p>城市仍归你统治。${REDO} 回合内不能改献，改献不再给首献奖励</p>`;
  if (t === 'bless') return canBless() ? `<p class="bad">${canBless()}</p>` : `<p>赐福牌不能取下</p>`;
  if (t === 'endturn') return '<h4>结束回合</h4>';
  if (t === 'back') return '<h4>返回战役地图</h4>';
  if (t === 'help') return '<h4>天下布武</h4><p>选城，选邪神，献祭。献城数带来常驻加成与里程碑，祭城每回合产出赐福资源。</p><p>用资源给部队加赐福牌，集齐同一神 5 张即蜕变。恐虐与色孽、奸奇与纳垢互斥。</p>';
  return '';
}
const scale = () => Math.min(innerWidth / 1920, innerHeight / 1080);
document.addEventListener('mousemove', e => {
  const t = e.target.closest('[data-tip]'), T = $('#tip'); if (!t || document.body.classList.contains('still')) return T.classList.remove('on');
  if (T.dataset.k !== t.dataset.tip) { T.innerHTML = tipHTML(t.dataset.tip); T.dataset.k = t.dataset.tip; }
  const r = $('#stage').getBoundingClientRect(), k = scale(); let x = (e.clientX - r.left) / k + 22, y = (e.clientY - r.top) / k + 18;
  T.classList.add('on'); if (x + T.offsetWidth > 1910) x -= T.offsetWidth + 40; if (y + T.offsetHeight > 1036) y -= T.offsetHeight + 30; T.style.left = x + 'px'; T.style.top = Math.max(6, y) + 'px';
});
let tt; function toast(h, bad) { const t = $('#toast'); t.innerHTML = h; t.className = 'on' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(() => t.className = '', 2600); }

/* ───────── 总控 ───────── */
function draw() {
  document.body.dataset.view = S.tab; $$('#tabs button').forEach(b => b.classList.toggle('sel', b.dataset.tab === S.tab));
  $('#tip').classList.remove('on'); $('#tip').dataset.k = ''; $('#demo em').textContent = `第 ${S.turn} 回合`;
  if (S.tab === 'hud') return hud();
  dogs(); S.tab === 'tenka' ? map() : upg();
}
function go(t) { S.tab = t; S.pick = null; history.replaceState(null, '', '#' + t); draw(); }
document.addEventListener('click', e => {
  if (busy) return; const q = s => e.target.closest(s); let t;
  if (t = q('[data-demo]')) { const k = t.dataset.demo;
    if (k === 'turn') endTurn(); else if (k === 'reset') { const v = S.tab; reset(); S.tab = v; draw(); }
    else if (k === 'take') { const c = S.city.find(c => !c.own); if (c) { c.own = true; c.god = null; S.sel = c.k; draw(); toast(`占领${c.n}`); } }
    else { const c = S.city.filter(c => c.own && c.god).pop() || S.city.filter(c => c.own).pop(); if (c) { const g = c.god; c.own = false; c.god = null; draw(); toast(`失去${c.n}${g ? `，${GOD[g].n}献城数 -1` : ''}`, 1); } }
    return; }
  if (t = q('#tabs button')) return go(t.dataset.tab);
  if (q('#back')) return go('hud');
  if (q('#plaque')) return go('tenka');
  if (q('#endturn')) return endTurn();
  if (t = q('[data-act]')) return ({ offer, bless, evolve })[t.dataset.act]();
  if (t = q('[data-city]')) { S.sel = t.dataset.city; const c = city(S.sel); if (c.god === S.god) S.god = null; return draw(); }
  if (t = q('[data-tile]')) { const u = S.army[S.unit]; if (u.e || u.c.length >= 5 || u.c.includes(t.dataset.tile)) return; S.pick = t.dataset.tile; return draw(); }
  if (t = q('[data-unit]')) { S.unit = +t.dataset.unit; S.pick = null; return draw(); }
  if ((t = q('[data-god]')) && S.tab === 'tenka') { S.god = S.god === t.dataset.god ? null : t.dataset.god; return draw(); }
});
function fit() { const k = scale(), s = $('#stage'); s.style.transform = `translate(${(innerWidth - 1920 * k) / 2}px,${(innerHeight - 1080 * k) / 2}px) scale(${k})`; }
function route() {
  const h = location.hash.slice(1) || 'tenka';
  if (h === 'evolve') { S.tab = 'upgrade'; S.unit = 3; S.pick = 'kho4'; draw(); bless(); return; }       // 蜕变过程，自动播放
  if (h === 'evolving') { window.__freeze = 1; document.body.classList.add('still'); S.tab = 'upgrade'; S.unit = 3; S.pick = 'kho4'; draw(); bless(); return; } // 蜕变定格（截图用）
  S.tab = ['tenka', 'upgrade', 'hud'].includes(h) ? h : 'tenka';
  if (S.tab === 'tenka' && !S.god) { S.sel = '3_3'; S.god = 'kho'; }
  if (S.tab === 'upgrade' && !S.pick) { S.unit = 3; S.pick = 'kho4'; }
  draw();
}
addEventListener('resize', fit); addEventListener('hashchange', route); reset(); fit(); route();
