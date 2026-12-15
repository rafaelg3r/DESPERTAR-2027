/* =========================================================
   DESPERTAR 2027 — interações
   Tudo aqui é aprimoramento progressivo: sem JavaScript a
   página continua completa, legível e com os botões ativos.
   ========================================================= */
(function () {
  "use strict";

  var config = window.DESPERTAR_CONFIG || {};
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
                     !root.classList.contains("force-motion");

  /* ---------- Checkout ---------- */
  function setupCheckout() {
    var url = (config.checkoutUrl || "").trim();
    if (!url) return; // sem link: os botões rolam até #oferta
    document.querySelectorAll("[data-checkout]").forEach(function (el) {
      el.setAttribute("href", url);
      if (config.checkoutNewTab) {
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener");
      }
    });
  }

  /* ---------- Links do rodapé ---------- */
  function setupFooterLinks() {
    var links = config.footerLinks || {};
    document.querySelectorAll("[data-footer-link]").forEach(function (li) {
      var href = (links[li.getAttribute("data-footer-link")] || "").trim();
      // sem link configurado, o item continua visível apontando para "#"
      if (href) li.querySelector("a").setAttribute("href", href);
    });
    var year = document.querySelector("[data-year]");
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ---------- Cabeçalho ---------- */
  function setupHeader() {
    var header = document.querySelector("[data-header]");
    if (!header) return;
    var update = function () { header.classList.toggle("is-scrolled", window.scrollY > 24); };
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  /* ---------- Entrada do hero ---------- */
  function setupHero() {
    var hero = document.querySelector(".hero");
    if (!hero) return;
    var word = hero.querySelector(".hero__word");
    if (word && !reduceMotion) {
      var text = word.textContent.trim();
      word.textContent = "";
      word.setAttribute("aria-hidden", "true");
      Array.prototype.forEach.call(text, function (ch, i) {
        var s = document.createElement("span");
        s.className = "char";
        s.style.setProperty("--i", i);
        s.textContent = ch;
        word.appendChild(s);
      });
    }
    var start = function () {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { hero.classList.add("is-ready"); });
      });
    };
    if (document.fonts && document.fonts.ready) {
      // espera as fontes (no máximo 700ms) para a entrada não "pular"
      var done = false;
      var go = function () { if (!done) { done = true; start(); } };
      document.fonts.ready.then(go);
      setTimeout(go, 700);
    } else {
      start();
    }
  }

  /* ---------- Divide textos em palavras / letras ---------- */
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function makeUnit(text) {
    var outer = document.createElement("span");
    var inner = document.createElement("span");
    outer.className = "sw";
    inner.className = "sw__i";
    inner.textContent = text;
    outer.appendChild(inner);
    return outer;
  }

  function splitText(el, mode) {
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            if (mode === "chars") {
              var word = document.createElement("span");
              word.className = "sw-word";
              Array.prototype.forEach.call(part, function (ch) { word.appendChild(makeUnit(ch)); });
              frag.appendChild(word);
            } else if (mode === "read") {
              var w = document.createElement("span");
              w.className = "rw";
              w.textContent = part;
              frag.appendChild(w);
            } else {
              frag.appendChild(makeUnit(part));
            }
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== "BR" && !n.classList.contains("visually-hidden")) {
          walk(n);
        }
      });
    })(el);
    el.querySelectorAll(".sw__i").forEach(function (u, i) { u.style.setProperty("--wi", i); });
  }

  function setupSplit() {
    if (reduceMotion) return;
    document.querySelectorAll("[data-anim]").forEach(function (el) {
      splitText(el, el.getAttribute("data-anim"));
    });
    document.querySelectorAll("[data-read]").forEach(function (el) { splitText(el, "read"); });
  }

  /* ---------- Revelação progressiva ---------- */
  function setupReveal() {
    var items = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    // pequeno escalonamento entre irmãos que entram juntos
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; });
      batch.forEach(function (entry, i) {
        entry.target.style.setProperty("--d", Math.min(i * 0.09, 0.45) + "s");
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Scroll: linha da jornada, parallax e barra fixa ---------- */
  function setupScrollEffects() {
    var path = document.querySelector("[data-path]");
    var weeks = path ? path.querySelectorAll("[data-week]") : [];
    var none = [];
    var parallax = reduceMotion ? none : document.querySelectorAll("[data-parallax]");
    var floats = reduceMotion ? none : document.querySelectorAll("[data-float]");
    var spins = reduceMotion ? none : document.querySelectorAll("[data-spin]");
    var bands = reduceMotion ? none : document.querySelectorAll("[data-band-speed]");
    var reads = reduceMotion ? none : Array.prototype.map.call(document.querySelectorAll("[data-read]"), function (el) {
      return { el: el, words: el.querySelectorAll(".rw"), lit: -1 };
    });
    var sticky = document.querySelector("[data-sticky-cta]");
    var heroCta = document.querySelector("[data-hero-cta]");
    var offer = document.getElementById("oferta");
    var ticking = false;

    function update() {
      ticking = false;
      var vh = window.innerHeight;

      // linha dourada que se desenha conforme a leitura avança
      if (path) {
        var r = path.getBoundingClientRect();
        var focus = vh * 0.62;
        var p = (focus - r.top) / r.height;
        p = Math.max(0, Math.min(1, p));
        path.style.setProperty("--p", p.toFixed(4));
        weeks.forEach(function (w) {
          var node = w.querySelector(".week__node");
          if (!node) return;
          var nr = node.getBoundingClientRect();
          w.classList.toggle("is-lit", nr.top + nr.height / 2 < focus);
        });
      }

      // fotos: a imagem desliza dentro da moldura (parallax interno)
      parallax.forEach(function (img) {
        var box = img.parentElement.getBoundingClientRect();
        if (box.bottom < -200 || box.top > vh + 200) return;
        var factor = parseFloat(img.getAttribute("data-parallax")) || 0.06;
        var limit = box.height * 0.07;
        var offset = clamp((box.top + box.height / 2 - vh / 2) * -factor, -limit, limit);
        img.style.translate = "0 " + offset.toFixed(1) + "px";
      });

      // camadas flutuantes: cada uma em uma velocidade, criando profundidade
      floats.forEach(function (el) {
        var box = el.getBoundingClientRect();
        if (box.bottom < -200 || box.top > vh + 200) return;
        var factor = parseFloat(el.getAttribute("data-float")) || 0.08;
        var offset = clamp((box.top + box.height / 2 - vh / 2) * factor, -90, 90);
        el.style.translate = "0 " + offset.toFixed(1) + "px";
      });

      // selo do presente gira suavemente com a rolagem
      spins.forEach(function (el) {
        var box = el.getBoundingClientRect();
        if (box.bottom < -200 || box.top > vh + 200) return;
        var factor = parseFloat(el.getAttribute("data-spin")) || 0.1;
        el.style.rotate = ((box.top - vh / 2) * factor).toFixed(1) + "deg";
      });

      // faixa tipográfica: as linhas correm em direções opostas
      bands.forEach(function (row) {
        var box = row.parentElement.getBoundingClientRect();
        if (box.bottom < -200 || box.top > vh + 200) return;
        var speed = parseFloat(row.getAttribute("data-band-speed")) || 0.3;
        row.style.transform = "translate3d(" + ((vh - box.top) * speed).toFixed(1) + "px,0,0)";
      });

      // leitura progressiva: as palavras acendem conforme a leitura avança
      reads.forEach(function (item) {
        var r = item.el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var start = vh * 0.88, end = vh * 0.42;
        var p = clamp((start - r.top) / (start - end + r.height * 0.6), 0, 1);
        var lit = Math.round(p * item.words.length);
        if (lit === item.lit) return;
        item.lit = lit;
        item.words.forEach(function (w, i) { w.classList.toggle("is-lit", i < lit); });
      });

      // barra de compra (mobile): aparece depois do CTA do hero e some na oferta
      if (sticky && heroCta && offer) {
        var pastHero = heroCta.getBoundingClientRect().bottom < 0;
        var o = offer.getBoundingClientRect();
        var atOffer = o.top < vh && o.bottom > 0;
        var show = pastHero && !atOffer;
        sticky.classList.toggle("is-visible", show);
        sticky.setAttribute("aria-hidden", show ? "false" : "true");
        var link = sticky.querySelector("a");
        if (link) link.tabIndex = show ? 0 : -1;
      }
    }

    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  }

  /* ---------- Início ---------- */
  window.__despertarReady = true;
  root.classList.add("motion"); // no modo calmo (movimento reduzido) o CSS só faz aparições suaves
  setupCheckout();
  setupFooterLinks();
  setupHeader();
  setupSplit();
  setupHero();
  setupReveal();
  setupScrollEffects();
})();
