/* 四神、祭城、赐福、部队的数据 */
const GODS = ['kho', 'tze', 'nur', 'sla'];
const G = {
  kho: { name: '恐虐', en: 'khorne', rival: 'sla', res: '颅骨', resIcon: 'khorne_skull_icon', rw: 34, rh: 22, col: '#ff7a5c',
    per: [['icon_stat_damage', '近战威力', 1], ['icon_stat_explosive_armour_piercing_damage', '近战破甲伤害', 1]],
    mile: [
      { n: 3, icon: 'cat_infantry_sword_great', name: '血狂众', sub: '招募一队', type: 'recruit' },
      { n: 6, icon: 'items_banner', name: '赤颅马印', sub: '战旗', eff: [['icon_stat_damage', '武器威力：所在部队+15%'], ['fx_frenzy', '被动技能：『狂暴』']] },
      { n: 10, icon: 'ritual_war', name: '血流成河', sub: '全派系', eff: [['khorne_skull_icon', '颅骨：每次战斗获胜后+2'], ['icon_stat_morale', '领导力：所有部队+8']] }],
    ask: '恐虐不问血从何处流出' },
  tze: { name: '奸奇', en: 'tzeentch', rival: 'nur', res: '魔典', resIcon: 'icon_grimoires', rw: 28, rh: 25, col: '#8fa6ff',
    per: [['icon_stat_ranged_damage', '远程威力', 1], ['fx_ward_spell', '法术抗性', 1]],
    mile: [
      { n: 3, icon: 'cat_missile_infantry_rifle', name: '妖焰铁炮众', sub: '招募一队', type: 'recruit' },
      { n: 6, icon: 'items_arcane', name: '千目镜', sub: '奥术物品', eff: [['icon_stat_range', '射程范围：所在军队+15%'], ['fx_ward', '特殊保护：所在军队+5%']] },
      { n: 10, icon: 'ritual_magic', name: '万变之谋', sub: '全派系', eff: [['icon_treasury', '献祭花费：-50%'], ['fx_magic', '魔法之风法力储量：每回合+5']] }],
    ask: '奸奇早已知道你会选谁' },
  nur: { name: '纳垢', en: 'nurgle', rival: 'tze', res: '感染', resIcon: 'icon_infections', rw: 28, rh: 28, col: '#a9d65a',
    per: [['icon_stat_health', '生命值', 1], ['icon_replenish', '补员速率', 1]],
    mile: [
      { n: 3, icon: 'cat_infantry_cudgel', name: '瘟腹力士', sub: '招募一队', type: 'recruit' },
      { n: 6, icon: 'items_banner', name: '腐莲幡', sub: '战旗', eff: [['icon_stat_health', '生命值：所在部队+15%'], ['fx_poison', '允许所在部队进行淬毒攻击']] },
      { n: 10, icon: 'ritual_life', name: '生生不息', sub: '全派系', eff: [['icon_growth', '发展：祭城所在行省+40'], ['icon_replenish', '补员速率：祭城所在行省+20%']] }],
    ask: '慈父的门从不上锁' },
  sla: { name: '色孽', en: 'slaanesh', rival: 'kho', res: '信众', resIcon: 'icon_devotees', rw: 26, rh: 26, col: '#e58cf0',
    per: [['icon_stat_speed', '移动速度', 1], ['icon_stat_charge_bonus', '冲锋加成', 1]],
    mile: [
      { n: 3, icon: 'cat_infantry_sword', name: '艳刃浪人', sub: '招募一队', type: 'recruit' },
      { n: 6, icon: 'items_talisman', name: '迷魂香囊', sub: '护符', eff: [['icon_stat_speed', '移动速度：所在军队+10%'], ['fx_fear', '解锁属性：引发恐惧']] },
      { n: 10, icon: 'ritual_unique', name: '倾城之宴', sub: '全派系', eff: [['icon_diplomacy', '外交立场：与所有派系外交+20'], ['icon_devotees', '信众：每回合+4']] }],
    ask: '色孽只要最美的那一座' },
};
/* 四神俱献到同一数目，天下布武印落下一字 */
const SEAL = [
  { ch: '天', n: 1, eff: [['icon_dae_all', '四神赐福资源：每回合各+1']] },
  { ch: '下', n: 2, eff: [['icon_treasury', '维持费：所有部队-10%']] },
  { ch: '布', n: 4, eff: [['icon_treasury', '献祭花费：-30%']] },
  { ch: '武', n: 6, eff: [['icon_stat_damage', '四神每点加成翻倍']] },
];
/* 城市 */
const CITY = {
  hexoatl: { name: '赫斯欧塔', prov: '露丝契亚地峡', cap: 1, own: 1, inc: 640, ctl: [-1, 46], bld: ['fort5', 'port', 'barr', 'gold'] },
  gates: { name: '失陷之门', prov: '露丝契亚地峡', cap: 0, own: 1, inc: 310, ctl: [2, 58], bld: ['fort2', 'wood'] },
  ridge: { name: '马库群峰', prov: '露丝契亚地峡', cap: 0, own: 1, god: 'kho', claimed: 1, inc: 280, ctl: [-4, 30], bld: ['fort2', 'mine'] },
  skeggi: { name: '斯科吉', prov: '地峡海岸', cap: 0, own: 0, foe: '诺斯卡', inc: 220, ctl: [-6, 24], bld: ['fort2', 'port'] },
  ukiyo: { name: '浮世', prov: '净土行省', cap: 1, own: 1, god: 'kho', claimed: 1, off: 1, inc: 720 },
  haichai: { name: '海祺', prov: '玉海沿岸', cap: 0, own: 1, god: 'tze', claimed: 1, off: 1, inc: 300 },
  swamp: { name: '沼泽镇', prov: '帕花拉夏雨林', cap: 0, own: 1, god: 'nur', claimed: 1, off: 1, inc: 180 },
};
const START_CONTRACT = { kho: ['ukiyo', 'ridge'], tze: ['haichai'], nur: ['swamp'], sla: [] };
/* 赐福牌：每神五张，每队每种一张 */
const BLESS = {
  kho1: { n: '饮血', c: 1, eff: [['icon_stat_attack', '近战攻击：+6']], t: '刀刃尝过第一口血，便再也收不回鞘' },
  kho2: { n: '枭首', c: 1, eff: [['icon_stat_damage', '武器威力：+10%']], t: '首级不必带回本阵，恐虐自会来取' },
  kho3: { n: '鬼面', c: 2, eff: [['fx_fear', '解锁属性：引发恐惧']], t: '面甲摘下来时，底下还是同一张脸' },
  kho4: { n: '铜兜', c: 2, eff: [['icon_stat_armour', '护甲强度：+15'], ['fx_ward_spell', '法术抗性：15%']], t: '黄铜在颅骨上冷却，念咒的声音再也传不进来' },
  kho5: { n: '狂血', c: 3, eff: [['fx_frenzy', '被动技能：『狂暴』']], t: '心跳盖过了太鼓，也盖过了退军的法螺' },
  tze1: { n: '蝶火', c: 1, eff: [['fx_flame', '允许进行火焰攻击']], t: '蝶翼合拢的一瞬，火绳自己亮了起来' },
  tze2: { n: '千目', c: 1, eff: [['icon_stat_range', '射程范围：+10%']], t: '每一发弹丸都长着一只眼睛' },
  tze3: { n: '缠焰', c: 2, eff: [['icon_stat_reload_time', '装弹时间降低：+12%']], t: '两道火纠缠上升，谁也说不清哪道是真的' },
  tze4: { n: '妄言', c: 2, eff: [['fx_barrier', '魔屏生命值：+20%']], t: '卷上只写了一句谎话，读的人多了便成了真' },
  tze5: { n: '诡镜', c: 3, eff: [['fx_ward', '特殊保护：+10%']], t: '箭矢射中的，是镜子里那个人' },
  nur1: { n: '腐药', c: 1, eff: [['icon_stat_health', '生命值：+8%']], t: '苦得发甜，喝下去便忘了伤口还开着' },
  nur2: { n: '蝇群', c: 1, eff: [['icon_stat_attack', '近战攻击：附近敌军-6']], t: '先到的是嗡鸣，然后才是人' },
  nur3: { n: '毒蟾', c: 2, eff: [['fx_poison', '允许进行淬毒攻击']], t: '枪尖蘸过它的唾液，三日不干' },
  nur4: { n: '福相', c: 2, eff: [['fx_ward_phys', '物理抗性：10%']], t: '他笑得开怀，肚子上的那张嘴也在笑' },
  nur5: { n: '枯莲', c: 3, eff: [['fx_regen', '被动技能：『重生』']], t: '花早已谢了，根还在烂泥里握着拳' },
  sla1: { n: '妖狐', c: 1, eff: [['icon_stat_speed', '移动速度：+10%']], t: '足音落地之前，尾尖已扫过咽喉' },
  sla2: { n: '刃扇', c: 1, eff: [['icon_stat_defence', '近战防御：+6']], t: '开合之间，风里全是细小的伤口' },
  sla3: { n: '双绝', c: 2, eff: [['icon_stat_charge_bonus', '冲锋加成：+20%']], t: '一刀为了取命，一刀为了好看' },
  sla4: { n: '幻香', c: 2, eff: [['icon_stat_morale', '领导力：附近敌军-6']], t: '闻过的人放下武器，只求再闻一次' },
  sla5: { n: '极乐', c: 3, eff: [['fx_psy', '解锁属性：心理免疫'], ['icon_stat_attack', '近战攻击：+8']], t: '痛楚走到尽头，忽然有人在面具后面笑了' },
};
const ELITE = {
  kho: { n: '血狂众', cat: 'infantry_sword_great', t: '甲胄早已撕碎，他们说这样离敌人的血更近一些' },
  tze: { n: '妖焰铁炮众', cat: 'missile_infantry_rifle', t: '枪口的金鸟睁着眼，替射手看见还没发生的事' },
  nur: { n: '瘟腹力士', cat: 'infantry_cudgel', t: '他踏出四股，脚下的土便开始发霉' },
  sla: { n: '艳刃浪人', cat: 'infantry_sword', t: '他没有主君，只有下一次更快、更深的一刀' },
};
const UNIT = {
  katana_samurai: ['刀武士', 'infantry_sword'], yari_samurai: ['长枪武士', 'infantry_spear'], bow_samurai: ['弓武士', 'missile_infantry_bow'],
  teppo_samurai: ['铁炮武士', 'missile_infantry_rifle'], yari_cavalry: ['枪骑马武士', 'cavalry'], bow_cavalry: ['弓骑马武士', 'missile_cavalry_bow'],
  hatamoto_raijin: ['雷刃旗本', 'infantry_sword'], yari_ashigaru: ['枪足轻', 'infantry_spear'], bow_ashigaru: ['弓足轻', 'missile_infantry_bow'],
  matchlock_ashigaru: ['铁炮足轻', 'missile_infantry_rifle'],
};
const START = () => ({
  turn: 38, gold: 8400, res: { kho: 0, tze: 3, nur: 2, sla: 0 }, sel: 'hexoatl', newMark: [],
  city: Object.fromEntries(Object.entries(CITY).map(([k, c]) => [k, { god: c.god || null, claimed: !!c.claimed, own: !!c.own }])),
  roll: JSON.parse(JSON.stringify(START_CONTRACT)), mile: { kho: 0, tze: 0, nur: 0, sla: 0 }, seal: 0, uid: 20, unit: 1,
  log: [{ i: 'ico:button_upgrade_khorne', a: '城市献祭', b: '马库群峰，恐虐' }, { i: 'ico:icon_marker', a: '占领城镇', b: '赫斯欧塔，露丝契亚地峡' }],
  army: [
    { lord: '久世 景隆', title: '灭法魔王', units: [
      { id: 1, k: 'katana_samurai', xp: 6, b: ['kho1', 'kho2', 'kho3'] }, { id: 2, k: 'katana_samurai', xp: 3, b: [] },
      { id: 3, k: 'yari_samurai', xp: 3, b: ['kho1', 'nur1'] }, { id: 4, k: 'yari_samurai', xp: 1, b: [] }, { id: 5, k: 'hatamoto_raijin', xp: 9, b: [] },
      { id: 6, k: 'teppo_samurai', xp: 6, b: ['tze1', 'tze2'] }, { id: 7, k: 'teppo_samurai', xp: 1, b: [] },
      { id: 8, k: 'bow_samurai', xp: 3, b: [] }, { id: 9, k: 'yari_cavalry', xp: 3, b: [] }, { id: 10, k: 'bow_cavalry', xp: 1, b: [] }] },
    { lord: '鸟羽 宗景', title: '武士大将', units: [
      { id: 11, k: 'yari_ashigaru', xp: 1, b: ['nur1'] }, { id: 12, k: 'yari_ashigaru', xp: 0, b: [] }, { id: 13, k: 'bow_ashigaru', xp: 1, b: [] },
      { id: 14, k: 'matchlock_ashigaru', xp: 0, b: [] }] }],
});
