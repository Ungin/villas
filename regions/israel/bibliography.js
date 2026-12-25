// Field guides, maps and register links are read alongside papers, but do not go into RIS.
const ILBibliography={prepare(sources){
  const papers=Object.keys(sources).filter(k=>sources[k].workTitle);
  for(const key of papers){
    const s=sources[key];
    const by=s.authors.map(a=>{
      const [last,first]=a.split(", ");
      return last+" "+first.split(/\s+/).map(n=>n[0]+".").join("");
    }).join(", ");
    const issue=s.issue?"("+s.issue+")":"";
    const pages=s.pages?", "+s.pages.replace("-","–"):"";
    const volume=s.volume?" "+s.volume+issue:"";
    s.imprint="("+s.year+"). "+s.workTitle+". "+s.journal+volume+pages+".";
    s.citation=by+(s.category==="book"?" (eds.)":"")+" "+s.imprint;
  }
  return papers;
}};
