// Nobel lab template (shared by every episode's devices).  One device per page view: index.html?d=<device>&lang=zh|en[&q=0|1|2].
// What the template does, so a device only builds its apparatus:
//   - layout (stage + control panel; phone portrait stacks them, landscape puts the panel right), language, poster
//   - NO WebGL until the reader taps the poster; controls and readouts work before that (the physics is a pure function of the state)
//   - one lab running at a time across every frame of the same site: starting one tells the others (BroadcastChannel) to stop and free
//     their WebGL context; a stopped lab shows its poster again and keeps its control values
//   - pauses when the page is hidden or the stage is scrolled out of view
//   - turn with one finger / mouse drag, zoom with pinch / wheel (OrbitControls, no pan)
//   - quality tier 0/1/2 from the device class, then stepped down while running if frames are slow; the device reads ctx.tier
import * as THREE from "./vendor/three.module.min.js";
import { OrbitControls } from "./vendor/OrbitControls.js";
export { THREE };

const Q = new URLSearchParams(location.search);
const FULL = Q.get("full") === "1";   // the page opened by the full-screen button where the Fullscreen API is missing (iPhone Safari)
export const LANG = (Q.get("lang") || "").toLowerCase() === "en" ? "en" : (Q.get("lang") || "").toLowerCase() === "zh" ? "zh"
  : ((navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en");
export const tr = (s) => (s == null ? "" : typeof s === "string" ? s : (s[LANG] ?? s.en ?? ""));
document.documentElement.lang = LANG === "zh" ? "zh-CN" : "en";

const COMMON = {
  play: { zh: "点一下，开始实验", en: "Tap to start the experiment" },
  note: { zh: "三维画面在点击后才加载", en: "The 3D view loads only after you tap" },
  stopped: { zh: "另一个实验开始了，这个已暂停", en: "Paused: another experiment started" },
  hint: { zh: "拖动旋转 · 双指或滚轮缩放", en: "Drag to turn · pinch or scroll to zoom" },
  max: { zh: "全屏", en: "Full screen" },
  notes: { zh: "说明", en: "Notes" },
  unmax: { zh: "退出全屏", en: "Exit full screen" },
  nogl: { zh: "这台设备不能显示三维画面，下面的读数仍然有效。", en: "This device cannot show the 3D view; the readings below still work." },
};

function initialTier() {
  const qv = Q.get("q"); if (qv !== null && /^[012]$/.test(qv)) return +qv;
  const coarse = matchMedia("(pointer: coarse)").matches, small = Math.min(screen.width, screen.height) < 600;
  const mem = navigator.deviceMemory || 4;
  let t = coarse || small ? 1 : 2;
  if (mem <= 2) t = 0;
  return t;
}
const PIXEL_RATIO = [1, 1.5, 2];

export function startLab(dev) {
  const state = {};
  for (const c of dev.controls) if ("value" in c) state[c.id] = c.value;
  // settings carried over from the embedded lab into the full-screen page (?s=<json>); only known ids, only the same type
  try { const s0 = JSON.parse(Q.get("s") || "{}"); for (const c of dev.controls) if (c.id in s0 && typeof s0[c.id] === typeof state[c.id]) state[c.id] = s0[c.id]; } catch (e) { /* ignore */ }
  document.title = tr(dev.title);
  const root = document.createElement("div"); root.className = "lab"; document.body.appendChild(root);
  const stage = document.createElement("div"); stage.className = "stage"; root.appendChild(stage);
  const panel = document.createElement("div"); panel.className = "panel"; root.appendChild(panel);
  const h = document.createElement("h1"); h.className = "title"; h.textContent = tr(dev.title); panel.appendChild(h);

  // ---- poster (no WebGL) ----
  const poster = document.createElement("button"); poster.className = "poster"; poster.type = "button";
  poster.innerHTML = (dev.poster || "") + '<span class="play"></span><span class="note"></span>';
  poster.querySelector(".play").textContent = tr(COMMON.play); poster.querySelector(".note").textContent = tr(COMMON.note);
  stage.appendChild(poster);
  const hint = document.createElement("div"); hint.className = "hint"; hint.textContent = tr(COMMON.hint); hint.style.display = "none"; stage.appendChild(hint);
  if (FULL) root.classList.add("full");

  // ---- full screen: the Fullscreen API where it works (desktop, Android; an iframe needs allow="fullscreen"),
  //      otherwise (iPhone Safari: only video can go full screen) the same lab in a new page, with the current settings ----
  const maxBtn = document.createElement("button"); maxBtn.type = "button"; maxBtn.className = "max";
  const fsOK = () => !!(document.fullscreenEnabled && document.documentElement.requestFullscreen);
  const setMaxLabel = () => { const on = !!document.fullscreenElement; maxBtn.textContent = on ? "✕" : "⤢"; maxBtn.title = tr(on ? COMMON.unmax : COMMON.max); maxBtn.setAttribute("aria-label", maxBtn.title); };
  maxBtn.onclick = () => {
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (fsOK()) { document.documentElement.requestFullscreen().then(() => start()).catch(() => openFull()); return; }
    openFull();
  };
  function openFull() {
    const u = new URL(location.href); u.searchParams.set("full", "1"); u.searchParams.set("lang", LANG); u.searchParams.set("s", JSON.stringify(state));
    if (!window.open(u.href, "_blank")) location.href = u.href;   // a blocked pop-up: open it in this frame instead
  }
  document.addEventListener("fullscreenchange", setMaxLabel); setMaxLabel();
  if (!FULL) stage.appendChild(maxBtn);

  // ---- controls ----
  const ui = {};
  const changed = () => { for (const c of dev.controls) if (c.type === "select") fillSelect(c); refreshUI(); updateReads(); run?.onState?.(state); };
  function fillSelect(c) {
    const el = ui[c.id], opts = typeof c.options === "function" ? c.options(state) : c.options;
    if (!opts.some((o) => o.v === state[c.id])) state[c.id] = opts[0].v;
    const key = opts.map((o) => o.v).join("|");
    if (el.dataset.key !== key) { el.innerHTML = ""; for (const o of opts) { const op = document.createElement("option"); op.value = o.v; op.textContent = tr(o.label); el.appendChild(op); } el.dataset.key = key; }
    el.value = state[c.id];
  }
  function refreshUI() {
    for (const c of dev.controls) {
      const el = ui[c.id];
      if (c.type === "seg") for (const b of el.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.v === String(state[c.id])));
      if (c.type === "slider") { el.input.value = state[c.id]; el.out.textContent = c.fmt ? c.fmt(state[c.id]) : String(state[c.id]); }
      if (c.type === "toggle") { el.classList.toggle("on", !!state[c.id]); el.textContent = tr(state[c.id] && c.labelOn ? c.labelOn : c.label); el.setAttribute("aria-pressed", String(!!state[c.id])); }
    }
  }
  for (const c of dev.controls) {
    const box = document.createElement("div"); box.className = "ctl";
    if (c.type !== "toggle" && c.label) { const l = document.createElement("label"); l.textContent = tr(c.label); box.appendChild(l); }
    if (c.type === "seg") {
      const s = document.createElement("div"); s.className = "seg";
      for (const o of c.options) { const b = document.createElement("button"); b.type = "button"; b.dataset.v = String(o.v); b.textContent = tr(o.label); b.onclick = () => { state[c.id] = o.v; changed(); }; s.appendChild(b); }
      box.appendChild(s); ui[c.id] = s;
    } else if (c.type === "select") {
      const s = document.createElement("select"); s.onchange = () => { state[c.id] = s.value; changed(); }; box.appendChild(s); ui[c.id] = s;
    } else if (c.type === "slider") {
      const w = document.createElement("div"); w.className = "slider";
      const i = document.createElement("input"); i.type = "range"; i.min = c.min; i.max = c.max; i.step = c.step; i.value = state[c.id];
      const o = document.createElement("output"); w.appendChild(i); w.appendChild(o); box.appendChild(w);
      i.oninput = () => { state[c.id] = +i.value; changed(); }; ui[c.id] = { input: i, out: o };
    } else if (c.type === "toggle") {
      const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.onclick = () => { state[c.id] = !state[c.id]; changed(); }; box.appendChild(b); ui[c.id] = b;
    }
    panel.appendChild(box);
  }
  const reads = document.createElement("div"); reads.className = "reads"; panel.appendChild(reads);
  const rv = {};
  // one row per readout: label left, value right; a value too long for the row wraps onto its own line under the label
  for (const r of dev.readouts) { const row = document.createElement("div"); row.className = "row"; const k = document.createElement("div"); k.className = "k"; k.textContent = tr(r.label); const v = document.createElement("div"); v.className = "v" + (r.cls ? " " + r.cls : ""); row.appendChild(k); row.appendChild(v); reads.appendChild(row); rv[r.id] = v; }
  function updateReads() { const o = dev.read(state); for (const id in rv) rv[id].textContent = o[id] ?? "–"; }
  // sources and model notes: folded by default, opened on a tap
  if (dev.foot) { const d = document.createElement("details"); d.className = "notes"; const s = document.createElement("summary"); s.textContent = tr(COMMON.notes); const f = document.createElement("div"); f.className = "foot"; f.innerHTML = tr(dev.foot); d.appendChild(s); d.appendChild(f); panel.appendChild(d); }
  for (const c of dev.controls) if (c.type === "select") fillSelect(c);
  refreshUI(); updateReads();

  // ---- one running lab at a time ----
  const uid = Math.random().toString(36).slice(2);
  const bc = "BroadcastChannel" in window ? new BroadcastChannel("nobel-lab-active") : null;
  if (bc) bc.onmessage = (e) => { if (e.data && e.data.type === "start" && e.data.uid !== uid && run) stop(true); };

  let run = null;     // the live 3D session
  let tier = initialTier();
  function start() {
    if (run) return;
    if (bc) bc.postMessage({ type: "start", uid });
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: tier > 0, powerPreference: "low-power" }); }
    catch (e) { poster.querySelector(".note").textContent = tr(COMMON.nogl); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, PIXEL_RATIO[tier])); renderer.setClearColor(0x101114, 1); renderer.outputColorSpace = THREE.SRGBColorSpace;
    stage.insertBefore(renderer.domElement, poster); poster.style.display = "none"; hint.style.display = "";
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(dev.view.fov || 32, 1, 0.1, 400);
    cam.position.fromArray(dev.view.pos);
    const controls = new OrbitControls(cam, renderer.domElement);
    controls.target.fromArray(dev.view.target); controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = 0.08;
    controls.minDistance = dev.view.min; controls.maxDistance = dev.view.max; controls.minPolarAngle = dev.view.minPolar ?? 0.15; controls.maxPolarAngle = dev.view.maxPolar ?? 2.0;
    controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };
    controls.update();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x33333d, 1.0));
    const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(-6, 22, 30); scene.add(key);
    const ctx = { THREE, scene, cam, renderer, controls, state, tier, tr, LANG };
    const inst = dev.create(ctx);
    run = { renderer, scene, cam, controls, inst, raf: 0, last: performance.now(), t: 0, times: [], visible: true, onState: (s) => inst.onState?.(s) };
    // view.half = [half width, half height] of the apparatus around the target: until the reader turns or zooms, the camera distance is
    // set so that both fit, whatever the stage's shape (phone portrait needs it much further back than a landscape desktop)
    const fitD = () => { const hv = dev.view.half; if (!hv) return 0; const t = Math.tan(cam.fov * Math.PI / 360); return Math.max(hv[1] / t, hv[0] / (t * cam.aspect)); };
    const fit = () => { const w = stage.clientWidth, hh = stage.clientHeight; renderer.setSize(w, hh, false); cam.aspect = w / Math.max(1, hh); cam.updateProjectionMatrix();
      const d = fitD(); if (d && !run?.userMoved) { const dir = cam.position.clone().sub(controls.target).normalize(); cam.position.copy(controls.target).addScaledVector(dir, d); controls.maxDistance = Math.max(dev.view.max, 1.4 * d); controls.update(); } };
    controls.addEventListener("start", () => { if (run) run.userMoved = true; });
    run.ro = new ResizeObserver(fit); run.ro.observe(stage); fit();
    run.io = new IntersectionObserver((es) => { for (const e of es) run && (run.visible = e.isIntersecting); }); run.io.observe(stage);
    const loop = (now) => {
      if (!run) return;
      run.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - run.last) / 1000); run.last = now;
      if (document.hidden || !run.visible) return;
      run.t += dt;
      run.times.push(dt);
      if (run.times.length >= 120) {                       // step quality down when the median frame is slower than ~45 fps
        const m = run.times.slice().sort((a, b) => a - b)[60]; run.times.length = 0;
        if (run.t > 2 && m > 0.022 && ctx.tier > 0) { ctx.tier = tier = ctx.tier - 1; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, PIXEL_RATIO[tier])); fit(); inst.setTier?.(tier); }
        run.fps = Math.round(1 / m);
      }
      controls.update(); inst.update(dt, run.t, state); renderer.render(scene, cam);
    };
    run.raf = requestAnimationFrame(loop);
  }
  function stop(byOther) {
    if (!run) return;
    cancelAnimationFrame(run.raf); run.ro.disconnect(); run.io.disconnect(); run.controls.dispose(); run.inst.dispose?.();
    run.scene.traverse((o) => { o.geometry?.dispose?.(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach((x) => { x.map?.dispose?.(); x.dispose?.(); }); });
    run.renderer.dispose(); run.renderer.forceContextLoss(); run.renderer.domElement.remove();
    run = null; poster.style.display = ""; hint.style.display = "none";
    poster.querySelector(".note").textContent = tr(byOther ? COMMON.stopped : COMMON.note);
  }
  poster.addEventListener("click", start);
  if (FULL) start();                   // the reader already tapped (the full-screen button) to get here
  window.__lab = { start, stop, state, set(id, v) { state[id] = v; changed(); }, get tier() { return tier; }, get running() { return !!run; }, get fps() { return run?.fps; }, full: FULL, cam: () => (run ? run.cam.position.toArray().map((v) => +v.toFixed(3)) : null), read: () => dev.read(state) };
}
