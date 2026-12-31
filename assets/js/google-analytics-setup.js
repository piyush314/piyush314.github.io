// Load GA4 only on the production host and only after a visitor opts in.
(function () {
  const script = document.currentScript;
  const id = script.dataset.measurementId;
  if (location.protocol !== "https:" || location.hostname !== script.dataset.host || !/^G-[A-Z0-9]+$/.test(id)) return;
  if (document.getElementById("analytics-choice")) return;

  const key = "site-analytics-consent-v1";
  const maxAge = 180 * 86400000;
  let active = false;

  function savedChoice() {
    try {
      const choice = JSON.parse(localStorage.getItem(key));
      if (choice && Date.now() - choice.time < maxAge && typeof choice.allow === "boolean") return choice.allow;
    } catch {
      // Storage can be unavailable in private browsing.
    }
    return null;
  }

  function gtag() {
    window.dataLayer.push(arguments);
  }

  function start() {
    if (active) return;
    active = true;
    window["ga-disable-" + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    gtag("js", new Date());
    gtag("config", id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: location.hostname,
      cookie_flags: "SameSite=Lax;Secure",
      cookie_expires: maxAge / 1000,
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.appendChild(tag);
  }

  function clearCookies() {
    for (const name of ["_ga", "_ga_" + id.slice(2)]) {
      const clear = name + "=; Path=/; Max-Age=0; Secure; SameSite=Lax";
      document.cookie = clear;
      document.cookie = clear + "; Domain=" + location.hostname;
    }
  }

  const prompt = document.createElement("section");
  prompt.id = "analytics-choice";
  prompt.setAttribute("aria-label", "Optional site analytics");
  prompt.hidden = true;
  prompt.innerHTML = `
    <p>May I use Google Analytics cookies to understand which pages you visit, how you found this site and which files you click?
      <a href="/privacy/">Privacy details</a></p>
    <div><button type="button" data-allow="no">Decline</button><button type="button" data-allow="yes">Allow</button></div>`;
  const settings = document.createElement("button");
  settings.type = "button";
  settings.id = "analytics-settings";
  settings.textContent = "Analytics preferences";
  settings.setAttribute("aria-controls", prompt.id);
  const options = document.getElementById("analytics-options");
  const footer = document.querySelector("footer");
  (options || footer?.querySelector(".container") || footer || document.body).appendChild(settings);
  // In normal flow the sticky prompt stops before the footer. On the privacy
  // page it opens directly below the control that requested it.
  if (options) options.appendChild(prompt);
  else if (footer) footer.before(prompt);
  else document.body.appendChild(prompt);

  let choice = savedChoice();
  function show(open) {
    prompt.hidden = !open;
    settings.setAttribute("aria-expanded", String(open));
    for (const button of prompt.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(choice !== null && (button.dataset.allow === "yes") === choice));
    }
  }

  settings.addEventListener("click", () => {
    show(prompt.hidden);
    if (!prompt.hidden) {
      if (!options && footer) footer.scrollIntoView({ block: "end" });
      prompt.querySelector("button").focus();
    }
  });
  prompt.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      show(false);
      settings.focus({ preventScroll: true });
    }
  });
  prompt.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-allow]");
    if (!button) return;
    choice = button.dataset.allow === "yes";
    try {
      localStorage.setItem(key, JSON.stringify({ allow: choice, time: Date.now() }));
    } catch {
      // The current page can still respect the choice.
    }
    const returnFocus = prompt.contains(document.activeElement) && (options || settings.getBoundingClientRect().top < innerHeight);
    show(false);
    if (returnFocus) settings.focus({ preventScroll: true });
    if (choice) {
      start();
    } else {
      window["ga-disable-" + id] = true;
      clearCookies();
      if (active) location.reload();
    }
  });
  function syncChoice() {
    choice = savedChoice();
    if (choice !== true && active) {
      clearCookies();
      window["ga-disable-" + id] = true;
      location.reload();
    } else {
      show(choice === null);
      if (choice === true) start();
    }
  }
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) syncChoice();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) syncChoice();
  });
  if (choice === true) start();
  else clearCookies();
  show(choice === null && location.pathname !== "/privacy/");
})();
