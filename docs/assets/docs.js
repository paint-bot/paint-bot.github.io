/* PAINT reproduction guide: navigation, table of contents, copy buttons and theme toggle. */

(function () {
  "use strict";

  var NAV = [
    {
      caption: "Getting Started",
      items: [
        { href: "index.html", title: "Overview" },
        { href: "installation.html", title: "Installation" },
      ],
    },
    {
      caption: "Reproducing PAINT",
      items: [
        { href: "locomotion.html", title: "Low-Level Locomotion Policy" },
        { href: "environment.html", title: "Transport Environment" },
        { href: "training.html", title: "Teacher-Student Training" },
        { href: "deployment.html", title: "Evaluation & Deployment" },
      ],
    },
  ];

  var THEME_KEY = "paint-docs-theme";

  // Apply the stored theme before first paint (this script is loaded in <head>).
  function storedTheme() {
    try {
      return window.localStorage.getItem(THEME_KEY);
    } catch (e) {
      return null;
    }
  }
  var initialTheme = storedTheme();
  if (initialTheme === "light" || initialTheme === "dark") {
    document.documentElement.setAttribute("data-theme", initialTheme);
  }

  function currentTheme() {
    var attr = document.documentElement.getAttribute("data-theme");
    if (attr) return attr;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function toggleTheme() {
    var next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch (e) {
      /* storage unavailable: the choice lasts for this page only */
    }
  }

  function currentPage() {
    var path = window.location.pathname;
    var last = path.substring(path.lastIndexOf("/") + 1);
    return last === "" ? "index.html" : last;
  }

  function slugify(text) {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  }

  var ICONS = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    theme: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/></svg>',
    list: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
  };

  function buildTopbar(el) {
    el.innerHTML =
      '<button class="icon-btn menu-btn" type="button" aria-label="Toggle navigation">' + ICONS.menu + "</button>" +
      '<a class="brand" href="index.html">PAINT <span>Reproduction Guide</span></a>' +
      '<div class="spacer"></div>' +
      '<nav class="toplinks" aria-label="Project links">' +
      '<a href="../">Project Page</a>' +
      '<a class="hide-sm" href="https://ieeexplore.ieee.org/document/11675843/" target="_blank" rel="noopener noreferrer">Paper</a>' +
      '<a class="hide-sm" href="https://arxiv.org/abs/2604.12852" target="_blank" rel="noopener noreferrer">arXiv</a>' +
      '<button class="icon-btn theme-btn" type="button" aria-label="Toggle light or dark theme">' + ICONS.theme + "</button>" +
      "</nav>";
    el.querySelector(".menu-btn").addEventListener("click", function () {
      document.body.classList.toggle("nav-open");
    });
    el.querySelector(".theme-btn").addEventListener("click", toggleTheme);
  }

  function buildSidebar(el, page) {
    var html = "";
    NAV.forEach(function (group) {
      html += '<p class="caption">' + group.caption + "</p><ul>";
      group.items.forEach(function (item) {
        var cls = item.href === page ? ' class="active" aria-current="page"' : "";
        html += '<li><a href="' + item.href + '"' + cls + ">" + item.title + "</a></li>";
      });
      html += "</ul>";
    });
    html +=
      '<div class="side-foot">PAINT &middot; IEEE RA-L 2026<br>' +
      '<a href="../">&larr; Back to project page</a></div>';
    el.innerHTML = html;
  }

  function buildPager(el, page) {
    var flat = [];
    NAV.forEach(function (g) {
      flat = flat.concat(g.items);
    });
    var idx = -1;
    flat.forEach(function (item, i) {
      if (item.href === page) idx = i;
    });
    if (idx < 0) return;
    var html = "";
    if (idx > 0) {
      html += '<a class="prev" href="' + flat[idx - 1].href + '"><small>&larr; Previous</small>' + flat[idx - 1].title + "</a>";
    }
    if (idx < flat.length - 1) {
      html += '<a class="next" href="' + flat[idx + 1].href + '"><small>Next &rarr;</small>' + flat[idx + 1].title + "</a>";
    }
    el.innerHTML = html;
  }

  function buildToc(el, article) {
    var heads = article.querySelectorAll("h2, h3");
    if (!heads.length) {
      el.style.display = "none";
      return;
    }
    var html = '<p class="toc-title">' + ICONS.list + "On this page</p><ul>";
    var open = false;
    heads.forEach(function (h) {
      if (!h.id) h.id = slugify(h.textContent);
      var label = h.getAttribute("data-toc") || h.textContent;
      var link = '<a href="#' + h.id + '" data-target="' + h.id + '">' + label + "</a>";
      if (h.tagName === "H2") {
        if (open) html += "</ul></li>";
        html += "<li>" + link + "<ul>";
        open = true;
      } else {
        html += "<li>" + link + "</li>";
      }
    });
    if (open) html += "</ul></li>";
    html += "</ul>";
    el.innerHTML = html;

    // header permalinks (added after the TOC reads the heading text)
    heads.forEach(function (h) {
      var a = document.createElement("a");
      a.className = "headerlink";
      a.href = "#" + h.id;
      a.setAttribute("aria-label", "Link to this section");
      a.textContent = "#";
      h.appendChild(a);
    });

    if (!("IntersectionObserver" in window)) return;
    var links = el.querySelectorAll("a[data-target]");
    var visible = {};
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          visible[e.target.id] = e.isIntersecting;
        });
        var active = null;
        for (var i = 0; i < heads.length; i++) {
          if (visible[heads[i].id]) {
            active = heads[i].id;
            break;
          }
        }
        if (!active) return;
        links.forEach(function (l) {
          l.classList.toggle("active", l.getAttribute("data-target") === active);
        });
      },
      { rootMargin: "-56px 0px -65% 0px" }
    );
    heads.forEach(function (h) {
      observer.observe(h);
    });
  }

  function addCopyButtons(article) {
    article.querySelectorAll("pre > code").forEach(function (code) {
      var pre = code.parentNode;
      var wrap = document.createElement("div");
      wrap.className = "codeblock";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copy-btn";
      btn.textContent = "Copy";
      btn.addEventListener("click", function () {
        var done = function () {
          btn.textContent = "Copied";
          btn.classList.add("done");
          setTimeout(function () {
            btn.textContent = "Copy";
            btn.classList.remove("done");
          }, 1500);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code.innerText).then(done, function () {});
        }
      });
      wrap.appendChild(btn);
    });
  }

  function wrapTables(article) {
    article.querySelectorAll("table").forEach(function (t) {
      if (t.parentNode.classList.contains("table-wrap")) return;
      var w = document.createElement("div");
      w.className = "table-wrap";
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var page = currentPage();
    var article = document.querySelector(".doc");

    var topbar = document.getElementById("topbar");
    if (topbar) buildTopbar(topbar);
    var sidebar = document.getElementById("sidebar");
    if (sidebar) buildSidebar(sidebar, page);
    var pager = document.getElementById("pager");
    if (pager) buildPager(pager, page);

    var scrim = document.createElement("div");
    scrim.className = "scrim";
    scrim.addEventListener("click", function () {
      document.body.classList.remove("nav-open");
    });
    document.body.appendChild(scrim);

    if (!article) return;
    var toc = document.getElementById("toc");
    if (toc) buildToc(toc, article);
    wrapTables(article);
    if (window.hljs) {
      article.querySelectorAll("pre code").forEach(function (block) {
        window.hljs.highlightElement(block);
      });
    }
    addCopyButtons(article);
  });
})();
