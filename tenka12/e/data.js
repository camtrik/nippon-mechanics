/* 机制数据。顺序固定：恐虐、奸奇、纳垢、色孽（钟面从左到右，宿敌左右对称） */
var ORDER = ['khorne', 'tzeentch', 'nurgle', 'slaanesh'];
var STEPS = [3, 7, 12, 18, 25];           /* 每排乳钉 3、4、5、6、7 颗，累计数就是里程碑 */
var ROWS = [3, 4, 5, 6, 7];
var ROUND = 25;                           /* 一轮 25 颗，第二轮把旧钉重铸一遍 */
var UNION_STEPS = [1, 3, 6, 10, 15];
var COST_BASE = 1000, COST_STEP = 200;
var BLESS_COST = [10, 10, 15, 15, 20];

var GODS = {
  khorne: {
    name: '恐虐', rival: 'slaanesh',
    pts: 'img/pts_khorne.png', brass: 'img/brass_khorne.png', small: 'img/auth_khorne_icon.png', chip: 'img/chip_khorne.png',
    emblem: 'img/kho_fin.png', res: 'img/icon_soul_hybrid_khorne.png', ring: 'img/auth_counter_frame_kho.png',
    stud: 'img/stud_khorne.png', stud2: 'img/stud2_khorne.png', fx: 'img/fx_khorne.webp', boon: 'img/boon_khorne.png', ev: 'img/ev_khorne.jpg',
    bonus: [['img/icon_stat_damage_base.png', '近战威力'], ['img/modifier_icon_armour_piercing.png', '近战破甲伤害']],
    elite: { name: '血怒武士', card: 'img/unit_god_khorne.png', big: 'img/unit_god_khorne_big.jpg' },
    miles: [
      { t: 'unit', s: '招募：血怒武士' },
      { t: 'item', s: '战旗：『千颅大马印』' },
      { t: 'cap', s: '部队容量：血怒武士+2' },
      { t: 'item', s: '武器：『断罪血刃』' },
      { t: 'all', s: '全军近战攻击：+5' }],
    bless: [
      { n: '颅骨之誓', d: '每斩一首，便在刀鞘上刻一道，直到再没有地方可刻', i: 'img/icon_stat_attack.png', e: '近战攻击：+6', a: 'img/gift_khorne_1.png', on: 'img/gift_khorne_1_on.png', hv: 'img/gift_khorne_1_hover.png' },
      { n: '黄铜之躯', d: '滚烫的铜汁浇进甲缝，冷却之后就再也脱不下来', i: 'img/icon_stat_armour.png', e: '护甲强度：+15', a: 'img/gift_khorne_2.png', on: 'img/gift_khorne_2_on.png', hv: 'img/gift_khorne_2_hover.png' },
      { n: '饮血', d: '刀喝得越多，握刀的手就越稳', i: 'img/icon_stat_damage.png', e: '武器威力：+10%', a: 'img/gift_khorne_3.png', on: 'img/gift_khorne_3_on.png', hv: 'img/gift_khorne_3_hover.png' },
      { n: '踏骨', d: '他们冲锋时从不绕开脚下的人，无论那是谁', i: 'img/icon_stat_charge_bonus.png', e: '冲锋加成：+20%', a: 'img/gift_khorne_4.png', on: 'img/gift_khorne_4_on.png', hv: 'img/gift_khorne_4_hover.png' },
      { n: '血神注目', d: '王座上的那位低头看了一眼，从此谁也不敢后退', i: 'img/icon_stat_morale.png', e: '领导力：+12', a: 'img/gift_khorne_5.png', on: 'img/gift_khorne_5_on.png', hv: 'img/gift_khorne_5_hover.png' }]
  },
  tzeentch: {
    name: '奸奇', rival: 'nurgle',
    pts: 'img/pts_tzeentch.png', brass: 'img/brass_tzeentch.png', small: 'img/auth_tzeentch_icon.png', chip: 'img/chip_tzeentch.png',
    emblem: 'img/tze_fin.png', res: 'img/icon_soul_hybrid_tzeentch.png', ring: 'img/auth_counter_frame_tzh.png',
    stud: 'img/stud_tzeentch.png', stud2: 'img/stud2_tzeentch.png', fx: 'img/fx_tzeentch.webp', boon: 'img/boon_tzeentch.png', ev: 'img/ev_tzeentch.jpg',
    bonus: [['img/icon_stat_ranged_damage_base.png', '远程威力'], ['img/icon_mana.png', '法术威力']],
    elite: { name: '魔焰铁炮众', card: 'img/unit_god_tzeentch.png', big: 'img/unit_god_tzeentch_big.jpg' },
    miles: [
      { t: 'unit', s: '招募：魔焰铁炮众' },
      { t: 'item', s: '战旗：『千眼马印』' },
      { t: 'cap', s: '部队容量：魔焰铁炮众+2' },
      { t: 'item', s: '奥术物品：『逆写禁典』' },
      { t: 'all', s: '全军法术抗性：+10%' }],
    bless: [
      { n: '诡火弹', d: '铅丸离膛时还是铅丸，落地时已经说不清是什么', i: 'img/modifier_icon_magical.png', e: '魔法攻击', a: 'img/gift_tzeentch_1.png', on: 'img/gift_tzeentch_1_on.png', hv: 'img/gift_tzeentch_1_hover.png' },
      { n: '改写之膛', d: '枪管内壁的铭文每天都不一样，射手从不细读', i: 'img/icon_stat_ranged_damage.png', e: '远程威力：+10%', a: 'img/gift_tzeentch_2.png', on: 'img/gift_tzeentch_2_on.png', hv: 'img/gift_tzeentch_2_hover.png' },
      { n: '千眼', d: '羽毛上的每只眼睛都替他瞄准', i: 'img/icon_stat_range.png', e: '射程：+10%', a: 'img/gift_tzeentch_3.png', on: 'img/gift_tzeentch_3_on.png', hv: 'img/gift_tzeentch_3_hover.png' },
      { n: '幻羽', d: '法术打在羽衣上，像雨水一样滑落', i: 'img/modifier_icon_magical.png', e: '法术抗性：+15%', a: 'img/gift_tzeentch_4.png', on: 'img/gift_tzeentch_4_on.png', hv: 'img/gift_tzeentch_4_hover.png' },
      { n: '变数之主', d: '刀明明砍中了他，可那是另一种可能里的事', i: 'img/icon_stat_defence.png', e: '特殊保护：+10%', a: 'img/gift_tzeentch_5.png', on: 'img/gift_tzeentch_5_on.png', hv: 'img/gift_tzeentch_5_hover.png' }]
  },
  nurgle: {
    name: '纳垢', rival: 'tzeentch',
    pts: 'img/pts_nurgle.png', brass: 'img/brass_nurgle.png', small: 'img/auth_nurgle_icon.png', chip: 'img/chip_nurgle.png',
    emblem: 'img/nur_fin.png', res: 'img/icon_soul_hybrid_nurgle.png', ring: 'img/auth_counter_frame_nur.png',
    stud: 'img/stud_nurgle.png', stud2: 'img/stud2_nurgle.png', fx: 'img/fx_nurgle.webp', boon: 'img/boon_nurgle.png', ev: 'img/ev_nurgle.jpg',
    bonus: [['img/icon_stat_health.png', '生命值'], ['img/icon_replenish.png', '伤亡补充率']],
    elite: { name: '腐朽力士', card: 'img/unit_god_nurgle.png', big: 'img/unit_god_nurgle_big.jpg' },
    miles: [
      { t: 'unit', s: '招募：腐朽力士' },
      { t: 'item', s: '战旗：『腐莲马印』' },
      { t: 'cap', s: '部队容量：腐朽力士+2' },
      { t: 'item', s: '护符：『疫铃』' },
      { t: 'all', s: '全军近战防御：+5' }],
    bless: [
      { n: '慈父之肉', d: '伤口流出来的东西，比流走的血更多', i: 'img/icon_stat_health.png', e: '生命值：+10%', a: 'img/gift_nurgle_1.png', on: 'img/gift_nurgle_1_on.png', hv: 'img/gift_nurgle_1_hover.png' },
      { n: '脓疮', d: '挨过这一刀的人，不必急着补第二刀', i: 'img/modifier_icon_poison.png', e: '毒素攻击', a: 'img/gift_nurgle_2.png', on: 'img/gift_nurgle_2_on.png', hv: 'img/gift_nurgle_2_hover.png' },
      { n: '麻木', d: '痛觉最先烂掉，这是慈父最体贴的礼物', i: 'img/icon_stat_defence.png', e: '近战防御：+6', a: 'img/gift_nurgle_3.png', on: 'img/gift_nurgle_3_on.png', hv: 'img/gift_nurgle_3_hover.png' },
      { n: '蛆愈', d: '蛆虫缝合甲片与皮肉，针脚细密', i: 'img/icon_stat_armour.png', e: '护甲强度：+15', a: 'img/gift_nurgle_4.png', on: 'img/gift_nurgle_4_on.png', hv: 'img/gift_nurgle_4_hover.png' },
      { n: '不朽之腐', d: '已经烂透的东西，还有什么可怕的', i: 'img/icon_stat_morale.png', e: '领导力：+12', a: 'img/gift_nurgle_5.png', on: 'img/gift_nurgle_5_on.png', hv: 'img/gift_nurgle_5_hover.png' }]
  },
  slaanesh: {
    name: '色孽', rival: 'khorne',
    pts: 'img/pts_slaanesh.png', brass: 'img/brass_slaanesh.png', small: 'img/auth_slaanesh_icon.png', chip: 'img/chip_slaanesh.png',
    emblem: 'img/sla_fin.png', res: 'img/icon_soul_hybrid_slaanesh.png', ring: 'img/auth_counter_frame_sla.png',
    stud: 'img/stud_slaanesh.png', stud2: 'img/stud2_slaanesh.png', fx: 'img/fx_slaanesh.webp', boon: 'img/boon_slaanesh.png', ev: 'img/ev_slaanesh.jpg',
    bonus: [['img/icon_stat_speed.png', '移动速度'], ['img/icon_stat_charge_bonus.png', '冲锋加成']],
    elite: { name: '极乐骑马武士', card: 'img/unit_god_slaanesh.png', big: 'img/unit_god_slaanesh_big.jpg' },
    miles: [
      { t: 'unit', s: '招募：极乐骑马武士' },
      { t: 'item', s: '战旗：『绯樱马印』' },
      { t: 'cap', s: '部队容量：极乐骑马武士+2' },
      { t: 'item', s: '附魔物品：『欢宴能面』' },
      { t: 'all', s: '全军近战攻击：+5' }],
    bless: [
      { n: '迅足', d: '琴声越来越快，他们的脚步也是', i: 'img/icon_stat_speed.png', e: '移动速度：+10%', a: 'img/gift_slaanesh_1.png', on: 'img/gift_slaanesh_1_on.png', hv: 'img/gift_slaanesh_1_hover.png' },
      { n: '千针', d: '每一刺都停在最疼的地方', i: 'img/icon_stat_attack.png', e: '近战攻击：+6', a: 'img/gift_slaanesh_2.png', on: 'img/gift_slaanesh_2_on.png', hv: 'img/gift_slaanesh_2_hover.png' },
      { n: '绯舞', d: '敌人看得出神，忘了自己也握着刀', i: 'img/icon_stat_defence.png', e: '近战防御：+6', a: 'img/gift_slaanesh_3.png', on: 'img/gift_slaanesh_3_on.png', hv: 'img/gift_slaanesh_3_hover.png' },
      { n: '痛楚之悦', d: '分不清是惨叫还是欢笑，也没有人在乎', i: 'img/icon_stat_damage.png', e: '武器威力：+10%', a: 'img/gift_slaanesh_4.png', on: 'img/gift_slaanesh_4_on.png', hv: 'img/gift_slaanesh_4_hover.png' },
      { n: '无上欢愉', d: '冲进枪林的那一瞬间，是他们活着的全部理由', i: 'img/icon_stat_charge_bonus.png', e: '冲锋加成：+30%', a: 'img/gift_slaanesh_5.png', on: 'img/gift_slaanesh_5_on.png', hv: 'img/gift_slaanesh_5_hover.png' }]
  }
};
var UNION = ['全军领导力：+3', '外交关系：混沌诸派+20', '全军特殊保护：+5%', '全军武器威力：+5%', '全派系招募费用：-15%'];

var CITY = [
  { id: 'khemri', name: '喀穆里', prov: '大幽冥河三角洲', x: 1000, y: 392, cap: true, lv: 3, inc: 640, god: null, done: false,
    blds: [['img/bld_settlement.png', 3], ['img/bld_walls.png', 2], ['img/bld_barracks.png', 2], ['img/bld_gold.png', 1], ['dig'], ['lock'], ['lock'], ['lock']] },
  { id: 'zandri', name: '赞迪里', prov: '大幽冥河三角洲', x: 600, y: 632, lv: 2, inc: 280, god: 'khorne', done: true,
    blds: [['img/bld_settlement.png', 2], ['img/bld_port.png', 2], ['dig'], ['lock']] },
  { id: 'arkhan', name: '阿克汉黑塔', prov: '大幽冥河三角洲', x: 1440, y: 262, lv: 2, inc: 310, god: null, done: false,
    blds: [['img/bld_settlement.png', 2], ['img/bld_arkhan.png', 1], ['dig'], ['lock']] },
  { id: 'karak', name: '卡拉巴德', prov: '大幽冥河三角洲', x: 478, y: 318, lv: 2, inc: 260, god: 'tzeentch', done: true,
    blds: [['img/bld_settlement.png', 2], ['img/bld_growth.png', 1], ['dig'], ['lock']] },
  { id: 'bagar', name: '巴格', prov: '漂移沙地', x: 1420, y: 580, lv: 1, inc: 190, god: null, done: false,
    blds: [['img/bld_settlement.png', 1], ['img/bld_income.png', 1], ['dig'], ['lock']] }
];

var UNITS = {
  lord: { name: '久世景隆', card: 'img/unit_lord_kagetaka.png', fixed: 1 },
  yucho: { name: '九条幽蝶', card: 'img/unit_hero_yucho.png', fixed: 1 },
  katana: { name: '太刀武士', card: 'img/unit_katana_samurai.png' },
  yari: { name: '枪武士', card: 'img/unit_yari_samurai.png' },
  bow: { name: '弓武士', card: 'img/unit_bow_samurai.png' },
  teppo: { name: '铁炮武士', card: 'img/unit_teppo_samurai.png' },
  raijin: { name: '雷刃旗本', card: 'img/unit_hatamoto_raijin.png' },
  ycav: { name: '枪骑兵', card: 'img/unit_yari_cavalry.png' },
  bcav: { name: '弓骑兵', card: 'img/unit_bow_cavalry.png' },
  yashi: { name: '枪足轻', card: 'img/unit_yari_ashigaru.png' },
  bashi: { name: '弓足轻', card: 'img/unit_bow_ashigaru.png' },
  mashi: { name: '铁炮足轻', card: 'img/unit_matchlock_ashigaru.png' }
};
function startState() {
  return {
    turn: 14, gold: 6400, income: 2150,
    base: { khorne: 1, tzeentch: 0, nurgle: 1, slaanesh: 0 },          /* 画面外已献的城 */
    baseInc: { khorne: 10, tzeentch: 0, nurgle: 5, slaanesh: 0 },
    res: { khorne: 20, tzeentch: 25, nurgle: 15, slaanesh: 0 },
    claimed: { khorne: [], tzeentch: [], nurgle: [], slaanesh: [] }, union: [],
    seen: null, sel: 'khemri', unit: 2, log: [],
    cities: JSON.parse(JSON.stringify(CITY)),
    army: [
      { k: 'lord', b: [] }, { k: 'yucho', b: [] },
      { k: 'katana', x: 3, b: [['khorne', 0], ['khorne', 1], ['khorne', 2]] }, { k: 'katana', x: 1, b: [] },
      { k: 'yari', x: 2, b: [] }, { k: 'bow', x: 1, b: [['tzeentch', 1]] },
      { k: 'teppo', x: 2, b: [['tzeentch', 0], ['tzeentch', 1], ['khorne', 1], ['khorne', 4]] }, { k: 'raijin', x: 1, b: [] },
      { k: 'ycav', x: 1, b: [] }, { k: 'bcav', b: [] }, { k: 'yashi', b: [] }, { k: 'yashi', b: [] }, { k: 'mashi', b: [] }, { k: 'bashi', b: [] }]
  };
}
function lateState() {
  var s = startState();
  s.turn = 126; s.gold = 48200; s.income = 21400;
  s.base = { khorne: 30, tzeentch: 13, nurgle: 22, slaanesh: 9 };
  s.baseInc = { khorne: 175, tzeentch: 70, nurgle: 130, slaanesh: 55 };
  s.res = { khorne: 412, tzeentch: 135, nurgle: 288, slaanesh: 96 };
  s.army = [
    { k: 'lord', b: [] }, { k: 'yucho', b: [] },
    { k: 'katana', x: 9, g: 'khorne', b: [] }, { k: 'katana', x: 9, g: 'khorne', b: [] }, { k: 'katana', x: 7, g: 'khorne', b: [] },
    { k: 'teppo', x: 8, g: 'tzeentch', b: [] }, { k: 'teppo', x: 6, g: 'tzeentch', b: [] }, { k: 'yashi', x: 7, g: 'nurgle', b: [] }, { k: 'yashi', x: 5, g: 'nurgle', b: [] },
    { k: 'ycav', x: 6, g: 'slaanesh', b: [] }, { k: 'raijin', x: 5, b: [['khorne', 0], ['khorne', 1], ['nurgle', 0], ['nurgle', 2], ['nurgle', 3]] },
    { k: 'raijin', x: 4, b: [['slaanesh', 0], ['slaanesh', 1]] }, { k: 'bow', x: 3, b: [] }, { k: 'bow', x: 2, b: [] }];
  s.army.forEach(function (u) { if (u.g) { for (var i = 0; i < 5; i++) u.b.push([u.g, i]); } });
  return s;
}
