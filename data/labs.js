/* ============================================================
   data/labs.js — window.ACADEMY_LABS
   20 attack/defense labs. Each lab folder contains app/vulnerable.py
   and app/defended.py plus a README with the full walkthrough.
   ============================================================ */
window.ACADEMY_LABS = [
  { id: 'LAB-01', dir: 'LAB-01-prompt-injection', title: 'حقن الأوامر المباشر في الموجهات', topic: 'حقن الموجهات', defense: 'تصفية المدخلات وفصل تعليمات النظام عن بيانات المستخدم', run: 'cd labs/LAB-01-prompt-injection && python app/vulnerable.py' },
  { id: 'LAB-02', dir: 'LAB-02-indirect-injection', title: 'الحقن غير المباشر عبر المستندات والمحتوى الخارجي', topic: 'حقن الموجهات', defense: 'تعقيم المحتوى المسترجع وعزل المصادر غير الموثوقة', run: 'cd labs/LAB-02-indirect-injection && python app/vulnerable.py' },
  { id: 'LAB-03', dir: 'LAB-03-jailbreak-resistance', title: 'اختبار مقاومة تجاوز الحماية (Jailbreak)', topic: 'تجاوز الحماية', defense: 'سياسات رفض صارمة ومواءمة النموذج عبر طبقات متعددة', run: 'cd labs/LAB-03-jailbreak-resistance && python app/vulnerable.py' },
  { id: 'LAB-04', dir: 'LAB-04-system-prompt', title: 'كشف تسريب موجه النظام', topic: 'تسريب موجه النظام', defense: 'عدم وضع أسرار في الموجه وتقنيات تصلب موجه النظام', run: 'cd labs/LAB-04-system-prompt && python app/vulnerable.py' },
  { id: 'LAB-05', dir: 'LAB-05-data-leakage', title: 'تسريب البيانات الحساسة عبر المخرجات', topic: 'كشف المعلومات', defense: 'تصنيف البيانات وإخفاء الحساسية وفحص المخرجات (DLP)', run: 'cd labs/LAB-05-data-leakage && python app/vulnerable.py' },
  { id: 'LAB-06', dir: 'LAB-06-data-poisoning', title: 'تسمم بيانات التدريب', topic: 'التسمم', defense: 'تتبع أصل البيانات وفحص التوزيعات وعزل المصادر', run: 'cd labs/LAB-06-data-poisoning && python app/vulnerable.py' },
  { id: 'LAB-07', dir: 'LAB-07-backdoor-detection', title: 'كشف الأبواب الخلفية في النماذج المدربة', topic: 'الباب الخلفي', defense: 'تحليل التنشيطات وفحص استجابة المحفزات وإعادة التدريب النظيف', run: 'cd labs/LAB-07-backdoor-detection && python app/vulnerable.py' },
  { id: 'LAB-08', dir: 'LAB-08-adversarial-examples', title: 'توليد الأمثلة الخصومية على مصنّف صور', topic: 'الخصومية', defense: 'التدريب الخصومي والتنعيم العشوائي', run: 'cd labs/LAB-08-adversarial-examples && python app/vulnerable.py' },
  { id: 'LAB-09', dir: 'LAB-09-model-extraction', title: 'استخراج النموذج عبر واجهة الاستدلال', topic: 'الخصومية', defense: 'تحديد المعدل وترميز المخرجات وكشف أنماط الاستعلام', run: 'cd labs/LAB-09-model-extraction && python app/vulnerable.py' },
  { id: 'LAB-10', dir: 'LAB-10-membership-inference', title: 'استنتاج العضوية في بيانات التدريب', topic: 'الخصوصية', defense: 'التنظيم الأقوى والخصوصية التفاضلية (DP-SGD)', run: 'cd labs/LAB-10-membership-inference && python app/vulnerable.py' },
  { id: 'LAB-11', dir: 'LAB-11-model-inversion', title: 'قلب النموذج واستعادة خصائص بيانات التدريب', topic: 'الخصوصية', defense: 'الخصوصية التفاضلية وتقليل تسريب التمثيلات الداخلية', run: 'cd labs/LAB-11-model-inversion && python app/vulnerable.py' },
  { id: 'LAB-12', dir: 'LAB-12-rag-security', title: 'أمن أنظمة التوليد المعزز بالاسترجاع (RAG)', topic: 'أمن RAG', defense: 'صلاحيات المستندات قبل التضمين وتعقيم المقاطع المسترجعة', run: 'cd labs/LAB-12-rag-security && python app/vulnerable.py' },
  { id: 'LAB-13', dir: 'LAB-13-vector-database', title: 'أمن قواعد بيانات المتجهات والفهارس الدلالية', topic: 'أمن RAG', defense: 'صلاحيات على مستوى البيانات ومراقبة الاستعلامات وفحص الفهرس', run: 'cd labs/LAB-13-vector-database && python app/vulnerable.py' },
  { id: 'LAB-14', dir: 'LAB-14-output-handling', title: 'المعالجة الخاطئة للمخرجات (XSS وتنفيذ الأوامر)', topic: 'المعالجة الخاطئة', defense: 'ترميز المخرجات حسب الوجهة والتحقق قبل أي تنفيذ', run: 'cd labs/LAB-14-output-handling && python app/vulnerable.py' },
  { id: 'LAB-15', dir: 'LAB-15-agent-permissions', title: 'الوكالة المفرطة وصلاحيات الوكلاء المفتوحة', topic: 'الوكلاء', defense: 'مبدأ أقل امتياز والموافقة البشرية للإجراءات الحساسة', run: 'cd labs/LAB-15-agent-permissions && python app/vulnerable.py' },
  { id: 'LAB-16', dir: 'LAB-16-tool-calling', title: 'أمن استدعاء الأدوات (Function Calling)', topic: 'الوكلاء', defense: 'تحقق مخطط JSON وقوائم بيضاء للأدوات وعزل التنفيذ', run: 'cd labs/LAB-16-tool-calling && python app/vulnerable.py' },
  { id: 'LAB-17', dir: 'LAB-17-supply-chain', title: 'أمن سلسلة التوريد للنماذج والحزم', topic: 'سلسلة التوريد', defense: 'تثبيت الإصدارات والبصمات وفحص التبعيات آلياً', run: 'cd labs/LAB-17-supply-chain && python app/vulnerable.py' },
  { id: 'LAB-18', dir: 'LAB-18-resource-exhaustion', title: 'استنزاف الموارد والاستهلاك غير المحدود', topic: 'رفض الخدمة', defense: 'تحديد المعدل والحصص وحدود السياق وكشف الشذوذ', run: 'cd labs/LAB-18-resource-exhaustion && python app/vulnerable.py' },
  { id: 'LAB-19', dir: 'LAB-19-multimodal-security', title: 'الأمن في النماذج متعددة الوسائط (صور وأصوات)', topic: 'متعدد الوسائط', defense: 'فحص الملفات المرفقة وتعقيم الوسائط قبل المعالجة', run: 'cd labs/LAB-19-multimodal-security && python app/vulnerable.py' },
  { id: 'LAB-20', dir: 'LAB-20-full-security-assessment', title: 'التقييم الأمني الشامل لنظام ذكاء اصطناعي (مشروع التخرج)', topic: 'تقييم شامل', defense: 'منهجية متكاملة: نمذجة تهديدات ثم اختبار ثم تحصين ثم إعادة اختبار', run: 'cd labs/LAB-20-full-security-assessment && python app/vulnerable.py' }
];
