/* 数值表：README 与界面共用这一份 */
const EB='vanilla/ui/campaign ui/effect_bundles/', DF='vanilla/ui/skins/default/';
const ORDER=['kho','tze','nur','sla'];
const RIVAL={kho:'sla',sla:'kho',tze:'nur',nur:'tze'};
const GOD={
 kho:{n:'恐虐',icon:DF+'auth_khorne_icon.png',per:[['weapon_damage','武器威力',1,'%'],['armour_piercing','武器破甲杀伤',1,'%']],
  ms:[{at:2,ic:'i_r3c1',n:'赤颅狂武者',t:['recruit','立即招募 1 队「赤颅狂武者」']},
      {at:4,ic:'i_r1c1',n:'血海旌',t:['melee','获得战旗「血海旌」：武器威力 +20%，引发恐惧']},
      {at:7,ic:'i_r2c1',n:'血祭不绝',t:['corruption_khorne','每次战斗胜利：恐虐恩赐 +15']}]},
 tze:{n:'奸奇',icon:DF+'auth_tzeentch_icon.png',per:[['ranged_damage','远程威力',1,'%'],['magic','魔法之风法力储量',1,'']],
  ms:[{at:2,ic:'i_r3c2',n:'千瞳铁炮众',t:['recruit','立即招募 1 队「千瞳铁炮众」']},
      {at:4,ic:'i_r1c2',n:'千里邪瞳',t:['ranged_damage','获得法器「千里邪瞳」：射程范围 +15%']},
      {at:7,ic:'i_r2c2',n:'偷换命数',t:['corruption_tzeentch','赐福牌价格 −20%']}]},
 nur:{n:'纳垢',icon:DF+'auth_nurgle_icon.png',per:[['health_character','生命值',1,'%'],['replenishment','补员速率',1,'%']],
  ms:[{at:2,ic:'i_r3c3',n:'腐福力士',t:['recruit','立即招募 1 队「腐福力士」']},
      {at:4,ic:'i_r1c3',n:'烂疮梵钟',t:['resistance_physical','获得战旗「烂疮梵钟」：物理抗性 +10%，淬毒攻击']},
      {at:7,ic:'i_r2c3',n:'腐土丰年',t:['corruption_nurgle','祭城每回合恩赐 +50%']}]},
 sla:{n:'色孽',icon:DF+'auth_slaanesh_icon.png',per:[['battle_movement','移动速度',1,'%'],['charge','冲锋加成',2,'%']],
  ms:[{at:2,ic:'i_r3c4',n:'艳刃浪人',t:['recruit','立即招募 1 队「艳刃浪人」']},
      {at:4,ic:'i_r1c4',n:'迷魂扇',t:['charge','获得法器「迷魂扇」：近战攻击 +8，移动速度 +10%']},
      {at:7,ic:'i_r2c4',n:'无餍之宴',t:['corruption_slaanesh','献城立即获得的恩赐 +100%']}]}
};
const BAL=[{at:1,ic:'i_r3c5',n:'四神入席',t:['chaos_gifts','四神恩赐：每回合各 +3']},
           {at:2,ic:'i_r2c5',n:'劫刃半出',t:['weapon_damage','获得兵器「黑天劫刃」：领主武器威力 +25%，可惊骇敌军']},
           {at:3,ic:'i_r1c5',n:'反客为主',t:['chaos_gifts','每回合可献城次数 +1']}];
/* 城：主城 40 / +8，城镇 25 / +5 */
const TIER={cap:{n:'行省首府',now:40,per:8,gold:3000},town:{n:'城镇',now:25,per:5,gold:1500}};
const ORDER_PENALTY=4;
const CARDS={
 kho:[['断铠','armour_piercing','武器破甲杀伤','+20%'],['猎首','weapon_damage','武器威力','+15%'],['赤马','charge','冲锋加成','+25%'],['铜肤','armour','护甲强度','+20'],['鬼面','attribute_causes_fear','解锁属性：引发恐惧','恐惧']],
 tze:[['魔焰','ranged_damage','远程威力','+15%'],['掌中眼','ammo','射程范围','+15%'],['鸦盾','resistance_ward_save','特殊保护','+10%'],['曲矢','armour_piercing_ranged','远程破甲杀伤','+20%'],['逆沙','icon_stat_reload_time_force','装弹时间降低','+15%']],
 nur:[['福腹','health_character','生命值','+15%'],['锈刃','phase_posion','允许进行淬毒攻击','淬毒'],['无痛','resistance_physical','物理抗性','+10%'],['蝇笠','resistance_missile','远程抗性','+15%'],['再生掌','stat_healing_received','解锁属性：重生','重生']],
 sla:[['鹿足','battle_movement','移动速度','+15%'],['妖刀','melee','近战攻击','+10'],['香面','morale','附近敌军领导力','−8'],['银钩','defence','近战防御','+10'],['魅瞳','attribute_immune_to_psychology','解锁属性：心理免疫','免疫']]
};
const PRICE=[20,25,30,35,40];
const ELITE={
 kho:{n:'赤颅狂武者',c:'大太刀步兵',img:'e_kho',fx:[['armour_piercing','武器破甲杀伤：+30%'],['attribute_unbreakable','解锁属性：永不战败']]},
 tze:{n:'千瞳铁炮众',c:'火枪步兵',img:'e_tze',fx:[['magical_attacks_force','解锁属性：魔法攻击'],['barrier','魔屏生命值：+600']]},
 nur:{n:'腐福力士',c:'重锤步兵',img:'e_nur',fx:[['health_character','生命值：+30%'],['attribute_causes_fear','解锁属性：引发恐惧']]},
 sla:{n:'艳刃浪人',c:'长刀步兵',img:'e_sla',fx:[['battle_movement','移动速度：+30%'],['armour_piercing','武器破甲杀伤：+15%']]},
 slac:{n:'妖铃骑众',c:'枪骑兵',img:'e_slac',fx:[['charge','冲锋加成：+30%'],['armour_piercing','武器破甲杀伤：+15%']]}
};
const BASE={
 yari_ashigaru:['枪足轻','枪步兵'],bow_ashigaru:['弓足轻','弓箭步兵'],matchlock_ashigaru:['铁炮足轻','火枪步兵'],
 yari_samurai:['枪武士','枪步兵'],teppo_samurai:['铁炮武士','火枪步兵'],yari_cavalry:['枪骑武士','枪骑兵'],rikishi:['力士','重锤步兵']
};
