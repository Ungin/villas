// SITE is injected at packaging time. The test and production services have
// different host allowlists. No requests fall through to a shared origin.
export function handle(request, assets, site) {
  const url = new URL(request.url);
  const {hostname,pathname,search} = url;
  const redirect = (to,status=302) => new Response(null, {
    status, headers:{Location:to,"Cache-Control":"no-store"}
  });
  if (!["GET","HEAD"].includes(request.method)) return new Response(null,{status:405});
  if (site.preview ? hostname !== site.preview :
      ![site.host,"www."+site.host].includes(hostname)) return new Response(null,{status:404});
  const host = site.preview || site.host;
  const root = "https://"+host;
  if (hostname !== host || url.protocol !== "https:") return redirect(root+pathname+search,308);
  if (["/latest","/latest/","/latest/index.html"].includes(pathname)) {
    url.searchParams.set("vr","latest");
    return redirect(root+"/"+url.search);
  }
  if (pathname === "/index.html") return redirect(root+"/"+search,308);
  const key = pathname === "/" ? "/index.html" : pathname;
  if (!site.paths.includes(key)) return new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
  const lang = url.searchParams.get("lang");
  const page = key.endsWith(".html");
  const file = page && site.translations.includes(lang) ? "/localized/"+lang+key : key;
  const noStore = key === "/release.json" || site.preview;
  const versioned = /\.(?:css|js)$/.test(key) && url.searchParams.get("v") === String(site.version);
  const cache = noStore ? "no-store" : versioned ? "public, max-age=31536000, immutable" :
    page ? "no-cache" : "public, max-age=3600, must-revalidate";
  // The asset service never sees tracking/locale parameters or client cookies.
  const headers = new Headers();
  for (const name of ["if-none-match","if-modified-since"])
    if (request.headers.has(name)) headers.set(name,request.headers.get(name));
  return assets.fetch(new Request(root+file,{method:request.method,headers})).then(result=>{
    const response = new Response(result.body,result);
    response.headers.set("Cache-Control",result.ok || result.status===304 ? cache : "no-store");
    response.headers.set("X-Content-Type-Options","nosniff");
    response.headers.set("Referrer-Policy","strict-origin-when-cross-origin");
    response.headers.set("X-HayaPo-Release",String(site.version));
    if (page) response.headers.set("Content-Language",site.translations.includes(lang) ? lang : site.primary);
    if (site.preview) response.headers.set("X-Robots-Tag","noindex, nofollow");
    return response;
  });
}
export default {fetch(request,env) {return handle(request,env.ASSETS,SITE);}};
