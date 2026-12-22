/*
 * مدار المنذر – الإعدادات
 * ضع هنا رابط «تطبيق الويب» الذي تحصل عليه من Google Apps Script (ينتهي بـ /exec)
 * لتصل نتائج الطلاب إلى جوجل شيت مباشرة، ويُحسب عدد الزوار.
 * اتركه فارغًا ليعمل الموقع كما هو: النتائج على جهاز الطالب، وتصل بـ«رمز نتيجتي».
 */
window.MADAR_CONFIG = {
  // true: تظهر نتائج جوجل شيت مباشرة في لوحة الإدارة (للإدارة فقط). false: النتائج في جوجل شيت فقط.
  showSheetResults: true,
  sheetUrl: "https://script.google.com/macros/s/AKfycbzWgLzYkYlLWQKu5f34kJnMe8dOYnwNwsDQm4sQl7q-6ZppqdKrtxXtB1vxICXFfRaKYA/exec",
};
