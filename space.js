/* مدار المنذر – الفضاء 3D: ثمانية مشاهد (Canvas بدون مكتبات) */
(function () {
  const cv = document.getElementById("space-canvas"), ctx = cv.getContext("2d");
  const pcv = document.getElementById("phase-canvas"), pctx = pcv.getContext("2d");
  const $ = (id) => document.getElementById(id);
  const AR = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const DEG = Math.PI / 180;
  let W = 600, H = 450, running = false, playing = true, last = 0;

  const PLANETS = [
    ["عطارد", "#b9b2a8", 2.6, 55, 0.24], ["الزهرة", "#f3cf8a", 4.6, 78, 0.62], ["الأرض", "#3f8cff", 4.8, 104, 1],
    ["المريخ", "#e0603e", 3.6, 130, 1.88], ["المشتري", "#e3b37e", 13, 182, 11.86], ["زحل", "#f0d79a", 11, 236, 29.46],
    ["أورانوس", "#93e3ea", 7.5, 282, 84], ["نبتون", "#4f74ff", 7.2, 322, 164.8],
  ].map(([name, color, size, orbit, period], i) => ({ name, color, size: size * 1.35, orbit, period, a: i * 0.9 }));

  const SCENES = {
    solar: { yaw: 0, pitch: 55, zoom: 1, span: 700, D: 1400, speed: 30,
      title: "النظام الشمسي", desc: "ثمانية كواكب تدور حول الشمس. الكواكب القريبة تكمل دورتها أسرع من البعيدة." },
    moon: { yaw: 0, pitch: 80, zoom: 1, span: 420, D: 1000, speed: 30,
      title: "أطوار القمر", desc: "ضوء الشمس يأتي من اليمين. نصف القمر مضاء دائمًا، لكن ما نراه منه من الأرض يتغير مع موقعه في مداره." },
    day: { yaw: -25, pitch: 18, zoom: 1, span: 380, D: 1000, speed: 30,
      title: "تعاقب الليل والنهار", desc: "تدور الأرض حول محورها مرة كل ٢٤ ساعة تقريبًا، فيكون الجانب المقابل للشمس نهارًا والآخر ليلًا." },
    seasons: { yaw: -20, pitch: 24, zoom: 1, span: 700, D: 1400, speed: 30, param: 172,
      title: "الفصول الأربعة", desc: "محور الأرض مائل ويبقى متجهًا إلى الجهة نفسها في الفضاء. عندما يميل نصف الكرة الشمالي نحو الشمس يكون الصيف في البحرين، وعندما يميل بعيدًا عنها يكون الشتاء." },
    eclipse: { yaw: -15, pitch: 22, zoom: 1, span: 760, D: 1600, speed: 30, param: 180, tilt: false,
      title: "الخسوف والكسوف", desc: "كسوف الشمس: يمر القمر بين الشمس والأرض فيحجب ضوء الشمس. خسوف القمر: تقع الأرض بين الشمس والقمر فيدخل القمر في ظل الأرض." },
    shadow: { yaw: -30, pitch: 32, zoom: 1, span: 430, D: 1200, speed: 30, param: 9, decl: 0,
      title: "الظل خلال اليوم", desc: "تتحرك الشمس ظاهريًا في السماء من الشرق إلى الغرب بسبب دوران الأرض، فيتغير طول ظل العصا واتجاهه. يكون الظل أقصر ما يمكن عند الظهر." },
    zodiac: { yaw: 0, pitch: 62, zoom: 1, span: 720, D: 1600, speed: 30, param: 80,
      title: "البروج السماوية", desc: "عندما تدور الأرض حول الشمس، تبدو الشمس لنا أمام مجموعة نجمية مختلفة كل شهر تقريبًا. هذه المجموعات الاثنتا عشرة هي البروج السماوية." },
    planets: { yaw: 0, pitch: 0, zoom: 1, span: 400, D: 1000, speed: 30, flat: true, pick: 2,
      title: "قارن بين الكواكب", desc: "الكواكب مرسومة هنا بأحجامها الحقيقية بالنسبة لبعضها. اضغط على كوكب لتعرف معلومات عنه." },
  };
  const DEF = JSON.parse(JSON.stringify(SCENES));
  const SPIN0 = -1.58;
  let scene = "solar", cam = SCENES.solar, moonA = 90, spin = SPIN0, t = 0;

  /* ---------- الإسقاط ---------- */
  function rot(x, y, z) {
    const cy = Math.cos(cam.yaw * DEG), sy = Math.sin(cam.yaw * DEG), cp = Math.cos(cam.pitch * DEG), sp = Math.sin(cam.pitch * DEG);
    const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
  }
  function proj(x, y, z) {
    const [X, Y, Z] = rot(x, y, z), s = (Math.min(W, H) / cam.span) * cam.zoom, k = cam.D / Math.max(cam.D - Z, 50);
    return { x: W / 2 + X * s * k, y: H / 2 - Y * s * k, k: s * k, z: Z };
  }
  /* كرة مضاءة: L اتجاه الضوء في فضاء الكاميرا (x يمين، y أعلى، z نحو الناظر) */
  function litSphere(c, x, y, r, L, lit, dark) {
    const n = Math.hypot(L[0], L[1], L[2]) || 1, lx = L[0] / n, ly = L[1] / n, lz = L[2] / n, a = Math.hypot(lx, ly);
    c.save(); c.translate(x, y); c.rotate(Math.atan2(-ly, lx));
    c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = dark; c.fill();
    if (a < 1e-4) { if (lz > 0) { c.fillStyle = lit; c.fill(); } }
    else {
      c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
      for (let i = 0; i <= 40; i++) { const yy = r - (2 * r * i) / 40; c.lineTo(-lz * Math.sqrt(Math.max(r * r - yy * yy, 0)), yy); }
      c.closePath();
      const g = c.createRadialGradient(r * 0.45, -r * 0.2, r * 0.1, 0, 0, r * 1.1);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.25, lit); g.addColorStop(1, lit);
      c.fillStyle = g; c.fill();
    }
    c.restore();
  }
  const lightTo = (px, py, pz, sx, sy, sz) => rot(sx - px, sy - py, sz - pz);
  function polyline(pts, style, w) {
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.strokeStyle = style; ctx.lineWidth = w; ctx.stroke();
  }
  function circlePts(cx, cz, R, n = 120) { const a = []; for (let i = 0; i <= n; i++) { const t = (i / n) * 2 * Math.PI; a.push(proj(cx + R * Math.cos(t), 0, cz - R * Math.sin(t))); } return a; }
  function label(p, text, dy) {
    if (!$("show-labels").checked) return;
    ctx.font = "700 14px 'Baloo Bhaijaan 2',Tahoma,sans-serif"; ctx.textAlign = "center"; ctx.direction = "rtl";
    ctx.lineWidth = 4; ctx.strokeStyle = "#0b0e26"; ctx.strokeText(text, p.x, p.y + dy); ctx.fillStyle = "#fff"; ctx.fillText(text, p.x, p.y + dy);
  }
  function sunAt(p, r) {
    const g = ctx.createRadialGradient(p.x, p.y, r * 0.2, p.x, p.y, r * 2.6);
    g.addColorStop(0, "rgba(255,210,63,.8)"); g.addColorStop(1, "rgba(255,210,63,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.6, 0, 7); ctx.fill();
    const g2 = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.1, p.x, p.y, r);
    g2.addColorStop(0, "#fff7c2"); g2.addColorStop(0.6, "#ffd23f"); g2.addColorStop(1, "#ff8a2a");
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
  }

  /* ---------- المشاهد ---------- */
  function drawSolar() {
    PLANETS.forEach((p) => polyline(circlePts(0, 0, p.orbit), "rgba(255,255,255,.18)", 1));
    const items = PLANETS.map((p) => { const x = p.orbit * Math.cos(p.a), z = -p.orbit * Math.sin(p.a); return { p, x, z, s: proj(x, 0, z) }; });
    const sun = proj(0, 0, 0);
    const list = items.map((i) => ({ z: i.s.z, f: () => drawPlanet(i) })).concat([{ z: sun.z, f: () => { sunAt(sun, 24 * sun.k); label(sun, "الشمس", 24 * sun.k + 18); } }]);
    list.sort((a, b) => a.z - b.z).forEach((i) => i.f());
  }
  function drawPlanet({ p, x, z, s }) {
    const r = Math.max(p.size * s.k, 2), L = lightTo(x, 0, z, 0, 0, 0);
    if (p.name === "زحل") ring(x, z, p.size, s, true);
    litSphere(ctx, s.x, s.y, r, L, p.color, "#151a3c");
    if (p.name === "زحل") ring(x, z, p.size, s, false);
    label(s, p.name, r + 16);
  }
  function ring(x, z, size, s, back) {
    const pts = []; for (let i = 0; i <= 60; i++) { const t = (i / 60) * 2 * Math.PI; const q = proj(x + size * 2 * Math.cos(t), 0, z + size * 2 * Math.sin(t)); if ((q.z < s.z) === back) pts.push(q); else if (pts.length) { polyline(pts.splice(0), "rgba(240,215,154,.8)", Math.max(2, size * 0.5 * s.k)); } }
    if (pts.length) polyline(pts, "rgba(240,215,154,.8)", Math.max(2, size * 0.5 * s.k));
  }
  function sunRays(x0 = 330, x1 = 250) {
    for (let i = -2; i <= 2; i++) {
      const a = proj(x0, 0, i * 70), b = proj(x1, 0, i * 70);
      ctx.strokeStyle = "rgba(255,210,63,.75)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      const ang = Math.atan2(b.y - a.y, b.x - a.x); ctx.beginPath(); ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x - 10 * Math.cos(ang - 0.5), b.y - 10 * Math.sin(ang - 0.5)); ctx.lineTo(b.x - 10 * Math.cos(ang + 0.5), b.y - 10 * Math.sin(ang + 0.5)); ctx.closePath(); ctx.fillStyle = "rgba(255,210,63,.9)"; ctx.fill();
    }
    const s = proj((x0 + x1) / 2, 0, -150); label(s, "ضوء الشمس", -14);
  }
  const SUN = [5000, 0, 0];
  function drawMoonScene() {
    sunRays();
    polyline(circlePts(0, 0, 160), "rgba(255,255,255,.25)", 1.5);
    const mx = 160 * Math.cos(moonA * DEG), mz = -160 * Math.sin(moonA * DEG);
    const e = proj(0, 0, 0), m = proj(mx, 0, mz);
    const items = [
      { z: e.z, f: () => { litSphere(ctx, e.x, e.y, 38 * e.k, lightTo(0, 0, 0, ...SUN), "#3f8cff", "#0f1d4a"); label(e, "الأرض", 38 * e.k + 18); } },
      { z: m.z, f: () => { litSphere(ctx, m.x, m.y, 14 * m.k, lightTo(mx, 0, mz, ...SUN), "#e8e8f0", "#23263f"); label(m, "القمر", 14 * m.k + 16); } },
    ];
    items.sort((a, b) => a.z - b.z).forEach((i) => i.f());
    ctx.setLineDash([5, 6]); polyline([e, m], "rgba(63,215,181,.6)", 1.5); ctx.setLineDash([]);
  }
  const BAH = [26.0 * DEG, 50.5 * DEG];
  const surf = (lat, lon, R) => [R * Math.cos(lat) * Math.cos(lon + spin), R * Math.sin(lat), -R * Math.cos(lat) * Math.sin(lon + spin)];
  function drawDay() {
    sunRays(260, 175);
    const R = 120, c = proj(0, 0, 0), r = R * c.k;
    ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7);
    const g = ctx.createRadialGradient(c.x - r * 0.3, c.y - r * 0.3, r * 0.1, c.x, c.y, r); g.addColorStop(0, "#7fc0ff"); g.addColorStop(1, "#1f5fd0");
    ctx.fillStyle = g; ctx.fill();
    const vis = (lat, lon) => { const [x, y, z] = surf(lat, lon, R); const p = proj(x, y, z); return { p, v: rot(x, y, z)[2] > 0 }; };
    const seg = (pts) => { let run = []; for (const q of pts) { if (q.v) run.push(q.p); else { if (run.length > 1) polyline(run, "rgba(255,255,255,.35)", 1.2); run = []; } } if (run.length > 1) polyline(run, "rgba(255,255,255,.35)", 1.2); };
    for (let lon = 0; lon < 360; lon += 30) seg(Array.from({ length: 37 }, (_, i) => vis((-90 + i * 5) * DEG, lon * DEG)));
    for (const lat of [-60, -30, 0, 30, 60]) seg(Array.from({ length: 73 }, (_, i) => vis(lat * DEG, i * 5 * DEG)));
    // الليل
    ctx.save(); ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.clip();
    const L = lightTo(0, 0, 0, ...SUN), n = Math.hypot(...L), lx = L[0] / n, ly = L[1] / n, lz = L[2] / n;
    ctx.translate(c.x, c.y); ctx.rotate(Math.atan2(-ly, lx));
    ctx.beginPath(); ctx.arc(0, 0, r + 2, 0, 7);
    ctx.moveTo(0, -r); ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
    for (let i = 0; i <= 40; i++) { const yy = r - (2 * r * i) / 40; ctx.lineTo(-lz * Math.sqrt(Math.max(r * r - yy * yy, 0)), yy); }
    ctx.fillStyle = "rgba(5,8,30,.68)"; ctx.fill("evenodd"); ctx.restore();
    // البحرين
    const b = vis(BAH[0], BAH[1]);
    const w = surf(BAH[0], BAH[1], R), isDay = w[0] > 0;
    if (b.v) { ctx.beginPath(); ctx.arc(b.p.x, b.p.y, 7, 0, 7); ctx.fillStyle = "#ce1126"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#fff"; ctx.stroke(); label(b.p, "البحرين", -14); }
    const ang = Math.atan2(-w[2], w[0]) / DEG, hr = ((12 + ang / 15) % 24 + 24) % 24;
    const hh = Math.floor(hr), mm = Math.floor((hr - hh) * 60);
    $("space-info").textContent = (isDay ? "نهار في البحرين" : "ليل في البحرين") + " — الساعة الشمسية " + AR(String(hh).padStart(2, "0")) + ":" + AR(String(mm).padStart(2, "0"));
    window.MadarSpace.bahrainDay = isDay;
  }
  /* القمر كما يُرى من الأرض (نصف الكرة الشمالي) */
  const PHASES = ["محاق", "هلال متزايد", "تربيع أول", "أحدب متزايد", "بدر", "أحدب متناقص", "تربيع أخير", "هلال متناقص"];
  const phaseName = (a) => PHASES[Math.round((((a % 360) + 360) % 360) / 45) % 8];
  function drawPhase() {
    const s = 300; pctx.clearRect(0, 0, s, s);
    litSphere(pctx, s / 2, s / 2, s * 0.42, [Math.sin(moonA * DEG), 0, -Math.cos(moonA * DEG)], "#f1f1f6", "#20233c");
    const day = (moonA / 360) * 29.5;
    $("space-info").textContent = phaseName(moonA) + " — اليوم " + AR(Math.round(day)) + " من الشهر القمري";
  }


  /* ---------- مشاهد إضافية ---------- */
  const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  const MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function dateName(d) { d = Math.round(d); let m = 0; while (m < 11 && d > MD[m]) { d -= MD[m]; m++; } return AR(d) + " " + MONTHS[m]; }
  const LAT = 26.07;
  const decl = (d) => 23.44 * Math.sin((2 * Math.PI * (d - 80)) / 365);
  function season(d) { return d >= 80 && d < 172 ? "الربيع" : d >= 172 && d < 266 ? "الصيف" : d >= 266 && d < 355 ? "الخريف" : "الشتاء"; }
  const TILT = 23.44 * DEG, AX = [Math.sin(TILT), Math.cos(TILT), 0];
  function earthAt(R, th) { return [R * Math.cos(th), 0, -R * Math.sin(th)]; }
  function drawEarthTilted(e, r, label1) {
    const p = proj(...e), rr = r * p.k;
    litSphere(ctx, p.x, p.y, rr, lightTo(...e, 0, 0, 0), "#3f8cff", "#0f1d4a");
    const a = proj(e[0] + AX[0] * r * 1.7, e[1] + AX[1] * r * 1.7, e[2]), b = proj(e[0] - AX[0] * r * 1.7, e[1] - AX[1] * r * 1.7, e[2]);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    label(a, "الشمال", -6);
    if (label1) label(p, label1, rr + 18);
  }
  function drawSeasons() {
    const d = cam.param, R = 220, th = Math.PI + ((d - 172) / 365) * 2 * Math.PI;
    polyline(circlePts(0, 0, R), "rgba(255,255,255,.22)", 1.5);
    [[172, "٢١ يونيو"], [266, "٢٣ سبتمبر"], [355, "٢١ ديسمبر"], [80, "٢١ مارس"]].forEach(([dd, n]) => {
      const t2 = Math.PI + ((dd - 172) / 365) * 2 * Math.PI, q = proj(...earthAt(R, t2));
      ctx.beginPath(); ctx.arc(q.x, q.y, 5, 0, 7); ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fill(); label(q, n, -12);
    });
    const e = earthAt(R, th), sun = proj(0, 0, 0), ep = proj(...e);
    const items = [{ z: sun.z, f: () => { sunAt(sun, 30 * sun.k); label(sun, "الشمس", 30 * sun.k + 18); } }, { z: ep.z, f: () => drawEarthTilted(e, 30, "الأرض") }];
    items.sort((a, b) => a.z - b.z).forEach((i) => i.f());
    const dl = decl(d), day = (2 / 15) * Math.acos(-Math.tan(LAT * DEG) * Math.tan(dl * DEG)) / DEG, noon = 90 - LAT + dl;
    $("space-info").textContent = dateName(d) + " — " + season(d) + " في البحرين";
    $("param-note").textContent = "طول النهار في البحرين نحو " + AR(day.toFixed(1)) + " ساعة، وارتفاع الشمس وقت الظهر نحو " + AR(Math.round(noon)) + "°.";
    window.MadarSpace.season = season(d);
  }
  function drawEclipse() {
    const a = cam.param * DEG, R = 120, inc = cam.tilt ? 14 * DEG : 0;
    const m = [R * Math.cos(a), R * Math.sin(inc) * Math.cos(a), -R * Math.sin(a)];
    const S = [-430, 0, 0], sp = proj(...S), e = proj(0, 0, 0), mp = proj(...m);
    polyline(circlePts(0, 0, R), "rgba(255,255,255,.2)", 1);
    sunAt(sp, 60 * sp.k); label(sp, "الشمس", 60 * sp.k + 18);
    const cone = (c, rr, len) => {
      const tip = proj(c[0] + len, c[1], c[2]), cc = proj(...c), dx = tip.x - cc.x, dy = tip.y - cc.y, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl, r = rr * cc.k;
      ctx.beginPath(); ctx.moveTo(cc.x + nx * r, cc.y + ny * r); ctx.lineTo(tip.x, tip.y); ctx.lineTo(cc.x - nx * r, cc.y - ny * r); ctx.closePath();
      ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fill();
    };
    cone([0, 0, 0], 26, 270);
    const off = Math.hypot(m[1], m[2]);
    let kind = "none", total = false;
    if (m[0] > 0) { const ur = 26 * (1 - m[0] / 270); if (off - 8 < ur) { kind = "lunar"; total = off + 8 < ur; } }
    else if (off < 34) { kind = "solar"; total = off < 26; cone(m, 8, -m[0] + 4); }
    const items = [
      { z: e.z, f: () => { litSphere(ctx, e.x, e.y, 26 * e.k, lightTo(0, 0, 0, ...S), "#3f8cff", "#0f1d4a"); label(e, "الأرض", 26 * e.k + 18); } },
      { z: mp.z, f: () => { litSphere(ctx, mp.x, mp.y, 8 * mp.k, lightTo(...m, ...S), kind === "lunar" ? (total ? "#b4532a" : "#9a8a86") : "#e8e8f0", "#23263f"); label(mp, "القمر", 8 * mp.k + 14); } },
    ];
    items.sort((x, y) => x.z - y.z).forEach((i) => i.f());
    // المنظر من الأرض
    const P = 300; pctx.clearRect(0, 0, P, P);
    if (kind === "solar") {
      const g = pctx.createRadialGradient(150, 150, 40, 150, 150, 140); g.addColorStop(0, "#fff7c2"); g.addColorStop(1, "#ff9a2a");
      pctx.beginPath(); pctx.arc(150, 150, 100, 0, 7); pctx.fillStyle = g; pctx.fill();
      const ox = (m[2] / 34) * 200, oy = -(m[1] / 34) * 200;
      pctx.beginPath(); pctx.arc(150 + ox, 150 + oy, 104, 0, 7); pctx.fillStyle = "#14183a"; pctx.fill();
    } else if (kind === "lunar") {
      pctx.save(); pctx.beginPath(); pctx.arc(150, 150, 100, 0, 7); pctx.clip(); pctx.fillStyle = "#e6e6ee"; pctx.fill();
      const ur = 26 * (1 - m[0] / 270), ox = (m[2] / (ur + 8)) * 220, oy = -(m[1] / (ur + 8)) * 220;
      pctx.beginPath(); pctx.arc(150 - ox, 150 - oy, 230, 0, 7); pctx.fillStyle = "rgba(150,45,15,.85)"; pctx.fill(); pctx.restore();
    } else {
      litSphere(pctx, 150, 150, 100, [Math.sin(a + Math.PI), 0, -Math.cos(a + Math.PI)], "#f1f1f6", "#20233c");
    }
    $("space-info").textContent = kind === "solar" ? (total ? "كسوف كلي للشمس" : "كسوف جزئي للشمس") : kind === "lunar" ? (total ? "خسوف كلي للقمر" : "خسوف جزئي للقمر") : "لا يحدث خسوف ولا كسوف الآن";
    $("param-note").textContent = kind === "solar" ? "القمر بين الشمس والأرض ويحجب ضوء الشمس عن جزء من الأرض. لا تنظر إلى الشمس مباشرة أبدًا." :
      kind === "lunar" ? "الأرض بين الشمس والقمر، والقمر داخل ظل الأرض فيبدو مظلمًا أو نحاسيًا." :
      cam.tilt ? "مدار القمر مائل قليلًا (الميل مكبَّر هنا للتوضيح)، لذلك يمر القمر غالبًا فوق ظل الأرض أو تحته، ولا يحدث خسوف أو كسوف كل شهر." : "حرّك القمر إلى الوضع بين الشمس والأرض أو خلف الأرض.";
    window.MadarSpace.eclipse = kind;
  }
  const DIRS = ["الشمال", "الشمال الشرقي", "الشرق", "الجنوب الشرقي", "الجنوب", "الجنوب الغربي", "الغرب", "الشمال الغربي"];
  function sunDir(t, dl) {
    const H = 15 * (t - 12) * DEG, ph = LAT * DEG, de = dl * DEG;
    const alt = Math.asin(Math.sin(ph) * Math.sin(de) + Math.cos(ph) * Math.cos(de) * Math.cos(H));
    const A = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(ph) - Math.tan(de) * Math.cos(ph));
    return { alt, v: [-Math.sin(A) * Math.cos(alt), Math.sin(alt), Math.cos(A) * Math.cos(alt)] };
  }
  function drawShadow() {
    const t = cam.param, dl = cam.decl, R = 210, Hs = 70;
    const ground = circlePts(0, 0, R, 90);
    ctx.beginPath(); ground.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath();
    ctx.fillStyle = "#c9b27a"; ctx.fill(); ctx.strokeStyle = "#9c8350"; ctx.lineWidth = 2; ctx.stroke();
    [["ش", 0, -1], ["ج", 0, 1], ["شرق", 1, 0], ["غرب", -1, 0]].forEach(([n, x, z]) => label(proj(x * (R - 22), 0, z * (R - 22)), n === "ش" ? "الشمال" : n === "ج" ? "الجنوب" : n, 5));
    const path = []; for (let h = 4; h <= 20; h += 0.25) { const s2 = sunDir(h, dl); if (s2.alt > 0) path.push(proj(...s2.v.map((c) => c * 260))); }
    ctx.setLineDash([4, 6]); if (path.length > 1) polyline(path, "rgba(255,210,63,.6)", 2); ctx.setLineDash([]);
    const s = sunDir(t, dl), base = proj(0, 0, 0), top = proj(0, Hs, 0);
    let len = 0, dirName = "";
    if (s.alt > 0) {
      len = Math.min(Hs / Math.tan(s.alt), 260);
      const hx = -s.v[0], hz = -s.v[2], hn = Math.hypot(hx, hz) || 1, tip = proj((hx / hn) * len, 0, (hz / hn) * len);
      ctx.strokeStyle = "rgba(30,20,10,.65)"; ctx.lineWidth = 9 * base.k; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(tip.x, tip.y); ctx.stroke(); ctx.lineCap = "butt";
      const bearing = ((Math.atan2(hx, -hz) / DEG) + 360) % 360; dirName = DIRS[Math.round(bearing / 45) % 8];
    }
    ctx.strokeStyle = "#7a4a22"; ctx.lineWidth = 7 * base.k; ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke();
    ctx.beginPath(); ctx.arc(top.x, top.y, 6 * base.k, 0, 7); ctx.fillStyle = "#ff6a45"; ctx.fill();
    if (s.alt > 0) { const sp = proj(...s.v.map((c) => c * 260)); sunAt(sp, 16 * sp.k); }
    const hh = Math.floor(t), mm = Math.round((t - hh) * 60) % 60, h12 = hh > 12 ? hh - 12 : hh;
    const tl = AR(h12) + ":" + AR(String(mm).padStart(2, "0")) + (hh < 12 ? " صباحًا" : hh === 12 ? " ظهرًا" : " مساءً");
    $("space-info").textContent = s.alt > 0 ? "الساعة " + tl + " — الظل نحو " + dirName : "الساعة " + tl + " — الشمس تحت الأفق، لا يوجد ظل";
    $("param-note").textContent = s.alt > 0 ? "ارتفاع الشمس " + AR(Math.round(s.alt / DEG)) + "°، وطول الظل نحو " + AR((len / Hs).toFixed(1)) + " من طول العصا." : "";
    window.MadarSpace.shadowLen = len / Hs;
  }
  const ZOD = ["الحمل", "الثور", "الجوزاء", "السرطان", "الأسد", "العذراء", "الميزان", "العقرب", "القوس", "الجدي", "الدلو", "الحوت"];
  function drawZodiac() {
    const d = cam.param, lam = ((((d - 80) / 365) * 360) % 360 + 360) % 360, idx = Math.floor(lam / 30), RE = 150, RZ = 300;
    polyline(circlePts(0, 0, RE), "rgba(255,255,255,.22)", 1.5);
    polyline(circlePts(0, 0, RZ), "rgba(255,210,63,.18)", 1);
    ZOD.forEach((n, i) => {
      const a = (i * 30 + 15) * DEG, c = [RZ * Math.cos(a), 0, -RZ * Math.sin(a)];
      for (let k = 0; k < 4; k++) { const q = proj(c[0] + 14 * Math.cos(k * 1.9 + i), 10 * Math.sin(k * 2.3 + i), c[2] + 14 * Math.sin(k * 1.7 + i)); ctx.beginPath(); ctx.arc(q.x, q.y, i === idx ? 3.5 : 2.2, 0, 7); ctx.fillStyle = i === idx ? "#ffd23f" : "rgba(255,255,255,.75)"; ctx.fill(); }
      const q = proj(...c); ctx.font = (i === idx ? "800 17px " : "600 13px ") + "'Baloo Bhaijaan 2',Tahoma,sans-serif"; ctx.textAlign = "center"; ctx.direction = "rtl";
      ctx.fillStyle = i === idx ? "#ffd23f" : "rgba(255,255,255,.8)"; ctx.fillText(n, q.x, q.y - 14);
    });
    const ea = (lam + 180) * DEG, e = [RE * Math.cos(ea), 0, -RE * Math.sin(ea)], z = [RZ * Math.cos(lam * DEG), 0, -RZ * Math.sin(lam * DEG)];
    ctx.setLineDash([6, 6]); polyline([proj(...e), proj(...z)], "rgba(255,210,63,.75)", 2); ctx.setLineDash([]);
    const sun = proj(0, 0, 0), ep = proj(...e);
    const items = [{ z: sun.z, f: () => sunAt(sun, 22 * sun.k) }, { z: ep.z, f: () => { litSphere(ctx, ep.x, ep.y, 13 * ep.k, lightTo(...e, 0, 0, 0), "#3f8cff", "#0f1d4a"); label(ep, "الأرض", 13 * ep.k + 16); } }];
    items.sort((a, b) => a.z - b.z).forEach((i) => i.f());
    $("space-info").textContent = dateName(d) + " — الشمس تبدو أمام برج " + ZOD[idx];
    $("param-note").textContent = "التواريخ تقريبية. لا نرى نجوم البرج نهارًا بسبب ضوء الشمس، لكنها موجودة خلفها.";
    window.MadarSpace.zodiac = ZOD[idx];
  }
  const PINFO = [
    ["عطارد", 2440, "#b9b2a8", "أقرب الكواكب إلى الشمس وأصغرها. سنته ٨٨ يومًا فقط، وليس له أقمار."],
    ["الزهرة", 6052, "#f3cf8a", "أسخن الكواكب بسبب غلافها الجوي الكثيف. سنتها ٢٢٥ يومًا، وليس لها أقمار."],
    ["الأرض", 6371, "#3f8cff", "كوكبنا، والكوكب الوحيد المعروف بوجود الحياة عليه. سنتها ٣٦٥ يومًا، ولها قمر واحد."],
    ["المريخ", 3390, "#e0603e", "الكوكب الأحمر بسبب صدأ الحديد في تربته. سنته ٦٨٧ يومًا، وله قمران صغيران."],
    ["المشتري", 69911, "#e3b37e", "أكبر الكواكب، كوكب غازي يتسع لأكثر من ١٣٠٠ أرض. سنته نحو ١٢ سنة أرضية، وله أقمار كثيرة."],
    ["زحل", 58232, "#f0d79a", "كوكب غازي مشهور بحلقاته الجميلة المكوّنة من الجليد والصخور. سنته نحو ٢٩ سنة أرضية."],
    ["أورانوس", 25362, "#93e3ea", "عملاق جليدي يدور مائلًا على جنبه. سنته نحو ٨٤ سنة أرضية."],
    ["نبتون", 24622, "#4f74ff", "أبعد الكواكب عن الشمس، رياحه هي الأسرع في النظام الشمسي. سنته نحو ١٦٥ سنة أرضية."],
  ];
  let planetBoxes = [];
  function drawPlanets() {
    const gap = 16, sunW = 40, total = PINFO.reduce((t, p) => t + 2 * p[1] * (p[0] === "زحل" ? 1.5 : 1), 0);
    const s = Math.min((0.36 * H) / 69911, (W - sunW - gap * 10) / total) * cam.zoom;
    const g = ctx.createRadialGradient(W + 260 - sunW, H / 2, 40, W + 260 - sunW, H / 2, 300); g.addColorStop(0, "#fff7c2"); g.addColorStop(0.7, "#ffb02a"); g.addColorStop(1, "rgba(255,120,30,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W + 260 - sunW, H / 2, 300, 0, 7); ctx.fill();
    let x = W - sunW - gap; planetBoxes = [];
    PINFO.forEach(([n, r, c], i) => {
      const rr = Math.max(r * s, 2), ext = n === "زحل" ? rr * 1.5 : rr, cx = x - ext, cy = H / 2;
      if (n === "زحل") { ctx.strokeStyle = "rgba(240,215,154,.85)"; ctx.lineWidth = Math.max(2, rr * 0.25); ctx.beginPath(); ctx.ellipse(cx, cy, rr * 1.5, rr * 0.38, -0.15, Math.PI, 2 * Math.PI); ctx.stroke(); }
      litSphere(ctx, cx, cy, rr, [1, 0.25, 0.7], c, "#1b2050");
      if (n === "زحل") { ctx.beginPath(); ctx.ellipse(cx, cy, rr * 1.5, rr * 0.38, -0.15, 0, Math.PI); ctx.stroke(); }
      if (i === cam.pick) { ctx.strokeStyle = "#3fd7b5"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, rr + 7, 0, 7); ctx.stroke(); }
      ctx.font = "700 13px 'Baloo Bhaijaan 2',Tahoma,sans-serif"; ctx.textAlign = "center"; ctx.direction = "rtl";
      ctx.fillStyle = i === cam.pick ? "#3fd7b5" : "#fff"; ctx.fillText(n, cx, cy + Math.max(rr, 8) + (i % 2 ? 34 : 20));
      planetBoxes.push([cx, cy, Math.max(rr, 12)]);
      x -= 2 * ext + gap;
    });
    const p = PINFO[cam.pick];
    $("space-info").textContent = p[0] + " — نصف القطر " + AR(p[1].toLocaleString("en-US").replace(/,/g, "٬")) + " كم";
    $("param-note").textContent = p[3];
  }

  /* ---------- الحلقة ---------- */
  function size() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    if (!r.width) return; W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function render() {
    ctx.clearRect(0, 0, W, H);
    if (scene === "solar") { drawSolar(); $("space-info").textContent = "الكواكب الثمانية"; }
    if (scene === "moon") { drawMoonScene(); drawPhase(); }
    if (scene === "day") drawDay();
    if (scene === "seasons") drawSeasons();
    if (scene === "eclipse") drawEclipse();
    if (scene === "shadow") drawShadow();
    if (scene === "zodiac") drawZodiac();
    if (scene === "planets") drawPlanets();
    window.MadarSpace.cam = { ...cam }; window.MadarSpace.moonA = moonA; window.MadarSpace.scene = scene; window.MadarSpace.phase = phaseName(moonA);
  }
  function tick(now) {
    if (!running) return;
    const dt = Math.min((now - (last || now)) / 1000, 0.05); last = now;
    if (playing) {
      const sp = cam.speed / 30;
      if (scene === "solar") PLANETS.forEach((p) => (p.a += (dt * sp * 1.2) / p.period));
      if (scene === "moon") { moonA = (moonA + dt * sp * 24) % 360; $("moon-pos").value = Math.round(moonA); }
      if (scene === "day") spin += dt * sp * 0.8;
      if (scene === "seasons" || scene === "zodiac") cam.param = ((cam.param - 1 + dt * sp * 30) % 365) + 1;
      if (scene === "eclipse") cam.param = (cam.param + dt * sp * 20) % 360;
      if (scene === "shadow") { cam.param += dt * sp * 0.8; if (cam.param > 19) cam.param = 5; }
      if (PARAM[scene]) $("scene-param").value = cam.param;
    }
    render(); requestAnimationFrame(tick);
  }
  function syncUI() {
    $("cam-yaw").value = cam.yaw; $("cam-pitch").value = cam.pitch; $("cam-zoom").value = Math.round(cam.zoom * 100); $("sim-speed").value = cam.speed;
    $("sim-play").textContent = playing ? "إيقاف مؤقت" : "تشغيل";
    $("moon-pos").value = Math.round(moonA);
    const pc = PARAM[scene];
    if (pc) { $("scene-param").value = cam.param; $("param-val").textContent = pc.fmt(cam.param); }
    $("param-check").checked = !!cam.tilt;
    document.querySelectorAll("#param-btns [data-v]").forEach((b) => b.setAttribute("aria-pressed", String(pc && pc.btnState ? pc.btnState(b.dataset.v) : false)));
  }
  const PARAM = {
    seasons: { label: "اليوم من السنة", min: 1, max: 365, step: 1, fmt: dateName, btns: [[80, "٢١ مارس"], [172, "٢١ يونيو"], [266, "٢٣ سبتمبر"], [355, "٢١ ديسمبر"]], btnState: (v) => Math.round(cam.param) === +v },
    eclipse: { label: "موقع القمر في مداره", min: 0, max: 359, step: 1, fmt: (v) => AR(Math.round(v)) + "°", btns: [[180, "كسوف الشمس"], [0, "خسوف القمر"], [90, "تربيع"]], btnState: (v) => Math.round(cam.param) === +v },
    shadow: { label: "الساعة", min: 5, max: 19, step: 0.1, fmt: (v) => AR(Math.floor(v)) + ":" + AR(String(Math.round((v % 1) * 60) % 60).padStart(2, "0")), btns: [[0, "٢١ مارس"], [23.44, "٢١ يونيو"], [-23.44, "٢١ ديسمبر"]], btnState: (v) => Math.abs(cam.decl - +v) < 0.01 },
    zodiac: { label: "اليوم من السنة", min: 1, max: 365, step: 1, fmt: dateName },
  };
  function pickBtn(v) {
    if (scene === "planets") cam.pick = v;
    else if (scene === "shadow") cam.decl = v;
    else cam.param = v;
    if (scene !== "planets") playing = false;
    syncUI(); render();
  }
  function setScene(s) {
    scene = s; cam = SCENES[s];
    document.querySelectorAll("[data-scene]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.scene === s)));
    $("moon-tools").hidden = s !== "moon";
    $("inset-wrap").hidden = !(s === "moon" || s === "eclipse");
    $("cam-tools").hidden = !!cam.flat;
    $("play-row").querySelector("#sim-play").hidden = !!cam.flat;
    const pc = PARAM[s];
    $("param-tools").hidden = !pc && s !== "planets";
    $("param-slider").hidden = !pc;
    if (pc) { const r = $("scene-param"); r.min = pc.min; r.max = pc.max; r.step = pc.step; $("param-label").textContent = pc.label; }
    $("param-btns").innerHTML = (s === "planets" ? PINFO.map((p, i) => [i, p[0]]) : pc && pc.btns ? pc.btns : []).map(([v, n]) => `<button type="button" data-v="${v}">${n}</button>`).join("");
    $("param-btns").querySelectorAll("[data-v]").forEach((b) => b.addEventListener("click", () => { pickBtn(+b.dataset.v); }));
    $("param-check-wrap").hidden = s !== "eclipse";
    $("param-note").textContent = "";
    $("space-desc").textContent = cam.desc;
    syncUI(); render();
  }
  window.MadarSpace = { setScene, PLANETS, pick: (v) => pickBtn(v) };

  /* ---------- التحكم ---------- */
  document.querySelectorAll("[data-scene]").forEach((b) => b.addEventListener("click", () => setScene(b.dataset.scene)));
  $("cam-yaw").addEventListener("input", (e) => { cam.yaw = +e.target.value; render(); });
  $("cam-pitch").addEventListener("input", (e) => { cam.pitch = +e.target.value; render(); });
  $("cam-zoom").addEventListener("input", (e) => { cam.zoom = e.target.value / 100; render(); });
  $("sim-speed").addEventListener("input", (e) => { cam.speed = +e.target.value; });
  $("sim-play").addEventListener("click", () => { playing = !playing; syncUI(); });
  const zoomBy = (f) => { cam.zoom = Math.max(0.5, Math.min(3, cam.zoom * f)); syncUI(); render(); };
  $("zoom-in").addEventListener("click", () => zoomBy(1.2));
  $("zoom-out").addEventListener("click", () => zoomBy(1 / 1.2));
  $("sim-reset").addEventListener("click", () => {
    Object.assign(cam, DEF[scene]);
    if (scene === "solar") PLANETS.forEach((p, i) => (p.a = i * 0.9));
    if (scene === "moon") moonA = 90;
    if (scene === "day") spin = SPIN0;
    Object.assign(cam, DEF[scene]);
    playing = true; syncUI(); render();
  });
  $("show-labels").addEventListener("change", render);
  $("scene-param").addEventListener("input", (e) => { cam.param = +e.target.value; playing = false; syncUI(); render(); });
  $("param-check").addEventListener("change", (e) => { cam.tilt = e.target.checked; render(); });
  $("moon-pos").addEventListener("input", (e) => { moonA = +e.target.value; playing = false; syncUI(); render(); });
  $("phase-btns").innerHTML = PHASES.map((n, i) => `<button type="button" data-ph="${i * 45}">${n}</button>`).join("");
  $("phase-btns").querySelectorAll("[data-ph]").forEach((b) => b.addEventListener("click", () => { moonA = +b.dataset.ph; playing = false; syncUI(); render(); }));

  const view = $("space-view"), ptrs = new Map(); let pinch = 0;
  view.addEventListener("pointerdown", (e) => { view.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); view.style.cursor = "grabbing"; });
  view.addEventListener("pointermove", (e) => {
    if (!ptrs.has(e.pointerId)) return;
    const [px, py] = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (cam.flat) return;
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) cam.zoom = Math.max(0.5, Math.min(3, (cam.zoom * d) / pinch)); pinch = d;
    } else {
      cam.yaw = ((cam.yaw - (e.clientX - px) * 0.4 + 540) % 360) - 180;
      cam.pitch = Math.max(5, Math.min(90, cam.pitch + (e.clientY - py) * 0.3));
    }
    syncUI(); render();
  });
  const up = (e) => { ptrs.delete(e.pointerId); pinch = 0; view.style.cursor = ""; };
  view.addEventListener("click", (e) => {
    if (scene !== "planets") return;
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    planetBoxes.forEach(([cx, cy, rr], i) => { if (Math.hypot(x - cx, y - cy) < rr + 6) pickBtn(i); });
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((x) => view.addEventListener(x, up));
  view.addEventListener("wheel", (e) => { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.1 : 1 / 1.1); }, { passive: false });

  new ResizeObserver(() => { size(); render(); }).observe(cv);
  setScene("solar");
  const start = () => { if (!running) { running = true; last = 0; size(); requestAnimationFrame(tick); } };
  document.addEventListener("madar:view", (e) => (e.detail === "space" ? start() : (running = false)));
  if (location.hash === "#space") start();
})();
