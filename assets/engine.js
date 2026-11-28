/* NOKTA Climate Quest
   Engine: save data, language, rendering, world building, characters, camera and physics.
   Prof. Dr. Utku Kose · Code: MIT License */
(function () {
  "use strict";
  var NQ = window.NQ = window.NQ || {};
  var D = window.GAME_DATA, THREE = window.THREE;

  /* ---------- Save data ---------- */
  var KEY = "nokta-climate-quest-v2";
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
  function HI() { return NQ.gfx === "high"; }
  /* The lighting follows the materials of the current world, so a graphics change takes full effect with the next level. */
  function LOOK() { return HI() && (!W || W.hi); }

  /* ---------- Renderer, sky and light ---------- */
  var E = NQ.E = {};
  var renderer, scene, camera, hemi, sun, sunOff = new THREE.Vector3(18, 30, 12), sky = null, sunGlow = null, pmrem = null, envRT = null, curEnv = null;

  E.init = function (host) {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: HI(), powerPreference: "high-performance" });
    } catch (e) { return false; }
    if (!renderer || !renderer.getContext()) return false;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(55, 1, 0.25, 900);
    hemi = new THREE.HemisphereLight(0xdfefff, 0x6b7a55, 0.95);
    scene.add(hemi);
    sun = new THREE.DirectionalLight(0xfff4dd, 1.9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    var sc = sun.shadow.camera; sc.left = -32; sc.right = 32; sc.top = 32; sc.bottom = -32; sc.near = 1; sc.far = 140;
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035;
    scene.add(sun); scene.add(sun.target);
    E.renderer = renderer; E.scene = scene; E.camera = camera;
    makeSky();
    E.setGfx(NQ.gfx, true);
    makePlayer(); makeGuide();
    return true;
  };
  E.setGfx = function (g, first) {
    NQ.gfx = g;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, g === "high" ? 2 : 1));
    renderer.shadowMap.enabled = g === "high";
    renderer.toneMapping = LOOK() ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    renderer.toneMappingExposure = 1.05;
    sun.shadow.mapSize.set(g === "high" ? 2048 : 512, g === "high" ? 2048 : 512);
    if (!first) {
      if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
      scene.traverse(function (o) {
        if (!o.material) return;
        (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.needsUpdate = true; });
      });
      if (curEnv) E.setEnv(curEnv);
    }
    E.resize();
  };
  E.resize = function () {
    if (!renderer) return;
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix();
  };
  function gradTex(stops, size) {
    var c = document.createElement("canvas"); c.width = c.height = size || 128;
    var x = c.getContext("2d"), s = c.width / 2, g = x.createRadialGradient(s, s, 0, s, s, s);
    stops.forEach(function (st) { g.addColorStop(st[0], st[1]); });
    x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function makeSky() {
    var g = new THREE.SphereGeometry(700, 40, 20);
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    sky = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
    sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
    var gm = new THREE.SpriteMaterial({ map: gradTex([[0, "rgba(255,252,236,1)"], [0.12, "rgba(255,246,214,0.95)"], [0.35, "rgba(255,236,190,0.28)"], [1, "rgba(255,230,180,0)"]], 256),
      transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending });
    sunGlow = new THREE.Sprite(gm); sunGlow.scale.setScalar(150); sunGlow.renderOrder = -9; sunGlow.frustumCulled = false; scene.add(sunGlow);
  }
  function paintGradient(geo, R, zen, hor, gnd) {
    var pos = geo.attributes.position, col = geo.attributes.color;
    var cz = new THREE.Color(zen), ch = new THREE.Color(hor), cg = new THREE.Color(gnd), c = new THREE.Color();
    for (var i = 0; i < pos.count; i++) {
      var y = pos.getY(i) / R;
      if (y >= 0) c.copy(ch).lerp(cz, Math.pow(Math.min(1, y * 1.15), 0.6));
      else c.copy(ch).lerp(cg, Math.min(1, -y * 5));
      col.setXYZ(i, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
  }
  function buildEnv(zen, hor, gnd) {
    if (!pmrem) pmrem = new THREE.PMREMGenerator(renderer);
    var es = new THREE.Scene(), g = new THREE.SphereGeometry(50, 32, 16);
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    paintGradient(g, 50, zen, hor, gnd);
    var m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
    es.add(new THREE.Mesh(g, m));
    var sg = new THREE.SphereGeometry(4, 12, 8), sm = new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5.6, 4.6) });
    var s = new THREE.Mesh(sg, sm); var d = sunOff.clone().normalize().multiplyScalar(40); s.position.copy(d); es.add(s);
    if (envRT) envRT.dispose();
    envRT = pmrem.fromScene(es, 0.03);
    scene.environment = envRT.texture;
    g.dispose(); m.dispose(); sg.dispose(); sm.dispose();
  }
  /* e: sky (zenith), fog (horizon), ground, sunDir, sunI, sunC, hemiSky, hemiGround, fogNear, fogFar */
  E.setEnv = function (e) {
    curEnv = e;
    var zen = e.zen != null ? e.zen : e.sky, hor = e.hor != null ? e.hor : (e.fog != null ? e.fog : e.sky), gnd = e.ground != null ? e.ground : 0x6b7a55;
    if (e.sunDir) sunOff.set(e.sunDir[0], e.sunDir[1], e.sunDir[2]);
    paintGradient(sky.geometry, 700, zen, hor, gnd);
    scene.background = new THREE.Color(hor);
    scene.fog = new THREE.Fog(hor, e.fogNear || 80, e.fogFar || 260);
    hemi.color.setHex(e.hemiSky != null ? e.hemiSky : 0xdfefff);
    hemi.groundColor.setHex(e.hemiGround != null ? e.hemiGround : 0x6b7a55);
    sun.color.setHex(e.sunC != null ? e.sunC : 0xfff4dd);
    sunGlow.visible = e.sunGlow !== false;
    renderer.toneMapping = LOOK() ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    if (LOOK()) {
      buildEnv(zen, hor, gnd);
      scene.environmentIntensity = e.envI != null ? e.envI : 0.55;
      hemi.intensity = (e.hemiI != null ? e.hemiI : 0.95) * 0.42;
      sun.intensity = (e.sunI != null ? e.sunI : 1.9) * 1.2;
    } else {
      scene.environment = null;
      hemi.intensity = e.hemiI != null ? e.hemiI : 0.95;
      sun.intensity = e.sunI != null ? e.sunI : 1.9;
    }
  };
  E.setLight = function (hemiI, sunI, skyC) {
    var e = {}; for (var k in curEnv) e[k] = curEnv[k];
    e.hemiI = hemiI; e.sunI = sunI; if (skyC != null) { e.sky = skyC; e.zen = null; }
    E.setEnv(e);
  };
  E.render = function () {
    var c = CAM.mode === "orbit" ? CAM.center : P.pos;
    sun.position.set(c.x + sunOff.x, c.y + sunOff.y, c.z + sunOff.z);
    sun.target.position.set(c.x, c.y, c.z);
    sky.position.copy(camera.position);
    sunGlow.position.copy(camera.position).add(sunOff.clone().normalize().multiplyScalar(560));
    renderer.render(scene, camera);
  };

  /* ---------- Geometry, material and texture caches ---------- */
  var GEO = {};
  function keyAt(p, i) { return p.getX(i).toFixed(3) + "," + p.getY(i).toFixed(3) + "," + p.getZ(i).toFixed(3); }
  /* Normals averaged over all vertices that share a position, so split seams and polyhedra shade smoothly. */
  function smoothNormals(g) {
    var p = g.attributes.position, idx = g.index, n = p.count, keys = new Array(n), acc = {}, i;
    for (i = 0; i < n; i++) keys[i] = keyAt(p, i);
    var a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    var tri = idx ? idx.count / 3 : n / 3;
    for (var t = 0; t < tri; t++) {
      var i0 = idx ? idx.getX(t * 3) : t * 3, i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      a.fromBufferAttribute(p, i0); b.fromBufferAttribute(p, i1); c.fromBufferAttribute(p, i2);
      e1.subVectors(b, a); e2.subVectors(c, a); e1.cross(e2);
      [i0, i1, i2].forEach(function (j) { var v = acc[keys[j]] || (acc[keys[j]] = [0, 0, 0]); v[0] += e1.x; v[1] += e1.y; v[2] += e1.z; });
    }
    var nor = new Float32Array(n * 3);
    for (i = 0; i < n; i++) { var v = acc[keys[i]], l = Math.hypot(v[0], v[1], v[2]) || 1; nor[i * 3] = v[0] / l; nor[i * 3 + 1] = v[1] / l; nor[i * 3 + 2] = v[2] / l; }
    g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    return g;
  }
  function noisy(g, amt, seed) {
    var p = g.attributes.position, rs = seed || 1, map = {}, cnt = 0;
    function rnd(i) { var x = Math.sin(i * 12.9898 + rs * 78.233) * 43758.5453; return x - Math.floor(x); }
    for (var i = 0; i < p.count; i++) {
      var key = keyAt(p, i);
      if (map[key] == null) map[key] = 1 + (rnd(cnt++) - 0.5) * amt;
      var k = map[key];
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
    }
    return smoothNormals(g);
  }
  function geo(n) {
    if (GEO[n]) return GEO[n];
    var g;
    switch (n) {
      case "box": g = new THREE.BoxGeometry(1, 1, 1); break;
      case "cyl": g = new THREE.CylinderGeometry(0.5, 0.5, 1, 20); break;
      case "cyl8": g = new THREE.CylinderGeometry(0.5, 0.5, 1, 8); break;
      case "trunk": g = new THREE.CylinderGeometry(0.33, 0.5, 1, 9); break;
      case "cone": g = new THREE.ConeGeometry(0.5, 1, 12); break;
      case "pinecone": g = noisy(new THREE.ConeGeometry(0.5, 1, 16, 4), 0.14, 3); break;
      case "pyr": g = new THREE.ConeGeometry(0.7071, 1, 4); g.rotateY(Math.PI / 4); break;
      case "sph": g = new THREE.SphereGeometry(0.5, 18, 12); break;
      case "ico": g = new THREE.IcosahedronGeometry(0.5, 1); break;
      case "blob": g = noisy(new THREE.IcosahedronGeometry(0.5, HI() ? 2 : 1), 0.2, 7); break;
      case "hill": g = noisy(new THREE.SphereGeometry(0.5, 40, 20), 0.09, 11); break;
      case "torus": g = new THREE.TorusGeometry(1, 0.11, 10, 40); break;
      case "ring": g = new THREE.TorusGeometry(1, 0.06, 6, 40); break;
      case "disc": g = new THREE.CircleGeometry(0.5, 40); break;
      case "plane": g = new THREE.PlaneGeometry(1, 1); break;
      default: g = new THREE.BoxGeometry(1, 1, 1);
    }
    GEO[n] = g; return g;
  }
  var MAT = {};
  function mat(c, o) {
    var k = (HI() ? "S" : "L") + c + (o ? JSON.stringify(o) : "");
    if (!MAT[k]) {
      var p = { color: c }; if (o) for (var i in o) p[i] = o[i];
      if (HI()) {
        if (p.roughness == null) p.roughness = 0.86;
        if (p.metalness == null) p.metalness = 0;
        MAT[k] = new THREE.MeshStandardMaterial(p);
      } else {
        delete p.roughness; delete p.metalness; delete p.envMapIntensity;
        MAT[k] = new THREE.MeshLambertMaterial(p);
      }
    }
    return MAT[k];
  }
  /* Procedural grayscale detail textures, multiplied by the material color. */
  var TEXC = {}, TSCALE = { grass: 3, asphalt: 3.2, tiles: 2.2, slabs: 2.4, planks: 1.6, plaster: 2.6, brick: 2.2, rooftile: 2, sand: 3, water: 6, leaves: 1.6, soil: 2.2, floor: 4, noise: 2 };
  function seeded(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function tex(name) {
    if (TEXC[name]) return TEXC[name];
    var S = 256, cv = document.createElement("canvas"); cv.width = cv.height = S;
    var cx = cv.getContext("2d"), R = seeded(name.length * 7919 + name.charCodeAt(0) * 31);
    function g(v, a) { return "rgba(" + v + "," + v + "," + v + "," + (a == null ? 1 : a) + ")"; }
    function dot(x, y, r, v, a) {
      cx.fillStyle = g(v, a);
      for (var ox = -1; ox <= 1; ox++) for (var oy = -1; oy <= 1; oy++) {
        var px = x + ox * S, py = y + oy * S;
        if (px < -r || px > S + r || py < -r || py > S + r) continue;
        cx.beginPath(); cx.arc(px, py, r, 0, 6.2832); cx.fill();
      }
    }
    function specks(n, r0, r1, v0, v1, a) { for (var i = 0; i < n; i++) dot(R() * S, R() * S, r0 + R() * (r1 - r0), Math.round(v0 + R() * (v1 - v0)), a); }
    function fill(v) { cx.fillStyle = g(v); cx.fillRect(0, 0, S, S); }
    switch (name) {
      case "grass":
        fill(228); specks(60, 10, 28, 195, 250, 0.14); specks(2600, 0.6, 1.5, 165, 255, 0.5);
        for (var i = 0; i < 900; i++) { var x = R() * S, y = R() * S, l = 3 + R() * 5; cx.strokeStyle = g(Math.round(150 + R() * 70), 0.4); cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + (R() - 0.5) * 2, y - l); cx.stroke(); }
        break;
      case "asphalt": fill(226); specks(40, 8, 22, 200, 240, 0.15); specks(5200, 0.5, 1.2, 150, 255, 0.55); specks(120, 0.8, 1.6, 255, 255, 0.7); break;
      case "tiles": case "floor": case "slabs": {
        var n = name === "tiles" ? 4 : 2, sz = S / n, grout = name === "floor" ? 196 : 150;
        fill(grout);
        for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) { cx.fillStyle = g(Math.round(222 + R() * 30)); cx.fillRect(a * sz + 2, b * sz + 2, sz - 4, sz - 4); }
        specks(name === "floor" ? 700 : 3000, 0.5, 1.2, 190, 255, name === "floor" ? 0.15 : 0.4);
        break;
      }
      case "planks":
        fill(120);
        for (var pr = 0; pr < 5; pr++) {
          var y0 = pr * S / 5; cx.fillStyle = g(Math.round(205 + R() * 40)); cx.fillRect(0, y0 + 2, S, S / 5 - 4);
          for (var gl = 0; gl < 7; gl++) { cx.strokeStyle = g(Math.round(150 + R() * 50), 0.35); cx.lineWidth = 1; cx.beginPath(); var yy = y0 + 5 + R() * (S / 5 - 10); cx.moveTo(0, yy); cx.bezierCurveTo(S * 0.3, yy + (R() - 0.5) * 6, S * 0.7, yy + (R() - 0.5) * 6, S, yy); cx.stroke(); }
        }
        break;
      case "plaster": fill(242); specks(30, 10, 30, 225, 250, 0.08); specks(3200, 0.5, 1.2, 210, 255, 0.35); break;
      case "brick": {
        fill(232);
        for (var br = 0; br < 8; br++) for (var bc = -1; bc < 4; bc++) {
          var bx = bc * S / 4 + (br % 2 ? S / 8 : 0); cx.fillStyle = g(Math.round(180 + R() * 50)); cx.fillRect(bx + 2, br * S / 8 + 2, S / 4 - 4, S / 8 - 4);
        }
        specks(2000, 0.5, 1.1, 160, 255, 0.3);
        break;
      }
      case "rooftile":
        fill(150);
        for (var rr = 0; rr < 8; rr++) for (var rc = 0; rc < 9; rc++) {
          var tx0 = rc * S / 8 + (rr % 2 ? S / 16 : 0) - S / 16, ty0 = rr * S / 8;
          var grd = cx.createLinearGradient(0, ty0, 0, ty0 + S / 8); grd.addColorStop(0, g(Math.round(215 + R() * 35))); grd.addColorStop(1, g(165));
          cx.fillStyle = grd; cx.beginPath(); cx.moveTo(tx0, ty0); cx.lineTo(tx0 + S / 8, ty0); cx.lineTo(tx0 + S / 8, ty0 + S / 8 - 6);
          cx.quadraticCurveTo(tx0 + S / 16, ty0 + S / 8 + 4, tx0, ty0 + S / 8 - 6); cx.closePath(); cx.fill();
        }
        break;
      case "sand":
        fill(240); specks(6000, 0.4, 1.0, 195, 255, 0.45);
        for (var ri = 0; ri < 14; ri++) { cx.strokeStyle = g(215, 0.25); cx.lineWidth = 2; cx.beginPath(); var ry = R() * S; for (var rx = 0; rx <= S; rx += 8) cx.lineTo(rx, ry + Math.sin(rx / 22 + ri) * 4); cx.stroke(); }
        break;
      case "water":
        fill(215);
        for (var wi = 0; wi < 26; wi++) { cx.strokeStyle = g(wi % 3 ? 255 : 175, wi % 3 ? 0.32 : 0.25); cx.lineWidth = 1.5 + R() * 2; cx.beginPath(); var wy = R() * S; for (var wx = -8; wx <= S + 8; wx += 6) cx.lineTo(wx, wy + Math.sin(wx / (14 + R() * 4) + wi) * 3); cx.stroke(); }
        break;
      case "leaves": fill(205); specks(1600, 1.8, 5, 140, 255, 0.55); specks(300, 1, 2.5, 90, 130, 0.5); break;
      case "soil": fill(224); specks(4000, 0.6, 1.8, 140, 255, 0.5); break;
      case "bark":
        fill(205);
        for (var bk = 0; bk < 90; bk++) { var bx = R() * S, bw = 1 + R() * 4; cx.fillStyle = g(Math.round(110 + R() * 110), 0.55); cx.beginPath(); cx.moveTo(bx, 0); for (var by = 0; by <= S; by += 16) cx.lineTo(bx + Math.sin(by / 30 + bk) * 2, by); cx.lineTo(bx + bw, S); cx.lineTo(bx + bw, 0); cx.closePath(); cx.fill(); }
        specks(800, 0.5, 1.5, 120, 220, 0.4);
        break;
      default: fill(238); specks(3000, 0.5, 1.2, 200, 255, 0.4);
    }
    var t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    TEXC[name] = t; return t;
  }
  E.tex = tex;
  function matTex(c, name, o) {
    var k = (HI() ? "S" : "L") + c + "|" + name + (o ? JSON.stringify(o) : "");
    if (MAT[k]) return MAT[k];
    var map = tex(name);
    if (o && o.repeat) { map = map.clone(); map.repeat.set(o.repeat[0], o.repeat[1]); map.needsUpdate = true; }
    var p = { color: c, map: map };
    if (HI()) { p.roughness = o && o.roughness != null ? o.roughness : 0.92; p.metalness = 0; MAT[k] = new THREE.MeshStandardMaterial(p); }
    else MAT[k] = new THREE.MeshLambertMaterial(p);
    return MAT[k];
  }
  E.matTex = matTex;
  function planeGeo(w, d, s) {
    var g = new THREE.PlaneGeometry(w, d), uv = g.attributes.uv;
    for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / s, uv.getY(i) * d / s);
    return g;
  }
  function boxGeo(w, h, d, s) {
    var g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (var f = 0; f < 6; f++) for (var j = 0; j < 4; j++) { var i = f * 4 + j; uv.setXY(i, uv.getX(i) * dims[f][0] / s, uv.getY(i) * dims[f][1] / s); }
    return g;
  }
  E.geo = geo; E.mat = mat;

  /* ---------- World ---------- */
  var W = null;
  E.world = function () { return W; };
  E.newWorld = function () {
    E.disposeWorld();
    W = { root: new THREE.Group(), cols: [], haz: [], inter: [], trig: [], upd: [], anim: [], disp: [],
      trees: [], wins: [], winColor: 0x3b5670, cps: [], killY: -8, noGrass: [], grassAreas: [], dust: null, people: [], hi: HI(), camOcc: [] };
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
  /* Box with its bottom at y. o.s: solid, o.c: camera occluder, o.ns: no shadow, o.tex: surface texture. */
  E.box = function (w, h, d, x, y, z, c, o) {
    o = o || {};
    var me;
    if (o.tex) {
      var g = boxGeo(w, h, d, o.ts || TSCALE[o.tex] || 2); W.disp.push(g);
      me = new THREE.Mesh(g, matTex(c, o.tex));
      me.position.set(x, y + h / 2, z); me.castShadow = !o.ns; me.receiveShadow = true; add(me, o.parent);
    } else me = E.mesh("box", o.m || c, w, h, d, x, y + h / 2, z, o);
    if (o.s) me.userData.col = E.col(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, o.c);
    return me;
  };
  E.cyl = function (r, h, x, y, z, c, o) {
    o = o || {};
    var me = E.mesh(o.lo ? "cyl8" : "cyl", o.m || c, r * 2, h, r * 2, x, y + h / 2, z, o);
    if (o.s) me.userData.col = E.col(x - r * 0.85, y, z - r * 0.85, x + r * 0.85, y + h, z + r * 0.85, o.c);
    return me;
  };
  E.sph = function (r, x, y, z, c, o) { return E.mesh(o && o.ico ? "blob" : "sph", (o && o.m) || c, r * 2, r * 2, r * 2, x, y, z, o); };
  E.cone = function (r, h, x, y, z, c, o) { return E.mesh("cone", (o && o.m) || c, r * 2, h, r * 2, x, y + h / 2, z, o); };
  /* Flat surface (paint, path, square). o: texture name or {tex, grass}. */
  E.flat = function (x, z, w, d, c, y, o) {
    if (typeof o === "string") o = { tex: o };
    o = o || {};
    var me;
    if (o.tex) {
      var g = planeGeo(w, d, TSCALE[o.tex] || 2); W.disp.push(g);
      me = new THREE.Mesh(g, matTex(c, o.tex, o.rough != null ? { roughness: o.rough } : null)); add(me);
      me.position.set(x, y == null ? 0.03 : y, z);
    } else me = E.mesh("plane", c, w, d, 1, x, y == null ? 0.03 : y, z, { ns: true });
    me.rotation.x = -Math.PI / 2; me.castShadow = false; me.receiveShadow = true;
    if (!o.grass && w < 300) W.noGrass.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
    return me;
  };
  E.disc = function (x, z, r, c, y) {
    var me = E.mesh("disc", c, r * 2, r * 2, 1, x, y == null ? 0.04 : y, z, { ns: true });
    me.rotation.x = -Math.PI / 2; me.castShadow = false;
    W.noGrass.push([x - r, z - r, x + r, z + r]);
    return me;
  };
  /* Water surfaces that reflect the sky and ripple. */
  function waterMat(c) {
    var t = tex("water").clone(); t.needsUpdate = true;
    var m = HI() ? new THREE.MeshStandardMaterial({ color: c, map: t, roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.9 })
      : new THREE.MeshLambertMaterial({ color: c, map: t, transparent: true, opacity: 0.9 });
    W.disp.push(t, m);
    W.anim.push(function (dt) { t.offset.x += dt * 0.012; t.offset.y += dt * 0.007; });
    return m;
  }
  E.water = function (x, z, w, d, y, c) {
    var g = planeGeo(w, d, TSCALE.water); W.disp.push(g);
    var me = new THREE.Mesh(g, waterMat(c)); me.rotation.x = -Math.PI / 2; me.position.set(x, y, z); me.receiveShadow = true; add(me);
    W.noGrass.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
    return me;
  };
  E.waterDisc = function (x, z, r, y, c) {
    var g = new THREE.CircleGeometry(r, 48), uv = g.attributes.uv;
    for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r * 2 / TSCALE.water, uv.getY(i) * r * 2 / TSCALE.water);
    W.disp.push(g);
    var me = new THREE.Mesh(g, waterMat(c)); me.rotation.x = -Math.PI / 2; me.position.set(x, y, z); me.receiveShadow = true; add(me);
    W.noGrass.push([x - r, z - r, x + r, z + r]);
    return me;
  };
  E.ground = function (x0, z0, x1, z1, c, y, t) {
    y = y || 0;
    E.box(x1 - x0, 1, z1 - z0, (x0 + x1) / 2, y - 1, (z0 + z1) / 2, c, { tex: t || "grass", ns: true });
    return E.col(x0, y - 1, z0, x1, y, z1);
  };
  E.bounds = function (x0, z0, x1, z1) {
    E.col(x0 - 2, -30, z0 - 2, x0, 60, z1 + 2);
    E.col(x1, -30, z0 - 2, x1 + 2, 60, z1 + 2);
    E.col(x0 - 2, -30, z0 - 2, x1 + 2, 60, z0);
    E.col(x0 - 2, -30, z1, x1 + 2, 60, z1 + 2);
  };
  E.hedges = function (x0, z0, x1, z1, c) {
    var o = { ns: true, tex: "leaves" };
    E.box(x1 - x0, 0.95, 0.9, (x0 + x1) / 2, 0, z0 + 0.45, c, o);
    E.box(x1 - x0, 0.95, 0.9, (x0 + x1) / 2, 0, z1 - 0.45, c, o);
    E.box(0.9, 0.95, z1 - z0, x0 + 0.45, 0, (z0 + z1) / 2, c, o);
    E.box(0.9, 0.95, z1 - z0, x1 - 0.45, 0, (z0 + z1) / 2, c, o);
  };
  E.grassArea = function (x0, z0, x1, z1, n) { W.grassAreas.push([x0, z0, x1, z1, n]); };
  /* A distant mountain with a rough outline, rocky slopes and a snow cap. */
  E.mountain = function (x, z, r, h, o) {
    o = o || {};
    var seg = 44, rings = 12, R = seeded(Math.abs(Math.round(x * 13 + z * 7)) + 101), pos = [], col = [], idx = [], i, j;
    var p1 = R() * 6, p2 = R() * 6, p3 = R() * 6, snowAt = o.snow == null ? 0.64 : o.snow;
    var cSnow = new THREE.Color(0xf3f5f7), cRock = new THREE.Color(o.rock || 0x8f8f86), cLow = new THREE.Color(o.low || 0x768a56), cc = new THREE.Color();
    for (i = 0; i <= rings; i++) {
      var t = i / rings, rf = Math.max(0.025, Math.pow(1 - t, 1.35));
      for (j = 0; j < seg; j++) {
        var a = j / seg * Math.PI * 2, k = 1 + 0.16 * Math.sin(a * 3 + p1) + 0.09 * Math.sin(a * 7 + p2) * (1 - t) + 0.05 * Math.sin(a * 13 + p3);
        var jit = (i > 0 && i < rings) ? 1 + (R() - 0.5) * 0.1 : 1;
        var rr = r * rf * k * jit, y = h * t + ((i > 0 && i < rings) ? (R() - 0.5) * h * 0.035 : 0);
        pos.push(x + Math.cos(a) * rr, y - 2, z + Math.sin(a) * rr);
        var sn = t + 0.07 * Math.sin(a * 5 + p2) + (R() - 0.5) * 0.05;
        if (sn > snowAt + 0.08) cc.copy(cSnow);
        else if (sn > snowAt - 0.04) cc.copy(cRock).lerp(cSnow, (sn - snowAt + 0.04) / 0.12);
        else if (sn > 0.28) cc.copy(cRock);
        else cc.copy(cLow).lerp(cRock, Math.max(0, sn) / 0.28);
        col.push(cc.r, cc.g, cc.b);
      }
    }
    for (i = 0; i < rings; i++) for (j = 0; j < seg; j++) {
      var a0 = i * seg + j, a1 = i * seg + (j + 1) % seg;
      idx.push(a0, a0 + seg, a1, a1, a0 + seg, a1 + seg);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    var m = HI() ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }) : new THREE.MeshLambertMaterial({ vertexColors: true });
    W.disp.push(g, m);
    var me = new THREE.Mesh(g, m); me.receiveShadow = false; me.castShadow = false; add(me);
    return me;
  };
  /* Trees are drawn as instanced meshes when the world is finalized. kind: round, pine, palm. */
  E.tree = function (x, z, s, kind, o) {
    s = s || 1; o = o || {};
    var y = o.y || 0;
    W.trees.push({ x: x, z: z, s: s, k: kind || "round", y: y, c: o.c });
    /* Tree crowns stop the camera, so the view never ends up inside the leaves. */
    var cr = kind === "pine" ? [1.2, 0.9, 4.9] : kind === "palm" ? [1.8, 3.9, 4.8] : [1.7, 2.1, 4.9];
    W.camOcc.push({ x0: x - cr[0] * s, y0: y + cr[1] * s, z0: z - cr[0] * s, x1: x + cr[0] * s, y1: y + cr[2] * s, z1: z + cr[0] * s });
    if (!o.nocol) E.col(x - 0.28 * s, y, z - 0.28 * s, x + 0.28 * s, y + 3 * s, z + 0.28 * s);
  };
  /* A building with a textured facade, a plinth, a cornice, a flat or pitched roof and framed windows. */
  E.building = function (x, z, w, d, h, wall, roof, o) {
    o = o || {};
    E.box(w, h, d, x, 0, z, wall, { s: true, c: true, tex: o.tex || "plaster" });
    var base = new THREE.Color(wall).multiplyScalar(0.72).getHex();
    E.box(w + 0.08, 0.5, d + 0.08, x, 0, z, base, { ns: true, tex: "noise" });
    if (roof != null) {
      if (o.pitched) {
        E.box(w + 0.3, 0.16, d + 0.3, x, h, z, new THREE.Color(wall).multiplyScalar(0.9).getHex(), { ns: true });
        E.mesh("pyr", matTex(roof, "rooftile", { repeat: [Math.round((w + d) / 2.2), Math.max(2, Math.round(o.pitched))] }), w + 0.7, o.pitched, d + 0.7, x, h + 0.16 + o.pitched / 2, z);
      } else {
        E.box(w + 0.3, 0.3, d + 0.3, x, h, z, roof, { s: true, tex: "noise" });
      }
    }
    if (o.nowin) return;
    var fl = o.floor || 3, step = o.step || 2.6;
    for (var yy = 1.3; yy + 1.2 < h; yy += fl) {
      for (var xx = x - w / 2 + step / 2 + 0.4; xx < x + w / 2 - 0.6; xx += step) {
        W.wins.push({ p: [xx, yy + 0.7, z + d / 2 + 0.03], s: [1.15, 1.35, 0.08], n: [0, 0, 1] });
        W.wins.push({ p: [xx, yy + 0.7, z - d / 2 - 0.03], s: [1.15, 1.35, 0.08], n: [0, 0, -1] });
      }
      for (var zz = z - d / 2 + step / 2 + 0.4; zz < z + d / 2 - 0.6; zz += step) {
        W.wins.push({ p: [x + w / 2 + 0.03, yy + 0.7, zz], s: [0.08, 1.35, 1.15], n: [1, 0, 0] });
        W.wins.push({ p: [x - w / 2 - 0.03, yy + 0.7, zz], s: [0.08, 1.35, 1.15], n: [-1, 0, 0] });
      }
    }
  };
  function inst(g, list, m, noShadow) {
    if (!list.length) return null;
    var im = new THREE.InstancedMesh(typeof g === "string" ? geo(g) : g, m || mat(0xffffff), list.length);
    var o = new THREE.Object3D(), col = new THREE.Color();
    list.forEach(function (it, i) {
      o.position.set(it.p[0], it.p[1], it.p[2]);
      o.scale.set(it.s[0], it.s[1], it.s[2]);
      if (it.r) o.rotation.set(it.r[0], it.r[1], it.r[2]); else o.rotation.set(0, 0, 0);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      col.setHex(it.c); im.setColorAt(i, col);
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = !noShadow; im.receiveShadow = true; im.frustumCulled = false;
    W.root.add(im); W.disp.push(im);
    return im;
  }
  function vary(hex, amt, rnd) { var c = new THREE.Color(hex); c.offsetHSL((rnd() - 0.5) * 0.04, (rnd() - 0.5) * 0.1, (rnd() - 0.5) * amt); return c.getHex(); }
  function grassTuft() {
    if (GEO.tuft) return GEO.tuft;
    var pos = [], col = [], R = seeded(99), base = [0.16, 0.3, 0.1], tip = [0.62, 0.78, 0.36];
    for (var b = 0; b < 6; b++) {
      var a = R() * Math.PI * 2, h = 0.22 + R() * 0.2, lean = 0.06 + R() * 0.08, w = 0.025 + R() * 0.015;
      var ca = Math.cos(a), sa = Math.sin(a), ox = (R() - 0.5) * 0.12, oz = (R() - 0.5) * 0.12;
      pos.push(ox - sa * w, 0, oz + ca * w, ox + sa * w, 0, oz - ca * w, ox + ca * lean, h, oz + sa * lean);
      col.push(base[0], base[1], base[2], base[0], base[1], base[2], tip[0], tip[1], tip[2]);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    GEO.tuft = g; return g;
  }
  function grassBlocked(x, z) {
    var i, r, c;
    for (i = 0; i < W.noGrass.length; i++) { r = W.noGrass[i]; if (x > r[0] - 0.15 && x < r[2] + 0.15 && z > r[1] - 0.15 && z < r[3] + 0.15) return true; }
    for (i = 0; i < W.cols.length; i++) {
      c = W.cols[i];
      if (c.on && !c.mov && c.y0 <= 0.25 && c.y1 > 0.15 && c.y1 < 40 && x > c.x0 - 0.12 && x < c.x1 + 0.12 && z > c.z0 - 0.12 && z < c.z1 + 0.12) return true;
    }
    return false;
  }
  E.finalize = function () {
    var R = seeded(1234), tr = [], blob = [], cone = [], frond = [], branch = [];
    W.trees.forEach(function (t) {
      var s = t.s, x = t.x, y = t.y, z = t.z;
      if (t.k === "pine") {
        tr.push({ p: [x, y + 1.0 * s, z], s: [0.36 * s, 2.0 * s, 0.36 * s], c: 0x7a5a40 });
        [[2.0, 3.0, 2.9], [3.1, 2.5, 2.3], [4.1, 2.0, 1.6]].forEach(function (k) {
          cone.push({ p: [x, y + k[0] * s, z], s: [k[1] * s, k[2] * s, k[1] * s], r: [0, R() * 6, 0], c: vary(t.c || 0x3b6f3f, 0.1, R) });
        });
      } else if (t.k === "palm") {
        var lean = (R() - 0.5) * 0.3;
        for (var sgi = 0; sgi < 4; sgi++) tr.push({ p: [x + lean * sgi * 0.35 * s, y + (0.55 + sgi * 1.1) * s, z], s: [(0.3 - sgi * 0.03) * s, 1.15 * s, (0.3 - sgi * 0.03) * s], r: [0, 0, -lean * 0.3], c: sgi % 2 ? 0x8f6c47 : 0x9a7650 });
        var topX = x + lean * 1.4 * s;
        for (var a = 0; a < 7; a++) {
          var ang = a / 7 * Math.PI * 2 + R();
          frond.push({ p: [topX + Math.cos(ang) * 1.1 * s, y + 4.3 * s, z + Math.sin(ang) * 1.1 * s], s: [2.5 * s, 0.06 * s, 0.55 * s], r: [0, -ang, -0.42 - R() * 0.2], c: vary(t.c || 0x5c9e43, 0.12, R) });
        }
        blob.push({ p: [topX, y + 4.45 * s, z], s: [0.6 * s, 0.45 * s, 0.6 * s], c: 0x7a5a33 });
      } else {
        tr.push({ p: [x, y + 1.15 * s, z], s: [0.42 * s, 2.3 * s, 0.42 * s], r: [0, R() * 6, 0], c: 0x8a6446 });
        for (var bi = 0; bi < 2; bi++) {
          var ba = R() * Math.PI * 2;
          branch.push({ p: [x + Math.cos(ba) * 0.35 * s, y + 2.4 * s, z + Math.sin(ba) * 0.35 * s], s: [0.12 * s, 1.1 * s, 0.12 * s], r: [Math.sin(ba) * 0.7, 0, -Math.cos(ba) * 0.7], c: 0x8a6446 });
        }
        var gc = t.c || 0x55993f;
        blob.push({ p: [x, y + 3.3 * s, z], s: [2.6 * s, 2.2 * s, 2.6 * s], r: [0, R() * 6, 0], c: vary(gc, 0.1, R) });
        for (var k = 0; k < 5; k++) {
          var ka = k / 5 * Math.PI * 2 + R() * 0.6, kr = (0.85 + R() * 0.35) * s;
          blob.push({ p: [x + Math.cos(ka) * kr, y + (2.75 + R() * 0.8) * s, z + Math.sin(ka) * kr], s: [(1.5 + R() * 0.6) * s, (1.3 + R() * 0.5) * s, (1.5 + R() * 0.6) * s], r: [0, R() * 6, 0], c: vary(gc, 0.14, R) });
        }
        blob.push({ p: [x + (R() - 0.5) * 0.5 * s, y + 4.2 * s, z + (R() - 0.5) * 0.5 * s], s: [1.6 * s, 1.3 * s, 1.6 * s], r: [0, R() * 6, 0], c: vary(gc, 0.12, R) });
      }
    });
    var bark = matTex(0xffffff, "bark", { roughness: 1 });
    var leafM = matTex(0xffffff, "leaves", { roughness: 0.95, repeat: [2, 2] });
    inst("trunk", tr, bark); inst("trunk", branch, bark); inst("blob", blob, leafM); inst("pinecone", cone, leafM); inst("box", frond, leafM);
    /* Windows with frames and sills */
    var glass = [], frames = [], sills = [], wc = W.winColor;
    W.wins.forEach(function (w) {
      var n = w.n || (w.s[2] < w.s[0] ? [0, 0, 1] : [1, 0, 0]), zf = Math.abs(n[2]) > 0.5;
      glass.push({ p: w.p, s: w.s, c: wc });
      frames.push({ p: [w.p[0] - n[0] * 0.015, w.p[1], w.p[2] - n[2] * 0.015], s: zf ? [w.s[0] + 0.16, w.s[1] + 0.16, 0.06] : [0.06, w.s[1] + 0.16, w.s[2] + 0.16], c: 0xeeeeea });
      sills.push({ p: [w.p[0] + n[0] * 0.07, w.p[1] - w.s[1] / 2 - 0.1, w.p[2] + n[2] * 0.07], s: zf ? [w.s[0] + 0.3, 0.07, 0.2] : [0.2, 0.07, w.s[2] + 0.3], c: 0xd9d6cf });
    });
    var glassM = HI() ? new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, metalness: 0.45 }) : mat(0xffffff);
    if (HI()) W.disp.push(glassM);
    inst("box", frames, mat(0xffffff), true); inst("box", glass, glassM, true); inst("box", sills, mat(0xffffff), true);
    /* Grass tufts */
    var tufts = [], RG = seeded(77), dens = HI() ? 1 : 0.35;
    W.grassAreas.forEach(function (a) {
      var n = Math.round(a[4] * dens), tries = 0;
      while (n > 0 && tries < a[4] * 4) {
        tries++;
        var x = a[0] + RG() * (a[2] - a[0]), z = a[1] + RG() * (a[3] - a[1]);
        if (grassBlocked(x, z)) continue;
        var sc = 0.75 + RG() * 0.7;
        tufts.push({ p: [x, 0, z], s: [sc, sc * (0.8 + RG() * 0.5), sc], r: [0, RG() * 6.28, 0], c: vary(0xd8e8c0, 0.18, RG) });
        n--;
      }
    });
    if (tufts.length) {
      var tm = HI() ? new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1 })
        : new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
      W.disp.push(tm);
      inst(grassTuft(), tufts, tm, true);
    }
  };

  /* Moving platform with an optional rest time at both ends. */
  E.mover = function (w, h, d, c, a, b, period, o) {
    o = o || {};
    var me = E.box(w, h, d, a[0], a[1], a[2], c, { tex: "noise" });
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

  /* ---------- Text labels and screens ---------- */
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
    var tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    var sm = new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, fog: false, toneMapped: false });
    var sp = new THREE.Sprite(sm);
    var k = (o.size || 1) * 0.0105;
    sp.scale.set(cv.width * k, cv.height * k, 1);
    sp.center.set(0.5, 0);
    sp.position.set(x, y, z);
    sp.renderOrder = 4;
    add(sp, o.parent); W.disp.push(tx, sm);
    return sp;
  };
  E.unlabel = function (sp) { if (sp && sp.parent) sp.parent.remove(sp); };
  E.screen = function (w, h, x, y, z, ry, draw, o) {
    o = o || {};
    var cv = document.createElement("canvas"); cv.width = o.pw || 512; cv.height = Math.round(cv.width * h / w);
    draw(cv.getContext("2d"), cv.width, cv.height);
    var tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    var m = new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide, toneMapped: false });
    var me = new THREE.Mesh(geo("plane"), m);
    me.scale.set(w, h, 1); me.position.set(x, y, z); me.rotation.y = ry || 0;
    add(me, o.parent); W.disp.push(tx, m);
    return me;
  };

  /* ---------- Particles ---------- */
  var DOT = null;
  function dotTex() {
    if (DOT) return DOT;
    DOT = gradTex([[0, "rgba(255,255,255,1)"], [0.45, "rgba(255,255,255,0.65)"], [1, "rgba(255,255,255,0)"]], 64);
    DOT.colorSpace = THREE.NoColorSpace || "";
    return DOT;
  }
  /* o: n, x,y,z, sx,sy,sz (spawn half sizes), vx,vy,vz, vr (random speed), life, size, color, opacity, g, add, follow */
  E.emitter = function (o) {
    var n = HI() ? o.n : Math.max(4, Math.ceil(o.n * 0.45));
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
  /* Dust puffs at footsteps and landings. */
  E.dust = function (x, y, z, k, col) {
    if (!W) return;
    if (!W.dust) {
      var N = 48, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), age = new Float32Array(N).fill(9), life = new Float32Array(N);
      for (var i = 0; i < N; i++) pos[i * 3 + 1] = -999;
      var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      var m = new THREE.PointsMaterial({ size: 0.38, map: dotTex(), color: 0xcfc6b4, transparent: true, opacity: 0.45, depthWrite: false });
      var pts = new THREE.Points(g, m); pts.frustumCulled = false; add(pts); W.disp.push(g, m);
      var next = 0;
      W.dust = { put: function (x, y, z, k, c) {
        if (c != null) m.color.setHex(c);
        for (var j = 0; j < k; j++) {
          var i = next; next = (next + 1) % N;
          pos[i * 3] = x + (Math.random() - 0.5) * 0.25; pos[i * 3 + 1] = y + 0.05; pos[i * 3 + 2] = z + (Math.random() - 0.5) * 0.25;
          var a = Math.random() * 6.28, s = 0.5 + Math.random() * 0.8;
          vel[i * 3] = Math.cos(a) * s; vel[i * 3 + 1] = 0.35 + Math.random() * 0.4; vel[i * 3 + 2] = Math.sin(a) * s;
          age[i] = 0; life[i] = 0.45 + Math.random() * 0.35;
        }
      } };
      W.anim.push(function (dt) {
        for (var i = 0; i < N; i++) {
          if (age[i] >= life[i]) { pos[i * 3 + 1] = -999; continue; }
          age[i] += dt;
          var damp = Math.exp(-4 * dt);
          vel[i * 3] *= damp; vel[i * 3 + 2] *= damp; vel[i * 3 + 1] -= 0.6 * dt;
          pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        }
        g.attributes.position.needsUpdate = true;
      });
    }
    W.dust.put(x, y, z, k || 4, col);
  };

  /* ---------- Clouds and birds ---------- */
  var CLOUD = null;
  function cloudTex() {
    if (CLOUD) return CLOUD;
    var c = document.createElement("canvas"); c.width = 256; c.height = 128;
    var x = c.getContext("2d"), R = seeded(5);
    for (var i = 0; i < 26; i++) {
      var px = 40 + R() * 176, py = 50 + R() * 40 - Math.abs(px - 128) * 0.12, r = 18 + R() * 30;
      var g = x.createRadialGradient(px, py, 0, px, py, r);
      var v = Math.round(235 + R() * 20);
      g.addColorStop(0, "rgba(" + v + "," + v + "," + (v + 2 > 255 ? 255 : v + 2) + ",0.55)"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 6.28); x.fill();
    }
    CLOUD = new THREE.CanvasTexture(c); CLOUD.colorSpace = THREE.SRGBColorSpace; return CLOUD;
  }
  E.cloud = function (x, y, z, s) {
    var m = new THREE.SpriteMaterial({ map: cloudTex(), transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0.92 });
    W.disp.push(m);
    var sp = new THREE.Sprite(m); sp.scale.set(s * 15, s * 6.5, 1); sp.position.set(x * 3.4, y * 1.05 + 10, z * 3.4); sp.renderOrder = -8;
    add(sp);
    var v = 0.8 + Math.random() * 0.8;
    W.anim.push(function (dt) { sp.position.x += dt * v; if (sp.position.x > 460) sp.position.x = -460; });
    return sp;
  };
  E.birds = function (n, cx, cz, r, h) {
    for (var i = 0; i < n; i++) {
      (function (i) {
        var g = new THREE.Group(); add(g);
        var bm = mat(0x2f3338);
        var body = new THREE.Mesh(geo("sph"), bm); body.scale.set(0.12, 0.1, 0.34); g.add(body);
        var wings = [-1, 1].map(function (sd) {
          var p = new THREE.Group(); p.position.x = sd * 0.05; g.add(p);
          var w = new THREE.Mesh(geo("box"), bm); w.scale.set(0.42, 0.015, 0.16); w.position.x = sd * 0.21; p.add(w);
          return p;
        });
        var a = i / n * Math.PI * 2, rr2 = r * (0.7 + Math.random() * 0.5), hh = h + Math.random() * 4, sp = (0.16 + Math.random() * 0.06) * (i % 2 ? 1 : -1), ph = Math.random() * 6;
        W.anim.push(function (dt) {
          a += sp * dt; ph += dt;
          var x = cx + Math.cos(a) * rr2, z = cz + Math.sin(a) * rr2;
          g.position.set(x, hh + Math.sin(ph * 0.7) * 0.8, z);
          g.rotation.y = Math.atan2(-Math.sin(a) * sp, Math.cos(a) * sp);
          var f = Math.sin(ph * (Math.sin(ph * 0.25) > 0.3 ? 2 : 11)) * 0.7;
          wings[0].rotation.z = f; wings[1].rotation.z = -f;
        });
      })(i);
    }
  };

  /* ---------- Characters: a jointed humanoid rig with procedural motion ---------- */
  var CAPS = {};
  function capsule(r, len) { var k = r + "_" + len + (HI() ? "h" : "l"); if (!CAPS[k]) CAPS[k] = HI() ? new THREE.CapsuleGeometry(r, len, 5, 12) : new THREE.CapsuleGeometry(r, len, 3, 8); return CAPS[k]; }
  function ball() { if (!GEO.ballH) { GEO.ballH = new THREE.SphereGeometry(0.5, 18, 12); GEO.ballL = new THREE.SphereGeometry(0.5, 10, 7); } return HI() ? GEO.ballH : GEO.ballL; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function damp(a, b, k, dt) { return a + (b - a) * (1 - Math.exp(-k * dt)); }
  function lerpAngle(a, b, k) { var d = ((b - a + Math.PI) % (Math.PI * 2)); if (d < 0) d += Math.PI * 2; return a + (d - Math.PI) * k; }
  E.lerpAngle = lerpAngle;
  function rig(c) {
    var m = {
      skin: mat(c.skin || 0xe0ac86, { roughness: 0.7 }), shirt: mat(c.shirt, { roughness: 0.93 }), pants: mat(c.pants || 0x2f4673, { roughness: 0.95 }),
      shoe: mat(c.shoe || 0x2b2b2b, { roughness: 0.75 }), sole: mat(0xf2f2f0, { roughness: 0.9 }), hair: mat(c.hair || 0x3a2a1f, { roughness: 0.65 }),
      dark: mat(0x1a1d22, { roughness: 0.3 }), white: mat(0xf5f5f2, { roughness: 0.4 }), lip: mat(0xa5564b, { roughness: 0.6 })
    };
    function mk(g, mt, parent, x, y, z, sx, sy, sz) {
      var me = new THREE.Mesh(g, mt); me.position.set(x || 0, y || 0, z || 0);
      if (sx != null) me.scale.set(sx, sy, sz);
      me.castShadow = true; me.receiveShadow = true; parent.add(me); return me;
    }
    function joint(parent, x, y, z) { var g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
    var root = new THREE.Group();
    var hips = joint(root, 0, 0.95, 0);
    mk(ball(), m.pants, hips, 0, -0.01, 0, 0.35, 0.22, 0.23);
    var legs = [-1, 1].map(function (sd) {
      var hip = joint(hips, sd * 0.1, -0.03, 0);
      mk(capsule(0.08, 0.33), m.pants, hip, 0, -0.21, 0);
      var knee = joint(hip, 0, -0.42, 0);
      mk(capsule(0.063, 0.31), m.pants, knee, 0, -0.2, 0);
      var ankle = joint(knee, 0, -0.42, 0);
      var shoe = mk(capsule(0.05, 0.16), m.shoe, ankle, 0, -0.034, 0.045); shoe.rotation.x = Math.PI / 2; shoe.scale.set(1.15, 1, 0.82);
      mk(geo("box"), m.sole, ankle, 0, -0.07, 0.045, 0.11, 0.022, 0.255);
      return { hip: hip, knee: knee, ankle: ankle, side: sd, prevC: 0 };
    });
    var spine = joint(hips, 0, 0.05, 0);
    mk(ball(), m.shirt, spine, 0, 0.13, 0, 0.33, 0.3, 0.215);
    var chest = joint(spine, 0, 0.24, 0);
    mk(ball(), m.shirt, chest, 0, 0.08, 0, 0.41, 0.35, 0.245);
    if (c.vest) {
      mk(ball(), mat(c.vest, { roughness: 0.6 }), chest, 0, 0.06, 0, 0.405, 0.31, 0.25);
      mk(geo("box"), mat(0xe9edf0, { roughness: 0.35, metalness: 0.4 }), chest, 0, 0.0, 0.122, 0.3, 0.025, 0.01);
    }
    var neck = joint(chest, 0, 0.27, 0);
    mk(capsule(0.045, 0.05), m.skin, neck, 0, 0.03, 0);
    var head = joint(neck, 0, 0.12, 0.01);
    mk(ball(), m.skin, head, 0, 0, 0, 0.2, 0.235, 0.215);
    var fine = HI();
    [-1, 1].forEach(function (sd) {
      if (fine) mk(ball(), m.white, head, sd * 0.037, 0.014, 0.093, 0.03, 0.022, 0.012);
      mk(ball(), m.dark, head, sd * 0.037, 0.014, 0.099, 0.017, 0.02, 0.008);
      if (fine) { mk(geo("box"), m.hair, head, sd * 0.04, 0.046, 0.098, 0.036, 0.008, 0.01).rotation.z = -sd * 0.12; mk(ball(), m.skin, head, sd * 0.101, 0, -0.005, 0.024, 0.05, 0.034); }
    });
    if (fine) { mk(ball(), m.skin, head, 0, -0.008, 0.106, 0.026, 0.038, 0.03); mk(geo("box"), m.lip, head, 0, -0.052, 0.097, 0.038, 0.009, 0.01); }
    mk(ball(), m.hair, head, 0, 0.036, -0.014, 0.216, 0.2, 0.226);
    var fringe = mk(geo("box"), m.hair, head, 0, 0.078, 0.07, 0.17, 0.04, 0.06); fringe.rotation.x = -0.35;
    if (c.long) { mk(capsule(0.085, 0.13), m.hair, head, 0, -0.09, -0.07, 1.25, 1, 0.65); }
    if (c.bun) mk(ball(), m.hair, head, 0, 0.09, -0.1, 0.09, 0.09, 0.09);
    if (c.hat) { mk(ball(), mat(c.hat, { roughness: 0.45 }), head, 0, 0.06, 0, 0.235, 0.17, 0.25); mk(geo("box"), mat(c.hat, { roughness: 0.45 }), head, 0, 0.035, 0.12, 0.2, 0.015, 0.09); }
    var arms = [-1, 1].map(function (sd) {
      var sh = joint(chest, sd * 0.205, 0.18, 0);
      mk(ball(), m.shirt, sh, 0, 0, 0, 0.135, 0.13, 0.135);
      mk(capsule(0.054, 0.21), m.shirt, sh, 0, -0.14, 0);
      var el = joint(sh, 0, -0.29, 0);
      mk(capsule(0.045, 0.18), c.sleeve === "short" ? m.skin : m.shirt, el, 0, -0.12, 0);
      var wr = joint(el, 0, -0.26, 0);
      mk(ball(), m.skin, wr, 0, -0.045, 0.005, 0.082, 0.106, 0.05);
      return { sh: sh, el: el, wr: wr, side: sd };
    });
    if (c.board) {
      var bd = mk(geo("box"), mat(0x8a6a44), arms[0].wr, 0, -0.07, 0.06, 0.2, 0.27, 0.012); bd.rotation.x = -0.25;
      mk(geo("box"), m.white, arms[0].wr, 0, -0.08, 0.068, 0.17, 0.22, 0.004).rotation.x = -0.25;
    }
    var R = { root: root, hips: hips, spine: spine, chest: chest, neck: neck, head: head, legs: legs, arms: arms,
      ph: Math.random() * 6, t: Math.random() * 10, mw: 0, rw: 0, aw: 0, land: 0, actW: 0, carW: 0, talkW: 0, waveW: 0 };
    return R;
  }
  /* st: speed, ground (bool), air (bool), vy, turn, carry, action, talk, wave, look, step (callback) */
  function animRig(R, st, dt) {
    R.t += dt;
    var sp = st.speed || 0;
    R.mw = damp(R.mw, Math.min(1, sp / 1.1), 9, dt);
    R.rw = damp(R.rw, Math.max(0, Math.min(1, (sp - 2.0) / 2.6)), 5, dt);
    R.aw = damp(R.aw, st.air ? 1 : 0, st.air ? 12 : 20, dt);
    R.actW = damp(R.actW, st.action ? 1 : 0, 8, dt);
    R.carW = damp(R.carW, st.carry ? 1 : 0, 8, dt);
    R.talkW = damp(R.talkW, st.talk ? 1 : 0, 5, dt);
    R.waveW = damp(R.waveW, st.wave ? 1 : 0, 7, dt);
    if (R.land > 0) R.land = Math.max(0, R.land - dt);
    var r = R.rw, m = R.mw * (1 - R.aw), aw = R.aw, lw = R.land / 0.24, br = Math.sin(R.t * 1.8);
    var cyc = lerp(1.5, 3.6, r);
    if (!st.air) R.ph += sp / cyc * 2 * Math.PI * dt;
    var up = Math.max(0, Math.min(1, ((st.vy || 0) + 2) / 7)), drops = [];
    R.legs.forEach(function (L, i) {
      var p = R.ph + (i ? Math.PI : 0), s = Math.sin(p), c = Math.cos(p);
      var th = -(0.38 + 0.36 * r) * s - 0.12 * r;
      var sw = Math.max(0, Math.cos(p - 0.3)), stn = Math.max(0, -c);
      var kn = 0.06 + 0.22 * r + sw * sw * (0.72 + 1.05 * r) + stn * Math.max(0, s) * 0.18;
      var foot = stn > 0 ? (0.55 * Math.max(0, -s) - 0.15 * Math.max(0, s)) * Math.min(1, stn * 3) : -0.18 * sw;
      var an = foot - (th + kn);
      th = lerp(0.02, th, m); kn = lerp(0.07, kn, m); an = lerp(-0.09, an, m);
      var thA = i ? lerp(-0.25, -0.12, up) : lerp(-0.4, -1.05, up), knA = i ? lerp(0.4, 0.7, up) : lerp(0.5, 1.4, up);
      th = lerp(th, thA, aw); kn = lerp(kn, knA, aw); an = lerp(an, -0.3, aw);
      th += -0.55 * lw; kn += 1.05 * lw; an += -0.5 * lw;
      th = lerp(th, -1.15, R.actW); kn = lerp(kn, 2.1, R.actW); an = lerp(an, -0.95, R.actW);
      L.hip.rotation.x = th; L.knee.rotation.x = kn; L.ankle.rotation.x = an;
      L.hip.rotation.z = L.side * (0.025 + 0.05 * aw);
      drops.push(0.42 * Math.cos(th) + 0.42 * Math.cos(th + kn));
      if (st.step && m > 0.5 && !st.air && L.prevC > 0 && c <= 0) st.step(L.side, r);
      L.prevC = c;
    });
    var groundH = Math.max(drops[0], drops[1]) + 0.11;
    R.hips.position.y = lerp(Math.min(0.95, groundH), 0.95, aw);
    R.hips.position.x = Math.sin(R.t * 0.55) * 0.014 * (1 - m) * (1 - R.actW);
    R.hips.rotation.y = 0.09 * Math.sin(R.ph) * m;
    R.hips.rotation.z = Math.max(-0.2, Math.min(0.2, -(st.turn || 0) * 0.045 * Math.min(1, sp / 4))) + 0.03 * Math.cos(R.ph) * m * (1 - r);
    R.spine.rotation.x = lerp(0.02 + br * 0.01, 0.05 + 0.17 * r, m) + 0.06 * aw + 0.22 * lw + 0.42 * R.actW + 0.12 * R.carW * (1 - R.actW);
    R.spine.rotation.y = -0.13 * Math.sin(R.ph) * m;
    R.chest.rotation.x = br * 0.015 * (1 - m);
    R.neck.rotation.x = -R.spine.rotation.x * 0.6 + 0.1 * R.actW + 0.03 * Math.sin(R.t * 2.6) * R.talkW;
    R.neck.rotation.y = damp(R.neck.rotation.y, (st.look || 0) - R.spine.rotation.y * 0.6, 6, dt);
    R.arms.forEach(function (A) {
      var p = R.ph + (A.side < 0 ? 0 : Math.PI), s = Math.sin(p);
      var shX = lerp(0.04 + br * 0.012, (0.3 + 0.45 * r) * s, m);
      var elX = lerp(-0.16, -(0.25 + 1.2 * r) - 0.1 * Math.max(0, -s), m);
      var shZ = A.side * lerp(0.08, 0.11 + 0.08 * r, m);
      shX = lerp(shX, lerp(-0.25, -0.75, up) * (A.side < 0 ? 1 : 0.65), aw); shZ = lerp(shZ, A.side * lerp(0.65, 0.3, up), aw); elX = lerp(elX, -0.75, aw);
      shX += -0.3 * lw;
      shX = lerp(shX, -0.95, R.actW); elX = lerp(elX, -0.85, R.actW); shZ = lerp(shZ, A.side * 0.15, R.actW);
      shX = lerp(shX, -0.62, R.carW); elX = lerp(elX, -1.25, R.carW); shZ = lerp(shZ, -A.side * 0.2, R.carW);
      if (R.talkW > 0.01) { var gk = A.side > 0 ? 1 : 0.45; shX = lerp(shX, -0.5 + 0.22 * Math.sin(R.t * 2.2 + A.side), R.talkW * gk); elX = lerp(elX, -1.05 + 0.32 * Math.sin(R.t * 3.1 + A.side), R.talkW * gk); }
      if (R.waveW > 0.01 && A.side > 0) { shX = lerp(shX, -2.7, R.waveW); shZ = lerp(shZ, 0.3, R.waveW); elX = lerp(elX, -0.45 + 0.35 * Math.sin(R.t * 12), R.waveW); }
      A.sh.rotation.set(shX, 0, shZ); A.el.rotation.x = elX;
    });
  }
  E.rig = rig; E.animRig = animRig;
  E.person = function (o) {
    var R = rig(o);
    R.root.position.set(o.x, o.y || 0, o.z); R.root.rotation.y = o.yaw || 0;
    add(R.root);
    var npc = { R: R, g: R.root, to: null, speed: o.speed || 2.0, cb: null, wave: 0, key: o.key || null, yieldTo: !!o.yieldTo, cur: 0 };
    W.people.push(npc);
    npc.col = E.col(0, 0, 0, 0, 0, 0);
    function syncCol() {
      var p = R.root.position; npc.col.x0 = p.x - 0.28; npc.col.x1 = p.x + 0.28; npc.col.z0 = p.z - 0.28; npc.col.z1 = p.z + 0.28; npc.col.y0 = p.y; npc.col.y1 = p.y + 1.72;
    }
    syncCol();
    npc.walkTo = function (x, z, cb) { npc.to = { x: x, z: z }; npc.cb = cb || null; npc.col.on = false; };
    npc.place = function (x, y, z) { npc.to = null; R.root.position.set(x, y, z); syncCol(); npc.col.on = !E.playerHits(npc.col); };
    W.anim.push(function (dt) {
      var p = R.root.position, sp = 0, look = 0;
      var px = P.pos.x - p.x, pz = P.pos.z - p.z, d2 = px * px + pz * pz;
      if (npc.to) {
        var dx = npc.to.x - p.x, dz = npc.to.z - p.z, dd = Math.hypot(dx, dz);
        var blocked = npc.yieldTo && d2 < 2.6 && (px * dx + pz * dz) > 0.2 * dd * Math.sqrt(d2);
        if (dd < 0.1) {
          npc.to = null; syncCol(); npc.col.on = !npc.yieldTo && !E.playerHits(npc.col);
          if (npc.cb) { var cb = npc.cb; npc.cb = null; cb(); }
        } else if (!blocked) {
          var st = Math.min(dd, npc.speed * dt); p.x += dx / dd * st; p.z += dz / dd * st; sp = npc.speed;
          R.root.rotation.y = lerpAngle(R.root.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 7));
          syncCol();
        } else { syncCol(); }
        if (npc.yieldTo) npc.col.on = !E.playerHits(npc.col);
      } else {
        if (!npc.col.on && !npc.yieldTo && !E.playerHits(npc.col)) npc.col.on = true;
        if (d2 < 64 && Math.abs(P.pos.y - p.y) < 3) {
          var want = Math.atan2(px, pz), rel = ((want - R.root.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          if (Math.abs(rel) > 0.9) R.root.rotation.y = lerpAngle(R.root.rotation.y, want, Math.min(1, dt * 2.5));
          look = Math.max(-0.9, Math.min(0.9, rel));
        }
      }
      if (npc.wave > 0) npc.wave -= dt;
      var talking = !!(npc.key && NQ.U && NQ.U.dlgWho && NQ.U.dlgWho() === npc.key);
      animRig(R, { speed: sp, ground: true, air: false, vy: 0, turn: 0, talk: talking, wave: npc.wave > 0, look: look }, dt);
    });
    return npc;
  };
  /* A student who walks a loop of waypoints and steps aside for the player. */
  E.walker = function (path, o) {
    o.yieldTo = true; o.x = path[0][0]; o.z = path[0][1]; o.speed = o.speed || 1.45;
    var npc = E.person(o), i = 0;
    function next() { i = (i + 1) % path.length; npc.walkTo(path[i][0], path[i][1], next); }
    next();
    return npc;
  };
  E.robot = function (x, y, z, yaw) {
    var g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw || 0; add(g);
    function part(gn, c, sx, sy, sz, px, py, pz, o) { var me = new THREE.Mesh(geo(gn), mat(c, o)); me.scale.set(sx, sy, sz); me.position.set(px, py, pz); me.castShadow = true; g.add(me); return me; }
    part("cyl", 0x56606c, 0.8, 0.25, 0.8, 0, 0.12, 0, { roughness: 0.5, metalness: 0.5 });
    part("box", 0xd6dde5, 0.72, 0.8, 0.5, 0, 0.75, 0, { roughness: 0.35, metalness: 0.3 });
    part("box", 0x1f5f8b, 0.4, 0.22, 0.04, 0, 0.8, 0.26, { roughness: 0.3 });
    var head = new THREE.Group(); head.position.set(0, 1.42, 0); g.add(head);
    var hb = new THREE.Mesh(geo("box"), mat(0xe9eef3, { roughness: 0.3, metalness: 0.3 })); hb.scale.set(0.66, 0.48, 0.48); hb.castShadow = true; head.add(hb);
    var cv = document.createElement("canvas"); cv.width = 128; cv.height = 80;
    var cx = cv.getContext("2d"); cx.fillStyle = "#10263a"; cx.fillRect(0, 0, 128, 80);
    cx.fillStyle = "#6fe7ff"; cx.fillRect(30, 26, 18, 18); cx.fillRect(80, 26, 18, 18); cx.fillRect(44, 56, 40, 6);
    var tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    var fm = new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }); W.disp.push(tx, fm);
    var face = new THREE.Mesh(geo("plane"), fm); face.scale.set(0.54, 0.34, 1); face.position.z = 0.245; head.add(face);
    var ant = new THREE.Mesh(geo("cyl"), mat(0x9aa6b2)); ant.scale.set(0.03, 0.3, 0.03); ant.position.y = 0.38; head.add(ant);
    var bulb = new THREE.Mesh(geo("sph"), new THREE.MeshBasicMaterial({ color: 0xffc94a, toneMapped: false })); bulb.scale.setScalar(0.1); bulb.position.y = 0.56; head.add(bulb);
    W.disp.push(bulb.material);
    var arms = [part("box", 0xb9c3cd, 0.12, 0.5, 0.12, -0.45, 0.8, 0, { roughness: 0.4, metalness: 0.4 }), part("box", 0xb9c3cd, 0.12, 0.5, 0.12, 0.45, 0.8, 0, { roughness: 0.4, metalness: 0.4 })];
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

  /* ---------- Lost creatures: small animated animals ---------- */
  E.critter = function (kind, x, y, z, yaw) {
    var g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw || 0; add(g);
    var body = new THREE.Group(); g.add(body);
    var A = { t: Math.random() * 6, wings: [], seg: [], glow: 1.3, gy: 0.3, fly: false, vanish: false, hang: false, static: false };
    function part(gn, c, sx, sy, sz, px, py, pz, parent, o) {
      var me = new THREE.Mesh(typeof gn === "string" ? geo(gn) : gn, typeof c === "number" ? mat(c, o) : c);
      me.scale.set(sx, sy, sz); me.position.set(px, py, pz); me.castShadow = true; me.receiveShadow = true;
      (parent || body).add(me); return me;
    }
    function pivot(px, py, pz, parent) { var p = new THREE.Group(); p.position.set(px, py, pz); (parent || body).add(p); return p; }
    function eyes(parent, dx, py, pz, r) { [-1, 1].forEach(function (sd) { part("sph", 0x111111, r, r, r, sd * dx, py, pz, parent, { roughness: 0.2 }); }); }
    function wingPair(px, py, pz, w, h, d, c, off) {
      [-1, 1].forEach(function (sd) {
        var pv = pivot(sd * px, py, pz); pv.userData.sd = sd;
        part("box", c, w, h, d, sd * (off || 0), 0, 0, pv); A.wings.push(pv);
      });
    }
    var memb = null;
    function membrane() {
      if (!memb) { memb = new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }); W.disp.push(memb); }
      return memb;
    }
    function clearWings(pv, w, l, off) {
      var me = new THREE.Mesh(geo("plane"), membrane()); me.scale.set(w, l, 1); me.rotation.x = -Math.PI / 2; me.position.x = off; pv.add(me); return me;
    }
    var hd;
    switch (kind) {
      case "hedgehog":
        part("blob", 0x5d4a39, 0.52, 0.34, 0.62, 0, 0.21, -0.04, null, { roughness: 1 });
        part("sph", 0xb8946f, 0.36, 0.2, 0.44, 0, 0.12, 0.04);
        hd = pivot(0, 0.15, 0.22); A.head = hd;
        part("cone", 0xc9a27e, 0.17, 0.26, 0.17, 0, 0, 0.1, hd).rotation.x = Math.PI / 2;
        part("sph", 0x111111, 0.05, 0.045, 0.05, 0, 0, 0.235, hd);
        eyes(hd, 0.065, 0.05, 0.07, 0.04);
        [-1, 1].forEach(function (sd) { part("sph", 0x8d6e52, 0.05, 0.05, 0.03, sd * 0.09, 0.08, 0.0, hd); });
        [[-0.12, 0.15], [0.12, 0.15], [-0.12, -0.15], [0.12, -0.15]].forEach(function (p) { part("sph", 0x3a2e24, 0.07, 0.04, 0.09, p[0], 0.02, p[1]); });
        A.glow = 1.3; A.gy = 0.25; break;
      case "bee":
        A.hover = pivot(0, 0.5, 0);
        part("sph", 0x2a2118, 0.12, 0.12, 0.12, 0, 0, 0.14, A.hover);
        part("sph", 0x6b4a1f, 0.16, 0.15, 0.16, 0, 0, 0.03, A.hover, { roughness: 1 });
        part("sph", 0xf2c12e, 0.17, 0.16, 0.25, 0, -0.01, -0.14, A.hover);
        [-0.1, -0.18].forEach(function (zz, i) { var r = part("cyl", 0x1d1a16, i ? 0.15 : 0.168, 0.03, i ? 0.14 : 0.158, 0, -0.01, zz, A.hover); r.rotation.x = Math.PI / 2; });
        eyes(A.hover, 0.045, 0.02, 0.18, 0.045);
        [-1, 1].forEach(function (sd) { var an = part("cyl", 0x1d1a16, 0.012, 0.12, 0.012, sd * 0.03, 0.08, 0.2, A.hover); an.rotation.x = 0.7; an.rotation.z = -sd * 0.3; });
        [-1, 1].forEach(function (sd) { var pv = pivot(sd * 0.04, 0.07, 0.04, A.hover); pv.userData.sd = sd; clearWings(pv, 0.24, 0.12, sd * 0.12); A.wings.push(pv); });
        A.fly = true; A.buzz = true; A.glow = 1.1; A.gy = 0.5; break;
      case "sparrow":
        part("sph", 0x8a6a4a, 0.2, 0.18, 0.28, 0, 0.14, 0);
        part("sph", 0xd9cdb8, 0.16, 0.13, 0.2, 0, 0.11, 0.03);
        hd = pivot(0, 0.25, 0.1); A.head = hd;
        part("sph", 0x8a6a4a, 0.14, 0.13, 0.14, 0, 0, 0, hd);
        part("sph", 0x7b7f86, 0.12, 0.06, 0.12, 0, 0.045, -0.01, hd);
        part("sph", 0x2a2522, 0.07, 0.06, 0.04, 0, -0.045, 0.055, hd);
        part("cone", 0x2b2b2b, 0.04, 0.07, 0.04, 0, -0.005, 0.09, hd).rotation.x = Math.PI / 2;
        eyes(hd, 0.05, 0.015, 0.05, 0.025);
        wingPair(0.085, 0.17, -0.01, 0.03, 0.1, 0.2, 0x6a4e33, 0.02);
        part("box", 0x5e452e, 0.08, 0.02, 0.15, 0, 0.17, -0.19).rotation.x = -0.35;
        [-1, 1].forEach(function (sd) { part("cyl", 0x9a7a5a, 0.015, 0.07, 0.015, sd * 0.04, 0.035, 0.02); });
        A.fly = true; A.peck = true; A.glow = 1.1; A.gy = 0.2; break;
      case "lichen":
        var br = part("cyl", 0x6e4a31, 0.17, 1.5, 0.17, 0, 0.09, 0, null, { roughness: 1 }); br.rotation.x = Math.PI / 2;
        var tw = part("cyl", 0x6e4a31, 0.07, 0.6, 0.07, 0.2, 0.1, 0.3, null, { roughness: 1 }); tw.rotation.z = 1.2; tw.rotation.y = 0.4;
        [[0.06, 0.15, 0.42, 0x9fb59a], [-0.05, 0.16, 0.1, 0xc5cf7a], [0.07, 0.14, -0.22, 0xa9bfa6], [0.0, 0.17, -0.5, 0xd6c86a], [-0.06, 0.13, -0.05, 0x8fa88f], [0.04, 0.16, 0.65, 0xb9c98a]].forEach(function (p) {
          part("blob", p[3], 0.15, 0.06, 0.18, p[0], p[1], p[2], null, { roughness: 1 });
        });
        A.static = true; A.glow = 1.6; A.gy = 0.2; break;
      case "swallow":
        part("sph", 0x1d2b4d, 0.13, 0.12, 0.3, 0, 0.12, 0, null, { roughness: 0.5 });
        part("sph", 0xf1eee6, 0.1, 0.09, 0.22, 0, 0.09, 0.03);
        hd = pivot(0, 0.19, 0.12); A.head = hd;
        part("sph", 0x1d2b4d, 0.11, 0.1, 0.11, 0, 0, 0, hd, { roughness: 0.5 });
        part("sph", 0xb5392b, 0.07, 0.06, 0.04, 0, -0.03, 0.045, hd);
        part("cone", 0x1a1a1a, 0.03, 0.05, 0.03, 0, 0, 0.07, hd).rotation.x = Math.PI / 2;
        eyes(hd, 0.04, 0.01, 0.04, 0.02);
        wingPair(0.06, 0.15, -0.02, 0.02, 0.05, 0.32, 0x16213b, 0.0);
        [-1, 1].forEach(function (sd) { var tl = part("box", 0x16213b, 0.02, 0.01, 0.22, sd * 0.025, 0.12, -0.25); tl.rotation.y = sd * 0.22; });
        A.fly = true; A.glow = 1.2; A.gy = 0.15; break;
      case "squirrel":
        var red = 0xa4522a;
        part("sph", red, 0.2, 0.27, 0.24, 0, 0.17, 0);
        part("sph", 0xe8d8c0, 0.13, 0.18, 0.1, 0, 0.16, 0.07);
        hd = pivot(0, 0.34, 0.05); A.head = hd;
        part("sph", red, 0.15, 0.14, 0.16, 0, 0, 0, hd);
        [-1, 1].forEach(function (sd) { part("cone", 0x8c4422, 0.04, 0.09, 0.04, sd * 0.05, 0.09, -0.01, hd); });
        part("sph", 0x2a1a12, 0.03, 0.03, 0.03, 0, -0.01, 0.085, hd);
        eyes(hd, 0.045, 0.02, 0.06, 0.03);
        A.nut = part("sph", 0x7a5a3a, 0.07, 0.07, 0.07, 0, 0.22, 0.13);
        [-1, 1].forEach(function (sd) { part("sph", red, 0.1, 0.1, 0.16, sd * 0.08, 0.06, 0.02); });
        A.tail = pivot(0, 0.1, -0.12);
        [[0, 0.08, -0.08, 0.15, 0.19, 0.15], [0, 0.25, -0.13, 0.17, 0.21, 0.16], [0, 0.4, -0.07, 0.15, 0.17, 0.14]].forEach(function (q) { part("sph", 0xb35d32, q[3], q[4], q[5], q[0], q[1], q[2], A.tail, { roughness: 1 }); });
        A.glow = 1.2; A.gy = 0.3; break;
      case "turtle":
        part("sph", 0x6d5a35, 0.82, 0.32, 0.98, 0, 0.19, 0, null, { roughness: 0.6 });
        part("sph", 0xc9b07a, 0.74, 0.12, 0.86, 0, 0.1, 0);
        hd = pivot(0, 0.17, 0.5); A.head = hd;
        part("sph", 0x8f7a55, 0.23, 0.19, 0.3, 0, 0, 0.1, hd);
        eyes(hd, 0.08, 0.04, 0.17, 0.035);
        A.fl = [];
        [[0.34, 0.25, 0.4, 0.17], [0.27, -0.36, 0.26, 0.12]].forEach(function (f) {
          [-1, 1].forEach(function (sd) { var pv = pivot(sd * f[0], 0.12, f[1]); pv.userData.sd = sd; var fl = part("box", 0x8f7a55, f[2], 0.04, f[3], sd * f[2] / 2, 0, 0, pv); fl.rotation.y = -sd * 0.35; A.fl.push(pv); });
        });
        A.bag = new THREE.Group(); g.add(A.bag);
        [[0.7, 0.05, 0.55], [0.95, 0.04, 0.1], [-0.75, 0.05, 0.35]].forEach(function (b) { part("blob", 0xf4f6f8, 0.38, 0.09, 0.32, b[0], b[1], b[2], A.bag, { transparent: true, opacity: 0.72, roughness: 0.3 }); });
        A.vanish = true; A.glow = 2.0; A.gy = 0.3; break;
      case "gull":
        part("sph", 0xf4f4f2, 0.24, 0.22, 0.44, 0, 0.27, 0);
        wingPair(0.11, 0.31, -0.02, 0.04, 0.12, 0.4, 0xaab3bc, 0.0);
        A.wings.forEach(function (pv) { part("box", 0x1b1b1b, 0.045, 0.1, 0.12, 0, 0, -0.24, pv); });
        part("box", 0xf4f4f2, 0.12, 0.04, 0.14, 0, 0.27, -0.25);
        hd = pivot(0, 0.43, 0.17); A.head = hd;
        part("sph", 0xf8f8f6, 0.16, 0.15, 0.17, 0, 0, 0, hd);
        part("cone", 0xf2c230, 0.05, 0.13, 0.05, 0, -0.01, 0.13, hd).rotation.x = Math.PI / 2;
        part("sph", 0xd12f2f, 0.02, 0.02, 0.02, 0, -0.025, 0.14, hd);
        eyes(hd, 0.055, 0.025, 0.05, 0.025);
        [-1, 1].forEach(function (sd) { part("cyl", 0xe39a6a, 0.02, 0.16, 0.02, sd * 0.05, 0.08, 0); });
        A.bag = new THREE.Group(); g.add(A.bag);
        part("blob", 0x2d3238, 0.5, 0.42, 0.45, 0.45, 0.21, -0.25, A.bag, { roughness: 0.4 });
        [[0.85, 0.03, 0.1, 0xd8473f], [0.15, 0.03, -0.6, 0xf2c230], [0.7, 0.02, -0.75, 0xf4f1ea]].forEach(function (b) { part("box", b[3], 0.18, 0.04, 0.12, b[0], b[1], b[2], A.bag); });
        A.fly = true; A.vanish = true; A.glow = 1.6; A.gy = 0.35; break;
      case "earthworm":
        for (var si = 0; si < 9; si++) A.seg.push(part("sph", si === 2 ? 0xc77b7b : 0xd99a96, 0.075, 0.065, 0.1, 0, 0.035, 0.26 - si * 0.065, null, { roughness: 0.5 }));
        A.vanish = true; A.glow = 1.0; A.gy = 0.1; break;
      case "frog":
        part("sph", 0x5e9e3a, 0.27, 0.17, 0.31, 0, 0.11, 0, null, { roughness: 0.45 });
        part("sph", 0xd8e0a0, 0.2, 0.1, 0.22, 0, 0.07, 0.03);
        [-1, 1].forEach(function (sd) {
          part("sph", 0x5e9e3a, 0.1, 0.1, 0.1, sd * 0.075, 0.19, 0.08, null, { roughness: 0.45 });
          part("sph", 0xf2e08a, 0.07, 0.07, 0.05, sd * 0.08, 0.2, 0.115);
          part("sph", 0x111111, 0.035, 0.05, 0.02, sd * 0.08, 0.2, 0.14);
          var hl = part("sph", 0x4f8a30, 0.09, 0.07, 0.24, sd * 0.14, 0.06, -0.08); hl.rotation.y = sd * 0.5;
          part("cyl", 0x4f8a30, 0.04, 0.09, 0.04, sd * 0.09, 0.04, 0.13);
        });
        A.throat = part("sph", 0xe9eebf, 0.12, 0.06, 0.08, 0, 0.06, 0.13);
        A.glow = 1.1; A.gy = 0.15; break;
      case "dragonfly":
        A.hover = pivot(0, 0.6, 0);
        var ab = part("cyl", 0x2f7fd0, 0.03, 0.42, 0.03, 0, 0, -0.18, A.hover, { roughness: 0.3, metalness: 0.3 }); ab.rotation.x = Math.PI / 2;
        part("sph", 0x2a5f8f, 0.08, 0.08, 0.12, 0, 0, 0.06, A.hover);
        part("sph", 0x3aa86a, 0.1, 0.08, 0.08, 0, 0.01, 0.14, A.hover, { roughness: 0.2 });
        [[0.09, 0.0], [0.03, -0.6]].forEach(function (w, i) {
          [-1, 1].forEach(function (sd) { var pv = pivot(sd * 0.03, 0.03, w[0], A.hover); pv.userData.sd = sd; pv.userData.ph = i * 1.6; pv.rotation.y = -sd * w[1] * 0.3; clearWings(pv, 0.34, 0.07, sd * 0.17); A.wings.push(pv); });
        });
        A.fly = true; A.buzz = true; A.glow = 1.1; A.gy = 0.6; break;
      case "bat":
        part("sph", 0x3a2f2a, 0.14, 0.2, 0.12, 0, 0.18, 0, null, { roughness: 1 });
        hd = pivot(0, 0.32, 0.01); A.head = hd;
        part("sph", 0x4a3b33, 0.11, 0.1, 0.1, 0, 0, 0, hd, { roughness: 1 });
        [-1, 1].forEach(function (sd) { part("cone", 0x2a221e, 0.035, 0.08, 0.035, sd * 0.035, 0.07, 0, hd); });
        eyes(hd, 0.03, 0.01, 0.045, 0.018);
        wingPair(0.05, 0.22, 0, 0.3, 0.015, 0.18, 0x2a221e, 0.15);
        [-1, 1].forEach(function (sd) { part("cyl", 0x2a221e, 0.015, 0.05, 0.015, sd * 0.03, 0.04, 0); });
        A.fly = true; A.hang = true; A.glow = 1.2; A.gy = -0.25; break;
      case "stork":
        [-1, 1].forEach(function (sd) { part("cyl", 0xd9452f, 0.035, 0.56, 0.035, sd * 0.07, 0.28, 0); });
        part("sph", 0xf7f7f5, 0.36, 0.34, 0.64, 0, 0.7, -0.02);
        wingPair(0.16, 0.74, 0.0, 0.04, 0.15, 0.32, 0xf7f7f5, 0.0);
        A.wings.forEach(function (pv) { part("box", 0x1b1b1b, 0.045, 0.14, 0.34, 0, -0.01, -0.3, pv); });
        A.neck = pivot(0, 0.82, 0.22);
        part("cyl", 0xf7f7f5, 0.085, 0.36, 0.085, 0, 0.16, 0.02, A.neck).rotation.x = 0.2;
        hd = pivot(0, 0.36, 0.06, A.neck); A.head = hd;
        part("sph", 0xf7f7f5, 0.12, 0.11, 0.15, 0, 0, 0, hd);
        part("cone", 0xd9452f, 0.05, 0.32, 0.05, 0, -0.01, 0.22, hd).rotation.x = Math.PI / 2;
        eyes(hd, 0.045, 0.02, 0.04, 0.022);
        A.fly = true; A.glow = 1.9; A.gy = 0.7; break;
      case "owl":
        part("sph", 0x8a6a46, 0.34, 0.44, 0.3, 0, 0.24, 0, null, { roughness: 1 });
        part("sph", 0xcfb48c, 0.24, 0.3, 0.1, 0, 0.22, 0.11, null, { roughness: 1 });
        hd = pivot(0, 0.5, 0); A.head = hd;
        part("sph", 0x8a6a46, 0.3, 0.26, 0.26, 0, 0, 0, hd, { roughness: 1 });
        part("sph", 0xe6d3b0, 0.25, 0.2, 0.06, 0, -0.005, 0.11, hd);
        A.eyes = [];
        [-1, 1].forEach(function (sd) {
          A.eyes.push(part("sph", 0xf2a22a, 0.075, 0.075, 0.04, sd * 0.055, 0.01, 0.135, hd, { roughness: 0.2 }));
          part("sph", 0x111111, 0.035, 0.035, 0.02, sd * 0.055, 0.01, 0.155, hd);
          var tuft = part("cone", 0x6e5236, 0.04, 0.1, 0.03, sd * 0.085, 0.13, 0, hd); tuft.rotation.z = -sd * 0.35;
        });
        part("cone", 0x4a3b2c, 0.03, 0.05, 0.03, 0, -0.04, 0.15, hd).rotation.x = Math.PI;
        wingPair(0.155, 0.34, -0.02, 0.04, 0.3, 0.22, 0x75583a, 0.0);
        A.wings.forEach(function (pv) { pv.children[0].position.y = -0.1; });
        [-1, 1].forEach(function (sd) { part("sph", 0xd9b25a, 0.06, 0.04, 0.08, sd * 0.06, 0.02, 0.06); });
        A.fly = true; A.glow = 1.4; A.gy = 0.35; break;
      case "ladybug":
        part("sph", 0xd52b1e, 0.2, 0.13, 0.25, 0, 0.07, 0, null, { roughness: 0.25 });
        [[0.05, 0.12, 0.05], [-0.05, 0.12, 0.05], [0.06, 0.115, -0.06], [-0.06, 0.115, -0.06], [0.0, 0.132, -0.01], [0.07, 0.09, 0.0], [-0.07, 0.09, 0.0]].forEach(function (q) { part("sph", 0x111111, 0.045, 0.022, 0.045, q[0], q[1], q[2]); });
        part("box", 0x111111, 0.008, 0.012, 0.23, 0, 0.133, 0);
        part("sph", 0x111111, 0.11, 0.075, 0.08, 0, 0.05, 0.12);
        [-1, 1].forEach(function (sd) { part("sph", 0xf4f4f4, 0.025, 0.02, 0.02, sd * 0.03, 0.07, 0.15); });
        A.crawl = true; A.glow = 0.9; A.gy = 0.12; break;
    }
    if (A.hang) body.rotation.z = Math.PI;
    var gm = new THREE.SpriteMaterial({ map: dotTex(), color: 0xfff1b8, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    W.disp.push(gm);
    var glow = new THREE.Sprite(gm); glow.scale.setScalar(A.glow); glow.position.y = A.gy; g.add(glow);
    var cr = { g: g, kind: kind, safe: false, mv: null, done: false };
    cr.hideBag = function () { if (A.bag) A.bag.visible = false; };
    /* Move to a safe place. Flying animals arc through the air; the others walk or hop. */
    cr.goHome = function (h, dur) {
      cr.safe = true; glow.visible = false;
      var from = g.position.clone(), to = new THREE.Vector3(h[0], h[1], h[2]), dist = from.distanceTo(to);
      cr.mv = { from: from, to: to, k: 0, dur: dur || Math.min(6, Math.max(1.2, dist / (A.fly ? 5 : 1.6))), arc: A.fly ? Math.min(4, 1 + dist * 0.15) : 0 };
      if (A.hang) { body.rotation.z = 0; }
    };
    cr.place = function (h) { cr.safe = true; glow.visible = false; g.position.set(h[0], h[1], h[2]); if (A.vanish) g.visible = false; cr.done = true; };
    W.anim.push(function (dt) {
      if (!g.visible) return;
      A.t += dt; var tt = A.t, moving = !!cr.mv;
      if (cr.mv) {
        var m = cr.mv; m.k = Math.min(1, m.k + dt / m.dur);
        var e = m.k < 0.5 ? 2 * m.k * m.k : 1 - Math.pow(-2 * m.k + 2, 2) / 2;
        var nx = m.from.x + (m.to.x - m.from.x) * e, nz = m.from.z + (m.to.z - m.from.z) * e;
        var ny = m.from.y + (m.to.y - m.from.y) * e + Math.sin(Math.PI * m.k) * m.arc;
        if (!A.fly) ny += Math.abs(Math.sin(m.k * Math.PI * Math.max(2, Math.round(m.dur * 2.5)))) * (kind === "frog" ? 0.35 : kind === "earthworm" ? 0 : 0.06);
        var dx = nx - g.position.x, dz = nz - g.position.z;
        if (dx * dx + dz * dz > 1e-6) g.rotation.y = lerpAngle(g.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 8));
        g.position.set(nx, ny, nz);
        if (A.vanish && m.k > 0.75) g.scale.setScalar(Math.max(0.01, (1 - m.k) * 4));
        if (m.k >= 1) { cr.mv = null; cr.done = true; if (A.vanish) g.visible = false; if (A.hang) body.rotation.z = Math.PI; }
      } else if (!cr.safe) {
        glow.material.opacity = 0.4 + Math.sin(tt * 3) * 0.18;
      }
      var flap = moving && A.fly;
      A.wings.forEach(function (pv) {
        var sd = pv.userData.sd || 1;
        if (A.buzz) pv.rotation.z = sd * (0.25 + 0.45 * Math.sin(tt * 55 + (pv.userData.ph || 0)));
        else if (flap) pv.rotation.z = sd * (0.2 + 0.9 * Math.sin(tt * (kind === "stork" ? 7 : 16)));
        else pv.rotation.z = kind === "bat" ? sd * 1.35 : 0;
      });
      if (A.hover) { A.hover.position.y = (kind === "bee" ? 0.5 : 0.6) + Math.sin(tt * 2.2) * 0.06; if (!moving) { A.hover.position.x = Math.sin(tt * 1.1) * 0.15; A.hover.rotation.y = Math.sin(tt * 0.7) * 0.4; } }
      if (A.head && !moving) {
        if (kind === "owl") { A.head.rotation.y = Math.sin(tt * 0.45) * 1.1; var bl = (tt % 3.2) < 0.15 ? 0.1 : 1; A.eyes.forEach(function (ey) { ey.scale.y = 0.075 * bl; }); }
        else if (kind === "hedgehog") { A.head.rotation.x = Math.sin(tt * 7) * 0.08; A.head.rotation.y = Math.sin(tt * 0.9) * 0.3; }
        else if (kind === "stork") { A.neck.rotation.x = Math.sin(tt * 0.8) * 0.12; A.head.rotation.x = (tt % 5) < 0.6 ? -0.8 : 0; }
        else { A.head.rotation.y = Math.sin(tt * 1.3) * 0.5; if (A.peck) A.head.rotation.x = Math.pow(Math.max(0, Math.sin(tt * 2.3)), 6) * 0.7; }
      }
      if (kind === "sparrow" && !moving) { var ph = tt % 2.6; body.position.y = ph < 0.3 ? Math.sin(ph / 0.3 * Math.PI) * 0.06 : 0; }
      if (kind === "hedgehog") body.scale.y = 1 + Math.sin(tt * 3) * 0.02;
      if (A.tail) A.tail.rotation.x = Math.sin(tt * 3.2) * 0.14;
      if (A.nut) A.nut.position.y = 0.22 + Math.max(0, Math.sin(tt * 6)) * 0.02;
      if (A.fl) A.fl.forEach(function (pv, i) { pv.rotation.z = pv.userData.sd * Math.sin(tt * (moving ? 5 : 1.6) + i) * 0.3; });
      if (A.throat) A.throat.scale.y = 0.06 * (1 + Math.max(0, Math.sin(tt * 4)) * 0.6);
      if (A.seg.length) A.seg.forEach(function (sg, i) { sg.position.x = Math.sin(tt * 4 - i * 0.7) * 0.035; });
      if (A.crawl && !moving) { body.position.x = Math.sin(tt * 0.8) * 0.04; body.rotation.y = Math.sin(tt * 0.5) * 0.5; }
      if (A.hang && !cr.safe) body.rotation.x = Math.sin(tt * 1.4) * 0.08;
    });
    return cr;
  };

  /* ---------- Game objects ---------- */
  E.pad = function (x, z, text, o) {
    o = o || {};
    var y = o.y || 0;
    E.cyl(1.15, 0.06, x, y, z, 0xf1ece0, { ns: true });
    W.noGrass.push([x - 1.4, z - 1.4, x + 1.4, z + 1.4]);
    var rm = new THREE.MeshLambertMaterial({ color: 0xf2b630, emissive: 0x5a3b00 }); W.disp.push(rm);
    var ring = new THREE.Mesh(geo("ring"), rm); ring.rotation.x = Math.PI / 2; ring.scale.setScalar(1.0); ring.position.set(x, y + 0.09, z); add(ring);
    E.cyl(0.05, 2.3, x + 1.35, y, z, 0x8a96a3, { lo: true });
    /* A small tripod with the NOKTA station marks the measuring point. */
    [0, 2.1, 4.2].forEach(function (a) { var l = E.mesh("cyl8", 0x56606c, 0.04, 1.1, 0.04, x - 0.75 + Math.cos(a) * 0.15, y + 0.52, z - 0.75 + Math.sin(a) * 0.15); l.rotation.z = Math.cos(a) * 0.25; l.rotation.x = -Math.sin(a) * 0.25; });
    E.box(0.22, 0.16, 0.16, x - 0.75, y + 1.05, z - 0.75, 0x1f5f8b);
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
    var dm = new THREE.MeshBasicMaterial({ color: 0x8ff0c0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
    W.disp.push(rm, dm);
    var ring = new THREE.Mesh(geo("torus"), rm); ring.scale.setScalar(1.3); ring.position.y = 1.55; ring.castShadow = true; g.add(ring);
    var disc = new THREE.Mesh(geo("disc"), dm); disc.scale.setScalar(2.45); disc.position.y = 1.55; g.add(disc);
    var base = new THREE.Mesh(geo("cyl"), mat(0xdfe5ea)); base.scale.set(3, 0.14, 1.2); base.position.y = 0.07; base.receiveShadow = true; g.add(base);
    W.noGrass.push([x - 1.6, z - 1.6, x + 1.6, z + 1.6]);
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
    var gm = new THREE.SpriteMaterial({ map: dotTex(), color: 0xb8ff8a, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    W.disp.push(gm);
    var glow = new THREE.Sprite(gm); glow.scale.setScalar(1.7); g.add(glow);
    var tr = E.trig(x, y - 0.5, z, 0.95, function () { g.visible = false; onGet(); }, { h: 1.0 });
    var t0 = Math.random() * 6;
    W.anim.push(function (dt) { if (!g.visible) return; t0 += dt; g.rotation.y += dt * 1.8; g.position.y = y + Math.sin(t0 * 2.4) * 0.12; });
    return { hide: function () { g.visible = false; tr.on = false; } };
  };
  E.checkpoint = function (x, y, z, onReach) {
    var g = new THREE.Group(); g.position.set(x, y, z); add(g);
    var pole = new THREE.Mesh(geo("cyl"), mat(0xdfe3e8, { metalness: 0.5, roughness: 0.4 })); pole.scale.set(0.08, 2.4, 0.08); pole.position.y = 1.2; pole.castShadow = true; g.add(pole);
    var fm = new THREE.MeshLambertMaterial({ color: 0xb6bec7 }); W.disp.push(fm);
    var flag = new THREE.Mesh(geo("box"), fm); flag.scale.set(0.8, 0.5, 0.04); flag.position.set(0.42, 2.1, 0); flag.castShadow = true; g.add(flag);
    var cp = { x: x, y: y, z: z, set: function (v) { fm.color.setHex(v ? 0x3fbf6f : 0xb6bec7); fm.emissive.setHex(v ? 0x0f4d2a : 0x000000); } };
    W.cps.push(cp);
    E.trig(x, y, z, 1.8, function () { onReach(cp); }, { repeat: true, h: 3 });
    var t0 = Math.random() * 6;
    W.anim.push(function (dt) { t0 += dt; flag.rotation.y = Math.sin(t0 * 2) * 0.15; });
    return cp;
  };

  /* ---------- Player ---------- */
  var P = E.P = { pos: new THREE.Vector3(0, 0, 0), vel: new THREE.Vector3(), yaw: Math.PI, ground: null, onGround: false,
    coyote: 0, jbuf: 0, g: null, R: null, carry: null, led: null, air: 0, action: 0, faceTo: null, prevYaw: Math.PI, turn: 0, shadow: null };
  var HX = 0.3, PH = 1.6, STEP = 0.45;
  E.TUNE = { speed: 5.6, walk: 1.9, jump: 8.6, grav: 24, accG: 14, accA: 8 };
  E.PH = PH; E.HX = HX;
  function makePlayer() {
    var R = rig({ shirt: 0xc8553d, pants: 0x34507d, hair: 0x4a3222, skin: 0xe2b08a, shoe: 0xe9e9e9 });
    var c = R.chest;
    function pt(g, color, sx, sy, sz, x, y, z, o) { var me = new THREE.Mesh(geo(g), mat(color, o)); me.scale.set(sx, sy, sz); me.position.set(x, y, z); me.castShadow = true; c.add(me); return me; }
    pt("box", 0x1f5f8b, 0.3, 0.36, 0.14, 0, 0.06, -0.18, { roughness: 0.7 });
    pt("box", 0x18324a, 0.28, 0.02, 0.13, 0, 0.25, -0.18, { roughness: 0.25, metalness: 0.4 });
    pt("box", 0xf4f4f4, 0.18, 0.06, 0.01, 0, 0.1, -0.252);
    [-1, 1].forEach(function (sd) { pt("box", 0x18324a, 0.045, 0.3, 0.015, sd * 0.1, 0.1, 0.118, { roughness: 0.6 }); });
    pt("cyl", 0xe6e9ec, 0.022, 0.32, 0.022, 0.11, 0.4, -0.2, { metalness: 0.6, roughness: 0.3 });
    var led = new THREE.Mesh(geo("sph"), new THREE.MeshBasicMaterial({ color: 0x45e07a, toneMapped: false }));
    led.scale.setScalar(0.06); led.position.set(0.11, 0.58, -0.2); c.add(led);
    var sm = new THREE.MeshBasicMaterial({ map: gradTex([[0, "rgba(0,0,0,0.5)"], [0.6, "rgba(0,0,0,0.25)"], [1, "rgba(0,0,0,0)"]], 64), transparent: true, depthWrite: false, toneMapped: false });
    var sh = new THREE.Mesh(geo("disc"), sm); sh.rotation.x = -Math.PI / 2; sh.scale.setScalar(0.9); sh.renderOrder = 1; scene.add(sh);
    scene.add(R.root);
    P.g = R.root; P.R = R; P.led = led; P.shadow = sh;
    R.root.visible = false; sh.visible = false;
  }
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
  /* input: {fwd, str, jump, walk}; fwd and str in [-1, 1]; jump is true on the frame it was pressed. */
  E.updatePlayer = function (dt, input) {
    var T = E.TUNE;
    if (P.ground && P.ground.mov && P.onGround) { P.pos.x += P.ground.dx; P.pos.y += P.ground.dy; P.pos.z += P.ground.dz; }
    var sy = Math.sin(CAM.yaw), cy = Math.cos(CAM.yaw);
    var dx = -sy * input.fwd + cy * input.str, dz = -cy * input.fwd - sy * input.str;
    var len = Math.hypot(dx, dz); if (len > 1) { dx /= len; dz /= len; len = 1; }
    if (P.action > 0) { dx = 0; dz = 0; len = 0; }
    var top = input.walk ? T.walk : T.speed;
    var k = Math.min(1, (P.onGround ? T.accG : T.accA) * dt);
    P.vel.x += (dx * top - P.vel.x) * k;
    P.vel.z += (dz * top - P.vel.z) * k;
    if (len > 0.1) { P.faceTo = null; P.yaw = lerpAngle(P.yaw, Math.atan2(dx, dz), Math.min(1, dt * (P.onGround ? 10 : 5))); }
    if (input.jump && P.action <= 0) P.jbuf = 0.15; else P.jbuf -= dt;
    P.coyote = P.onGround ? 0.12 : P.coyote - dt;
    if (P.jbuf > 0 && P.coyote > 0) { P.vel.y = T.jump; P.jbuf = 0; P.coyote = 0; P.onGround = false; P.ground = null; }
    var wasGround = P.onGround, airBefore = P.air;
    var steps = Math.max(1, Math.ceil(Math.max(Math.abs(P.vel.x), Math.abs(P.vel.z), Math.abs(P.vel.y) + T.grav * dt) * dt / 0.2));
    var sdt = dt / steps;
    for (var s = 0; s < steps; s++) {
      P.vel.y = Math.max(P.vel.y - T.grav * sdt, -32);
      moveH("x", P.vel.x * sdt, wasGround);
      moveH("z", P.vel.z * sdt, wasGround);
      moveV(P.vel.y * sdt);
      wasGround = P.onGround || wasGround;
    }
    P.air = P.onGround ? 0 : P.air + dt;
    if (P.onGround && airBefore > 0.3) {
      P.R.land = 0.24;
      if (HI()) E.dust(P.pos.x, P.pos.y, P.pos.z, 7);
    }
  };
  /* Runs every frame, also while dialogs are open, so the character keeps breathing and finishes its motions. */
  E.animPlayer = function (dt) {
    if (!P.R) return;
    if (P.action > 0) P.action = Math.max(0, P.action - dt);
    if (P.faceTo) {
      var want = Math.atan2(P.faceTo[0] - P.pos.x, P.faceTo[1] - P.pos.z);
      P.yaw = lerpAngle(P.yaw, want, Math.min(1, dt * 8));
    }
    var dy = ((P.yaw - P.prevYaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    P.turn = damp(P.turn, dt > 0 ? dy / dt : 0, 8, dt); P.prevYaw = P.yaw;
    var sp = Math.hypot(P.vel.x, P.vel.z);
    if (P.onGround && sp < 0.05) sp = 0;
    animRig(P.R, { speed: sp, ground: P.onGround, air: !P.onGround && P.air > 0.12, vy: P.vel.y, turn: P.turn, carry: !!P.carry, action: P.action > 0, talk: false,
      step: function (side, run) { if (HI() && run > 0.6 && W) { var o = side * 0.1; E.dust(P.pos.x + Math.cos(P.yaw) * o, P.pos.y, P.pos.z - Math.sin(P.yaw) * o, 2); } } }, dt);
    P.g.position.copy(P.pos); P.g.rotation.y = P.yaw;
    P.led.visible = (performance.now() % 1400) < 900;
    P.shadow.visible = P.g.visible && !HI();
    if (P.shadow.visible) { P.shadow.position.set(P.pos.x, P.pos.y + 0.03, P.pos.z); }
    if (P.carry) {
      if (P.carryRef !== P.carry) {
        var lo = 9, hi = -9;
        P.carry.children.forEach(function (ch) { lo = Math.min(lo, ch.position.y - ch.scale.y / 2); hi = Math.max(hi, ch.position.y + ch.scale.y / 2); });
        P.carryMid = (lo + hi) / 2; P.carryRef = P.carry;
      }
      var fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
      P.carry.position.set(P.pos.x + fx * 0.42, P.pos.y + 1.2 - (0.95 - P.R.hips.position.y) - P.carryMid, P.pos.z + fz * 0.42);
      P.carry.rotation.y = P.yaw;
    }
  };
  E.playerHits = function (h) {
    return P.pos.x + HX > h.x0 && P.pos.x - HX < h.x1 && P.pos.y + PH > h.y0 && P.pos.y < h.y1 && P.pos.z + HX > h.z0 && P.pos.z - HX < h.z1;
  };
  E.inTrig = function (tr) {
    var dx = P.pos.x - tr.x, dz = P.pos.z - tr.z;
    return dx * dx + dz * dz < tr.r * tr.r && P.pos.y < tr.y + tr.h && P.pos.y + PH > tr.y;
  };
  E.teleport = function (x, y, z, yaw) {
    P.pos.set(x, y, z); P.vel.set(0, 0, 0); P.ground = null; P.onGround = false; P.air = 0;
    if (yaw != null) { P.yaw = yaw; P.prevYaw = yaw; }
    if (P.g) { P.g.position.copy(P.pos); P.g.rotation.y = P.yaw; }
    CAM.snap = true;
  };
  E.showPlayer = function (v) { if (P.g) P.g.visible = v; if (P.shadow) P.shadow.visible = v && !HI(); };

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
    if (W) {
      for (var i = 0; i < W.cols.length; i++) {
        var cl = W.cols[i]; if (!cl.cam || !cl.on) continue;
        var tt = segBox(tx, ty, tz, ox, oy, oz, cl); if (tt < tmin) tmin = tt;
      }
      for (var j = 0; j < W.camOcc.length; j++) { var t2 = segBox(tx, ty, tz, ox, oy, oz, W.camOcc[j]); if (t2 < tmin) tmin = t2; }
    }
    var f = tmin < 1 ? Math.max(0.1, tmin - 0.05) : 1;
    var px = tx + ox * f, py = Math.max(ty + oy * f, P.pos.y + 0.8), pz = tz + oz * f;
    var k = CAM.snap ? 1 : 1 - Math.exp(-dt * 12);
    CAM.pos.x += (px - CAM.pos.x) * k; CAM.pos.y += (py - CAM.pos.y) * k; CAM.pos.z += (pz - CAM.pos.z) * k;
    if (tmin < 1) CAM.pos.set(px, py, pz);
    var kl = CAM.snap ? 1 : 1 - Math.exp(-dt * 16);
    CAM.look.x += (tx - CAM.look.x) * kl; CAM.look.y += (ty - CAM.look.y) * kl; CAM.look.z += (tz - CAM.look.z) * kl;
    CAM.snap = false;
    camera.position.copy(CAM.pos); camera.lookAt(CAM.look);
  };
  E.camBehind = function () { CAM.yaw = P.yaw + Math.PI; };

  /* ---------- Objective guide: arrow above the player and a light column at the target ---------- */
  var guide = {};
  function makeGuide() {
    var am = new THREE.MeshBasicMaterial({ color: 0xffc928, toneMapped: false });
    var arrow = new THREE.Group();
    var head = new THREE.Mesh(geo("cone"), am); head.scale.set(0.42, 0.62, 0.42); head.rotation.x = Math.PI / 2; head.position.z = 0.3; arrow.add(head);
    var tail = new THREE.Mesh(geo("box"), am); tail.scale.set(0.16, 0.1, 0.42); tail.position.z = -0.12; arrow.add(tail);
    scene.add(arrow); arrow.visible = false;
    var bm = new THREE.MeshBasicMaterial({ color: 0xffd65a, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false });
    var beam = new THREE.Mesh(geo("cyl"), bm); beam.scale.set(1.1, 60, 1.1); scene.add(beam); beam.visible = false;
    var rmat = new THREE.MeshBasicMaterial({ color: 0xffd65a, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false });
    var ring = new THREE.Mesh(geo("ring"), rmat); ring.rotation.x = Math.PI / 2; ring.scale.setScalar(0.9); scene.add(ring); ring.visible = false;
    guide = { arrow: arrow, beam: beam, ring: ring, bm: bm, t: 0 };
  }
  E.updateGuide = function (dt, target) {
    guide.t += dt;
    if (target) {
      var dx = target[0] - P.pos.x, dz = target[2] - P.pos.z, dd = Math.hypot(dx, dz);
      guide.arrow.visible = dd > 3 || Math.abs(target[1] - P.pos.y) > 2.5;
      guide.arrow.position.set(P.pos.x, P.pos.y + 2.4 + Math.sin(guide.t * 3) * 0.08, P.pos.z);
      guide.arrow.rotation.y = Math.atan2(dx, dz);
      guide.beam.visible = dd > 1.5;
      guide.beam.position.set(target[0], target[1] + 30, target[2]);
      guide.bm.opacity = 0.16 + Math.sin(guide.t * 2.5) * 0.06;
      guide.ring.visible = true; guide.ring.position.set(target[0], target[1] + 0.12, target[2]);
      guide.ring.scale.setScalar(0.8 + (guide.t % 1.2) * 0.6);
    } else { guide.arrow.visible = false; guide.beam.visible = false; guide.ring.visible = false; }
  };
  E.hideGuide = function () { if (guide.arrow) { guide.arrow.visible = false; guide.beam.visible = false; guide.ring.visible = false; } };

  /* Small 3D models of the items collected in Level 3. */
  E.itemMesh = function (kind, parent) {
    var g = new THREE.Group();
    function pt(gn, c, sx, sy, sz, x, y, z, rx, rz, o) { var me = new THREE.Mesh(geo(gn), mat(c, o)); me.scale.set(sx, sy, sz); me.position.set(x, y, z); me.rotation.set(rx || 0, 0, rz || 0); me.castShadow = true; g.add(me); return me; }
    switch (kind) {
      case "paper": pt("box", 0xf0ede4, 0.6, 0.06, 0.45, 0, 0.03, 0); pt("box", 0x9aa3ad, 0.5, 0.065, 0.06, 0, 0.035, -0.1); pt("box", 0x9aa3ad, 0.5, 0.065, 0.04, 0, 0.035, 0.05); break;
      case "plastic": pt("cyl", 0x8fd0f0, 0.2, 0.5, 0.2, 0, 0.25, 0, 0, 0, { roughness: 0.15, transparent: true, opacity: 0.75 }); pt("cyl", 0x2f7fd0, 0.11, 0.08, 0.11, 0, 0.54, 0); pt("cyl", 0x2f7fd0, 0.21, 0.12, 0.21, 0, 0.28, 0); break;
      case "glass": pt("cyl", 0x9fd9a8, 0.3, 0.36, 0.3, 0, 0.18, 0, 0, 0, { roughness: 0.1, transparent: true, opacity: 0.7 }); pt("cyl", 0x8a8f96, 0.32, 0.06, 0.32, 0, 0.39, 0, 0, 0, { metalness: 0.6, roughness: 0.4 }); break;
      case "metal": pt("cyl", 0xc9ced4, 0.2, 0.34, 0.2, 0, 0.17, 0, 0, 0, { metalness: 0.8, roughness: 0.3 }); pt("cyl", 0xd8473f, 0.21, 0.14, 0.21, 0, 0.18, 0); break;
      case "organic": pt("box", 0xf2d14b, 0.14, 0.08, 0.5, 0, 0.05, 0, 0, 0); pt("box", 0xe9c63f, 0.12, 0.07, 0.4, 0.13, 0.04, 0.05, 0, 0.5); pt("box", 0xe9c63f, 0.12, 0.07, 0.4, -0.13, 0.04, 0.05, 0, -0.5); break;
      case "other": pt("ico", 0xf4f1ea, 0.34, 0.28, 0.32, 0, 0.14, 0); pt("ico", 0xd9c79a, 0.16, 0.12, 0.14, 0.1, 0.24, 0.05); break;
      case "battery": pt("cyl", 0x2c2f33, 0.16, 0.42, 0.16, 0, 0.21, 0); pt("cyl", 0xd9822b, 0.165, 0.14, 0.165, 0, 0.34, 0); pt("cyl", 0xc9ced4, 0.06, 0.05, 0.06, 0, 0.45, 0, 0, 0, { metalness: 0.7, roughness: 0.3 }); break;
      default: pt("box", 0xcccccc, 0.3, 0.3, 0.3, 0, 0.15, 0);
    }
    (parent || W.root).add(g);
    return g;
  };
})();
