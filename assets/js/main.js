/* Tashkent Bites — main.js (no libraries, no tracking) */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "Menu";
        toggle.focus();
      }
    });
  }

  /* ---------- Plov clock: live time in Tashkent ---------- */
  var clock = document.querySelector("[data-plov-clock]");
  if (clock) {
    var timeEl = clock.querySelector(".clock-time");
    var statusEl = clock.querySelector(".status");
    var start = parseInt(clock.getAttribute("data-start"), 10); // hour plov usually appears
    var end = parseInt(clock.getAttribute("data-end"), 10);     // hour it usually runs out
    var fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Tashkent", hour: "2-digit", minute: "2-digit", hour12: false
    });
    var messages = {
      before: clock.getAttribute("data-before"),
      during: clock.getAttribute("data-during"),
      after: clock.getAttribute("data-after")
    };
    var tick = function () {
      var parts = fmt.formatToParts(new Date());
      var h = 0, m = 0;
      parts.forEach(function (p) {
        if (p.type === "hour") h = parseInt(p.value, 10) % 24;
        if (p.type === "minute") m = parseInt(p.value, 10);
      });
      timeEl.textContent = (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
      timeEl.setAttribute("datetime", timeEl.textContent);
      var state = h < start ? "before" : (h < end ? "during" : "after");
      if (statusEl.getAttribute("data-state") !== state) {
        statusEl.textContent = messages[state];
        statusEl.setAttribute("data-state", state);
      }
    };
    tick();
    setInterval(tick, 20000);
  }

  /* ---------- Contact form: composes a message, nothing is stored ---------- */
  var form = document.querySelector("[data-suggest-form]");
  if (form) {
    var status = form.querySelector(".form-status");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.classList.remove("is-error");
      if (!form.checkValidity()) {
        status.textContent = "Please fill in the fields marked as required.";
        status.classList.add("is-error");
        form.reportValidity();
        return;
      }
      var data = new FormData(form);
      var lines = [
        "Suggestion for Tashkent Bites",
        "Name: " + (data.get("name") || "-"),
        "Place: " + data.get("place"),
        "Area: " + (data.get("area") || "-"),
        "Why we should try it: " + data.get("message")
      ];
      var text = lines.join("\n");
      var email = form.getAttribute("data-email");
      var tg = form.getAttribute("data-telegram");
      if (tg) {
        var done = function () {
          status.textContent = "Your message is copied. Telegram opens next: paste it into the chat and send.";
          window.open("https://t.me/" + tg, "_blank", "noopener");
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, done);
        } else { done(); }
      } else if (email) {
        window.location.href = "mailto:" + email +
          "?subject=" + encodeURIComponent("Place suggestion: " + data.get("place")) +
          "&body=" + encodeURIComponent(text);
        status.textContent = "Your email app opens with the message ready to send.";
      } else {
        status.textContent = "Thank you! Sending suggestions is not switched on yet. Please try again soon.";
      }
    });
  }
})();
