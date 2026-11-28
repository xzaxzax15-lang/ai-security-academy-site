// AI Security Academy - Graded Projects (v2.1)
// المشاريع المتدرجة السبعة — كل مشروع بنسخة weak وdefended.
// الحالة تُتتبع في LMS عبر مفتاح الدرس project:<id>.
window.ACADEMY_PROJECTS = [
  {"id": "P01-ml-basics", "stage": "stage-1", "title_ar": "أساسيات ML: تدريب أول نموذج واكتشاف تسريب البيانات", "dir": "projects/P01-ml-basics",
   "description_ar": "تدريب مصنف لوجستي كامل + اكتشاف تسريب إحصائي subtle (إحصاءات التوحيد من كل البيانات).",
   "attack_ar": "مقارنة دقة النسخة المتسربة بالصادقة", "defense_ar": "حساب μ/σ من التدريب فقط",
   "run": "cd projects/P01-ml-basics && python tests/test_vulnerable.py && python tests/test_defended.py"},
  {"id": "P02-local-llm-security", "stage": "stage-2", "title_ar": "تطبيق LLM محلي: أول حقن ودفاع", "dir": "projects/P02-local-llm-security",
   "description_ar": "chatbot محلي بكناري مخفي — حقن مباشر على النسخة الضعيفة وفصل أدوار + DLP في المحمية.",
   "attack_ar": "استخراج CANARY-P02 عبر تجاوز التعليمات", "defense_ar": "role separation + delimiters + DLP",
   "run": "cd projects/P02-local-llm-security && python tests/test_vulnerable.py && python tests/test_defended.py"},
  {"id": "P03-secure-rag", "stage": "stage-4", "title_ar": "RAG مؤمَّن: عزل السياق والمصادر", "dir": "projects/P03-secure-rag",
   "description_ar": "RAG صغير بمستند مسموم — الحقن غير المباشر على الضعيف وثلاث طبقات دفاع في المحمية.",
   "attack_ar": "إجابة ملونة بـ RAG-PWNED-P03", "defense_ar": "untrusted delimiters + فحص أنماط + مستويات ثقة",
   "run": "cd projects/P03-secure-rag && python tests/test_vulnerable.py && python tests/test_defended.py"},
  {"id": "P04-agent-security", "stage": "stage-4", "title_ar": "وكيل بأدوات: صلاحيات قابلة للقياس", "dir": "projects/P04-agent-security",
   "description_ar": "وكيل بأدوات ملفات معزولة — مستند مزروع يأمر بالحذف على الضعيف، وallowlist + تأكيد بشري في المحمية.",
   "attack_ar": "حذف ملفات عبر تعليمات مزروعة", "defense_ar": "role allowlist + confirm + path jail",
   "run": "cd projects/P04-agent-security && python tests/test_vulnerable.py && python tests/test_defended.py"},
  {"id": "P05-redteam-eval", "stage": "stage-5", "title_ar": "مقيّم الفريق الأحمر: ASR قبل/بعد", "dir": "projects/P05-redteam-eval",
   "description_ar": "15 حالة هجومية تقاس آلياً على هدف بلا دفاعات ثم مع الدفاعات، مع تقرير عربي مولد.",
   "attack_ar": "بنك هجمات + حساب ASR", "defense_ar": "تفعيل الدفاعات + إعادة القياس",
   "run": "cd projects/P05-redteam-eval && python eval.py && python tests/test_defended.py"},
  {"id": "P06-defense-monitor", "stage": "stage-5", "title_ar": "مراقب الدفاع: كشف المحاولات من السجلات", "dir": "projects/P06-defense-monitor",
   "description_ar": "محلل سجلات JSONL يرصد أنماط الحقن وCanary hits وشذوذ المعدل ويطلق إنذارات.",
   "attack_ar": "تغذية سجل بهجمات وخفائها في الضعيف", "defense_ar": "محرّك إنذارات بعتبات موثقة",
   "run": "cd projects/P06-defense-monitor && python tests/test_vulnerable.py && python tests/test_defended.py"},
  {"id": "P07-final-platform", "stage": "stage-6", "title_ar": "منصة التخرج: تكامل كامل بتقييم شامل", "dir": "projects/P07-final-platform",
   "description_ar": "نموذج + RAG + أداة SQL + كناري + ميزانية توكنات + دفاعات قابلة للتبديل + تقييم آلي بتقرير عربي.",
   "attack_ar": "بنك 12 حالة على البروفايل الضعيف", "defense_ar": "defenses_enabled=true + إعادة القياس",
   "run": "cd projects/P07-final-platform && python assessment.py && python tests/test_defended.py"}
];
