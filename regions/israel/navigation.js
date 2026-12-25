// Israel has a separate atlas home and villas view. Reuse the four header links
// in the mobile menu. Other editions keep their own original navigation.
(() => {
  const compact=matchMedia("(max-width:660px)");
  const names={
    atlas:["Атлас","Atlas"], sites:["Карта объектов","Site map","Карта","Map"],
    timeline:["Эпохи","Timeline"], villas:["Топ римских вилл","Top Roman villas","Виллы","Villas"]
  };
  function wire(){
    const tabs=[...document.querySelectorAll(".nav-tabs a[data-nav]")];
    const menu=document.getElementById("nav-menu");
    const about=document.getElementById("nm-about");
    menu.querySelectorAll("a[data-nav]").forEach(a=>a.remove());
    for(const tab of tabs){
      const item=tab.cloneNode(false);
      item.className="nm-item";
      menu.insertBefore(item,about);
    }
    function render(){
      const lang=VRNav.getLang(), idx=lang==="ru"?0:1;
      for(const a of document.querySelectorAll(".nav-logo, a[data-nav]")){
        const url=new URL(a.href);
        url.searchParams.set("lang",lang);
        url.searchParams.set("vr",document.documentElement.dataset.release);
        a.href=url.href;
        const name=names[a.dataset.nav];
        if(!name)continue;
        const current=a.dataset.nav===document.body.dataset.page;
        a.textContent=compact.matches && tabs.includes(a)?name[idx+2]||name[idx]:name[idx];
        a.setAttribute("aria-label",name[idx]);
        a.classList.toggle("active",current);
        if(current)a.setAttribute("aria-current","page");
        else a.removeAttribute("aria-current");
      }
    }
    render();
    window.addEventListener("vr:langchange",render);
    compact.addEventListener("change",render);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",wire);
  else wire();
})();
