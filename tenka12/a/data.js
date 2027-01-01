// 四神、赐福牌、里程碑、兵种与战役初始状态
var GODS = ['kho', 'tze', 'nur', 'sla'];
var RIVAL = { kho: 'sla', sla: 'kho', tze: 'nur', nur: 'tze' };
var STEPS = [5, 12, 20, 30, 45];
var COST_BASE = 1000, COST_STEP = 250;
var BOON = { town: 20, seat: 30 }, YIELD = { town: 1, seat: 2 };
var TOKEN_COST = [10, 15, 20, 25, 30];

var G = {
  kho: {
    name: '恐虐', unit: 'g_kho', ev: 'img/v_ev_kho.png',
    sym: 'img/v_sym_kho.png', pt: 'img/v_pt_kho.png', cor: 'img/v_cor_kho.png', ring: 'img/v_ringf_kho.png', glyph: 'img/v_glyph_kho.png',
    plate: 'img/v_plate_kho.png', fill: 'img/v_fill_kho.png', badge: 'img/v_badge_kho.png', corner: 'img/v_corner_kho.png', rift: 'img/v_rift_kho.png',
    orb: 'img/orb_kho.png', fx: 'img/fx_kho.png', empty: 'img/v_empty_kho.png', lock: 'img/v_tlock_kho.png', cardf: 'img/v_cardf_kho.png', row: 'img/v_row_kho.png', fin: 'img/v_fin_kho.png',
    stones: ['img/stone_kho_1.png', 'img/stone_kho_2.png', 'img/stone_kho_3.png', 'img/stone_kho_4.png'],
    per: [['img/v_e_weapon_damage.png', '近战威力：+', 1, '%'], ['img/v_e_armour_piercing.png', '近战破甲伤害：+', 1, '%']],
    tokens: [
      { n: '饮血', img: 'img/v_tok_kho_1.png', hov: 'img/v_tokh_kho_1.png', fx: [['img/v_e_weapon_damage.png', '武器威力：+8%']] },
      { n: '断骨', img: 'img/v_tok_kho_2.png', hov: 'img/v_tokh_kho_2.png', fx: [['img/v_e_armour_piercing.png', '近战破甲伤害：+10%']] },
      { n: '赤怒', img: 'img/v_tok_kho_3.png', hov: 'img/v_tokh_kho_3.png', fx: [['img/v_e_charge.png', '冲锋加成：+15%'], ['img/v_e_melee.png', '近战攻击：+4']] },
      { n: '铜肤', img: 'img/v_tok_kho_4.png', hov: 'img/v_tokh_kho_4.png', fx: [['img/v_e_resistance_magic.png', '法术抗性：20%']] },
      { n: '血狂', img: 'img/v_tok_kho_5.png', hov: 'img/v_tokh_kho_5.png', fx: [['img/v_e_attribute_mark_khorne.png', '被动技能：『狂暴』']] }
    ],
    steps: [
      { t: '招募一队血怒武士', unit: 'g_kho' },
      { t: '装备：『噬首』', icon: 'img/v_i_weapon.png', fx: '武器威力：+15%' },
      { t: '战旗：『赤旗千首』', icon: 'img/v_i_banner.png', fx: '冲锋加成：+20%' },
      { t: '血怒武士', icon: 'img/v_i_cap.png', fx: '部队容量：+2' },
      { t: '战端不息', icon: 'img/v_i_move.png', fx: '战后恢复战略地图移动距离：+50%' }
    ],
    line: '城头的首级垒成了塔，夜里有人听见塔中传出战吼。黄铜王座上的那一位收下了这份供奉。'
  },
  tze: {
    name: '奸奇', unit: 'g_tze', ev: 'img/v_ev_tze.png',
    sym: 'img/v_sym_tze.png', pt: 'img/v_pt_tze.png', cor: 'img/v_cor_tze.png', ring: 'img/v_ringf_tze.png', glyph: 'img/v_glyph_tze.png',
    plate: 'img/v_plate_tze.png', fill: 'img/v_fill_tze.png', badge: 'img/v_badge_tze.png', corner: 'img/v_corner_tze.png', rift: 'img/v_rift_tze.png',
    orb: 'img/orb_tze.png', fx: 'img/fx_tze.png', empty: 'img/v_empty_tze.png', lock: 'img/v_tlock_tze.png', cardf: 'img/v_cardf_tze.png', row: 'img/v_row_tze.png', fin: 'img/v_fin_tze.png',
    stones: ['img/stone_tze_1.png', 'img/stone_tze_2.png', 'img/stone_tze_3.png', 'img/stone_tze_4.png'],
    per: [['img/v_e_ranged_damage.png', '远程伤害：+', 1, '%'], ['img/v_e_ammo.png', '弹药容量：+', 1, '%']],
    tokens: [
      { n: '幻火', img: 'img/v_tok_tze_1.png', hov: 'img/v_tokh_tze_1.png', fx: [['img/v_e_ranged_damage.png', '远程伤害：+8%']] },
      { n: '诡目', img: 'img/v_tok_tze_2.png', hov: 'img/v_tokh_tze_2.png', fx: [['img/v_e_accuracy.png', '射程范围：+10%']] },
      { n: '千羽', img: 'img/v_tok_tze_3.png', hov: 'img/v_tokh_tze_3.png', fx: [['img/v_e_ammo.png', '弹药容量：+25%'], ['img/v_e_icon_stat_reload_time_force.png', '装弹时间：-8%']] },
      { n: '镜障', img: 'img/v_tok_tze_4.png', hov: 'img/v_tokh_tze_4.png', fx: [['img/v_e_barrier.png', '魔屏生命值：+1200']] },
      { n: '变焰', img: 'img/v_tok_tze_5.png', hov: 'img/v_tokh_tze_5.png', fx: [['img/v_e_magical_attacks.png', '允许进行魔法攻击'], ['img/v_e_modifier_icon_flaming.png', '允许进行火焰攻击']] }
    ],
    steps: [
      { t: '招募一队魔焰铁炮众', unit: 'g_tze' },
      { t: '装备：『窥天镜』', icon: 'img/v_i_charm.png', fx: '魔法之风法力储量：+10' },
      { t: '战旗：『万目』', icon: 'img/v_i_banner.png', fx: '射程范围：+10%' },
      { t: '魔焰铁炮众', icon: 'img/v_i_cap.png', fx: '部队容量：+2' },
      { t: '千机算尽', icon: 'img/v_i_magic.png', fx: '魔法之风法力储量：+20' }
    ],
    line: '一夜之间，城中所有的镜子都映出了同一只眼睛。它眨了一下，像是对这步棋颇感兴趣。'
  },
  nur: {
    name: '纳垢', unit: 'g_nur', ev: 'img/v_ev_nur.png',
    sym: 'img/v_sym_nur.png', pt: 'img/v_pt_nur.png', cor: 'img/v_cor_nur.png', ring: 'img/v_ringf_nur.png', glyph: 'img/v_glyph_nur.png',
    plate: 'img/v_plate_nur.png', fill: 'img/v_fill_nur.png', badge: 'img/v_badge_nur.png', corner: 'img/v_corner_nur.png', rift: 'img/v_rift_nur.png',
    orb: 'img/orb_nur.png', fx: 'img/fx_nur.png', empty: 'img/v_empty_nur.png', lock: 'img/v_tlock_nur.png', cardf: 'img/v_cardf_nur.png', row: 'img/v_row_nur.png', fin: 'img/v_fin_nur.png',
    stones: ['img/stone_nur_1.png', 'img/stone_nur_2.png', 'img/stone_nur_3.png', 'img/stone_nur_4.png'],
    per: [['img/v_e_health_character.png', '生命值：+', 1, '%'], ['img/v_e_replenishment.png', '伤亡补员速率：+', 1, '%']],
    tokens: [
      { n: '肥躯', img: 'img/v_tok_nur_1.png', hov: 'img/v_tokh_nur_1.png', fx: [['img/v_e_health_character.png', '生命值：+10%']] },
      { n: '腐液', img: 'img/v_tok_nur_2.png', hov: 'img/v_tokh_nur_2.png', fx: [['img/v_e_phase_posion.png', '允许进行淬毒攻击']] },
      { n: '厚脂', img: 'img/v_tok_nur_3.png', hov: 'img/v_tokh_nur_3.png', fx: [['img/v_e_resistance_physical.png', '物理抗性：10%']] },
      { n: '瘴气', img: 'img/v_tok_nur_4.png', hov: 'img/v_tokh_nur_4.png', fx: [['img/v_e_attribute_causes_fear.png', '属性：引发恐惧'], ['img/v_e_morale.png', '领导力：+6']] },
      { n: '不死', img: 'img/v_tok_nur_5.png', hov: 'img/v_tokh_nur_5.png', fx: [['img/v_e_stat_healing_received.png', '被动技能：『重生』']] }
    ],
    steps: [
      { t: '招募一队腐朽力士', unit: 'g_nur' },
      { t: '装备：『疫铃』', icon: 'img/v_i_talisman.png', fx: '物理抗性：10%' },
      { t: '战旗：『腐莲』', icon: 'img/v_i_banner.png', fx: '生命值：+15%' },
      { t: '腐朽力士', icon: 'img/v_i_cap.png', fx: '部队容量：+2' },
      { t: '慈父之土', icon: 'img/v_i_attr.png', fx: '使位于己方领土内的敌军遭受损耗' }
    ],
    line: '井水发绿，屋檐下结满了肥大的蛹。百姓咳嗽着道谢，说从未觉得如此被人疼爱。'
  },
  sla: {
    name: '色孽', unit: 'g_sla', ev: 'img/v_ev_sla.png',
    sym: 'img/v_sym_sla.png', pt: 'img/v_pt_sla.png', cor: 'img/v_cor_sla.png', ring: 'img/v_ringf_sla.png', glyph: 'img/v_glyph_sla.png',
    plate: 'img/v_plate_sla.png', fill: 'img/v_fill_sla.png', badge: 'img/v_badge_sla.png', corner: 'img/v_corner_sla.png', rift: 'img/v_rift_sla.png',
    orb: 'img/orb_sla.png', fx: 'img/fx_sla.png', empty: 'img/v_empty_sla.png', lock: 'img/v_tlock_sla.png', cardf: 'img/v_cardf_sla.png', row: 'img/v_row_sla.png', fin: 'img/v_fin_sla.png',
    stones: ['img/stone_sla_1.png', 'img/stone_sla_2.png', 'img/stone_sla_3.png', 'img/stone_sla_4.png'],
    per: [['img/v_e_charge.png', '冲锋加成：+', 1, '%'], ['img/v_e_nor_pillaging.png', '洗劫与掳掠城镇收入：+', 1, '%']],
    tokens: [
      { n: '轻足', img: 'img/v_tok_sla_1.png', hov: 'img/v_tokh_sla_1.png', fx: [['img/v_e_battle_movement.png', '移动速度：+10%']] },
      { n: '惑香', img: 'img/v_tok_sla_2.png', hov: 'img/v_tokh_sla_2.png', fx: [['img/v_e_melee.png', '近战攻击：+6']] },
      { n: '急袭', img: 'img/v_tok_sla_3.png', hov: 'img/v_tokh_sla_3.png', fx: [['img/v_e_charge.png', '冲锋加成：+20%']] },
      { n: '痛悦', img: 'img/v_tok_sla_4.png', hov: 'img/v_tokh_sla_4.png', fx: [['img/v_e_defence.png', '近战防御：+6'], ['img/v_e_morale.png', '领导力：+6']] },
      { n: '极乐', img: 'img/v_tok_sla_5.png', hov: 'img/v_tokh_sla_5.png', fx: [['img/v_e_devastating_flanker.png', '属性：致命迂回者']] }
    ],
    steps: [
      { t: '招募一队极乐骑马武士', unit: 'g_sla' },
      { t: '装备：『惑心面』', icon: 'img/v_i_charm.png', fx: '近战攻击：+10' },
      { t: '战旗：『极乐』', icon: 'img/v_i_banner.png', fx: '移动速度：+10%' },
      { t: '极乐骑马武士', icon: 'img/v_i_cap.png', fx: '部队容量：+2' },
      { t: '飨宴无尽', icon: 'img/v_i_move.png', fx: '战略地图移动距离：+15%' }
    ],
    line: '钟声换了调子，整座城都跟着起舞。领舞的人戴着白面具，没有谁记得请过他。'
  }
};

// 四神各达到同一数字时，魔刀解开一道封印
var SEALS = [
  { at: 3, t: '魔刀第一印', fx: '久世 景隆武器威力：+10%' },
  { at: 10, t: '魔刀第二印', fx: '久世 景隆技能：『劫火』' },
  { at: 20, t: '魔刀第三印', fx: '久世 景隆近战攻击：+12' },
  { at: 30, t: '魔刀第四印', fx: '久世 景隆属性：永不战败' }
];

var UNITS = {
  katana: { n: '打刀武士', img: 'img/u_katana_samurai.png' },
  yari: { n: '长枪武士', img: 'img/u_yari_samurai.png' },
  bow: { n: '弓武士', img: 'img/u_bow_samurai.png' },
  teppo: { n: '铁炮武士', img: 'img/u_teppo_samurai.png' },
  ayari: { n: '长枪足轻', img: 'img/u_yari_ashigaru.png' },
  abow: { n: '弓足轻', img: 'img/u_bow_ashigaru.png' },
  ateppo: { n: '铁炮足轻', img: 'img/u_matchlock_ashigaru.png' },
  cyari: { n: '长枪骑马武士', img: 'img/u_yari_cavalry.png' },
  cbow: { n: '弓骑马武士', img: 'img/u_bow_cavalry.png' },
  raijin: { n: '雷刃旗本', img: 'img/u_hatamoto_raijin.png' },
  g_kho: { n: '血怒武士', img: 'img/u_g_kho.png', big: 'img/u_g_kho_big.jpg', face: 26, god: 'kho' },
  g_tze: { n: '魔焰铁炮众', img: 'img/u_g_tze.png', big: 'img/u_g_tze_big.jpg', god: 'tze' },
  g_nur: { n: '腐朽力士', img: 'img/u_g_nur.png', big: 'img/u_g_nur_big.jpg', god: 'nur' },
  g_sla: { n: '极乐骑马武士', img: 'img/u_g_sla.png', big: 'img/u_g_sla_big.jpg', god: 'sla' }
};

// 战役舞台上的三座城，x/y 是城名条左端
var STAGE = [
  { id: 'fuzhou', n: '抚州', p: '玉江三角洲', seat: true, x: 1052, y: 452 },
  { id: 'beiqi', n: '北齐', p: '玉江三角洲', seat: false, x: 1456, y: 258 },
  { id: 'qianmai', n: '千迈', p: '玉江三角洲', seat: false, x: 340, y: 148, god: 'nur' }
];
var START = { kho: 4, tze: 2, nur: 3, sla: 1 };
var START_RES = { kho: 18, tze: 11, nur: 14, sla: 6 };
var ARMIES = [
  { lord: '久世 景隆', units: [['katana', 'kho1 kho2 kho3'], ['katana', ''], ['yari', 'nur1 kho1'], ['yari', ''], ['teppo', 'tze1 tze2'], ['teppo', ''], ['ateppo', ''], ['abow', ''], ['cyari', 'sla1'], ['cbow', ''], ['raijin', 'kho1 kho2 tze1 tze4']] },
  { lord: '远山 直次', units: [['yari', ''], ['ayari', ''], ['ayari', 'nur1 nur3'], ['bow', ''], ['abow', ''], ['ateppo', ''], ['cyari', '']] }
];
