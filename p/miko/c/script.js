/* 天岩户：闭门入夜 → 请来客入席 → 夜越深越强也越苦 → 开门，把一整夜换成一段白昼 */
const FX = '../../shared/ui/campaign_ui/effect_bundles/', SK = '../../shared/ui/skins/default/', CARD = '../../shared/cards/';
const WATCH = ['', '初更', '二更', '三更', '四更', '五更'];
const CAP = 150, NIGHT_MAX = 10;
const MET = 'met', KYO = 'kyoto';

/* night / dawn：在席每满一更加一档的数值 */
const G = {
  crow: { n: '御先烏', kind: 'k', cost: 15, unit: '御先烏', cap: 2, card: CARD + 'misaki_crow_0.webp', lore: '京都易主之夜，是它引路入山。',
    night: ['战略地图移动距离', 1, '%', 'campaign_movement'], dawn: ['战略地图移动距离', 4, '%', 'campaign_movement'] },
  fox: { n: '稻荷灵狐', kind: 'k', cost: 20, unit: '稻荷灵狐', cap: 2, card: CARD + 'inari_fox_0.webp', lore: '田垄与仓廪的使者。',
    night: ['伏击成功概率', 2, '%', 'icon_effects_ambush'], dawn: ['所有建筑收入产值', 5, '%', 'income'] },
  koma: { n: '狛犬', kind: 'k', cost: 25, unit: '狛犬', cap: 2, card: 'own/card_komainu.webp', lore: '守门的兽，不离神前半步。', req: ['神社', 3, 'shrine', 'settlement'],
    night: ['驻军近战防御', 1, '', 'siege_defence'], dawn: ['掌控力', 2, '', 'public_order'] },
  kirin: { n: '麒麟', kind: 'k', cost: 45, unit: '麒麟', cap: 1, card: CARD + 'kirin_0.webp', lore: '只为京都的主人现身。', req: ['收回京都', 1, 'kyoto', 'settlement'],
    night: ['法术抗性', 2, '%', 'resistance_magic'], dawn: ['外交关系：尼朋各派系', 8, '', 'diplomacy'] },
  tsuku: { n: '付丧神', kind: 'y', cost: 15, unit: '付丧神', cap: 3, card: 'own/card_tsukumogami.webp', lore: '被丢弃的旧物，仍记得主人。',
    night: ['夜幕下敌军补员速率', -4, '%', 'casualties'], dawn: ['建筑成本', -2, '%', 'construction'] },
  neko: { n: '猫又', kind: 'y', cost: 20, unit: '猫又', cap: 2, card: 'own/card_nekomata.webp', lore: '活得太久的猫，听得懂人话。',
    night: ['夜幕下敌军领导力', -2, '', 'morale'], dawn: ['英雄行动成功率', 1, '%', 'agent'] },
  tengu: { n: '天狗', kind: 'y', cost: 30, unit: '天狗', cap: 2, card: 'own/card_tengu.webp', lore: '高山的武者，看不起凡人。', req: ['夜战胜利', 3, 'wins', 'melee'],
    night: ['妖怪部队移动速度', 3, '%', 'battle_movement'], dawn: ['领主获得经验', 3, '%', 'experience'] },
  oni: { n: '鬼', kind: 'y', cost: 40, unit: '国崩巨鬼', cap: 1, card: CARD + 'kunikuzushi_oni_0.webp', lore: '有酒便来，天亮便走。', req: ['夜战胜利', 8, 'wins', 'melee'],
    night: ['妖怪部队武器威力', 5, '%', 'weapon_damage'], dawn: ['战后掳掠收入', 4, '%', 'nor_spoils'] },
};
const ROW = { k: ['crow', 'fox', 'koma', 'kirin'], y: ['tsuku', 'neko', 'tengu', 'oni'] };
const SEATREQ = [null, null, null, '收回京都', '统一尼朋'];

const PRESET = {
  early: { turn: 6, night: true, nt: 1, day: 0, jo: 38, inc: 6, since: { crow: 1 }, shrine: 1, wins: 0, kyoto: 0, uni: 0, dist: 3, seats: ['crow', null, null, null, null], gifts: [], sel: 'tsuku' },
  mid: { turn: 43, night: true, nt: 7, day: 0, jo: 62, inc: 12, since: { fox: 1, oni: 2 }, shrine: 5, wins: 9, kyoto: 0, uni: 0, dist: 2, seats: ['fox', 'oni', null, null, null], gifts: [], sel: 'tengu' },
  late: { turn: 112, night: false, nt: 0, day: 3, jo: 118, inc: 22, since: {}, shrine: 14, wins: 31, kyoto: 1, uni: 1, dist: 2, seats: [null, null, null, null, null],
    gifts: [['crow', 5], ['fox', 5], ['koma', 4], ['kirin', 3], ['oni', 2]], sel: 'kirin' },
};
let S, note = '', seed = 7;
const $ = id => document.getElementById(id);
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const watch = () => Math.ceil(S.nt / 2);
const cost = g => G[g].cost;
/* 在席更数：入席那一更算第一更 */
const stay = g => watch() - S.since[g] + 1;
const seated = () => S.seats.filter(Boolean);
const openSeats = () => 3 + S.kyoto + S.uni;
const known = g => { const r = G[g].req; return !r || S[r[2]] >= r[1]; };
const risk = () => { const w = watch(); if (!S.night || w < 4 || !seated().some(g => G[g].kind === 'y')) return 0;
  return Math.max(0, (w === 4 ? 15 : 30) - 5 * seated().filter(g => G[g].kind === 'k').length); };
const val = (e, w) => { const v = e[1] * w; return (v > 0 ? '+' : '') + v + e[2]; };
/* 「外交关系：尼朋各派系」这类自带冒号的名称，数值直接跟在后面 */
const line = (e, w) => e[0] + (e[0].includes('：') ? ' ' : '：') + val(e, w);
const fx = (icon, txt, cls = '', tip = '') => `<div class="fx ${cls}"${tip ? ` data-tip="${tip}"` : ''}><img src="${FX + icon}.webp"><span>${txt}</span></div>`;
const req = (icon, txt, cur, max) => `<div class="obj ${cur >= max ? 'done' : ''}"><i><img src="${cur >= max ? SK + 'icon_check_green_22px.webp' : FX + icon + '.webp'}"></i><span>${txt} <b>${Math.min(cur, max)} / ${max}</b></span></div>`;

/* 选中的来客能不能请，不能则说明缺什么 */
function why(g) {
  if (!S.night) return '岩户开启时，来客不入席';
  if (S.seats.includes(g)) return '已在席上';
  if (!known(g)) return `需要：${G[g].req[0]}${G[g].req[1] > 1 ? ' ' + S[G[g].req[2]] + ' / ' + G[g].req[1] : ''}`;
  if (seated().length >= openSeats()) return '席位已满';
  if (S.jo < cost(g)) return `神乐不足：${S.jo} / ${cost(g)}`;
  return '';
}
const debt = () => S.night ? 0 : S.day * 10;   // 白昼未尽就闭门，每欠一回合补 10 神乐
const nextSeat = () => S.seats.findIndex((g, i) => !g && i < openSeats());

function left() {
  let h = '';
  if (S.night) {
    const w = watch(), gs = seated(), r = risk();
    $('state').textContent = '常夜 · ' + WATCH[w];
    $('sub').innerHTML = `<img src="${SK}icon_hourglass.webp">第 ${S.nt} / ${NIGHT_MAX} 回合`;
    h += `<div class="hd"><span>夜幕</span></div>`;
    h += fx('morale', `领导力：妖怪与神使部队 +${2 * w}`, 'g');
    h += fx('public_order', `夜幕下敌方行省掌控力：-${2 * w}`, 'g');
    gs.forEach(g => h += fx(G[g].night[3], line(G[g].night, stay(g)), 'g', `来自：${G[g].n}||在席 ${stay(g)} 更`));
    h += fx('growth', `发展：-${6 * w}`, 'r') + fx('income', `所有建筑收入产值：-${4 * w}%`, 'r') + fx('diplomacy', `外交关系：人类派系 -${6 * w}`, 'r');
    if (w >= 4) h += fx('run_amok', `每回合妖怪离席概率：${r}%`, r ? 'r' : 'm', '离席的妖怪会在己方行省化为一支寇军||每位在席神使：-5%');
    h += `<div class="gap"></div>` + req('sphere_of_influence_size', S.uni ? '夜幕越海' : '夜幕及京都', w - 1, S.dist);
    h += `<div class="hd gold"><span>此刻开门</span></div>`;
    h += gs.length ? gs.map(g => fx(G[g].dawn[3], line(G[g].dawn, stay(g)), 'g2', `来自：${G[g].n}||在席 ${stay(g)} 更`)).join('') + fx('turns', `持续：${S.nt} 回合`, 'y') : fx('turns', '席上无客，没有馈赠', 'm');
  } else {
    $('state').textContent = S.day ? '天明' : '平日';
    $('sub').innerHTML = S.day ? `<img src="${SK}icon_hourglass.webp">尚余 ${S.day} 回合` : '白昼已尽';
    h += `<div class="hd gold"><span>白昼</span></div>`;
    if (S.day) {
      h += S.gifts.map(([g, w]) => fx(G[g].dawn[3], line(G[g].dawn, w), 'g', `来自：${G[g].n}`)).join('');
      h += fx('morale', '领导力：妖怪部队 -4', 'r');
    } else h += fx('turns', '没有馈赠', 'm');
  }
  $('list').innerHTML = h;
}

function scene() {
  $('night').className = S.night ? 'on' : ''; $('day').className = S.night ? '' : 'on';
  const w = S.night ? watch() : 0; $('lamps').className = S.night ? '' : 'day';
  $('lamps').innerHTML = [1, 2, 3, 4, 5].map(i => `<div class="lamp l${i} ${i <= w ? 'lit' : ''} ${i === w ? 'cur' : ''}" data-tip="${WATCH[i]} · 第 ${i * 2 - 1}–${i * 2} 回合||在席来客的效果与馈赠各加一档||己方行省发展：-${6 * i}||所有建筑收入产值：-${4 * i}%||夜幕外扩：${i - 1} 省${i === 4 ? '||妖怪离席概率：15%' : i === 5 ? '||妖怪离席概率：30%||五更尽时门自开，席上妖怪尽数散为寇军' : ''}"><img src="own/lamp_${i <= w ? 'lit' : 'off'}.webp"><b>${WATCH[i]}</b></div>`).join('');
  const ns = S.night && !why(S.sel) ? nextSeat() : -1;
  $('seats').innerHTML = S.seats.map((g, i) => {
    const lock = i >= openSeats(), ghost = i === ns;
    const who = g || (ghost ? S.sel : null);
    const tip = lock ? `席位未开||需要：${SEATREQ[i]}` : g ? `${G[g].n}||在席 ${stay(g)} 更||${line(G[g].night, stay(g))}||开门：${line(G[g].dawn, stay(g))}` : S.night ? '空席||从右侧选一位来客' : '空席||岩户关闭后来客才会入席';
    return `<div class="seat s${i} ${lock ? 'lock' : ''} ${g && g === S.sel ? 'sel' : ''}" data-i="${i}" data-tip="${tip}"><img class="mat" src="own/seat.webp">` +
      (who ? `<img class="who ${g ? '' : 'ghost'} ${who}" src="own/g_${who}.webp">` : '') + (lock ? `<img class="lk" src="${SK}lock.webp"><em>${SEATREQ[i]}</em>` : '') +
      (g ? `<em>${G[g].n}<b>×${stay(g)}</b></em>` : '') + `</div>`;
  }).join('');
  document.querySelectorAll('.seat').forEach(e => e.onclick = () => { const g = S.seats[e.dataset.i]; if (g) { S.sel = g; draw(); } });

  const b = $('main');
  if (S.night) { b.textContent = '开岩户'; b.className = 'btn'; b.dataset.tip = `开岩户||来客各归其处，席位清空||馈赠持续 ${S.nt} 回合||其间再闭门，每欠一回合付出神乐 10`; }
  else { const d = debt(), ok = S.jo >= d; b.textContent = '闭岩户'; b.className = 'btn' + (ok ? '' : ' off');
    b.dataset.tip = '闭岩户||御子隐入岩户，己方行省入夜，最长 10 回合' + (d ? `||[r]白昼尚余 ${S.day} 回合，馈赠即刻失效||[r]每回合补偿神乐 10${ok ? '' : `（神乐不足：${S.jo} / ${d}）`}` : ''); }
  $('due').innerHTML = `<img src="own/jo.webp">${debt()}`; $('due').style.display = debt() ? '' : 'none'; $('due').className = S.jo < debt() ? 'num bad' : 'num';
  $('note').textContent = note; $('note').style.display = note ? '' : 'none';
}

function right() {
  for (const k in ROW) $('row-' + k).innerHTML = ROW[k].map(g => `<div class="pt ${g === S.sel ? 'on' : ''} ${known(g) ? '' : 'lock'}" data-g="${g}" data-tip="${G[g].n}${known(g) ? '' : '||[r]需要：' + G[g].req[0] + (G[g].req[1] > 1 ? ' ' + S[G[g].req[2]] + ' / ' + G[g].req[1] : '')}">
    <img class="face" src="own/p_${g}.webp"><img class="fr" src="${SK}dlc29_nag_mortarchs/portrait_frame.webp">${g === S.sel ? `<img class="sl" src="own/portrait_sel.webp">` : ''}${S.seats.includes(g) ? `<img class="ck" src="${SK}icon_check_green_22px.webp">` : ''}${known(g) ? '' : `<img class="lk" src="${SK}lock.webp">`}</div>`).join('');
  document.querySelectorAll('.pt').forEach(e => e.onclick = () => { S.sel = e.dataset.g; note = ''; draw(); });
  const g = G[S.sel], on = S.seats.includes(S.sel), w = on ? stay(S.sel) : 1, per = on ? ` · ${w} 更` : ' · 每更';
  $('gname').textContent = g.n; $('glore').textContent = g.lore;
  $('gcard').innerHTML = `<img src="${g.card}">`; $('gcard').className = known(S.sel) ? '' : 'off';
  let h = `<h4>在席${per}</h4>` + fx(g.night[3], line(g.night, w), 'g') + fx('unit_capacity', `部队容量：${g.unit} +${g.cap}`, 'g');
  h += `<h4>开门馈赠${on ? '' : per}</h4>` + fx(g.dawn[3], line(g.dawn, w), 'g2');
  if (g.req) h += '<h4>条件</h4>' + req(g.req[3], g.req[0], S[g.req[2]], g.req[1]);
  $('gfx').innerHTML = h;
  const y = why(S.sel), b = $('invite');
  b.textContent = S.seats.includes(S.sel) ? '已入席' : '请其入席'; b.className = 'btn' + (y ? ' off' : '');
  b.dataset.tip = y ? `请其入席||[r]${y}` : `请其入席||在席每满一更，效果与馈赠加一档`;
  $('price').innerHTML = S.seats.includes(S.sel) ? '' : `<img src="own/jo.webp">${g.cost}`;
  $('price').className = S.night && S.jo < cost(S.sel) ? 'num bad' : 'num';
  $('price').style.display = S.seats.includes(S.sel) ? 'none' : '';
}

function draw() {
  $('jo').innerHTML = `<img src="own/jo.webp">${S.jo} <span class="g">(+${S.inc})</span>`;
  $('jo').dataset.tip = `神乐||神社与每回合：+${S.inc}||夜战获胜：+10||上限：${CAP}`;
  $('turn').textContent = '第 ' + S.turn + ' 回合';
  left(); scene(); right();
}

const gain = n => S.jo = Math.min(CAP, S.jo + n);
function invite() { const g = S.sel; if (why(g)) return; S.jo -= cost(g); S.seats[nextSeat()] = g; S.since[g] = watch(); note = `${G[g].n}入席`; draw(); }
function dawn(burst) {
  S.gifts = seated().filter(g => !burst || G[g].kind === 'k').map(g => [g, stay(g)]);
  const lost = burst ? seated().filter(g => G[g].kind === 'y').map(g => G[g].n) : [];
  S.day = S.nt; S.night = false; S.nt = 0; S.seats = S.seats.map(() => null);
  note = burst ? (lost.length ? `五更已尽，${lost.join('、')}散为寇军` : '五更已尽，岩户自开') : '岩户已开，天明';
}
function main() { if (S.night) dawn(false); else { if (S.jo < debt()) return; S.jo -= debt(); S.day = 0; S.night = true; S.nt = 1; S.gifts = []; note = '岩户已闭，入夜'; } draw(); }
function endTurn() {
  S.turn++; gain(S.inc); note = '';
  if (S.night) {
    if (S.nt >= NIGHT_MAX) dawn(true);
    else { const r = risk();
      if (r && rnd() * 100 < r) { const ys = seated().filter(g => G[g].kind === 'y'), g = ys[Math.floor(rnd() * ys.length)]; S.seats[S.seats.indexOf(g)] = null; note = `${G[g].n}离席，在己方行省化为寇军`; }
      S.nt++; }
  } else if (S.day) { S.day--; if (!S.day) { S.gifts = []; note = '白昼已尽'; } }
  draw();
}
function win() { if (!S.night) { note = '白昼没有夜战'; return draw(); } S.wins++; gain(10); note = '夜战获胜，神乐 +10'; draw(); }

/* tooltip：原版框，行内 [r] 开头为红字 */
const T = $('tip');
addEventListener('mousemove', e => {
  const t = e.target.closest && e.target.closest('[data-tip]'); if (!t) { T.style.display = 'none'; return; }
  const p = t.dataset.tip.split('||');
  T.innerHTML = `<h5>${p[0]}</h5>` + p.slice(1).map(x => x.startsWith('[r]') ? `<p class="r">${x.slice(3)}</p>` : `<p>${x}</p>`).join('');
  T.style.display = 'block'; const x = e.clientX / K, y = e.clientY / K;
  T.style.left = Math.min(x + 22, 1900 - T.offsetWidth) + 'px'; T.style.top = Math.min(y + 18, 1060 - T.offsetHeight) + 'px';
});
let K = 1;
function fit() { K = Math.min(innerWidth / 1920, innerHeight / 1080); document.body.style.transformOrigin = '0 0'; document.body.style.transform = Math.abs(K - 1) > .001 ? `scale(${K})` : ''; }
function load() {
  const [h, act] = location.hash.slice(1).split('-');
  S = structuredClone(PRESET[h] || PRESET.mid); note = ''; seed = 7;
  document.querySelectorAll('#demo a').forEach(a => a.className = a.hash === '#' + (PRESET[h] ? h : 'mid') ? 'on' : '');
  if (act === 'invite') invite(); if (act === 'open') { invite(); main(); }
  draw();
}
$('invite').onclick = invite; $('main').onclick = main; $('end').onclick = endTurn; $('win').onclick = win;
addEventListener('resize', fit); addEventListener('hashchange', load); fit(); load();
