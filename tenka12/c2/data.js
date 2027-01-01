'use strict';
const GODS = ['kho', 'tze', 'nur', 'sla'];
const RIVAL = { kho: 'sla', sla: 'kho', tze: 'nur', nur: 'tze' };
const G = {
  kho: { n: '恐虐', v: 'khorne', sym: 'reign_of_chaos_kho_symbol', deva: '持国天像', per: [['icon_stat_damage', '近战威力', 1], ['modifier_icon_armour_piercing', '近战破甲伤害', 1]],
    unit: '血狂众', card: 'card_kho', utype: '近战武士', like: '近战步兵' },
  tze: { n: '奸奇', v: 'tzeentch', sym: 'reign_of_chaos_tze_symbol', deva: '广目天像', per: [['icon_stat_ranged_damage', '远程威力', 1], ['a_magic', '法术抗性', 1]],
    unit: '千瞳铁炮众', card: 'card_tze', utype: '远程步兵', like: '远程步兵' },
  nur: { n: '纳垢', v: 'nurgle', sym: 'reign_of_chaos_nur_symbol', deva: '增长天像', per: [['icon_stat_health', '生命值', 1], ['icon_replenish', '补员速率', 1]],
    unit: '疫腹力士', card: 'card_nur', utype: '重装力士', like: '长枪步兵' },
  sla: { n: '色孽', v: 'slaanesh', sym: 'reign_of_chaos_sla_symbol', deva: '多闻天像', per: [['icon_stat_speed', '移动速度', 1], ['icon_stat_charge_bonus', '冲锋加成', 2]],
    unit: '极乐骑', card: 'card_sla', utype: '枪骑兵', like: '骑兵' }
};
const STAGE = ['', '开眼', '受肉', '降临'];
const NODES = [1, 3, 5];
/* 里程碑：每神三档 */
const MILE = {
  kho: [
    { ic: 'ui/w3_com_icon_items_weapon.png', fx: '获得战旗：『饮血幡』', t: '持国天像的眼窝里亮起两点红火。殿外的刀无人去碰，自己在鞘里响了一夜。' },
    { ic: 'ui/merc_pool_icon.png', fx: '招募部队：血狂众', unit: 1, t: '焦木从肩头剥落，底下是黑铁和生肉。守夜的武士说，它在天亮前动过一次刀。' },
    { ic: 'ui/w3_cotw_icon_force_war.png', fx: '攻占城市后，军队恢复战略地图移动距离', t: '那已经不是持国天。它举着刀站在原处，脚下的头骨每天都比昨天多。' }],
  tze: [
    { ic: 'ui/w3_com_icon_items_arcane_item.png', fx: '获得奥术物品：『无字经』', t: '广目天像睁开了第三只眼。它手里的经卷一个字都没剩，笔却还在往下写。' },
    { ic: 'ui/merc_pool_icon.png', fx: '招募部队：千瞳铁炮众', unit: 1, t: '半边木像长出了青羽。军师们把读到的字各自抄下，没有两份是一样的。' },
    { ic: 'ui/w3_com_icon_transmute.png', fx: '祭城改献他神不再花费金钱', t: '像的喙张开过一次，说出了三座城的名字。其中一座还没有建成。' }],
  nur: [
    { ic: 'ui/w3_com_icon_items_enchanted_item.png', fx: '获得战旗：『腐莲幡』', t: '增长天像的肚子里传出水声。香灰受了潮，长出一层绿毛，扫了又长。' },
    { ic: 'ui/merc_pool_icon.png', fx: '招募部队：疫腹力士', unit: 1, t: '木皮胀裂，淌出温热的脓水。来磕头的力士没有一个病倒，反倒一天比一天壮。' },
    { ic: 'ui/w3_com_icon_unique_ritual.png', fx: '祭城所在行省内，军队不受损耗', t: '它笑得很慈祥。殿里的蝇群遮住了灯火，没有人再愿意把门关上。' }],
  sla: [
    { ic: 'ui/w3_com_icon_items_talisman.png', fx: '获得护符：『无明香』', t: '多闻天像嘴角多了一道笑纹。闻过殿里香气的人，都说自己听见了琴声。' },
    { ic: 'ui/merc_pool_icon.png', fx: '招募部队：极乐骑', unit: 1, t: '半张漆面落下，露出的皮肤比活人还细。守殿的人换了三批，没有一个肯走。' },
    { ic: 'ui/w3_com_icon_state_troops.png', fx: '首次献城所得的赐福翻倍', t: '它伸着手，等人把更好的东西放上来。至今没有一件让它满意过。' }]
};
/* 四神并献：看四神中最少的一方 */
const COMBO = [
  { n: '四神同席', ic: 'ui/w3_com_icon_magic_costs.png', fx: '献城花费：-20%', t: '四尊像第一次同时睁着眼。它们看的不是彼此，是坐在殿中的那个人。' },
  { n: '左右逢源', ic: 'ui/w3_cotw_icon_transfer_region.png', fx: '祭城每回合赐福：+1', t: '每一位都开出了更高的价。景隆让使者原样传给另外三位。' },
  { n: '天下布武', ic: 'art/icon_king.png', fx: '领导力：所有军队+10<br>战略地图移动距离：所有军队+15%', t: '四海的城名挂满了梁木。景隆在殿中落座，背对四神，面朝门外。' }
];
/* 赐福牌 */
const TAL = {
  kho: [['断首', 'icon_stat_damage', '武器威力：+10%', '首级不必带回来，自有一位会数。'], ['嗜血', 'a_frenzy', '属性：『狂暴』', '第一口血下去，后面的就停不住了。'], ['铜角', 'icon_stat_charge_bonus', '冲锋加成：+20%', '黄铜巨兽从不绕路。'],
    ['铁衣', 'icon_stat_armour', '护甲强度：+15', '甲片在血里淬过，缝隙自己长合了。'], ['颅座', 'icon_stat_attack', '近战攻击：+8', '最上面那颗的位置，总是空着的。'], ['焚经', 'a_magic', '法术抗性：+15%', '念咒的人先死，这是规矩。']],
  tze: [['千目', 'icon_stat_range', '射击精度：+15', '闭上一只，还有九百九十九只替你瞄着。'], ['魔焰', 'icon_stat_ranged_damage', '远程威力：+10%', '火药烧完了，火还在。'], ['妖镜', 'a_missile', '远程抗性：+15%', '箭射进镜子里，从别处飞了出来。'],
    ['牵命', 'a_barrier', '属性：『魔屏』', '线还没断，人就还不该死。'], ['青翼', 'icon_stat_speed', '移动速度：+10%', '脚印走到一半，变成了爪痕。'], ['九变', 'icon_stat_reload_time', '装填技能：+15', '手变了几回形状，装弹倒是一回比一回快。']],
  nur: [['满釜', 'icon_stat_health', '生命值：+10%', '釜里的东西永远盛不完，也永远没人问是什么。'], ['锈镰', 'modifier_icon_poison', '属性：『淬毒攻击』', '刃口钝了，伤口反而更难好。'], ['蝇云', 'icon_stat_defence', '近战防御：+8', '对面看不清人，只看得见一团嗡嗡作响的黑影。'],
    ['哑钟', 'icon_stat_morale', '领导力：+10', '钟裂了，敲不出丧音，也就没有人觉得自己会死。'], ['朽根', 'a_regen', '属性：『重生』', '砍倒的树桩上，第二天又冒出了芽。'], ['慈父', 'a_phys', '物理抗性：+10%', '慈父送出的礼物，从不收回。']],
  sla: [['疾蹄', 'icon_stat_speed', '移动速度：+12%', '马已经跑死过一次，它自己还没察觉。'], ['蛇香', 'a_fear', '属性：『引发恐惧』', '闻到第二口的时候，腿就不听使唤了。'], ['笑面', 'a_psych', '属性：『心理免疫』', '面具底下是什么表情，已经没有人记得了。'],
    ['千刃', 'modifier_icon_armour_piercing', '破甲武器杀伤：+15%', '扇子合上的时候，甲缝里已经有了血。'], ['断弦', 'icon_stat_charge_bonus', '冲锋加成：+20%', '最后一个音要在刀尖上弹完。'], ['艳棘', 'a_vigour', '属性：『体力充沛』', '越疼，越不肯停。']]
};
/* 城市。yield：每回合赐福，first：首次献城赐福 */
const CITY = {
  marienburg: { n: '玛丽恩堡', prov: '韦斯特领', cap: 1, x: 742, y: 548, lx: 655, ly: 436, b: ['b_empire_city', 'b_cathay_port', 'b_empire_industry', 'b_empire_garrison', 'b_empire_barracks'], lv: [3, 2, 2, 1, 2] },
  gorssel: { n: '霍瑟尔', prov: '韦斯特领', x: 958, y: 336, lx: 880, ly: 238, b: ['b_empire_city', 'b_empire_farm', 'b_empire_garrison'], lv: [2, 1, 1] },
  altdorf: { n: '阿尔道夫', prov: '瑞克领', cap: 1, x: 1456, y: 372, lx: 1360, ly: 214, b: ['b_empire_city_altdorf', 'b_empire_gunnery_school', 'b_empire_forge', 'b_empire_garrison'], lv: [3, 2, 2, 2] },
  eilhart: { n: '艾尔哈特', prov: '瑞克领', x: 1264, y: 690, lx: 1175, ly: 590, b: ['b_empire_city', 'b_empire_farm'], lv: [2, 1] },
  grunburg: { n: '格伦堡', prov: '瑞克领', x: 1612, y: 552, lx: 1375, ly: 482, b: ['b_empire_city', 'b_empire_industry'], lv: [1, 1] },
  nangau: { n: '南皋', prov: '震旦', cap: 1 }, praag: { n: '普拉格', prov: '基斯里夫', cap: 1 }, khemri: { n: '喀穆里', prov: '尼赫喀拉', cap: 1 }, lothern: { n: '洛瑟恩', prov: '奥苏安', cap: 1 }
};
const PROV = { 韦斯特领: { inc: 1240, po: 14, c: ['marienburg', 'gorssel'] }, 瑞克领: { inc: 1606, po: -22, c: ['altdorf', 'eilhart', 'grunburg'] } };
const UNIT = {
  katana_samurai: ['刀武士', 'kho'], yari_samurai: ['长枪武士', 'nur'], bow_samurai: ['弓武士', 'tze'], teppo_samurai: ['铁炮武士', 'tze'], yari_cavalry: ['枪骑马武士', 'sla'], bow_cavalry: ['弓骑马武士', 'sla'],
  yari_ashigaru: ['枪足轻', 'nur'], bow_ashigaru: ['弓足轻', 'tze'], matchlock_ashigaru: ['铁炮足轻', 'tze']
};
const COST = [1, 2, 3, 4, 5];
const fresh = () => ({
  turn: 41, gold: 9400, fav: { kho: 0, tze: 3, nur: 2, sla: 0 }, sel: 'marienburg', u: 0, nid: 20,
  c: { marienburg: { own: 1 }, gorssel: { own: 1, god: 'nur', first: 1 }, altdorf: { own: 0 }, eilhart: { own: 1 }, grunburg: { own: 1 },
    nangau: { own: 1, god: 'kho', first: 1 }, praag: { own: 1, god: 'kho', first: 1 }, khemri: { own: 1, god: 'tze', first: 1 }, lothern: { own: 0, god: 'tze', first: 1 } },
  mile: { kho1: 1, tze1: 1, nur1: 1 },
  units: [['katana_samurai', [['kho', 0], ['kho', 1], ['kho', 3], ['kho', 4]]], ['katana_samurai', []], ['yari_samurai', [['kho', 0], ['nur', 0], ['nur', 2]]], ['yari_samurai', []], ['teppo_samurai', [['tze', 0], ['tze', 1]]], ['bow_samurai', []],
    ['yari_cavalry', []], ['bow_cavalry', []], ['yari_ashigaru', []], ['matchlock_ashigaru', []], ['bow_ashigaru', []]].map((a, i) => ({ id: i, k: a[0], b: a[1] })),
  log: [['event_region_positive', '攻占城市！', '玛丽恩堡', 1], ['event_mission_neutral', '任务发布！', '攻占阿尔道夫', 0], ['event_military_positive', '部队招募', '铁炮足轻', 0]]
});
