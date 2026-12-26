// The same links and accessible names are used at every width.
(() => {
  const compact = matchMedia("(max-width:660px)");
  const shortMap = {ru:"Карта", en:"Map", he:"מפה"};
  function render() {
    const lang = VRNav.getLang();
    for (const tab of document.querySelectorAll(".nav-tabs a[data-nav]")) {
      const label = tab.getAttribute("aria-label");
      if (label) tab.textContent = compact.matches && tab.dataset.nav === "sites" ? shortMap[lang] : label;
    }
    const skip = document.getElementById("skip-nav");
    if (skip) skip.textContent = ({ru:"К содержанию", en:"Skip to content", he:"דילוג לתוכן"})[lang];
  }
  // Both map entry points remove this notice only after a complete initial render.
  window.addEventListener("load",()=>{
    const notice=document.getElementById("load-status");
    if(!notice)return;
    const [message,hint]=notice.querySelectorAll("p");
    message.textContent="Не удалось загрузить весь каталог. / The full catalogue could not be loaded.";
    hint.remove();
    notice.querySelector("a").onclick=event=>{event.preventDefault();location.reload()};
  },{once:true});
  function wire() {
    const content = document.querySelector("main, #app");
    if (!content) return;
    const skip = document.createElement("button");
    skip.type = "button";
    skip.id = "skip-nav";
    skip.addEventListener("click", () => {
      if (content.id === "app") {
        const hidden = document.getElementById("sidebar")?.inert;
        document.getElementById(hidden ? "sidebar-toggle" : "search")?.focus();
      } else {
        content.tabIndex = -1;
        content.focus({preventScroll:true});
        content.scrollIntoView({block:"start"});
      }
    });
    document.body.prepend(skip);
    render();
  }
  window.addEventListener("vr:navrender", render);
  compact.addEventListener("change", render);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
