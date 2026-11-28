/* NOKTA Climate Quest
   Interface: dialogs, overlays, toasts, heads-up display and the puzzles of the levels.
   Prof. Dr. Utku Kose · Code: MIT License */
(function () {
  "use strict";
  var NQ = window.NQ, D = window.GAME_DATA;
  var t = NQ.t, u = NQ.u, esc = NQ.esc;
  var U = NQ.U = {};
  function $(id) { return document.getElementById(id); }
  function each(root, sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); }
  function focusSoon(el) { if (el) setTimeout(function () { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }, 30); }
  U.focusSoon = focusSoon;

  var IC = U.IC = {
    card: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    eco: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M5 19l8-8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.5 6 .9-4.35 4.25 1 6L12 17l-5.35 2.85 1-6L3.3 9.6l6-.9z" fill="currentColor"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 6v13" stroke="currentColor" stroke-width="2"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    jump: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6.5 11.5L12 6l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    hand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11m0-1V5a1.5 1.5 0 0 1 3 0v6m0-4.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6.5 7S5 18 4.5 15.5L3.6 12.8a1.5 1.5 0 0 1 2.6-1.4L8 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.4-5.7M20 4.5v4.2h-4.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------- Dialogs ---------- */
  var dlgOpen = false, ovOpen = false, busyOn = false, curWho = null;
  U.busy = function () { return dlgOpen || ovOpen || busyOn; };
  U.dlgWho = function () { return dlgOpen ? curWho : null; };
  U.dlgOpen = function () { return dlgOpen; };
  U.ovOpen = function () { return ovOpen; };
  function whoHtml(who) {
    if (!who) return "";
    var n = D.names[who] ? t(D.names[who]) : t(who);
    return '<div class="dlg-who">' + esc(n) + "</div>";
  }
  function closeDlg() { var el = $("dlg"); el.hidden = true; el.innerHTML = ""; dlgOpen = false; curWho = null; }
  U.closeDlg = closeDlg;
  /* lines: one text object or a list; cb runs after the last line. */
  U.say = function (who, lines, cb) {
    var list = (Array.isArray(lines) ? lines : [lines]).slice(), i = 0;
    curWho = who || null;
    function step() {
      if (i >= list.length) { closeDlg(); if (cb) cb(); return; }
      var el = $("dlg");
      el.innerHTML = '<div class="dlg-box">' + whoHtml(who) + '<p class="dlg-text">' + esc(t(list[i])) + "</p>" +
        (list.length > 1 ? '<span class="dlg-count">' + (i + 1) + "/" + list.length + "</span>" : "") +
        '<div class="dlg-nav"><button type="button" class="btn primary" data-k="next">' + esc(i < list.length - 1 ? u("next") : u("ok")) + "</button></div></div>";
      el.hidden = false; dlgOpen = true;
      var b = el.querySelector('[data-k="next"]');
      b.onclick = function () { i++; step(); };
      focusSoon(b);
    }
    step();
  };
  /* q: {text, opts:[{t, ok, fb}]}. cb(firstTry) runs after the right answer is confirmed. */
  U.ask = function (who, q, cb) {
    var order = NQ.shuffle(q.opts.map(function (_, i) { return i; }));
    var first = true, solved = false, el = $("dlg");
    curWho = who || null;
    el.innerHTML = '<div class="dlg-box">' + whoHtml(who) + '<p class="dlg-text">' + esc(t(q.text)) + '</p><div class="dlg-opts">' +
      order.map(function (oi, k) {
        return '<button type="button" class="opt" data-i="' + oi + '"><span class="key">' + (k + 1) + "</span><span>" + esc(t(q.opts[oi].t)) + "</span></button>";
      }).join("") + '</div><div class="dlg-fb" hidden></div><div class="dlg-nav" hidden><button type="button" class="btn primary" data-k="next">' + esc(u("next")) + "</button></div></div>";
    el.hidden = false; dlgOpen = true;
    var fb = el.querySelector(".dlg-fb"), nav = el.querySelector(".dlg-nav");
    each(el, ".opt", function (b) {
      b.onclick = function () {
        if (solved || b.disabled) return;
        var o = q.opts[+b.getAttribute("data-i")];
        fb.hidden = false;
        if (o.ok) {
          solved = true; b.classList.add("right"); curWho = who || null;
          each(el, ".opt", function (x) { x.disabled = true; });
          fb.className = "dlg-fb ok";
          fb.innerHTML = "<b>" + esc(u("correct")) + ".</b> " + esc(t(o.fb || ""));
          nav.hidden = false;
          var nb = nav.querySelector("button");
          nb.onclick = function () { closeDlg(); if (cb) cb(first); };
          focusSoon(nb);
        } else {
          first = false; b.classList.add("wrong"); b.disabled = true;
          fb.className = "dlg-fb bad";
          fb.innerHTML = "<b>" + esc(u("wrong")) + ".</b> " + esc(t(o.fb || "")) + " " + esc(u("tryOther"));
        }
      };
    });
    focusSoon(el.querySelector(".opt"));
  };

  /* ---------- Overlay cards ---------- */
  U.open = function (html, mount, o) {
    var ov = $("ov"), card = $("ov-card");
    card.className = "card" + (o && o.wide ? " wide" : "") + (o && o.cls ? " " + o.cls : "");
    card.innerHTML = html; ov.hidden = false; ovOpen = true; card.scrollTop = 0;
    if (mount) mount(card);
    if (!(o && o.nofocus)) focusSoon(card.querySelector("[autofocus]") || card.querySelector(".btn.primary") || card.querySelector("button, input, select"));
  };
  U.close = function () { $("ov").hidden = true; $("ov-card").innerHTML = ""; ovOpen = false; };
  U.card = function () { return $("ov-card"); };

  /* ---------- Toasts ---------- */
  U.toast = function (html, kind, ms) {
    var box = $("toasts"), el = document.createElement("div");
    el.className = "toast" + (kind ? " " + kind : ""); el.innerHTML = html;
    box.appendChild(el);
    while (box.children.length > 3) box.removeChild(box.firstChild);
    setTimeout(function () { el.classList.add("out"); setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 450); }, ms || 3400);
  };

  /* ---------- Busy bar (measurement in progress) ---------- */
  U.busyBar = function (ms, text, cb) {
    var el = $("hud-busy");
    busyOn = true;
    el.innerHTML = '<span>' + esc(text) + '</span><div class="bar"><i style="animation-duration:' + ms + 'ms"></i></div>';
    el.hidden = false;
    setTimeout(function () { el.hidden = true; el.innerHTML = ""; busyOn = false; if (cb) cb(); }, ms);
  };

  /* ---------- Heads-up display ---------- */
  var lastObj = "", lastStats = "";
  U.hud = {
    show: function (v) { document.body.classList.toggle("touch", !!NQ.touch); $("hud").hidden = !v; $("touch").hidden = !(v && NQ.touch); if (!v) U.hud.prompt(null); },
    level: function (txt) { $("hud-level").textContent = txt; },
    objectives: function (list) {
      var cur = -1;
      list.forEach(function (o, i) { if (cur < 0 && !o.done) cur = i; });
      var html = '<h3>' + esc(u("objectives")) + "</h3><ol>" + list.map(function (o, i) {
        var cls = (o.done ? "done" : (i === cur ? "cur" : "")) + (o.sig != null ? " sig-item" : "");
        var sig = "";
        if (o.sig != null) {
          sig = ' <span class="sig" role="img" aria-label="' + esc(u("signal")) + ": " + o.sig + '/5">';
          for (var k = 1; k <= 5; k++) sig += '<i class="' + (k <= o.sig ? "on" : "") + '"></i>';
          sig += "</span>";
        }
        return '<li class="' + cls + '"><span class="tick">' + (o.done ? IC.check : "") + "</span><span>" + esc(o.t) +
          (o.n != null ? ' <b class="cnt">' + o.n + "/" + o.N + "</b>" : "") + sig + "</span></li>";
      }).join("") + "</ol>";
      if (html !== lastObj) { $("hud-obj").innerHTML = html; lastObj = html; }
    },
    stats: function (cards, total, eco, leaves) {
      var html = '<span class="chip" title="' + esc(u("cards")) + '">' + IC.card + "<b>" + cards + "</b>/" + total + "</span>" +
        '<span class="chip" title="' + esc(u("eco")) + '">' + IC.eco + "<b>" + eco + "</b></span>" +
        '<span class="chip leaves" title="' + esc(u("leaves")) + '">' + [0, 1, 2].map(function (i) { return '<i class="' + (leaves[i] ? "on" : "") + '"></i>'; }).join("") + "</span>";
      if (html !== lastStats) { $("hud-stats").innerHTML = html; lastStats = html; }
    },
    reset: function () { lastObj = ""; lastStats = ""; },
    prompt: function (txt) {
      var el = $("hud-prompt"), ta = $("t-act");
      if (!txt) { if (!el.hidden) el.hidden = true; if (ta) { ta.classList.remove("live"); ta.setAttribute("aria-label", u("interact")); } return; }
      var html = '<span class="key">E</span>' + esc(txt);
      if (el.innerHTML !== html) el.innerHTML = html;
      el.hidden = false;
      if (ta) { ta.classList.add("live"); ta.setAttribute("aria-label", txt); }
    },
    meter: function (html) { var el = $("hud-meter"); if (html == null) { el.hidden = true; return; } if (el.innerHTML !== html) el.innerHTML = html; el.hidden = false; },
    carry: function (txt) { var el = $("hud-carry"); if (!txt) { el.hidden = true; return; } el.innerHTML = "<small>" + esc(u("carrying")) + "</small> " + esc(txt); el.hidden = false; }
  };

  /* ---------- Puzzle: cooling plan (Level 1) ---------- */
  U.plan = function (pd, cb) {
    var sel = [], first = true, checked = false, won = false;
    var opts = NQ.shuffle(pd.opts.slice());
    function render(msg, ok) {
      var sum = 0; sel.forEach(function (id) { opts.forEach(function (o) { if (o.id === id) sum += o.v; }); });
      var html = "<h2>" + esc(t(pd.title)) + '</h2><p class="lead">' + esc(t(pd.intro)) + '</p><div class="choices">' +
        opts.map(function (o) {
          var on = sel.indexOf(o.id) >= 0;
          return '<button type="button" class="choice' + (on ? " on" : "") + (checked && on ? (o.v > 0 ? " good" : " badc") : "") + '" data-id="' + o.id + '" aria-pressed="' + on + '"' + (won ? " disabled" : "") + ">" +
            '<span class="box">' + (on ? IC.check : "") + "</span><span>" + esc(t(o.t)) + (checked && on ? "<small>" + esc(t(o.fb)) + "</small>" : "") + "</span></button>";
        }).join("") + '</div><p class="muted">' + esc(NQ.fmt(u("selCount"), { n: sel.length, m: pd.pick })) +
        (checked ? " · " + esc(NQ.fmt(u("sumLine"), { unit: t(pd.unit), v: sum, target: pd.target })) : "") + "</p>" +
        (msg ? '<div class="fb ' + (ok ? "ok" : "bad") + '">' + esc(msg) + "</div>" : "") +
        '<div class="nav">' + (won ? '<button type="button" class="btn primary" data-k="done">' + esc(u("next")) + "</button>" :
          '<button type="button" class="btn primary" data-k="check"' + (sel.length !== pd.pick ? " disabled" : "") + ">" + esc(u("check")) + "</button>") + "</div>";
      U.open(html, function (card) {
        each(card, ".choice", function (b) {
          b.onclick = function () {
            var id = b.getAttribute("data-id"), k = sel.indexOf(id);
            if (k >= 0) sel.splice(k, 1); else if (sel.length < pd.pick) sel.push(id); else return;
            checked = false; render();
          };
        });
        var c = card.querySelector('[data-k="check"]');
        if (c) c.onclick = function () {
          var s = 0; sel.forEach(function (id) { opts.forEach(function (o) { if (o.id === id) s += o.v; }); });
          checked = true;
          if (s >= pd.target) { won = true; render(t(pd.win), true); }
          else { first = false; render(t(pd.fail), false); }
        };
        var dn = card.querySelector('[data-k="done"]');
        if (dn) dn.onclick = function () { U.close(); cb(first, sel.slice()); };
      }, { wide: true, nofocus: !!msg && !won });
    }
    render();
  };

  /* ---------- Puzzle: rainwater pipes (Level 4) ---------- */
  var BN = 1, BE = 2, BS = 4, BW = 8;
  function rot(m) { return ((m << 1) | (m >> 3)) & 15; }
  function pipeSvg(m, wet) {
    var c = wet ? "#2f86d0" : "#9aa6b2", s = "";
    if (m & BN) s += '<path d="M50 50V0"/>'; if (m & BE) s += '<path d="M50 50H100"/>';
    if (m & BS) s += '<path d="M50 50V100"/>'; if (m & BW) s += '<path d="M50 50H0"/>';
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="' + c + '" stroke-width="24" stroke-linecap="butt" fill="none">' + s +
      '</g><circle cx="50" cy="50" r="13" fill="' + c + '"/></svg>';
  }
  U.pipes = function (pd, cb) {
    var N = 4, path = { "0,0": 10, "0,1": 12, "1,1": 5, "2,1": 3, "2,2": 10, "2,3": 12, "3,3": 3 }, pieces = [5, 10, 3, 6, 12, 9];
    var g = [], wet = {}, won = false;
    function flow() {
      wet = {};
      if (!(g[0][0] & BW)) return false;
      var q = [[0, 0]]; wet["0,0"] = 1;
      var dirs = [[BN, -1, 0, BS], [BE, 0, 1, BW], [BS, 1, 0, BN], [BW, 0, -1, BE]];
      while (q.length) {
        var c = q.shift(), m = g[c[0]][c[1]];
        dirs.forEach(function (d) {
          if (!(m & d[0])) return;
          var r = c[0] + d[1], cc = c[1] + d[2];
          if (r < 0 || cc < 0 || r >= N || cc >= N) return;
          if (!(g[r][cc] & d[3]) || wet[r + "," + cc]) return;
          wet[r + "," + cc] = 1; q.push([r, cc]);
        });
      }
      return !!(wet["3,3"] && (g[3][3] & BE));
    }
    do {
      g = [];
      for (var r = 0; r < N; r++) {
        g.push([]);
        for (var c = 0; c < N; c++) {
          var m = path[r + "," + c] || pieces[Math.floor(Math.random() * pieces.length)];
          var k = Math.floor(Math.random() * 4); while (k--) m = rot(m);
          g[r].push(m);
        }
      }
    } while (flow());
    function render() {
      won = flow();
      var cells = "";
      for (var r = 0; r < N; r++) {
        cells += r === 0 ? '<div class="pp-end src">' + esc(t(pd.gutter)) + "</div>" : '<div class="pp-end"></div>';
        for (var c = 0; c < N; c++) {
          cells += '<button type="button" class="pp' + (wet[r + "," + c] ? " wet" : "") + '" data-r="' + r + '" data-c="' + c + '"' + (won ? " disabled" : "") +
            ' aria-label="' + (r + 1) + "-" + (c + 1) + '">' + pipeSvg(g[r][c], wet[r + "," + c]) + "</button>";
        }
        cells += r === N - 1 ? '<div class="pp-end snk' + (won ? " full" : "") + '">' + esc(t(pd.tank)) + "</div>" : '<div class="pp-end"></div>';
      }
      var html = "<h2>" + esc(t(pd.title)) + '</h2><p class="lead">' + esc(t(pd.intro)) + '</p><div class="pipes">' + cells + "</div>" +
        (won ? '<div class="fb ok">' + esc(t(pd.win)) + '</div><div class="nav"><button type="button" class="btn primary" data-k="done">' + esc(u("next")) + "</button></div>" :
          '<div class="nav"><button type="button" class="btn" data-k="close">' + esc(u("close")) + "</button></div>");
      var focusKey = document.activeElement && document.activeElement.getAttribute ? document.activeElement.getAttribute("data-r") + "," + document.activeElement.getAttribute("data-c") : "";
      U.open(html, function (card) {
        each(card, ".pp", function (b) {
          b.onclick = function () { var rr = +b.getAttribute("data-r"), cc = +b.getAttribute("data-c"); g[rr][cc] = rot(g[rr][cc]); render(); };
          if (b.getAttribute("data-r") + "," + b.getAttribute("data-c") === focusKey) focusSoon(b);
        });
        var dn = card.querySelector('[data-k="done"]'); if (dn) dn.onclick = function () { U.close(); cb(true); };
        var cl = card.querySelector('[data-k="close"]'); if (cl) cl.onclick = function () { U.close(); cb(null); };
      }, { nofocus: !won && !!focusKey && focusKey !== "null,null" });
    }
    render();
  };

  /* ---------- Puzzle: energy panel (Level 4) ---------- */
  U.energy = function (ed, cb) {
    var off = ed.rooms.map(function () { return false; }), first = true, msg = null;
    function render() {
      var html = "<h2>" + esc(t(ed.title)) + '</h2><p class="lead">' + esc(t(ed.intro)) + '</p><div class="rooms">' +
        ed.rooms.map(function (r, i) {
          return '<button type="button" class="room' + (off[i] ? " off" : "") + '" data-i="' + i + '" aria-pressed="' + (!off[i]) + '"><span class="bulb"></span><span>' + esc(t(r.t)) +
            "<small>" + esc(off[i] ? u("lightOff") : u("lightOn")) + "</small></span></button>";
        }).join("") + "</div>" + (msg ? '<div class="fb bad">' + esc(msg) + "</div>" : "") +
        '<div class="nav"><button type="button" class="btn" data-k="close">' + esc(u("close")) + '</button><button type="button" class="btn primary" data-k="check">' + esc(u("check")) + "</button></div>";
      U.open(html, function (card) {
        each(card, ".room", function (b) { b.onclick = function () { var i = +b.getAttribute("data-i"); off[i] = !off[i]; msg = null; render(); focusSoon(U.card().querySelector('[data-i="' + i + '"]')); }; });
        card.querySelector('[data-k="check"]').onclick = function () {
          var ok = ed.rooms.every(function (r, i) { return r.off === off[i]; });
          if (ok) { U.close(); cb(first); } else { first = false; msg = t(ed.fbWrong); render(); }
        };
        card.querySelector('[data-k="close"]').onclick = function () { U.close(); cb(null); };
      }, { nofocus: true });
    }
    render();
  };

  /* ---------- Puzzle: data doctor (Level 5) ---------- */
  U.doctor = function (dd, cb) {
    var later = NQ.shuffle([1, 2, 3]), kinds = [0].concat(later);
    var slots = [[0, 2], [3.5, 5.5], [6.5, 8.5], [9.5, 11.5]];
    var vals = [];
    for (var i = 0; i < 78; i++) {
      var tm = i / 6, v = 12 + 1.1 * Math.sin(i * 0.9) + (Math.random() - 0.5) * 1.6;
      if (tm < 2) v += 16 * Math.exp(-tm * 2.2);
      for (var s = 1; s < 4; s++) {
        if (tm >= slots[s][0] && tm < slots[s][1]) {
          if (kinds[s] === 1) { if (i === Math.round((slots[s][0] + 1) * 6)) v = 58; }
          else if (kinds[s] === 2) v = 14;
          else if (kinds[s] === 3) v = null;
        }
      }
      vals.push(v);
    }
    var pick = [null, null, null, null], first = true, msg = null;
    var Wd = 640, Hd = 250, ml = 44, mr = 12, mt = 26, mb = 34;
    function X(tm) { return ml + tm / 13 * (Wd - ml - mr); }
    function Y(v) { return mt + (1 - v / 65) * (Hd - mt - mb); }
    var svg = '<svg class="chart" viewBox="0 0 ' + Wd + " " + Hd + '" role="img" aria-label="PM2.5">';
    slots.forEach(function (sl, k) {
      svg += '<rect x="' + X(sl[0]) + '" y="' + mt + '" width="' + (X(sl[1]) - X(sl[0])) + '" height="' + (Hd - mt - mb) + '" fill="rgba(242,182,48,0.16)" stroke="rgba(185,120,19,0.55)" stroke-dasharray="4 3"/>' +
        '<circle cx="' + (X(sl[0]) + X(sl[1])) / 2 + '" cy="' + (mt + 14) + '" r="11" fill="#8a5a00"/><text x="' + (X(sl[0]) + X(sl[1])) / 2 + '" y="' + (mt + 19) + '" text-anchor="middle" font-weight="700" font-size="14" fill="#ffffff">' + (k + 1) + "</text>";
    });
    [0, 20, 40, 60].forEach(function (v) { svg += '<line x1="' + ml + '" x2="' + (Wd - mr) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#d9dee4"/><text x="' + (ml - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="12" fill="#56606c">' + v + "</text>"; });
    for (var m = 0; m <= 13; m += 1) svg += '<text x="' + X(m) + '" y="' + (Hd - 14) + '" text-anchor="middle" font-size="11" fill="#56606c">' + m + "</text>";
    svg += '<text x="' + (Wd - mr) + '" y="' + (Hd - 1) + '" text-anchor="end" font-size="12" fill="#56606c">' + esc(u("minute")) + '</text><text x="4" y="14" font-size="12" fill="#56606c">PM' + (NQ.lang === "tr" ? "2,5" : "2.5") + " (µg/m³)</text>";
    var seg = [], segs = [];
    vals.forEach(function (v, i) { if (v == null) { if (seg.length) segs.push(seg); seg = []; } else seg.push(X(i / 6).toFixed(1) + "," + Y(v).toFixed(1)); });
    if (seg.length) segs.push(seg);
    segs.forEach(function (sg) { svg += '<polyline fill="none" stroke="#1f5f8b" stroke-width="2" points="' + sg.join(" ") + '"/>'; });
    vals.forEach(function (v, i) { if (v != null) svg += '<circle cx="' + X(i / 6).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="2.3" fill="#1f5f8b"/>'; });
    svg += "</svg>";
    function render() {
      var html = "<h2>" + esc(t(dd.title)) + '</h2><p class="lead">' + esc(t(dd.intro)) + "</p>" + svg + '<div class="marks">' +
        [0, 1, 2, 3].map(function (k) {
          return '<label class="mark"><span>' + esc(NQ.fmt(u("markN"), { n: k + 1 })) + '</span><select data-k="' + k + '"><option value="">' + esc(u("choose")) + "</option>" +
            dd.kinds.map(function (kn, ki) { return '<option value="' + ki + '"' + (pick[k] === ki ? " selected" : "") + ">" + esc(t(kn)) + "</option>"; }).join("") + "</select></label>";
        }).join("") + '</div><p class="muted">' + esc(t(dd.hint)) + "</p>" + (msg ? '<div class="fb bad">' + esc(msg) + "</div>" : "") +
        '<div class="nav"><button type="button" class="btn" data-k="close">' + esc(u("close")) + '</button><button type="button" class="btn primary" data-k="check">' + esc(u("check")) + "</button></div>";
      U.open(html, function (card) {
        each(card, "select", function (s) { s.onchange = function () { pick[+s.getAttribute("data-k")] = s.value === "" ? null : +s.value; }; });
        card.querySelector('[data-k="check"]').onclick = function () {
          if (pick.some(function (p) { return p == null; })) { msg = u("pickAll"); render(); return; }
          var ok = pick.every(function (p, k) { return p === kinds[k]; });
          if (ok) { U.close(); cb(first); } else { first = false; msg = t(dd.wrong); render(); }
        };
        card.querySelector('[data-k="close"]').onclick = function () { U.close(); cb(null); };
      }, { wide: true, nofocus: !!msg });
    }
    render();
  };

  /* ---------- Puzzle: checking the AI report (Level 5) ---------- */
  U.report = function (rd, cb) {
    var marked = rd.sents.map(function () { return false; }), first = true, msg = null, won = false;
    function render() {
      var html = "<h2>" + esc(t(rd.title)) + '</h2><p class="lead">' + esc(t(rd.intro)) + '</p><div class="facts">' + esc(t(rd.facts)) + '</div><div class="sents">' +
        rd.sents.map(function (s, i) {
          var cls = "sent" + (marked[i] ? " on" : "") + (won ? (s.bad ? " badc" : " good") : "");
          return '<button type="button" class="' + cls + '" data-i="' + i + '" aria-pressed="' + marked[i] + '"' + (won ? " disabled" : "") + '><span class="box">' + (marked[i] ? IC.cross : "") + "</span><span>" +
            esc(t(s.t)) + (won ? "<small>" + esc(t(s.why)) + "</small>" : "") + "</span></button>";
        }).join("") + "</div>" + (msg ? '<div class="fb ' + (won ? "ok" : "bad") + '">' + esc(msg) + "</div>" : "") +
        '<div class="nav">' + (won ? '<button type="button" class="btn primary" data-k="done">' + esc(u("next")) + "</button>" :
          '<button type="button" class="btn" data-k="close">' + esc(u("close")) + '</button><button type="button" class="btn primary" data-k="check">' + esc(u("check")) + "</button>") + "</div>";
      U.open(html, function (card) {
        each(card, ".sent", function (b) { b.onclick = function () { var i = +b.getAttribute("data-i"); marked[i] = !marked[i]; msg = null; render(); focusSoon(U.card().querySelector('.sent[data-i="' + i + '"]')); }; });
        var c = card.querySelector('[data-k="check"]');
        if (c) c.onclick = function () {
          var miss = 0, extra = 0;
          rd.sents.forEach(function (s, i) { if (s.bad && !marked[i]) miss++; if (!s.bad && marked[i]) extra++; });
          if (!miss && !extra) { won = true; msg = t(rd.win); } else { first = false; msg = NQ.fmt(t(rd.wrong), { miss: miss, extra: extra }); }
          render();
        };
        var dn = card.querySelector('[data-k="done"]'); if (dn) dn.onclick = function () { U.close(); cb(first); };
        var cl = card.querySelector('[data-k="close"]'); if (cl) cl.onclick = function () { U.close(); cb(null); };
      }, { wide: true, nofocus: !won });
    }
    render();
  };

  /* ---------- Puzzle: the solution card (Level 5) ---------- */
  NQ.cardOpts = function (cd, k, ch) { var st = cd.steps[k]; return st.byTable ? st.byTable[ch.table] : st.opts; };
  NQ.cardLines = function (ch) {
    var cd = D.levels[4].card;
    if (!ch) return [];
    return cd.steps.map(function (st, k) {
      var list = NQ.cardOpts(cd, k, ch), i = ch[st.k];
      return [t(st.label), list && list[i] ? t(list[i].t) : "-"];
    });
  };
  U.solution = function (cd, cb) {
    var ch = {}, step = 0, first = true, msg = null, wrong = {}, order = {};
    function opts() { return NQ.cardOpts(cd, step, ch); }
    function render() {
      var html;
      if (step >= cd.steps.length) {
        html = "<h2>" + esc(t(cd.title)) + '</h2><div class="sol">' + NQ.cardLines(ch).map(function (l) { return "<div><b>" + esc(l[0]) + "</b><span>" + esc(l[1]) + "</span></div>"; }).join("") +
          '</div><div class="fb ok">' + esc(t(cd.done)) + '</div><div class="nav"><button type="button" class="btn primary" data-k="done">' + esc(u("ok")) + "</button></div>";
        U.open(html, function (card) { card.querySelector('[data-k="done"]').onclick = function () { U.close(); cb(ch, first); }; }, { wide: true });
        return;
      }
      var st = cd.steps[step], list = opts();
      if (!order[step]) order[step] = NQ.shuffle(list.map(function (_, i) { return i; }));
      html = "<h2>" + esc(t(cd.title)) + '</h2><p class="lead">' + esc(t(cd.intro)) + '</p><div class="steps">' +
        cd.steps.map(function (s, k) { return '<span class="' + (k < step ? "done" : k === step ? "cur" : "") + '">' + (k + 1) + ". " + esc(t(s.label)) + "</span>"; }).join("") +
        '</div><h3>' + (step + 1) + ". " + esc(t(st.label)) + '</h3><div class="choices">' +
        order[step].map(function (i) {
          var o = list[i], w = wrong[step + ":" + i];
          return '<button type="button" class="choice' + (w ? " badc" : "") + '" data-i="' + i + '"' + (w ? " disabled" : "") + '><span class="box"></span><span>' + esc(t(o.t)) + (w && o.fb ? "<small>" + esc(t(o.fb)) + "</small>" : "") + "</span></button>";
        }).join("") + "</div>" + (msg ? '<div class="fb bad">' + esc(msg) + "</div>" : "") +
        '<div class="nav">' + (step > 0 ? '<button type="button" class="btn" data-k="back">' + esc(u("back")) + "</button>" : "") + "</div>";
      U.open(html, function (card) {
        each(card, ".choice", function (b) {
          b.onclick = function () {
            var i = +b.getAttribute("data-i"), o = list[i];
            if (o.ok) {
              ch[st.k] = i; msg = null;
              if (st.k === "table") {
                for (var k2 = 1; k2 < cd.steps.length; k2++) { delete order[k2]; delete ch[cd.steps[k2].k]; }
                Object.keys(wrong).forEach(function (key) { if (key.split(":")[0] !== "0") delete wrong[key]; });
              }
              step++; render();
            } else { first = false; wrong[step + ":" + i] = 1; msg = t(o.fb || D.ui.wrong); render(); }
          };
        });
        var bk = card.querySelector('[data-k="back"]'); if (bk) bk.onclick = function () { step--; msg = null; render(); };
      }, { wide: true });
    }
    render();
  };
})();
