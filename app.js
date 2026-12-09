(function () {
  'use strict';

  // Anti-clickjacking (a meta CSP cannot set frame-ancestors)
  try { if (window.top !== window.self) { window.top.location = window.self.location; } } catch (e) { document.body.textContent = ''; }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  // ---------- Split the name into letters for a 3D entrance ----------
  var h1 = $('h1'), word = h1.textContent, letters = [];
  h1.textContent = ''; h1.setAttribute('aria-label', word);
  word.split('').forEach(function (c) {
    var s = document.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true'); s.textContent = c;
    h1.appendChild(s); letters.push(s);
  });

  // ---------- 3D scene ----------
  var canvas = $('#stage'), renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); }
  catch (e) { document.body.classList.add('nogl'); runIntro(null); return; }
  var small = Math.min(window.innerWidth, window.innerHeight) < 700;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  var C = { cy: 0x35f0ff, pink: 0xff3d9a, or: 0xff9a3c, bg: 0x140a30 };
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(C.bg);
  scene.fog = new THREE.Fog(C.bg, 28, 120);
  var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);

  // Lights
  scene.add(new THREE.HemisphereLight(0x8a7bff, 0x1a0a2e, 1.1));
  var sunL = new THREE.DirectionalLight(C.or, 2.0); sunL.position.set(-8, 9, -40); scene.add(sunL);
  var fillL = new THREE.DirectionalLight(0x9fe4ff, 2.2); fillL.position.set(6, 5, 14); scene.add(fillL);
  var glowL = new THREE.PointLight(C.cy, 40, 9, 2); glowL.position.set(0, 0.25, 0); scene.add(glowL);

  // Sky: striped sun + soft halo + stars
  var sun = new THREE.Mesh(new THREE.CircleGeometry(17, 64), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 vUv;void main(){float y=vUv.y;if(y<.5&&mod(y*26.,1.)<(.5-y)*1.5)discard;vec3 top=vec3(1.,.82,.35),bot=vec3(1.,.15,.55);gl_FragColor=vec4(mix(bot,top,smoothstep(.1,.9,y)),1.);}'
  }));
  sun.position.set(0, 11, -130); scene.add(sun);
  var hc = document.createElement('canvas'); hc.width = hc.height = 128;
  var hx = hc.getContext('2d'), hg = hx.createRadialGradient(64, 64, 0, 64, 64, 64);
  hg.addColorStop(0, 'rgba(255,120,70,.85)'); hg.addColorStop(0.4, 'rgba(255,50,140,.28)'); hg.addColorStop(1, 'rgba(255,50,140,0)');
  hx.fillStyle = hg; hx.fillRect(0, 0, 128, 128);
  var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.scale.set(110, 110, 1); halo.position.set(0, 11, -129); scene.add(halo);
  var NS = small ? 500 : 1100, sp = new Float32Array(NS * 3);
  for (var i = 0; i < NS; i++) {
    var a = Math.random() * Math.PI * 2, r = 150 + Math.random() * 40;
    sp[i * 3] = Math.cos(a) * r; sp[i * 3 + 1] = 12 + Math.random() * 90; sp[i * 3 + 2] = -Math.abs(Math.sin(a)) * r - 20;
  }
  var sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })));

  // Ground grid (shader) + road
  var gridU = { uOff: { value: 0 } };
  var ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.ShaderMaterial({
    uniforms: gridU, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'varying vec3 vW;uniform float uOff;void main(){vec2 p=vec2(vW.x,vW.z-uOff)/4.;vec2 f=fract(p);vec2 d=min(f,1.-f);float l=1.-smoothstep(0.,.045,min(d.x,d.y));float dist=length(vW.xz);float fade=1.-smoothstep(30.,120.,dist);vec3 c=mix(vec3(.2,.94,1.),vec3(1.,.24,.6),smoothstep(10.,90.,dist));gl_FragColor=vec4(c,l*fade*.85);}'
  }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; scene.add(ground);
  var road = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 300), new THREE.MeshStandardMaterial({ color: 0x0d0e22, roughness: 0.92, metalness: 0.05 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -90); scene.add(road);
  [-3.7, 3.7].forEach(function (x) {
    var e = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 300), new THREE.MeshBasicMaterial({ color: x < 0 ? C.cy : C.pink }));
    e.rotation.x = -Math.PI / 2; e.position.set(x, 0.02, -90); scene.add(e);
  });

  // World pieces that scroll toward the camera
  var moving = [], SPAN = 180, ND = 36, dashes = [];
  var dashGeo = new THREE.PlaneGeometry(0.2, 2.4), dashMat = new THREE.MeshBasicMaterial({ color: 0xf3eefc });
  for (var d = 0; d < ND; d++) {
    var dm = new THREE.Mesh(dashGeo, dashMat); dm.rotation.x = -Math.PI / 2; dm.position.set(0, 0.025, 20 - d * (SPAN / ND)); scene.add(dm); dashes.push(dm);
  }
  var NP = small ? 26 : 44;
  for (var k = 0; k < NP; k++) {
    var g = new THREE.Group(), h = 3 + Math.random() * 15, side = k % 2 ? 1 : -1, neon = Math.random() < 0.5 ? C.cy : C.pink;
    var body = new THREE.Mesh(new THREE.BoxGeometry(1 + Math.random() * 1.6, h, 1 + Math.random() * 1.6), new THREE.MeshStandardMaterial({ color: 0x1b1038, roughness: 0.5, metalness: 0.5 }));
    body.position.y = h / 2; g.add(body);
    var cap = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.18, 1.2), new THREE.MeshBasicMaterial({ color: neon })); cap.position.y = h + 0.09; cap.scale.set(1.3, 1, 1.3); g.add(cap);
    var band = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 1.5), new THREE.MeshBasicMaterial({ color: neon })); band.position.y = h * 0.6; band.scale.set(1.25, 1, 1.25); g.add(band);
    g.position.set(side * (7 + Math.random() * 24), 0, 20 - (k / NP) * SPAN); scene.add(g); moving.push(g);
  }
  for (var q = 0; q < 12; q++) {
    var fl = new THREE.Mesh(new THREE.OctahedronGeometry(0.6 + Math.random() * 0.9), new THREE.MeshBasicMaterial({ color: q % 2 ? C.cy : C.or, wireframe: true }));
    fl.position.set((Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 18), 3 + Math.random() * 9, 20 - (q / 12) * SPAN); fl.userData.fl = true; scene.add(fl); moving.push(fl);
  }

  // ---------- The rover (solid, lit, Ackermann steering) ----------
  var rover = new THREE.Group(); scene.add(rover);
  var L = 2.3, W = 1.95, R = 0.45;
  var mBody = new THREE.MeshStandardMaterial({ color: 0x3b4d96, metalness: 0.45, roughness: 0.38, emissive: 0x0a1030, emissiveIntensity: 0.6 });
  var mDark = new THREE.MeshStandardMaterial({ color: 0x0b0d18, metalness: 0.4, roughness: 0.6 });
  var mCy = new THREE.MeshBasicMaterial({ color: C.cy }), mPk = new THREE.MeshBasicMaterial({ color: C.pink }), mOr = new THREE.MeshStandardMaterial({ color: C.or, emissive: C.or, emissiveIntensity: 0.9 });
  function mesh(geo, mat, x, y, z, parent) { var m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); (parent || rover).add(m); return m; }
  mesh(new THREE.BoxGeometry(1.7, 0.34, 3.5), mBody, 0, 0.72, 0);
  var cabin = mesh(new THREE.CylinderGeometry(0.62, 0.95, 0.42, 4), mBody, 0, 1.08, -0.35); cabin.rotation.y = Math.PI / 4; cabin.scale.set(1.0, 1, 1.55);
  var hood = mesh(new THREE.CylinderGeometry(0.6, 0.98, 0.2, 4), mBody, 0, 0.95, 1.15); hood.rotation.y = Math.PI / 4; hood.scale.set(1.05, 1, 0.95);
  mesh(new THREE.BoxGeometry(1.74, 0.07, 3.54), mDark, 0, 0.55, 0);
  [-0.88, 0.88].forEach(function (x) { mesh(new THREE.BoxGeometry(0.04, 0.05, 3.2), mCy, x, 0.72, 0); });
  mesh(new THREE.BoxGeometry(1.2, 0.08, 0.1), mCy, 0, 0.78, 1.76);
  mesh(new THREE.BoxGeometry(1.2, 0.08, 0.1), mPk, 0, 0.78, -1.76);
  var windshield = mesh(new THREE.BoxGeometry(0.9, 0.14, 0.9), new THREE.MeshStandardMaterial({ color: 0x06121f, metalness: 1, roughness: 0.05 }), 0, 1.2, 0.2); windshield.rotation.x = -0.35;
  // lidar tower
  mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.3, 12), mDark, 0, 1.4, -0.7);
  var lidar = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.18, 24), mOr, 0, 1.64, -0.7);
  var sweep = new THREE.Mesh(new THREE.CircleGeometry(7, 40, 0, 0.7), new THREE.MeshBasicMaterial({ color: C.cy, transparent: true, opacity: 0.16, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  sweep.rotation.x = -Math.PI / 2; sweep.position.set(0, 1.66, -0.7); rover.add(sweep);
  var head = new THREE.SpotLight(0xcfeeff, 0, 40, 0.5, 0.6, 1.4); head.position.set(0, 0.85, 1.7); head.target.position.set(0, 0, 14); rover.add(head); rover.add(head.target);
  // wheels
  var wheelGeo = new THREE.CylinderGeometry(R, R, 0.36, 30); wheelGeo.rotateZ(Math.PI / 2);
  var rimGeo = new THREE.CylinderGeometry(0.29, 0.29, 0.38, 6); rimGeo.rotateZ(Math.PI / 2);
  var hubGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.4, 12); hubGeo.rotateZ(Math.PI / 2);
  var tire = new THREE.MeshStandardMaterial({ color: 0x090a12, roughness: 0.85, metalness: 0.1 });
  var spins = [], pivots = {};
  [['fl', -1, 1], ['fr', 1, 1], ['rl', -1, -1], ['rr', 1, -1]].forEach(function (w) {
    var piv = new THREE.Group(); piv.position.set(w[1] * W / 2, R, w[2] * L / 2); rover.add(piv);
    var spin = new THREE.Group(); piv.add(spin);
    spin.add(new THREE.Mesh(wheelGeo, tire));
    spin.add(new THREE.Mesh(rimGeo, mOr));
    spin.add(new THREE.Mesh(hubGeo, mDark));
    spins.push(spin); pivots[w[0]] = piv;
  });
  // under-glow disc
  var gc = document.createElement('canvas'); gc.width = gc.height = 128;
  var gx = gc.getContext('2d'), gg = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gg.addColorStop(0, 'rgba(53,240,255,.8)'); gg.addColorStop(1, 'rgba(53,240,255,0)'); gx.fillStyle = gg; gx.fillRect(0, 0, 128, 128);
  var disc = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.7 }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.04; scene.add(disc);

  // ---------- Camera path (scroll drives the camera around the rover) ----------
  var KF = [
    { p: 0.00, pos: [4.6, 1.9, 8.2], look: [0, 0.8, 0.4] },
    { p: 0.22, pos: [9.2, 1.6, 2.2], look: [0, 0.8, 0] },
    { p: 0.45, pos: [3.5, 8.0, 6.0], look: [0, 0.2, 0] },
    { p: 0.70, pos: [-6.2, 1.5, -6.8], look: [0, 0.9, 0] },
    { p: 1.00, pos: [-3.5, 2.6, 9.5], look: [0, 0.9, -1] }
  ];
  function ease(t) { return t * t * (3 - 2 * t); }
  function pathAt(p) {
    var i = 0; while (i < KF.length - 2 && p > KF[i + 1].p) i++;
    var a = KF[i], b = KF[i + 1], t = ease(Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p))));
    var o = { pos: [], look: [] };
    for (var j = 0; j < 3; j++) { o.pos[j] = a.pos[j] + (b.pos[j] - a.pos[j]) * t; o.look[j] = a.look[j] + (b.look[j] - a.look[j]) * t; }
    return o;
  }

  function layout() {
    var w = window.innerWidth, h = window.innerHeight, wide = w > 900;
    renderer.setSize(w, h); camera.aspect = w / h;
    // shift the subject: right on desktop, up on phones (text sits below)
    if (wide) camera.setViewOffset(w, h, -w * 0.2, 0, w, h);
    else camera.setViewOffset(w, h, 0, h * 0.24, w, h);
    camera.updateProjectionMatrix();
  }
  layout(); window.addEventListener('resize', layout);

  var st = { intro: reduce ? 1 : 0, head: reduce ? 1 : 0, p: 0, sp: 0, mx: 0, my: 0, tmx: 0, tmy: 0 };
  window.addEventListener('pointermove', function (e) { st.tmx = e.clientX / window.innerWidth - 0.5; st.tmy = e.clientY / window.innerHeight - 0.5; }, { passive: true });
  function onScroll() { var m = document.documentElement.scrollHeight - window.innerHeight; st.sp = m > 0 ? Math.min(1, Math.max(0, window.scrollY / m)) : 0; }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var colA = new THREE.Color(C.cy), colB = new THREE.Color(C.pink), tmp = new THREE.Color();
  var clock = new THREE.Clock(), t = 0, spinA = 0, SPEED = reduce ? 0 : 16;
  function frame() {
    var dt = Math.min(clock.getDelta(), 0.05); t += dt;
    st.p += (st.sp - st.p) * Math.min(1, dt * 4); st.mx += (st.tmx - st.mx) * 0.05; st.my += (st.tmy - st.my) * 0.05;

    // world scroll
    gridU.uOff.value += SPEED * dt;
    dashes.forEach(function (m) { m.position.z += SPEED * dt; if (m.position.z > 22) m.position.z -= SPAN; });
    moving.forEach(function (m) {
      m.position.z += SPEED * dt; if (m.position.z > 24) m.position.z -= SPAN;
      if (m.userData.fl) { m.rotation.x += dt * 0.8; m.rotation.y += dt * 1.1; }
    });

    // Ackermann steering: centre angle d, turn radius Rt = L / tan(d)
    var d = reduce ? 0.2 : 0.34 * Math.sin(t * 0.55), ad = Math.abs(d), inner = 0, outer = 0;
    if (ad > 0.001) { var Rt = L / Math.tan(ad); inner = Math.atan(L / (Rt - W / 2)); outer = Math.atan(L / (Rt + W / 2)); }
    var sg2 = d >= 0 ? 1 : -1;
    pivots.fl.rotation.y = sg2 * (sg2 > 0 ? outer : inner); pivots.fr.rotation.y = sg2 * (sg2 > 0 ? inner : outer);
    spinA += SPEED * dt / R; spins.forEach(function (s) { s.rotation.x = spinA; });
    rover.rotation.y = d * 0.1; rover.rotation.z = -d * 0.035; rover.position.y = Math.sin(t * 7) * 0.008;
    lidar.rotation.y = t * 3; sweep.rotation.z = -t * 2.4;

    // lights follow scroll mood
    tmp.lerpColors(colA, colB, st.p); glowL.color.copy(tmp);
    head.intensity = st.head * 90;

    // camera
    var k = pathAt(st.p), e = 1 - Math.pow(1 - st.intro, 3);
    var far = [14, 5, 30];
    var ds = camera.aspect < 1 ? 1.7 : 1, tp = [0, 0, 0];
    for (var j = 0; j < 3; j++) tp[j] = k.look[j] + (k.pos[j] - k.look[j]) * ds;
    camera.position.set(
      far[0] + (tp[0] - far[0]) * e + st.mx * 1.6,
      far[1] + (tp[1] - far[1]) * e - st.my * 0.9,
      far[2] + (tp[2] - far[2]) * e
    );
    camera.lookAt(k.look[0], k.look[1], k.look[2]);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  frame();
  runIntro(st);

  // ---------- Entrance + interactions ----------
  function runIntro(s) {
    if (reduce) { return; }
    var tl = gsap.timeline({ delay: 0.2 });
    if (s) {
      tl.to(s, { intro: 1, duration: 3, ease: 'none' }, 0);
      tl.to(s, { head: 1, duration: 0.6, ease: 'steps(6)' }, 1.2);
    }
    tl.from(letters, { rotationX: -110, y: 90, opacity: 0, transformOrigin: '50% 100% -60px', duration: 1.3, stagger: 0.1, ease: 'expo.out' }, 0.5);
    tl.from('.hero .status, .hero .roles, .hero .intro, .hero .actions, .hero .titleblock', { y: 30, opacity: 0, duration: 1, stagger: 0.14, ease: 'power3.out' }, 1.3);
    tl.from('.top', { y: -60, opacity: 0, duration: 0.9, ease: 'power3.out' }, 1.0);
  }

  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return; io.unobserve(en.target);
        gsap.from(en.target, { rotationX: -55, y: 50, opacity: 0, transformOrigin: '50% 100%', duration: 1, ease: 'power3.out' });
      });
    }, { threshold: 0.12 });
    $$('.sheet h2, .register li, .certs li, .linkgrid > div').forEach(function (el) { io.observe(el); });
  }

  // 3D card tilt
  if (!small && !reduce) {
    $$('.register li').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
        c.style.transform = 'perspective(800px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 8) + 'deg) translateZ(8px)';
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
  }
})();
