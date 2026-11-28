/* ============================================================
   AI SECURITY ACADEMY — book.js (v2.3)
   In-site Book Reader: the full encyclopedia text rendered
   inside the website shell (no external text files needed).
   Routes: #/book (volumes grid) + #/read/<volume>/<file>
   Registered onto window.LMS.routes; dynamic read/ routes
   are dispatched by app.js via window.BookReader.render.
   ============================================================ */
(function () {
  'use strict';

  var BOOK = window.BOOK || {};
  var PREFERRED = ["front-matter",
    "volume-01-ai-history", "volume-02-math-ml-fundamentals",
    "volume-03-model-architecture", "volume-04-ai-security-foundations",
    "volume-05-adversarial-ml", "volume-06-llm-security",
    "volume-07-ai-red-team", "volume-08-ai-blue-team",
    "volume-09-build-your-model", "volume-10-projects-references",
    "appendices"];
  /* v2.3.1: volumes keep their order; guide collections follow */
  var ORDER = PREFERRED.filter(function (k) { return !!BOOK[k]; })
    .concat(Object.keys(BOOK).filter(function (k) { return PREFERRED.indexOf(k) === -1; }).sort());

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function $$ (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }

  function flat() {
    var out = [];
    ORDER.forEach(function (vid) {
      (BOOK[vid].files || []).forEach(function (f) {
        out.push({ vol: vid, file: f.file, title: f.title, volTitle: BOOK[vid].title });
      });
    });
    return out;
  }

  function findIndex(vol, file) {
    var all = flat();
    for (var i = 0; i < all.length; i++) {
      if (all[i].vol === vol && all[i].file === file) return i;
    }
    return -1;
  }

  function getFont() {
    try { return localStorage.getItem('academy-bookfont') || 'md'; } catch (e) { return 'md'; }
  }
  function setFont(v) {
    try { localStorage.setItem('academy-bookfont', v); } catch (e) { /* noop */ }
  }
  function fontClass() { return 'book-font-' + getFont(); }

  /* ---------------- #/book : volumes grid ---------------- */
  var routes = {};
  routes['book'] = function (root) {
    var volumes = ORDER.filter(function (k) { return !BOOK[k].collection; });
    var guides = ORDER.filter(function (k) { return !!BOOK[k].collection; });
    var totalFiles = ORDER.reduce(function (a, k) { return a + (BOOK[k].files || []).length; }, 0);
    var html = '<h1>الكتاب الكامل — اقرأه من هنا</h1>' +
      '<p class="muted">كل نصوص المشروع داخل الموقع: الموسوعة + أدلة المختبرات وCTF والمشاريع والقوالب والخطط التشغيلية — ' +
      totalFiles + ' ملفاً في ' + ORDER.length + ' قسماً.</p>';
    html += '<h2>أقسام الموسوعة</h2><div class="grid-2">';
    volumes.forEach(function (vid) {
      var v = BOOK[vid];
      html += '<div class="resource-card"><strong>' + esc(v.title) + '</strong>' +
        '<small>' + (v.files || []).length + ' ملفاً</small>' +
        '<ul class="book-toc">' + (v.files || []).map(function (f) {
          return '<li><a href="#/read/' + vid + '/' + esc(f.file) + '">' + esc(f.title) + '</a></li>';
        }).join('') + '</ul></div>';
    });
    html += '</div>';
    if (guides.length) {
      html += '<h2>الأدلة والمراجع التنفيذية</h2><div class="grid-2">';
      guides.forEach(function (vid) {
        var v = BOOK[vid];
        html += '<div class="resource-card"><strong>📁 ' + esc(v.title) + '</strong>' +
          '<small>' + (v.files || []).length + ' ملفاً</small>' +
          '<ul class="book-toc">' + (v.files || []).map(function (f) {
            return '<li><a href="#/read/' + vid + '/' + esc(f.file) + '">' + esc(f.title) + '</a></li>';
          }).join('') + '</ul></div>';
      });
      html += '</div><p class="muted">ملاحظة: تقارير المشاريع والمختبرات المولّدة تُحدَّث عند إعادة التشغيل، ومفتاح حلول CTF مستثنى من الموقع عمداً (جرّب أولاً!).</p>';
    }
    root.innerHTML = html;
  };

  /* ---------------- #/read/<vol>/<file> ---------------- */
  function renderRead(id, root) {
    var parts = id.split('/'); // read/<vol>/<file>
    var vol = parts[1], file = parts.slice(2).join('/');
    var v = BOOK[vol];
    if (!v) { root.innerHTML = '<h1>غير موجود</h1>'; return; }
    var entry = null;
    (v.files || []).forEach(function (f) {
      if (f.file === file) entry = f;
    });
    if (!entry) {
      /* tolerant suffix match: collection files carry their full repo path
         (e.g. labs/LAB-01.../README.md) so both URL forms resolve */
      (v.files || []).forEach(function (f) {
        if (!entry && f.file.endsWith('/' + file)) entry = f;
      });
    }
    if (!entry) { root.innerHTML = '<h1>الملف غير موجود في ' + esc(vol) + '</h1>'; return; }
    file = entry.file; /* normalize to the stored full path (nav + source link) */

    var all = flat();
    var idx = findIndex(vol, file);
    var prev = idx > 0 ? all[idx - 1] : null;
    var next = idx < all.length - 1 ? all[idx + 1] : null;

    var srcBase = v.dir ? v.dir + '/' : ''; /* collections carry full repo paths */
    var prev = idx > 0 ? all[idx - 1] : null;
    var next = idx < all.length - 1 ? all[idx + 1] : null;

    root.innerHTML =
      '<div class="book-topbar">' +
      '<a class="mini-link" href="#/book">📚 فهرس الكتاب</a>' +
      '<span class="pill">' + esc(v.title) + '</span>' +
      '<span class="book-controls">خط: ' +
      '<button class="mini-btn" data-bookfont="sm">أ-</button>' +
      '<button class="mini-btn" data-bookfont="md">أ</button>' +
      '<button class="mini-btn" data-bookfont="lg">أ+</button></span>' +
      '</div>' +
      '<details class="book-tocbox"><summary>في هذا الملف — المحتويات</summary><ul class="book-toc" id="book-toc-list"></ul></details>' +
      '<article class="book-reader ' + fontClass() + '">' + entry.html + '</article>' +
      '<div class="book-nav">' +
      (prev ? '<a class="mini-btn" href="#/read/' + prev.vol + '/' + esc(prev.file) + '">→ السابق: ' + esc(prev.title.slice(0, 40)) + '</a>' : '<span></span>') +
      (next ? '<a class="mini-btn" href="#/read/' + next.vol + '/' + esc(next.file) + '">التالي: ' + esc(next.title.slice(0, 40)) + ' ←</a>' : '<span></span>') +
      '</div>' +
      '<p class="muted">المصدر الأصلي: <a class="mini-link" href="../' + esc(srcBase + file) + '">' + esc(srcBase + file) + '</a></p>';

    $$('[data-bookfont]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        setFont(b.getAttribute('data-bookfont'));
        var art = root.querySelector('.book-reader');
        art.className = 'book-reader ' + fontClass();
      });
    });
    /* v2.3.1: in-file outline from h2 headings (better organized reading) */
    var tocList = root.querySelector('#book-toc-list');
    if (tocList) {
      var h2s = root.querySelectorAll('.book-reader h2');
      var items = '';
      h2s.forEach(function (h, hi) {
        var slug = 'sec-' + hi;
        h.id = slug;
        items += '<li><a href="#' + slug + '">' + esc(h.textContent) + '</a></li>';
      });
      tocList.innerHTML = items || '<li>—</li>';
    }
    if (window.mermaid && window.mermaid.init) {
      try { window.mermaid.init(undefined, root.querySelectorAll('.mermaid')); } catch (e) { /* raw text fallback */ }
    }
  }

  window.BookReader = {
    render: function (id, contentEl) {
      renderRead(id, contentEl);
    }
  };

  Object.keys(routes).forEach(function (k) { window.LMS.routes[k] = routes[k]; });
})();
