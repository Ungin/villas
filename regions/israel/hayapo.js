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
  function render() {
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
