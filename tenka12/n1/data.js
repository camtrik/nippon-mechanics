'use strict';
// 四神按「宿敌左右相对」排序：恐虐↔色孽在两侧外端，奸奇↔纳垢在内侧
const GODS = ['khorne','tzeentch','nurgle','slaanesh'];
const RIVAL = {khorne:'slaanesh', slaanesh:'khorne', tzeentch:'nurgle', nurgle:'tzeentch'};
const OFFER_BASE = 1000, OFFER_STEP = 500;   // 献祭花费 = 1000 + 500 × 该神已有献城数
const FIRST_GIFT = 30, PER_CITY = 3;         // 首次献祭立即给 30，持有的祭城每回合各产 3
const GIFT_COST = [10,15,20,25,30];
const E = (icon, text, cls='pos') => ({icon, text, cls});

const GOD = {
  khorne:{ name:'恐虐', sym:'kho', sacred:8, unit:'修罗武者', role:'近战步兵',
    per:n=>[E('stat_damage',`近战威力：所有部队+${n}%`),E('stat_damage_base',`近战破甲伤害：所有部队+${n}%`)],
    short:['stat_damage','近战威力','stat_damage_base','近战破甲伤害'], mult:[1,1],
    miles:[
      {n:2,name:'血染军旗',icon:'com_icon_state_troops',fx:[E('stat_charge_bonus','获得战旗：『血染军旗』'),E('stat_morale','领导力：近战步兵部队+4')]},
      {n:5,name:'修罗出阵',icon:'oni',recruit:true,fx:[E('recruit','立即招募一队修罗武者'),E('stat_attack','部队容量：修罗武者+2')]},
      {n:8,name:'八狱血宴',icon:'com_icon_items_weapon',fx:[E('stat_attack','近战攻击：所有部队+6'),E('dae_khorne_points','赢得战斗后恐虐赐福：+8')]}],
    gifts:[
      {name:'赤鬼面颊',fx:[E('stat_morale','领导力：+6'),E('stat_attack','近战攻击：+4')],lore:'戴上它的人再也没有摘下来过。面颊后面传出的喘息，听着已不大像人'},
      {name:'断刃血锁',fx:[E('stat_damage','武器威力：+8%')],lore:'折断的刀还缠在主人的铁链上。铁链每晚都会自己收紧一环'},
      {name:'滴血战兜',fx:[E('stat_armour','护甲强度：+15'),E('stat_charge_bonus','冲锋加成：+8')],lore:'血从兜檐往下淌，擦不净，也从不见少'},
      {name:'咬刃首级',fx:[E('stat_attack','近战攻击：+8')],lore:'被斩下的首级仍咬着短刀，双眼盯着下一个对手'},
      {name:'焚颅魔兜',fx:[E('stat_damage','武器威力：+12%'),E('stat_morale','被动技能：『狂暴』')],lore:'颅骨里的火从内侧烧红了兜钵，戴它的人却只觉得冷'}],
    ulore:'狱中修罗永世厮杀。景隆麾下的武士把那里当成了归处',
    ufx:[E('stat_attack','被动技能：『狂暴』'),E('stat_morale','永不战败')],
    ev:'城门彻夜未闭。广场上垒起的头颅高过钟楼，天亮时，军中每一把刀都在鞘里发烫'},
  tzeentch:{ name:'奸奇', sym:'tze', sacred:9, unit:'幻焰铁炮众', role:'远程步兵',
    per:n=>[E('stat_ranged_damage',`远程威力：所有部队+${n}%`),E('stat_explosive_armour_piercing_damage',`远程破甲伤害：所有部队+${n}%`)],
    short:['stat_ranged_damage','远程威力','stat_explosive_armour_piercing_damage','远程破甲伤害'], mult:[1,1],
    miles:[
      {n:3,name:'幻焰出阵',icon:'oni',recruit:true,fx:[E('recruit','立即招募一队幻焰铁炮众'),E('stat_ammo','部队容量：幻焰铁炮众+2')]},
      {n:6,name:'蓝焰军扇',icon:'com_icon_items_enchanted_item',fx:[E('com_icon_magic_costs','获得附魔物品：『蓝焰军扇』'),E('stat_reload_time','装弹时间降低：所有部队+8%')]},
      {n:9,name:'九重变相',icon:'com_icon_magic_costs',fx:[E('com_icon_magic_costs','魔法之风法力储量：每回合+9'),E('stat_ammo','弹药容量：所有部队+20%')]}],
    gifts:[
      {name:'独眼咒符',fx:[E('stat_morale','法术抗性：15%')],lore:'符上的眼睛不看持符的人，只看他身后'},
      {name:'妖火火绳',fx:[E('stat_reload_time','装弹时间降低：+12%')],lore:'火绳不点自燃，雨夜里烧得更旺'},
      {name:'燃边铁扇',fx:[E('stat_armour','魔屏生命值：+300')],lore:'扇面一合，飞来的箭矢便在半空改了主意'},
      {name:'三目狐面',fx:[E('stat_range','射程范围：+12%')],lore:'第三只眼睁开时，靶子还没有走进山谷'},
      {name:'焰羽天狗',fx:[E('stat_ranged_damage','远程威力：+15%'),E('com_icon_magic_costs','允许进行魔法攻击')],lore:'羽毛从肩甲下长出来，一片一片，都在低声争论'}],
    ulore:'铅弹离膛后才决定自己要变成什么。射手们早已不再过问',
    ufx:[E('stat_armour','魔屏生命值：+900'),E('com_icon_magic_costs','允许进行魔法攻击')],
    ev:'城里的钟同时敲了十三下。塔楼上长出原先没有的窗，窗后有人朝新主人点头致意'},
  nurgle:{ name:'纳垢', sym:'nur', sacred:7, unit:'疱疮力士', role:'近战步兵',
    per:n=>[E('stat_health',`生命值：所有部队+${n}%`),E('replenish',`补员速率：所有部队+${n}%`)],
    short:['stat_health','生命值','replenish','补员速率'], mult:[1,1],
    miles:[
      {n:1,name:'腐土护符',icon:'com_icon_items_talisman',fx:[E('stat_health','获得护符：『腐土护符』')]},
      {n:4,name:'疱疮出阵',icon:'oni',recruit:true,fx:[E('recruit','立即招募一队疱疮力士'),E('stat_health','部队容量：疱疮力士+2')]},
      {n:7,name:'七日疫宴',icon:'growth',fx:[E('stat_health','物理抗性：所有部队7%'),E('growth','免疫所有损耗')]}],
    gifts:[
      {name:'漏脓酒葫',fx:[E('stat_health','生命值：+8%')],lore:'一葫芦酒，喝了半个月也没见底'},
      {name:'百足烂履',fx:[E('stat_defence','近战防御：+6')],lore:'穿上它就站得很稳，因为脚已经和泥长在了一起'},
      {name:'哑声疫钟',fx:[E('stat_morale','领导力：+8')],lore:'钟裂了，敲不响。可队伍里的人都说听见了'},
      {name:'布袋恶笑',fx:[E('stat_armour','物理抗性：10%')],lore:'他笑得那样慈祥，叫人想把病也分给邻居'},
      {name:'蛆巢朽兜',fx:[E('stat_health','生命值：+12%'),E('stat_attack','允许进行淬毒攻击')],lore:'兜钵里住满了客人，个个养得白胖'}],
    ulore:'百姓曾在门上贴红纸，求疱疮神别进屋。如今祂的力士自己推门',
    ufx:[E('stat_health','被动技能：『重生』'),E('stat_attack','允许进行淬毒攻击')],
    ev:'水井一夜之间变成了绿色。病人们搀扶着走上街头，满脸笑意，替魔王的军队推开城门'},
  slaanesh:{ name:'色孽', sym:'sla', sacred:6, unit:'极乐马回众', role:'冲击骑兵',
    per:n=>[E('stat_speed',`移动速度：所有部队+${n}%`),E('stat_charge_bonus',`冲锋加成：所有部队+${n*2}%`)],
    short:['stat_speed','移动速度','stat_charge_bonus','冲锋加成'], mult:[1,2],
    miles:[
      {n:2,name:'极乐出阵',icon:'oni',recruit:true,fx:[E('recruit','立即招募一队极乐马回众'),E('stat_charge_bonus','部队容量：极乐马回众+2')]},
      {n:4,name:'冷笑能面',icon:'com_icon_items_enchanted_item',fx:[E('stat_attack','获得附魔物品：『冷笑能面』')]},
      {n:6,name:'六欲天',icon:'com_icon_unique_ritual',fx:[E('stat_speed','战略地图移动距离：+10%'),E('stat_charge_bonus','冲锋加成：骑兵部队+20')]}],
    gifts:[
      {name:'自媚铜镜',fx:[E('stat_defence','近战防御：+6')],lore:'镜中人总比照镜人快上半步'},
      {name:'毒针花簪',fx:[E('stat_attack','近战攻击：+6')],lore:'簪尖只要轻轻划过，剩下的便是余韵'},
      {name:'冷笑能面',fx:[E('stat_morale','可引发恐惧')],lore:'面具换过九任主人，笑意一次比一次深'},
      {name:'绢鞭银铃',fx:[E('stat_speed','移动速度：+12%')],lore:'铃声一响，马和骑手都会笑起来'},
      {name:'极乐马面',fx:[E('stat_charge_bonus','冲锋加成：+20'),E('stat_morale','领导力：+6')],lore:'戴上马面的坐骑不再需要草料，它尝过更好的东西'}],
    ulore:'他们是魔王的近侍骑士，奔驰只为再尝一次最初的那阵战栗',
    ufx:[E('stat_charge_bonus','荣光冲锋'),E('stat_speed','体力充沛')],
    ev:'满城丝绸从窗口垂到街心。欢宴持续了六天六夜，没有人记得是谁先献出了城门的钥匙'}
};
// 四神各献城数同时达到 n 时发放
const UNDIVIDED = [
  {n:1,name:'四神侧目',icon:'com_icon_items_talisman',fx:[E('public_order_positive','掌控力：所有行省+2')]},
  {n:2,name:'无分军旗',icon:'com_icon_state_troops',fx:[E('stat_morale','获得战旗：『无分军旗』'),E('stat_morale','领导力：所有部队+5')]},
  {n:4,name:'第六天魔王',icon:'com_icon_items_weapon',fx:[E('stat_damage','被动技能：『第六天魔王』（久世景隆）'),E('dae_undivided_points','祭城每回合赐福产出：+1')]}];

const REGIONS = ['empire','cathay','lustria'];
const CITIES = () => [
  {id:'altdorf',name:'阿尔道夫',prov:'瑞克领',region:'empire',x:1140,y:432,own:1,income:920,ctrl:38,corr:6,b:['cathay_settlement','empire_garrison','cathay_jade_barracks','empire_farm']},
  {id:'nuln',name:'努恩',prov:'威森领',region:'empire',x:520,y:470,own:1,income:640,ctrl:12,corr:3,b:['cathay_settlement','cathay_celestial_barracks','cathay_walls']},
  {id:'marienburg',name:'玛丽恩堡',prov:'韦斯特领',region:'empire',x:1500,y:276,own:1,income:780,ctrl:-24,corr:22,god:'khorne',seq:4,b:['cathay_settlement','cathay_port','empire_walls']},
  {id:'beichai',name:'北齐',prov:'玉江三角洲',region:'cathay',x:1150,y:458,own:1,income:860,ctrl:30,corr:4,b:['cathay_settlement','cathay_port','cathay_walls','cathay_jade_barracks']},
  {id:'nonchang',name:'农昌',prov:'农昌盆地',region:'cathay',x:585,y:384,own:1,income:520,ctrl:44,corr:2,b:['cathay_settlement','empire_farm']},
  {id:'lizhu',name:'丽珠',prov:'黎山',region:'cathay',x:1300,y:132,own:0},
  {id:'hexoatl',name:'赫斯欧塔',prov:'露丝契亚地峡',region:'lustria',x:1150,y:446,own:1,income:710,ctrl:8,corr:9,b:['cathay_settlement','lizardmen_smith','cathay_celestial_barracks','cathay_walls']},
  {id:'xlanhuapec',name:'斯兰雾佩克',prov:'吸血蚊沼泽',region:'lustria',x:612,y:430,own:1,income:340,ctrl:-41,corr:31,god:'nurgle',seq:7,b:['cathay_settlement','lizardmen_farm']},
  {id:'itza',name:'伊塔扎',prov:'魁伟扎河',region:'lustria',x:1385,y:128,own:0},
  // 视野外的祭城
  {id:'skeggi',name:'斯科吉',prov:'地峡海岸',own:1,god:'khorne',seq:1},{id:'praag',name:'普拉格',prov:'受诅之城',own:1,god:'khorne',seq:3},{id:'blackcrag',name:'黑岩堡',prov:'死亡隘口',own:1,god:'khorne',seq:6},
  {id:'nangau',name:'南皋',prov:'硝硫路',own:1,god:'tzeentch',seq:2},{id:'copher',name:'寇法',prov:'阿拉比海岸',own:1,god:'tzeentch',seq:8},
  {id:'reaver',name:'掠夺者港',prov:'地峡海岸',own:1,god:'nurgle',seq:5},{id:'swartzhafen',name:'施瓦茨港',prov:'南希尔瓦尼亚',own:1,god:'nurgle',seq:9},
  {id:'miragliano',name:'米拉格连诺',prov:'提利尔',own:1,god:'slaanesh',seq:10}
];
const UNITS = {
  katana_samurai:'太刀武士',yari_samurai:'长枪武士',bow_samurai:'弓武士',teppo_samurai:'铁炮武士',yari_ashigaru:'长枪足轻',bow_ashigaru:'弓足轻',matchlock_ashigaru:'铁炮足轻',yari_cavalry:'长枪骑武者',bow_cavalry:'弓骑武者',hatamoto_raijin:'雷刃旗本'
};
const ARMY = () => [
  ['katana_samurai',[['khorne',0],['khorne',1],['khorne',2],['khorne',3]]],['katana_samurai',[]],['yari_samurai',[['nurgle',0],['nurgle',2]]],['yari_samurai',[]],
  ['hatamoto_raijin',[]],['teppo_samurai',[['tzeentch',0],['tzeentch',1],['khorne',0]]],['matchlock_ashigaru',[]],['matchlock_ashigaru',[]],['bow_samurai',[]],
  ['yari_ashigaru',[]],['yari_ashigaru',[]],['yari_cavalry',[['slaanesh',3]]],['bow_cavalry',[]]
].map((u,i)=>({id:i+1,type:u[0],gifts:u[1].map(g=>({g:g[0],i:g[1]})),evo:null}));
