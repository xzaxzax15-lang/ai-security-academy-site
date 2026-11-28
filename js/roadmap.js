/* ============================================================
   AI SECURITY ACADEMY — roadmap.js (v2.4)
   Routes: #/roadmap (Day-by-Day Roadmap, 49 days, everything
   linked) + #/guide (full project guide: languages, structure,
   run commands, start path, missing/external needs).
   Registered onto window.LMS.routes.
   ============================================================ */
(function () {
  'use strict';

  var PLAN = window.DAY_PLAN || { days: [] };
  var GUIDE = window.ACADEMY_GUIDE || {};
  var PAGES = window.ACADEMY_PAGES || [];
  var VIDEOS = window.ACADEMY_VIDEOS || [];
  var LABS = window.ACADEMY_LABS || [];

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function bar(pct) {
    return '<div class="bar"><div class="bar-fill" style="width:' + Math.round(Math.max(0, Math.min(1, pct)) * 100) + '%"></div></div>';
  }

  var L = window.LMS;
  if (!L) return;
  var S = L.state();
  if (!S.curriculum) S.curriculum = { lessons: {}, preTests: {} };
  if (!S.commands) S.commands = {};

  function lessonDone(id) { return !!(S.curriculum.lessons[id] && S.curriculum.lessons[id].completed); }
  function labDone(dir) { return S.labs.status[dir] === 'completed'; }
  function projectDone(pid) { return !!(S.curriculum.lessons['project:' + pid] && S.curriculum.lessons['project:' + pid].completed); }

  function videosForLesson(lessonId) {
    return VIDEOS.filter(function (v) {
      return (v.related_lessons || []).indexOf(lessonId) !== -1;
    });
  }
  function labLink(dir) {
    var lb = null;
    LABS.forEach(function (x) { if (x.dir === dir) lb = x; });
    return lb;
  }

  function dayDone(d) {
    if (d.type === 'lesson') return lessonDone(d.lesson);
    // gate day: all criteria of its stage met — approximate with project/ctf/quiz presence
    var st = PLAN.days.filter(function (x) { return x.stage === d.stage; });
    var ok = true;
    (d.projects || []).forEach(function (p) { if (!projectDone(p.id)) ok = false; });
    return ok && !lessonDone('__pending__') && ok;
  }

  /* ---------------- #/roadmap ---------------- */
  routes_roadmap();

  function routes_roadmap() {
    window.LMS.routes['roadmap'] = function (root) {
      var html = '<h1>🗺️ خريطة الأيام — من اليوم 1 إلى الاحتراف</h1>' +
        '<p class="muted"><strong>' + PLAN.meta.total_days + ' يوماً</strong> مرتبة من المنهج: كل يوم يربط ما تقرأه، وفيديوهاتك، مختبرك، تحديك، اختبارك، ومشروعك — اضغط أي يوم وكل الروابط أمامك. لا تضيع في المسارات: اتبع الأيام بالترتيب.</p>' +
        '<div class="toolbar"><button class="mini-btn" id="rm-jump">▶ انتقل لأول يوم غير مكتمل</button>' +
        '<a class="mini-btn" href="#/guide">🧭 دليل المشروع الكامل</a>' +
        '<a class="mini-btn" href="docs-html/index.html" target="_blank" rel="noopener">📚 كل الملفات كصفحات HTML ↗</a></div>';

      var byStage = {};
      PLAN.days.forEach(function (d) { (byStage[d.stage] = byStage[d.stage] || []).push(d); });

      Object.keys(byStage).forEach(function (sid) {
        var days = byStage[sid];
        var doneCount = days.filter(dayDone).length;
        html += '<h2>' + esc(days[0].stage_title) + ' <small>(' + doneCount + '/' + days.length + ')</small></h2>' + bar(doneCount / days.length);
        html += '<div class="day-list">';
        days.forEach(function (d) {
          var done = dayDone(d);
          var dayLabel = 'اليوم ' + d.day;
          html += '<div class="day-card ' + (done ? 'done' : '') + (d.type === 'gate' ? ' gate' : '') + '">' +
            '<div class="status-row"><span class="day-badge">' + dayLabel + '</span>' +
            (d.type === 'gate' ? '<span class="pill map-exact">🚪 بوابة المرحلة</span>' : '<span class="pill">' + esc(d.stage_short || '') + '</span>') +
            (done ? '<span class="pill ok">✓ مكتمل</span>' : '') + '</div>' +
            '<strong>' + esc(d.title) + '</strong>' +
            '<small>~' + (d.minutes_est || 60) + ' دقيقة</small>';
          if (d.type === 'lesson') {
            html += '<div class="day-links">';
            var vids = videosForLesson(d.lesson);
            (d.reads || []).forEach(function (r) {
              if (r.url_html) html += '<a class="mini-link" href="' + esc(r.url_html) + '">📖 ' + esc(r.label) + '</a> ';
              else if (r.url.indexOf('#/') === 0) html += '<a class="mini-link" href="' + esc(r.url) + '">📖 ' + esc(r.label) + '</a> ';
              else if (r.url.indexOf('http') === 0) html += '<a class="mini-link" href="' + esc(r.url) + '" target="_blank" rel="noopener">🌐 ' + esc(r.label) + ' ↗</a> ';
            });
            vids.forEach(function (v) {
              html += '<a class="mini-link" href="' + esc(v.url) + '" target="_blank" rel="noopener">🎬 ' + (v.language === 'ar' ? 'عربي' : 'EN') + ' ↗</a> ';
            });
            html += '</div>';
            if (d.lab && d.lab.dir) {
              var lb = labLink(d.lab.dir);
              html += '<div class="status-row"><code>' + esc('python ' + (lb ? d.lab.dir + '/app/vulnerable.py' : d.lab.dir + '/app/main.py')) + '</code>' +
                '<a class="mini-link" href="' + esc(d.lab.docs_html) + '">دليل المختبر (HTML) ↗</a>' +
                '<a class="mini-link" href="#/labs">صفحة المختبرات</a></div>';
            }
            if (d.ctf) html += '<p>🚩 تحدي: <a class="mini-link" href="#/challenges">' + esc(d.ctf) + '</a></p>';
            if (d.quiz) html += '<p>📝 اختبار: <a class="mini-link" href="#/quizzes">' + esc(d.quiz) + '</a></p>';
          } else {
            /* gate day */
            html += '<ul class="gap-report">';
            (d.projects || []).forEach(function (p) {
              html += '<li>' + (projectDone(p.id) ? '✓' : '✗') + ' تسليم مشروع <a class="mini-link" href="' + esc(p.docs_html) + '">' + esc(p.id) + ' (دليل HTML) ↗</a> — <a class="mini-link" href="#/projects">صفحة المشاريع</a></li>';
            });
            (d.labs || []).forEach(function (dir) {
              html += '<li>' + (labDone(dir) ? '✓' : '✗') + ' مختبر ' + esc(dir) + '</li>';
            });
            (d.commands || []).forEach(function (cid) {
              html += '<li>' + (S.commands[cid] ? '✓' : '✗') + ' أمر <a class="mini-link" href="#/command-mastery">' + esc(cid) + '</a></li>';
            });
            if (d.quiz) html += '<li>' + (quizDone(d.quiz) ? '✓' : '✗') + ' اختبار <a class="mini-link" href="#/quizzes">' + esc(d.quiz) + '</a></li>';
            html += '</ul>';
          }
          html += '</div>';
        });
        html += '</div>';
      });

      html += '<h2>ما تحتاجه من خارج المشروع</h2><ul class="gap-report">' +
        (GUIDE.missing || []).map(function (m) {
          return '<li><strong>' + esc(m.title) + '</strong> — <span class="pill">' + esc(m.status) + '</span>' +
            (m.link ? ' <a class="mini-link" href="' + esc(m.link) + '" target="_blank" rel="noopener">الرابط الرسمي ↗</a>' : '') +
            '<br><small>' + esc(m.why_ar) + '</small></li>';
        }).join('') + '</ul>';

      root.innerHTML = html;
      var jump = $('#rm-jump', root);
      if (jump) jump.addEventListener('click', function () {
        var first = $$('.day-card:not(.done)')[0];
        if (first) first.scrollIntoView({ behavior: 'smooth' });
        else alert('كل الأيام مكتملة! 🎓');
      });
    };

    function quizDone(ref) {
      var r = S.quizzes.results[ref] || S.quizzes.results['pre:' + ref];
      return !!r && (r.score / r.total) >= 0.7;
    }
    function videosForLesson(lessonId) {
      return VIDEOS.filter(function (v) {
        return (v.related_lessons || []).indexOf(lessonId) !== -1;
      });
    }
  }

  /* ---------------- #/guide ---------------- */
  window.LMS.routes['guide'] = function (root) {
    var g = GUIDE;
    var html = '<h1>🧭 دليل المشروع الكامل</h1>' +
      '<div class="resource-card"><p>' + esc(g.what_ar) + '</p></div>';

    html += '<h2>🚦 من وين أبدأ؟ (وبعده إلى وين؟)</h2><ol class="gap-report">' +
      (g.start_path_ar || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>';

    html += '<h2>💻 اللغات التي بُني بها المشروع</h2><table class="kb-table"><tr><th>اللغة</th><th>الحجم</th><th>أين</th><th>لماذا</th></tr>' +
      (g.languages || []).map(function (l) {
        return '<tr><td><strong>' + esc(l.lang) + '</strong></td><td>' + esc(l.pct) + '</td><td style="direction:ltr">' + esc(l.where) + '</td><td>' + esc(l.why_ar) + '</td></tr>';
      }).join('') + '</table>';

    html += '<h2>📁 بنية المجلدات (ووظيفة كل مجلد)</h2><table class="kb-table"><tr><th>المجلد</th><th>ما بداخله ولماذا</th></tr>' +
      (g.structure || []).map(function (s) {
        return '<tr><td style="direction:ltr"><strong>' + esc(s.folder) + '</strong>' + (s.start ? ' <span class="pill ok">ابدأ من هنا</span>' : '') + '</td><td>' + esc(s.desc) + '</td></tr>';
      }).join('') + '</table>';

    html += '<h2>▶ طرق التشغيل — Windows</h2><table class="kb-table"><tr><th>ماذا</th><th>الأمر</th></tr>' +
      (g.run_windows || []).map(function (r) {
        return '<tr><td>' + esc(r.what) + '</td><td style="direction:ltr"><code>' + esc(r.cmd) + '</code></td></tr>';
      }).join('') + '</table>';
    html += '<h2>▶ طرق التشغيل — Kali Linux</h2><table class="kb-table"><tr><th>ماذا</th><th>الأمر</th></tr>' +
      (g.run_kali || []).map(function (r) {
        return '<tr><td>' + esc(r.what) + '</td><td style="direction:ltr"><code>' + esc(r.cmd) + '</code></td></tr>';
      }).join('') + '</table>';

    html += '<h2>📚 كل ملفات المشروع كصفحات HTML</h2>' +
      '<p>كل ملفات المشروع (الموسوعة + أدلة المختبرات وCTF والمشاريع + القوالب + دليل المشروع) تحولت إلى صفحات HTML مرتبة: ' +
      '<a class="mini-link" href="docs-html/index.html" target="_blank">فتح فهرس الـ HTML الكامل ↗</a> (203 صفحة).</p>';

    html += '<h2>🧩 ما الناقص وما يحتاج رابطاً خارجياً</h2><ul class="gap-report">' +
      (g.missing || []).map(function (m) {
        return '<li><strong>' + esc(m.title) + '</strong> — <span class="pill warn">' + esc(m.status) + '</span>' +
          (m.link ? ' <a class="mini-link" href="' + esc(m.link) + '" target="_blank" rel="noopener">الرابط الرسمي ↗</a>' : '') +
          '<br><small>' + esc(m.why_ar) + '</small></li>';
      }).join('') + '</ul>' +
      '<p class="muted">' + esc(g.day_plan_note_ar) + '</p>';

    root.innerHTML = html;
  };
})();
