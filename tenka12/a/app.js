(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var S, view = 'campaign', sel = null, curArmy = 0, curUnit = 0, undo = [], busy = false;
  var tipFn = {};

  /* ---------- 状态 ---------- */
  function fresh(late) {
    var s = { turn: late ? 142 : 21, gold: late ? 86400 : 9480, income: late ? 14200 : 2310, cities: {}, board: {}, res: {}, claimed: {}, seals: 0, events: [], armies: [], last: null };
    var cnt = late ? { kho: 46, tze: 31, nur: 38, sla: 27 } : START, w = 0;
    STAGE.forEach(function (c) { s.cities[c.id] = { id: c.id, n: c.n, p: c.p, seat: c.seat, god: null, rewarded: false, turn: 0 }; });
    GODS.forEach(function (g) { s.board[g] = []; s.res[g] = late ? { kho: 88, tze: 61, nur: 74, sla: 52 }[g] : START_RES[g]; });
    STAGE.forEach(function (c) { if (c.god) { s.cities[c.id].god = c.god; s.cities[c.id].rewarded = true; s.cities[c.id].turn = s.turn - 2; s.board[c.god].push(c.id); } });
    var more = true;
    while (more) {
      more = false;
      GODS.forEach(function (g) {
        if (s.board[g].length < cnt[g]) {
          var c = WORLD[w++], id = 'w' + w;
          s.cities[id] = { id: id, n: c[0], p: c[1], seat: c[2], god: g, rewarded: true, turn: Math.max(1, Math.round(s.turn * s.board[g].length / (cnt[g] + 2))) };
          s.board[g].push(id); more = true;
        }
      });
    }
    GODS.forEach(function (g) { s.claimed[g] = STEPS.filter(function (n) { return n <= s.board[g].length; }).length; });
    var low = Math.min.apply(null, GODS.map(function (g) { return s.board[g].length; }));
    s.seals = SEALS.filter(function (x) { return x.at <= low; }).length;
    s.armies = ARMIES.map(function (a) { return { lord: a.lord, units: a.units.map(mk) }; });
    if (late) {
      ['g_kho', 'g_kho', 'g_tze', 'g_nur', 'g_nur', 'g_sla', 'g_tze', 'katana', 'katana'].forEach(function (k) {
        var g = UNITS[k].god, u = mk([k, g ? [1, 2, 3, 4, 5].map(function (i) { return g + i; }).join(' ') : '']);
        if (g) { u.from = { kho: 'katana', tze: 'teppo', nur: 'yari', sla: 'cyari' }[g]; }
        s.armies[0].units.push(u);
      });
    }
    s.events = late ? [] : [{ ic: 'img/v_provinces.png', a: '占领城镇', b: '抚州', c: 1 }, { ic: 'img/v_provinces.png', a: '占领城镇', b: '北齐', c: 1 }, { ic: G.nur.sym, a: '千迈献给纳垢', b: '纳垢赐福：+20' }];
    return s;
  }
  var uid = 0;
  function mk(a) {
    return { id: ++uid, type: a[0], from: null, tok: (a[1] || '').split(' ').filter(Boolean).map(function (t) { return { g: t.slice(0, 3), i: +t.slice(3) - 1 }; }) };
  }
  function cost(g) { return COST_BASE + COST_STEP * S.board[g].length; }
  function count(g) { return S.board[g].length; }
  function gain(g) { return S.board[g].reduce(function (n, id) { return n + (S.cities[id].seat ? YIELD.seat : YIELD.town); }, 0); }
  function nextStep(g) { var i = S.claimed[g]; return i < STEPS.length ? i : -1; }
  function unit() { return S.armies[curArmy].units[curUnit]; }
  function gods(u) { var r = []; u.tok.forEach(function (t) { if (r.indexOf(t.g) < 0) r.push(t.g); }); return r; }
  function pure(u) { var g = gods(u); return g.length === 1 ? g[0] : null; }
  function blocked(u, g) { return gods(u).indexOf(RIVAL[g]) >= 0; }

  /* ---------- 献祭 ---------- */
  function offer(id, g) {
    var c = S.cities[id], k = cost(g);
    if (c.god === g || S.gold < k) return null;
    S.gold -= k;
    var out = { first: !c.rewarded, boon: 0, from: c.god, steps: [], seal: null };
    if (c.god) { var a = S.board[c.god], i = a.indexOf(id), e = a.pop(); if (e !== id) a[i] = e; }
    c.god = g; c.turn = S.turn; S.board[g].push(id); S.last = id;
    if (!c.rewarded) { c.rewarded = true; out.boon = c.seat ? BOON.seat : BOON.town; S.res[g] += out.boon; }
    note(G[g].sym, out.from ? c.n + '改献' + G[g].name : c.n + '献给' + G[g].name, out.boon ? G[g].name + '赐福：+' + out.boon : '');
    while (S.claimed[g] < STEPS.length && count(g) >= STEPS[S.claimed[g]]) {
      var st = G[g].steps[S.claimed[g]]; out.steps.push({ g: g, at: STEPS[S.claimed[g]], st: st }); S.claimed[g]++;
      if (st.unit) S.armies[0].units.push(mk([st.unit, [1, 2, 3, 4, 5].map(function (n) { return g + n; }).join(' ')]));
    }
    var low = Math.min.apply(null, GODS.map(count));
    if (S.seals < SEALS.length && low >= SEALS[S.seals].at) { out.seal = SEALS[S.seals]; S.seals++; }
    return out;
  }
  function note(ic, a, b) { S.events.unshift({ ic: ic, a: a, b: b }); S.events = S.events.slice(0, 5); }
  function endTurn() {
    S.turn++; S.gold += S.income; undo = [];
    GODS.forEach(function (g) { S.res[g] += gain(g); });
    GODS.slice().reverse().forEach(function (g) { if (gain(g)) note(G[g].pt, G[g].name + '赐福', '+' + gain(g)); });
    render();
  }

  /* ---------- 贴牌与蜕变 ---------- */
  function canPaste(u, g, i) {
    if (UNITS[u.type].god) return 'done';
    if (u.tok.some(function (t) { return t.g === g && t.i === i; })) return 'has';
    if (blocked(u, g)) return 'rival';
    if (u.tok.length >= 5) return 'full';
    if (S.res[g] < TOKEN_COST[i]) return 'poor';
    return '';
  }
  function paste(g, i) {
    var u = unit(); if (busy || canPaste(u, g, i)) return false;
    S.res[g] -= TOKEN_COST[i]; u.tok.push({ g: g, i: i }); undo.push({ u: u, g: g, i: i }); render('paste'); return true;
  }
  function unpaste() {
    var t = undo.pop(); if (!t || busy) return;
    t.u.tok = t.u.tok.filter(function (x) { return !(x.g === t.g && x.i === t.i); }); S.res[t.g] += TOKEN_COST[t.i]; render();
  }
  function evolve() {
    var u = unit(), g = pure(u); if (busy || !g || u.tok.length < 5 || UNITS[u.type].god) return;
    busy = true; undo = undo.filter(function (t) { return t.u !== u; });
    var b = $('#pg-upgrade'), r = document.createElement('div'); b.classList.add('burn'); hideTip();
    r.className = 'rite'; r.style.left = '390px'; r.style.top = '215px'; r.innerHTML = img('img/fx_drop.png', 'rf') + img(G[g].fin, 'rb'); $('#ub').appendChild(r);
    setTimeout(function () { u.from = u.type; u.type = G[g].unit; busy = false; b.classList.remove('burn'); note(G[g].sym, UNITS[u.from].n + '蜕变', UNITS[u.type].n); render('evolved'); }, 1500);
  }

  /* ---------- 小工具 ---------- */
  function esc(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ''); }
  function img(src, cls, st) { return '<img src="' + src + '" class="' + (cls || '') + '" style="' + (st || '') + '" alt="">'; }
  function btn(cls, attrs, inner) { return '<button class="' + cls + '" ' + attrs + '>' + inner + '</button>'; }
  function fxline(f) { return '<div class="fx">' + img(f[0]) + '<span>' + f[1] + '</span></div>'; }

  /* ---------- 战役界面 ---------- */
  function drawCampaign() {
    $('#cities').innerHTML = STAGE.map(function (c) {
      var k = S.cities[c.id];
      return '<div class="city' + (sel === c.id ? ' on' : '') + '" data-city="' + c.id + '" data-tip="city:' + c.id + '" style="left:' + c.x + 'px;top:' + c.y + 'px">' +
        (k.god ? img(G[k.god].rift, 'rift') : '') +
        (c.seat ? img('img/v_cap.png', 'cap') : '') + img('img/crest.png', 'crest') + img('img/v_flag_frame.png', 'ff') +
        '<div class="scr"><span>' + c.n + '</span></div></div>';
    }).join('');

    $('#tl').innerHTML = '<div class="bar"></div>' + img('img/v_topbar_l.png', 'cap') +
      [['img/v_menu.png', 't:游戏菜单'], ['img/v_advisor.png', 't:顾问'], ['img/v_quest.png', 't:帮助'], ['img/v_camera.png', 't:镜头设置'], ['img/v_zoom.png', 't:定位派系首府'], ['img/v_reset.png', 't:重置', 'reset']].map(function (b, i) {
        return btn('rbtn rs', 'data-tip="' + b[1] + '"' + (b[2] ? ' id="btn-' + b[2] + '"' : '') + ' style="left:' + (16 + i * 47) + 'px;top:4px"', img(b[0]));
      }).join('');

    $('#tcbody').innerHTML = '<span class="tc gold" data-tip="gold">' + img('img/v_treasury.png') + '<b>' + esc(S.gold) + '</b><i>(' + img('img/v_income_plus.png') + '<em>' + S.income + '</em>)</i></span>' +
      '<span class="tc four" data-go="tenka" data-tip="four">' + GODS.map(function (g) { return '<span class="g4" data-c="' + g + '">' + img(G[g].sym) + '<b>' + count(g) + '</b></span>'; }).join('<u>:</u>') + '</span>';

    $('#tr').innerHTML = img('img/v_topbar_r.png') + [['img/v_events.png', 't:事件信息'], ['img/v_provinces.png', 't:行省'], ['img/v_objectives.png', 't:目标']].map(function (b, i) {
      return btn('sbtn' + (i ? '' : ' on'), 'data-tip="' + b[1] + '" style="left:' + (106 + i * 52) + 'px;top:4px"', img(b[0]));
    }).join('');

    $('#evlist').innerHTML = S.events.map(function (e) { return '<div class="ev">' + img('img/v_hud_back.png', 'evb') + img(e.ic, 'evi') + '<div><p>' + e.a + '</p><p class="' + (e.c ? '' : 'up') + '">' + e.b + '</p></div></div>'; }).join('');
    drawLeft(); drawProv();

    $('#turn').innerHTML = img('img/v_dial.png', 'dial') + img('img/v_dial_note.png', 'dial') + img('img/v_skip.png', 'skip') + img('img/v_skipb.png', 'skip') + img('img/v_skipi.png', 'skip') +
      btn('rbtn rx', 'id="end" data-tip="end"', img('img/v_hour.png')) + '<div class="tnote"><span>结束回合</span></div>' +
      '<div class="tnum">' + img('img/v_turnframe.png') + '<b>' + S.turn + '</b></div>' +
      [['img/v_objectives.png', 't:目标', 6, 168, ''], ['img/v_diplomacy.png', 't:外交', -14, 112, ''], ['img/v_tech.png', 't:科技', -8, 54, ''], ['img/icon_goban.png', 'open', 26, 6, 'tenka']].map(function (b) {
        return btn('rbtn rh' + (b[4] ? ' hot' : ''), (b[4] ? 'data-go="' + b[4] + '" id="btn-open" ' : '') + 'data-tip="' + b[1] + '" style="left:' + b[2] + 'px;top:' + b[3] + 'px"', img(b[0]));
      }).join('');
  }

  function drawLeft() {
    var c = sel && S.cities[sel]; $('#left').style.display = c ? '' : 'none'; if (!c) return;
    var h = '<div class="sec" style="top:12px;height:398px"><div class="sec_t"><span>献城</span></div>';
    h += c.god ? '<div class="own"><span>' + c.n + '已献给</span>' + img(G[c.god].sym) + '<b class="c-' + c.god + '">' + G[c.god].name + '</b></div><div class="own2">' + img(G[c.god].pt) + '<span class="up">+' + (c.seat ? YIELD.seat : YIELD.town) + '</span></div>'
      : '<div class="own"><span>' + c.n + '</span></div><div class="own2"><span class="mute">尚未献祭</span></div>';
    h += '<div class="orbs">' + GODS.map(function (g) {
      var k = cost(g), cur = c.god === g, poor = S.gold < k;
      return '<div class="orbc"><button class="orb' + (cur ? ' cur' : '') + (poor && !cur ? ' poor' : '') + '" data-offer="' + g + '" data-tip="offer:' + g + '"' + (cur || poor ? ' aria-disabled="true"' : '') + '>' +
        img(G[g].orb, 'o') + img('img/v_frame_orb.png', 'f') + img(G[g].sym, 's') + '</button><div class="cost nf">' + (cur ? img('img/v_check_s.png', 'ck') : img('img/v_income.png') + '<b class="' + (poor ? 'red' : '') + '">' + k + '</b>') + '</div></div>';
    }).join('') + '</div>' + btn('tbtn', 'data-go="tenka" id="btn-enter" data-tip="open"', '<span>天下布武</span>') + '</div>';
    h += '<div class="sec" style="top:420px;height:82px"><div class="sec_t"><span>收入</span></div><div class="row">' + img('img/v_income_plus.png') + '<b>' + (c.p === '玉江三角洲' ? 860 : 420) + '</b></div></div>';
    h += '<div class="sec" style="top:512px;height:88px"><div class="sec_t"><span>掌控力</span></div><div class="row">' + img('img/v_ctrl_face.png') + '<div class="ctrl">' + img('img/v_ctrl_bar.png') + img('img/v_ctrl_mark.png', 'cmk') + '</div>' + img('img/v_po_up.png') + '<b>+2</b></div></div>';
    var cor = { kho: 0, tze: 0, nur: 0, sla: 0 }; STAGE.forEach(function (x) { var k = S.cities[x.id]; if (k.god) cor[k.god] += k.seat ? 8 : 4; });
    h += '<div class="sec" style="top:610px;height:96px"><div class="sec_t"><span>腐蚀</span></div><div class="cors">' + GODS.map(function (g) { return '<span class="' + (cor[g] ? '' : 'off') + '">' + img(G[g].cor) + '<b>' + cor[g] + '</b></span>'; }).join('') + ['img/v_cor_chs.png', 'img/v_cor_skv.png', 'img/v_cor_vmp.png'].map(function (p) { return '<span class="off">' + img(p) + '<b>0</b></span>'; }).join('') + '</div></div>';
    $('#leftbody').innerHTML = h;
  }

  function drawProv() {
    var c = sel && S.cities[sel]; $('#prov').style.display = c ? '' : 'none'; if (!c) return;
    var h = '<div class="nf pbody"><div class="tile"></div>' + img('img/v_backdrop.png', 'bdp') + '<div class="smoke"></div></div>' + img('img/v_botbar.png', 'bb') + '<div class="ptitle"><span>玉江三角洲</span></div>';
    var X = [[24, 330, 4], [376, 196, 2], [594, 196, 2]], n = 0;
    STAGE.forEach(function (s, i) {
      var k = S.cities[s.id], x = X[i];
      h += '<button class="cname' + (sel === s.id ? ' on' : '') + '" data-city="' + s.id + '" style="left:' + x[0] + 'px;width:' + x[1] + 'px"><span>' + s.n + '</span>' + (k.god ? img(G[k.god].sym) : '') + '</button>';
      for (var j = 0; j < 4; j++) {
        var bx = x[0] + 14 + (i ? (j % 2) * 84 : j * 78), by = i ? 112 + Math.floor(j / 2) * 78 : 112; if (!i && j > 3) continue;
        var ic = [['img/v_b_0.png', 'img/v_b_1.png', 'img/v_b_2.png', 'img/v_b_3.png'], ['img/v_b_4.png', 'img/v_b_5.png', '', ''], ['img/v_b_4.png', 'img/v_b_6.png', 'img/v_b_7.png', '']][i][j];
        h += '<div class="bd" style="left:' + bx + 'px;top:' + by + 'px">' + (ic ? img('img/v_bframe.png') + img(ic) : img('img/v_slot.png')) + '</div>';
      }
      if (!i) for (j = 0; j < 4; j++) h += '<div class="bd" style="left:' + (x[0] + 14 + j * 78) + 'px;top:190px">' + img('img/v_slot.png') + '</div>';
    });
    h += ['img/v_provinces.png', 'img/v_settle_sq.png', 'img/v_objectives.png', 'img/v_diplomacy.png'].map(function (p, i) { return '<span class="sbtn big' + (i ? '' : ' on') + '" style="left:' + (308 + i * 52) + 'px;top:302px">' + img(p) + '</span>'; }).join('');
    $('#prov').innerHTML = h;
  }

  /* ---------- 大界面：四角神位 ---------- */
  function drawGods() {
    var u = unit(), up = view === 'upgrade';
    $('#gods').innerHTML = GODS.map(function (g) {
      var d = G[g], n = count(g), dead = up && !UNITS[u.type].god && blocked(u, g);
      var h = '<div class="gb gb-' + g + (dead ? ' dead' : '') + '" data-g="' + g + '"><div class="gbg"><img src="' + d.plate + '" alt=""></div><div class="nf gfr"></div>';
      h += '<div class="ring" data-tip="god:' + g + '">' + img(d.ring) + (up ? img(d.glyph, 'gl') : '<b class="num' + (n > 99 ? ' sm' : '') + '" data-n="' + g + '">' + n + '</b>') + '</div>';
      h += '<div class="gname">' + d.name + '</div><div class="gres" data-tip="res:' + g + '">' + img(d.pt) + '<b data-r="' + g + '">' + S.res[g] + '</b><i>(<em>+' + gain(g) + '</em>)</i></div>';
      if (!up) {
        h += '<div class="per">' + d.per.map(function (p) { return '<div class="fx' + (n ? '' : ' zero') + '">' + img(p[0]) + '<span>' + p[1] + n * p[2] + p[3] + '</span></div>'; }).join('') + '</div>';
        var k = nextStep(g), from = k > 0 ? STEPS[k - 1] : 0, st = d.steps[k < 0 ? 4 : k], all = k < 0;
        h += img('img/v_sep2.png', 'gsep');
        h += '<div class="nx"><span>' + (all ? '里程碑' : '下个里程碑') + '</span><b>' + (all ? '全部达成' : n + ' / ' + STEPS[k]) + '</b></div>';
        h += '<div class="sb"><i style="width:' + (all ? 428 : Math.round(428 * Math.max(0, n - from) / (STEPS[k] - from))) + 'px;background-image:url(' + d.fill + ')"></i></div>';
        h += '<div class="rw" ' + 'data-tip="step:' + g + ':' + (all ? 4 : k) + '">' + ((st.unit ? '<span class="uc">' + img(UNITS[st.unit].img, '', 'top:-' + (UNITS[st.unit].face || 0) + 'px') + '</span>' : '<span class="ic">' + img(st.icon) + '</span>') + '<div><p>' + st.t + '</p>' + (st.fx ? '<p class="up">' + st.fx + '</p>' : '<p class="up">加入久世 景隆的军队</p>') + '</div>') + '</div>';
        h += '<div class="nodes">' + STEPS.map(function (s, i) { return '<span class="nd' + (i < S.claimed[g] ? ' got' : i === k ? ' next' : '') + '" data-tip="step:' + g + ':' + i + '">' + img(i < S.claimed[g] ? d.badge : 'img/v_node.png', 'nb') + (i < S.claimed[g] ? img('img/v_node.png', 'nf2') : '') + '<b>' + s + '</b></span>'; }).join('') + '</div>';
      } else {
        h += '<div class="toks">' + d.tokens.map(function (t, i) {
          var w = canPaste(u, g, i);
          return '<button class="tk ' + w + '" data-tok="' + g + ':' + i + '" data-tip="tok:' + g + ':' + i + '"' + (w ? ' aria-disabled="true"' : '') + '>' + img(d.row, 'rowb') + '<span class="ti">' + img(w === 'rival' ? d.lock : w === 'has' ? d.empty : t.img, 'a') + (w ? '' : img(t.hov, 'h')) + '</span><span class="tn">' + t.n + '</span><span class="te">' + t.fx.map(function (f) { return '<span>' + img(f[0]) + f[1] + '</span>'; }).join('') + '</span><span class="tc2">' + (w === 'has' ? img('img/v_check_s.png') : img(d.pt) + '<b class="' + (w === 'poor' ? 'red' : '') + '">' + TOKEN_COST[i] + '</b>') + '</span></button>';
        }).join('') + '</div>';
        if (dead) h += img('img/v_chains2.png', 'gch');
      }
      return h + '</div>';
    }).join('');
  }

  /* ---------- 天下布武：棋盘 ---------- */
  var M = 57.13, P = 36.99;
  function xy(p) { return [M + P * p[0], M + P * p[1]]; }
  function cellOf(g, i) { return ORDER[g][i] || null; }
  function drawTenka(fx) {
    var h = '<div id="board"><img class="wood" src="img/board.jpg" alt="">';
    GODS.forEach(function (g) {
      STEPS.forEach(function (s, i) {
        var c = cellOf(g, s - 1), p = xy(c), got = count(g) >= s, nx = i === nextStep(g);
        if (!got) h += (nx ? img('img/v_ring.png', 'mkr', 'left:' + p[0] + 'px;top:' + p[1] + 'px') : '') + img(G[g].glyph, 'mk' + (nx ? ' nx' : ''), 'left:' + p[0] + 'px;top:' + p[1] + 'px') + '<i class="hit" data-tip="step:' + g + ':' + i + '" style="left:' + p[0] + 'px;top:' + p[1] + 'px"></i>';
      });
      S.board[g].forEach(function (id, i) {
        var c = cellOf(g, i); if (!c) return; var p = xy(c), ms = STEPS.indexOf(i + 1) >= 0, nw = id === S.last;
        h += '<i class="st' + (nw && fx === 'open' ? ' drop' : '') + (nw ? ' new' : '') + '" data-tip="city:' + id + '" style="left:' + p[0] + 'px;top:' + p[1] + 'px">' + (nw ? img('img/fx_drop.png', 'wave') : '') + img(G[g].stones[(i * 7 + c[0]) % 4], 's') + (ms ? img('img/v_ring.png', 'mr') : '') + '</i>';
      });
    });
    var o = xy([9, 9]);
    h += '<i class="st self" data-tip="self" style="left:' + o[0] + 'px;top:' + o[1] + 'px">' + img('img/stone_self.png', 's') + '</i>';
    h += GODS.map(function (g) { return img(G[g].corner, 'co co-' + g); }).join('') + '</div>';
    var s = SEALS[S.seals], low = Math.min.apply(null, GODS.map(count));
    h += '<div id="seal" data-tip="self"><span>' + (s ? '四神各<b>' + s.at + '</b>城</span><span class="up">' + s.fx : '魔刀四印尽解') + '</span></div>';
    $('#pg-tenka').innerHTML = h;
  }

  /* ---------- 兵种升级 ---------- */
  function drawUpgrade(fx) {
    var u = unit(), T = UNITS[u.type], done = !!T.god, base = UNITS[done && u.from ? u.from : u.type], p = pure(u), five = u.tok.length === 5;
    var h = '<div id="ub"><div class="ubw"></div><div class="nf ubf"></div>';
    var X = [202, 296, 390, 484, 578];
    for (var i = 0; i < 5; i++) {
      var t = u.tok[i];
      h += '<span class="pt' + (t ? ' full' : i === u.tok.length && !done ? ' next' : '') + (fx === 'paste' && i === u.tok.length - 1 ? ' pop' : '') + '" style="left:' + X[i] + 'px;animation-delay:' + i * .12 + 's"' + (t ? ' data-tip="tok:' + t.g + ':' + t.i + '"' : '') + '>' + img(t ? G[t.g].tokens[t.i].img : p ? G[p].empty : 'img/v_empty_und.png') + '</span>';
    }
    if (!done || u.from) h += '<div class="uc1 card" data-tip="unit"><span class="ci">' + img(base.img) + '</span>' + img('img/v_card_frame.png', 'cf') + '</div><div class="cn cn1">' + base.n + '</div>';
    var god = done ? T.god : p, tgt = god ? UNITS[G[god].unit] : null;
    h += '<div class="uc2 card' + (done ? ' lit' : '') + (five && p && !done ? ' ready' : '') + '">' + (god ? img(G[god].fx, 'blaze') : '') + '<span class="ci">' + (tgt ? img(done ? tgt.big : tgt.img) : img('img/v_card_unknown.png')) + '</span>' + img('img/v_card_frame.png', 'cf') + '</div>';
    h += '<div class="cn cn2' + (done ? ' c-' + god : '') + '">' + (tgt ? tgt.n : '') + '</div>';
    h += done ? '' : btn('tbtn big', 'id="evolve"' + (five && p ? '' : ' aria-disabled="true"') + ' data-tip="evolve"', '<span>' + (five && !p ? '混搭五牌' : '蜕变') + '</span>');
    h += '</div>';
    var L = []; u.tok.forEach(function (t) { G[t.g].tokens[t.i].fx.forEach(function (f) { L.push([t.g, f]); }); });
    h += '<div id="ufx"><div class="uh"><span>' + T.n + '</span><b>赐福牌 ' + u.tok.length + ' / 5</b></div><div class="ul">' + (L.length ? L.map(fxl).join('') : '<p class="mute">尚无赐福</p>') + '</div></div>';
    var A = S.armies[curArmy], n = A.units.length, pitch = Math.min(64, (780 - 60) / (n - 1)), x0 = (780 - (pitch * (n - 1) + 60)) / 2;
    h += '<div id="army"><button class="arr l" data-army="-1"></button><div class="anm"><span>' + A.lord + '</span></div><button class="arr r" data-army="1"></button>' +
      A.units.map(function (v, i) {
        return '<button class="sc' + (i === curUnit ? ' on' : '') + '" data-unit="' + i + '" data-tip="sc:' + i + '" style="left:' + (x0 + i * pitch) + 'px;z-index:' + (i === curUnit ? 40 : i) + '">' + img(UNITS[v.type].img, 'ci') + img('img/v_card_frame.png', 'cf') + '<span class="pips">' + (UNITS[v.type].god ? '' : v.tok.map(function (t) { return img(G[t.g].sym); }).join('')) + '</span>' + img('img/v_card_sel.png', 'cs') + img('img/v_card_hov.png', 'ch') + '</button>';
      }).join('') + '</div>';
    var b = $('#pg-upgrade'); b.innerHTML = h; b.classList.toggle('evolved', fx === 'evolved');
  }
  function fxl(l) { return '<div class="fx">' + img(l[1][0]) + '<span>' + l[1][1] + '</span></div>'; }

  /* ---------- 提示框 ---------- */
  function T(t, body, ic) { return '<div class="th">' + (ic ? img(ic) : '') + '<span>' + t + '</span></div>' + (body ? '<div class="tb">' + body + '</div>' : ''); }
  function P2(s, c) { return '<p class="' + (c || '') + '">' + s + '</p>'; }
  tipFn = {
    t: function (a) { return T(a[0]); },
    close: function () { return T('返回战役'); },
    gold: function () { return T('国库', P2('每回合收入：' + S.income)); },
    open: function () { return T('四神弈局', P2('查看四神献城、里程碑，并为部队贴上赐福牌', 'mute')); },
    end: function () { return T('结束回合', GODS.map(function (g) { return '<div class="fx">' + img(G[g].pt) + '<span>' + G[g].name + '赐福：+' + gain(g) + '</span></div>'; }).join('')); },
    four: function () { return T('四神献城', GODS.map(function (g) { return '<div class="tg">' + img(G[g].sym) + '<b>' + count(g) + '</b><span class="up">' + G[g].per.map(function (p) { return p[1] + count(g) * p[2] + p[3]; }).join('　') + '</span></div>'; }).join('')); },
    god: function (a) {
      var l = S.board[a[0]].slice(-12).reverse().map(function (id) { return S.cities[id].n; }), m = count(a[0]) - l.length;
      return T(G[a[0]].name + '献城：' + count(a[0]), (l.length ? P2(l.join('、') + (m ? ' 等' : ''), 'mute') : '') + P2('每献一城，全派系部队获得：') + G[a[0]].per.map(function (p) { return '<div class="fx">' + img(p[0]) + '<span>' + p[1] + p[2] + p[3] + '</span></div>'; }).join(''), G[a[0]].sym);
    },
    res: function (a) { return T(G[a[0]].name + '赐福', P2('每回合：+' + gain(a[0])) + P2('献祭城市时获得，献城持有期间每回合增加。用于为部队贴上赐福牌', 'mute'), G[a[0]].pt); },
    step: function (a) {
      var g = a[0], i = +a[1], s = G[g].steps[i], got = i < S.claimed[g];
      return T(G[g].name + '献城：' + STEPS[i], P2(s.t) + (s.fx ? P2(s.fx, 'up') : '') + P2(got ? '已达成' : '还差' + Math.max(0, STEPS[i] - count(g)) + '城', got ? 'mute' : 'gold'), G[g].sym);
    },
    city: function (a) {
      var c = S.cities[a[0]], g = c.god;
      return T(c.n, P2('行省：' + c.p) + (g ? '<div class="fx">' + img(G[g].sym) + '<span class="iv">献给' + G[g].name + '（第' + c.turn + '回合）</span></div><div class="fx">' + img(G[g].pt) + '<span>每回合' + G[g].name + '赐福：+' + (c.seat ? YIELD.seat : YIELD.town) + '</span></div>' : P2('尚未献祭', 'mute')));
    },
    self: function () {
      return T('魔刀', SEALS.map(function (s, i) { return '<div class="sl' + (i < S.seals ? ' got' : '') + '"><b>四神各' + s.at + '城</b><span>' + s.t + '<br><em>' + s.fx + '</em></span></div>'; }).join(''));
    },
    offer: function (a) {
      var g = a[0], c = S.cities[sel], k = cost(g);
      if (c.god === g) return T('已献给' + G[g].name, P2('每回合' + G[g].name + '赐福：+' + (c.seat ? YIELD.seat : YIELD.town), 'up'), G[g].sym);
      return T((c.god ? '改献' : '献给') + G[g].name, P2(G[g].name + '献城：' + count(g) + ' → ' + (count(g) + 1)) + (c.rewarded ? P2('此城已领过献祭赐福', 'mute') : P2(G[g].name + '赐福：+' + (c.seat ? BOON.seat : BOON.town), 'up')) + P2('每回合' + G[g].name + '赐福：+' + (c.seat ? YIELD.seat : YIELD.town), 'up') + (S.gold < k ? P2('资金不足', 'red') : ''), G[g].sym);
    },
    tok: function (a) {
      var g = a[0], i = +a[1], t = G[g].tokens[i], w = canPaste(unit(), g, i);
      return T(G[g].name + '赐福：『' + t.n + '』', t.fx.map(fxline).join('') + (w === 'rival' ? P2('与' + G[RIVAL[g]].name + '赐福不能共存', 'red') : w === 'poor' ? P2(G[g].name + '赐福不足：需要' + TOKEN_COST[i], 'red') : w === 'full' ? P2('赐福牌已满', 'red') : w === 'has' ? P2('已贴上', 'mute') : ''), G[g].sym);
    },
    unit: function () { var u = unit(); return T(UNITS[u.type].n, P2('赐福牌：' + u.tok.length + ' / 5')); },
    sc: function (a) { var u = S.armies[curArmy].units[+a[0]]; return T(UNITS[u.type].n, u.tok.length ? u.tok.map(function (t) { return G[t.g].tokens[t.i].fx.map(fxline).join(''); }).join('') : P2('尚无赐福', 'mute')); },
    evolve: function () {
      var u = unit(), p = pure(u);
      if (u.tok.length === 5 && !p) return T('混搭五牌', P2('保留全部赐福，部队不会蜕变', 'mute'));
      return T('蜕变', p ? P2(UNITS[u.type].n + ' → ' + UNITS[G[p].unit].n) + P2('集齐' + G[p].name + '的5张赐福牌', u.tok.length === 5 ? 'mute' : 'red') : P2(u.tok.length ? '两神混搭，无法蜕变' : '集齐同一神的5张赐福牌', 'red'));
    },
    undo: function () { return T('撤销', P2('收回本回合最后贴上的赐福牌', 'mute')); },
    help: function () {
      return view === 'tenka' ? T('天下布武', P2('在战役地图上选中自己的城市，可将其献给四神之一，城市仍归己方治理') + P2('献城数不会消耗。每献一城，全派系部队获得对应加成') + P2('同一座城只在首次献祭时获得立即赐福'))
        : T('兵种升级', P2('每支部队最多贴5张赐福牌') + P2('恐虐与色孽不能共存，奸奇与纳垢不能共存') + P2('同一神的5张集齐后，部队可蜕变为该神的专属部队'));
    }
  };
  var tipEl = $('#tip'), scale = 1, ox = 0, oy = 0, hover = null;
  function showTip(el, e) {
    var a = el.getAttribute('data-tip').split(':'), f = tipFn[a[0]]; if (!f) return;
    var html = f(a.slice(1)); if (!html) return; tipEl.innerHTML = html; tipEl.style.display = 'block'; moveTip(e);
  }
  function moveTip(e) {
    var x = (e.clientX - ox) / scale + 22, y = (e.clientY - oy) / scale + 20, w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    if (x + w > 1910) x -= w + 40; if (y + h > 1070) y = Math.max(8, 1070 - h); tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
  }
  function hideTip() { tipEl.style.display = 'none'; hover = null; }

  /* ---------- 弹窗 ---------- */
  function confirmOffer(g) {
    var c = S.cities[sel], k = cost(g), d = G[g]; if (c.god === g || S.gold < k) return;
    var L = '<div class="fx">' + img('img/v_income.png') + '<span class="iv">花费：' + k + '</span></div><div class="fx">' + img(d.sym) + '<span class="iv">' + d.name + '献城：' + count(g) + ' → ' + (count(g) + 1) + '</span></div>';
    if (c.god) L += '<div class="fx">' + img(G[c.god].sym) + '<span class="iv">' + G[c.god].name + '献城：' + count(c.god) + ' → ' + (count(c.god) - 1) + '</span></div>';
    if (!c.rewarded) L += '<div class="fx">' + img(d.pt) + '<span>' + d.name + '赐福：+' + (c.seat ? BOON.seat : BOON.town) + '</span></div>';
    L += '<div class="fx">' + img(d.pt) + '<span>每回合' + d.name + '赐福：+' + (c.seat ? YIELD.seat : YIELD.town) + '</span></div>';
    modal('<div class="dlg nf"><div class="tile"></div><div class="dt"><span>' + (c.god ? c.n + '改献' + d.name : '将' + c.n + '献给' + d.name) + '</span></div><div class="dorb">' + img(d.orb, 'o') + img('img/v_frame_orb.png', 'f') + '</div><div class="dl">' + L + '</div>' +
      btn('rbtn rl', 'id="yes" style="left:196px"', img('img/v_check.png')) + btn('rbtn rl', 'id="no" style="left:281px"', img('img/v_cross.png')) + '</div>');
    $('#yes').onclick = function () { closeModal(); var r = offer(sel, g); render(); bump(g); rite(g, r); };
    $('#no').onclick = closeModal;
  }
  // 献祭完成时，神徽在城上空显现，随后才弹里程碑
  function rite(g, r) {
    var c = STAGE.filter(function (x) { return x.id === sel; })[0], e = document.createElement('div');
    e.className = 'rite'; e.style.left = (c.x + 120) + 'px'; e.style.top = (c.y - 90) + 'px'; e.innerHTML = img('img/fx_drop.png', 'rf') + img(G[g].fin, 'rb');
    $('#pg-campaign').appendChild(e); setTimeout(function () { e.remove(); }, 1700);
    if (r && (r.steps.length || r.seal)) setTimeout(function () { queue(r); }, 1100);
  }
  function queue(r) {
    var q = r.steps.map(function (x) { return function (next) {
      var d = G[x.g]; popup(d.name + '：第' + x.at + '城', d.ev, d.line, x.st.t + (x.st.fx ? '　' + x.st.fx : ''), x.st.unit ? UNITS[x.st.unit].img : null, next); }; });
    if (r.seal) q.push(function (next) { popup(r.seal.t, 'img/v_ev_und.png', '四股魔风同时灌进刀身。刃上的封印崩开一道裂口，焦黑的铁里透出暗红的光。', r.seal.fx, null, next); });
    (function run() { var f = q.shift(); if (f) f(run); })();
  }
  function popup(t, pic, text, eff, card, next) {
    modal('<div class="evp nf"><div class="tile"></div><div class="et"><span>' + t + '</span></div><div class="epic nf">' + img(pic) + (card ? '<div class="ecard">' + img(card) + img('img/v_card_frame.png', 'cf') + '</div>' : '') + '</div><div class="etx"><p>' + text + '</p></div><div class="eff"><span class="up">' + eff + '</span></div>' + btn('tbtn big', 'id="ok"', '<span>收下</span>') + '</div>');
    $('#ok').onclick = function () { closeModal(); next(); };
  }
  function modal(h) { $('#modal').innerHTML = '<div class="full dim"></div>' + h; $('#modal').style.display = 'block'; hideTip(); }
  function closeModal() { $('#modal').style.display = 'none'; $('#modal').innerHTML = ''; }
  function bump(g) { var e = $('.g4[data-c="' + g + '"]'); if (e) e.classList.add('bump'); }

  /* ---------- 总绘制与导航 ---------- */
  function render(fx) {
    var up = view === 'upgrade', big = view !== 'campaign';
    $('#panel').style.display = big ? 'block' : 'none';
    drawCampaign();
    if (big) {
      $('#tab-tenka').classList.toggle('on', !up); $('#tab-upgrade').classList.toggle('on', up);
      $('#pg-tenka').style.display = up ? 'none' : 'block'; $('#pg-upgrade').style.display = up ? 'block' : 'none';
      $('#ptools').innerHTML = btn('rbtn rs', 'style="left:1778px;top:44px" data-tip="help"', img('img/v_quest.png')) +
        btn('rbtn rs', 'style="left:1724px;top:44px" data-tip="t:重置" id="btn-reset2"', img('img/v_reset.png')) +
        (up ? btn('rbtn rs', 'style="left:1670px;top:44px" data-tip="undo" id="btn-undo"' + (undo.length ? '' : ' aria-disabled="true"'), img('img/v_undo.png')) : '');
      drawGods(); if (up) drawUpgrade(fx); else drawTenka(fx);
    }
  }
  function go(v, keep) {
    if (['campaign', 'tenka', 'upgrade'].indexOf(v) < 0) v = 'campaign';
    view = v; hideTip(); if (!keep && location.hash !== '#' + v) location.hash = v; render('open');
  }
  function reset(late) { S = fresh(late); sel = 'fuzhou'; curArmy = 0; curUnit = 0; undo = []; busy = false; closeModal(); render(); }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-city],[data-go]'); if (!t || t.getAttribute('aria-disabled') === 'true') return;
    var a = function (k) { return t.getAttribute(k); };
    if (t.id === 'close') return go('campaign');
    if (t.id === 'end') return endTurn();
    if (t.id === 'btn-reset' || t.id === 'btn-reset2') return reset(false);
    if (t.id === 'btn-undo') return unpaste();
    if (t.id === 'evolve') return evolve();
    if (a('data-go')) return go(a('data-go'));
    if (a('data-city')) { sel = a('data-city'); hideTip(); return render(); }
    if (a('data-offer')) return confirmOffer(a('data-offer'));
    if (a('data-tok')) { var p = a('data-tok').split(':'); if (paste(p[0], +p[1])) hideTip(); return; }
    if (a('data-unit')) { if (busy) return; curUnit = +a('data-unit'); return render(); }
    if (a('data-army')) { if (busy) return; curArmy = (curArmy + +a('data-army') + S.armies.length) % S.armies.length; curUnit = 0; return render(); }
  });
  document.addEventListener('mouseover', function (e) { var t = e.target.closest('[data-tip]'); if (t === hover) return; hideTip(); if (t) { hover = t; showTip(t, e); } });
  document.addEventListener('mousemove', function (e) { if (hover) { if (!document.contains(hover)) hideTip(); else moveTip(e); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if ($('#modal').style.display === 'block') { var n = $('#no'); if (n) n.click(); } else if (view !== 'campaign') go('campaign'); } });
  window.addEventListener('hashchange', function () { go(location.hash.slice(1), true); });
  function fit() { scale = Math.min(innerWidth / 1920, innerHeight / 1080); ox = (innerWidth - 1920 * scale) / 2; oy = (innerHeight - 1080 * scale) / 2; var s = $('#stage').style; s.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + scale + ')'; }
  window.addEventListener('resize', fit); fit();
  window.KUZE = { get state() { return S; }, reset: reset, offer: offer, count: count, gain: gain, unit: unit, render: render };
  // 预载四神与兵牌素材，切换画面时不闪
  (function pre(o) { for (var k in o) { if (typeof o[k] === 'string') { if (/^img\//.test(o[k])) new Image().src = o[k]; } else if (o[k] && typeof o[k] === 'object') pre(o[k]); } })({ g: G, u: UNITS });
  reset(/[?&]late/.test(location.search)); go(location.hash.slice(1) || 'campaign', true);
})();
