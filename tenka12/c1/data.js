// 四神固定顺序：恐虐、奸奇、纳垢、色孽
const GODS = ['kho', 'tze', 'nur', 'sla'];
const LONG = { kho: 'khorne', tze: 'tzeentch', nur: 'nurgle', sla: 'slaanesh' };
const RIVAL = { kho: 'sla', sla: 'kho', tze: 'nur', nur: 'tze' };
const GOD = {
  kho: { name: '恐虐', fav: '颅骨', favIcon: 'ui/w3/khorne_skull_icon.png', per: [['weapon_damage', '近战威力', 1], ['armour_piercing', '近战破甲伤害', 1]] },
  tze: { name: '奸奇', fav: '魔典', favIcon: 'ui/w3/icon_grimoires.png', per: [['ranged_damage', '远程威力', 1], ['resistance_magic', '法术抗性', 1]] },
  nur: { name: '纳垢', fav: '感染', favIcon: 'ui/w3/icon_infections.png', per: [['health_character', '生命值', 1], ['replenishment', '补员速率', 1]] },
  sla: { name: '色孽', fav: '信众', favIcon: 'ui/sla/icon_devotees_26px.png', per: [['battle_movement', '移动速度', 1], ['charge', '冲锋加成', 2]] },
};
const TIER = { 2: { first: 20, turn: 4 }, 3: { first: 30, turn: 6 }, 5: { first: 50, turn: 10 } };
const NUM = { 2: 'II', 3: 'III', 5: 'V' };

const PROVINCES = [
  { id: 'marien', name: '韦斯特领', land: '旧世界', ox: -160, cities: [
    { id: 'marienburg', name: '玛丽恩堡', tier: 5, cap: 1, x: 606, y: 470, mx: 24, my: 47, b: ['cathay_settlement', 'empire_port', 'empire_barracks', 'empire_forge', 'empire_walls'], gold: 420 },
    { id: 'aarnau', name: '阿尔诺', tier: 3, x: 1283, y: 372, mx: 56, my: 34, b: ['cathay_settlement', 'empire_farm', 'empire_garrison'], gold: 140, god: 'kho' },
    { id: 'gorssel', name: '霍瑟尔', tier: 2, x: 1621, y: 592, mx: 71, my: 58, b: ['cathay_settlement', 'empire_pastures'], gold: 90, god: 'nur' }] },
  { id: 'cathay', name: '京畿路', land: '震旦天朝', ox: -180, cities: [
    { id: 'weijin', name: '巍京', tier: 5, cap: 1, x: 1103, y: 412, mx: 50, my: 38, b: ['cathay_settlement', 'empire_barracks', 'empire_forge', 'empire_industry', 'empire_walls'], gold: 510 },
    { id: 'city_of_the_shugengan', name: '修验官城', tier: 3, x: 625, y: 492, mx: 27, my: 48, b: ['cathay_settlement', 'empire_mages', 'empire_garrison'], gold: 150 },
    { id: 'bright_pearl', name: '明珠', tier: 3, x: 1704, y: 592, mx: 73, my: 58, b: ['cathay_settlement', 'empire_port', 'empire_industry'], gold: 180, god: 'tze' }] },
  { id: 'lustria', name: '露丝契亚地峡', land: '新大陆', ox: -185, cities: [
    { id: 'hexoatl', name: '赫斯欧塔', tier: 5, cap: 1, x: 950, y: 428, mx: 43, my: 40, b: ['cathay_settlement', 'empire_barracks', 'empire_timber', 'empire_gold', 'empire_walls'], gold: 380 },
    { id: 'fallen_gates', name: '失陷之门', tier: 3, x: 655, y: 598, mx: 29, my: 58, b: ['cathay_settlement', 'empire_farm', 'empire_garrison'], gold: 120, god: 'kho' },
    { id: 'monument_of_izzatal', name: '马库群峰', tier: 2, x: 1696, y: 520, mx: 74, my: 50, b: ['cathay_settlement', 'empire_marble'], gold: 80 }] },
];

const STEPS = { kho: [1, 3, 6], tze: [1, 3, 6], nur: [1, 3, 6], sla: [1, 3, 6], keep: [1, 2, 4] };
// 里程碑：icon 节点图标，name 奖励名，fx 提示框里的绿字，ev 事件弹窗
const MILE = {
  kho: [
    { icon: 'ui/chs/icon_recruit.png', name: '赤鬼武者', kind: '招募', recruit: 'kho', fx: [['wh3_cp1_unit_reward', '招募一队：赤鬼武者']], ev: ['第一座血城', '城门刚交到恐虐手里，营中便有武士彻夜磨刀。天亮时，他们的面具已经摘不下来了。'] },
    { icon: 'ui/w3/com_icon_state_troops.png', name: '血誓大旗', kind: '军旗', fx: [['item_ability', '军旗：『血誓大旗』'], ['general_ability', '被动技能：『狂暴』']], ev: ['血誓大旗', '三座城的城主旗缝成一面，用守军的血染透。旗手换了四个，没有人愿意把它放下。'] },
    { icon: 'ui/w3/icon_skull_throne.png', name: '铜角之怒', kind: '派系', fx: [['nor_spoils', '掳掠与洗劫收入：+30%'], ['melee', '近战攻击：+4（所有军队）']], ev: ['铜角之怒', '塔顶的铜角自己响了起来。黄铜王座上的那一位，终于低头看了一眼这座城。'] }],
  tze: [
    { icon: 'ui/chs/icon_recruit.png', name: '青焰铁炮众', kind: '招募', recruit: 'tze', fx: [['wh3_cp1_unit_reward', '招募一队：青焰铁炮众']], ev: ['蓝火', '火绳没有点燃，铅弹却已经飞了出去。铁炮众说，他们听见枪膛里有人在笑。'] },
    { icon: 'ui/w3/com_icon_items_arcane_item.png', name: '千眼香炉', kind: '奥术物品', fx: [['item_ability', '奥术物品：『千眼香炉』'], ['magic', '魔法之风法力储量：+10']], ev: ['千眼香炉', '炉中没有香，只有睁开又闭上的眼睛。幽蝶夫人看了很久，说它在记名字。'] },
    { icon: 'ui/w3/icon_tzeentch_grimoires.png', name: '改写契约', kind: '派系', fx: [['income', '献祭花费：-25%']], ev: ['改写契约', '契书上的字一夜之间全换了位置。条件对景隆更有利，这正是最可疑的地方。'] }],
  nur: [
    { icon: 'ui/chs/icon_recruit.png', name: '腐岳力士', kind: '招募', recruit: 'nur', fx: [['wh3_cp1_unit_reward', '招募一队：腐岳力士']], ev: ['慈父的土俵', '疫病过后，相扑部屋里只有一人活着走出来，肚子缝了又裂，脸上还挂着笑。'] },
    { icon: 'ui/w3/com_icon_items_talisman.png', name: '腐莲念珠', kind: '护身符', fx: [['item_ability', '护身符：『腐莲念珠』'], ['resistance_physical', '物理抗性：10%']], ev: ['腐莲念珠', '一百零八颗珠子，每一颗里都有东西在动。戴上它的人不再觉得疼。'] },
    { icon: 'ui/w3/icon_nurgle_plagues.png', name: '丰饶之釜', kind: '派系', fx: [['replenishment', '补员速率：+10%（所有军队）']], ev: ['丰饶之釜', '塔顶的破钟盛满了雨水和菌丝，伤兵排着队来喝。第二天他们全都能走了。'] }],
  sla: [
    { icon: 'ui/chs/icon_recruit.png', name: '艳刃浪人', kind: '招募', recruit: 'sla', fx: [['wh3_cp1_unit_reward', '招募一队：艳刃浪人']], ev: ['夜宴', '城中灯火三日不熄。最后一曲终了，席间站起一个剑客，半张脸是瓷的。'] },
    { icon: 'ui/w3/com_icon_items_enchanted_item.png', name: '无相能面', kind: '魔法物品', fx: [['item_ability', '魔法物品：『无相能面』'], ['charge', '冲锋加成：+15%']], ev: ['无相能面', '每个人看见的面孔都不一样，但人人都说，那是自己最想见到的那一张。'] },
    { icon: 'ui/w3/icon_slaanesh_summon_discipline_army.png', name: '极乐行幸', kind: '派系', fx: [['campaign_movement', '战略地图移动距离：+15%（所有军队）']], ev: ['极乐行幸', '行军的鼓点越来越快，没有一个士兵喊累。他们只怕这条路会走到尽头。'] }],
  keep: [
    { icon: 'ui/cg/icon_chaos_gifts_undivided.png', name: '四神并立', kind: '天守', fx: [['public_order', '掌控力：+3（所有行省）']], ev: ['四神并立', '四座塔下都有了供奉，谁也没有多拿，谁也没有离席。灰烬中央，景隆自己的天守开始立柱。'] },
    { icon: 'ui/w3/fe_mp_battle_type_icon_unfortified_settlement_small.png', name: '诸魔同席', kind: '天守', fx: [['unit_capacity', '四神专属部队容量：+1']], ev: ['诸魔同席', '四道低语在天守的梁上彼此咒骂，没有一道敢先动手。景隆在下面睡得很沉。'] },
    { icon: 'ui/w3/fe_mp_battle_type_icon_domination_small.png', name: '灭法天守', kind: '天守', fx: [['general_ability', '技能：『四神共噬』（久世景隆）']], ev: ['灭法天守', '魔刀立上天守之顶，高过四座魔塔。从这里往外看，四海都在脚下。'] }],
};

// 赐福牌：每神五张各不相同，一张兵牌每种只贴一次
const BLESS = {
  kho: [['血锈刃', 'weapon_damage', '武器威力：+10%'], ['锁颅链', 'melee', '近战攻击：+6'], ['叠颅誓', 'morale', '领导力：+8'], ['獠牙冠', 'armour_piercing', '武器破甲杀伤：+15%'], ['铜角印', 'attribute_unbreakable', '被动技能：『狂暴』']],
  tze: [['窥秘卷', 'resistance_magic', '法术抗性：15%'], ['变幻咒', 'ranged_damage', '远程威力：+10%'], ['水晶典', 'barrier', '被动技能：『屏障』'], ['鸦喙谶', 'accuracy', '射击精度：+10'], ['万变羽', 'magical_attacks', '魔法攻击']],
  nur: [['蛆舌', 'phase_posion', '淬毒攻击'], ['窥腐眼', 'defence', '近战防御：+6'], ['慈父掌', 'health_character', '生命值：+10%'], ['脓脑囊', 'resistance_physical', '物理抗性：10%'], ['归腐躯', 'stat_healing_received', '被动技能：『重生』']],
  sla: [['白骨妆', 'battle_movement', '移动速度：+10%'], ['双生面', 'melee', '近战攻击：+6'], ['明眸珠', 'defence', '近战防御：+6'], ['花冠颅', 'vigour', '体力充沛'], ['极乐舌', 'charge', '冲锋加成：+20%']],
};
const BCOST = [20, 20, 30, 30, 40];

const FORM = {
  kho: { name: '赤鬼武者', cls: '近战步兵', card: 'art/uc_kho.webp', d: '面具长进了脸里，刀也长进了手里。他们仍记得军令，只是不再记得收刀。' },
  tze: { name: '青焰铁炮众', cls: '远程步兵', card: 'art/uc_tze.webp', d: '他们瞄准的是一瞬之后的敌人。铅弹在途中改了主意，也改了形状。' },
  nur: { name: '腐岳力士', cls: '近战步兵', card: 'art/uc_nur.webp', d: '土俵上从未有人推得动他。如今连死亡也推不动了。' },
  sla: { name: '艳刃浪人', cls: '近战步兵', card: 'art/uc_sla.webp', d: '无主之剑，只侍奉下一次更完美的出刀。' },
};
const UNIT = {
  katana_samurai: ['太刀武士', '近战步兵'], yari_samurai: ['长枪武士', '近战步兵'], bow_samurai: ['弓武士', '远程步兵'], teppo_samurai: ['铁炮武士', '远程步兵'], hatamoto_raijin: ['雷刃旗本', '近战步兵'],
  yari_ashigaru: ['长枪足轻', '近战步兵'], bow_ashigaru: ['弓足轻', '远程步兵'], matchlock_ashigaru: ['铁炮足轻', '远程步兵'], yari_cavalry: ['长枪骑马武士', '近战骑兵'], bow_cavalry: ['弓骑马武士', '远程骑兵'],
};
const ARMIES = [
  { name: '久世景隆', units: ['katana_samurai', 'katana_samurai', 'yari_samurai', 'hatamoto_raijin', 'teppo_samurai', 'bow_samurai', 'yari_cavalry', '@kho', '@tze', '@nur'] },
  { name: '远征先锋', units: ['yari_ashigaru', 'yari_ashigaru', 'matchlock_ashigaru', 'matchlock_ashigaru', 'bow_ashigaru', 'bow_cavalry', 'katana_samurai', 'teppo_samurai'] },
];
