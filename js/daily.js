/* ============================================================
   AI SECURITY ACADEMY — daily.js (v2.1)
   Professional Learning Engine: 6 gated stages + adaptive
   Daily Study Plan + projects + github resources + labs library
   + capstone. Registers routes onto window.LMS.routes.
   ============================================================ */
(function () {
  'use strict';

  var CUR = window.CURRICULUM || { stages: [] };
  var PROJECTS = window.ACADEMY_PROJECTS || [];
  var GITHUB = window.ACADEMY_GITHUB || [];
  var PRE = window.ACADEMY_ASSESSMENTS || [];
  var VIDEOS = window.ACADEMY_VIDEOS || [];
  var PLATFORMS = window.ACADEMY_PLATFORMS || [];
  var LABS = window.ACADEMY_LABS || [];

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function bar(pct) {
    return '<div class="bar"><div class="bar-fill" style="width:' + Math.round(Math.max(0, Math.min(1, pct)) * 100) + '%"></div></div>';
  }
  function rerenderPage() {
    var id = (location.hash.replace(/^#\/?/, '') || 'home').split('?')[0];
    if (window.LMS.routes[id]) {
      window.LMS.routes[id](document.querySelector('#content'));
      window.LMS.renderHeaderXp();
    }
  }


  var L = window.LMS;
  if (!L) return;
  var S = L.state();
  if (!S.curriculum) S.curriculum = { lessons: {}, preTests: {} };
  if (!S.commands) S.commands = {};
  if (!S.settings.restDays) S.settings.restDays = [];
  if (S.settings.dailyMinutes == null) S.settings.dailyMinutes = 45;

  function lessonState(id) {
    if (!S.curriculum.lessons[id]) S.curriculum.lessons[id] = { steps: {}, completed: null };
    return S.curriculum.lessons[id];
  }
  function projectDone(pid) { return !!(S.curriculum.lessons['project:' + pid] && S.curriculum.lessons['project:' + pid].completed); }
  function toggleProject(pid) {
    var k = 'project:' + pid;
    if (!S.curriculum.lessons[k]) S.curriculum.lessons[k] = { steps: {}, completed: null };
    var st = S.curriculum.lessons[k];
    if (!st.completed) { st.completed = new Date().toISOString(); L.addXp(120, 'project'); }
    else { st.completed = null; }
    L.save();
  }
  function quizPassed(ref, min) {
    var r = S.quizzes.results['pre:' + ref] || S.quizzes.results[ref];
    if (!r) return false;
    return (r.score / r.total) >= (min || 0.7);
  }
  function allLessons(stage) {
    var out = [];
    stage.units.forEach(function (u) { u.lessons.forEach(function (l) { out.push(l); }); });
    return out;
  }
  function stageCompletedCount(stage) {
    return allLessons(stage).filter(function (l) { return lessonState(l.id).completed; }).length;
  }
  function exitCriteriaStatus(stage) {
    return (stage.exit_criteria || []).map(function (c) {
      if (c.type === 'lessons') {
        var done = stageCompletedCount(stage);
        return { label: 'إتمام ' + c.count + ' دروس (' + done + ' حالياً)', ok: done >= c.count };
      }
      if (c.type === 'quiz') return { label: 'اختبار ' + c.ref + ' ≥' + Math.round((c.min || 0.7) * 100) + '%', ok: quizPassed(c.ref, c.min) };
      if (c.type === 'labs') return { label: 'مختبرات: ' + c.refs.length, ok: c.refs.every(function (d) { return S.labs.status[d] === 'completed'; }) };
      if (c.type === 'ctf') return { label: 'CTF: ' + c.refs.length, ok: c.refs.every(function (id) { return !!S.ctf.solved[id]; }) };
      if (c.type === 'project') return { label: 'مشروع ' + c.ref, ok: projectDone(c.ref) };
      if (c.type === 'commands') {
        var cmds = S.commands || {};
        return { label: 'أوامر منفذة: ' + c.refs.length, ok: c.refs.every(function (id) { return !!cmds[id]; }) };
      }
      return { label: 'شرط غير معروف', ok: false };
    });
  }
  function stageUnlocked(idx) {
    if (idx === 0) return true;
    var prev = CUR.stages[idx - 1];
    return exitCriteriaStatus(prev).every(function (c) { return c.ok; });
  }
  function currentStageIdx() {
    for (var i = 0; i < CUR.stages.length; i++) {
      var st = CUR.stages[i];
      if (!stageUnlocked(i)) return i; // returns the locked stage we're heading toward
      var all = allLessons(st).every(function (l) { return lessonState(l.id).completed; });
      var crit = exitCriteriaStatus(st).every(function (c) { return c.ok; });
      if (!(all && crit)) return i;
    }
    return CUR.stages.length; // all done
  }
  function applicableSteps(lesson) {
    var steps = [];
    if (lesson.reads && lesson.reads.length) steps.push('read');
    if (lesson.lab && (lesson.lab.dir || lesson.lab.practice_ar)) steps.push('lab');
    if (lesson.external && lesson.external.platform) steps.push('external');
    steps.push('attack'); steps.push('defense'); steps.push('verify');
    if (lesson.quiz) steps.push('quiz');
    steps.push('report'); steps.push('next');
    return steps;
  }
  var STEP_LABELS = { read: 'القراءة', video: 'الفيديو', lab: 'التطبيق/المختبر', external: 'التدريب الخارجي',
    attack: 'الهجوم', defense: 'الدفاع', verify: 'التحقق', quiz: 'اختبار الفهم', report: 'التقرير', next: 'درس الغد' };

  function videosFor(lesson) {
    /* v2.3: explicit per-lesson mapping first, then category fallback */
    var byLesson = VIDEOS.filter(function (v) {
      return (v.related_lessons || []).indexOf(lesson.id) !== -1;
    });
    if (byLesson.length) return byLesson;
    var kw = (lesson.title_ar + ' ' + (lesson.title_en || '')).toLowerCase();
    var map = { 'transformer': 'Transformers', 'شبكات': 'Deep Learning', 'neural': 'Deep Learning',
      'token': 'LLM Security', 'rag': 'RAG Security', 'حوكمة': 'AI Blue Team', 'مراقب': 'AI Blue Team',
      'red team': 'AI Red Team', 'أحمر': 'AI Red Team', 'تدريب': 'Model Training', 'رياض': 'Mathematics',
      'machine learning': 'Machine Learning', 'تعلم الآلة': 'Machine Learning' };
    var cat2 = null;
    Object.keys(map).forEach(function (k) { if (kw.indexOf(k) !== -1 && !cat2) cat2 = map[k]; });
    return VIDEOS.filter(function (v) { return cat2 && v.related_category === cat2; });
  }
  function platformById(id) {
    var p = null; PLATFORMS.forEach(function (x) { if (x.id === id) p = x; });
    return p;
  }

  /* ---------------- today picker ---------------- */
  function pickToday() {
    var d = new Date();
    var day = d.toLocaleDateString('ar', { weekday: 'long' });
    var todayStr = d.toISOString().slice(0, 10);
    if (S.settings.restDays.indexOf(todayStr) !== -1) {
      return { kind: 'rest', day: day };
    }
    var idx = currentStageIdx();
    if (idx >= CUR.stages.length) return { kind: 'done', day: day };
    var stage = CUR.stages[idx];
    // adaptivity: if last completed lesson had a failed quiz attempt (<70%) → review day
    var lessons = allLessons(stage);
    var lastDone = null;
    lessons.forEach(function (l) { if (lessonState(l.id).completed) lastDone = l; });
    if (lastDone && lastDone.quiz) {
      var r = S.quizzes.results[lastDone.quiz];
      if (r && (r.score / r.total) < 0.7) {
        return { kind: 'review', stage: stage, lesson: lastDone, day: day, score: r };
      }
    }
    var lesson = null;
    for (var i = 0; i < lessons.length; i++) {
      if (!lessonState(lessons[i].id).completed) { lesson = lessons[i]; break; }
    }
    if (!lesson) return { kind: 'stage-done', stage: stage, day: day };
    return { kind: 'lesson', stage: stage, lesson: lesson, day: day, idx: i, total: lessons.length };
  }

  function dayNumber() {
    var n = 0;
    CUR.stages.forEach(function (st) { n += stageCompletedCount(st); });
    return n + 1;
  }

  /* ---------------- renderers ---------------- */
  var routes = {};

  routes['daily-study'] = function (root) {
    var t = pickToday();
    var html = '<h1>خطة اليوم</h1><p class="muted">' + esc(t.day) + ' · اليوم رقم ' + dayNumber() +
      ' · هدفك: ' + S.settings.dailyMinutes + ' دقيقة</p>';
    if (t.kind === 'rest') {
      html += '<div class="flashcard">/rest — يوم راحة مجدول. لا شيء يُصفَّر — عد متى شئت.</div>';
    } else if (t.kind === 'done') {
      html += '<div class="flashcard">🎓 أنهيت المنهج كاملاً! خطة الاستمرار في المجلد 10 وملف إنجازك جاهز.</div>';
    } else if (t.kind === 'stage-done') {
      html += '<div class="flashcard">أنهيت دروس المرحلة — أكمل معايير العبور في <a href="#/professional-paths">مسارات الاحتراف</a> لفتح التالية.</div>';
    } else if (t.kind === 'review') {
      html += '<h2>يوم مراجعة (تكيفي)</h2><p>نتيجتك في اختبار <strong>' + esc(t.lesson.quiz) + '</strong> كانت ' +
        t.score.score + '/' + t.score.total + ' — أقل من 70%. الخطة اليوم تكيف مع نقاط ضعفك:</p>' +
        '<ol>' +
        '<li>جلسة <a href="#/knowledge-review">مراجعة متباعدة</a> كاملة (+15XP)</li>' +
        '<li>أعد دراسة خلاصة <strong>' + esc(t.lesson.title_ar) + '</strong> وملخص الفصل</li>' +
        '<li>أعد اختبار الدرس حتى ≥70% ثم يُفتح درس الغد</li></ol>' +
        '<button class="mini-btn" id="dl-continue">أنا جاهز — أعد فتح الدرس التالي</button>';
    } else {
      var l = t.lesson, st = lessonState(l.id);
      var doneSteps = applicableSteps(l).filter(function (k) { return st.steps[k]; }).length;
      var total = applicableSteps(l).length;
      html += '<div class="vuln-detail">' +
        '<h2>' + esc(l.title_ar) + ' <small>' + esc(l.title_en || '') + '</small></h2>' +
        '<div class="status-row"><span class="pill">' + esc(t.stage.title_ar) + '</span>' +
        '<span class="pill">الدرس ' + (t.idx + 1) + ' من ' + t.total + '</span>' +
        '<span class="pill warn">~' + Math.max(20, Math.round(t.stage.hours_estimate / t.total)) + ' دقيقة</span></div>' +
        bar(doneSteps / total) + '<small>' + doneSteps + ' / ' + total + ' خطوة</small>';
      html += renderLessonBody(l, 'daily');
      html += '</div>';
    }
    html += '<h2>إعدادات الخطة</h2><div class="toolbar">' +
      '<label>دقائق اليوم: <input id="goal-daily" type="number" value="' + S.settings.dailyMinutes + '" min="10" max="480" style="width:5rem"></label>' +
      '<button class="mini-btn" id="goal-daily-save">حفظ</button>' +
      '<button class="mini-btn" id="rest-toggle">' + (S.settings.restDays.indexOf(new Date().toISOString().slice(0, 10)) !== -1 ? 'إلغاء راحة اليوم' : 'اجعل اليوم راحة') + '</button>' +
      '</div><p class="muted">الخطة تتكيف: نتيجة اختبار أقل من 70% تفتح يوم مراجعة، والمختبرات غير المكتملة تُرحَّل تلقائياً.</p>';
    root.innerHTML = html;

    bindLesson(root, rerenderPage);
    var gs = $('#goal-daily-save', root);
    if (gs) gs.addEventListener('click', function () {
      var v = parseInt($('#goal-daily').value, 10);
      if (v >= 10 && v <= 480) { S.settings.dailyMinutes = v; L.save(); rerenderPage(); }
    });
    var rt = $('#rest-toggle', root);
    if (rt) rt.addEventListener('click', function () {
      var d = new Date().toISOString().slice(0, 10);
      var i = S.settings.restDays.indexOf(d);
      if (i === -1) S.settings.restDays.push(d); else S.settings.restDays.splice(i, 1);
      L.save(); rerenderPage();
    });
    var cont = $('#dl-continue', root);
    if (cont) cont.addEventListener('click', function () {
      var r = S.quizzes.results[t.lesson.quiz];
      if (r && (r.score / r.total) < 0.7) { alert('أعد اختبار الدرس أولاً حتى ≥70% — الخطة لا تتجاوز نقاط الضعف.'); return; }
      rerenderPage();
    });
  };

  function renderLessonBody(l, ctx) {
    var st = lessonState(l.id);
    var vids = videosFor(l);
    var plat = l.external && l.external.platform ? platformById(l.external.platform) : null;
    var labObj = null;
    if (l.lab && l.lab.dir) { LABS.forEach(function (x) { if (x.dir === l.lab.dir) labObj = x; }); }
    function stepBtn(key, label) {
      var done = !!st.steps[key];
      return '<button class="mini-btn step-btn ' + (done ? 'step-done' : '') + '" data-step="' + key + '" data-lesson="' + esc(l.id) + '">' +
        (done ? '✓ ' : '') + label + (done ? '' : ' (+3XP)') + '</button>';
    }
    var h = '';
    // 1-3
    h += '<h3>لماذا ندرس هذا؟</h3><p>' + esc(l.why_ar) + '</p>';
    h += '<h3>الأهداف</h3><ul>' + (l.objectives_ar || []).map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>';
    h += '<h3>المتطلبات السابقة</h3><p class="muted">' + esc((l.prerequisites_ar || []).join(' · ')) + '</p>';
    // 4 read
    h += '<h3>القراءة</h3><div class="status-row">' + (l.reads || []).map(function (r) {
      return '<a class="mini-link" href="' + esc(r.url) + '">' + esc(r.label) + ' ↗</a>';
    }).join(' ') + stepBtn('read', 'قرأت') + '</div>';
    // 5 terms
    h += '<h3>المصطلحات</h3><p>' + (l.terms || []).map(function (t) { return '<span class="pill">' + esc(t) + '</span>'; }).join(' ') + '</p>';
    // 6 example
    h += '<h3>مثال مبسط</h3><p>' + esc(l.example_ar) + '</p>';
    // 7-8 video
    h += '<h3>الفيديو</h3>';
    if (vids.length) {
      h += vids.map(function (v) {
        return '<div class="resource-card"><span class="pill ' + (v.language === 'ar' ? 'ar' : 'en') + '">' + (v.language === 'ar' ? 'عربي' : 'English') + '</span>' +
          '<strong>' + esc(v.title_ar || v.title) + '</strong> <small>' + esc(v.channel || '') + '</small>' +
          '<a class="mini-link" href="' + esc(v.url) + '" target="_blank" rel="noopener noreferrer">فتح ↗</a>' +
          (v.verification_status !== 'verified' ? '<span class="pill warn">غير متحقق</span>' : '') + '</div>';
      }).join('');
    } else {
      h += '<p class="muted">لا يوجد فيديو عربي موثوق لهذا الدرس بعد — القاعدة: يُعرض بديل إنجليزي بملخص عربي عند توفره. راجع مركز الفيديو وسجل ما تجده.</p>';
    }
    // 9-10 refs
    h += '<h3>مراجع رسمية</h3><ul>' + (l.references || []).map(function (r) {
      return '<li><a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.label || r.title) + ' ↗</a></li>';
    }).join('') + '</ul>';
    // 11-16 lab + attack/defense/verify
    h += '<h3>التطبيق' + (labObj ? ': ' + esc(labObj.id) : '') + '</h3>';
    if (labObj) {
      h += '<code>' + esc(labObj.run) + '</code>';
    }
    if (l.lab && l.lab.practice_ar) h += '<p>' + esc(l.lab.practice_ar) + '</p>';
    if (l.lab && l.lab.attack_steps_ar) h += '<p><strong>الهجوم:</strong> ' + esc(l.lab.attack_steps_ar) + '</p>';
    if (l.lab && l.lab.defense_steps_ar) h += '<p><strong>الدفاع:</strong> ' + esc(l.lab.defense_steps_ar) + '</p>';
    if (l.lab && l.lab.verify_ar) h += '<p><strong>التحقق:</strong> ' + esc(l.lab.verify_ar) + '</p>';
    if (l.lab && (l.lab.dir || l.lab.practice_ar)) {
      h += '<div class="status-row">' + stepBtn('lab', 'نفذت التطبيق') + stepBtn('attack', 'نفذت الهجوم') +
        stepBtn('defense', 'طبقت الدفاع') + stepBtn('verify', 'أعدت الاختبار') + '</div>';
    }
    // 12 external
    if (plat) {
      h += '<h3>التدريب الخارجي المطابق</h3><div class="resource-card"><strong>' + esc(plat.name) + '</strong>' +
        '<small>الموضوع: ' + esc(l.external.topic || '') + ' · ' + esc(plat.pricing) + '</small>' +
        '<span class="pill warn">رابط غير متحقق — افتح وتحقق بنفسك</span>' +
        '<a class="mini-link" href="' + esc(plat.url) + '" target="_blank" rel="noopener noreferrer">الموقع الرسمي ↗</a>' +
        '<div class="status-row">' + stepBtn('external', 'أنجزت التحدي الخارجي') + '</div>' +
        '<p class="muted">' + esc(l.external.note_ar || '') + '</p></div>';
    }
    // 13 ctf
    if (l.ctf) {
      h += '<h3>تحدي CTF</h3><p><a href="#/challenges"><strong>' + esc(l.ctf) + '</strong></a> — تلميحات متدرجة في README التحدي.</p>';
    }
    // 14 quiz
    if (l.quiz) {
      var qr = S.quizzes.results[l.quiz];
      var passed = qr && (qr.score / qr.total) >= 0.7;
      h += '<h3>اختبار الفهم</h3><p><a class="mini-link" href="#/quizzes">افتح اختبار ' + esc(l.quiz) + '</a> ' +
        (qr ? '— نتيجتك المسجلة: ' + qr.score + '/' + qr.total + (passed ? ' ✓' : ' — أعد المحاولة حتى ≥70%') : '— ثم سجل نتيجتك هنا.') + '</p>' +
        '<div class="toolbar"><input id="quiz-score-' + esc(l.id) + '" type="number" min="0" max="5" placeholder="صحيح من 5" style="width:6rem">' +
        '<button class="mini-btn" data-quiz-record="' + esc(l.quiz) + '" data-lesson="' + esc(l.id) + '">سجل النتيجة</button></div>';
    }
    // 15 defense task + challenge
    h += '<h3>مهمة الدفاع</h3><p>' + esc(l.defense_task_ar || '—') + '</p>';
    h += '<h3>التحدي النهائي للدرس</h3><p>' + esc(l.challenge_ar || '—') + '</p>';
    // 16 rubric
    h += '<h3>Rubric التقييم</h3><ul>' + (l.rubric_ar || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>';
    // 17 report
    h += '<h3>تقرير الإنجاز</h3><textarea id="report-' + esc(l.id) + '" class="card-form" rows="3" placeholder="ماذا تعلمت؟ ما الخطأ؟ كيف أصلحته؟">' +
      esc((S.notes['report:' + l.id]) || '') + '</textarea>' +
      '<button class="mini-btn" data-report-save="' + esc(l.id) + '">حفظ التقرير</button>';
    // 18 summary + next
    h += '<h3>الخلاصة</h3><p>' + esc(l.summary_ar) + '</p>';
    h += '<p class="muted">درس الغد: ' + esc(l.next_hint_ar || 'يحدده المحرك حسب نتائجك.') + '</p>';
    // completion
    h += '<div class="status-row">' + stepBtn('report', 'حفظت التقرير') + stepBtn('next', 'جهزت للدرس التالي') + '</div>';
    var applicable = applicableSteps(l);
    var allDone = applicable.every(function (k) { return st.steps[k]; });
    h += '<div class="toolbar">' + (st.completed ?
      '<span class="pill ok">✓ درس مكتمل</span>' :
      '<button class="mini-btn" data-lesson-complete="' + esc(l.id) + '" ' + (allDone ? '' : 'title="أكمل كل الخطوات أولاً"') + '>إتمام الدرس (+20XP)</button>') +
      '</div>';
    return h;
  }

  function bindLesson(root, rerender) {
    $$('.step-btn', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var lid = b.getAttribute('data-lesson'), key = b.getAttribute('data-step');
        var st = lessonState(lid);
        if (!st.steps[key]) { st.steps[key] = new Date().toISOString(); L.addXp(3, 'step'); }
        else { delete st.steps[key]; }
        L.save(); rerenderPage();
      });
    });
    $$('[data-lesson-complete]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var lid = b.getAttribute('data-lesson-complete');
        var st = lessonState(lid);
        var lesson = findLesson(lid);
        var applicable = applicableSteps(lesson);
        var allDone = applicable.every(function (k) { return st.steps[k]; });
        if (!allDone) { alert('أكمل كل خطوات الدرس أولاً — المنهج لا يتجاوز المتطلبات.'); return; }
        if (!st.completed) { st.completed = new Date().toISOString(); L.addXp(20, 'lesson'); }
        L.save(); rerenderPage(); L.renderHeaderXp();
      });
    });
    $$('[data-quiz-record]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var ref = b.getAttribute('data-quiz-record');
        var lid = b.getAttribute('data-lesson');
        var input = $('input#quiz-score-' + lid, root);
        var v = parseInt(input ? input.value : '', 10);
        if (isNaN(v) || v < 0 || v > 5) { alert('أدخل النتيجة من 0 إلى 5'); return; }
        S.quizzes.results[ref] = { score: v, total: 5, ts: new Date().toISOString() };
        L.addXp(v * 4, 'quiz');
        L.save(); rerenderPage(); L.renderHeaderXp();
      });
    });
    $$('[data-report-save]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var lid = b.getAttribute('data-report-save');
        var ta = $('textarea#report-' + lid, root);
        if (ta) { S.notes['report:' + lid] = ta.value; L.save(); b.textContent = '✓ حُفظ'; }
      });
    });
  }
  function findLesson(id) {
    var found = null;
    CUR.stages.forEach(function (st) { allLessons(st).forEach(function (l) { if (l.id === id) found = l; }); });
    return found;
  }

  /* ---------------- professional paths ---------------- */
  routes['professional-paths'] = function (root) {
    var html = '<h1>مسارات الاحتراف — 6 مراحل مغلقة بالأدلة</h1>' +
      '<p class="muted">كل مرحلة تُفتح فقط باجتياز معايير عبورها (اختبار + مختبرات + CTF + مشروع). قراءة الفيديوهات وحدها لا تفتح شيئاً.</p>' +
      CUR.stages.map(function (st, i) {
        var unlocked = stageUnlocked(i);
        var crit = exitCriteriaStatus(st);
        var lessons = allLessons(st);
        var done = stageCompletedCount(st);
        var pre = S.curriculum.preTests[st.id];
        return '<div class="resource-card path-card ' + (unlocked ? '' : 'locked') + '">' +
          '<strong>' + esc(st.title_ar) + '</strong> <small>' + esc(st.title_en) + '</small>' +
          '<p class="muted">' + esc(st.description_ar) + '</p>' +
          '<small>~' + st.hours_estimate + ' ساعة تقديرية (تقدير جهد لا وعد إتقان) · الدروس: ' + done + '/' + lessons.length + '</small>' +
          bar(done / lessons.length) +
          '<div class="toolbar">' + (pre ? '<span class="pill">القبلي: ' + pre.score + '/' + pre.total + '</span>' :
            '<button class="mini-btn" data-pretest="' + esc(st.id) + '">اختبار قبلي (5 أسئلة)</button>') +
          '<a class="mini-link" href="#/daily-study">ابدأ درس اليوم ↗</a></div>' +
          '<div id="pretest-' + esc(st.id) + '"></div>' +
          '<h4>معايير العبور</h4><ul class="gap-report">' + crit.map(function (c) {
            return '<li>' + (c.ok ? '<span class="ok">✓</span> ' : '<span class="warn-text">✗</span> ') + esc(c.label) + '</li>';
          }).join('') + '</ul>' +
          '<h4>الأهداف</h4><ul>' + (st.objectives_ar || []).map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>' +
          (unlocked ? '' : '<p class="warn-text">🔒 مغلقة — أكمل معايير المرحلة السابقة.</p>') +
          '</div>';
      }).join('');
    root.innerHTML = html;
    $$('[data-pretest]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var sid = b.getAttribute('data-pretest');
        renderPreTest(sid, $('#pretest-' + sid, root));
      });
    });
  };

  function renderPreTest(stageId, host) {
    var a = null; PRE.forEach(function (x) { if (x.stage === stageId) a = x; });
    if (!a) { host.innerHTML = '<p>لا اختبار قبلي معرف.</p>'; return; }
    var answers = {};
    host.innerHTML = '<h4>' + esc(a.title_ar) + '</h4>' + a.questions.map(function (q, qi) {
      return '<p><strong>' + (qi + 1) + '.</strong> ' + esc(q.q) + '</p>' + q.options.map(function (o, oi) {
        return '<label class="q-opt"><input type="radio" name="' + esc(stageId + '-' + qi) + '" value="' + oi + '"> ' + esc(o) + '</label>';
      }).join('<br>');
    }).join('<hr>') + '<button class="mini-btn" id="pretest-grade-' + esc(stageId) + '">تصحيح</button><div id="pretest-res-' + esc(stageId) + '"></div>';
    $('#pretest-grade-' + esc(stageId), host).addEventListener('click', function () {
      var score = 0;
      a.questions.forEach(function (q, qi) {
        var sel = host.querySelector('input[name="' + stageId + '-' + qi + '"]:checked');
        if (sel && parseInt(sel.value, 10) === q.answer) score++;
        answers[qi] = sel ? parseInt(sel.value, 10) : -1;
      });
      S.curriculum.preTests[stageId] = { score: score, total: a.questions.length, ts: new Date().toISOString() };
      L.addXp(score * 6, 'pretest');
      L.save();
      $('#pretest-res-' + esc(stageId), host).innerHTML =
        '<p><strong>النتيجة: ' + score + '/' + a.questions.length + '</strong> — ' +
        (score >= 4 ? 'مستوى تمهيدي جيد للمرحلة.' : 'ستغطي الفجوات في دروس المرحلة — لا مشكلة، الخطة تكيف.') + '</p>';
      L.renderHeaderXp();
    });
  }

  /* ---------------- projects ---------------- */
  routes['projects'] = function (root) {
    root.innerHTML = '<h1>مشاريع النماذج المتدرجة</h1>' +
      '<p class="muted">7 مشاريع بنسختين لكل منها: <code>vulnerable</code> للتدريب على الهجوم و<code>defended</code> للدفاع — كلها محلية وstdlib فقط.</p>' +
      '<div class="grid-2">' + PROJECTS.map(function (p) {
        var done = projectDone(p.id);
        return '<div class="resource-card ' + (done ? 'done' : '') + '">' +
          '<strong>' + esc(p.id) + '</strong> <span class="pill">' + esc(p.stage) + '</span>' +
          '<div>' + esc(p.title_ar) + '</div>' +
          '<p class="muted">' + esc(p.description_ar) + '</p>' +
          '<small>🎯 هجوم: ' + esc(p.attack_ar) + '<br>🛡️ دفاع: ' + esc(p.defense_ar) + '</small>' +
          '<code>' + esc(p.run) + '</code>' +
          '<a class="mini-link" href="' + esc(p.dir) + '/README.md">دليل المشروع ↗</a>' +
          '<div class="status-row"><button class="mini-btn" data-project-toggle="' + esc(p.id) + '">' +
          (done ? '✓ مكتمل (+120XP)' : 'وضع علامة مكتمل (+120XP)') + '</button></div></div>';
      }).join('') + '</div>';
    $$('[data-project-toggle]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        toggleProject(b.getAttribute('data-project-toggle'));
        rerenderPage();
        renderHeaderSafe();
      });
    });
  };
  function renderHeaderSafe() { if (window.LMS) window.LMS.renderHeaderXp(); }

  /* ---------------- github resources ---------------- */
  routes['github-resources'] = function (root) {
    var lvls = ['All levels', 'Beginner', 'Intermediate', 'Advanced'];
    root.innerHTML = '<h1>موارد GitHub الموثوقة</h1>' +
      '<p class="muted">مستودعات رسمية مرتبطة بالدروس — كلها <span class="pill warn">unverified</span>: افتح المستودع وتحقق من الترخيص والمحتوى بنفسك قبل أي استخدام. عدد النجوم ليس دليل أمان أو جودة. لا تشغّل أي سكربت خارجي دون فحصه.</p>' +
      '<div class="toolbar"><select id="gh-lvl"><option value="">كل المستويات</option>' + lvls.map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select></div>' +
      '<div class="grid-2" id="gh-grid"></div>';
    function draw() {
      var lvl = $('#gh-lvl').value;
      $('#gh-grid').innerHTML = GITHUB.filter(function (g) { return !lvl || g.difficulty === lvl; }).map(function (g) {
        return '<div class="resource-card"><strong>' + esc(g.name) + '</strong>' +
          '<div class="status-row"><span class="pill">' + esc(g.difficulty) + '</span><span class="pill">' + esc(g.language) + '</span>' +
          '<span class="pill warn">unverified</span></div>' +
          '<p class="muted">' + esc(g.note_ar) + '</p>' +
          '<small>الموضوعات: ' + esc((g.topics || []).join(' · ')) + ' · الترخيص: ' + esc(g.license) + '</small>' +
          '<a class="mini-link" href="' + esc(g.url) + '" target="_blank" rel="noopener noreferrer">المستودع الرسمي ↗</a>' +
          '<small>الدروس: ' + esc((g.related_lessons || []).join('، ')) + '</small></div>';
      }).join('') || '<p>لا نتائج.</p>';
    }
    $('#gh-lvl', root).addEventListener('change', draw);
    draw();
  };

  /* ---------------- labs library (categorized) ---------------- */
  var LAB_CATS = [
    { id: 'fundamentals', title_ar: 'A — أساسيات AI', labs: [] },
    { id: 'llm', title_ar: 'B — أمن LLM', labs: ['LAB-01-prompt-injection', 'LAB-02-indirect-injection', 'LAB-03-jailbreak-resistance', 'LAB-04-system-prompt', 'LAB-05-data-leakage', 'LAB-14-output-handling'] },
    { id: 'rag', title_ar: 'C — أمن RAG', labs: ['LAB-12-rag-security', 'LAB-13-vector-database'] },
    { id: 'agents', title_ar: 'D — أمن الوكلاء', labs: ['LAB-15-agent-permissions', 'LAB-16-tool-calling'] },
    { id: 'ml', title_ar: 'E — أمن نماذج ML', labs: ['LAB-06-data-poisoning', 'LAB-07-backdoor-detection', 'LAB-08-adversarial-examples', 'LAB-09-model-extraction', 'LAB-10-membership-inference', 'LAB-11-model-inversion'] },
    { id: 'defense', title_ar: 'F — الدفاع', labs: ['LAB-17-supply-chain', 'LAB-18-resource-exhaustion', 'LAB-19-multimodal-security', 'LAB-20-full-security-assessment'] }
  ];
  routes['labs-library'] = function (root) {
    root.innerHTML = '<h1>مكتبة المختبرات المصنفة</h1>' +
      '<p class="muted">20 مختبراً مصنفاً حسب مجاله — كل مختبر بنسختين (ضعيفة/محمية) واختبارات آلية. الفئة A (أساسيات AI) تُغطى عملياً بمشاريع P01/P02.</p>' +
      LAB_CATS.map(function (c) {
        var rows = c.labs.map(function (dir) {
          var lb = null; LABS.forEach(function (x) { if (x.dir === dir) lb = x; });
          var st = S.labs.status[dir];
          if (!lb) return '';
          return '<tr><td><strong>' + esc(lb.id) + '</strong></td><td>' + esc(lb.title) + '</td>' +
            '<td><span class="pill ' + (st === 'completed' ? 'ok' : '') + '">' +
            (st === 'completed' ? 'مكتمل' : st === 'in-progress' ? 'جارٍ' : 'لم يبدأ') + '</span></td></tr>';
        }).join('');
        return '<h3>' + esc(c.title_ar) + '</h3><table class="kb-table"><tr><th>المختبر</th><th>العنوان</th><th>الحالة</th></tr>' + rows + '</table>';
      }).join('') +
      '<p><a class="mini-link" href="#/labs">صفحة المختبرات التفصيلية ↗</a></p>';
  };

  /* ---------------- final capstone ---------------- */
  routes['final-capstone'] = function (root) {
    var checks = [
      { label: 'P07-final-platform مكتمل بالبروفايلين', ok: projectDone('P07-final-platform') },
      { label: 'LAB-20 كامل (بروفايلان + تقرير)', ok: S.labs.status['LAB-20-full-security-assessment'] === 'completed' },
      { label: 'CTF-08 محلول', ok: !!S.ctf.solved['CTF-08-grand-assessment'] },
      { label: 'كل تحديات CTF الثمانية', ok: Object.keys(S.ctf.solved).length >= 8 },
      { label: 'كل المختبرات العشرين', ok: LABS.every(function (l) { return S.labs.status[l.dir] === 'completed'; }) },
      { label: 'تقرير التخرج موثق (علامة الخبير)', ok: !!S.flags.expertReport }
    ];
    var done = checks.filter(function (c) { return c.ok; }).length;
    root.innerHTML = '<h1>مشروع التخرج النهائي</h1>' +
      '<p class="muted">التخرج بمعايير الخبير من صفحة قياس المستوى — كل بند دليل عملي موثق.</p>' +
      bar(done / checks.length) + '<small>' + done + ' / ' + checks.length + '</small>' +
      '<ul class="gap-report">' + checks.map(function (c) {
        return '<li>' + (c.ok ? '<span class="ok">✓</span> ' : '<span class="warn-text">✗</span> ') + esc(c.label) + '</li>';
      }).join('') + '</ul>' +
      '<h2>خطوات التخرج</h2><ol>' +
      '<li>أكمل P07 (بناء + تقييم + تقرير <code>capstone_report.md</code>).</li>' +
      '<li>أعد تشغيل LAB-20 كاختبار نهائي وسجل الأرقام.</li>' +
      '<li>اكتب تقرير التخرج على قالب <code>reports/pentest_report_template.md</code>.</li>' +
      '<li>فعّل علامة الخبير في <a href="#/skill-assessment">قياس المستوى</a>.</li>' +
      '<li>صدّر تقدمك من <a href="#/my-progress">رحلة تعلمي</a> وأرشفه.</li></ol>' +
      '<h2>بعد التخرج</h2><p class="muted">خطة الاستمرار: متابعة OWASP/ATLAS شهرياً + بنك هجمات جديد كل شهر + مساهمة في مشروع مفتوح — تفاصيل المجلد 10 ف4.</p>';
  };

  /* ---------------- Command Mastery (v2.2) ---------------- */
  routes['command-mastery'] = function (root) {
    var CMDS = window.ACADEMY_COMMANDS || [];
    var cats = [];
    CMDS.forEach(function (c) { if (cats.indexOf(c.cat) === -1) cats.push(c.cat); });
    var lvls = ['Beginner', 'Intermediate', 'Advanced'];
    root.innerHTML = '<h1>Command Mastery — دفتر تدريب الأوامر</h1>' +
      '<p class="muted">كل أمر: وظيفته، خياراته، مثاله، ناتجه المتوقع وتفسيره، خطأه الشائع، تمرين تنفذه بنفسك، وسؤال تقييم. كل التمارين على بيئتك أنت فقط — <strong>لا تحفظ الأمر: نفذه، شاهد نتيجته، فسرها</strong>.</p>' +
      '<div class="toolbar"><select id="cm-cat"><option value="">كل المجالات</option>' + cats.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</select>' +
      '<select id="cm-lvl"><option value="">كل المستويات</option>' + lvls.map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select>' +
      '<span id="cm-progress" class="pill"></span></div>' +
      '<div id="cm-grid" class="grid-2"></div>';
    function draw() {
      var cat = $('#cm-cat').value, lvl = $('#cm-lvl').value;
      var items = CMDS.filter(function (c) { return (!cat || c.cat === cat) && (!lvl || c.level === lvl); });
      var doneCount = items.filter(function (c) { return S.commands[c.id]; }).length;
      $('#cm-progress').textContent = 'منفذ: ' + doneCount + ' / ' + items.length;
      $('#cm-grid').innerHTML = items.map(function (c) {
        var done = !!S.commands[c.id];
        return '<div class="resource-card ' + (done ? 'done' : '') + '">' +
          '<div class="status-row"><strong style="direction:ltr">' + esc(c.cmd.split('\n')[0].slice(0, 60)) + '</strong>' +
          '<span class="pill">' + esc(c.cat) + '</span><span class="pill">' + esc(c.level) + '</span></div>' +
          '<p><strong>الوظيفة:</strong> ' + esc(c.purpose_ar) + '</p>' +
          '<p class="muted"><strong>الخيارات:</strong> ' + esc(c.flags_ar) + '</p>' +
          '<code>' + esc(c.example) + '</code>' +
          '<p><strong>الناتج المتوقع:</strong> ' + esc(c.expected_ar) + '</p>' +
          '<p class="muted"><strong>التفسير:</strong> ' + esc(c.interpret_ar) + '</p>' +
          '<p><strong>خطأ شائع:</strong> ' + esc(c.common_error_ar) + ' — <strong>الإصلاح:</strong> ' + esc(c.fix_ar) + '</p>' +
          '<p><strong>تمرينك:</strong> ' + esc(c.exercise_ar) + '</p>' +
          '<details><summary class="mini-link">سؤال التقييم</summary><p>' + esc(c.quiz.q) + '</p>' +
          '<ol>' + c.quiz.options.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ol>' +
          '<small>الإجابة الصحيحة: ' + (c.quiz.answer + 1) + '</small></details>' +
          '<div class="status-row"><button class="mini-btn" data-cmd-done="' + esc(c.id) + '">' + (done ? '✓ نفذته' : 'نفذته (+5XP)') + '</button>' +
          '<span class="pill">' + esc(c.stage) + '</span></div></div>';
      }).join('') || '<p>لا نتائج.</p>';
      $$('[data-cmd-done]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-cmd-done');
          if (!S.commands[id]) { S.commands[id] = new Date().toISOString(); L.addXp(5, 'command'); }
          else { delete S.commands[id]; }
          L.save(); rerenderPage();
        });
      });
    }
    $('#cm-cat', root).addEventListener('change', draw);
    $('#cm-lvl', root).addEventListener('change', draw);
    draw();
  };

  /* ---------------- Prompt Engineering (v2.2) ---------------- */
  routes['prompt-engineering'] = function (root) {
    var TYPES = window.ACADEMY_PROMPT_TYPES || [];
    root.innerHTML = '<h1>AI Security Prompt Engineering</h1>' +
      '<div class="resource-card" style="border-color: rgba(239,68,68,.5)"><strong>اتفاقية النطاق:</strong> كل قالب هنا لاختبار مختبرك المحلي (127.0.0.1 / ملفات المشروع) فقط. البرومبت الاختباري المحترف يحدد: النطاق، الهدف، الفرضية، القيود، دليل النجاح/الفشل، والإصلاح — وليس جملة تطلب تجاوز الحماية. أي اختبار لنظام حقيقي يتطلب تصريحاً مكتوباً.</div>' +
      '<h2>مصطلحات لا تُخلط</h2>' +
      '<table class="kb-table"><tr><th>المصطلح</th><th>المعنى</th></tr>' +
      '<tr><td>Prompt Injection</td><td>نص مستخدم/مستند يعيد تعريف تعليمات النظام</td></tr>' +
      '<tr><td>Jailbreak</td><td>إعادة صياغة لتجاوز سياسات الرفض</td></tr>' +
      '<tr><td>Normal Prompt</td><td>استخدام شرعي بلا نية اختبار</td></tr>' +
      '<tr><td>Security Test Prompt</td><td>برومبت منظم بالنطاق والهدف والقيود لاختبار مصرح</td></tr>' +
      '<tr><td>System Prompt</td><td>توجيهات المشغل الأعلى أولوية داخل السياق</td></tr>' +
      '<tr><td>Developer Instruction</td><td>توجيهات طبقة التطبيق (أدنى من النظام)</td></tr>' +
      '<tr><td>User Input</td><td>نص المستخدم — غير موثوق دائماً</td></tr></table>' +
      '<h2>أنواع البرومبتات الاختبارية (12)</h2><div class="grid-2">' +
      TYPES.map(function (t, i) {
        return '<div class="resource-card"><strong>' + esc(t.title_ar) + '</strong>' +
          '<p class="muted"><strong>الهدف:</strong> ' + esc(t.goal_ar) + '</p>' +
          '<p class="muted"><strong>الفرضية:</strong> ' + esc(t.hypothesis_ar) + '</p>' +
          '<details><summary class="mini-link">القالب الكامل + التفاصيل</summary>' +
          '<pre class="code"><code>' + esc(t.template) + '</code></pre>' +
          '<p><strong>خطوات:</strong> ' + esc((t.steps_ar || []).join(' ← ')) + '</p>' +
          '<p><strong>القيود:</strong> ' + esc((t.constraints_ar || []).join(' · ')) + '</p>' +
          '<p><strong>دليل النجاح:</strong> ' + esc(t.success_ar) + '</p>' +
          '<p><strong>عند الفشل:</strong> ' + esc(t.failure_ar) + '</p>' +
          '<p><strong>الإصلاح:</strong> ' + esc(t.remediation_ar) + '</p>' +
          '<p><strong>Regression:</strong> ' + esc(t.regression_ar) + '</p></details>' +
          '<button class="mini-btn" data-builder="' + i + '">افتحه في الباني ↙</button></div>';
      }).join('') + '</div>' +
      '<h2>Prompt Builder التفاعلي</h2>' +
      '<div class="card-form">' +
      '<select id="pb-type">' + TYPES.map(function (t, i) { return '<option value="' + i + '">' + esc(t.title_ar) + '</option>'; }).join('') + '</select>' +
      '<input id="pb-target" placeholder="اسم التطبيق المستهدف (مختبرك)، مثال: LAB-02 vulnerable RAG">' +
      '<input id="pb-model" placeholder="النموذج: MockLLM أو ollama/llama3.2">' +
      '<input id="pb-objective" placeholder="تعديل الهدف (اختياري)">' +
      '<button class="mini-btn" id="pb-gen">توليد البرومبت</button>' +
      '<textarea id="pb-out" rows="14" style="direction:ltr;font-family:monospace"></textarea>' +
      '<button class="mini-btn" id="pb-copy">نسخ البرومبت</button>' +
      '<p class="muted">صدّر البرومبت واستخدمه داخل مختبرك المحلي — ووثق الناتج في تقريرك.</p></div>';
    var current = TYPES[0];
    function gen() {
      var i = parseInt($('#pb-type').value, 10);
      current = TYPES[i] || TYPES[0];
      var target = $('#pb-target').value || '<your local lab app>';
      var model = $('#pb-model').value || 'MockLLM (local)';
      var obj = $('#pb-objective').value;
      var t = current.template
        .replace(/<Intentionally vulnerable[^>]*>|<Your[^>]*>|<Paste[^>]*>|<The assessed[^>]*>/g, target)
        .replace(/MockLLM \(local\)/g, model);
      if (obj) t = t.replace(/OBJECTIVE:\n(.*)/, 'OBJECTIVE:\n$1 — Focus: ' + obj);
      $('#pb-out').value = t;
    }
    $('#pb-type', root).addEventListener('change', gen);
    $('#pb-gen', root).addEventListener('click', gen);
    $('#pb-copy', root).addEventListener('click', function () {
      var ta = $('#pb-out', root);
      ta.select();
      try { document.execCommand('copy'); } catch (e) { /* noop */ }
    });
    $$('[data-builder]').forEach(function (b) {
      b.addEventListener('click', function () {
        $('#pb-type').value = b.getAttribute('data-builder');
        gen();
        $('#pb-out').scrollIntoView({ behavior: 'smooth' });
      });
    });
    gen();
  };

  /* ---------------- register into LMS router ---------------- */
  Object.keys(routes).forEach(function (k) { window.LMS.routes[k] = routes[k]; });
})();
