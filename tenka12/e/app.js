(function () {
  'use strict';
  var S, view = 'campaign', busy = false, queue = [], tips = {}, tipN = 0;
  function $(s) { return document.querySelector(s); }
  function el(cls, html, css) { var d = document.createElement('div'); if (cls) d.className = cls; if (html != null) d.innerHTML = html; if (css) d.style.cssText = css; return d; }
  function im(src, cls) { return '<img src="' + src + '"' + (cls ? ' class="' + cls + '"' : '') + ' alt="">'; }
  function num(n) { return String(n); }
  function tip(node, fn) { var id = 't' + (++tipN); tips[id] = fn; node.setAttribute('data-tip', id); return node; }
  function city(id) { return S.cities.filter(function (c) { return c.id === id; })[0]; }

  /* ---------- 规则 ---------- */
  function count(g) { return S.base[g] + S.cities.filter(function (c) { return c.god === g; }).length; }
  function income(g) { return S.baseInc[g] + S.cities.reduce(function (a, c) { return a + (c.god === g ? out(c) : 0); }, 0); }
  function out(c) { return c.cap ? 10 : 5; }
  function first(c) { return c.cap ? 40 : 20; }
  function cost(g) { return COST_BASE + COST_STEP * count(g); }
  function minAll() { return Math.min.apply(null, ORDER.map(count)); }
  function step(g, i) { return STEPS[i % 5] + (i >= 5 ? ROUND : 0); }
  function reward(g, i) { return i < 5 ? GODS[g].miles[i] : (i === 9 ? { t: 'cap', s: '部队容量：' + GODS[g].elite.name + '+5' } : { t: 'unit', s: '招募：' + GODS[g].elite.name }); }
  function nextMile(g) { var n = count(g); for (var i = 0; i < 10; i++) if (step(g, i) > n && S.claimed[g].indexOf(i) < 0) return i; return -1; }
  function settle(g, quiet) {
    var got = [], n = count(g), i;
    for (i = 0; i < 10; i++) if (n >= step(g, i) && S.claimed[g].indexOf(i) < 0) {
      S.claimed[g].push(i); var r = reward(g, i); got.push({ g: g, n: step(g, i), r: r });
      if (!quiet && r.t === 'unit' && S.army.length < 20) { S.army.push({ k: 'elite', g: g, b: [0, 1, 2, 3, 4].map(function (n) { return [g, n]; }) }); }
    }
    for (i = 0; i < 5; i++) if (minAll() >= UNION_STEPS[i] && S.union.indexOf(i) < 0) { S.union.push(i); got.push({ g: null, n: UNION_STEPS[i], r: { t: 'all', s: UNION[i] } }); }
    return got;
  }
  function sacrifice(id, g) {
    var c = city(id); if (!c || c.god === g || S.gold < cost(g)) return null;
    var fresh = !c.done, from = c.god; S.gold -= cost(g); c.god = g; c.done = true;
    if (fresh) S.res[g] += first(c);
    S.log.unshift({ i: GODS[g].brass, a: from ? '改献城市' : '城市献祭', b: c.name + '，归于' + GODS[g].name, c: id });
    return { first: fresh, got: settle(g) };
  }
  function endTurn() { S.turn++; S.gold += S.income; ORDER.forEach(function (g) { S.res[g] += income(g); }); }
  function has(u, g) { return u.b.some(function (x) { return x[0] === g; }); }
  function why(u, g, i) {
    if (!u || u.k === 'lord' || u.k === 'yucho') return 'fixed';
    if (u.b.some(function (x) { return x[0] === g && x[1] === i; })) return 'on';
    if (u.g) return 'done';
    if (u.b.length >= 5) return 'full';
    if (has(u, GODS[g].rival)) return 'rival';
    if (S.res[g] < BLESS_COST[i]) return 'poor';
    return '';
  }
  function bless(ui, g, i) {
    var u = S.army[ui]; if (why(u, g, i)) return false;
    S.res[g] -= BLESS_COST[i]; u.b.push([g, i]);
    if (u.b.length === 5 && u.b.every(function (x) { return x[0] === g; })) { u.g = g; return 'evolve'; }
    return 'ok';
  }
  function info(u) { return u.g ? GODS[u.g].elite : UNITS[u.k]; }

  /* ---------- 战役 ---------- */
  function scoreHTML() { return ORDER.map(function (g) { return '<div class="n" data-g="' + g + '">' + im(GODS[g].small) + '<b>' + count(g) + '</b></div>'; }).join('<span>:</span>'); }
  function drawCampaign() {
    var c = city(S.sel), i;
    $('#gold').textContent = num(S.gold); $('#income').textContent = num(S.income); $('#turn').textContent = S.turn;
    $('#score').innerHTML = scoreHTML();
    [].forEach.call($('#score').children, function (n) { var g = n.getAttribute('data-g'); if (g) tip(n, function () { return godTip(g); }); });
    var box = $('#cities'); box.innerHTML = '';
    S.cities.forEach(function (o) {
      var w = o.name.length * 17 + 62;
      var d = el('city' + (o.id === S.sel ? ' sel' : ''), '<div class="sc" style="width:' + w + 'px">' + o.name + '</div>' + (o.cap ? im('img/citybar_capital_wh3_dlc20_chs_chaos.png', 'cap') : '') +
        '<div class="sh">' + im('img/mon_44.png', 'm') + im('img/faction_icon_frame.png', 'f') + '</div>' + im('img/settlement_wall_integrity_green.png', 'wall') +
        (o.god ? '<div class="gd" style="left:' + (38 + w) + 'px">' + im(GODS[o.god].ring) + im(GODS[o.god].small) + '</div>' : ''), 'left:' + o.x + 'px;top:' + o.y + 'px');
      d.setAttribute('data-city', o.id); tip(d, function () { return cityTip(o); });
      d.onclick = function () { S.sel = o.id; drawCampaign(); }; box.appendChild(d);
    });
    /* 左侧面板 */
    $('#off-city').textContent = c.name;
    $('#off-state').innerHTML = c.god ? '<span class="g">已归' + GODS[c.god].name + '</span>' : '<span class="dim">尚未献祭</span>';
    box = $('#off-btns'); box.innerHTML = '';
    ORDER.forEach(function (g) {
      var mine = c.god === g, poor = S.gold < cost(g), d = el('o1', '<button class="rb rb-m' + (mine ? ' sel' : poor ? ' off' : '') + '" data-off="' + g + '">' + im(GODS[g].brass) + '</button>' +
        (mine ? '<div class="cost g">' + im(GODS[g].res) + '+' + out(c) + '</div>' : '<div class="cost' + (poor ? ' r' : '') + '">' + im('img/icon_treasury.png') + num(cost(g)) + '</div>'), 'left:' + ORDER.indexOf(g) * 59 + 'px');
      d.querySelector('button').onclick = function () { if (!mine && !poor) ask(c, g); };
      tip(d, function () { return offerTip(c, g); }); box.appendChild(d);
    });
    $('#inc-v').textContent = num(c.inc);
    var cor = [['khorne', 'img/icon_corruption_kho.png'], ['tzeentch', 'img/icon_corruption_tze.png'], ['nurgle', 'img/icon_corruption_nur.png'], ['slaanesh', 'img/icon_corruption_sla.png'], ['', 'img/icon_corruption_chs.png'], ['', 'img/icon_corruption_vmp.png'], ['', 'img/icon_corruption_skv.png']];
    $('#cor').innerHTML = cor.map(function (k, n) { var v = k[0] && c.god === k[0] ? 12 : 0; return '<div class="' + (v ? '' : 'z') + '" style="left:' + n * 32 + 'px">' + im(k[1]) + v + '</div>'; }).join('');
    /* 行省 */
    $('#prov-name').textContent = c.prov;
    var list = S.cities.filter(function (o) { return o.prov === c.prov && (o.id === c.id || (c.cap ? o.id === 'zandri' : o.cap)); });
    list.sort(function (a, b) { return (b.cap ? 1 : 0) - (a.cap ? 1 : 0); });
    box = $('#prov-cities'); box.innerHTML = '';
    list.forEach(function (o) {
      var cols = o.cap ? 4 : 2, d = el('pc' + (o.id === c.id ? ' sel' : ''), (o.cap ? im('img/settlement_capital_plaque.png', 'pcap') : '') + '<div class="nm">' + o.name + '</div>' + (o.god ? im(GODS[o.god].small, 'gd') : ''), 'width:' + (cols * 72 + (o.cap ? 0 : 40)) + 'px');
      o.blds.forEach(function (b, n) {
        var x = (n % cols) * 72 + 4 + (o.cap ? 0 : 20), y = 48 + Math.floor(n / cols) * 70;
        d.appendChild(el('slot', b[0] === 'dig' ? im('img/icon_develop_slot.png') : b[0] === 'lock' ? im('img/padlock.png', 'lk') : im(b[0]) + im(b[1] === 1 ? 'img/settlement_silver_numeral_1.png' : b[1] === 2 ? 'img/settlement_silver_numeral_2.png' : 'img/settlement_silver_numeral_3.png', 'num'), 'left:' + x + 'px;top:' + y + 'px'));
      });
      d.onclick = function () { S.sel = o.id; drawCampaign(); }; box.appendChild(d);
    });
    /* 事件 */
    box = $('#feed-list'); box.innerHTML = '';
    S.log.concat([{ i: 'img/icon_events.png', a: '占领城镇', b: '喀穆里，大幽冥河三角洲', c: 'khemri' }, { i: 'img/icon_missions.png', a: '任务发布！', b: '天下布武' }, { i: 'img/icon_missions.png', a: '任务发布！', b: '雪耻上洛' }]).slice(0, 4).forEach(function (e) {
      var d = el('ev', '<button class="rb rb-s">' + im(e.i) + '</button><b>' + e.a + '</b>' + e.b); if (e.c) d.onclick = function () { S.sel = e.c; drawCampaign(); }; box.appendChild(d);
    });
    var mini = $('#mini'); [].slice.call(mini.querySelectorAll('.c')).forEach(function (n) { n.remove(); });
    S.cities.forEach(function (o) { var d = el('c', im('img/settlement_wall_integrity_green.png'), 'left:' + (44 + o.x * 0.105) + 'px;top:' + (22 + o.y * 0.175) + 'px'); mini.insertBefore(d, $('#cam')); });
  }
  function godTip(g) {
    var n = count(g), i = nextMile(g), G = GODS[g];
    return '<h4>' + G.name + '献城数：' + n + '</h4>' + G.bonus.map(function (b) { return '<p>' + im(b[0]) + '<span class="g">' + b[1] + '：+' + n + '%</span></p>'; }).join('') +
      (i >= 0 ? '<p class="y">' + step(g, i) + '座　' + reward(g, i).s + '</p>' : '') + '<p>' + im(G.res) + '<span class="c">' + S.res[g] + '</span><span class="g">(+' + income(g) + ')</span></p>';
  }
  function cityTip(c) {
    return '<h4 class="hh">' + im('img/mon_44.png') + c.name + '</h4><p>行省：' + c.prov + '</p>' + (c.god ? '<p>' + im(GODS[c.god].small) + '<span class="c">已归' + GODS[c.god].name + '</span></p><p>' + im(GODS[c.god].res) + '<span class="g">每回合+' + out(c) + '</span></p>' : '<p>尚未献祭</p>');
  }
  function offerTip(c, g) {
    var G = GODS[g], n = count(g), i = nextMile(g), h = '<h4>献祭给' + G.name + '</h4>';
    if (c.god === g) return '<h4>' + c.name + '已归' + G.name + '</h4><p>' + im(G.res) + '<span class="g">每回合+' + out(c) + '</span></p>';
    h += '<p>' + im('img/icon_treasury.png') + '<span class="' + (S.gold < cost(g) ? 'r' : 'c') + '">' + num(cost(g)) + '</span></p>';
    if (!c.done) h += '<p>' + im(G.res) + '<span class="g">立即获得' + first(c) + '</span></p>';
    h += '<p>' + im(G.res) + '<span class="g">每回合+' + out(c) + '</span></p>' + G.bonus.map(function (b) { return '<p>' + im(b[0]) + '<span class="g">' + b[1] + '：+1%</span></p>'; }).join('');
    if (c.god) h += '<p class="w r">' + GODS[c.god].name + '将失去此城。首次献祭的奖励不会再次发放</p>';
    if (i >= 0 && step(g, i) === n + 1) h += '<p class="y">里程碑：' + reward(g, i).s + '</p>';
    if (S.gold < cost(g)) h += '<p class="r">金币不足</p>';
    return h;
  }
  function ask(c, g) {
    var G = GODS[g], i = nextMile(g), n = count(g), m = $('#modal');
    var h = '<div class="veil"></div><div class="dlg" style="top:340px;height:' + (c.done ? 296 : 304) + 'px"><div class="bd"></div><div class="tx"><h2>将' + c.name + (c.god ? '改献' : '献祭给') + G.name + '？</h2>' +
      '<p>' + im('img/icon_treasury.png') + '<span>' + num(cost(g)) + '</span></p><div class="sep"></div>' +
      (c.done ? '<p class="dim">此城已领过首次献祭的奖励</p>' : '<p>' + im(G.res) + '<span class="g">立即获得' + first(c) + '，每回合+' + out(c) + '</span></p>') +
      (c.done ? '<p>' + im(G.res) + '<span class="g">每回合+' + out(c) + '</span></p>' : '') +
      '<p>' + im(G.small) + '<span>' + n + '</span><span class="dim">→</span><span class="g">' + (n + 1) + '座</span></p>' +
      (i >= 0 && step(g, i) === n + 1 ? '<p class="o">里程碑　' + reward(g, i).s + '</p>' : '') +
      '</div><button class="rb rb-l" id="yes" style="left:164px">' + im('img/icon_check.png') + '</button><button class="rb rb-l" id="no" style="left:254px">' + im('img/icon_cross.png') + '</button></div>';
    m.innerHTML = h; m.classList.add('on'); hideTip();
    $('#no').onclick = closeModal;
    $('#yes').onclick = function () {
      closeModal(); var r = sacrifice(c.id, g); if (!r) return; drawCampaign();
      var n = $('#score [data-g=' + g + ']'); n.classList.add('pop'); plume($('#mapfx'), G.fx, c.x - 40, c.y + 96, 260, 2200);
      if (r.got.length) { queue = r.got.slice(); setTimeout(showEvent, 1100); }
    };
  }
  function closeModal() { var m = $('#modal'); m.classList.remove('on'); m.innerHTML = ''; }
  function showEvent() {
    var q = queue.shift(), m = $('#modal'); if (!q) return; hideTip();
    var G = q.g && GODS[q.g], unit = q.r.t === 'unit';
    var pic = G ? G.ev : 'img/ev_undivided.jpg', txt = G ? '钟面上又烧亮了一整排乳钉。' + G.name + '收下了这' + q.n + '座城，并如约付账。' : '四神各得' + q.n + '城，谁也不比谁多。久世景隆坐在中间，把四条锁链都攥在手里。';
    m.innerHTML = '<div class="veil"></div><div class="evt"><div class="bd"></div><div class="tt">' + (G ? G.name + '的酬谢' : '四神均势') + '</div><div class="pic"></div><div class="pf"></div>' +
      (unit ? '<div class="card">' + im(G.elite.big) + im('img/unit_card_frame_plain.png') + '</div>' : '') +
      '<div class="tx"><div>' + txt + '</div></div><div class="rw">' + im(G ? G.small : 'img/auth_undivided_icon.png') + '<span>' + q.r.s + '</span></div><button class="lbtn" id="evok">收下</button></div>';
    m.querySelector('.pic').style.backgroundImage = fixUrl('url(' + pic + ')'); m.classList.add('on');
    $('#evok').onclick = function () { closeModal(); if (queue.length) showEvent(); };
  }
  function plume(box, src, x, bottom, w, ms) {
    var n = new Image(); n.className = 'plume'; n.src = src; n.style.cssText = 'left:' + (x - w / 2) + 'px;width:' + w + 'px;bottom:' + (box.offsetHeight - bottom) + 'px;transform-origin:50% 100%'; box.appendChild(n);
    n.animate([{ opacity: 0, transform: 'scale(.7,.2)' }, { opacity: 1, transform: 'scale(1,1)', offset: .22 }, { opacity: .95, transform: 'scale(1.03,1.12)', offset: .6 }, { opacity: 0, transform: 'scale(1.08,1.3)' }], { duration: ms, easing: 'ease-out', fill: 'both' });
    setTimeout(function () { n.remove(); }, ms + 60);
  }

  /* ---------- 天下布武：钟面 ---------- */
  var CX = 940;
  function arc(x, y) { var t = Math.max(0, Math.min(1, (y - 22) / 488)), k = 123 + (45 - 123) * t, d = (x - CX) / 748; return y + k * d * d; }
  function slots(z, row) {   /* 某区某排从左到右的位置：前面是乳钉，最后一个是里程碑 */
    var m = ROWS[row] + 1, a = [], i, y = 252 + row * 51, x, v, s;
    for (i = 0; i < m; i++) {
      if (z === 1 || z === 2) { x = (z === 1 ? 708 : 1172) + (i - (m - 1) / 2) * 47; s = 1; }
      else { v = 4 - m / 2 + i; if (z === 0) v = 8 - 1 - v; x = 1422 + 38 * (v + .5) - (v + .5) * (v + .5) - (4 - row) * 5; s = (38 - 2 * (v + .5)) / 44; if (z === 0) x = 2 * CX - x; }
      a.push({ x: x, y: arc(x, y), s: s });
    }
    return a;
  }
  var ZX = [310, 708, 1172, 1570], HX = [344, 708, 1172, 1536];
  /* 某神的城越多，那一区的钟铜烧得越透：先是边缘透光，十二座以后开始开裂 */
  function heatOf(n) { return [n ? Math.min(.88, .1 + n * .066) : 0, Math.max(0, Math.min(.55, (n - 11) * .026))]; }
  function drawHeat(old) {
    var box = $('#heat'); if (!box.children.length) ORDER.forEach(function (g, z) { box.appendChild(el('ht glow z' + z)); box.appendChild(el('ht burn z' + z)); });
    ORDER.forEach(function (g, z) {
      var a = box.children[z * 2], b = box.children[z * 2 + 1], h = heatOf(old ? old[g] : count(g)), k = heatOf(count(g));
      a.style.transition = b.style.transition = 'none'; a.style.opacity = h[0]; b.style.opacity = h[1]; void a.offsetWidth;
      a.style.transition = b.style.transition = 'opacity 1.6s ease-out .6s'; a.style.opacity = k[0]; b.style.opacity = k[1];
    });
  }
  function drawTenka(fresh) {
    var box = $('#zones'); box.innerHTML = ''; drawHeat(fresh);
    ORDER.forEach(function (g, z) {
      var G = GODS[g], n = count(g), k = 0, round2 = n > ROUND, over = Math.min(n, 50) - ROUND, old = fresh ? fresh[g] : n, hy = arc(HX[z], 126);
      box.appendChild(tip(el('zh', im(G.emblem) + '<div><div class="nm">' + G.name + '</div><div class="ct" data-count="' + g + '">' + n + '</div></div>', 'left:' + HX[z] + 'px;top:' + (hy + (z % 3 ? 0 : -8)) + 'px'), function () { return ladderTip(g); }));
      for (var r = 0; r < 5; r++) {
        var p = slots(z, r);
        for (var i = 0; i < ROWS[r]; i++, k++) {
          var lit = k < n, two = round2 && k < over, isNew = lit && (n <= ROUND ? k >= old : two && k + ROUND >= old);
          box.appendChild(el('stud' + (isNew ? ' new' : ''), im('img/stud_off.png') + (lit ? im(two ? G.stud2 : G.stud, 'lit') : ''), 'left:' + p[i].x + 'px;top:' + p[i].y + 'px;transform:scaleX(' + p[i].s.toFixed(3) + ')'));
          if (isNew) flare(g, p[i], k - old);
        }
        mile(box, g, r + (n >= ROUND && S.claimed[g].indexOf(4) >= 0 ? 5 : 0), p[ROWS[r]]);
      }
      var ni = nextMile(g), t = S.claimed[g].indexOf(4) >= 0 ? G.miles[4].s : '';
      box.appendChild(tip(el('zt', G.bonus.map(function (b) { return '<p class="' + (n ? 'g' : 'dim') + '">' + im(b[0]) + b[1] + '：+' + n + '%</p>'; }).join('') + (t ? '<p class="g">' + t + '</p>' : '') +
        '<div class="sep"></div><div class="nx">下一个里程碑' + (ni < 0 ? '' : '　<b>' + step(g, ni) + '座</b>') + '</div><div class="nv">' + (ni < 0 ? '诸般恩赐已尽' : reward(g, ni).s) + '</div>' +
        '<p class="rs">' + im(G.res) + '<span data-res="' + g + '">' + S.res[g] + '</span><span class="' + (income(g) ? 'g' : 'dim') + '">(+' + income(g) + ')</span></p>', 'left:' + ZX[z] + 'px;top:' + (t ? (z % 3 ? 558 : 590) : (z % 3 ? 570 : 602)) + 'px'), function () { return resTip(g); }));
    });
    var m = minAll(), ui = -1, done = S.union.slice().sort().map(function (i) { return '<span class="g">' + UNION[i] + '</span>'; });
    for (var i = 0; i < 5; i++) if (S.union.indexOf(i) < 0) { ui = i; break; }
    $('#union').innerHTML = '<div class="l"><div class="big">四神均势</div>' + (done.length ? done.join('　') : '<span class="dim">四神尚未各得一城</span>') + '</div><div class="rr"><div class="nx">下一个里程碑' + (ui < 0 ? '' : '　<b>各' + UNION_STEPS[ui] + '座</b>') + '</div>' + (ui < 0 ? '诸般恩赐已尽' : UNION[ui]) + '</div>';
    var hot = tip(el('hot', '', 'left:850px;top:785px;width:180px;height:180px'), function () {
      return '<h4>四神均势</h4><p>以献城最少的一神计算：<span class="c">' + m + '</span></p>' + UNION.map(function (s, i) { return '<p>' + (S.union.indexOf(i) >= 0 ? im('img/icon_check_22px.png') : im('img/icon_padlock.png')) + '<span class="' + (S.union.indexOf(i) >= 0 ? 'g' : '') + '">各' + UNION_STEPS[i] + '座　' + s + '</span></p>'; }).join('');
    }); $('#union').appendChild(hot);
  }
  function mile(box, g, i, p) {
    var ok = S.claimed[g].indexOf(i) >= 0, nx = nextMile(g) === i;
    box.appendChild(tip(el('mile' + (ok ? ' ok' : nx ? ' next' : ''), '<img src="' + (ok ? GODS[g].ring : 'img/gold_frame.png') + '" alt="" style="transform:scaleX(' + Math.min(1, p.s * 1.15).toFixed(3) + ')"><span>' + step(g, i) + '</span>', 'left:' + p.x + 'px;top:' + p.y + 'px'), function () {
      return '<h4>里程碑：' + step(g, i) + '座</h4><p class="' + (ok ? 'g' : '') + '">' + reward(g, i).s + '</p>';
    }));
  }
  function ladderTip(g) {
    var b = S.claimed[g].indexOf(4) >= 0 ? 5 : 0, h = '<h4>' + GODS[g].name + '献城数：' + count(g) + '</h4>';
    for (var i = b; i < b + 5; i++) { var ok = S.claimed[g].indexOf(i) >= 0; h += '<p>' + im(ok ? 'img/icon_check_22px.png' : 'img/icon_padlock.png') + '<span class="' + (ok ? 'g' : '') + '">' + step(g, i) + '座　' + reward(g, i).s + '</span></p>'; }
    return h;
  }
  function resTip(g) {
    return '<h4>' + GODS[g].name + '赐福</h4><p>' + im(GODS[g].res) + '<span class="c">' + S.res[g] + '</span><span class="g">(+' + income(g) + ')</span></p><p class="w">在兵种升级中为部队贴上' + GODS[g].name + '的赐福牌</p>';
  }
  function flare(g, p, nth) {
    setTimeout(function () {
      if (view !== 'tenka') return; var b = $('#bell-fx'); plume(b, GODS[g].fx, p.x, p.y + 26, 190, 1700);
      if (!nth) { var r = el('ring', '', 'left:' + (CX - 350) + 'px;top:525px'); b.appendChild(r); setTimeout(function () { r.remove(); }, 1750); var t = $('#v-tenka'); t.classList.remove('toll'); void t.offsetWidth; t.classList.add('toll'); }
    }, 420 + nth * 160);
  }

  /* ---------- 兵种升级：钟入 ---------- */
  var BPOS = { khorne: [18, 132], tzeentch: [18, 490], slaanesh: [1368, 132], nurgle: [1368, 490] };
  function drawBlocks() {
    var box = $('#blocks'), u = S.army[S.unit]; box.innerHTML = '';
    ORDER.forEach(function (g) {
      var G = GODS[g], lock = has(u, G.rival), d = el('blk' + (lock ? ' locked' : ''), '<div class="bg"></div><div class="st"></div><div class="hd">' + im(G.pts, 'e') + G.name +
        '<div class="rs">' + im(G.res) + '<span data-res2="' + g + '">' + S.res[g] + '</span><span class="g">(+' + income(g) + ')</span></div></div>', 'left:' + BPOS[g][0] + 'px;top:' + BPOS[g][1] + 'px');
      d.setAttribute('data-blk', g); d.querySelector('.bg').style.backgroundImage = fixUrl('url(' + G.boon + ')');
      G.bless.forEach(function (b, i) {
        var w = why(u, g, i), r = el('row ' + (w === 'on' ? 'on' : w === '' ? 'can' : w === 'poor' ? 'poor cant' : 'cant'), '<div class="hl"></div>' + im(w === 'on' ? b.on : b.a, 'ic') + '<div class="nm">' + b.n + '</div><div class="ef">' + im(b.i) + b.e + '</div>' +
          (w === 'on' ? im('img/icon_check_green_22px.png', 'tk') : '<div class="ct">' + im(G.res) + '<b>' + BLESS_COST[i] + '</b></div>'), 'top:' + (52 + i * 57) + 'px');
        r.setAttribute('data-bless', g + i); tip(r, function () { return blessTip(u, g, i, w); });
        if (w === '') { r.onmouseenter = function () { r.querySelector('.ic').src = b.hv; }; r.onmouseleave = function () { r.querySelector('.ic').src = b.a; }; }
        r.onclick = function () { doBless(g, i); }; d.appendChild(r);
      });
      d.appendChild(tip(el('goal', '<div class="c">' + im(G.elite.card) + im('img/unit_card_frame_plain.png') + '</div><span>蜕变为</span><b>' + G.elite.name.replace('极乐', '极乐<br>').replace('魔焰', '魔焰<br>') + '</b>'), function () {
        return '<h4>' + G.elite.name + '</h4><p class="w">同一部队集齐' + G.name + '的五张赐福牌，即蜕变为' + G.elite.name + '</p>';
      }));
      d.appendChild(el('ch', '<i></i>' + im('img/padlock.png') + '<p>与' + GODS[G.rival].name + '互斥</p>')); box.appendChild(d);
    });
  }
  function blessTip(u, g, i, w) {
    var G = GODS[g], b = G.bless[i], h = '<h4>' + b.n + '</h4><p>' + im(b.i) + '<span class="g">' + b.e + '</span></p><p>' + im(G.res) + '<span class="' + (w === 'poor' ? 'r' : 'c') + '">' + BLESS_COST[i] + '</span></p><p class="w">' + b.d + '</p>';
    if (w === 'on') h += '<p class="g">已贴上</p>';
    if (w === 'poor') h += '<p class="r">' + G.name + '赐福不足</p>';
    if (w === 'full') h += '<p class="r">每支部队最多五张赐福牌</p>';
    if (w === 'done') h += '<p class="r">此部队已经蜕变</p>';
    if (w === 'fixed') h += '<p class="r">领主与英雄不能贴赐福牌</p>';
    if (w === 'rival') h += '<p class="r">此部队已贴有' + GODS[G.rival].name + '的赐福牌</p>';
    if (!w && u.b.length === 4 && u.b.every(function (x) { return x[0] === g; })) h += '<p class="y">贴上后蜕变为' + G.elite.name + '</p>';
    return h;
  }
  function drawBell(fresh) {
    var u = S.army[S.unit], box = $('#sockets'); box.innerHTML = '';
    for (var i = 0; i < 5; i++) {
      var dx = (i - 2) * 112, x = u.b[i], d = el('sk' + (fresh === i ? ' new' : ''), im('img/socket.png') + (x ? im(GODS[x[0]].bless[x[1]].a, 'gf') : ''), 'left:' + (354 + dx) + 'px;top:' + (821 + 19 * dx * dx / 108900) + 'px;transform:scaleX(' + Math.cos(dx / 360).toFixed(3) + ')');
      if (x) (function (x) { tip(d, function () { return '<h4>' + GODS[x[0]].bless[x[1]].n + '</h4><p>' + im(GODS[x[0]].bless[x[1]].i) + '<span class="g">' + GODS[x[0]].bless[x[1]].e + '</span></p>'; }); })(x);
      box.appendChild(d);
    }
  }
  function drawUnit() {
    var u = S.army[S.unit], f = info(u), n = u.b.length, h = '', gs = u.b.reduce(function (a, x) { if (a.indexOf(x[0]) < 0) a.push(x[0]); return a; }, []);
    $('#ucard').innerHTML = im(f.big || f.card) + im('img/unit_card_frame_plain.png');
    if (f.fixed) h = '<span class="dim">领主与英雄不能贴赐福牌</span>';
    else if (u.g) h = '<span class="g">已蜕变为' + GODS[u.g].name + '的专属部队</span>';
    else if (!n) h = '<span class="dim">尚无赐福牌</span>';
    else if (gs.length === 1) h = '再贴<span class="g">' + (5 - n) + '</span>张' + GODS[gs[0]].name + '赐福牌，蜕变为<span class="o">' + GODS[gs[0]].elite.name + '</span>';
    else h = n < 5 ? '赐福牌 ' + n + '/5　<span class="o">混搭，不会蜕变</span>' : '<span class="o">五张已满，保留词条，不会蜕变</span>';
    $('#fx-back').innerHTML = u.g ? im(GODS[u.g].fx, 'ember') : '';
    $('#uname').innerHTML = '<div class="pl">' + f.name + '</div><div class="hint">' + h + '</div>';
  }
  function drawArmy() {
    var box = $('#army'); box.innerHTML = '';
    S.army.forEach(function (u, i) {
      var f = info(u), d = el('uc' + (f.fixed ? ' fix' : ''), im(f.card) + (u.b.length ? '<div class="pb"></div><div class="pips">' + u.b.map(function (x) { return im(GODS[x[0]].chip); }).join('') + '</div>' : '') +
        (u.x ? im(['img/experience_1.png', 'img/experience_2.png', 'img/experience_3.png', 'img/experience_4.png'][Math.min(3, Math.ceil(u.x / 3) - 1)], 'xp') : '') + im('img/unit_card_frame_plain.png', 'fm') + im('img/unit_card_selected_hover.png', 'fm hv') + (i === S.unit ? im('img/unit_card_selected.png', 'fm') : ''));
      d.setAttribute('data-unit', i); tip(d, function () { return '<h4>' + f.name + '</h4>' + (f.fixed ? '<p>不能贴赐福牌</p>' : '<p>赐福牌：<span class="c">' + u.b.length + '/5</span></p>') + u.b.map(function (x) { var b = GODS[x[0]].bless[x[1]]; return '<p>' + im(GODS[x[0]].chip) + '<span class="c">' + b.n + '</span><span class="g">' + b.e + '</span></p>'; }).join(''); });
      d.onclick = function () { if (busy || S.unit === i) return; S.unit = i; drawUpgrade(); }; box.appendChild(d);
    });
  }
  function drawUpgrade() { drawBlocks(); drawBell(); drawUnit(); drawArmy(); }
  function doBless(g, i) {
    if (busy) return; var r = bless(S.unit, g, i), u = S.army[S.unit]; if (!r) return; hideTip();
    if (r === 'ok') { drawUpgrade(); drawBell(u.b.length - 1); plumeOnBell(g, u.b.length - 1); return; }
    /* 第五张同神赐福：钟落，人入钟；钟起，鬼出钟 */
    busy = true; u.g = null; drawBlocks(); drawBell(4); drawUnit(); $('#uname').innerHTML = ''; $('#fx-back').innerHTML = ''; u.g = g; plumeOnBell(g, 4);
    var bell = $('#bell'), fb = $('#fx-back'), ff = $('#fx-front');
    setTimeout(function () { bell.classList.remove('up'); bell.classList.add('down'); }, 800);
    setTimeout(function () {
      var p = $('#v-upgrade'); p.classList.remove('toll'); void p.offsetWidth; p.classList.add('toll');
      var q = el('ring', '', 'left:588px;top:420px'); ff.appendChild(q); setTimeout(function () { q.remove(); }, 1750);
      plume(ff, GODS[g].fx, 800, 862, 620, 2000); plume(ff, GODS[g].fx, 1090, 866, 560, 2300); $('#ucard').innerHTML = im(GODS[g].elite.big) + im('img/unit_card_frame_plain.png');
    }, 1210);
    setTimeout(function () { var q = el('ring', '', 'left:588px;top:420px'); ff.appendChild(q); setTimeout(function () { q.remove(); }, 1750); }, 1900);
    setTimeout(function () { plume(fb, GODS[g].fx, 938, 850, 900, 3600); bell.classList.add('up'); bell.classList.remove('down'); }, 2500);
    setTimeout(function () { busy = false; drawUpgrade(); }, 3300);
  }
  function plumeOnBell(g, n) { plume($('#fx-front'), GODS[g].fx, 938 + (n - 2) * 112, 392, 210, 1300); }

  /* ---------- 切换 ---------- */
  function show(v, fromHash) {
    if (['campaign', 'tenka', 'upgrade'].indexOf(v) < 0) v = 'campaign';
    view = v; var p = $('#panel'); p.className = v === 'campaign' ? '' : 'on ' + v; hideTip();
    $('#v-campaign').style.visibility = v === 'campaign' ? '' : 'hidden';
    $('#tab-tenka').className = 'tab' + (v === 'tenka' ? ' sel' : ''); $('#tab-upgrade').className = 'tab' + (v === 'upgrade' ? ' sel' : '');
    if (v === 'campaign') drawCampaign();
    if (v === 'tenka') { var old = S.seen, now = {}; ORDER.forEach(function (g) { now[g] = count(g); }); drawTenka(old); S.seen = now; }
    if (v === 'upgrade') drawUpgrade();
    if (!fromHash && hash().v !== v) location.hash = v;
  }
  function hash() { var h = location.hash.replace('#', '').split('?'); return { v: h[0] || 'campaign', q: h[1] || '' }; }
  function reset(late) {
    S = late ? lateState() : startState(); ORDER.forEach(function (g) { settle(g, true); });
    S.seen = {}; ORDER.forEach(function (g) { S.seen[g] = count(g); }); queue = []; closeModal();
  }
  function fit() { var k = Math.min(innerWidth / 1920, innerHeight / 1080); $('#stage').style.transform = 'translate(' + Math.round((innerWidth - 1920 * k) / 2) + 'px,' + Math.round((innerHeight - 1080 * k) / 2) + 'px) scale(' + k + ')'; }

  /* ---------- 提示框 ---------- */
  function hideTip() { $('#tip').style.display = 'none'; }
  document.addEventListener('mousemove', function (e) {
    var n = e.target.closest ? e.target.closest('[data-tip]') : null, t = $('#tip'); if (!n || busy) { hideTip(); return; }
    var id = n.getAttribute('data-tip'); if (t.getAttribute('data-for') !== id || t.style.display === 'none') { t.innerHTML = tips[id](); t.setAttribute('data-for', id); t.style.display = 'block'; }
    var r = $('#stage').getBoundingClientRect(), k = r.width / 1920, x = (e.clientX - r.left) / k + 22, y = (e.clientY - r.top) / k + 24;
    if (x + t.offsetWidth > 1910) x -= t.offsetWidth + 40; if (y + t.offsetHeight > 1072) y = Math.max(6, y - t.offsetHeight - 40);
    t.style.left = x + 'px'; t.style.top = y + 'px';
  });

  /* ---------- 常驻按钮 ---------- */
  function build() {
    [['img/icon_menu.png', '菜单'], ['img/icon_advisor.png', '顾问'], ['img/icon_question_mark.png', '帮助'], ['img/icon_encyclopedia.png', '百科'], ['img/icon_spell_browser.png', '法术浏览器'], ['img/icon_camera_settings.png', '镜头设置'], ['img/icon_load.png', '读取存档', function () { reset(); show('campaign'); drawCampaign(); }], ['img/icon_events.png', '事件']].forEach(function (b, i) {
      var n = document.createElement('button'); n.className = 'rb rb-s'; n.style.left = 10 + i * 45 + 'px'; n.innerHTML = im(b[0]); if (b[2]) { n.id = 'reset'; n.onclick = b[2]; } tip(n, function () { return '<h4>' + b[1] + '</h4>' + (b[2] ? '<p>回到第14回合</p>' : ''); }); $('#tl-btns').appendChild(n);
    });
    [['img/icon_provinces.png', '行省'], ['img/icon_forces.png', '军队'], ['img/icon_factions.png', '派系'], ['img/icon_events.png', '事件']].forEach(function (b, i) {
      var n = document.createElement('button'); n.className = 'sq' + (i ? '' : ' sel'); n.style.left = 1684 + i * 43 + 'px'; n.innerHTML = im(b[0]); tip(n, function () { return '<h4>' + b[1] + '</h4>'; }); $('#tr-btns').appendChild(n);
    });
    $('#tr-btns').appendChild(el('mon', im('img/mon_44.png')));
    [['img/icon_provinces.png', '城镇'], ['img/icon_forces.png', '驻军'], ['img/icon_province_details.png', '行省详情'], ['img/icon_recruit.png', '招募'], ['img/icon_diplomacy.png', '外交']].forEach(function (b, i) {
      var n = document.createElement('button'); n.className = 'sq' + (i ? '' : ' sel'); n.style.left = 113 + i * 49 + 'px'; n.innerHTML = im(b[0]); tip(n, function () { return '<h4>' + b[1] + '</h4>'; }); $('#toolbar').appendChild(n);
    });
    [['img/icon_objectives.png', '目标', 6, 142], ['img/icon_diplomacy.png', '外交', -20, 92], ['img/icon_tech.png', '科技', -10, 36], ['img/icon_bell.png', '灭法钟', 34, -8]].forEach(function (b) {
      var n = document.createElement('button'); n.className = 'rb rb-h'; n.style.left = b[2] + 'px'; n.style.top = b[3] + 'px'; n.innerHTML = im(b[0]); tip(n, function () { return '<h4>' + b[1] + '</h4>'; });
      if (b[1] === '灭法钟') { n.id = 'hud-bell'; n.onclick = function () { show('tenka'); }; } $('#dial-btns').appendChild(n);
    });
    tip($('#open-bell'), function () { return '<h4>灭法钟</h4><p class="w">查看四神献城数与里程碑，为部队贴上赐福牌</p>'; });
    tip($('#endturn'), function () { return '<h4>结束回合</h4>' + ORDER.map(function (g) { return '<p>' + im(GODS[g].res) + '<span class="g">+' + income(g) + '</span></p>'; }).join(''); });
    $('#open-bell').onclick = $('#tc-bell').onclick = function () { show('tenka'); };
    tip($('#tc-bell'), function () { return '<h4>灭法钟</h4>' + ORDER.map(function (g) { return '<p>' + im(GODS[g].small) + GODS[g].bonus.map(function (b) { return '<span class="g">' + b[1] + '：+' + count(g) + '%</span>'; }).join('') + '</p>'; }).join(''); });
    $('#tab-tenka').onclick = function () { if (!busy) show('tenka'); }; $('#tab-upgrade').onclick = function () { if (!busy) show('upgrade'); };
    $('#close').onclick = function () { if (!busy) show('campaign'); };
    $('#endturn').onclick = $('#skip').onclick = function () { endTurn(); drawCampaign(); };
    [['#cyc-p', -1], ['#cyc-n', 1]].forEach(function (b) { $(b[0]).onclick = function () { var i = S.cities.map(function (c) { return c.id; }).indexOf(S.sel), n = S.cities.length; S.sel = S.cities[(i + b[1] + n) % n].id; drawCampaign(); }; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if ($('#modal').classList.contains('on')) { if ($('#no')) closeModal(); } else if (view !== 'campaign' && !busy) show('campaign'); } });
  }
  window.addEventListener('resize', fit);
  window.addEventListener('hashchange', function () { var h = hash(); if (h.q === 'late') reset(true); if (h.v !== view || h.q) show(h.v, true); });
  build(); fit(); reset(hash().q === 'late'); drawCampaign(); show(hash().v, true);
  window.GAME = { state: function () { return S; }, count: count, cost: cost, income: income, sacrifice: sacrifice, bless: bless, endTurn: endTurn, why: why, show: show, reset: reset, busy: function () { return busy; } };
})();
