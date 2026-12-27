// 设定数据：四神、里程碑、赐福旗、城、部队。数值都在这里改。
const V = 'vanilla/ui/skins/default/', AB = 'vanilla/ui/battle ui/ability_icons/', EF = 'vanilla/ui/campaign ui/effect_bundles/', AN = 'vanilla/ui/campaign ui/ancillaries/wh3_main_anc_magic_standard_';
const GODS = ['kho', 'tze', 'nur', 'sla'];
const G = {
  kho: { n: '恐虐', long: 'khorne', res: '血颅', foe: 'sla', cf: 'kho',
    per: [['melee', '近战威力', 1], ['armour_piercing', '近战破甲伤害', 1]],
    unit: { n: '血狩武士', card: 'card_kho', cat: '近战步兵', traits: [[AB + 'wh_main_unit_passive_frenzy.png', '特性：狂怒'], ['armour_piercing', '破甲巨刃，专斩重甲']], line: '刀是自己的，手已经不是了。' },
    ms: [
      { at: 2, t: '招募：血狩武士', d: ['立即招募 1 队血狩武士', '占用 1 点血狩武士容量'], kind: 'unit' },
      { at: 4, t: '战旗：百首大纛', d: ['所属部队近战攻击：+8', '所属部队特性：引发恐惧'], img: AN + 'icon_of_endless_war.png' },
      { at: 6, t: '胜战得血颅：+15', d: ['每打赢一场战斗，血颅：+15'] },
      { at: 9, t: '近战步兵：狂怒', d: ['全派系近战步兵获得特性：狂怒'] }],
    gifts: [
      ['血怒', 'wh3_dlc26_character_abilities_bloody_onslaught', 'melee', '近战攻击：+10'],
      ['断首', 'wh2_dlc14_lord_abilities_the_blood_price', 'armour_piercing', '近战破甲伤害：+20%'],
      ['饮血', 'wh2_dlc13_unit_abilities_bathed_in_blood', 'melee', '近战威力：+15%'],
      ['剖心', 'wh3_dlc26_lord_abilities_blood_sacrifice', 'charge', '冲锋加成：+15'],
      ['嗜杀', 'wh3_dlc26_character_abilities_kill_for_khorne', 'morale', '领导力：+12'],
      ['兽血', 'wh2_dlc17_lord_abilities_bloodbeast', AB + 'wh_main_unit_passive_frenzy.png', '特性：狂怒']] },
  tze: { n: '奸奇', long: 'tzeentch', res: '诡焰', foe: 'nur', cf: 'tzh',
    per: [['ranged_damage', '远程威力', 1], ['barrier', '护壁上限', 1]],
    unit: { n: '诡焰铁炮众', card: 'card_tze', cat: '远程步兵', traits: [['barrier', '护壁：自动回复'], ['magical_attacks', '魔焰弹丸，无视盾牌']], line: '第三只眼替他瞄准。' },
    ms: [
      { at: 2, t: '招募：诡焰铁炮众', d: ['立即招募 1 队诡焰铁炮众', '占用 1 点诡焰铁炮众容量'], kind: 'unit' },
      { at: 4, t: '战旗：千目幡', d: ['所属部队射程：+15%', '所属部队装填时间：-10%'], img: AN + 'banner_of_change.png' },
      { at: 6, t: '献城立得：+50%', d: ['献城当下获得的四神资源：+50%'] },
      { at: 9, t: '远程部队：魔法攻击', d: ['全派系远程步兵获得特性：魔法攻击'] }],
    gifts: [
      ['千目', 'wh3_dlc24_item_abilities_the_golden_eye_of_tzeentch', 'accuracy', '射程：+15%'],
      ['蓝焰', 'wh3_main_spell_tzeentch_blue_fire_of_tzeentch', 'ranged_damage', '远程威力：+15%'],
      ['粉焰', 'wh3_main_spell_tzeentch_pink_fire_of_tzeentch', 'magical_attacks', '特性：魔法攻击'],
      ['诡门', 'wh3_main_spell_tzeentch_infernal_gateway', 'barrier', '护壁：+800'],
      ['窃风', 'wh3_main_spell_tzeentch_glean_magic', 'resistance_magic', '法术抗性：+20%'],
      ['变易', 'wh3_dlc24_character_abilities_change_or_die', 'icon_stat_reload_time_force', '装填时间：-15%']] },
  nur: { n: '纳垢', long: 'nurgle', res: '疫种', foe: 'tze', cf: 'nur',
    per: [['health_character', '生命值', 1], ['replenishment', '部队补员率', 1]],
    unit: { n: '疫岳力士', card: 'card_nur', cat: '近战步兵', traits: [['phase_witch_elf_poison', '特性：毒素攻击'], ['resistance_physical', '厚肉裹甲，极难推动']], line: '他说不疼，还请大家吃饭。' },
    ms: [
      { at: 2, t: '招募：疫岳力士', d: ['立即招募 1 队疫岳力士', '占用 1 点疫岳力士容量'], kind: 'unit' },
      { at: 4, t: '战旗：腐绳大幡', d: ['所属部队物理抗性：+10%', '附近敌军近战攻击：-6'], img: AN + 'icon_of_eternal_virulence.png' },
      { at: 6, t: '祭城产出：+1', d: ['每座祭城每回合多产出 1 点对应资源'] },
      { at: 9, t: '近战步兵：毒素', d: ['全派系近战步兵获得特性：毒素攻击'] }],
    gifts: [
      ['肥躯', 'wh3_main_spell_nurgle_fleshy_abundance', 'health_character', '生命值：+20%'],
      ['瘴气', 'wh3_main_spell_nurgle_miasma_of_pestilence', 'defence', '近战防御：+8'],
      ['麻癞', 'wh3_main_spell_nurgle_curse_of_the_leper', 'resistance_physical', '物理抗性：+10%'],
      ['脓疮', 'wh3_main_spell_nurgle_pestilent_pustule', 'phase_witch_elf_poison', '特性：毒素攻击'],
      ['蝇群', 'wh3_main_spell_nurgle_rancid_visitations', 'resistance_missile', '远程抗性：+15%'],
      ['腐涎', 'wh3_main_spell_nurgle_stream_of_corruption', 'armour', '护甲：+15']] },
  sla: { n: '色孽', long: 'slaanesh', res: '欢露', foe: 'kho', cf: 'sla',
    per: [['battle_movement', '速度', 1], ['charge', '冲锋加成', 2]],
    unit: { n: '艳狂浪人', card: 'card_sla', cat: '近战步兵', traits: [['attribute_fatigue_immune', '特性：永不疲倦'], ['battle_movement', '步如骑兵，先手夺命']], line: '每一刀都要比上一刀更美。' },
    ms: [
      { at: 2, t: '招募：艳狂浪人', d: ['立即招募 1 队艳狂浪人', '占用 1 点艳狂浪人容量'], kind: 'unit' },
      { at: 4, t: '战旗：醉骨旗', d: ['所属部队速度：+12%', '附近敌军领导力：-8'], img: AN + 'siren_standard.png' },
      { at: 6, t: '行军距离：+10%', d: ['全派系部队战役移动距离：+10%'] },
      { at: 9, t: '近战步兵：不倦', d: ['全派系近战步兵获得特性：永不疲倦'] }],
    gifts: [
      ['鞭痕', 'wh3_main_spell_slaanesh_lash_of_slaanesh', 'battle_movement', '速度：+15%'],
      ['碎影', 'wh3_main_spell_slaanesh_slicing_shards', 'charge', '冲锋加成：+20'],
      ['狂欢', 'wh3_main_spell_slaanesh_hysterical_frenzy', 'melee', '近战攻击：+10'],
      ['迷舞', 'wh3_main_spell_slaanesh_pavane_of_slaanesh', 'defence', '近战防御：+8'],
      ['幻宴', 'wh3_main_spell_slaanesh_phantasmagoria', 'attribute_fatigue_immune', '特性：永不疲倦'],
      ['倾倒', 'wh3_main_spell_slaanesh_acquiescence', 'attribute_stalk', '特性：潜行']] }
};
// 四神同席：看四神里最少的那个数
const JOINT = [
  { at: 1, t: '每回合可献城：+1', d: ['每回合可献城数：+1'] },
  { at: 2, t: '赐福消耗：-20%', d: ['赐福旗消耗：-20%'] },
  { at: 4, t: '宿敌可同插', d: ['同一部队可同时接受宿敌两神的赐福'] }];
const PRICE = [10, 15, 20, 25, 30];           // 第 1–5 面旗，集齐共 100
const CITY = { gold: 500, now: 10, turn: 2, income: 20, order: 3, corr: 4 }; // ×城市等级：金币、立得、每回合
// 尼朋 22 城（IEE 地区键 cr_combi_region_nippon_<k>），x/y 为屏风内百分比
const CITIES = [
  ['1_1', '浮世', 1, 4, 90.6, 79.3], ['1_2', '月落之塔', 0, 2, 72.8, 72.3],
  ['2_1', '小隐里', 1, 3, 33.2, 20.7], ['2_2', '铁砦', 0, 3, 41.5, 28.2], ['2_3', '静川', 0, 2, 19.8, 22.3], ['2_4', '谷矢城', 0, 3, 27.4, 34.6],
  ['3_1', '高须', 1, 3, 54.2, 39.9], ['3_2', '海门', 0, 2, 32.5, 46.3], ['3_3', '梅原', 0, 2, 46.6, 39.4],
  ['4_1', '深森', 1, 3, 67.0, 61.2], ['4_2', '丸上', 0, 2, 54.2, 65.4],
  ['5_1', '邪见', 1, 3, 78.5, 25.5], ['5_2', '既知俱岛', 0, 2, 88.7, 34.6], ['5_3', '修气寺', 0, 2, 89.3, 22.3],
  ['6_1', '天阳神宫', 1, 5, 56.8, 52.7], ['6_2', '龙凑', 0, 3, 75.9, 50.5],
  ['7_1', '神木', 1, 3, 43.4, 59.6], ['8_1', '芦川', 1, 3, 11.5, 65.4], ['8_2', '出来里', 0, 2, 24.3, 66.5],
  ['9_1', '大社', 1, 4, 47.9, 87.8], ['9_2', '风挂', 0, 2, 58.7, 81.4], ['10_1', '驹岛', 0, 2, 70.5, 33.5]
].map(([k, n, cap, lv, x, y]) => ({ k, n, cap, lv, x, y, own: 0, god: null, given: 0 }));
const SETOWN = { '1_1': 'kho', '1_2': 'tze', '9_1': 'kho', '9_2': 'nur', '4_2': 'kho', '7_1': null, '4_1': null, '6_2': null, '3_2': null };
const NEXT = ['6_1', '3_3', '3_1', '2_4', '8_2', '8_1']; // 演示钮的攻城顺序
const CARD = k => `../shared/cards/${k}_0.png`;
const UNITS = [
  { a: 0, n: '长枪武士', c: 'yari_samurai', cat: '近战步兵', f: [['kho', 0], ['kho', 1], ['kho', 4], ['kho', 2]] },
  { a: 0, n: '铁炮武士', c: 'teppo_samurai', cat: '远程步兵', f: [['tze', 0], ['tze', 1], ['kho', 4]] },
  { a: 0, n: '晓众浪人', c: 'akatsuki_shu', cat: '近战步兵', f: [] },
  { a: 0, n: '赤备骑兵', c: 'yari_cavalry', cat: '近战骑兵', f: [['kho', 3]] },
  { a: 0, n: '长枪足轻', c: 'yari_ashigaru', cat: '近战步兵', f: [] },
  { a: 0, n: '铁炮足轻', c: 'matchlock_ashigaru', cat: '远程步兵', f: [] },
  { a: 0, n: '弓足轻', c: 'bow_ashigaru', cat: '远程步兵', f: [] },
  { a: 0, n: '', c: '', god: 'kho', cat: '', f: [] },
  { a: 1, n: '长枪武士', c: 'yari_samurai', cat: '近战步兵', f: [['nur', 0]] },
  { a: 1, n: '铁炮足轻', c: 'matchlock_ashigaru', cat: '远程步兵', f: [] },
  { a: 1, n: '弓足轻', c: 'bow_ashigaru', cat: '远程步兵', f: [] },
  { a: 1, n: '长枪足轻', c: 'yari_ashigaru', cat: '近战步兵', f: [] }];
const ARMIES = ['浮世本阵', '先手众'];
