/* NOKTA Climate Quest
   Game flow: title screen, tests, levels, menus, journal and the result card.
   Prof. Dr. Utku Kose · Code: MIT License */
(function () {
  "use strict";
  var NQ = window.NQ, D = window.GAME_DATA, E = NQ.E, U = NQ.U;
  var t = NQ.t, u = NQ.u, esc = NQ.esc, IC = U.IC;
  function $(id) { return document.getElementById(id); }
  function each(root, sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); }
  function S() { return NQ.S; }

  var LEVEL_CARDS = [["hi", "sunny", "shade", "green", "fair", "albedo", "roof"], ["pm", "who", "traffic", "idle", "smoke", "humid"],
    ["colors", "battery", "napkin", "compost", "hierarchy"], ["tap", "rain", "irrig", "light", "solar", "youth"], ["warmup", "missing", "ai", "claim", "paris", "cop31"]];
  D.levels.forEach(function (l, i) { Object.keys(l.lost || {}).forEach(function (id) { LEVEL_CARDS[i].push("c_" + id); }); });
  var TOTAL_CARDS = Object.keys(D.cards).length;
  var LETTERS = ["A", "B", "C", "D", "E"];

  var LV = null, ctx = null, inLevel = false, menuOpen = false, lastGateMsg = 0;
  var input = { fwd: 0, str: 0, jump: false, act: false, walk: false };
  var keys = {}, joy = { active: false, x: 0, y: 0, id: null, cx: 0, cy: 0 };
  NQ.touch = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);

  /* ---------- Static texts ---------- */
  function applyStatic() {
    document.documentElement.lang = NQ.lang;
    document.title = u("title");
    $("b-journal").innerHTML = IC.book; $("b-journal").setAttribute("aria-label", u("journal")); $("b-journal").title = u("journal");
    $("b-menu").innerHTML = IC.menu; $("b-menu").setAttribute("aria-label", u("menu")); $("b-menu").title = u("menu");
    $("t-jump").innerHTML = IC.jump; $("t-jump").setAttribute("aria-label", u("jump"));
    $("t-act").innerHTML = IC.hand; $("t-act").setAttribute("aria-label", u("interact"));
    $("t-cam").innerHTML = IC.cam; $("t-cam").setAttribute("aria-label", u("camBehind"));
  }
  function hudUpdate() {
    if (!inLevel || !LV) return;
    var run = S().run;
    U.hud.objectives(LV.objectives());
    U.hud.stats(S().cards.length, TOTAL_CARDS, run ? run.eco : 0, run ? run.leaves : [0, 0, 0]);
  }

  /* ---------- Level context given to the level builders ---------- */
  function makeCtx(run, preview) {
    var c = {
      run: run, f: run.f, d: D.levels[run.lv], preview: !!preview,
      set: function (k, v) { run.f[k] = v === undefined ? 1 : v; if (!preview) NQ.save(); },
      award: function (id) {
        if (preview || S().cards.indexOf(id) >= 0) return;
        S().cards.push(id); NQ.save();
        var cd = D.cards[id];
        U.toast(IC.card + "<span><b>" + esc(u("newCard")) + "</b> · " + esc(t(cd.title)) + ' <em>' + esc(cd.o) + "</em></span>", "card", 4200);
        hudUpdate();
      },
      eco: function (n) { if (preview) return; run.eco += n; NQ.save(); hudUpdate(); },
      miss: function () { if (preview) return; run.mis++; NQ.save(); },
      result: function (first) { if (first === true) c.eco(10); else if (first === false) c.miss(); },
      say: function (who, lines, cb) { U.say(who, lines, cb); },
      ask: function (who, q, cb) { U.ask(who, q, function (first) { c.result(first); if (cb) cb(first); }); },
      toast: function (txt, kind) { U.toast(esc(txt), kind); },
      measure: function (cb, text) { E.P.action = 1.6; U.busyBar(1250, text || u("measuring"), function () { E.P.action = Math.min(E.P.action, 0.15); cb(); }); },
      refresh: function () { if (LV && LV.refresh) LV.refresh(false); hudUpdate(); },
      finish: function () { finishLevel(); },
      gateMsg: function () { var n = Date.now(); if (n - lastGateMsg > 3000) { lastGateMsg = n; U.toast(esc(u("exitLocked")), "warn"); } },
      leaf: function (i) {
        if (preview || run.leaves[i]) return;
        run.leaves[i] = 1; run.eco += 5; NQ.save();
        U.toast(IC.eco + "<span>" + esc(u("leafFound")) + "</span>", "ok"); hudUpdate();
      },
      cp: function (cp) {
        if (preview) return;
        var same = run.cp && Math.abs(run.cp[0] - cp.x) < 0.01 && Math.abs(run.cp[2] - cp.z) < 0.01;
        run.cp = [cp.x, cp.y, cp.z]; run.cpYaw = E.CAM.yaw; NQ.save();
        E.world().cps.forEach(function (x) { x.set(x === cp); });
        if (!same) U.toast(esc(u("checkpoint")), "ok");
      }
    };
    return c;
  }

  /* ---------- Worlds ---------- */
  function preview(i) {
    inLevel = false; LV = null; ctx = null;
    E.newWorld();
    var run = { lv: i || 0, f: {}, leaves: [0, 0, 0], mis: 0, eco: 0, cp: null };
    var lv = NQ.LEVELS[i || 0](makeCtx(run, true));
    E.finalize(); E.setEnv(lv.env); lv.refresh(true);
    E.CAM.mode = "orbit"; E.CAM.center.set(0, 0, i === 4 ? 0 : -2); E.CAM.radius = i === 4 ? 30 : 46; E.CAM.height = i === 4 ? 20 : 24;
    E.showPlayer(false); E.hideGuide(); U.hud.show(false);
  }
  function startLevel(i, resume, keepPos) {
    U.close(); U.closeDlg(); menuOpen = false;
    var s = S();
    var run = (resume && s.run && s.run.lv === i) ? s.run : { lv: i, f: {}, leaves: [0, 0, 0], mis: 0, eco: 0, cp: null, ms: 0 };
    s.run = run; NQ.save();
    E.P.carry = null;
    E.newWorld();
    ctx = makeCtx(run, false);
    LV = NQ.LEVELS[i](ctx);
    E.finalize(); E.setEnv(LV.env);
    LV.refresh(true);
    var st = keepPos || run.cp || LV.start;
    E.teleport(st[0], st[1], st[2], LV.yaw);
    E.CAM.mode = "follow"; E.CAM.pitch = 0.42; E.CAM.dist = NQ.touch ? 9 : 8.5;
    E.CAM.yaw = keepPos ? E.CAM.yaw : (run.cp ? (run.cpYaw != null ? run.cpYaw : LV.camYaw) : LV.camYaw);
    E.CAM.snap = true;
    E.showPlayer(true);
    inLevel = true;
    U.hud.reset(); U.hud.show(true);
    U.hud.level(NQ.fmt(u("levelN"), { n: i + 1 }) + " · " + t(D.levels[i].title));
    U.hud.meter(null);
    if (!LV.meter) U.hud.meter(null);
    hudUpdate();
    if (!run.f.intro) levelIntro(i);
  }
  function respawn(msg) {
    var run = S().run, p = (run && run.cp) || LV.start;
    E.teleport(p[0], p[1], p[2]);
    U.toast(esc(u(msg)), "warn");
  }

  /* ---------- Main loop ---------- */
  var last = 0, saveT = 0, meterT = 0, hudT = 0;
  function readInput() {
    var f = 0, s = 0;
    if (keys.KeyW || keys.ArrowUp) f += 1;
    if (keys.KeyS || keys.ArrowDown) f -= 1;
    if (keys.KeyD || keys.ArrowRight) s += 1;
    if (keys.KeyA || keys.ArrowLeft) s -= 1;
    if (joy.active) { f = -joy.y; s = joy.x; }
    input.fwd = f; input.str = s;
    input.walk = !!(keys.ShiftLeft || keys.ShiftRight);
  }
  function checkWorld() {
    var W = E.world(), P = E.P;
    if (P.pos.y < W.killY) { respawn("fell"); return; }
    for (var i = 0; i < W.haz.length; i++) { var h = W.haz[i]; if (h.on && E.playerHits(h)) { respawn(h.msg || "fell"); return; } }
    for (var k = 0; k < W.trig.length; k++) {
      var tr = W.trig[k];
      if (!tr.on) continue;
      var inside = E.inTrig(tr);
      if (inside && !tr.inside) {
        tr.inside = true;
        if (!tr.done || tr.repeat) { tr.done = true; tr.fn(); if (E.world() !== W || !inLevel) return; }
      } else if (!inside) tr.inside = false;
    }
  }
  function nearest() {
    var W = E.world(), P = E.P, best = null, bd = 1e9;
    for (var i = 0; i < W.inter.length; i++) {
      var it = W.inter[i];
      if (it.can && !it.can()) continue;
      var x = it.obj ? it.obj.position.x : it.x, y = it.obj ? it.obj.position.y : it.y, z = it.obj ? it.obj.position.z : it.z;
      var dx = P.pos.x - x, dz = P.pos.z - z, d2 = dx * dx + dz * dz;
      if (d2 > it.r * it.r || Math.abs(P.pos.y - y) > it.dy) continue;
      if (d2 < bd) { bd = d2; best = it; }
    }
    return best;
  }
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = last ? Math.min(0.05, Math.max(0, (now - last) / 1000)) : 0.016; last = now;
    var W = E.world();
    var busy = U.busy() || menuOpen;
    var playing = inLevel && !busy;
    if (W) {
      if (playing || !inLevel) for (var i = 0; i < W.upd.length; i++) W.upd[i](dt);
      for (var j = 0; j < W.anim.length; j++) W.anim[j](dt);
    }
    if (playing) {
      readInput();
      E.updatePlayer(dt, input);
      input.jump = false;
      checkWorld();
      if (inLevel && E.world() === W) {
        var it = nearest();
        U.hud.prompt(it ? (typeof it.label === "function" ? it.label() : it.label) : null);
        if (input.act) {
          input.act = false;
          if (it) { E.P.faceTo = it.obj ? [it.obj.position.x, it.obj.position.z] : [it.x, it.z]; it.act(); }
        }
        E.updateGuide(dt, LV.target ? LV.target() : null);
        if (LV.meter) { meterT -= dt; if (meterT <= 0) { meterT = 0.2; U.hud.meter(LV.meter()); } }
        hudT -= dt; if (hudT <= 0) { hudT = 0.3; hudUpdate(); }
      }
    } else {
      input.jump = false; input.act = false;
      if (inLevel) U.hud.prompt(null);
    }
    if (inLevel && !menuOpen && document.visibilityState === "visible") {
      S().playMs += dt * 1000; if (S().run) S().run.ms = (S().run.ms || 0) + dt * 1000;
      saveT += dt; if (saveT > 5) { saveT = 0; NQ.save(); }
    }
    if (inLevel) E.animPlayer(dt);
    E.updateCamera(dt);
    E.render();
  }

  /* ---------- Input ---------- */
  function bindInput() {
    window.addEventListener("keydown", function (e) {
      var tag = (e.target && e.target.tagName) || "";
      var typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (e.code === "Escape") {
        if (U.dlgOpen()) return;
        if (menuOpen) { closeMenu(); e.preventDefault(); return; }
        if (inLevel && !U.ovOpen()) { openMenu(); e.preventDefault(); }
        return;
      }
      if (typing) return;
      if (U.dlgOpen()) {
        if (e.repeat) return;
        var dl = $("dlg"), m = e.code.match(/^(?:Digit|Numpad)([1-9])$/);
        if (m) { var opts = dl.querySelectorAll(".opt"); var b = opts[+m[1] - 1]; if (b && !b.disabled) { b.click(); e.preventDefault(); } return; }
        var onBtn = document.activeElement && dl.contains(document.activeElement) && document.activeElement.tagName === "BUTTON";
        if (e.code === "KeyE" || ((e.code === "Enter" || e.code === "Space") && !onBtn)) {
          var nb = dl.querySelector(".dlg-nav:not([hidden]) .btn.primary"); if (nb) { nb.click(); e.preventDefault(); }
        }
        return;
      }
      if (U.ovOpen() || !inLevel) return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].indexOf(e.code) >= 0) e.preventDefault();
      keys[e.code] = true;
      if (e.repeat) return;
      if (e.code === "Space") input.jump = true;
      if (e.code === "KeyE" || e.code === "Enter") { input.act = true; e.preventDefault(); }
      if (e.code === "KeyJ") journal(true);
      if (e.code === "KeyC") E.camBehind();
    });
    window.addEventListener("keyup", function (e) { keys[e.code] = false; });
    window.addEventListener("blur", function () { keys = {}; });
    var stage = $("stage"), drag = null;
    stage.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") showTouch();
      if (!inLevel || drag) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    stage.addEventListener("pointermove", function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      var k = e.pointerType === "touch" ? 0.009 : 0.0055;
      E.CAM.yaw -= dx * k; E.CAM.pitch = Math.max(0.05, Math.min(1.25, E.CAM.pitch + dy * k * 0.8));
    });
    function endDrag(e) { if (drag && drag.id === e.pointerId) drag = null; }
    stage.addEventListener("pointerup", endDrag); stage.addEventListener("pointercancel", endDrag);
    stage.addEventListener("wheel", function (e) { if (!inLevel) return; e.preventDefault(); E.CAM.dist = Math.max(4, Math.min(15, E.CAM.dist * (1 + e.deltaY * 0.001))); }, { passive: false });
    stage.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    var jb = $("joy"), knob = $("joy-knob");
    function jmove(e) {
      var R = 46, dx = e.clientX - joy.cx, dy = e.clientY - joy.cy, dd = Math.hypot(dx, dy);
      if (dd > R) { dx *= R / dd; dy *= R / dd; }
      joy.x = dx / R; joy.y = dy / R;
      if (Math.hypot(joy.x, joy.y) < 0.15) { joy.x = 0; joy.y = 0; }
      knob.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px)";
    }
    jb.addEventListener("pointerdown", function (e) {
      e.preventDefault(); joy.id = e.pointerId; joy.active = true;
      var r = jb.getBoundingClientRect(); joy.cx = r.left + r.width / 2; joy.cy = r.top + r.height / 2;
      try { jb.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      jmove(e);
    });
    jb.addEventListener("pointermove", function (e) { if (joy.active && e.pointerId === joy.id) jmove(e); });
    function jend(e) { if (e.pointerId !== joy.id) return; joy.active = false; joy.x = 0; joy.y = 0; knob.style.transform = ""; }
    jb.addEventListener("pointerup", jend); jb.addEventListener("pointercancel", jend);
    $("t-jump").addEventListener("pointerdown", function (e) { e.preventDefault(); input.jump = true; });
    $("t-act").addEventListener("pointerdown", function (e) { e.preventDefault(); input.act = true; });
    $("t-cam").addEventListener("pointerdown", function (e) { e.preventDefault(); E.camBehind(); });
    $("b-menu").addEventListener("click", function () { if (inLevel) openMenu(); });
    $("b-journal").addEventListener("click", function () { if (inLevel) journal(true); });
    window.addEventListener("resize", E.resize);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState !== "visible") { keys = {}; NQ.save(); } });
    window.addEventListener("pagehide", function () { NQ.save(); });
  }
  function showTouch() { if (!NQ.touch) { NQ.touch = true; U.hud.show(inLevel); } }

  /* ---------- Small screen helpers ---------- */
  function btn(k, label, cls, extra) { return '<button type="button" class="btn' + (cls ? " " + cls : "") + '" data-k="' + k + '"' + (extra || "") + ">" + esc(label) + "</button>"; }
  function wire(card, map) { Object.keys(map).forEach(function (k) { each(card, '[data-k="' + k + '"]', function (b) { b.onclick = function (ev) { map[k](ev, b); }; }); }); }
  function confirmBox(text, yes, no) {
    U.open('<h2>' + esc(u("sure")) + '</h2><p class="lead">' + esc(text) + '</p><div class="nav">' + btn("no", u("cancel")) + btn("yes", u("yes"), "danger") + "</div>",
      function (card) { wire(card, { yes: yes, no: no }); });
  }
  function nextLevelIndex() { for (var i = 0; i < 5; i++) if (!(S().levels[D.levels[i].id] || {}).done) return i; return 5; }
  function allDone() { return nextLevelIndex() === 5; }
  function langSwitch() {
    return '<div class="lang" role="group" aria-label="' + esc(u("language")) + '">' +
      '<button type="button" data-lang="en" aria-pressed="' + (NQ.lang === "en") + '">English</button><button type="button" data-lang="tr" aria-pressed="' + (NQ.lang === "tr") + '">Türkçe</button></div>';
  }
  function wireLang(card, back) {
    each(card, "[data-lang]", function (b) { b.onclick = function () { setLang(b.getAttribute("data-lang")); back(); }; });
  }
  function setLang(l) {
    if (l === NQ.lang) return;
    NQ.lang = l; S().lang = l; NQ.save(); applyStatic();
    if (inLevel && S().run) { var p = E.P.pos, keep = [p.x, p.y, p.z]; var yaw = E.CAM.yaw; startLevel(S().run.lv, true, keep); E.CAM.yaw = yaw; }
    else preview(previewIndex());
  }
  function previewIndex() { var n = nextLevelIndex(); return n > 4 ? 4 : n; }

  /* ---------- Title screen ---------- */
  function title() {
    inLevel = false; menuOpen = false; U.closeDlg();
    var s = S(), prog = NQ.hasProgress();
    var html = '<div class="title-top">' + langSwitch() + '</div><div class="logo" aria-hidden="true">' + IC.eco + "</div><h1>" + esc(u("title")) + '</h1><p class="sub">' + esc(u("subtitle")) +
      '</p><p class="lead">' + esc(u("story")) + '</p><div class="menu-btns">' +
      (prog ? btn("cont", u("cont"), "primary", " autofocus") : "") + btn("new", u("newGame"), prog ? "" : "primary", prog ? "" : " autofocus") +
      btn("levels", u("levels")) + btn("journal", u("journal")) + (s.post ? btn("results", u("resultTitle")) : "") +
      btn("help", u("controls")) + btn("settings", u("settings")) + '</div><p class="foot">' + esc(u("credits")) + "<br>" + esc(u("eduNote")) +
      '<br><a href="#" data-k="verify">' + esc(u("verifyLink")) + "</a></p>";
    U.open(html, function (card) {
      wire(card, {
        cont: function () { cont(); }, new: function () { if (NQ.hasProgress()) confirmBox(u("confirmNew"), function () { NQ.resetAll(); nameScreen(); }, title); else nameScreen(); },
        levels: function () { levels(title); }, journal: function () { journal(false); }, results: function () { results(); }, help: function () { help(title); },
        settings: function () { settings(title, true); }, verify: function (ev) { ev.preventDefault(); verify(); }
      });
      wireLang(card, title);
    }, { cls: "title" });
  }
  function cont() {
    var s = S();
    if (!s.name) { nameScreen(); return; }
    if (!s.pre) { test("pre"); return; }
    if (s.run && s.run.lv != null) { startLevel(s.run.lv, true); return; }
    var n = nextLevelIndex();
    if (n < 5) { startLevel(n, false); return; }
    if (!s.post) { test("post"); return; }
    results();
  }
  function nameScreen() {
    var html = "<h2>" + esc(u("title")) + '</h2><p class="lead">' + esc(u("story")) + '</p><label class="field"><span>' + esc(u("nameLabel")) + '</span><input id="nm" type="text" maxlength="40" autocomplete="off" value="' +
      esc(S().name || "") + '" placeholder="' + esc(u("namePh")) + '"></label><p class="fb bad" id="nm-err" hidden>' + esc(u("needName")) + '</p><div class="nav">' + btn("back", u("back")) + btn("go", u("begin"), "primary") + "</div>";
    U.open(html, function (card) {
      var inp = card.querySelector("#nm");
      function go() {
        var v = inp.value.replace(/\s+/g, " ").trim();
        if (v.length < 2) { card.querySelector("#nm-err").hidden = false; inp.focus(); return; }
        var s = S(); s.name = v; if (!s.started) s.started = new Date().toISOString(); NQ.save(); test("pre");
      }
      wire(card, { back: title, go: go });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } });
      U.focusSoon(inp);
    }, { nofocus: true });
  }

  /* ---------- Pre-test and final test ---------- */
  function test(kind) {
    inLevel = false; U.hud.show(false); E.hideGuide();
    var n = D.test.length, ans = [], i = 0, t0 = Date.now();
    for (var a = 0; a < n; a++) ans.push(null);
    var orders = D.test.map(function (q) { return NQ.shuffle(q.opts.map(function (_, k) { return k; })); });
    var name = kind === "pre" ? u("preTitle") : u("postTitle");
    function intro() {
      U.open("<h2>" + esc(name) + '</h2><p class="lead">' + esc(kind === "pre" ? u("preIntro") : u("postIntro")) + '</p><div class="nav">' + btn("go", u("begin"), "primary") + "</div>",
        function (card) { wire(card, { go: render }); });
    }
    function render() {
      var q = D.test[i];
      var html = '<div class="qhead"><span>' + esc(name) + "</span><span>" + esc(NQ.fmt(u("testProgress"), { i: i + 1, n: n })) + '</span></div><div class="progress"><i style="width:' + ((i + 1) / n * 100).toFixed(1) +
        '%"></i></div><h2 class="q">' + esc(t(q.q)) + '</h2><div class="choices" role="radiogroup">' + orders[i].map(function (oi, k) {
          var on = ans[i] === oi;
          return '<button type="button" class="choice radio' + (on ? " on" : "") + '" role="radio" aria-checked="' + on + '" data-o="' + oi + '"><span class="key">' + LETTERS[k] + "</span><span>" + esc(t(q.opts[oi])) + "</span></button>";
        }).join("") + '</div><div class="nav">' + (i > 0 ? btn("prev", u("back")) : "<span></span>") +
        btn("next", i < n - 1 ? u("next") : u("finish"), "primary", ans[i] == null ? " disabled" : "") + "</div>";
      U.open(html, function (card) {
        each(card, ".choice", function (b) { b.onclick = function () { ans[i] = +b.getAttribute("data-o"); render(); U.focusSoon(U.card().querySelector('.btn[data-k="next"]')); }; });
        wire(card, { prev: function () { i--; render(); }, next: function () { if (ans[i] == null) return; if (i < n - 1) { i++; render(); } else finish(); } });
      }, { nofocus: ans[i] != null });
    }
    function finish() {
      var rec = { a: ans, ms: Date.now() - t0, at: new Date().toISOString() };
      if (kind === "pre") {
        S().pre = rec; NQ.save();
        U.open("<h2>" + esc(u("preTitle")) + '</h2><p class="lead">' + esc(u("preDone")) + '</p><div class="nav">' + btn("go", NQ.fmt(u("levelN"), { n: 1 }) + " · " + t(D.levels[0].title), "primary") + "</div>",
          function (card) { wire(card, { go: function () { startLevel(0, false); } }); });
      } else {
        S().post = rec; S().finished = rec.at; NQ.save(); review();
      }
    }
    intro();
  }
  function score(rec) { var n = 0; if (!rec) return 0; D.test.forEach(function (q, i) { if (rec.a[i] === q.a) n++; }); return n; }
  function review() {
    var s = S();
    var html = "<h2>" + esc(u("review")) + '</h2><p class="lead">' + esc(NQ.fmt(u("reviewIntro"), { pre: score(s.pre), post: score(s.post), n: D.test.length })) + '</p><ol class="review">' +
      D.test.map(function (q, i) {
        var pa = s.pre ? s.pre.a[i] : null, qa = s.post ? s.post.a[i] : null;
        function mark(a) { return a === q.a ? '<span class="ok">' + IC.check + "</span>" : '<span class="bad">' + IC.cross + "</span>"; }
        return "<li><p class=\"q\">" + esc(t(q.q)) + '</p><p class="ans">' + mark(pa) + "<b>" + esc(u("resPre")) + ":</b> " + esc(pa != null ? t(q.opts[pa]) : "-") + "</p>" +
          '<p class="ans">' + mark(qa) + "<b>" + esc(u("resPost")) + ":</b> " + esc(qa != null ? t(q.opts[qa]) : "-") + "</p>" +
          '<p class="right"><b>' + esc(u("rightAnswer")) + ":</b> " + esc(t(q.opts[q.a])) + '</p><p class="why">' + esc(t(q.why)) + "</p></li>";
      }).join("") + '</ol><div class="nav">' + btn("go", u("toResults"), "primary") + "</div>";
    U.open(html, function (card) { wire(card, { go: results }); }, { wide: true });
  }

  /* ---------- Results ---------- */
  function cyrb53(str, seed) {
    var h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (var i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
  }
  NQ.checkCode = function (body) {
    var norm = body.replace(/\s+/g, " ").trim();
    var s = cyrb53("NOKTA|2026|" + norm, 2026).toString(36).toUpperCase();
    while (s.length < 11) s = "0" + s;
    return s.slice(0, 4) + "-" + s.slice(4, 8) + "-" + s.slice(8, 11);
  };
  function outcomeRows() {
    var s = S();
    return Object.keys(D.outcomes).map(function (k) {
      var idx = []; D.test.forEach(function (q, i) { if (q.o === k) idx.push(i); });
      var pre = 0, post = 0;
      idx.forEach(function (i) { if (s.pre && s.pre.a[i] === D.test[i].a) pre++; if (s.post && s.post.a[i] === D.test[i].a) post++; });
      return { k: k, text: t(D.outcomes[k]), n: idx.length, pre: pre, post: post };
    });
  }
  function stats() {
    var s = S(), stars = 0, eco = 0;
    D.levels.forEach(function (l) { var r = s.levels[l.id]; if (r) { stars += r.stars || 0; eco += r.eco || 0; } });
    return { stars: stars, eco: eco, cards: s.cards.length, min: Math.max(1, Math.round(s.playMs / 60000)) };
  }
  function fmtDate(iso) {
    var d = iso ? new Date(iso) : new Date();
    try { return d.toLocaleString(NQ.lang === "tr" ? "tr-TR" : "en-GB", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }); }
    catch (e) { return d.toISOString().slice(0, 16).replace("T", " "); }
  }
  function letters(rec) {
    if (!rec) return "-";
    return rec.a.map(function (a, i) { return (i + 1) + (a == null ? "-" : LETTERS[a]); }).join(" ");
  }
  function resultText() {
    var s = S(), st = stats(), pre = score(s.pre), post = score(s.post), n = D.test.length;
    var L = [];
    L.push(u("title") + " · " + u("resultTitle"));
    L.push(u("resName") + ": " + s.name);
    L.push(u("resDate") + ": " + fmtDate(s.finished));
    L.push(u("resPre") + ": " + pre + "/" + n + " · " + u("resPost") + ": " + post + "/" + n + " · " + u("resGain") + ": " + (post - pre >= 0 ? "+" : "") + (post - pre));
    L.push(u("resTime") + ": " + st.min + " " + u("minutes") + " · " + u("resStars") + ": " + st.stars + "/15 · " + u("resCards") + ": " + st.cards + "/" + TOTAL_CARDS + " · " + u("resEco") + ": " + st.eco);
    L.push(u("resByOutcome") + ":");
    outcomeRows().forEach(function (r) { L.push("  " + r.k + " " + r.pre + "/" + r.n + " → " + r.post + "/" + r.n + " · " + r.text); });
    if (s.card) { L.push(u("resCard") + ":"); NQ.cardLines(s.card).forEach(function (l) { L.push("  " + l[0] + ": " + l[1]); }); }
    L.push(u("answersPre") + ": " + letters(s.pre));
    L.push(u("answersPost") + ": " + letters(s.post));
    L.push(u("answersNote"));
    var body = L.join("\n");
    return body + "\n" + u("resCode") + ": " + NQ.checkCode(body);
  }
  function results() {
    inLevel = false; U.hud.show(false); E.hideGuide();
    var s = S();
    if (!s.post) { title(); return; }
    var st = stats(), pre = score(s.pre), post = score(s.post), n = D.test.length, text = resultText();
    var code = text.split("\n").pop().split(": ").pop();
    var html = '<div class="result" id="result"><div class="res-head"><div class="logo" aria-hidden="true">' + IC.eco + "</div><div><h2>" + esc(u("resultTitle")) + "</h2><p>" + esc(u("title")) + "</p></div></div>" +
      '<dl class="res-grid"><div><dt>' + esc(u("resName")) + "</dt><dd>" + esc(s.name) + "</dd></div><div><dt>" + esc(u("resDate")) + "</dt><dd>" + esc(fmtDate(s.finished)) + "</dd></div>" +
      "<div><dt>" + esc(u("resPre")) + "</dt><dd>" + pre + "/" + n + "</dd></div><div><dt>" + esc(u("resPost")) + "</dt><dd>" + post + "/" + n + "</dd></div>" +
      "<div><dt>" + esc(u("resGain")) + "</dt><dd>" + (post - pre >= 0 ? "+" : "") + (post - pre) + "</dd></div><div><dt>" + esc(u("resTime")) + "</dt><dd>" + st.min + " " + esc(u("minutes")) + "</dd></div>" +
      "<div><dt>" + esc(u("resStars")) + "</dt><dd>" + st.stars + "/15</dd></div><div><dt>" + esc(u("resCards")) + "</dt><dd>" + st.cards + "/" + TOTAL_CARDS + "</dd></div></dl>" +
      "<h3>" + esc(u("resByOutcome")) + '</h3><table class="outc"><tbody>' + outcomeRows().map(function (r) {
        return "<tr><th>" + r.k + "</th><td>" + esc(r.text) + '</td><td class="sc">' + r.pre + "/" + r.n + " → <b>" + r.post + "/" + r.n + "</b></td></tr>";
      }).join("") + "</tbody></table>" +
      (s.card ? "<h3>" + esc(u("resCard")) + '</h3><div class="sol">' + NQ.cardLines(s.card).map(function (l) { return "<div><b>" + esc(l[0]) + "</b><span>" + esc(l[1]) + "</span></div>"; }).join("") + "</div>" : "") +
      '<p class="code"><b>' + esc(u("resCode")) + ":</b> <code>" + esc(code) + '</code></p><p class="muted">' + esc(u("shareNote")) + "</p></div>" +
      '<textarea id="res-text" class="res-text" readonly aria-label="' + esc(u("resultTitle")) + '">' + esc(text) + '</textarea><div class="nav noprint">' +
      btn("menu", u("mainMenu")) + btn("review", u("review")) + btn("print", u("print")) + btn("dl", u("download")) + btn("copy", u("copy"), "primary") + "</div>";
    U.open(html, function (card) {
      wire(card, {
        menu: title, review: review, print: function () { window.print(); },
        dl: function () {
          var blob = new Blob([text], { type: "text/plain;charset=utf-8" }), a = document.createElement("a");
          var slug = (s.name || "sonuc").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
          a.href = URL.createObjectURL(blob); a.download = "NOKTA-Climate-Quest-" + (slug || "result") + ".txt";
          document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
        },
        copy: function () {
          var ta = card.querySelector("#res-text");
          function fallback() { ta.focus(); ta.select(); try { document.execCommand("copy"); U.toast(esc(u("copied")), "ok"); } catch (e) { /* ignore */ } }
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { U.toast(esc(u("copied")), "ok"); }, fallback);
          else fallback();
        }
      });
    }, { wide: true, cls: "results" });
  }
  function verify() {
    var html = "<h2>" + esc(u("verifyTitle")) + '</h2><p class="lead">' + esc(u("verifyIntro")) + '</p><textarea id="vt" class="res-text" rows="10"></textarea><p id="vres" class="fb" hidden></p><div class="nav">' +
      btn("back", u("back")) + btn("go", u("verifyBtn"), "primary") + "</div>";
    U.open(html, function (card) {
      wire(card, {
        back: title,
        go: function () {
          var txt = card.querySelector("#vt").value.replace(/\r/g, ""), lines = txt.split("\n"), out = card.querySelector("#vres");
          var head = -1, end = -1, code = null;
          lines.forEach(function (l, i) { if (head < 0 && (l.indexOf(t(D.ui.title) + " · ") >= 0 || l.indexOf(D.ui.title.tr + " · ") >= 0 || l.indexOf(D.ui.title.en + " · ") >= 0)) head = i; });
          for (var i = lines.length - 1; i >= 0; i--) { var m = lines[i].match(/(Denetim kodu|Check code)\s*:\s*([0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{3})/i); if (m) { end = i; code = m[2].toUpperCase(); break; } }
          out.hidden = false;
          if (head < 0 || end < 0 || end <= head) { out.className = "fb bad"; out.textContent = u("verifyNone"); return; }
          var ok = NQ.checkCode(lines.slice(head, end).join("\n")) === code;
          out.className = "fb " + (ok ? "ok" : "bad"); out.textContent = ok ? u("verifyOk") : u("verifyBad");
        }
      });
    });
  }

  /* ---------- Level screens ---------- */
  function levelIntro(i) {
    var d = D.levels[i];
    var html = '<p class="kicker">' + esc(NQ.fmt(u("levelN"), { n: i + 1 })) + "</p><h2>" + esc(t(d.title)) + '</h2><p class="table-tag">' + esc(t(d.table)) + '</p><p class="lead">' + esc(t(d.intro)) +
      '</p><p class="lost-note">' + esc(u("lostIntro")) + "</p><h3>" + esc(u("objectives")) + '</h3><ol class="obj-list">' + LV.objectives().map(function (o) { return "<li>" + esc(o.t) + "</li>"; }).join("") + '</ol><p class="muted">' +
      esc(NQ.touch ? u("introTouch") : u("introKeys")) + '</p><div class="nav">' + btn("go", u("begin"), "primary") + "</div>";
    U.open(html, function (card) { wire(card, { go: function () { ctx.set("intro"); U.close(); } }); });
  }
  function finishLevel() {
    var s = S(), run = s.run; if (!run) return;
    var i = run.lv, id = D.levels[i].id;
    var st = [1, run.leaves.every(Boolean) ? 1 : 0, run.mis === 0 ? 1 : 0], ns = st[0] + st[1] + st[2];
    var prev = s.levels[id] || {};
    var eco = run.eco + 50;
    s.levels[id] = { done: true, stars: Math.max(prev.stars || 0, ns), eco: Math.max(prev.eco || 0, eco), last: ns, ms: Math.round(run.ms || 0) };
    s.run = null; NQ.save();
    inLevel = false; E.hideGuide(); U.hud.show(false); U.closeDlg(); E.P.carry = null;
    var got = LEVEL_CARDS[i].filter(function (c) { return s.cards.indexOf(c) >= 0; }).length;
    var labels = [u("starDone"), u("starLeaves"), u("starClean")];
    var html = '<p class="kicker">' + esc(NQ.fmt(u("levelN"), { n: i + 1 })) + "</p><h2>" + esc(u("levelDone")) + '</h2><div class="stars">' + st.map(function (v) { return '<span class="' + (v ? "on" : "") + '">' + IC.star + "</span>"; }).join("") +
      '</div><ul class="star-list">' + st.map(function (v, k) { return '<li class="' + (v ? "on" : "") + '">' + (v ? IC.check : IC.cross) + "<span>" + esc(labels[k]) + "</span></li>"; }).join("") +
      '</ul><p class="lead">' + esc(NQ.fmt(u("levelSummary"), { got: got, all: LEVEL_CARDS[i].length, eco: eco })) + '</p><div class="nav">' + btn("menu", u("mainMenu")) + btn("levels", u("levels")) +
      (i < 4 ? btn("next", u("toNext"), "primary") : btn("test", u("toTest"), "primary")) + "</div>";
    U.open(html, function (card) {
      wire(card, {
        menu: function () { preview(previewIndex()); title(); }, levels: function () { levels(function () { preview(previewIndex()); title(); }); },
        next: function () { startLevel(i + 1, false); }, test: function () { preview(4); test("post"); }
      });
    });
  }
  function levels(back) {
    var s = S();
    var html = "<h2>" + esc(u("levels")) + "</h2>" + (!s.pre ? '<p class="fb warn">' + esc(u("needPre")) + "</p>" : "") + '<div class="lv-list">' + D.levels.map(function (l, i) {
      var r = s.levels[l.id] || {}, open = !!s.pre && (i === 0 || (s.levels[D.levels[i - 1].id] || {}).done);
      var stars = [0, 1, 2].map(function (k) { return '<span class="' + (k < (r.stars || 0) ? "on" : "") + '">' + IC.star + "</span>"; }).join("");
      var going = s.run && s.run.lv === i;
      return '<div class="lv' + (open ? "" : " locked") + '"><div class="lv-n">' + (i + 1) + '</div><div class="lv-t"><b>' + esc(t(l.title)) + "</b><small>" + esc(t(l.table)) + '</small><div class="stars sm">' + stars + "</div></div>" +
        (open ? btn("play", going ? u("cont") : (r.done ? u("replay") : u("play")), r.done && !going ? "" : "primary", ' data-i="' + i + '"') : '<span class="lockic" title="' + esc(u("locked")) + '">' + IC.lock + "</span>") + "</div>";
    }).join("") + '</div><div class="lv-post">' + (s.post ? btn("results", u("resultTitle"), "primary") : allDone() ? btn("post", u("toTest"), "primary") : '<p class="muted">' + esc(u("needLevels")) + "</p>") +
      '</div><div class="nav">' + btn("back", u("back")) + "</div>";
    U.open(html, function (card) {
      each(card, '[data-k="play"]', function (b) { b.onclick = function () { var i = +b.getAttribute("data-i"); startLevel(i, !!(S().run && S().run.lv === i)); }; });
      wire(card, { back: back, results: results, post: function () { test("post"); } });
    });
  }
  function journal(fromLevel) {
    var s = S();
    var html = "<h2>" + esc(u("journal")) + '</h2><p class="lead">' + esc(u("journalIntro")) + "</p>" + LEVEL_CARDS.map(function (ids, i) {
      return "<h3>" + (i + 1) + ". " + esc(t(D.levels[i].title)) + ' <small>' + ids.filter(function (c) { return s.cards.indexOf(c) >= 0; }).length + "/" + ids.length + '</small></h3><div class="jcards">' + ids.map(function (id) {
        var c = D.cards[id];
        if (s.cards.indexOf(id) < 0) return '<div class="jcard locked"><b>?</b><span>' + esc(u("cardLocked")) + "</span></div>";
        return '<div class="jcard"><div class="jc-top"><b>' + esc(t(c.title)) + '</b><span class="tag" title="' + esc(t(D.outcomes[c.o])) + '">' + c.o + "</span></div><p>" + esc(t(c.text)) + '</p><small>' + esc(u("source")) + ": " + esc(t(c.src)) + "</small></div>";
      }).join("") + "</div>";
    }).join("") + '<div class="nav">' + btn("close", fromLevel ? u("resume") : u("back"), "primary") + "</div>";
    if (fromLevel) menuOpen = true;
    U.open(html, function (card) { wire(card, { close: function () { if (fromLevel) closeMenu(); else title(); } }); }, { wide: true });
  }
  function help(back) {
    var html = "<h2>" + esc(u("helpTitle")) + '</h2><p class="lead">' + u("helpKeys") + "</p><p>" + u("helpTouch") + "</p><p>" + esc(u("helpGoal")) + '</p><div class="nav">' + btn("back", u("back"), "primary") + "</div>";
    U.open(html, function (card) { wire(card, { back: back }); });
  }
  function settings(back, fromTitle) {
    var html = "<h2>" + esc(u("settings")) + '</h2><h3>' + esc(u("language")) + "</h3>" + langSwitch() + "<h3>" + esc(u("graphics")) + '</h3><div class="lang" role="group"><button type="button" data-g="high" aria-pressed="' + (NQ.gfx === "high") + '">' +
      esc(u("high")) + '</button><button type="button" data-g="low" aria-pressed="' + (NQ.gfx === "low") + '">' + esc(u("low")) + '</button></div><p class="muted">' + esc(u("graphicsNote")) + "</p>" +
      (fromTitle ? '<h3>' + esc(u("resetAll")) + "</h3>" + btn("reset", u("resetAll"), "danger") : "") + '<div class="nav">' + btn("back", u("back"), "primary") + "</div>";
    U.open(html, function (card) {
      wireLang(card, function () { settings(back, fromTitle); });
      each(card, "[data-g]", function (b) { b.onclick = function () { var g = b.getAttribute("data-g"); S().gfx = g; NQ.save(); E.setGfx(g); settings(back, fromTitle); }; });
      wire(card, { back: back, reset: function () { confirmBox(u("resetConfirm"), function () { NQ.resetAll(); preview(0); title(); }, function () { settings(back, fromTitle); }); } });
    });
  }
  function openMenu() {
    if (!inLevel) return;
    menuOpen = true; U.closeDlg();
    var html = "<h2>" + esc(u("menu")) + '</h2><div class="menu-btns">' + btn("resume", u("resume"), "primary", " autofocus") + btn("cp", u("toCheckpoint")) + btn("journal", u("journal")) +
      btn("help", u("controls")) + btn("settings", u("settings")) + btn("restart", u("restartLevel")) + btn("levels", u("levels")) + btn("main", u("mainMenu")) + "</div>";
    U.open(html, function (card) {
      wire(card, {
        resume: closeMenu, cp: function () { closeMenu(); respawn("checkpointBack"); }, journal: function () { journal(true); },
        help: function () { help(openMenu); }, settings: function () { settings(openMenu, false); },
        restart: function () { confirmBox(u("restartConfirm"), function () { var i = S().run.lv; S().run = null; startLevel(i, false); }, openMenu); },
        levels: function () { NQ.save(); inLevel = false; menuOpen = false; U.hud.show(false); E.hideGuide(); levels(function () { preview(previewIndex()); title(); }); },
        main: function () { NQ.save(); menuOpen = false; preview(previewIndex()); title(); }
      });
    });
  }
  function closeMenu() { U.close(); menuOpen = false; }

  /* ---------- Boot ---------- */
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var p = Promise.all([document.fonts.load("700 40px 'Atkinson Hyperlegible'"), document.fonts.load("400 40px 'Atkinson Hyperlegible'")]).catch(function () { /* ignore */ });
    return Promise.race([p, new Promise(function (r) { setTimeout(r, 2500); })]);
  }
  function boot() {
    applyStatic();
    if (!E.init($("stage"))) { $("boot").innerHTML = "<p>" + esc(u("noWebgl")) + "</p>"; return; }
    bindInput();
    fontsReady().then(function () {
      preview(previewIndex());
      $("boot").hidden = true;
      title();
      requestAnimationFrame(loop);
    });
  }
  /* A small handle used by the automated play test. */
  window.NQ_TEST = {
    state: function () { return { inLevel: inLevel, menuOpen: menuOpen, busy: U.busy(), lv: S().run ? S().run.lv : null, flags: S().run ? S().run.f : null, pos: [E.P.pos.x, E.P.pos.y, E.P.pos.z], onGround: E.P.onGround }; },
    teleport: function (x, y, z) { E.teleport(x, y, z); },
    face: function (x, z) { E.CAM.yaw = Math.atan2(E.P.pos.x - x, E.P.pos.z - z); },
    hold: function (k, v) { keys[k] = v; },
    jump: function () { input.jump = true; },
    act: function () { input.act = true; },
    nearest: function () { var it = inLevel ? nearest() : null; return it ? (typeof it.label === "function" ? it.label() : it.label) : null; },
    target: function () { return LV && LV.target ? LV.target() : null; },
    objectives: function () { return LV ? LV.objectives() : null; },
    start: function (i, r) { startLevel(i, !!r); },
    flag: function (k, v) { if (ctx) { ctx.set(k, v === undefined ? 1 : v); ctx.refresh(); } },
    lost: function () { return inLevel && NQ.LOSTNOW ? NQ.LOSTNOW.left() : []; },
    movers: function () { var W = E.world(); return W ? W.cols.filter(function (c) { return c.mov; }).map(function (c) { return [c.x0, c.y0, c.z0, c.x1, c.y1, c.z1]; }) : []; },
    resultText: resultText
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
