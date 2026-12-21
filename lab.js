/* مدار المنذر – مختبر تغيّرات حالة المادة */
(function () {
  const cv = document.getElementById("lab-canvas"), ctx = cv.getContext("2d");
  const slider = document.getElementById("lab-temp");
  const AR = (n) => String(n).replace(/-/g, "−").replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const N = 64, COLS = 8;
  let W = 400, H = 320, P = [], T = +slider.value, hold = 0, running = false;

  function size() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    if (!r.width) return;
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lattice();
  }
  const rad = () => Math.max(6, Math.min(W, H) / 30);
  function lattice() {
    const r = rad(), gap = r * 2.15, rows = Math.ceil(N / COLS);
    const x0 = W / 2 - (gap * (COLS - 1)) / 2, y0 = H - r * 1.6 - gap * (rows - 1);
    P.forEach((p, i) => { p.hx = x0 + (i % COLS) * gap + ((Math.floor(i / COLS) % 2) * gap) / 4; p.hy = y0 + Math.floor(i / COLS) * gap; });
  }
  function init() {
    P = Array.from({ length: N }, () => ({ x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0 }));
    lattice();
    P.forEach((p) => { p.x = p.hx; p.y = p.hy; });
  }
  const phase = () => (T <= 0 ? "solid" : T < 100 ? "liquid" : "gas");
  const TXT = {
    solid: ["صلب (جليد)", "الجسيمات متقاربة جدًا ومرتبة، وتهتز في أماكنها فقط."],
    liquid: ["سائل (ماء)", "الجسيمات متقاربة لكنها تنزلق وتتحرك حول بعضها، لذلك يأخذ السائل شكل الإناء."],
    gas: ["غاز (بخار ماء)", "الجسيمات متباعدة جدًا وتتحرك بسرعة كبيرة في كل الاتجاهات وتملأ الإناء."],
  };
  function ui() {
    const ph = phase();
    document.getElementById("lab-state").textContent = TXT[ph][0];
    document.getElementById("lab-desc").textContent = TXT[ph][1];
    document.getElementById("lab-tval").textContent = AR(T);
    document.getElementById("lab-mark").style.left = "calc(" + ((T + 30) / 160) * 100 + "% - 3px)";
    document.getElementById("lab-flame").style.opacity = hold > 0 ? 1 : 0;
    slider.value = T;
    window.MadarLab = { T, phase: ph };
  }
  function step() {
    const r = rad(), ph = phase();
    const speed = ph === "solid" ? 0 : ph === "liquid" ? 0.6 + (T / 100) * 1.8 : 5 + ((T - 100) / 30) * 3;
    const jit = ph === "solid" ? 0.3 + ((T + 30) / 30) * 1.2 : 0;
    const level = H - (H * 0.5);
    for (const p of P) {
      if (ph === "solid") {
        p.vx += (p.hx - p.x) * 0.15 + (Math.random() - 0.5) * jit; p.vy += (p.hy - p.y) * 0.15 + (Math.random() - 0.5) * jit;
        p.vx *= 0.6; p.vy *= 0.6;
      } else {
        const kick = ph === "gas" ? 0.15 : 0.5; p.vx += (Math.random() - 0.5) * speed * kick; p.vy += (Math.random() - 0.5) * speed * kick;
        if (ph === "liquid") p.vy += 0.25;
        const v = Math.hypot(p.vx, p.vy) || 1; p.vx *= speed / v; p.vy *= speed / v;
      }
      p.x += p.vx; p.y += p.vy;
      if (p.x < r) { p.x = r; p.vx = Math.abs(p.vx); } if (p.x > W - r) { p.x = W - r; p.vx = -Math.abs(p.vx); }
      if (p.y > H - r) { p.y = H - r; p.vy = -Math.abs(p.vy); }
      const top = ph === "liquid" ? level : r;
      if (p.y < top) { p.y += ph === "liquid" ? 1.5 : top - p.y; p.vy = Math.abs(p.vy); }
    }
    if (ph !== "solid") for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = r * 2;
      if (d > 0 && d < m) { const k = (m - d) / d / 2; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; }
    }
  }
  function draw() {
    const r = rad(), ph = phase();
    ctx.clearRect(0, 0, W, H);
    if (ph === "liquid") { ctx.fillStyle = "rgba(90,184,255,.16)"; ctx.fillRect(0, H * 0.5 - r, W, H); }
    for (const p of P) {
      const g = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, r * 0.1, p.x, p.y, r);
      const c = ph === "solid" ? ["#ffffff", "#8fd3ff"] : ph === "liquid" ? ["#d6f1ff", "#3f9dff"] : ["#ffffff", "#c6d2ff"];
      g.addColorStop(0, c[0]); g.addColorStop(1, c[1]);
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fillStyle = g; ctx.fill();
    }
  }
  function setT(v) { T = Math.max(-30, Math.min(130, Math.round(v))); ui(); }
  function loop() {
    if (!running) return;
    if (hold) setT(T + hold);
    step(); draw();
    requestAnimationFrame(loop);
  }
  function holdBtn(id, d) {
    const b = document.getElementById(id);
    const on = (e) => { e.preventDefault(); hold = d; setT(T + d); ui(); }, off = () => { hold = 0; ui(); };
    b.addEventListener("pointerdown", on); ["pointerup", "pointerleave", "pointercancel"].forEach((x) => b.addEventListener(x, off));
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setT(T + d * 5); } });
  }
  holdBtn("lab-heat", 1); holdBtn("lab-cool", -1);
  slider.addEventListener("input", () => setT(+slider.value));
  document.getElementById("lab-reset").addEventListener("click", () => { hold = 0; setT(25); init(); });
  new ResizeObserver(size).observe(cv);
  init(); ui();
  document.addEventListener("madar:view", (e) => {
    const on = e.detail === "lab-matter";
    if (on && !running) { running = true; size(); loop(); } else if (!on) running = false;
  });
  if (location.hash === "#lab-matter") { running = true; requestAnimationFrame(() => { size(); loop(); }); }
})();
