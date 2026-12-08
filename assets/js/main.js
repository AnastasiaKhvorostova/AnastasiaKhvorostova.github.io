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

  /* ---------- Увеличение скриншотов по нажатию (планшет и телефон) ---------- */
  var zoomMq = window.matchMedia ? window.matchMedia("(max-width: 1023px)") : { matches: false };
  var zoom = null;

  function closeZoom(fromHistory) {
    if (!zoom) return;
    var z = zoom;
    zoom = null;
    root.classList.remove("zoom-lock");
    document.removeEventListener("keydown", onZoomKey);
    z.box.classList.remove("is-open");
    setTimeout(function () { z.box.remove(); }, 200);
    if (z.opener) z.opener.focus({ preventScroll: true });
    if (!fromHistory && history.state && history.state.zoom) history.back();
  }

  function onZoomKey(e) { if (e.key === "Escape") closeZoom(); }

  function openZoom(img) {
    var box = document.createElement("div");
    box.className = "zoom";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Увеличенная картинка");
    box.innerHTML =
      '<button class="zoom__close" type="button" aria-label="Закрыть">' +
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '</button>' +
      '<div class="zoom__scroll"><img class="zoom__img" alt=""></div>' +
      '<p class="zoom__hint">Нажмите на картинку, чтобы увеличить</p>';

    var scroller = box.querySelector(".zoom__scroll");
    var big = box.querySelector(".zoom__img");
    var hint = box.querySelector(".zoom__hint");
    big.src = img.currentSrc || img.src;
    big.alt = img.alt || "";

    big.addEventListener("click", function (e) {
      e.stopPropagation();
      var r = big.getBoundingClientRect();
      var fx = (e.clientX - r.left) / r.width;
      var fy = (e.clientY - r.top) / r.height;
      var isBig = box.classList.toggle("is-big");
      if (isBig) {
        // картинки на сайте в 2x: натуральная ширина / 2 – это «100 %»
        var w = Math.max((big.naturalWidth || 1280) / 2, scroller.clientWidth * 1.8);
        big.style.width = Math.round(w) + "px";
        hint.textContent = "Нажмите ещё раз, чтобы уменьшить";
        scroller.scrollLeft = fx * big.offsetWidth - scroller.clientWidth / 2;
        scroller.scrollTop = fy * big.offsetHeight - scroller.clientHeight / 2;
      } else {
        big.style.width = "";
        hint.textContent = "Нажмите на картинку, чтобы увеличить";
      }
    });
    scroller.addEventListener("click", function () { closeZoom(); });
    box.querySelector(".zoom__close").addEventListener("click", function () { closeZoom(); });

    document.body.appendChild(box);
    root.classList.add("zoom-lock");
    document.addEventListener("keydown", onZoomKey);
    zoom = { box: box, opener: img };
    history.pushState({ zoom: true }, "");
    requestAnimationFrame(function () { box.classList.add("is-open"); });
    box.querySelector(".zoom__close").focus({ preventScroll: true });
  }

  // кнопка «Назад» в телефоне закрывает картинку, а не уводит со страницы
  window.addEventListener("popstate", function () { closeZoom(true); });

  document.querySelectorAll("img.shot, .cover__image img").forEach(function (img) {
    img.addEventListener("click", function () { if (zoomMq.matches) openZoom(img); });
  });

  root.classList.add("js-ready");
})();
