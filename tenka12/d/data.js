// 机制数据。图片路径一律写全，方便核对和搬运。
const GODS = ['kho', 'tze', 'nur', 'sla'];
const RIVAL = { kho: 'sla', sla: 'kho', tze: 'nur', nur: 'tze' };
const STEP = [1, 5, 10, 18, 30];                 // 五层各需献城数
const STEP4 = [1, 3, 6, 10];                     // 四神并献
const LAYER_COST = [10, 15, 20, 25, 30];         // 第几张赐福牌的花费
const LAYER = ['第一层', '第二层', '第三层', '第四层', '第五层'];

const G = {
  kho: {
    name: '恐虐', color: '#ff5b3c', unit: 'elite_kho', unitName: '血怒武士',
    mark: 'img/auth_khorne_icon.png', markOff: 'img/auth_khorne_icon_off.png', res: 'img/icon_dae_khorne_points.png', resL: 'img/icon_dae_khorne_points_large.png', chip: 'img/dp_chaos_icons_khorne.png',
    btn: 'img/button_upgrade_khorne.png', tab: 'img/tab_upgrade_frame_khorne.png', fin: 'img/kho_fin.png', rift: 'img/rift_icon_kho.png', bg: 'img/background_images_khorne.jpg',
    card: 'img/elite_kho.png', big: 'img/elite_kho_big.jpg', fire: 'img/fire_kho.webp', flash: 'img/flash_kho.png', slot: 'img/ritual_empty_slot_khorne.png', locked: 'img/ritual_slot_locked_objective_khorne.png',
    tw: ['img/tw_kho_1.webp', 'img/tw_kho_2.webp', 'img/tw_kho_3.webp', 'img/tw_kho_4.webp', 'img/tw_kho_5.webp', 'img/tw_kho_6.webp'],
    per: [['img/ef_icon_stat_damage_base_force.png', '近战威力', 1, '%'], ['img/ef_armour_piercing.png', '近战破甲伤害', 1, '%']],
    mile: [
      ['img/icon_chaos_gifts_khorne.png', 'img/icon_chaos_gifts_khorne_off.png', '开启恐虐赐福'],
      ['img/st_khorne_recruit_rank.png', 'img/st_khorne_recruit_rank_off.png', '招募血怒武士 1 队'],
      ['img/st_melee_attack_strength_increase.png', 'img/st_melee_attack_strength_increase_off.png', '军旗『血海旗』'],
      ['img/st_income_postbattle.png', 'img/st_income_postbattle_off.png', '战后掠夺收入：+25%'],
      ['img/st_blood_host.png', 'img/st_blood_host_off.png', '招募血怒武士 3 队']],
    bless: [
      ['嗜战之血', '近战攻击：+6', 'img/ef_melee.png', ['attack', 6], 'img/ritual_gift_khorne_rank_1.png', 'img/ritual_gift_khorne_rank_1_off.png'],
      ['颅骨供奉', '武器威力：+10%', 'img/ef_weapon_damage.png', ['damage', 0.10, 1], 'img/ritual_gift_khorne_rank_2.png', 'img/ritual_gift_khorne_rank_2_off.png'],
      ['黄铜锁链', '护甲：+15', 'img/ef_armour.png', ['armour', 15], 'img/ritual_gift_khorne_rank_3.png', 'img/ritual_gift_khorne_rank_3_off.png'],
      ['斩首之誓', '近战破甲伤害：+12%', 'img/ef_armour_piercing.png', ['damage', 0.06, 1], 'img/ritual_gift_khorne_rank_4.png', 'img/ritual_gift_khorne_rank_4_off.png'],
      ['怒角咆哮', '冲锋加成：+20%', 'img/ef_charge.png', ['charge_bonus', 0.20, 1], 'img/ritual_gift_khorne_rank_5.png', 'img/ritual_gift_khorne_rank_5_off.png']],
  },
  tze: {
    name: '奸奇', color: '#6fb4ff', unit: 'elite_tze', unitName: '魔焰铁炮众',
    mark: 'img/auth_tzeentch_icon.png', markOff: 'img/auth_tzeentch_icon_off.png', res: 'img/icon_dae_tzeentch_points.png', resL: 'img/icon_dae_tzeentch_points_large.png', chip: 'img/dp_chaos_icons_tzeentch.png',
    btn: 'img/button_upgrade_tzeentch.png', tab: 'img/tab_upgrade_frame_tzeentch.png', fin: 'img/tze_fin.png', rift: 'img/rift_icon_tze.png', bg: 'img/background_images_tzeentch.jpg',
    card: 'img/elite_tze.png', big: 'img/elite_tze_big.jpg', fire: 'img/fire_tze.webp', flash: 'img/flash_tze.png', slot: 'img/ritual_empty_slot_tzeentch.png', locked: 'img/ritual_slot_locked_objective_tzeentch.png',
    tw: ['img/tw_tze_1.webp', 'img/tw_tze_2.webp', 'img/tw_tze_3.webp', 'img/tw_tze_4.webp', 'img/tw_tze_5.webp', 'img/tw_tze_6.webp'],
    per: [['img/ef_ranged_damage.png', '远程威力', 1, '%'], ['img/ef_magic_campaign.png', '魔法之风储量', 1, '']],
    mile: [
      ['img/icon_chaos_gifts_tzeentch.png', 'img/icon_chaos_gifts_tzeentch_off.png', '开启奸奇赐福'],
      ['img/st_khorne_recruit_rank.png', 'img/st_khorne_recruit_rank_off.png', '招募魔焰铁炮众 1 队'],
      ['img/st_melee_attack_strength_increase.png', 'img/st_melee_attack_strength_increase_off.png', '奥术物品『千眼镜』'],
      ['img/st_income_postbattle.png', 'img/st_income_postbattle_off.png', '研究速度：+20%'],
      ['img/st_blood_host.png', 'img/st_blood_host_off.png', '招募魔焰铁炮众 3 队']],
    bless: [
      ['窥命之卷', '射程：+10%', 'img/ef_armour_piercing_ranged.png', ['range', 0.10, 1], 'img/ritual_gift_tzeentch_rank_1.png', 'img/ritual_gift_tzeentch_rank_1_off.png'],
      ['魔焰卷轴', '允许进行魔法攻击', 'img/ef_magical_attacks.png', null, 'img/ritual_gift_tzeentch_rank_2.png', 'img/ritual_gift_tzeentch_rank_2_off.png'],
      ['蓝焰典籍', '远程威力：+12%', 'img/ef_ranged_damage.png', ['ranged_damage', 0.12, 1], 'img/ritual_gift_tzeentch_rank_3.png', 'img/ritual_gift_tzeentch_rank_3_off.png'],
      ['诡羽假面', '法术抗性：+15%', 'img/ef_resistance_magic.png', null, 'img/ritual_gift_tzeentch_rank_4.png', 'img/ritual_gift_tzeentch_rank_4_off.png'],
      ['万变之喙', '装填时间缩减：+15%', 'img/ef_icon_stat_reload_time_force.png', null, 'img/ritual_gift_tzeentch_rank_5.png', 'img/ritual_gift_tzeentch_rank_5_off.png']],
  },
  nur: {
    name: '纳垢', color: '#a6c83a', unit: 'elite_nur', unitName: '腐朽力士',
    mark: 'img/auth_nurgle_icon.png', markOff: 'img/auth_nurgle_icon_off.png', res: 'img/icon_dae_nurgle_points.png', resL: 'img/icon_dae_nurgle_points_large.png', chip: 'img/dp_chaos_icons_nurgle.png',
    btn: 'img/button_upgrade_nurgle.png', tab: 'img/tab_upgrade_frame_nurgle.png', fin: 'img/nur_fin.png', rift: 'img/rift_icon_nur.png', bg: 'img/background_images_nurgle.jpg',
    card: 'img/elite_nur.png', big: 'img/elite_nur_big.jpg', fire: 'img/fire_nur.webp', flash: 'img/flash_nur.png', slot: 'img/ritual_empty_slot_nurgle.png', locked: 'img/ritual_slot_locked_objective_nurgle.png',
    tw: ['img/tw_nur_1.webp', 'img/tw_nur_2.webp', 'img/tw_nur_3.webp', 'img/tw_nur_4.webp', 'img/tw_nur_5.webp', 'img/tw_nur_6.webp'],
    per: [['img/ef_health_character.png', '生命值', 1, '%'], ['img/ef_replenishment.png', '伤亡补充率', 1, '%']],
    mile: [
      ['img/icon_chaos_gifts_nurgle.png', 'img/icon_chaos_gifts_nurgle_off.png', '开启纳垢赐福'],
      ['img/st_khorne_recruit_rank.png', 'img/st_khorne_recruit_rank_off.png', '招募腐朽力士 1 队'],
      ['img/st_melee_attack_strength_increase.png', 'img/st_melee_attack_strength_increase_off.png', '护符『疫铃』'],
      ['img/st_income_postbattle.png', 'img/st_income_postbattle_off.png', '全军免疫损耗'],
      ['img/st_blood_host.png', 'img/st_blood_host_off.png', '招募腐朽力士 3 队']],
    bless: [
      ['肥蛆厚脂', '生命值：+10%', 'img/ef_health_character.png', ['health', 0.10, 1], 'img/ritual_gift_nurgle_rank_1.png', 'img/ritual_gift_nurgle_rank_1_off.png'],
      ['慈父之目', '物理抗性：+10%', 'img/ef_resistance_physical.png', null, 'img/ritual_gift_nurgle_rank_2.png', 'img/ritual_gift_nurgle_rank_2_off.png'],
      ['腐手', '允许进行剧毒攻击', 'img/ef_phase_posion.png', null, 'img/ritual_gift_nurgle_rank_3.png', 'img/ritual_gift_nurgle_rank_3_off.png'],
      ['欢笑脓疮', '领导力：+10', 'img/ef_morale.png', ['morale', 10], 'img/ritual_gift_nurgle_rank_4.png', 'img/ritual_gift_nurgle_rank_4_off.png'],
      ['朽面', '近战防御：+8', 'img/ef_defence.png', ['defence', 8], 'img/ritual_gift_nurgle_rank_5.png', 'img/ritual_gift_nurgle_rank_5_off.png']],
  },
  sla: {
    name: '色孽', color: '#ec7fd4', unit: 'elite_sla', unitName: '极乐骑马武士',
    mark: 'img/auth_slaanesh_icon.png', markOff: 'img/auth_slaanesh_icon_off.png', res: 'img/icon_dae_slaanesh_points.png', resL: 'img/icon_dae_slaanesh_points_large.png', chip: 'img/dp_chaos_icons_slaanesh.png',
    btn: 'img/button_upgrade_slaanesh.png', tab: 'img/tab_upgrade_frame_slaanesh.png', fin: 'img/sla_fin.png', rift: 'img/rift_icon_sla.png', bg: 'img/background_images_slaanesh.jpg',
    card: 'img/elite_sla.png', big: 'img/elite_sla_big.jpg', fire: 'img/fire_sla.webp', flash: 'img/flash_sla.png', slot: 'img/ritual_empty_slot_slaanesh.png', locked: 'img/ritual_slot_locked_objective_slaanesh.png',
    tw: ['img/tw_sla_1.webp', 'img/tw_sla_2.webp', 'img/tw_sla_3.webp', 'img/tw_sla_4.webp', 'img/tw_sla_5.webp', 'img/tw_sla_6.webp'],
    per: [['img/ef_battle_movement.png', '移动速度', 1, '%'], ['img/ef_charge.png', '冲锋加成', 2, '%']],
    mile: [
      ['img/icon_chaos_gifts_slaanesh.png', 'img/icon_chaos_gifts_slaanesh_off.png', '开启色孽赐福'],
      ['img/st_khorne_recruit_rank.png', 'img/st_khorne_recruit_rank_off.png', '招募极乐骑马武士 1 队'],
      ['img/st_melee_attack_strength_increase.png', 'img/st_melee_attack_strength_increase_off.png', '附魔物品『极乐香炉』'],
      ['img/st_ap_replenish.png', 'img/st_ap_replenish_off.png', '战役移动范围：+10%'],
      ['img/st_blood_host.png', 'img/st_blood_host_off.png', '招募极乐骑马武士 3 队']],
    bless: [
      ['雕花颅面', '移动速度：+10%', 'img/ef_battle_movement.png', ['speed', 0.10, 1], 'img/ritual_gift_slaanesh_rank_1.png', 'img/ritual_gift_slaanesh_rank_1_off.png'],
      ['双生私语', '近战攻击：+6', 'img/ef_melee.png', ['attack', 6], 'img/ritual_gift_slaanesh_rank_2.png', 'img/ritual_gift_slaanesh_rank_2_off.png'],
      ['月华妆容', '永不疲惫', 'img/ef_attribute_fatigue_immune.png', null, 'img/ritual_gift_slaanesh_rank_3.png', 'img/ritual_gift_slaanesh_rank_3_off.png'],
      ['珠玉之眼', '近战防御：+8', 'img/ef_defence.png', ['defence', 8], 'img/ritual_gift_slaanesh_rank_4.png', 'img/ritual_gift_slaanesh_rank_4_off.png'],
      ['极乐之舌', '冲锋加成：+20%', 'img/ef_charge.png', ['charge_bonus', 0.20, 1], 'img/ritual_gift_slaanesh_rank_5.png', 'img/ritual_gift_slaanesh_rank_5_off.png']],
  },
};
const MILE4 = [
  ['img/st_melee_attack_strength_increase.png', 'img/st_melee_attack_strength_increase_off.png', '久世景隆武器威力：+10%', '久世景隆武器威力：+10%', 'img/ef_weapon_damage.png'],
  ['img/st_blood_host.png', 'img/st_blood_host_off.png', '四神专属部队上限：+1', '四神专属部队上限：+1', 'img/ef_unit_capacity.png'],
  ['img/st_khorne_replenish_growth.png', 'img/st_khorne_replenish_growth_off.png', '赐福花费：-20%', '赐福花费：-20%', 'img/ef_magic_campaign.png'],
  ['img/st_ap_replenish.png', 'img/st_ap_replenish_off.png', '献祭花费：-50%', '献祭花费：-50%', 'img/ef_income.png']];
const RUIN = ['img/tw_ruin_1.webp', 'img/tw_ruin_2.webp', 'img/tw_ruin_3.webp', 'img/tw_ruin_4.webp', 'img/tw_ruin_5.webp', 'img/tw_ruin_6.webp'];

// 战役舞台上的城，名字取自实机画面
const CITY = {
  khemri:  { name: '喀穆里', cap: true, x: 945, y: 455, own: true, prov: 'delta', income: 640, pub: 12, corr: [8, 4, 3, 2],
             b: [['img/bd_tmb_settlement.png', 3], ['img/bd_cathay_jade_barracks.png', 2], ['img/bd_resource_gold.png', 2], ['img/bd_cathay_walls.png', 1]] },
  pyramid: { name: '纳迦什黑色金字塔', x: 1232, y: 258, own: true, prov: 'delta', income: 210, pub: -18, corr: [2, 9, 2, 0],
             b: [['img/bd_tmb_settlement.png', 2], ['img/bd_chaos_altar.png', 1]] },
  quatar:  { name: '卡拉巴德', x: 534, y: 600, own: true, prov: 'sand', income: 260, pub: 4, corr: [3, 0, 6, 1],
             b: [['img/bd_tmb_settlement.png', 2], ['img/bd_resource_pottery.png', 1], ['img/bd_cathay_growth_yin.png', 1]] },
  bhagar:  { name: '巴格', x: 1422, y: 488, own: true, prov: 'sand', income: 305, pub: 22, corr: [5, 1, 1, 7],
             b: [['img/bd_tmb_settlement.png', 2], ['img/bd_cathay_port.png', 1], ['img/bd_cathay_growth_yin.png', 2]] },
  arkhan:  { name: '阿克汉黑塔', x: 453, y: 322, own: false, prov: 'black', income: 0, pub: 0, corr: [0, 0, 0, 0], b: [['img/bd_tmb_settlement.png', 3]] },
};
const PROV = { delta: ['大幽冥河三角洲', ['khemri', 'pyramid']], sand: ['漂移沙地', ['bhagar', 'quatar']], black: ['阿克汉黑塔', ['arkhan']] };

// 兵种：基础属性照原版同档步兵填
const U = {
  kagetaka: { name: '久世景隆', lord: true, card: 'img/u_lord_kagetaka.png', s: { health: 5240, armour: 110, morale: 80, speed: 38, attack: 68, defence: 52, damage: 520, charge_bonus: 62 } },
  yucho:    { name: '九条幽蝶', lord: true, card: 'img/u_hero_yucho.png', s: { health: 3860, armour: 25, morale: 70, speed: 40, attack: 30, defence: 34, damage: 290, charge_bonus: 18 } },
  katana:   { name: '太刀武士', card: 'img/u_katana_samurai.png', s: { health: 8460, armour: 85, morale: 72, speed: 32, attack: 36, defence: 34, damage: 42, charge_bonus: 24 } },
  yari:     { name: '长枪武士', card: 'img/u_yari_samurai.png', s: { health: 8460, armour: 85, morale: 72, speed: 30, attack: 28, defence: 44, damage: 34, charge_bonus: 14 } },
  teppo:    { name: '铁炮武士', card: 'img/u_teppo_samurai.png', s: { health: 6750, armour: 60, morale: 65, speed: 32, attack: 22, defence: 24, ranged_damage: 58, range: 160 } },
  yumi:     { name: '弓武士', card: 'img/u_bow_samurai.png', s: { health: 6750, armour: 60, morale: 65, speed: 34, attack: 24, defence: 24, ranged_damage: 26, range: 180 } },
  ashiyari: { name: '长枪足轻', card: 'img/u_yari_ashigaru.png', s: { health: 7200, armour: 30, morale: 50, speed: 32, attack: 18, defence: 32, damage: 24, charge_bonus: 8 } },
  ashiyumi: { name: '弓足轻', card: 'img/u_bow_ashigaru.png', s: { health: 6000, armour: 15, morale: 45, speed: 34, attack: 12, defence: 14, ranged_damage: 20, range: 160 } },
  ashiteppo:{ name: '铁炮足轻', card: 'img/u_matchlock_ashigaru.png', s: { health: 6000, armour: 15, morale: 45, speed: 32, attack: 12, defence: 14, ranged_damage: 48, range: 145 } },
  uma:      { name: '枪骑武士', card: 'img/u_yari_cavalry.png', s: { health: 5640, armour: 90, morale: 75, speed: 72, attack: 36, defence: 30, damage: 48, charge_bonus: 58 } },
  umayumi:  { name: '弓骑武士', card: 'img/u_bow_cavalry.png', s: { health: 4800, armour: 60, morale: 68, speed: 78, attack: 24, defence: 24, ranged_damage: 26, range: 140 } },
  raijin:   { name: '雷刃旗本', card: 'img/u_hatamoto_raijin.png', s: { health: 7860, armour: 100, morale: 85, speed: 34, attack: 44, defence: 38, damage: 56, charge_bonus: 32 } },
  elite_kho:{ name: '血怒武士', elite: 'kho', card: 'img/elite_kho.png', s: { health: 9800, armour: 100, morale: 90, speed: 36, attack: 52, defence: 32, damage: 78, charge_bonus: 46 } },
  elite_tze:{ name: '魔焰铁炮众', elite: 'tze', card: 'img/elite_tze.png', s: { health: 7400, armour: 75, morale: 78, speed: 34, attack: 28, defence: 30, ranged_damage: 92, range: 185 } },
  elite_nur:{ name: '腐朽力士', elite: 'nur', card: 'img/elite_nur.png', s: { health: 15600, armour: 40, morale: 95, speed: 26, attack: 40, defence: 40, damage: 74, charge_bonus: 30 } },
  elite_sla:{ name: '极乐骑马武士', elite: 'sla', card: 'img/elite_sla.png', s: { health: 6200, armour: 90, morale: 82, speed: 92, attack: 46, defence: 34, damage: 62, charge_bonus: 84 } },
};
const STAT = [['health', '生命值', 'img/icon_stat_health.png'], ['armour', '护甲', 'img/icon_stat_armour.png'], ['morale', '领导力', 'img/icon_stat_morale.png'], ['speed', '移动速度', 'img/icon_stat_speed.png'], ['attack', '近战攻击', 'img/icon_stat_attack.png'], ['defence', '近战防御', 'img/icon_stat_defence.png'], ['damage', '武器威力', 'img/icon_stat_damage.png'], ['charge_bonus', '冲锋加成', 'img/icon_stat_charge_bonus.png'], ['ranged_damage', '远程威力', 'img/icon_stat_ranged_damage.png'], ['range', '射程', 'img/icon_stat_range.png']];
const NUMERAL = ['', 'img/settlement_silver_numeral_1.png', 'img/settlement_silver_numeral_2.png', 'img/settlement_silver_numeral_3.png', 'img/settlement_silver_numeral_4.png', 'img/settlement_silver_numeral_5.png'];

const START = () => ({
  turn: 24, gold: 9200, sel: 'khemri', god: 'kho', unit: 3,
  n: { kho: 4, tze: 2, nur: 1, sla: 0 },           // 当前持有的献城数
  top: { kho: 1, tze: 1, nur: 1, sla: 0 },         // 已领到的层数，失城和改献都不收回
  top4: 0,
  res: { kho: 12, tze: 18, nur: 10, sla: 0 },
  far: { kho: ['浮世', '谷矢城', '故隠里', '鉄守'], tze: ['月落之塔', '静川'], nur: ['湄拓沼'], sla: [] },
  farN: { kho: 4, tze: 2, nur: 1, sla: 0 },
  city: { khemri: null, pyramid: null, quatar: null, bhagar: null, arkhan: null },
  paid: {},                                         // 领过首献奖励的城
  army: [
    ['kagetaka', []], ['yucho', []], ['raijin', []],
    ['katana', [['kho', 0], ['kho', 1], ['kho', 2]]], ['katana', [['kho', 0]]], ['katana', []], ['yari', [['nur', 0], ['kho', 2]]],
    ['yari', []], ['teppo', [['tze', 0], ['tze', 2]]], ['teppo', []], ['yumi', []], ['yumi', []], ['ashiyari', []], ['ashiyari', []],
    ['ashiyumi', []], ['ashiteppo', []], ['ashiteppo', []], ['uma', []], ['umayumi', []]],
  log: [['img/event_city_positive.png', '攻占城镇', '巴格，漂移沙地'], ['img/event_military_positive.png', '战斗胜利', '卡拉巴德'], ['img/event_rift_positive.png', '恐虐塔：第一层', '开启恐虐赐福']],
});
const LATE = () => { const s = START(); Object.assign(s, {
  turn: 142, gold: 48600, god: 'kho',
  n: { kho: 31, tze: 19, nur: 8, sla: 24 }, top: { kho: 5, tze: 4, nur: 2, sla: 4 }, top4: 3, res: { kho: 684, tze: 317, nur: 142, sla: 455 },
  far: { kho: ['浮世', '谷矢城', '故隠里', '鉄守', '巍京', '南皋', '上阳', '阿尔道夫', '努恩'], tze: ['月落之塔', '静川', '马林堡', '洛瑟恩'], nur: ['湄拓沼', '普拉格', '幻变要塞'], sla: ['厚木州', '基斯里夫', '埃伦格拉德', '库罗讷'] },
  farN: { kho: 30, tze: 18, nur: 7, sla: 23 }, city: { khemri: 'kho', pyramid: 'tze', quatar: 'nur', bhagar: 'sla', arkhan: null }, paid: { khemri: 1, pyramid: 1, quatar: 1, bhagar: 1 },
  log: [['img/event_rift_positive.png', '色孽塔：第四层', '战役移动范围：+10%'], ['img/event_city_positive.png', '攻占城镇', '库罗讷'], ['img/event_rift_positive.png', '恐虐塔：第五层', '招募血怒武士 3 队']] });
  s.army[3] = ['elite_kho', [['kho', 0], ['kho', 1], ['kho', 2], ['kho', 3], ['kho', 4]]]; s.army[8] = ['elite_tze', [['tze', 0], ['tze', 1], ['tze', 2], ['tze', 3], ['tze', 4]]]; return s; };
