/* 烬中评定 —— 预览用逻辑。数值都是提案值。 */
const FX = '../../shared/ui/campaign_ui/effect_bundles/', SK = '../../shared/ui/skins/default/';
const COST_BURN = 60, COST_RECALL = 60, COST_FEED = 10, FIRE_MAX = 300, OLD_RANK = 6;
const RISK = { 8: 5, 9: 12, 10: 25 };

/* 六席。live / dead：两种坐法各两条效果（一档、二档、三档）加一支部队（二档 +2，三档 +4） */
const SEATS = [
  { id: 'van', name: '先锋', live: { unit: '枪骑马武士', card: '../../shared/cards/yari_cavalry_0.webp', fx: [['charge', '近战部队冲锋加成', [8, 15, 25], '%'], ['campaign_movement', '战役移动距离', [3, 6, 10], '%']] },
    dead: { unit: '堕化旗本', card: 'own/card_d1.webp', fx: [['melee', '近战部队近战攻击', [4, 8, 12], ''], ['weapon_damage', '近战部队武器威力', [5, 10, 15], '%']] } },
  { id: 'gun', name: '铁炮大将', live: { unit: '铁炮武士', card: '../../shared/cards/teppo_samurai_0.webp', fx: [['icon_stat_reload_time_force', '铁炮部队装填时间缩减', [5, 10, 15], '%'], ['ammo', '铁炮部队弹药', [10, 20, 30], '%']] },
    dead: { unit: '铁面铁炮武士', card: 'own/card_d2.webp', fx: [['ranged_damage', '铁炮部队远程武器威力', [6, 12, 20], '%'], ['defence', '铁炮部队近战防御', [4, 8, 12], '']] } },
  { id: 'coin', name: '勘定奉行', live: { unit: '外洋佣兵', card: 'own/card_h3.webp', fx: [['income', '建筑收入', [3, 6, 10], '%'], ['trade_agreement', '贸易收入', [5, 10, 20], '%']] },
    dead: { unit: '骨面剑士', card: 'own/card_d3.webp', fx: [['nor_pillaging', '劫掠定居点所得', [10, 20, 35], '%'], ['ruin_spread', '焚毁寺社所得劫火', [5, 10, 15], '']] } },
  { id: 'rice', name: '兵粮奉行', live: { unit: '足轻长枪兵', card: '../../shared/cards/yari_ashigaru_0.webp', fx: [['replenishment', '伤亡补充速率', [3, 6, 10], '%'], ['attrition', '所受损耗', [-10, -20, -35], '%']] },
    dead: { unit: '赤鬼众', card: 'own/card_d4.webp', fx: [['casualties', '战胜后恢复兵力', [4, 8, 12], '%'], ['replenishment', '敌境伤亡补充速率', [3, 6, 10], '%']] } },
  { id: 'rear', name: '殿军', live: { unit: '长枪武士', card: '../../shared/cards/yari_samurai_0.webp', fx: [['siege_defence', '守城时近战防御', [4, 8, 12], ''], ['morale', '守军领导力', [4, 8, 12], '']] },
    dead: { unit: '弯角长枪武士', card: 'own/card_d5.webp', fx: [['resistance_physical', '近战部队物理抗性', [4, 7, 10], '%'], ['morale', '近战部队领导力', [3, 6, 9], '']] } },
  { id: 'sea', name: '海将', live: { unit: '抱大筒众', card: 'own/card_h6.webp', fx: [['icon_dragonships', '海上移动距离', [8, 15, 25], '%'], ['public_order', '海外定居点治安', [1, 2, 4], '']] },
    dead: { unit: '龙兜武士', card: 'own/card_d6.webp', fx: [['weapon_damage', '海外作战时武器威力', [5, 10, 15], '%'], ['morale', '海外敌军领导力', [-2, -4, -6], '']] } },
];
const OPEN_AT = { coin: ['占领省份', 3], rice: ['占领省份', 4], rear: ['占领省份', 6], sea: ['统一尼朋', 18] };

/* k: live 在世 / dead 亡臣 / empty 空席 / locked 未设 ；cap：入火时的战功，添火不能超过它 */
const L = (who, m) => ({ k: 'live', who, m }), D = (who, m, cap) => ({ k: 'dead', who, m, cap }), E = { k: 'empty' }, X = { k: 'locked' };
const PRESETS = {
  early: { turn: 4, fire: 60, prov: 2, temples: 22, fiefs: 0, old: ['雨宫 弥七', '古川 玄斋', '斋木 入道', '早苗 鹤丸'], pool: ['久世 铁之助', '桐野 宗庵', '田子 兵库', '白根 静', '汐见 九郎', '榛叶 左近', '千原 主水'], sel: 'gun',
    s: { van: L('鹫尾 玄蕃', 3), gun: E, coin: X, rice: X, rear: X, sea: X } },
  mid: { turn: 46, fire: 95, prov: 7, temples: 13, fiefs: 1, old: ['雨宫 弥七', '古川 玄斋', '早苗 鹤丸'], pool: ['汐见 九郎', '榛叶 左近', '千原 主水', '深见 隼人', '布施 又八'], sel: 'van',
    s: { van: L('鹫尾 玄蕃', 9), gun: L('久世 铁之助', 5), coin: L('桐野 宗庵', 7), rice: D('田子 兵库', 4, 8), rear: D('斋木 入道', 2, 6), sea: X } },
  late: { turn: 112, fire: 210, unified: true, prov: 15, temples: 0, fiefs: 3, old: ['早苗 鹤丸'], pool: ['深见 隼人', '布施 又八', '泉田 内记'], sel: 'sea',
    s: { van: D('鹫尾 玄蕃', 9, 10), gun: L('榛叶 左近', 6), coin: L('千原 主水', 4), rice: D('田子 兵库', 5, 8), rear: D('白根 静', 7, 9), sea: L('汐见 九郎', 8) } },
};

let G, busy = false;
const $ = s => document.querySelector(s), el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const tier = m => m >= 7 ? 3 : m >= 4 ? 2 : m >= 1 ? 1 : 0, TN = ['', '一档', '二档', '三档'];
const seat = id => SEATS.find(s => s.id === id), sg = v => (v > 0 ? '+' : '') + v;
const count = k => SEATS.filter(s => G.s[s.id].k === k).length;
const load = k => { G = JSON.parse(JSON.stringify(PRESETS[k] || PRESETS.mid)); G.key = PRESETS[k] ? k : 'mid'; closePop(); render(); };

/* ---------- 效果行 ---------- */
const row = (ic, tx, cls = '') => `<div class="fx ${cls}"><img src="${ic.includes('/') ? ic : FX + ic + '.webp'}"><span>${tx}</span></div>`;
function sideRows(side, t, on) {
  const show = t || 1, c = on ? '' : 'dim';
  const r = side.fx.map(f => row(f[0], `${f[1]}：${sg(f[2][show - 1])}${f[3]}`, c));
  const n = [0, 0, 2, 4][show];
  r.push(n ? row('unit_capacity', `${side.unit}部队容量：+${n}`, c) : row('unit_capacity', `${side.unit}：战功 4 时解锁`, 'dim'));
  return r.join('');
}
/* ---------- 刀：在世看出鞘多少，亡臣看还烧着多少 ---------- */
const STEP = 40.4, HILT = 165;
function blade(st) {
  const b = $('#blade'); b.className = st.k;
  const w = HILT + (st.m || 0) * STEP; $('#saya').style.left = (w - 4) + 'px'; $('#saya').style.top = (12 - 9 * ((st.m || 0) / 10) ** 2) + 'px'; $('#kat').style.width = (w + 8) + 'px';
  $('#hot').style.width = (HILT + (st.m || 0) * STEP) + 'px';
}

function render() {
  const cur = G.s[G.sel], S = seat(G.sel);
  $('#fire b').textContent = G.fire; $('#prov b').textContent = G.prov; $('#turn').textContent = '第 ' + G.turn + ' 回合';
  /* 场景 */
  SEATS.forEach(s => {
    const st = G.s[s.id];
    $('#l_' + s.id).classList.toggle('on', st.k === 'live');
    $('#d_' + s.id).classList.toggle('on', st.k === 'dead');
    const p = $('#p_' + s.id), risk = st.k === 'live' && RISK[st.m];
    p.className = 'plate ' + st.k + (G.sel === s.id ? ' sel' : '') + (risk ? ' risk' : '');
    p.innerHTML = `<i></i><em>${s.name}</em>` + (st.k === 'live' || st.k === 'dead' ? `<b><img src="own/ic_${st.k === 'live' ? 'merit' : 'dead'}.webp">${st.m}</b>` : st.k === 'locked' ? `<b><img class="lk" src="${SK}lock.webp"></b>` : '<b class="va">空席</b>');
  });
  $('#d_temple').textContent = G.temples ? '焚毁一处寺社' : '焚毁一处海外寺院'; $('#d_prov').style.display = G.prov + G.fiefs < 18 ? '' : 'none';
  /* 全局状态行 */
  const d = count('dead'), f = G.fiefs, filled = SEATS.filter(s => ['live', 'dead'].includes(G.s[s.id].k) && tier(G.s[s.id].m) >= 2).length;
  $('#realm').innerHTML = row('own/ic_dead.webp', d ? `亡臣 ${d}：治安 -${2 * d}，秩序势力关系 -${10 * d}` : '亡臣 0', d ? 'bad' : 'dim') + row('own/ic_fief.webp', f ? `藩国 ${f}：治安 +${f}，尼朋势力关系 +${8 * f}，贡金 +${600 * f}` : '藩国 0', f ? '' : 'dim');
  $('#full').innerHTML = `<span class="slot"><img src="own/ic_live.webp"></span><span>六席皆至二档 <u class="${filled === 6 ? 'ok' : ''}">${filled} / 6</u></span>`;

  /* 中栏 */
  $('#sname').textContent = S.name;
  $('#who').innerHTML = cur.k === 'live' ? `${cur.who}<s>在世</s>` : cur.k === 'dead' ? `${cur.who}<s class="r">亡臣</s>` : cur.k === 'empty' ? '<s>空席</s>' : '<s>尚未设席</s>';
  $('#gauge').style.display = cur.k === 'live' || cur.k === 'dead' ? '' : 'none';
  blade(cur);
  const t = tier(cur.m || 0), tk = $('#tk'), dd = cur.k === 'dead';
  tk.textContent = dd ? '上限' : '谋反'; tk.className = dd ? 'c' : 'r'; tk.style.left = (HILT + (dd ? cur.cap + ([4, 7].includes(cur.cap) ? .9 : 0) : 8.45) * STEP) + 'px';
  $('#merit').innerHTML = cur.k === 'live' ? `<img src="own/ic_merit.webp">战功 <b>${cur.m} / 10</b><i>${TN[t]}</i>` : cur.k === 'dead' ? `<img src="own/ic_merit.webp">战功 <b>${cur.m} / ${cur.cap}</b><i>${TN[t]}</i>` : '';
  let line = '';
  if (cur.k === 'live') line = RISK[cur.m] ? row('cotw_force_rebellion', `谋反：每回合 ${RISK[cur.m]}%`, 'bad') : row('own/ic_merit.webp', '所率军队每胜一场：战功 +1', '');
  if (cur.k === 'dead') line = row('own/ic_merit.webp', '所率军队每战一场：战功 -1', 'bad') + (cur.m <= 2 ? row('casualties', '战功归零：化为灰烬', 'bad') : '');
  if (cur.k === 'locked') { const o = OPEN_AT[S.id], v = Math.min(S.id === 'sea' ? G.prov + G.fiefs : G.prov, o[1]); line = `<div class="obj"><span class="slot"><img src="${FX}settlement.webp"></span><span>${o[0]} <u>${v} / ${o[1]}</u></span></div>`; }
  if (cur.k === 'empty') line = `<div class="obj"><span class="slot"><img src="own/ic_live.webp"></span><span>可任命的家臣 <u class="ok">${G.pool.length}</u></span></div><div class="obj"><span class="slot"><img src="own/ic_dead.webp"></span><span>未归的旧部 <u class="${G.old.length ? 'ok' : ''}">${G.old.length} / 4</u></span></div>`;
  $('#line').innerHTML = line; $('#line').className = cur.k === 'empty' || cur.k === 'locked' ? 'up' : '';

  /* 左右两栏：左人右火 */
  const lt = cur.k === 'live' ? t : cur.k === 'empty' ? 1 : t, rt = cur.k === 'dead' ? t : cur.k === 'live' ? t : cur.k === 'empty' ? tier(OLD_RANK) : 1;
  $('#lh').textContent = { live: '在世', empty: '任命家臣', dead: '在世', locked: '在世' }[cur.k];
  $('#rh').textContent = { live: '入火之后', empty: '唤回旧部', dead: '亡臣', locked: '亡臣' }[cur.k];
  $('#lfx').innerHTML = sideRows(S.live, lt, cur.k === 'live'); $('#rfx').innerHTML = sideRows(S.dead, rt, cur.k === 'dead');
  card('#lcard', S.live, cur.k === 'live' && t >= 2); card('#rcard', S.dead, cur.k === 'dead' && t >= 2);
  buttons(cur, S);
}
function card(q, side, on) { const c = $(q); c.className = 'card' + (on ? '' : ' off'); c.querySelector('.art').src = side.card; c.querySelector('p').textContent = side.unit; }

/* ---------- 按钮 ---------- */
function btn(q, label, cost, why, fn, tip) {
  const b = $(q); b.style.display = label ? '' : 'none'; if (!label) return;
  b.className = 'btn' + (why ? ' off' : ''); b.innerHTML = `<span>${label}</span>` + (cost ? `<em class="${G.fire < cost ? 'no' : ''}"><img src="own/ic_fire.webp">${cost}</em>` : '') + (label === '封为藩主' ? `<em class="${G.prov < 4 ? 'no' : ''}"><img src="${FX}settlement.webp">1</em>` : '');
  b.onclick = why ? null : fn; b.dataset.tip = JSON.stringify({ t: label, r: tip, w: why });
}
function buttons(c, S) {
  const poor = n => G.fire < n ? `劫火不足：${G.fire} / ${n}` : '';
  if (c.k === 'live') {
    btn('#lb', '封为藩主', 0, c.m < 7 ? `战功不足：${c.m} / 7` : G.prov < 4 ? `占领省份不足：${G.prov} / 4` : '', () => ask('fief'), [['own/ic_fief.webp', '让出一省，成为附庸'], ['treasury', '每回合贡金：+600'], ['public_order', '全境治安：+1'], ['diplomacy', '与尼朋势力关系：+8'], ['cotw_transfer_settlement', '此席空出', 'bad']]);
    btn('#rb', '投入劫火', COST_BURN, poor(COST_BURN), () => ask('burn'), [['own/ic_dead.webp', '成为亡臣，永不谋反'], ['own/ic_merit.webp', `战功上限定为 ${c.m}`], ['public_order_outraged', '全境治安：-2', 'bad'], ['diplomacy', '与秩序势力关系：-10', 'bad']]);
  } else if (c.k === 'dead') {
    btn('#lb', '熄火腾席', 0, '', () => ask('ash'), [['casualties', `${c.who} 化为灰烬`, 'bad'], ['own/ic_live.webp', '此席空出，可另行任命']]);
    btn('#rb', '添火', COST_FEED, c.m >= c.cap ? `已达入火时的战功：${c.m} / ${c.cap}` : poor(COST_FEED), () => { G.fire -= COST_FEED; c.m++; render(); }, [['own/ic_merit.webp', `战功：+1（上限 ${c.cap}）`]]);
  } else if (c.k === 'empty') {
    btn('#lb', '任命', 0, G.pool.length ? '' : '没有可任命的家臣', () => { G.s[S.id] = L(G.pool.shift(), 1); render(); }, [['own/ic_live.webp', G.pool[0] ? `${G.pool[0]} 入席` : '无人可用'], ['own/ic_merit.webp', '战功：1']]);
    btn('#rb', '唤回', COST_RECALL, G.old.length ? poor(COST_RECALL) : '当年的旧部已全部归来', () => ask('recall'), [['own/ic_dead.webp', G.old[0] ? `${G.old[0]} 自火中归来` : '无人可唤'], ['own/ic_merit.webp', `战功：${OLD_RANK}（上限 ${OLD_RANK}）`], ['public_order_outraged', '全境治安：-2', 'bad'], ['diplomacy', '与秩序势力关系：-10', 'bad']]);
  } else { btn('#lb'); btn('#rb'); }
}

/* ---------- 弹窗 ---------- */
function closePop() { $('#pop').className = ''; }
function pop(o) {
  $('#pop').className = 'on'; $('#pt').textContent = o.t; $('#pi').src = o.img; $('#px').textContent = o.x; $('#pf').innerHTML = o.f; $('#pf').className = o.f.startsWith('<div><') || o.f.startsWith('<div><div') ? 'two' : '';
  const y = $('#py'), n = $('#pn'); y.innerHTML = `<span>${o.yes}</span>` + (o.cost ? `<em><img src="own/ic_fire.webp">${o.cost}</em>` : ''); y.onclick = () => { closePop(); o.go && o.go(); };
  n.style.display = o.no === false ? 'none' : ''; n.onclick = closePop; $('#pop').classList.toggle('one', o.no === false);
}
/* 入火前后的得失：s = 1 得到这一侧，-1 失去这一侧 */
const gain = (side, t, s) => side.fx.map(f => row(f[0], `${f[1]}：${sg(s * f[2][t - 1])}${f[3]}`, s < 0 ? 'bad' : '')).join('') + (t > 1 ? row('unit_capacity', `${side.unit}部队容量：${sg(s * [0, 0, 2, 4][t])}`, s < 0 ? 'bad' : '') : '');
function ask(kind) {
  const c = G.s[G.sel], S = seat(G.sel), id = S.id, t = tier(c.m || 0);
  if (kind === 'burn') pop({ t: '投入劫火', img: 'own/ev_burn.webp', x: `${c.who}为主君立下的功劳，已经大到让人睡不安稳。火从那一夜烧到今天，还缺一个名字。`, yes: '投入劫火', cost: COST_BURN,
    f: '<div>' + row('own/ic_dead.webp', '成为亡臣，永不谋反') + row('own/ic_merit.webp', `战功：${c.m}（上限 ${c.m}）`) + gain(S.dead, t, 1) + '</div><div>' + gain(S.live, t, -1) + row('public_order_outraged', '全境治安：-2', 'bad') + row('diplomacy', '与秩序势力关系：-10', 'bad') + '</div>',
    go: () => { G.fire -= COST_BURN; G.s[id] = D(c.who, c.m, c.m); render(); } });
  if (kind === 'fief') pop({ t: '封为藩主', img: 'own/ev_fief.webp', x: `给${c.who}一座城，一片海岸，再送他走得远远的。他拿到了想要的，也就不必来取别的。`, yes: '封为藩主',
    f: '<div>' + row('own/ic_fief.webp', `${c.who} 成为附庸`) + row('treasury', '每回合贡金：+600') + row('public_order', '全境治安：+1') + row('diplomacy', '与尼朋势力关系：+8') + '</div><div>' + gain(S.live, t, -1) + row('cotw_transfer_settlement', '失去省份：1', 'bad') + row('own/ic_live.webp', `${S.name}席空出`, 'bad') + '</div>',
    go: () => { G.prov--; G.fiefs++; G.s[id] = { k: 'empty' }; render(); } });
  if (kind === 'recall') pop({ t: '唤回旧部', img: 'own/ev_recall.webp', x: `${G.old[0]}死在那一夜，守的是主君的门。灰还没有冷透，他听得见。`, yes: '唤回', cost: COST_RECALL,
    f: row('own/ic_dead.webp', `${G.old[0]} 出任${S.name}`) + row('own/ic_merit.webp', `战功：${OLD_RANK}（上限 ${OLD_RANK}）`) + row('public_order_outraged', '全境治安：-2', 'bad') + row('diplomacy', '与秩序势力关系：-10', 'bad'),
    go: () => { G.fire -= COST_RECALL; G.s[id] = D(G.old.shift(), OLD_RANK, OLD_RANK); render(); } });
  if (kind === 'ash') pop({ t: '熄火腾席', img: 'own/ev_ash.webp', x: `火一撤，${c.who}便只剩一副空甲。他不会再回来第二次。`, yes: '熄火',
    f: row('casualties', `${c.who} 化为灰烬`, 'bad') + row('public_order', '全境治安：+2') + row('diplomacy', '与秩序势力关系：+10') + row('own/ic_live.webp', `${S.name}席空出`),
    go: () => { G.s[id] = { k: 'empty' }; render(); } });
}
function revolt(id) {
  const c = G.s[id], S = seat(id), kyoto = !G.unified; G.sel = id;
  G.s[id] = { k: 'empty' }; G.prov--; render();
  pop({ t: '敌在本阵', img: 'own/ev_revolt.webp', x: `${c.who}的旗号围住了本阵。上一次，也是最信任的那一个。`, yes: '迎战', no: false,
    f: row('cotw_force_rebellion', `${c.who} 率军${kyoto ? '投奔京都' : '自立'}`, 'bad') + row('cotw_transfer_settlement', '失去省份：1', 'bad') + row('own/ic_live.webp', `${S.name}席空出`, 'bad') });
}

/* ---------- 演示：结束回合（每回合各军按席次轮流打一场，都算打赢） ---------- */
function endTurn(roll = Math.random) {
  closePop(); G.turn++; let reb = null, wins = 0;
  SEATS.forEach((s, i) => {
    const c = G.s[s.id]; if (c.k !== 'live' && c.k !== 'dead') return;
    if (c.k === 'live' && RISK[c.m] && !reb && roll() * 100 < RISK[c.m]) { reb = s.id; return; }
    if ((i + G.turn) % 2) return;
    wins++; if (c.k === 'live') c.m = Math.min(10, c.m + 1); else if (--c.m <= 0) G.s[s.id] = { k: 'empty' };
  });
  G.fire = Math.min(FIRE_MAX, G.fire + wins * 5);
  if (reb) revolt(reb); else render();
}
function conquer() {
  if (G.prov + G.fiefs >= 18) return; closePop(); G.prov++; if (G.prov + G.fiefs >= 18) G.unified = true;
  for (const k in OPEN_AT) if (G.s[k].k === 'locked' && (k === 'sea' ? G.unified : G.prov >= OPEN_AT[k][1])) G.s[k] = { k: 'empty' };
  render();
}
function burnTemple() { closePop(); if (G.temples) G.temples--; const c = G.s.coin; G.fire = Math.min(FIRE_MAX, G.fire + 40 + (c.k === 'dead' ? [0, 5, 10, 15][tier(c.m)] : 0)); render(); }

/* ---------- tooltip（原版框） ---------- */
const tipHtml = o => `<h5>${o.t}</h5>` + (o.r || []).map(r => row(r[0], r[1], r[2] || '')).join('') + (o.w ? `<div class="why"><img src="${SK}icon_cross.webp">${o.w}</div>` : '') + (o.p ? `<p>${o.p}</p>` : '');
const TIPS = {
  fire: () => ({ t: `劫火：${G.fire} / ${FIRE_MAX}`, r: [['own/ic_temple.webp', '焚毁一处寺社：+40'], ['melee', '任一席所率军队获胜：+5'], ['own/ic_temple.webp', `尼朋尚存寺社：${G.temples}`, G.temples ? 'n' : 'bad']], p: G.temples ? '' : '尼朋的寺社已经烧尽，火要往海外去找。' }),
  prov: () => ({ t: `占领省份：${G.prov}`, r: [['own/ic_fief.webp', `藩国省份：${G.fiefs}`, 'n'], ['settlement', `统一尼朋：${G.prov + G.fiefs} / 18`, 'n']] }),
  full: () => { const c = $('#full u').className ? '' : 'dim'; return { t: '六席皆至二档', r: [['morale', '全军领导力：+5', c], ['campaign_movement', '海外战役移动距离：+10%', c]] }; },
  gauge: () => { const c = G.s[G.sel]; return c.k === 'dead' ? { t: '亡臣的战功', r: [['own/ic_merit.webp', '每战一场：-1', 'bad'], ['own/ic_fire.webp', `添火一次：+1（上限 ${c.cap}）`]] } : { t: '家臣的战功', r: [['own/ic_merit.webp', '每胜一场：+1'], ['cotw_force_rebellion', '战功 8：谋反 5%', 'bad'], ['cotw_force_rebellion', '战功 9：谋反 12%', 'bad'], ['cotw_force_rebellion', '战功 10：谋反 25%', 'bad']] }; },
  help: () => ({ t: '烬中评定', p: '在世的家臣越战越强，也越可能谋反。投进火里便不再背叛，但只会越烧越弱。' }),
  back: () => ({ t: '返回' }),
};
document.addEventListener('mousemove', e => {
  const h = e.target.closest('[data-tip],[data-tk]'), T = $('#tip'); if (!h) { T.style.display = 'none'; return; }
  T.innerHTML = tipHtml(h.dataset.tk ? TIPS[h.dataset.tk]() : JSON.parse(h.dataset.tip)); T.style.display = 'block';
  const k = scale(), x = e.clientX / k + 18, y = e.clientY / k + 18; T.style.left = Math.min(x, 1900 - T.offsetWidth) + 'px'; T.style.top = Math.min(y, 1070 - T.offsetHeight) + 'px';
});
const scale = () => Math.min(innerWidth / 1920, innerHeight / 1080);
function fit() { const k = scale(); document.body.style.transformOrigin = '0 0'; document.body.style.transform = Math.abs(k - 1) > .001 ? `scale(${k})` : ''; }
addEventListener('resize', fit);

/* 场景里的六席：own/seats.json 的内容直接写在这里（切片位置、名牌位置），单位 px，相对窗口 */
function build() {
  const sc = $('#scene');
  ['coin', 'rice', 'gun', 'rear', 'van', 'sea'].map(seat).forEach(s => {   /* 由远到近叠 */
    const g = GEO[s.id];
    for (const [k, p] of [['l', 'live'], ['d', 'dead']]) sc.append(el(`<img class="fig" id="${k}_${s.id}" src="own/seat_${s.id}_${p}.webp" style="left:${g.x}px;top:${g.y}px">`));
  });
  SEATS.forEach(s => {
    const g = GEO[s.id];
    const h = el(`<div class="hit" style="left:${g.hx}px;top:${g.hy}px;width:${g.hw}px;height:${g.hh}px"></div>`), p = el(`<div id="p_${s.id}" style="left:${g.px}px;top:${g.py}px"></div>`);
    h.onclick = p.onclick = () => { G.sel = s.id; render(); }; sc.append(h, p);
  });
}
build(); fit();
$('#d_end').onclick = () => endTurn(); $('#d_temple').onclick = burnTemple; $('#d_prov').onclick = conquer;
document.querySelectorAll('[data-go]').forEach(a => a.onclick = () => { location.hash = a.dataset.go; load(a.dataset.go); });
/* #mid/burn 这类后缀只给截图用 */
const [h0, h1, h2] = location.hash.slice(1).split('/'); load(h0 || 'mid');
if (h2) { G.sel = h2; render(); }
if (h1 === 'revolt') revolt(G.sel); else if (h1 && h1 !== 'sel') ask(h1);
addEventListener('hashchange', () => { const k = location.hash.slice(1).split('/')[0]; if (PRESETS[k] && k !== G.key) load(k); });
