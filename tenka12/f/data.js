// 机制数据。数值都是预览用的提案，定稿以设计书为准。
var GODS = ['kho', 'tze', 'nur', 'sla'];
var GOD = {
  kho: { name: '恐虐', foe: 'sla', unit: '血怒武士', card: 'img/u_god_kho.png', col: '#ff6a4a',
    per: [['img/icon_stat_damage_base.png', '近战威力', 1], ['img/modifier_icon_armour_piercing.png', '近战破甲伤害', 1]] },
  tze: { name: '奸奇', foe: 'nur', unit: '魔焰铁炮众', card: 'img/u_god_tze.png', col: '#7fa8ff',
    per: [['img/icon_stat_ranged_damage_base.png', '远程威力', 1], ['img/modifier_icon_armour_piercing_ranged.png', '远程破甲伤害', 1]] },
  nur: { name: '纳垢', foe: 'tze', unit: '腐朽力士', card: 'img/u_god_nur.png', col: '#a8d848',
    per: [['img/icon_stat_health.png', '生命值', 1], ['img/replenishment.png', '伤亡补充率', 1]] },
  sla: { name: '色孽', foe: 'kho', unit: '极乐骑马武士', card: 'img/u_god_sla.png', col: '#e69aff',
    per: [['img/icon_stat_charge_bonus.png', '冲锋加成', 2], ['img/icon_movespeed.png', '战役移动范围', 1]] }
};
// 单神里程碑。25 座以后每多献 10 座再得一队专属部队。
var MARKS = [3, 6, 10, 15, 25];
var REWARD = {
  kho: [['unit', '招募一队血怒武士'], ['img/reward_banner.png', '战旗：血祭之旗'], ['cap', '血怒武士部队上限：+2'], ['img/equipment_items_weapon.png', '武器：饮血大薙刀'], ['img/god_kho.png', '战斗胜利后恐虐神恩：+10']],
  tze: [['unit', '招募一队魔焰铁炮众'], ['img/equipment_items_arcane.png', '奥术物品：万眼卷轴'], ['cap', '魔焰铁炮众部队上限：+2'], ['img/icon_mana.png', '魔法之风储备上限：+10'], ['img/god_tze.png', '全军远程部队获得屏障']],
  nur: [['unit', '招募一队腐朽力士'], ['img/equipment_items_enchanted.png', '附魔物品：疫病梵钟'], ['cap', '腐朽力士部队上限：+2'], ['img/icon_growth.png', '全部行省增长：+20'], ['img/god_nur.png', '全军物理抗性：+5%']],
  sla: [['unit', '招募一队极乐骑马武士'], ['img/equipment_items_talisman.png', '护符：媚月勾玉'], ['cap', '极乐骑马武士部队上限：+2'], ['img/icon_public_order_positive.png', '全部行省掌控力：+3'], ['img/god_sla.png', '全军免疫疲劳']]
};
// 四神共同里程碑：看四个数字里最小的那个
var JOINT = [[1, '每回合四神神恩：各+2'], [3, '献城花费：-20%'], [6, '景隆所在军队武器威力：+15%'], [10, '攻城首回合即可强攻']];
var YIELD = 5, FIRST = 20;
// 赐福牌：名字、图标、效果、花费。每张每队只能贴一次，五张凑齐一神。
var BLESS = {
  kho: [['血颅', 'img/icon_stat_attack.png', '近战攻击', '+6', 10], ['斩首', 'img/icon_stat_damage.png', '武器威力', '+10%', 15], ['裂甲', 'img/icon_stat_explosive_armour_piercing_damage.png', '破甲伤害', '+15%', 20], ['铜皮', 'img/icon_stat_armour.png', '护甲强度', '+15', 25], ['血怒', 'img/icon_rampage.png', '属性', '狂暴', 30]],
  tze: [['诡文', 'img/icon_stat_ammo.png', '弹药量', '+20%', 10], ['魔焰', 'img/icon_stat_ranged_damage.png', '远程威力', '+10%', 15], ['晶典', 'img/icon_barrier_replenish.png', '获得', '屏障', 20], ['鸦瞳', 'img/icon_stat_range.png', '射程', '+15%', 25], ['万变', 'img/modifier_icon_magical.png', '属性', '魔法攻击', 30]],
  nur: [['腐舌', 'img/icon_stat_health.png', '生命值', '+8%', 10], ['脓目', 'img/icon_stat_defence.png', '近战防御', '+6', 15], ['瘟手', 'img/modifier_icon_poison.png', '攻击附带', '毒素', 20], ['瘤果', 'img/icon_replenish.png', '战斗中', '恢复生命', 25], ['慈父', 'img/icon_stat_damage_reflection.png', '物理抗性', '+10%', 30]],
  sla: [['香骨', 'img/icon_stat_speed.png', '移动速度', '+8%', 10], ['并蒂', 'img/icon_stat_attack.png', '近战攻击', '+6', 15], ['迷醉', 'img/icon_stat_charge_bonus.png', '冲锋加成', '+20%', 20], ['玉容', 'img/icon_stat_morale.png', '领导力', '+8', 25], ['极乐', 'img/fatigue.png', '属性', '不知疲倦', 30]]
};
// 四条石阶的中线（底图像素 1672x941，自下而上），mk 是三个石台的序号
var PATH = {
  kho: { p: [[262,752],[250,715],[235,693],[210,666],[225,650],[265,625],[305,603],[350,580],[385,555],[405,522],[410,505],[405,488],[375,470],[340,452],[322,437],[335,420],[375,405],[430,395],[475,384],[520,370],[565,355],[600,338],[615,318],[630,300],[665,291],[700,287],[730,270],[750,258]], mk: [3, 9, 18] },
  tze: { p: [[634,746],[635,700],[640,670],[650,645],[665,620],[682,596],[700,575],[715,550],[727,525],[725,500],[712,478],[700,462],[697,440],[698,420],[703,400],[715,385],[730,365],[747,342],[760,325],[768,308],[775,292],[790,275],[808,258]], mk: [5, 11, 17] },
  nur: { p: [[1037,746],[1037,700],[1030,665],[1025,650],[1008,627],[995,600],[975,575],[958,550],[953,525],[962,505],[976,488],[982,470],[984,450],[984,430],[979,410],[966,395],[946,375],[924,349],[919,330],[914,310],[902,290],[894,275],[878,258]], mk: [4, 10, 17] },
  sla: { p: [[1425,752],[1435,740],[1465,715],[1488,692],[1478,670],[1455,650],[1430,630],[1385,610],[1340,595],[1313,575],[1293,555],[1282,541],[1290,525],[1313,505],[1342,490],[1368,470],[1366,455],[1350,440],[1320,425],[1275,415],[1220,405],[1192,394],[1160,388],[1120,378],[1084,360],[1068,340],[1070,320],[1055,305],[1012,292],[987,282],[968,270],[940,258]], mk: [3, 11, 21] }
};
// 战役舞台上点得到的城
var MAPCITY = [
  { name: '喀穆里', prov: '大幽冥河三角洲', x: 496, y: 379, inc: 940, ctl: 12 },
  { name: '阿克汉黑塔', prov: '漂移沙地', x: 962, y: 524, inc: 610, ctl: -5 },
  { name: '卡拉巴德', prov: '漂移沙地', x: 1447, y: 322, inc: 720, ctl: 20 },
  { name: '巴格', prov: '大幽冥河三角洲', x: 1369, y: 676, inc: 430, ctl: 8 }
];
// 后期局面用的城名，长短不一
var FAR = '浮世 月落之塔 努玛斯 利巴拉斯 曼迪布 拉塞特拉 阿尔哈伊克 科佩尔 拉什克 马提克 苏丹堡 扎恩达 巨龙群岛前哨 巍京 南皋 商羊 神龙门 玉门关 天庭山下镇 阿尔道夫 努恩 米登海姆 塔拉贝海姆 马林堡 威森堡 沃芬堡 库洛内 巴斯托涅 波尔多罗 布里奥讷 吉索勒 莱昂内斯 帕拉翁 基斯里夫 埃伦格勒 普拉格 卡拉兹-阿-卡拉克 八峰山 巴拉克瓦尔 兹夫巴尔 黑岩要塞 血河要塞 铁岩 巨魔山口 德拉肯霍夫堡 沃尔登霍夫 施瓦岑哈芬 洛瑟恩 塔尔艾维瑟 塔尔伊瑞斯 霍伊斯白塔 纳迦隆德 哈格格雷夫 卡隆德卡尔 赫克索阿特尔 伊塔扎 查克卡 索特克之城 奎扎 帕华克斯 斯卡文魔都 赫尔皮特 石爪 米拉格连诺 雷马斯 图比亚 沃尔塔诺 鲁卡里 埃斯塔利亚城 马格里塔 比尔巴利 萨托萨 觉醒之港 吸血鬼海岸哨站 骨之湾 沉船湾 黄金塔 红云堡 蛇口镇 龙牙要塞 巨石阵 霜喉堡 冰牙 风暴港 裂谷营地 日落集 白骨渡口 断剑关 鹰巢 灰烬镇 枯井村 赤沙城'.split(' ');
var UNITS = [
  ['img/u_katana_samurai.png', '刀武士', ['kho1', 'kho2', 'kho3', 'kho4']], ['img/u_katana_samurai.png', '刀武士', []], ['img/u_yari_samurai.png', '枪武士', ['kho1', 'nur1']], ['img/u_yari_samurai.png', '枪武士', []],
  ['img/u_bow_samurai.png', '弓武士', ['tze1']], ['img/u_teppo_samurai.png', '铁炮武士', ['tze1', 'tze2', 'sla2']], ['img/u_matchlock_ashigaru.png', '铁炮足轻', []], ['img/u_yari_ashigaru.png', '枪足轻', []],
  ['img/u_bow_ashigaru.png', '弓足轻', []], ['img/u_yari_cavalry.png', '枪骑马武士', ['sla1', 'sla3']], ['img/u_bow_cavalry.png', '弓骑马武士', []], ['img/u_hatamoto_raijin.png', '雷刃旗本', []]
];
function startState() {
  return {
    turn: 14, gold: 6400, income: 2700, res: { kho: 14, tze: 25, nur: 15, sla: 20 },
    offers: { kho: [['浮世', 3], ['阿克汉黑塔', 11]], tze: [['月落之塔', 7]], nur: [], sla: [['努玛斯', 12]] },
    first: { '浮世': 1, '阿克汉黑塔': 1, '月落之塔': 1, '努玛斯': 1 },
    units: UNITS.map(function (u) { return { card: u[0], name: u[1], bless: u[2].slice(), god: null }; }),
    feed: [{ i: 'icon_torii', a: '献祭完成', b: '努玛斯归于色孽' }, { i: 'icon_missions', a: '任务发布！', b: '攻击敌人' }, { i: 'icon_recruit', a: '部队招募', b: '雷刃旗本' }],
    sel: 0, unit: 0
  };
}
function lateState() {
  var s = startState(), n = { kho: 33, tze: 18, nur: 9, sla: 26 }, k = 1;
  s.turn = 126; s.gold = 48200; s.income = 21600; s.res = { kho: 210, tze: 96, nur: 48, sla: 165 };
  s.offers = { kho: [], tze: [], nur: [], sla: [] }; s.first = {};
  GODS.forEach(function (g) { for (var i = 0; i < n[g]; i++) { s.offers[g].push([FAR[k], 4 + Math.floor(i * 120 / n[g])]); s.first[FAR[k]] = 1; k++; } });
  s.offers.kho.unshift(['浮世', 3]); s.offers.nur.push(['阿克汉黑塔', 88]); s.first['浮世'] = 1; s.first['阿克汉黑塔'] = 1;
  s.units[1].god = 'nur'; s.units[1].bless = ['nur1', 'nur2', 'nur3', 'nur4', 'nur5']; s.units[3].god = 'kho'; s.units[3].bless = ['kho1', 'kho2', 'kho3', 'kho4', 'kho5'];
  s.units[6].god = 'tze'; s.units[6].bless = ['tze1', 'tze2', 'tze3', 'tze4', 'tze5']; s.units[10].god = 'sla'; s.units[10].bless = ['sla1', 'sla2', 'sla3', 'sla4', 'sla5'];
  s.feed = [{ i: 'icon_torii', a: '献祭完成', b: '阿克汉黑塔归于纳垢' }];
  return s;
}
