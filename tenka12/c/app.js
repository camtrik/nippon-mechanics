(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var stage = $('#stage'), tipBox = $('#tip'), modal = $('#modal');
  var LATE = /(^|[?&])late\b/.test(location.search);
  var S, tips = [], scale = 1, offX = 0, offY = 0;

  /* ---------- 状态 ---------- */
  function fresh() {
    var s = {
      turn: 12, gold: 8200, sel: 'kemri', page: 'campaign', unit: 2,
      cities: CITIES.map(function (c) { return Object.assign({}, c); }),
      far: { kho: FAR.kho.slice(), tze: FAR.tze.slice(), nur: [], sla: [] }, farN: null,
      res: { kho: 25, tze: 15, nur: 0, sla: 20 },
      claimed: { kho: 0, tze: 0, nur: 0, sla: 0 }, seen: {}, log: [],
      units: UNITS.map(function (u) { return { name: u.name, img: u.img, lord: !!u.lord, b: (u.b || []).map(function (x) { return x.slice(); }), evo: null }; })
    };
    if (LATE) {
      s.turn = 96; s.gold = 41300;
      s.farN = { kho: 38, tze: 21, nur: 14, sla: 26 };
      GODS.forEach(function (g, i) { s.far[g] = FAR_LATE.filter(function (n, k) { return k % 4 === i || k > 9 - i; }); });
      s.res = { kho: 210, tze: 145, nur: 95, sla: 160 };
      s.claimed = { kho: 5, tze: 4, nur: 3, sla: 4 };
    }
    return s;
  }
  function count(g) {
    return (S.farN ? S.farN[g] : S.far[g].length) + S.cities.filter(function (c) { return c.god === g; }).length;
  }
  function stepOf(n) { var k = 0; while (k < 5 && n >= STEPS[k]) k++; return k; }
  function income(g) { return count(g) * PER_CITY; }
  function goldIncome() { return S.cities.reduce(function (a, c) { return a + (c.own ? c.income : 0); }, LATE ? 7600 : 0); }
  function city(id) { return S.cities.filter(function (c) { return c.id === id; })[0]; }
  function cost(g) { return sacrificeCost(count(g)); }
  function rivalOf(u) { var r = {}; u.b.forEach(function (x) { r[RIVAL[x[0]]] = x[0]; }); return r; }
  function pure(u) { return u.b.length && u.b.every(function (x) { return x[0] === u.b[0][0]; }) ? u.b[0][0] : null; }
  function has(u, g, i) { return u.b.some(function (x) { return x[0] === g && x[1] === i; }); }

  function sacrifice(id, g) {
    var c = city(id);
    if (!c || !c.own || c.god === g || S.gold < cost(g)) return false;
    S.gold -= cost(g);
    var first = !c.done;
    c.god = g; c.done = true;
    if (first) S.res[g] += FIRST_GIFT;
    S.log.unshift([GOD[g].icon, c.name, '献给' + GOD[g].name]);
    var k = stepOf(count(g));
    while (S.claimed[g] < k) {
      S.claimed[g]++;
      if (S.claimed[g] === 1) S.units.push({ name: GOD[g].unit.name, img: GOD[g].unit.img, lord: false, b: GOD[g].bless.map(function (x, i) { return [g, i]; }), evo: g });
      queueReward(g, S.claimed[g]);
    }
    return true;
  }
  function endTurn() {
    S.turn++; S.gold += goldIncome();
    GODS.forEach(function (g) { S.res[g] += income(g); });
    S.log.unshift(['img/icon_turns_counter.png', '第' + S.turn + '回合', '赐福入账']);
  }
  function why(u, g, i) {
    if (u.lord) return '领主与英雄不能贴赐福牌';
    if (u.evo) return '已经蜕变，不能再贴赐福牌';
    if (has(u, g, i)) return '已贴在这支部队上';
    var r = rivalOf(u)[g];
    if (r) return '与' + GOD[r].name + '赐福互斥';
    if (u.b.length >= 5) return '五重已满';
    if (S.res[g] < GOD[g].bless[i][1]) return GOD[g].res + '不足';
    return '';
  }
  function paste(ui, g, i) {
    var u = S.units[ui];
    if (!u || why(u, g, i)) return false;
    S.res[g] -= GOD[g].bless[i][1];
    u.b.push([g, i]);
    u.fresh = true;
    if (u.b.length === 5 && pure(u)) { u.from = { name: u.name, img: u.img }; u.evo = g; u.name = GOD[g].unit.name; u.img = GOD[g].unit.img; return 'evolve'; }
    return true;
  }

  /* ---------- 小工具 ---------- */
  function img(src, cls, style) { return '<img src="' + src + '"' + (cls ? ' class="' + cls + '"' : '') + (style ? ' style="' + style + '"' : '') + ' alt="">'; }
  function at(x, y, w, h) { return 'left:' + x + 'px;top:' + y + 'px;' + (w ? 'width:' + w + 'px;' : '') + (h ? 'height:' + h + 'px;' : ''); }
  function tip(html) { tips.push(html); return ' data-tip="' + (tips.length - 1) + '"'; }
  function num(n) { return String(n); }
  function goldTxt(n, ok) { return '<span class="' + (ok ? '' : 'red') + '">' + num(n) + '</span>'; }
  var SEP = '<div class="sep"></div>';

  function cityListTip(g) {
    var names = S.cities.filter(function (c) { return c.god === g; }).map(function (c) { return c.name; }).concat(S.far[g]), n = count(g), show = names.slice(0, 10);
    return '<h4 class="' + g + '">' + GOD[g].name + '祭城：' + n + '</h4>' + SEP +
      (n ? '<div>' + show.join('、') + '</div>' + (n > show.length ? '<div class="dim">以及另外 ' + (n - show.length) + ' 座城</div>' : '') : '<div class="dim">还没有城市献给' + GOD[g].name + '</div>') +
      '<div class="row" style="margin-top:4px">' + img(GOD[g].resIcon) + '<span>每回合 <span class="green">+' + income(g) + '</span></span></div>';
  }
  function perkTip(g) {
    return '<h4 class="' + g + '">' + GOD[g].name + '</h4>' + SEP + GOD[g].perk.map(function (p) { return '<div class="row">' + img(p[0]) + '<span class="green">' + p[1] + '：+' + count(g) + '%</span></div>'; }).join('') +
      '<div class="dim">（全派系部队）每座祭城 +1%</div>';
  }
  function mileTip(g, k) {
    var m = GOD[g].miles[k], ok = S.claimed[g] > k;
    return '<h4>' + GOD[g].name + '塔' + TIER[k] + '</h4>' + SEP + '<div class="' + (ok ? 'green' : '') + '">' + m[1] + '</div><div class="dim">' + m[2] + '</div>' +
      (ok ? '<div class="green">已获得</div>' : '<div class="red">需要 ' + STEPS[k] + ' 座' + GOD[g].name + '祭城（现有 ' + count(g) + '）</div>');
  }

  /* ---------- 四神计数：顶栏 ---------- */
  function counter(g) {
    return '<div class="cnt" data-count="' + g + '"' + tip(cityListTip(g) + SEP + GOD[g].perk.map(function (p) { return '<div class="row">' + img(p[0]) + '<span class="green">' + p[1] + '：+' + count(g) + '%</span></div>'; }).join('')) + '>' +
      img(GOD[g].discBack, 'abs', 'left:0;top:0') + img(GOD[g].disc, 'abs', 'left:2px;top:19px') + '<div class="n" style="left:2px;top:19px">' + count(g) + '</div></div>';
  }

  /* ---------- 战役 ---------- */
  function renderCampaign() {
    var h = img('img/map.webp', 'abs', 'left:0;top:0;width:1920px;height:1080px');
    S.cities.forEach(function (c) {
      if (c.god) h += img(GOD[c.god].glow, 'abs altar', at(c.cx - 150, c.cy - 90, 300, 220) + 'opacity:.75') + img(GOD[c.god].flame, 'abs altar fl', at(c.cx - 48, c.cy - 118, 96, 128));
    });
    S.cities.forEach(function (c) {
      h += '<div class="label' + (c.own ? '' : ' foe') + (S.sel === c.id ? ' sel' : '') + '" style="' + at(c.x, c.y) + '" data-act="city" data-id="' + c.id + '"' +
        tip('<h4>' + c.name + '</h4>' + SEP + '<div>行省：' + c.prov + '</div>' + (c.own ? (c.god ? '<div class="row">' + img(GOD[c.god].resIcon) + '<span class="' + c.god + '">已献给' + GOD[c.god].name + '</span></div>' : '<div class="dim">尚未献祭</div>') : '<div class="red">纳迦什</div>')) + '>' +
        '<div class="shield">' + img(c.cap ? 'img/city_schem_frame_major.png' : 'img/city_schem_frame_minor.png', 'abs', 'left:0;top:0') + img(c.own ? 'img/mon_kuze.png' : 'img/mon_foe.png', 'mon') + '</div>' +
        '<div class="scroll"><span>' + c.name + '</span></div>' + (c.god ? img(GOD[c.god].icon, 'god', 'width:44px;height:44px') : '') + '</div>';
    });
    h += img('img/name_plate.png', 'abs', 'left:724px;top:458px;width:176px;height:30px') + '<div class="abs c green" style="left:712px;top:461px;width:200px;font-size:17px">久世景隆</div>';
    h += topLeft() + topBar() + topRight() + leftPanel() + provincePanel() + endDial();
    $('#campaign').innerHTML = h;
  }
  function topLeft() {
    var ic = ['img/icon_menu.png', 'img/icon_question_mark.png', 'img/icon_camera_settings.png', 'img/icon_events.png', 'img/icon_objectives.png'];
    return '<div class="abs" style="left:0;top:0;width:330px;height:46px;background:url(img/bar_top_left.png)"></div>' + img('img/bar_corner.png', 'abs', 'left:318px;top:0') +
      '<div class="abs row" style="left:12px;top:3px">' + [0, 1, 2, 3].map(function (i) { return '<div class="btn small" style="margin-right:6px">' + img(ic[i], '', 'width:38px;height:38px') + '</div>'; }).join('') +
      '<div class="btn small" data-act="reset"' + tip('<h4>重新开始</h4><div class="dim">回到献祭之前</div>') + '>' + img('img/icon_reset.png', '', 'width:30px;height:30px') + '</div></div>';
  }
  function topBar() {
    return '<div id="topbar" class="abs" style="left:598px;top:0;width:724px;height:44px;border:0 solid transparent;border-width:0 40px;border-image:url(img/bar_center.png) 0 40 fill / 0 40px repeat"></div>' +
      '<div id="topbar" class="abs row" style="left:650px;top:0;height:46px">' +
      '<div class="row" style="width:232px;font-size:19px"' + tip('<h4>国库</h4>' + SEP + '<div class="row">' + img('img/icon_income_plus.png') + '<span class="green">每回合 +' + goldIncome() + '</span></div>') + '>' + img('img/icon_treasury.png', '', 'width:30px;height:30px') + '<span id="gold">' + S.gold + '</span><span style="margin-left:6px">(</span>' + img('img/icon_income_plus.png', '', 'width:24px;height:24px') + '<span class="green">+' + goldIncome() + '</span><span>)</span></div>' +
      GODS.map(function (g, i) { return '<div class="abs" style="left:' + (238 + i * 98) + 'px;top:-16px">' + counter(g) + '</div>' + (i ? '<div class="abs colon" style="left:' + (222 + i * 98) + 'px;top:-1px">:</div>' : ''); }).join('') + '</div>';
  }
  function topRight() {
    var h = '<div class="abs" style="left:1631px;top:0;width:289px;height:60px;background:url(img/bar_right.png)"></div>';
    h += '<div class="abs row" style="left:1716px;top:2px">' + ['img/icon_province_view.png', 'img/icon_recruit.png', 'img/icon_tech.png', 'img/icon_diplomacy.png'].map(function (s) { return '<div class="btn sq" style="margin-right:6px">' + img(s, '', 'width:38px;height:38px') + '</div>'; }).join('') + '</div>';
    h += '<div class="abs tile" style="left:1652px;top:50px;width:268px;height:204px"></div>' + img('img/minimap.webp', 'abs', 'left:1658px;top:54px;width:258px;height:192px') + '<div class="abs frame" style="left:1646px;top:42px;width:280px;height:216px"></div>';
    var n = Math.min(5, S.log.length + 2), ev = S.log.concat([[GOD.sla.icon, '巴格', '献给色孽'], ['img/icon_objectives.png', '任务发布', '天下布武']]).slice(0, n);
    h += '<div class="abs tile" style="left:1652px;top:262px;width:268px;height:' + (58 + n * 62) + 'px"></div>' +
      '<div class="abs c" style="left:1652px;top:272px;width:262px;color:#cf7a24;font-size:20px">事件信息</div><div class="abs" style="left:1664px;top:302px;width:242px">' + ev.map(function (e) { return '<div class="evrow">' + img(e[0]) + '<div>' + e[1] + '<br>' + e[2] + '</div></div>'; }).join('') + '</div>' +
      '<div class="abs frame" style="left:1646px;top:254px;width:280px;height:' + (74 + n * 62) + 'px"></div>';
    return h;
  }
  function leftPanel() {
    var c = city(S.sel), H = 590, top = 1080 - H;
    var h = '<div class="abs" id="side" style="left:0;top:' + top + 'px;width:318px;height:' + (H + 20) + 'px"><div class="abs tile" style="left:0;top:6px;width:310px;height:' + H + 'px"></div>';
    /* 献祭 */
    h += '<div class="abs sect" style="left:12px;top:40px;width:288px;height:262px"><div class="secthead">献祭</div></div>';
    h += '<div class="abs c" style="left:12px;top:60px;width:288px;font-size:20px">' + c.name + '</div>';
    h += '<div class="abs row nw" id="cityState" style="left:12px;top:88px;width:288px;justify-content:center">' + (c.god ? '<span class="' + c.god + '">已献给' + GOD[c.god].name + '</span><span style="margin:0 2px 0 10px">' + '</span>' + img(GOD[c.god].resIcon) + '<span class="green">+' + PER_CITY + '</span>' : '<span class="dim">尚未献祭</span>') + '</div>';
    GODS.forEach(function (g, i) {
      var x = 18 + i * 70, mine = c.god === g, ok = S.gold >= cost(g);
      var t = '<h4 class="' + g + '">' + (mine ? '已献给' + GOD[g].name : (c.god ? '改献给' : '献给') + GOD[g].name) + '</h4>' + SEP +
        (mine ? '' : (c.done ? '<div class="dim">此城已领过首次献祭的赐福</div>' : '<div class="row">' + img(GOD[g].resIcon) + '<span class="green">立即获得' + GOD[g].res + '：+' + FIRST_GIFT + '</span></div>')) +
        '<div class="row">' + img(GOD[g].resIcon) + '<span class="green">每回合' + GOD[g].res + '：+' + PER_CITY + '</span></div>' +
        GOD[g].perk.map(function (p) { return '<div class="row">' + img(p[0]) + '<span class="green">' + p[1] + '：+1%</span></div>'; }).join('') + '<div class="dim">（全派系部队）</div>' +
        (mine || ok ? '' : '<div class="red">金币不足</div>');
      h += '<div class="btn med' + (mine ? ' sel' : ok ? '' : ' off') + '" id="sac-' + g + '" data-act="sac" data-god="' + g + '" style="position:absolute;' + at(x + 5, 122) + '"' + tip(t) + '>' + img(GOD[g].rune, '', 'width:46px;height:46px') + '</div>' +
        '<div class="abs pill" style="' + at(x - 1, 176, 69, 30) + 'font-size:17px">' + (mine ? img('img/icon_check_green.png', '', 'width:20px;height:18px') : img('img/icon_income.png', '', 'width:20px;height:20px;margin:0 2px 0 -4px') + goldTxt(cost(g), ok)) + '</div>';
    });
    h += '<div class="btn text" id="openPanel" data-act="open" style="position:absolute;left:36px;top:222px;width:240px"' + tip('<h4>天下布武</h4><div class="dim">查看四神献城数、里程碑与兵种升级</div>') + '><span>天下布武</span></div>';
    /* 收入 */
    h += '<div class="abs sect" style="left:12px;top:332px;width:288px;height:62px"><div class="secthead">收入</div></div><div class="abs row" style="left:34px;top:354px">' + img('img/icon_income_plus.png') + '<span>' + c.income + '</span></div>';
    h += '<div class="abs sect" style="left:12px;top:424px;width:288px;height:60px"><div class="secthead">掌控力</div></div><div class="abs row" style="left:34px;top:444px">' + img('img/icon_public_order_neutral.png') + '<div style="position:relative;width:170px;height:30px;margin:0 6px">' + img('img/province_control_bar.png', 'abs', 'left:0;top:4px;width:170px;height:22px') + img('img/province_control_bar_tracker.png', 'abs', 'left:88px;top:0;height:30px') + '</div>' + img('img/icon_public_order_arrow_up.png') + '<span>2</span></div>';
    var cor = ['img/icon_corruption_vmp.png', 'img/icon_corruption_skv.png', 'img/icon_corruption_kho.png', 'img/icon_corruption_nur.png', 'img/icon_corruption_sla.png', 'img/icon_corruption_tze.png', 'img/icon_corruption_chs.png'];
    h += '<div class="abs sect" style="left:12px;top:514px;width:288px;height:72px"><div class="secthead">腐蚀</div></div><div class="abs row" style="left:24px;top:532px">' + cor.map(function (s, i) { var v = { 2: 'kho', 3: 'nur', 4: 'sla', 5: 'tze' }[i], n = v && c.god === v ? 12 : 0; return '<div class="c" style="width:38px;line-height:22px;font-size:17px;' + (n ? '' : 'opacity:.42') + '">' + img(s, '', 'margin:0 auto') + n + '</div>'; }).join('') + '</div>';
    return h + '<div class="abs frame" style="left:-8px;top:0;width:326px;height:' + (H + 24) + 'px"></div></div>';
  }
  function provincePanel() {
    var c = city(S.sel), x = 620, y = 800, w = 680;
    var b = ['img/bld_1.png', 'img/bld_2.png', 'img/bld_3.png', 'img/bld_4.png', 'img/bld_5.png'];
    var h = '<div class="abs tile" style="' + at(x, y + 8, w, 232) + '"></div><div class="abs" style="' + at(x + 4, y + 10, w - 8, 90) + 'background:url(img/tile_smoke.png);opacity:.55"></div><div class="abs frame" style="' + at(x - 6, y, w + 12, 244) + '"></div>';
    h += '<div class="abs c" style="' + at(x + w / 2 - 183, y - 20, 366, 60) + 'background:url(img/button_cycle_active.png);font-size:22px;line-height:52px">' + c.prov + '</div>' + img('img/button_cycle_arrow_active.png', 'abs', at(x + w / 2 - 232, y - 16)) + img('img/button_cycle_arrow_active.png', 'abs', at(x + w / 2 + 183, y - 16) + 'transform:scaleX(-1)');
    h += img('img/title_small.png', 'abs', at(x + w / 2 - 272, y + 44)) + '<div class="abs c" style="' + at(x, y + 57, w) + 'font-size:19px">' + c.name + '</div>';
    for (var i = 0; i < 6; i++) {
      var bx = x + 84 + i * 88, by = y + 112;
      h += i < (c.cap ? 5 : 3) ? img('img/building_frame.png', 'abs', at(bx, by)) + img(b[(i + (c.cap ? 0 : 1)) % 5], 'abs', at(bx + 5, by + 5, 64, 64)) + img('img/building_frame_plain.png', 'abs', at(bx, by)) : img('img/building_frame_plain.png', 'abs', at(bx, by) + 'opacity:.3');
    }
    h += img('img/bar_bottom.png', 'abs', at(x + w / 2 - 233, 1015)) + '<div class="abs row" style="' + at(x + w / 2 - 130, 1030) + '">' + ['img/icon_province_view.png', 'img/icon_recruit.png', 'img/icon_building_browser.png', 'img/icon_diplomacy.png', 'img/icon_objectives.png'].map(function (s, i) { return '<div class="btn sq' + (i ? '' : ' sel') + '" style="margin-right:15px">' + img(s, '', 'width:38px;height:38px') + '</div>'; }).join('') + '</div>';
    return h;
  }
  function endDial() {
    var x = 1672, y = 828, h = img('img/end_turn_dial.png', 'abs', at(x, y));
    var pos = [[-44, 146, 'img/icon_objectives.png'], [-52, 86, 'img/icon_diplomacy.png'], [-28, 30, 'img/icon_tech.png'], [24, -8, 'img/icon_recruit.png']];
    pos.forEach(function (p) { h += img('img/round_frame.png', 'abs', at(x + p[0], y + p[1])) + '<div class="btn hud" style="position:absolute;' + at(x + p[0] + 3, y + p[1] + 3) + '">' + img(p[2]) + '</div>'; });
    h += img('img/round_frame.png', 'abs', at(x + 88, y - 22)) + '<div class="btn hud" id="hudOpen" data-act="open" style="position:absolute;' + at(x + 91, y - 19) + '"' + tip('<h4>天下布武</h4><div class="dim">四神献城与兵种升级</div>') + '>' + img('img/icon_pagoda.png', '', 'width:44px;height:44px') + '</div>';
    h += '<div class="btn xl" id="endTurn" data-act="end" style="position:absolute;' + at(x + 76, y + 69) + '"' + tip('<h4>结束回合</h4>' + SEP + GODS.map(function (g) { return '<div class="row">' + img(GOD[g].resIcon) + '<span class="green">' + GOD[g].res + '：+' + income(g) + '</span></div>'; }).join('') + '<div class="row">' + img('img/icon_income_plus.png') + '<span class="green">金币：+' + goldIncome() + '</span></div>') + '>' + img('img/icon_end_turn.png') + '</div>';
    h += img('img/end_turn_dial_skip_frame.png', 'abs', at(x + 178, y + 78)) + img('img/button_skip_active.png', 'abs', at(x + 180, y + 78));
    h += '<div class="abs row pill" style="' + at(x + 172, y + 168, 72, 32) + 'font-size:19px">' + img('img/icon_turns_counter.png', '', 'height:28px') + '<span id="turn">' + S.turn + '</span></div>';
    return h;
  }

  /* ---------- 大界面 ---------- */
  function renderHead() {
    var h = '<div class="abs frame" style="left:8px;top:8px;width:1904px;height:1064px"></div>';
    h += img('img/title_plate.png', 'abs', 'left:576px;top:22px') + '<div class="abs c" style="left:576px;top:36px;width:769px;font-size:27px">灭法魔王</div>';
    h += '<div class="btn tab' + (S.page === 'tenka' ? ' sel' : '') + '" id="tabTenka" data-act="page" data-page="tenka" style="position:absolute;left:600px;top:98px"><span>天下布武</span></div>';
    h += '<div class="btn tab' + (S.page === 'upgrade' ? ' sel' : '') + '" id="tabUpgrade" data-act="page" data-page="upgrade" style="position:absolute;left:966px;top:98px"><span>兵种升级</span></div>';
    [['kho', 60], ['tze', 320], ['nur', 1370], ['sla', 1630]].forEach(function (p) {
      var g = p[0];
      h += '<div class="res" id="res-' + g + '" style="left:' + p[1] + 'px"' + tip('<h4 class="' + g + '">' + GOD[g].res + '</h4>' + SEP + '<div class="green">每回合 +' + income(g) + '</div><div class="dim">来自 ' + count(g) + ' 座祭城</div>') + '>' + img(GOD[g].resIcon, '', 'width:30px;height:30px') + '<span class="v">' + S.res[g] + '</span><span class="green" style="margin-left:6px">(+' + income(g) + ')</span></div>';
    });
    h += '<div class="btn large" id="closePanel" data-act="close" style="position:absolute;left:928px;top:1000px"' + tip('<h4>返回战役</h4>') + '>' + img('img/icon_check.png') + '</div>';
    h += '<div class="btn small" style="position:absolute;left:1858px;top:26px"' + tip('<h4>天下布武</h4>' + SEP + '<div>每献一座城，那位神的塔上就多一盏灯。</div><div>点满一重，这一重的赏赐立刻到手。</div><div class="dim">祭城数不会被消耗，城市仍归你统治。</div>') + '>' + img('img/icon_question_mark.png') + '</div>';
    $('#panelHead').innerHTML = h;
  }
  function renderTenka(animate) {
    var h = img('img/bg_tenka.webp', 'abs', 'left:0;top:0;width:1920px;height:1080px');
    var X = [245, 705, 1165, 1625], BASE = 832, rowY = [0, 1, 2, 3, 4].map(function (t) { return Math.round(GODS.reduce(function (a, g) { return a + TOWER[g][t].eave; }, 0) / 4); });
    GODS.forEach(function (g, i) {
      var n = count(g), k = stepOf(n), T = TOWER[g], from = animate && S.seen[g] != null ? S.seen[g] : n, x = X[i] - 20;
      var clip = k ? T[k - 1].top : 620;
      h += '<div class="tower" id="tower-' + g + '" data-tier="' + k + '"' + tip(cityListTip(g)) + ' style="' + at(x - 165, BASE - 620) + '">';
      if (k) h += img(GOD[g].glow, 'glow', 'opacity:' + (0.28 + 0.12 * k));
      h += img(GOD[g].towerOff, 'off') + img(GOD[g].towerOn, 'on', 'clip-path:inset(' + (animate && stepOf(from) < k ? (stepOf(from) ? T[stepOf(from) - 1].top : 620) : clip) + 'px 0 0 0)" data-clip="' + clip);
      if (k === 5) h += img(GOD[g].flame, 'crown');
      for (var t = 0; t < 5; t++) {
        var lo = t ? STEPS[t - 1] : 0, cap = STEPS[t] - lo, size = cap > 8 ? 20 : cap > 5 ? 22 : 26;
        for (var m = 0; m < cap; m++) {
          var lit = lo + m < n, u = cap > 1 ? m / (cap - 1) * 2 - 1 : 0, isNew = lit && lo + m >= from;
          h += '<div class="lamp' + (isNew ? ' new' : '') + '" data-lit="' + (lit ? 1 : 0) + '" style="left:' + (165 + u * T[t].w / 2).toFixed(1) + 'px;top:' + (T[t].eave - 4 * u * u).toFixed(1) + 'px;transform:scale(' + size / 26 + ');' + (isNew ? 'animation-delay:' + (lo + m - from) * 0.25 + 's' : '') + '">' + (lit ? img(GOD[g].lantern, 'lit') : img('img/lantern_dark.webp')) + '</div>';
        }
      }
      h += '</div>';
      /* 里程碑 */
      for (t = 0; t < 5; t++) {
        var my = BASE - 620 + rowY[t] - 10, ok = S.claimed[g] > t, rec = GOD[g].miles[t][0] === 'recruit';
        h += '<div class="mile' + (ok ? '' : ' off') + (t === k ? ' next' : '') + '" id="mile-' + g + '-' + (t + 1) + '" style="' + at(x + 160, my) + '"' + tip(mileTip(g, t)) + '>' + img('img/pill_arrow_l.png', 'abs', 'left:0;top:9px;width:73px;height:39px') + img('img/ring_dark.png', 'ring') + img(rec ? GOD[g].unit.face : GOD[g].miles[t][0], rec || t === 1 || t === 4 ? 'ic big' : 'ic') + '<div class="num abs c" style="line-height:28px">' + STEPS[t] + '</div></div>';
      }
    });
    h += '<div class="beam"></div><div class="abs" style="left:32px;top:882px;width:1856px;height:164px;background:url(img/tile_dark.png);opacity:.86"></div>';
    GODS.forEach(function (g, i) {
      var n = count(g), k = stepOf(n), x = 60 + i * 460;
      h += '<div class="ratio" data-ratio="' + g + '" style="left:' + x + 'px;width:400px;justify-content:center"' + tip(cityListTip(g)) + '>' + img(GOD[g].icon, '', 'width:52px;height:52px') + '<span class="nm">' + GOD[g].name + '</span><span class="n">' + n + '</span></div>';
      if (i < 3) h += '<div class="abs c" style="left:' + (x + 415) + 'px;top:820px;width:30px;font-size:40px;line-height:60px;color:#e8d8a8">:</div>';
      h += '<div class="facts" style="left:' + (x + 46) + 'px"' + tip(perkTip(g)) + '>' + GOD[g].perk.map(function (p) { return '<div class="row">' + img(p[0]) + '<span class="' + (n ? 'green' : 'grey') + '">' + p[1] + '：+' + n + '%</span></div>'; }).join('') +
        '<div class="row next" data-next="' + g + '">' + (k < 5 ? '<span class="amber">再献 ' + (STEPS[k] - n) + ' 城</span><span style="margin-left:12px">' + GOD[g].miles[k][1] + '</span>' : '<span class="amber">五重塔全明</span>') + '</div></div>';
      if (i < 3) h += img('img/vsep.png', 'abs', at(x + 428, 896, 4, 100));
    });
    $('#tenka').innerHTML = h;
    if (animate) setTimeout(function () { document.querySelectorAll('.tower .on').forEach(function (e) { e.style.clipPath = 'inset(' + e.dataset.clip + 'px 0 0 0)'; }); }, 700);
    GODS.forEach(function (g) { S.seen[g] = count(g); });
  }
  function renderUpgrade() {
    var u = S.units[S.unit], rv = rivalOf(u), p = pure(u), h = img('img/bg_upgrade.webp', 'abs', 'left:0;top:0;width:1920px;height:1080px');
    /* 四神牌架：宿敌左右相对 */
    [['kho', 50, 190], ['tze', 50, 496], ['sla', 1270, 190], ['nur', 1270, 496]].forEach(function (q) {
      var g = q[0], lock = !!rv[g] && !u.evo && !u.lord;
      h += '<div class="godrow' + (lock ? ' locked' : '') + '" id="god-' + g + '" style="' + at(q[1], q[2]) + '"><div class="strip">' + img(GOD[g].banner, 'bg') + '<span>' + GOD[g].name + '</span>' + (lock ? '<span class="r red">' + '与' + GOD[rv[g]].name + '互斥</span>' : '') + '</div>';
      GOD[g].bless.forEach(function (b, i) {
        var w = why(u, g, i), used = has(u, g, i), rich = S.res[g] >= b[1];
        h += '<div class="bless' + (used ? ' used' : w ? '' : ' can') + '" id="bless-' + g + '-' + (i + 1) + '" data-act="bless" data-god="' + g + '" data-i="' + i + '" style="left:' + (2 + i * 120) + 'px"' +
          tip('<h4 class="' + g + '">' + b[0] + '</h4>' + SEP + '<div class="row">' + img(b[2]) + '<span class="green">' + b[3] + '</span></div>' + (w ? '<div class="red">' + w + '</div>' : '')) + '>' +
          img(GOD[g].ofuda, 'paper') + img(GIFT[g][i], 'gift') + '<div class="nm">' + b[0] + '</div>' + (used ? img('img/icon_check_green.png', 'done') : '') +
          '<div class="cost pill">' + img(GOD[g].resIcon) + goldTxt(b[1], rich) + '</div></div>';
      });
      if (lock) h += img('img/chains.png', 'chains', at(210, 32, 181, 226)) + img('img/chain_lock.png', 'chains', at(258, 96, 84, 102));
      h += '</div>';
    });
    /* 正中：兵牌与五重 */
    var cx = 690;
    var aura = u.evo || (u.b.length && GODS.filter(function (g) { return u.b.some(function (b) { return b[0] === g; }); })) || [];
    [].concat(aura).forEach(function (g, i, all) { h += img(GOD[g].glow, 'abs aura', at(cx - 130 + (all.length > 1 ? i * 260 - 60 : 70), 200, 640, 520) + 'opacity:' + (0.12 + 0.07 * u.b.length)); });
    h += img('img/panel_subtitle.png', 'abs', at(cx + 110, 186)) + '<div class="abs c" id="unitName" style="' + at(cx + 110, 198, 320) + 'font-size:21px">' + u.name.replace(/『.*』/, '') + '</div>';
    h += '<div class="abs" id="bigCard" style="' + at(cx + 14, 250, 180, 390) + '">' + img(u.evo ? GOD[u.evo].unit.big : u.img, 'abs', at(0, 0, 180, 390)) + '<div class="abs" style="left:-5px;top:-5px;width:190px;height:400px;border:8px solid transparent;border-image:url(img/unit_card_frame_plain.png) 6 / 8px stretch"></div></div>';
    for (var k = 0; k < 5; k++) {
      var b = u.b[k], y = 572 - k * 80;
      h += '<div class="slotrow' + (b && u.fresh && k === u.b.length - 1 ? ' new' : '') + '" data-slot="' + (k + 1) + '" style="' + at(cx + 222, y) + '"' + (b ? tip('<h4 class="' + b[0] + '">' + GOD[b[0]].bless[b[1]][0] + '</h4>' + SEP + '<div class="row">' + img(GOD[b[0]].bless[b[1]][2]) + '<span class="green">' + GOD[b[0]].bless[b[1]][3] + '</span></div>') : '') + '>' +
        '<div class="ic">' + (b ? img(GIFT[b[0]][b[1]], 'g') : img(p && !u.lord ? GOD[p].slot : 'img/slot_und.png')) + '</div><div class="tx">' + (b ? '<div class="' + b[0] + '">' + GOD[b[0]].bless[b[1]][0] + '</div><div class="row">' + img(GOD[b[0]].bless[b[1]][2]) + '<span class="green" style="font-size:18px">' + GOD[b[0]].bless[b[1]][3] + '</span></div>' : '<div class="grey" style="line-height:50px">' + (u.lord ? '' : TIER[k]) + '</div>') + '</div></div>';
    }
    h += renderFate(u, p, cx);
    /* 军队 */
    var n = S.units.length, x0 = 960 - n * 32;
    h += '<div class="abs" style="left:32px;top:832px;width:1856px;height:216px;background:url(img/tile_dark.png);opacity:.8"></div>';
    h += '<div class="beam" style="top:800px"></div><div class="abs c" style="left:560px;top:814px;width:800px;font-size:21px">久世景隆的军队</div>';
    S.units.forEach(function (v, i) {
      h += '<div class="ucard' + (v.lord ? '' : ' can') + '" id="unit-' + i + '" data-act="unit" data-i="' + i + '" style="' + at(x0 + i * 64 + 2, 862) + '"' + tip('<h4>' + v.name + '</h4>' + (v.lord ? '<div class="dim">领主与英雄不能贴赐福牌</div>' : v.b.length ? SEP + v.b.map(function (b) { var q = GOD[b[0]].bless[b[1]]; return '<div class="row">' + img(q[2]) + '<span class="green">' + q[3] + '</span></div>'; }).join('') : '')) + '>' +
        img(v.img, 'pic') + img('img/unit_card_frame_plain.png') + (v.b.length ? '<div class="pips">' + GODS.filter(function (g) { return v.b.some(function (b) { return b[0] === g; }); }).map(function (g) { return img(GOD[g].mark); }).join('') + '<span>' + v.b.length + '</span></div>' : '') + (i === S.unit ? img('img/unit_card_selected.png') : '') + img('img/unit_card_hover.png', 'lit', 'opacity:0') + '</div>';
    });
    $('#upgrade').innerHTML = h;
    u.fresh = false;
  }
  function renderFate(u, p, cx) {
    var y = 676, h = '';
    if (u.lord) return h;
    if (u.evo) return '<div class="abs c ' + u.evo + '" id="fate" style="' + at(cx, y + 30, 540) + 'font-size:22px">已蜕变为' + GOD[u.evo].unit.name + '</div>';
    if (!u.b.length) return '<div class="abs c dim" id="fate" style="' + at(cx, y + 30, 540) + 'font-size:20px">尚未贴赐福牌</div>';
    if (p) return '<div class="abs row" id="fate" style="' + at(cx, y, 540, 110) + 'justify-content:center">' + '<div class="abs" style="position:relative;width:60px;height:106px;overflow:hidden;margin-right:18px"' + '>' + img(GOD[p].unit.img, '', 'width:60px;height:130px;filter:brightness(.8)') + img('img/unit_card_selected.png', 'abs', 'left:0;top:0;width:60px;height:106px') + '</div><div style="font-size:21px;line-height:30px"><span class="amber">再贴 ' + (5 - u.b.length) + ' 张' + GOD[p].name + '赐福牌</span><br>蜕变为<span class="' + p + '">' + GOD[p].unit.name + '</span></div></div>';
    return '<div class="abs c" id="fate" style="' + at(cx, y + 18, 540) + 'font-size:20px;line-height:30px"><span class="amber">诸神混祀 ' + u.b.length + ' / 5</span><br><span class="dim">保留赐福效果，不会蜕变</span></div>';
  }

  /* ---------- 弹窗 ---------- */
  var queue = [], onYes = null;
  function queueReward(g, k) { queue.push([g, k]); }
  function dialogShell(w, h, title, inner) {
    var x = 960 - w / 2, y = 500 - h / 2;
    return '<div class="shade"></div><div class="dialog" style="' + at(x, y, w, h) + '"><div class="body tile" style="left:6px;top:6px;right:6px;bottom:6px"></div><div class="abs" style="left:10px;top:10px;right:10px;height:150px;background:url(img/tile_smoke.png);background-size:256px 150px;opacity:.6"></div>' +
      '<div class="body frame"></div>' + img('img/title_small.png', 'abs', at(w / 2 - 272, -22)) + '<div class="abs c" style="' + at(0, -8, w) + 'font-size:23px">' + title + '</div>' + inner + '</div>';
  }
  function openModal(html) { modal.innerHTML = html; modal.className = 'on'; hideTip(); }
  function closeModal() { modal.className = ''; modal.innerHTML = ''; onYes = null; if (queue.length) showReward(); }
  function askSacrifice(g) {
    var c = city(S.sel);
    if (!c.own || c.god === g || S.gold < cost(g)) return;
    var w = 560, body = '<div class="abs c" style="' + at(30, 54, w - 60) + 'font-size:21px;line-height:30px">' + (c.god ? '将' + c.name + '从' + GOD[c.god].name + '改献给<span class="' + g + '">' + GOD[g].name + '</span>？' : '将' + c.name + '献给<span class="' + g + '">' + GOD[g].name + '</span>？') + '</div>';
    body += img('img/separator_skull2.png', 'abs', at(w / 2 - 160, 96));
    var rows = [];
    if (!c.done) rows.push([GOD[g].resIcon, '<span class="green">立即获得' + GOD[g].res + '：+' + FIRST_GIFT + '</span>']);
    rows.push([GOD[g].resIcon, '<span class="green">每回合' + GOD[g].res + '：+' + PER_CITY + '</span>']);
    rows.push(['img/icon_income.png', '花费：' + cost(g)]);
    body += '<div class="abs" style="' + at(w / 2 - 130, 120) + 'font-size:19px;line-height:30px">' + rows.map(function (r) { return '<div class="row">' + img(r[0], '', 'margin-right:6px') + r[1] + '</div>'; }).join('') + '</div>';
    var H = 120 + rows.length * 30 + 96;
    body += '<div class="btn large" id="yes" data-act="yes" style="position:absolute;' + at(w / 2 - 92, H - 84) + '">' + img('img/icon_check.png') + '</div><div class="btn large" id="no" data-act="no" style="position:absolute;' + at(w / 2 + 29, H - 84) + '">' + img('img/icon_cross.png') + '</div>';
    openModal(dialogShell(w, H, '献祭', body));
    onYes = function () { sacrifice(S.sel, g); renderCampaign(); };
  }
  function showReward() {
    var q = queue.shift(), g = q[0], k = q[1] - 1, m = GOD[g].miles[k], rec = m[0] === 'recruit', w = 560, H = rec ? 560 : 400;
    var b = '<div class="abs c" style="' + at(0, 50, w) + 'font-size:20px"><span class="' + g + '">' + GOD[g].name + '塔' + TIER[k] + '，灯火已满</span></div>';
    b += rec ? '<div class="abs" style="' + at(w / 2 - 70, 92, 140, 303) + '">' + img(GOD[g].unit.big, 'abs', at(0, 0, 140, 303)) + '<div class="abs" style="left:-5px;top:-5px;width:150px;height:313px;border:8px solid transparent;border-image:url(img/unit_card_frame_plain.png) 6 / 8px stretch"></div></div>' : img('img/ring_dark.png', 'abs', at(w / 2 - 60, 90, 120, 120)) + img(m[0], 'abs', at(w / 2 - 30, 120, 60, 60));
    b += '<div class="abs c green" style="' + at(0, rec ? 414 : 226, w) + 'font-size:22px">' + m[1] + '</div>' + (rec ? '' : '<div class="abs c dim" style="' + at(40, 260, w - 80) + '">' + m[2] + '</div>');
    b += '<div class="btn large" id="rewardOk" data-act="no" style="position:absolute;' + at(w / 2 - 31, H - 88) + '">' + img('img/icon_check.png') + '</div>';
    openModal(dialogShell(w, H, '天下布武', b));
  }
  function showEvolve(ui) {
    var u = S.units[ui], g = u.evo, G = GOD[g];
    openModal('<div class="shade"></div><div id="evo">' + img(G.fx, 'evofx') + '<div class="evocard">' + img(u.from.img, 'old') + img(G.unit.big, 'now') + '<div class="evoframe"></div></div>' +
      img('img/title_plate.png', 'evoplate') + '<div class="evotitle">' + G.unit.name + '</div><div class="evosub">' + u.from.name + '集齐五张' + G.name + '赐福牌，已蜕变</div>' +
      '<div class="btn large" id="evoOk" data-act="no" style="position:absolute;left:928px;top:912px">' + img('img/icon_check.png') + '</div></div>');
  }

  /* ---------- 切换 ---------- */
  function show(page, animate) {
    S.page = page;
    stage.className = 'p-' + page; hideTip(); tips = [];
    renderCampaign();
    if (page !== 'campaign') { renderHead(); if (page === 'tenka') renderTenka(animate); else renderUpgrade(); }
  }
  function go(page) { if (location.hash === '#' + page) show(page, true); else location.hash = page; }
  function fromHash() { var p = location.hash.slice(1); return p === 'tenka' || p === 'upgrade' ? p : 'campaign'; }
  function fit() {
    scale = Math.min(innerWidth / 1920, innerHeight / 1080); offX = (innerWidth - 1920 * scale) / 2; offY = (innerHeight - 1080 * scale) / 2;
    stage.style.transform = 'translate(' + offX + 'px,' + offY + 'px) scale(' + scale + ')';
  }

  var ACT = {
    city: function (d) { var c = city(d.id); if (c.own) { S.sel = d.id; show('campaign'); } },
    sac: function (d) { askSacrifice(d.god); },
    open: function () { go('tenka'); },
    close: function () { go('campaign'); },
    page: function (d) { go(d.page); },
    end: function () { endTurn(); show('campaign'); },
    yes: function () { var f = onYes; closeModal0(); if (f) f(); if (queue.length) showReward(); },
    no: function () { closeModal(); },
    unit: function (d) { S.unit = +d.i; show('upgrade'); },
    bless: function (d) { var r = paste(S.unit, d.god, +d.i); if (r) { var ui = S.unit; show('upgrade'); if (r === 'evolve') showEvolve(ui); } },
    reset: function () { S = fresh(); GODS.forEach(function (g) { S.seen[g] = count(g); }); show('campaign'); }
  };
  function closeModal0() { modal.className = ''; modal.innerHTML = ''; onYes = null; }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (t && ACT[t.dataset.act]) ACT[t.dataset.act](t.dataset);
  });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (modal.className) closeModal(); else if (S.page !== 'campaign') go('campaign'); } });
  function hideTip() { tipBox.style.display = 'none'; }
  document.addEventListener('mousemove', function (e) {
    var t = e.target.closest('[data-tip]');
    if (!t) return hideTip();
    tipBox.innerHTML = tips[+t.dataset.tip]; tipBox.style.display = 'block';
    var x = (e.clientX - offX) / scale + 20, y = (e.clientY - offY) / scale + 22, w = tipBox.offsetWidth, h = tipBox.offsetHeight;
    if (x + w > 1912) x = Math.max(8, x - w - 34);
    if (y + h > 1072) y = Math.max(8, y - h - 36);
    tipBox.style.left = x + 'px'; tipBox.style.top = y + 'px';
  });
  addEventListener('resize', fit);
  addEventListener('hashchange', function () { closeModal0(); queue = []; show(fromHash(), true); });
  /* 预载：弹窗与动画用的图先进缓存 */
  (function walk(v) { if (typeof v === 'string') { if (/^img\/.+\.(png|webp)$/.test(v)) new Image().src = v; } else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { walk(v[k]); }); })([GOD, GIFT, UNITS]);
  S = fresh(); GODS.forEach(function (g) { S.seen[g] = count(g); });
  fit(); show(fromHash());
  window.GAME = { state: function () { return S; }, count: count, cost: cost };
})();
