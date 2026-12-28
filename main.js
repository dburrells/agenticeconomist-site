/* Agentic Economist: menu, cookie consent and analytics.
   Google Analytics loads only after a visitor accepts. */

(function () {
  "use strict";

  var config = { GA_ID: "G-1L0Z87TZCP" };

  var CONSENT_KEY = "ae-consent"; // "granted" | "denied"

  /* ---------- Navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    });
  }

  /* ---------- Consent and analytics ---------- */
  function readConsent() {
    try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
  }
  function writeConsent(value) {
    try { localStorage.setItem(CONSENT_KEY, value); } catch (e) { /* storage unavailable */ }
  }

  function loadAnalytics() {
    if (!config.GA_ID || window.__aeGaLoaded) { return; }
    window.__aeGaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    window.gtag("config", config.GA_ID, { anonymize_ip: true });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(config.GA_ID);
    document.head.appendChild(s);
  }

  /* Withdrawal: stop measurement and remove Google Analytics cookies set earlier. */
  function withdrawAnalytics() {
    if (config.GA_ID) { window["ga-disable-" + config.GA_ID] = true; }
    if (window.gtag) { window.gtag("consent", "update", { analytics_storage: "denied" }); }
    var host = location.hostname;
    var domains = [host, "." + host, "." + host.replace(/^www\./, "")];
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (name === "_ga" || name.indexOf("_ga_") === 0 || name === "_gid") {
        domains.forEach(function (d) {
          document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=" + d;
        });
        document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
      }
    });
  }

  var banner = document.querySelector(".cookie");
  var consent = readConsent();

  if (consent === "granted") {
    loadAnalytics();
  } else if (consent !== "denied" && banner && config.GA_ID) {
    // On phones the box would cover the opening buttons, so wait for a scroll.
    // Analytics stays off until the visitor accepts.
    if (window.matchMedia("(max-width: 840px)").matches) {
      var onScroll = function () {
        if (window.scrollY < window.innerHeight * 0.6) { return; }
        window.removeEventListener("scroll", onScroll);
        if (!readConsent()) { banner.classList.add("show"); }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
    } else {
      banner.classList.add("show");
    }
  }

  if (banner) {
    var accept = banner.querySelector("[data-consent='accept']");
    var decline = banner.querySelector("[data-consent='decline']");
    if (accept) accept.addEventListener("click", function () { writeConsent("granted"); banner.classList.remove("show"); loadAnalytics(); });
    if (decline) decline.addEventListener("click", function () { writeConsent("denied"); banner.classList.remove("show"); withdrawAnalytics(); });
  }

  // Privacy page: allow changing the choice later.
  document.querySelectorAll("[data-consent-reset]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      try { localStorage.removeItem(CONSENT_KEY); } catch (e) {}
      if (banner) banner.classList.add("show");
    });
  });

  /* ---------- Aggregate outbound-click events (only exist after consent; no personal data) ---------- */
  document.querySelectorAll("[data-track]").forEach(function (el) {
    el.addEventListener("click", function () {
      if (window.gtag && readConsent() === "granted") {
        window.gtag("event", el.getAttribute("data-track"), { link_location: el.getAttribute("data-track-location") || "unknown" });
      }
    });
  });

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
})();
