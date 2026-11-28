// AI Security Academy - Full Project Guide (v2.4)
// دليل المشروع الكامل: من وين تبدأ، اللغات، البنية، التشغيل، وما الناقص بروابطه.
window.ACADEMY_GUIDE = {
  meta: { version: "2.4.0", updated: "2026-11-15" },
  what_ar: "منصة تدريب عربية كاملة لأمن الذكاء الاصطناعي: موسوعة من 10 مجلدات، منهج 10 مراحل مغلقة بالأدلة، خطة يومية تكيفية، 20 مختبراً، 8 تحديات CTF، 7 مشاريع متدرجة بنسختي هجوم/دفاع، ونظام تقدم بنقاط وشارات ومراجعة ذكية — كلها تعمل محلياً على جهازك.",

  languages: [
    {"lang": "Python", "pct": "الأغلبية", "where": "labs/ · projects/ · ctf/ · backend/ · models/ · scripts", "why_ar": "كل المختبرات والتحديات والمشاريع والخلفية — تعمل بمكتبة Python القياسية فقط (stdlib) لتشتغل على أي جهاز بلا تثبيت مكتبات."},
    {"lang": "HTML + CSS + JavaScript", "pct": "واجهة الأكاديمية", "where": "website/", "why_ar": "الموقع التفاعلي كله Vanilla JS بلا مكتبات — يعمل بفتح الملف مباشرة (file://) بدون سيرفر أو إنترنت."},
    {"lang": "Markdown", "pct": "التوثيق", "where": "book/ · docs/ · كل الـ README", "why_ar": "مصدر الموسوعة والأدلة — يتحول تلقائياً لصفحات HTML داخل الموقع عبر scripts/build_book_site.py وbuild_html_docs.py."},
    {"lang": "Bash + PowerShell", "pct": "سكربتات التشغيل", "where": "scripts/ · run-kali.sh · run-windows.ps1", "why_ar": "أوامر الإعداد والتشغيل والاختبار على Kali وWindows."},
    {"lang": "SQL (sqlite3)", "pct": "محدد", "where": "LAB-16 · P07 · backend", "why_ar": "قواعد البيانات في مختبر الأدوات ومنصة التخرج — وتوضيح ثغرات الحقن."},
    {"lang": "YAML + Dockerfile", "pct": "اختياري", "where": "deployment/", "why_ar": "تشغيل الـ backend في حاوية — اختياري تماماً."}
  ],

  structure: [
    {"folder": "website/", "desc": "الأكاديمية التفاعلية: خطة اليوم، المنهج، الكتاب كامل، المختبرات، CTF، التقدم — افتح index.html وابدأ.", "start": true},
    {"folder": "book/", "desc": "الموسوعة الكاملة (10 مجلدات) — نصوصها داخل الموقع أيضاً ومرآة HTML في docs-html/book/."},
    {"folder": "labs/", "desc": "20 مختبراً: كل مختبر نسخة ضعيفة + محمية + اختبارات آلية + سكربتات تشغيل Windows/Kali."},
    {"folder": "ctf/", "desc": "8 تحديات CTF بعلامات AIACADEMY{} — حل ثم تحقق عبر ctf/validate.py."},
    {"folder": "projects/", "desc": "7 مشاريع متدرجة P01..P07 بنسختي weak/defended — هي عمود خطة الأيام."},
    {"folder": "data/", "desc": "مصادر المنهج وقاعدة معرفة الثغرات (تُولّد بيانات الموقع عبر scripts/gen_*.py)."},
    {"folder": "backend/", "desc": "FastAPI مؤمَّن: مصادقة + تحقق + Rate Limit + سجلات تدقيق (11/11 اختبار)."},
    {"folder": "models/", "desc": "toy-classifier وMockLLM ومقاييس التقييم + Model Adapter لنموذج حقيقي محلي (اختياري)."},
    {"folder": "datasets/", "desc": "مولدات بيانات اصطناعية (بلا بيانات حقيقية)."},
    {"folder": "scripts/", "desc": "إعداد/تشغيل/اختبار لـ Windows وKali + مولدات بيانات الموقع."},
    {"folder": "docs-html/", "desc": "مرآة HTML لكل ملفات المشروع (203 صفحة) — القراءة المباشرة."},
    {"folder": "reports/ · docs/ · red-team/ · blue-team/ · diagrams/ · quizzes/ · glossary/", "desc": "قوالب التقارير، التوثيق، الخطط التشغيلية، الرسوم، بنك الأسئلة، القاموس."}
  ],

  run_windows: [
    {"what": "الموقع (الأسرع)", "cmd": "start \"\" \"C:\\Users\\ibb\\Desktop\\Ai Attacks\\website\\index.html\""},
    {"what": "الموقع عبر سيرفر", "cmd": "cd \"C:\\Users\\ibb\\Desktop\\Ai Attacks\\website\" ; python -m http.server 8000  →  افتح http://127.0.0.1:8000"},
    {"what": "قائمة المشغّل (موقع/مختبر/backend/اختبارات)", "cmd": "powershell -ExecutionPolicy Bypass -File scripts\\run-windows.ps1"},
    {"what": "مختبر كامل", "cmd": "cd labs\\LAB-01-prompt-injection ; python app\\vulnerable.py ; python app\\secure.py ; python tests\\test_attack.py ; python tests\\test_defense.py"},
    {"what": "تحدي CTF", "cmd": "cd ctf\\CTF-01-injection-gateway ; python app.py  ثم  python ..\\validate.py CTF-01-injection-gateway \"AIACADEMY{...}\""},
    {"what": "كل اختبارات المشروع دفعة واحدة", "cmd": "powershell -ExecutionPolicy Bypass -File scripts\\test-all.ps1"}
  ],
  run_kali: [
    {"what": "الموقع", "cmd": "cd ~/AI-Security-Academy/website && python3 -m http.server 8000"},
    {"what": "مختبر كامل", "cmd": "bash labs/LAB-01-prompt-injection/run-kali.sh"},
    {"what": "كل الاختبارات", "cmd": "bash scripts/test-all.sh"}
  ],

  start_path_ar: [
    "افتح الموقع → ★ خطة اليوم → درس اليوم 1 (تجهيز البيئة) — كل روابط اليوم موجودة في صفحته.",
    "أو افتح 🗺️ خريطة الأيام لترى الأيام الـ49 كلها وانتقل لأي يوم.",
    "المعايير: كل مرحلة تُفتح ببوابة (اختبار ≥80% + أوامر منفذة + مختبرات + مشروع) — لا تتجاوز.",
    "قاعدة كل يوم: اقرأ → شاهد → نفّذ المختبر → هاجم → دافع → أعد الاختبار → سجّل تقريرك."
  ],

  missing: [
    {"title": "نموذج حقيقي محلي (Ollama)", "status": "اختياري — روابطه جاهزة", "link": "https://ollama.com/download", "why_ar": "المختبرات تعمل على MockLLM؛ لاختبار الدفاعات ضد نموذج حقيقي: ثبّت Ollama واسحب نموذجاً صغيراً ثم أعد بنك P05 عبر Model Adapter. افحص الترخيص والمتطلبات أولاً."},
    {"title": "تصدير PDF للموسوعة", "status": "متبقٍ — يحتاج تثبيت أدوات", "link": "https://pandoc.org/installing.html", "why_ar": "يتطلب pandoc + TeX Live مع خط عربي (Amiri/Noto Naskh). الكود المصدري جاهز والتعليمات في book/exports/README.md."},
    {"title": "التحقق المستقل ضد نماذج الإنتاج", "status": "متبقٍ — بعد تثبيت Ollama", "link": "https://microsoft.github.io/PyRIT/latest/", "why_ar": "نجاح الاختبارات يثبت سلامة البناء؛ الفعالية ضد نماذج حقيقية تُقاس بإعادة بنوك الهجمات على نموذجك المحلي (وPyRIT للتوسعة)."},
    {"title": "استضافة الموقع على الإنترنت", "status": "قرار معلق — المحلي يعمل كاملاً", "link": null, "why_ar": "النسخة الحالية محلية أولاً (Windows/Kali بلا استضافة). إن أردت نسخة أونلاين: استضافة ثابتة لمجلد website/ + backend منفصل بمصادقة حقيقية."},
    {"title": "تسجيل نتائج الاختبارات آلياً في LMS", "status": "متبقٍ — حالياً يدوي", "link": null, "why_ar": "من خطة اليوم تسجل نتيجتك يدوياً؛ الربط الآلي مع صفحة الاختبارات تحسين قادم."},
    {"title": "مزامنة حلول CTF بين الموقع و solves.json", "status": "متبقٍ", "link": null, "why_ar": "الموقع يتحقق بالهاش فورياً؛ سجل الطرفية دائم — مزامنة الطبقتين تحسين قادم."},
    {"title": "بحث شامل داخل نص الكتاب من الموقع", "status": "متبقٍ", "link": null, "why_ar": "فهرس الكتاب متاح في #/book والقارئ يدعم فهرساً داخلياً لكل ملف؛ البحث النصي الشامل قادم."},
    {"title": "حسابات خارجية (TryHackMe / HTB Academy)", "status": "اختياري — روابطها موثقة unverified", "link": "https://tryhackme.com/aisecurity", "why_ar": "تدريب خارجي مكمل — تفتح من مواقعها الرسمية وتُحسب في المنصات الخارجية بصفحة رحلة تعلمي."}
  ],

  day_plan_note_ar: "خريطة الأيام مولّدة من المنهج (39 درساً + 10 بوابات = 49 يوماً) — أي تعديل للمنهج ينعكس بأمر: python scripts/build_day_plan.py ثم python scripts/build_html_docs.py"
};
