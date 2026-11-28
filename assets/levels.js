/* NOKTA Climate Quest
   The five levels. Each builder fills the current world and returns a controller:
   {start, yaw, camYaw, env, objectives(), target(), refresh(initial), meter()}.
   Prof. Dr. Utku Kose · Code: MIT License */
(function () {
  "use strict";
  var NQ = window.NQ, D = window.GAME_DATA, E = NQ.E, THREE = window.THREE;
  var t = NQ.t, u = NQ.u;

  /* ---------- Shared helpers ---------- */
  function W() { return E.world(); }
  function at(o) { return [o.position.x, o.position.y, o.position.z]; }
  function leaves(ctx, list) {
    list.forEach(function (p, i) {
      var lf = E.leaf(p[0], p[1], p[2], function () { ctx.leaf(i); });
      if (ctx.run.leaves[i]) lf.hide();
    });
  }
  function checkpoints(ctx, list) {
    list.forEach(function (p) {
      var cp = E.checkpoint(p[0], p[1], p[2], ctx.cp);
      if (ctx.run.cp && Math.abs(ctx.run.cp[0] - p[0]) < 0.01 && Math.abs(ctx.run.cp[2] - p[2]) < 0.01) cp.set(true);
    });
  }
  /* The exit opens when the level's own condition holds and every lost creature has been found. */
  function portal(ctx, x, y, z, yaw, isOpen, ls) {
    function open() { return isOpen() && (!ls || ls.done()); }
    return E.portal(x, y, z, yaw, open, function () { if (open()) ctx.finish(); else if (ls && isOpen()) lostMsg(); else ctx.gateMsg(); });
  }
  var lastLostMsg = 0;
  function lostMsg() { var n = Date.now(); if (n - lastLostMsg > 3000) { lastLostMsg = n; NQ.U.toast(NQ.esc(u("lostFirst")), "warn"); } }
  /* ---------- Lost creatures ----------
     list: [{id, p:[x,y,z], yaw, home:[x,y,z], r, dy}]. gate(): true when the rest of the level is done. */
  function lostSet(ctx, list, gate) {
    var f = ctx.f, d = ctx.d, items = [];
    list.forEach(function (it) {
      var c = d.lost[it.id], key = "lost_" + it.id;
      var who = { tr: c.name.tr + " · " + D.ui.lostTag.tr, en: c.name.en + " · " + D.ui.lostTag.en };
      var cr = E.critter(it.id, it.p[0], it.p[1], it.p[2], it.yaw || 0);
      if (f[key]) { cr.hideBag(); cr.place(it.home || it.p); }
      E.inter({ obj: cr.g, r: it.r || 2.1, dy: it.dy || 2.2, label: function () { return u("actHelp"); }, can: function () { return !f[key]; }, act: function () {
        ctx.say(who, [c.say, c.text], function () {
          ctx.ask(who, c.q, function () {
            ctx.set(key); ctx.award("c_" + it.id); ctx.eco(5);
            ctx.toast(t(c.safe) + " " + u("lostEco"), "ok");
            cr.hideBag(); cr.goHome(it.home || it.p);
            if (set.done() && gate && gate()) setTimeout(function () { ctx.toast(u("gateOpen"), "ok"); }, 1400);
            ctx.refresh();
          });
        });
      } });
      items.push({ id: it.id, key: key, cr: cr, dy: it.dy || 2.2 });
    });
    function n() { return items.filter(function (x) { return f[x.key]; }).length; }
    function near() {
      var best = null, bd = 1e9, P = E.P.pos;
      items.forEach(function (x) {
        if (f[x.key]) return;
        var q = x.cr.g.position, dd = (q.x - P.x) * (q.x - P.x) + (q.z - P.z) * (q.z - P.z) + 0.3 * (q.y - P.y) * (q.y - P.y);
        if (dd < bd) { bd = dd; best = x; }
      });
      return best ? { x: best, d: Math.sqrt(bd) } : null;
    }
    var set = {
      done: function () { return n() === items.length; },
      obj: function () {
        var nb = near(), dd = nb ? nb.d : 99, sig = dd < 4 ? 5 : dd < 8 ? 4 : dd < 14 ? 3 : dd < 22 ? 2 : dd < 32 ? 1 : 0;
        return { t: u("lostObj"), done: n() === items.length, n: n(), N: items.length, sig: n() === items.length ? null : sig };
      },
      target: function () { var nb = near(); if (!nb) return null; var q = nb.x.cr.g.position; return [q.x, q.y, q.z]; },
      left: function () { return items.filter(function (x) { return !f[x.key]; }).map(function (x) { var q = x.cr.g.position; return [q.x, q.y, q.z, x.id, x.dy]; }); }
    };
    NQ.LOSTNOW = set;
    return set;
  }
  function gateToast(ctx, ls) { if (!ls || ls.done()) ctx.toast(u("gateOpen"), "ok"); else ctx.toast(u("lostFirst"), "warn"); }
  /* Small props for the homes of the creatures. */
  var rs = 1;
  function rnd() { rs = (rs * 16807) % 2147483647; return (rs - 1) / 2147483646; }
  function lavender(x, y, z, w, dd) {
    rs = 4242;
    for (var i = 0; i < 12; i++) {
      var px = x + (rnd() - 0.5) * w, pz = z + (rnd() - 0.5) * dd;
      E.sph(0.2, px, y + 0.14, pz, 0x7d9a6c, { ico: true, ns: true });
      for (var k = 0; k < 3; k++) E.mesh("cyl", 0x8a64c0, 0.05, 0.3, 0.05, px + (k - 1) * 0.08, y + 0.42, pz + (k % 2 ? 0.06 : -0.04), { ns: true });
    }
  }
  function nestBox(x, y, z, ry, c) {
    var g = group(x, y, z); g.rotation.y = ry || 0;
    E.box(0.26, 0.34, 0.24, 0, 0, 0, c || 0x9a6a44, { parent: g, tex: "planks" });
    E.box(0.34, 0.04, 0.32, 0, 0.34, 0.02, 0x6e4a31, { parent: g });
    var hole = E.mesh("disc", 0x1a1410, 0.08, 0.08, 1, 0, 0.22, 0.121, { parent: g, ns: true }); hole.rotation.x = 0;
    return g;
  }
  function pond(x, z, r) {
    E.waterDisc(x, z, r, 0.06, 0x3f7f9e);
    rs = 777;
    for (var a = 0; a < 14; a++) { var ang = a / 14 * Math.PI * 2; E.sph(0.18 + rnd() * 0.08, x + Math.cos(ang) * (r + 0.1), 0.08, z + Math.sin(ang) * (r + 0.1), 0x9aa3ad, { ns: true, ico: true }); }
    for (var k = 0; k < 7; k++) { var aa = rnd() * 6.28; E.cyl(0.025, 0.7 + rnd() * 0.4, x + Math.cos(aa) * r * 0.85, 0, z + Math.sin(aa) * r * 0.85, 0x6f8f3a, { lo: true, ns: true }); }
  }
  function dryPond(x, z, r) {
    E.disc(x, z, r, 0x9b8463, 0.045);
    rs = 99;
    for (var k = 0; k < 6; k++) { var a = rnd() * 3.14; var cr = E.mesh("box", 0x6e5a40, r * 1.3, 0.01, 0.03, x + (rnd() - 0.5) * r * 0.6, 0.05, z + (rnd() - 0.5) * r * 0.6, { ns: true }); cr.rotation.y = a; }
  }
  function rosePot(x, z) {
    E.cyl(0.38, 0.55, x, 0, z, 0xb4532a, { s: true });
    E.sph(0.5, x, 0.95, z, 0x3f7a35, { ico: true });
    rs = 31;
    for (var k = 0; k < 8; k++) { var a = k / 8 * 6.28; E.sph(0.09, x + Math.cos(a) * 0.36, 1.1 + rnd() * 0.18, z + Math.sin(a) * 0.36, 0xe0577f, { ico: true, ns: true }); }
  }
  function storkNest(x, z) {
    E.cyl(0.12, 5.4, x, 0, z, 0x8a8f96, { s: true });
    E.cyl(0.8, 0.32, x, 5.4, z, 0x8a6a44, { ns: true });
    E.cyl(0.6, 0.06, x, 5.7, z, 0x5e452e, { ns: true });
  }
  function lamp(x, z) { E.cyl(0.07, 3.6, x, 0, z, 0x56606c, { lo: true }); E.sph(0.24, x, 3.75, z, 0xfff3c4, { ns: true }); }
  function bench(x, z, rot) {
    var legs = rot ? [[x, z - 0.9], [x, z + 0.9]] : [[x - 0.9, z], [x + 0.9, z]];
    legs.forEach(function (l) { E.box(rot ? 0.5 : 0.08, 0.38, rot ? 0.08 : 0.5, l[0], 0, l[1], 0x3d4248, { ns: true }); });
    if (rot) { E.box(0.55, 0.07, 2.2, x, 0.38, z, 0xa8784c, { tex: "planks" }); E.box(0.08, 0.42, 2.2, x + 0.3, 0.5, z, 0xa8784c, { tex: "planks" }); E.col(x - 0.28, 0, z - 1.1, x + 0.28, 0.45, z + 1.1); }
    else { E.box(2.2, 0.07, 0.55, x, 0.38, z, 0xa8784c, { tex: "planks" }); E.box(2.2, 0.42, 0.08, x, 0.5, z + 0.3, 0xa8784c, { tex: "planks" }); E.col(x - 1.1, 0, z - 0.28, x + 1.1, 0.45, z + 0.28); }
  }
  function crate(w, h, d, x, z, c) {
    E.box(w, h, d, x, 0, z, c || 0xc08a55, { s: true, tex: "planks" });
    E.box(w + 0.04, 0.08, d + 0.04, x, h - 0.08, z, 0x7a5230, { ns: true });
  }
  var KIDS = [
    { shirt: 0x3f6fb5, pants: 0x2b2f38, hair: 0x2a1b14, skin: 0xd9a17a },
    { shirt: 0xe0b33f, pants: 0x3c4a5c, hair: 0x6a4428, skin: 0xf0c6a0, long: true },
    { shirt: 0x6b8f3e, pants: 0x30343a, hair: 0x1c1410, skin: 0xb98060 },
    { shirt: 0xb54a6a, pants: 0x2f4673, hair: 0x3a2a1f, skin: 0xe8b996, bun: true },
    { shirt: 0xf2f2ef, pants: 0x4a4f57, hair: 0x8a5a33, skin: 0xd6a27c }
  ];
  function walkers(list) {
    list.forEach(function (path, i) {
      var c = {}, k = KIDS[i % KIDS.length]; for (var key in k) c[key] = k[key];
      E.walker(path, c);
    });
  }
  function shrub(x, y, z, r) { E.sph(r || 0.5, x, y + (r || 0.5) * 0.7, z, 0x4f9a3c, { ico: true }); }
  function sign(text, x, y, z, o) { return E.label(text, x, y, z, o || { size: 0.95 }); }
  function grow(obj, initial, delay) {
    obj.visible = true;
    if (initial) { obj.scale.setScalar(1); return; }
    var tt = -(delay || 0); obj.scale.setScalar(0.001);
    W().anim.push(function (dt) {
      if (tt > 1.2) return;
      tt += dt; if (tt < 0) return;
      var k = Math.min(1, tt / 0.9), e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
      obj.scale.setScalar(Math.max(0.001, k >= 1 ? 1 : e));
    });
  }
  function group(x, y, z) { var g = new THREE.Group(); g.position.set(x, y, z); E.add(g); return g; }
  function talkLabel() { return u("actTalk"); }
  function hills(list, color) { list.forEach(function (h) { E.mesh("hill", color, h[2], h[3], h[2], h[0], -2, h[1], { ns: true }); }); }
  function clouds(list) { list.forEach(function (c) { E.cloud(c[0], c[1], c[2], c[3]); }); }
  function lower(s) { return s.charAt(0).toLocaleLowerCase(NQ.lang === "tr" ? "tr-TR" : "en") + s.slice(1); }

  /* =====================================================================
     Level 1 · Heat Island (Campus A, a warm hillside campus)
     ===================================================================== */
  function heat(ctx) {
    var d = ctx.d, f = ctx.f, applied = {};
    var env = { sky: 0x4f95d6, fog: 0xcfe6f3, ground: 0x7a8a52, fogNear: 80, fogFar: 260, hemiSky: 0xe4f1ff, hemiGround: 0x7d8b55, hemiI: 0.95, sunC: 0xfff0d2, sunI: 2.0, sunDir: [16, 32, 12] };
    E.ground(-70, -70, 70, 70, 0x86ba5d);
    E.bounds(-34, -37, 34, 33);
    E.hedges(-34, -37, 34, 33, 0x5f9a48);
    hills([[-70, -95, 46, 30], [-15, -105, 60, 40], [45, -98, 50, 34], [90, -55, 40, 26], [-95, -35, 36, 22], [95, 15, 34, 20], [-90, 40, 30, 16]], 0xb7c58a);
    [[-38, -128, 26, 30], [8, -138, 32, 40], [55, -128, 24, 28]].forEach(function (p) { E.mountain(p[0], p[1], p[2] * 1.3, p[3] * 1.05); });
    clouds([[-40, 34, -60, 3], [10, 38, -85, 4], [50, 32, -40, 3], [-70, 36, 10, 3.5], [70, 40, 40, 3]]);
    E.flat(0, -3, 3.4, 60, 0xe2d8c0, 0.03, "slabs");
    E.flat(0, 8, 52, 3, 0xe2d8c0, 0.031, "slabs");
    E.flat(-12, -11, 4.8, 18, 0xa9ab9c, 0.032, "slabs");
    E.grassArea(-34, -37, 34, 33, 2600);
    E.birds(5, 0, -8, 30, 24);
    /* Start gate */
    E.cyl(0.09, 3.4, -2.8, 0, 17.5, 0x8a96a3, { lo: true }); E.cyl(0.09, 3.4, 2.8, 0, 17.5, 0x8a96a3, { lo: true });
    E.box(6, 0.12, 0.12, 0, 3.3, 17.5, 0x0e7a78);
    sign(t(d.sign), 0, 3.5, 17.5, { size: 1.0, color: "#0b5e5c" });
    /* Buildings with terracotta roofs */
    E.building(-19.25, -11, 9.5, 18, 9, 0xf3e6cf, 0xb4532a, { pitched: 2.6 });
    E.building(-5.7, -11, 7.6, 18, 7.5, 0xf6ead6, 0xc0603a, { pitched: 2.2 });
    E.building(27, 22, 10, 12, 7, 0xf4e8d2, 0xb4532a, { pitched: 2.4 });
    E.building(-26, 25, 8, 9, 4.2, 0xfaf0e1, 0xc8643a, { pitched: 1.8 });
    E.building(29, -3, 8, 18, 9, 0xf1e2c8, 0xb4532a, { pitched: 2.5 });
    W().winColor = 0x3d5a73;
    /* Exit building with a green roof */
    E.box(12, 5, 10, 0, 0, -30, 0xf1e6d3, { s: true, c: true, tex: "plaster" });
    for (var wx = -4.5; wx <= 4.6; wx += 3) W().wins.push({ p: [wx, 2.3, -24.97], s: [1.4, 1.5, 0.08], n: [0, 0, 1] });
    E.box(6, 0.07, 10, -3, 5, -30, 0x6dbb4f, { ns: true, tex: "grass" });
    E.box(6, 0.04, 10, 3, 5, -30, 0xd7d9dc, { ns: true, tex: "noise" });
    [[-4.8, -26.4], [-1.2, -26.2], [-4.6, -33.6], [-1.5, -33.8], [-3, -31.6]].forEach(function (p) { shrub(p[0], 5.05, p[1], 0.45); });
    E.box(1.6, 0.4, 1.2, 3.5, 5, -27.2, 0xbfd6e6, { s: true });
    E.box(1.6, 0.4, 1.2, 3.5, 5, -32.8, 0xbfd6e6, { s: true });
    E.box(12, 0.6, 0.3, 0, 5, -34.85, 0xe4d8c3, { s: true });
    E.box(12, 0.6, 0.3, 0, 5, -25.15, 0xe4d8c3, { s: true });
    E.box(0.3, 0.6, 10, 5.85, 5, -30, 0xe4d8c3, { s: true });
    E.box(0.3, 0.6, 3, -5.85, 5, -33.5, 0xe4d8c3, { s: true });
    E.box(0.3, 0.6, 4, -5.85, 5, -27, 0xe4d8c3, { s: true });
    E.cyl(0.06, 1.1, -3, 5, -27.6, 0x8a96a3, { lo: true });
    sign(t(d.labels.roof), -3, 6.2, -27.6);
    /* Climb to the roof: planters and a moving platform */
    crate(2, 1.0, 2, -9.5, -22, 0xc98f5a); shrub(-9.5, 1.0, -22, 0.35);
    crate(2, 2.0, 2, -11.2, -24.6, 0xb97c4a);
    crate(2, 3.0, 2, -11.2, -28.0, 0xa86d40);
    E.mover(2.2, 0.4, 2.2, 0x8a96a3, [-11.2, 3.6, -30.6], [-7.2, 3.6, -30.6], 7, { dwell: 1.2 });
    /* P3 · quiet reference courtyard */
    bench(-19.6, 17.4); bench(-14.4, 17.4); lamp(-21.5, 12);
    /* P4 · sunny square */
    var plaza = E.flat(14, 4, 16, 14, 0xd2c8b5, 0.05, "tiles");
    bench(11, 10.2); bench(16.5, 10.2); lamp(6.8, -2.4); lamp(21.2, 10.6);
    var shimmer = E.emitter({ n: 44, x: 14, y: 0.3, z: 4, sx: 7, sy: 0.1, sz: 6, vy: 0.75, vr: 0.15, life: 2.4, size: 1.0, color: 0xffb36b, opacity: 0.26, add: true });
    E.box(2.2, 0.9, 1.2, 19.5, 0, -1.2, 0x7a5a3a, { s: true });
    E.screen(1.9, 1.0, 19.5, 0.95, -1.2, 0, function (cx, w, h) {
      cx.fillStyle = "#f4efe2"; cx.fillRect(0, 0, w, h); cx.fillStyle = "#d6cdbb"; cx.fillRect(w * 0.2, h * 0.2, w * 0.6, h * 0.6);
      cx.fillStyle = "#5aa04a"; [[0.25, 0.3], [0.7, 0.3], [0.25, 0.7], [0.7, 0.7]].forEach(function (p) { cx.beginPath(); cx.arc(w * p[0], h * p[1], h * 0.09, 0, 7); cx.fill(); });
      cx.strokeStyle = "#1f5f8b"; cx.lineWidth = 6; cx.strokeRect(6, 6, w - 12, h - 12);
    }).rotation.x = -Math.PI / 2;
    sign(t(d.labels.table), 19.5, 1.9, -1.2, { size: 0.85 });
    /* P1 · shaded passage and P6 · green area */
    E.flat(15, -17, 15, 13, 0x76b257, 0.033, { tex: "grass", grass: true });
    [[10.5, -12.6], [19.2, -12.8], [10.4, -21.2], [14.4, -22.8], [21.8, -16], [8.4, -17.2], [17.6, -10.6]].forEach(function (p, i) { E.tree(p[0], p[1], 1.05 + (i % 3) * 0.12, "round"); });
    bench(12.2, -15.4, true);
    E.cyl(0.6, 1.1, 17.4, 0, -19.2, 0x8a5a3b, { s: true });
    E.box(2.6, 0.3, 2.6, 19.6, 1.9, -20.6, 0x9c6b42, { s: true });
    [[18.5, -19.5], [20.7, -19.5], [18.5, -21.7], [20.7, -21.7]].forEach(function (p) { E.cyl(0.08, 1.9, p[0], 0, p[1], 0x8a5a3b, { lo: true }); });
    crate(1.2, 1.0, 1.2, -12.2, -16.5, 0xc98f5a);
    /* Trees and a bus shelter */
    [[-4, 14], [4, 14.5], [-4.2, 2.2], [4.2, -6], [4.4, -16], [-30, 2], [-31, -16], [31, 12], [24, 30.5], [-13, 30.5], [12, 29], [30, -25], [-28, -30], [-30.5, 12], [20, -30.5], [-8, 12.5], [-24, 6]].forEach(function (p, i) {
      E.tree(p[0], p[1], 0.9 + (i % 4) * 0.12, i % 5 === 3 ? "pine" : "round");
    });
    E.box(4, 0.2, 2.4, -7, 2.2, 24, 0x5b6b78, { s: true });
    [[-8.85, 22.95], [-5.15, 22.95], [-8.85, 25.05], [-5.15, 25.05]].forEach(function (p) { E.cyl(0.07, 2.2, p[0], 0, p[1], 0x8a96a3, { lo: true }); });
    E.box(2.4, 0.45, 0.5, -7, 0, 24.6, 0x9a6a44, { s: true });
    E.cyl(0.4, 1.2, -4.4, 0, 24, 0x56606c, { s: true });
    /* People */
    var A1 = [2.4, 0, 23.2], A2 = [16.6, 0, -3.4];
    var ada = E.person({ key: "ada", x: A1[0], z: A1[2], shirt: 0x0e7a78, pants: 0x2b3440, hair: 0x2a1b14, long: true, board: true, yaw: 0 });
    E.person({ x: -24.6, z: 17.2, shirt: 0xe2b23b, pants: 0x3b4a5a, hair: 0x1c1410, yaw: 1.2 });
    E.person({ x: 27.5, z: 9.8, shirt: 0x7d5ba6, pants: 0x2b3440, hair: 0x5a3a22, long: true, yaw: -2.2 });
    walkers([[[0.8, 22], [0.8, 9.2], [18, 9.2], [0.8, 9.2]], [[-1.0, -18], [-1.0, 8.0], [-22, 7.8], [-1.0, 8.0]]]);
    /* Measuring pads */
    var pads = {
      P3: E.pad(-17, 14, t(d.labels.P3)), P1: E.pad(-12, -10, t(d.labels.P1)),
      P6: E.pad(15, -17, t(d.labels.P6)), P4: E.pad(13, 5, t(d.labels.P4))
    };
    var VAL = { P3: [NQ.num(12.2) + " °C", "#1c2733"], P4: [NQ.sgn(3.5) + " °C", "#c2412d"], P1: [NQ.sgn(-1.4) + " °C", "#1f5f8b"], P6: [NQ.sgn(-1.1) + " °C", "#1f5f8b"] };
    var CARD = { P4: "sunny", P1: "shade", P6: "green" };
    function cnt() { return (f.P4 ? 1 : 0) + (f.P1 ? 1 : 0) + (f.P6 ? 1 : 0); }
    function measure(k) {
      if (k !== "P3" && !f.P3) { ctx.say("station", [d.read.needRef]); return; }
      ctx.measure(function () {
        ctx.say("station", [d.read[k], d.read.note], function () {
          ctx.set(k); if (CARD[k]) ctx.award(CARD[k]); ctx.eco(5);
          if (cnt() === 3 && !f.adaMoved) { ctx.set("adaMoved"); ctx.toast(t(d.adaMove)); }
          ctx.refresh();
        });
      });
    }
    Object.keys(pads).forEach(function (k) {
      E.inter({ x: pads[k].x, y: 0, z: pads[k].z, r: 1.7, label: function () { return u("actMeasure"); }, can: function () { return f.talk && !f[k]; }, act: function () { measure(k); } });
    });
    E.inter({ obj: ada.g, r: 2.4, label: talkLabel, act: function () {
      if (!f.talk) { ctx.say("ada", d.ada1, function () { ctx.set("talk"); ctx.award("hi"); ctx.eco(5); ctx.refresh(); }); return; }
      if (cnt() === 3 && !f.fair) { ctx.ask("ada", d.fairQ, function () { ctx.set("fair"); ctx.award("fair"); ctx.refresh(); }); return; }
      if (f.plan && !f.gate) { endTalk(); return; }
      if (f.gate) { ctx.say("ada", [d.adaEnd]); return; }
      ctx.say("ada", [D.ui.hintArrow]);
    } });
    function endTalk() { ctx.say("ada", [d.adaEnd], function () { ctx.set("gate"); gateToast(ctx, LS); ctx.refresh(); }); }
    E.inter({ x: 19.5, y: 0, z: -1.2, r: 2.2, label: function () { return u("actPlan"); }, can: function () { return f.fair && !f.plan; }, act: function () {
      NQ.U.plan(d.plan, function (first, ids) {
        ctx.result(first); ctx.set("plan"); ctx.set("planIds", ids); ctx.award("albedo"); ctx.refresh(); endTalk();
      });
    } });
    E.inter({ x: -3, y: 5, z: -27.6, r: 2.2, dy: 1.5, label: function () { return u("actRead"); }, can: function () { return true; }, act: function () {
      ctx.say(null, [d.roofText], function () { if (!f.roof) { ctx.set("roof"); ctx.award("roof"); ctx.eco(5); } });
    } });
    /* What the cooling plan changes on the square */
    function showPlan(ids, initial) {
      ids = ids && ids.length ? ids : ["trees", "light", "pergola"];
      shimmer.on = false;
      if (ids.indexOf("light") >= 0) plaza.material = E.matTex(0xf3efe6, "tiles");
      var k = 0;
      if (ids.indexOf("trees") >= 0) {
        [[7.2, 1], [20.8, 9.8], [7.2, 10.2], [21, 3.6]].forEach(function (p) {
          var g = group(p[0], 0, p[1]);
          E.cyl(0.18, 2.2, 0, 0, 0, 0x7a5236, { parent: g });
          E.sph(1.4, 0, 3.0, 0, 0x5aa04a, { ico: true, parent: g }); E.sph(0.95, 0.5, 3.9, -0.3, 0x63aa50, { ico: true, parent: g });
          E.col(p[0] - 0.28, 0, p[1] - 0.28, p[0] + 0.28, 3, p[1] + 0.28);
          grow(g, initial, 0.15 * k++);
        });
      }
      if (ids.indexOf("pergola") >= 0) {
        var pg = group(11.5, 0, -1.0);
        [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(function (p) { E.box(0.16, 2.6, 0.16, p[0], 0, p[1], 0xf4f1ea, { parent: pg }); E.col(11.5 + p[0] - 0.08, 0, -1 + p[1] - 0.08, 11.5 + p[0] + 0.08, 2.6, -1 + p[1] + 0.08); });
        for (var s = -1.2; s <= 1.21; s += 0.4) E.box(0.12, 0.12, 2.8, s, 2.6, 0, 0xf4f1ea, { parent: pg });
        E.box(2.4, 0.07, 2.8, 0, 2.72, 0, 0x6dbb4f, { parent: pg, ns: true });
        grow(pg, initial, 0.2);
      }
      if (ids.indexOf("water") >= 0) {
        var wg = group(17.2, 0, 5.4);
        E.cyl(0.9, 0.35, 0, 0, 0, 0xcfd6dd, { parent: wg }); E.cyl(0.75, 0.05, 0, 0.32, 0, 0x5aa6d6, { parent: wg });
        E.col(16.4, 0, 4.6, 18.0, 0.35, 6.2);
        E.emitter({ n: 24, x: 17.2, y: 0.5, z: 5.4, sx: 0.1, vy: 2.6, vr: 0.5, g: 6, life: 0.9, size: 0.22, color: 0x9fd8ff, opacity: 0.7 });
        grow(wg, initial, 0.3);
      }
    }
    leaves(ctx, [[-7, 3.15, 24], [-12.2, 1.85, -16.5], [19.6, 3.0, -20.6]]);
    checkpoints(ctx, [[-7.6, 0, -24]]);
    /* Lost creatures and their safe places */
    lavender(-3.6, 5.07, -29.6, 2.0, 1.2);
    nestBox(-7.6, 2.2, 12.5, Math.PI / 2);
    var LS = lostSet(ctx, [
      { id: "hedgehog", p: [-31.6, 0, -4.2], yaw: 1.2, home: [-32.5, 0, -1.4] },
      { id: "bee", p: [8.2, 0, 12.4], yaw: 0.4, home: [-3.4, 4.75, -29.6] },
      { id: "sparrow", p: [-6.0, 2.4, 23.5], yaw: -0.5, home: [-7.6, 2.56, 12.5], dy: 2.7 }
    ], function () { return !!f.gate; });
    portal(ctx, 2.5, 5, -30, Math.PI / 2, function () { return !!f.gate; }, LS);
    return {
      start: [0, 0, 27], yaw: Math.PI, camYaw: 0, env: env,
      objectives: function () {
        return [{ t: t(d.obj.talk), done: !!f.talk }, { t: t(d.obj.ref), done: !!f.P3 }, { t: t(d.obj.three), done: cnt() === 3, n: cnt(), N: 3 },
          { t: t(d.obj.fair), done: !!f.fair }, { t: t(d.obj.plan), done: !!f.plan }, LS.obj(), { t: t(d.obj.exit), done: false }];
      },
      target: function () {
        if (!f.talk) return at(ada.g);
        if (!f.P3) return [-17, 0, 14];
        if (!f.P1) return [-12, 0, -10];
        if (!f.P6) return [15, 0, -17];
        if (!f.P4) return [13, 0, 5];
        if (!f.fair) return at(ada.g);
        if (!f.plan) return [19.5, 0, -1.2];
        if (!f.gate) return at(ada.g);
        if (!LS.done()) return LS.target();
        return [2.5, 5, -30];
      },
      refresh: function (initial) {
        ["P3", "P4", "P1", "P6"].forEach(function (k) { if (f[k] && !applied[k]) { applied[k] = 1; pads[k].done(VAL[k][0], VAL[k][1]); } });
        if (f.adaMoved && !applied.ada) { applied.ada = 1; if (initial) ada.place(A2[0], 0, A2[2]); else ada.walkTo(A2[0], A2[2]); }
        if (f.plan && !applied.plan) { applied.plan = 1; showPlan(f.planIds, initial); }
      }
    };
  }

  /* =====================================================================
     Level 2 · Clean Air (Campus B, a grey city campus)
     ===================================================================== */
  function air(ctx) {
    var d = ctx.d, f = ctx.f, applied = {};
    var env = { sky: 0x7d9cb8, fog: 0xd3dce4, ground: 0x6f7a62, fogNear: 60, fogFar: 220, hemiSky: 0xe6eef5, hemiGround: 0x5f6670, hemiI: 1.0, sunC: 0xfff6e8, sunI: 1.6, sunDir: [-14, 30, 14] };
    E.ground(-70, -70, 70, 70, 0x98a37e);
    E.bounds(-34, -36, 34, 30);
    E.hedges(-34, -36, 34, 30, 0x5f8a4a);
    /* Towers in the background */
    [[-48, -52, 12, 12, 34], [-30, -58, 10, 10, 26], [40, -50, 14, 12, 40], [58, -20, 10, 14, 30], [55, 22, 12, 10, 24], [-56, 20, 12, 12, 30], [-55, -15, 10, 10, 22], [20, -62, 12, 10, 30]].forEach(function (b) {
      E.building(b[0], b[1], b[2], b[3], b[4], 0xb9bdc1, 0x7d848c, { floor: 3.2 });
    });
    W().winColor = 0x415a72;
    clouds([[-30, 40, -70, 4], [30, 44, -60, 4], [70, 40, 0, 3]]);
    /* Road, bus bay and pavements */
    E.flat(0, 0, 140, 7.2, 0x4d5259, 0.03, "asphalt");
    E.box(140, 0.13, 0.16, 0, 0, 3.58, 0xb7bbbf, { ns: true, tex: "noise" }); E.box(140, 0.13, 0.16, 0, 0, -3.58, 0xb7bbbf, { ns: true, tex: "noise" });
    E.grassArea(-34, -36, 34, 30, 2200);
    E.birds(4, -18, 18, 18, 20);
    for (var mx = -66; mx <= 66; mx += 4) E.flat(mx, 0, 2, 0.18, 0xf4f4f4, 0.045);
    E.flat(0, 5.55, 140, 3.9, 0xc4c6c4, 0.035, "tiles");
    E.flat(0, -5.55, 140, 3.9, 0xc4c6c4, 0.035, "tiles");
    E.flat(13.5, 5.3, 12, 3.4, 0x4d5259, 0.04, "asphalt");
    E.flat(13.5, 8.75, 14, 2.5, 0xc4c6c4, 0.036, "tiles");
    E.haz(-80, -1, -3.6, 80, 2.6, 3.6, "carHit");
    E.haz(7.5, -1, 3.6, 19.5, 2.6, 7.0, "carHit");
    function fenceX(x0, x1, z) {
      E.col(x0, 0, z - 0.07, x1, 1.1, z + 0.07);
      E.box(x1 - x0, 0.08, 0.1, (x0 + x1) / 2, 1.0, z, 0x8e98a3, { ns: true });
      E.box(x1 - x0, 0.06, 0.08, (x0 + x1) / 2, 0.55, z, 0x8e98a3, { ns: true });
      for (var x = x0; x <= x1 + 0.01; x += 2.5) E.box(0.08, 1.05, 0.08, x, 0, z, 0x7d8792, { ns: true });
    }
    function fenceZ(x, z0, z1) {
      E.col(x - 0.07, 0, z0, x + 0.07, 1.1, z1);
      E.box(0.1, 0.08, z1 - z0, x, 1.0, (z0 + z1) / 2, 0x8e98a3, { ns: true });
      for (var z = z0; z <= z1 + 0.01; z += 1.6) E.box(0.08, 1.05, 0.08, x, 0, z, 0x7d8792, { ns: true });
    }
    fenceX(-40, 7.5, 3.7); fenceZ(7.5, 3.7, 7.0); fenceX(7.5, 19.5, 7.0); fenceZ(19.5, 3.7, 7.0); fenceX(19.5, 40, 3.7);
    fenceX(-40, 40, -3.7);
    /* Footbridge with stairs on both sides */
    for (var k = 1; k <= 11; k++) {
      var off = (11 - k + 0.5) * 0.65;
      E.box(3.2, 0.4 * k, 0.65, 0, 0, 6 + off, 0xc9ced4, { s: true });
      E.box(3.2, 0.4 * k, 0.65, 0, 0, -6 - off, 0xc9ced4, { s: true });
      [-1.68, 1.68].forEach(function (x) {
        E.col(x - 0.07, 0.4 * k, 6 + off - 0.33, x + 0.07, 0.4 * k + 1.1, 6 + off + 0.33);
        E.col(x - 0.07, 0.4 * k, -6 - off - 0.33, x + 0.07, 0.4 * k + 1.1, -6 - off + 0.33);
      });
    }
    E.box(3.2, 0.5, 12, 0, 3.9, 0, 0xc9ced4, { s: true });
    [-1.68, 1.68].forEach(function (x) {
      E.col(x - 0.07, 4.4, -6, x + 0.07, 5.5, 6);
      E.box(0.08, 1.0, 12, x, 4.4, 0, 0x9fc6dc, { ns: true, m: new THREE.MeshLambertMaterial({ color: 0x9fc6dc, transparent: true, opacity: 0.55 }) });
      [1, -1].forEach(function (s) {
        var rail = E.mesh("box", 0x8e98a3, 0.1, 0.1, 8.4, x, 2.2 + 1.0, s * (6 + 3.575), { ns: true });
        rail.rotation.x = s * Math.atan2(4.4, 7.15);
      });
    });
    E.box(3.4, 3.9, 0.5, 0, 0, 6.25, 0xaeb5bd, { ns: true });
    E.box(3.4, 3.9, 0.5, 0, 0, -6.25, 0xaeb5bd, { ns: true });
    sign(t(d.labels.bridge), 0, 5.9, 0, { size: 1.0 });
    /* Cars on the road */
    var cars = [];
    var paint = function (c) { return E.mat(c, { roughness: 0.28, metalness: 0.55 }); };
    var lampM = new THREE.MeshBasicMaterial({ color: 0xfff4d0, toneMapped: false }), tailM = new THREE.MeshBasicMaterial({ color: 0xd8282a, toneMapped: false });
    W().disp.push(lampM, tailM);
    function car(color, lane, dir, x) {
      var g = group(x, 0, lane);
      E.mesh("box", paint(color), 4.3, 0.6, 1.86, 0, 0.62, 0, { parent: g });
      E.mesh("box", paint(color), 2.3, 0.18, 1.7, -0.25, 1.0, 0, { parent: g });
      E.mesh("box", E.mat(0x24313d, { roughness: 0.1, metalness: 0.6 }), 2.2, 0.48, 1.62, -0.25, 1.33, 0, { parent: g });
      E.mesh("box", paint(color), 2.0, 0.08, 1.58, -0.3, 1.6, 0, { parent: g });
      [-0.62, 0.62].forEach(function (z) { E.mesh("box", lampM, 0.06, 0.14, 0.38, 2.16, 0.72, z, { parent: g, ns: true }); E.mesh("box", tailM, 0.06, 0.12, 0.34, -2.16, 0.74, z, { parent: g, ns: true }); });
      [[-1.35, -0.88], [1.35, -0.88], [-1.35, 0.88], [1.35, 0.88]].forEach(function (p) {
        var w = E.mesh("cyl", E.mat(0x1c1f22, { roughness: 0.9 }), 0.7, 0.26, 0.7, p[0], 0.35, p[1], { parent: g }); w.rotation.x = Math.PI / 2;
        var hub = E.mesh("cyl", E.mat(0xb9c0c7, { roughness: 0.3, metalness: 0.8 }), 0.36, 0.27, 0.36, p[0], 0.35, p[1], { parent: g, ns: true }); hub.rotation.x = Math.PI / 2;
      });
      g.rotation.y = dir > 0 ? 0 : Math.PI;
      cars.push({ g: g, dir: dir });
    }
    car(0xd8473f, 1.8, 1, -30); car(0x2f86d0, 1.8, 1, 22); car(0xf2b630, -1.8, -1, 8); car(0xe9ecef, -1.8, -1, -36);
    W().upd.push(function (dt) { cars.forEach(function (c) { c.g.position.x += c.dir * 9 * dt; if (c.g.position.x > 66) c.g.position.x = -66; if (c.g.position.x < -66) c.g.position.x = 66; }); });
    /* Bus stop with an idling bus */
    var bus = group(13.6, 0, 5.3);
    var busGlass = E.mat(0x1d2d3b, { roughness: 0.08, metalness: 0.6 });
    E.mesh("box", paint(0x2f86d0), 10, 2.9, 2.6, 0, 1.85, 0, { parent: bus });
    E.mesh("box", E.mat(0xf4f4f4, { roughness: 0.4 }), 10.02, 0.35, 2.62, 0, 0.575, 0, { parent: bus });
    E.mesh("box", busGlass, 9.0, 1.0, 2.64, 0.35, 2.35, 0, { parent: bus });
    E.mesh("box", busGlass, 0.06, 1.5, 2.3, 5.0, 2.2, 0, { parent: bus });
    E.mesh("box", busGlass, 1.1, 2.1, 0.04, 3.6, 1.6, 1.31, { parent: bus });
    E.mesh("box", E.mat(0xdfe5ea, { roughness: 0.5 }), 2.6, 0.3, 1.6, -1.0, 3.45, 0, { parent: bus });
    [-0.85, 0.85].forEach(function (z) { E.mesh("box", lampM, 0.05, 0.2, 0.45, 5.02, 0.95, z, { parent: bus, ns: true }); E.mesh("box", tailM, 0.05, 0.3, 0.25, -5.02, 1.0, z * 1.1, { parent: bus, ns: true }); });
    [[-3.4, -1.2], [3.4, -1.2], [-3.4, 1.2], [3.4, 1.2]].forEach(function (p) {
      var w = E.mesh("cyl", E.mat(0x1c1f22, { roughness: 0.9 }), 0.9, 0.34, 0.9, p[0], 0.45, p[1], { parent: bus }); w.rotation.x = Math.PI / 2;
      var hub = E.mesh("cyl", E.mat(0xb9c0c7, { roughness: 0.3, metalness: 0.8 }), 0.46, 0.35, 0.46, p[0], 0.45, p[1], { parent: bus, ns: true }); hub.rotation.x = Math.PI / 2;
    });
    E.col(8.6, 0, 4.0, 18.6, 3.3, 6.6);
    var exhaust = E.emitter({ n: 34, x: 8.2, y: 0.6, z: 6.2, sx: 0.2, sy: 0.1, sz: 0.2, vx: -0.7, vy: 0.55, vr: 0.3, life: 2.6, size: 1.1, color: 0x575c63, opacity: 0.42 });
    E.box(4.2, 0.2, 2.2, 13, 2.4, 8.8, 0x5b6b78, { s: true });
    [[11.1, 7.9], [14.9, 7.9], [11.1, 9.7], [14.9, 9.7]].forEach(function (p) { E.cyl(0.07, 2.4, p[0], 0, p[1], 0x8a96a3, { lo: true }); });
    E.box(4.0, 2.0, 0.08, 13, 0.3, 9.85, 0x9fc6dc, { ns: true, m: new THREE.MeshLambertMaterial({ color: 0x9fc6dc, transparent: true, opacity: 0.5 }) });
    E.box(2.8, 0.45, 0.5, 13, 0, 9.4, 0x8a6a44, { s: true });
    E.cyl(0.4, 1.3, 16, 0, 8.6, 0x56606c, { s: true });
    sign(t(d.labels.bus), 13, 3.0, 8.8, { size: 0.9 });
    /* Park with the reference point */
    [[-25, 22.5], [-15, 23.5], [-27.5, 15.5], [-13.5, 14.8], [-30, 25.5], [-9, 24], [-31, 6.5], [-20, 26.5]].forEach(function (p, i) { E.tree(p[0], p[1], 1 + (i % 3) * 0.12, "round"); });
    bench(-20, 22); bench(-23.4, 15.2, true);
    E.box(3, 2.3, 3, -24, 0, 11, 0xd9c7a4, { s: true });
    E.box(3.4, 0.12, 3.4, -24, 2.3, 11, 0xb4532a, { ns: true });
    crate(1.3, 1.15, 1.3, -21.6, 13.2);
    [-26, -12, 6, 24].forEach(function (x) { lamp(x, 7.0); lamp(x, -7.2); });
    /* North side: faculty entrance, foggy pond, bike shelter */
    E.building(18, -24.5, 20, 15, 12, 0xc9cdd2, 0x8e959d, { floor: 3 });
    E.building(-22, -27, 16, 10, 14, 0xbfc4c9, 0x7d848c, { floor: 3 });
    E.box(2.4, 2.6, 0.12, 16, 0, -16.94, 0x34495e, { ns: true });
    E.box(4.2, 0.2, 2.2, 16, 3.0, -16, 0x8e959d, { ns: true });
    sign(t(d.labels.door), 16, 3.4, -16.4, { size: 0.9 });
    var smokers = [E.person({ x: 14.6, z: -14.7, shirt: 0x6b4fa0, pants: 0x2b3440, hair: 0x2a1b14, yaw: 1.4 }),
      E.person({ x: 17.5, z: -14.9, shirt: 0xc2412d, pants: 0x3b4a5a, hair: 0x6a4a2a, long: true, yaw: -1.6 })];
    var smoke = E.emitter({ n: 28, x: 16, y: 1.7, z: -14.8, sx: 1.2, sy: 0.2, sz: 0.4, vy: 0.5, vr: 0.25, life: 2.6, size: 0.9, color: 0xd9dde2, opacity: 0.36 });
    var smokeAt = { x: 16, z: -14.8 };
    E.waterDisc(-17, -15, 5, 0.06, 0x3f6f8e);
    for (var a = 0; a < 18; a++) { var ang = a / 18 * Math.PI * 2; E.sph(0.35, -17 + Math.cos(ang) * 5.1, 0.12, -15 + Math.sin(ang) * 5.1, 0x9aa3ad, { ns: true }); }
    [[-21.5, -12], [-12.6, -17.5], [-19, -19.6]].forEach(function (p) { E.cyl(0.05, 1.2, p[0], 0, p[1], 0x6c8a3a, { lo: true, ns: true }); });
    E.emitter({ n: 42, x: -17, y: 0.6, z: -15, sx: 6, sy: 0.5, sz: 6, vx: 0.15, vr: 0.12, life: 5, size: 2.4, color: 0xffffff, opacity: 0.22 });
    E.cyl(0.06, 1.4, -17, 0, -9.4, 0xb98250, { lo: true });
    sign(t(d.labels.fog), -17, 1.6, -9.4, { size: 0.9 });
    E.box(4, 0.2, 2.2, -6, 2.0, -10, 0x7d848c, { s: true });
    [[-7.85, -10.95], [-4.15, -10.95], [-7.85, -9.05], [-4.15, -9.05]].forEach(function (p) { E.cyl(0.07, 2.0, p[0], 0, p[1], 0x8a96a3, { lo: true }); });
    for (var bx = -7.4; bx <= -4.5; bx += 0.9) { var ring = E.mesh("ring", 0x56606c, 0.42, 0.42, 1, bx, 0.45, -10, { ns: true }); ring.rotation.y = Math.PI / 2; }
    crate(1.2, 1.1, 1.2, -3.2, -10);
    [[-28, -8.5], [-10, -13.5], [6, -11], [27, -8.5], [-30, -18]].forEach(function (p, i) { E.tree(p[0], p[1], 0.95 + (i % 3) * 0.1, "round"); });
    walkers([[[-30, -5.6], [30, -5.6]], [[-26, 20], [-14, 20], [-14, 25.2], [-26, 25.2]]]);
    var hedge = group(0, 0, 0); hedge.visible = false;
    E.box(32, 0.9, 0.5, -18, 0, 4.1, 0x3f7d3a, { parent: hedge, ns: true });
    E.box(5.2, 0.9, 0.5, 4.9, 0, 4.1, 0x3f7d3a, { parent: hedge, ns: true });
    /* People and pads */
    var ada = E.person({ key: "ada", x: 3, z: 20.5, shirt: 0x0e7a78, pants: 0x2b3440, hair: 0x2a1b14, long: true, board: true, yaw: 0 });
    var pads = { P3: E.pad(-20, 18.6, t(d.labels.P3)), P2: E.pad(-9, 5.6, t(d.labels.P2)) };
    /* Simulated PM2.5 meter */
    function pmAt(x, z, raw) {
      var v = 10, dr = Math.max(0, Math.abs(z) - 3.6);
      v += (f.road ? 5.5 : 12.5) * Math.exp(-dr * dr / 18);
      if (!f.bus) { var bx2 = x - 8.2, bz2 = z - 6.2; v += 14 * Math.exp(-(bx2 * bx2 + bz2 * bz2) / 20.5); }
      var sx = x - smokeAt.x, sz = z - smokeAt.z; v += 9 * Math.exp(-(sx * sx + sz * sz) / 13.5);
      if (raw) { var px = x + 17, pz = z + 15; v += 18 * Math.exp(-(px * px + pz * pz) / 40.5); }
      return v;
    }
    function rhAt(x, z) { var px = x + 17, pz = z + 15; return 66 + 31 * Math.exp(-(px * px + pz * pz) / 50); }
    function needRef() { ctx.say("station", [d.needRef]); }
    function checkEnd() {
      if (f.road && f.bus && f.smoke && f.fog && !f.gate) {
        ctx.say("ada", [d.adaEnd], function () { ctx.set("gate"); ctx.award("who"); gateToast(ctx, LS); ctx.refresh(); });
      }
    }
    E.inter({ obj: ada.g, r: 2.4, label: talkLabel, act: function () {
      if (!f.talk) { ctx.say("ada", d.ada1, function () { ctx.set("talk"); ctx.award("pm"); ctx.eco(5); ctx.refresh(); }); return; }
      if (f.road && f.bus && f.smoke && f.fog && !f.gate) { checkEnd(); return; }
      ctx.say("ada", [f.gate ? d.adaEnd : D.ui.hintArrow]);
    } });
    E.inter({ x: -20, y: 0, z: 18.6, r: 1.7, label: function () { return u("actMeasure"); }, can: function () { return f.talk && !f.ref; }, act: function () {
      ctx.measure(function () { ctx.say("station", [d.refRead], function () { ctx.set("ref"); ctx.eco(5); ctx.refresh(); }); });
    } });
    function source(key, q, card, x, z, r) {
      E.inter({ x: x, y: 0, z: z, r: r || 2.2, label: function () { return u("actDoc"); }, can: function () { return f.talk && !f[key]; }, act: function () {
        if (!f.ref) { needRef(); return; }
        ctx.measure(function () { ctx.ask("station", q, function () { ctx.set(key); ctx.award(card); ctx.refresh(); checkEnd(); }); });
      } });
    }
    source("road", d.road, "traffic", -9, 5.6, 1.8);
    source("bus", d.bus, "idle", 13, 8.4, 2.4);
    source("smoke", d.smoke, "smoke", 16, -13.4, 2.6);
    source("fog", d.fog, "humid", -17, -9.6, 2.4);
    leaves(ctx, [[13, 3.35, 8.8], [-24, 3.1, 11], [-6, 2.95, -10]]);
    checkpoints(ctx, [[3, 0, -15.5]]);
    E.sph(0.2, 11.5, 10.78, -16.86, 0x8a7356, { ns: true }).scale.set(0.34, 0.2, 0.22);
    var LS = lostSet(ctx, [
      { id: "lichen", p: [-28.6, 0, 17.8], yaw: 0.6 },
      { id: "swallow", p: [14.6, 3.2, -15.4], yaw: 0, home: [11.5, 10.9, -16.8], r: 2.3, dy: 3.6 },
      { id: "squirrel", p: [-10.6, 0, 21.6], yaw: 2.4, home: [-9.0, 1.7, 23.66] }
    ], function () { return !!f.gate; });
    portal(ctx, 0, 0, -29, 0, function () { return !!f.gate; }, LS);
    function srcCnt() { return (f.road ? 1 : 0) + (f.bus ? 1 : 0) + (f.smoke ? 1 : 0); }
    return {
      start: [0, 0, 24], yaw: Math.PI, camYaw: 0, env: env,
      objectives: function () {
        return [{ t: t(d.obj.talk), done: !!f.talk }, { t: t(d.obj.ref), done: !!f.ref }, { t: t(d.obj.sources), done: srcCnt() === 3, n: srcCnt(), N: 3 },
          { t: t(d.obj.fog), done: !!f.fog }, LS.obj(), { t: t(d.obj.exit), done: false }];
      },
      target: function () {
        if (!f.talk) return at(ada.g);
        if (!f.ref) return [-20, 0, 18.6];
        if (!f.road) return [-9, 0, 5.6];
        if (!f.bus) return [13, 0, 8.4];
        if (!f.smoke) return [16, 0, -13.4];
        if (!f.fog) return [-17, 0, -9.6];
        if (!f.gate) return at(ada.g);
        if (!LS.done()) return LS.target();
        return [0, 0, -29];
      },
      refresh: function (initial) {
        if (f.ref && !applied.ref) { applied.ref = 1; pads.P3.done(NQ.num(pmAt(-20, 18.6, false)) + " µg/m³", "#1c2733"); }
        if (f.road && !applied.road) { applied.road = 1; pads.P2.done(NQ.sgn(7.8) + " µg/m³", "#c2412d"); grow(hedge, initial); hedge.visible = true; E.col(-34, 0, 3.85, -2, 0.9, 4.35); E.col(2.3, 0, 3.85, 7.5, 0.9, 4.35); }
        if (f.bus && !applied.bus) { applied.bus = 1; exhaust.on = false; sign(t(d.labels.engineOff), 13, 4.1, 6.2, { size: 0.9, color: "#1d7a4c" }); }
        if (f.smoke && !applied.smoke) {
          applied.smoke = 1; smokeAt.x = 26.2; smokeAt.z = -9.2; smoke.move(26.2, 1.7, -9.2);
          if (initial) { smokers[0].place(25.4, 0, -9); smokers[1].place(27.2, 0, -9.6); }
          else { smokers[0].walkTo(25.4, -9); smokers[1].walkTo(27.2, -9.6); }
          sign(t(d.labels.smokeArea), 26.2, 2.6, -7.4, { size: 0.85 });
        }
        if (f.gate && !applied.gate && initial) applied.gate = 1;
      },
      meter: function () {
        var p = E.P.pos, corr = !!f.fog, v = pmAt(p.x, p.z, !corr), rh = rhAt(p.x, p.z);
        var col = v < 12.5 ? "#2e9e5b" : v < 18 ? "#b98a00" : v < 25 ? "#d9661f" : "#c2412d";
        var ref = f.ref ? pmAt(-20, 18.6, false) : null;
        var sub = ref == null ? u("noRef") : NQ.fmt(u("meterRef"), { v: NQ.sgn(v - ref) });
        var rhs = NQ.lang === "tr" ? "%" + Math.round(rh) : Math.round(rh) + "%";
        return '<div class="m-top"><b>' + NQ.esc(u("meterTitle")) + "</b><small>" + NQ.esc(u("meterNote")) + '</small></div><div class="m-val" style="color:' + col + '">' + NQ.num(v) +
          ' <small>µg/m³</small></div><div class="m-bar"><i style="width:' + Math.min(100, v / 35 * 100).toFixed(0) + "%;background:" + col + '"></i></div><div class="m-sub">' + NQ.esc(sub) +
          " · " + NQ.esc(u("rh")) + " " + rhs + (corr ? " · " + NQ.esc(u("meterHumid")) : "") + "</div>";
      }
    };
  }

  /* =====================================================================
     Level 3 · Circular Campus (Campus C, a coastal campus)
     ===================================================================== */
  function waste(ctx) {
    var d = ctx.d, f = ctx.f, applied = {};
    var env = { sky: 0x3d8fd8, fog: 0xd4edf8, ground: 0x5a8fb8, fogNear: 90, fogFar: 300, hemiSky: 0xe8f6ff, hemiGround: 0x7d8b55, hemiI: 0.95, sunC: 0xfff2d8, sunI: 2.0, sunDir: [14, 32, 16] };
    E.ground(-26, -34, -12, 30, 0xe6d6a6, 0, "sand");
    E.ground(-12, -34, 34, 30, 0x94c46a);
    E.water(-126, -2, 200, 300, -0.42, 0x2d73b0);
    E.flat(-40, -2, 28, 300, 0xc9b98a, -1.1, "sand");
    E.grassArea(-12, -34, 34, 30, 2000);
    E.birds(6, -48, 0, 24, 16);
    W().killY = -1.4;
    E.bounds(-50, -34, 34, 30);
    E.box(46, 0.9, 0.8, 11, 0, -33.6, 0x5f9a48, { ns: true }); E.box(46, 0.9, 0.8, 11, 0, 29.6, 0x5f9a48, { ns: true }); E.box(0.8, 0.9, 64, 33.6, 0, -2, 0x5f9a48, { ns: true });
    clouds([[-60, 30, -40, 4], [-20, 36, -80, 3.5], [30, 34, -60, 3], [-90, 32, 30, 4]]);
    /* Boats and a lighthouse */
    [[-70, 20, 0.6], [-90, -30, 2.1], [-60, -60, 1.0]].forEach(function (b) {
      var g = group(b[0], -0.4, b[1]); g.rotation.y = b[2];
      E.box(5, 0.9, 1.8, 0, 0, 0, 0xf4f4f4, { parent: g }); E.box(5.1, 0.25, 1.85, 0, 0.1, 0, 0x2f86d0, { parent: g });
      E.cyl(0.08, 5, 0.4, 0.9, 0, 0xc9ced4, { parent: g });
      var sail = E.mesh("box", 0xffffff, 0.05, 3.6, 2.2, 0.4, 3.4, 0.9, { parent: g }); sail.rotation.y = Math.PI / 2;
      var ph = Math.random() * 6; W().anim.push(function (dt) { ph += dt; g.position.y = -0.4 + Math.sin(ph) * 0.12; g.rotation.z = Math.sin(ph * 0.8) * 0.04; });
    });
    E.cyl(2.2, 16, -120, -1, -70, 0xf4f4f4); E.cyl(2.3, 2.5, -120, 7, -70, 0xd8473f); E.cyl(1.5, 2.5, -120, 16, -70, 0xffe08a);
    /* Coastal buildings, white with blue roofs */
    E.building(29, 16, 8, 10, 6, 0xffffff, 0x2f86d0, { floor: 3 });
    E.building(29, -20, 8, 12, 8, 0xfbfbfb, 0x2f86d0, { floor: 3 });
    E.building(-2, 27, 14, 4, 5, 0xffffff, 0x2f86d0, { floor: 3 });
    W().winColor = 0x3d6d93;
    /* Courtyard paving */
    E.flat(0, 0, 24, 30, 0xe3ddd0, 0.03, "tiles");
    E.flat(0, -15, 10, 8, 0x7d5d3c, 0.034, "soil");
    /* Waste station */
    var BINS = [["paper", 0x2f6fd0], ["plastic", 0xf2c230], ["glass", 0x2f9e4f], ["metal", 0x8e98a3], ["organic", 0x8a5a33], ["other", 0x4b525b], ["battery", 0xd9662b]];
    var binObj = {};
    BINS.forEach(function (b, i) {
      var x = -9 + i * 3, small = b[0] === "battery";
      var g = group(x, 0, -12);
      if (small) { E.box(0.9, 1.0, 0.8, 0, 0, 0, b[1], { parent: g }); E.box(0.5, 0.06, 0.1, 0, 0.82, 0.41, 0x1c2733, { parent: g }); }
      else { E.box(1.3, 1.3, 1.1, 0, 0, 0, b[1], { parent: g }); E.box(0.7, 0.4, 0.04, 0, 0.6, 0.56, 0xffffff, { parent: g }); }
      var lid = E.mesh("box", b[1], small ? 0.96 : 1.36, 0.12, small ? 0.86 : 1.16, 0, small ? 1.06 : 1.36, 0, { parent: g });
      lid.material = E.mat(new THREE.Color(b[1]).multiplyScalar(0.8).getHex());
      if (small) E.col(x - 0.45, 0, -12.4, x + 0.45, 1.1, -11.6); else E.col(x - 0.65, 0, -12.55, x + 0.65, 1.42, -11.45);
      sign(t(d.bins[b[0]]), x, small ? 1.4 : 1.75, -11.9, { size: 0.8, border: "#" + new THREE.Color(b[1]).getHexString() });
      binObj[b[0]] = { x: x, g: g, lid: lid, bounce: 0 };
    });
    W().anim.push(function (dt) { Object.keys(binObj).forEach(function (k) { var b = binObj[k]; if (b.bounce > 0) { b.bounce -= dt; b.g.position.y = Math.sin(b.bounce * 18) * 0.06 * b.bounce; } }); });
    E.box(22, 2.6, 0.3, 0, 0, -13.3, 0xd8dfe6, { s: true });
    E.box(22.4, 0.2, 2.8, 0, 2.7, -12.4, 0x9aa6b2, { ns: true });
    sign(t(d.labels.station), 0, 3.0, -13.1, { size: 1.0 });
    /* Items to collect */
    bench(7, 13);
    E.box(3, 2.4, 3, 15, 0, 3, 0xf1e7d0, { s: true, c: true }); E.box(3.6, 0.15, 1.2, 15, 2.0, 4.9, 0xd8473f, { ns: true }); crate(1.3, 1.2, 1.3, 14.2, 6.1);
    E.cyl(2.0, 0.5, -7, 0, 6, 0xcfd6dd, { s: true }); E.waterDisc(-7, 6, 1.75, 0.47, 0x3f8cc4);
    E.emitter({ n: 30, x: -7, y: 0.6, z: 6, sx: 0.1, vy: 3.0, vr: 0.6, g: 7, life: 0.9, size: 0.24, color: 0x9fd8ff, opacity: 0.75 });
    E.box(2.4, 1.9, 2.4, -21, 0, -5, 0xe1574a, { s: true, tex: "planks" }); E.box(2.44, 0.4, 2.44, -21, 0.9, -5, 0xf4f4f4, { ns: true });
    E.cyl(0.05, 2.2, -22, 1.9, -5.9, 0xc9ced4, { lo: true }); E.box(0.7, 0.45, 0.04, -21.6, 3.6, -5.9, 0xf2c230, { ns: true });
    crate(1.2, 0.95, 1.2, -18.6, -5);
    E.box(2.2, 0.78, 1.2, -6, 0, -2.5, 0xa8784c, { s: true, tex: "planks" }); bench(-6, -1.2); bench(-6, -3.8);
    E.box(12, 1.4, 2.4, -32, -1.0, 10, 0xa07650, { s: true, tex: "planks" });
    for (var px = -37.5; px <= -26.5; px += 2.2) { E.cyl(0.12, 1.2, px, -1.4, 8.9, 0x7a5236, { lo: true, ns: true }); E.cyl(0.12, 1.2, px, -1.4, 11.1, 0x7a5236, { lo: true, ns: true }); }
    E.mover(2.6, 0.3, 2.6, 0xb08454, [-39.4, 0.1, 10], [-42.4, 0.1, 10], 8, { dwell: 1.5 });
    E.box(4.2, 1.6, 4.4, -45.9, -1.2, 10, 0xe6d6a6, { s: true, tex: "sand" });
    E.tree(-47, 11.4, 0.9, "palm", { y: 0.4 });
    E.box(2.4, 2.4, 5, 20, 0, -12, 0x2f7f5f, { s: true }); crate(1.3, 1.2, 1.3, 20, -8.6);
    sign("♻", 20, 2.6, -9.4, { size: 1.2, color: "#2f7f5f" });
    [[11.8, -2.3], [-15, 14], [-16, -16], [-14.5, 2], [-17, 24], [8, 22], [24, 6], [-10, 20], [12, -20], [-30, -12], [-30, 22], [26, -6]].forEach(function (p, i) { E.tree(p[0], p[1], 0.9 + (i % 3) * 0.12, i < 6 || i > 8 ? "palm" : "round"); });
    [[-18, 18, 0xd8473f], [-20, 2, 0x2f86d0], [-16.5, -22, 0xf2c230]].forEach(function (p) { E.cyl(0.05, 2.4, p[0], 0, p[1], 0xdfe3e8, { lo: true }); E.cone(1.4, 0.7, p[0], 2.1, p[1], p[2], { ns: true }); });
    var ITEMS = { paper: [7, 0.45, 13], plastic: [15, 2.4, 3], glass: [-7, 0, 8.6], metal: [-21, 1.9, -5], organic: [11, 0, -3.6], other: [-6, 0.78, -2.5], battery: [-45.6, 0.4, 9.6] };
    var CARD = { paper: "colors", other: "napkin", organic: "compost", battery: "battery" };
    var itemObj = {};
    Object.keys(ITEMS).forEach(function (k) {
      var p = ITEMS[k], g = E.itemMesh(k); g.position.set(p[0], p[1], p[2]); g.scale.setScalar(1.25);
      itemObj[k] = g;
      var ph = Math.random() * 6; W().anim.push(function (dt) { if (E.P.carry === g) return; ph += dt; g.rotation.y += dt * 0.8; g.position.y = p[1] + 0.05 + Math.sin(ph * 2) * 0.05; });
      E.inter({ x: p[0], y: p[1], z: p[2], r: 1.9, dy: 1.4, label: function () { return u("actPick") + " · " + t(d.items[k]); },
        can: function () { return f.talk && !f["s_" + k] && !f.held; },
        act: function () { ctx.set("held", k); hold(k); ctx.refresh(); } });
    });
    function hold(k) {
      var g = itemObj[k]; E.P.carry = g; g.scale.setScalar(1.0);
      NQ.U.hud.carry(t(d.items[k]));
    }
    function sortedCnt() { var n = 0; Object.keys(ITEMS).forEach(function (k) { if (f["s_" + k]) n++; }); return n; }
    Object.keys(binObj).forEach(function (bk) {
      var b = binObj[bk];
      E.inter({ x: b.x, y: 0, z: -10.8, r: 1.45, label: function () { return u("actDrop") + " · " + t(d.bins[bk]); }, can: function () { return !!f.held; }, act: function () {
        var k = f.held;
        if (k === bk) {
          ctx.set("s_" + k); ctx.set("held", null); E.P.carry = null; itemObj[k].visible = false; NQ.U.hud.carry(null);
          b.bounce = 0.6; ctx.eco(3); ctx.toast(t(d.rightBin), "ok");
          if (CARD[k]) ctx.award(CARD[k]);
          if (sortedCnt() === 7) ctx.toast(t(d.allSorted), "ok");
          ctx.refresh();
        } else {
          if (!f["w_" + k]) { ctx.set("w_" + k); ctx.miss(); }
          var msg = d.wrongSpecial[k] ? t(d.wrongSpecial[k]) : NQ.fmt(t(d.wrongBin), { item: lower(t(d.items[k])) });
          ctx.say("ece", [msg]);
        }
      } });
    });
    /* Compost garden: a big tree whose leaves grow into a path to the exit */
    E.box(1.6, 1.0, 1.2, -4.6, 0, -17, 0x7a5236, { s: true }); E.box(1.6, 1.0, 1.2, -4.6, 0, -18.4, 0x6a4a2a, { s: true });
    sign(t(d.labels.compost), -4.6, 1.5, -17.7, { size: 0.8 });
    E.cyl(0.8, 7.6, 0, 0, -21, 0x7a5236, { s: true, c: true });
    E.sph(3.4, 0, 12, -21.5, 0x4f9a3c, { ico: true }); E.sph(2.4, 2.2, 10.6, -19.5, 0x5aa04a, { ico: true }); E.sph(2.2, -2.4, 10.9, -23, 0x5aa04a, { ico: true });
    var PL = [[2.2, 1.0, -18.0, 1.0], [3.6, 2.0, -20.6, 1.0], [2.6, 3.0, -23.6, 1.0], [5.6, 3.0, -23.6, 0.8], [-0.2, 4.0, -24.6, 1.0], [-3.0, 5.0, -23.2, 1.0], [-3.4, 6.0, -20.2, 1.0], [-0.6, 7.0, -17.6, 1.6]];
    var plats = PL.map(function (p) {
      var g = group(p[0], p[1], p[2]); g.visible = false;
      E.cyl(p[3] * 1.15, 0.3, 0, -0.3, 0, 0x6cc24a, { parent: g });
      E.mesh("sph", 0x58b043, p[3] * 1.2, 0.12, p[3] * 2.6, 0, -0.02, 0, { parent: g, ns: true });
      var cl = E.col(p[0] - p[3], p[1] - 0.3, p[2] - p[3], p[0] + p[3], p[1], p[2] + p[3]); cl.on = false;
      return { g: g, cl: cl };
    });
    walkers([[[-10, 16], [10, 16], [10, -6], [-10, -6]], [[-23.2, 24], [-23.2, -26]]]);
    var ece = E.person({ key: "ece", x: -1.5, z: -8.4, shirt: 0x3c9a4a, vest: 0x9ee05a, pants: 0x2b3440, hair: 0x6a3a1a, long: true, yaw: 0 });
    E.person({ x: -18.5, z: 8, shirt: 0xf2c230, pants: 0x2f86d0, hair: 0x2a1b14, yaw: 2.5 });
    E.person({ x: 22, z: 12, shirt: 0xd8473f, pants: 0x3b4a5a, hair: 0x1c1410, long: true, yaw: -2 });
    function growTalk() { ctx.say("ece", [d.eceEnd], function () { ctx.set("grow"); ctx.refresh(); }); }
    E.inter({ obj: ece.g, r: 2.4, label: talkLabel, act: function () {
      if (!f.talk) { ctx.say("ece", d.ece1, function () { ctx.set("talk"); ctx.eco(5); ctx.refresh(); }); return; }
      if (sortedCnt() === 7 && !f.hier) { ctx.ask("ece", d.hierQ, function () { ctx.set("hier"); ctx.award("hierarchy"); growTalk(); }); return; }
      if (f.hier && !f.grow) { growTalk(); return; }
      ctx.say("ece", [f.grow ? d.eceEnd : (f.held ? d.ece1[2] : D.ui.hintArrow)]);
    } });
    leaves(ctx, [[-41, 1.35, 10], [20, 3.2, -12], [5.6, 3.8, -23.6]]);
    checkpoints(ctx, [[-23.5, 0, 12.4], [4, 0, -14.6]]);
    E.flat(10.4, 11.0, 1.4, 1.4, 0x6b4a2f, 0.037, "soil");
    var LS = lostSet(ctx, [
      { id: "turtle", p: [-23.5, 0, -8.5], yaw: -1.4, home: [-30.5, -0.35, -8.0], r: 2.4 },
      { id: "gull", p: [-13.6, 0, 22.4], yaw: 2.6, home: [-44, 7, 34] },
      { id: "earthworm", p: [8.8, 0.04, 9.4], yaw: 0.8, home: [10.4, 0.0, 11.0] }
    ], function () { return !!f.grow; });
    portal(ctx, -0.6, 7.0, -17.6, 0, function () { return !!f.grow; }, LS);
    return {
      start: [0, 0, 21], yaw: Math.PI, camYaw: 0, env: env,
      objectives: function () {
        return [{ t: t(d.obj.talk), done: !!f.talk }, { t: t(d.obj.sort), done: sortedCnt() === 7, n: sortedCnt(), N: 7 },
          { t: t(d.obj.hier), done: !!f.hier }, LS.obj(), { t: t(d.obj.exit), done: false }];
      },
      target: function () {
        if (!f.talk) return at(ece.g);
        if (f.held) return [0, 0, -10.6];
        if (sortedCnt() < 7) {
          var best = null, bd = 1e9, p = E.P.pos;
          Object.keys(ITEMS).forEach(function (k) { if (f["s_" + k]) return; var q = ITEMS[k], dd = (q[0] - p.x) * (q[0] - p.x) + (q[2] - p.z) * (q[2] - p.z); if (dd < bd) { bd = dd; best = q; } });
          return best;
        }
        if (!f.grow) return at(ece.g);
        if (!LS.done()) return LS.target();
        return [-0.6, 7.0, -17.6];
      },
      refresh: function (initial) {
        if (initial) {
          Object.keys(ITEMS).forEach(function (k) { if (f["s_" + k]) itemObj[k].visible = false; });
          if (f.held) hold(f.held); else NQ.U.hud.carry(null);
        }
        if (f.grow && !applied.grow) { applied.grow = 1; plats.forEach(function (p, i) { p.cl.on = true; grow(p.g, initial, i * 0.18); }); }
      }
    };
  }

  /* =====================================================================
     Level 4 · Water and Energy
     ===================================================================== */
  function water(ctx) {
    var d = ctx.d, f = ctx.f, applied = {};
    var env = { sky: 0x7f8e9c, fog: 0xbdc6ce, ground: 0x6b7a55, sunGlow: false, fogNear: 60, fogFar: 200, hemiSky: 0xdfe8f0, hemiGround: 0x6b7a55, hemiI: 0.9, sunC: 0xf3f6fa, sunI: 0.9, sunDir: [16, 30, 14] };
    var sunny = { sky: 0x4f95d6, fog: 0xcfe6f3, ground: 0x7a8a52, fogNear: 80, fogFar: 260, hemiSky: 0xe4f1ff, hemiGround: 0x7d8b55, hemiI: 1.0, sunC: 0xfff0d2, sunI: 2.0, sunDir: [16, 30, 14] };
    E.ground(-70, -70, 70, 70, 0x8cc36a);
    E.bounds(-32, -32, 32, 30);
    E.hedges(-32, -32, 32, 30, 0x5f9a48);
    hills([[-70, -80, 40, 24], [0, -95, 55, 34], [65, -75, 40, 22], [-85, 20, 30, 16], [85, 25, 30, 16]], 0x9fbf7a);
    clouds([[-40, 34, -40, 5], [0, 36, -60, 6], [40, 32, -30, 5], [-20, 38, 30, 4.5]]);
    E.flat(0, 6, 3.4, 34, 0xdcd4c2, 0.03, "slabs");
    E.flat(-12, 6, 22, 3.2, 0xdcd4c2, 0.031, "slabs");
    E.grassArea(-32, -32, 32, 30, 2400);
    E.birds(4, 6, 0, 26, 22);
    /* Main building with balcony, lift and roof */
    E.box(20, 7, 14, 0, 0, -17, 0xeee9df, { s: true, c: true, tex: "brick" });
    for (var wx = -8; wx <= 8.1; wx += 2.6) { W().wins.push({ p: [wx, 2.2, -9.97], s: [1.3, 1.3, 0.08], n: [0, 0, 1] }); W().wins.push({ p: [wx, 5.2, -9.97], s: [1.3, 1.3, 0.08], n: [0, 0, 1] }); }
    for (var wz = -22; wz <= -12; wz += 2.6) { W().wins.push({ p: [10.03, 2.2, wz], s: [0.08, 1.3, 1.3], n: [1, 0, 0] }); W().wins.push({ p: [10.03, 5.2, wz], s: [0.08, 1.3, 1.3], n: [1, 0, 0] }); W().wins.push({ p: [-10.03, 2.2, wz], s: [0.08, 1.3, 1.3], n: [-1, 0, 0] }); }
    W().winColor = 0x3d5a73;
    E.box(1.6, 2.4, 0.12, 4.2, 0, -9.95, 0x34495e, { ns: true });
    E.box(8.6, 0.3, 1.8, -4.3, 3.2, -9.1, 0xd9dde2, { s: true, tex: "noise" });
    E.col(-6.6, 3.5, -8.27, 0, 4.5, -8.13);
    E.box(6.6, 0.9, 0.06, -3.3, 3.5, -8.2, 0x9fc6dc, { ns: true, m: new THREE.MeshLambertMaterial({ color: 0x9fc6dc, transparent: true, opacity: 0.55 }) });
    crate(1.8, 1.15, 1.8, -12.6, -9.1); crate(1.8, 2.3, 1.8, -9.9, -9.1);
    E.mover(2.0, 0.3, 1.8, 0x8a96a3, [1.1, 3.2, -9.1], [1.1, 6.9, -9.1], 8, { dwell: 1.5 });
    E.cyl(0.06, 4.6, 0.0, 3.2, -8.1, 0x56606c, { lo: true }); E.cyl(0.06, 4.6, 2.2, 3.2, -8.1, 0x56606c, { lo: true });
    E.box(10.1, 0.5, 0.3, -5.05, 7, -10.15, 0xe0dbd0, { s: true });
    E.box(7.8, 0.5, 0.3, 6.1, 7, -10.15, 0xe0dbd0, { s: true });
    E.box(20, 0.5, 0.3, 0, 7, -23.85, 0xe0dbd0, { s: true });
    E.box(0.3, 0.5, 14, 9.85, 7, -17, 0xe0dbd0, { s: true });
    E.box(0.3, 0.5, 14, -9.85, 7, -17, 0xe0dbd0, { s: true });
    var panelM = new THREE.MeshLambertMaterial({ color: 0x23364c, emissive: 0x000000 }); W().disp.push(panelM);
    [[-6.5, -20.5], [-3, -20.5], [-6.5, -16.5], [-3, -16.5], [-6.5, -12.8], [-3, -12.8]].forEach(function (p) {
      E.col(p[0] - 1.4, 7, p[1] - 0.7, p[0] + 1.4, 7.8, p[1] + 0.7);
      var pn = E.mesh("box", panelM, 2.8, 0.08, 1.6, p[0], 7.75, p[1]); pn.rotation.x = -0.35;
      E.box(0.1, 0.6, 0.1, p[0] - 1.2, 7, p[1] + 0.5, 0x8a96a3, { ns: true }); E.box(0.1, 0.6, 0.1, p[0] + 1.2, 7, p[1] + 0.5, 0x8a96a3, { ns: true });
    });
    E.box(0.3, 0.3, 14, 10.15, 6.7, -17, 0x9aa6b2, { ns: true });
    E.box(0.25, 3.7, 0.25, 10.25, 3.0, -12.2, 0x9aa6b2, { ns: true });
    E.box(2.6, 0.25, 0.25, 11.6, 3.05, -12.2, 0x9aa6b2, { ns: true });
    /* Rain tank and garden */
    var tank = E.cyl(1.6, 3.0, 14, 0, -13, 0x6c8fa8, { s: true });
    var fillM = new THREE.MeshLambertMaterial({ color: 0x5ab0e6, transparent: true, opacity: 0.85 }); W().disp.push(fillM);
    var fill = E.mesh("cyl", fillM, 3.26, 1, 3.26, 14, 0.05, -13, { ns: true }); fill.scale.y = 0.1; fill.position.y = 0.05;
    sign(t(d.labels.tank), 14, 3.2, -11.2, { size: 0.9 });
    crate(1.2, 1.0, 1.2, 17.4, -10.2); crate(1.2, 2.0, 1.2, 16.3, -12.6);
    E.flat(14, 4, 12, 9, 0x6b4a2f, 0.034, "soil");
    for (var fx = 9.5; fx <= 18.5; fx += 1.5) for (var fz = 0.8; fz <= 7.2; fz += 1.6) E.sph(0.28, fx, 0.3, fz, [0xd8473f, 0xf2c230, 0xe07bb0, 0xffffff][Math.floor((fx + fz) * 3) % 4], { ns: true });
    [[-14, 16], [-20, -4], [24, 14], [-26, 18], [20, -22], [-22, -20], [26, -6], [6, 24], [-6, 24], [24, 24]].forEach(function (p, i) { E.tree(p[0], p[1], 0.95 + (i % 3) * 0.12, i % 4 === 1 ? "pine" : "round"); });
    E.cyl(0.6, 1.1, 20.5, 0, 8, 0x8a5a3b, { s: true });
    E.box(2.4, 0.3, 2.4, 22.6, 1.9, 9.8, 0x9c6b42, { s: true });
    [[21.5, 8.7], [23.7, 8.7], [21.5, 10.9], [23.7, 10.9]].forEach(function (p) { E.cyl(0.08, 1.9, p[0], 0, p[1], 0x8a5a3b, { lo: true }); });
    E.tree(24.8, 11.8, 1.1, "round");
    /* Dripping taps */
    var TAPS = [[12.5, 0, 2], [-4, 3.5, -9.7], [4, 7, -17]];
    var drips = TAPS.map(function (p, i) {
      if (i === 1) E.box(0.12, 0.12, 0.4, p[0], p[1] + 0.9, p[2] - 0.1, 0x9aa6b2, { ns: true });
      else E.cyl(0.08, 1.0, p[0], p[1], p[2], 0x9aa6b2, { lo: true });
      E.box(0.32, 0.1, 0.1, p[0], p[1] + 1.02, p[2] + 0.1, 0xc94a3a, { ns: true });
      var puddle = E.disc(p[0], p[2] + 0.35, 0.55, 0x6fb7ff, p[1] + 0.05);
      var em = E.emitter({ n: 6, x: p[0], y: p[1] + 0.85, z: p[2] + 0.22, vy: -0.4, g: 9, life: 0.42, size: 0.2, color: 0x5aa8ff, opacity: 0.9 });
      sign(t(d.labels.tap), p[0], p[1] + 1.5, p[2], { size: 0.75 });
      return { em: em, puddle: puddle };
    });
    /* Energy panel and the solar gate */
    E.box(0.9, 1.3, 0.15, 7.6, 0.8, -9.92, 0x2b3440, { ns: true });
    E.screen(0.7, 0.5, 7.6, 1.75, -9.83, 0, function (cx, w, h) { cx.fillStyle = "#10263a"; cx.fillRect(0, 0, w, h); cx.fillStyle = "#ffd65a"; [0, 1, 2, 3].forEach(function (i) { cx.fillRect(w * 0.1 + i * w * 0.21, h * 0.3, w * 0.15, h * 0.4); }); });
    sign(t(d.labels.panel), 7.6, 2.4, -9.8, { size: 0.8 });
    E.box(0.5, 4.2, 0.5, -23, 0, 3.6, 0xc9ced4, { s: true }); E.box(0.5, 4.2, 0.5, -23, 0, 8.4, 0xc9ced4, { s: true });
    var gatePanel = new THREE.MeshLambertMaterial({ color: 0x23364c, emissive: 0x000000 }); W().disp.push(gatePanel);
    E.box(3.2, 0.25, 6.2, -23, 4.2, 6, 0xc9ced4, { ns: true });
    for (var gz = 3.8; gz <= 8.21; gz += 1.45) { var gp = E.mesh("box", gatePanel, 2.8, 0.08, 1.3, -23, 4.6, gz); gp.rotation.z = 0.3; }
    sign(t(d.labels.gate), -23, 5.2, 6, { size: 0.9 });
    var rain = E.emitter({ n: 240, follow: true, x: 0, y: 9, z: 0, sx: 16, sy: 3, sz: 16, vy: -14, life: 0.9, size: 0.09, color: 0xb6d2ec, opacity: 0.6 });
    var mert = E.person({ key: "mert", x: 3, z: 19.5, shirt: 0xe07b24, pants: 0x2b3440, hair: 0x1c1410, hat: 0xf2c230, yaw: 0 });
    walkers([[[-14, 10.5], [-30, 10.5]], [[24, -4], [24, 16]]]);
    var M2 = [-19.4, 0, 8.6];
    function tapsDone() { return (f.t0 ? 1 : 0) + (f.t1 ? 1 : 0) + (f.t2 ? 1 : 0); }
    E.inter({ obj: mert.g, r: 2.4, label: talkLabel, act: function () {
      if (!f.talk) { ctx.say("mert", d.mert1, function () { ctx.set("talk"); ctx.eco(5); ctx.refresh(); }); return; }
      if (f.energy && !f.youth) { ctx.ask("mert", d.youthQ, function () { ctx.set("youth"); ctx.award("youth"); ctx.set("gate"); gateToast(ctx, LS); ctx.refresh(); }); return; }
      ctx.say("mert", [D.ui.hintArrow]);
    } });
    TAPS.forEach(function (p, i) {
      E.inter({ x: p[0], y: p[1], z: p[2], r: 1.8, dy: 1.6, label: function () { return u("actFix"); }, can: function () { return f.talk && !f["t" + i]; }, act: function () {
        ctx.measure(function () {
          ctx.set("t" + i); ctx.eco(5);
          if (!f.tapCard) { ctx.set("tapCard"); ctx.say(null, [d.tapFixed], function () { ctx.award("tap"); ctx.refresh(); }); }
          else { ctx.toast(t(d.tapToast), "ok"); ctx.refresh(); }
        }, u("fixing"));
      } });
    });
    function irrig() { ctx.ask("mert", d.irrigQ, function () { ctx.set("irrig"); ctx.award("irrig"); ctx.refresh(); }); }
    E.inter({ x: 14, y: 0, z: -11.0, r: 2.1, label: function () { return f.pipes ? u("actTalk") : u("actSolve"); }, can: function () { return f.talk && !f.irrig; }, act: function () {
      if (f.pipes) { irrig(); return; }
      NQ.U.pipes(d.pipe, function (ok) { if (!ok) return; ctx.set("pipes"); ctx.award("rain"); ctx.refresh(); irrig(); });
    } });
    E.inter({ x: 7.6, y: 0, z: -9.6, r: 1.9, label: function () { return u("actUse"); }, can: function () { return f.talk && !f.energy; }, act: function () {
      function led() { ctx.ask("mert", d.energy.ledQ, function () { ctx.set("energy"); ctx.award("light"); ctx.award("solar"); ctx.refresh(); }); }
      if (f.lights) { led(); return; }
      NQ.U.energy(d.energy, function (first) { if (first == null) return; ctx.result(first); ctx.set("lights"); led(); });
    } });
    leaves(ctx, [[14, 3.8, -13], [-8.6, 7.8, -22.6], [22.6, 3.0, 9.8]]);
    checkpoints(ctx, [[-6.6, 3.5, -9.1], [3, 7, -13.2]]);
    pond(19.6, -4.6, 1.5); dryPond(6.2, 12.2, 1.1);
    nestBox(-13.67, 2.4, 16, Math.PI / 2, 0x5e452e);
    var LS = lostSet(ctx, [
      { id: "frog", p: [6.2, 0.02, 12.2], yaw: 0.5, home: [19.2, 0.02, -4.3] },
      { id: "dragonfly", p: [15.4, 0, 1.2], yaw: -0.6, home: [20.0, 0, -4.9] },
      { id: "bat", p: [-7.3, 3.2, -8.7], yaw: 0, home: [-13.67, 2.4, 16.0], r: 2.6, dy: 3.7 }
    ], function () { return !!f.gate; });
    portal(ctx, -23, 0, 6, Math.PI / 2, function () { return !!f.gate; }, LS);
    return {
      start: [0, 0, 23], yaw: Math.PI, camYaw: 0, env: env,
      objectives: function () {
        return [{ t: t(d.obj.talk), done: !!f.talk }, { t: t(d.obj.taps), done: tapsDone() === 3, n: tapsDone(), N: 3 }, { t: t(d.obj.pipes), done: !!f.pipes },
          { t: t(d.obj.irrig), done: !!f.irrig }, { t: t(d.obj.energy), done: !!f.energy }, LS.obj(), { t: t(d.obj.exit), done: false }];
      },
      target: function () {
        if (!f.talk) return at(mert.g);
        for (var i = 0; i < 3; i++) if (!f["t" + i]) return TAPS[i];
        if (!f.irrig) return [14, 0, -11.0];
        if (!f.energy) return [7.6, 0, -9.6];
        if (!f.gate) return at(mert.g);
        if (!LS.done()) return LS.target();
        return [-23, 0, 6];
      },
      refresh: function (initial) {
        for (var i = 0; i < 3; i++) if (f["t" + i] && !applied["t" + i]) { applied["t" + i] = 1; drips[i].em.on = false; drips[i].puddle.visible = false; }
        if (f.pipes && !applied.pipes) {
          applied.pipes = 1; rain.on = false; E.setEnv(sunny);
          var tt = initial ? 10 : 0;
          W().anim.push(function (dt) { tt += dt; var k = Math.min(1, tt / 4); fill.scale.y = 0.1 + k * 2.6; fill.position.y = 0.05 + fill.scale.y / 2; });
        }
        if (f.energy && !applied.energy) {
          applied.energy = 1; gatePanel.emissive.setHex(0x2f6fb0); panelM.emissive.setHex(0x1f4a7a);
          if (initial) mert.place(M2[0], 0, M2[2]); else mert.walkTo(M2[0], M2[2]);
        }
      }
    };
  }

  /* =====================================================================
     Level 5 · NOKTA Lab
     ===================================================================== */
  function lab(ctx) {
    var d = ctx.d, f = ctx.f;
    var env = { sky: 0x5c9fd8, fog: 0xd8eaf4, ground: 0x7a8a52, fogNear: 80, fogFar: 260, hemiSky: 0xf0f6fb, hemiGround: 0x8a8f96, hemiI: 1.05, sunC: 0xffffff, sunI: 1.7, sunDir: [12, 34, 18] };
    E.flat(0, 0, 260, 260, 0x86ba5d, -0.02, { tex: "grass", grass: true });
    E.ground(-20, -20, 20, 20, 0xdfe3e6, 0, "floor");
    [[-20, 1], [20, -1]].forEach(function (wl) {
      for (var wz = -16; wz <= 16.1; wz += 4) {
        if (wl[0] < 0 && wz > -6 && wz < 2) continue;
        W().wins.push({ p: [wl[0] - wl[1] * 0.02, 1.95, wz], s: [0.08, 1.3, 1.6], n: [wl[1], 0, 0] });
      }
    });
    [[-60, -60, 60, -21.5], [-60, 21.5, 60, 60], [-60, -21.5, -21.5, 21.5], [21.5, -21.5, 60, 21.5]].forEach(function (a) { E.grassArea(a[0], a[1], a[2], a[3], 500); });
    E.bounds(-20, -20, 20, 20);
    E.box(40, 3.2, 0.6, 0, 0, -20.3, 0xeef1f5, { s: true, tex: "plaster" });
    E.box(0.6, 3.2, 40, -20.3, 0, 0, 0xeef1f5, { s: true, tex: "plaster" });
    E.box(0.6, 3.2, 40, 20.3, 0, 0, 0xeef1f5, { s: true, tex: "plaster" });
    E.box(16, 3.2, 0.6, -12, 0, 20.3, 0xeef1f5, { s: true, tex: "plaster" }); E.box(16, 3.2, 0.6, 12, 0, 20.3, 0xeef1f5, { s: true, tex: "plaster" });
    [[0, -19.98, 40, 0.06], [-19.98, 0, 0.06, 40], [19.98, 0, 0.06, 40], [-12, 19.98, 16, 0.06], [12, 19.98, 16, 0.06]].forEach(function (b) { E.box(b[2], 0.14, b[3], b[0], 0, b[1], 0x5b6672, { ns: true }); });
    [[-14, 22, 1], [14, 22.5, 1.1], [-26, 8, 1], [26, -6, 1.2], [-25, -14, 1], [25, 14, 1]].forEach(function (p) { E.tree(p[0], p[1], p[2], "round", { nocol: true }); });
    clouds([[-30, 34, -60, 4], [30, 38, -70, 4.5], [60, 36, 10, 3.5]]);
    /* Screens with NOKTA results */
    E.screen(12, 5.2, 0, 4.4, -19.95, 0, function (cx, w, h) {
      cx.fillStyle = "#0f2a3f"; cx.fillRect(0, 0, w, h);
      cx.fillStyle = "#ffffff"; cx.font = "700 " + Math.round(h * 0.08) + "px 'Atkinson Hyperlegible', Arial"; cx.textAlign = "left";
      cx.fillText(t(d.screens.heat), w * 0.05, h * 0.13);
      var rows = [[t(D.levels[0].labels.P1), -1.4], [t(D.levels[0].labels.P6), -1.1], [t(d.screens.traffic), 0.6], [t(d.screens.crowded), 0.5], [t(D.levels[0].labels.P4), 3.5]];
      var x0 = w * 0.56, sc = w * 0.085, fs = Math.round(h * 0.068);
      rows.forEach(function (r, i) {
        var y = h * (0.24 + i * 0.145), bw = r[1] * sc;
        cx.font = "400 " + fs + "px 'Atkinson Hyperlegible', Arial"; cx.textAlign = "left"; cx.fillStyle = "#cfe3f2";
        cx.fillText(r[0], w * 0.04, y + h * 0.07);
        cx.fillStyle = r[1] < 0 ? "#5ab0e6" : "#f08a5d";
        cx.fillRect(bw < 0 ? x0 + bw : x0, y, Math.abs(bw), h * 0.09);
        cx.fillStyle = "#ffffff"; cx.font = "700 " + fs + "px 'Atkinson Hyperlegible', Arial";
        cx.fillText(NQ.sgn(r[1]) + " °C", r[1] < 0 ? x0 + 10 : x0 + bw + 10, y + h * 0.07);
      });
      cx.fillStyle = "#9fb3c8"; cx.fillRect(x0 - 1, h * 0.2, 3, h * 0.74);
    }, { pw: 1024 });
    E.screen(6, 3.4, -19.95, 4.6, -2, Math.PI / 2, function (cx, w, h) {
      cx.fillStyle = "#0f2a3f"; cx.fillRect(0, 0, w, h);
      cx.fillStyle = "#ffffff"; cx.font = "700 " + Math.round(h * 0.1) + "px 'Atkinson Hyperlegible', Arial"; cx.fillText(t(d.screens.pm), w * 0.06, h * 0.16);
      var rows = [[21.7, "#f08a5d"], [17.8, "#f2c14e"], [13.9, "#cfd8e1"], [11.0, "#6fd39a"]];
      rows.forEach(function (r, i) { var y = h * (0.28 + i * 0.17); cx.fillStyle = r[1]; cx.fillRect(w * 0.42, y, r[0] / 24 * w * 0.45, h * 0.11); cx.fillStyle = "#ffffff"; cx.font = "400 " + Math.round(h * 0.075) + "px 'Atkinson Hyperlegible', Arial"; cx.fillText(t(d.screens.rows[i]) + " · " + NQ.num(r[0]), w * 0.04, y + h * 0.085); });
    }, { pw: 768 });
    /* Workshop tables */
    [[-10, 7, D.levels[0].desk], [10, 7, D.levels[2].desk], [0, 9.5, D.levels[3].desk]].forEach(function (p) {
      E.cyl(1.2, 0.8, p[0], 0, p[1], 0xf4f1ea, { s: true });
      [0, 1, 2, 3].forEach(function (k) { var a = k * Math.PI / 2 + 0.6; E.box(0.45, 0.45, 0.45, p[0] + Math.cos(a) * 1.7, 0, p[1] + Math.sin(a) * 1.7, 0x1f5f8b, { s: true }); });
      sign(t(p[2]).replace(/^[^:]+:\s*/, ""), p[0], 1.3, p[1], { size: 0.75 });
    });
    /* Data doctor */
    E.box(8, 2.0, 10, -13, 0, -2, 0xa9bccf, { s: true, tex: "noise" });
    E.box(8.06, 0.12, 10.06, -13, 1.9, -2, 0x7d8c9b, { ns: true });
    E.box(1.6, 0.9, 1.6, -8.0, 0, -2, 0x8aa0b6, { s: true, tex: "noise" });
    E.box(1.0, 0.9, 1.8, -14.5, 2.0, -2, 0x56606c, { s: true });
    E.screen(1.8, 1.1, -14.98, 3.55, -2, Math.PI / 2, function (cx, w, h) {
      cx.fillStyle = "#0f2a3f"; cx.fillRect(0, 0, w, h); cx.strokeStyle = "#6fe7ff"; cx.lineWidth = 4; cx.beginPath();
      for (var i = 0; i < 40; i++) { var x = w * 0.05 + i * w * 0.0225, y = h * (0.7 - (i < 6 ? (6 - i) * 0.06 : 0) - (i === 15 ? 0.45 : 0) - Math.sin(i) * 0.03); if (i === 0) cx.moveTo(x, y); else if (i >= 28 && i <= 32) cx.moveTo(x, y); else cx.lineTo(x, y); }
      cx.stroke();
    });
    E.person({ x: -15.6, y: 2.0, z: 0.4, shirt: 0xf4f6f8, pants: 0x3a4655, hair: 0x2a1b14, long: true, yaw: 1.8 });
    sign(t(d.labels.doctor), -14.5, 4.4, -2, { size: 0.9 });
    /* AI assistant */
    E.box(8, 3.0, 10, 13, 0, -2, 0xa9bccf, { s: true, tex: "noise" });
    E.box(8.06, 0.12, 10.06, 13, 2.9, -2, 0x7d8c9b, { ns: true });
    E.mover(1.8, 0.3, 1.8, 0x8a96a3, [7.9, 0.0, -2], [7.9, 2.7, -2], 7, { dwell: 1.5 });
    E.robot(13, 3.0, -2, -Math.PI / 2);
    sign(t(d.labels.robot), 13, 5.0, -2, { size: 0.9 });
    /* Solution card table and the stage */
    E.box(3.2, 0.9, 1.6, 0, 0, -3.5, 0x56606c, { s: true });
    var holoM = new THREE.MeshBasicMaterial({ color: 0x8fe8ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }); W().disp.push(holoM);
    var holo = E.mesh("plane", holoM, 1.4, 0.9, 1, 0, 1.7, -3.5, { ns: true });
    W().anim.push(function (dt) { holo.rotation.y += dt * 0.9; });
    sign(t(d.labels.card), 0, 2.4, -3.5, { size: 0.9 });
    E.box(14, 0.8, 7, 0, 0, -14.5, 0x9a7350, { s: true, tex: "planks" });
    E.box(14.04, 0.6, 0.06, 0, 0.1, -10.99, 0x2b4a66, { ns: true });
    E.box(6, 0.4, 0.8, 0, 0, -10.6, 0x8a6544, { s: true, tex: "planks" });
    E.box(1.2, 1.1, 0.8, 0, 0.8, -15.2, 0x1f5f8b, { s: true });
    E.box(0.9, 0.18, 0.04, 0, 1.6, -14.78, 0xf4f4f4, { ns: true });
    sign(t(d.labels.podium), 0, 2.4, -15.2, { size: 0.9 });
    /* Shelves and plants */
    E.box(1.4, 2.4, 1.0, -17, 0, 12, 0x2b3440, { s: true }); crate(1.2, 1.2, 1.2, -15.4, 12);
    for (var ly = 0.4; ly < 2.3; ly += 0.5) E.box(1.0, 0.06, 0.04, -17, ly, 12.52, 0x45e07a, { ns: true });
    E.box(1.2, 2.6, 2.4, 16.8, 0, 12, 0x8a5a3b, { s: true }); E.box(1.6, 1.3, 1.4, 14.7, 0, 12, 0xd9c7a4, { s: true });
    [[-18.5, -18.5], [18.5, -18.5], [-18.5, 18.5], [18.5, 18.5], [-6, 18.6], [6, 18.6]].forEach(function (p) { E.cyl(0.4, 0.6, p[0], 0, p[1], 0xb4532a, { s: true }); shrub(p[0], 0.6, p[1], 0.55); });
    E.person({ x: -11.4, z: 9.3, shirt: 0x3f6fb5, pants: 0x2b2f38, hair: 0x2a1b14, yaw: 2.6 }); E.person({ x: 11.2, z: 9.4, shirt: 0xe0b33f, pants: 0x3c4a5c, hair: 0x6a4428, long: true, yaw: -2.5 });
    var ada = E.person({ key: "ada", x: 2.6, z: 13, shirt: 0x0e7a78, pants: 0x2b3440, hair: 0x2a1b14, long: true, board: true, yaw: 0 });
    E.inter({ obj: ada.g, r: 2.4, label: talkLabel, act: function () {
      if (!f.talk) { ctx.say("ada", d.ada1, function () { ctx.set("talk"); ctx.eco(5); ctx.refresh(); }); return; }
      ctx.say("ada", [D.ui.hintArrow]);
    } });
    function gapQ() { ctx.ask("ada", d.doctor.q, function () { ctx.set("doctor"); ctx.award("missing"); ctx.refresh(); }); }
    E.inter({ x: -13.4, y: 2.0, z: -2, r: 2.0, dy: 1.4, label: function () { return u("actCheck"); }, can: function () { return f.talk && !f.doctor; }, act: function () {
      if (f.dmatch) { gapQ(); return; }
      NQ.U.doctor(d.doctor, function (first) { if (first == null) return; ctx.result(first); ctx.set("dmatch"); ctx.award("warmup"); gapQ(); });
    } });
    E.inter({ x: 12.6, y: 3.0, z: -2, r: 2.4, dy: 1.4, label: function () { return u("actCheck"); }, can: function () { return f.talk && !f.report; }, act: function () {
      ctx.say("robot", [d.robotHi], function () {
        NQ.U.report(d.report, function (first) { if (first == null) return; ctx.result(first); ctx.set("report"); ctx.award("ai"); ctx.award("claim"); ctx.refresh(); });
      });
    } });
    E.inter({ x: 0, y: 0, z: -3.5, r: 2.4, label: function () { return u("actUse"); }, can: function () { return f.doctor && f.report && !f.card; }, act: function () {
      NQ.U.solution(d.card, function (ch, first) { ctx.result(first); NQ.S.card = ch; ctx.set("card"); ctx.refresh(); });
    } });
    E.inter({ x: 0, y: 0.8, z: -13.8, r: 2.3, dy: 1.6, label: function () { return u("actPresent"); }, can: function () { return !!f.card; }, act: function () {
      if (!LS.done()) { lostMsg(); return; }
      ctx.say("ada", d.final.slice(0, 3), function () { ctx.award("paris"); ctx.award("cop31"); ctx.say("ada", [d.final[3]], function () { ctx.finish(); }); });
    } });
    leaves(ctx, [[-17, 3.2, 12], [7.9, 2.4, -2], [16.8, 3.4, 12]]);
    storkNest(25, -8); rosePot(-5.0, 3.8);
    nestBox(-19.78, 2.0, 6, Math.PI / 2, 0x7a5a3a).scale.setScalar(1.6);
    var LS = lostSet(ctx, [
      { id: "stork", p: [15.6, 3.0, 1.6], yaw: -2.2, home: [25, 5.75, -8], r: 2.4 },
      { id: "owl", p: [16.8, 2.6, 11.3], yaw: -1.8, home: [-19.6, 2.56, 6], dy: 2.9 },
      { id: "ladybug", p: [-5.0, 1.42, 3.8], yaw: 0.3 }
    ], null);
    return {
      start: [0, 0, 16.5], yaw: Math.PI, camYaw: 0, env: env,
      objectives: function () {
        return [{ t: t(d.obj.talk), done: !!f.talk }, { t: t(d.obj.doctor), done: !!f.doctor }, { t: t(d.obj.report), done: !!f.report },
          { t: t(d.obj.card), done: !!f.card }, LS.obj(), { t: t(d.obj.podium), done: false }];
      },
      target: function () {
        if (!f.talk) return at(ada.g);
        if (!f.doctor) return [-13.4, 2.0, -2];
        if (!f.report) return [12.6, 3.0, -2];
        if (!f.card) return [0, 0, -3.5];
        if (!LS.done()) return LS.target();
        return [0, 0.8, -13.8];
      },
      refresh: function () { }
    };
  }

  NQ.LEVELS = [heat, air, waste, water, lab];
})();
