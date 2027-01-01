/* 数据：四神、城市、赐福牌、部队。数值只为演示，规则见 notes.md */
const ORDER = ['kho', 'tze', 'nur', 'sla'];
const LONG = { kho: 'khorne', tze: 'tzeentch', nur: 'nurgle', sla: 'slaanesh' };
const RIVAL = { kho: 'sla', sla: 'kho', tze: 'nur', nur: 'tze' };

const RULE = {
  baseCost: 2000,      // 献祭底价
  stepCost: 500,       // 该神每多一座城，再加价
  firstGift: 50,       // 首次献祭立即给的赐福
  perTurn: 10,         // 每座献城每回合产出
  leaves: 6,           // 一架屏风六扇
  nodes: [2, 4, 6],    // 单神里程碑
  oath: [1, 2, 3],     // 四神各达到此数，魔刃开一铭
  slots: 5
};

const GOD = {
  kho: {
    name: '恐虐',
    per: [{ ic: 'fx_weapon_damage', t: '近战威力', v: 1 }, { ic: 'fx_armour_piercing', t: '近战破甲伤害', v: 1 }],
    nodes: [
      { ic: 'com_icon_state_troops', t: '血誓赤备', fx: [['fx_unit_capacity', '立即招募一队']], unit: 'u_kho' },
      { ic: 'com_icon_items_enchanted_item', t: '千首旗印', fx: [['fx_charge', '冲锋加成：+12'], ['fx_morale', '领导力：+8']], sub: '战旗' },
      { ic: 'com_icon_unique_ritual', t: '血海无岸', fx: [['fx_general_ability', '近战步兵部队获得『狂暴』']], sub: '全派系' }
    ],
    lore: '城门前的血还没有干，颅骨已经堆到城垛那么高。恐虐从不过问它们属于谁，只问还有没有更多。',
    evo: '最后一枚血印烙进铁甲时，阵中再没有人记得自己的名字。他们只记得刀。'
  },
  tze: {
    name: '奸奇',
    per: [{ ic: 'fx_ranged_damage', t: '远程伤害', v: 1 }, { ic: 'fx_ammo', t: '弹药容量', v: 1 }],
    nodes: [
      { ic: 'com_icon_state_troops', t: '幻焰铁炮众', fx: [['fx_unit_capacity', '立即招募一队']], unit: 'u_tze' },
      { ic: 'com_icon_items_arcane_item', t: '千眼图卷', fx: [['fx_magic', '魔法之风法力储量：每回合+3']], sub: '奥术物品' },
      { ic: 'com_icon_unique_ritual', t: '万变棋局', fx: [['fx_magical_attacks', '允许远程步兵部队进行魔法攻击']], sub: '全派系' }
    ],
    lore: '一夜之间，城中所有的镜子都映出了同一只眼睛。奸奇早已看过这一步棋，也看过它之后的千百步。',
    evo: '枪口喷出的不再是火药，而是还没有发生的事。中弹的人倒下之前，总像是早就知道了。'
  },
  nur: {
    name: '纳垢',
    per: [{ ic: 'fx_health_character', t: '生命值', v: 1 }, { ic: 'fx_replenishment', t: '补员速率', v: 1 }],
    nodes: [
      { ic: 'com_icon_state_troops', t: '疫瘴力士众', fx: [['fx_unit_capacity', '立即招募一队']], unit: 'u_nur' },
      { ic: 'com_icon_items_talisman', t: '腐莲念珠', fx: [['fx_resistance_physical', '物理抗性：10%'], ['fx_health_character', '生命值：+10%']], sub: '护符' },
      { ic: 'com_icon_unique_ritual', t: '不散之宴', fx: [['fx_replenishment', '允许在外国领土进行补员']], sub: '全派系' }
    ],
    lore: '井水先变了颜色，然后是人。纳垢慈祥地收下整座城，把每一声咳嗽都当成赞歌。',
    evo: '疮口不再疼了，肚腹却越来越沉。他们抬脚踏地，大地跟着烂开。'
  },
  sla: {
    name: '色孽',
    per: [{ ic: 'fx_battle_movement', t: '移动速度', v: 1 }, { ic: 'fx_charge', t: '冲锋加成', v: 1 }],
    nodes: [
      { ic: 'com_icon_state_troops', t: '狂宴骑马众', fx: [['fx_unit_capacity', '立即招募一队']], unit: 'u_sla' },
      { ic: 'com_icon_items_weapon', t: '惑心朱鞘', fx: [['fx_melee', '近战攻击：+10'], ['fx_army_morale', '敌方部队领导力：-6']], sub: '武器' },
      { ic: 'com_icon_unique_ritual', t: '极乐行军', fx: [['fx_campaign_movement', '战役移动范围：+15%']], sub: '全派系' }
    ],
    lore: '宴席从城主府一路摆到城墙上，没有人想离开，也没有人还能离开。色孽尝了一口，觉得尚可。',
    evo: '马比风快，人比马快。面具底下的笑，从那天起再也没有停过。'
  }
};

/* 魔刃三铭：四神各献 1 / 2 / 3 城 */
const OATH = [
  { t: '开刃', fx: [['fx_weapon_damage', '武器威力：+10%（久世 景隆）']] },
  { t: '饮魔', fx: [['icon_dae_undivided_points', '赐福牌花费：-20%']] },
  { t: '灭法', fx: [['fx_general_ability', '被动技能：『灭法』（久世 景隆）']] }
];

/* 赐福牌：每神五张，图标用原版混沌赠礼的五阶 */
const CARD = {
  kho: [
    { t: '饮血', c: 20, fx: [['fx_melee', '近战攻击：+6']], s: { atk: 6 } },
    { t: '断甲', c: 30, fx: [['fx_armour_piercing', '近战破甲伤害：+12%']], s: { dmg: 4 } },
    { t: '黄铜之躯', c: 40, fx: [['fx_armour', '护甲强度：+15']], s: { arm: 15 } },
    { t: '连颅', c: 50, fx: [['fx_weapon_damage', '武器威力：+10%']], s: { dmg: 5 } },
    { t: '血狂', c: 60, fx: [['fx_general_ability', '被动技能：『狂暴』']], s: {} }
  ],
  tze: [
    { t: '先见', c: 20, fx: [['fx_ranged_damage', '射程范围：+10%']], s: { rng: 14 } },
    { t: '幻焰', c: 30, fx: [['fx_magical_attacks', '允许进行魔法攻击']], s: {} },
    { t: '鸦羽', c: 40, fx: [['fx_barrier', '魔屏生命值：+600']], s: {} },
    { t: '千眼', c: 50, fx: [['fx_ranged_damage', '远程伤害：+12%']], s: { mis: 4 } },
    { t: '万变', c: 60, fx: [['fx_resistance_magic', '法术抗性：20%'], ['fx_ammo', '弹药容量：+20%']], s: {} }
  ],
  nur: [
    { t: '厚脂', c: 20, fx: [['fx_health_character', '生命值：+10%']], s: { hp: 780 } },
    { t: '麻木', c: 30, fx: [['fx_resistance_physical', '物理抗性：10%']], s: {} },
    { t: '恶疮', c: 40, fx: [['fx_attribute_causes_fear', '解锁属性：引发恐惧']], s: {} },
    { t: '疫刃', c: 50, fx: [['fx_phase_witch_elf_poison', '启用接触效果『中毒！』']], s: {} },
    { t: '不溃', c: 60, fx: [['fx_morale', '领导力：+12']], s: { mor: 12 } }
  ],
  sla: [
    { t: '轻捷', c: 20, fx: [['fx_battle_movement', '移动速度：+10%']], s: { spd: 4 } },
    { t: '锐觉', c: 30, fx: [['icon_stat_defence', '近战防御：+6']], s: { def: 6 } },
    { t: '疾击', c: 40, fx: [['fx_charge', '冲锋加成：+15']], s: { chg: 15 } },
    { t: '惑心', c: 50, fx: [['fx_army_morale', '敌方部队领导力：-8']], s: {} },
    { t: '无餍', c: 60, fx: [['fx_attribute_fatigue_immune', '解锁属性：体力充沛']], s: {} }
  ]
};

const STAT = [['hp', 'icon_stat_health', '生命值', 12000], ['arm', 'icon_stat_armour', '护甲强度', 140], ['mor', 'icon_stat_morale', '领导力', 110], ['spd', 'icon_stat_speed', '移动速度', 100],
  ['atk', 'icon_stat_attack', '近战攻击', 80], ['def', 'icon_stat_defence', '近战防御', 80], ['dmg', 'icon_stat_damage', '武器威力', 80], ['chg', 'icon_stat_charge_bonus', '冲锋加成', 80],
  ['mis', 'icon_stat_ranged_damage', '远程威力', 60], ['rng', 'icon_stat_range', '射程范围', 220]];

const UNIT = {
  yari_ashigaru: { n: '长枪足轻', k: '长矛步兵', s: { hp: 7200, arm: 40, mor: 54, spd: 34, atk: 22, def: 36, dmg: 26, chg: 6 } },
  matchlock_ashigaru: { n: '铁炮足轻', k: '远程步兵', s: { hp: 6000, arm: 35, mor: 50, spd: 34, atk: 14, def: 14, dmg: 20, chg: 4, mis: 24, rng: 140 } },
  katana_samurai: { n: '武士刀武士', k: '剑士步兵', s: { hp: 7800, arm: 85, mor: 70, spd: 35, atk: 42, def: 32, dmg: 40, chg: 22 } },
  yari_samurai: { n: '长枪武士', k: '长矛步兵', s: { hp: 7800, arm: 85, mor: 70, spd: 33, atk: 32, def: 46, dmg: 34, chg: 12 } },
  bow_samurai: { n: '弓武士', k: '远程步兵', s: { hp: 6600, arm: 60, mor: 66, spd: 35, atk: 26, def: 24, dmg: 30, chg: 8, mis: 22, rng: 160 } },
  teppo_samurai: { n: '铁炮武士', k: '远程步兵', s: { hp: 6600, arm: 70, mor: 68, spd: 33, atk: 24, def: 24, dmg: 28, chg: 6, mis: 32, rng: 145 } },
  yari_cavalry: { n: '长枪骑兵', k: '近战骑兵', s: { hp: 5400, arm: 85, mor: 72, spd: 72, atk: 36, def: 30, dmg: 42, chg: 48 } },
  bow_cavalry: { n: '弓骑兵', k: '远程骑兵', s: { hp: 5000, arm: 60, mor: 66, spd: 80, atk: 22, def: 20, dmg: 26, chg: 16, mis: 20, rng: 130 } },
  hatamoto_raijin: { n: '雷刃旗本', k: '剑士步兵', s: { hp: 8400, arm: 100, mor: 82, spd: 36, atk: 50, def: 40, dmg: 52, chg: 28 } },
  u_kho: { n: '血誓赤备', k: '巨刃步兵', god: 'kho', s: { hp: 9000, arm: 95, mor: 88, spd: 40, atk: 54, def: 26, dmg: 66, chg: 42 } },
  u_tze: { n: '幻焰铁炮众', k: '远程步兵', god: 'tze', s: { hp: 7200, arm: 70, mor: 76, spd: 36, atk: 28, def: 30, dmg: 32, chg: 10, mis: 46, rng: 165 } },
  u_nur: { n: '疫瘴力士众', k: '巨兵器步兵', god: 'nur', s: { hp: 11400, arm: 45, mor: 92, spd: 28, atk: 40, def: 38, dmg: 58, chg: 20 } },
  u_sla: { n: '狂宴骑马众', k: '近战骑兵', god: 'sla', s: { hp: 5800, arm: 80, mor: 80, spd: 94, atk: 48, def: 34, dmg: 50, chg: 68 } }
};

/* 城市：r 是战役视角，x/y 是城名位置（1920x1080） */
const CITY = {
  nan_gau: { n: '南皋' }, shang_yang: { n: '上阳' }, naggarond: { n: '纳迦隆德' }, fu_chow: { n: '抚州' },
  itza: { n: '伊塔扎' }, lothern: { n: '洛瑟恩' },
  altdorf: { n: '阿尔道夫', p: '瑞克领', r: 'west', x: 880, y: 392, inc: 640, po: 12, b: ['empire_city_altdorf', 'empire_barracks', 'empire_forge', 'empire_imperial_cult', 'empire_garrison', null] },
  marienburg: { n: '玛丽恩堡', p: '韦斯特领', r: 'west', x: 330, y: 268, inc: 820, po: -18, b: ['empire_city', 'empire_port', 'empire_industry', null] },
  couronne: { n: '哥隆尼', p: '哥隆尼边地', r: 'west', x: 1515, y: 226, inc: 410, po: 30, b: ['bretonnia_city_couronne', 'bretonnia_barracks', 'bretonnia_worship', 'bretonnia_stables', null] },
  khemri: { n: '喀穆里', p: '亡者之地', r: 'desert', x: 945, y: 408, inc: 560, po: -6, b: ['tmb_city', 'tmb_a', 'tmb_b', null, null] },
  zandri: { n: '赞迪里', p: '亡者之地', r: 'desert', x: 1490, y: 322, inc: 480, po: 8, b: ['tmb_town', 'tmb_port', 'tmb_c', null] },
  al_haikk: { n: '亥卡', p: '阿拉比海岸', r: 'desert', x: 400, y: 296, inc: 390, po: 22, b: ['araby_city', 'araby_port', null, null] },
  kislev: { n: '基斯里夫', p: '南方州', r: 'snow', x: 915, y: 398, inc: 610, po: -24, b: ['kislev_city_kislev', 'kislev_barracks', 'kislev_bokha_palace', 'kislev_merchants_quarter', 'kislev_walls', null] },
  praag: { n: '普拉格', p: '北方州', r: 'snow', x: 1490, y: 212, inc: 430, po: 4, b: ['kislev_city', 'kislev_praag_citadel', 'kislev_artillery', null] },
  erengrad: { n: '厄伦格勒', p: '西方州', r: 'snow', x: 215, y: 300, inc: 540, po: 16, b: ['kislev_city', 'kislev_erengrad_trading_port', 'kislev_guilds', null] }
};
const REGION = { west: ['marienburg', 'altdorf', 'couronne'], desert: ['al_haikk', 'khemri', 'zandri'], snow: ['erengrad', 'kislev', 'praag'] };
const TOUR = [].concat(REGION.west, REGION.desert, REGION.snow);

function freshState() {
  return {
    turn: 96, gold: 14200, income: 3350,
    res: { kho: 65, tze: 45, nur: 40, sla: 30 },
    /* 每神献城，按献上先后排，画在第几扇就是第几座 */
    offer: { kho: ['nan_gau', 'shang_yang', 'naggarond'], tze: ['fu_chow', 'couronne'], nur: ['itza', 'al_haikk'], sla: ['lothern'] },
    gifted: { nan_gau: 1, shang_yang: 1, naggarond: 1, fu_chow: 1, couronne: 1, itza: 1, al_haikk: 1, lothern: 1 },
    claimed: { kho: [2], tze: [2], nur: [2], sla: [] }, oath: 1,
    city: 'altdorf', open: 'kho', tab: 'kho', unit: 2,
    army: [
      { u: 'yari_ashigaru', b: [['nur', 0], ['nur', 1], ['kho', 0], ['kho', 1], ['nur', 2]] }, { u: 'matchlock_ashigaru', b: [] },
      { u: 'katana_samurai', b: [['kho', 0], ['kho', 1], ['kho', 2]] }, { u: 'katana_samurai', b: [] },
      { u: 'yari_samurai', b: [['nur', 0]] }, { u: 'yari_samurai', b: [] },
      { u: 'bow_samurai', b: [['tze', 0], ['tze', 1]] }, { u: 'teppo_samurai', b: [] }, { u: 'teppo_samurai', b: [['tze', 0], ['sla', 0]] },
      { u: 'yari_cavalry', b: [['sla', 0], ['sla', 1]] }, { u: 'bow_cavalry', b: [] }, { u: 'hatamoto_raijin', b: [] },
      { u: 'u_kho', b: [0, 1, 2, 3, 4].map(i => ['kho', i]) }, { u: 'u_tze', b: [0, 1, 2, 3, 4].map(i => ['tze', i]) }, { u: 'u_nur', b: [0, 1, 2, 3, 4].map(i => ['nur', i]) }
    ],
    log: [{ ic: 'icon_events', a: '攻陷城镇', b: '阿尔道夫' }, { ic: 'icon_dae_slaanesh_points', a: '献城仪式', b: '洛瑟恩' }, { ic: 'icon_provinces', a: '控制行省', b: '韦斯特领' }],
    fresh: null
  };
}
