(function () {
  'use strict';

  // Anti-clickjacking (a meta CSP cannot set frame-ancestors)
  try { if (window.top !== window.self) { window.top.location = window.self.location; } } catch (e) { document.body.textContent = ''; }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // ---------- Contact: assembled only when tapped ----------
  var mail = $('#showMail'), tel = $('#showTel');
  mail.addEventListener('click', function () {
    var a = mail.getAttribute('data-u') + '@' + mail.getAttribute('data-d');
    var l = document.createElement('a'); l.className = 'btn'; l.href = 'mailto:' + a; l.textContent = a; mail.replaceWith(l);
  });
  tel.addEventListener('click', function () {
    var n = tel.getAttribute('data-n');
    var l = document.createElement('a'); l.className = 'btn alt'; l.href = 'tel:' + n.replace(/\s/g, ''); l.textContent = n; tel.replaceWith(l);
  });

  // ---------- Music: starts only after a tap ----------
  var audio = $('#bgMusic'), mb = $('#musicToggle');
  audio.volume = 0.4;
  mb.addEventListener('click', function () { if (audio.paused) { audio.play().catch(function () {}); } else { audio.pause(); } });
  audio.addEventListener('play', function () { mb.setAttribute('aria-pressed', 'true'); mb.setAttribute('aria-label', 'Pause background music'); });
  audio.addEventListener('pause', function () { mb.setAttribute('aria-pressed', 'false'); mb.setAttribute('aria-label', 'Play background music'); });

  // ---------- HUD clock ----------
  var clock = $('#clock');
  function tick() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; clock.textContent = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()); }
  tick(); setInterval(tick, 1000);

  // ---------- Text scramble (decode effect) ----------
  var GLYPH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&$@';
  function scramble(el, ms) {
    if (reduce) return;
    var final = el.getAttribute('data-final') || el.textContent; el.setAttribute('data-final', final);
    var start = performance.now(), n = final.length;
    (function step(now) {
      var k = Math.min(1, (now - start) / ms), out = '';
      for (var i = 0; i < n; i++) {
        var c = final.charAt(i);
        out += (c === ' ' || i < k * n) ? c : GLYPH.charAt(Math.floor(Math.random() * GLYPH.length));
      }
      el.textContent = out;
      if (k < 1) requestAnimationFrame(step); else el.textContent = final;
    })(start);
  }

  // ---------- Custom cursor ----------
  if (!coarse) {
    var cur = $('#cursor');
    window.addEventListener('pointermove', function (e) {
      cur.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'; cur.classList.add('on');
      var hot = e.target.closest && e.target.closest('a,button,.card');
      cur.classList.toggle('hot', !!hot);
    }, { passive: true });
  }

  // ---------- Boot ----------
  var boot = $('#boot'), log = $('#bootlog');
  var lines = ['> AYAAN.SYS // game engine', '> loading player profile ... OK', '> content policy ........... LOCKED', '> AI core ................. AWAKE', '> level start. good luck.'];
  var bi = 0, started = false;
  function go() {
    if (started) return; started = true;
    boot.classList.add('gone'); setTimeout(function () { boot.style.display = 'none'; }, 800);
    intro && intro();
  }
  boot.addEventListener('click', go);
  (function bootStep() {
    if (started) return;
    if (bi < lines.length) { log.textContent += lines[bi++] + '\n'; setTimeout(bootStep, reduce ? 10 : 230); }
    else setTimeout(go, reduce ? 0 : 300);
  })();

  // ---------- 3D scene: holographic reactor ----------
  var canvas = $('#stage'), renderer, intro = null;
  var st = { intro: reduce ? 1 : 0, power: reduce ? 1 : 0, p: 0, sp: 0, mx: 0, my: 0, tmx: 0, tmy: 0, vel: 0 };
  try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); }
  catch (e) { document.body.classList.add('nogl'); intro = textIntro; return; }
  var small = Math.min(window.innerWidth, window.innerHeight) < 700;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;

  var CY = 0xff2a45, GOLD = 0xffb347, RED = 0xffffff, BG = 0x050102;
  var scene = new THREE.Scene(); scene.background = new THREE.Color(BG); scene.fog = new THREE.FogExp2(BG, 0.022);
  var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 300);

  scene.add(new THREE.AmbientLight(0x4a1520, 0.9));
  var core = new THREE.PointLight(CY, 120, 26, 2); scene.add(core);
  var gold = new THREE.DirectionalLight(GOLD, 1.4); gold.position.set(-6, 5, 6); scene.add(gold);

  function glowTex(rgb) {
    var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(' + rgb + ',1)'); g.addColorStop(0.25, 'rgba(' + rgb + ',.45)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }
  function addMat(color, op) { return new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }

  var reactor = new THREE.Group(); scene.add(reactor);
  // core + glow
  var coreBall = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 40), new THREE.MeshBasicMaterial({ color: 0xffe8ea }));
  reactor.add(coreBall);
  var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('255,42,69'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  halo.scale.set(9, 9, 1); reactor.add(halo);
  var halo2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('255,150,60'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5 }));
  halo2.scale.set(15, 15, 1); reactor.add(halo2);

  // ring A: ten gold coil blocks
  var ringA = new THREE.Group(); reactor.add(ringA);
  var coilMat = new THREE.MeshStandardMaterial({ color: 0x2a2a30, metalness: 0.95, roughness: 0.22, emissive: 0x2a0408, emissiveIntensity: 0.6 });
  for (var i = 0; i < 10; i++) {
    var a = i / 10 * Math.PI * 2, blk = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.42), coilMat);
    blk.position.set(Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0); blk.rotation.z = a; ringA.add(blk);
    var strip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.46), new THREE.MeshBasicMaterial({ color: CY })); strip.position.copy(blk.position); strip.rotation.z = a; ringA.add(strip);
  }
  // ring B: thin gold torus + inner cyan ring
  var ringB = new THREE.Group(); reactor.add(ringB);
  ringB.add(new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.07, 16, 96), new THREE.MeshStandardMaterial({ color: 0x9aa0aa, metalness: 0.95, roughness: 0.2, emissive: 0x300508, emissiveIntensity: 0.8 })));
  ringB.add(new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.04, 12, 80), addMat(CY, 0.95)));
  // ring C: segmented cyan arcs
  var ringC = new THREE.Group(); reactor.add(ringC);
  for (var s = 0; s < 6; s++) {
    var arc = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.05, 8, 40, Math.PI / 4), addMat(s % 2 ? GOLD : CY, 0.9)); arc.rotation.z = s * Math.PI / 3; ringC.add(arc);
  }
  // ring D: tick marks (instanced)
  var ringD = new THREE.Group(); reactor.add(ringD);
  var NT = 90, ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.22, 0.03), new THREE.MeshBasicMaterial({ color: CY }), NT), dm = new THREE.Object3D();
  for (var t2 = 0; t2 < NT; t2++) {
    var ang = t2 / NT * Math.PI * 2, long = t2 % 5 === 0; dm.position.set(Math.cos(ang) * 3.25, Math.sin(ang) * 3.25, 0); dm.rotation.z = ang - Math.PI / 2; dm.scale.set(1, long ? 1.8 : 1, 1); dm.updateMatrix(); ticks.setMatrixAt(t2, dm.matrix);
  }
  ringD.add(ticks);
  // holo sphere
  var wire = new THREE.Mesh(new THREE.IcosahedronGeometry(3.9, 2), new THREE.MeshBasicMaterial({ color: CY, wireframe: true, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false }));
  reactor.add(wire);

  // orbit nodes + data lines
  var NN = 8, nodes = [], lineArr = new Float32Array(NN * 6), lineGeo = new THREE.BufferGeometry();
  for (var n = 0; n < NN; n++) {
    var nd = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color: n % 2 ? GOLD : CY })); reactor.add(nd);
    var ghost = new THREE.Mesh(new THREE.OctahedronGeometry(0.3), new THREE.MeshBasicMaterial({ color: n % 2 ? GOLD : CY, wireframe: true, transparent: true, opacity: 0.6 })); nd.add(ghost);
    nd.userData = { r: 4.6 + (n % 3) * 0.55, a: n / NN * Math.PI * 2, tilt: (n % 4) * 0.35 - 0.5, sp: 0.18 + (n % 3) * 0.06 }; nodes.push(nd);
  }
  lineGeo.setAttribute('position', new THREE.BufferAttribute(lineArr, 3));
  reactor.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: CY, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })));

  // particles
  var NPT = small ? 700 : 1600, pp = new Float32Array(NPT * 3);
  for (var q = 0; q < NPT; q++) {
    var rr = 6 + Math.random() * 30, th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1);
    pp[q * 3] = rr * Math.sin(ph) * Math.cos(th); pp[q * 3 + 1] = rr * Math.sin(ph) * Math.sin(th); pp[q * 3 + 2] = rr * Math.cos(ph);
  }
  var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  var dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xff8a98, size: 0.05, transparent: true, opacity: 0.75, depthWrite: false })); scene.add(dust);

  // projector base + beam + polar floor
  var baseY = -4.4, base = new THREE.Group(); base.position.y = baseY; scene.add(base);
  base.add(new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.3, 0.4, 56), new THREE.MeshStandardMaterial({ color: 0x1a0a10, metalness: 0.8, roughness: 0.35 })));
  var br = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.5, 56), addMat(CY, 0.95)); br.rotation.x = -Math.PI / 2; br.position.y = 0.22; base.add(br);
  var beam = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.6, 8.6, 56, 1, true), addMat(CY, 0.05)); beam.position.y = 4.3; base.add(beam);
  var floorU = { uT: { value: 0 } };
  var floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShaderMaterial({
    uniforms: floorU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'varying vec3 vW;uniform float uT;void main(){vec2 p=vW.xz;float r=length(p);float a=atan(p.y,p.x);float ring=1.-smoothstep(0.,.04,abs(fract(r*.7)-.5));float rad=1.-smoothstep(0.,.03,abs(fract(a*16./6.28318)-.5)*.5);rad*=smoothstep(2.,3.,r);float pulse=exp(-pow(mod(r-uT*4.,16.)-8.,2.)*.35);float fade=1.-smoothstep(5.,30.,r);float v=(ring*(.28+pulse*1.2)+rad*.18)*fade;gl_FragColor=vec4(vec3(1.,.14,.24)*v,v);}'
  }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = baseY - 0.2; scene.add(floor);


  // armor shards: a fractured shell that bursts outward on scroll
  var NSH = small ? 70 : 140, shardM = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.2), new THREE.MeshStandardMaterial({ color: 0x1b1b22, metalness: 0.95, roughness: 0.25, emissive: 0x3a0610, emissiveIntensity: 0.9, flatShading: true }), NSH), shardData = [], shObj = new THREE.Object3D();
  for (var sh = 0; sh < NSH; sh++) {
    var u1 = Math.random(), u2 = Math.random(), th2 = u1 * 6.283, ph2 = Math.acos(2 * u2 - 1), r0 = 4.3 + Math.random() * 1.6;
    shardData.push({ d: [Math.sin(ph2) * Math.cos(th2), Math.cos(ph2), Math.sin(ph2) * Math.sin(th2)], r0: r0, s: 0.6 + Math.random() * 2.2, rx: Math.random() * 6, ry: Math.random() * 6, sp: 0.2 + Math.random() * 0.8 });
  }
  reactor.add(shardM);
  var glitchT = 3, h1el = $('h1');
  function hit() {
    canvas.classList.add('hit'); h1el.classList.add('glitch');
    setTimeout(function () { canvas.classList.remove('hit'); }, 110);
    setTimeout(function () { h1el.classList.remove('glitch'); }, 320);
  }

  // tap shockwaves
  var shocks = [];
  function shock() {
    var m = new THREE.Mesh(new THREE.RingGeometry(0.95, 1, 80), addMat(GOLD, 0.9)); reactor.add(m); shocks.push({ m: m, t: 0 });
  }
  window.addEventListener('pointerdown', function (e) { if (!(e.target.closest && e.target.closest('a,button,.card'))) { shock(); hit(); } });

  // camera path
  var KF = [
    { p: 0.00, pos: [0, 0.6, 13], look: [0, 0, 0] },
    { p: 0.20, pos: [6, 1.2, 7.5], look: [0, 0, 0] },
    { p: 0.40, pos: [0, 0.4, 7.2], look: [0, 0, 0] },
    { p: 0.60, pos: [-8.5, 3, 6.5], look: [0, 0, 0] },
    { p: 0.80, pos: [0.5, 12.5, 3.5], look: [0, 0, 0] },
    { p: 1.00, pos: [2.5, 1.2, 15], look: [0, -0.5, 0] }
  ];
  function ease(x) { return x * x * (3 - 2 * x); }
  function pathAt(p) {
    var i = 0; while (i < KF.length - 2 && p > KF[i + 1].p) i++;
    var a = KF[i], b = KF[i + 1], t = ease(Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p)))), o = { pos: [], look: [] };
    for (var j = 0; j < 3; j++) { o.pos[j] = a.pos[j] + (b.pos[j] - a.pos[j]) * t; o.look[j] = a.look[j] + (b.look[j] - a.look[j]) * t; }
    return o;
  }
  function layout() {
    var w = window.innerWidth, h = window.innerHeight, wide = w > 900;
    renderer.setSize(w, h); camera.aspect = w / h;
    if (wide) camera.setViewOffset(w, h, -w * 0.2, 0, w, h); else camera.setViewOffset(w, h, 0, h * 0.2, w, h);
    camera.updateProjectionMatrix();
  }
  layout(); window.addEventListener('resize', layout);

  window.addEventListener('pointermove', function (e) { st.tmx = e.clientX / window.innerWidth - 0.5; st.tmy = e.clientY / window.innerHeight - 0.5; }, { passive: true });
  function onScroll() { var m = document.documentElement.scrollHeight - window.innerHeight; st.sp = m > 0 ? Math.min(1, Math.max(0, window.scrollY / m)) : 0; }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var cA = new THREE.Color(CY), cB = new THREE.Color(GOLD), cC = new THREE.Color(RED), tmpC = new THREE.Color();
  var clk = new THREE.Clock(), time = 0, lastP = 0;
  function frame() {
    var dt = Math.min(clk.getDelta(), 0.05); time += dt;
    st.p += (st.sp - st.p) * Math.min(1, dt * 4);
    var v = Math.abs(st.sp - lastP) / Math.max(dt, 0.001); lastP = st.sp; st.vel += (Math.min(v, 3) - st.vel) * Math.min(1, dt * 6);
    st.mx += (st.tmx - st.mx) * 0.05; st.my += (st.tmy - st.my) * 0.05;
    var boost = 1 + st.vel * 6, pw = st.power;

    // exploded view follows scroll: 0 -> 1 -> 0 -> 1
    var ex = 0.5 + 0.5 * Math.sin(st.p * Math.PI * 3 - Math.PI / 2);
    ringA.position.z = ex * 1.0; ringB.position.z = -ex * 1.0; ringC.position.z = ex * 2.0; ringD.position.z = -ex * 2.1;
    var rs = reduce ? 0 : 1;
    ringA.rotation.z += dt * 0.5 * boost * rs; ringB.rotation.z -= dt * 0.35 * boost * rs; ringC.rotation.z += dt * 0.25 * boost * rs; ringD.rotation.z -= dt * 0.08 * boost * rs;
    wire.rotation.y += dt * 0.1 * rs; wire.rotation.x += dt * 0.04 * rs; wire.scale.setScalar(1 + ex * 0.12);
    var pulse = 1 + Math.sin(time * 3) * 0.05; coreBall.scale.setScalar(pulse * pw); halo.scale.setScalar(9 * pw * (1 - st.p * 0.45)); halo2.scale.setScalar(15 * pw * (1 - st.p * 0.5));
    [ringA, ringB, ringC, ringD].forEach(function (r, i) { r.scale.setScalar(Math.max(0.001, Math.min(1, pw * 1.6 - i * 0.18))); });

    // nodes + data lines
    for (var n2 = 0; n2 < NN; n2++) {
      var u = nodes[n2].userData; u.a += dt * u.sp * rs;
      var x = Math.cos(u.a) * u.r, z = Math.sin(u.a) * u.r, y = Math.sin(u.a * 2 + n2) * 0.9 + u.tilt * 2;
      nodes[n2].position.set(x, y, z); nodes[n2].rotation.y += dt * 2; nodes[n2].rotation.x += dt;
      lineArr[n2 * 6] = 0; lineArr[n2 * 6 + 1] = 0; lineArr[n2 * 6 + 2] = 0; lineArr[n2 * 6 + 3] = x; lineArr[n2 * 6 + 4] = y; lineArr[n2 * 6 + 5] = z;
    }
    lineGeo.attributes.position.needsUpdate = true;

    // shockwaves
    for (var k = shocks.length - 1; k >= 0; k--) {
      var s2 = shocks[k]; s2.t += dt; var sc = 1 + s2.t * 9; s2.m.scale.set(sc, sc, 1); s2.m.material.opacity = Math.max(0, 0.9 - s2.t * 1.1); s2.m.lookAt(camera.position);
      if (s2.t > 0.85) { reactor.remove(s2.m); shocks.splice(k, 1); }
    }

    // mood: cyan -> gold -> cyan -> red alert at the contact end
    var mood = st.p < 0.5 ? st.p / 0.5 : Math.max(0, 1 - (st.p - 0.5) / 0.3); tmpC.lerpColors(cA, cB, Math.min(1, mood)); if (st.p > 0.85) tmpC.lerp(cC, (st.p - 0.85) / 0.15 * 0.6);
    core.color.copy(tmpC); core.intensity = 120 * pw; beam.material.opacity = 0.05 * pw;
    floorU.uT.value = time; dust.rotation.y += dt * 0.01 * rs;

    reactor.rotation.y = st.mx * 0.7 + time * 0.05 * rs; reactor.rotation.x = st.my * 0.3;


    for (var si = 0; si < NSH; si++) {
      var sd = shardData[si], rr2 = sd.r0 + ex * 3.2 + st.vel * 2.5;
      shObj.position.set(sd.d[0] * rr2, sd.d[1] * rr2, sd.d[2] * rr2); shObj.rotation.set(sd.rx + time * sd.sp * rs, sd.ry + time * sd.sp * 0.7 * rs, 0); shObj.scale.setScalar(sd.s * pw); shObj.updateMatrix(); shardM.setMatrixAt(si, shObj.matrix);
    }
    shardM.instanceMatrix.needsUpdate = true;
    if (!reduce) { glitchT -= dt; if (glitchT < 0) { hit(); glitchT = 3 + Math.random() * 4; } }

    // camera
    var kf = pathAt(st.p), e = 1 - Math.pow(1 - st.intro, 3), ds = camera.aspect < 1 ? 1.45 : 1, far = [0, 2, 40], tp = [0, 0, 0];
    for (var j = 0; j < 3; j++) tp[j] = kf.look[j] + (kf.pos[j] - kf.look[j]) * ds;
    camera.position.set(far[0] + (tp[0] - far[0]) * e + st.mx * 1.4, far[1] + (tp[1] - far[1]) * e - st.my * 0.9, far[2] + (tp[2] - far[2]) * e);
    camera.lookAt(kf.look[0], kf.look[1], kf.look[2]);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  frame();
  intro = function () {
    if (reduce) { return; }
    var tl = gsap.timeline();
    tl.to(st, { intro: 1, duration: 3.2, ease: 'none' }, 0);
    tl.to(st, { power: 1, duration: 2.4, ease: 'power3.out' }, 0.3);
    textIntro(0.4, tl);
  };
  if (started) intro();

  // ---------- Text entrance + reveals ----------
  function textIntro(delay, tl) {
    if (reduce) return;
    tl = tl || gsap.timeline(); delay = delay || 0;
    var h = $('h1'); scramble(h, 1200);
    tl.from('.hero .loc, .hero .full, .hero .roles, .hero .intro, .hero .actions, .hero .readout', { y: 26, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out' }, delay + 0.4);
    tl.from('.top', { y: -50, opacity: 0, duration: 0.8, ease: 'power3.out' }, delay);
  }
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return; io.unobserve(en.target);
        if (en.target.tagName === 'H2') scramble(en.target, 700);
        else gsap.from(en.target, { y: 36, opacity: 0, duration: 0.8, ease: 'power3.out' });
      });
    }, { threshold: 0.15 });
    $$('.sheet h2, .deck .card, .certs li, .linkgrid .card').forEach(function (el) { io.observe(el); });
  }

  // 3D card tilt (mouse only)
  if (!coarse && !reduce) {
    $$('.deck .card').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
        c.style.transform = 'perspective(800px) rotateY(' + (x * 7) + 'deg) rotateX(' + (-y * 7) + 'deg) translateZ(6px)';
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
  }
})();
