/* NOKTA Climate Quest
   Engine: save data, language, rendering, world building, player, camera and physics.
   Prof. Dr. Utku Kose · Code: MIT License */
(function () {
  "use strict";
  var NQ = window.NQ = window.NQ || {};
  var D = window.GAME_DATA, THREE = window.THREE;

  /* ---------- Save data ---------- */
  var KEY = "nokta-climate-quest-v1";
  function blank() {
    return { v: 1, name: "", lang: null, gfx: null, pre: null, post: null, levels: {}, cards: [], run: null,
      playMs: 0, started: null, finished: null, card: null };
  }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && s.v === 1) { s.levels = s.levels || {}; s.cards = s.cards || []; return s; }
    } catch (e) { /* storage blocked */ }
    return null;
  }
  NQ.S = load() || blank();
  NQ.save = function () { try { localStorage.setItem(KEY, JSON.stringify(NQ.S)); } catch (e) { /* ignore */ } };
  NQ.resetAll = function () {
    var lang = NQ.S.lang, gfx = NQ.S.gfx;
    NQ.S = blank(); NQ.S.lang = lang; NQ.S.gfx = gfx; NQ.save();
  };
  NQ.hasProgress = function () { var s = NQ.S; return !!(s.pre || s.run || Object.keys(s.levels).length); };

  /* ---------- Language and formatting ---------- */
  var ql = null;
  try { ql = new URLSearchParams(location.search).get("lang"); } catch (e) { ql = null; }
  NQ.lang = (ql === "tr" || ql === "en") ? ql : (NQ.S.lang || "en");
  if (ql === "tr" || ql === "en") { NQ.S.lang = ql; NQ.save(); }
  NQ.t = function (o) {
    if (o == null) return "";
    if (typeof o !== "object") return String(o);
    return o[NQ.lang] != null ? o[NQ.lang] : (o.tr != null ? o.tr : "");
  };
  NQ.u = function (k) { var o = D.ui[k]; return o ? NQ.t(o) : k; };
  NQ.fmt = function (s, map) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return map[k] != null ? map[k] : m; }); };
  NQ.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  };
  NQ.num = function (x, nd) {
    var s = Math.abs(x).toFixed(nd == null ? 1 : nd);
    if (NQ.lang === "tr") s = s.replace(".", ",");
    return (x < 0 && Number(s.replace(",", ".")) !== 0 ? "−" : "") + s;
  };
  NQ.sgn = function (x, nd) { var s = NQ.num(x, nd); return (x > 0 && Number(Math.abs(x).toFixed(nd == null ? 1 : nd)) !== 0 ? "+" : "") + s; };
  NQ.shuffle = function (a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = a[i]; a[i] = a[j]; a[j] = tmp; }
    return a;
  };
  NQ.gfx = NQ.S.gfx || ((window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ? "low" : "high");

  /* ---------- Renderer ---------- */
  var E = NQ.E = {};
  var renderer, scene, camera, hemi, sun, sunOff = new THREE.Vector3(18, 30, 12);

  E.init = function (host) {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: NQ.gfx === "high", powerPreference: "high-performance" });
    } catch (e) { return false; }
    if (!renderer || !renderer.getContext()) return false;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(55, 1, 0.3, 420);
    hemi = new THREE.HemisphereLight(0xdfefff, 0x6b7a55, 0.95);
    scene.add(hemi);
    sun = new THREE.DirectionalLight(0xfff4dd, 1.9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    var sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 130;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    scene.add(sun); scene.add(sun.target);
    E.renderer = renderer; E.scene = scene; E.camera = camera;
    E.setGfx(NQ.gfx, true);
    makePlayer(); makeGuide();
    return true;
  };
  E.setGfx = function (g, first) {
    NQ.gfx = g;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, g === "high" ? 2 : 1));
    renderer.shadowMap.enabled = g === "high";
    sun.shadow.mapSize.set(g === "high" ? 2048 : 512, g === "high" ? 2048 : 512);
    if (!first) {
      if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
      scene.traverse(function (o) {
        if (!o.material) return;
        (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.needsUpdate = true; });
      });
    }
    E.resize();
  };
  E.resize = function () {
    if (!renderer) return;
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix();
  };
  E.setEnv = function (e) {
    scene.background = new THREE.Color(e.sky);
    scene.fog = new THREE.Fog(e.fog != null ? e.fog : e.sky, e.fogNear || 70, e.fogFar || 200);
    hemi.color.setHex(e.hemiSky != null ? e.hemiSky : 0xdfefff);
    hemi.groundColor.setHex(e.hemiGround != null ? e.hemiGround : 0x6b7a55);
    hemi.intensity = e.hemiI != null ? e.hemiI : 0.95;
    sun.color.setHex(e.sunC != null ? e.sunC : 0xfff4dd);
    sun.intensity = e.sunI != null ? e.sunI : 1.9;
    if (e.sunDir) sunOff.set(e.sunDir[0], e.sunDir[1], e.sunDir[2]);
  };
  E.setLight = function (hemiI, sunI, sky) {
    hemi.intensity = hemiI; sun.intensity = sunI;
    if (sky != null) { scene.background.setHex(sky); if (scene.fog) scene.fog.color.setHex(sky); }
  };
  E.render = function () {
    var c = CAM.mode === "orbit" ? CAM.center : P.pos;
    sun.position.set(c.x + sunOff.x, c.y + sunOff.y, c.z + sunOff.z);
    sun.target.position.set(c.x, c.y, c.z);
    renderer.render(scene, camera);
  };

  /* ---------- Geometry and material caches ---------- */
  var GEO = {};
  function geo(n) {
    if (GEO[n]) return GEO[n];
    var g;
    switch (n) {
      case "box": g = new THREE.BoxGeometry(1, 1, 1); break;
      case "cyl": g = new THREE.CylinderGeometry(0.5, 0.5, 1, 20); break;
      case "cyl8": g = new THREE.CylinderGeometry(0.5, 0.5, 1, 8); break;
      case "cone": g = new THREE.ConeGeometry(0.5, 1, 12); break;
      case "pyr": g = new THREE.ConeGeometry(0.7071, 1, 4); g.rotateY(Math.PI / 4); break;
      case "sph": g = new THREE.SphereGeometry(0.5, 16, 12); break;
      case "ico": g = new THREE.IcosahedronGeometry(0.5, 1); break;
      case "torus": g = new THREE.TorusGeometry(1, 0.11, 10, 40); break;
      case "ring": g = new THREE.TorusGeometry(1, 0.06, 6, 40); break;
      case "disc": g = new THREE.CircleGeometry(0.5, 36); break;
      case "plane": g = new THREE.PlaneGeometry(1, 1); break;
      default: g = new THREE.BoxGeometry(1, 1, 1);
    }
    GEO[n] = g; return g;
  }
  var MAT = {};
  function mat(c, o) {
    var k = c + (o ? JSON.stringify(o) : "");
    if (!MAT[k]) {
      var p = { color: c }; if (o) for (var i in o) p[i] = o[i];
      MAT[k] = new THREE.MeshLambertMaterial(p);
    }
    return MAT[k];
  }
  E.geo = geo; E.mat = mat;

  /* ---------- World ---------- */
  var W = null;
  E.world = function () { return W; };
  E.newWorld = function () {
    E.disposeWorld();
    W = { root: new THREE.Group(), cols: [], haz: [], inter: [], trig: [], upd: [], anim: [], disp: [],
      trees: [], wins: [], winColor: 0x3b5670, cps: [], killY: -8 };
    scene.add(W.root);
    return W;
  };
  E.disposeWorld = function () {
    if (!W) return;
    scene.remove(W.root);
    W.disp.forEach(function (o) { try { o.dispose(); } catch (e) { /* ignore */ } });
    W = null;
  };
  function add(o, parent) { (parent || W.root).add(o); return o; }
  E.add = add;

  E.mesh = function (g, m, sx, sy, sz, x, y, z, o) {
    var me = new THREE.Mesh(typeof g === "string" ? geo(g) : g, typeof m === "number" ? mat(m) : m);
    me.scale.set(sx, sy, sz); me.position.set(x, y, z);
    me.castShadow = !(o && o.ns); me.receiveShadow = true;
    return add(me, o && o.parent);
  };
  E.col = function (x0, y0, z0, x1, y1, z1, cam) {
    var c = { x0: x0, y0: y0, z0: z0, x1: x1, y1: y1, z1: z1, cam: !!cam, on: true, mov: false, dx: 0, dy: 0, dz: 0 };
    W.cols.push(c); return c;
  };
  /* Box with its bottom at y. o.s: solid, o.c: camera occluder, o.ns: no shadow. */
  E.box = function (w, h, d, x, y, z, c, o) {
    o = o || {};
    var me = E.mesh("box", o.m || c, w, h, d, x, y + h / 2, z, o);
    if (o.s) me.userData.col = E.col(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, o.c);
    return me;
  };
  E.cyl = function (r, h, x, y, z, c, o) {
    o = o || {};
    var me = E.mesh(o.lo ? "cyl8" : "cyl", o.m || c, r * 2, h, r * 2, x, y + h / 2, z, o);
    if (o.s) me.userData.col = E.col(x - r * 0.85, y, z - r * 0.85, x + r * 0.85, y + h, z + r * 0.85, o.c);
    return me;
  };
  E.sph = function (r, x, y, z, c, o) { return E.mesh(o && o.ico ? "ico" : "sph", (o && o.m) || c, r * 2, r * 2, r * 2, x, y, z, o); };
  E.cone = function (r, h, x, y, z, c, o) { return E.mesh("cone", (o && o.m) || c, r * 2, h, r * 2, x, y + h / 2, z, o); };
  E.flat = function (x, z, w, d, c, y) {
    var me = E.mesh("plane", c, w, d, 1, x, y == null ? 0.03 : y, z, { ns: true });
    me.rotation.x = -Math.PI / 2; me.castShadow = false;
    return me;
  };
  E.disc = function (x, z, r, c, y) {
    var me = E.mesh("disc", c, r * 2, r * 2, 1, x, y == null ? 0.04 : y, z, { ns: true });
    me.rotation.x = -Math.PI / 2; me.castShadow = false;
    return me;
  };
  E.ground = function (x0, z0, x1, z1, c, y) {
    y = y || 0;
    E.mesh("box", c, x1 - x0, 1, z1 - z0, (x0 + x1) / 2, y - 0.5, (z0 + z1) / 2, { ns: true });
    return E.col(x0, y - 1, z0, x1, y, z1);
  };
  E.bounds = function (x0, z0, x1, z1) {
    E.col(x0 - 2, -30, z0 - 2, x0, 60, z1 + 2);
    E.col(x1, -30, z0 - 2, x1 + 2, 60, z1 + 2);
    E.col(x0 - 2, -30, z0 - 2, x1 + 2, 60, z0);
    E.col(x0 - 2, -30, z1, x1 + 2, 60, z1 + 2);
  };
  E.hedges = function (x0, z0, x1, z1, c) {
    E.box(x1 - x0, 0.9, 0.8, (x0 + x1) / 2, 0, z0 + 0.4, c, { ns: true });
    E.box(x1 - x0, 0.9, 0.8, (x0 + x1) / 2, 0, z1 - 0.4, c, { ns: true });
    E.box(0.8, 0.9, z1 - z0, x0 + 0.4, 0, (z0 + z1) / 2, c, { ns: true });
    E.box(0.8, 0.9, z1 - z0, x1 - 0.4, 0, (z0 + z1) / 2, c, { ns: true });
  };
  /* Trees are drawn as instanced meshes when the world is finalized. kind: round, pine, palm. */
  E.tree = function (x, z, s, kind, o) {
    s = s || 1; o = o || {};
    var y = o.y || 0;
    W.trees.push({ x: x, z: z, s: s, k: kind || "round", y: y, c: o.c });
    if (!o.nocol) E.col(x - 0.28 * s, y, z - 0.28 * s, x + 0.28 * s, y + 3 * s, z + 0.28 * s);
  };
  /* A building box with a flat or pitched roof and windows on all sides. */
  E.building = function (x, z, w, d, h, wall, roof, o) {
    o = o || {};
    E.box(w, h, d, x, 0, z, wall, { s: true, c: true });
    if (roof != null) {
      if (o.pitched) E.mesh("pyr", roof, w + 0.7, o.pitched, d + 0.7, x, h + o.pitched / 2, z);
      else E.box(w + 0.3, 0.3, d + 0.3, x, h, z, roof, { s: true });
    }
    if (o.nowin) return;
    var fl = o.floor || 3, step = o.step || 2.6;
    for (var yy = 1.3; yy + 1.2 < h; yy += fl) {
      for (var xx = x - w / 2 + step / 2 + 0.4; xx < x + w / 2 - 0.6; xx += step) {
        W.wins.push({ p: [xx, yy + 0.7, z + d / 2 + 0.03], s: [1.15, 1.35, 0.08] });
        W.wins.push({ p: [xx, yy + 0.7, z - d / 2 - 0.03], s: [1.15, 1.35, 0.08] });
      }
      for (var zz = z - d / 2 + step / 2 + 0.4; zz < z + d / 2 - 0.6; zz += step) {
        W.wins.push({ p: [x + w / 2 + 0.03, yy + 0.7, zz], s: [0.08, 1.35, 1.15] });
        W.wins.push({ p: [x - w / 2 - 0.03, yy + 0.7, zz], s: [0.08, 1.35, 1.15] });
      }
    }
  };
  function inst(g, list, noShadow) {
    if (!list.length) return null;
    var m = new THREE.InstancedMesh(geo(g), mat(0xffffff), list.length);
    var o = new THREE.Object3D(), col = new THREE.Color();
    list.forEach(function (it, i) {
      o.position.set(it.p[0], it.p[1], it.p[2]);
      o.scale.set(it.s[0], it.s[1], it.s[2]);
      if (it.r) o.rotation.set(it.r[0], it.r[1], it.r[2]); else o.rotation.set(0, 0, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      col.setHex(it.c); m.setColorAt(i, col);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.castShadow = !noShadow; m.receiveShadow = true; m.frustumCulled = false;
    W.root.add(m); W.disp.push(m);
    return m;
  }
  function vary(hex, amt) { var c = new THREE.Color(hex); c.offsetHSL((Math.random() - 0.5) * 0.03, 0, (Math.random() - 0.5) * amt); return c.getHex(); }
  E.finalize = function () {
    var tr = [], blob = [], cone = [], frond = [];
    W.trees.forEach(function (t) {
      var s = t.s, x = t.x, y = t.y, z = t.z;
      if (t.k === "pine") {
        tr.push({ p: [x, y + 0.8 * s, z], s: [0.3 * s, 1.6 * s, 0.3 * s], c: 0x7a5236 });
        cone.push({ p: [x, y + 2.4 * s, z], s: [2.6 * s, 2.8 * s, 2.6 * s], c: vary(t.c || 0x3f7d47, 0.08) });
        cone.push({ p: [x, y + 3.9 * s, z], s: [1.9 * s, 2.2 * s, 1.9 * s], c: vary(t.c || 0x467f4a, 0.08) });
      } else if (t.k === "palm") {
        tr.push({ p: [x, y + 2.2 * s, z], s: [0.3 * s, 4.4 * s, 0.3 * s], c: 0x9a7650 });
        for (var a = 0; a < 6; a++) {
          var ang = a / 6 * Math.PI * 2 + s;
          frond.push({ p: [x + Math.cos(ang) * 1.05 * s, y + 4.25 * s, z + Math.sin(ang) * 1.05 * s], s: [2.4 * s, 0.07 * s, 0.6 * s],
            r: [0, -ang, -0.38], c: vary(t.c || 0x5c9e43, 0.1) });
        }
        blob.push({ p: [x, y + 4.4 * s, z], s: [0.6 * s, 0.5 * s, 0.6 * s], c: 0x8a6a3a });
      } else {
        tr.push({ p: [x, y + 1.1 * s, z], s: [0.36 * s, 2.2 * s, 0.36 * s], c: 0x7a5236 });
        blob.push({ p: [x, y + 3.0 * s, z], s: [2.8 * s, 2.5 * s, 2.8 * s], c: vary(t.c || 0x5aa04a, 0.1) });
        blob.push({ p: [x + 0.55 * s, y + 3.9 * s, z - 0.35 * s], s: [1.9 * s, 1.7 * s, 1.9 * s], c: vary(t.c || 0x63aa50, 0.1) });
      }
    });
    inst("cyl8", tr); inst("ico", blob); inst("cone", cone); inst("box", frond);
    var wc = W.winColor;
    inst("box", W.wins.map(function (w) { return { p: w.p, s: w.s, c: wc }; }), true);
  };

  /* Moving platform. path: two bottom-centre points; ping-pong with a smooth curve. */
  E.mover = function (w, h, d, c, a, b, period, o) {
    o = o || {};
    var me = E.box(w, h, d, a[0], a[1], a[2], c);
    var cl = E.col(0, 0, 0, 0, 0, 0); cl.mov = true;
    var tt = (o.phase || 0) * period, dw = o.dwell || 0, mv = (period - 2 * dw) / 2;
    function ease(x) { return 0.5 - 0.5 * Math.cos(Math.PI * x); }
    function kAt(x) {
      x = x % period;
      if (x < dw) return 0; x -= dw;
      if (x < mv) return ease(x / mv); x -= mv;
      if (x < dw) return 1; x -= dw;
      return 1 - ease(x / mv);
    }
    function place(k) {
      var x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      me.position.set(x, y + h / 2, z);
      cl.x0 = x - w / 2; cl.x1 = x + w / 2; cl.y0 = y; cl.y1 = y + h; cl.z0 = z - d / 2; cl.z1 = z + d / 2;
    }
    place(kAt(tt));
    W.upd.push(function (dt) {
      tt += dt;
      var ox = cl.x0, oy = cl.y0, oz = cl.z0;
      place(kAt(tt));
      cl.dx = cl.x0 - ox; cl.dy = cl.y0 - oy; cl.dz = cl.z0 - oz;
    });
    cl.mesh = me;
    return cl;
  };
  E.haz = function (x0, y0, z0, x1, y1, z1, msg) {
    var h = { x0: x0, y0: y0, z0: z0, x1: x1, y1: y1, z1: z1, msg: msg, on: true };
    W.haz.push(h); return h;
  };
  /* Trigger: vertical cylinder of radius r from y to y + h. */
  E.trig = function (x, y, z, r, fn, o) {
    o = o || {};
    var tr = { x: x, y: y, z: z, r: r, h: o.h || 2, fn: fn, repeat: !!o.repeat, done: false, inside: false, on: true };
    W.trig.push(tr); return tr;
  };
  /* Interactable: {x,y,z | obj, r, dy, label(), can(), act()} */
  E.inter = function (o) { o.r = o.r || 1.9; o.dy = o.dy || 2.2; W.inter.push(o); return o; };

  /* ---------- Text labels ---------- */
  function rr(cx, x, y, w, h, r) {
    cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r);
    cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath();
  }
  E.label = function (text, x, y, z, o) {
    o = o || {};
    var fs = o.fs || 40, pad = 16;
    var cv = document.createElement("canvas"), cx = cv.getContext("2d");
    var font = (o.bold === false ? "400 " : "700 ") + fs + "px 'Atkinson Hyperlegible', Arial, sans-serif";
    cx.font = font;
    var lines = String(text).split("\n");
    var wmax = 0; lines.forEach(function (l) { wmax = Math.max(wmax, cx.measureText(l).width); });
    cv.width = Math.ceil(wmax + pad * 2.4); cv.height = Math.ceil(lines.length * fs * 1.22 + pad * 1.3);
    cx.font = font;
    if (o.bg !== "none") {
      cx.fillStyle = o.bg || "rgba(255,255,255,0.93)";
      rr(cx, 3, 3, cv.width - 6, cv.height - 6, 18); cx.fill();
      cx.strokeStyle = o.border || "rgba(28,39,51,0.25)"; cx.lineWidth = o.border ? 6 : 3;
      rr(cx, 3, 3, cv.width - 6, cv.height - 6, 18); cx.stroke();
    }
    cx.fillStyle = o.color || "#1c2733"; cx.textAlign = "center"; cx.textBaseline = "middle";
    lines.forEach(function (l, i) { cx.fillText(l, cv.width / 2, pad * 0.65 + fs * 1.22 * (i + 0.5)); });
    var tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    var sm = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false });
    var sp = new THREE.Sprite(sm);
    var k = (o.size || 1) * 0.0105;
    sp.scale.set(cv.width * k, cv.height * k, 1);
    sp.center.set(0.5, 0);
    sp.position.set(x, y, z);
    sp.renderOrder = 4;
    add(sp, o.parent); W.disp.push(tex, sm);
    return sp;
  };
  E.unlabel = function (sp) { if (sp && sp.parent) sp.parent.remove(sp); };
  /* A flat textured sign or screen drawn with a canvas function. */
  E.screen = function (w, h, x, y, z, ry, draw, o) {
    o = o || {};
    var cv = document.createElement("canvas"); cv.width = o.pw || 512; cv.height = Math.round(cv.width * h / w);
    draw(cv.getContext("2d"), cv.width, cv.height);
    var tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    var m = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
    var me = new THREE.Mesh(geo("plane"), m);
    me.scale.set(w, h, 1); me.position.set(x, y, z); me.rotation.y = ry || 0;
    add(me, o.parent); W.disp.push(tex, m);
    return me;
  };

  /* ---------- Particles ---------- */
  var DOT = null;
  function dotTex() {
    if (DOT) return DOT;
    var c = document.createElement("canvas"); c.width = c.height = 64;
    var x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.45, "rgba(255,255,255,0.65)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    DOT = new THREE.CanvasTexture(c); return DOT;
  }
  /* o: n, x,y,z, sx,sy,sz (spawn half sizes), vx,vy,vz, vr (random speed), life, size, color, opacity, g, add, follow */
  E.emitter = function (o) {
    var n = NQ.gfx === "high" ? o.n : Math.max(4, Math.ceil(o.n * 0.45));
    var pos = new Float32Array(n * 3), vel = new Float32Array(n * 3), age = new Float32Array(n), life = new Float32Array(n);
    var gm = new THREE.BufferGeometry(); gm.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var pm = new THREE.PointsMaterial({ size: o.size || 0.4, map: dotTex(), color: o.color || 0xffffff, transparent: true,
      opacity: o.opacity != null ? o.opacity : 0.8, depthWrite: false, sizeAttenuation: true,
      blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending });
    var pts = new THREE.Points(gm, pm); pts.frustumCulled = false; add(pts); W.disp.push(gm, pm);
    var em = { on: true, o: o, pts: pts };
    function spawn(i) {
      var cx = o.x, cy = o.y, cz = o.z;
      if (o.follow) { cx += P.pos.x; cy += P.pos.y; cz += P.pos.z; }
      pos[i * 3] = cx + (Math.random() * 2 - 1) * (o.sx || 0);
      pos[i * 3 + 1] = cy + (Math.random() * 2 - 1) * (o.sy || 0);
      pos[i * 3 + 2] = cz + (Math.random() * 2 - 1) * (o.sz || 0);
      var vr = o.vr || 0;
      vel[i * 3] = (o.vx || 0) + (Math.random() * 2 - 1) * vr;
      vel[i * 3 + 1] = (o.vy || 0) + (Math.random() * 2 - 1) * vr * 0.5;
      vel[i * 3 + 2] = (o.vz || 0) + (Math.random() * 2 - 1) * vr;
      age[i] = 0; life[i] = (o.life || 2) * (0.6 + Math.random() * 0.8);
    }
    for (var i = 0; i < n; i++) {
      spawn(i);
      var a0 = Math.random() * life[i];
      pos[i * 3] += vel[i * 3] * a0; pos[i * 3 + 1] += vel[i * 3 + 1] * a0 - 0.5 * (o.g || 0) * a0 * a0; pos[i * 3 + 2] += vel[i * 3 + 2] * a0;
      vel[i * 3 + 1] -= (o.g || 0) * a0; age[i] = a0;
    }
    W.anim.push(function (dt) {
      if (!pts.visible) return;
      for (var i = 0; i < n; i++) {
        age[i] += dt;
        if (age[i] >= life[i]) {
          if (em.on) spawn(i); else { pos[i * 3 + 1] = -999; continue; }
        }
        if (pos[i * 3 + 1] < -900) continue;
        vel[i * 3 + 1] -= (o.g || 0) * dt;
        pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
      }
      gm.attributes.position.needsUpdate = true;
    });
    em.move = function (x, y, z) { o.x = x; o.y = y; o.z = z; };
    return em;
  };

  /* ---------- People and robots ---------- */
  function figure(c) {
    var g = new THREE.Group();
    function part(gn, m, sx, sy, sz, x, y, z, parent) {
      var me = new THREE.Mesh(geo(gn), typeof m === "number" ? mat(m) : m);
      me.scale.set(sx, sy, sz); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true;
      (parent || g).add(me); return me;
    }
    var legL = new THREE.Group(); legL.position.set(-0.12, 0.78, 0); g.add(legL);
    var legR = new THREE.Group(); legR.position.set(0.12, 0.78, 0); g.add(legR);
    [legL, legR].forEach(function (lg) {
      part("box", c.pants, 0.17, 0.66, 0.2, 0, -0.33, 0, lg);
      part("box", c.shoe || 0x2b2b2b, 0.19, 0.12, 0.3, 0, -0.72, 0.04, lg);
    });
    var torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.36, 4, 10), mat(c.shirt));
    torso.position.y = 1.08; torso.castShadow = true; g.add(torso);
    if (c.vest) part("box", c.vest, 0.52, 0.5, 0.36, 0, 1.06, 0);
    part("sph", c.skin || 0xe8b48a, 0.4, 0.42, 0.4, 0, 1.5, 0);
    part("sph", c.hair || 0x3a2a1f, 0.43, 0.3, 0.43, 0, 1.61, -0.02);
    if (c.long) part("box", c.hair || 0x3a2a1f, 0.38, 0.36, 0.12, 0, 1.4, -0.17);
    part("sph", 0x1c2733, 0.05, 0.06, 0.03, -0.075, 1.52, 0.19);
    part("sph", 0x1c2733, 0.05, 0.06, 0.03, 0.075, 1.52, 0.19);
    if (c.hat) { part("sph", c.hat, 0.46, 0.24, 0.46, 0, 1.67, 0); part("box", c.hat, 0.5, 0.03, 0.22, 0, 1.6, 0.2); }
    var armL = new THREE.Group(); armL.position.set(-0.33, 1.3, 0); g.add(armL);
    var armR = new THREE.Group(); armR.position.set(0.33, 1.3, 0); g.add(armR);
    [armL, armR].forEach(function (am) {
      part("box", c.sleeve || c.shirt, 0.13, 0.5, 0.14, 0, -0.25, 0, am);
      part("sph", c.skin || 0xe8b48a, 0.13, 0.13, 0.13, 0, -0.54, 0, am);
    });
    if (c.board) { var b = part("box", 0xf4f1e8, 0.26, 0.34, 0.03, 0, -0.45, 0.12, armR); b.rotation.x = -0.3; }
    return { g: g, legL: legL, legR: legR, armL: armL, armR: armR, part: part };
  }
  function animFig(f, sp, ph, air) {
    var sw = Math.sin(ph) * Math.min(1, sp / 4) * 0.7;
    if (air) { f.legL.rotation.x = -0.55; f.legR.rotation.x = 0.35; f.armL.rotation.x = -2.2; f.armR.rotation.x = -2.0; return; }
    f.legL.rotation.x = sw; f.legR.rotation.x = -sw; f.armL.rotation.x = -sw * 0.8; f.armR.rotation.x = sw * 0.8;
  }
  E.person = function (o) {
    var f = figure(o);
    f.g.position.set(o.x, o.y || 0, o.z); f.g.rotation.y = o.yaw || 0;
    add(f.g);
    var npc = { f: f, g: f.g, to: null, speed: o.speed || 4.4, ph: Math.random() * 6, cb: null, wave: 0 };
    npc.col = E.col(0, 0, 0, 0, 0, 0);
    function syncCol() {
      var p = f.g.position; npc.col.x0 = p.x - 0.3; npc.col.x1 = p.x + 0.3; npc.col.z0 = p.z - 0.3; npc.col.z1 = p.z + 0.3; npc.col.y0 = p.y; npc.col.y1 = p.y + 1.7;
    }
    syncCol();
    npc.walkTo = function (x, z, cb) { npc.to = { x: x, z: z }; npc.cb = cb || null; npc.col.on = false; };
    npc.place = function (x, y, z) { npc.to = null; f.g.position.set(x, y, z); syncCol(); npc.col.on = !E.playerHits(npc.col); };
    W.anim.push(function (dt) {
      var p = f.g.position;
      if (npc.to) {
        var dx = npc.to.x - p.x, dz = npc.to.z - p.z, dd = Math.hypot(dx, dz);
        if (dd < 0.12) {
          npc.to = null; syncCol(); npc.col.on = !E.playerHits(npc.col); if (npc.cb) { var cb = npc.cb; npc.cb = null; cb(); }
        } else {
          var st = Math.min(dd, npc.speed * dt); p.x += dx / dd * st; p.z += dz / dd * st;
          f.g.rotation.y = Math.atan2(dx, dz); npc.ph += dt * 9; animFig(f, 4, npc.ph, false);
        }
        return;
      }
      if (!npc.col.on && !E.playerHits(npc.col)) npc.col.on = true;
      var px = P.pos.x - p.x, pz = P.pos.z - p.z, d2 = px * px + pz * pz;
      if (d2 < 64 && Math.abs(P.pos.y - p.y) < 3) f.g.rotation.y = lerpAngle(f.g.rotation.y, Math.atan2(px, pz), Math.min(1, dt * 4));
      npc.ph += dt * 2;
      f.armL.rotation.x = Math.sin(npc.ph) * 0.06; f.armR.rotation.x = -Math.sin(npc.ph) * 0.06;
      f.legL.rotation.x = 0; f.legR.rotation.x = 0;
      if (npc.wave > 0) { npc.wave -= dt; f.armR.rotation.x = -2.6 + Math.sin(npc.wave * 14) * 0.3; }
    });
    return npc;
  };
  E.robot = function (x, y, z, yaw) {
    var g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw || 0; add(g);
    function part(gn, c, sx, sy, sz, px, py, pz) { var me = new THREE.Mesh(geo(gn), mat(c)); me.scale.set(sx, sy, sz); me.position.set(px, py, pz); me.castShadow = true; g.add(me); return me; }
    part("cyl", 0x56606c, 0.8, 0.25, 0.8, 0, 0.12, 0);
    part("box", 0xd6dde5, 0.72, 0.8, 0.5, 0, 0.75, 0);
    part("box", 0x1f5f8b, 0.4, 0.22, 0.04, 0, 0.8, 0.26);
    var head = new THREE.Group(); head.position.set(0, 1.42, 0); g.add(head);
    var hb = new THREE.Mesh(geo("box"), mat(0xe9eef3)); hb.scale.set(0.66, 0.48, 0.48); hb.castShadow = true; head.add(hb);
    var cv = document.createElement("canvas"); cv.width = 128; cv.height = 80;
    var cx = cv.getContext("2d"); cx.fillStyle = "#10263a"; cx.fillRect(0, 0, 128, 80);
    cx.fillStyle = "#6fe7ff"; cx.fillRect(30, 26, 18, 18); cx.fillRect(80, 26, 18, 18); cx.fillRect(44, 56, 40, 6);
    var tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    var fm = new THREE.MeshBasicMaterial({ map: tex }); W.disp.push(tex, fm);
    var face = new THREE.Mesh(geo("plane"), fm); face.scale.set(0.54, 0.34, 1); face.position.z = 0.245; head.add(face);
    var ant = new THREE.Mesh(geo("cyl"), mat(0x9aa6b2)); ant.scale.set(0.03, 0.3, 0.03); ant.position.y = 0.38; head.add(ant);
    var bulb = new THREE.Mesh(geo("sph"), new THREE.MeshBasicMaterial({ color: 0xffc94a })); bulb.scale.setScalar(0.1); bulb.position.y = 0.56; head.add(bulb);
    W.disp.push(bulb.material);
    var arms = [part("box", 0xb9c3cd, 0.12, 0.5, 0.12, -0.45, 0.8, 0), part("box", 0xb9c3cd, 0.12, 0.5, 0.12, 0.45, 0.8, 0)];
    var t0 = Math.random() * 6;
    W.anim.push(function (dt) {
      t0 += dt; head.rotation.y = Math.sin(t0 * 0.8) * 0.25; g.position.y = y + Math.sin(t0 * 2) * 0.04;
      arms[0].rotation.x = Math.sin(t0 * 1.6) * 0.2; arms[1].rotation.x = -Math.sin(t0 * 1.6) * 0.2;
      var px = P.pos.x - g.position.x, pz = P.pos.z - g.position.z;
      if (px * px + pz * pz < 49) g.rotation.y = lerpAngle(g.rotation.y, Math.atan2(px, pz), Math.min(1, dt * 3));
    });
    E.col(x - 0.4, y, z - 0.4, x + 0.4, y + 1.7, z + 0.4);
    return { g: g };
  };

  /* ---------- Game objects ---------- */
  /* Measuring pad with a sign. state: wait, done. */
  E.pad = function (x, z, text, o) {
    o = o || {};
    var y = o.y || 0;
    E.cyl(1.15, 0.06, x, y, z, 0xf1ece0, { ns: true });
    var rm = new THREE.MeshLambertMaterial({ color: 0xf2b630, emissive: 0x5a3b00 }); W.disp.push(rm);
    var ring = new THREE.Mesh(geo("ring"), rm); ring.rotation.x = Math.PI / 2; ring.scale.setScalar(1.0); ring.position.set(x, y + 0.09, z); add(ring);
    E.cyl(0.05, 2.3, x + 1.35, y, z, 0x8a96a3, { lo: true });
    var sign = E.label(text, x + 1.35, y + 2.35, z, { size: 0.9 });
    var val = null;
    var pad = {
      x: x, y: y, z: z,
      done: function (txt, color) {
        rm.color.setHex(0x3fbf6f); rm.emissive.setHex(0x0f4d2a);
        if (val) E.unlabel(val);
        if (txt) val = E.label(txt, x + 1.35, y + 3.05, z, { size: 1.05, color: color || "#1c2733", border: color || null });
      },
      sign: sign
    };
    var t0 = Math.random() * 6;
    W.anim.push(function (dt) { t0 += dt; ring.scale.setScalar(1 + Math.sin(t0 * 3) * 0.04); });
    return pad;
  };
  E.portal = function (x, y, z, yaw, isOpen, onEnter) {
    var g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw || 0; add(g);
    var rm = new THREE.MeshLambertMaterial({ color: 0xaab4be, emissive: 0x000000 });
    var dm = new THREE.MeshBasicMaterial({ color: 0x8ff0c0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    W.disp.push(rm, dm);
    var ring = new THREE.Mesh(geo("torus"), rm); ring.scale.setScalar(1.3); ring.position.y = 1.55; ring.castShadow = true; g.add(ring);
    var disc = new THREE.Mesh(geo("disc"), dm); disc.scale.setScalar(2.45); disc.position.y = 1.55; g.add(disc);
    var base = new THREE.Mesh(geo("cyl"), mat(0xdfe5ea)); base.scale.set(3, 0.14, 1.2); base.position.y = 0.07; base.receiveShadow = true; g.add(base);
    var open = null;
    function set(v) {
      if (open === v) return; open = v;
      rm.color.setHex(v ? 0x3fd08a : 0xaab4be); rm.emissive.setHex(v ? 0x1d7a4c : 0x000000);
      dm.opacity = v ? 0.5 : 0;
    }
    var t0 = 0;
    W.anim.push(function (dt) {
      t0 += dt; set(!!isOpen());
      ring.rotation.z += dt * (open ? 1.5 : 0.25);
      if (open) dm.opacity = 0.42 + Math.sin(t0 * 4) * 0.12;
    });
    E.trig(x, y, z, 1.35, onEnter, { repeat: true, h: 3 });
    return { g: g };
  };
  E.leaf = function (x, y, z, onGet) {
    var g = new THREE.Group(); g.position.set(x, y, z); add(g);
    var lm = new THREE.MeshLambertMaterial({ color: 0x67d85a, emissive: 0x2b8a2b }); W.disp.push(lm);
    for (var i = 0; i < 2; i++) {
      var lf = new THREE.Mesh(geo("sph"), lm); lf.scale.set(0.62, 0.08, 0.3); lf.rotation.y = i * Math.PI / 2; lf.rotation.z = 0.35; lf.castShadow = true; g.add(lf);
    }
    var gm = new THREE.SpriteMaterial({ map: dotTex(), color: 0xb8ff8a, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending });
    W.disp.push(gm);
    var glow = new THREE.Sprite(gm); glow.scale.setScalar(1.7); g.add(glow);
    var tr = E.trig(x, y - 0.5, z, 0.95, function () { g.visible = false; onGet(); }, { h: 1.0 });
    var t0 = Math.random() * 6;
    W.anim.push(function (dt) { if (!g.visible) return; t0 += dt; g.rotation.y += dt * 1.8; g.position.y = y + Math.sin(t0 * 2.4) * 0.12; });
    return { hide: function () { g.visible = false; tr.on = false; } };
  };
  E.checkpoint = function (x, y, z, onReach) {
    var g = new THREE.Group(); g.position.set(x, y, z); add(g);
    var pole = new THREE.Mesh(geo("cyl"), mat(0xdfe3e8)); pole.scale.set(0.08, 2.4, 0.08); pole.position.y = 1.2; pole.castShadow = true; g.add(pole);
    var fm = new THREE.MeshLambertMaterial({ color: 0xb6bec7 }); W.disp.push(fm);
    var flag = new THREE.Mesh(geo("box"), fm); flag.scale.set(0.8, 0.5, 0.04); flag.position.set(0.42, 2.1, 0); flag.castShadow = true; g.add(flag);
    var cp = { x: x, y: y, z: z, set: function (v) { fm.color.setHex(v ? 0x3fbf6f : 0xb6bec7); fm.emissive.setHex(v ? 0x0f4d2a : 0x000000); } };
    W.cps.push(cp);
    E.trig(x, y, z, 1.8, function () { onReach(cp); }, { repeat: true, h: 3 });
    var t0 = Math.random() * 6;
    W.anim.push(function (dt) { t0 += dt; flag.rotation.y = Math.sin(t0 * 2) * 0.15; });
    return cp;
  };
  E.cloud = function (x, y, z, s) {
    var g = new THREE.Group(); g.position.set(x, y, z); add(g);
    var m = mat(0xffffff, { emissive: 0x9aa7b4 });
    [[0, 0, 0, 1.6], [1.6, -0.2, 0.3, 1.2], [-1.5, -0.3, -0.2, 1.1], [0.4, 0.7, 0, 1.0]].forEach(function (b) {
      var me = new THREE.Mesh(geo("sph"), m); me.scale.setScalar(b[3] * 2 * s); me.position.set(b[0] * s, b[1] * s, b[2] * s); g.add(me);
    });
    var sp = 0.6 + Math.random() * 0.6;
    W.anim.push(function (dt) { g.position.x += dt * sp; if (g.position.x > 140) g.position.x = -140; });
    return g;
  };

  /* ---------- Player ---------- */
  var P = E.P = { pos: new THREE.Vector3(0, 0, 0), vel: new THREE.Vector3(), yaw: Math.PI, ground: null, onGround: false,
    coyote: 0, jbuf: 0, ph: 0, g: null, f: null, carry: null, led: null };
  var HX = 0.3, PH = 1.6, STEP = 0.45;
  E.TUNE = { speed: 5.6, jump: 8.6, grav: 24, accG: 14, accA: 8 };
  E.PH = PH; E.HX = HX;
  function makePlayer() {
    var f = figure({ shirt: 0xd8573f, pants: 0x2f4673, hair: 0x4a3222 });
    var g = f.g;
    f.part("box", 0x1f5f8b, 0.42, 0.46, 0.2, 0, 1.12, -0.27);
    f.part("box", 0x22364c, 0.38, 0.03, 0.2, 0, 1.36, -0.27);
    f.part("box", 0xf4f4f4, 0.24, 0.1, 0.02, 0, 1.16, -0.38);
    f.part("cyl", 0xe6e9ec, 0.025, 0.36, 0.025, 0.14, 1.52, -0.3);
    var led = new THREE.Mesh(geo("sph"), new THREE.MeshBasicMaterial({ color: 0x45e07a }));
    led.scale.setScalar(0.08); led.position.set(0.14, 1.72, -0.3); g.add(led);
    scene.add(g);
    P.g = g; P.f = f; P.led = led;
    g.visible = false;
  }
  function lerpAngle(a, b, k) { var d = ((b - a + Math.PI) % (Math.PI * 2)); if (d < 0) d += Math.PI * 2; return a + (d - Math.PI) * k; }
  E.lerpAngle = lerpAngle;
  function hit(c, x, y, z) {
    var e = 1e-4;
    return c.on && x + HX > c.x0 + e && x - HX < c.x1 - e && y + PH > c.y0 + e && y < c.y1 - e && z + HX > c.z0 + e && z - HX < c.z1 - e;
  }
  function anyHit(x, y, z) { for (var i = 0; i < W.cols.length; i++) if (hit(W.cols[i], x, y, z)) return W.cols[i]; return null; }
  E.anyHit = function (x, y, z) { return W ? anyHit(x, y, z) : null; };
  function moveH(ax, d, wasGround) {
    if (!d) return;
    P.pos[ax] += d;
    for (var i = 0; i < W.cols.length; i++) {
      var c = W.cols[i];
      if (!hit(c, P.pos.x, P.pos.y, P.pos.z)) continue;
      var rise = c.y1 - P.pos.y;
      if (wasGround && rise > 0 && rise <= STEP && !anyHit(P.pos.x, c.y1 + 0.002, P.pos.z)) { P.pos.y = c.y1 + 0.002; continue; }
      if (d > 0) P.pos[ax] = (ax === "x" ? c.x0 : c.z0) - HX - 2e-4;
      else P.pos[ax] = (ax === "x" ? c.x1 : c.z1) + HX + 2e-4;
      P.vel[ax] = 0;
    }
  }
  function moveV(d) {
    P.pos.y += d;
    var gnd = null;
    for (var i = 0; i < W.cols.length; i++) {
      var c = W.cols[i];
      if (!hit(c, P.pos.x, P.pos.y, P.pos.z)) continue;
      if (d <= 0 || P.pos.y < c.y1 && P.pos.y > c.y1 - 0.35) { P.pos.y = c.y1; if (P.vel.y < 0) P.vel.y = 0; gnd = c; }
      else { P.pos.y = c.y0 - PH - 2e-4; if (P.vel.y > 0) P.vel.y = 0; }
    }
    P.onGround = !!gnd; P.ground = gnd;
  }
  /* input: {fwd, str, jump} with values in [-1, 1]; jump is true on the frame it was pressed. */
  E.updatePlayer = function (dt, input) {
    var T = E.TUNE;
    if (P.ground && P.ground.mov && P.onGround) { P.pos.x += P.ground.dx; P.pos.y += P.ground.dy; P.pos.z += P.ground.dz; }
    var sy = Math.sin(CAM.yaw), cy = Math.cos(CAM.yaw);
    var dx = -sy * input.fwd + cy * input.str, dz = -cy * input.fwd - sy * input.str;
    var len = Math.hypot(dx, dz); if (len > 1) { dx /= len; dz /= len; len = 1; }
    var k = Math.min(1, (P.onGround ? T.accG : T.accA) * dt);
    P.vel.x += (dx * T.speed - P.vel.x) * k;
    P.vel.z += (dz * T.speed - P.vel.z) * k;
    if (len > 0.1) P.yaw = lerpAngle(P.yaw, Math.atan2(dx, dz), Math.min(1, dt * 12));
    if (input.jump) P.jbuf = 0.15; else P.jbuf -= dt;
    P.coyote = P.onGround ? 0.12 : P.coyote - dt;
    if (P.jbuf > 0 && P.coyote > 0) { P.vel.y = T.jump; P.jbuf = 0; P.coyote = 0; P.onGround = false; P.ground = null; }
    var wasGround = P.onGround;
    var steps = Math.max(1, Math.ceil(Math.max(Math.abs(P.vel.x), Math.abs(P.vel.z), Math.abs(P.vel.y) + T.grav * dt) * dt / 0.2));
    var sdt = dt / steps;
    for (var s = 0; s < steps; s++) {
      P.vel.y = Math.max(P.vel.y - T.grav * sdt, -32);
      moveH("x", P.vel.x * sdt, wasGround);
      moveH("z", P.vel.z * sdt, wasGround);
      moveV(P.vel.y * sdt);
      wasGround = P.onGround || wasGround;
    }
    var sp = Math.hypot(P.vel.x, P.vel.z);
    P.ph += sp * dt * 2.3;
    P.air = P.onGround ? 0 : (P.air || 0) + dt;
    animFig(P.f, sp, P.ph, P.air > 0.15);
    P.g.position.copy(P.pos); P.g.rotation.y = P.yaw;
    P.led.visible = (performance.now() % 1400) < 900;
    if (P.carry) { P.carry.position.set(P.pos.x, P.pos.y + 2.25, P.pos.z); P.carry.rotation.y += dt * 1.5; }
  };
  E.playerHits = function (h) {
    return P.pos.x + HX > h.x0 && P.pos.x - HX < h.x1 && P.pos.y + PH > h.y0 && P.pos.y < h.y1 && P.pos.z + HX > h.z0 && P.pos.z - HX < h.z1;
  };
  E.inTrig = function (tr) {
    var dx = P.pos.x - tr.x, dz = P.pos.z - tr.z;
    return dx * dx + dz * dz < tr.r * tr.r && P.pos.y < tr.y + tr.h && P.pos.y + PH > tr.y;
  };
  E.teleport = function (x, y, z, yaw) {
    P.pos.set(x, y, z); P.vel.set(0, 0, 0); P.ground = null; P.onGround = false;
    if (yaw != null) P.yaw = yaw;
    if (P.g) { P.g.position.copy(P.pos); P.g.rotation.y = P.yaw; }
    CAM.snap = true;
  };
  E.showPlayer = function (v) { if (P.g) P.g.visible = v; };

  /* ---------- Camera ---------- */
  var CAM = E.CAM = { yaw: 0, pitch: 0.42, dist: 8.5, mode: "orbit", orbit: 0, center: new THREE.Vector3(), radius: 46, height: 24,
    pos: new THREE.Vector3(0, 10, 20), look: new THREE.Vector3(), snap: true };
  function segBox(ox, oy, oz, dx, dy, dz, c) {
    var t0 = 0, t1 = 1, o = [ox, oy, oz], d = [dx, dy, dz], lo = [c.x0, c.y0, c.z0], hi = [c.x1, c.y1, c.z1];
    for (var a = 0; a < 3; a++) {
      if (Math.abs(d[a]) < 1e-9) { if (o[a] < lo[a] || o[a] > hi[a]) return 2; continue; }
      var ta = (lo[a] - o[a]) / d[a], tb = (hi[a] - o[a]) / d[a];
      if (ta > tb) { var tmp = ta; ta = tb; tb = tmp; }
      if (ta > t0) t0 = ta; if (tb < t1) t1 = tb;
      if (t0 > t1) return 2;
    }
    return t0 <= 0 ? 2 : t0;
  }
  E.updateCamera = function (dt) {
    if (CAM.mode === "orbit") {
      CAM.orbit += dt * 0.05;
      var c = CAM.center;
      camera.position.set(c.x + Math.sin(CAM.orbit) * CAM.radius, c.y + CAM.height, c.z + Math.cos(CAM.orbit) * CAM.radius);
      camera.lookAt(c.x, c.y + 2, c.z);
      return;
    }
    var tx = P.pos.x, ty = P.pos.y + 1.45, tz = P.pos.z;
    var cp = Math.cos(CAM.pitch);
    var ox = Math.sin(CAM.yaw) * cp * CAM.dist, oy = Math.sin(CAM.pitch) * CAM.dist, oz = Math.cos(CAM.yaw) * cp * CAM.dist;
    var tmin = 1;
    if (W) for (var i = 0; i < W.cols.length; i++) {
      var cl = W.cols[i]; if (!cl.cam || !cl.on) continue;
      var tt = segBox(tx, ty, tz, ox, oy, oz, cl); if (tt < tmin) tmin = tt;
    }
    var f = tmin < 1 ? Math.max(0.1, tmin - 0.05) : 1;
    var px = tx + ox * f, py = Math.max(ty + oy * f, P.pos.y + 0.8), pz = tz + oz * f;
    var k = CAM.snap ? 1 : 1 - Math.exp(-dt * 14);
    CAM.pos.x += (px - CAM.pos.x) * k; CAM.pos.y += (py - CAM.pos.y) * k; CAM.pos.z += (pz - CAM.pos.z) * k;
    if (tmin < 1) CAM.pos.set(px, py, pz);
    var kl = CAM.snap ? 1 : 1 - Math.exp(-dt * 18);
    CAM.look.x += (tx - CAM.look.x) * kl; CAM.look.y += (ty - CAM.look.y) * kl; CAM.look.z += (tz - CAM.look.z) * kl;
    CAM.snap = false;
    camera.position.copy(CAM.pos); camera.lookAt(CAM.look);
  };
  E.camBehind = function () { CAM.yaw = P.yaw + Math.PI; };

  /* ---------- Objective guide: arrow above the player and a light column at the target ---------- */
  var guide = {};
  function makeGuide() {
    var am = new THREE.MeshLambertMaterial({ color: 0xffcf3f, emissive: 0x8a5a00 });
    var arrow = new THREE.Group();
    var head = new THREE.Mesh(geo("cone"), am); head.scale.set(0.42, 0.62, 0.42); head.rotation.x = Math.PI / 2; head.position.z = 0.3; arrow.add(head);
    var tail = new THREE.Mesh(geo("box"), am); tail.scale.set(0.16, 0.1, 0.42); tail.position.z = -0.12; arrow.add(tail);
    scene.add(arrow); arrow.visible = false;
    var bm = new THREE.MeshBasicMaterial({ color: 0xffd65a, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    var beam = new THREE.Mesh(geo("cyl"), bm); beam.scale.set(1.1, 60, 1.1); scene.add(beam); beam.visible = false;
    var rmat = new THREE.MeshBasicMaterial({ color: 0xffd65a, transparent: true, opacity: 0.8, depthWrite: false });
    var ring = new THREE.Mesh(geo("ring"), rmat); ring.rotation.x = Math.PI / 2; ring.scale.setScalar(0.9); scene.add(ring); ring.visible = false;
    guide = { arrow: arrow, beam: beam, ring: ring, bm: bm, t: 0 };
  }
  E.updateGuide = function (dt, target) {
    guide.t += dt;
    var show = !!target;
    if (show) {
      var dx = target[0] - P.pos.x, dz = target[2] - P.pos.z, dd = Math.hypot(dx, dz);
      guide.arrow.visible = dd > 3 || Math.abs(target[1] - P.pos.y) > 2.5;
      guide.arrow.position.set(P.pos.x, P.pos.y + 2.55 + Math.sin(guide.t * 3) * 0.08, P.pos.z);
      guide.arrow.rotation.y = Math.atan2(dx, dz);
      guide.beam.visible = dd > 1.5;
      guide.beam.position.set(target[0], target[1] + 30, target[2]);
      guide.bm.opacity = 0.16 + Math.sin(guide.t * 2.5) * 0.06;
      guide.ring.visible = true; guide.ring.position.set(target[0], target[1] + 0.12, target[2]);
      guide.ring.scale.setScalar(0.8 + (guide.t % 1.2) * 0.6);
    } else { guide.arrow.visible = false; guide.beam.visible = false; guide.ring.visible = false; }
  };
  E.hideGuide = function () { if (guide.arrow) { guide.arrow.visible = false; guide.beam.visible = false; guide.ring.visible = false; } };

  /* Small 3D models of the items carried in Level 3. */
  E.itemMesh = function (kind, parent) {
    var g = new THREE.Group();
    function pt(gn, c, sx, sy, sz, x, y, z, rx, rz) { var me = new THREE.Mesh(geo(gn), mat(c)); me.scale.set(sx, sy, sz); me.position.set(x, y, z); me.rotation.set(rx || 0, 0, rz || 0); me.castShadow = true; g.add(me); return me; }
    switch (kind) {
      case "paper": pt("box", 0xf0ede4, 0.6, 0.06, 0.45, 0, 0.03, 0); pt("box", 0x9aa3ad, 0.5, 0.065, 0.06, 0, 0.035, -0.1); pt("box", 0x9aa3ad, 0.5, 0.065, 0.04, 0, 0.035, 0.05); break;
      case "plastic": pt("cyl", 0x8fd0f0, 0.2, 0.5, 0.2, 0, 0.25, 0); pt("cyl", 0x2f7fd0, 0.11, 0.08, 0.11, 0, 0.54, 0); pt("cyl", 0x2f7fd0, 0.21, 0.12, 0.21, 0, 0.28, 0); break;
      case "glass": pt("cyl", 0x9fd9a8, 0.3, 0.36, 0.3, 0, 0.18, 0); pt("cyl", 0x8a8f96, 0.32, 0.06, 0.32, 0, 0.39, 0); break;
      case "metal": pt("cyl", 0xc9ced4, 0.2, 0.34, 0.2, 0, 0.17, 0); pt("cyl", 0xd8473f, 0.21, 0.14, 0.21, 0, 0.18, 0); break;
      case "organic": pt("box", 0xf2d14b, 0.14, 0.08, 0.5, 0, 0.05, 0, 0, 0); pt("box", 0xe9c63f, 0.12, 0.07, 0.4, 0.13, 0.04, 0.05, 0, 0.5); pt("box", 0xe9c63f, 0.12, 0.07, 0.4, -0.13, 0.04, 0.05, 0, -0.5); break;
      case "other": pt("ico", 0xf4f1ea, 0.34, 0.28, 0.32, 0, 0.14, 0); pt("ico", 0xd9c79a, 0.16, 0.12, 0.14, 0.1, 0.24, 0.05); break;
      case "battery": pt("cyl", 0x2c2f33, 0.16, 0.42, 0.16, 0, 0.21, 0); pt("cyl", 0xd9822b, 0.165, 0.14, 0.165, 0, 0.34, 0); pt("cyl", 0xc9ced4, 0.06, 0.05, 0.06, 0, 0.45, 0); break;
      default: pt("box", 0xcccccc, 0.3, 0.3, 0.3, 0, 0.15, 0);
    }
    (parent || W.root).add(g);
    return g;
  };
})();
