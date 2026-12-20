(function () {
  "use strict";

  /* ====== EDIT HERE: put your real live URLs ====== */
  var GH = "https://github.com/mdayyuuu-arch";
  var PROJECTS = [
    { n: "AYAAN OS", s: "Live", c: "ai security", d: "Full-stack AI hacker dashboard with four modules: AI Roaster, Recon Engine, Money Tracker and Meme Forge. Built in Termux, powered by Groq LLaMA 3.3 70B.", t: ["React", "Node.js", "Groq AI", "Render"], u: GH + "?tab=repositories", a: "Open live app" },
    { n: "NETGUARD AI", s: "Live", c: "ai security", d: "ML-powered network security dashboard. Real-time packet capture with tshark, anomaly detection and live traffic monitoring.", t: ["Python", "ML", "tshark"], u: GH + "?tab=repositories", a: "Open live dashboard" },
    { n: "RECONIFY", s: "Live", c: "security", d: "Lightweight OSINT recon tool. Subdomain enumeration, tech stack fingerprinting and breach exposure checks from a single CLI command.", t: ["Python", "OSINT", "CLI"], u: GH + "/reconify", a: "View on GitHub" },
    { n: "AYAANKIT PRO", s: "Live", c: "security", d: "SaaS pentesting toolkit: port scanner, vulnerability checker, DNS and SSL tools, subdomain finder and a PDF report generator.", t: ["Python", "Flask", "Render"], u: GH + "?tab=repositories", a: "Open live tool" },
    { n: "FRIDAY AI ASSISTANT", s: "Live", c: "ai", d: "Iron Man inspired assistant. React and Claude API with Gmail and Calendar integration, a HUD interface and voice support.", t: ["React", "Claude API", "MCP"], u: GH + "?tab=repositories", a: "View project" },
    { n: "UDHAARI TRACKER", s: "Live", c: "tools", d: "Friend debt tracker with WhatsApp reminder automation, a JSON ledger and a pending amount tracker.", t: ["Python", "Automation", "CLI"], u: GH + "?tab=repositories", a: "View on GitHub" },
    { n: "FIRE DETECTION", s: "Live", c: "ai vision", d: "Real-time fire detection with computer vision, deployed on Kaggle from the phone. Analyses video streams with an ML model.", t: ["Python", "OpenCV", "Kaggle"], u: GH + "?tab=repositories", a: "View project" },
    { n: "LANE DETECTION", s: "Live", c: "ai vision", d: "Autonomous vehicle lane detection. Processes road footage in real time to find lane markings.", t: ["Python", "OpenCV", "NumPy"], u: GH + "?tab=repositories", a: "View project" },
    { n: "CROWD DETECTION", s: "Building", c: "ai vision", d: "AI crowd density detection for public safety. A deep learning model for real-time crowd level monitoring.", t: ["Python", "OpenCV", "Deep learning"], u: GH + "?tab=repositories", a: "Follow progress" },
    { n: "SMART WALKING STICK", s: "Startup", c: "hardware", d: "IoT walking stick for visually impaired people. ESP32 obstacle detection with haptic feedback, designed for rural India.", t: ["ESP32", "IoT", "Arduino"], u: GH + "?tab=repositories", a: "Learn more" }
  ];
  var CERTS = [
    ["NPTEL, Product Management", "NPTEL, IIT", true],
    ["NPTEL, Ethics in Engineering", "NPTEL, IIT, 2026"],
    ["AWS Cloud Development", "Amazon Web Services, 2026"],
    ["Python Programming", "Amazon Web Services, 2026"],
    ["Tata Data Visualisation", "Forage, Tata Group, 2026"],
    ["Tata iQ GenAI", "Forage, Tata iQ, 2026"],
    ["CNC Programming", "MCET Hyderabad, 2025"],
    ["GitHub Student Pack", "GitHub Education, 2026"]
  ];
  var LINKS = [
    ["GitHub", "mdayyuuu-arch", GH],
    ["LinkedIn", "Mohammed Ayaan", "https://www.linkedin.com/in/mohammed-ayaan01"],
    ["TryHackMe", "top 4% global", "https://tryhackme.com/p/pvt1iamayaan"],
    ["HackerOne", "Mohammed Ayaan", "https://hackerone.com"],
    ["Bugcrowd", "Mohammed Ayaan", "https://bugcrowd.com"],
    ["Instagram", "ayaan_0799", "https://www.instagram.com/ayaan_0799"],
    ["Fiverr", "nomeanno", "https://www.fiverr.com/nomeanno"]
  ];
  var CONTACT = { e: "bWRheWFhbjA3MDJAZ21haWwuY29t", p: "KzkxOTQ5MzE2NDQ3NQ==" };
  /* ================================================ */

  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function safeLink(a, url) {
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    return a;
  }

  /* ---- projects ---- */
  var grid = $("grid"), filters = $("filters"), active = "all";
  var cats = [["all", "All"], ["ai", "AI"], ["security", "Security"], ["vision", "Vision"], ["hardware", "Hardware"], ["tools", "Tools"]];
  function renderGrid() {
    grid.textContent = "";
    PROJECTS.forEach(function (p, i) {
      if (active !== "all" && p.c.split(" ").indexOf(active) < 0) return;
      var c = el("article", "card reveal");
      c.style.transitionDelay = (i % 3) * 80 + "ms";
      var top = el("div", "top");
      top.appendChild(el("h3", "", p.n));
      top.appendChild(el("span", "tag " + p.s, p.s));
      c.appendChild(top);
      c.appendChild(el("p", "", p.d));
      var st = el("div", "stack");
      p.t.forEach(function (x) { st.appendChild(el("i", "", x)); });
      c.appendChild(st);
      c.appendChild(el("span", "go", p.a));
      var cover = safeLink(el("a", "cover"), p.u);
      cover.setAttribute("aria-label", p.n + ": " + p.a);
      c.appendChild(cover);
      grid.appendChild(c);
      observe(c);
      tilt(c);
    });
  }
  cats.forEach(function (k) {
    var b = el("button", "chip", k[1]);
    b.type = "button"; b.setAttribute("aria-pressed", k[0] === "all");
    b.addEventListener("click", function () {
      active = k[0];
      Array.prototype.forEach.call(filters.children, function (x) { x.setAttribute("aria-pressed", x === b); });
      renderGrid();
    });
    filters.appendChild(b);
  });

  /* ---- certs / links ---- */
  var cl = $("certList");
  CERTS.forEach(function (c) {
    var li = el("li", "reveal" + (c[2] ? " new" : ""));
    li.appendChild(el("span", "seal", "\u2713"));
    var d = el("div"); d.appendChild(el("b", "", c[0])); d.appendChild(el("small", "", c[1]));
    li.appendChild(d); cl.appendChild(li); observe(li);
  });
  var lg = $("linkGrid");
  LINKS.forEach(function (l) {
    var a = safeLink(el("a", "lk reveal"), l[2]);
    a.appendChild(el("small", "", l[0])); a.appendChild(el("b", "", l[1]));
    lg.appendChild(a); observe(a);
  });

  /* ---- contact (hidden from scrapers until clicked) ---- */
  var out = $("contactOut");
  function show(kind) {
    var v = atob(CONTACT[kind]); out.textContent = "";
    var a = el("a", "", v);
    a.href = kind === "e" ? "mailto:" + v : "tel:" + v.replace(/\s/g, "");
    out.appendChild(a);
  }
  $("showEmail").addEventListener("click", function () { show("e"); });
  $("showPhone").addEventListener("click", function () { show("p"); });
  $("yr").textContent = new Date().getFullYear();

  /* ---- reveal on scroll ---- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .12 }) : null;
  function observe(n) { if (io) io.observe(n); else n.classList.add("in"); }
  Array.prototype.forEach.call(document.querySelectorAll(".reveal"), observe);

  /* ---- card tilt + spotlight ---- */
  function tilt(c) {
    if (reduce || !window.matchMedia("(hover:hover)").matches) return;
    c.addEventListener("mousemove", function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
      c.style.transform = "perspective(800px) rotateX(" + (.5 - y) * 6 + "deg) rotateY(" + (x - .5) * 8 + "deg) translateY(-4px)";
    });
    c.addEventListener("mouseleave", function () { c.style.transform = ""; });
  }
  renderGrid();

  /* ---- nav, progress, counters, typing ---- */
  var nav = $("nav"), bar = $("bar");
  function onScroll() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? h.scrollTop / max * 100 : 0) + "%";
    nav.classList.toggle("solid", h.scrollTop > 40);
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  Array.prototype.forEach.call(document.querySelectorAll("[data-count]"), function (n) {
    var to = +n.dataset.count, pre = n.dataset.pre || "", suf = n.dataset.suf || "";
    if (reduce) { n.textContent = pre + to + suf; return; }
    var t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min((t - t0) / 1400, 1);
      n.textContent = pre + Math.round(to * (1 - Math.pow(1 - k, 3))) + suf;
      if (k < 1) requestAnimationFrame(step);
    }
    setTimeout(function () { requestAnimationFrame(step); }, 600);
  });

  var roles = ["Full stack AI engineer", "Ethical hacker", "Founder, Mech Fusion", "Builder. From a phone."], ri = 0, ci = 0, del = false, rt = $("role");
  if (reduce) { rt.textContent = roles[0]; }
  else (function type() {
    var w = roles[ri];
    ci += del ? -1 : 1; rt.textContent = w.slice(0, ci);
    var wait = del ? 28 : 65;
    if (!del && ci === w.length) { del = true; wait = 1500; }
    else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; wait = 350; }
    setTimeout(type, wait);
  })();

  /* ---- background music ----
     Default: cinematic ambient pad generated live (no file, no copyright).
     Want your own song? Put it next to index.html as music.mp3 and set MUSIC_FILE = "music.mp3" */
  var MUSIC_FILE = "";
  var snd = $("snd"), playing = false, ctx = null, master = null, audioEl = null, bellTimer = null;
  function startSynth() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 650; lp.Q.value = .7; lp.connect(master);
      var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .07; lg.gain.value = 280;
      lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
      [55, 110, 164.81, 220, 261.63, 329.63].forEach(function (f, i) {
        [-6, 6].forEach(function (d) {
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.type = i < 2 ? "sawtooth" : "triangle"; o.frequency.value = f; o.detune.value = d;
          g.gain.value = i < 2 ? .05 : .035; o.connect(g); g.connect(lp); o.start();
        });
      });
    }
    ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(.55, ctx.currentTime, 1.2);
    var scale = [440, 523.25, 587.33, 659.25, 783.99, 880];
    (function bell() {
      if (!playing) return;
      var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = "sine"; o.frequency.value = scale[Math.floor(Math.random() * scale.length)];
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + 3.2);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 3.4);
      bellTimer = setTimeout(bell, 1800 + Math.random() * 2600);
    })();
    return true;
  }
  function setSound(on) {
    playing = on; snd.setAttribute("aria-pressed", on);
    try {
      if (MUSIC_FILE) {
        if (!audioEl) { audioEl = new Audio(MUSIC_FILE); audioEl.loop = true; audioEl.volume = .5; }
        if (on) audioEl.play(); else audioEl.pause();
      } else if (on) { if (!startSynth()) { playing = false; snd.setAttribute("aria-pressed", false); } }
      else if (ctx) { clearTimeout(bellTimer); master.gain.setTargetAtTime(0, ctx.currentTime, .4); }
    } catch (e) { playing = false; snd.setAttribute("aria-pressed", false); }
  }
  snd.addEventListener("click", function () { setSound(!playing); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && playing) setSound(false); });

  /* ---- enter screen: the tap that unlocks audio ---- */
  var gate = $("gate");
  gate.hidden = false; document.body.classList.add("locked");
  function enter(withSound) {
    if (withSound) setSound(true);
    gate.classList.add("out"); document.body.classList.remove("locked");
    setTimeout(function () { gate.hidden = true; }, 1000);
    $("enterSound").blur();
  }
  $("enterSound").addEventListener("click", function () { enter(true); });
  $("enterSilent").addEventListener("click", function () { enter(false); });
  $("enterSound").focus();

  /* ---- 3D gold particle globe + starfield (plain canvas, no libs) ---- */
  var cv = $("stage"), g = cv.getContext("2d");
  if (!g) return;
  var W, H, DPR, pts = [], stars = [], mx = 0, my = 0, tx = 0, ty = 0, sy = 0;
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR;
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
  }
  function build() {
    pts = []; stars = [];
    var n = innerWidth < 600 ? 260 : 520, ga = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < n; i++) {
      var y = 1 - i / (n - 1) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
      pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
    }
    for (var s = 0; s < 140; s++) stars.push([Math.random(), Math.random(), Math.random() * 1.2 + .2, Math.random() * 6.28]);
  }
  size(); build();
  addEventListener("resize", function () { size(); build(); });
  addEventListener("pointermove", function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  addEventListener("scroll", function () { sy = scrollY; }, { passive: true });
  var ang = 0, last = 0, running = true;
  document.addEventListener("visibilitychange", function () { running = !document.hidden; if (running) requestAnimationFrame(frame); });
  function frame(t) {
    if (!running) return;
    var dt = Math.min((t - last) / 16.7 || 1, 3); last = t;
    mx += (tx - mx) * .05; my += (ty - my) * .05;
    g.clearRect(0, 0, W, H);
    for (var s = 0; s < stars.length; s++) {
      var st = stars[s], a = .25 + .35 * Math.sin(t / 900 + st[3]);
      g.fillStyle = "rgba(243,220,163," + a + ")";
      g.fillRect(st[0] * W, ((st[1] * H - sy * DPR * .05 * st[2]) % H + H) % H, st[2] * DPR, st[2] * DPR);
    }
    if (!reduce) ang += .0035 * dt;
    var mob = innerWidth < 700;
    var R = Math.min(W, H) * (mob ? .3 : .34);
    var cx = W * (mob ? .5 : .72) + mx * 60 * DPR, cy = H * (mob ? .86 : .5 - Math.min(sy, 800) / 4000) + my * 40 * DPR;
    var ca = Math.cos(ang + mx), sa = Math.sin(ang + mx), cb = Math.cos(.35 + my * .5), sb = Math.sin(.35 + my * .5);
    var proj = [];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], x = p[0] * ca + p[2] * sa, z = -p[0] * sa + p[2] * ca, y = p[1] * cb - z * sb;
      z = p[1] * sb + z * cb;
      var k = 1.6 / (2.2 - z);
      proj.push([cx + x * R * k, cy + y * R * k, z]);
    }
    g.lineWidth = DPR * .6;
    for (var a1 = 0; a1 < proj.length; a1 += 2) {
      for (var b = a1 + 1; b < Math.min(a1 + 14, proj.length); b++) {
        var dx = proj[a1][0] - proj[b][0], dy = proj[a1][1] - proj[b][1], d = dx * dx + dy * dy, lim = (R * .17) * (R * .17);
        if (d < lim) {
          var al = (1 - d / lim) * .22 * (proj[a1][2] + 1.3) / 2.3;
          g.strokeStyle = "rgba(212,175,106," + al + ")";
          g.beginPath(); g.moveTo(proj[a1][0], proj[a1][1]); g.lineTo(proj[b][0], proj[b][1]); g.stroke();
        }
      }
    }
    for (var j = 0; j < proj.length; j++) {
      var q = proj[j], depth = (q[2] + 1) / 2;
      g.fillStyle = "rgba(243,220,163," + (.18 + depth * .8) + ")";
      g.beginPath(); g.arc(q[0], q[1], (.6 + depth * 1.8) * DPR, 0, 6.283); g.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
