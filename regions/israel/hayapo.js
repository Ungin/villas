// The shared map and collection renderers also set the title on history changes.
(() => {
  "use strict";
  const metadata = JSON.parse(document.body.dataset.edition);
  const title = document.querySelector("title");
  function renderTitle() {
    if (!title.isConnected || !window.document) return;
    const value = metadata[VRNav.getLang()].title;
    if (document.title !== value) document.title = value;
  }
  const labels={search:"חיפוש",order:"מיון אתרים","sidebar-close":"חזרה למפה",
    "dismiss-filters":"סגירת המסננים","atlas-options":"מסננים"};
  const controls=Object.entries(labels).flatMap(([id,he])=>{
    const el=document.getElementById(id);
    return el?[[el,el.getAttribute("aria-label"),he]]:[];
  });
  document.getElementById("search")?.setAttribute("dir","auto");
  document.addEventListener("click",e=>{
    const b=e.target.closest("button[data-full]");
    if(b)VRNav.setLang(b.dataset.full);
  });
  function render() {
    for(const [el,original,he] of controls){
      const label=VRNav.getLang()==="he"?he:original;
      if(label)el.setAttribute("aria-label",label);
      else el.removeAttribute("aria-label");
    }
    const edition = metadata[VRNav.getLang()];
    renderTitle();
    document.querySelector('link[rel="canonical"]').href = edition.url;
    document.querySelector('meta[name="description"]').content = edition.description;
    for (const key of ["title","description","url","locale"])
      document.querySelector('meta[property="og:' + key + '"]').content = edition[key];
  }
  new MutationObserver(renderTitle).observe(title,{childList:true,characterData:true,subtree:true});
  window.addEventListener("vr:langchange",render);
  render();
})();
