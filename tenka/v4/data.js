// 数值全在这里。改平衡只动本文件。
const GODS = {
  kho: { name: '恐虐', chip: '血筹', rival: 'sla', key: 'khorne', col: '#ff5a3c',
    per: [['weapon_damage', '近战武器威力', 1, '%'], ['armour_piercing', '近战破甲伤害', 1, '%']],
    unit: 'u_kho',
    ms: [
      { n: 2, icon: 'wh3_cp1_unit_reward', t: '立即招募：赤怒武者', unit: 'u_kho' },
      { n: 4, icon: 'item_ability', t: '获得战旗：血海大纛', fx: [['weapon_damage', '武器威力：所在部队+15%'], ['bestial_rage', '解锁属性：『狂暴』']] },
      { n: 6, icon: 'military', t: '以战养神', fx: [['chaos_gifts', '血筹：打赢战斗后+10']], id: 'kho6' }],
    cards: [
      ['血祭刃', 'weapon_damage', '武器威力', '+12%'], ['首级帐', 'melee', '近战攻击', '+8'], ['裂甲', 'armour_piercing', '破甲伤害', '+15%'],
      ['赤怒', 'bestial_rage', '解锁属性', '『狂暴』'], ['兜角突', 'charge', '冲锋加成', '+15'], ['铜皮', 'resistance_physical', '物理抗性', '+10%']] },
  tze: { name: '奸奇', chip: '诡筹', rival: 'nur', key: 'tzeentch', col: '#6f9bff',
    per: [['ranged_damage', '远程威力', 1, '%'], ['magic_campaign', '魔法之风法力储量', 1, '']],
    unit: 'u_tze',
    ms: [
      { n: 2, icon: 'wh3_cp1_unit_reward', t: '立即招募：千眼铁炮众', unit: 'u_tze' },
      { n: 4, icon: 'item_ability', t: '获得宝物：无瞳镜', fx: [['barrier', '魔屏：所在军队+300'], ['magic_campaign', '魔法之风法力储量：+10']] },
      { n: 6, icon: 'treasury', t: '偷天换日', fx: [['treasury', '献城费用：-50%']], id: 'tze6' }],
    cards: [
      ['魔焰弹', 'ranged_damage', '远程威力', '+12%'], ['千眼', 'accuracy', '射程范围', '+10%'], ['符壁', 'barrier', '魔屏', '+450'],
      ['诡药', 'icon_stat_reload_time_force', '装弹时间', '-12%'], ['变易之焰', 'wh3_main_unit_contact_warpflame', '附加', '次元烈焰'], ['化烟', 'attribute_stalk', '解锁属性', '『潜行』']] },
  nur: { name: '纳垢', chip: '疫筹', rival: 'tze', key: 'nurgle', col: '#a5c93a',
    per: [['health_character', '生命值', 1, '%'], ['replenishment', '补员速率', 1, '%']],
    unit: 'u_nur',
    ms: [
      { n: 2, icon: 'wh3_cp1_unit_reward', t: '立即招募：腐岳力士', unit: 'u_nur' },
      { n: 4, icon: 'item_ability', t: '获得战旗：疫幕', fx: [['resistance_ward_save', '特殊保护：所在部队+10%'], ['phase_posion', '解锁属性：『淬毒攻击』']] },
      { n: 6, icon: 'corruption_chaos', t: '慈父的庭院', fx: [['morale', '敌方部队领导力：在祭城地区内-8']], id: 'nur6' }],
    cards: [
      ['缝腹', 'health_character', '生命值', '+12%'], ['锈钩', 'phase_posion', '解锁属性', '『淬毒』'], ['慈父掌', 'resistance_ward_save', '特殊保护', '+8%'],
      ['菌甲', 'armour', '护甲强度', '+15'], ['笑面', 'morale', '领导力', '+10'], ['蝇环', 'defence', '近战防御', '+8']] },
  sla: { name: '色孽', chip: '欲筹', rival: 'kho', key: 'slaanesh', col: '#e07ae8',
    per: [['battle_movement', '移动速度', 1, '%'], ['charge', '冲锋加成', 2, '%']],
    unit: 'u_sla_cav',
    ms: [
      { n: 2, icon: 'wh3_cp1_unit_reward', t: '立即招募：艳刃骑众', unit: 'u_sla_cav' },
      { n: 4, icon: 'item_ability', t: '获得宝物：裂欢太刀', fx: [['melee', '近战攻击：装备者+12'], ['battle_movement', '移动速度：装备者+15%']] },
      { n: 6, icon: 'campaign_movement', t: '不夜之宴', fx: [['campaign_movement', '战略地图移动距离：所有军队+10%']], id: 'sla6' }],
    cards: [
      ['疾足', 'battle_movement', '移动速度', '+12%'], ['狂马', 'charge', '冲锋加成', '+20'], ['扇面', 'resistance_missile', '远程抗性', '+15%'],
      ['摄魂目', 'hex_1', '敌方领导力', '-6'], ['双刃舞', 'devastating_flanker', '解锁属性', '『致命迂回』'], ['残影', 'vigour', '解锁属性', '『体力充沛』']] },
};
const ORDER = ['kho', 'tze', 'nur', 'sla'];
// 四神同席：看四神里最低的那个数
const TOGETHER = [
  { n: 1, t: '四神入席', fx: [['chaos_gifts', '四种神筹：每回合各+3']] },
  { n: 2, t: '相互抬价', fx: [['chaos_gifts', '赐福牌费用：-20%']] },
  { n: 3, t: '庄家通吃', fx: [['variable_upkeep', '赐福牌不再增加维持费']] }];
const RITUAL_GOLD = 1200, PRICE = [10, 15, 20, 25, 30], UPKEEP = 6;
const KIND = {
  keep: { name: '行省首府', now: 40, turn: 6, like: null }, fort: { name: '城砦', now: 25, turn: 4, like: 'kho' }, mine: { name: '铁山', now: 25, turn: 4, like: 'kho' },
  tower: { name: '孤塔', now: 25, turn: 4, like: 'tze' }, shrine: { name: '寺社', now: 25, turn: 4, like: 'tze' }, farm: { name: '泽村', now: 25, turn: 4, like: 'nur' }, port: { name: '港町', now: 25, turn: 4, like: 'sla' } };
const CITIES = [
  ['takasu', '高須', 'fort', 'kho'], ['tetsumori', '鉄守', 'mine', 'kho'], ['tsuki', '月落之塔', 'tower', 'tze'], ['kaimon', '海門', 'port', 'sla'],
  ['ukiyo', '浮世', 'keep', null], ['fukamori', '深森', 'farm', null], ['tachinami', '立波', 'port', null], ['kazagake', '風崖', 'fort', null], ['taisha', '大社', 'shrine', null], ['shizukawa', '静川', 'farm', null]];
// 推进回合时依次打下
const CONQUEST = [['ashikawa', '足川', 'farm'], ['tenyo', '天阳神宫', 'keep'], ['marukami', '丸上', 'fort'], ['obore', '溺里', 'port'], ['shinboku', '御神木', 'shrine'], ['jaken', '邪見', 'tower']];
const UNITS = {
  yari_samurai: { name: '长枪武士', img: 'own/cards/yari_samurai.png' }, teppo_samurai: { name: '铁炮武士', img: 'own/cards/teppo_samurai.png' },
  rikishi: { name: '力士', img: 'own/cards/rikishi.png' }, yari_cavalry: { name: '枪骑马武士', img: 'own/cards/yari_cavalry.png', cav: 1 },
  akatsuki: { name: '晓行众（太刀）', img: 'own/cards/akatsuki_shu.png' }, matchlock: { name: '铁炮足轻', img: 'own/cards/matchlock_ashigaru.png' },
  yari_ashigaru: { name: '枪足轻', img: 'own/cards/yari_ashigaru.png' }, bow_ashigaru: { name: '弓足轻', img: 'own/cards/bow_ashigaru.png' },
  u_kho: { name: '赤怒武者', img: 'own/cards/u_kho.png', god: 'kho', fx: [['bestial_rage', '解锁属性：『狂暴』'], ['armour_piercing', '近战破甲伤害：+25%'], ['attribute_causes_terror', '解锁属性：『惊骇敌军』']] },
  u_tze: { name: '千眼铁炮众', img: 'own/cards/u_tze.png', god: 'tze', fx: [['barrier', '魔屏：+900'], ['wh3_main_unit_contact_warpflame', '附加：次元烈焰'], ['ranged_damage', '远程威力：+25%']] },
  u_nur: { name: '腐岳力士', img: 'own/cards/u_nur.png', god: 'nur', fx: [['health_character', '生命值：+35%'], ['phase_posion', '解锁属性：『淬毒攻击』'], ['resistance_ward_save', '特殊保护：+10%']] },
  u_sla_cav: { name: '艳刃骑众', img: 'own/cards/u_sla_cav.png', god: 'sla', fx: [['charge', '冲锋加成：+35'], ['battle_movement', '移动速度：+20%'], ['armour_piercing', '近战破甲伤害：+20%']] },
  u_sla_ronin: { name: '绝音浪人', img: 'own/cards/u_sla_ronin.png', god: 'sla', fx: [['melee', '近战攻击：+18'], ['battle_movement', '移动速度：+20%'], ['devastating_flanker', '解锁属性：『致命迂回者』']] } };
const ARMY = [
  ['yari_samurai', ['kho0', 'kho2', 'kho3', 'kho4']], ['teppo_samurai', ['tze0', 'tze2']], ['rikishi', []], ['yari_cavalry', ['sla1']], ['akatsuki', []],
  ['matchlock', ['kho0', 'tze0', 'tze3']], ['yari_ashigaru', []], ['bow_ashigaru', []], ['u_kho', []]];
