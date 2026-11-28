/* ============================================================
   AI SECURITY ACADEMY — app.js
   Vanilla JS, no dependencies. Hash router + search + quizzes.
   ============================================================ */
(function () {
  'use strict';

  var PAGES = window.ACADEMY_PAGES || [];
  var LABS = window.ACADEMY_LABS || [];
  var GLOSSARY = window.ACADEMY_GLOSSARY || [];
  var QUIZZES = window.ACADEMY_QUIZZES || [];

  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function stripHtml(html) {
    var d = document.createElement('div');
    d.innerHTML = html;
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }

  /* ---------------- theme ---------------- */
  var THEME_KEY = 'academy-theme';
  var themeBtn = $('#theme-toggle');

  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    if (themeBtn) themeBtn.textContent = (t === 'light') ? '☀' : '🌙';
    try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* file:// private mode */ }
  }

  (function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) { saved = null; }
    setTheme(saved === 'light' ? 'light' : 'dark');
  })();

  /* ---------------- v2.3 sidebar collapse ---------------- */
  var SIDEBAR_KEY = 'academy-sidebar';
  var sbCollapseBtn = $('#sidebar-collapse');

  function applySidebarCollapsed(collapsed) {
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    if (sbCollapseBtn) sbCollapseBtn.textContent = collapsed ? '⇤' : '⇥';
  }

  (function initSidebar() {
    var pref = null;
    try { pref = localStorage.getItem(SIDEBAR_KEY); } catch (e) { pref = null; }
    if (pref === 'collapsed') applySidebarCollapsed(true);
    else if (pref === 'open') applySidebarCollapsed(false);
    else applySidebarCollapsed(window.innerWidth < 1100); // small windows: hidden by default
  })();

  if (sbCollapseBtn) {
    sbCollapseBtn.addEventListener('click', function () {
      var collapsed = !document.body.classList.contains('sidebar-collapsed');
      applySidebarCollapsed(collapsed);
      try { localStorage.setItem(SIDEBAR_KEY, collapsed ? 'collapsed' : 'open'); } catch (e) { /* noop */ }
    });
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      setTheme(cur === 'light' ? 'dark' : 'light');
    });
  }

  /* ---------------- sidebar nav ---------------- */
  var V2_ROUTES = [
    { id: 'daily-study', title: '★ خطة اليوم' },
    { id: 'roadmap', title: '🗺️ خريطة الأيام (49 يوماً)' },
    { id: 'pentest-platforms', title: '🎯 منصات الاختراق (50)' },
    { id: 'thm-rooms', title: '🚪 غرف TryHackMe' },
    { id: 'guide', title: '🧭 دليل المشروع الكامل' },
    { id: 'book', title: '📚 الكتاب الكامل' },
    { id: 'professional-paths', title: 'مسارات الاحتراف (10 مراحل)' },
    { id: 'command-mastery', title: 'Command Mastery' },
    { id: 'prompt-engineering', title: 'هندسة برومبتات الاختبار' },
    { id: 'command-mastery', title: 'Command Mastery' },
    { id: 'prompt-engineering', title: 'هندسة برومبتات الاختبار' },
    { id: 'learning-paths', title: 'مسارات التعلم (سريعة)' },
    { id: 'video-library', title: 'مركز الفيديو' },
    { id: 'vulnerabilities', title: 'قاعدة الثغرات' },
    { id: 'challenges', title: 'CTF Hub' },
    { id: 'external-platforms', title: 'المنصات الخارجية' },
    { id: 'projects', title: 'المشاريع المتدرجة' },
    { id: 'labs-library', title: 'مكتبة المختبرات' },
    { id: 'github-resources', title: 'موارد GitHub' },
    { id: 'final-capstone', title: 'مشروع التخرج' },
    { id: 'my-progress', title: 'رحلة تعلمي' },
    { id: 'study-calendar', title: 'تقويم الدراسة' },
    { id: 'knowledge-review', title: 'المراجعة الذكية' },
    { id: 'skill-assessment', title: 'قياس مستواي' }
  ];
  function buildNav() {
    var nav = $('#nav');
    if (!nav) return;
    var cats = [];
    PAGES.forEach(function (p) { if (cats.indexOf(p.category) === -1) cats.push(p.category); });
    var html = '';
    cats.forEach(function (cat) {
      html += '<div class="nav-group"><div class="nav-cat">' + escapeHtml(cat) + '</div>';
      PAGES.forEach(function (p) {
        if (p.category !== cat) return;
        html += '<a class="nav-link" href="#/' + p.id + '" data-page="' + p.id + '">' + escapeHtml(p.title) + '</a>';
      });
      html += '</div>';
    });
    html += '<div class="nav-group"><div class="nav-cat">منصة التعلم v2</div>';
    V2_ROUTES.forEach(function (r) {
      html += '<a class="nav-link nav-v2" href="#/' + r.id + '" data-page="' + r.id + '">' + escapeHtml(r.title) + '</a>';
    });
    html += '</div>';
    nav.innerHTML = html;
  }

  function setActive(id) {
    $$('#nav .nav-link').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-page') === id);
    });
  }

  var sidebar = $('#sidebar');
  function closeSidebar() { if (sidebar) sidebar.classList.remove('open'); }
  var menuBtn = $('#menu-toggle');
  if (menuBtn) menuBtn.addEventListener('click', function () { sidebar.classList.toggle('open'); });

  /* ---------------- syntax highlighting ---------------- */
  var PY_KW = ['def', 'class', 'import', 'from', 'as', 'return', 'if', 'elif', 'else', 'for',
    'while', 'in', 'not', 'and', 'or', 'is', 'None', 'True', 'False', 'with', 'try', 'except',
    'finally', 'lambda', 'yield', 'pass', 'break', 'continue', 'global', 'nonlocal', 'assert',
    'raise', 'async', 'await', 'print', 'range', 'len', 'open', 'int', 'str', 'float', 'bool',
    'list', 'dict', 'set', 'tuple', 'self'];
  var SH_KW = ['echo', 'cd', 'python', 'python3', 'pip', 'pip3', 'git', 'curl', 'wget', 'export',
    'source', 'sudo', 'apt', 'ls', 'cat', 'grep', 'sed', 'awk', 'head', 'tail', 'mkdir', 'rm',
    'cp', 'mv', 'chmod', 'chown', 'docker', 'node', 'npm', 'if', 'then', 'else', 'elif', 'fi',
    'for', 'do', 'done', 'while', 'case', 'esac', 'function', 'read', 'set', 'local', 'exit', 'return'];

  function highlightSrc(src, lang) {
    var escd = escapeHtml(src);
    var kw = (lang === 'bash') ? SH_KW : PY_KW;
    var re = new RegExp(
      '(#[^\\n]*)' +
      '|("[^"\\n]*"|\'[^\'\\n]*\')' +
      '|\\b(' + kw.join('|') + ')\\b' +
      '|\\b(\\d+(?:\\.\\d+)?)\\b', 'g');
    return escd.replace(re, function (m, com, str, kw2, num) {
      if (com !== undefined) return '<span class="tok-com">' + com + '</span>';
      if (str !== undefined) return '<span class="tok-str">' + str + '</span>';
      if (kw2 !== undefined) return '<span class="tok-kw">' + kw2 + '</span>';
      return '<span class="tok-num">' + num + '</span>';
    });
  }

  /* ---------------- copy to clipboard ---------------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
    return Promise.resolve();
  }

  /* ---------------- content enhancement ---------------- */
  function enhance(root) {
    $$('pre.code', root).forEach(function (pre) {
      if (pre.getAttribute('data-done') === '1') return;
      pre.setAttribute('data-done', '1');
      var code = pre.querySelector('code');
      if (!code) return;
      var lang = pre.getAttribute('data-lang') || 'python';
      code.innerHTML = highlightSrc(code.textContent, lang);

      var btn = document.createElement('button');
      btn.className = 'copy-btn';
      btn.type = 'button';
      btn.textContent = 'نسخ';
      btn.addEventListener('click', function () {
        copyText(code.textContent).then(function () {
          btn.classList.add('done');
          btn.textContent = 'تم النسخ';
          setTimeout(function () {
            btn.classList.remove('done');
            btn.textContent = 'نسخ';
          }, 1600);
        });
      });
      pre.appendChild(btn);
    });
  }

  /* ---------------- labs renderer ---------------- */
  function renderLabs(root) {
    var host = $('#labs-table', root);
    if (!host) return;
    var rows = LABS.map(function (lb) {
      return '<tr>' +
        '<td><span class="badge id">' + escapeHtml(lb.id) + '</span></td>' +
        '<td>' + escapeHtml(lb.title) + '</td>' +
        '<td><span class="badge topic">' + escapeHtml(lb.topic) + '</span></td>' +
        '<td>' + escapeHtml(lb.defense) + '</td>' +
        '<td><code class="run-cmd">' + escapeHtml(lb.run) + '</code></td>' +
        '</tr>';
    }).join('');
    host.innerHTML =
      '<div class="table-wrap"><table class="labs-table">' +
      '<thead><tr><th>المعرف</th><th>العنوان</th><th>المجال</th><th>الدفاع المقابل</th><th>أمر التشغيل</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>' +
      '<p class="muted">عدد المختبرات: ' + LABS.length + '. التفاصيل الكاملة لكل مختبر موجودة في مجلد <code>labs/</code> بجانب الكتاب.</p>';
  }

  /* ---------------- glossary renderer ---------------- */
  var pendingGlossFilter = '';

  function renderGlossary(root) {
    var host = $('#glossary-list', root);
    if (!host) return;
    var input = $('#glossary-filter', root);

    function draw(f) {
      var q = (f || '').trim().toLowerCase();
      var items = GLOSSARY.filter(function (g) {
        if (!q) return true;
        return (g.en + ' ' + g.ar + ' ' + g.def).toLowerCase().indexOf(q) !== -1;
      });
      host.innerHTML = items.length
        ? items.map(function (g) {
            return '<div class="gloss-item">' +
              '<div class="gloss-head"><span class="gloss-en" dir="ltr">' + escapeHtml(g.en) + '</span>' +
              '<span class="gloss-ar">' + escapeHtml(g.ar) + '</span></div>' +
              '<p>' + escapeHtml(g.def) + '</p></div>';
          }).join('')
        : '<p class="muted">لا توجد نتائج مطابقة. جرّب مصطلحاً آخر بالعربية أو الإنجليزية.</p>';
    }

    if (input) {
      if (pendingGlossFilter) {
        input.value = pendingGlossFilter;
        pendingGlossFilter = '';
      }
      input.addEventListener('input', function () { draw(input.value); });
      draw(input.value);
    } else {
      draw('');
    }
  }

  /* ---------------- quiz engine ---------------- */
  function renderQuizzes(root) {
    var host = $('#quiz-root', root);
    if (!host) return;
    var html = '<div class="callout note"><div class="callout-title">كيف تختبر نفسك</div>' +
      '<p>اختر إجابة لكل سؤال ثم اضغط «تصحيح الاختبار». ستحصل على نتيجتك مع شرح لكل إجابة — اقرأ الشرح حتى للأسئلة الصحيحة، فالشرح جزء من الدرس.</p></div>';
    QUIZZES.forEach(function (qz, qi) {
      html += '<section class="quiz-card" id="quiz-' + qi + '">' +
        '<h3>' + escapeHtml(qz.title) + '</h3>' +
        '<p class="muted">عدد الأسئلة: ' + qz.questions.length + '</p>';
      qz.questions.forEach(function (q, i) {
        html += '<div class="quiz-q" data-i="' + i + '">' +
          '<p class="q-text"><span class="q-num">' + (i + 1) + '.</span> ' + escapeHtml(q.q) + '</p>' +
          '<div class="q-opts">';
        q.options.forEach(function (opt, oi) {
          html += '<label class="q-opt"><input type="radio" name="q-' + qi + '-' + i + '" value="' + oi + '" />' +
            '<span>' + escapeHtml(opt) + '</span></label>';
        });
        html += '</div><div class="q-feedback hidden"></div></div>';
      });
      html += '<div class="quiz-actions">' +
        '<button class="btn grade-btn" type="button" data-qi="' + qi + '">تصحيح الاختبار</button>' +
        '<span class="quiz-score" id="score-' + qi + '"></span></div>' +
        '</section>';
    });
    host.innerHTML = html;
    $$('.grade-btn', host).forEach(function (btn) {
      btn.addEventListener('click', function () { gradeQuiz(parseInt(btn.getAttribute('data-qi'), 10)); });
    });
  }

  function gradeQuiz(qi) {
    var qz = QUIZZES[qi];
    if (!qz) return;
    var card = $('#quiz-' + qi);
    if (!card) return;
    var score = 0;
    qz.questions.forEach(function (q, i) {
      var wrap = card.querySelector('.quiz-q[data-i="' + i + '"]');
      if (!wrap) return;
      var fb = wrap.querySelector('.q-feedback');
      var sel = wrap.querySelector('input:checked');
      var chosen = sel ? parseInt(sel.value, 10) : -1;
      var ok = chosen === q.answerIndex;
      if (ok) score++;
      $$('label.q-opt', wrap).forEach(function (lb, oi) {
        lb.classList.remove('correct', 'wrong');
        if (oi === q.answerIndex) lb.classList.add('correct');
        else if (oi === chosen) lb.classList.add('wrong');
      });
      var verdict = ok
        ? '<span class="tag ok">إجابة صحيحة</span> '
        : (chosen === -1 ? '<span class="tag no">لم تجب</span> ' : '<span class="tag bad">إجابة خاطئة</span> ');
      fb.innerHTML = verdict + '<span class="explain">' + escapeHtml(q.explain) + '</span>';
      fb.classList.remove('hidden');
    });
    var scoreEl = $('#score-' + qi);
    if (scoreEl) {
      var total = qz.questions.length;
      scoreEl.textContent = 'النتيجة: ' + score + ' / ' + total +
        (score === total ? ' — ممتاز!' : (score >= total - 1 ? ' — جيد جداً' : ' — راجع الدرس وإعد المحاولة'));
    }
  }

  /* ---------------- live search ---------------- */
  var searchInput = $('#search-input');
  var searchResults = $('#search-results');
  var searchIndex = [];

  function buildSearchIndex() {
    searchIndex = [];
    PAGES.forEach(function (p) {
      searchIndex.push({
        type: 'page', ref: p.id,
        title: p.title, sub: p.category,
        text: (p.title + ' ' + stripHtml(p.html)).toLowerCase()
      });
    });
    GLOSSARY.forEach(function (g) {
      searchIndex.push({
        type: 'gloss', ref: null,
        title: g.ar, sub: g.en,
        text: (g.en + ' ' + g.ar + ' ' + g.def).toLowerCase()
      });
    });
    var VULNS = (window.ACADEMY_VULNS && window.ACADEMY_VULNS.vulnerabilities) || [];
    VULNS.forEach(function (v) {
      searchIndex.push({
        type: 'vuln', ref: v.id,
        title: v.name_ar, sub: v.name_en,
        text: (v.name_ar + ' ' + v.name_en + ' ' + v.category + ' ' + v.description_ar).toLowerCase()
      });
    });
  }

  function doSearch(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    var terms = q.split(/\s+/);
    var hits = [];
    for (var i = 0; i < searchIndex.length && hits.length < 12; i++) {
      var it = searchIndex[i];
      var all = true;
      for (var t = 0; t < terms.length; t++) {
        if (it.text.indexOf(terms[t]) === -1) { all = false; break; }
      }
      if (all) hits.push(it);
    }
    return hits;
  }

  function closeSearch() {
    if (searchResults) searchResults.classList.add('hidden');
  }

  function runSearch() {
    if (!searchInput || !searchResults) return;
    var q = searchInput.value;
    var hits = doSearch(q);
    if (!hits.length) { closeSearch(); return; }
    var first = q.trim().toLowerCase().split(/\s+/)[0];
    var html = hits.map(function (it) {
      var idx = it.text.indexOf(first);
      var snip = '';
      if (idx > -1 && it.text) snip = it.text.slice(Math.max(0, idx - 40), idx + 90).trim();
      var href = it.type === 'page' ? ('#/' + it.ref)
        : (it.type === 'vuln' ? ('#/vulnerabilities?id=' + encodeURIComponent(it.ref)) : '#/glossary');
      var badge = it.type === 'page' ? 'درس' : (it.type === 'vuln' ? 'ثغرة' : 'مصطلح');
      return '<a class="search-item" href="' + href + '" data-gloss="' +
        (it.type === 'gloss' ? escapeHtml(it.sub) : '') + '">' +
        '<span class="si-badge">' + badge + '</span>' +
        '<span class="si-body"><strong>' + escapeHtml(it.title) + '</strong>' +
        '<small>' + escapeHtml(it.sub || '') + '</small>' +
        (snip ? '<em>… ' + escapeHtml(snip) + ' …</em>' : '') + '</span></a>';
    }).join('');
    searchResults.innerHTML = html;
    searchResults.classList.remove('hidden');
    $$('a.search-item', searchResults).forEach(function (a) {
      a.addEventListener('click', function (ev) {
        var g = a.getAttribute('data-gloss');
        if (g) pendingGlossFilter = g;
        closeSearch();
        if (searchInput) searchInput.value = '';
        /* if hash does not change (same page), re-render manually */
        if (location.hash === a.getAttribute('href')) { ev.preventDefault(); render(); }
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', runSearch);
    searchInput.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { closeSearch(); searchInput.blur(); }
    });
  }
  document.addEventListener('click', function (ev) {
    if (searchResults && !searchResults.contains(ev.target) && ev.target !== searchInput) closeSearch();
  });

  /* ---------------- router ---------------- */
  var content = $('#content');

  function routeId() {
    var h = location.hash.replace(/^#\/?/, '');
    return (h || 'home').split('?')[0];
  }

  function render() {
    if (!content) return;
    var id = routeId();

    /* v2.3: in-site book reader for dynamic #/read/<volume>/<file> routes */
    if (id.indexOf('read/') === 0 && window.BookReader) {
      window.BookReader.render(id, content);
      document.title = 'الكتاب — أكاديمية أمن الذكاء الاصطناعي';
      setActive('');
      enhance(content);
      window.scrollTo(0, 0);
      closeSidebar();
      closeSearch();
      return;
    }

    /* v2 platform routes (LMS) take priority when they claim the id */
    if (window.LMS && window.LMS.routes[id]) {
      window.LMS.renderRoute(id, content);
      document.title = (V2_ROUTES.filter(function (r) { return r.id === id; })[0] || { title: id }).title +
        ' — أكاديمية أمن الذكاء الاصطناعي';
      setActive(id);
      enhance(content);
      window.scrollTo(0, 0);
      closeSidebar();
      closeSearch();
      return;
    }

    var page = null;
    for (var i = 0; i < PAGES.length; i++) {
      if (PAGES[i].id === id) { page = PAGES[i]; break; }
    }
    if (!page) page = PAGES[0];
    if (!page) { content.innerHTML = '<h1>لا يوجد محتوى</h1>'; return; }

    content.innerHTML = page.html;
    document.title = page.title + ' — أكاديمية أمن الذكاء الاصطناعي';
    setActive(page.id);
    enhance(content);

    if (page.id === 'labs') renderLabs(content);
    if (page.id === 'glossary') renderGlossary(content);
    if (page.id === 'quizzes') renderQuizzes(content);

    window.scrollTo(0, 0);
    closeSidebar();
    closeSearch();
  }

  window.addEventListener('hashchange', render);

  /* ---------------- progress bar + back to top ---------------- */
  var progressBar = $('#progress-bar');
  var backTop = $('#back-to-top');

  window.addEventListener('scroll', function () {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    if (progressBar) progressBar.style.width = pct + '%';
    if (backTop) backTop.classList.toggle('hidden', h.scrollTop < 400);
  }, { passive: true });

  if (backTop) {
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------- init ---------------- */
  buildNav();
  buildSearchIndex();
  render();
})();
