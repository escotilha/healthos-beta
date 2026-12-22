// Runs in <head> so the right language is set before first paint. No requests, cookies or identifiers.
// Text for both languages is in the HTML; style.css hides the inactive one by html[lang].
(() => {
  const key = "healthos-language";
  const root = document.documentElement;
  const known = (value) => (value === "en" || value === "pt-BR" ? value : null);
  const read = () => {
    try {
      return known(localStorage.getItem(key));
    } catch {
      return null;
    }
  };
  const save = (lang) => {
    try {
      localStorage.setItem(key, lang);
      return localStorage.getItem(key) === lang;
    } catch {
      return false;
    }
  };
  // The address carries the choice between sites, and replaces storage where it is blocked.
  const address = (lang) => {
    try {
      const url = new URL(location.href);
      if (lang) url.searchParams.set("lang", lang);
      else url.searchParams.delete("lang");
      history.replaceState(null, "", url.href);
    } catch {
      // Some browsers refuse this for local files. The page still works.
    }
  };
  const remember = (lang) => address(save(lang) ? null : lang);
  const browser = () => {
    for (const tag of navigator.languages ?? [navigator.language]) {
      if (/^pt\b/i.test(tag)) return "pt-BR";
      if (/^en\b/i.test(tag)) return "en";
    }
    return "en";
  };

  const asked = known(new URLSearchParams(location.search).get("lang"));
  let choice = asked ?? read();
  if (asked) remember(asked);
  root.lang = choice ?? browser();

  const attributes = ["content", "placeholder", "aria-label", "poster", "src"];
  const english = new Map();
  function apply() {
    const portuguese = root.lang === "pt-BR";
    for (const name of attributes)
      for (const element of document.querySelectorAll(`[data-pt-${name}]`)) {
        const id = name + ":";
        const original = english.get(element) ?? {};
        original[id] ??= element.getAttribute(name);
        english.set(element, original);
        const next = portuguese
          ? element.getAttribute("data-pt-" + name)
          : original[id];
        // Leave an unchanged video alone so it keeps its position.
        if (element.getAttribute(name) !== next)
          element.setAttribute(name, next);
      }
    const title = document.querySelector("title");
    english.set(title, english.get(title) ?? title.textContent);
    document.title = portuguese
      ? title.getAttribute("data-pt")
      : english.get(title);
    for (const button of document.querySelectorAll("[data-language]"))
      button.setAttribute(
        "aria-pressed",
        String(button.getAttribute("data-language") === root.lang),
      );
    // Pass on explicit choices only, so the other site can still follow the browser.
    for (const link of document.querySelectorAll("[data-keep-language]"))
      if (choice)
        link.setAttribute(
          "href",
          link.getAttribute("href").split("?")[0] + "?lang=" + choice,
        );
  }

  document.addEventListener("DOMContentLoaded", () => {
    for (const button of document.querySelectorAll("[data-language]"))
      button.addEventListener("click", () => {
        choice = root.lang = button.getAttribute("data-language");
        remember(choice);
        apply();
      });
    document.querySelector(".language").hidden = false;
    apply();
  });
  // Back can restore a page from before the choice was changed.
  addEventListener("pageshow", (event) => {
    const saved = event.persisted && read();
    if (!saved || saved === root.lang) return;
    choice = root.lang = saved;
    apply();
  });
})();
