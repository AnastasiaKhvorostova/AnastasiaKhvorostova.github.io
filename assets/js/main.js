/* ==========================================================================
   Портфолио · общий скрипт
   ========================================================================== */

/* ---------- Ссылка на Telegram: меняется здесь, на всех страницах сразу ---------- */
var LINKS = {
  telegram: "https://t.me/prksbls"
};

(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Ссылки из LINKS ---------- */
  document.querySelectorAll("[data-link]").forEach(function (el) {
    var url = LINKS[el.getAttribute("data-link")];
    if (!url) { el.hidden = true; return; }
    el.setAttribute("href", url);
    if (/^https?:/.test(url)) { el.setAttribute("target", "_blank"); el.setAttribute("rel", "noopener"); }
  });
  // разделитель рядом со скрытой ссылкой тоже прячем
  document.querySelectorAll(".contacts").forEach(function (box) {
    var visible = box.querySelectorAll(".contact:not([hidden])").length;
    if (!visible) box.hidden = true;
  });

  /* ---------- Порядковые задержки для групп ---------- */
  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    var i = 0;
    Array.prototype.forEach.call(group.children, function (child) {
      if (child.hasAttribute("data-reveal")) child.style.setProperty("--i", i++);
    });
  });

  /* ---------- Появление страницы ---------- */
  function loaded() { document.body.classList.add("is-loaded"); }
  if (document.fonts && document.fonts.ready) {
    var done = false;
    document.fonts.ready.then(function () { if (!done) { done = true; requestAnimationFrame(loaded); } });
    setTimeout(function () { if (!done) { done = true; loaded(); } }, 900);
  } else {
    requestAnimationFrame(loaded);
  }

  /* ---------- Появление при прокрутке ---------- */
  var targets = document.querySelectorAll("[data-reveal], .draw[data-on-scroll]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -40px 0px", threshold: 0.08 });
    targets.forEach(function (el) { io.observe(el); });

    // у самого низа страницы показываем всё, что осталось
    var revealRest = function () {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        document.querySelectorAll("[data-reveal]:not(.is-in), .draw[data-on-scroll]:not(.is-in)").forEach(function (el) {
          el.classList.add("is-in");
          io.unobserve(el);
        });
      }
    };
    window.addEventListener("scroll", revealRest, { passive: true });
    window.addEventListener("load", revealRest);
  }

  /* ---------- Плавный переход к якорю с учётом курсора фокуса ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href").slice(1);
      var target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", "#" + id);
    });
  });

  root.classList.add("js-ready");
})();
