// Shared navigation. The page's static links define the order and destinations
// for both the header and the compact menu, including each regional edition.
"use strict";

(() => {
  const copy = {
    ru: {
      atlas:"Атлас", sites:"Карта объектов", timeline:"Эпохи", villas:"Виллы и виды",
      psites:"Карта объектов", ptimeline:"Таймлайн", filters:"Фильтры",
      about:"О проекте", aboutLine:"Завайбкожено Димой", close:"Закрыть",
      israel:"Израиль", pontus:"Причерноморье", bodrum:"Бодрум",
      menu:"Меню", region:"Регион", language:"Язык", pages:"Разделы"
    },
    en: {
      atlas:"Atlas", sites:"Site map", timeline:"Timeline", villas:"Villas & views",
      psites:"Sites map", ptimeline:"Timeline", filters:"Filters",
      about:"About", aboutLine:"vibecoded by Dima", close:"Close",
      israel:"Israel", pontus:"Black Sea", bodrum:"Bodrum",
      menu:"Menu", region:"Region", language:"Language", pages:"Sections"
    }
  };
  const regions = {
    israel:{icon:"🏛", home:"index.html"},
    pontus:{icon:"⚓", home:"pontus.html"},
    bodrum:{icon:"🏺", home:"bodrum.html"}
  };
  const region = () => Object.hasOwn(regions, document.body.dataset.region)
    ? document.body.dataset.region : "israel";
  const byId = id => document.getElementById(id);
  const valid = value => value === "ru" || value === "en";
  const fromURL = () => new URLSearchParams(location.search).get("lang");
  function preferred() {
    const fromLink = fromURL();
    if (valid(fromLink)) return fromLink;
    try {
      const stored = localStorage.getItem("vr_lang");
      if (valid(stored)) return stored;
    } catch {} // Storage can be blocked even if the page itself is available.
    return "ru";
  }
  let lang = preferred();
  function remember() {
    try { localStorage.setItem("vr_lang", lang); } catch {}
    if (fromURL() === lang) return;
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    try { history.replaceState(history.state, "", url); } catch {
      // Some file: origins disallow changing the query. In-memory language
      // and localized links still work there.
    }
  }
  function local(href, release) {
    const url = new URL(href, location.href);
    url.searchParams.set("lang", lang);
    if (release) url.searchParams.set("vr", release);
    return url.href;
  }
  function activate(el, active) {
    el.classList.toggle("active", active);
    el.setAttribute("aria-pressed", String(active));
  }
  function applyNav() {
    const t = copy[lang], page = document.body.dataset.page;
    const release = document.documentElement.dataset.release;
    const stamp = release ? " · v" + release : "";
    document.querySelectorAll("[data-i18n-nav]").forEach(el => {
      const text = t[el.dataset.i18nNav];
      if (text) el.textContent = text;
    });
    document.querySelectorAll(".nav-logo, .nav-tabs a, #nav-menu a[data-nav]").forEach(a => {
      a.href = local(a.href, region() === "israel" && release);
      if (!a.dataset.nav) return;
      const name = t[a.dataset.nav];
      a.textContent = name;
      a.setAttribute("aria-label", name);
      const current = a.dataset.nav === page;
      a.classList.toggle("active", current);
      if (current) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    document.querySelectorAll(".nav-tabs").forEach(el => el.setAttribute("aria-label", t.pages));
    document.querySelectorAll(".nav-lang, .nm-langs").forEach(el => el.setAttribute("aria-label", t.language));
    document.querySelectorAll(".site-nav .lang-btn, .nm-lang").forEach(b => {
      activate(b, b.dataset.lang === lang);
      b.lang = b.dataset.lang;
      b.setAttribute("aria-label", b.lang === "ru" ? "Русский" : "English");
    });
    document.querySelectorAll(".nav-region, .nm-regions").forEach(el => el.setAttribute("aria-label", t.region));
    document.querySelectorAll(".region-btn, .nm-region").forEach(b => activate(b, b.dataset.region === region()));
    const burger = byId("nav-burger");
    if (burger) burger.setAttribute("aria-label", t.menu);
    if (byId("nav-menu")) {
      byId("nav-menu").setAttribute("aria-label", t.menu);
      byId("nm-about").textContent = t.about + stamp;
    }
    if (byId("about-overlay")) {
      byId("about-title").textContent = t.about + stamp;
      byId("about-overlay").querySelector(".about-line").textContent = t.aboutLine;
      byId("about-close").setAttribute("aria-label", t.close);
    }
    window.dispatchEvent(new CustomEvent("vr:navrender", {detail:{lang}}));
  }
  const announce = () => window.dispatchEvent(new CustomEvent("vr:langchange", {detail:{lang}}));
  function setLang(value) {
    if (!valid(value)) return;
    lang = value;
    remember();
    applyNav();
    announce();
  }
  remember();
  window.VRNav = {getLang:() => lang, setLang, applyNav, region};

  function regionButtons(inMenu) {
    const group = document.createElement("div");
    group.className = inMenu ? "nm-regions" : "nav-region";
    if (!inMenu) group.id = "nav-region";
    group.setAttribute("role", "group");
    for (const [name, info] of Object.entries(regions)) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = inMenu ? "nm-region" : "region-btn";
      b.dataset.region = name;
      b.innerHTML = '<span class="region-emoji" aria-hidden="true">' + info.icon +
        '</span><span class="region-txt" data-i18n-nav="' + name + '"></span>';
      b.addEventListener("click", () => {
        if (inMenu) closeMenu(true);
        if (name !== region()) location.href = local(info.home);
      });
      group.append(b);
    }
    return group;
  }

  let launcher;
  function createAbout() {
    const dialog = document.createElement("dialog");
    dialog.className = "about-overlay";
    dialog.id = "about-overlay";
    dialog.hidden = true;
    dialog.setAttribute("aria-labelledby", "about-title");
    // The classic regional styles also use .about-overlay for the full viewport.
    Object.assign(dialog.style, {width:"100%", height:"100%", maxWidth:"none", maxHeight:"none", margin:"0", border:"0"});
    dialog.innerHTML = `
      <div class="about-modal">
        <button type="button" class="about-x" id="about-close" autofocus>×</button>
        <div class="about-emoji" aria-hidden="true">🏛️</div>
        <h2 class="about-title" id="about-title"></h2>
        <p class="about-line"></p>
        <div class="about-links">
          <a href="https://t.me/OdondonLabama" target="_blank" rel="noopener">✈️ Telegram — @OdondonLabama</a>
          <a href="https://www.instagram.com/ungin/" target="_blank" rel="noopener">📸 Instagram — @ungin</a>
        </div>
      </div>`;
    document.body.append(dialog);
    dialog.addEventListener("click", e => { if (e.target === dialog) closeAbout(); });
    dialog.addEventListener("cancel", e => { e.preventDefault(); closeAbout(); });
    byId("about-close").addEventListener("click", closeAbout);
  }
  function openAbout(trigger) {
    const dialog = byId("about-overlay");
    launcher = trigger;
    dialog.hidden = false;
    dialog.showModal();
    byId("about-close").focus();
  }
  function closeAbout() {
    const dialog = byId("about-overlay");
    if (!dialog.open) return;
    dialog.close();
    dialog.hidden = true;
    launcher?.focus({preventScroll:true});
  }

  function closeMenu(restore) {
    const menu = byId("nav-menu");
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    byId("nav-burger").setAttribute("aria-expanded", "false");
    if (restore) byId("nav-burger").focus({preventScroll:true});
  }
  function createMenu(burger) {
    // This is a navigation disclosure with ordinary links, not an ARIA menubar.
    burger.removeAttribute("aria-haspopup");
    burger.setAttribute("aria-controls", "nav-menu");
    burger.setAttribute("aria-expanded", "false");
    const menu = document.createElement("nav");
    menu.className = "nav-menu";
    menu.id = "nav-menu";
    menu.hidden = true;
    for (const tab of document.querySelectorAll(".nav-tabs a[data-nav]")) {
      const item = tab.cloneNode(false);
      item.className = "nm-item";
      menu.append(item);
    }
    menu.insertAdjacentHTML("beforeend", `
      <button class="nm-item" id="nm-about" type="button" aria-haspopup="dialog"></button>
      <div class="nm-sep"></div>`);
    menu.append(regionButtons(true));
    menu.insertAdjacentHTML("beforeend", `
      <div class="nm-sep"></div>
      <div class="nm-langs" role="group">
        <button class="nm-lang" data-lang="ru" type="button">RU</button>
        <button class="nm-lang" data-lang="en" type="button">EN</button>
      </div>`);
    // Place the disclosure immediately after the trigger in the tab order.
    burger.after(menu);
    byId("nm-about").addEventListener("click", () => { closeMenu(true); openAbout(burger); });
    menu.querySelectorAll(".nm-lang").forEach(b => b.addEventListener("click", () => {
      closeMenu(true);
      setLang(b.dataset.lang);
    }));
    burger.addEventListener("click", () => {
      if (!menu.hidden) return closeMenu(true);
      menu.hidden = false;
      burger.setAttribute("aria-expanded", "true");
      menu.querySelector("a,button").focus();
    });
    function outside(e) {
      if (!menu.hidden && !menu.contains(e.target) && !burger.contains(e.target)) closeMenu(false);
    }
    document.addEventListener("click", outside);
    document.addEventListener("focusin", outside);
    menu.addEventListener("keydown", e => {
      if (e.key === "Tab" && e.shiftKey && e.target === menu.querySelector("a,button")) {
        e.preventDefault();
        closeMenu(true);
      }
    });
  }

  function wireSidebar() {
    const sb = byId("sidebar");
    if (!sb) return;
    const close = () => sb.classList.remove("open");
    byId("sidebar-close")?.addEventListener("click", close);
    let x0 = null, y0 = null;
    sb.addEventListener("touchstart", e => {
      const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY;
    }, {passive:true});
    sb.addEventListener("touchend", e => {
      if (x0 == null) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - x0, dy = t.clientY - y0;
      if (dx < -45 && Math.abs(dx) > Math.abs(dy)) close();
      x0 = y0 = null;
    }, {passive:true});
  }
  function wire() {
    const header = document.querySelector(".site-nav");
    const about = header.querySelector(".nav-about");
    header.insertBefore(regionButtons(false), about);
    createAbout();
    const burger = byId("nav-burger");
    if (burger) createMenu(burger);
    header.querySelectorAll(".lang-btn").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));
    if (about) {
      about.setAttribute("aria-haspopup", "dialog");
      about.addEventListener("click", () => openAbout(about));
    }
    // Consume Escape before any map or filter drawer listeners below the top layer.
    window.addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      if (byId("about-overlay").open) closeAbout();
      else if (burger && !byId("nav-menu").hidden) closeMenu(true);
      else return;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    wireSidebar();
    applyNav();
  }
  window.addEventListener("popstate", () => {
    closeMenu(false);
    const next = fromURL();
    if (!valid(next) || lang === next) return;
    lang = next;
    applyNav();
    // The Israel maps restore filters, selection and language together.
    if (region() !== "israel" || !document.body.classList.contains("map-page")) announce();
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
