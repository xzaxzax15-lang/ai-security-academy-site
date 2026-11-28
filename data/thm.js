// AI Security Academy - TryHackMe Rooms Directory (v2.5)
// دليل غرف TryHackMe: غرفة-غرفة مع مستواها ومسارها وشرحها ومصادر الحل.
//
// ⚠️ سياسة صادقة إلزامية:
// 1) روابط الغرف المدرجة أدناه من ذاكرة عامة معروفة — كلها unverified حتى
//    تفتحها وتتحقق. الغرف الأقل يقيناً تجدها عبر بحث TryHackMe الداخلي.
// 2) الحلول: نربط بكتابات GitHub وقنوات YouTube العامة المنشورة أصلاً —
//    لا نستضيف حلولاً ولا علم CTF لأي غرفة.
// 3) قواعد TryHackMe: بعض الغرف تمنع نشر الحلول صراحة — احترمها. جرّب بنفسك
//    أولاً، واستخدم الشرح عند التعثر فقط، ولا تنشر علم غرفة أبداً.
// 4) الغرف الأشهر أدناه من العصور الكلاسيكية المشهورة (أسماء متداولة على نطاق
//    واسع) — لكن جرّب البحث الداخلي في THM إن تغير الاسم.
window.ACADEMY_THM = {
  meta: {
    updated: "2026-11-29",
    policy_ar: "جرّب بنفسك أولاً → تلميحات متدرجة → شرح عام منشور → لا تنشر علم أي غرفة. بعض الغرف تحظر الحلول صراحة في وصفها.",
    search_tip_ar: "إن فشل رابط غرفة: استخدم البحث الداخلي في tryhackme.com باسم الغرفة نفسه."
  },
  paths: [
    {"name": "Pre Security", "url": "https://tryhackme.com/path/preview/presecurity", "level": "مبتدئ", "note_ar": "أساسيات الشبكات وLinux قبل أي اختراق."},
    {"name": "Cyber Security 101", "url": "https://tryhackme.com/path/preview/cybersecurity101", "level": "مبتدئ", "note_ar": "المسار الشامل الجديد للمبتدئين."},
    {"name": "SOC Level 1", "url": "https://tryhackme.com/path/preview/soclevel1", "level": "متوسط", "note_ar": "مسار Blue Team — يدعم مرحلة 8 لدينا."},
    {"name": "AI Security", "url": "https://tryhackme.com/aisecurity", "level": "متوسط", "note_ar": "مسار أمن الذكاء الاصطناعي الرسمي — يتكامل مع مراحلنا 3-6."},
    {"name": "Red Teaming", "url": "https://tryhackme.com/path/preview/redteaming", "level": "متقدم", "note_ar": "مسار الفريق الأحمر — يدعم مرحلتينا 7."}
  ],
  rooms: [
    {"id": "thm-tutorial", "name": "Tutorial", "slug": "tutorial", "area": "البداية", "level": "سهل",
     "desc_ar": "غرفة البداية الرسمية: كيف تستخدم المنصة والغرف والمحطات.",
     "why_ar": "أول خطوة عملية في المنصة — وتقابل مرحلة 0 عندنا.", "videos": ["https://www.youtube.com/@_JohnHammond"]},
    {"id": "thm-linux1", "name": "Linux Fundamentals Part 1", "slug": "linuxfundamentalspart1", "area": "الأساسيات", "level": "سهل",
     "desc_ar": "أوامر الطرفية الأساسية — يدعم درس Linux عندنا مباشرة.",
     "why_ar": "إتقان الطرفية = شرط لكل مختبرات الموسوعة.", "videos": ["https://www.youtube.com/@_JohnHammond"]},
    {"id": "thm-linux2", "name": "Linux Fundamentals Part 2", "slug": "linuxfundamentalspart2", "area": "الأساسيات", "level": "سهل",
     "desc_ar": "الاستمرار في أوامر Linux والصلاحيات.",
     "why_ar": "أوامر chmod/ps التي تدرسها في Command Mastery.", "videos": ["https://www.youtube.com/@_JohnHammond"]},
    {"id": "thm-linux3", "name": "Linux Fundamentals Part 3", "slug": "linuxfundamentalspart3", "area": "الأساسيات", "level": "سهل",
     "desc_ar": "الخدمات والعمليات والشبكات على Linux.",
     "why_ar": "مدخل عملي لأوامر ss وps في Command Mastery.", "videos": ["https://www.youtube.com/@_JohnHammond"]},
    {"id": "thm-win1", "name": "Windows Fundamentals 1", "slug": "windowsfundamentals1xb", "area": "الأساسيات", "level": "سهل",
     "desc_ar": "أساسيات Windows للفريق الأزرق — NTFS وUAC والأدوات.",
     "why_ar": "نظامك الأساسي للتشغيل اليومي.", "videos": ["https://www.youtube.com/@_JohnHammond"]},
    {"id": "thm-vulnversity", "name": "Vulnversity", "slug": "vulnversity", "area": "اختبار الويب", "level": "سهل",
     "desc_ar": "تعلم اختبار خادم ويب: استطلاع، اكتشاف، ثم استغلال رفع ملفات.",
     "why_ar": "أول سيناريو اختراق كامل — يقابل منهج Red Team لدينا.", "videos": ["https://www.youtube.com/@_JohnHammond"]},
    {"id": "thm-basics-pentest", "name": "Basic Pentesting", "slug": "basicpentesting", "area": "اختراق متكامل", "level": "سهل → متوسط",
     "desc_ar": "خطوات الاختراق الأساسية: استطلاع، كسر كلمات مرور SSH، صعود صلاحيات.",
     "why_ar": "يقرأ منو من أقرب الغرف لمشروع P04 (أدوات وصلاحيات).", "videos": ["https://www.youtube.com/@_JohnHammond"]},
    {"id": "thm-kenobi", "name": "Kenobi", "slug": "kenobi", "area": "اختراق متكامل", "level": "سهل → متوسط",
     "desc_ar": "اختراق عبر NFS وProFTPD ثم صعود صلاحيات عبر SUID.",
     "why_ar": "سيناريو كلاسيكي مشهور — قناة John Hammond عنده شرح فيديو له (تحقق).", "videos": ["https://www.youtube.com/@_JohnHammond"]},
    {"id": "thm-blue", "name": "Blue", "slug": "blue", "area": "اختراق Windows", "level": "متوسط",
     "desc_ar": "استغلال ثغرة MS17-010 (EternalBlue) الشهيرة على Windows ثم Metasploit.",
     "why_ar": "أول اختراق Windows كلاسيكي — يشرح مفهوم الثغرات القديمة غير المرقعة.", "videos": ["https://www.youtube.com/@_JohnHammond"]},
    {"id": "thm-ice", "name": "Ice", "slug": "ice", "area": "اختراق Windows", "level": "متوسط",
     "desc_ar": "اختراق Windows عبر ColdFusion ثم صعود صلاحيات.",
     "why_ar": "تدريب على services exploitation وMetasploit.", "videos": ["https://www.youtube.com/@_JohnHammond"]},
    {"id": "thm-steel", "name": "Steel Mountain", "slug": "steelmountain", "area": "اختراق Windows", "level": "متوسط",
     "desc_ar": "استغلال خدمة Windows ثم PowerUp لصعود الصلاحيات.",
     "why_ar": "يقابل درس صعود الصلاحيات في مسار Red Team.", "videos": ["https://www.youtube.com/@_JohnHammond"]},
    {"id": "thm-overpass", "name": "Overpass", "slug": "overpass", "area": "اختراق متكامل", "level": "متوسط",
     "desc_ar": "اختراق عبر استغلال تطبيق ويب ثم Cron.",
     "why_ar": "سيناريو متكامل يحاكي مختبراتنا.", "videos": ["https://www.youtube.com/@_JohnHammond"]},
    {"id": "thm-ai1", "name": "AI Security (rooms)", "slug": null, "area": "أمن AI", "level": "متوسط",
     "desc_ar": "غرف مسار AI Security الرسمي: تهديدات النماذج، حقن البرومبت، والدفاع.",
     "why_ar": "الغرف الرسمية التي تقابل مراحلنا 3-6 — افتح المسار واختر الغرف بترتيبها.",
     "path_url": "https://tryhackme.com/aisecurity", "videos": []},
    {"id": "thm-ai2", "name": "Intro to LLMs", "slug": "introllms", "area": "أمن AI", "level": "سهل",
     "desc_ar": "غرفة تعريفية بنماذج اللغة الكبيرة وطريقة عملها.",
     "why_ar": "مدخل عملي من THM لمفاهيم المجلد الثالث لدينا.", "videos": ["https://www.youtube.com/@_JohnHammond"]},
    {"id": "thm-ai3", "name": "Prompt Injection (THM)", "slug": "promptinjection", "area": "أمن AI", "level": "متوسط",
     "desc_ar": "غرفة THM الرسمية لحقن البرومبت — تكامل مباشر مع LAB-01 لدينا.",
     "why_ar": "تدريب خارجي رسمي يقابل مختبرات LAB-01/02 ومسار الحقن لدينا.", "videos": ["https://www.youtube.com/@_JohnHammond"]}
  ],
  walkthroughs: {
    github_repos: [
      {"name": "Ignitetechnologies/TryHackMe-CTF", "url": "https://github.com/Ignitetechnologies/TryHackMe-CTF",
       "note_ar": "مستودع كتابات شاملة لغرف THM الكلاسيكية — unverified حتى تفتحه."},
      {"name": "ابحث في GitHub", "url": "https://github.com/search?q=tryhackme+writeup&type=repositories",
       "note_ar": "ابحث عن اسم الغرفة + writeup — اقرأ الترخيص ومحتوى المستودع قبل الاعتماد."}
    ],
    youtube_channels: [
      {"name": "John Hammond", "url": "https://www.youtube.com/@_JohnHammond",
       "note_ar": "أشهر قناة حلول THM وCTF — شرح تعليمي وليس مجرد حل."},
      {"name": "The Cyber Mentor", "url": "https://www.youtube.com/@TheCyberMentor",
       "note_ar": "قناة TCM — حلول ومسارات وتدريبات."},
      {"name": "NetworkChuck", "url": "https://www.youtube.com/@NetworkChuck",
       "note_ar": "شرح مفاهيم الشبكات والأدوات بحماس — مدخل بسيط."}
    ],
    policy_ar: "قواعد الحلول: جرّب الغرفة بجهد حقيقي أولاً (30-60 دقيقة على الأقل) → تلميحات المنصة → كتابة عامة → الحل المشروح كحل أخير. لا تنشر علم أي غرفة أبداً، واحترم الغرف التي تحظر الحلول في وصفها."
  },
  rooms_template_ar: {
    steps: [
      "1. افتح الغرفة من رابطها الرسمي واقرأ الوصف والأسئلة.",
      "2. افهم النطاق: ما المطلوب؟ ما الأدوات المتاحة؟",
      "3. استطلاع: nmap/فحص الموقع/قراءة الملفات المرفقة.",
      "4. هجوم: طبق التقنيات المرتبطة بدرسنا في الموسوعة.",
      "5. اجمع الإجابات وقارنها بالأسئلة.",
      "6. حلل لماذا نجحت كل تقنية (السبب الجذري).",
      "7. وثق في تقريرك: خطوات + أدلة + إصلاح مقترح.",
      "8. راجع شرح YouTube/GitHub وقارن منهجيتك بمنهجيته — تعلم من الفرق."
    ],
    evidence_ar: "احتفظ بلقطات أو نصوص الأوامر والنتائج — دليل العمل جزء من التدريب الاحترافي."
  }
};
