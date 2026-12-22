/* مدار المنذر – الدخول بالرموز، ولوحات الطالب والمعلمة والإدارة */
(function () {
  const A = window.MADAR_ACCESS, D = window.MADAR_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const AR = (n) => String(n).replace(/\./g, ",").replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem("madar." + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("madar." + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem("madar." + k); } catch (e) {} },
    keys() { try { return Object.keys(localStorage).filter((k) => k.startsWith("madar.")).map((k) => k.slice(6)); } catch (e) { return []; } },
  };
  const CLS = Object.fromEntries(A.classes.map((c) => [c.id, c]));
  const clsName = (id) => (CLS[id] ? CLS[id].name.replace(/\d+/, (d) => AR(d)) : id);
  const LIDX = D.lessons.map((l) => l.id);

  /* ---------- التشفير ---------- */
  const te = new TextEncoder();
  const norm = (s) => String(s || "").replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0).replace(/[^0-9]/g, "");
  async function pbkdf(code, salt, bits) {
    const k = await crypto.subtle.importKey("raw", te.encode(code), "PBKDF2", false, ["deriveBits"]);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", salt: te.encode(salt), iterations: A.iter, hash: "SHA-256" }, k, bits));
  }
  const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function decrypt(encd, code) {
    const [iv, data] = encd.split(".");
    const raw = await pbkdf(code, A.salt + ":enc", 256);
    const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(iv) }, key, b64(data))));
  }

  /* ---------- الجلسة ---------- */
  /* الاسم يُوحَّد ليصير مفتاحًا ثابتًا: بلا تشكيل، وهمزات الألف ألفًا، والتاء المربوطة هاءً */
  const nameKey = (s) => String(s || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, " ").trim();
  const studentId = (cls, nm) => "st." + cls + "." + nameKey(nm);
  let session = store.get("session", null);
    const valid = (s) => s && (s.role === "student" ? s.v === 2 && CLS[s.cls] && s.name : s.role === "visitor" ? true : A.users[s.id] && A.users[s.id].role === s.role);
  if (!valid(session)) session = null;
  else if (session.role === "teacher") session.classes = A.users[session.id].classes;
  /* التحقق من رمز: يعيد المستخدم إن طابق الرمز الدور المطلوب */
  async function checkCode(raw, role, msg, btn) {
    const code = norm(raw); msg.textContent = "";
    if (!crypto || !crypto.subtle) { msg.textContent = "المتصفح لا يدعم الدخول الآمن. افتح الموقع عبر رابط يبدأ بـ https."; return null; }
    if (code.length < 6) { msg.textContent = "الرمز قصير. تأكّد من كتابته كاملًا."; return null; }
    btn.disabled = true; msg.textContent = "جارٍ التحقق…";
    try {
      const id = hex(await pbkdf(code, A.salt, 128)), u = A.users[id];
      if (!u || u.role !== role) { msg.textContent = role === "teacher" ? "الرمز غير صحيح. تأكّدي منه أو اسألي الإدارة." : "الرمز غير صحيح."; return null; }
      msg.textContent = ""; return { id, u, code };
    } catch (err) { msg.textContent = "تعذّر التحقق من الرمز."; return null; }
    finally { btn.disabled = false; }
  }
  let pendingStudent = false;
  const scoresKey = () => (session ? "scores." + session.id : "scores.guest");
  function profile() { return session && session.role === "student" ? { cls: session.cls, name: session.name } : null; }

  /* ---------- شاشة الدخول ---------- */
  const overlay = $("#login");
  function showLogin(step) {
    overlay.hidden = false; document.body.classList.add("locked");
    $("#login-step-code").hidden = step !== "code"; $("#login-step-name").hidden = step !== "name"; $("#login-step-teacher").hidden = step !== "teacher";
    $("#login-bubble").textContent = step === "name" ? "رائع! الآن اكتب اسمك الثنائي واختر صفك من القائمة." : step === "teacher" ? "أهلًا بك يا أستاذة! اكتبي رمزك لتفتحي لوحتك." : "أهلًا! أنا مستكشف المنذر. من أنت؟ اختر لنبدأ الرحلة.";
    if (step === "name") { $("#name-msg").textContent = ""; const last = store.get("last.student", null); if (!$("#login-name").value && last) $("#login-name").value = last.name; if (!$("#login-cls").value && last) $("#login-cls").value = last.cls; }
    (step === "name" ? $("#login-name") : step === "teacher" ? $("#login-teacher") : $("#who-student")).focus();
  }
  function hideLogin() { overlay.hidden = true; document.body.classList.remove("locked"); }
  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const r = await checkCode($("#login-code").value, "admin", $("#login-msg"), $("#login-go")); if (!r) return;
    session = { id: r.id, role: "admin", name: r.u.name || "", code: r.code }; store.set("session", session); done();
  });
  $("#who-student").addEventListener("click", () => { pendingStudent = true; showLogin("name"); });
  $("#who-teacher").addEventListener("click", () => showLogin("teacher"));
  $("#who-visitor").addEventListener("click", () => { session = { role: "visitor", id: "visitor", name: "زائر" }; store.set("session", session); done(); });
  $("#teacher-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const r = await checkCode($("#login-teacher").value, "teacher", $("#teacher-msg"), $("#teacher-go")); if (!r) return;
    $("#login-teacher").value = "";
    session = { id: r.id, role: "teacher", name: r.u.name, classes: r.u.classes, code: r.code }; store.set("session", session); done();
  });
  $("#teacher-back").addEventListener("click", () => showLogin("code"));
  $("#login-cls").innerHTML = `<option value="">— اختر صفك —</option>` + [4, 5].map((g) => `<optgroup label="الصف ${g === 4 ? "الرابع" : "الخامس"}">${A.classes.filter((c) => c.grade === g).map((c) => `<option value="${c.id}">${clsName(c.id)}</option>`).join("")}</optgroup>`).join("");
  $("#name-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const nm = $("#login-name").value.trim().replace(/\s+/g, " ").slice(0, 40), cls = $("#login-cls").value;
    if (nameKey(nm).length < 2) { $("#name-msg").textContent = "اكتب اسمك من فضلك."; return; }
    if (nm.split(" ").length < 2) { $("#name-msg").textContent = "اكتب اسمك الثنائي (اسمك واسم أبيك) حتى تعرفك معلمتك."; return; }
    if (!CLS[cls]) { $("#name-msg").textContent = "اختر صفك من القائمة."; return; }
    if (!pendingStudent && !(session && session.role === "student")) { showLogin("code"); return; }
    const oldId = session && session.role === "student" ? session.id : null, id = studentId(cls, nm);
    // عند تغيير الاسم أو الصف تنتقل نتائج الطالب معه على هذا الجهاز
    if (oldId && oldId !== id) { const a = store.get("scores." + oldId, {}), b = store.get("scores." + id, {}); store.set("scores." + id, Object.assign({}, a, b)); store.del("scores." + oldId); store.del("profile." + oldId); }
    session = { v: 2, id, role: "student", name: nm, cls };
    pendingStudent = false;
    store.set("session", session); store.set("profile." + id, { cls, name: nm }); store.set("last.student", { cls, name: nm });
    done();
  });
  $("#name-back").addEventListener("click", () => { if (session && session.role === "student") hideLogin(); else { pendingStudent = false; showLogin("code"); } });
  function done() {
    hideLogin(); $("#login-code").value = ""; paintUser();
    if (session.role === "student") store.set("grade", CLS[session.cls].grade);
    location.hash = session.role === "admin" ? "admin" : session.role === "teacher" ? "teacher" : "home";
    window.MadarApp && window.MadarApp.refresh();
  }
  function logout() { store.del("session"); session = null; pendingStudent = false; $("#login-name").value = ""; $("#login-cls").value = ""; paintUser(); location.hash = "home"; showLogin("code"); }

  function paintUser() {
    const chip = $("#user-chip"), nav = $("#nav-me");
    if (!session) { chip.hidden = true; nav.hidden = true; return; }
    chip.hidden = false;
    $("#user-name").textContent = session.role === "student" ? session.name + " · " + clsName(session.cls) : session.name;
    $("#logout").textContent = session.role === "visitor" ? "سجّل دخولك" : "خروج";
    nav.hidden = session.role === "visitor";
    nav.href = "#" + (session.role === "admin" ? "admin" : session.role === "teacher" ? "teacher" : "me");
    nav.dataset.nav = session.role === "admin" ? "admin" : session.role === "teacher" ? "teacher" : "me";
    nav.textContent = session.role === "admin" ? "لوحة الإدارة" : session.role === "teacher" ? "لوحة المعلمة" : "نتائجي";
  }
  $("#logout").addEventListener("click", logout);

  /* ---------- رمز النتيجة ---------- */
  const cks = (s) => { let h = 5381; for (const ch of s) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0; return (h % 46656).toString(36).padStart(3, "0"); };
  function resultCode() {
    const sc = store.get(scoresKey(), {});
    const r = Object.entries(sc).map(([lid, v]) => [LIDX.indexOf(lid), v.s, v.t]).filter((x) => x[0] >= 0);
    const body = btoa(unescape(encodeURIComponent(JSON.stringify({ c: session.cls, nm: session.name, r, at: Date.now() })))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return "MDR1-" + body + "-" + cks(body);
  }
  function parseResultCodes(text) {
    const out = [], bad = [];
    (text.match(/MDR1-[A-Za-z0-9_-]+-[0-9a-z]{3}/g) || []).forEach((m) => {
      const parts = m.split("-"), ck = parts.pop(), body = parts.slice(1).join("-");
      if (cks(body) !== ck) { bad.push(m); return; }
      try { const o = JSON.parse(decodeURIComponent(escape(atob(body.replace(/-/g, "+").replace(/_/g, "/"))))); out.push(o); } catch (e) { bad.push(m); }
    });
    return { out, bad };
  }

  /* ---------- النتائج المعروفة على هذا الجهاز ---------- */
  function deviceResults() {
    const res = store.get("t.results", {});
    store.keys().filter((k) => k.startsWith("profile.")).forEach((k) => {
      const id = k.slice(8), p = store.get(k, null), sc = store.get("scores." + id, {});
      if (!p || !p.name || !CLS[p.cls] || !id.startsWith("st.")) return; const key = p.cls + "#" + nameKey(p.name), at = Math.max(0, ...Object.values(sc).map((v) => v.at || 0));
      if (!res[key] || (res[key].at || 0) <= at) res[key] = { name: p.name, r: Object.fromEntries(Object.entries(sc).map(([l, v]) => [l, { s: v.s, t: v.t }])), at };
    });
    return res;
  }
  /* نتائج جوجل شيت: صفوف [الوقت، الصف، الاسم، معرّف الدرس، الدرجة، من] تُدمج مع النتائج المحفوظة */
  function mergeCloud(rows, allowed) {
    const res = store.get("t.results", {}); let n = 0; const seen = new Set();
    (rows || []).forEach(([at, c, nm, lid, sc, t]) => {
      if (!CLS[c] || !nm || !D.lessons.some((l) => l.id === lid) || (allowed && !allowed.includes(c))) return;
      const key = c + "#" + nameKey(nm), e = res[key] || (res[key] = { name: nm, at: 0, r: {} });
      const old = e.r[lid];
      if (!old || (old.at || 0) <= at) e.r[lid] = { s: +sc, t: +t, at: +at };
      e.at = Math.max(e.at || 0, +at); seen.add(key); n++;
    });
    store.set("t.results", res);
    return seen.size;
  }
  function importResults(text, allowed) {
    const { out, bad } = parseResultCodes(text), res = store.get("t.results", {});
    let added = 0, skipped = 0;
    out.forEach((o) => {
      if (allowed && !allowed.includes(o.c)) { skipped++; return; }
      if (!CLS[o.c] || !o.nm) { bad.push(o); return; }
      const key = o.c + "#" + nameKey(o.nm);
      if (res[key] && (res[key].at || 0) > o.at) return;
      res[key] = { name: o.nm, at: o.at, r: Object.fromEntries(o.r.filter((x) => LIDX[x[0]]).map((x) => [LIDX[x[0]], { s: x[1], t: x[2] }])) };
      added++;
    });
    store.set("t.results", res);
    return "أُضيفت نتائج " + AR(added) + " طالب" + (skipped ? "، وتُجوهل " + AR(skipped) + " من صفوف أخرى" : "") + (bad.length ? "، و" + AR(bad.length) + " رمز غير صالح" : "") + ".";
  }

  /* ---------- أدوات العرض ---------- */
  async function copy(text, btn) {
    try { await navigator.clipboard.writeText(text); btn.textContent = "نُسخ ✓"; }
    catch (e) { const t = document.createElement("textarea"); t.value = text; document.body.append(t); t.select(); try { document.execCommand("copy"); btn.textContent = "نُسخ ✓"; } catch (e2) { btn.textContent = "انسخ يدويًا"; } t.remove(); }
    setTimeout(() => (btn.textContent = btn.dataset.label), 1800);
  }
  const canPrint = (() => { try { return window.self === window.top; } catch (e) { return false; } })();
  const fmtCode = (c) => { const h = c.length > 6 ? c.length / 2 : 3; return c.slice(0, h) + " " + c.slice(h); };
  const avg = (r) => { const v = Object.values(r || {}); if (!v.length) return null; return Math.round((100 * v.reduce((a, x) => a + x.s / x.t, 0)) / v.length); };
  const ago = (t) => (t ? new Date(t).toLocaleDateString("ar-BH", { day: "numeric", month: "long" }) : "—");

  function classTable(cls, results) {
    const keys = Object.keys(results).filter((k) => k.startsWith(cls + "#")).sort((a, b) => results[a].name.localeCompare(results[b].name, "ar"));
    if (!keys.length) return `<p class="panel note">لم تصل نتائج أي طالب من هذا الصف بعد. يدخل الطالب باسمه وصفه، وبعد التدريب يرسل كل طالب «رمز نتيجتي» إليك.</p>`;
    return `<div class="scroll"><table class="dash-table"><thead><tr><th>م</th><th>اسم الطالب</th><th>الدروس المنجزة</th><th>المتوسط</th><th>آخر نشاط</th></tr></thead><tbody>${keys.map((k, i) => {
      const r = results[k], a = avg(r.r);
      return `<tr data-k="${esc(k)}" class="has"><td>${AR(i + 1)}</td><td>${esc(r.name)}</td><td>${AR(Object.keys(r.r).length)}</td><td>${a === null ? "—" : `<span class="pct" style="--p:${a}%">${AR(a)}٪</span>`}</td><td>${ago(r.at)}</td></tr>`;
    }).join("")}</tbody></table></div>`;
  }
  function detail(r) {
    const rows = Object.entries(r.r).map(([lid, v]) => { const l = D.lessons.find((x) => x.id === lid); return l ? `<tr><td>${l.subject === "math" ? "رياضيات" : "علوم"} ${AR(l.grade)} · ${(l.term || 1) === 2 ? "الفصل الثاني" : "الفصل الأول"}</td><td>${AR(l.code)} ${esc(l.title)}</td><td>${AR(v.s)} من ${AR(v.t)}</td></tr>` : ""; }).join("");
    return `<div class="panel detail"><h4>${esc(r.name)}</h4><div class="scroll"><table class="dash-table"><thead><tr><th>المادة</th><th>الدرس</th><th>الدرجة</th></tr></thead><tbody>${rows || "<tr><td colspan=3>لا دروس بعد</td></tr>"}</tbody></table></div></div>`;
  }
  /* ---------- لوحة المعلمة والإدارة ---------- */
  async function renderDash(root, role) {
    if (!session || session.role !== role) { root.innerHTML = `<h2>${role === "admin" ? "هذه الصفحة للإدارة فقط" : "هذه الصفحة للمعلمات فقط"}</h2><a class="btn" href="#home">الرئيسية</a>`; return; }
    const classes = role === "admin" ? A.classes.map((c) => c.id) : session.classes;
    let cur = store.get("dash.cls." + role, classes[0]); if (!classes.includes(cur)) cur = classes[0];
    let openRow = null, tcodes = null, cloudMsg = "";
    const pullCloud = async (manual) => {
      if (!(window.MadarCloud && MadarCloud.enabled && (window.MADAR_CONFIG || {}).showSheetResults && role === "admin")) return;
      if (!session.code) { cloudMsg = "اخرجي ثم ادخلي برمزك من جديد لجلب النتائج."; draw(); return; }
      const m = $("#cloud-msg", root); if (m) m.textContent = "جارٍ جلب النتائج…";
      try {
        const x = await MadarCloud.results(session.code);
        if (!x || !x.ok) cloudMsg = "رفض جوجل شيت الرمز. تأكّدي من إعداد الرموز في ملف الربط.";
        else { const n = mergeCloud(x.rows, role === "admin" ? null : classes); cloudMsg = "آخر تحديث: " + new Date().toLocaleTimeString("ar-BH", { hour: "2-digit", minute: "2-digit" }) + " · نتائج " + AR(n) + " طالبًا."; }
      } catch (e) { cloudMsg = "تعذّر الاتصال بجوجل شيت. تأكّدي من الإنترنت ثم أعيدي المحاولة."; }
      draw(); void manual;
    };
    if (role === "admin" && session.code) { try { tcodes = (await decrypt(A.users[session.id].enc, session.code)).teachers; } catch (e) { tcodes = null; } }
    const draw = () => {
      const results = deviceResults();
      const count = (c) => Object.keys(results).filter((k) => k.startsWith(c + "#")).length;
      const teacherOf = (c) => A.teachers.filter((t) => t.classes.includes(c)).map((t) => t.name).join("، ");
      const total = classes.reduce((t, c) => t + count(c), 0);
      root.innerHTML = `
        <h2 style="font-size:34px">${role === "admin" ? "لوحة الإدارة" : "لوحة المعلمة: " + esc(session.name)}</h2>
        ${role === "admin" ? `<div class="stats-row"><div><b>${AR(A.classes.length)}</b><span>صفًا</span></div><div><b>${AR(A.teachers.length)}</b><span>معلمات</span></div><div><b>${AR(total)}</b><span>طالبًا وصلت نتائجهم</span></div></div>
          ${tcodes ? `<details class="panel"><summary><b>رموز المعلمات</b></summary><div class="scroll"><table class="dash-table"><thead><tr><th>المعلمة</th><th>الصفوف</th><th>الرمز</th></tr></thead><tbody>${tcodes.map((t) => `<tr><td>${esc(t.name)}</td><td>${t.classes.map(clsName).join("، ")}</td><td class="code"><bdi dir="ltr">${fmtCode(t.code)}</bdi></td></tr>`).join("")}</tbody></table></div>
          <button type="button" class="ghost" id="copy-teachers" data-label="انسخ رموز المعلمات">انسخ رموز المعلمات</button></details>` : `<p class="note">لعرض رموز المعلمات: اخرج ثم ادخل برمز الإدارة من جديد.</p>`}` : ""}
        <div class="chips cls-tabs">${classes.map((c) => `<button type="button" class="chip" data-c="${c}" aria-pressed="${c === cur}">${clsName(c)} <small>${AR(count(c))}</small></button>`).join("")}</div>
        <div class="dash-head"><div><h3>${clsName(cur)}</h3><p class="note">المعلمة: ${esc(teacherOf(cur))} · وصلت نتائج ${AR(count(cur))} طالبًا</p></div></div>
        ${classTable(cur, results)}
        <div id="row-detail"></div>
        ${window.MadarCloud && MadarCloud.enabled && (window.MADAR_CONFIG || {}).showSheetResults && role === "admin" ? `<div class="panel import"><h3>النتائج من جوجل شيت</h3><p class="note">تصل نتيجة كل طالب لحظة ضغطه «تحقّق من إجاباتك»، وتتحدّث هذه اللوحة تلقائيًا كل دقيقة.</p><div class="row"><button type="button" id="cloud-go">حدّث النتائج الآن</button><span id="cloud-msg" class="note" aria-live="polite">${cloudMsg}</span></div></div>` : ""}
        <div class="panel import"><h3>أضف نتائج الطلاب</h3><p class="note">يضغط الطالب «رمز نتيجتي» في صفحة «نتائجي» ويرسل الرمز إليك. الصق رمزًا أو أكثر هنا. الطالب يُعرف بصفه واسمه، فإذا أرسل رمزًا أحدث حلّ محل القديم. نتائج الطلاب الذين يدخلون على هذا الجهاز نفسه تظهر تلقائيًا.</p>
          <textarea id="import-box" rows="3" placeholder="MDR1-…"></textarea><div class="row"><button type="button" id="import-go">أضف النتائج</button><span id="import-msg" class="note"></span></div></div>`;
      const ct = $("#copy-teachers", root); if (ct) ct.addEventListener("click", () => copy(tcodes.map((t) => `${t.name} (${t.classes.map(clsName).join("، ")}): ${fmtCode(t.code)}`).join("\n"), ct));
      root.querySelectorAll("[data-c]").forEach((x) => x.addEventListener("click", () => { cur = x.dataset.c; store.set("dash.cls." + role, cur); openRow = null; draw(); }));
      root.querySelectorAll("tr[data-k].has").forEach((tr) => tr.addEventListener("click", () => { openRow = openRow === tr.dataset.k ? null : tr.dataset.k; $("#row-detail", root).innerHTML = openRow ? detail(results[openRow]) : ""; }));
      if (openRow && results[openRow]) $("#row-detail", root).innerHTML = detail(results[openRow]);
      const cg = $("#cloud-go", root);
      if (cg) cg.addEventListener("click", () => pullCloud(true));
      $("#import-go", root).addEventListener("click", () => { const m = importResults($("#import-box", root).value, role === "admin" ? null : classes); draw(); $("#import-msg", root).textContent = m; });
      window.MadarAuth._dash = { cur, rows: count(cur), withRes: count(cur) };
    };
    draw();
    pullCloud(false);
    // تحديث تلقائي كل دقيقة ما دامت اللوحة مفتوحة، فتظهر نتائج الطلاب الجديدة دون ضغط أي زر
    clearInterval(window.__madarLive);
    if (window.MadarCloud && MadarCloud.enabled && (window.MADAR_CONFIG || {}).showSheetResults && role === "admin") window.__madarLive = setInterval(() => {
      if (location.hash.slice(1) !== role || !session || session.role !== role) { clearInterval(window.__madarLive); return; }
      if (document.visibilityState === "visible" && !openRow && !(document.activeElement && document.activeElement.id === "import-box")) pullCloud(false);
    }, 60000);
  }

  /* ---------- صفحة الطالب ---------- */
  function renderMe(root) {
    if (session && session.role === "visitor") { root.innerHTML = `<h2>أنت تتصفح كزائر</h2><p class="panel">نتائج الزوار لا تُحفظ. إن كنت طالبًا فسجّل دخولك باسمك وصفك لتُحفظ نتائجك وتصل إلى معلمتك.</p><button type="button" class="btn" id="me-login">سجّل دخولك</button>`; $("#me-login", root).addEventListener("click", logout); return; }
    if (!session || session.role !== "student") { root.innerHTML = `<h2>هذه الصفحة للطلاب</h2><a class="btn" href="#home">الرئيسية</a>`; return; }
    const sc = store.get(scoresKey(), {}), ent = Object.entries(sc);
    const a = ent.length ? Math.round((100 * ent.reduce((t, [, v]) => t + v.s / v.t, 0)) / ent.length) : null;
    root.innerHTML = `<h2 style="font-size:34px">نتائجي</h2>
      <div class="guide"><img src="assets/mascot-face.webp" width="256" height="256" alt=""><p>${ent.length ? "رائع يا " + esc(String(session.name).split(" ")[0]) + "! انسخ رمز نتائجك في الأسفل وأرسله لمعلمتك." : "هنا تُحفظ نتائج تدريباتك. هيا نبدأ أول درس!"}</p></div>
      <div class="stats-row"><div><b>${esc(session.name)}</b><span>${clsName(session.cls)}</span></div><div><b>${AR(ent.length)}</b><span>درسًا تدربت عليه</span></div><div><b>${a === null ? "—" : AR(a) + "٪"}</b><span>متوسط درجاتي</span></div></div>
      ${ent.length ? detail({ name: "الدروس التي تدربت عليها", r: sc }) : `<p class="panel">لم تتدرب على أي درس بعد. <a href="#practice">ابدأ التدريب</a></p>`}
      <div class="panel import"><h3>رمز نتيجتي</h3><p class="note">انسخ هذا الرمز وأرسله إلى معلمتك لتصل إليها نتائجك.</p>
        <textarea id="my-code" rows="3" readonly>${ent.length ? resultCode() : "تدرّب على درس أولًا"}</textarea>
        <div class="row"><button type="button" id="copy-my" data-label="انسخ رمز نتيجتي" ${ent.length ? "" : "disabled"}>انسخ رمز نتيجتي</button>
        <button type="button" class="ghost" id="change-name">غيّر اسمي أو صفي</button></div></div>`;
    const cb = $("#copy-my", root); cb.addEventListener("click", () => copy($("#my-code", root).value, cb));
    $("#change-name", root).addEventListener("click", () => { $("#login-name").value = session.name; $("#login-cls").value = session.cls; showLogin("name"); });
  }

  document.addEventListener("madar:view", (e) => {
    if (e.detail === "teacher") renderDash($("#teacher-root"), "teacher");
    if (e.detail === "admin") renderDash($("#admin-root"), "admin");
    if (e.detail === "me") renderMe($("#me-root"));
  });

  window.MadarAuth = { session: () => session, scoresKey, profile, resultCode: () => (session && session.role === "student" ? resultCode() : null), importResults, parseResultCodes, logout };
  paintUser();
  if (!session) showLogin("code");

})();
