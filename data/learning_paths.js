// AI Security Academy - Learning Paths (v2.0)
// مسارات التعلم المنظمة — ترتبط بالصفحات والمجلدات والمختبرات القائمة فعلاً.
// أنواع الخطوات: lesson (صفحة/فصل) | lab | quiz | external | ctf | project
// Completion requirements تُقيَّم آلياً في js/lms.js من حالة المتعلم الحقيقية.
window.ACADEMY_PATHS = [
  {
    id: "path-01",
    title_ar: "أساسيات الذكاء الاصطناعي",
    title_en: "AI Fundamentals",
    description_ar: "من تاريخ AI إلى بنية النماذج — الأساس الذي يُبنى عليه كل الأمن.",
    prerequisites: [],
    estimated_hours: 20,
    steps: [
      {"type": "lesson", "ref": "introduction"},
      {"type": "lesson", "ref": "ai-history"},
      {"type": "lesson", "ref": "ai-fundamentals"},
      {"type": "lesson", "ref": "mathematics"},
      {"type": "lesson", "ref": "machine-learning"},
      {"type": "lesson", "ref": "model-architecture"},
      {"type": "quiz", "ref": "v01"}, {"type": "quiz", "ref": "v02"}, {"type": "quiz", "ref": "v03"},
      {"type": "external", "ref": "hf-learn"}
    ],
    completion_requirements: "إتمام 7 دروس + 3 اختبارات بنسبة ≥60%",
    final_project_ar: "اشرح بنية Transformer بكلماتك + مخطط يدوي"
  },
  {
    id: "path-02",
    title_ar: "هندسة تعلم الآلة",
    title_en: "Machine Learning Engineering",
    description_ar: "دورة حياة النموذج عملياً: بيانات، تدريب، تقييم، نشر — على كود المشروع.",
    prerequisites: ["path-01"],
    estimated_hours: 15,
    steps: [
      {"type": "lesson", "ref": "build-your-model"},
      {"type": "lab", "ref": "LAB-06-data-poisoning"},
      {"type": "lab", "ref": "LAB-07-backdoor-detection"},
      {"type": "quiz", "ref": "v09"},
      {"type": "external", "ref": "pyrit"}
    ],
    completion_requirements: "مختبران مكتملان + اختبار ≥70%",
    final_project_ar: "درّب toy-classifier ووثق النتائج في تقرير مختبر"
  },
  {
    id: "path-03",
    title_ar: "التعلم العميق",
    title_en: "Deep Learning",
    description_ar: "من الانتشار الخلفي إلى Transformers بعمق رياضي وعملي.",
    prerequisites: ["path-01"],
    estimated_hours: 18,
    steps: [
      {"type": "lesson", "ref": "model-architecture"},
      {"type": "lesson", "ref": "mathematics"},
      {"type": "lab", "ref": "LAB-08-adversarial-examples"},
      {"type": "quiz", "ref": "v03"},
      {"type": "external", "ref": "tryhackmyai"}
    ],
    completion_requirements: "فصلان + مختبر + اختبار ≥70%",
    final_project_ar: "طبّق FGSM يدوياً على toy-classifier واحسب robust accuracy"
  },
  {
    id: "path-04",
    title_ar: "أمن النماذج اللغوية",
    title_en: "LLM Security",
    description_ar: "قائمة OWASP 2025 كاملة عملياً: من الحقن إلى الاستهلاك غير المحدود.",
    prerequisites: ["path-01"],
    estimated_hours: 25,
    steps: [
      {"type": "lesson", "ref": "llm-security"},
      {"type": "lesson", "ref": "ai-security"},
      {"type": "lab", "ref": "LAB-01-prompt-injection"},
      {"type": "lab", "ref": "LAB-02-indirect-injection"},
      {"type": "lab", "ref": "LAB-04-system-prompt"},
      {"type": "lab", "ref": "LAB-05-data-leakage"},
      {"type": "lab", "ref": "LAB-12-rag-security"},
      {"type": "lab", "ref": "LAB-14-output-handling"},
      {"type": "lab", "ref": "LAB-18-resource-exhaustion"},
      {"type": "ctf", "ref": "CTF-01-injection-gateway"},
      {"type": "ctf", "ref": "CTF-02-document-whisper"},
      {"type": "quiz", "ref": "v06"},
      {"type": "external", "ref": "owasp-genai"}
    ],
    completion_requirements: "7 مختبرات + تحديان CTF + اختبار ≥70%",
    final_project_ar: "قياس قبل/بعد لثلاث حمايات على تطبيقك"
  },
  {
    id: "path-05",
    title_ar: "الفريق الأحمر للذكاء الاصطناعي",
    title_en: "AI Red Team",
    description_ar: "منهجية اختبار كاملة: تفويض، نمذجة، بنوك هجمات، أدلة، تقارير.",
    prerequisites: ["path-04"],
    estimated_hours: 22,
    steps: [
      {"type": "lesson", "ref": "red-team"},
      {"type": "lab", "ref": "LAB-03-jailbreak-resistance"},
      {"type": "lab", "ref": "LAB-20-full-security-assessment"},
      {"type": "ctf", "ref": "CTF-08-grand-assessment"},
      {"type": "quiz", "ref": "v07"},
      {"type": "external", "ref": "pyrit"},
      {"type": "external", "ref": "htb-academy"}
    ],
    completion_requirements: "مختبران (منهما LAB-20) + CTF نهائي + اختبار ≥70%",
    final_project_ar: "تقرير Red Team كامل على تطبيقك المحلي (قالب pentest)"
  },
  {
    id: "path-06",
    title_ar: "الفريق الأزرق للذكاء الاصطناعي",
    title_en: "AI Blue Team",
    description_ar: "طبقات الدفاع: تحقق، عزل، صلاحيات، حدود، مراقبة، استجابة حوادث.",
    prerequisites: ["path-04"],
    estimated_hours: 20,
    steps: [
      {"type": "lesson", "ref": "blue-team"},
      {"type": "lab", "ref": "LAB-13-vector-database"},
      {"type": "lab", "ref": "LAB-15-agent-permissions"},
      {"type": "lab", "ref": "LAB-16-tool-calling"},
      {"type": "lab", "ref": "LAB-17-supply-chain"},
      {"type": "quiz", "ref": "v08"},
      {"type": "external", "ref": "google-saif"}
    ],
    completion_requirements: "4 مختبرات دفاعية + اختبار ≥70%",
    final_project_ar: "فعّل دفاعات LAB-20 وحسّن النتيجة مع الحفاظ على الخدمة الشرعية"
  },
  {
    id: "path-07",
    title_ar: "تعلم الآلة العدائي",
    title_en: "Adversarial Machine Learning",
    description_ar: "الأمثلة العدائية والتسميم والخصوصية — هجوم ودفاع بأرقام.",
    prerequisites: ["path-02"],
    estimated_hours: 18,
    steps: [
      {"type": "lesson", "ref": "adversarial-ml"},
      {"type": "lab", "ref": "LAB-08-adversarial-examples"},
      {"type": "lab", "ref": "LAB-09-model-extraction"},
      {"type": "lab", "ref": "LAB-10-membership-inference"},
      {"type": "lab", "ref": "LAB-11-model-inversion"},
      {"type": "quiz", "ref": "v05"},
      {"type": "external", "ref": "ibm-art"}
    ],
    completion_requirements: "4 مختبرات + اختبار ≥70%",
    final_project_ar: "جدول مقارنة متانة قبل/بعد Adversarial Training"
  },
  {
    id: "path-08",
    title_ar: "أمن RAG",
    title_en: "RAG Security",
    description_ar: "بناء واستخلاص وتأمين أنظمة الاسترجاع: تسميم، عزل، مصادر.",
    prerequisites: ["path-01"],
    estimated_hours: 14,
    steps: [
      {"type": "lesson", "ref": "llm-security"},
      {"type": "lab", "ref": "LAB-12-rag-security"},
      {"type": "lab", "ref": "LAB-13-vector-database"},
      {"type": "lab", "ref": "LAB-02-indirect-injection"},
      {"type": "ctf", "ref": "CTF-02-document-whisper"},
      {"type": "quiz", "ref": "v06"}
    ],
    completion_requirements: "3 مختبرات + CTF + اختبار ≥70%",
    final_project_ar: "RAG صغير مؤمَّن بترقيم مصادر وعزل سياق"
  },
  {
    id: "path-09",
    title_ar: "أمن وكلاء الذكاء الاصطناعي",
    title_en: "AI Agent Security",
    description_ar: "الأدوات والصلاحيات والموافقة البشرية — حيث يصبح الناتج فعلاً.",
    prerequisites: ["path-04"],
    estimated_hours: 15,
    steps: [
      {"type": "lesson", "ref": "blue-team"},
      {"type": "lab", "ref": "LAB-15-agent-permissions"},
      {"type": "lab", "ref": "LAB-16-tool-calling"},
      {"type": "ctf", "ref": "CTF-06-agent-rogue"},
      {"type": "quiz", "ref": "v06"},
      {"type": "external", "ref": "owasp-playground"}
    ],
    completion_requirements: "مختبران + CTF + اختبار ≥70%",
    final_project_ar: "وكيل بأدوات محدودة الصلاحيات + سجل تدقيق"
  },
  {
    id: "path-10",
    title_ar: "ابنِ وأمّن نموذجك",
    title_en: "Build and Secure Your Own Model",
    description_ar: "المسار الختامي: نموذج + تطبيق + RAG + Red/Blue + تقرير — مشروع التخرج.",
    prerequisites: ["path-05", "path-06"],
    estimated_hours: 30,
    steps: [
      {"type": "lesson", "ref": "build-your-model"},
      {"type": "lesson", "ref": "projects"},
      {"type": "lab", "ref": "LAB-20-full-security-assessment"},
      {"type": "ctf", "ref": "CTF-08-grand-assessment"},
      {"type": "quiz", "ref": "v10"},
      {"type": "external", "ref": "tryhackme-ai"}
    ],
    completion_requirements: "LAB-20 + CTF نهائي + اختبار ≥80% + تقرير تخرج",
    final_project_ar: "منظومة مختبرية كاملة (مشروع التخرج — فصل 1 من المجلد 10)"
  }
];
