/* 오프라인 캐시: 앱 파일은 캐시 우선, 글꼴(CDN)은 받아본 뒤 캐시. Google Analytics(방문·버튼 횟수만)와 클라우드 백업(Firebase)은 캐시하지 않고 그대로 통과 */
const V = "eclass-v1-4";
const CORE = ["./","index.html","app.css","js/ga.js","js/data.js","js/text.js","js/script.js","js/app.js","js/cloudsync.js","js/ec-cloud.js","manifest.webmanifest","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png"];
const LAZY = ["vendor/pdfjs/pdf.min.mjs","vendor/pdfjs/pdf.worker.min.mjs"];
self.addEventListener("install", e=>{ e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"reload"}))).then(()=>c.addAll(LAZY.map(u=>new Request(u,{cache:"reload"}))).catch(()=>{}))).then(()=>self.skipWaiting())); });
self.addEventListener("activate", e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch", e=>{
  const r = e.request; if(r.method!=="GET") return;
  const u = new URL(r.url);
  const sameOrigin = u.origin===location.origin;
  const font = /cdn\.jsdelivr\.net$/.test(u.hostname);
  if(!sameOrigin && !font) return;
  e.respondWith(caches.match(r, {ignoreSearch:sameOrigin}).then(hit=>{
    const net = fetch(r).then(res=>{ if(res && (res.ok || res.type==="opaque")){ const cl=res.clone(); caches.open(V).then(c=>c.put(r, cl)); } return res; });
    if(hit){ if(sameOrigin) net.catch(()=>{}); return hit; }   // 캐시 우선 + 뒤에서 새로 받기
    return net.catch(()=> sameOrigin && r.mode==="navigate" ? caches.match("index.html") : Response.error());
  }));
});
