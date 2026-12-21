/* مدار المنذر – المختبرات الافتراضية الإضافية (كل مختبر مرتبط بدرس من كتب العلوم) */
(function () {
  const D = window.MADAR_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const AR = (n) => String(n).replace(/\./g, ",").replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const FONT = "'Baloo Bhaijaan 2',Tahoma,sans-serif";

  const LABS = [
    { id: "matter", title: "تغيّرات حالة المادة", book: "s5", code: "3-1", color: "#5ab8ff", blurb: "سخّن الماء وبرّده، وشاهد كيف تتغير حركة جسيماته." },
    { id: "circuit", title: "من يوصل الكهرباء؟", book: "s5", code: "2-2", color: "#ffd23f", blurb: "ضع مواد مختلفة في الدائرة الكهربائية، واكتشف الفلزات واللافلزات." },
    { id: "photo", title: "البناء الضوئي", book: "s4", code: "2-1", color: "#3fd7b5", blurb: "غيّر الضوء وثاني أكسيد الكربون، وعُدّ فقاعات الأكسجين." },
    { id: "cells", title: "الخلية النباتية والحيوانية", book: "s4", code: "1-1", color: "#8fe36b", blurb: "اضغط على أجزاء الخلية لتعرف اسم كل جزء ووظيفته." },
    { id: "changes", title: "تغير فيزيائي أم كيميائي؟", book: "s4", code: "3-2", color: "#ff8a5b", blurb: "صنّف التغيرات اليومية واعرف سبب كل إجابة." },
    { id: "body", title: "أجهزة جسم الإنسان", book: "s4", code: "5-1", color: "#ff6a8a", blurb: "تتبّع رحلة الطعام والهواء والدم داخل الجسم." },
    { id: "life", title: "دورات الحياة", book: "s5", code: "4-2", color: "#b18cff", blurb: "شاهد مراحل نمو الفراشة والجرادة والضفدع والنبات الزهري." },
    { id: "quake", title: "الزلازل والبراكين", book: "s5", code: "5-1", color: "#ff6a45", blurb: "استكشف طبقات الأرض، واصنع زلزالًا، وشاهد ثوران بركان." },
    { id: "foodweb", title: "السلسلة الغذائية", book: "s4b", code: "6-2", color: "#8fe36b", blurb: "ابنِ سلسلة غذائية من المنتج إلى المستهلكين، وتتبّع انتقال الطاقة." },
    { id: "adapt", title: "تكيّفات الكائنات الحية", book: "s4b", code: "7-1", color: "#f2c46d", blurb: "اعرف أين يعيش كل كائن من خلال تكيّفاته." },
    { id: "forces", title: "القوى والحركة", book: "s4b", code: "8-1", color: "#ff6a45", blurb: "ادفع عربة بقوى مختلفة على أسطح مختلفة، وشاهد أثر الاحتكاك والكتلة." },
    { id: "heat", title: "من ينقل الحرارة أسرع؟", book: "s4b", code: "9-1", color: "#ff8a5b", blurb: "سخّن قضبانًا من النحاس والحديد والزجاج والخشب، وراقب خرزات الشمع." },
    { id: "light", title: "الضوء: انعكاس وانكسار وطيف", book: "s4b", code: "9-2", color: "#ffd23f", blurb: "وجّه شعاع الضوء نحو مرآة وماء ومنشور، واكتشف ألوان الطيف." },
    { id: "lever", title: "الرافعة", book: "s5b", code: "6-2", color: "#c58b4f", blurb: "حرّك نقطة الارتكاز وارفع أثقالًا بقوة أقل." },
    { id: "water", title: "دورة الماء والهطل", book: "s5b", code: "8-1", color: "#5ab8ff", blurb: "تحكّم في حرارة الشمس والهواء، وشاهد التبخر والتكاثف والمطر والثلج." },
    { id: "sound", title: "الصوت: الدرجة والشدة", book: "s5b", code: "10-1", color: "#3fd7b5", blurb: "غيّر تردد الصوت وقوته والوسط الذي ينتقل فيه، واسمع الفرق." },
    { id: "fractions", title: "الكسور المتكافئة", book: "m4b", code: "11-4", color: "#ffd23f", blurb: "كوّن كسورًا متكافئة باستعمال الأشرطة الملوّنة." },
    { id: "angles", title: "المنقلة وقياس الزوايا", book: "m5b", code: "12-2", color: "#ff8a5b", blurb: "كوّن زوايا حادّة وقائمة ومنفرجة بالقياس المطلوب." },
    { id: "transform", title: "التحويلات الهندسية", book: "m5b", code: "12-9", color: "#b18cff", blurb: "حرّك الشكل بالانسحاب والانعكاس والدوران على الشبكة." },
    { id: "volume", title: "حجم المنشور", book: "m5b", code: "13-6", color: "#3fd7b5", blurb: "ابنِ منشورًا من المكعبات وأوجد حجمه: ل × ض × ع." },
  ];
  const lessonOf = (L) => D.lessons.find((l) => l.id.startsWith(L.book + "-") && l.code === L.code);
  const GR = { s4: "علوم الرابع", s5: "علوم الخامس", s4b: "علوم الرابع", s5b: "علوم الخامس", m4b: "رياضيات الرابع", m5b: "رياضيات الخامس" };
  const TERMOF = (L) => (L.book.endsWith("b") ? 2 : 1);
  const TL = { 1: "الفصل الأول", 2: "الفصل الثاني" };

  /* ---------- أدوات مشتركة ---------- */
  function canvasStage(stage, ratio) {
    const wrap = document.createElement("div"); wrap.className = "lab-canvas"; wrap.style.aspectRatio = ratio || "4/3";
    const c = document.createElement("canvas"); wrap.append(c); stage.append(wrap);
    const st = { c, ctx: c.getContext("2d"), W: 400, H: 300 };
    const fit = () => { const r = c.getBoundingClientRect(); if (!r.width) return; const d = Math.min(devicePixelRatio || 1, 2); st.W = r.width; st.H = r.height; c.width = r.width * d; c.height = r.height * d; st.ctx.setTransform(d, 0, 0, d, 0, 0); };
    st.ro = new ResizeObserver(fit); st.ro.observe(c); fit();
    return st;
  }
  function loop(fn) {
    let on = true, last = 0;
    const f = (t) => { if (!on) return; const dt = Math.min((t - (last || t)) / 1000, 0.05); last = t; fn(dt, t / 1000); requestAnimationFrame(f); };
    requestAnimationFrame(f); return () => (on = false);
  }
  function text(ctx, s, x, y, size, color, weight) {
    ctx.font = (weight || 700) + " " + size + "px " + FONT; ctx.textAlign = "center"; ctx.direction = "rtl";
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(11,14,38,.85)"; ctx.strokeText(s, x, y); ctx.fillStyle = color || "#fff"; ctx.fillText(s, x, y);
  }
  const ball = (ctx, x, y, r, c1, c2) => { const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = g; ctx.fill(); };
  const state = {};

  /* =============== ١) الدائرة الكهربائية =============== */
  const MATS = [
    ["نحاس", "فلز", 1, "#d07a3e", "النحاس فلز، والفلزات موصلة جيدة للكهرباء، لذلك تُصنع منه الأسلاك."],
    ["ألومنيوم", "فلز", 1, "#cdd3dc", "الألومنيوم فلز خفيف وموصل جيد للكهرباء."],
    ["حديد", "فلز", 0.85, "#8b919c", "الحديد فلز موصل للكهرباء."],
    ["جرافيت", "لافلز", 0.55, "#3a3d46", "الجرافيت (رصاص القلم) لافلز، لكنه من اللافلزات القليلة التي توصل الكهرباء."],
    ["سيليكون", "شبه فلز", 0.22, "#6f7f99", "السيليكون شبه فلز يوصل الكهرباء توصيلًا ضعيفًا، ولذلك يُستعمل في رقائق الحاسوب."],
    ["خشب", "ليس فلزًا", 0, "#b07a45", "الخشب عازل لا يوصل الكهرباء."],
    ["بلاستيك", "ليس فلزًا", 0, "#ff6a45", "البلاستيك عازل، لذلك تُغطّى به الأسلاك لحمايتنا."],
    ["زجاج", "ليس فلزًا", 0, "#bfe9ff", "الزجاج عازل لا يوصل الكهرباء."],
    ["مطاط", "ليس فلزًا", 0, "#2e2f36", "المطاط عازل جيد."],
  ];
  function circuit(stage, panel) {
    const cs = canvasStage(stage, "4/3"); let sel = -1, u = 0; const tested = {};
    panel.innerHTML = `<p class="info" id="lx-info">اختر مادة لتضعها بين المشبكين:</p>
      <div class="chips lx-mats">${MATS.map((m, i) => `<button type="button" class="chip" data-i="${i}" id="mat-${i}">${m[0]}</button>`).join("")}</div>
      <button type="button" class="ghost" id="mat-none">أزل المادة</button>
      <table class="lx-table"><thead><tr><th>المادة</th><th>المصباح</th><th>نوعها</th></tr></thead><tbody id="lx-rec"></tbody></table>`;
    const upd = () => {
      panel.querySelectorAll("[data-i]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === sel)));
      $("#lx-info", panel).textContent = sel < 0 ? "الدائرة مفتوحة: المصباح لا يضيء. اختر مادة لتضعها بين المشبكين." : MATS[sel][4];
      $("#lx-rec", panel).innerHTML = Object.keys(tested).map((i) => { const m = MATS[i]; return `<tr><td>${m[0]}</td><td>${m[2] > 0.5 ? "يضيء" : m[2] > 0 ? "ضعيف" : "لا يضيء"}</td><td>${m[1]}</td></tr>`; }).join("");
      state.circuit = { sel: sel < 0 ? null : MATS[sel][0], lit: sel < 0 ? 0 : MATS[sel][2] };
    };
    panel.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => { sel = +b.dataset.i; tested[sel] = 1; upd(); }));
    $("#mat-none", panel).addEventListener("click", () => { sel = -1; upd(); });
    upd();
    const stop = loop((dt) => {
      const { ctx, W, H } = cs, k = sel < 0 ? 0 : MATS[sel][2];
      ctx.clearRect(0, 0, W, H);
      const x0 = W * 0.12, x1 = W * 0.88, y0 = H * 0.28, y1 = H * 0.82;
      ctx.lineWidth = 7; ctx.strokeStyle = "#e7c36a"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(x1, H * 0.5); ctx.lineTo(x1, y0); ctx.lineTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, H * 0.64); ctx.stroke();
      // battery
      const bx = x0, by = (y0 + y1) / 2; ctx.fillStyle = "#2b2f55"; ctx.fillRect(bx - 26, by - 60, 52, 120);
      const gb = ctx.createLinearGradient(bx - 24, 0, bx + 24, 0); gb.addColorStop(0, "#ff8a5b"); gb.addColorStop(0.5, "#ffc17a"); gb.addColorStop(1, "#d9542c");
      ctx.fillStyle = gb; ctx.beginPath(); ctx.roundRect(bx - 24, by - 58, 48, 116, 10); ctx.fill();
      text(ctx, "+", bx, by - 30, 22); text(ctx, "−", bx, by + 44, 22); text(ctx, "بطارية", bx + 58, by + 6, 14, "#ffd23f");
      // bulb
      const ux = W * 0.5, uy = y0 - 4;
      if (k > 0) { const g = ctx.createRadialGradient(ux, uy - 34, 4, ux, uy - 34, 120 * k + 20); g.addColorStop(0, `rgba(255,236,140,${0.9 * k})`); g.addColorStop(1, "rgba(255,210,63,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ux, uy - 34, 140, 0, 7); ctx.fill(); }
      ctx.fillStyle = "#9aa3c7"; ctx.fillRect(ux - 14, uy - 12, 28, 18);
      ball(ctx, ux, uy - 36, 28, k > 0 ? "#fffbe0" : "#eef3ff", k > 0 ? `rgb(255,${190 + 40 * k},${60 + 60 * k})` : "#8fa0c9");
      ctx.strokeStyle = k > 0 ? "#ff7a00" : "#5a647f"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ux - 8, uy - 14); ctx.lineTo(ux - 6, uy - 38); ctx.lineTo(ux + 6, uy - 38); ctx.lineTo(ux + 8, uy - 14); ctx.stroke();
      text(ctx, "مصباح", ux, uy - 76, 14, "#ffd23f");
      // clips + sample
      const cx = x1, ca = H * 0.5, cb = H * 0.64;
      ctx.fillStyle = "#c22"; ctx.fillRect(cx - 12, ca - 8, 24, 14); ctx.fillStyle = "#222"; ctx.fillRect(cx - 12, cb - 6, 24, 14);
      if (sel >= 0) { const m = MATS[sel]; ctx.fillStyle = m[3]; ctx.beginPath(); ctx.roundRect(cx - 20, ca + 2, 40, cb - ca - 4, 6); ctx.fill(); text(ctx, m[0], cx - 70, (ca + cb) / 2 + 6, 16, "#fff"); }
      else text(ctx, "فراغ", cx - 52, (ca + cb) / 2 + 6, 14, "#b9c0ef");
      // electrons
      if (k > 0) {
        u = (u + dt * 0.12 * (0.4 + k)) % 1;
        const per = 2 * (x1 - x0) + 2 * (y1 - y0);
        for (let i = 0; i < 18; i++) {
          let d = ((u + i / 18) % 1) * per, px, py;
          if (d < x1 - x0) { px = x1 - d; py = y0; } else if ((d -= x1 - x0) < y1 - y0) { px = x0; py = y0 + d; } else if ((d -= y1 - y0) < x1 - x0) { px = x0 + d; py = y1; } else { d -= x1 - x0; px = x1; py = y1 - d; }
          ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fillStyle = "#7df9ff"; ctx.fill();
        }
      }
    });
    return () => { stop(); cs.ro.disconnect(); };
  }

  /* =============== ٢) البناء الضوئي =============== */
  function photo(stage, panel) {
    const cs = canvasStage(stage, "4/3"); let light = 70, co2 = 60, dark = false, bubbles = [], acc = 0, sugar = 0;
    panel.innerHTML = `<label>شدة الضوء: <b id="ph-l"></b><input type="range" id="ph-light" min="0" max="100" value="70"></label>
      <label>ثاني أكسيد الكربون في الماء: <b id="ph-c"></b><input type="range" id="ph-co2" min="0" max="100" value="60"></label>
      <label class="check"><input type="checkbox" id="ph-dark"> غطِّ الكأس بغطاء أسود (ظلام)</label>
      <p class="info" id="ph-rate"></p>
      <p class="formula">ماء + ثاني أكسيد الكربون + ضوء الشمس ← سكر (غذاء) + أكسجين</p>
      <p class="note" id="ph-note"></p>`;
    const rate = () => (dark ? 0 : Math.round((Math.min(light, co2) / 100) * 40));
    const upd = () => {
      $("#ph-l", panel).textContent = AR(light) + "٪"; $("#ph-c", panel).textContent = AR(co2) + "٪";
      const r = rate(); $("#ph-rate", panel).textContent = "فقاعات الأكسجين: نحو " + AR(r) + " فقاعة في الدقيقة";
      $("#ph-note", panel).textContent = r === 0 ? "لا يحدث بناء ضوئي: النبات يحتاج إلى الضوء وثاني أكسيد الكربون معًا." :
        light < co2 ? "الضوء هنا هو العامل الذي يحدّ من سرعة البناء الضوئي. زد الضوء لتزداد الفقاعات." : co2 < light ? "ثاني أكسيد الكربون هنا هو العامل الذي يحدّ من السرعة. زده لتزداد الفقاعات." : "الضوء وثاني أكسيد الكربون متوازنان.";
      state.photo = { rate: r };
    };
    $("#ph-light", panel).addEventListener("input", (e) => { light = +e.target.value; upd(); });
    $("#ph-co2", panel).addEventListener("input", (e) => { co2 = +e.target.value; upd(); });
    $("#ph-dark", panel).addEventListener("change", (e) => { dark = e.target.checked; upd(); });
    upd();
    const leaves = Array.from({ length: 26 }, (_, i) => ({ s: i % 3, t: (i / 26) * 0.9 + 0.08, side: i % 2 ? 1 : -1 }));
    const stop = loop((dt, t) => {
      const { ctx, W, H } = cs, L = dark ? 0 : light / 100;
      ctx.clearRect(0, 0, W, H);
      // lamp
      const lx = W * 0.2, ly = H * 0.12;
      if (L > 0) { const g = ctx.createRadialGradient(lx, ly + 20, 5, lx, ly + 20, 260 * L + 30); g.addColorStop(0, `rgba(255,230,120,${0.7 * L})`); g.addColorStop(1, "rgba(255,230,120,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      ctx.fillStyle = "#3a4180"; ctx.beginPath(); ctx.moveTo(lx - 40, ly + 18); ctx.lineTo(lx + 40, ly + 18); ctx.lineTo(lx + 20, ly - 14); ctx.lineTo(lx - 20, ly - 14); ctx.fill();
      ball(ctx, lx, ly + 22, 14, L > 0 ? "#fffbe0" : "#cfd6ef", L > 0 ? "#ffd23f" : "#7f88b0");
      // beaker
      const bx0 = W * 0.36, bx1 = W * 0.84, by0 = H * 0.2, by1 = H * 0.92;
      ctx.fillStyle = "rgba(90,184,255,.22)"; ctx.fillRect(bx0, by0 + 30, bx1 - bx0, by1 - by0 - 30);
      ctx.strokeStyle = "#cfe1ff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.lineTo(bx0, by1); ctx.lineTo(bx1, by1); ctx.lineTo(bx1, by0); ctx.stroke();
      if (dark) { ctx.fillStyle = "rgba(5,6,15,.85)"; ctx.fillRect(bx0 - 6, by0 - 10, bx1 - bx0 + 12, by1 - by0 + 14); text(ctx, "غطاء أسود", (bx0 + bx1) / 2, (by0 + by1) / 2, 16); }
      // plant (elodea)
      const g1 = 110 + 90 * L;
      [[-0.18, 0], [0, 0.05], [0.2, -0.03]].forEach(([dx, ph], si) => {
        const sx = (bx0 + bx1) / 2 + dx * (bx1 - bx0), top = by0 + 60;
        ctx.strokeStyle = `rgb(40,${g1},70)`; ctx.lineWidth = 4; ctx.beginPath();
        for (let i = 0; i <= 20; i++) { const yy = by1 - (i / 20) * (by1 - top), xx = sx + Math.sin(i * 0.5 + t + ph * 10) * 5; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
        leaves.filter((l) => l.s === si).forEach((l) => { const yy = by1 - l.t * (by1 - top), xx = sx + Math.sin(l.t * 10 + t + ph * 10) * 5; ctx.fillStyle = `rgb(60,${g1 + 30},80)`; ctx.beginPath(); ctx.ellipse(xx + l.side * 12, yy, 14, 5, l.side * 0.5, 0, 7); ctx.fill(); });
      });
      // bubbles
      const r = rate(); acc += (dt * r) / 6;
      while (acc > 1) { acc--; bubbles.push({ x: (bx0 + bx1) / 2 + (Math.random() - 0.5) * (bx1 - bx0) * 0.55, y: by1 - 40 - Math.random() * (by1 - by0) * 0.5, r: 2 + Math.random() * 3 }); }
      bubbles = bubbles.filter((b) => (b.y -= dt * 60) > by0 + 30);
      bubbles.forEach((b) => { ctx.beginPath(); ctx.arc(b.x + Math.sin(b.y * 0.1) * 2, b.y, b.r, 0, 7); ctx.strokeStyle = "#e9fbff"; ctx.lineWidth = 1.5; ctx.stroke(); });
      text(ctx, "أكسجين", bx1 - 40, by0 + 22, 13, "#bff3ff");
      // sugar meter
      sugar = Math.min(1, sugar + dt * r * 0.002); if (r === 0) sugar = Math.max(0, sugar - dt * 0.01);
      ctx.fillStyle = "#2b2f55"; ctx.fillRect(W * 0.05, H * 0.5, 22, H * 0.4); ctx.fillStyle = "#ffd23f"; ctx.fillRect(W * 0.05, H * 0.9 - H * 0.4 * sugar, 22, H * 0.4 * sugar);
      text(ctx, "سكر", W * 0.05 + 11, H * 0.47, 13, "#ffd23f");
    });
    return () => { stop(); cs.ro.disconnect(); };
  }

  /* =============== ٣) الخلية =============== */
  const PARTS = {
    wall: ["الجدار الخلوي", "يدعم الخلية النباتية ويحميها ويعطيها شكلها الثابت الذي يشبه الصندوق.", "plant"],
    membrane: ["الغشاء الخلوي", "يحيط بالخلية ويتحكم في المواد التي تدخلها وتخرج منها.", "both"],
    cyto: ["السيتوبلازم", "مادة هلامية تملأ الخلية، وتوجد فيها أجزاء الخلية الأخرى.", "both"],
    nucleus: ["النواة", "مركز التحكم في الخلية، تتحكم في أنشطتها.", "both"],
    chloro: ["البلاستيدات الخضراء", "تحتوي على الكلوروفيل الأخضر، وفيها يصنع النبات غذاءه بالبناء الضوئي.", "plant"],
    vacuole: ["الفجوة", "تخزّن الماء والغذاء والفضلات. وهي كبيرة جدًا في الخلية النباتية وصغيرة في الحيوانية.", "both"],
    mito: ["الميتوكوندريا", "تطلق الطاقة من الغذاء لتستعملها الخلية.", "both"],
  };
  function cells(stage, panel) {
    let kind = "plant", pick = null;
    const box = document.createElement("div"); box.className = "lab-svg"; stage.append(box);
    panel.innerHTML = `<div class="chips"><button type="button" class="chip" id="cell-plant">خلية نباتية</button><button type="button" class="chip" id="cell-animal">خلية حيوانية</button></div>
      <p class="info" id="cell-name">اضغط على أي جزء من الخلية</p><p id="cell-desc" class="note"></p>
      <table class="lx-table"><thead><tr><th>الجزء</th><th>نباتية</th><th>حيوانية</th></tr></thead><tbody>${Object.values(PARTS).map((p) => `<tr><td>${p[0]}</td><td>✔</td><td>${p[2] === "plant" ? "✘" : "✔"}</td></tr>`).join("")}</tbody></table>`;
    const draw = () => {
      const hl = (k) => (pick === k ? ' stroke="#ffd23f" stroke-width="5"' : "");
      const mito = (x, y, r) => `<g data-p="mito" transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="22" ry="11" fill="#ff8a5b"${hl("mito")}/><path d="M-14 0q4-8 8 0t8 0 8 0" stroke="#ffd8c4" stroke-width="2.5" fill="none"/></g>`;
      let s;
      if (kind === "plant") {
        s = `<rect data-p="wall" x="20" y="20" width="460" height="320" rx="22" fill="#6fc35a"${hl("wall")}/>
          <rect data-p="membrane" x="36" y="36" width="428" height="288" rx="16" fill="#c9f0a8"${hl("membrane")}/>
          <rect data-p="cyto" x="44" y="44" width="412" height="272" rx="12" fill="#eafbd8"${hl("cyto")}/>
          <rect data-p="vacuole" x="150" y="80" width="230" height="200" rx="60" fill="#bfe6ff"${hl("vacuole")}/>
          <g data-p="nucleus"><circle cx="96" cy="250" r="38" fill="#a77be0"${hl("nucleus")}/><circle cx="104" cy="244" r="13" fill="#6b3fb3"/></g>
          ${[[80, 90, 20], [410, 80, -30], [420, 270, 30], [250, 300, 0], [90, 160, 80]].map(([x, y, r]) => `<g data-p="chloro" transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="24" ry="13" fill="#2f9e44"${hl("chloro")}/><path d="M-14-3h28M-14 3h28" stroke="#9fe3a0" stroke-width="2"/></g>`).join("")}
          ${mito(410, 175, 60)}${mito(190, 304, 10)}`;
      } else {
        s = `<path data-p="membrane" d="M250 24C360 20 470 90 474 180S390 336 250 338 30 290 28 180 140 28 250 24Z" fill="#ffc9d4"${hl("membrane")}/>
          <path data-p="cyto" d="M250 40C350 38 456 100 458 180S380 320 250 322 46 284 44 180 150 42 250 40Z" fill="#fff0f2"${hl("cyto")}/>
          <g data-p="nucleus"><circle cx="250" cy="180" r="52" fill="#a77be0"${hl("nucleus")}/><circle cx="262" cy="172" r="17" fill="#6b3fb3"/></g>
          ${[[130, 120], [370, 250], [140, 260]].map(([x, y]) => `<circle data-p="vacuole" cx="${x}" cy="${y}" r="16" fill="#bfe6ff"${hl("vacuole")}/>`).join("")}
          ${mito(360, 110, 30)}${mito(120, 190, -40)}${mito(270, 280, 10)}`;
      }
      box.innerHTML = `<svg viewBox="0 0 500 360" role="img" aria-label="${kind === "plant" ? "خلية نباتية" : "خلية حيوانية"}">${s}</svg>`;
      box.querySelectorAll("[data-p]").forEach((el) => { el.style.cursor = "pointer"; el.addEventListener("click", (e) => { e.stopPropagation(); pick = el.dataset.p; draw(); info(); }); });
      $("#cell-plant", panel).setAttribute("aria-pressed", String(kind === "plant")); $("#cell-animal", panel).setAttribute("aria-pressed", String(kind === "animal"));
      state.cells = { kind, pick };
    };
    const info = () => {
      if (!pick) return; const p = PARTS[pick];
      $("#cell-name", panel).textContent = p[0];
      $("#cell-desc", panel).textContent = p[1] + (p[2] === "plant" ? " (موجود في الخلية النباتية فقط)" : " (موجود في الخليتين)");
    };
    $("#cell-plant", panel).addEventListener("click", () => { kind = "plant"; pick = null; draw(); });
    $("#cell-animal", panel).addEventListener("click", () => { kind = "animal"; pick = null; draw(); });
    draw();
    return () => {};
  }

  /* =============== ٤) تغير فيزيائي أم كيميائي =============== */
  const CHG = [
    ["تقطيع الورق", "p", "يتغير شكل الورق وحجمه فقط، ويبقى ورقًا."],
    ["انصهار الجليد", "p", "تتغير حالة الماء من صلبة إلى سائلة، ويبقى ماءً."],
    ["ذوبان السكر في الماء", "p", "يختلط السكر بالماء، ويمكن استرجاعه بتبخير الماء."],
    ["تبخر الماء", "p", "يتحول الماء من سائل إلى غاز، ولا تتكوّن مادة جديدة."],
    ["طيّ الملابس", "p", "يتغير الشكل فقط."],
    ["صدأ الحديد", "c", "تتكوّن مادة جديدة هي الصدأ، تختلف خصائصها عن الحديد."],
    ["احتراق الخشب", "c", "يتكوّن رماد ودخان وتنبعث حرارة وضوء، وهذه أدلة على تغير كيميائي."],
    ["خبز الكعكة", "c", "تتكوّن مادة جديدة لا يمكن إرجاعها إلى دقيق وبيض وسكر."],
    ["تعفّن الموز", "c", "يتغير لون الموز ورائحته وتتكوّن مواد جديدة."],
    ["قلي البيضة", "c", "تتغير البيضة تغيرًا لا يمكن إرجاعه، وتتكوّن مادة جديدة."],
  ];
  function changes(stage, panel) {
    let order = CHG.map((_, i) => i).sort(() => Math.random() - 0.5), idx = 0, score = 0;
    const res = { p: [], c: [] };
    const box = document.createElement("div"); box.className = "lab-sort"; stage.append(box);
    panel.innerHTML = `<p class="info" id="chg-score"></p><p class="note">التغير الفيزيائي لا تتكوّن فيه مادة جديدة. التغير الكيميائي تتكوّن فيه مادة جديدة بخصائص مختلفة.</p><button type="button" class="ghost" id="chg-again">ابدأ من جديد</button>`;
    const draw = (fb) => {
      const cur = order[idx];
      box.innerHTML = (idx < order.length ? `<div class="sort-card"><small>البطاقة ${AR(idx + 1)} من ${AR(order.length)}</small><b id="chg-item">${CHG[cur][0]}</b>
          <div class="row"><button type="button" class="mint" id="chg-p">تغير فيزيائي</button><button type="button" class="coral" id="chg-c">تغير كيميائي</button></div></div>`
        : `<div class="sort-card"><b>أحسنت! انتهت البطاقات</b><small>نتيجتك ${AR(score)} من ${AR(order.length)}</small></div>`) +
        (fb ? `<p class="sort-fb ${fb.ok ? "ok" : "bad"}">${fb.ok ? "صحيح!" : "ليس تمامًا."} ${fb.msg}</p>` : "") +
        `<div class="bins"><div><h4>تغير فيزيائي</h4>${res.p.map((n) => `<span>${n}</span>`).join("")}</div><div><h4>تغير كيميائي</h4>${res.c.map((n) => `<span>${n}</span>`).join("")}</div></div>`;
      $("#chg-score", panel).textContent = "النتيجة: " + AR(score) + " من " + AR(Math.min(idx, order.length));
      const ans = (k) => { const it = CHG[cur], ok = it[1] === k; if (ok) score++; res[it[1]].push(it[0]); idx++; draw({ ok, msg: it[0] + ": " + (it[1] === "p" ? "تغير فيزيائي. " : "تغير كيميائي. ") + it[2] }); };
      if (idx < order.length) { $("#chg-p", box).addEventListener("click", () => ans("p")); $("#chg-c", box).addEventListener("click", () => ans("c")); }
      state.changes = { idx, score, current: idx < order.length ? CHG[cur] : null };
    };
    $("#chg-again", panel).addEventListener("click", () => { order = order.sort(() => Math.random() - 0.5); idx = 0; score = 0; res.p = []; res.c = []; draw(); });
    draw();
    return () => {};
  }

  /* =============== ٥) أجهزة جسم الإنسان =============== */
  const SYS = {
    dig: ["الجهاز الهضمي", [["mouth", "الفم", "تمضغ الأسنان الطعام، ويختلط باللعاب فيبدأ الهضم."], ["eso", "المريء", "أنبوب ينقل الطعام من الفم إلى المعدة."], ["stomach", "المعدة", "تخلط الطعام بالعصارات الهاضمة وتفتّته."], ["small", "الأمعاء الدقيقة", "يكتمل فيها هضم الطعام، ويُمتص الغذاء إلى الدم."], ["large", "الأمعاء الغليظة", "يُمتص فيها الماء، وتتجمع الفضلات للتخلص منها."]]],
    resp: ["الجهاز التنفسي", [["nose", "الأنف", "يدخل منه الهواء فيُدفّأ ويُنقّى."], ["trachea", "القصبة الهوائية", "أنبوب ينقل الهواء إلى الرئتين."], ["lungs", "الرئتان", "ينتقل فيهما الأكسجين من الهواء إلى الدم، ويخرج ثاني أكسيد الكربون من الدم إلى الهواء."]]],
    circ: ["الجهاز الدوراني", [["heart", "القلب", "عضلة تضخ الدم إلى جميع أجزاء الجسم."], ["vessels", "الأوعية الدموية", "تنقل الدم: الشرايين تحمله من القلب، والأوردة تعيده إليه."], ["blood", "الدم", "ينقل الأكسجين والغذاء إلى الخلايا، ويأخذ منها الفضلات."]]],
    exc: ["الجهاز الإخراجي", [["kidneys", "الكليتان", "تحتويان على مرشّحات دقيقة (النفرونات) تفصل الفضلات من الدم فيتكوّن البول."], ["ureters", "الحالبان", "أنبوبان ينقلان البول من الكليتين إلى المثانة."], ["bladder", "المثانة", "كيس يخزّن البول حتى يخرج من الجسم."]]],
  };
  function body(stage, panel) {
    let sys = "dig", pick = null, t0 = 0;
    const box = document.createElement("div"); box.className = "lab-svg body-svg"; stage.append(box);
    panel.innerHTML = `<div class="chips">${Object.entries(SYS).map(([k, v]) => `<button type="button" class="chip" data-s="${k}" id="sys-${k}">${v[0]}</button>`).join("")}</div>
      <p class="info" id="body-name"></p><p class="note" id="body-desc"></p><div class="chips" id="body-parts"></div>`;
    const DIG_PATH = "M200 92 L200 150 L200 205 C225 205 248 215 246 240 C244 262 215 268 196 258 C170 270 160 290 175 300 C195 312 225 300 230 318 C235 336 195 340 175 330 C160 345 180 360 205 356 C230 352 238 372 210 378";
    const svg = () => {
      const hl = (k) => (pick === k ? ' stroke="#ffd23f" stroke-width="5"' : ' stroke="none"');
      let o = "";
      if (sys === "dig") o = `<path id="dig-path" d="${DIG_PATH}" fill="none" stroke="none"/>
        <ellipse data-p="mouth" cx="200" cy="86" rx="16" ry="7" fill="#d8455a"${hl("mouth")}/>
        <rect data-p="eso" x="193" y="95" width="14" height="112" rx="7" fill="#f08a8a"${hl("eso")}/>
        <path data-p="stomach" d="M205 200c40-10 62 20 50 48-10 24-45 22-60 12-8-6-2-18 8-16 20 4 32-4 30-18-2-14-20-14-30-12z" fill="#ff8a7a"${hl("stomach")}/>
        <path data-p="large" d="M140 300h0c0-30 10-40 30-40h70c25 0 32 12 32 40v60c0 20-12 28-30 28h-70c-22 0-32-10-32-30z" fill="none" stroke="#b9774f" stroke-width="18"${pick === "large" ? ' style="stroke:#ffd23f"' : ""}/>
        <path data-p="small" d="M170 285c20-10 50-10 70 0s10 25-15 25-50 0-55 14 30 18 55 14 30 14 5 22-45 6-55 0" fill="none" stroke="#f3a37a" stroke-width="12" stroke-linecap="round"${pick === "small" ? ' style="stroke:#ffd23f"' : ""}/>
        <circle id="food" r="7" fill="#ffd23f"/>`;
      if (sys === "resp") o = `<circle data-p="nose" cx="200" cy="70" r="9" fill="#d98a6a"${hl("nose")}/>
        <rect data-p="trachea" x="193" y="95" width="14" height="90" rx="6" fill="#9fd3ff"${hl("trachea")}/>
        <g data-p="lungs" id="lungs"><path d="M193 185c-30-10-60 20-62 70-2 40 10 70 40 70 22 0 26-30 26-60z" fill="#ff9fb0"${hl("lungs")}/><path d="M207 185c30-10 60 20 62 70 2 40-10 70-40 70-22 0-26-30-26-60z" fill="#ff9fb0"${hl("lungs")}/></g>
        ${[0, 1, 2].map((i) => `<circle class="air" r="5" fill="#bff3ff" data-i="${i}"/>`).join("")}`;
      if (sys === "circ") o = `<g data-p="vessels"><path d="M200 230C120 200 110 120 200 110S290 200 200 230" fill="none" stroke="#e23b3b" stroke-width="7"${pick === "vessels" ? ' style="stroke:#ffd23f"' : ""}/><path d="M200 230C110 270 120 380 200 390S290 270 200 230" fill="none" stroke="#3b6be2" stroke-width="7"${pick === "vessels" ? ' style="stroke:#ffd23f"' : ""}/></g>
        <path id="loop1" d="M200 230C120 200 110 120 200 110S290 200 200 230C110 270 120 380 200 390S290 270 200 230" fill="none"/>
        <path data-p="heart" id="heart" d="M200 262c-40-26-46-52-28-62 12-7 24 0 28 10 4-10 16-17 28-10 18 10 12 36-28 62z" fill="#e23b3b"${hl("heart")}/>
        ${Array.from({ length: 10 }, (_, i) => `<circle data-p="blood" class="cell" r="6" fill="#ff5a5a" data-i="${i}"/>`).join("")}`;
      if (sys === "exc") o = `<path data-p="kidneys" d="M150 260c-14-30 10-50 26-36 10 9 2 22 6 34s-20 26-32 2zM250 260c14-30-10-50-26-36-10 9-2 22-6 34s20 26 32 2z" fill="#b5443f"${hl("kidneys")}/>
        <path data-p="ureters" d="M172 270C180 300 190 320 195 345M228 270C220 300 210 320 205 345" fill="none" stroke="#f0c070" stroke-width="6"${pick === "ureters" ? ' style="stroke:#ffd23f"' : ""}/>
        <ellipse data-p="bladder" cx="200" cy="360" rx="26" ry="20" fill="#f6d36b"${hl("bladder")}/>`;
      box.innerHTML = `<svg viewBox="0 0 400 420" role="img" aria-label="${SYS[sys][0]}"><g fill="#f3c39b" opacity=".35"><circle cx="200" cy="62" r="48"/><rect x="185" y="100" width="30" height="20"/><rect x="110" y="115" width="180" height="290" rx="60"/></g>${o}</svg>`;
      box.querySelectorAll("[data-p]").forEach((el) => { el.style.cursor = "pointer"; el.addEventListener("click", () => { pick = el.dataset.p; svg(); info(); }); });
    };
    const info = () => {
      const s = SYS[sys], p = s[1].find((x) => x[0] === pick) || s[1][0];
      $("#body-name", panel).textContent = p[1]; $("#body-desc", panel).textContent = p[2];
      panel.querySelectorAll("[data-s]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.s === sys)));
      $("#body-parts", panel).innerHTML = s[1].map((x) => `<button type="button" class="chip" data-pp="${x[0]}" aria-pressed="${x[0] === p[0]}">${x[1]}</button>`).join("");
      panel.querySelectorAll("[data-pp]").forEach((b) => b.addEventListener("click", () => { pick = b.dataset.pp; svg(); info(); }));
      state.body = { sys, pick: p[1] };
    };
    panel.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => { sys = b.dataset.s; pick = null; svg(); info(); }));
    svg(); info();
    const stop = loop((dt, t) => {
      if (sys === "dig") { const path = $("#dig-path", box), f = $("#food", box); if (path && f) { const L = path.getTotalLength(), pt = path.getPointAtLength(((t * 0.12) % 1) * L); f.setAttribute("cx", pt.x); f.setAttribute("cy", pt.y); } }
      if (sys === "resp") { const s = 1 + 0.06 * Math.sin(t * 2), g = $("#lungs", box); if (g) g.setAttribute("transform", `translate(200 255) scale(${s}) translate(-200 -255)`);
        box.querySelectorAll(".air").forEach((a) => { const u = ((t * 0.35 + a.dataset.i / 3) % 1), inh = Math.sin(t * 2) > 0; const y = inh ? 60 + u * 140 : 200 - u * 140; a.setAttribute("cx", 200 + (a.dataset.i - 1) * 4); a.setAttribute("cy", y); a.setAttribute("fill", inh ? "#bff3ff" : "#c8c8d8"); }); }
      if (sys === "circ") { const h = $("#heart", box), p = $("#loop1", box); if (h) { const s = 1 + 0.08 * Math.max(0, Math.sin(t * 7)); h.setAttribute("transform", `translate(200 235) scale(${s}) translate(-200 -235)`); }
        if (p) { const L = p.getTotalLength(); box.querySelectorAll(".cell").forEach((c) => { const u = ((t * 0.1 + c.dataset.i / 10) % 1), pt = p.getPointAtLength(u * L); c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y); c.setAttribute("fill", u < 0.5 ? "#ff4a4a" : "#6a7bff"); }); } }
    });
    return () => stop();
  }

  /* =============== ٦) دورات الحياة =============== */
  const CYC = {
    butterfly: ["الفراشة", "تحوّل كامل", [["بيضة", "تضع الأنثى البيض على أوراق النباتات."], ["يرقة", "تخرج اليرقة من البيضة وتأكل كثيرًا وتنمو بسرعة."], ["عذراء", "تكوّن اليرقة غلافًا (شرنقة)، وفي داخله يتغير جسمها كاملًا."], ["فراشة بالغة", "تخرج الفراشة البالغة بأجنحتها، وتضع البيض فتبدأ الدورة من جديد."]]],
    grasshopper: ["الجرادة", "تحوّل ناقص", [["بيضة", "تضع الأنثى البيض في التربة."], ["حورية", "تخرج الحورية وتشبه الجرادة البالغة لكنها أصغر وبلا أجنحة، وتنسلخ عدة مرات."], ["جرادة بالغة", "تكتمل أجنحتها وتصبح قادرة على التكاثر."]]],
    frog: ["الضفدع", "دورة حياة البرمائيات", [["بيضة", "يضع الضفدع البيض في الماء على شكل كتل هلامية."], ["شرغوف", "يخرج الشرغوف (أبو ذنيبة)، يعيش في الماء ويتنفس بالخياشيم وله ذيل."], ["ضفدع صغير", "تنمو له أرجل، ويقصر ذيله، وتتكوّن له رئتان."], ["ضفدع بالغ", "يعيش في الماء وعلى اليابسة ويتنفس برئتيه وجلده."]]],
    plant: ["النبات الزهري", "دورة حياة النبات", [["بذرة", "تحتوي البذرة على نبات صغير وغذاء مخزّن."], ["إنبات", "تمتص البذرة الماء فتنبت، ويخرج الجذر ثم الساق."], ["نبات صغير", "تنمو الأوراق ويصنع النبات غذاءه بالبناء الضوئي."], ["زهرة", "تنقل الحشرات حبوب اللقاح بين الأزهار فيحدث التلقيح."], ["ثمرة وبذور", "تتكوّن الثمرة وفي داخلها بذور جديدة، فتبدأ الدورة من جديد."]]],
  };
  function drawStage(ctx, kind, i, x, y, s, t) {
    const g = (c1, c2) => [c1, c2];
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const C = CYC[kind][2].length, name = CYC[kind][2][i][0];
    if (name === "بيضة") { for (let k = 0; k < 7; k++) ball(ctx, Math.cos(k) * 22 * (k % 3) * 0.6, Math.sin(k * 1.7) * 18 * (k % 2), 12, kind === "frog" ? "#e6f6ff" : "#fff8d8", kind === "frog" ? "#3b3b55" : "#d8c27a"); }
    else if (name === "يرقة") { for (let k = 0; k < 7; k++) ball(ctx, -54 + k * 18, Math.sin(t * 4 + k) * 4, 13, "#bdf27c", "#3e9b2e"); ball(ctx, 66, Math.sin(t * 4 + 7) * 4, 14, "#ffe38a", "#e0a020"); }
    else if (name === "عذراء") { ctx.fillStyle = "#6b4a2c"; ctx.fillRect(-2, -80, 4, 24); ctx.beginPath(); ctx.ellipse(0, -10, 26, 52, 0, 0, 7); const gr = ctx.createLinearGradient(-26, 0, 26, 0); gr.addColorStop(0, "#9ed36a"); gr.addColorStop(1, "#4d8b30"); ctx.fillStyle = gr; ctx.fill(); }
    else if (name === "فراشة بالغة") { const f = 0.75 + 0.25 * Math.abs(Math.sin(t * 5)); [-1, 1].forEach((sd) => { ctx.save(); ctx.scale(sd * f, 1); ctx.fillStyle = "#ff8a3c"; ctx.beginPath(); ctx.ellipse(36, -22, 40, 30, -0.4, 0, 7); ctx.fill(); ctx.fillStyle = "#ffb03c"; ctx.beginPath(); ctx.ellipse(28, 26, 26, 20, 0.5, 0, 7); ctx.fill(); ctx.fillStyle = "#2a1a10"; ctx.beginPath(); ctx.arc(50, -30, 7, 0, 7); ctx.fill(); ctx.restore(); }); ctx.fillStyle = "#2a1a10"; ctx.beginPath(); ctx.ellipse(0, 0, 7, 40, 0, 0, 7); ctx.fill(); }
    else if (name === "حورية" || name === "جرادة بالغة") { const big = name === "جرادة بالغة", k = big ? 1 : 0.7; ctx.scale(k, k); ctx.fillStyle = "#7cc24a"; ctx.beginPath(); ctx.ellipse(0, 0, 60, 18, 0, 0, 7); ctx.fill(); ball(ctx, 60, -6, 18, "#bfe98a", "#5a9a30"); ctx.strokeStyle = "#4d8b30"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-10, 10); ctx.lineTo(-40, 50); ctx.lineTo(-70, 40); ctx.moveTo(20, 12); ctx.lineTo(20, 44); ctx.stroke(); if (big) { ctx.fillStyle = "rgba(160,220,120,.85)"; ctx.beginPath(); ctx.ellipse(-12, -14, 54, 12, -0.12, 0, 7); ctx.fill(); } ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(68, -10, 4, 0, 7); ctx.fill(); }
    else if (name === "شرغوف") { ball(ctx, 20, 0, 24, "#6b6b8a", "#2b2b40"); ctx.fillStyle = "#3b3b55"; ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(-50, -30 * Math.sin(t * 6), -80, 0); ctx.quadraticCurveTo(-50, 30 * Math.sin(t * 6), 0, 8); ctx.fill(); }
    else if (name === "ضفدع صغير" || name === "ضفدع بالغ") { const big = name === "ضفدع بالغ"; ctx.scale(big ? 1 : 0.75, big ? 1 : 0.75); if (!big) { ctx.fillStyle = "#4d8b30"; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-80, 6); ctx.lineTo(-40, 14); ctx.fill(); } ball(ctx, 0, 0, 48, "#9be36a", "#3a8a2a"); ball(ctx, -22, -40, 14, "#fff", "#cfd"); ball(ctx, 22, -40, 14, "#fff", "#cfd"); ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(-22, -40, 6, 0, 7); ctx.arc(22, -40, 6, 0, 7); ctx.fill(); ctx.strokeStyle = "#2a6a1a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -6, 20, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.fillStyle = "#3a8a2a"; ctx.beginPath(); ctx.ellipse(-44, 40, 26, 10, 0.4, 0, 7); ctx.ellipse(44, 40, 26, 10, -0.4, 0, 7); ctx.fill(); }
    else if (name === "بذرة") { ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-90, 30, 180, 40); ctx.beginPath(); ctx.ellipse(0, 20, 22, 14, 0.3, 0, 7); ctx.fillStyle = "#c58a3a"; ctx.fill(); }
    else { // plant stages
      ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-90, 40, 180, 34);
      const hgt = name === "إنبات" ? 30 : name === "نبات صغير" ? 70 : 110;
      ctx.strokeStyle = "#3e9b2e"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(0, 40 - hgt); ctx.stroke();
      ctx.strokeStyle = "#e7d2a0"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 42); ctx.lineTo(-12, 66); ctx.moveTo(0, 42); ctx.lineTo(10, 70); ctx.stroke();
      if (hgt > 30) { ctx.fillStyle = "#5cc23e"; ctx.beginPath(); ctx.ellipse(-24, 40 - hgt * 0.5, 22, 9, 0.5, 0, 7); ctx.ellipse(24, 40 - hgt * 0.65, 22, 9, -0.5, 0, 7); ctx.fill(); }
      if (name === "زهرة") { for (let k = 0; k < 6; k++) { ctx.fillStyle = "#ff7aa8"; ctx.beginPath(); ctx.ellipse(Math.cos(k) * 18, -70 + Math.sin(k) * 18, 14, 8, k, 0, 7); ctx.fill(); } ball(ctx, 0, -70, 9, "#ffe38a", "#e0a020"); ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(30 + Math.sin(t * 3) * 10, -92, 6, 0, 7); ctx.fill(); }
      if (name === "ثمرة وبذور") { ball(ctx, 0, -76, 22, "#ff8a6a", "#c0392b"); }
      if (name === "إنبات") { ctx.fillStyle = "#c58a3a"; ctx.beginPath(); ctx.ellipse(0, 46, 16, 10, 0.3, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }
  function life(stage, panel) {
    const cs = canvasStage(stage, "4/3"); let kind = "butterfly", i = 0, play = true, acc = 0;
    panel.innerHTML = `<div class="chips">${Object.entries(CYC).map(([k, v]) => `<button type="button" class="chip" data-k="${k}" id="cyc-${k}">${v[0]}</button>`).join("")}</div>
      <p class="info" id="cyc-name"></p><p class="note" id="cyc-desc"></p>
      <div class="row"><button type="button" class="ghost" id="cyc-prev">السابق</button><button type="button" id="cyc-play">إيقاف</button><button type="button" class="ghost" id="cyc-next">التالي</button></div>`;
    const upd = () => {
      const c = CYC[kind], s = c[2][i];
      $("#cyc-name", panel).textContent = c[0] + " — المرحلة " + AR(i + 1) + ": " + s[0];
      $("#cyc-desc", panel).textContent = s[1] + " (" + c[1] + ")";
      panel.querySelectorAll("[data-k]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === kind)));
      $("#cyc-play", panel).textContent = play ? "إيقاف" : "تشغيل";
      state.life = { kind, stage: s[0] };
    };
    panel.querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => { kind = b.dataset.k; i = 0; acc = 0; upd(); }));
    $("#cyc-prev", panel).addEventListener("click", () => { const n = CYC[kind][2].length; i = (i - 1 + n) % n; acc = 0; play = false; upd(); });
    $("#cyc-next", panel).addEventListener("click", () => { i = (i + 1) % CYC[kind][2].length; acc = 0; play = false; upd(); });
    $("#cyc-play", panel).addEventListener("click", () => { play = !play; upd(); });
    upd();
    const stop = loop((dt, t) => {
      const { ctx, W, H } = cs, st = CYC[kind][2], n = st.length;
      if (play && (acc += dt) > 3.2) { acc = 0; i = (i + 1) % n; upd(); }
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2 + 6, R = Math.min(W, H) * 0.38;
      ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 3; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      st.forEach((s, k) => {
        const a = -Math.PI / 2 + (k / n) * 2 * Math.PI, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
        ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fillStyle = k === i ? "#ffd23f" : "#252c66"; ctx.fill();
        drawStage(ctx, kind, k, x, y, 0.22, t);
        text(ctx, s[0], x, y + 48, 13, k === i ? "#ffd23f" : "#fff");
      });
      drawStage(ctx, kind, i, cx, cy, Math.min(W, H) / 300, t);
    });
    return () => { stop(); cs.ro.disconnect(); };
  }

  /* =============== ٧) الزلازل والبراكين =============== */
  const LAYERS = [
    ["القشرة الأرضية", "#a8743f", "الطبقة الخارجية الصلبة التي نعيش عليها، وهي أرقّ الطبقات."],
    ["الوشاح", "#e0603e", "أسمك الطبقات، صخوره ساخنة جدًا، وبعضها لدن يتحرك ببطء شديد."],
    ["اللب الخارجي", "#ffa62b", "طبقة من فلزات سائلة (معظمها حديد ونيكل) شديدة الحرارة."],
    ["اللب الداخلي", "#ffe36b", "كرة صلبة من الحديد والنيكل، وهي أسخن طبقات الأرض."],
  ];
  function quake(stage, panel) {
    const cs = canvasStage(stage, "4/3"); let mode = "layers", pick = 0, stress = 0, pushing = false, shake = 0, mag = 0, seis = [], magma = 0, erupt = 0, parts = [];
    panel.innerHTML = `<div class="chips"><button type="button" class="chip" data-m="layers" id="qk-layers">طبقات الأرض</button><button type="button" class="chip" data-m="quake" id="qk-quake">الزلزال</button><button type="button" class="chip" data-m="volcano" id="qk-volcano">البركان</button></div>
      <p class="info" id="qk-name"></p><p class="note" id="qk-desc"></p><div id="qk-ctl"></div>`;
    const ctl = () => {
      const c = $("#qk-ctl", panel);
      panel.querySelectorAll("[data-m]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.m === mode)));
      if (mode === "layers") { c.innerHTML = `<div class="chips">${LAYERS.map((l, i) => `<button type="button" class="chip" data-l="${i}" aria-pressed="${i === pick}">${l[0]}</button>`).join("")}</div>`; c.querySelectorAll("[data-l]").forEach((b) => b.addEventListener("click", () => { pick = +b.dataset.l; ctl(); })); $("#qk-name", panel).textContent = LAYERS[pick][0]; $("#qk-desc", panel).textContent = LAYERS[pick][2]; }
      if (mode === "quake") { c.innerHTML = `<button type="button" class="coral" id="qk-push">اضغط مطوّلًا لدفع الصفيحتين</button><p class="note">تتحرك صفائح القشرة الأرضية ببطء، ويتجمع الضغط في الصخور عند الصدع. عندما تنكسر الصخور فجأة تنطلق الطاقة فيحدث الزلزال.</p>`;
        const b = $("#qk-push", c); const on = (e) => { e.preventDefault(); pushing = true; }, off = () => (pushing = false);
        b.addEventListener("pointerdown", on); ["pointerup", "pointerleave", "pointercancel"].forEach((x) => b.addEventListener(x, off));
        b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); stress = Math.min(1, stress + 0.2); } }); }
      if (mode === "volcano") { c.innerHTML = `<label>ضغط الماجما في الخزان: <b id="qk-mv"></b><input type="range" id="qk-magma" min="0" max="100" value="0"></label><p class="note">الماجما صخر منصهر تحت الأرض. عندما يزداد ضغطها تصعد في فوهة البركان، وإذا خرجت إلى السطح سُمّيت لابة.</p>`;
        $("#qk-magma", c).addEventListener("input", (e) => (magma = e.target.value / 100)); }
    };
    panel.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => { mode = b.dataset.m; ctl(); }));
    ctl();
    cs.c.addEventListener("click", (e) => {
      if (mode !== "layers") return; const r = cs.c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const d = Math.hypot(x - cs.W / 2, y - cs.H * 0.92) / (Math.min(cs.W, cs.H * 1.6) * 0.46);
      pick = d > 0.93 ? 0 : d > 0.55 ? 1 : d > 0.2 ? 2 : 3; ctl();
    });
    const stop = loop((dt, t) => {
      const { ctx, W, H } = cs; ctx.clearRect(0, 0, W, H);
      if (mode === "layers") {
        const cx = W / 2, cy = H * 0.92, R = Math.min(W, H * 1.6) * 0.46;
        [[1, 0], [0.93, 1], [0.55, 2], [0.2, 3]].forEach(([f, i]) => { ctx.beginPath(); ctx.arc(cx, cy, R * f, Math.PI, 2 * Math.PI); ctx.closePath(); ctx.fillStyle = LAYERS[i][1]; ctx.fill(); if (i === pick) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke(); } });
        ctx.fillStyle = "#2f9e44"; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 2 * Math.PI); ctx.lineWidth = 6; ctx.strokeStyle = "#2f9e44"; ctx.stroke();
        LAYERS.forEach((l, i) => { const f = [0.965, 0.74, 0.38, 0.08][i]; text(ctx, l[0], cx, cy - R * f - (i === 0 ? 14 : 0) + (i === 3 ? -6 : 8), i === pick ? 18 : 15, i === pick ? "#ffd23f" : "#fff"); });
        state.quake = { mode, layer: LAYERS[pick][0] };
      }
      if (mode === "quake") {
        if (pushing) stress = Math.min(1, stress + dt * 0.45);
        if (stress >= 1) { shake = 1.6; mag = (5 + Math.random() * 2).toFixed(1); stress = 0; }
        shake = Math.max(0, shake - dt * 0.6);
        const sx = shake > 0 ? (Math.random() - 0.5) * 14 * shake : 0;
        ctx.save(); ctx.translate(sx, 0);
        const gy = H * 0.5, fx = W / 2 + 10 * stress;
        ctx.fillStyle = "#a8743f"; ctx.fillRect(0, gy, fx, H * 0.3); ctx.fillStyle = "#8d6030"; ctx.fillRect(fx, gy, W - fx, H * 0.3);
        ctx.strokeStyle = "#3b2513"; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(fx, gy); ctx.lineTo(fx - 20, gy + H * 0.3); ctx.stroke(); ctx.setLineDash([]);
        text(ctx, "صدع", fx + 24, gy + 30, 14);
        [[W * 0.2, 60], [W * 0.32, 90], [W * 0.68, 75], [W * 0.82, 50]].forEach(([x, h], k) => { const tilt = shake > 0 ? Math.sin(t * 30 + k) * 0.06 * shake : 0; ctx.save(); ctx.translate(x, gy); ctx.rotate(tilt); ctx.fillStyle = ["#ffd23f", "#5ab8ff", "#3fd7b5", "#ff8a5b"][k]; ctx.fillRect(-20, -h, 40, h); ctx.fillStyle = "#fff8"; for (let w = 0; w < h - 20; w += 22) { ctx.fillRect(-12, -h + 8 + w, 9, 10); ctx.fillRect(3, -h + 8 + w, 9, 10); } ctx.restore(); });
        ctx.restore();
        ctx.fillStyle = "#252c66"; ctx.fillRect(W * 0.08, H * 0.1, W * 0.84, 16); ctx.fillStyle = stress > 0.8 ? "#ff6a45" : "#ffd23f"; ctx.fillRect(W * 0.08, H * 0.1, W * 0.84 * stress, 16);
        text(ctx, "الضغط المتجمع في الصخور", W / 2, H * 0.08, 13);
        seis.push(shake > 0 ? (Math.random() - 0.5) * 70 * shake : (Math.random() - 0.5) * 3); if (seis.length > 220) seis.shift();
        const sy = H * 0.9; ctx.strokeStyle = "#7df9ff"; ctx.lineWidth = 2; ctx.beginPath(); seis.forEach((v, k) => { const x = W - (seis.length - k) * (W / 220); k ? ctx.lineTo(x, sy + v * 0.5) : ctx.moveTo(x, sy + v * 0.5); }); ctx.stroke();
        text(ctx, "جهاز رصد الزلازل", W * 0.15, sy - 24, 12, "#7df9ff");
        $("#qk-name", panel).textContent = shake > 0 ? "زلزال! قوته نحو " + AR(mag) + " درجات" : "الضغط: " + AR(Math.round(stress * 100)) + "٪";
        $("#qk-desc", panel).textContent = shake > 0 ? "انطلقت الطاقة على شكل موجات زلزالية تهز الأرض والمباني." : "استمر في الدفع حتى ينكسر الصخر عند الصدع.";
        state.quake = { mode, stress, shaking: shake > 0 };
      }
      if (mode === "volcano") {
        const base = H * 0.86, peak = H * 0.3, cx = W / 2;
        if (magma > 0.95 && erupt <= 0) erupt = 4;
        if (erupt > 0) { erupt -= dt; for (let k = 0; k < 4; k++) parts.push({ x: cx + (Math.random() - 0.5) * 16, y: peak, vx: (Math.random() - 0.5) * 160, vy: -160 - Math.random() * 160, life: 2.2 }); }
        // sky ash
        if (erupt > 0) { ctx.fillStyle = "rgba(80,80,90,.35)"; ctx.beginPath(); ctx.ellipse(cx, peak - 70, 120 + 20 * Math.sin(t), 50, 0, 0, 7); ctx.fill(); }
        // ground + mountain
        ctx.fillStyle = "#8d6030"; ctx.fillRect(0, base, W, H - base);
        ctx.fillStyle = "#7a5230"; ctx.beginPath(); ctx.moveTo(cx - W * 0.38, base); ctx.lineTo(cx - 22, peak); ctx.lineTo(cx + 22, peak); ctx.lineTo(cx + W * 0.38, base); ctx.fill();
        // chamber + vent
        ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.ellipse(cx, base + 26, 90, 26, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#3b2513"; ctx.fillRect(cx - 9, peak, 18, base - peak + 10);
        const lvl = base + 10 - (base - peak + 10) * magma; const gm = ctx.createLinearGradient(0, lvl, 0, base); gm.addColorStop(0, "#ffd23f"); gm.addColorStop(1, "#ff4a1a"); ctx.fillStyle = gm; ctx.fillRect(cx - 9, lvl, 18, base + 10 - lvl);
        text(ctx, "خزان الماجما", cx, base + 60, 13); text(ctx, "فوهة البركان", cx + 80, peak + 10, 13);
        parts = parts.filter((p) => (p.life -= dt) > 0); parts.forEach((p) => { p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fillStyle = p.life > 1.2 ? "#ffb02a" : "#ff4a1a"; ctx.fill(); });
        if (erupt > 0) { ctx.fillStyle = "#ff6a1a"; ctx.beginPath(); ctx.moveTo(cx - 10, peak); ctx.quadraticCurveTo(cx - 60, peak + 80, cx - 90, peak + 180 - 40 * erupt); ctx.lineTo(cx - 70, peak + 180 - 40 * erupt); ctx.quadraticCurveTo(cx - 40, peak + 70, cx + 10, peak); ctx.fill(); }
        $("#qk-mv", panel) && ($("#qk-mv", panel).textContent = AR(Math.round(magma * 100)) + "٪");
        $("#qk-name", panel).textContent = erupt > 0 ? "البركان يثور!" : magma > 0.6 ? "الماجما تصعد في الفوهة" : "البركان هادئ";
        $("#qk-desc", panel).textContent = erupt > 0 ? "خرجت الماجما إلى السطح وأصبحت لابة، ومعها رماد وغازات." : "زد ضغط الماجما لترى ما يحدث.";
        if (erupt <= 0 && magma > 0.95) { /* stays until lowered */ }
        state.quake = { mode, magma, erupting: erupt > 0 };
      }
    });
    return () => { stop(); cs.ro.disconnect(); };
  }

  /* ===================================================================
     مختبرات الفصل الدراسي الثاني (كتب الجزء الثاني)
     =================================================================== */
  const slider = (id, min, max, step, val) => `<input type="range" dir="ltr" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">`;
  const arrow = (ctx, x1, y1, x2, y2, col, w) => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 10 + (w || 4);
    ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w || 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * h * 0.6, y2 - Math.sin(a) * h * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)); ctx.lineTo(x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)); ctx.closePath(); ctx.fill();
  };
  const FR = (n, d) => `<span class="fr"><span>${AR(n)}</span><span>${AR(d)}</span></span>`;
  function frac(ctx, n, d, x, y, size, col) {
    ctx.font = "800 " + size + "px " + FONT; ctx.textAlign = "center"; ctx.fillStyle = col; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(11,14,38,.85)";
    const a = AR(n), b = AR(d), w = Math.max(ctx.measureText(a).width, ctx.measureText(b).width) + 8;
    ctx.strokeText(a, x, y - 4); ctx.fillText(a, x, y - 4); ctx.strokeText(b, x, y + size * 0.95); ctx.fillText(b, x, y + size * 0.95);
    ctx.fillRect(x - w / 2, y + 1, w, 3);
  }

  /* =============== السلسلة الغذائية (علوم الرابع ٦-٢) =============== */
  const ORG = {
    "عشب": { p: 1, c: "#5fd35f" }, "قمح": { p: 1, c: "#e6c35c" },
    "جرادة": { e: ["عشب", "قمح"], c: "#9bd34a" }, "أرنب": { e: ["عشب"], c: "#d8c3a5" }, "فأر": { e: ["قمح", "عشب"], c: "#a39a8c" },
    "ضفدع": { e: ["جرادة"], c: "#3fae6a" }, "ثعبان": { e: ["ضفدع", "فأر"], c: "#7c9a3a" }, "ثعلب": { e: ["أرنب", "فأر"], c: "#e0803a" }, "صقر": { e: ["ثعبان", "فأر", "أرنب"], c: "#a0764e" },
  };
  const ROLE = ["منتج", "مستهلك أول", "مستهلك ثانٍ", "مستهلك ثالث", "مستهلك رابع"];
  function foodweb(stage, panel) {
    const cs = canvasStage(stage, "4/3"); let chain = [], msg = "ابدأ بمنتج: نبات يصنع غذاءه بنفسه من ضوء الشمس.";
    panel.innerHTML = `<p class="info" id="fw-info"></p>
      <div class="chips">${Object.keys(ORG).map((n, i) => `<button type="button" class="chip" data-o="${n}" id="org-${i}">${n}</button>`).join("")}</div>
      <div class="chips"><button type="button" class="ghost" id="fw-undo">تراجع خطوة</button><button type="button" class="ghost" id="fw-clear">سلسلة جديدة</button></div>
      <p class="note">السهم في السلسلة الغذائية يدل على اتجاه انتقال الطاقة: من الكائن المأكول إلى الكائن الآكل.</p>`;
    const upd = () => { $("#fw-info", panel).textContent = msg; state.foodweb = { chain: chain.slice(), len: chain.length }; };
    panel.querySelectorAll("[data-o]").forEach((b) => b.addEventListener("click", () => {
      const n = b.dataset.o, o = ORG[n];
      if (chain.length >= 5) msg = "السلسلة طويلة بما يكفي. ابدأ سلسلة جديدة.";
      else if (!chain.length) msg = o.p ? (chain.push(n), n + " منتج: يصنع غذاءه بعملية البناء الضوئي. اختر الآن كائنًا يأكله.") : n + " لا يصنع غذاءه بنفسه، فهو مستهلك. تبدأ السلسلة الغذائية دائمًا بمنتج.";
      else {
        const prev = chain[chain.length - 1];
        if (o.e && o.e.includes(prev)) { chain.push(n); msg = n + " يأكل " + prev + "، فهو " + ROLE[chain.length - 1] + ". انتقلت الطاقة من " + prev + " إلى " + n + "."; }
        else msg = n + " لا يتغذّى على " + prev + ". جرّب كائنًا آخر.";
      }
      upd();
    }));
    $("#fw-undo", panel).addEventListener("click", () => { chain.pop(); msg = chain.length ? "عدنا إلى " + chain[chain.length - 1] + ". اختر من يأكله." : "ابدأ بمنتج."; upd(); });
    $("#fw-clear", panel).addEventListener("click", () => { chain = []; msg = "ابدأ بمنتج: نبات يصنع غذاءه بنفسه من ضوء الشمس."; upd(); });
    upd();
    const stop = loop((dt, t) => {
      const { ctx, W, H } = cs; ctx.clearRect(0, 0, W, H);
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#7fd0ff"); g.addColorStop(0.62, "#bff0ff"); g.addColorStop(0.62, "#6cc66c"); g.addColorStop(1, "#3f9a4a"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const sx = W - 46, sy = 46; ball(ctx, sx, sy, 26, "#fff6b0", "#ffb020");
      for (let k = 0; k < 10; k++) { const a = k * 0.628 + t * 0.3; ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 32, sy + Math.sin(a) * 32); ctx.lineTo(sx + Math.cos(a) * 42, sy + Math.sin(a) * 42); ctx.stroke(); }
      text(ctx, "الشمس", sx, sy + 50, 13);
      const n = Math.max(chain.length, 1), gap = (W - 60) / 5, y = H * 0.42;
      const X = (i) => W - 60 - gap * 0.5 - i * gap;
      chain.forEach((name, i) => {
        const x = X(i), bob = Math.sin(t * 2 + i) * 3;
        if (i === 0) arrow(ctx, sx - 20, sy + 24, x + 18, y - 30, "#ffb020", 4);
        else arrow(ctx, X(i - 1) - 34, y, x + 34, y, "#ff6a45", 5);
        ball(ctx, x, y + bob, 30, "#fff", ORG[name].c);
        text(ctx, name, x, y + bob + 6, 16);
        text(ctx, ROLE[i], x, y + 52, 12, "#14183a", 700);
        const e = [100, 10, 1, 0.1, 0.01][i], bh = 14 + 70 * (Math.log10(e) + 2) / 4;
        ctx.fillStyle = "#ffd23f"; ctx.fillRect(x - 14, H - 26 - bh, 28, bh); ctx.strokeStyle = "#14183a"; ctx.lineWidth = 2; ctx.strokeRect(x - 14, H - 26 - bh, 28, bh);
        text(ctx, AR(e) + "٪", x, H - 32 - bh, 12);
      });
      if (chain.length) text(ctx, "الطاقة المتاحة لكل مستوى", W / 2, H - 8, 13, "#fff");
      else text(ctx, "اختر كائنات لتبني سلسلة غذائية", W / 2, y, 20);
      void n;
    });
    return () => { stop(); cs.ro.disconnect(); };
  }

  /* =============== التكيّف (علوم الرابع ٧-١) =============== */
  const ADAPT = [
    ["الجمل", "سنام يخزّن الدهون، وأقدام عريضة لا تغوص في الرمل.", "desert"],
    ["الدب القطبي", "فرو أبيض كثيف، وطبقة سميكة من الدهون تحت الجلد.", "polar"],
    ["السمكة", "خياشيم تأخذ الأكسجين من الماء، وزعانف للسباحة.", "water"],
    ["القرد", "ذيل طويل وأيدٍ قوية للتسلّق بين أغصان الأشجار.", "forest"],
    ["الصبّار", "ساق سميكة تخزّن الماء، وأوراق على شكل أشواك تقلّل فقد الماء.", "desert"],
    ["البطريق", "ريش كثيف متراص ودهون تحت الجلد، وجسم انسيابي للسباحة في الماء البارد.", "polar"],
    ["زنبق الماء", "أوراق عريضة تطفو على سطح الماء لتلتقط ضوء الشمس.", "water"],
    ["الببغاء", "منقار قوي لكسر البذور، وأرجل تقبض على الأغصان.", "forest"],
  ];
  const HAB = { desert: ["الصحراء", "#f2c46d"], polar: ["المنطقة القطبية", "#e4f6ff"], water: ["البيئة المائية", "#3d8bd9"], forest: ["الغابة المطيرة", "#2f9e57"] };
  function adapt(stage, panel) {
    const cs = canvasStage(stage, "4/3"); let i = 0, score = 0, fb = "", ok = null; const placed = [];
    panel.innerHTML = `<div class="sort-card"><small>أين يعيش هذا الكائن؟</small><b id="ad-name"></b><span id="ad-feat"></span></div>
      <div class="chips" id="ad-habs">${Object.keys(HAB).map((k) => `<button type="button" class="chip" data-h="${k}" id="hab-${k}">${HAB[k][0]}</button>`).join("")}</div>
      <p class="sort-fb" id="ad-fb" hidden></p><p class="info" id="ad-score"></p><button type="button" class="ghost" id="ad-again" hidden>العب مرة أخرى</button>`;
    const upd = () => {
      const done = i >= ADAPT.length;
      $("#ad-name", panel).textContent = done ? "أحسنت!" : ADAPT[i][0];
      $("#ad-feat", panel).textContent = done ? "صنّفت كل الكائنات." : "تكيّفه: " + ADAPT[i][1];
      const f = $("#ad-fb", panel); f.hidden = !fb; f.textContent = fb; f.className = "sort-fb " + (ok ? "ok" : "bad");
      $("#ad-score", panel).textContent = "النتيجة: " + AR(score) + " من " + AR(ADAPT.length);
      $("#ad-habs", panel).hidden = done; $("#ad-again", panel).hidden = !done;
      state.adapt = { i, score, done };
    };
    panel.querySelectorAll("[data-h]").forEach((b) => b.addEventListener("click", () => {
      const it = ADAPT[i]; if (!it) return; ok = b.dataset.h === it[2];
      if (ok) { score++; fb = "صحيح! " + it[0] + " يعيش في " + HAB[it[2]][0] + "، لأن له " + it[1].replace(/\.$/, "") + "."; }
      else fb = "ليس تمامًا: " + it[0] + " يعيش في " + HAB[it[2]][0] + ". " + it[1];
      placed.push([it[0], it[2]]); i++; upd();
    }));
    $("#ad-again", panel).addEventListener("click", () => { i = 0; score = 0; fb = ""; placed.length = 0; upd(); });
    upd();
    const stop = loop((dt, t) => {
      const { ctx, W, H } = cs; ctx.clearRect(0, 0, W, H);
      Object.keys(HAB).forEach((k, q) => {
        const x = (q % 2 ? 0 : W / 2), y = q < 2 ? 0 : H / 2;
        ctx.fillStyle = HAB[k][1]; ctx.fillRect(x + 3, y + 3, W / 2 - 6, H / 2 - 6);
        ctx.fillStyle = "rgba(255,255,255,.18)";
        if (k === "desert") for (let d = 0; d < 3; d++) { ctx.beginPath(); ctx.ellipse(x + 50 + d * 90, y + H / 2 - 20, 70, 22, 0, Math.PI, 0); ctx.fill(); }
        if (k === "polar") { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(x + 30, y + H / 2 - 10); ctx.lineTo(x + 90, y + H / 2 - 70); ctx.lineTo(x + 150, y + H / 2 - 10); ctx.fill(); }
        if (k === "water") for (let w = 0; w < 4; w++) { ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 3; ctx.beginPath(); for (let s = 0; s <= W / 2; s += 8) ctx.lineTo(x + s, y + 60 + w * 30 + Math.sin(s / 18 + t * 2) * 4); ctx.stroke(); }
        if (k === "forest") for (let tr = 0; tr < 4; tr++) { ctx.fillStyle = "#1d6e3a"; ctx.beginPath(); ctx.arc(x + 40 + tr * 60, y + H / 2 - 50, 30, 0, 7); ctx.fill(); ctx.fillStyle = "#6b4a2b"; ctx.fillRect(x + 36 + tr * 60, y + H / 2 - 24, 8, 22); }
        text(ctx, HAB[k][0], x + W / 4, y + 26, 16);
        placed.filter((p) => p[1] === k).forEach((p, j) => { const px = x + W / 4 + (j - 0.5) * 92, py = y + H / 4 + 6; ctx.fillStyle = "rgba(20,24,58,.82)"; ctx.beginPath(); ctx.roundRect(px - 42, py - 16, 84, 32, 14); ctx.fill(); text(ctx, p[0], px, py + 6, 14, "#ffd23f"); });
      });
    });
    return () => { stop(); cs.ro.disconnect(); };
  }

  /* =============== القوى والحركة (علوم الرابع ٨-١) =============== */
  const SURF = [["جليد", 0.03, "#cfefff"], ["خشب", 0.15, "#c58b4f"], ["عشب", 0.35, "#5fbf5f"]];
  const MASS = [["عربة فارغة", 10], ["عربة محمّلة", 25]];
  function forces(stage, panel) {
    const cs = canvasStage(stage, "16/10"); let F = 40, mi = 0, si = 1, x = 0, v = 0, push = 0, stuck = false;
    panel.innerHTML = `<label>قوة الدفع: <b id="fo-fv"></b>${slider("fo-f", 0, 100, 10, F)}</label>
      <div class="chips">${MASS.map((m, i) => `<button type="button" class="chip" data-m="${i}" id="mass-${i}">${m[0]}</button>`).join("")}</div>
      <div class="chips">${SURF.map((s, i) => `<button type="button" class="chip" data-s="${i}" id="surf-${i}">سطح ${s[0]}</button>`).join("")}</div>
      <div class="chips"><button type="button" class="btn" id="fo-push">ادفع العربة</button><button type="button" class="ghost" id="fo-reset">أعد العربة</button></div>
      <p class="info" id="fo-info"></p>`;
    const g = 9.8, fr = () => SURF[si][1] * MASS[mi][1] * g;
    const upd = () => {
      $("#fo-fv", panel).textContent = AR(F) + " نيوتن";
      panel.querySelectorAll("[data-m]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.m === mi)));
      panel.querySelectorAll("[data-s]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.s === si)));
    };
    $("#fo-f", panel).addEventListener("input", (e) => { F = +e.target.value; upd(); });
    panel.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => { mi = +b.dataset.m; upd(); }));
    panel.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => { si = +b.dataset.s; upd(); }));
    $("#fo-push", panel).addEventListener("click", () => { push = 1.5; stuck = v === 0 && F <= fr(); });
    $("#fo-reset", panel).addEventListener("click", () => { x = 0; v = 0; push = 0; stuck = false; });
    upd();
    const stop = loop((dt, t) => {
      const { ctx, W, H } = cs, m = MASS[mi][1], f = fr();
      let net = 0;
      if (push > 0) { push -= dt; net = F > f || v > 0 ? F - (v > 0 || F > f ? f : 0) : 0; }
      else if (v > 0) net = -f;
      v = Math.max(0, v + (net / m) * dt); x += v * dt;
      const sc = 40, cx = W * 0.2 + Math.min(x * sc, W * 0.45), off = x * sc - Math.min(x * sc, W * 0.45), gy = H * 0.72;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#a9dcff"; ctx.fillRect(0, 0, W, gy);
      ctx.fillStyle = SURF[si][2]; ctx.fillRect(0, gy, W, H - gy);
      ctx.fillStyle = "rgba(20,24,58,.35)"; for (let k = -1; k < W / 80 + 2; k++) { const mx = k * 80 - (off % 80); ctx.fillRect(mx, gy + 4, 3, 14); text(ctx, AR(Math.round((mx + off - W * 0.2) / sc)) + " م", mx, gy + 36, 11, "#14183a", 700); }
      // cart
      const cw = 90, ch = mi ? 50 : 40;
      ctx.fillStyle = "#ff6a45"; ctx.beginPath(); ctx.roundRect(cx - cw / 2, gy - 18 - ch, cw, ch, 8); ctx.fill();
      if (mi) { ctx.fillStyle = "#8b5a2b"; [[-28, 0], [0, 0], [28, 0], [-14, -22], [14, -22]].forEach(([dx, dy]) => ctx.fillRect(cx + dx - 12, gy - 18 - ch - 20 + dy, 24, 20)); }
      const rot = x * 2.2; [-26, 26].forEach((dx) => { ctx.fillStyle = "#14183a"; ctx.beginPath(); ctx.arc(cx + dx, gy - 12, 12, 0, 7); ctx.fill(); ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + dx, gy - 12); ctx.lineTo(cx + dx + Math.cos(rot) * 10, gy - 12 + Math.sin(rot) * 10); ctx.stroke(); });
      if (push > 0) { arrow(ctx, cx - cw / 2 - 20 - F * 1.2, gy - 40, cx - cw / 2 - 6, gy - 40, "#ff2d55", 6); text(ctx, "الدفع", cx - cw / 2 - 30 - F * 0.6, gy - 54, 13, "#ff2d55"); }
      if (v > 0 || (push > 0 && !stuck)) { arrow(ctx, cx + cw / 2 + 6, gy - 8, cx + cw / 2 + 12 + f * 0.6, gy - 8, "#2a6bd1", 5); text(ctx, "الاحتكاك", cx + cw / 2 + 40, gy - 22, 13, "#2a6bd1"); }
      text(ctx, "السرعة: " + AR(v.toFixed(1)) + " م/ث", W * 0.78, 28, 16);
      text(ctx, "المسافة: " + AR(x.toFixed(1)) + " م", W * 0.78, 52, 16);
      const info = $("#fo-info", panel);
      info.textContent = stuck && push > 0 ? "لم تتحرك العربة! قوة الدفع أصغر من قوة الاحتكاك أو تساويها، فالقوى متزنة." :
        push > 0 ? "قوة الدفع أكبر من الاحتكاك، فتتسارع العربة." :
        v > 0 ? "توقف الدفع، والاحتكاك يبطئ العربة حتى تتوقف." :
        x > 0 ? "توقفت العربة بعد " + AR(x.toFixed(1)) + " م. جرّب قوة أكبر، أو عربة أخف، أو سطحًا أملس." : "اختر قوة وسطحًا، ثم ادفع العربة.";
      state.forces = { F, mass: MASS[mi][1], surface: SURF[si][0], v, x, stuck };
      void t;
    });
    return () => { stop(); cs.ro.disconnect(); };
  }

  /* =============== انتقال الحرارة بالتوصيل (علوم الرابع ٩-١) =============== */
  const RODS = [["نحاس", 1, "#d07a3e"], ["حديد", 0.45, "#8b919c"], ["زجاج", 0.08, "#bfe9ff"], ["خشب", 0.02, "#b07a45"]];
  function heat(stage, panel) {
    const cs = canvasStage(stage, "4/3"), N = 30, BEADS = [7, 15, 23];
    let on = false, time = 0; const T = RODS.map(() => new Array(N).fill(25)), fell = RODS.map(() => BEADS.map(() => null)), order = [];
    panel.innerHTML = `<p class="info">ثبّتنا خرزات من الشمع على قضبان من مواد مختلفة. سخّن الأطراف، وراقب أيّ قضيب ينقل الحرارة أسرع.</p>
      <div class="chips"><button type="button" class="btn" id="ht-on">أشعل اللهب</button><button type="button" class="ghost" id="ht-reset">أعد التجربة</button></div>
      <p class="info" id="ht-time"></p><table class="lx-table"><thead><tr><th>القضيب</th><th>الخرزات الساقطة</th></tr></thead><tbody id="ht-rec"></tbody></table><p class="note" id="ht-note"></p>`;
    const upd = () => {
      $("#ht-on", panel).textContent = on ? "أطفئ اللهب" : "أشعل اللهب";
      $("#ht-time", panel).textContent = "الزمن: " + AR(Math.floor(time)) + " ثانية";
      $("#ht-rec", panel).innerHTML = RODS.map((r, i) => `<tr><td>${r[0]}</td><td>${AR(fell[i].filter((f) => f !== null).length)} من ${AR(BEADS.length)}</td></tr>`).join("");
      $("#ht-note", panel).textContent = order.length ? "سقطت الخرزات أولًا عن قضيب " + order[0] + ": الفلزات موصلة جيدة للحرارة، أما الخشب والزجاج فعازلان." : "";
      state.heat = { on, time, fallen: Object.fromEntries(RODS.map((r, i) => [r[0], fell[i].filter((f) => f !== null).length])), first: order[0] || null };
    };
    $("#ht-on", panel).addEventListener("click", () => { on = !on; upd(); });
    $("#ht-reset", panel).addEventListener("click", () => { on = false; time = 0; order.length = 0; T.forEach((a) => a.fill(25)); fell.forEach((a) => a.fill(null)); upd(); });
    upd(); let acc = 0;
    const stop = loop((dt) => {
      const { ctx, W, H } = cs;
      if (on) time += dt * 4;
      for (let s = 0; s < 10; s++) RODS.forEach((r, i) => {
        const a = T[i], k = r[1] * 22 * (dt * 4) / 10, b = a.slice();
        if (on) b[0] = 100;
        for (let c = 1; c < N - 1; c++) a[c] = b[c] + k * (b[c - 1] - 2 * b[c] + b[c + 1]) - 0.02 * (dt * 4 / 10) * (b[c] - 25);
        a[0] = on ? 100 : b[0] + k * (b[1] - b[0]); a[N - 1] = b[N - 1] + k * (b[N - 2] - b[N - 1]);
      });
      RODS.forEach((r, i) => BEADS.forEach((c, j) => { if (fell[i][j] === null && T[i][c] > 50) { fell[i][j] = 0; if (!order.includes(r[0])) order.push(r[0]); } }));
      if ((acc += dt) > 0.25) { acc = 0; upd(); }
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#2b3170"; ctx.fillRect(0, H * 0.9, W, H * 0.1);
      const x0 = W * 0.1, x1 = W * 0.8, cw = (x1 - x0) / N;
      RODS.forEach((r, i) => {
        const y = H * (0.16 + i * 0.2);
        text(ctx, r[0], x0 - 4 + 0, y - 14, 14);
        for (let c = 0; c < N; c++) {
          const u = Math.min(1, (T[i][c] - 25) / 75), xc = x1 - (c + 1) * cw;
          ctx.fillStyle = `rgb(${Math.round(90 + 165 * u)},${Math.round(110 + 40 * u - 100 * u * u)},${Math.round(220 - 200 * u)})`; ctx.fillRect(xc, y - 7, cw + 0.6, 14);
        }
        ctx.strokeStyle = r[2]; ctx.lineWidth = 2; ctx.strokeRect(x0, y - 7, x1 - x0, 14);
        BEADS.forEach((c, j) => {
          const bx = x1 - (c + 0.5) * cw; let by = y + 14;
          if (fell[i][j] !== null) { fell[i][j] = Math.min(fell[i][j] + dt * 3, 1); by = y + 14 + (H * 0.9 - 8 - y - 14) * fell[i][j] * fell[i][j]; if (fell[i][j] >= 1) by = H * 0.9 - 8 + 0 * j; }
          ball(ctx, bx, by, 7, "#fffbe0", "#e8c870");
        });
        if (on) { const fx = x1 + 22, fy = y + 6; const fl = 0.8 + 0.2 * Math.sin(performance.now() / 70 + i); ctx.fillStyle = "#ff8a1a"; ctx.beginPath(); ctx.ellipse(fx, fy - 10 * fl, 9, 18 * fl, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#ffe14a"; ctx.beginPath(); ctx.ellipse(fx, fy - 6 * fl, 5, 10 * fl, 0, 0, 7); ctx.fill(); }
        ctx.fillStyle = "#5a5f7a"; ctx.fillRect(x1 + 12, y + 10, 20, 16);
      });
      text(ctx, "اللهب", x1 + 22, H * 0.08, 13, "#ffd23f");
    });
    return () => { stop(); cs.ro.disconnect(); };
  }

  /* =============== الضوء: الانعكاس والانكسار والمنشور (علوم الرابع ٩-٢) =============== */
  const SPEC = [["أحمر", "#ff3b30"], ["برتقالي", "#ff9500"], ["أصفر", "#ffd60a"], ["أخضر", "#34c759"], ["أزرق", "#0a84ff"], ["نيلي", "#5856d6"], ["بنفسجي", "#bf5af2"]];
  function light(stage, panel) {
    const cs = canvasStage(stage, "4/3"); let mode = "reflect", ang = 40;
    const MODES = [["reflect", "الانعكاس في المرآة"], ["refract", "الانكسار في الماء"], ["prism", "المنشور وألوان الطيف"]];
    panel.innerHTML = `<div class="chips">${MODES.map((m) => `<button type="button" class="chip" data-md="${m[0]}" id="lm-${m[0]}">${m[1]}</button>`).join("")}</div>
      <label id="lt-wrap">زاوية السقوط: <b id="lt-av"></b>${slider("lt-ang", 10, 80, 5, ang)}</label><p class="info" id="lt-info"></p>`;
    const upd = () => {
      panel.querySelectorAll("[data-md]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.md === mode)));
      $("#lt-wrap", panel).hidden = mode === "prism"; $("#lt-av", panel).textContent = AR(ang) + "°";
      const r = Math.round(Math.asin(Math.sin(ang * Math.PI / 180) / 1.33) * 180 / Math.PI);
      $("#lt-info", panel).textContent = mode === "reflect" ? "يرتدّ الضوء عن المرآة الملساء، وزاوية الانعكاس (" + AR(ang) + "°) تساوي زاوية السقوط (" + AR(ang) + "°)." :
        mode === "refract" ? "عندما ينتقل الضوء من الهواء إلى الماء تتغير سرعته فينكسر ويقترب من العمود المقام: زاوية السقوط " + AR(ang) + "°، وزاوية الانكسار نحو " + AR(r) + "°." :
          "الضوء الأبيض خليط من ألوان. ينكسر كل لون بمقدار مختلف داخل المنشور فتنفصل الألوان السبعة: الأحمر أقلها انكسارًا والبنفسجي أكثرها.";
      state.light = { mode, angle: ang, out: mode === "reflect" ? ang : mode === "refract" ? r : 7 };
    };
    panel.querySelectorAll("[data-md]").forEach((b) => b.addEventListener("click", () => { mode = b.dataset.md; upd(); }));
    $("#lt-ang", panel).addEventListener("input", (e) => { ang = +e.target.value; upd(); });
    upd();
    const stop = loop((dt, t) => {
      const { ctx, W, H } = cs; ctx.clearRect(0, 0, W, H); ctx.fillStyle = "#0f1330"; ctx.fillRect(0, 0, W, H);
      const cx = W / 2, cy = H * 0.62, L = Math.min(W, H) * 0.55, a = ang * Math.PI / 180, glow = 0.75 + 0.25 * Math.sin(t * 4);
      const ray = (x1, y1, x2, y2, col, w) => { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 12 * glow; arrow(ctx, x1, y1, (x1 + x2) / 2, (y1 + y2) / 2, col, w || 4); ctx.strokeStyle = col; ctx.lineWidth = w || 4; ctx.beginPath(); ctx.moveTo((x1 + x2) / 2, (y1 + y2) / 2); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); };
      const normal = () => { ctx.setLineDash([6, 6]); ctx.strokeStyle = "#ffffff88"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy - L); ctx.lineTo(cx, mode === "refract" ? cy + L * 0.6 : cy); ctx.stroke(); ctx.setLineDash([]); text(ctx, "العمود المقام", cx, cy - L - 6, 12, "#ffffffaa"); };
      if (mode === "reflect") {
        ctx.fillStyle = "#cfe8ff"; ctx.fillRect(cx - W * 0.38, cy, W * 0.76, 10); ctx.fillStyle = "#7aa0c8"; for (let k = 0; k < 30; k++) ctx.fillRect(cx - W * 0.38 + k * W * 0.0253, cy + 10, 6, 10);
        text(ctx, "مرآة", cx + W * 0.3, cy + 40, 14);
        normal();
        ray(cx - Math.sin(a) * L, cy - Math.cos(a) * L, cx, cy, "#ffd23f");
        ray(cx, cy, cx + Math.sin(a) * L, cy - Math.cos(a) * L, "#ffd23f");
        ctx.strokeStyle = "#ff6a45"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 44, -Math.PI / 2 - a, -Math.PI / 2); ctx.stroke(); ctx.strokeStyle = "#3fd7b5"; ctx.beginPath(); ctx.arc(cx, cy, 52, -Math.PI / 2, -Math.PI / 2 + a); ctx.stroke();
        text(ctx, "سقوط " + AR(ang) + "°", cx - 70, cy - 60, 13, "#ff6a45"); text(ctx, "انعكاس " + AR(ang) + "°", cx + 74, cy - 60, 13, "#3fd7b5");
      } else if (mode === "refract") {
        ctx.fillStyle = "#1f6fbf99"; ctx.fillRect(0, cy, W, H - cy); text(ctx, "هواء", 40, cy - 14, 14); text(ctx, "ماء", 36, cy + 28, 14);
        normal();
        const r = Math.asin(Math.sin(a) / 1.33);
        ray(cx - Math.sin(a) * L, cy - Math.cos(a) * L, cx, cy, "#ffd23f");
        ray(cx, cy, cx + Math.sin(r) * L * 0.6 / Math.cos(r) * Math.cos(r), cy + Math.cos(r) * L * 0.6, "#ffd23f");
        ctx.globalAlpha = 0.25; ray(cx, cy, cx + Math.sin(a) * L * 0.6, cy - Math.cos(a) * L * 0.6, "#ffd23f", 2); ctx.globalAlpha = 1;
        ctx.setLineDash([4, 6]); ctx.strokeStyle = "#ffffff55"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(a) * L * 0.6, cy + Math.cos(a) * L * 0.6); ctx.stroke(); ctx.setLineDash([]);
        text(ctx, "لو لم ينكسر", cx + Math.sin(a) * L * 0.6, cy + Math.cos(a) * L * 0.6 + 16, 11, "#ffffff88");
      } else {
        const p = [[cx, cy - L * 0.55], [cx - L * 0.45, cy + L * 0.25], [cx + L * 0.45, cy + L * 0.25]];
        const g2 = ctx.createLinearGradient(p[1][0], 0, p[2][0], 0); g2.addColorStop(0, "#bfe9ff55"); g2.addColorStop(1, "#ffffff22");
        ctx.fillStyle = g2; ctx.strokeStyle = "#e8f7ff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...p[0]); ctx.lineTo(...p[1]); ctx.lineTo(...p[2]); ctx.closePath(); ctx.fill(); ctx.stroke();
        const inX = cx - L * 0.24, inY = cy - L * 0.13, outX = cx + L * 0.2, outY = cy - L * 0.06;
        ray(0, cy - L * 0.32, inX, inY, "#ffffff", 6); text(ctx, "ضوء أبيض", W * 0.1, cy - L * 0.4, 14);
        SPEC.forEach((s, k) => { ctx.strokeStyle = s[1]; ctx.lineWidth = 3; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(inX, inY); ctx.lineTo(outX, outY + k * 2); ctx.stroke(); ctx.globalAlpha = 1;
          const ex = W - 8, ey = outY + (ex - outX) * (0.12 + k * 0.075); ray(outX, outY + k * 2, ex, ey, s[1], 4); text(ctx, s[0], ex - 40, ey - 6, 12, s[1]); });
      }
    });
    return () => { stop(); cs.ro.disconnect(); };
  }

  /* =============== الرافعة (علوم الخامس ٦-٢) =============== */
  function lever(stage, panel) {
    const cs = canvasStage(stage, "16/10"); let f = 5, load = 60, eff = 30, tilt = 0;
    panel.innerHTML = `<label>موقع نقطة الارتكاز: <b id="lv-fv"></b>${slider("lv-f", 1, 9, 1, f)}</label>
      <div class="chips">${[30, 60, 90].map((w) => `<button type="button" class="chip" data-w="${w}" id="load-${w}">ثقل ${AR(w)} نيوتن</button>`).join("")}</div>
      <label>القوة التي تبذلها: <b id="lv-ev"></b>${slider("lv-e", 0, 200, 5, eff)}</label><p class="info" id="lv-info"></p>
      <p class="note">الرافعة آلة بسيطة: ساق تدور حول نقطة ارتكاز. القوة × بُعدها عن نقطة الارتكاز = الثقل × بُعده عن نقطة الارتكاز.</p>`;
    const need = () => load * f / (10 - f);
    const upd = () => {
      $("#lv-fv", panel).textContent = "على بُعد " + AR(f) + " من الثقل"; $("#lv-ev", panel).textContent = AR(eff) + " نيوتن";
      panel.querySelectorAll("[data-w]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.w === load)));
      const n = Math.round(need() * 10) / 10, up = eff >= n - 0.01;
      $("#lv-info", panel).textContent = (up ? "ارتفع الثقل! " : "لم يرتفع الثقل بعد. ") + "القوة اللازمة: " + AR(n) + " نيوتن. " + (f < 5 ? "نقطة الارتكاز قريبة من الثقل، فالقوة اللازمة أقل من الثقل." : f > 5 ? "نقطة الارتكاز بعيدة عن الثقل، فتحتاج إلى قوة أكبر من الثقل." : "نقطة الارتكاز في المنتصف، فالقوة اللازمة تساوي الثقل.");
      state.lever = { f, load, eff, needed: n, lifted: up };
    };
    $("#lv-f", panel).addEventListener("input", (e) => { f = +e.target.value; upd(); });
    $("#lv-e", panel).addEventListener("input", (e) => { eff = +e.target.value; upd(); });
    panel.querySelectorAll("[data-w]").forEach((b) => b.addEventListener("click", () => { load = +b.dataset.w; upd(); }));
    upd();
    const stop = loop((dt) => {
      const { ctx, W, H } = cs, up = eff >= need() - 0.01;
      tilt += ((up ? 0.22 : -0.22) - tilt) * Math.min(1, dt * 4);
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = "#2b3170"; ctx.fillRect(0, H * 0.82, W, H);
      const x0 = W * 0.08, x1 = W * 0.92, u = (x1 - x0) / 10, px = x0 + f * u, py = H * 0.6;
      ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 26, H * 0.82); ctx.lineTo(px + 26, H * 0.82); ctx.fill(); text(ctx, "نقطة الارتكاز", px, H * 0.92, 13);
      ctx.save(); ctx.translate(px, py); ctx.rotate(tilt);
      ctx.fillStyle = "#c58b4f"; ctx.fillRect(x0 - px, -8, x1 - x0, 14);
      for (let k = 0; k <= 10; k++) { ctx.fillStyle = "#7a4f24"; ctx.fillRect(x0 - px + k * u - 1, -8, 2, 14); }
      const bs = 26 + load / 3; ctx.fillStyle = "#5ab8ff"; ctx.fillRect(x0 - px, -8 - bs, bs, bs); text(ctx, AR(load) + " ن", x0 - px + bs / 2, -8 - bs / 2 + 5, 14);
      arrow(ctx, x1 - px - 6, -90 - eff * 0.2, x1 - px - 6, -12, "#ff6a45", 6); text(ctx, "القوة " + AR(eff) + " ن", x1 - px - 40, -100 - eff * 0.2, 13, "#ff6a45");
      ctx.restore();
      text(ctx, "ذراع الثقل: " + AR(f), (x0 + px) / 2, H * 0.12, 14, "#5ab8ff"); text(ctx, "ذراع القوة: " + AR(10 - f), (px + x1) / 2, H * 0.12, 14, "#ff6a45");
    });
    return () => { stop(); cs.ro.disconnect(); };
  }

  /* =============== دورة الماء والهطل (علوم الخامس ٨-١ و٩-٢) =============== */
  function water(stage, panel) {
    const cs = canvasStage(stage, "4/3"); let sun = 2, temp = 12, cloud = 0, raining = false, rainT = 0, river = 0, snowCover = 0;
    let vap = [], drops = [];
    panel.innerHTML = `<label>حرارة الشمس: <b id="wc-sv"></b>${slider("wc-sun", 0, 3, 1, sun)}</label>
      <label>درجة حرارة الهواء فوق الجبل: <b id="wc-tv"></b>${slider("wc-t", -10, 20, 2, temp)}</label>
      <div class="chips" id="wc-stages">${["التبخر", "التكاثف", "الهطل", "الجريان"].map((s, i) => `<span class="chip" id="wcs-${i}">${s}</span>`).join("")}</div><p class="info" id="wc-info"></p>`;
    const SUN = ["مطفأة", "ضعيفة", "متوسطة", "قوية"];
    const upd = () => { $("#wc-sv", panel).textContent = SUN[sun]; $("#wc-tv", panel).textContent = AR(temp) + "° س"; };
    $("#wc-sun", panel).addEventListener("input", (e) => { sun = +e.target.value; upd(); });
    $("#wc-t", panel).addEventListener("input", (e) => { temp = +e.target.value; upd(); });
    upd(); let acc = 0;
    const stop = loop((dt, t) => {
      const { ctx, W, H } = cs, seaX = W * 0.55, seaY = H * 0.78, cloudY = H * 0.2, mx = W * 0.25;
      if (Math.random() < sun * dt * 3) vap.push({ x: seaX + Math.random() * (W - seaX), y: seaY, s: 20 + Math.random() * 20 });
      vap.forEach((p) => { p.y -= p.s * dt; p.x -= 10 * dt; });
      vap = vap.filter((p) => { if (p.y < cloudY + 20) { cloud = Math.min(1.2, cloud + 0.03); return false; } return true; });
      if (cloud > 1) { raining = true; rainT = 4; }
      if (raining) { rainT -= dt; cloud = Math.max(0, cloud - dt * 0.18); for (let k = 0; k < 3; k++) drops.push({ x: mx - 70 + Math.random() * 140, y: cloudY + 20, snow: temp <= 0 }); if (rainT <= 0 || cloud <= 0.05) raining = false; }
      drops.forEach((d) => { d.y += (d.snow ? 60 : 260) * dt; d.x += d.snow ? Math.sin(d.y / 10) * 0.6 : 0; });
      drops = drops.filter((d) => { if (d.y > H * 0.5) { if (d.snow) snowCover = Math.min(1, snowCover + 0.004); else river = Math.min(1, river + 0.01); return false; } return true; });
      if (temp > 0 && snowCover > 0) { snowCover = Math.max(0, snowCover - dt * 0.05 * (temp / 10)); river = Math.min(1, river + dt * 0.03); }
      river = Math.max(0, river - dt * 0.05);
      ctx.clearRect(0, 0, W, H);
      const sk = ctx.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, sun ? "#6cc4ff" : "#3a4d8a"); sk.addColorStop(1, "#d8f2ff"); ctx.fillStyle = sk; ctx.fillRect(0, 0, W, H);
      if (sun) { ball(ctx, W - 44, 44, 18 + sun * 5, "#fff6b0", "#ffb020"); }
      ctx.fillStyle = "#1f7ad1"; ctx.fillRect(seaX, seaY, W - seaX, H - seaY); text(ctx, "البحر", (seaX + W) / 2, seaY + 34, 15);
      ctx.fillStyle = "#6b8f3a"; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H * 0.7); ctx.lineTo(mx, H * 0.42); ctx.lineTo(seaX - 20, H * 0.76); ctx.lineTo(seaX, seaY); ctx.lineTo(seaX, H); ctx.fill();
      if (snowCover > 0.02) { ctx.fillStyle = "rgba(255,255,255," + Math.min(1, snowCover * 1.5) + ")"; ctx.beginPath(); ctx.moveTo(mx - 70 * snowCover - 20, H * 0.42 + 30 + 40 * snowCover); ctx.lineTo(mx, H * 0.42); ctx.lineTo(mx + 70 * snowCover + 20, H * 0.42 + 30 + 40 * snowCover); ctx.fill(); }
      if (river > 0.02) { ctx.strokeStyle = "rgba(60,150,240," + Math.min(1, river * 2) + ")"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(mx + 10, H * 0.48); ctx.quadraticCurveTo(mx + 60, H * 0.7, seaX, seaY + 4); ctx.stroke(); text(ctx, "نهر", mx + 70, H * 0.62, 13); }
      ctx.fillStyle = "rgba(255,255,255,.75)"; vap.forEach((p) => { ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill(); });
      const c = Math.min(cloud, 1), cc = Math.round(255 - 130 * c), cxp = mx + 80 - c * 60;
      if (cloud > 0.02) { ctx.fillStyle = `rgb(${cc},${cc},${cc + 10})`; [[-50, 6, 30], [-15, -8, 38], [25, 0, 32], [55, 10, 24]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(cxp + dx, cloudY + dy, r * (0.5 + 0.5 * c), 0, 7); ctx.fill(); }); }
      drops.forEach((d) => { if (d.snow) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(d.x, d.y, 3.2, 0, 7); ctx.fill(); } else { ctx.strokeStyle = "#2a6bd1"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x, d.y + 8); ctx.stroke(); } });
      if ((acc += dt) > 0.2) {
        acc = 0; const act = [vap.length > 0, cloud > 0.05 && !raining, raining, river > 0.05];
        act.forEach((a, i) => $("#wcs-" + i, panel).setAttribute("aria-pressed", String(a)));
        $("#wc-info", panel).textContent = raining ? (temp <= 0 ? "الهطل على شكل ثلج لأن الهواء فوق الجبل بارد (صفر أو أقل)." : "امتلأت الغيمة بقطرات الماء فثقلت وهطلت مطرًا.") :
          cloud > 0.05 ? "يبرد بخار الماء في الأعلى فيتكاثف ويكوّن قطرات صغيرة تتجمع في غيمة." :
            sun ? "تسخّن الشمس ماء البحر فيتبخّر ويصعد بخار الماء إلى الأعلى." : "من دون حرارة الشمس يتوقف التبخر، فلا تتكوّن غيوم جديدة.";
        state.water = { sun, temp, cloud, raining, snow: raining && temp <= 0, snowCover, river };
      }
      void t;
    });
    return () => { stop(); cs.ro.disconnect(); };
  }

  /* =============== الصوت (علوم الخامس ١٠-١) =============== */
  const MED = [["الهواء", 343], ["الماء", 1480], ["الفولاذ", 5100], ["الفراغ", 0]];
  function sound(stage, panel) {
    const cs = canvasStage(stage, "4/3"); let fq = 300, amp = 5, md = 0, played = 0, ring = [], last = 0; let ac = null;
    panel.innerHTML = `<label>درجة الصوت (التردد): <b id="sd-fv"></b>${slider("sd-f", 100, 1000, 50, fq)}</label>
      <label>شدة الصوت (قوة الاهتزاز): <b id="sd-av"></b>${slider("sd-a", 1, 10, 1, amp)}</label>
      <div class="chips">${MED.map((m, i) => `<button type="button" class="chip" data-md="${i}" id="med-${i}">${m[0]}</button>`).join("")}</div>
      <button type="button" class="btn" id="sd-play">اسمع الصوت</button><p class="info" id="sd-info"></p>`;
    const upd = () => {
      $("#sd-fv", panel).textContent = AR(fq) + " هرتز · " + (fq < 300 ? "غليظ" : fq > 600 ? "حادّ" : "متوسط");
      $("#sd-av", panel).textContent = AR(amp) + " · " + (amp <= 3 ? "منخفض" : amp >= 8 ? "عالٍ" : "متوسط");
      panel.querySelectorAll("[data-md]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.md === md)));
      $("#sd-info", panel).textContent = MED[md][1] ? "ينتقل الصوت في " + MED[md][0] + " بسرعة نحو " + AR(MED[md][1]) + " م/ث. كلما زاد التردد صار الصوت أحدّ، وكلما زادت قوة الاهتزاز صار الصوت أعلى." : "لا ينتقل الصوت في الفراغ، لأنه يحتاج إلى وسط (صلب أو سائل أو غاز) تهتز جسيماته.";
      state.sound = { freq: fq, amp, medium: MED[md][0], speed: MED[md][1], played };
    };
    $("#sd-f", panel).addEventListener("input", (e) => { fq = +e.target.value; upd(); });
    $("#sd-a", panel).addEventListener("input", (e) => { amp = +e.target.value; upd(); });
    panel.querySelectorAll("[data-md]").forEach((b) => b.addEventListener("click", () => { md = +b.dataset.md; ring = []; upd(); }));
    $("#sd-play", panel).addEventListener("click", () => {
      played++; upd(); if (!MED[md][1]) return;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        const o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.value = fq;
        g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(0.03 * amp, ac.currentTime + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.9);
        o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.95);
      } catch (e) { /* لا يدعم المتصفح الصوت */ }
    });
    upd();
    const stop = loop((dt, t) => {
      const { ctx, W, H } = cs; ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = ["#0f1a40", "#0d3b6e", "#3a4250", "#05060f"][md]; ctx.fillRect(0, 0, W, H);
      const sx = W - 60, sy = H * 0.3;
      ctx.fillStyle = "#5a5f7a"; ctx.fillRect(sx, sy - 34, 34, 68); ctx.fillStyle = "#2b2f45"; ctx.beginPath(); ctx.moveTo(sx, sy - 22); ctx.lineTo(sx - 30, sy - 44); ctx.lineTo(sx - 30, sy + 44); ctx.lineTo(sx, sy + 22); ctx.fill();
      const push = Math.sin(t * 20) * amp * 0.5; ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.ellipse(sx - 30 + push, sy, 6, 40, 0, 0, 7); ctx.fill();
      if (MED[md][1] && t - last > 0.6 - fq / 2500) { last = t; ring.push(0); }
      const sp = MED[md][1] ? 60 + Math.log10(MED[md][1]) * 40 : 0;
      ring = ring.map((r) => r + sp * dt).filter((r) => r < W);
      ring.forEach((r) => { ctx.strokeStyle = `rgba(90,184,255,${(1 - r / W) * (0.3 + amp / 14)})`; ctx.lineWidth = 2 + amp / 3; ctx.beginPath(); ctx.arc(sx - 30, sy, r, Math.PI * 0.62, Math.PI * 1.38); ctx.stroke(); });
      if (!MED[md][1]) text(ctx, "فراغ: لا صوت!", W / 2, sy, 22, "#ff6a45");
      // wave graph
      const gy = H * 0.76, gh = H * 0.18;
      ctx.strokeStyle = "#ffffff33"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(20, gy); ctx.lineTo(W - 20, gy); ctx.stroke();
      ctx.strokeStyle = "#3fd7b5"; ctx.lineWidth = 3; ctx.beginPath();
      for (let x = 20; x <= W - 20; x += 2) { const ph = ((x - 20) / (W - 40)) * (fq / 100) * Math.PI * 2 - t * 6; const y = gy + Math.sin(ph) * gh * amp / 10 * (MED[md][1] ? 1 : 0); x === 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();
      text(ctx, "شكل الموجة: عدد الموجات = درجة الصوت، وارتفاعها = شدته", W / 2, H - 10, 13, "#ffffffcc");
    });
    return () => { stop(); cs.ro.disconnect(); if (ac) ac.close().catch(() => {}); };
  }

  /* =============== الكسور المتكافئة (رياضيات الرابع ١١-٤) =============== */
  const FCH = [[1, 2, 8], [2, 3, 6], [3, 4, 12], [1, 3, 9], [2, 5, 10], [3, 5, 10]];
  function fractions(stage, panel) {
    const cs = canvasStage(stage, "4/3"); let ci = 0, n = 1, d = 2, solved = 0;
    panel.innerHTML = `<div class="sort-card"><small>التحدي</small><b id="fc-goal"></b></div>
      <div class="chips"><span class="info">البسط:</span><button type="button" class="chip" id="fc-nm" aria-label="أنقص البسط">−</button><b id="fc-n"></b><button type="button" class="chip" id="fc-np" aria-label="زد البسط">+</button></div>
      <div class="chips"><span class="info">المقام:</span><button type="button" class="chip" id="fc-dm" aria-label="أنقص المقام">−</button><b id="fc-d"></b><button type="button" class="chip" id="fc-dp" aria-label="زد المقام">+</button></div>
      <p class="sort-fb" id="fc-fb"></p><button type="button" class="btn" id="fc-next" hidden>تحدٍّ جديد</button><p class="info" id="fc-score"></p>`;
    const upd = () => {
      const [a, b, D2] = FCH[ci], eq = a * d === b * n, win = eq && d === D2;
      $("#fc-goal", panel).innerHTML = "كوّن كسرًا مكافئًا لـ " + FR(a, b) + " مقامه " + AR(D2);
      $("#fc-n", panel).textContent = AR(n); $("#fc-d", panel).textContent = AR(d);
      const fb = $("#fc-fb", panel);
      fb.className = "sort-fb " + (win ? "ok" : eq ? "ok" : "bad");
      fb.innerHTML = win ? "ممتاز! " + FR(a, b) + " = " + FR(n, d) + " لأننا ضربنا البسط والمقام في " + AR(D2 / b) + "." : eq ? FR(n, d) + " يكافئ " + FR(a, b) + "، لكن المطلوب مقامه " + AR(D2) + "." : FR(n, d) + (n * b > a * d ? " أكبر من " : " أصغر من ") + FR(a, b) + ". قارن طول الجزأين الملوّنين.";
      $("#fc-next", panel).hidden = !win; $("#fc-score", panel).textContent = "التحديات المحلولة: " + AR(solved);
      state.frac = { goal: [a, b, D2], n, d, eq, win, solved };
      return win;
    };
    const set = (dn, dd) => { d = Math.max(1, Math.min(12, d + dd)); n = Math.max(0, Math.min(d, n + dn)); const w0 = state.frac && state.frac.win; if (upd() && !w0) solved++, upd(); };
    $("#fc-nm", panel).addEventListener("click", () => set(-1, 0)); $("#fc-np", panel).addEventListener("click", () => set(1, 0));
    $("#fc-dm", panel).addEventListener("click", () => set(0, -1)); $("#fc-dp", panel).addEventListener("click", () => set(0, 1));
    $("#fc-next", panel).addEventListener("click", () => { ci = (ci + 1) % FCH.length; n = 1; d = 2; state.frac = null; upd(); });
    upd();
    const bar = (ctx, x, y, w, h, num, den, col) => {
      for (let k = 0; k < den; k++) { const xx = x + w - (k + 1) * w / den; ctx.fillStyle = k < num ? col : "#252c66"; ctx.fillRect(xx + 1, y, w / den - 2, h); }
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
    };
    const stop = loop(() => {
      const { ctx, W, H } = cs, [a, b] = FCH[ci]; ctx.clearRect(0, 0, W, H);
      const x = W * 0.08, w = W * 0.84, h = H * 0.18;
      bar(ctx, x, H * 0.2, w, h, a, b, "#ffd23f"); frac(ctx, a, b, W / 2, H * 0.1, 20, "#ffd23f");
      bar(ctx, x, H * 0.66, w, h, n, d, "#3fd7b5"); frac(ctx, n, d, W / 2, H * 0.565, 20, "#3fd7b5");
      const ea = x + w - w * a / b, eb = x + w - w * n / d;
      ctx.setLineDash([6, 6]); ctx.strokeStyle = "#ffffffaa"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ea, H * 0.2); ctx.lineTo(ea, H * 0.84 + 10); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, a * d === b * n ? "= متكافئان" : n * b > a * d ? "الثاني أكبر" : "الثاني أصغر", W / 2, H * 0.46, 18, a * d === b * n ? "#3fd7b5" : "#ff8a5b");
      void eb;
    });
    return () => { stop(); cs.ro.disconnect(); };
  }

  /* =============== حجم المنشور (رياضيات الخامس ١٣-٦) =============== */
  function volume(stage, panel) {
    const cs = canvasStage(stage, "4/3"); let l = 4, w = 3, h = 2, grow = 0;
    panel.innerHTML = `<label>الطول (ل): <b id="vo-lv"></b>${slider("vo-l", 1, 6, 1, l)}</label>
      <label>العرض (ض): <b id="vo-wv"></b>${slider("vo-w", 1, 6, 1, w)}</label>
      <label>الارتفاع (ع): <b id="vo-hv"></b>${slider("vo-h", 1, 6, 1, h)}</label>
      <button type="button" class="ghost" id="vo-build">ابنِ المنشور طبقة طبقة</button><p class="info" id="vo-info"></p>`;
    const upd = () => {
      $("#vo-lv", panel).textContent = AR(l); $("#vo-wv", panel).textContent = AR(w); $("#vo-hv", panel).textContent = AR(h);
      $("#vo-info", panel).textContent = "في كل طبقة " + AR(l) + " × " + AR(w) + " = " + AR(l * w) + " مكعبًا، وعدد الطبقات " + AR(h) + ". الحجم = ل × ض × ع = " + AR(l) + " × " + AR(w) + " × " + AR(h) + " = " + AR(l * w * h) + " وحدة مكعبة.";
      state.volume = { l, w, h, v: l * w * h };
    };
    [["vo-l", (v) => (l = v)], ["vo-w", (v) => (w = v)], ["vo-h", (v) => (h = v)]].forEach(([id, fn]) => $("#" + id, panel).addEventListener("input", (e) => { fn(+e.target.value); grow = h; upd(); }));
    $("#vo-build", panel).addEventListener("click", () => { grow = 0; });
    grow = h; upd();
    const stop = loop((dt) => {
      const { ctx, W, H } = cs; ctx.clearRect(0, 0, W, H);
      grow = Math.min(h, grow + dt * 0.8);
      const s = Math.min(W / ((l + w) * 0.87 + 2), H / ((l + w) * 0.5 + h + 2)), cx = W / 2 + (w - l) * s * 0.43, cy = H * 0.5 - h * s * 0.15 + (l + w) * s * 0.0;
      const P = (x, y, z) => [cx + (x - y) * s * 0.87, cy - (l + w) * s * 0.25 + (x + y) * s * 0.5 - z * s + h * s * 0.5];
      const cubes = []; const layers = Math.ceil(grow - 1e-6);
      for (let k = 0; k < layers; k++) for (let i = 0; i < l; i++) for (let j = 0; j < w; j++) cubes.push([i, j, k]);
      cubes.sort((A, B) => A[0] + A[1] - B[0] - B[1] || A[2] - B[2]);
      const cols = ["#ffd23f", "#3fd7b5", "#5ab8ff", "#ff8a5b", "#b18cff", "#ff6a8a"];
      cubes.forEach(([i, j, k]) => {
        const dz = k === layers - 1 ? Math.max(0, layers - grow) * 1.5 : 0, z = k + dz, c = cols[k % 6];
        const f = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach((p, q) => (q ? ctx.lineTo(...P(...p)) : ctx.moveTo(...P(...p)))); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#14183a"; ctx.lineWidth = 1.2; ctx.stroke(); };
        f([[i, j, z + 1], [i + 1, j, z + 1], [i + 1, j + 1, z + 1], [i, j + 1, z + 1]], c);
        f([[i + 1, j, z], [i + 1, j + 1, z], [i + 1, j + 1, z + 1], [i + 1, j, z + 1]], shade(c, -0.18));
        f([[i, j + 1, z], [i + 1, j + 1, z], [i + 1, j + 1, z + 1], [i, j + 1, z + 1]], shade(c, -0.32));
      });
      const a1 = P(l, w, 0), a2 = P(l, 0, 0), a3 = P(0, w, 0);
      text(ctx, "ل = " + AR(l), (a1[0] + a3[0]) / 2 - 18, (a1[1] + a3[1]) / 2 + 26, 14, "#ffd23f");
      text(ctx, "ض = " + AR(w), (a1[0] + a2[0]) / 2 + 22, (a1[1] + a2[1]) / 2 + 26, 14, "#3fd7b5");
      text(ctx, "الحجم = " + AR(l * w * Math.min(h, layers)) + " وحدة مكعبة", W / 2, 26, 18);
    });
    return () => { stop(); cs.ro.disconnect(); };
  }
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * (1 + k)))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }

  /* =============== التحويلات الهندسية (رياضيات الخامس ١٢-٩) =============== */
  function transform(stage, panel) {
    const cs = canvasStage(stage, "4/3"), GW = 12, GH = 8, CX = 6, CY = 4;
    const BASE = [[2, 2], [5, 2], [5, 3], [3, 3], [3, 5], [2, 5]];
    let pts = BASE.map((p) => p.slice()), prev = null, last = "", ops = 0, anim = 1;
    const OPS = [["tl", "انسحاب يسارًا"], ["tr", "انسحاب يمينًا"], ["tu", "انسحاب للأعلى"], ["td", "انسحاب للأسفل"], ["fv", "انعكاس حول المحور الرأسي"], ["fh", "انعكاس حول المحور الأفقي"], ["r90", "دوران ٩٠° مع عقارب الساعة"]];
    panel.innerHTML = `<div class="chips">${OPS.map((o) => `<button type="button" class="chip" data-op="${o[0]}" id="op-${o[0]}">${o[1]}</button>`).join("")}</div>
      <button type="button" class="ghost" id="tf-reset">أعد الشكل</button><p class="info" id="tf-info">اختر تحويلًا هندسيًا وشاهد صورة الشكل. الشكل الأصلي يظهر بخط متقطع.</p>`;
    const inside = (P) => P.every(([x, y]) => x >= 0 && x <= GW && y >= 0 && y <= GH);
    const DESC = { t: "الانسحاب: ينزلق الشكل دون أن يدور أو ينقلب، فيبقى باتجاهه نفسه.", f: "الانعكاس: ينقلب الشكل كصورته في المرآة، وكل نقطة وصورتها على البُعد نفسه من محور الانعكاس.", r: "الدوران: يدور الشكل حول نقطة (مركز الدوران)، ويبقى بالحجم والشكل نفسيهما." };
    panel.querySelectorAll("[data-op]").forEach((b) => b.addEventListener("click", () => {
      const op = b.dataset.op; let np;
      if (op[0] === "t") { const [dx, dy] = { tl: [-1, 0], tr: [1, 0], tu: [0, 1], td: [0, -1] }[op]; np = pts.map(([x, y]) => [x + dx, y + dy]); }
      else if (op === "fv") np = pts.map(([x, y]) => [2 * CX - x, y]);
      else if (op === "fh") np = pts.map(([x, y]) => [x, 2 * CY - y]);
      else np = pts.map(([x, y]) => [CX + (y - CY), CY - (x - CX)]);
      if (!inside(np)) { $("#tf-info", panel).textContent = "سيخرج الشكل من الشبكة! جرّب تحويلًا آخر."; return; }
      prev = pts; pts = np; anim = 0; ops++; last = OPS.find((o) => o[0] === op)[1];
      $("#tf-info", panel).textContent = "آخر تحويل: " + last + ". " + DESC[op[0]];
      state.transform = { ops, last: op, pts: pts.map((p) => p.slice()) };
    }));
    $("#tf-reset", panel).addEventListener("click", () => { pts = BASE.map((p) => p.slice()); prev = null; ops = 0; anim = 1; state.transform = { ops: 0, last: null, pts }; });
    state.transform = { ops: 0, last: null, pts };
    const stop = loop((dt) => {
      const { ctx, W, H } = cs; ctx.clearRect(0, 0, W, H); anim = Math.min(1, anim + dt * 2.5);
      const u = Math.min((W - 30) / GW, (H - 30) / GH), ox = (W - u * GW) / 2, oy = (H - u * GH) / 2;
      const S = ([x, y]) => [ox + x * u, oy + (GH - y) * u];
      ctx.strokeStyle = "#ffffff22"; ctx.lineWidth = 1; for (let i = 0; i <= GW; i++) { ctx.beginPath(); ctx.moveTo(...S([i, 0])); ctx.lineTo(...S([i, GH])); ctx.stroke(); } for (let j = 0; j <= GH; j++) { ctx.beginPath(); ctx.moveTo(...S([0, j])); ctx.lineTo(...S([GW, j])); ctx.stroke(); }
      ctx.strokeStyle = "#ff6a45aa"; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(...S([CX, 0])); ctx.lineTo(...S([CX, GH])); ctx.moveTo(...S([0, CY])); ctx.lineTo(...S([GW, CY])); ctx.stroke();
      ball(ctx, ...S([CX, CY]), 5, "#fff", "#ff6a45");
      const poly = (P, fill, stroke, dash) => { ctx.setLineDash(dash || []); ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(...S(p)) : ctx.moveTo(...S(p)))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]); };
      poly(BASE, null, "#ffffff88", [6, 5]);
      const cur = prev && anim < 1 ? pts.map((p, i) => [prev[i][0] + (p[0] - prev[i][0]) * anim, prev[i][1] + (p[1] - prev[i][1]) * anim]) : pts;
      poly(cur, "#ffd23fcc", "#ffb020");
      ball(ctx, ...S(cur[0]), 6, "#fff", "#5ab8ff");
      text(ctx, "مركز الدوران", S([CX, CY])[0] + 50, S([CX, CY])[1] - 8, 11, "#ff8a5b");
    });
    return () => { stop(); cs.ro.disconnect(); };
  }

  /* =============== قياس الزوايا (رياضيات الخامس ١٢-٢) =============== */
  const ATG = [35, 90, 120, 150, 60, 180, 15, 105];
  function angles(stage, panel) {
    const cs = canvasStage(stage, "16/10"); let deg = 45, ti = 0, fb = "", solved = 0;
    panel.innerHTML = `<label>حرّك ضلع الزاوية: <b id="an-v"></b>${slider("an-d", 0, 180, 5, deg)}</label>
      <div class="sort-card"><small>التحدي</small><b id="an-goal"></b></div>
      <div class="chips"><button type="button" class="btn" id="an-check">تحقّق</button><button type="button" class="ghost" id="an-next">زاوية أخرى</button></div><p class="info" id="an-fb"></p>`;
    const kind = (d) => d === 0 ? "صفرية" : d < 90 ? "حادّة" : d === 90 ? "قائمة" : d < 180 ? "منفرجة" : "مستقيمة";
    const upd = () => {
      $("#an-v", panel).textContent = AR(deg) + "° · زاوية " + kind(deg);
      $("#an-goal", panel).textContent = "كوّن زاوية قياسها " + AR(ATG[ti]) + "°"; $("#an-fb", panel).textContent = fb;
      state.angle = { deg, kind: kind(deg), target: ATG[ti], solved };
    };
    $("#an-d", panel).addEventListener("input", (e) => { deg = +e.target.value; fb = ""; upd(); });
    $("#an-check", panel).addEventListener("click", () => { const t = ATG[ti]; if (deg === t) { solved++; fb = "صحيح! الزاوية " + AR(t) + "° زاوية " + kind(t) + "."; } else fb = "قياس زاويتك " + AR(deg) + "°، والمطلوب " + AR(t) + "°. " + (deg < t ? "افتحها أكثر." : "قلّل فتحتها."); upd(); });
    $("#an-next", panel).addEventListener("click", () => { ti = (ti + 1) % ATG.length; fb = ""; upd(); });
    upd();
    const stop = loop(() => {
      const { ctx, W, H } = cs; ctx.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H * 0.86, R = Math.min(W * 0.42, H * 0.75);
      ctx.fillStyle = "#bfe9ff33"; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#bfe9ff"; ctx.lineWidth = 2; ctx.stroke();
      for (let d = 0; d <= 180; d += 5) { const a = -d * Math.PI / 180, r1 = d % 10 ? R - 8 : R - 16; ctx.strokeStyle = "#bfe9ff"; ctx.lineWidth = d % 10 ? 1 : 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke(); if (d % 30 === 0) text(ctx, AR(d), cx + Math.cos(a) * (R - 32), cy + Math.sin(a) * (R - 32) + 5, 12, "#bfe9ff"); }
      const a = -deg * Math.PI / 180;
      ctx.fillStyle = "#ffd23f44"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 50, 0, a, true); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#3fd7b5"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R + 10, cy); ctx.stroke();
      ctx.strokeStyle = "#ff6a45"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (R + 10), cy + Math.sin(a) * (R + 10)); ctx.stroke();
      if (deg === 90) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(cx, cy - 22, 22, 22); }
      ball(ctx, cx, cy, 7, "#fff", "#ffd23f");
      text(ctx, AR(deg) + "°", cx + Math.cos(a / 2) * 80, cy + Math.sin(a / 2) * 80 + 6, 20, "#ffd23f");
      text(ctx, "زاوية " + kind(deg), W / 2, 24, 18);
    });
    return () => { stop(); cs.ro.disconnect(); };
  }

  const MOUNT = { circuit, photo, cells, changes, body, life, quake, foodweb, adapt, forces, heat, light, lever, water, sound, fractions, angles, transform, volume };

  /* ---------- المعرض وصفحة المختبر ---------- */
  function gallery() {
    const g = $("#lab-grid"), f = $("#lab-filter"); if (!g) return;
    const filt = f.dataset.g || "all", tf = $("#lab-term"), tfilt = (tf && tf.dataset.t) || "all";
    g.innerHTML = LABS.filter((L) => (filt === "all" || L.book[1] === filt) && (tfilt === "all" || String(TERMOF(L)) === tfilt)).map((L) => {
      const l = lessonOf(L);
      return `<a class="lab-card" href="#lab-${L.id}" id="labcard-${L.id}" style="--c:${L.color}"><span class="tag">${GR[L.book]} · ${TL[TERMOF(L)]} · الدرس ${AR(L.code)}</span><h3>${L.title}</h3><p>${L.blurb}</p><small>${l ? l.title : ""}</small><span class="go">ادخل المختبر ←</span></a>`;
    }).join("");
  }
  const fl = $("#lab-filter");
  if (fl) fl.querySelectorAll("[data-g]").forEach((b) => b.addEventListener("click", () => { fl.dataset.g = b.dataset.g; fl.querySelectorAll("[data-g]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); gallery(); }));
  const tfl = $("#lab-term");
  if (tfl) tfl.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => { tfl.dataset.t = b.dataset.t; tfl.querySelectorAll("[data-t]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); gallery(); }));
  gallery();

  let cleanup = null;
  function open(id) {
    if (cleanup) { cleanup(); cleanup = null; }
    const L = LABS.find((x) => x.id === id), root = $("#labx");
    if (!L || !MOUNT[id]) { root.innerHTML = `<h2>المختبر غير موجود</h2><a class="btn" href="#lab">كل المختبرات</a>`; return; }
    const l = lessonOf(L);
    root.innerHTML = `<a class="back" href="#lab">→ كل المختبرات</a><h2 style="font-size:34px">${L.title}</h2>
      <p class="note">${GR[L.book]} · ${TL[TERMOF(L)]} · الدرس ${AR(L.code)}: ${l ? l.title : ""}</p>
      <div class="guide"><img src="assets/mascot-face.webp" width="256" height="256" alt=""><p>${L.blurb}</p></div>
      <div class="lab"><div id="lx-stage"></div><div class="panel labctl" id="lx-panel"></div></div>`;
    const panel = $("#lx-panel");
    cleanup = MOUNT[id]($("#lx-stage"), panel);
    const a = document.createElement("a"); a.className = "btn"; a.id = "lx-question"; a.href = "#lesson-" + (l ? l.id : ""); a.textContent = "افتح سؤال الدرس"; panel.append(a);
    state.open = id;
  }
  document.addEventListener("madar:lab", (e) => open(e.detail));
  document.addEventListener("madar:view", (e) => { if (e.detail !== "labx" && cleanup) { cleanup(); cleanup = null; } });
  window.MadarLabs = { LABS, state, open };
  if (/^#lab-/.test(location.hash) && location.hash !== "#lab-matter") requestAnimationFrame(() => open(location.hash.slice(5)));
})();
