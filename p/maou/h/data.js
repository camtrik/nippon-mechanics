// 名物与将领的提案数值。e:[图标, 文本]；cost=索取所需武威；seat=持有者居城
const E='../../shared/ui/campaign_ui/effect_bundles/';
const ITEMS={
 tachi:{n:'断棚',k:'太刀',page:0,holder:'',seat:'',cost:0,lore:'京都兵变那夜，他只带走了这把刀。',
  d:[['weapon_damage','近战部队武器威力：+6%']],g:[['weapon_damage','近战部队武器威力：+15%'],['melee','领主近战攻击：+12']]},
 censer:{n:'鸣鸟香炉',k:'青瓷香炉',page:0,holder:'影之家',seat:'影之里',cost:140,lore:'传说有忍者靠近时，盖上的鸟会叫。',
  d:[['subterfuge','敌方英雄行动成功率：-15%']],g:[['icon_effects_ambush','伏击成功率：+20%'],['campaign_movement','战略地图移动距离：+10%']]},
 helmet:{n:'破浪兜',k:'家传头盔',page:0,holder:'山陽氏',seat:'高须城',cost:160,lore:'山陽氏历代当主出海时戴的头盔。',
  d:[['armour','护甲：+5']],g:[['armour','护甲：+15'],['charge','冲锋加成：+20%']]},
 bowl:{n:'夜曜天目',k:'黑釉茶碗',page:0,holder:'幕府残党',seat:'二条馆',cost:100,lore:'将军逃出京城时，抱着它上了船。',
  d:[['technology','研究速度：+10%']],g:[['variable_upkeep','军队维持费：-15%']]},
 kettle:{n:'伏蛛釜',k:'铁茶釜',page:0,holder:'叛臣',seat:'京都',cost:0,never:1,lore:'昔日最信任的家臣向他要过三次。',
  d:[['public_order','治安：+4（所有省份）'],['army_morale','全军领导力：+4']],g:[['army_morale','军队领导力：+12'],['attribute_causes_fear','属性：引发恐惧']]},
 bells:{n:'神乐铃',k:'祭礼铃',page:0,holder:'御子',seat:'御子行宫',cost:180,lore:'在别人手里是神器，在他架上是一串铃。',
  d:[['replenishment','伤亡补充速率：+6%']],g:[['resistance_magic','法术抗性：+20%'],['vigour','体力恢复：+15%']]},
 mirror:{n:'神宫古镜',k:'青铜镜',page:0,holder:'奥本氏',seat:'天阳神宫',cost:200,lore:'他照了照，说镜里只有他自己。',
  d:[['experience','混沌部队招募等级：+2']],g:[['resistance_physical','混沌部队物理抗性：+8%'],['melee','混沌部队近战攻击：+8']]},
 log:{n:'百岁沉香',k:'香木',page:0,holder:'朝廷',seat:'御所宝库',cost:120,lore:'历代将军只敢切一刀，他打算整根搬走。',
  d:[['diplomacy','与尼朋诸家外交关系：+15']],g:[['replenishment','伤亡补充速率：+12%'],['attrition','损耗伤害：-25%']]},
 jar:{n:'千岛大壶',k:'茶叶壶',page:0,holder:'港町豪商',seat:'堺津港',cost:60,lore:'有人出三船火药来换，豪商没点头。',
  d:[['trade_agreement','贸易收入：+12%']],g:[['ammo','火器部队弹药：+25%'],['icon_stat_reload_time_force','火器部队装填时间缩短：+10%']]},
 jade:{n:'盘龙玉璧',k:'震旦玉器',page:1,holder:'玉海舰队',seat:'玉海港',cost:400,lore:'离尼朋最近的一件，也是下一件。',
  d:[['campaign_movement','海上移动距离：+15%']],g:[['bonus_vs_large','对大型加成：+12'],['resistance_missile','远程抗性：+15%']]},
 chalice:{n:'凤翼银杯',k:'精灵酒器',page:1,holder:'奥苏安',seat:'洛瑟恩',cost:500,lore:'高等精灵说，凡人不配用它喝酒。',
  d:[['technology','研究速度：+15%']],g:[['accuracy','精准：+15'],['resistance_magic','法术抗性：+15%']]},
 plaque:{n:'古圣金板',k:'蜥蜴人金板',page:1,holder:'赫斯欧塔',seat:'赫斯欧塔',cost:500,lore:'蟾蜍祭司读它要一百年，他只打算挂起来。',
  d:[['income','所有建筑收入：+8%']],g:[['resistance_physical','物理抗性：+10%'],['army_morale','军队领导力：+8']]},
 clock:{n:'努恩自鸣钟',k:'帝国钟表',page:1,holder:'帝国',seat:'努恩',cost:420,lore:'他最想见的，是做得出这东西的工匠。',
  d:[['icon_stat_reload_time_force','火器部队装填时间缩短：+8%']],g:[['ranged_damage','火器部队远程武器威力：+20%'],['artillery','火炮射程：+10%']]},
 canopic:{n:'圣甲虫瓮',k:'古墓陪葬',page:1,holder:'喀穆里',seat:'喀穆里',cost:380,lore:'原主人还在找它。',
  d:[['attrition','损耗伤害：-30%']],g:[['attribute_causes_terror','属性：引发恐惧与恐怖'],['health_character','领主生命值：+25%']]},
 tankard:{n:'高王酒樽',k:'矮人酒器',page:1,holder:'矮人王国',seat:'卡拉扎-阿-卡拉克',cost:450,lore:'拿走它的人，会被记进一本很厚的书里。',
  d:[['experience','所有部队招募等级：+1']],g:[['armour','护甲：+12'],['attribute_unbreakable','领主属性：坚不可摧']]},
};
const GENS={
 veteran:{n:'鬼塚玄蕃',r:'旧部宿将',want:'tachi',lore:'守了三年空城，只等一个还活着的消息。',t:[['army_morale','近战步兵领导力：+8']]},
 gunner:{n:'鹭沼隼人',r:'铁炮大将',want:'jar',lore:'新主给他加了俸禄，他仍在擦旧主发的枪。',t:[['icon_stat_reload_time_force','火器部队装填时间缩短：+8%']]},
 lady:{n:'志贺岚',r:'骑马大将',want:'helmet',lore:'她说要看到赏赐，才信他真的回来了。',t:[['charge','骑兵冲锋加成：+20%']]},
 tea:{n:'久世宗玄',r:'茶头',want:'bowl',lore:'哪件是真品，天下人都听他一句话。',t:[['diplomacy','索取名物的武威：-15%（全派系）']]},
 chaos:{n:'阿久津夜叉',r:'混沌武士',want:'mirror',lore:'从北方回来时，头盔已经摘不下来了。',t:[['weapon_damage','混沌部队武器威力：+10%']]},
};
// 收藏声望：入过手的件数（赐出仍算）
const TIERS=[{at:0,t:'每名将领可受赐 1 件'},{at:4,t:'每名将领可受赐 2 件'},{at:8,t:'每名将领可受赐 3 件'},{at:12,t:'全军领导力：+8，所有领主招募等级：+3'}];
const PRESETS={
 early:{turn:5,ww:72,uni:'2 / 22',open:0,page:0,sel:'jar',st:{tachi:'shelf'},war:['叛臣']},
 mid:{turn:46,ww:172,uni:'11 / 22',open:0,page:0,sel:'kettle',st:{tachi:'veteran',jar:'gunner',bowl:'shelf',log:'shelf',kettle:'shelf',censer:2},war:['叛臣','山陽氏']},
 late:{turn:108,ww:468,uni:'22 / 22',open:1,page:1,sel:'plaque',st:{tachi:'veteran',censer:'veteran',jar:'gunner',log:'gunner',helmet:'lady',bowl:'tea',mirror:'chaos',kettle:'shelf',bells:'shelf',jade:'shelf',clock:4},war:['喀穆里']},
};
