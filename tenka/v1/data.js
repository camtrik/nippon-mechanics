// 数值都在这里；README 的表与此一致
const V = 'vanilla/ui/skins/default/', FX = 'vanilla/ui/campaign ui/effect_bundles/';
const GODS = ['kho', 'tze', 'nur', 'sla'];
const G = {
  kho: { n: '恐虐', res: '战颅', rival: 'sla', hue: 0, sym: 'vanilla/ui/skins/wh3_dae_main_dae_daemons/icon_dae_khorne_points_large.png', corr: 'corruption_khorne',
    per: [['weapon_damage', '武器威力', 1, '%'], ['armour_piercing', '近战破甲杀伤', 1, '%']],
    item: ['百首旗', '战旗', [['charge', '冲锋加成：+20%（所属部队）'], ['attribute_mark_khorne', '解锁属性：狂怒（所属部队）']]],
    last: ['血祭不息', [['campaign_movement', '胜仗后移动力恢复：+40%'], ['melee', '近战攻击：+5（全派系）']]] },
  tze: { n: '奸奇', res: '诡火', rival: 'nur', hue: 215, sym: 'vanilla/ui/skins/wh3_dae_main_dae_daemons/icon_dae_tzeentch_points_large.png', corr: 'corruption_tzeentch',
    per: [['ranged_damage', '远程威力', 1, '%'], ['icon_stat_reload_time_force', '装填时间缩减', 1, '%']],
    item: ['千眼镜', '法器', [['resistance_magic', '法术抗性：+20%（全军）'], ['magical_attacks', '解锁属性：魔法攻击（全军）']]],
    last: ['万变之局', [['chaos_gifts', '改献等待：-5 回合'], ['barrier', '魔屏：+150（全派系远程部队）']]] },
  nur: { n: '纳垢', res: '疫浆', rival: 'tze', hue: 90, sym: 'vanilla/ui/skins/wh3_dae_main_dae_daemons/icon_dae_nurgle_points_large.png', corr: 'corruption_nurgle',
    per: [['health_character', '生命值', 1, '%'], ['replenishment', '补员速率', 1, '%']],
    item: ['蟾药囊', '法器', [['replenishment', '补员速率：+8%（全军）'], ['phase_witch_elf_poison', '解锁属性：剧毒攻击（全军）']]],
    last: ['疫土丰穰', [['chaos_gifts', '祭城每回合赐福产出：+50%'], ['resistance_physical', '物理抗性：+5%（全派系）']]] },
  sla: { n: '色孽', res: '靡香', rival: 'kho', hue: 290, sym: 'vanilla/ui/skins/wh3_dae_main_dae_daemons/icon_dae_slaanesh_points_large.png', corr: 'corruption_slaanesh',
    per: [['battle_movement', '移动速度', 1, '%'], ['charge', '冲锋加成', 2, '%']],
    item: ['无垢香炉', '法器', [['battle_movement', '移动速度：+10%（全军）'], ['defence', '近战防御：+5（全军）']]],
    last: ['倾国之宴', [['income', '祭城收入：+30%'], ['morale', '敌军领导力：-6（祭城所在行省）']]] },
};
const STEPS = [2, 4, 6, 9];
const BALANCE = [ // 四神同席：看最少的一席
  { need: 1, t: '同席', fx: [['morale', '领导力：+4（全派系）']] },
  { need: 2, t: '抬价', fx: [['chaos_gifts', '赐福牌价格：-20%']] },
  { need: 4, t: '魔器镇席', fx: [['chaos_gifts', '宿敌赐福可共存于同一部队']] },
];
const CARDS = {
  kho: [['髑髅月', 20, [['melee', '近战攻击', 6, '']]], ['赤枫鹿骨', 25, [['charge', '冲锋加成', 20, '%']]], ['铜锁松', 30, [['armour', '护甲', 15, '']]], ['断刀菊', 35, [['weapon_damage', '武器威力', 12, '%'], ['armour_piercing', '近战破甲杀伤', 12, '%']]], ['百首幕', 40, [['attribute_mark_khorne', '解锁属性：狂怒']]]],
  tze: [['眼雨柳', 20, [['ammo', '弹药', 20, '%']]], ['双首鹤', 25, [['ranged_damage', '远程威力', 12, '%']]], ['眼蝶牡丹', 30, [['barrier', '魔屏', 400, '']]], ['蓝焰桐', 35, [['wh3_main_unit_contact_warpflame', '接触效果：曲火']]], ['逆水月', 40, [['icon_stat_reload_time_force', '装填时间缩减', 15, '%'], ['magical_attacks', '解锁属性：魔法攻击']]]],
  nur: [['蟾柳', 20, [['health_character', '生命值', 12, '%']]], ['腐猪萩', 25, [['phase_witch_elf_poison', '解锁属性：剧毒攻击']]], ['菌松', 30, [['resistance_physical', '物理抗性', 10, '%']]], ['蛆莲', 35, [['replenishment', '补员速率', 15, '%'], ['health_character', '生命值', 8, '%']]], ['蝇钟', 40, [['attribute_unbreakable', '解锁属性：不破']]]],
  sla: [['爪樱幕', 20, [['battle_movement', '移动速度', 12, '%']]], ['蛇牡丹', 25, [['charge', '冲锋加成', 25, '%']]], ['舌盃菊', 30, [['defence', '近战防御', 8, '']]], ['镜藤', 35, [['wh3_dlc20_contact_effect_euphoria', '接触效果：欣快']]], ['媚角鹿', 40, [['melee', '近战攻击', 8, ''], ['resistance_ward_save', '特殊保护', 8, '%']]]],
};
const CLS = { melee: '近战步兵', missile: '远程步兵', cav: '骑兵', beast: '灵兽' };
// 蜕变去向：神 + 兵种类别
const EVO = {
  'kho-melee': { n: '血狂武者', img: 'own/unit_kho.jpg', c: '恐虐近战武士', fx: [['weapon_damage', '武器威力：+25%'], ['attribute_mark_khorne', '被动技能：血沸不止']] },
  'tze-missile': { n: '诡焰铁炮众', img: 'own/unit_tze.jpg', c: '奸奇远程步兵', fx: [['ranged_damage', '远程威力：+25%'], ['barrier', '被动技能：千眼护壁']] },
  'nur-melee': { n: '腐疫力士', img: 'own/unit_nur.jpg', c: '纳垢力士', fx: [['health_character', '生命值：+40%'], ['resistance_physical', '被动技能：腐肉如山']] },
  'sla-melee': { n: '极乐剑豪', img: 'own/unit_sla.jpg', c: '色孽浪人', fx: [['battle_movement', '移动速度：+20%'], ['melee', '被动技能：一瞬千斩']] },
  'sla-cav': { n: '极乐骑武者', img: 'own/unit_slc.jpg', c: '色孽骑兵', fx: [['battle_movement', '移动速度：+15%'], ['charge', '被动技能：狂喜突驰']] },
};
const FIRST = { kho: 'kho-melee', tze: 'tze-missile', nur: 'nur-melee', sla: 'sla-melee' };
const card = n => `../shared/cards/${n}_0.png`;
const UNITS0 = [
  { n: '枪武士', img: card('yari_samurai'), cls: 'melee', b: [['kho', 0], ['kho', 1], ['kho', 2], ['kho', 3]] },
  { n: '铁炮武士', img: card('teppo_samurai'), cls: 'missile', b: [['tze', 0], ['tze', 1], ['kho', 2]] },
  { n: '枪骑武士', img: card('yari_cavalry'), cls: 'cav', b: [['sla', 0], ['sla', 1]] },
  { n: '晓众', img: card('akatsuki_shu'), cls: 'melee', b: [['sla', 0]] },
  { n: '枪足轻', img: card('yari_ashigaru'), cls: 'melee', b: [['nur', 0], ['nur', 1]] },
  { n: '枪足轻', img: card('yari_ashigaru'), cls: 'melee', b: [] },
  { n: '弓足轻', img: card('bow_ashigaru'), cls: 'missile', b: [] },
  { n: '铁炮足轻', img: card('matchlock_ashigaru'), cls: 'missile', b: [] },
  { n: '稻荷狐', img: card('inari_fox'), cls: 'beast', b: [] },
  { n: '血狂武者', evo: 'kho-melee', b: [] },
];
// 坐标取自 IEE 4.0 实际定居点，顺时针转 90°（右为北）
const CITIES0 = [
  ['1_1', '浮世', '净土', 4, 508, 648, 'me', 'kho'], ['1_2', '月落之塔', '净土', 2, 566, 742, 'me', 'tze'],
  ['4_1', '深森', '幽林', 3, 600, 380, 'me', null], ['4_2', '丸上', '幽林', 2, 590, 567, 'me', 'kho'],
  ['3_1', '高須', '大現州', 3, 700, 462, 'me', 'nur'], ['3_2', '海門', '大現州', 2, 736, 252, 'me', null], ['3_3', '梅原', '大現州', 2, 632, 256, 'me', 'sla'],
  ['7_1', '御神木', '御神森', 3, 833, 640, 'me', 'kho'], ['8_2', '溺里', '暑沢沼', 2, 805, 545, 'me', null],
  ['2_3', '静川', '厚木州', 1, 822, 305, 'me', null], ['2_1', '故隠里', '厚木州', 3, 841, 430, '厚木众', null], ['2_2', '鉄守', '厚木州', 2, 918, 262, '厚木众', null], ['2_4', '谷矢城', '厚木州', 2, 945, 385, '厚木众', null],
  ['6_1', '天阳神宫', '故廷州', 5, 772, 722, '白川秀澄', null], ['6_2', '立波', '故廷州', 2, 695, 672, '白川秀澄', null],
  ['8_1', '足川', '暑沢沼', 3, 921, 527, '暑沢众', null], ['9_2', '風崖', '嵐浜', 2, 1004, 556, '嵐浜众', null], ['9_1', '大社', '嵐浜', 3, 1089, 560, '嵐浜众', null],
  ['5_3', '修気寺', '古弥島', 2, 1036, 350, '清宝天尊信徒', null], ['5_1', '邪見', '古弥島', 3, 1122, 356, '清宝天尊信徒', null], ['5_2', '既知倶島', '古弥島', 2, 1248, 432, '清宝天尊信徒', null],
  ['10_1', '小間', '鳴海', 3, 1390, 234, '鳴海众', null],
];
const RITE_GOLD = 500, RITE_GAIN = 20, RITE_BASE = 20, RITE_TURN = 3, RITE_WAIT = 10; // 费用=500×级，立得=20+20×级，每回合=3×级，改献等 10 回合
