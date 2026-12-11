/* ============ AYAAN_OS — main engine ============ */
import * as THREE from "three";

const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const COARSE = window.matchMedia("(pointer: coarse)").matches;
const HAS_GSAP = typeof window.gsap !== "undefined";

/* ============ SMOOTH SCROLL (Lenis) ============ */
let lenis = null;
if (!REDUCED && typeof window.Lenis !== "undefined") {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
// anchor links through lenis
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: -60 });
    else el.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
  });
});

/* ============ BOOT SEQUENCE ============ */
const boot = document.getElementById("boot");
const bootTerm = document.getElementById("boot-term");
const bootFill = document.getElementById("boot-fill");
const BOOT_LINES = [
  ["> init AYAAN_OS v3.0", 120],
  ["> loading neural core ......... <span class='ok'>OK</span>", 260],
  ["> mounting /ethical_hacker ...... <span class='ok'>OK</span>", 220],
  ["> injecting G.ONE protocols ..... <span class='ok'>OK</span>", 220],
  ["> access granted. welcome, ayaan.", 300],
];

function finishBoot() {
  if (!boot || boot.dataset.done) return;
  boot.dataset.done = "1";
  if (HAS_GSAP && !REDUCED) {
    gsap.to(boot, {
      yPercent: -100, duration: 0.9, ease: "power4.inOut",
      onComplete: () => { boot.remove(); heroIntro(); },
    });
  } else {
    boot.remove();
    heroIntro();
  }
}

function runBoot() {
  if (!boot) { heroIntro(); return; }
  if (REDUCED) { finishBoot(); return; }
  let i = 0;
  const typeLine = () => {
    if (i >= BOOT_LINES.length) {
      setTimeout(finishBoot, 420);
      return;
    }
    const [html, delay] = BOOT_LINES[i];
    const div = document.createElement("div");
    div.innerHTML = html;
    bootTerm.appendChild(div);
    i++;
    if (HAS_GSAP && bootFill) gsap.fromTo(bootFill, { width: `${((i - 1) / BOOT_LINES.length) * 100}%` },
      { width: `${(i / BOOT_LINES.length) * 100}%`, duration: delay / 1000, ease: "power2.out" });
    setTimeout(typeLine, delay);
  };
  typeLine();
  boot.addEventListener("click", finishBoot, { once: true });
  setTimeout(finishBoot, 5200); // failsafe
}

/* ============ HERO INTRO + SCROLL ANIMATIONS ============ */
if (HAS_GSAP && !REDUCED) gsap.registerPlugin(ScrollTrigger);

function heroIntro() {
  if (!HAS_GSAP || REDUCED) return;
  const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
  tl.fromTo(".nav", { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 })
    .fromTo(".ht-inner", { yPercent: 115 }, { yPercent: 0, duration: 1.15, stagger: 0.12 }, "-=0.45")
    .fromTo(".hero-eyebrow", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7 }, "-=0.8")
    .fromTo(".hero-role", { opacity: 0 }, { opacity: 1, duration: 0.6 }, "-=0.4")
    .fromTo(".hero-cta .btn", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }, "-=0.35")
    .fromTo(".hero-hud, .hero-scroll", { opacity: 0 }, { opacity: 1, duration: 0.9 }, "-=0.4");
}

if (HAS_GSAP && !REDUCED) {
  // reveal-on-scroll
  document.querySelectorAll(".reveal").forEach((el) => {
    gsap.fromTo(el,
      { opacity: 0, y: 48 },
      { opacity: 1, y: 0, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });
  // stagger children of lists
  [[".cert-list .cert", 0.1], [".proj-list .proj", 0.1], [".contact-grid .contact-row", 0.07]].forEach(([sel, st]) => {
    const items = document.querySelectorAll(sel);
    if (!items.length) return;
    gsap.fromTo(items, { opacity: 0, x: -36 }, {
      opacity: 1, x: 0, duration: 0.8, ease: "power3.out", stagger: st,
      scrollTrigger: { trigger: items[0], start: "top 85%", once: true },
    });
  });
}

/* ============ SPLIT-HOVER HEADINGS ============ */
document.querySelectorAll("[data-split]").forEach((h) => {
  const charify = (text) => {
    const word = document.createElement("span");
    word.className = "word";
    [...text].forEach((c) => {
      const ch = document.createElement("span");
      ch.className = "ch";
      ch.innerHTML = `<i>${c}</i><i>${c}</i>`;
      word.appendChild(ch);
    });
    return word;
  };
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(" "));
          else frag.appendChild(charify(part));
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== "BR") {
        walk(child);
      }
    });
  };
  walk(h);
});

/* ============ ROLE TYPER ============ */
const ROLES = [
  "FULL-STACK AI ENGINEER",
  "ETHICAL HACKER",
  "FOUNDER — MECH FUSION CLUB",
  "MECH. ENGINEERING @ MCET",
];
const typedEl = document.getElementById("typed-role");
if (typedEl) {
  if (REDUCED) {
    typedEl.textContent = ROLES[0];
  } else {
    let r = 0, c = 0, deleting = false;
    (function tick() {
      const word = ROLES[r];
      typedEl.textContent = word.slice(0, c);
      let wait = deleting ? 32 : 62;
      if (!deleting && c === word.length) { wait = 1900; deleting = true; }
      else if (deleting && c === 0) { deleting = false; r = (r + 1) % ROLES.length; wait = 350; }
      else c += deleting ? -1 : 1;
      setTimeout(tick, wait);
    })();
  }
}

/* ============ COUNTERS ============ */
document.querySelectorAll(".count").forEach((el) => {
  const target = +el.dataset.count;
  if (REDUCED || !HAS_GSAP) { el.textContent = target; return; }
  const obj = { v: 0 };
  gsap.to(obj, {
    v: target, duration: 1.6, ease: "power2.out",
    onUpdate: () => (el.textContent = Math.round(obj.v)),
    scrollTrigger: { trigger: el, start: "top 90%", once: true },
  });
});

/* ============ MARQUEE ============ */
(function marquee() {
  const track = document.getElementById("marquee-track");
  if (!track) return;
  const chunk = track.children[0];
  for (let i = 0; i < 3; i++) track.appendChild(chunk.cloneNode(true));
  if (REDUCED) return;
  let x = 0;
  const speed = 0.6;
  (function loop() {
    x -= speed;
    if (-x >= chunk.offsetWidth) x += chunk.offsetWidth;
    track.style.transform = `translateX(${x}px)`;
    requestAnimationFrame(loop);
  })();
})();

/* ============ NAV STATE + SCROLL PROGRESS ============ */
const nav = document.getElementById("nav");
const progress = document.getElementById("scroll-progress");
window.addEventListener("scroll", () => {
  nav.classList.toggle("is-scrolled", window.scrollY > 40);
  const h = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${h > 0 ? window.scrollY / h : 0})`;
}, { passive: true });

/* ============ CUSTOM CURSOR ============ */
if (!COARSE && !REDUCED) {
  const dot = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; });
  (function follow() {
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
    dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(follow);
  })();
  document.querySelectorAll("[data-hover]").forEach((el) => {
    el.addEventListener("mouseenter", () => ring.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => ring.classList.remove("is-hover"));
  });
}

/* ============ COPY CONTACT BUTTONS ============ */
[["copy-email", "email-go", "EMAIL"], ["copy-phone", "phone-go", "PHONE"]].forEach(([btnId, goId, label]) => {
  const btn = document.getElementById(btnId);
  const go = document.getElementById(goId);
  if (!btn || !go) return;
  const original = go.textContent;
  btn.addEventListener("click", async () => {
    const text = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(text);
      go.textContent = "✓";
      btn.classList.add("copied");
      setTimeout(() => { go.textContent = original; btn.classList.remove("copied"); }, 1600);
    } catch {
      go.textContent = "✕";
      setTimeout(() => (go.textContent = original), 1600);
    }
  });
});

/* ============ THREE.JS — PARTICLE CORE ============ */
(function initScene() {
  const canvas = document.getElementById("scene");
  if (!canvas) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    canvas.remove(); // CSS atmosphere still carries the look
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(innerWidth, innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04060d, 0.055);
  const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 0, 9);

  const CYAN = new THREE.Color(0x61dff2);
  const BLUE = new THREE.Color(0x2b3cff);

  /* --- particle energy sphere --- */
  const COUNT = 9000;
  const RADIUS = 3.1;
  const pos = new Float32Array(COUNT * 3);
  const col = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    // fibonacci-ish sphere distribution
    const phi = Math.acos(1 - 2 * (i + 0.5) / COUNT);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = RADIUS * (0.92 + Math.random() * 0.16);
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pos[i * 3 + 2] = r * Math.cos(phi);
    const mix = Math.random();
    const c = CYAN.clone().lerp(BLUE, mix * mix);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    seed[i] = Math.random() * 100;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));

  const uniforms = {
    uTime: { value: 0 },
    uSize: { value: 2.6 * Math.min(devicePixelRatio, 1.75) },
  };
  const pMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime;
      uniform float uSize;
      attribute float aSeed;
      attribute vec3 aColor;
      varying float vTw;
      varying vec3 vCol;
      void main() {
        vec3 p = position;
        float w = sin(uTime * 0.9 + aSeed) * 0.5 + 0.5;
        p += normalize(position) * (sin(uTime * 0.7 + aSeed * 3.0) * 0.18);
        p.x += sin(uTime * 0.4 + aSeed) * 0.05;
        p.y += cos(uTime * 0.5 + aSeed * 2.0) * 0.05;
        vTw = w;
        vCol = aColor;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (1.0 + w * 1.6) * (6.5 / -mv.z);
      }`,
    fragmentShader: `
      varying float vTw;
      varying vec3 vCol;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(vCol, a * (0.35 + vTw * 0.65));
      }`,
  });
  const sphere = new THREE.Points(geo, pMat);
  scene.add(sphere);

  /* --- wireframe shells --- */
  const shellMat = new THREE.MeshBasicMaterial({ color: 0x2b3cff, wireframe: true, transparent: true, opacity: 0.16 });
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(RADIUS * 0.72, 1), shellMat);
  scene.add(shell);

  const ringMat = new THREE.MeshBasicMaterial({ color: 0x61dff2, wireframe: true, transparent: true, opacity: 0.22 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(RADIUS * 1.45, 0.012, 8, 120), ringMat);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(RADIUS * 1.75, 0.008, 8, 120), ringMat.clone());
  ring1.rotation.x = Math.PI / 2.4; ring2.rotation.x = Math.PI / 1.7; ring2.rotation.y = 0.6;
  scene.add(ring1, ring2);

  /* --- starfield dust --- */
  const DUST = 500;
  const dPos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST * 3; i++) dPos[i] = (Math.random() - 0.5) * 46;
  const dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
  const dust = new THREE.Points(dGeo, new THREE.PointsMaterial({
    color: 0x61dff2, size: 0.035, transparent: true, opacity: 0.55,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  scene.add(dust);

  /* --- interaction --- */
  let mouseX = 0, mouseY = 0, scrollP = 0;
  if (!COARSE) addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / innerWidth - 0.5) * 2;
    mouseY = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });
  addEventListener("scroll", () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    scrollP = h > 0 ? window.scrollY / h : 0;
  }, { passive: true });

  addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  const clock = new THREE.Clock();
  let visible = true;
  document.addEventListener("visibilitychange", () => (visible = !document.hidden));

  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = clock.getElapsedTime();
    uniforms.uTime.value = t;

    sphere.rotation.y = t * 0.08 + scrollP * 2.2;
    sphere.rotation.x = Math.sin(t * 0.12) * 0.12;
    shell.rotation.y = -t * 0.14;
    shell.rotation.z = t * 0.07;
    ring1.rotation.z = t * 0.22;
    ring2.rotation.z = -t * 0.16;
    dust.rotation.y = t * 0.014;

    // breathing scale
    const s = 1 + Math.sin(t * 0.8) * 0.025;
    sphere.scale.setScalar(s);

    // camera: mouse parallax + scroll dolly
    camera.position.x += (mouseX * 0.9 - camera.position.x) * 0.04;
    camera.position.y += (-mouseY * 0.6 - scrollP * 2.5 - camera.position.y) * 0.04;
    camera.position.z = 9 - scrollP * 1.6;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  if (REDUCED) {
    // single static frame
    uniforms.uTime.value = 4;
    renderer.render(scene, camera);
  } else {
    frame();
  }
})();

/* ============ GLITCH FLICKER ON HERO NAME ============ */
if (!REDUCED) {
  setInterval(() => {
    const inner = document.querySelector(".ht-accent");
    if (!inner || Math.random() > 0.28) return;
    inner.style.textShadow = "1.5px 0 rgba(255,43,106,0.8), -1.5px 0 rgba(97,223,242,0.8), 0 0 42px rgba(97,223,242,0.5)";
    setTimeout(() => (inner.style.textShadow = ""), 90 + Math.random() * 120);
  }, 2600);
}

/* ============ GO ============ */
runBoot();
