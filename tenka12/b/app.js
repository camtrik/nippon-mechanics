(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var stage = $('#stage'), S, tips = {}, tipSeq = 0, view = 'campaign', busy = null;

  /* ---------- 状态 ---------- */
  function fresh() {
    var st = {
      turn: 46, gold: 8640, sel: 'altdorf', unit: 0,
      log: [{ icon: 'rune_tzeentch', a: '马林堡献予奸奇', b: '奸奇赐福 +30', cls: 'good' }, { icon: 'icon_diplomacy', a: '攻占城镇', b: '阿尔道夫，瑞克领', cls: '' }],
      held: { khorne: 4, tzeentch: 2, nurgle: 1, slaanesh: 0 },
      seen: { khorne: 4, tzeentch: 2, nurgle: 1, slaanesh: 0 },
      names: { khorne: [], tzeentch: [], nurgle: [], slaanesh: [] },
      res: { khorne: 45, tzeentch: 25, nurgle: 15, slaanesh: 0 },
      got: { khorne: 0, tzeentch: 0, nurgle: 0, slaanesh: 0 },
      level: 0, paid: { marienburg: 1 },
      cities: CITIES.map(function (c) { return { id: c.id, god: c.god }; }),
      units: [
        ['katana_samurai', [['khorne', 0], ['khorne', 1], ['khorne', 2], ['khorne', 3]]], ['katana_samurai', []], ['yari_samurai', []], ['yari_samurai', [['nurgle', 0]]],
        ['teppo_samurai', [['tzeentch', 0], ['tzeentch', 1], ['khorne', 1]]], ['teppo_samurai', []], ['bow_samurai', []], ['yari_cavalry', []],
        ['yari_ashigaru', []], ['yari_ashigaru', []], ['matchlock_ashigaru', []], ['bow_ashigaru', []]
      ].map(function (u) { return { base: u[0], cards: u[1].map(function (c) { return { g: c[0], i: c[1] }; }), god: null, seen: u[1].length }; })
    };
    var k = 0;
    GODS.forEach(function (g) { while (st.names[g].length < st.held[g]) st.names[g].push(NAMES[k++]); });
    st.names.tzeentch[1] = '马林堡'; st.nameNext = k;
    return st;
  }
  function cityOf(id) { return CITIES.filter(function (c) { return c.id === id; })[0]; }
  function stateOf(id) { return S.cities.filter(function (c) { return c.id === id; })[0]; }
  function cost(g, id) { return (COST0 + COST1 * S.held[g]) * (S.paid[id || S.sel] ? 2 : 1); }   // 改献加倍
  function income(g) { return S.held[g] * TITHE; }
  function goldIncome() { return CITIES.reduce(function (a, c) { return a + (c.enemy ? 0 : c.income); }, 395); }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
  function nextStep(g) { for (var i = 0; i < STEPS.length; i++) if (S.held[g] < STEPS[i]) return i; return -1; }
  function lowest() { return Math.min.apply(null, GODS.map(function (g) { return S.held[g]; })); }
  function levelOf(n) { var l = 0; LEVELS.forEach(function (x, i) { if (n >= x[0]) l = i + 1; }); return l; }

  /* ---------- 小零件 ---------- */
  function im(k, cls, extra) { return '<img class="' + (cls || '') + '" src="' + IMG[k] + '" alt="" draggable="false"' + (extra || '') + '>'; }
  function tip(fn) { var id = 't' + (++tipSeq); tips[id] = fn; return ' data-tip="' + id + '"'; }
  function fx(list, per) {
    return list.map(function (e) { return '<div class="fx">' + im(e[0]) + '<span>' + e[1] + (per !== undefined ? '：+' + e[2] * per + '%' : '') + '</span></div>'; }).join('');
  }
  function tipBox(title, body, icon) {
    return '<div class="tip-h">' + (icon ? im(icon) : '') + '<b>' + title + '</b></div><div class="tip-b">' + body + '</div>';
  }
  function log(icon, a, b, cls) { S.log.unshift({ icon: icon, a: a, b: b, cls: cls || '' }); S.log = S.log.slice(0, 5); }

  /* ---------- 献祭 ---------- */
  function sacrifice(id, g) {
    var c = stateOf(id), d = cityOf(id);
    if (d.enemy || c.god === g || S.gold < cost(g, id)) return false;
    S.gold -= cost(g, id);
    var first = !S.paid[id];
    if (c.god) {
      S.held[c.god]--; var k = S.names[c.god].indexOf(d.name); if (k >= 0) S.names[c.god].splice(k, 1);
      S.seen[c.god] = Math.min(S.seen[c.god], S.held[c.god]);
    }
    c.god = g; S.held[g]++; S.names[g].push(d.name);
    if (first) { S.paid[id] = 1; S.res[g] += FIRST; }
    log('rune_' + g, d.name + '献予' + GOD[g].name, first ? GOD[g].name + '赐福 +' + FIRST : '归属已改', 'good');
    var step = null;
    while (S.got[g] < STEPS.length && S.held[g] >= STEPS[S.got[g]]) { step = GOD[g].steps[S.got[g]]; S.got[g]++; log(step[0], '里程碑：' + GOD[g].name + ' ' + STEPS[S.got[g] - 1], step[1], 'good'); }
    var lv = levelOf(lowest());
    while (S.level < lv) { S.level++; log('reign_of_chaos_icon', '四神俱献', LEVELS[S.level - 1][1], 'good'); }
    return { first: first, step: step };
  }
  function endTurn() {
    S.turn++; S.gold += goldIncome();
    GODS.forEach(function (g) { S.res[g] += income(g); });
    GODS.slice().reverse().forEach(function (g) { if (income(g)) log('icon_soul_hybrid_' + g, GOD[g].name + '赐福 +' + income(g), S.held[g] + '座祭城', ''); });
  }

  /* ---------- 贴牌 ---------- */
  function unitLabel(u) { return u.god ? GOD[u.god].unit : UNIT_NAMES[u.base]; }
  function unitCard(u) { return u.god ? 'card_' + u.god : 'card_' + u.base; }
  function has(u, g, i) { return u.cards.some(function (c) { return c.g === g && c.i === i; }); }
  function gods(u) { var r = {}; u.cards.forEach(function (c) { r[c.g] = (r[c.g] || 0) + 1; }); return r; }
  function why(u, g, i) {
    if (u.god) return '已经蜕变';
    if (has(u, g, i)) return '已贴在这支部队上';
    if (gods(u)[GOD[g].rival]) return '与' + GOD[GOD[g].rival].name + '赐福互斥';
    if (u.cards.length >= 5) return '五张赐福牌已满';
    if (S.res[g] < CARD_COST[i]) return GOD[g].name + '赐福不足';
    return '';
  }
  function willEvolve(u, g) { return u.cards.length === 4 && gods(u)[g] === 4; }
  function paste(k, g, i) {
    var u = S.units[k]; if (why(u, g, i)) return false;
    S.res[g] -= CARD_COST[i]; u.cards.push({ g: g, i: i });
    if (u.cards.length === 5 && gods(u)[g] === 5) {
      u.from = UNIT_NAMES[u.base]; u.god = g;
      log('gift_' + g + '_5', u.from + '蜕变', GOD[g].unit, 'good');
      return 'evolve';
    }
    return 'ok';
  }

  /* ================= 战役界面 ================= */
  function rbtn(act, icon, cls, extra) { return '<div class="rb ' + (cls || '') + '" data-act="' + act + '"' + (extra || '') + '>' + im(icon) + '</div>'; }
  function godCounter() {
    return '<div class="gods4" data-act="open-tenka">' + GODS.map(function (g, i) {
      return (i ? '<i class="colon">:</i>' : '') + '<span class="g4" data-god="' + g + '"' + tip(function () { return godTip(g); }) + '>' +
        '<span class="medal">' + im('medal_' + g) + im('auth_' + g + '_icon', 'ic') + '</span><b>' + S.held[g] + '</b></span>';
    }).join('') + '</div>';
  }
  function godTip(g) {
    var n = S.held[g], k = nextStep(g);
    return tipBox(GOD[g].name + '：' + n + '座祭城',
      '<p class="sub">全派系</p>' + fx(GOD[g].per, n) + '<p>每座祭城每回合：' + im('icon_soul_hybrid_' + g, 'i20') + '<em>+' + TITHE + '</em></p>' +
      (k >= 0 ? '<p class="gold">' + STEPS[k] + '座：' + GOD[g].steps[k][1] + '</p>' : ''), 'auth_' + g + '_icon');
  }
  function drawTop() {
    $('#top-left').innerHTML = '<div class="bar"></div><div class="cap"></div><div class="row">' +
      [['icon_menu', '菜单'], ['icon_advisor', '顾问'], ['icon_question_mark', '帮助'], ['icon_camera_settings', '镜头'], ['icon_details', '搜索'], ['icon_options', '设置']].map(function (b) {
        return '<div class="rs"' + tip(function () { return tipBox(b[1], ''); }) + '>' + im(b[0]) + '</div>';
      }).join('') + '<div class="rs" id="reset" data-act="reset"' + tip(function () { return tipBox('重新开始', '<p>回到第46回合</p>'); }) + '>' + im('icon_stats_reset_small') + '</div></div>';
    $('#top-center').innerHTML = '<div class="l"></div><div class="m"></div><div class="r"></div><div class="in"><span class="tre"' + tip(function () {
      return tipBox('国库', '<p>每回合：<em>+' + num(goldIncome()) + '</em></p>', 'icon_treasury');
    }) + '>' + im('icon_treasury_large', 'i34') + '<b id="gold">' + num(S.gold) + '</b><span class="dim">(' + im('icon_income_plus', 'i26') + '<em>' + num(goldIncome()) + '</em>)</span></span>' + godCounter() + '</div>';
    $('#top-right').innerHTML = '<div class="bar"></div><div class="row">' + ['icon_events', 'icon_forces', 'icon_provinces', 'icon_factions'].map(function (b, i) {
      return '<div class="rs' + (i ? '' : ' on') + '">' + im(b) + '</div>';
    }).join('') + '</div><div class="radar">' + im('minimap', 'mm') + CITIES.map(function (c) {
      return '<i class="dot ' + (c.enemy ? 'foe' : 'own') + '" style="left:' + (c.x / 1920 * 76 + 8) + '%;top:' + ((c.y - 180) / 620 * 76 + 10) + '%"></i>';
    }).join('') + '<div class="fr"></div></div><div class="events"><h3>事件信息</h3>' + S.log.map(function (e) {
      return '<div class="ev ' + e.cls + '"><span class="ei">' + im(e.icon) + '</span><p>' + e.a + '<br>' + e.b + '</p></div>';
    }).join('') + '</div>';
  }
  function drawCities() {
    $('#cities').innerHTML = CITIES.map(function (c) {
      var g = stateOf(c.id).god;
      return '<div class="city' + (c.enemy ? ' foe' : '') + (S.sel === c.id ? ' sel' : '') + (c.major ? ' major' : '') + '" data-act="city" data-id="' + c.id + '" style="left:' + c.x + 'px;top:' + c.y + 'px">' +
        '<div class="rib"><span>' + c.name + '</span></div><div class="flag">' + im(c.enemy ? 'crest_empire' : 'mon', 'mon') + im('faction_icon_frame', 'frm') + '</div>' +
        (g ? '<div class="own"' + tip(function () { return tipBox(c.name, '<p>已献予' + GOD[g].name + '</p><p>每回合：' + im('icon_soul_hybrid_' + g, 'i20') + '<em>+' + TITHE + '</em></p>', 'auth_' + g + '_icon'); }) + '>' + im('medal_' + g) + im('auth_' + g + '_icon', 'ic') + '</div>' : '') +
        '</div>';
    }).join('');
  }
  function drawProvince() {
    var d = cityOf(S.sel), c = stateOf(S.sel), box = function (t, b, cls) { return '<div class="sec ' + (cls || '') + '"><h3>' + t + '</h3><div class="sb">' + b + '</div></div>'; };
    var head = d.enemy ? '<p class="st grey">不在治下</p>' : c.god ? '<p class="st">已献予' + GOD[c.god].name + '<br><span class="bless">' + im('icon_soul_hybrid_' + c.god, 'i26') + '<em>+' + TITHE + '</em><i>每回合</i></span></p>'
      : '<p class="st cream">选择献祭对象</p>';
    var btns = GODS.map(function (g) {
      var own = c.god === g, poor = S.gold < cost(g), off = d.enemy || own || poor;
      return '<div class="sac' + (off ? ' off' : '') + (own ? ' own' : '') + '" data-act="sac" data-god="' + g + '"' + tip(function () {
        var t = '<p class="sub">献予' + GOD[g].name + '</p>';
        if (d.enemy) t += '<p class="red">只能献祭治下的城市</p>';
        else if (own) t += '<p>这座城已归' + GOD[g].name + '</p>';
        else {
          t += S.paid[d.id] ? '<p>已领过首献赐福，改献花费加倍</p>' : '<p>立即获得：' + im('icon_soul_hybrid_' + g, 'i20') + '<em>+' + FIRST + '</em></p>';
          t += '<p>每回合：' + im('icon_soul_hybrid_' + g, 'i20') + '<em>+' + TITHE + '</em></p><p class="sub">全派系</p>' + fx(GOD[g].per, 1);
          if (poor) t += '<p class="red">国库不足</p>';
        }
        return tipBox(d.name, t, 'auth_' + g + '_icon');
      }) + '><div class="rm">' + im('gold_' + g) + '</div><div class="cost' + (poor && !own && !d.enemy ? ' red' : '') + '">' + (own ? im('icon_check', 'ck') : im('icon_income', 'i20') + '<span>' + cost(g) + '</span>') + '</div></div>';
    }).join('');
    $('#province').innerHTML = '<div class="orn"></div>' +
      box('四神献城', head + '<div class="sacs">' + btns + '</div><div class="tb" id="open-big" data-act="open-tenka"><span>天下布武</span></div>', 'god') +
      box('收入', '<div class="ln">' + im('icon_income_plus', 'i26') + '<b>' + num(d.income) + '</b></div><div class="ln grey">' + im('checkbox_selected', 'i26') + '<span>搜集收入</span></div>') +
      box('掌控力', '<div class="ln po">' + im('icon_public_order_neutral', 'i26') + '<span class="pob">' + im('province_control_bar') + im('province_control_bar_tracker', 'tk') + '</span>' + im('icon_public_order_arrow_up', 'i18') + '<b>' + (d.enemy ? 0 : 2) + '</b></div>') +
      box('腐蚀', '<div class="cor">' + [['icon_corruption_chs', 24 + S.held.khorne], ['icon_corruption_kho', c.god === 'khorne' ? 6 : 0], ['icon_corruption_tze', c.god === 'tzeentch' ? 6 : 0], ['icon_corruption_nur', c.god === 'nurgle' ? 6 : 0], ['icon_corruption_sla', c.god === 'slaanesh' ? 6 : 0], ['icon_corruption_vmp', 0], ['icon_corruption_skv', 0]].map(function (k) {
        return '<span class="' + (k[1] ? 'on' : '') + '">' + im(k[0]) + '<i>' + k[1] + '</i></span>';
      }).join('') + '</div>') + '<div class="fr"></div>';
  }
  function drawSettlement() {
    var d = cityOf(S.sel);
    $('#settlement').innerHTML = '<div class="bk"></div><div class="fr"></div><div class="ttl"><i class="al"></i><span>' + d.prov + '</span><i class="ar"></i></div>' +
      (d.enemy ? '<div class="nm"><span>' + d.name + '</span></div><div class="slots"></div>' :
        im('settlement_capital_plaque', 'cap' + (d.major ? '' : ' hid')) + '<div class="nm"><span>' + d.name + '</span></div><div class="slots n' + d.slots.length + '">' + d.slots.map(function (b) {
          return b ? '<div class="sl">' + im('building_frame') + im(b, 'b') + '</div>' : '<div class="sl">' + im('build_slot_empty') + '</div>';
        }).join('') + '</div>') +
      '<div class="foot"><div class="row">' + ['icon_provinces', 'icon_recruit', 'icon_finance', 'icon_missions'].map(function (b, i) { return '<div class="bb' + (i ? '' : ' on') + '">' + im(b) + '</div>'; }).join('') + '</div></div>';
  }
  function drawEnd() {
    $('#endturn').innerHTML = im('end_turn_dial', 'dial') +
      '<div class="hud h1" id="hud-big" data-act="open-tenka"' + tip(function () { return tipBox('灭法魔王', '<p>天下布武</p><p>兵种升级</p>'); }) + '>' + im('reign_of_chaos_icon') + '</div>' +
      '<div class="hud h2"' + tip(function () { return tipBox('科技', ''); }) + '>' + im('icon_tech') + '</div><div class="hud h3"' + tip(function () { return tipBox('外交', ''); }) + '>' + im('icon_diplomacy') + '</div><div class="hud h4"' + tip(function () { return tipBox('目标', ''); }) + '>' + im('icon_objectives') + '</div>' +
      '<div class="et" id="end" data-act="end"' + tip(function () {
        return tipBox('结束回合', GODS.map(function (g) { return '<p>' + im('icon_soul_hybrid_' + g, 'i20') + GOD[g].name + '赐福：<em>+' + income(g) + '</em></p>'; }).join(''));
      }) + '>' + im('icon_end_turn') + '</div><div class="sk">' + im('end_turn_dial_skip_frame') + '</div><div class="tn">' + im('icon_hourglass') + '<b id="turn">' + S.turn + '</b></div><div class="note"><span>结束回合</span></div>';
  }
  function drawCampaign() { drawTop(); drawCities(); drawProvince(); drawSettlement(); drawEnd(); }

  /* ================= 大界面 ================= */
  function resSlot(g) {
    return '<div class="rs4 r-' + g + '"' + tip(function () {
      return tipBox(GOD[g].name + '赐福', '<p>每回合：<em>+' + income(g) + '</em></p><p>首次献祭一座城：<em>+' + FIRST + '</em></p>', 'icon_soul_hybrid_' + g);
    }) + '>' + im('icon_soul_hybrid_' + g, 'i26') + '<b data-res="' + g + '">' + S.res[g] + '</b><em>(+' + income(g) + ')</em></div>';
  }
  function drawHead() {
    $('#big-head').innerHTML = '<div class="title"><span>灭法魔王</span></div>' +
      '<div class="tab t1' + (view === 'tenka' ? ' on' : '') + '" data-act="tab-tenka" id="tab-tenka"><span>天下布武</span></div><div class="tab t2' + (view === 'upgrade' ? ' on' : '') + '" data-act="tab-upgrade" id="tab-upgrade"><span>兵种升级</span></div>' +
      '<div class="res4">' + GODS.map(resSlot).join('') + '</div>' +
      '<div class="rs hp"' + tip(function () {
        return view === 'tenka' ? tipBox('天下布武', '<p>在战役地图选中治下的城市，献祭给四神之一。城市仍归自己，每座祭城在纸障上烧穿一格。</p><p>献城数不会消耗。失去祭城时减少，夺回后恢复；已领取的里程碑不收回。</p>')
          : tipBox('兵种升级', '<p>消耗赐福为部队贴赐福牌，每支部队最多五张。</p><p>集齐同一神的五张，蜕变为该神的专属部队。混搭五张保留全部词条，不蜕变。</p><p>恐虐与色孽互斥，奸奇与纳垢互斥。</p>');
      }) + '>' + im('icon_question_mark') + '</div>' +
      '<div class="ok" id="close-big" data-act="close"' + tip(function () { return tipBox('返回战役', ''); }) + '>' + im('icon_check') + '</div>';
  }

  var LEAN = [1, 2, 3, 5, 7];   // 烧干净的行只留边角，不用带斜条的那几张
  function burnKey(n, seed, lean) { return lean ? 'burn_' + LEAN[(n * 3 + seed) % 5] : 'burn_' + ((n * 5 + seed * 3) % 8 + 1); }
  /* 每行五格，从中间往两边烧 */
  var ORDER = [[2, 3, 1, 0, 4], [1, 2, 3, 4, 0], [3, 2, 4, 1, 0], [2, 1, 3, 0, 4]];
  function paneCell(n, seed) { var r = Math.floor(n / ROW), o = ORDER[(r + seed) % 4]; return { row: 7 - r, col: o[n % ROW] }; }
  function doorHTML(g, gi) {
    var n = Math.min(S.held[g], PANES), seen = Math.min(S.seen[g], n), h = '<div class="door" data-god="' + g + '">' + im('realm_' + g, 'realm') + '<div class="panes">', i;
    for (i = 0; i < PANES; i++) {
      var p = paneCell(i, gi), st = 'left:' + p.col * 20 + '%;top:' + p.row * 12.5 + '%;';
      if (i < seen) h += '<div class="pane burnt' + (Math.floor(i / ROW) < Math.floor(seen / ROW) ? ' lean' : '') + '" style="' + st + '"' + paneTip(g, i) + '>' + im(burnKey(i, gi, Math.floor(i / ROW) < Math.floor(seen / ROW))) + '</div>';
      else h += '<div class="pane paper" data-n="' + i + '" style="' + st + 'background-image:url(' + IMG['paper_' + g] + ');background-position:' + p.col * 25 + '% ' + p.row * (100 / 7) + '%"' + doorTip(g) + '></div>';
    }
    return h + '</div>' + im('lattice', 'lat') + '</div>';
  }
  function paneTip(g, i) { return tip(function () { return tipBox(S.names[g][i] || GOD[g].name, '<p>献予' + GOD[g].name + '</p><p>每回合：' + im('icon_soul_hybrid_' + g, 'i20') + '<em>+' + TITHE + '</em></p>', 'auth_' + g + '_icon'); }); }
  function doorTip(g) {
    return tip(function () { return godTip(g); });
  }
  function rulerHTML(g, side) {
    var nx = nextStep(g);
    return '<div class="ruler ' + side + '" data-god="' + g + '">' + STEPS.map(function (s, i) {
      var got = S.got[g] > i, cls = got ? 'got' : i === nx ? 'next' : '';
      return '<div class="mk ' + cls + '" style="bottom:' + s / PANES * 100 + '%"' + tip(function () {
        return tipBox(GOD[g].name + '：' + s + '座', '<div class="fx">' + im(GOD[g].steps[i][0]) + '<span>' + GOD[g].steps[i][1] + '</span></div><p class="' + (got ? 'good' : 'grey') + '">' + (got ? '已获得' : '还差' + Math.max(0, s - S.held[g]) + '座') + '</p>', 'auth_' + g + '_icon');
      }) + '>' + im(got ? 'medal_' + g : 'unit_cat_holder_round') + '<b>' + s + '</b></div>';
    }).join('') + '</div>';
  }
  function statHTML(g) {
    var n = S.held[g], k = nextStep(g);
    return '<div class="stat" data-god="' + g + '"><div class="sh">' + im('rune_' + g, 'rune') + '<span class="nm">' + GOD[g].name + '</span><b class="big" data-count="' + g + '">' + n + '</b></div>' +
      '<div class="sf">' + fx(GOD[g].per, n).replace(/class="fx"/g, 'class="fx' + (n ? '' : ' zero') + '"') + '</div>' +
      '<div class="sn">' + (k >= 0 ? '<h4>下一里程碑<i>' + n + ' / ' + STEPS[k] + '</i></h4><div class="fx nx">' + im(GOD[g].steps[k][0]) + '<span>' + GOD[g].steps[k][1] + '</span></div>' : '<h4>里程碑<i>' + n + '</i></h4><div class="fx nx">' + im('icon_check') + '<span>已全部获得</span></div>') + '</div></div>';
  }
  function drawTenka() {
    var lo = lowest(), lv = S.level, nx = LEVELS[lv];
    $('#page-tenka').innerHTML = '<div class="doors">' + GODS.map(doorHTML).join('') + '</div>' + im('hall', 'hall') +
      GODS.map(function (g, i) { return rulerHTML(g, i < 2 ? 'lf' : 'rt'); }).join('') + GODS.map(statHTML).join('') +
      '<div class="alcove"' + tip(function () {
        return tipBox('四神俱献', '<p>取四神献城数中最低的一项</p>' + LEVELS.map(function (l, i) { return '<div class="lv ' + (i < S.level ? 'got' : '') + '"><p>各' + l[0] + '座：' + l[1] + '</p>' + fx(l[2]) + '</div>'; }).join(''), 'reign_of_chaos_icon');
      }) + '><h4>四神俱献</h4><div class="eyes">' + LEVELS.map(function (l, i) { return im('reign_of_chaos_icon', i < lv ? 'on' : ''); }).join('') + '</div>' +
      (nx ? '<p class="c1">各献 ' + nx[0] + ' 座</p><p class="c2">' + nx[1] + '</p>' : '<p class="c1">魔刃全解</p>') + '</div>';
  }
  function burnNew(done) {
    var jobs = [];
    GODS.forEach(function (g, gi) {
      for (var i = Math.min(S.seen[g], PANES); i < Math.min(S.held[g], PANES); i++) jobs.push([g, gi, i]);
      S.seen[g] = S.held[g];
    });
    jobs.forEach(function (j, k) {
      setTimeout(function () {
        var el = $('.door[data-god="' + j[0] + '"] .pane[data-n="' + j[2] + '"]'); if (!el) return;
        burnPane(el, burnKey(j[2], j[1]));
      }, 350 + k * 160);
    });
    if (done) setTimeout(done, 350 + jobs.length * 160 + 900);
  }
  function burnPane(el, key, lean) {
    el.classList.add('burning');
    el.insertAdjacentHTML('beforeend', im(key, 'rim') + '<i class="fire"></i>');
    setTimeout(function () { el.classList.remove('paper', 'burning'); el.classList.add('burnt'); el.style.backgroundImage = ''; var f = $('.fire', el); if (f) f.remove(); if (lean) el.classList.add('lean'); }, 1000);
  }

  /* ---------- 兵种升级 ---------- */
  function stagePane(u, d, n, burntN) {
    // d 第几扇，n 这一扇里的第几格；两扇合起来每行十格，自下而上烧
    var row = 7 - Math.floor(n / ROW), col = n % ROW, gc = d * ROW + col;
    var mix = [4, 7, 1, 9, 2, 6, 0, 8, 3, 5], k = (7 - row) * 10 + mix.indexOf((gc + (7 - row) * 3) % 10);
    var card = Math.floor(k / 16), st = 'left:' + col * 20 + '%;top:' + row * 12.5 + '%;';
    var px = gc / 9 * 100, py = row * (100 / 7);
    if (card < burntN) {
      return '<div class="pane burnt lean" style="' + st + 'background-image:url(' + IMG['evo_' + u.cards[card].g] + ');background-size:1000% 800%;background-position:' + px + '% ' + py + '%">' + im(burnKey(k, 0, true)) + '</div>';
    }
    return '<div class="pane paper" data-card="' + card + '" data-k="' + k + '" style="' + st + 'background-image:url(' + IMG[UNIT_SHADOW[u.base]] + ');background-size:1000% 800%;background-position:' + px + '% ' + py + '%"></div>';
  }
  function cardHTML(g, i, cls, extra) {
    var c = GOD[g].cards[i];
    return '<div class="ofuda ' + g + ' ' + (cls || '') + '"' + (extra || '') + '>' + im('ofuda_' + g, 'pp') + im('gift_' + g + '_' + (i + 1), 'gi') + '<span class="on">' + c[0] + '</span>';
  }
  function unitTip(u) {
    return tipBox(unitLabel(u), (u.cards.length ? u.cards.map(function (c) { return fx(GOD[c.g].cards[c.i][1]); }).join('') : '<p>未贴赐福牌</p>'));
  }
  function drawUpgrade(anim) {
    var u = S.units[S.unit], seen = anim ? u.seen : u.cards.length, gs = gods(u), h = '';
    h += im('room', 'room');
    h += '<div class="roster sec"><h3>部队</h3><div class="ug">' + S.units.map(function (x, i) {
      return '<div class="uc' + (i === S.unit ? ' sel' : '') + (x.god ? ' evo' : '') + '" data-act="unit" data-i="' + i + '"' + tip(function () { return unitTip(x); }) + '>' + im(unitCard(x), 'ph') + im('unit_card_frame_plain', 'fr') +
        '<div class="pips">' + [0, 1, 2, 3, 4].map(function (k) { return x.cards[k] ? im('auth_' + x.cards[k].g + '_icon') : im('slot_pip_empty', 'e'); }).join('') + '</div></div>';
    }).join('') + '</div></div>';
    h += '<div class="traits sec"><h3>赐福词条</h3><div class="tl">' + (u.cards.length ? u.cards.map(function (c) { return fx(GOD[c.g].cards[c.i][1]); }).join('') : '<p class="none">未贴赐福牌</p>') + '</div></div>';
    h += '<div class="stagebox' + (u.god && !anim ? ' open' : '') + '">' + (u.god ? im('evo_' + u.god, 'evo') : '<div class="void"></div>');
    for (var d = 0; d < 2; d++) {
      h += '<div class="leaf l' + d + '"><div class="panes">'; for (var n = 0; n < PANES; n++) h += stagePane(u, d, n, seen); h += '</div>' + im('lattice', 'lat') + '</div>';
    }
    h += '<div class="stfr"></div><div class="plate"><span>' + unitLabel(u) + '</span></div></div>';
    h += '<div class="slots5">' + [0, 1, 2, 3, 4].map(function (k) {
      var c = u.cards[k]; if (!c) return '<div class="ofuda empty">' + im('ofuda_empty', 'pp') + '</div>';
      return cardHTML(c.g, c.i, k >= seen ? 'in' : '', tip(function () { return cardTip(u, c.g, c.i, true); })) + '</div>';
    }).join('') + '</div>';
    h += '<div class="hint">' + hint(u, gs) + '</div>';
    h += '<div class="pool">' + GODS.map(function (g) {
      var lock = !!gs[GOD[g].rival] && !u.god, full = u.god || u.cards.length >= 5;
      return '<div class="prow' + (lock ? ' lock' : '') + (full ? ' full' : '') + '" data-god="' + g + '"><div class="pn">' + im('rune_' + g, 'rune') + '<span>' + GOD[g].name + '</span><div class="pr">' + im('icon_soul_hybrid_' + g, 'i26') + '<b>' + S.res[g] + '</b></div></div><div class="pc">' +
        GOD[g].cards.map(function (c, i) {
          var w = why(u, g, i), on = has(u, g, i), poor = !on && !lock && !full && S.res[g] < CARD_COST[i];
          return cardHTML(g, i, 'pk' + (w ? ' off' : '') + (on ? ' used' : '') + (poor ? ' poor' : ''), ' data-act="paste" data-god="' + g + '" data-i="' + i + '"' + tip(function () { return cardTip(u, g, i, false); })) +
            (on ? im('icon_check', 'ck') : '<div class="oc' + (poor ? ' red' : '') + '">' + im('icon_soul_hybrid_' + g) + '<span>' + CARD_COST[i] + '</span></div>') + '</div>';
        }).join('') + '</div>' + (lock ? '<div class="chain">' + im('great_game_ritual_locked_chains') + im('great_game_ritual_locked_chains') + im('great_game_ritual_locked_chains') + '<span>与' + GOD[GOD[g].rival].name + '互斥</span></div>' : '') + '</div>';
    }).join('') + '</div>';
    $('#page-upgrade').innerHTML = h;
    if (anim) playPaste(u);
  }
  function cardTip(u, g, i, on) {
    var w = on ? '' : why(u, g, i);
    return tipBox(GOD[g].cards[i][0], fx(GOD[g].cards[i][1]) + (on ? '' : '<p>消耗：' + im('icon_soul_hybrid_' + g, 'i20') + CARD_COST[i] + '</p>' +
      (w ? '<p class="' + (has(u, g, i) ? 'good' : 'red') + '">' + w + '</p>' : willEvolve(u, g) ? '<p class="gold">蜕变为' + GOD[g].unit + '</p>' : '')), 'auth_' + g + '_icon');
  }
  function hint(u, gs) {
    if (u.god) return '<b class="good">' + u.from + '已蜕变为' + GOD[u.god].unit + '</b>';
    var ks = Object.keys(gs), n = u.cards.length;
    if (!n) return '集齐同一神的五张赐福牌，部队蜕变';
    if (ks.length > 1) return n >= 5 ? '混搭五张，保留全部词条' : '已混搭，还可贴 ' + (5 - n) + ' 张';
    return '再贴 ' + (5 - n) + ' 张' + GOD[ks[0]].name + '赐福牌，蜕变为<b class="gold">' + GOD[ks[0]].unit + '</b>';
  }
  function playPaste(u) {
    var k0 = u.seen, els = $$('#page-upgrade .pane.paper').filter(function (e) { return +e.dataset.card >= k0 && +e.dataset.card < u.cards.length; });
    u.seen = u.cards.length; busy = true;
    els.forEach(function (el) {
      var k = +el.dataset.k;
      setTimeout(function () {
        var c = u.cards[+el.dataset.card], low = document.createElement('div');
        low.className = 'pane under'; low.style.cssText = el.style.cssText; low.style.backgroundImage = 'url(' + IMG['evo_' + c.g] + ')';
        el.parentNode.insertBefore(low, el); burnPane(el, burnKey(k, 0, true), true);
      }, 200 + (k % 16) * 55);
    });
    setTimeout(function () {
      busy = null;
      if (u.god && view === 'upgrade') { var b = $('#page-upgrade .stagebox'); if (b) b.classList.add('open'); rite(u.god, '蜕变', GOD[u.god].unit, 1); }
    }, 200 + 16 * 55 + 1000);
  }

  /* ---------- 仪式横幅：沿用大博弈的神徽 ---------- */
  var riteT;
  function rite(g, a, b, short) {
    var r = $('#rite'); clearTimeout(riteT);
    r.className = ''; r.innerHTML = im('back_star_circle_2', 'ring') + im('emblem_' + g, 'em') + '<div class="rt">' + im('rite_flame') + '<p>' + a + '</p><p class="r2">' + b + '</p></div>';
    void r.offsetWidth; r.className = 'on' + (short ? ' evo' : '');
    riteT = setTimeout(function () { r.className = ''; r.innerHTML = ''; }, 2600);
  }

  /* ---------- 确认框 ---------- */
  function ask(title, body, yes) {
    var d = $('#dialog'); d._yes = yes;
    d.innerHTML = '<div class="veil" data-act="no"></div><div class="dlg"><div class="bk"></div><div class="fr"></div><div class="title"><span>' + title + '</span></div><div class="db">' + body + '</div><div class="ok y" id="yes" data-act="yes">' + im('icon_check') + '</div><div class="ok n" id="no" data-act="no">' + im('icon_cross') + '</div></div>';
    d.className = 'on'; hideTip();
  }
  function closeAsk() { var d = $('#dialog'); d.className = ''; d.innerHTML = ''; }
  function askSac(g) {
    var d = cityOf(S.sel), c = stateOf(S.sel), n = S.held[g], k = nextStep(g), first = !S.paid[d.id], reach = k >= 0 && n + 1 >= STEPS[k];
    ask('献祭' + d.name, '<div class="dg">' + im('emblem_' + g) + '</div><div class="di"><p class="t">献予' + GOD[g].name + '</p>' +
      '<p>花费：' + im('icon_income', 'i20') + cost(g) + '</p>' +
      (first ? '<p>立即获得：' + im('icon_soul_hybrid_' + g, 'i20') + '<em>+' + FIRST + '</em></p>' : '') +
      '<p>每回合：' + im('icon_soul_hybrid_' + g, 'i20') + '<em>+' + TITHE + '</em></p>' +
      '<p>' + GOD[g].name + '献城数：' + n + ' → <em>' + (n + 1) + '</em></p>' +
      (c.god ? '<p class="red">' + GOD[c.god].name + '献城数：' + S.held[c.god] + ' → ' + (S.held[c.god] - 1) + '</p>' : '') +
      (reach ? '<p class="gold">' + im(GOD[g].steps[k][0], 'i26') + GOD[g].steps[k][1] + '</p>' : '') + '</div>',
      function () {
        var r = sacrifice(d.id, g); if (!r) return;
        drawCampaign(); rite(g, d.name + '献予' + GOD[g].name, r.step ? r.step[1] : r.first ? GOD[g].name + '赐福 +' + FIRST : '归属已改');
      });
  }
  function doPaste(g, i) {
    var u = S.units[S.unit], go = function () { u.seen = u.cards.length; if (paste(S.unit, g, i)) { drawHead(); drawUpgrade(true); } };
    if (busy || why(u, g, i)) return;
    if (!willEvolve(u, g)) return go();
    ask('部队蜕变', '<div class="dg cards">' + im('card_' + u.base) + '<i class="arr">' + im('button_skip_active') + '</i>' + im('card_' + g) + '</div><div class="di"><p class="t">' + UNIT_NAMES[u.base] + '蜕变为' + GOD[g].unit + '</p><p>消耗：' + im('icon_soul_hybrid_' + g, 'i20') + CARD_COST[i] + '</p><p>五张赐福牌的词条全部保留</p><p class="gold">蜕变后无法复原</p></div>', go);
  }

  /* ---------- 切换 ---------- */
  function show(v, instant) {
    view = v; busy = null; hideTip(); closeAsk(); clearTimeout(riteT); $('#rite').className = ''; $('#rite').innerHTML = '';
    stage.className = 'v-' + v;
    if (v === 'campaign') { drawCampaign(); return; }
    drawHead();
    if (v === 'tenka') { drawTenka(); if (instant) { GODS.forEach(function (g) { S.seen[g] = S.held[g]; }); drawTenka(); } else burnNew(); }
    else drawUpgrade();
  }
  function go(v) { if (location.hash !== '#' + v) location.hash = v; else show(v); }
  function route() { var h = location.hash.slice(1); show(h === 'tenka' || h === 'upgrade' ? h : 'campaign'); }

  /* ---------- 提示框 ---------- */
  var tipEl = $('#tip'), mouse = [0, 0];
  function scale() { return Math.min(innerWidth / 1920, innerHeight / 1080); }
  function hideTip() { tipEl.className = ''; }
  function placeTip() {
    var k = scale(), r = stage.getBoundingClientRect(), x = (mouse[0] - r.left) / k + 22, y = (mouse[1] - r.top) / k + 18, w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    if (x + w > 1900) x = x - w - 40; if (y + h > 1060) y = Math.max(20, 1060 - h);
    tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
  }
  document.addEventListener('mousemove', function (e) { mouse = [e.clientX, e.clientY]; if (tipEl.className) placeTip(); });
  document.addEventListener('mouseover', function (e) {
    var t = e.target.closest && e.target.closest('[data-tip]');
    if (!t || !tips[t.dataset.tip]) return hideTip();
    tipEl.innerHTML = tips[t.dataset.tip](); tipEl.className = 'on'; mouse = [e.clientX, e.clientY]; placeTip();
  });

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return; var a = t.dataset.act;
    if (a === 'city') { S.sel = t.dataset.id; drawCampaign(); }
    else if (a === 'sac') { if (!t.classList.contains('off')) askSac(t.dataset.god); }
    else if (a === 'open-tenka' || a === 'tab-tenka') go('tenka');
    else if (a === 'tab-upgrade') go('upgrade');
    else if (a === 'close') go('campaign');
    else if (a === 'end') { endTurn(); drawCampaign(); }
    else if (a === 'reset') { S = fresh(); tips = {}; drawCampaign(); }
    else if (a === 'unit') { if (!busy) { S.unit = +t.dataset.i; drawUpgrade(); } }
    else if (a === 'paste') doPaste(t.dataset.god, +t.dataset.i);
    else if (a === 'yes') { var f = $('#dialog')._yes; closeAsk(); f(); }
    else if (a === 'no') closeAsk();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if ($('#dialog').className) closeAsk(); else if (view !== 'campaign') go('campaign'); } });
  function fit() { var k = scale(); stage.style.transform = 'translate(' + (innerWidth - 1920 * k) / 2 + 'px,' + (innerHeight - 1080 * k) / 2 + 'px) scale(' + k + ')'; }
  addEventListener('resize', fit); addEventListener('hashchange', route);

  /* 测试与截图用 */
  window.KZ = {
    get state() { return S; },
    late: function () {
      var t = { khorne: 31, tzeentch: 18, nurgle: 24, slaanesh: 12 }, k = S.nameNext;
      GODS.forEach(function (g) { while (S.held[g] < t[g]) { S.held[g]++; S.names[g].push(NAMES[k++ % NAMES.length]); } S.got[g] = STEPS.filter(function (s) { return S.held[g] >= s; }).length; S.res[g] = 20 + S.held[g] * 7; });
      S.level = levelOf(lowest()); S.turn = 138; S.gold = 41260; S.nameNext = k; show(view, true);
    }
  };
  S = fresh(); fit(); route();
})();
