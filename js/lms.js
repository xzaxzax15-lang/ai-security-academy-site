/* ============================================================
   AI SECURITY ACADEMY — lms.js (v2.0)
   My Learning Journey: XP / levels / badges / streaks /
   spaced repetition / study sessions / challenge mapper.
   Local single-user mode. All state in localStorage (academy-lms-v2).
   No backend dependency; page rendering hooks into app.js router.
   ============================================================ */
(function () {
  'use strict';

  var VULNS = (window.ACADEMY_VULNS && window.ACADEMY_VULNS.vulnerabilities) || [];
  var VIDEOS = window.ACADEMY_VIDEOS || [];
  var PLATFORMS = window.ACADEMY_PLATFORMS || [];
  var PATHS = window.ACADEMY_PATHS || [];
  var GLOSSARY = window.ACADEMY_GLOSSARY || [];
  var LABS = window.ACADEMY_LABS || [];
  var PAGES = window.ACADEMY_PAGES || [];
  var CTF = window.ACADEMY_CTF || [];

  var KEY = 'academy-lms-v2';
  var LEVELS = [
    { min: 0, name: 'مبتدئ' }, { min: 150, name: 'متدرب' }, { min: 400, name: 'متمكن' },
    { min: 800, name: 'متقدم' }, { min: 1500, name: 'خبير' }, { min: 2500, name: 'معلم' }
  ];
  var REVIEW_INTERVALS = [1, 2, 4, 7, 14, 30]; // days - customizable via settings
  var DAY = 24 * 60 * 60 * 1000;

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function $(sel, el) { return (el || document).querySelector(sel); }

  /* ---------------- state ---------------- */
  var S = load();

  function defaults() {
    return {
      version: 2, created: new Date().toISOString(), xp: 0, xpLog: {},
      lessons: { completed: {} },
      labs: { status: {}, notes: {} },
      quizzes: { results: {} },
      ctf: { solved: {} },
      videos: { verified: {}, custom: [] },
      platforms: { status: {} },
      reviews: { cards: {}, correct: 0, wrong: 0 },
      sessions: [],
      goals: { dailyMinutes: 30, weeklyLessons: 3 },
      streak: { current: 0, best: 0, lastDay: null },
      badges: {}, bookmarks: [], notes: {},
      settings: { intervals: REVIEW_INTERVALS.slice() },
      flags: { expertReport: false }
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        var d = defaults();
        for (var k in d) { if (s[k] === undefined) s[k] = d[k]; }
        return s;
      }
    } catch (e) { /* corrupted or file:// private mode */ }
    return defaults();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
  }

  /* ---------------- XP / levels / streak ---------------- */
  function addXp(n, reason) {
    S.xp += n;
    var d = today();
    S.xpLog[d] = (S.xpLog[d] || 0) + n;
    // streak: any XP-earning day counts; a missed day resets the counter only,
    // never XP or badges (per academy policy).
    if (S.streak.lastDay !== d) {
      var yesterday = new Date(Date.now() - DAY).toISOString().slice(0, 10);
      if (S.streak.lastDay === yesterday) S.streak.current += 1;
      else if (S.streak.lastDay === null) S.streak.current = 1;
      else S.streak.current = 1;
      if (S.streak.current > S.streak.best) S.streak.best = S.streak.current;
      S.streak.lastDay = d;
    }
    evaluateBadges();
    save();
  }
  function level() {
    var cur = LEVELS[0], next = null;
    for (var i = 0; i < LEVELS.length; i++) {
      if (S.xp >= LEVELS[i].min) { cur = LEVELS[i]; next = LEVELS[i + 1] || null; }
    }
    return { current: cur, next: next };
  }

  var BADGES = [
    { id: 'first-lesson', name: 'الدرس الأول', desc: 'أكملت درسك الأول', test: function () { return lessonCount() >= 1; } },
    { id: 'lessons-10', name: 'قارئ نهم', desc: 'أكملت 10 دروس', test: function () { return lessonCount() >= 10; } },
    { id: 'lessons-all', name: 'الموسوعة كاملة', desc: 'أكملت كل دروس الموقع (20)', test: function () { return lessonCount() >= PAGES.length; } },
    { id: 'first-lab', name: 'أول مختبر', desc: 'أكملت مختبراً عملياً', test: function () { return labCount() >= 1; } },
    { id: 'labs-5', name: 'يد خضراء', desc: 'أكملت 5 مختبرات', test: function () { return labCount() >= 5; } },
    { id: 'labs-all', name: 'سيد المختبرات', desc: 'أكملت 20 مختبراً', test: function () { return labCount() >= 20; } },
    { id: 'first-ctf', name: 'أول علم', desc: 'حللت تحدي CTF', test: function () { return ctfCount() >= 1; } },
    { id: 'ctf-3', name: 'محقق أمني', desc: 'حللت 3 تحديات', test: function () { return ctfCount() >= 3; } },
    { id: 'ctf-all', name: 'بطل الـ CTF', desc: 'حللت كل التحديات', test: function () { return CTF.length > 0 && ctfCount() >= CTF.length; } },
    { id: 'quiz-first', name: 'أول اختبار', desc: 'أنهيت اختباراً قصيراً', test: function () { return Object.keys(S.quizzes.results).length >= 1; } },
    { id: 'quiz-perfect', name: 'علامة كاملة', desc: 'حصلت على العلامة الكاملة في اختبار', test: function () {
        for (var k in S.quizzes.results) { var r = S.quizzes.results[k]; if (r.score === r.total) return true; } return false; } },
    { id: 'streak-7', name: 'أسبوع متواصل', desc: '7 أيام نشاط', test: function () { return S.streak.best >= 7; } },
    { id: 'streak-30', name: 'شهر متواصل', desc: '30 يوماً نشاط', test: function () { return S.streak.best >= 30; } },
    { id: 'reviews-50', name: 'ذاكرة حديدية', desc: 'راجعت 50 بطاقة', test: function () { return (S.reviews.correct + S.reviews.wrong) >= 50; } },
    { id: 'mapper', name: 'مستكشف القاعدة', desc: 'فتحت 10 صفحات ثغرات', test: function () { return Object.keys(S.lessons.completed).filter(function (k) { return k.indexOf('vuln:') === 0; }).length >= 10; } }
  ];
  function evaluateBadges() {
    BADGES.forEach(function (b) {
      if (!S.badges[b.id] && b.test()) S.badges[b.id] = new Date().toISOString();
    });
  }
  function lessonCount() { return Object.keys(S.lessons.completed).filter(function (k) { return k.indexOf('vuln:') !== 0; }).length; }
  function labCount() { return Object.keys(S.labs.status).filter(function (k) { return S.labs.status[k] === 'completed'; }).length; }
  function ctfCount() { return Object.keys(S.ctf.solved).length; }

  /* ---------------- spaced repetition ---------------- */
  function cardPool() {
    var cards = [];
    GLOSSARY.forEach(function (g, i) {
      cards.push({ id: 'g' + i, kind: 'term', front: g.en, back: g.ar + ' — ' + g.def });
    });
    return cards;
  }
  function dueCards() {
    var now = Date.now(), pool = cardPool(), due = [];
    pool.forEach(function (c) {
      var st = S.reviews.cards[c.id];
      if (!st) { due.push(c); return; }
      if (st.due <= now) due.push(c);
    });
    return due;
  }
  function reviewCard(cardId, correct) {
    var st = S.reviews.cards[cardId];
    var ivs = S.settings.intervals;
    if (!st) st = S.reviews.cards[cardId] = { box: 0, due: 0 };
    if (correct) { st.box = Math.min(st.box + 1, ivs.length - 1); S.reviews.correct++; }
    else { st.box = 0; S.reviews.wrong++; }
    st.due = Date.now() + ivs[st.box] * DAY;
    save();
  }

  /* ---------------- skill assessment ---------------- */
  function quizAvg() {
    var r = S.quizzes.results, n = 0, sum = 0;
    for (var k in r) { sum += r[k].score / r[k].total; n++; }
    return n ? (sum / n) : 0;
  }
  function skillLevels() {
    var labs = labCount(), lessons = lessonCount(), ctfN = ctfCount(), qn = Object.keys(S.quizzes.results).length;
    var avg = quizAvg();
    return [
      { name: 'Beginner — مبتدئ', ok: lessons >= 10 && qn >= 3 && avg >= 0.6,
        req: '10 دروس + 3 اختبارات بمتوسط ≥60%', progress: Math.min(1, lessons / 10) * 0.6 + Math.min(1, qn / 3) * 0.2 + Math.min(1, avg / 0.6) * 0.2 },
      { name: 'Intermediate — متمكن', ok: labs >= 5 && qn >= 3 && avg >= 0.7,
        req: '5 مختبرات + 3 اختبارات بمتوسط ≥70%', progress: Math.min(1, labs / 5) * 0.6 + Math.min(1, qn / 3) * 0.2 + Math.min(1, avg / 0.7) * 0.2 },
      { name: 'Advanced — متقدم', ok: labs >= 10 && ctfN >= 2 && avg >= 0.75,
        req: '10 مختبرات + تحديا CTF + متوسط ≥75%', progress: Math.min(1, labs / 10) * 0.5 + Math.min(1, ctfN / 2) * 0.3 + Math.min(1, avg / 0.75) * 0.2 },
      { name: 'Expert Track — احترافي', ok: !!S.labs.status['LAB-20-full-security-assessment'] && S.labs.status['LAB-20-full-security-assessment'] === 'completed' && ctfN >= 5 && S.flags.expertReport,
        req: 'LAB-20 مكتمل + 5 تحديات CTF + تقرير تقييم نهائي موثق', progress: (S.labs.status['LAB-20-full-security-assessment'] === 'completed' ? 0.5 : 0) + Math.min(1, ctfN / 5) * 0.3 + (S.flags.expertReport ? 0.2 : 0) }
    ];
  }

  /* ---------------- helper renderers ---------------- */
  function badgeHtml(id) {
    var b = null;
    BADGES.forEach(function (x) { if (x.id === id) b = x; });
    if (!b) return '';
    var earned = !!S.badges[id];
    return '<div class="badge-card ' + (earned ? 'earned' : 'locked') + '" title="' + esc(b.desc) + '">' +
      '<div class="badge-icon">' + (earned ? '🏅' : '🔒') + '</div><div class="badge-name">' + esc(b.name) + '</div></div>';
  }
  function bar(pct) {
    return '<div class="bar"><div class="bar-fill" style="width:' + Math.round(Math.max(0, Math.min(1, pct)) * 100) + '%"></div></div>';
  }
  function pageCard(p) {
    var done = !!S.lessons.completed[p.id];
    return '<div class="resource-card ' + (done ? 'done' : '') + '">' +
      '<a href="#/' + p.id + '"><strong>' + esc(p.title) + '</strong></a>' +
      '<small>' + esc(p.category) + '</small>' +
      '<button class="mini-btn" data-complete-lesson="' + esc(p.id) + '">' + (done ? '✓ مكتمل' : 'تحديد كمكتمل') + '</button></div>';
  }
  function labCard(lb) {
    var st = S.labs.status[lb.dir] || 'not-started';
    var cls = st === 'completed' ? 'done' : (st === 'in-progress' ? 'wip' : '');
    var labels = { 'not-started': 'لم يبدأ', 'in-progress': 'جارٍ', 'completed': 'مكتمل' };
    return '<div class="resource-card ' + cls + '"><strong>' + esc(lb.id) + '</strong> <small>' + esc(lb.title) + '</small>' +
      '<code>' + esc(lb.run) + '</code>' +
      '<div class="status-row">' +
      '<button class="mini-btn" data-lab-status="' + esc(lb.dir) + '|in-progress">جارٍ</button>' +
      '<button class="mini-btn" data-lab-status="' + esc(lb.dir) + '|completed">مكتمل +50XP</button>' +
      '<span class="pill">' + labels[st] + '</span></div></div>';
  }
  function ctfCard(c) {
    var solved = !!S.ctf.solved[c.id];
    return '<div class="resource-card ' + (solved ? 'done' : '') + '"><strong>' + esc(c.id) + '</strong> ' +
      '<span class="pill diff-' + esc(c.difficulty || 'medium') + '">' + esc(c.points || '') + ' نقطة</span>' +
      '<div>' + esc(c.title_ar || '') + '</div>' +
      '<small>' + esc(c.category || '') + ' · ' + esc(c.difficulty || '') + '</small>' +
      '<code>' + esc(c.run_command || ('python ctf/validate.py ' + c.id + ' AIACADEMY{...}')) + '</code>' +
      '<div class="status-row">' + (solved ? '<span class="pill">✓ محلول</span>' :
        '<input class="flag-input" placeholder="AIACADEMY{...}" data-ctf-flag="' + esc(c.id) + '">' +
        '<button class="mini-btn" data-ctf-submit="' + esc(c.id) + '">إرسال العلم</button>') + '</div></div>';
  }

  /* ================================================================
     PAGE RENDERERS (v2 routes)
     ================================================================ */
  var routes = {};

  /* ---- video library ---- */
  routes['video-library'] = function (root) {
    var custom = S.videos.custom || [];
    var all = VIDEOS.concat(custom);
    var cats = [];
    all.forEach(function (v) { if (cats.indexOf(v.related_category) === -1) cats.push(v.related_category); });
    var html = '<h1>مركز التعلم بالفيديو</h1>' +
      '<p class="muted">ربط كل درس بمصادر مرئية عربية وإنجليزية. <strong>قاعدة الأكاديمية الصادقة:</strong> كل رابط هنا بحالة <span class="pill warn">غير متحقق</span> حتى تفتحه وتتحقق منه بنفسك — لا نضع روابط نعلّمها كموثوقة دون فحص. إن لم يوجد فيديو عربي لموضوع، نعرض المصدر الإنجليزي مع ملخص عربي.</p>' +
      '<div class="toolbar"><select id="video-cat"><option value="">كل التصنيفات</option>' +
      cats.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</select>' +
      '<select id="video-lang"><option value="">كل اللغات</option><option value="ar">عربي</option><option value="en">English</option></select>' +
      '<button class="mini-btn" id="video-add-toggle">+ تسجيل فيديو يدوياً</button></div>' +
      '<form id="video-add" class="hidden card-form">' +
      '<input id="va-title" placeholder="العنوان" required><input id="va-url" placeholder="https://..." required>' +
      '<input id="va-channel" placeholder="القناة"><select id="va-lang"><option value="ar">عربي</option><option value="en" selected>English</option></select>' +
      '<select id="va-cat">' + ['AI Fundamentals','Mathematics','Machine Learning','Deep Learning','Transformers','LLM Security','Prompt Injection','RAG Security','AI Agents','Adversarial ML','Data Poisoning','Model Privacy','AI Red Team','AI Blue Team','Model Training','AI Supply Chain','Multimodal Security'].map(function(c){return '<option>'+c+'</option>';}).join('') + '</select>' +
      '<textarea id="va-sum" placeholder="ملخص عربي (إلزامي للقنوات الأجنبية)"></textarea>' +
      '<button type="submit" class="mini-btn">حفظ (+10XP بعد التحقق)</button></form>' +
      '<div id="video-grid" class="grid-2"></div>';
    root.innerHTML = html;

    function draw() {
      var cat = $('#video-cat').value, lang = $('#video-lang').value;
      var items = all.filter(function (v) {
        return (!cat || v.related_category === cat) && (!lang || v.language === lang);
      });
      $('#video-grid').innerHTML = items.map(function (v) {
        var verified = v.verification_status === 'verified';
        return '<div class="resource-card video-card ' + (verified ? 'done' : '') + '">' +
          '<span class="pill ' + (v.language === 'ar' ? 'ar' : 'en') + '">' + (v.language === 'ar' ? 'عربي' : 'English') + '</span> ' +
          '<span class="pill">' + esc(v.type || 'video') + '</span> ' +
          '<span class="pill ' + (verified ? 'ok' : 'warn') + '">' + (verified ? 'متحقق ✓' : 'غير متحقق') + '</span>' +
          '<strong>' + esc(v.title_ar || v.title) + '</strong>' +
          '<small>' + esc(v.channel || '') + (v.related_category ? ' · ' + esc(v.related_category) : '') + '</small>' +
          (v.summary_ar ? '<p class="muted">' + esc(v.summary_ar) + '</p>' : '') +
          '<a class="mini-link" href="' + esc(v.url) + '" target="_blank" rel="noopener noreferrer">فتح المصدر الرسمي ↗</a> ' +
          '<button class="mini-btn" data-video-verify="' + esc(v.video_id || v.url) + '">' + (verified ? 'متحقق' : 'تحققت منه (+10XP)') + '</button>' +
          (S.videos.verified[v.video_id || v.url] ? '<small class="ok">آخر تحقق: ' + esc(S.videos.verified[v.video_id || v.url].slice(0, 10)) + '</small>' : '') +
          '</div>';
      }).join('') || '<p>لا نتائج.</p>';
      $$2('#video-grid [data-video-verify]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-video-verify');
          if (!S.videos.verified[id]) { S.videos.verified[id] = new Date().toISOString(); addXp(10, 'video-verified'); }
          save(); draw(); renderHeaderXp();
        });
      });
    }
    $('#video-cat').addEventListener('change', draw);
    $('#video-lang').addEventListener('change', draw);
    $('#video-add-toggle').addEventListener('click', function () { $('#video-add').classList.toggle('hidden'); });
    $('#video-add').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var t = $('#va-title').value.trim(), u = $('#va-url').value.trim();
      if (!/^https:\/\//i.test(u)) { alert('الرابط يجب أن يكون HTTPS'); return; }
      S.videos.custom.push({
        video_id: 'custom-' + Date.now(), type: 'video', title: t, title_ar: t,
        channel: $('#va-channel').value, url: u, language: $('#va-lang').value,
        related_category: $('#va-cat').value, difficulty: 'unspecified',
        verification_status: 'unverified', last_verified_at: null,
        summary_ar: $('#va-sum').value, added_by: 'learner'
      });
      save(); draw(); $('#video-add').reset(); $('#video-add').classList.add('hidden');
    });
    draw();
  };

  /* ---- vulnerability KB + challenge mapper ---- */
  routes['vulnerabilities'] = function (root, sub) {
    var openId = null;
    var m = (location.hash || '').match(/[?&]id=([^&]+)/);
    if (m) openId = decodeURIComponent(m[1]);
    var listHtml = '<h1>قاعدة معرفة الثغرات</h1>' +
      '<p class="muted">' + VULNS.length + ' ثغرة موثقة بربط كامل: الإطار المرجعي، المختبر الداخلي، الحماية، المخلف المتبقي، والمراجع. اضغط أي ثغرة لفتح خريطة التحدي (Challenge Mapper).</p>' +
      '<div class="toolbar"><input id="vuln-q" placeholder="ابحث في القاعدة..."></div><div id="vuln-grid" class="grid-2"></div><div id="vuln-detail"></div>';
    root.innerHTML = listHtml;

    function draw() {
      var q = ($('#vuln-q').value || '').trim().toLowerCase();
      var items = VULNS.filter(function (v) {
        return !q || (v.name_ar + ' ' + v.name_en + ' ' + v.category + ' ' + JSON.stringify(v.framework_mappings)).toLowerCase().indexOf(q) !== -1;
      });
      $('#vuln-grid').innerHTML = items.map(function (v) {
        var solved = Object.keys(S.ctf.solved).length;
        return '<div class="resource-card"><strong>' + esc(v.name_ar) + '</strong> <small>' + esc(v.name_en) + '</small>' +
          '<div class="status-row"><span class="pill">' + esc(v.category) + '</span>' +
          '<span class="pill sev-' + esc((v.severity || 'medium').toLowerCase()) + '">' + esc(v.severity) + '</span></div>' +
          '<a class="mini-link" href="#/vulnerabilities?id=' + encodeURIComponent(v.id) + '">خريطة التعلم الكاملة ↗</a>' +
          '<button class="mini-btn" data-complete-lesson="vuln:' + esc(v.id) + '">دراستها (+20XP)</button></div>';
      }).join('') || '<p>لا نتائج.</p>';
      $$2('#vuln-grid [data-complete-lesson]').forEach(bindComplete);
    }
    $('#vuln-q').addEventListener('input', draw);
    draw();

    if (openId) {
      var v = null;
      VULNS.forEach(function (x) { if (x.id === openId) v = x; });
      if (!v) { $('#vuln-detail').innerHTML = '<p>ثغرة غير موجودة.</p>'; return; }
      // Challenge Mapper: related internal labs, CTF, videos, platforms
      var relLabs = (v.labs || []).map(function (id) {
        var lb = null; LABS.forEach(function (x) { if (x.dir === id) lb = x; });
        return lb ? labCard(lb) : '<div class="resource-card"><strong>' + esc(id) + '</strong><code>cd labs/' + esc(id) + ' && python tests/test_attack.py</code></div>';
      }).join('') || '<p class="muted">لا مختبرات داخلية مرتبطة بعد.</p>';
      var relCtf = CTF.filter(function (c) {
        return (c.related_vulnerabilities || []).indexOf(v.id) !== -1 ||
          (c.category || '').toLowerCase() === (v.name_en || '').toLowerCase();
      }).map(ctfCard).join('') || '<p class="muted">لا تحديات CTF داخلية مرتبطة مباشرة — راجع كتالوج التحديات.</p>';
      var relVids = VIDEOS.filter(function (x) {
        return x.related_vulnerability === v.id || x.related_category === v.category;
      }).map(function (x) {
        return '<div class="resource-card"><span class="pill ' + (x.language === 'ar' ? 'ar' : 'en') + '">' + (x.language === 'ar' ? 'عربي' : 'English') + '</span>' +
          '<strong>' + esc(x.title_ar || x.title) + '</strong>' +
          '<a class="mini-link" href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer">فتح ↗</a></div>';
      }).join('') || '<p class="muted">لا فيديو مرتبط مباشرة — راجع مركز الفيديو.</p>';
      var relPlats = PLATFORMS.filter(function (p) {
        return (p.topics || []).some(function (t) {
          return v.name_en.toLowerCase().indexOf(t.toLowerCase()) !== -1 ||
            t.toLowerCase().indexOf(v.name_en.split(' ')[0].toLowerCase()) !== -1;
        });
      }).map(function (p) {
        return '<div class="resource-card"><strong>' + esc(p.name) + '</strong><small>' + esc(p.pricing) + '</small>' +
          '<a class="mini-link" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">الموقع الرسمي ↗</a></div>';
      }).join('') || '<p class="muted">—</p>';
      var maps = (v.framework_mappings || []).map(function (m2) {
        return '<span class="pill map-' + m2.mapping_type + '">' + esc(m2.framework) + ' · ' + esc(m2.identifier) + ' <small>(' + esc(m2.mapping_type) + ')</small></span>';
      }).join(' ');
      var refs = (v.references || []).map(function (r) {
        return '<li><a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.title) + ' ↗</a></li>';
      }).join('');
      $('#vuln-detail').innerHTML =
        '<div class="vuln-detail"><h2>' + esc(v.name_ar) + ' <small>(' + esc(v.name_en) + ')</small></h2>' +
        '<div class="status-row">' + maps + '</div>' +
        '<p>' + esc(v.description_ar) + '</p>' +
        '<h3>الكشف</h3><p>' + esc(v.detection_method) + '</p>' +
        '<h3>الحماية</h3><p>' + esc(v.mitigation) + '</p>' +
        '<h3>المخلف المتبقي (بصدق)</h3><p class="warn-text">' + esc(v.residual_risk) + '</p>' +
        '<h3>المختبرات الداخلية</h3><div class="grid-2">' + relLabs + '</div>' +
        '<h3>تحديات CTF الداخلية</h3><div class="grid-2">' + relCtf + '</div>' +
        '<h3>فيديو</h3><div class="grid-2">' + relVids + '</div>' +
        '<h3>منصات خارجية ذات صلة</h3><div class="grid-2">' + relPlats + '</div>' +
        '<h3>مراجع</h3><ul>' + refs + '</ul></div>';
      bindAll($('#vuln-detail'));
    }
  };

  /* ---- CTF hub ---- */
  routes['challenges'] = function (root) {
    var html = '<h1>AI Security CTF Hub</h1>' +
      '<p class="muted">تحديات داخلية أصلية على تطبيقات ضعيفة اصطناعية محلية (بلا استهداف خارجي). الأعلام بصيغة <code>AIACADEMY{...}</code>. التلميحات متدرجة في README كل تحدٍ، والحل المشروح في <code>ctf/answer_key.md</code> — افتحه بعد المحاولة فقط.</p>' +
      '<div class="toolbar"><input id="ctf-flag-global" placeholder="أو تحقق من علمك هنا: AIACADEMY{...}">' +
      '<button class="mini-btn" id="ctf-check-global">تحقق</button><span id="ctf-global-msg"></span></div>' +
      '<div class="grid-2" id="ctf-grid">' + (CTF.length ? CTF.map(ctfCard).join('') : '<p>كتالوج التحديات يُولَّد من ctf/challenges.json — شغّل سكربت التوليد بعد بناء التحديات.</p>') + '</div>' +
      '<h2>تقدمي</h2><p>حللت <strong>' + ctfCount() + '</strong> من ' + CTF.length + ' ' + bar(CTF.length ? ctfCount() / CTF.length : 0) + '</p>' +
      '<p class="muted">للتحقق من الطرفية: <code>python ctf/validate.py &lt;challenge_id&gt; "AIACADEMY{...}"</code> — وسجل الحلول في <code>ctf/solves.json</code>.</p>';
    root.innerHTML = html;
    bindAll(root);
    var gbtn = $('#ctf-check-global');
    if (gbtn) gbtn.addEventListener('click', function () {
      var val = $('#ctf-flag-global').value.trim();
      var hit = null;
      CTF.forEach(function (c) { if (c.flag_sha256 && sha256Hex(val) === c.flag_sha256) hit = c; });
      var msg = $('#ctf-global-msg');
      if (hit) {
        if (!S.ctf.solved[hit.id]) { S.ctf.solved[hit.id] = new Date().toISOString(); addXp(hit.points || 100, 'ctf'); }
        save();
        msg.innerHTML = '<span class="ok">✓ علم صحيح — تحدي ' + esc(hit.id) + ' (+' + (hit.points || 100) + 'XP)</span>';
        render();
      } else {
        msg.innerHTML = '<span class="warn-text">✗ غير صحيح — أعد المحاولة أو راجع التلميحات المتدرجة.</span>';
      }
    });
  };

  function sha256Hex(str) {
    // Lightweight SHA-256 (hex) — sufficient for local flag validation.
    function rotr(n, x) { return (x >>> n) | (x << (32 - n)); }
    var K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var msg = [];
    for (var i = 0; i < str.length; i++) msg.push(str.charCodeAt(i) & 0xff);
    var bitLen = str.length * 8;
    msg.push(0x80);
    while (msg.length % 64 !== 56) msg.push(0);
    for (var j = 7; j >= 0; j--) msg.push((bitLen / Math.pow(2, j * 8)) & 0xff);
    for (var b = 0; b < msg.length; b += 64) {
      var w = [];
      for (var t = 0; t < 16; t++) w[t] = (msg[b + t * 4] << 24) | (msg[b + t * 4 + 1] << 16) | (msg[b + t * 4 + 2] << 8) | msg[b + t * 4 + 3];
      for (t = 16; t < 64; t++) {
        var s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
        var s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = H[0], bb = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
        var ch = (e & f) ^ (~e & g);
        var temp1 = (h + S1 + ch + K[t] + w[t]) | 0;
        var S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
        var maj = (a & bb) ^ (a & c) ^ (bb & c);
        var temp2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + temp1) | 0; d = c; c = bb; bb = a; a = (temp1 + temp2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
  }

  /* ---- external platforms ---- */
  routes['external-platforms'] = function (root) {
    var labels = { 'not-started': 'لم يبدأ', 'in-progress': 'جارٍ', 'completed': 'مكتمل (+30XP)', 'needs-review': 'يحتاج مراجعة' };
    root.innerHTML = '<h1>دليل المنصات الخارجية</h1>' +
      '<p class="muted">منصات تعلم خارجية موثوقة — <strong>تُفتح في مواقعها الرسمية فقط</strong> ولا تؤتمت الأكاديمية أي حسابات أو مختبرات منها. كل منصة بحالة <span class="pill warn">غير متحقق</span> حتى تزورها؛ سجّل حالتك وملاحظاتك بنفسك.</p>' +
      '<div class="grid-2">' + PLATFORMS.map(function (p) {
        var st = S.platforms.status[p.id] || 'not-started';
        return '<div class="resource-card ' + (st === 'completed' ? 'done' : '') + '">' +
          '<strong>' + esc(p.name) + '</strong>' +
          '<div class="status-row"><span class="pill">' + esc(p.pricing) + '</span>' +
          '<span class="pill ' + (p.verification_status === 'verified' ? 'ok' : 'warn') + '">' + (p.verification_status === 'verified' ? 'متحقق' : 'غير متحقق') + '</span></div>' +
          '<p class="muted">' + esc(p.description_ar) + '</p>' +
          '<small>الموضوعات: ' + esc((p.topics || []).join(' · ')) + '</small>' +
          '<a class="mini-link" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">الموقع الرسمي ↗</a>' +
          '<div class="status-row">' + ['not-started', 'in-progress', 'completed', 'needs-review'].map(function (s2) {
            return '<button class="mini-btn" data-platform="' + esc(p.id) + '|' + s2 + '">' + labels[s2] + '</button>';
          }).join('') + '</div></div>';
      }).join('') + '</div>';
    bindAll(root);
  };

  /* ---- learning paths ---- */
  routes['learning-paths'] = function (root) {
    root.innerHTML = '<h1>مسارات التعلم</h1><p class="muted">10 مسارات مرتبة من الأساسيات حتى مشروع التخرج — كل خطوة مرتبطة بدروس ومختبرات واختبارات قائمة فعلاً في الأكاديمية.</p>' +
      '<div class="grid-2">' + PATHS.map(function (p) {
        var total = p.steps.length, done = 0;
        p.steps.forEach(function (st) {
          if (st.type === 'lesson' && S.lessons.completed[st.ref]) done++;
          if (st.type === 'lab' && S.labs.status[st.ref] === 'completed') done++;
          if (st.type === 'ctf' && S.ctf.solved[st.ref]) done++;
          if (st.type === 'quiz' && S.quizzes.results[st.ref]) done++;
          if (st.type === 'external' && S.platforms.status[st.ref] === 'completed') done++;
        });
        var unlocked = (p.prerequisites || []).every(function (pre) {
          var pr = null; PATHS.forEach(function (x) { if (x.id === pre) pr = x; });
          if (!pr) return true;
          return pr.steps.every(function (st) {
            if (st.type === 'lesson') return !!S.lessons.completed[st.ref];
            if (st.type === 'lab') return S.labs.status[st.ref] === 'completed';
            if (st.type === 'ctf') return !!S.ctf.solved[st.ref];
            if (st.type === 'quiz') return !!S.quizzes.results[st.ref];
            return true;
          });
        });
        var stepsHtml = p.steps.map(function (st) {
          var icon = { lesson: '📖', lab: '🧪', quiz: '📝', external: '🌐', ctf: '🚩', project: '🎓' }[st.type] || '•';
          var label = st.ref;
          if (st.type === 'lesson') { var pg = null; PAGES.forEach(function (x) { if (x.id === st.ref) pg = x; }); label = pg ? '<a href="#/' + st.ref + '">' + esc(pg.title) + '</a>' : esc(st.ref); }
          else if (st.type === 'lab') label = esc(st.ref);
          else if (st.type === 'quiz') label = 'اختبار ' + esc(st.ref);
          else if (st.type === 'external') { var pl = null; PLATFORMS.forEach(function (x) { if (x.id === st.ref) pl = x; }); label = pl ? '<a href="' + esc(pl.url) + '" target="_blank" rel="noopener noreferrer">' + esc(pl.name) + ' ↗</a>' : esc(st.ref); }
          else if (st.type === 'ctf') label = esc(st.ref);
          return '<li>' + icon + ' ' + label + '</li>';
        }).join('');
        return '<div class="resource-card path-card ' + (unlocked ? '' : 'locked') + '">' +
          '<strong>' + esc(p.title_ar) + '</strong> <small>' + esc(p.title_en) + '</small>' +
          '<p class="muted">' + esc(p.description_ar) + '</p>' +
          '<small>المتطلبات: ' + esc((p.prerequisites || []).length ? (p.prerequisites || []).join(', ') : 'لا شيء') + ' · ~' + p.estimated_hours + ' ساعة</small>' +
          bar(done / total) + '<small>' + done + ' / ' + total + ' خطوة — ' + esc(p.completion_requirements) + '</small>' +
          '<ol class="path-steps">' + stepsHtml + '</ol>' +
          '<small>🎯 ' + esc(p.final_project_ar) + '</small></div>';
      }).join('') + '</div>';
  };

  /* ---- my progress ---- */
  routes['my-progress'] = function (root) {
    var lv = level();
    var xpToday = S.xpLog[today()] || 0;
    var badgesHtml = BADGES.map(function (b) { return badgeHtml(b.id); }).join('');
    var recentSessions = S.sessions.slice(-5).reverse().map(function (s2) {
      return '<li>' + esc((s2.date || '')) + ' — ' + s2.minutes + ' دقيقة ' + (s2.label ? '· ' + esc(s2.label) : '') + '</li>';
    }).join('');
    root.innerHTML = '<h1>رحلة تعلمي</h1>' +
      '<div class="dashboard">' +
      '<div class="stat-card"><div class="big">' + S.xp + '</div><small>نقطة XP</small></div>' +
      '<div class="stat-card"><div class="big">' + esc(lv.current.name) + '</div><small>المستوى الحالي' + (lv.next ? ' — التالي: ' + esc(lv.next.name) + ' عند ' + lv.next.min : '') + '</small></div>' +
      '<div class="stat-card"><div class="big">' + S.streak.current + '</div><small>أيام متواصلة (الأفضل: ' + S.streak.best + ')</small></div>' +
      '<div class="stat-card"><div class="big">' + xpToday + '</div><small>XP اليوم (هدف يومي: ' + (S.goals.dailyXp || 50) + ')</small></div>' +
      '</div>' +
      '<h2>شاراتي</h2><div class="badge-grid">' + badgesHtml + '</div>' +
      '<h2>مؤقت جلسة الدراسة</h2>' +
      '<div class="toolbar"><button class="mini-btn" id="sess-start">بدء جلسة</button>' +
      '<button class="mini-btn" id="sess-stop">إنهاء وتسجيل</button>' +
      '<span id="sess-state" class="muted">لا جلسة نشطة</span></div>' +
      (recentSessions ? '<h3>آخر الجلسات</h3><ul>' + recentSessions + '</ul>' : '') +
      '<h2>إكمال الدروس</h2><div class="grid-2">' + PAGES.map(pageCard).join('') + '</div>' +
      '<h2>المختبرات</h2><div class="grid-2">' + LABS.map(labCard).join('') + '</div>' +
      '<h2>نسخ احتياطي</h2>' +
      '<div class="toolbar"><button class="mini-btn" id="lms-export">تصدير تقدمي (JSON)</button>' +
      '<button class="mini-btn" id="lms-import">استيراد</button><input type="file" id="lms-file" class="hidden" accept=".json"></div>';
    root.innerHTML = root.innerHTML;
    bindAll(root);

    var sessStart = null;
    $('#sess-start').addEventListener('click', function () {
      sessStart = Date.now();
      $('#sess-state').textContent = 'جلسة بدأت ' + new Date().toLocaleTimeString();
    });
    $('#sess-stop').addEventListener('click', function () {
      if (!sessStart) { $('#sess-state').textContent = 'ابدأ جلسة أولاً'; return; }
      var minutes = Math.max(1, Math.round((Date.now() - sessStart) / 60000));
      S.sessions.push({ date: today(), minutes: minutes, label: 'دراسة' });
      addXp(Math.min(30, minutes), 'session');
      save(); sessStart = null;
      $('#sess-state').textContent = 'سُجلت ' + minutes + ' دقيقة (+' + Math.min(30, minutes) + 'XP)';
    });
    $('#lms-export').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'academy-progress-' + today() + '.json';
      a.click();
    });
    $('#lms-import').addEventListener('click', function () { $('#lms-file').click(); });
    $('#lms-file').addEventListener('change', function (ev) {
      var f = ev.target.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var data = JSON.parse(rd.result);
          if (data && data.version === 2) { S = data; save(); alert('تم الاستيراد'); render(); }
          else alert('ملف غير صالح');
        } catch (e) { alert('ملف غير صالح'); }
      };
      rd.readAsText(f);
    });
  };

  /* ---- study calendar ---- */
  routes['study-calendar'] = function (root) {
    var cells = '';
    var start = new Date(Date.now() - 55 * DAY);
    for (var i = 0; i < 56; i++) {
      var d = new Date(start.getTime() + i * DAY).toISOString().slice(0, 10);
      var xp = S.xpLog[d] || 0;
      var cls = xp === 0 ? '' : (xp < 20 ? 'h1' : xp < 50 ? 'h2' : xp < 100 ? 'h3' : 'h4');
      cells += '<div class="heat ' + cls + '" title="' + d + ': ' + xp + ' XP"></div>';
    }
    var minsWeek = S.sessions.filter(function (s2) { return s2.date >= new Date(Date.now() - 7 * DAY).toISOString().slice(0, 10); })
      .reduce(function (a, s2) { return a + s2.minutes; }, 0);
    root.innerHTML = '<h1>تقويم الدراسة</h1>' +
      '<p class="muted">خريطة حرارية لآخر 8 أسابيع حسب XP اليومي. <strong>سياسة الأكاديمية:</strong> تفويت يوم لا يصفّر إنجازاتك ولا نقاطك — عدّ في أي وقت.</p>' +
      '<div class="heatmap">' + cells + '</div>' +
      '<h2>هذا الأسبوع</h2><p>دقائق مسجلة: <strong>' + minsWeek + '</strong> · هدفك: ' + (S.goals.dailyMinutes * 7) + ' دقيقة ' + bar(minsWeek / (S.goals.dailyMinutes * 7)) + '</p>' +
      '<h2>هدف يومي قابل للتعديل</h2>' +
      '<div class="toolbar"><input id="goal-mins" type="number" value="' + S.goals.dailyMinutes + '" min="5" max="600" style="width:6rem">' +
      '<button class="mini-btn" id="goal-save">حفظ الهدف</button></div>';
    $('#goal-save', root).addEventListener('click', function () {
      var v = parseInt($('#goal-mins').value, 10);
      if (v >= 5 && v <= 600) { S.goals.dailyMinutes = v; save(); render(); }
    });
  };

  /* ---- knowledge review (spaced repetition) ---- */
  routes['knowledge-review'] = function (root) {
    var due = dueCards();
    var idx = 0, revealed = false, correct = 0, done = 0;
    function paint() {
      if (done >= Math.min(due.length, 10) || idx >= due.length) {
        var earned = done >= 5;
        if (earned && !root.dataset.awarded) { root.dataset.awarded = '1'; addXp(15, 'review'); }
        root.innerHTML = '<h1>المراجعة الذكية</h1>' +
          '<p>انتهت الجلسة: راجعت <strong>' + done + '</strong> بطاقة (صحيح ' + correct + ')' + (earned ? ' — +15XP' : '') + '</p>' +
          '<p class="muted">الفواصل الحالية: ' + S.settings.intervals.join(' / ') + ' يوم — قابلة للتخصيص من الإعدادات (حرر localStorage مفتاح academy-lms-v2). الخطة المقترحة: يوم → 2 → 4 → 7 → 14 → 30.</p>' +
          '<p>المستحق غداً: <strong>' + dueCards().length + '</strong> بطاقة</p>' +
          '<button class="mini-btn" id="rev-again">جلسة أخرى</button>';
        $('#rev-again', root).addEventListener('click', function () { render(); });
        return;
      }
      var c = due[idx];
      root.innerHTML = '<h1>المراجعة الذكية</h1>' +
        '<p class="muted">البطاقة ' + (idx + 1) + ' من ' + Math.min(due.length, 10) + ' — الصندوق: ' + ((S.reviews.cards[c.id] || {}).box == null ? 'جديد' : (S.reviews.cards[c.id].box + 1)) + '</p>' +
        '<div class="flashcard"><div class="fc-front">' + esc(c.front) + '</div>' +
        '<div class="fc-back ' + (revealed ? '' : 'hidden') + '">' + esc(c.back) + '</div></div>' +
        '<div class="toolbar">' + (revealed ?
          '<button class="mini-btn" id="rv-yes">أعرفها ✓</button><button class="mini-btn" id="rv-no">لا أعرفها ✗</button>' :
          '<button class="mini-btn" id="rv-show">اكشف الإجابة</button>') + '</div>';
      var show = $('#rv-show', root);
      if (show) show.addEventListener('click', function () { revealed = true; paint(); });
      var yes = $('#rv-yes', root), no = $('#rv-no', root);
      if (yes) yes.addEventListener('click', function () { reviewCard(c.id, true); correct++; done++; idx++; revealed = false; paint(); renderHeaderXp(); });
      if (no) no.addEventListener('click', function () { reviewCard(c.id, false); done++; idx++; revealed = false; paint(); renderHeaderXp(); });
    }
    root.innerHTML = '<h1>المراجعة الذكية</h1><p class="muted">لا بطاقات مستحقة الآن — عد لاحقاً وفق الجدول المتدرج (' + S.settings.intervals.join('/') + ' يوم).</p>' +
      '<p>المستحق اليوم: <strong>' + due.length + '</strong> بطاقة من إجمالي ' + cardPool().length + '</p>' +
      '<p>إحصاء: صحيح ' + S.reviews.correct + ' · خطأ ' + S.reviews.wrong + '</p>';
    if (due.length) paint();
  };

  /* ---- skill assessment ---- */
  routes['skill-assessment'] = function (root) {
    var lvls = skillLevels();
    root.innerHTML = '<h1>قياس مستواك الحقيقي</h1>' +
      '<p class="muted">المستويات هنا <strong>بأدلة عملية</strong> لا بعدد الصفحات: مختبرات منفذة، اختبارات مجتازة، تحديات محلولة، وتقرير نهائي موثق.</p>' +
      lvls.map(function (l) {
        return '<div class="resource-card ' + (l.ok ? 'done' : '') + '"><strong>' + esc(l.name) + '</strong> ' +
          (l.ok ? '<span class="pill ok">محقق ✓</span>' : '<span class="pill warn">غير محقق</span>') +
          '<small>' + esc(l.req) + '</small>' + bar(l.progress) + '</div>';
      }).join('') +
      '<h2>تقرير فجوات المهارات</h2><ul class="gap-report">' +
      '<li>دروس مقروءة: <strong>' + lessonCount() + ' / ' + PAGES.length + '</strong></li>' +
      '<li>مختبرات مكتملة: <strong>' + labCount() + ' / 20</strong>' + (labCount() < 20 ? ' — ركّز على: ' + LABS.filter(function (l) { return S.labs.status[l.dir] !== 'completed'; }).slice(0, 3).map(function (l) { return esc(l.id); }).join('، ') : '') + '</li>' +
      '<li>تحديات CTF: <strong>' + ctfCount() + ' / ' + CTF.length + '</strong></li>' +
      '<li>اختبارات مجتازة: <strong>' + Object.keys(S.quizzes.results).length + ' / 10</strong> بمتوسط ' + Math.round(quizAvg() * 100) + '%</li>' +
      '<li>بطاقات مراجعة: <strong>' + (S.reviews.correct + S.reviews.wrong) + '</strong></li>' +
      '<li>تقرير التخرج الموثق: <strong>' + (S.flags.expertReport ? 'نعم' : 'لا — اكتبه ثم فعّل الزر') + '</strong> ' +
      (S.flags.expertReport ? '' : '<button class="mini-btn" id="report-flag">وثّقت تقرير التقييم النهائي</button>') + '</li>' +
      '</ul>';
    var rf = $('#report-flag', root);
    if (rf) rf.addEventListener('click', function () { S.flags.expertReport = true; save(); render(); });
  };

  /* ---------------- shared bindings ---------------- */
  function bindComplete(btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-complete-lesson');
      if (!S.lessons.completed[id]) { S.lessons.completed[id] = new Date().toISOString(); addXp(20, 'lesson'); }
      else { delete S.lessons.completed[id]; save(); }
      save(); render(); renderHeaderXp();
    });
  }
  function bindAll(scope) {
    $$2('[data-complete-lesson]', scope).forEach(bindComplete);
    $$2('[data-lab-status]', scope).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var parts = btn.getAttribute('data-lab-status').split('|');
        var id = parts[0], st = parts[1];
        if (st === 'completed' && S.labs.status[id] !== 'completed') { S.labs.status[id] = 'completed'; addXp(50, 'lab'); }
        else S.labs.status[id] = st;
        save(); render(); renderHeaderXp();
      });
    });
    $$2('[data-ctf-submit]', scope).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-ctf-submit');
        var input = $('input[data-ctf-flag="' + id + '"]', scope);
        var val = (input ? input.value : '').trim();
        var c = null; CTF.forEach(function (x) { if (x.id === id) c = x; });
        if (c && c.flag_sha256 && sha256Hex(val) === c.flag_sha256) {
          if (!S.ctf.solved[id]) { S.ctf.solved[id] = new Date().toISOString(); addXp(c.points || 100, 'ctf'); }
          save(); render(); renderHeaderXp();
        } else {
          alert('العلم غير صحيح — راجع التلميحات المتدرجة في README التحدي.');
        }
      });
    });
    $$2('[data-platform]', scope).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var parts = btn.getAttribute('data-platform').split('|');
        var was = S.platforms.status[parts[0]];
        S.platforms.status[parts[0]] = parts[1];
        if (parts[1] === 'completed' && was !== 'completed') addXp(30, 'platform');
        save(); render(); renderHeaderXp();
      });
    });
  }
  function $$2(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }

  /* ---------------- header XP chip ---------------- */
  function renderHeaderXp() {
    var chip = $('#xp-chip');
    if (chip) {
      var lv = level();
      chip.innerHTML = '<strong>' + S.xp + '</strong> XP · ' + esc(lv.current.name) + ' · 🔥' + S.streak.current;
    }
  }

  /* ---------------- public API ---------------- */
  window.LMS = {
    routes: routes,
    renderRoute: function (id, contentEl) {
      var r = routes[id];
      if (!r) return false;
      r(contentEl);
      renderHeaderXp();
      return true;
    },
    renderHeaderXp: renderHeaderXp,
    state: function () { return S; },
    addXp: addXp,
    save: save,
    render: function () { if (typeof render === 'function') render(); else if (window.location) window.location.reload(); }
  };

  document.addEventListener('DOMContentLoaded', renderHeaderXp);
  renderHeaderXp();
})();
