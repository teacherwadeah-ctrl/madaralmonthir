/* مدار المنذر – التنقل والتدريبات والتصحيح */
(function () {
  const D = window.MADAR_DATA;
  const $ = (s) => document.querySelector(s);
  const SUBJ = { math: "الرياضيات", science: "العلوم" };
  const GRADE = { 4: "الصف الرابع", 5: "الصف الخامس" };
  const AR = (n) => String(n).replace(/\./g, ",").replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* الكسور «أ⁄ب» تُعرض مكدّسة: البسط فوق المقام كما في الكتاب */
  const fx = (s) => esc(s).replace(/([0-9٠-٩]+)⁄([0-9٠-٩]+)/g, '<span class="fr" role="math" aria-label="$1 على $2"><span>$1</span><span>$2</span></span>');
  window.MadarFx = fx;

  /* ---------- التصحيح: توحيد الأرقام والنصوص ---------- */
  function toLatinDigits(s) {
    return String(s ?? "")
      .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660)
      .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0);
  }
  function parseNum(s) {
    // الكتب تستعمل الفاصلة للكسر العشري (٢,٥)، لذلك تُقرأ الفاصلة دائمًا فاصلة عشرية.
    let t = toLatinDigits(s).trim().replace(/[\u200e\u200f\u066c]/g, "").replace(/[−–]/g, "-").replace(/[٫,،]/g, ".").replace(/⁄/g, "/");
    let m = t.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);            // عدد كسري: ٢ ١/٢
    if (m) return +m[3] === 0 ? NaN : +m[1] + +m[2] / +m[3];
    t = t.replace(/\s+/g, "");
    m = t.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);          // كسر: ٣/٤
    if (m) return +m[2] === 0 ? NaN : +m[1] / +m[2];
    return /^-?\d+(\.\d+)?$|^-?\.\d+$/.test(t) ? Number(t) : NaN;
  }
  function normText(s) {
    return toLatinDigits(s)
      .replace(/[\u064B-\u0652\u0640]/g, "")
      .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase()
      .replace(/^ال(?=\S)/, "");
  }
  function isCorrect(q, val) {
    const acc = [q.answer, ...(q.accept || [])];
    if (q.type === "mcq") return val !== null && Number(val) === Number(q.answer);
    if (q.type === "tf") return val !== null && String(val) === String(q.answer);
    if (q.type === "number") {
      const v = parseNum(val);
      return !isNaN(v) && acc.some((a) => Math.abs(parseNum(a) - v) < 1e-9);
    }
    const v = normText(val);
    return v !== "" && acc.some((a) => normText(a) === v);
  }
  window.MadarGrade = { parseNum, normText, isCorrect, toLatinDigits };

  /* ---------- حفظ محلي خفيف (آخر نتيجة على هذا الجهاز فقط) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("madar." + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("madar." + k, JSON.stringify(v)); } catch (e) {} },
  };

  const allLessons = D.lessons.concat(D.demoLesson ? [D.demoLesson] : []);
  const allQuestions = D.questions.concat(D.demoQuestions || []);
  const byId = Object.fromEntries(allLessons.map((l) => [l.id, l]));
  const qFor = (id) => allQuestions.filter((q) => q.lessonId === id);
  const bookTitle = (l) => (l.book && D.books[l.book]) || "";

  const SK = () => (window.MadarAuth ? window.MadarAuth.scoresKey() : "scores");
  const st = { grade: store.get("grade", null), term: null, subject: null, chapter: null };
  const TERM = { 1: "الفصل الدراسي الأول", 2: "الفصل الدراسي الثاني" };

  /* ---------- الرئيسية ---------- */
  $("#school-name").textContent = D.school;
  $("#foot-school").textContent = D.school;
  function paintGrade() {
    document.querySelectorAll("[data-grade]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.grade === st.grade)));
  }
  document.querySelectorAll("[data-grade]").forEach((b) =>
    b.addEventListener("click", () => {
      st.grade = +b.dataset.grade; st.term = null; st.subject = null; st.chapter = null;
      store.set("grade", st.grade); paintGrade();
      location.hash = "practice";
    })
  );
  const counts = { lessons: D.lessons.length, questions: D.questions.length };
  $("#home-stats").innerHTML =
    `<span>${AR(counts.lessons)} درسًا</span><span>${AR(counts.questions)} سؤالًا من كتب المنهج</span><span>فصلان دراسيان · ٨ كتب: رياضيات وعلوم للصفين الرابع والخامس</span><span id="visits" hidden></span>`;
  if (window.MadarCloud && MadarCloud.enabled) MadarCloud.stats().then((x) => { if (x && x.ok) { const v = $("#visits"); v.textContent = "عدد الزيارات: " + AR(x.visits) + " · زوار مختلفون: " + AR(x.devices); v.hidden = false; } }).catch(() => {});

  /* ---------- مسار الاختيار ---------- */
  function crumbs() {
    const parts = [`<button type="button" data-step="grade">${st.grade ? GRADE[st.grade] : "الصف"}</button>`];
    if (st.grade) parts.push(`<span>←</span><button type="button" data-step="term">${st.term ? TERM[st.term] : "الفصل الدراسي"}</button>`);
    if (st.term) parts.push(`<span>←</span><button type="button" data-step="subject">${st.subject ? SUBJ[st.subject] : "المادة"}</button>`);
    if (st.subject) parts.push(`<span>←</span><button type="button" data-step="chapter">${st.chapter ? esc(st.chapter) : "الفصل"}</button>`);
    if (st.chapter) parts.push(`<span>←</span><span>الدرس</span>`);
    $("#crumbs").innerHTML = parts.join("");
    $("#crumbs").querySelectorAll("[data-step]").forEach((b) =>
      b.addEventListener("click", () => {
        const s = b.dataset.step;
        if (s === "grade") { st.grade = null; st.term = null; st.subject = null; st.chapter = null; }
        if (s === "term") { st.term = null; st.subject = null; st.chapter = null; }
        if (s === "subject") { st.subject = null; st.chapter = null; }
        if (s === "chapter") { st.chapter = null; }
        renderPractice();
      })
    );
  }
  function renderPractice() {
    crumbs();
    const pg = $("#practice-guide");
    if (pg) pg.textContent = !st.grade ? "في أي صف أنت؟ اختر صفك لنبدأ." : !st.term ? "اختر الفصل الدراسي: الأول (كتب الجزء الأول) أو الثاني (كتب الجزء الثاني)." : !st.subject ? "رياضيات أم علوم؟ اختر المادة." : !st.chapter ? "اختر الفصل الذي تدرسه الآن." : "اختر درسًا واضغط «ابدأ التدريب». بالتوفيق!";
    const area = $("#pick-area");
    if (!st.grade) {
      area.innerHTML = `<div class="pick">${[4, 5].map((g) => `<button type="button" data-g="${g}" id="pick-grade-${g}">${GRADE[g]}<small>${AR(D.lessons.filter((l) => l.grade === g).length)} درسًا</small></button>`).join("")}</div>`;
      area.querySelectorAll("[data-g]").forEach((b) => b.addEventListener("click", () => { st.grade = +b.dataset.g; store.set("grade", st.grade); paintGrade(); renderPractice(); }));
      return;
    }
    const gradeAll = D.lessons.filter((l) => l.grade === st.grade);
    if (!st.term) {
      area.innerHTML = `<div class="pick">${[1, 2].map((t) => `<button type="button" data-t="${t}" id="pick-term-${t}">${TERM[t]}<small>${AR(gradeAll.filter((l) => (l.term || 1) === t).length)} درسًا · كتب الجزء ${t === 1 ? "الأول" : "الثاني"}</small></button>`).join("")}</div>`;
      area.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => { st.term = +b.dataset.t; renderPractice(); }));
      return;
    }
    const inGrade = gradeAll.filter((l) => (l.term || 1) === st.term);
    if (!st.subject) {
      area.innerHTML = `<div class="pick">${["math", "science"].map((s) => `<button type="button" data-s="${s}" id="pick-subj-${s}">${SUBJ[s]}<small>${AR(inGrade.filter((l) => l.subject === s).length)} درسًا</small></button>`).join("")}</div>`;
      area.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => { st.subject = b.dataset.s; renderPractice(); }));
      return;
    }
    const inSubj = inGrade.filter((l) => l.subject === st.subject);
    const chapters = [...new Set(inSubj.map((l) => l.chapter))];
    if (!st.chapter && chapters.length === 1) st.chapter = chapters[0];
    if (!st.chapter) {
      area.innerHTML = `<div class="pick">${chapters.map((c, i) => `<button type="button" data-c="${i}">${esc(c)}<small>${AR(inSubj.filter((l) => l.chapter === c).length)} درسًا</small></button>`).join("")}</div>`;
      area.querySelectorAll("[data-c]").forEach((b) => b.addEventListener("click", () => { st.chapter = chapters[+b.dataset.c]; renderPractice(); }));
      return;
    }
    crumbs();
    const list = inSubj.filter((l) => l.chapter === st.chapter);
    const scores = store.get(SK(), {});
    const pending = list.some((l) => l.status === "pending");
    area.innerHTML =
      (pending ? `<div class="warn">عناوين الدروس وصفحاتها مؤقتة حتى تُستورد من ملفات المشروع وكتاب ${esc(D.books[st.subject + "-" + st.grade + (st.term === 2 ? "-2" : "")])}.</div>` : "") +
      `<div class="lessons">${list.map((l) => {
        const n = qFor(l.id).length, sc = scores[l.id];
        return `<div class="lesson"><b><span class="code">${AR(esc(l.code || ""))}</span> ${esc(l.title)}</b><span class="meta">${n ? (n === 1 ? "سؤال واحد" : n === 2 ? "سؤالان" : AR(n) + " أسئلة") : "لا أسئلة بعد"}${l.page ? " · صفحة " + AR(l.page) : ""}</span>${sc ? `<span class="score">آخر نتيجة: ${AR(sc.s)} من ${AR(sc.t)}</span>` : ""}<a class="btn" id="start-${esc(l.id)}" href="#lesson-${esc(l.id)}">ابدأ التدريب</a></div>`;
      }).join("")}</div>`;
  }

  /* ---------- صفحة التدريب ---------- */
  function renderLesson(id) {
    const l = byId[id], box = $("#quiz");
    if (!l) { box.innerHTML = `<h2>الدرس غير موجود</h2><a class="btn" href="#practice">العودة إلى الدروس</a>`; return; }
    if (l.status !== "demo") { st.grade = l.grade; st.term = l.term || 1; st.subject = l.subject; st.chapter = l.chapter; }
    const qs = qFor(id);
    const book = bookTitle(l);
    const back = l.status === "demo" ? `<a class="btn ghost" href="#lab">العودة إلى المختبر</a>` : `<a class="btn ghost" href="#practice">العودة إلى الدروس</a>`;
    let head = `<h2>${l.code ? "الدرس " + AR(esc(l.code)) + ": " : ""}${esc(l.title)}</h2><p class="qref">${l.status === "demo" ? "تدريب تجريبي لاختبار المختبر — ليس من بنك أسئلة الكتاب" : `${GRADE[l.grade]} · ${SUBJ[l.subject]} · ${esc(book)}${l.page ? " · صفحة " + AR(l.page) : " · الصفحة المرجعية غير محددة بعد"}`}</p>`;
    if (!qs.length) {
      box.innerHTML = head + `<div class="panel"><p><b>لم تُستورد أسئلة هذا الدرس بعد.</b></p><p class="note">المطلوب لاستكماله: أسئلة الدرس (${esc(l.id)}) من ملف بنك الأسئلة في المشروع، أو من «${esc(book)}» مع رقم الصفحة المرجعية. تُضاف في الملف js/data.js.</p>${back}</div>`;
      return;
    }
    box.innerHTML = head + `<form id="qform" novalidate>${qs.map((q, i) => {
      let inp = "";
      if (q.type === "mcq") inp = `<div class="opts">${q.options.map((o, j) => `<label><input type="radio" name="${esc(q.id)}" value="${j}">${fx(o)}</label>`).join("")}</div>`;
      else if (q.type === "tf") inp = `<div class="opts"><label><input type="radio" name="${esc(q.id)}" value="true">صح</label><label><input type="radio" name="${esc(q.id)}" value="false">خطأ</label></div>`;
      else inp = `<input type="text" id="ans-${esc(q.id)}" name="${esc(q.id)}" ${q.type === "number" ? 'inputmode="decimal"' : ""} autocomplete="off" aria-label="إجابتك" placeholder="${q.type === "number" ? "اكتب العدد" : "اكتب الإجابة"}">`;
      return `<div class="q" data-q="${esc(q.id)}"><p class="t">${AR(i + 1)}. ${fx(q.prompt)}</p>${inp}<div class="fb"></div></div>`;
    }).join("")}<div class="result" id="qresult" aria-live="polite"></div><div class="qactions"><button type="submit" id="check">تحقّق من إجاباتك</button><button type="button" class="ghost" id="retry">أعد المحاولة</button>${back}</div></form>`;
    const form = $("#qform");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let s = 0;
      qs.forEach((q) => {
        const el = form.querySelector(`[data-q="${CSS.escape(q.id)}"]`);
        let val = null;
        if (q.type === "mcq" || q.type === "tf") { const c = el.querySelector("input:checked"); val = c ? c.value : null; }
        else val = el.querySelector("input").value;
        const ok = isCorrect(q, val);
        if (ok) s++;
        el.className = "q done " + (ok ? "ok" : "bad");
        const right = q.type === "mcq" ? q.options[q.answer] : q.type === "tf" ? (q.answer ? "صح" : "خطأ") : q.type === "number" ? (q.show || AR(q.answer)) : q.answer;
        const ref = l.status === "demo" ? "" : `<br><span class="note">المرجع: ${esc(book)}${q.page || l.page ? "، صفحة " + AR(q.page || l.page) : "، الصفحة غير محددة بعد"}</span>`;
        el.querySelector(".fb").innerHTML = `<span class="v">${ok ? "إجابة صحيحة" : "إجابة غير صحيحة"}</span> — الإجابة الصحيحة: <b>${fx(right)}</b><br>${fx(q.explanation || "")}${ref}`;
      });
      const r = $("#qresult");
      const cheer = s === qs.length ? "ممتاز يا بطل! أنت مستكشف حقيقي." : s >= qs.length / 2 ? "أحسنت! راجع الأخطاء مع الشرح، ثم أعد المحاولة." : "لا بأس، كل مستكشف يتعلّم من أخطائه. اقرأ الشرح وحاول مرة أخرى!";
      r.innerHTML = `<div class="guide"><img src="assets/mascot-face.webp" width="256" height="256" alt=""><p><span id="qscore">درجتك: ${AR(s)} من ${AR(qs.length)}</span><br>${cheer}</p></div>`;
      r.classList.add("on");
      const sc = store.get(SK(), {}); sc[id] = { s, t: qs.length, at: Date.now() }; store.set(SK(), sc);
      const ses = window.MadarAuth && MadarAuth.session();
      if (window.MadarCloud && ses && ses.role === "student") MadarCloud.send({ type: "result", cls: ses.cls, name: ses.name, lesson: id, code: l.code, title: l.title, subject: l.subject, grade: l.grade, term: l.term || 1, s, t: qs.length });
      r.scrollIntoView({ block: "center", behavior: "smooth" });
    });
    $("#retry").addEventListener("click", () => renderLesson(id));
  }

  /* ---------- TIMSS ---------- */
  const g4 = $("#timss-g4"); g4.href = D.timss.grade4Url;
  if (D.timss.grade5Url) {
    const g5 = $("#timss-g5");
    g5.href = D.timss.grade5Url; g5.removeAttribute("aria-disabled"); g5.textContent = "ابدأ تدريب TIMSS – الصف الخامس";
    $("#timss-g5-note").textContent = "";
  } else $("#timss-g5").addEventListener("click", (e) => e.preventDefault());

  /* ---------- المختبر ← سؤال الدرس ---------- */
  if (D.labs && D.labs.matterLessonId && byId[D.labs.matterLessonId]) $("#lab-question").href = "#lesson-" + D.labs.matterLessonId;

  /* ---------- الموجّه ---------- */
  function route() {
    const h = location.hash.slice(1) || "home";
    let view = h, lessonId = null, labId = null;
    if (h.startsWith("lesson-")) { view = "lesson"; lessonId = h.slice(7); }
    else if (h.startsWith("lab-") && h !== "lab-matter") { view = "labx"; labId = h.slice(4); }
    if (!document.querySelector(`[data-view="${view}"]`)) view = "home";
    document.querySelectorAll("[data-view]").forEach((v) => v.classList.toggle("on", v.dataset.view === view));
    const navOf = view === "lesson" ? "practice" : view === "labx" || view === "lab-matter" ? "lab" : view;
    document.querySelectorAll("[data-nav]").forEach((a) => (a.dataset.nav === navOf ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    if (view === "practice") renderPractice();
    if (view === "lesson") renderLesson(lessonId);
    window.scrollTo(0, 0);
    document.dispatchEvent(new CustomEvent("madar:view", { detail: view }));
    if (labId) document.dispatchEvent(new CustomEvent("madar:lab", { detail: labId }));
  }
  paintGrade();
  addEventListener("hashchange", route);
  window.MadarApp = { refresh() { st.grade = store.get("grade", st.grade); st.term = null; st.subject = null; st.chapter = null; paintGrade(); route(); } };
  route();
})();
