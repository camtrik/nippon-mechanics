/* 数值与文本。图片路径一律写完整。 */
var GODS = ['kho', 'tze', 'nur', 'sla'];
var RIVAL = { kho: 'sla', sla: 'kho', tze: 'nur', nur: 'tze' };
var STEPS = [3, 7, 12, 20, 30];
var TIER = ['第一重', '第二重', '第三重', '第四重', '第五重'];
var FIRST_GIFT = 30;      /* 首次献祭立即给的赐福 */
var PER_CITY = 5;         /* 每座祭城每回合产出 */
function sacrificeCost(count) { return Math.min(5000, 1000 + 250 * count); }

var GOD = {
  kho: {
    name: '恐虐', res: '恐虐赐福', color: '#ff5a3c',
    icon: 'img/god_kho.png', resIcon: 'img/res_kho.png', rune: 'img/rune_kho.png', mark: 'img/mark_kho.png', disc: 'img/disc_kho.png', discBack: 'img/discback_kho.png',
    banner: 'img/banner_kho.png', slot: 'img/slot_kho.png', markBg: 'img/markbg_kho.png', cardFrame: 'img/cardframe_kho.png', fx: 'img/fx_kho.webp', ofuda: 'img/ofuda_kho.webp',
    towerOff: 'img/tower_kho_off.webp', towerOn: 'img/tower_kho_on.webp', lantern: 'img/lantern_kho.webp', flame: 'img/flame_kho.webp', glow: 'img/glow_kho.webp',
    perk: [['img/ef_weapon_damage.png', '近战威力'], ['img/ef_armour_piercing.png', '近战破甲伤害']],
    unit: { name: '血怒武士', img: 'img/god_unit_kho.webp', big: 'img/god_unit_kho_big.webp', face: 'img/face_kho.webp' },
    miles: [
      ['recruit', '招募一队血怒武士', '加入久世景隆的军队，占用血怒武士部队容量'],
      ['img/ab_kho_item.png', '传奇武器：『千人斩』', '守寺僧兵留下的大薙刀，刃上的梵文早被血槽磨平'],
      ['img/ef_khorne_points.png', '战斗胜利后恐虐赐福：+10', '颅骨之主只认胜者，也只认首级'],
      ['img/ef_unit_capacity.png', '血怒武士部队容量：+3', '渴血的人总会自己找上门来'],
      ['img/ab_kho_all.png', '全军被动技能：『血神注视』', '五重塔全明之夜，黄铜王座上的目光落到了凡间']
    ],
    bless: [
      ['血祭', 15, 'img/ef_melee.png', '近战攻击：+8'],
      ['颅誓', 20, 'img/ef_weapon_damage.png', '武器威力：+12%'],
      ['铜甲', 25, 'img/ef_armour.png', '护甲强度：+15'],
      ['斩法', 30, 'img/ef_resistance_magic.png', '法术抗性：+20%'],
      ['狂怒', 35, 'img/ab_kho_unit.png', '被动技能：『血怒』']
    ]
  },
  tze: {
    name: '奸奇', res: '奸奇赐福', color: '#6f9bff',
    icon: 'img/god_tze.png', resIcon: 'img/res_tze.png', rune: 'img/rune_tze.png', mark: 'img/mark_tze.png', disc: 'img/disc_tze.png', discBack: 'img/discback_tze.png',
    banner: 'img/banner_tze.png', slot: 'img/slot_tze.png', markBg: 'img/markbg_tze.png', cardFrame: 'img/cardframe_tze.png', fx: 'img/fx_tze.webp', ofuda: 'img/ofuda_tze.webp',
    towerOff: 'img/tower_tze_off.webp', towerOn: 'img/tower_tze_on.webp', lantern: 'img/lantern_tze.webp', flame: 'img/flame_tze.webp', glow: 'img/glow_tze.webp',
    perk: [['img/ef_ranged_damage.png', '远程伤害'], ['img/ef_ammo.png', '弹药量']],
    unit: { name: '魔焰铁炮众', img: 'img/god_unit_tze.webp', big: 'img/god_unit_tze_big.webp', face: 'img/face_tze.webp' },
    miles: [
      ['recruit', '招募一队魔焰铁炮众', '加入久世景隆的军队，占用魔焰铁炮众部队容量'],
      ['img/ab_tze_item.png', '奥术物品：『百目镜』', '镜中映出的从来不是照镜的人'],
      ['img/ef_magic.png', '魔法之风能量储备：+10', '每盏蓝灯底下，都有一缕风被拴住'],
      ['img/ef_unit_capacity.png', '魔焰铁炮众部队容量：+3', '铁炮自己学会了挑选射手'],
      ['img/ab_tze_all.png', '全军被动技能：『万变之焰』', '五重塔全明之夜，火焰开始说话']
    ],
    bless: [
      ['变羽', 15, 'img/ef_accuracy.png', '精准度：+10'],
      ['魔弹', 20, 'img/ef_ranged_damage.png', '远程伤害：+12%'],
      ['诡算', 25, 'img/ef_reload.png', '装填时间缩减：+10%'],
      ['命线', 30, 'img/ef_resistance_ward_save.png', '特殊保护：+8%'],
      ['千眼', 35, 'img/ab_tze_unit.png', '被动技能：『诡变护壁』']
    ]
  },
  nur: {
    name: '纳垢', res: '纳垢赐福', color: '#a6d84a',
    icon: 'img/god_nur.png', resIcon: 'img/res_nur.png', rune: 'img/rune_nur.png', mark: 'img/mark_nur.png', disc: 'img/disc_nur.png', discBack: 'img/discback_nur.png',
    banner: 'img/banner_nur.png', slot: 'img/slot_nur.png', markBg: 'img/markbg_nur.png', cardFrame: 'img/cardframe_nur.png', fx: 'img/fx_nur.webp', ofuda: 'img/ofuda_nur.webp',
    towerOff: 'img/tower_nur_off.webp', towerOn: 'img/tower_nur_on.webp', lantern: 'img/lantern_nur.webp', flame: 'img/flame_nur.webp', glow: 'img/glow_nur.webp',
    perk: [['img/ef_health.png', '生命值'], ['img/ef_replenishment.png', '伤亡补员率']],
    unit: { name: '腐朽力士', img: 'img/god_unit_nur.webp', big: 'img/god_unit_nur_big.webp', face: 'img/face_nur.webp' },
    miles: [
      ['recruit', '招募一队腐朽力士', '加入久世景隆的军队，占用腐朽力士部队容量'],
      ['img/ab_nur_item.png', '附魔物品：『不腐瓮』', '瓮里的供酒酿了三百年，还在冒泡'],
      ['img/ef_attrition.png', '己方领土内的敌军遭受损耗', '慈父的花园长到哪里，哪里就没有过客'],
      ['img/ef_unit_capacity.png', '腐朽力士部队容量：+3', '土俵上的泥，越踩越肥'],
      ['img/ab_nur_all.png', '全军被动技能：『慈父恩泽』', '五重塔全明之夜，病榻上的人都笑了']
    ],
    bless: [
      ['腐肉', 15, 'img/ef_health.png', '生命值：+12%'],
      ['厚皮', 20, 'img/ef_resistance_physical.png', '物理抗性：+10%'],
      ['四股', 25, 'img/ef_defence.png', '近战防御：+8'],
      ['疫铃', 30, 'img/ef_morale.png', '领导力：+10'],
      ['慈恩', 35, 'img/ab_nur_unit.png', '被动技能：『腐中重生』']
    ]
  },
  sla: {
    name: '色孽', res: '色孽赐福', color: '#e883e6',
    icon: 'img/god_sla.png', resIcon: 'img/res_sla.png', rune: 'img/rune_sla.png', mark: 'img/mark_sla.png', disc: 'img/disc_sla.png', discBack: 'img/discback_sla.png',
    banner: 'img/banner_sla.png', slot: 'img/slot_sla.png', markBg: 'img/markbg_sla.png', cardFrame: 'img/cardframe_sla.png', fx: 'img/fx_sla.webp', ofuda: 'img/ofuda_sla.webp',
    towerOff: 'img/tower_sla_off.webp', towerOn: 'img/tower_sla_on.webp', lantern: 'img/lantern_sla.webp', flame: 'img/flame_sla.webp', glow: 'img/glow_sla.webp',
    perk: [['img/ef_battle_movement.png', '移动速度'], ['img/ef_charge.png', '冲锋加成']],
    unit: { name: '极乐骑马武士', img: 'img/god_unit_sla.webp', big: 'img/god_unit_sla_big.webp', face: 'img/face_sla.webp' },
    miles: [
      ['recruit', '招募一队极乐骑马武士', '加入久世景隆的军队，占用极乐骑马武士部队容量'],
      ['img/ab_sla_item.png', '护符：『极乐坠』', '挂在颈上的人，再也没有摘下来过'],
      ['img/ef_campaign_movement.png', '战役移动范围：+15%', '欢宴永远在下一座城'],
      ['img/ef_unit_capacity.png', '极乐骑马武士部队容量：+3', '马蹄声里混着笛声，听见的人都跟了上去'],
      ['img/ab_sla_all.png', '全军被动技能：『无尽狂喜』', '五重塔全明之夜，没有人舍得睡去']
    ],
    bless: [
      ['疾驰', 15, 'img/ef_battle_movement.png', '移动速度：+12%'],
      ['锐感', 20, 'img/ef_melee.png', '近战攻击：+8'],
      ['狂喜', 25, 'img/ef_charge.png', '冲锋加成：+20%'],
      ['魔吻', 30, 'img/ef_ap.png', '破甲伤害：+15%'],
      ['极乐', 35, 'img/ab_sla_unit.png', '被动技能：『痛楚即欢愉』']
    ]
  }
};
/* 赐福牌图标：原版混沌赐礼五阶 */
var GIFT = {
  kho: ['img/gift_kho_1.png', 'img/gift_kho_2.png', 'img/gift_kho_3.png', 'img/gift_kho_4.png', 'img/gift_kho_5.png'],
  tze: ['img/gift_tze_1.png', 'img/gift_tze_2.png', 'img/gift_tze_3.png', 'img/gift_tze_4.png', 'img/gift_tze_5.png'],
  nur: ['img/gift_nur_1.png', 'img/gift_nur_2.png', 'img/gift_nur_3.png', 'img/gift_nur_4.png', 'img/gift_nur_5.png'],
  sla: ['img/gift_sla_1.png', 'img/gift_sla_2.png', 'img/gift_sla_3.png', 'img/gift_sla_4.png', 'img/gift_sla_5.png']
};
/* 每座塔五重的量度（塔图 330x620 内，自下而上）：top 是这一重亮区的上沿，eave 是檐口高度，w 是檐下挂灯的总宽 */
var TOWER = {
  kho: [{ top: 482, eave: 518, w: 272 }, { top: 394, eave: 427, w: 254 }, { top: 305, eave: 339, w: 238 }, { top: 216, eave: 251, w: 225 }, { top: 0, eave: 162, w: 212 }],
  tze: [{ top: 481, eave: 512, w: 266 }, { top: 393, eave: 423, w: 248 }, { top: 308, eave: 337, w: 232 }, { top: 224, eave: 253, w: 221 }, { top: 0, eave: 172, w: 208 }],
  nur: [{ top: 475, eave: 513, w: 262 }, { top: 386, eave: 421, w: 241 }, { top: 298, eave: 334, w: 225 }, { top: 212, eave: 247, w: 207 }, { top: 0, eave: 161, w: 191 }],
  sla: [{ top: 477, eave: 514, w: 284 }, { top: 386, eave: 417, w: 266 }, { top: 296, eave: 325, w: 245 }, { top: 209, eave: 238, w: 226 }, { top: 0, eave: 155, w: 205 }]
};
var CITIES = [
  { id: 'kemri', name: '喀穆里', prov: '大幽冥河三角洲', own: true, god: null, done: false, x: 925, y: 352, cx: 935, cy: 405, cap: true, income: 860 },
  { id: 'karabad', name: '卡拉巴德', prov: '大幽冥河三角洲', own: true, god: null, done: false, x: 600, y: 268, cx: 605, cy: 318, income: 320 },
  { id: 'bagar', name: '巴格', prov: '漂移沙地', own: true, god: 'sla', done: true, x: 1300, y: 300, cx: 1318, cy: 372, income: 270 },
  { id: 'pyramid', name: '纳迦什黑色金字塔', prov: '大幽冥河三角洲', own: false, god: null, done: false, x: 1430, y: 152, cap: true, income: 0 }
];
/* 画面外的祭城，只进悬停名单 */
var FAR = { kho: ['浮世', '月落之塔'], tze: ['故隐里'], nur: [], sla: [] };
var FAR_LATE = ['浮世', '月落之塔', '故隐里', '谷矢城', '静川', '鉄守', '湄拓沼', '阿克汉黑塔', '天阳神宫', '阿尔道夫', '努恩', '基斯里夫', '普拉格', '洛瑟恩'];
var UNITS = [
  { name: '『灭法魔王』久世景隆', img: 'img/unit_lord_kagetaka.png', lord: true },
  { name: '九条幽蝶', img: 'img/unit_hero_yucho.png', lord: true },
  { name: '刀武士', img: 'img/unit_katana_samurai.png', b: [['kho', 0], ['kho', 1], ['kho', 2]] },
  { name: '刀武士', img: 'img/unit_katana_samurai.png', b: [] },
  { name: '枪武士', img: 'img/unit_yari_samurai.png', b: [] },
  { name: '枪武士', img: 'img/unit_yari_samurai.png', b: [['nur', 0]] },
  { name: '雷刃旗本', img: 'img/unit_hatamoto_raijin.png', b: [] },
  { name: '枪足轻', img: 'img/unit_yari_ashigaru.png', b: [] },
  { name: '枪足轻', img: 'img/unit_yari_ashigaru.png', b: [] },
  { name: '枪足轻', img: 'img/unit_yari_ashigaru.png', b: [] },
  { name: '弓武士', img: 'img/unit_bow_samurai.png', b: [] },
  { name: '弓足轻', img: 'img/unit_bow_ashigaru.png', b: [] },
  { name: '铁炮武士', img: 'img/unit_teppo_samurai.png', b: [['tze', 0], ['kho', 0]] },
  { name: '铁炮武士', img: 'img/unit_teppo_samurai.png', b: [] },
  { name: '铁炮足轻', img: 'img/unit_matchlock_ashigaru.png', b: [] },
  { name: '铁炮足轻', img: 'img/unit_matchlock_ashigaru.png', b: [] },
  { name: '枪骑马武士', img: 'img/unit_yari_cavalry.png', b: [['sla', 0]] },
  { name: '弓骑马武士', img: 'img/unit_bow_cavalry.png', b: [] }
];
