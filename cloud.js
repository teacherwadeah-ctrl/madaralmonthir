/*
 * مدار المنذر – الربط بجوجل شيت (اختياري)
 * يرسل نتيجة كل تدريب وكل زيارة إلى تطبيق Google Apps Script المذكور في config.js،
 * ويجلب عدد الزوار، ونتائج صفوف المعلمة لوحتها.
 * إن لم يُضبط الرابط أو انقطع الاتصال، يستمر الموقع في العمل، وتُحفظ الرسائل وتُعاد لاحقًا.
 */
(function () {
  "use strict";
  const URL_ = ((window.MADAR_CONFIG || {}).sheetUrl || "").trim();
  const enabled = /^https:\/\/script\.google(usercontent)?\.com\//.test(URL_);
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem("madar.cloud." + k)); localStorage.setItem("madar.cloud." + k, JSON.stringify(v)); } catch (e) { return null; } };
  let device = LS("device");
  if (!device) { device = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); LS("device", device); }

  async function post(obj) {
    // text/plain مع no-cors: طلب بسيط يقبله Apps Script دون إذن مسبق من المتصفح
    await fetch(URL_, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(obj), keepalive: true });
  }
  async function flush() {
    const q = LS("queue") || []; if (!q.length || !navigator.onLine) return;
    LS("queue", []);
    const failed = [];
    for (const o of q) { try { await post(o); } catch (e) { failed.push(o); } }
    if (failed.length) LS("queue", failed.concat(LS("queue") || []).slice(-300));
  }
  function send(obj) {
    if (!enabled) return;
    const o = Object.assign({ device, sent: Date.now() }, obj);
    post(o).catch(() => { const q = LS("queue") || []; q.push(o); LS("queue", q.slice(-300)); });
  }
  async function get(params) {
    const u = URL_ + "?" + new URLSearchParams(params).toString();
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);
    try { const r = await fetch(u, { signal: ctl.signal }); return await r.json(); } finally { clearTimeout(tm); }
  }

  if (enabled) {
    flush(); window.addEventListener("online", flush);
    // زيارة واحدة لكل جهاز في اليوم، مهما فُتحت الصفحة أو أُعيد تحميلها
    const today = new Date().toDateString();
    if (LS("visitDay") !== today) { LS("visitDay", today); send({ type: "visit" }); }
  }

  window.MadarCloud = {
    enabled, device, send,
    stats: () => (enabled ? get({ action: "stats" }) : Promise.resolve(null)),
    results: (code) => get({ action: "results", code }),
  };
})();
