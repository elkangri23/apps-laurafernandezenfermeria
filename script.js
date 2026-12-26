/* Interacciones de la landing de apps: filtros, copiar enlace y tilt de tarjetas.
   Sin dependencias. Respeta prefers-reduced-motion y puntero táctil. */

(function () {
  "use strict";

  var cards = Array.prototype.slice.call(document.querySelectorAll(".card"));
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip-filter"));
  var countEl = document.getElementById("filter-count");
  var noResultsEl = document.getElementById("no-results");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  function totalLabel(n, total) {
    if (n === total) return total + " aplicaciones y demos";
    return "Mostrando " + n + " de " + total;
  }

  function matches(card, filter) {
    if (filter === "all") return true;
    if (filter === "lab") return card.dataset.section === "lab";
    return card.dataset.status === filter;
  }

  function applyFilter(filter) {
    var shown = 0;
    cards.forEach(function (card) {
      var show = matches(card, filter);
      card.classList.toggle("is-hidden", !show);
      if (show) {
        shown += 1;
        if (!reduceMotion) {
          card.style.animation = "none";
          void card.offsetWidth;
          card.style.animation = "";
        }
      }
    });
    if (countEl) countEl.textContent = totalLabel(shown, cards.length);
    if (noResultsEl) noResultsEl.hidden = shown !== 0;
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) {
        c.classList.remove("is-active");
        c.setAttribute("aria-pressed", "false");
      });
      chip.classList.add("is-active");
      chip.setAttribute("aria-pressed", "true");
      applyFilter(chip.dataset.filter);
    });
  });

  /* Copiar enlace de cada tarjeta */
  function fallbackCopy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    done(ok);
  }

  document.querySelectorAll(".button-copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var card = btn.closest(".card");
      var url = card ? card.dataset.url : "";
      if (!url) return;
      var original = btn.textContent;
      var flash = function (text, ok) {
        btn.textContent = text;
        btn.classList.toggle("copied", !!ok);
        window.setTimeout(function () {
          btn.textContent = original;
          btn.classList.remove("copied");
        }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(
          function () { flash("Copiado ✓", true); },
          function () { fallbackCopy(url, function (ok) { flash(ok ? "Copiado ✓" : "No se pudo copiar", ok); }); }
        );
      } else {
        fallbackCopy(url, function (ok) { flash(ok ? "Copiado ✓" : "No se pudo copiar", ok); });
      }
    });
  });

  /* Tilt 3D suave + brillo que sigue al cursor (solo ratón, sin reduced-motion) */
  if (finePointer && !reduceMotion) {
    cards.forEach(function (card) {
      var raf = null;
      card.addEventListener("pointermove", function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          var r = card.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width;
          var py = (e.clientY - r.top) / r.height;
          var ry = (px - 0.5) * 8;
          var rx = (0.5 - py) * 8;
          card.style.setProperty("--mx", (px * 100) + "%");
          card.style.setProperty("--my", (py * 100) + "%");
          card.style.transform =
            "perspective(900px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateY(-4px)";
        });
      });
      card.addEventListener("pointerleave", function () {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
        card.style.transform = "";
      });
    });
  }
})();
