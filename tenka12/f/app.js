(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var stage = $('#stage'), S, view = 'campaign', late = /[?&]late/.test(location.search), busy = false, fresh = null;
  function img(n) { if (!IMG[n]) throw new Error('缺图 ' + n); return IMG[n]; }
  function im(n, c, st) { return '<img src="' + (n.indexOf('img/') === 0 ? n : img(n)) + '" class="' + (c || '') + '" alt=""' + (st ? ' style="' + st + '"' : '') + '>'; }
  function cnt(g) { return S.offers[g].length; }
  function low() { return Math.min.apply(null, GODS.map(cnt)); }
  function jointOn(n) { return low() >= n; }
  function cost(g) { var c = 800 + 200 * cnt(g); return Math.round(c * (jointOn(3) ? .8 : 1) / 10) * 10; }
  function income(g) { return cnt(g) * YIELD + (jointOn(1) ? 2 : 0); }
  function ownerOf(name) { for (var i = 0; i < 4; i++) for (var k = 0; k < S.offers[GODS[i]].length; k++) if (S.offers[GODS[i]][k][0] === name) return GODS[i]; return null; }
  function nextMark(g, n) { n = n === undefined ? cnt(g) : n; for (var i = 0; i < 5; i++) if (MARKS[i] > n) return { n: MARKS[i], r: REWARD[g][i], i: i }; var m = 25 + (Math.floor((n - 25) / 10) + 1) * 10; return { n: m, r: REWARD[g][0], i: 5 }; }
  function rewardIcon(g, r, round) { return r[0] === 'unit' ? img((round ? 'icr_' : 'ic_') + g) : r[0] === 'cap' ? img('unit_cap_icon') : r[0]; }
  function num(n) { return String(n); }

  /* ---------- 战役 ---------- */
  function renderCampaign() {
    var h = '';
    MAPCITY.forEach(function (c, i) {
      var g = ownerOf(c.name), w = c.name.length * 21 + 82;
      h += '<div class="city' + (S.sel === i ? ' sel' : '') + '" data-act="city" data-i="' + i + '" data-tip="city:' + i + '" style="left:' + c.x + 'px;top:' + c.y + 'px">' +
        (g ? im('torii_' + g, 'ctorii' + (fresh === c.name ? ' rise' : '')) : '') +
        '<div class="label" style="width:' + w + 'px;margin-left:' + (-w / 2 + 14) + 'px"><span class="flag">' + im('faction_icon_back_neutral') + im('brz_und', 'fl') + im('faction_icon_frame') + '</span><b>' + c.name + '</b>' + (g ? '<i class="cgod">' + im('orb_' + g) + im('god_' + g, 'gi') + '</i>' : '') + '</div></div>';
    });
    $('#cities').innerHTML = h;

    h = '<div class="tres" data-tip="gold">' + im('icon_treasury') + '<b>' + num(S.gold) + '</b><u>(' + im('icon_income_plus') + num(S.income) + ')</u></div><div class="four" data-act="open" data-tab="tenka">';
    GODS.forEach(function (g, i) { h += (i ? '<em>:</em>' : '') + '<span class="fg" data-tip="god:' + g + '">' + im('orb_' + g, 'orb') + im('god_' + g, 'gi') + '<b id="top-' + g + '">' + cnt(g) + '</b></span>'; });
    $('#topbar').innerHTML = h + '</div>';

    h = '<div class="ehead"><span>事件信息</span></div><div class="ecat">' + im('panel_slider_vertical_bottom_active') + '<span>派系事件</span></div>';
    S.feed.slice(0, 5).forEach(function (e) { h += '<div class="ev">' + '<span class="ei">' + im('button_round_medium_active') + im(e.i, 'ic') + '</span><p>' + e.a + '<br>' + e.b + '</p></div>'; });
    $('#events').innerHTML = h;
    renderLeft(); renderProvince();
    $('#endturn').innerHTML = im('end_turn_dial', 'dial') +
      '<div class="rb hud" style="left:-22px;top:46px" data-act="open" data-tab="tenka" data-tip="entry">' + im('icon_torii', 'ic') + '</div>' +
      '<div class="rb hud" style="left:-34px;top:108px" data-tip="t:外交">' + im('icon_diplomacy', 'ic') + '</div><div class="rb hud" style="left:-22px;top:170px" data-tip="t:目标">' + im('icon_objectives', 'ic') + '</div><div class="rb hud" style="left:14px;top:-4px" data-tip="t:科技">' + im('icon_tech', 'ic') + '</div>' +
      '<div class="rb xl" id="btn-end" data-act="endturn" data-tip="endturn">' + im('icon_end_turn', 'ic') + '</div><div class="skip"></div><div class="turns">' + im('game_turns_frame') + '<b>' + S.turn + '</b></div>' +
      '<div class="etext"><span>结束回合</span></div>';
  }
  function renderLeft() {
    var c = MAPCITY[S.sel], g = ownerOf(c.name), h;
    h = '<div class="lframe"></div><div class="medal" data-act="open" data-tab="tenka" id="btn-open" data-tip="entry">' + im('frame_und') + '<div class="rb large">' + im('icon_torii', 'ic') + '</div></div>';
    h += '<div class="sec" style="height:172px"><h3>献城</h3><p class="st ' + (g ? 'on' : '') + '">' + (g ? c.name + '已献予' + GOD[g].name : c.name + '尚未献祭') + '</p><div class="four-btn">';
    GODS.forEach(function (k) {
      var poor = S.gold < cost(k), cur = g === k;
      h += '<div class="offer"><div class="rb large' + (cur ? ' selected' : poor ? ' off' : '') + '" id="offer-' + k + '" data-act="offer" data-g="' + k + '" data-tip="offer:' + k + '">' + im('brz_' + k, 'ic') + '</div><div class="price' + (poor && !cur ? ' bad' : '') + '">' + (cur ? im('icon_check_green', 'ck') : im('icon_treasury') + cost(k)) + '</div></div>';
    });
    h += '</div></div><div class="sec" style="height:112px"><h3>神恩</h3><div class="grace">';
    GODS.forEach(function (k) { h += '<div data-tip="grace:' + k + '">' + im('soul_' + k) + '<b id="res-' + k + '">' + S.res[k] + '</b><u' + (income(k) ? '' : ' class="z"') + '>+' + income(k) + '</u></div>'; });
    h += '</div></div><div class="sec" style="height:76px"><h3>收入</h3><p class="inc">' + im('icon_income_plus') + c.inc + '</p></div>';
    h += '<div class="sec" style="height:80px"><h3>掌控力</h3><div class="ctl">' + im(c.ctl > 0 ? 'icon_public_order_positive' : 'icon_public_order_neutral') + '<span>' + im('province_control_bar') + im('province_control_bar_tracker', 'trk', 'left:' + (62 + c.ctl * 1.6) + 'px') + '</span><b class="' + (c.ctl < 0 ? 'bad' : 'good') + '">' + (c.ctl > 0 ? '+' : '') + c.ctl + '</b></div></div>';
    $('#left').innerHTML = h;
  }
  function renderProvince() {
    var c = MAPCITY[S.sel], h = '<div class="lframe"></div>' + im('panorama', 'pano') + '<div class="pt">' + im('button_cycle_arrow_active', 'al') + '<span>' + c.prov + '</span>' + im('button_cycle_arrow_active', 'ar') + '</div><div class="ct"><span>' + c.name + '</span></div><div class="slots">';
    ['bld_1', 'bld_2', 'bld_3'].forEach(function (b, i) { h += '<div class="slot" style="left:' + i * 94 + 'px">' + im('building_frame') + im(b, 'b') + '</div>'; });
    for (var i = 3; i < 6; i++) h += '<div class="slot" style="left:' + i * 94 + 'px">' + im('build_slot_empty', 'e') + '</div>';
    h += '</div><div class="pbar">' + im('bar_small_buttons', 'bg');
    ['icon_province_details', 'icon_recruit', 'icon_army', 'icon_finance', 'icon_missions'].forEach(function (n, i) { h += '<span class="sq' + (i ? '' : ' on') + '" style="left:' + (82 + i * 62) + 'px">' + im(n, 'ic') + '</span>'; });
    $('#province').innerHTML = h + '</div>';
  }

  /* ---------- 天下布武 ---------- */
  var SX = 1864 / 1672, OX = 28, OY = 44, cache = {};
  function pathPts(g) {
    if (cache[g]) return cache[g];
    var p = PATH[g].p, L = [0];
    for (var i = 1; i < p.length; i++) { var w = 22 + (p[i][1] - 256) * .155; L[i] = L[i - 1] + Math.hypot((p[i][0] - p[i - 1][0]) * SX, p[i][1] - p[i - 1][1]) / w; }
    var at = function (s) { for (var i = 1; i < p.length; i++) if (s <= L[i] || i === p.length - 1) { var t = Math.min(1, (s - L[i - 1]) / (L[i] - L[i - 1])); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]; } };
    var end = L[L.length - 1], k = PATH[g].mk.map(function (i) { return L[i]; }), m3 = k[2], stops = [0, k[0], k[1], k[2], m3 + (end - m3) * .5, end], from = 0, out = [];
    for (var j = 0; j < 5; j++) { var n = MARKS[j] - from; for (var q = 1; q <= n; q++) out.push(stops[j] + (stops[j + 1] - stops[j]) * (j === 0 ? (q - .55) / (n - .55) : q / n)); from = MARKS[j]; }
    cache[g] = { at: at, s: out }; return cache[g];
  }
  function gateAt(g, n) { // 第 n 座鸟居（从 1 起）的落脚点和宽度
    var P = pathPts(g), s;
    if (n <= 25) s = P.s[n - 1]; else { var k = n - 26, j = k % 24, ring = Math.floor(k / 24) % 3; s = P.s[j] + (P.s[j + 1] - P.s[j]) * [.5, .25, .75][ring]; }
    var p = P.at(s), w = (22 + (p[1] - 256) * .155) * SX * 1.12;
    return { x: OX + p[0] * SX, y: OY + p[1], w: w, big: MARKS.indexOf(n) >= 0 };
  }
  function renderTenka() {
    var h = '', items = [];
    GODS.forEach(function (g) {
      var n = cnt(g), nx = nextMark(g);
      for (var i = 1; i <= Math.min(n, 97); i++) { var a = gateAt(g, i); items.push({ y: a.y + (a.big ? .5 : 0), h: (a.big ? im('fire_' + g, 'torch', 'left:' + (a.x - a.w * .34) + 'px;width:' + a.w * .68 + 'px;height:' + a.w * 1.05 + 'px;bottom:' + (1080 - a.y - 2) + 'px;animation-delay:-' + (i * .37 % 2.6).toFixed(2) + 's') : '') + gateHtml(g, i, a, true) }); }
      MARKS.forEach(function (m, k) { if (m > n) { var a = gateAt(g, m); items.push({ y: a.y, h: gateHtml(g, m, a, false) }); } });
      MARKS.forEach(function (m, k) {
        var a = gateAt(g, m), W = a.w * 1.5, side = g === 'kho' || g === 'tze' ? -1 : 1, on = n >= m, next = nx.n === m;
        if (k === 4 && (g === 'tze' || g === 'nur') && !next) return;
        var nxp = k >= 3 && (g === 'tze' || g === 'nur') ? [g === 'tze' ? 905 : 1000, 392] : k >= 3 ? [a.x + side * 62, a.y - 96] : [a.x + side * (W / 2 + 30), a.y - W * .42];
        if (next) items.push({ y: 2000, h: '<div class="mk next" style="left:' + nxp[0] + 'px;top:' + nxp[1] + 'px" data-tip="mark:' + g + ':' + k + '">' + im('skull_bar_ring_ornamentation', 'ring') + '<span class="rw">' + '<img src="' + rewardIcon(g, nx.r, true) + '" alt="">' + '</span><b>' + m + '</b></div>' });
        else items.push({ y: 2000, h: '<div class="mk' + (on ? ' on' : '') + '" style="left:' + (a.x + side * (W / 2 + 14)) + 'px;top:' + (a.y - W * .2) + 'px" data-tip="mark:' + g + ':' + k + '"><b>' + m + '</b></div>' });
      });
    });
    items.sort(function (a, b) { return a.y - b.y; });
    h += '<div id="gates">' + items.map(function (i) { return i.h; }).join('') + '</div>';
    // 四神共同里程碑
    var lo = low(), jn = null; JOINT.forEach(function (j) { if (!jn && j[0] > lo) jn = j; });
    h += '<div id="joint" data-tip="joint">' + im('frame_und', 'fr') + '<b>' + lo + '</b><div class="jt">' + (jn ? '<i>四神各献 ' + jn[0] + ' 城</i><span>' + jn[1] + '</span>' : '<i>四神同席</i><span>' + JOINT[3][1] + '</span>') + '</div></div>';
    GODS.forEach(function (g, i) {
      var n = cnt(g), nx = nextMark(g), d = GOD[g];
      h += '<div class="plq" id="plq-' + g + '" style="left:' + (48 + i * 459) + 'px" data-tip="god:' + g + '"><div class="pq-bg" style="background-image:url(' + img('boon_' + g) + ')"></div><div class="pq-fr"></div>' +
        '<div class="num">' + im('frame_' + g) + '<b id="num-' + g + '">' + n + '</b></div><div class="nm">' + d.name + '</div><div class="gr">' + im('soul_' + g) + S.res[g] + '<u' + (income(g) ? '' : ' class="z"') + '>(+' + income(g) + ')</u></div><div class="bon">';
      d.per.forEach(function (b) { h += '<div class="' + (n ? '' : 'zero') + '">' + im(b[0]) + b[1] + '：+' + n * b[2] + '%</div>'; });
      h += '</div><div class="ln"></div><div class="nx"><span class="rw"><img src="' + rewardIcon(g, nx.r) + '" alt=""></span><i>再献 ' + (nx.n - n) + ' 城</i><p>' + nx.r[1] + '</p></div></div>';
    });
    $('#page-tenka').innerHTML = h;
  }
  function gateHtml(g, n, a, on) {
    var w = a.big ? a.w * 1.5 : a.w, src = a.big ? (on ? 'torii_' + g + '_big' : 'torii_' + g + '_off') : 'torii_' + g, name = on && S.offers[g][n - 1][0];
    return im(src, 'gate' + (a.big ? ' big' : '') + (on ? '' : ' off') + (on && name === fresh ? ' drop' : ''), 'left:' + (a.x - w / 2).toFixed(1) + 'px;bottom:' + (1080 - a.y - w * .115).toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;--b:' + Math.min(1, .68 + a.w / 330).toFixed(2)).replace('<img ', '<img data-tip="' + (on ? 'gate:' + g + ':' + n : 'mark:' + g + ':' + MARKS.indexOf(n)) + '" ');
  }

  /* ---------- 兵种升级 ---------- */
  function godOf(b) { return b.slice(0, 3); }
  function tally(u) { var t = { kho: 0, tze: 0, nur: 0, sla: 0 }; u.bless.forEach(function (b) { t[godOf(b)]++; }); return t; }
  function lead(u) { var t = tally(u), b = null; GODS.forEach(function (g) { if (t[g] && t[g] === u.bless.length) b = g; }); return b; }
  function canBless(u, g, i) {
    var t = tally(u), id = g + i, c = BLESS[g][i - 1][4];
    if (u.bless.indexOf(id) >= 0) return 'have'; if (u.god || u.bless.length >= 5) return 'full'; if (t[GOD[g].foe]) return 'foe'; if (S.res[g] < c) return 'poor'; return 'ok';
  }
  var SLOT = [[752, 462], [850, 512], [955, 530], [1060, 512], [1158, 462]];
  function renderUpgrade() {
    var u = S.units[S.unit], t = tally(u), L = lead(u), h = '', tgt = u.god || L;
    [['kho', 48, 172], ['tze', 48, 516], ['sla', 1408, 172], ['nur', 1408, 516]].forEach(function (q) {
      var g = q[0], d = GOD[g], foe = !!t[d.foe] && !u.god;
      h += '<div class="pool' + (foe ? ' foe' : '') + '" id="pool-' + g + '" style="left:' + q[1] + 'px;top:' + q[2] + 'px"><div class="pq-bg" style="background-image:url(' + img('pool_' + g) + ')"></div><div class="pq-fr"></div><div class="ph">' + im('god_' + g) + '<span>' + d.name + '赐福</span><div class="gr" data-tip="grace:' + g + '">' + im('soul_' + g) + '<b>' + S.res[g] + '</b><u' + (income(g) ? '' : ' class="z"') + '>(+' + income(g) + ')</u></div></div><div class="row">';
      BLESS[g].forEach(function (b, k) {
        var i = k + 1, st = canBless(u, g, i), id = g + i;
        h += '<div class="bl ' + st + '" id="bl-' + id + '" data-act="bless" data-b="' + id + '" data-tip="bless:' + id + '"><div class="tk">' + (st === 'foe' ? im('slotlock_' + g) : st === 'have' ? im('gift_' + g + '_' + i + '_sel') : im('gift_' + g + '_' + i) + im('gift_' + g + '_' + i + '_hover', 'hv')) + '</div><b>' + b[0] + '</b><p>' + b[2] + '<br>' + b[3] + '</p><div class="pc">' + (st === 'have' ? im('icon_check_green', 'ck') : im('soul_' + g) + b[4]) + '</div></div>';
      });
      h += '</div><div class="pf">' + (foe ? '<span class="bad">与' + d.foe.replace(/.*/, function (x) { return GOD[x].name; }) + '相斥</span>' : u.god === g ? '已蜕变为<i>' + d.unit + '</i>' : '集齐五张：<i>' + d.unit + '</i>') + '</div></div>';
    });
    // 注连绳上的五个位置
    if (tgt && (u.god || u.bless.length >= 4)) h += '<div class="aura">' + im('fire_' + tgt, 'fl l') + im('fire_' + tgt, 'fl r') + '</div>';
    for (var i = 0; i < 5; i++) { var b = u.bless[i]; h += '<div class="rope' + (b ? '' : ' empty') + '" id="rope-' + i + '" style="left:' + (SLOT[i][0] - 46) + 'px;top:' + (SLOT[i][1] - 46) + 'px"' + (b ? ' data-tip="bless:' + b + '"' : ' data-tip="slot"') + '>' + im(b ? 'gift_' + godOf(b) + '_' + b.slice(3) + (u.god ? '_sel' : '') : 'ritual_empty_slot_undivided') + '</div>'; }
    if (u.god) {
      h += '<div class="bigcard done" id="evolved">' + '<img src="' + GOD[u.god].card + '" alt="">' + '<div class="cf"></div></div><div class="cname done" style="left:815px;width:290px"><b>' + GOD[u.god].unit + '</b></div>';
    } else {
      h += '<div class="bigcard from"><img src="' + u.card + '" alt=""><div class="cf"></div></div><div class="cname" style="left:738px;width:170px"><b>' + u.name + '</b></div>';
      h += '<div class="bigcard to' + (tgt ? '' : ' unk') + '">' + (tgt ? '<img src="' + GOD[tgt].card + '" alt="">' : im('unit_card_unknown')) + '<div class="cf"></div></div><div class="cname" style="left:1002px;width:170px"><b>' + (tgt ? GOD[tgt].unit : u.bless.length ? '不蜕变' : '未定') + '</b></div>';
      var left = 5 - u.bless.length, msg = u.bless.length === 5 ? '<b>五张已满</b>四神词条并存' : tgt ? '<b>再贴 ' + left + ' 张</b>' + GOD[tgt].name + '赐福' : u.bless.length ? '<b>赐福混搭</b>只留词条' : '<b>择神</b>贴上赐福';
      h += '<div class="arrow">' + im('end_arrow') + '</div><div class="amsg">' + msg + '</div>';
    }
    // 军队一行
    h += '<div id="army"><div class="uc lord" data-tip="t:久世景隆">' + im('u_lord_kagetaka') + im('unit_card_frame_plain', 'f') + '</div><div class="uc lord" data-tip="t:九条幽蝶">' + im('u_hero_yucho') + im('unit_card_frame_plain', 'f') + '</div><div class="gap"></div>';
    S.units.forEach(function (x, i) {
      h += '<div class="uc' + (i === S.unit ? ' sel' : '') + '" id="uc-' + i + '" data-act="unit" data-i="' + i + '" data-tip="unit:' + i + '"><img src="' + (x.god ? GOD[x.god].card : x.card) + '" alt="">' + im('unit_card_frame_plain', 'f') + (i === S.unit ? im('unit_card_selected', 'f') : '') + '<span class="pips">' + x.bless.map(function (b) { return im('cor_' + godOf(b)); }).join('') + '</span></div>';
    });
    $('#page-upgrade').innerHTML = h + '</div>';
  }

  /* ---------- 动作 ---------- */
  function askOffer(g) {
    var c = MAPCITY[S.sel], cur = ownerOf(c.name), co = cost(g); if (cur === g || S.gold < co || busy) return;
    var first = !S.first[c.name], n = cnt(g) + 1, mk = MARKS.indexOf(n), h = '<div class="dlg"><div class="lframe"></div><h2>将' + c.name + '献予' + GOD[g].name + '</h2><div class="dico">' + im('frame_' + g) + im('god_' + g, 'g') + '</div><div class="drow">';
    h += '<p>' + im('icon_treasury') + '花费：<b class="bad">-' + co + '</b></p>';
    if (cur) h += '<p>' + im('god_' + cur, 's') + GOD[cur].name + '献城：<b class="bad">' + cnt(cur) + ' → ' + (cnt(cur) - 1) + '</b></p>';
    h += '<p>' + im('god_' + g, 's') + GOD[g].name + '献城：<b class="good">' + (n - 1) + ' → ' + n + '</b></p>';
    h += first ? '<p>' + im('soul_' + g) + '立即获得：<b class="good">' + GOD[g].name + '神恩+' + FIRST + '</b></p>' : '<p class="dim">' + im('soul_' + g) + '此城曾经献祭，没有立即奖励</p>';
    h += '<p>' + im('soul_' + g) + '每回合：<b class="good">' + GOD[g].name + '神恩+' + YIELD + '</b></p>';
    if (mk >= 0) h += '<p>' + im('icon_check_green', 's') + '里程碑：<b class="gold">' + REWARD[g][mk][1] + '</b></p>';
    h += '</div><div class="dbtn"><div class="rb large" id="dlg-ok" data-act="confirm" data-g="' + g + '">' + im('icon_check', 'ic') + '</div><div class="rb large" id="dlg-no" data-act="cancel">' + im('icon_cross', 'ic') + '</div></div></div>';
    $('#modal').innerHTML = h; $('#modal').className = ''; hideTip();
  }
  function offer(name, g) { // 返回这次有没有首献奖励
    var cur = ownerOf(name), co = cost(g); if (cur === g || S.gold < co) return null;
    S.gold -= co; if (cur) S.offers[cur] = S.offers[cur].filter(function (x) { return x[0] !== name; });
    S.offers[g].push([name, S.turn]); var first = !S.first[name]; if (first) { S.first[name] = 1; S.res[g] += FIRST; }
    S.feed.unshift({ i: 'icon_torii', a: first ? '献祭完成' : '改献完成', b: name + '归于' + GOD[g].name });
    var n = cnt(g), k = MARKS.indexOf(n), rep = n > 25 && (n - 25) % 10 === 0;
    if ((k >= 0 || rep) && !S.claimed[g + n]) {
      var r = k >= 0 ? REWARD[g][k] : REWARD[g][0]; S.claimed[g + n] = 1; S.feed.unshift({ i: 'icon_objectives', a: GOD[g].name + '里程碑：' + n + '城', b: r[1] });
      if (r[0] === 'unit' && S.units.length < 18) S.units.push({ card: GOD[g].card, name: GOD[g].unit, bless: [1, 2, 3, 4, 5].map(function (i) { return g + i; }), god: g });
    }
    JOINT.forEach(function (x) { if (low() >= x[0] && !S.claimed['all' + x[0]]) { S.claimed['all' + x[0]] = 1; S.feed.unshift({ i: 'icon_objectives', a: '四神各献' + x[0] + '城', b: x[1] }); } });
    return first;
  }
  function confirmOffer(g) {
    var c = MAPCITY[S.sel]; $('#modal').className = 'hidden'; $('#modal').innerHTML = '';
    if (offer(c.name, g) === null) return; fresh = c.name; renderAll();
    burst(g, c.x + 54, c.y + 26, 150); pulse('#top-' + g); pulse('#res-' + g);
  }
  function bless(id) {
    var u = S.units[S.unit], g = godOf(id), i = +id.slice(3); if (busy || canBless(u, g, i) !== 'ok') return;
    S.res[g] -= BLESS[g][i - 1][4]; u.bless.push(id); var at = u.bless.length - 1;
    if (u.bless.length === 5 && lead(u) === g) {
      busy = true; renderUpgrade(); $('#rope-' + at).classList.add('hang'); burst(g, 826, 850, 330); burst(g, 1090, 850, 330);
      setTimeout(function () { u.god = g; busy = false; renderAll(); $('#evolved').classList.add('born'); flash(g); S.feed.unshift({ i: 'icon_recruit', a: '蜕变完成', b: u.name + '化为' + GOD[g].unit }); renderCampaign(); }, 900);
    } else { renderUpgrade(); $('#rope-' + at).classList.add('hang'); }
  }
  function endTurn() {
    if (busy) return; S.turn++; S.gold += S.income; var t = [];
    GODS.forEach(function (g) { var n = income(g); S.res[g] += n; if (n) t.push(GOD[g].name + '+' + n); });
    S.feed.unshift({ i: 'icon_speed_controls_button_ffwd', a: '神恩入账', b: t.join(' ') }); fresh = null; renderAll(); GODS.forEach(function (g) { if (income(g)) pulse('#res-' + g); });
  }
  function burst(g, x, y, w) { var e = document.createElement('img'); e.src = img('fire_' + g); e.className = 'burst'; e.style.cssText = 'left:' + (x - w / 2) + 'px;bottom:' + (1080 - y) + 'px;width:' + w + 'px'; $('#fx').appendChild(e); setTimeout(function () { e.remove(); }, 1500); }
  function flash() { var e = document.createElement('img'); e.src = img('rite_text_holder_grey'); e.className = 'flash'; $('#fx').appendChild(e); setTimeout(function () { e.remove(); }, 1000); }
  function pulse(q) { var e = $(q); if (e) { e.classList.remove('pulse'); void e.offsetWidth; e.classList.add('pulse'); } }

  /* ---------- 提示框 ---------- */
  function li(icon, t, c) { return '<p class="' + (c || '') + '">' + (icon ? im(icon) : '') + t + '</p>'; }
  function tipHtml(k) {
    var a = k.split(':'), g = a[1], h = '', d = GOD[g];
    function T(t) { return '<h4>' + t + '</h4>'; }
    if (a[0] === 't') return T(a[1]);
    if (a[0] === 'close') return T('返回战役');
    if (a[0] === 'entry') return T('天下布武') + '<div><p class="dim">查看四神献城与兵种升级</p></div>';
    if (a[0] === 'endturn') return T('结束回合') + '<div>' + GODS.map(function (x) { return li('soul_' + x, GOD[x].name + '神恩：+' + income(x), income(x) ? 'good' : 'dim'); }).join('') + '</div>';
    if (a[0] === 'gold') return T('国库') + '<div>' + li('icon_income_plus', '每回合收入：+' + S.income, 'good') + '</div>';
    if (a[0] === 'reset') return T('重新开始') + '<div><p class="dim">回到第14回合的局面</p></div>';
    if (a[0] === 'ffwd') return T(late ? '回到前期' : '后期局面') + '<div><p class="dim">切换到第' + (late ? 14 : 126) + '回合的局面</p></div>';
    if (a[0] === 'city') { var c = MAPCITY[+g], o = ownerOf(c.name); return T(c.name) + '<div><p>行省：' + c.prov + '</p>' + (o ? li('god_' + o, '已献予' + GOD[o].name, 'good') : '<p class="dim">尚未献祭</p>') + '</div>'; }
    if (a[0] === 'offer') {
      var cc = MAPCITY[S.sel], own = ownerOf(cc.name), f = !S.first[cc.name]; h = T('献予' + d.name) + '<div>';
      if (own === g) return h + li('soul_' + g, '每回合' + d.name + '神恩：+' + YIELD, 'good') + '</div>';
      h += (f ? li('soul_' + g, '立即获得' + d.name + '神恩：+' + FIRST, 'good') : '') + li('soul_' + g, '每回合' + d.name + '神恩：+' + YIELD, 'good');
      d.per.forEach(function (b) { h += li(b[0], b[1] + '：+' + b[2] + '%（全派系）', 'good'); });
      return h + '<p class="dim">城市仍归我方统治。每多献一城，同一位神的花费随之提高</p>' + (S.gold < cost(g) ? '<p class="bad">国库不足</p>' : '') + '</div>';
    }
    if (a[0] === 'grace') return T(d.name + '神恩') + '<div>' + li('soul_' + g, '持有：' + S.res[g]) + li('soul_' + g, '每回合：+' + income(g), 'good') + '<p class="dim">用来给部队贴上' + d.name + '赐福</p></div>';
    if (a[0] === 'god') {
      var n = cnt(g); h = T(d.name + '献城：' + n) + '<div>'; d.per.forEach(function (b) { h += li(b[0], b[1] + '：+' + n * b[2] + '%（全派系）', n ? 'good' : 'dim'); });
      h += '<hr>'; MARKS.forEach(function (m, i) { h += '<p class="' + (n >= m ? 'gold' : 'dim') + '">' + (n >= m ? im('icon_check_green') : im('lock')) + '<s>' + m + '</s>' + REWARD[g][i][1] + '</p>'; });
      h += '<p class="dim">' + im('lock') + '<s>+10</s>' + REWARD[g][0][1] + '</p>';
      var last = S.offers[g].slice(-4).reverse().map(function (x) { return x[0]; }); return h + (n ? '<hr><p class="dim">最近献上：' + last.join('、') + '</p>' : '') + '</div>';
    }
    if (a[0] === 'mark') { var i = +a[2], m = MARKS[i]; return T(d.name + '里程碑：' + m + '城') + '<div>' + '<p class="' + (cnt(g) >= m ? 'good' : '') + '">' + REWARD[g][i][1] + '</p>' + (cnt(g) >= m ? '<p class="dim">已达成</p>' : '<p class="bad">还差' + (m - cnt(g)) + '城</p>') + '</div>'; }
    if (a[0] === 'joint') return T('四神同席') + '<div>' + JOINT.map(function (j) { var on = low() >= j[0]; return '<p class="' + (on ? 'gold' : 'dim') + '">' + im(on ? 'icon_check_green' : 'lock') + '<s>' + j[0] + '</s>' + j[1] + '</p>'; }).join('') + '<p class="dim">取四神献城数中最小的一个</p></div>';
    if (a[0] === 'gate') { var q = S.offers[g][+a[2] - 1]; return T(q[0]) + '<div>' + li('god_' + g, '第' + q[1] + '回合献予' + d.name) + li('soul_' + g, '每回合' + d.name + '神恩：+' + YIELD, 'good') + '</div>'; }
    if (a[0] === 'slot') return T('空的赐福位') + '<div><p class="dim">每支部队最多五张赐福</p></div>';
    if (a[0] === 'unit') { var u = S.units[+g]; h = T(u.god ? GOD[u.god].unit : u.name) + '<div>'; if (!u.bless.length) h += '<p class="dim">尚无赐福</p>'; u.bless.forEach(function (b) { var x = BLESS[godOf(b)][b.slice(3) - 1]; h += li(x[1], x[2] + '：' + x[3], 'good'); }); return h + '</div>'; }
    if (a[0] === 'bless') {
      g = a[1].slice(0, 3); d = GOD[g]; var b = BLESS[g][a[1].slice(3) - 1], uu = S.units[S.unit], st = canBless(uu, g, +a[1].slice(3)), all = tally(uu);
      h = T(d.name + '赐福：' + b[0]) + '<div>' + li(b[1], b[2] + '：' + b[3], 'good') + li('soul_' + g, '花费：' + b[4], S.res[g] < b[4] && st !== 'have' ? 'bad' : '');
      if (st === 'foe') h += '<p class="bad">' + d.name + '与' + GOD[d.foe].name + '不能共存</p>'; if (st === 'full' && !uu.god) h += '<p class="bad">五张赐福已满</p>'; if (st === 'have') h += '<p class="dim">这支部队已有此赐福</p>';
      if (st === 'ok' && all[g] === 4 && uu.bless.length === 4) h += '<p class="gold">贴上后蜕变为' + d.unit + '</p>'; return h + '</div>';
    }
    return '';
  }
  var tip = $('#tip'), tipKey = null;
  function hideTip() { tip.className = 'hidden'; tipKey = null; }
  function scalePos(e) { var r = stage.getBoundingClientRect(), k = r.width / 1920; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
  document.addEventListener('mousemove', function (e) {
    var t = e.target.closest && e.target.closest('[data-tip]'); if (!t || busy) return hideTip();
    if (t.dataset.tip !== tipKey) { tipKey = t.dataset.tip; tip.innerHTML = tipHtml(tipKey); tip.className = ''; }
    var p = scalePos(e), w = tip.offsetWidth, hh = tip.offsetHeight, x = p[0] + 22, y = p[1] + 18; if (x + w > 1912) x = p[0] - w - 14; if (y + hh > 1072) y = Math.max(8, p[1] - hh - 14); tip.style.left = x + 'px'; tip.style.top = y + 'px';
  });

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return; var a = t.dataset.act;
    if (a === 'city') { S.sel = +t.dataset.i; fresh = null; renderCampaign(); }
    else if (a === 'offer') askOffer(t.dataset.g); else if (a === 'confirm') confirmOffer(t.dataset.g); else if (a === 'cancel') { $('#modal').className = 'hidden'; $('#modal').innerHTML = ''; }
    else if (a === 'open') go(t.dataset.tab); else if (a === 'close') go('campaign'); else if (a === 'endturn') endTurn();
    else if (a === 'unit') { if (!busy) { S.unit = +t.dataset.i; renderUpgrade(); } } else if (a === 'bless') bless(t.dataset.b);
    else if (a === 'reset') { init(false); go('campaign'); } else if (a === 'ffwd') { init(!late); }
    hideTip();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!$('#modal').classList.contains('hidden')) { $('#modal').className = 'hidden'; } else if (view !== 'campaign') go('campaign'); } });
  $('#tabs').addEventListener('click', function (e) { var t = e.target.closest('.tab'); if (t) go(t.dataset.tab); });

  function go(v) { show(v); if (location.hash !== '#' + v) location.hash = v; }
  function show(v) {
    if (['campaign', 'tenka', 'upgrade'].indexOf(v) < 0) v = 'campaign'; view = v; hideTip();
    if (v !== 'campaign') { $('#modal').className = 'hidden'; $('#modal').innerHTML = ''; }
    $('#panel').className = v === 'campaign' ? 'hidden' : v; stage.className = v === 'campaign' ? '' : 'open';
    document.querySelectorAll('.tab').forEach(function (t) { t.classList.toggle('on', t.dataset.tab === v); });
    if (v === 'tenka') { renderTenka(); if (fresh) setTimeout(function () { fresh = null; }, 1200); } else if (v === 'upgrade') renderUpgrade(); else renderCampaign();
  }
  window.addEventListener('hashchange', function () { var v = location.hash.slice(1); if (v !== view) show(v); });
  function renderAll() { renderCampaign(); if (view === 'tenka') renderTenka(); if (view === 'upgrade') renderUpgrade(); }
  function init(l) { late = l; S = l ? lateState() : startState(); S.claimed = {}; GODS.forEach(function (g) { for (var i = 1; i <= cnt(g); i++) S.claimed[g + i] = 1; }); JOINT.forEach(function (x) { if (low() >= x[0]) S.claimed['all' + x[0]] = 1; }); fresh = null; busy = false; renderAll(); window.KUZE = { state: S, count: cnt, cost: cost, income: income }; }
  function fit() { var k = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = 'translate(' + (innerWidth - 1920 * k) / 2 + 'px,' + (innerHeight - 1080 * k) / 2 + 'px) scale(' + k + ')'; }
  window.addEventListener('resize', fit); fit();
  $('#menu').innerHTML = [['icon_menu', 't:菜单'], ['icon_question_mark', 't:帮助'], ['icon_encyclopedia', 't:百科'], ['icon_events', 't:事件']].map(function (m, i) { return '<div class="rb med" style="left:' + (18 + i * 50) + 'px" data-tip="' + m[1] + '">' + im(m[0], 'ic') + '</div>'; }).join('') +
    '<div class="rb med" id="btn-reset" style="left:218px" data-act="reset" data-tip="reset">' + im('icon_stats_reset_small', 'ic') + '</div><div class="rb med" id="btn-late" style="left:268px" data-act="ffwd" data-tip="ffwd">' + im('icon_speed_controls_button_ffwd', 'ic') + '</div>';
  $('#rtabs').innerHTML = ['icon_objectives', 'icon_diplomacy', 'icon_province_details', 'icon_army'].map(function (n, i) { return '<span class="sq' + (i ? '' : ' on') + '" style="left:' + i * 56 + 'px">' + im(n, 'ic') + '</span>'; }).join('');
  init(late); show(location.hash.slice(1) || 'campaign');
})();
