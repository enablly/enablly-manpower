/* ================================================================
   CONFIG — tukar di sini sahaja / change these in one place only
   ================================================================ */
// Nombor WhatsApp penerima (format antarabangsa, tanpa + atau ruang).
// Nombor sebenar (dikemas kini untuk pelancaran).
var WHATSAPP_NUMBER = "60123458846";

// Emel hubungan (dipaparkan di footer)
var CONTACT_EMAIL = "chris@sales.enablly.com";

// Mesej ringkas untuk butang "WhatsApp terus" (sandaran sahaja — teks sebenar
// mengikut bahasa dipilih, dalam lang.js: "wa_greet")
var WA_GREETING = "Salam, saya majikan dan ingin bertanya tentang pengambilan pekerja asing.";
/* ================================================================ */

(function () {
  "use strict";
  var form = document.getElementById("employer-form");
  var errBox = document.getElementById("form-error");

  function waLink(text) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
  }

  // Text in the visitor's chosen language (lang.js); falls back to the BM default
  function tr(key, fallback) {
    var v = window.i18n ? window.i18n.t(key) : "";
    return v || fallback;
  }

  // Every WhatsApp link on the page uses WHATSAPP_NUMBER (re-applied after a language switch,
  // because translated FAQ text re-creates its WhatsApp link)
  function applyLinks() {
    var greet = waLink(tr("wa_greet", WA_GREETING));
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.href = greet;
      a.target = "_blank";
      a.rel = "noopener";
    });
    // Email link uses CONTACT_EMAIL
    document.querySelectorAll("[data-email]").forEach(function (a) {
      a.href = "mailto:" + CONTACT_EMAIL;
      a.textContent = CONTACT_EMAIL;
    });
  }
  applyLinks();
  document.addEventListener("langchange", function () {
    applyLinks();
    if (errBox && !errBox.hidden) errBox.textContent = tr("err_req", "Sila lengkapkan semua ruangan bertanda *.");
  });

  // Employer form -> WhatsApp message

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var firstBad = null;
      form.querySelectorAll("[required]").forEach(function (el) {
        var bad = !el.value.trim();
        el.setAttribute("aria-invalid", bad ? "true" : "false");
        if (bad && !firstBad) firstBad = el;
      });
      if (firstBad) {
        errBox.textContent = tr("err_req", "Sila lengkapkan semua ruangan bertanda *.");
        errBox.hidden = false;
        firstBad.focus();
        return;
      }
      errBox.hidden = true;

      var lines = [tr("msg_head", "Pertanyaan majikan — Enablly Manpower"), ""];
      var fields = form.querySelectorAll("input:not([type=radio]), select, textarea");
      fields.forEach(function (el) {
        var v = el.value.trim();
        if (!v) return;
        var label = form.querySelector('label[for="' + el.id + '"]');
        var name = label ? label.textContent.replace("*", "").trim() : el.name;
        lines.push(name + ": " + v);
      });
      var housing = form.querySelector('input[name="housing"]:checked');
      if (housing) {
        var legend = form.querySelector("fieldset legend");
        lines.push(legend.textContent.trim() + ": " + housing.parentNode.textContent.trim());
      }

      var url = waLink(lines.join("\n"));
      var win = window.open(url, "_blank", "noopener");
      if (!win) window.location.href = url;
    });

    form.addEventListener("input", function (e) {
      if (e.target.getAttribute("aria-invalid") === "true" && e.target.value.trim()) {
        e.target.setAttribute("aria-invalid", "false");
      }
    });
  }

  // Subtle scroll reveal (skipped when reduced motion is preferred)
  var items = document.querySelectorAll(".reveal");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  // Rotating benefit headline (second line of the H1). Every phrase is already in the HTML;
  // this only switches which one is visible. Off with reduced motion; pauses off-screen.
  var rot = document.querySelector(".rot");
  var phrases = rot ? rot.querySelectorAll(".rot-i") : [];
  if (rot && phrases.length > 1 && !reduce) {
    var cur = 0, timer = 0, ROTATE_MS = 3000;
    rot.classList.add("running");
    var next = function () {
      if (document.hidden) return;
      var prev = phrases[cur];
      prev.classList.remove("is-on"); prev.classList.add("is-out");
      setTimeout(function () { prev.classList.remove("is-out"); }, 700);
      cur = (cur + 1) % phrases.length;
      phrases[cur].classList.add("is-on");
    };
    var start = function () { if (!timer) timer = setInterval(next, ROTATE_MS); };
    var stop = function () { clearInterval(timer); timer = 0; };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }).observe(rot);
    } else start();
  }
})();
