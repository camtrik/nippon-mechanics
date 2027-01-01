/* 机制数据 */
const GODS=['kho','tze','nur','sla'];
const GN={kho:'恐虐',tze:'奸奇',nur:'纳垢',sla:'色孽'};
const RIVAL={kho:'sla',sla:'kho',tze:'nur',nur:'tze'};
const RES={kho:'颅骨',tze:'魔典',nur:'疫蝇',sla:'秘香'};
/* 每献一城的派系常驻加成 */
const PER={
  kho:[['icon_stat_damage','近战威力',1,'%'],['modifier_icon_armour_piercing','近战破甲伤害',1,'%']],
  tze:[['icon_stat_ranged_damage','远程威力',1,'%'],['icon_mana','魔法之风储备',1,'']],
  nur:[['icon_stat_health','生命值',1,'%'],['icon_replenish','补员速率',1,'%']],
  sla:[['icon_stat_speed','移动速度',1,'%'],['icon_stat_charge_bonus','冲锋加成',2,'%']],
};
/* 里程碑：城数、图标级别、屏风上的短名、提示框 */
const MILE={
  kho:[[1,1,'赐福牌','解锁恐虐赐福牌'],[3,2,'修罗武士','招募部队：修罗武士（x1）','elite'],[6,4,'千首旗','战旗：『千首旗』\n近战攻击：所在部队+8\n可引发恐惧'],[10,5,'血河','每回合首次战斗胜利后，军队可再次移动']],
  tze:[[1,1,'赐福牌','解锁奸奇赐福牌'],[3,2,'千目铁炮众','招募部队：千目铁炮众（x1）','elite'],[6,4,'窥天镜','奇物：『窥天镜』\n射程范围：所在军队+10%\n法术抗性：所在军队15%'],[10,5,'天机','显示所有派系的行动意图']],
  nur:[[1,1,'赐福牌','解锁纳垢赐福牌'],[3,2,'瘴疠力士','招募部队：瘴疠力士（x1）','elite'],[6,4,'腐沼幡','战旗：『腐沼幡』\n物理抗性：所在部队10%\n允许进行淬毒攻击'],[10,5,'不腐','军队在任何领地均可补员']],
  sla:[[1,1,'赐福牌','解锁色孽赐福牌'],[3,2,'绮罗骑马众','招募部队：绮罗骑马众（x1）','elite'],[6,4,'醉梦香炉','奇物：『醉梦香炉』\n领导力：敌军-6'],[10,5,'倾国','进入祭城所在行省的敌军无法强行军']],
};
const COMBO=[[1,2,'四神入席','颅骨、魔典、疫蝇、秘香：每回合各+1'],[3,3,'分庭抗礼','献祭花费：-25%'],[6,5,'天下布武','赐福牌花费：-2\n领导力：所有军队+10']];
/* 赐福牌：每神五张，拼起来是一幅完整的画 */
const CARDS={
  kho:[['斩首','icon_stat_damage','武器威力：+8%'],['铜肤','icon_stat_armour','护甲强度：+12'],['血誓','icon_stat_morale','领导力：+8'],['狂奔','icon_stat_charge_bonus','冲锋加成：+20%'],['修罗','btnicon_kho','被动技能：『血怒』']],
  tze:[['青焰','modifier_icon_magical','允许进行魔法攻击'],['千目','icon_stat_range','射程范围：+12%'],['诡机','icon_stat_reload_time','装填技能：+15'],['琉璃','icon_stat_armour','魔屏生命值：+400'],['窥命','btnicon_tze','被动技能：『窥命』']],
  nur:[['瘤体','icon_stat_health','生命值：+10%'],['腐皮','icon_stat_defence','物理抗性：10%'],['脓刃','modifier_icon_poison','允许进行淬毒攻击'],['无痛','icon_stat_morale','心理免疫'],['疫云','btnicon_nur','被动技能：『疫云』']],
  sla:[['疾足','icon_stat_speed','移动速度：+10%'],['利刃','modifier_icon_armour_piercing','破甲武器杀伤：+12%'],['媚影','icon_stat_defence','近战防御：+10'],['狂喜','icon_stat_attack','近战攻击：+8'],['沉醉','btnicon_sla','被动技能：『沉醉』']],
};
const ELITE={
  kho:['修罗武士','近战步兵','千人斩过后，刀已经不肯归鞘'],
  tze:['千目铁炮众','远程步兵','每一只眼都已看见弹丸落在何处'],
  nur:['瘴疠力士','重型步兵','土俵早已腐烂，横纲仍不肯退后一步'],
  sla:['绮罗骑马众','近战骑兵','他们只为下一次冲锋的那一瞬而活'],
};
const UN={katana_samurai:'太刀武士',yari_samurai:'长枪武士',bow_samurai:'弓武士',teppo_samurai:'铁炮武士',yari_ashigaru:'长枪足轻',bow_ashigaru:'弓足轻',matchlock_ashigaru:'铁炮足轻',yari_cavalry:'枪骑马武士',bow_cavalry:'弓骑马武士',hatamoto_raijin:'雷刃旗本'};
/* 已归景隆的城。cap=行省首府；x,y 只有画面里的城才有 */
const CITY0=[
  {id:'marien',n:'玛丽恩堡',pv:'韦斯特领',cap:1,own:1,g:null,x:1160,y:352,fx:1200,fy:600,mm:[165,140],inc:640,b:['cathay_settlement','empire_seaport_of_marienburg','cathay_walls','cathay_jade_barracks']},
  {id:'gorssel',n:'霍瑟尔',pv:'韦斯特领',own:1,g:'kho',x:1400,y:222,fx:1428,fy:390,mm:[236,128],inc:280,b:['cathay_settlement','cathay_growth_yang','cathay_gunners']},
  {id:'couronne',n:'哥隆尼',pv:'哥隆尼与勒·安古朗',cap:1,own:1,g:null,x:762,y:304,fx:792,fy:470,mm:[182,84],inc:520,b:['cathay_settlement','cathay_cavalry','cathay_walls']},
  {id:'languille',n:'勒·安古朗',pv:'哥隆尼与勒·安古朗',own:0,g:null,x:474,y:226,fx:504,fy:390,mm:[128,98],inc:310,b:['cathay_settlement','empire_port']},
  {id:'dawn',n:'黎明要塞',own:1,g:'kho'},{id:'awak',n:'觉醒地',own:1,g:'kho'},{id:'hexo',n:'赫斯欧塔',cap:1,own:1,g:'kho'},{id:'skeg',n:'斯科吉',own:1,g:'kho'},
  {id:'loth',n:'洛瑟恩',cap:1,own:1,g:'tze'},{id:'xing',n:'星坡',own:1,g:'tze'},
  {id:'swamp',n:'沼泽镇',own:1,g:'nur'},{id:'fu',n:'抚州',own:1,g:'nur'},{id:'dusk',n:'暮光要塞',own:1,g:'nur'},
  {id:'sart',n:'萨图沙',own:1,g:'sla'},{id:'clar',n:'克拉卡隆德',cap:1,own:1,g:'sla'},
];
const UNIT0=[
  ['katana_samurai',['kho','kho','kho',0,0]],['katana_samurai'],['yari_samurai'],['yari_samurai',['kho','tze',0,0,0]],['teppo_samurai',['tze','tze',0,0,0]],
  ['teppo_samurai'],['bow_samurai'],['bow_samurai'],['yari_ashigaru',['nur',0,0,0,0]],['yari_ashigaru'],
  ['bow_ashigaru'],['matchlock_ashigaru'],['yari_cavalry',['sla','sla',0,0,0]],['bow_cavalry'],['hatamoto_raijin'],
  ['@kho'],['@nur'],
];
const TALE={
  kho3:'血神不问姓名，只数刀口。听见鼓声的武士自己走进了军帐',kho6:'旗上每一颗首级都有主人，如今它们只认景隆',kho10:'河水转红的那一夜，黄铜王座上传来了笑声',
  tze3:'铁炮的枪口睁开了眼。众人放下火绳，没有人再问风向',tze6:'镜中映出的不是今日，而是尚未发生的败仗',tze10:'万变之主摊开手里的牌，请景隆先看',
  nur3:'瘟疫过后，土俵上站起来的力士比倒下的更多',nur6:'慈父赐下的旗布永远是湿的',nur10:'尸体不再腐烂。它们只是继续行军',
  sla3:'香气停在营门外。片刻之后，马蹄声已经到了身前',sla6:'炉烟所到之处，守军忘了自己为何而守',sla10:'城门是从里面打开的',
  c1:'四把椅子都坐满了。牌桌另一头，只有一个凡人',c3:'四神彼此盯着对方，谁也不敢先起身离席',c6:'屏风上再无空白。天下二字，由景隆亲手落款',
};
