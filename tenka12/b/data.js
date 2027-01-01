/* 机制数据。数值都是预览用的草案，见 notes.md */
var GODS = ['khorne', 'tzeentch', 'nurgle', 'slaanesh'];
var PANES = 40, ROW = 5;
var STEPS = [5, 10, 20, 30, 40];
var TITHE = 5;      // 每座祭城每回合产出
var FIRST = 30;     // 首次献祭立即获得
var COST0 = 1000, COST1 = 200;
var CARD_COST = [10, 15, 20, 25, 30];

var GOD = {
  khorne: {
    name: '恐虐', rival: 'slaanesh', unit: '血怒武士',
    per: [['fx_melee', '近战威力', 1], ['fx_armour_piercing', '近战破甲伤害', 1]],
    steps: [
      ['com_icon_state_troops', '招募一队血怒武士'],
      ['icon_forces', '获得战旗：血祭之旗'],
      ['unit_cap_icon', '血怒武士部队容量：+4'],
      ['com_icon_items_weapon', '获得武器：断法'],
      ['com_icon_unique_ritual', '近战部队被动技能：『狂暴』']],
    cards: [
      ['血沸', [['fx_melee', '近战攻击：+6']]],
      ['裂骨', [['fx_armour_piercing', '近战破甲伤害：+15%']]],
      ['逐杀', [['fx_charge', '冲锋加成：+15%']]],
      ['颅誓', [['fx_morale', '领导力：+8']]],
      ['黄铜之怒', [['fx_melee', '近战威力：+12%'], ['fx_general_ability', '被动技能：『狂暴』']]]]
  },
  tzeentch: {
    name: '奸奇', rival: 'nurgle', unit: '魔焰铁炮众',
    per: [['fx_ranged_damage', '远程威力', 1], ['fx_armour_piercing_ranged', '远程破甲伤害', 1]],
    steps: [
      ['com_icon_state_troops', '招募一队魔焰铁炮众'],
      ['icon_forces', '获得战旗：千眼旗'],
      ['unit_cap_icon', '魔焰铁炮众部队容量：+4'],
      ['com_icon_items_enchanted_item', '获得附魔道具：万变之镜'],
      ['com_icon_unique_ritual', '魔法之风储备上限：+20']],
    cards: [
      ['魔焰弹', [['fx_ranged_damage', '远程威力：+10%']]],
      ['千眼', [['fx_accuracy', '精度：+10']]],
      ['变幻之幕', [['fx_resistance_magic', '法术抗性：+15%']]],
      ['急咒', [['fx_ammo', '弹药：+20%']]],
      ['万变之契', [['fx_armour_piercing_ranged', '远程破甲伤害：+15%'], ['fx_magic', '允许进行魔法攻击']]]]
  },
  nurgle: {
    name: '纳垢', rival: 'tzeentch', unit: '腐朽力士',
    per: [['fx_health_character', '生命值', 1], ['fx_replenishment', '伤亡补充率', 1]],
    steps: [
      ['com_icon_state_troops', '招募一队腐朽力士'],
      ['icon_forces', '获得战旗：疫铃旗'],
      ['unit_cap_icon', '腐朽力士部队容量：+4'],
      ['com_icon_items_armour', '获得护甲：腐锈大铠'],
      ['com_icon_unique_ritual', '近战部队允许进行毒素攻击']],
    cards: [
      ['脓甲', [['fx_armour', '护甲强度：+10']]],
      ['瘟息', [['fx_phase_posion', '允许进行毒素攻击']]],
      ['肿胀', [['fx_health_character', '生命值：+12%']]],
      ['无痛', [['fx_resistance_physical', '物理抗性：+8%']]],
      ['慈父拥抱', [['fx_defence', '近战防御：+8'], ['fx_general_ability', '被动技能：『再生』']]]]
  },
  slaanesh: {
    name: '色孽', rival: 'khorne', unit: '极乐骑马武士',
    per: [['fx_charge', '冲锋加成', 1], ['fx_battle_movement', '移动速度', 1]],
    steps: [
      ['com_icon_state_troops', '招募一队极乐骑马武士'],
      ['icon_forces', '获得战旗：迷香旗'],
      ['unit_cap_icon', '极乐骑马武士部队容量：+4'],
      ['com_icon_items_talisman', '获得护符：极乐之珠'],
      ['com_icon_unique_ritual', '战役移动范围：+15%']],
    cards: [
      ['轻捷', [['fx_battle_movement', '移动速度：+10%']]],
      ['迷香', [['fx_defence', '近战防御：+6']]],
      ['锐感', [['fx_melee', '近战攻击：+6']]],
      ['狂喜', [['fx_charge', '冲锋加成：+20%']]],
      ['极乐之吻', [['fx_armour_piercing', '近战破甲伤害：+12%'], ['fx_attribute_causes_fear', '引发恐惧']]]]
  }
};

/* 四神俱献：四神里最低的那个数 */
var LEVELS = [
  [1, '魔刃初醒', [['fx_melee', '武器威力：+10%（久世景隆）']]],
  [5, '劫火', [['fx_general_ability', '技能：『劫火』（久世景隆）']]],
  [10, '四相', [['fx_resistance_physical', '特殊保护：+10%（久世景隆）']]],
  [20, '黑天', [['fx_general_ability', '技能：『黑天』（久世景隆）']]]
];

var UNIT_NAMES = {
  katana_samurai: '刀武士', yari_samurai: '枪武士', bow_samurai: '弓武士', teppo_samurai: '铁炮武士',
  yari_ashigaru: '枪足轻', bow_ashigaru: '弓足轻', matchlock_ashigaru: '铁炮足轻', yari_cavalry: '枪骑马武士', bow_cavalry: '弓骑马武士'
};
var UNIT_SHADOW = {
  katana_samurai: 'shadow_katana', yari_samurai: 'shadow_yari', bow_samurai: 'shadow_bow', teppo_samurai: 'shadow_teppo',
  yari_ashigaru: 'shadow_yaria', bow_ashigaru: 'shadow_bowa', matchlock_ashigaru: 'shadow_teppoa', yari_cavalry: 'shadow_cav', bow_cavalry: 'shadow_bowcav'
};

var CITIES = [
  { id: 'altdorf', name: '阿尔道夫', prov: '瑞克领', x: 1000, y: 392, major: 1, income: 640, slots: ['bd_city1', 'bd_barracks', 'bd_forge', 'bd_walls', 'bd_altar', null, null, null, null, null], god: null },
  { id: 'eilhart', name: '埃尔哈特', prov: '瑞克领', x: 440, y: 470, income: 210, slots: ['bd_city2', 'bd_farm', 'bd_industry', null], god: null },
  { id: 'grunburg', name: '格伦堡', prov: '瑞克领', x: 660, y: 226, income: 180, slots: ['bd_city2', 'bd_industry', null, null], god: null },
  { id: 'helmgart', name: '赫尔姆加特', prov: '瑞克领', x: 690, y: 654, income: 205, slots: ['bd_city2', 'bd_walls', 'bd_barracks', null], god: null },
  { id: 'marienburg', name: '马林堡', prov: '荒原', x: 1560, y: 612, major: 1, income: 820, slots: ['bd_city2', 'bd_port', 'bd_industry', 'bd_walls', null, null, null, null], god: 'tzeentch' },
  { id: 'middenheim', name: '米登海姆', prov: '米登领', x: 1345, y: 250, major: 1, income: 0, slots: [], enemy: 1, god: null }
];

/* 已献之城的城名，预览占位 */
var NAMES = ('巍京 南皋 上阳 福州 伏鸿 上武 龙门 蛇门 龟门 白塔 泰塘 乡阳 努恩 阿维兰 塔拉贝克海姆 沃尔芬堡 卡罗堡 黑火要塞 博根哈芬 乌伯斯雷克 ' +
  '库罗讷 波尔德罗 基索勒 帕拉冯 卡尔卡松 里昂内斯 巴斯托涅 布里奥讷 阿基坦 蒙福尔 ' +
  '基斯里夫 埃伦格勒 普拉格 比尔峰 埃斯塔利亚 马格里塔 毕尔巴利 米拉格连诺 卢西尼 雷马斯 特兰提奥 帕沃纳 萨托萨 贝尔加 图班 ' +
  '喀穆里 莱巴拉斯 努马斯 扎恩德里 贝特 夸塔尔 拉希亚 马赫拉克 卡拉巴德 巴格 ' +
  '艾辛格勒 扎尔 乌兹库拉克 达瑞 科尔哈兹 卡拉兹阿卡拉克 卡拉克卡德林 扎胡法 巴拉克瓦尔 伊佐尔峰 八峰山 卡拉克赫恩 卡拉克诺恩 ' +
  '纳迦隆德 哈格格雷夫 克拉卡隆德 哈尔冈西 格隆德 卡隆德卡尔 西拉罗恩 ' +
  '洛瑟恩 塔尔伊沃瑞斯 托尔艾希尔 托尔埃利斯 阿瓦隆 卡勒多 伊芙蕾 埃拉里昂 科斯夸 ' +
  '赫克斯奥特尔 伊扎 特拉克斯特拉 查瓦约 科拉斯特 斯卡吉 斯卡林港 新大陆殖民地 ' +
  '斯卡布兰德之口 裂谷要塞 血沼 幻变要塞 黄铜要塞 霜风堡 斯维尔堡 永冬堡 狼穴 獠牙营地').split(' ');
