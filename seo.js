// seo.js — server-rendered, crawlable German pages + dynamic sitemap for swissforkids.ch
// Pages are built from the same JSON files the app uses. Each page links into the app via /?spot=ID or /?hike=ID.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const BLOG_POSTS = require('./blog_posts');

const SITE = 'https://swissforkids.ch';
const MIN_ITEMS_TO_INDEX = 3; // list pages with fewer entries get noindex and stay out of the sitemap

const CANTONS = {
  AG: 'Aargau', AI: 'Appenzell Innerrhoden', AR: 'Appenzell Ausserrhoden', BE: 'Bern', BL: 'Basel-Landschaft',
  BS: 'Basel-Stadt', FR: 'Freiburg', GE: 'Genf', GL: 'Glarus', GR: 'Graubünden', JU: 'Jura', LU: 'Luzern',
  NE: 'Neuenburg', NW: 'Nidwalden', OW: 'Obwalden', SG: 'St. Gallen', SH: 'Schaffhausen', SO: 'Solothurn',
  SZ: 'Schwyz', TG: 'Thurgau', TI: 'Tessin', UR: 'Uri', VD: 'Waadt', VS: 'Wallis', ZG: 'Zug', ZH: 'Zürich',
  FL: 'Liechtenstein'
};
const DIFF = { easy: 'leicht', moderate: 'mittel', medium: 'mittel', hard: 'anspruchsvoll', difficult: 'anspruchsvoll' };
const TYPE_DE = { playpark: 'Spielplatz', swimmingpool: 'Schwimmbad', gamezone: 'Indoor-Spielplatz' };

let state = null;
let cfg = {};

function slugify(s) {
  return String(s || '').toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'ort';
}
function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function readJson(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf-8')); } catch (e) { return fallback; }
}
function uniqueSlug(base, used) {
  let s = base, i = 2;
  while (used.has(s)) s = `${base}-${i++}`;
  used.add(s);
  return s;
}
function isGenericName(name) {
  return /^(playground|swimming pool|indoor play center|spielplatz|schwimmbad) (in|at) /i.test(name || '');
}
function gitLastMod(dir, relFile, fallbackDate) {
  try {
    const out = execFileSync('git', ['-C', dir, 'log', '-1', '--format=%cs', '--', relFile], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 1500
    }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
  } catch (e) {}
  return fallbackDate;
}
function fullImageUrl(u) {
  if (!u) return undefined;
  return u.startsWith('http') ? u : `${SITE}${u.startsWith('/') ? '' : '/'}${u}`;
}

function build() {
  const pub = cfg.publicDir, dataDir = cfg.dataDir;
  const zips = readJson(path.join(pub, 'postal-codes.json'), {});
  const harvested = readJson(path.join(dataDir, 'spots_harvested.json'), null) || readJson(path.join(pub, 'spots_harvested.json'), []);
  const base = readJson(path.join(pub, 'base_spots.json'), []);
  const hikesRaw = readJson(path.join(pub, 'hikes.json'), []);

  const placeOf = (zip, fallbackCity) => {
    const z = zips[String(zip || '').trim()];
    const city = String((z && z.city) || fallbackCity || '').replace(/\s+\d+$/, '').trim(); // 'Uster 1' -> 'Uster'
    return { canton: z ? z.canton : null, city };
  };

  // ---- Spots (playgrounds, pools, indoor) ----
  const spots = [];
  const spotById = {};
  const seenSpotIds = new Set();
  for (const s of [...base.map(x => ({ ...x, curated: true })), ...harvested]) {
    if (!s || !s.id || seenSpotIds.has(s.id)) continue;
    seenSpotIds.add(s.id);
    const pl = placeOf(s.zip, s.city);
    if (!pl.canton) continue;
    const item = {
      id: s.id, type: s.type, curated: !!s.curated,
      name: s.name, generic: isGenericName(s.name),
      description: s.curated ? s.description : '', // harvested spots only have placeholder text
      address: s.address, zip: s.zip, city: pl.city, canton: pl.canton,
      lat: s.lat, lng: s.lng, fees: s.curated ? s.fees : '', hours: s.curated ? s.openingHours : '',
      amenities: s.curated ? (s.amenities || []) : [],
      imageUrl: s.imageUrl || ''
    };
    spots.push(item);
    spotById[s.id] = item;
  }

  // Curated detail pages
  const usedSpot = new Set();
  const curatedPages = {};
  for (const s of spots.filter(x => x.curated)) {
    s.slug = uniqueSlug(slugify(`${s.name}-${s.city}`), usedSpot);
    curatedPages[s.slug] = s;
  }

  // Grouped list pages: /{section}/{kanton}/{stadt}
  const sections = {
    spielplaetze: { type: 'playpark', title: 'Spielplätze', singular: 'Spielplatz' },
    schwimmbaeder: { type: 'swimmingpool', title: 'Schwimmbäder & Badis', singular: 'Schwimmbad' },
    'indoor-spielplaetze': { type: 'gamezone', title: 'Indoor-Spielplätze', singular: 'Indoor-Spielplatz' }
  };
  const groups = {}; // section -> canton -> city -> items
  for (const [sec, def] of Object.entries(sections)) {
    groups[sec] = {};
    for (const s of spots.filter(x => x.type === def.type)) {
      const c = (groups[sec][s.canton] ||= {});
      (c[s.city] ||= []).push(s);
    }
  }

  // ---- Hikes ----
  const usedHike = new Set();
  const hikes = {};
  const hikeById = {};
  const hikesByCanton = {};
  for (const h of hikesRaw) {
    if (!h || !h.id) continue;
    const name = h.nameDe || h.name;
    const hk = {
      id: h.id, name, nameEn: h.name, slug: uniqueSlug(slugify(name.split(':')[0] + '-' + (h.city || '')), usedHike),
      canton: h.canton, region: h.region, city: h.city,
      description: h.descriptionDe || h.description || '',
      distanceKm: h.distanceKm, durationText: h.durationText, ascentM: h.ascentM, descentM: h.descentM,
      minEl: h.minElevationM, maxEl: h.maxElevationM, difficulty: DIFF[String(h.difficulty || '').toLowerCase()] || h.difficulty,
      season: h.season, winter: !!h.isWinterTrail, stroller: h.strollerFriendly === 'yes',
      startStop: h.startStop, endStop: h.endStop, officialUrl: h.schweizMobilUrlDe || h.schweizMobilUrlEn || '',
      imageUrl: h.imageUrl || '',
      lat: h.lat, lng: h.lng
    };
    hikes[hk.slug] = hk;
    hikeById[hk.id] = hk;
    (hikesByCanton[hk.canton] ||= []).push(hk);
  }

  const spotsLastMod = gitLastMod(pub, 'base_spots.json', '2026-11-19');
  const hikesLastMod = gitLastMod(pub, 'hikes.json', '2026-11-13');
  const enDates = BLOG_POSTS.filter(p => p.lang !== 'de').map(p => p.updatedAt || p.publishedAt || '2026-11-23').sort();
  const deDates = BLOG_POSTS.filter(p => p.lang === 'de').map(p => p.updatedAt || p.publishedAt || '2026-11-23').sort();
  const latestEnBlogDate = enDates[enDates.length - 1] || '2026-12-01';
  const latestDeBlogDate = deDates[deDates.length - 1] || '2026-12-01';
  const latestBlogDate = [latestEnBlogDate, latestDeBlogDate].sort().pop() || '2026-12-01';

  state = {
    spots, spotById, curatedPages, sections, groups, hikes, hikeById, hikesByCanton,
    spotsLastMod, hikesLastMod, latestEnBlogDate, latestDeBlogDate, latestBlogDate,
    builtAt: latestBlogDate
  };
}

// ---------- HTML ----------
function page({ title, description, canonical, h1, body, noindex, breadcrumbs, lang, extraSchema, ogImage, alternates }) {
  const crumbs = breadcrumbs || [];
  const schemas = [];
  if (crumbs.length) {
    schemas.push({
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: SITE + c[1] }))
    });
  }
  if (extraSchema) {
    if (Array.isArray(extraSchema)) schemas.push(...extraSchema);
    else schemas.push(extraSchema);
  }
  const ld = schemas.map(s => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('');
  const ogImgTag = ogImage ? `<meta property="og:image" content="${esc(ogImage)}">` : '';
  return `<!doctype html><html lang="${lang || 'de'}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-02CHF7C2XK"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-02CHF7C2XK');
</script>
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${canonical}"><meta property="og:type" content="article">${ogImgTag}
<link rel="canonical" href="${SITE}${canonical}">${(alternates && alternates.length) ? '\n' + alternates.map(a => `<link rel="alternate" hreflang="${esc(a.hreflang)}" href="${SITE}${esc(a.href)}">`).join('\n') : ''}${noindex ? '\n<meta name="robots" content="noindex,follow">' : ''}
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" href="/favicon-48x48.png" sizes="48x48">
<link rel="icon" type="image/png" href="/favicon.png" sizes="512x512">
<link rel="apple-touch-icon" href="/favicon.png">${ld}
<style>
:root{--fg:#1d2a33;--muted:#5b6b75;--bg:#f7f9fa;--card:#fff;--acc:#d90429;--acc2:#2a9d8f;--line:#e3e8eb}
*{box-sizing:border-box}body{margin:0;font:16px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:var(--fg);background:var(--bg)}
header,main,footer{max-width:920px;margin:0 auto;padding:16px}
header{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;border-bottom:1px solid var(--line);background:#fff}
header a.brand{display:inline-flex;align-items:center;gap:10px;font-weight:800;color:var(--fg);text-decoration:none;font-size:1.25rem}
header a.brand span{color:var(--acc)}
header a.brand img{width:38px;height:38px;border-radius:50%;object-fit:contain;box-shadow:0 2px 8px rgba(217,4,41,.22)}
header nav{display:flex;gap:14px;flex-wrap:wrap;font-size:.92rem}header nav a{color:var(--fg);text-decoration:none;font-weight:600}header nav a:hover{color:var(--acc)}
nav.bc{font-size:.85rem;color:var(--muted);margin-bottom:8px}nav.bc a{color:var(--muted)}h1{font-size:1.85rem;line-height:1.22;margin:.3em 0 .4em}
.subtitle{font-size:1.08rem;color:var(--muted);margin:0 0 1.2em}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px;margin:16px 0;box-shadow:0 2px 8px rgba(0,0,0,.03)}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:12px 0}.facts div{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px}
.facts b{display:block;font-size:.8rem;color:var(--muted);font-weight:500}ul.list{list-style:none;padding:0}ul.list li{padding:10px 0;border-bottom:1px solid var(--line)}
.btn{display:inline-block;background:var(--acc);color:#fff;padding:9px 16px;border-radius:999px;text-decoration:none;font-weight:600;font-size:.9rem;margin-right:8px;margin-top:6px}
.btn-sec{display:inline-block;background:#eef3f5;color:var(--fg);padding:9px 16px;border-radius:999px;text-decoration:none;font-weight:600;font-size:.9rem;margin-top:6px}
.tags span,.badge{display:inline-block;background:#eef3f5;color:#1d2a33;border-radius:999px;padding:3px 11px;margin:2px;font-size:.82rem;font-weight:600}
.lang-switcher{display:inline-flex;align-items:center;gap:8px;margin:8px 0 16px;padding:6px 14px;background:#fff;border:1px solid var(--line);border-radius:999px;font-size:.88rem;flex-wrap:wrap}
.lang-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:999px;text-decoration:none;font-weight:600;font-size:.85rem;background:#eef3f5;color:var(--fg);border:1px solid transparent}
.lang-pill:hover{background:#e2e8f0}
.lang-pill.active{background:var(--acc);color:#fff}
.rank-badge{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:50%;background:var(--acc);color:#fff;font-weight:800;margin-right:10px;flex-shrink:0}
.spot-guide-card{display:grid;grid-template-columns:260px 1fr;gap:18px;align-items:start}
.spot-gallery{display:flex;flex-direction:column;gap:6px}
.spot-main-wrap{position:relative;border-radius:10px;overflow:hidden;cursor:zoom-in;background:#eef3f5}
.spot-guide-img{width:100%;height:180px;object-fit:cover;display:block;border-radius:10px;background:#eef3f5;transition:transform .2s ease}
.spot-main-wrap:hover .spot-guide-img{transform:scale(1.02)}
.spot-photo-badge{position:absolute;bottom:8px;right:8px;background:rgba(15,23,42,.78);color:#fff;font-size:.73rem;font-weight:700;padding:2px 8px;border-radius:999px;pointer-events:none;backdrop-filter:blur(4px)}
.spot-thumbs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.spot-thumb{width:100%;height:54px;object-fit:cover;border-radius:7px;cursor:pointer;opacity:.7;border:2px solid transparent;background:#eef3f5;transition:opacity .15s,border-color .15s}
.spot-thumb:hover,.spot-thumb.active{opacity:1;border-color:var(--acc)}
.sfk-lb{position:fixed;inset:0;background:rgba(15,23,42,.92);z-index:9999;display:none;align-items:center;justify-content:center;flex-direction:column;padding:20px}
.sfk-lb.open{display:flex}
.sfk-lb img{max-width:92vw;max-height:80vh;object-fit:contain;border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.5)}
.sfk-lb-bar{display:flex;align-items:center;gap:14px;margin-top:14px;color:#fff;font-weight:600;font-size:.92rem}
.sfk-lb-btn{background:rgba(255,255,255,.16);color:#fff;border:none;border-radius:999px;padding:7px 16px;font-size:.95rem;font-weight:700;cursor:pointer}
.sfk-lb-btn:hover{background:rgba(255,255,255,.28)}
.sfk-lb-close{position:absolute;top:16px;right:20px;background:rgba(255,255,255,.16);color:#fff;border:none;width:40px;height:40px;border-radius:50%;font-size:1.3rem;cursor:pointer}
.tip-box{background:#f0fdf4;border-left:4px solid var(--acc2);padding:10px 14px;border-radius:6px;font-size:.92rem;margin:10px 0}
.blog-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin:18px 0}
.blog-card{background:#fff;border:1px solid var(--line);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;text-decoration:none;color:inherit;transition:transform .15s ease,box-shadow .15s ease}
.blog-card:hover{transform:translateY(-3px);box-shadow:0 8px 20px rgba(0,0,0,.08)}
.blog-card img{width:100%;height:160px;object-fit:cover;background:#0f172a}
.blog-card-body{padding:16px;display:flex;flex-direction:column;flex:1}
.blog-card-body h2{font-size:1.12rem;margin:6px 0 8px;line-height:1.3;color:var(--fg)}
.blog-card-body p{font-size:.9rem;color:var(--muted);margin:0 0 12px;flex:1}
.table-wrap{overflow-x:auto;margin:14px 0}
table.guide-table{width:100%;border-collapse:collapse;font-size:.9rem;background:#fff;border-radius:10px;overflow:hidden}
table.guide-table th,table.guide-table td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line)}
table.guide-table th{background:#f1f5f9;font-weight:700;color:var(--fg);white-space:nowrap}
table.guide-table tr:last-child td{border-bottom:none}
@media(max-width:640px){.spot-guide-card{grid-template-columns:1fr}.spot-guide-img{height:190px}h1{font-size:1.45rem}}
a{color:#1b6fa8}.muted{color:var(--muted);font-size:.9rem}footer{color:var(--muted);font-size:.85rem;border-top:1px solid var(--line);margin-top:32px;padding-top:20px}
</style></head><body>
<header>
  <a class="brand" href="/"><img src="/favicon.png" alt="SwissForKids Logo" width="38" height="38">SwissFor<span>Kids</span></a>
  <nav>
    <a href="/">Interactive Map</a>
    <a href="/blog">Family Guides (EN)</a>
    <a href="/de/blog">Ratgeber (DE)</a>
    <a href="/spielplaetze">Spielplätze</a>
    <a href="/schwimmbaeder">Badis &amp; Pools</a>
    <a href="/wandern">Family Hikes</a>
  </nav>
</header>
<main>${crumbs.length ? `<nav class="bc">${crumbs.map(c => `<a href="${c[1]}">${esc(c[0])}</a>`).join(' › ')}</nav>` : ''}
<h1>${esc(h1)}</h1>${body}</main>
<footer><a href="/blog">Family Blog &amp; Top 10 Guides</a> · <a href="/de/blog">Schweizer Familien-Ratgeber (DE)</a> · <a href="/spielplaetze">Spielplätze</a> · <a href="/schwimmbaeder">Schwimmbäder</a> · <a href="/indoor-spielplaetze">Indoor-Spielplätze</a> · <a href="/wandern">Familienwanderungen</a> · <a href="/wandern/kinderwagen">Kinderwagen-Wanderungen</a> · <a href="/wandern/winter">Winterwanderungen</a> · <a href="/stats" rel="nofollow">📊 Stats</a></footer>
<div id="sfk-lb" class="sfk-lb" onclick="if(event.target===this)sfkLbClose()">
  <button type="button" class="sfk-lb-close" onclick="sfkLbClose()" aria-label="Close">&times;</button>
  <img id="sfk-lb-img" src="" alt="">
  <div class="sfk-lb-bar">
    <button type="button" class="sfk-lb-btn" onclick="sfkLbStep(-1)">&larr; Prev</button>
    <span id="sfk-lb-cap"></span>
    <button type="button" class="sfk-lb-btn" onclick="sfkLbStep(1)">Next &rarr;</button>
  </div>
</div>
<script>
(function(){
  var curList=[], curIdx=0, curTitle='';
  window.sfkPickThumb=function(el,idx){
    var gal=el.closest('.spot-gallery');
    if(!gal)return;
    var main=gal.querySelector('.spot-guide-img');
    var badge=gal.querySelector('.spot-photo-badge');
    var list=JSON.parse(gal.getAttribute('data-imgs')||'[]');
    if(main&&list[idx]){main.src=list[idx];gal.setAttribute('data-idx',String(idx));}
    if(badge&&list.length>1){badge.textContent='📷 '+(idx+1)+' / '+list.length;}
    gal.querySelectorAll('.spot-thumb').forEach(function(t,i){t.classList.toggle('active',i===idx);});
  };
  window.sfkOpenLb=function(wrap){
    var gal=wrap.closest('.spot-gallery');
    if(!gal)return;
    curList=JSON.parse(gal.getAttribute('data-imgs')||'[]');
    curIdx=parseInt(gal.getAttribute('data-idx')||'0',10)||0;
    curTitle=gal.getAttribute('data-title')||'';
    if(!curList.length)return;
    sfkRenderLb();
    document.getElementById('sfk-lb').classList.add('open');
  };
  function sfkRenderLb(){
    var img=document.getElementById('sfk-lb-img');
    var cap=document.getElementById('sfk-lb-cap');
    if(img){img.src=curList[curIdx];img.alt=curTitle;}
    if(cap){cap.textContent=curTitle+' ('+(curIdx+1)+' / '+curList.length+')';}
  }
  window.sfkLbStep=function(d){
    if(!curList.length)return;
    curIdx=(curIdx+d+curList.length)%curList.length;
    sfkRenderLb();
  };
  window.sfkLbClose=function(){
    var lb=document.getElementById('sfk-lb');
    if(lb)lb.classList.remove('open');
  };
  document.addEventListener('keydown',function(e){
    var lb=document.getElementById('sfk-lb');
    if(!lb||!lb.classList.contains('open'))return;
    if(e.key==='Escape')sfkLbClose();
    if(e.key==='ArrowLeft')sfkLbStep(-1);
    if(e.key==='ArrowRight')sfkLbStep(1);
  });
})();
</script>
<script src="/analytics-client.js" defer></script>
</body></html>`;
}
const appLink = (param, id, label) => `<p><a class="btn" href="/?${param}=${encodeURIComponent(id)}" rel="nofollow">${esc(label)}</a></p>`;

function spotLine(s) {
  const label = s.generic ? `${TYPE_DE[s.type] || 'Ort'} in ${s.city}` : s.name;
  const href = s.curated ? `/ausflug/${s.slug}` : `/?spot=${encodeURIComponent(s.id)}`;
  const rel = s.curated ? '' : ' rel="nofollow"';
  return `<li><a href="${href}"${rel}>${esc(label)}</a> <span class="muted">${esc(s.zip || '')} ${esc(s.city)}</span></li>`;
}
function sortItems(items) {
  return items.slice().sort((a, b) => (b.curated - a.curated) || (a.generic - b.generic) || a.name.localeCompare(b.name, 'de'));
}

// /spielplaetze , /schwimmbaeder , /indoor-spielplaetze
function sectionHub(sec) {
  const def = state.sections[sec], g = state.groups[sec];
  const rows = Object.keys(g).sort((a, b) => (CANTONS[a] || a).localeCompare(CANTONS[b] || b, 'de')).map(k => {
    const n = Object.values(g[k]).reduce((t, a) => t + a.length, 0);
    return `<li><a href="/${sec}/${slugify(CANTONS[k] || k)}">${esc(def.title)} im Kanton ${esc(CANTONS[k] || k)}</a> <span class="muted">${n}</span></li>`;
  }).join('');
  const total = Object.values(g).flatMap(c => Object.values(c)).reduce((t, a) => t + a.length, 0);
  return page({
    title: `${def.title} in der Schweiz (2026) – ${total} Orte mit Karte & Wetter | SwissForKids`,
    description: `Entdecke ${total} ${def.title} für Kinder in allen Kantonen der Schweiz. Nach Kanton & Gemeinde sortiert, inkl. Live-Wetter, ÖV-Anfahrt & Karte.`,
    canonical: `/${sec}`, h1: `${def.title} in der Schweiz`,
    breadcrumbs: [['Start', '/de'], [def.title, `/${sec}`]],
    body: `<p>Finde ${def.title} für Kinder in deiner Nähe – ${total} Orte in der ganzen Schweiz. Wähle deinen Kanton:</p><ul class="list">${rows}</ul>${appLink('', '', 'Karte mit Umkreissuche öffnen').replace('/?=', '/?')}`
  });
}
function cantonKeyFromSlug(slug) {
  return Object.keys(CANTONS).find(k => slugify(CANTONS[k]) === slug);
}
function sectionCanton(sec, kt) {
  const def = state.sections[sec], cities = state.groups[sec][kt];
  if (!cities) return null;
  const cn = CANTONS[kt], ks = slugify(cn);
  const total = Object.values(cities).reduce((t, a) => t + a.length, 0);
  const cityRows = Object.keys(cities).sort((a, b) => cities[b].length - cities[a].length || a.localeCompare(b, 'de'))
    .map(c => `<li><a href="/${sec}/${ks}/${slugify(c)}">${esc(def.title)} in ${esc(c)}</a> <span class="muted">${cities[c].length}</span></li>`).join('');
  return page({
    title: `${total} ${def.title} im Kanton ${cn} (2026) – Karte & Tipps | SwissForKids`,
    description: `Alle ${total} ${def.title} für Kinder im Kanton ${cn}, nach Gemeinde sortiert. Mit kostenloser Karte, ÖV-Anfahrt und Live-Wettercheck.`,
    canonical: `/${sec}/${ks}`, h1: `${def.title} im Kanton ${cn}`, noindex: total < MIN_ITEMS_TO_INDEX,
    breadcrumbs: [['Start', '/de'], [def.title, `/${sec}`], [cn, `/${sec}/${ks}`]],
    body: `<p>Im Kanton ${esc(cn)} kennen wir ${total} ${esc(def.title)} in ${Object.keys(cities).length} Gemeinden.</p><ul class="list">${cityRows}</ul>`
  });
}
function findCity(sec, kt, citySlug) {
  const cities = state.groups[sec][kt] || {};
  const c = Object.keys(cities).find(x => slugify(x) === citySlug);
  return c ? [c, cities[c]] : [null, null];
}
function sectionCity(sec, kt, citySlug) {
  const def = state.sections[sec];
  const [city, items] = findCity(sec, kt, citySlug);
  if (!city) return null;
  const cn = CANTONS[kt], ks = slugify(cn), n = items.length;
  const named = items.filter(i => !i.generic).slice(0, 3).map(i => i.name);
  const intro = `${n === 1 ? `Ein ${def.singular}` : `${n} ${def.title}`} in ${esc(city)} (Kanton ${esc(cn)})` +
    (named.length ? `, darunter ${named.map(esc).join(', ')}.` : '.') +
    ` Öffne einen Eintrag auf der Karte, um Lage, Anfahrt mit dem ÖV und das aktuelle Wetter zu sehen.`;
  return page({
    title: `${n} ${def.title} in ${city} (${kt}) – Karte & Wetter 2026 | SwissForKids`,
    description: `${n} ${def.title} für Familien in ${city} (${cn}): mit Öffnungszeiten, Preisen, ÖV-Anfahrt und aktuellem Wetter-Check.`,
    canonical: `/${sec}/${ks}/${slugify(city)}`, h1: `${def.title} in ${city}`, noindex: n < MIN_ITEMS_TO_INDEX,
    breadcrumbs: [['Start', '/de'], [def.title, `/${sec}`], [cn, `/${sec}/${ks}`], [city, `/${sec}/${ks}/${slugify(city)}`]],
    body: `<p>${intro}</p><ul class="list">${sortItems(items).map(spotLine).join('')}</ul>`
  });
}
function curatedPage(slug) {
  const s = state.curatedPages[slug];
  if (!s) return null;
  const def = Object.entries(state.sections).find(([, d]) => d.type === s.type) || ['spielplaetze', state.sections.spielplaetze];
  const cn = CANTONS[s.canton], ks = slugify(cn);
  const facts = [['Ort', `${s.zip} ${s.city}`], ['Kanton', cn], s.fees && ['Eintritt', s.fees], s.hours && ['Öffnungszeiten', s.hours]].filter(Boolean)
    .map(([k, v]) => `<div><b>${esc(k)}</b>${esc(v)}</div>`).join('');
  const heroImg = s.imageUrl && !s.imageUrl.includes('unsplash.com/photo-') ? s.imageUrl : '';
  const attractionSchema = {
    '@context': 'https://schema.org',
    '@type': 'TouristAttraction',
    name: s.name,
    description: s.description || `${def[1].singular} für Kinder und Familien in ${s.city} (${cn}).`,
    url: `${SITE}/ausflug/${slug}`,
    image: fullImageUrl(heroImg),
    isAccessibleForFree: !s.fees || /free|gratis|kostenlos/i.test(s.fees),
    address: {
      '@type': 'PostalAddress',
      streetAddress: s.address || undefined,
      postalCode: String(s.zip || ''),
      addressLocality: s.city,
      addressRegion: cn,
      addressCountry: 'CH'
    },
    geo: (s.lat != null && s.lng != null) ? { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lng } : undefined
  };
  const isFree = !s.fees || /free|gratis|kostenlos/i.test(s.fees);
  const spotFaq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Wo befindet sich ${s.name}?`,
        acceptedAnswer: { '@type': 'Answer', text: `${s.name} liegt in ${s.zip} ${s.city} (Kanton ${cn})${s.address ? `, Adresse: ${s.address}` : ''}.` }
      },
      {
        '@type': 'Question',
        name: `Was kostet der Eintritt bei ${s.name}?`,
        acceptedAnswer: { '@type': 'Answer', text: s.fees ? `Eintritt / Kosten: ${s.fees}.` : `${s.name} ist voraussichtlich kostenlos bzw. öffentlich zugänglich.` }
      },
      {
        '@type': 'Question',
        name: `Welche Infrastruktur gibt es vor Ort?`,
        acceptedAnswer: { '@type': 'Answer', text: `${s.amenities && s.amenities.length ? `Ausstattung: ${s.amenities.join(', ')}. ` : ''}${s.hours ? `Öffnungszeiten: ${s.hours}.` : 'Auf der SwissForKids-Karte findest du Live-Wetter und SBB-ÖV-Verbindungen.'}` }
      }
    ]
  };
  return page({
    title: `${s.name}, ${s.city} – ${TYPE_DE[s.type] || 'Ausflug'} (${isFree ? 'Gratis' : 'Infos & ÖV'}) | SwissForKids`,
    description: `${s.name} in ${s.city} (${cn}): ${(s.description || '').slice(0, 115)} Jetzt mit Karte, ÖV & Live-Wetter entdecken.`,
    canonical: `/ausflug/${slug}`, h1: `${s.name}, ${s.city}`,
    ogImage: fullImageUrl(heroImg),
    extraSchema: [attractionSchema, spotFaq],
    breadcrumbs: [['Start', '/de'], [def[1].title, `/${def[0]}`], [cn, `/${def[0]}/${ks}`], [s.name, `/ausflug/${slug}`]],
    body: `${heroImg ? `<p><img src="${esc(heroImg)}" alt="${esc(s.name)}" style="width:100%;max-height:360px;object-fit:cover;border-radius:12px" loading="lazy" referrerpolicy="no-referrer"></p>` : ''}
<div class="facts">${facts}</div>${s.description ? `<div class="card"><p>${esc(s.description)}</p></div>` : ''}
${s.amenities.length ? `<p class="tags">${s.amenities.map(a => `<span>${esc(a)}</span>`).join('')}</p>` : ''}
<p>Adresse: ${esc(s.address || '')}</p>${appLink('spot', s.id, 'Auf der Karte öffnen – mit Wetter & ÖV')}
<p><a href="/${def[0]}/${ks}/${slugify(s.city)}">Weitere ${esc(def[1].title)} in ${esc(s.city)}</a> · <a href="/${def[0]}/${ks}">Alle ${esc(def[1].title)} im Kanton ${esc(cn)}</a></p>`
  });
}

// ---- Hikes ----
function hikeLine(h) {
  return `<li><a href="/wandern/${h.slug}">${esc(h.name)}</a> <span class="muted">${h.distanceKm ?? '?'} km · ${esc(h.durationText || '')} · ${esc(h.difficulty || '')}${h.stroller ? ' · Kinderwagen' : ''}${h.winter ? ' · Winter' : ''}</span></li>`;
}
function hikeList({ title, h1, canonical, intro, items, crumbs }) {
  const sorted = items.slice().sort((a, b) => (a.distanceKm || 99) - (b.distanceKm || 99));
  return page({ title, description: intro.slice(0, 155), canonical, h1, noindex: items.length < MIN_ITEMS_TO_INDEX, breadcrumbs: crumbs,
    body: `<p>${esc(intro)}</p><ul class="list">${sorted.map(hikeLine).join('')}</ul>` });
}
function hikesHub() {
  const rows = Object.keys(state.hikesByCanton).sort((a, b) => (CANTONS[a] || a).localeCompare(CANTONS[b] || b, 'de'))
    .map(k => `<li><a href="/wandern/kanton/${slugify(CANTONS[k] || k)}">Familienwanderungen im Kanton ${esc(CANTONS[k] || k)}</a> <span class="muted">${state.hikesByCanton[k].length}</span></li>`).join('');
  const n = Object.keys(state.hikes).length;
  return page({
    title: `Familienwanderungen in der Schweiz – ${n} Routen | SwissForKids`,
    description: `${n} Wanderungen für Familien in der Schweiz: mit Distanz, Höhenmetern, Dauer, ÖV-Anreise, Kinderwagen- und Winterwanderwegen.`,
    canonical: '/wandern', h1: 'Familienwanderungen in der Schweiz', breadcrumbs: [['Start', '/'], ['Wandern', '/wandern']],
    body: `<p><a href="/wandern/kinderwagen">Kinderwagentaugliche Wanderungen</a> · <a href="/wandern/winter">Winterwanderungen</a></p><ul class="list">${rows}</ul>`
  });
}
function hikePage(slug) {
  const h = state.hikes[slug];
  if (!h) return null;
  const cn = CANTONS[h.canton] || h.canton;
  const f = [['Distanz', h.distanceKm != null && `${h.distanceKm} km`], ['Dauer', h.durationText], ['Schwierigkeit', h.difficulty],
    ['Aufstieg / Abstieg', h.ascentM != null && `↑ ${h.ascentM} m / ↓ ${h.descentM} m`], ['Höhe', h.minEl != null && `${h.minEl}–${h.maxEl} m ü. M.`],
    ['Saison', h.season], ['Start', h.startStop], ['Ziel', h.endStop], ['Kinderwagen', h.stroller ? 'geeignet' : 'nicht empfohlen'],
    ['Winterwanderweg', h.winter ? 'ja' : null]].filter(x => x[1]).map(([k, v]) => `<div><b>${k}</b>${esc(v)}</div>`).join('');
  const heroImg = h.imageUrl && !h.imageUrl.includes('unsplash.com/photo-') ? h.imageUrl : '';
  const hikeSchema = {
    '@context': 'https://schema.org',
    '@type': 'TouristAttraction',
    name: h.name,
    description: h.description,
    url: `${SITE}/wandern/${slug}`,
    image: fullImageUrl(heroImg),
    address: { '@type': 'PostalAddress', addressLocality: h.city || h.startStop || undefined, addressRegion: cn, addressCountry: 'CH' },
    geo: (h.lat != null && h.lng != null) ? { '@type': 'GeoCoordinates', latitude: h.lat, longitude: h.lng } : undefined
  };
  const hikeFaq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Wie lang und schwierig ist die Wanderung ${h.name}?`,
        acceptedAnswer: { '@type': 'Answer', text: `Distanz: ${h.distanceKm ?? '?'} km, Dauer: ${h.durationText || 'ca. 1–3 Std.'}, Schwierigkeit: ${h.difficulty || 'Familienwanderung'}.` }
      },
      {
        '@type': 'Question',
        name: `Ist ${h.name} kinderwagentauglich?`,
        acceptedAnswer: { '@type': 'Answer', text: h.stroller ? `Ja, ${h.name} ist als kinderwagentaugliche Familienwanderung markiert.` : `Nein, diese Route wird mit dem Kinderwagen nicht empfohlen (Kraxe oder Trage mitnehmen).` }
      },
      {
        '@type': 'Question',
        name: `Wie erfolgt die ÖV-Anreise nach ${h.name}?`,
        acceptedAnswer: { '@type': 'Answer', text: `${h.startStop ? `Start-Haltestelle: ${h.startStop}` : `Region ${h.city || cn}`}${h.endStop ? `, Ziel: ${h.endStop}` : ''}. Aktuelle SBB-Verbindungen sind direkt auf SwissForKids verlinkt.` }
      }
    ]
  };
  return page({
    title: `${h.name} (${h.distanceKm} km${h.stroller ? ' · Kinderwagen' : ''}${h.winter ? ' · Winter' : ''}) – Familienwanderung | SwissForKids`,
    description: `${h.name} im Kanton ${cn}: ${h.distanceKm} km, ${h.durationText}, ${h.difficulty}. Mit ÖV-Anreise, Höhenprofil & Wettercheck.`,
    canonical: `/wandern/${slug}`, h1: h.name,
    ogImage: fullImageUrl(heroImg),
    extraSchema: [hikeSchema, hikeFaq],
    breadcrumbs: [['Start', '/de'], ['Wandern', '/wandern'], [cn, `/wandern/kanton/${slugify(cn)}`], [h.name, `/wandern/${slug}`]],
    body: `${heroImg ? `<p><img src="${esc(heroImg)}" alt="${esc(h.name)}" style="width:100%;max-height:360px;object-fit:cover;border-radius:12px" loading="lazy" referrerpolicy="no-referrer"></p>` : ''}
<div class="facts">${f}</div><div class="card"><p>${esc(h.description)}</p></div>
${appLink('hike', h.id, 'Route, Höhenprofil & ÖV-Verbindung öffnen')}
${h.officialUrl ? `<p class="muted">Offizielle Routeninfo: <a href="${esc(h.officialUrl)}" rel="nofollow noopener">${esc(new URL(h.officialUrl).hostname)}</a></p>` : ''}
<p><a href="/wandern/kanton/${slugify(cn)}">Weitere Familienwanderungen im Kanton ${esc(cn)}</a> · <a href="/wandern">Alle Schweizer Familienwanderungen</a></p>`
  });
}

// ---- Blog & Family Guides ----
function blogHub(lang = 'en') {
  const isDe = lang === 'de';
  const dePosts = BLOG_POSTS.filter(p => p.lang === 'de');
  const enPosts = BLOG_POSTS.filter(p => p.lang !== 'de');
  const displayedPosts = isDe ? dePosts : enPosts;

  const cards = displayedPosts.map(post => {
    const firstItem = post.items && post.items[0];
    const refSpot = firstItem && (firstItem.spotId ? state.spotById[firstItem.spotId] : (firstItem.hikeId ? state.hikeById[firstItem.hikeId] : null));
    const imgUrl = (firstItem && firstItem.imageUrl) || (refSpot && refSpot.imageUrl) || post.heroImage || '/favicon.png';
    const cardHref = post.lang === 'de' ? `/de/blog/${esc(post.slug)}` : `/blog/${esc(post.slug)}`;
    return `<a class="blog-card" href="${cardHref}">
      <img src="${esc(imgUrl)}" alt="${esc(post.title)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='/favicon.png'">
      <div class="blog-card-body">
        <div><span class="badge">${esc(post.category)}</span> <span class="muted" style="font-size:.8rem">${esc(post.readTime)}</span></div>
        <h2>${esc(post.title)}</h2>
        <p>${esc(post.subtitle)}</p>
        <span style="color:var(--acc);font-weight:700;font-size:.88rem">${isDe ? 'Ratgeber lesen &rarr;' : 'Read Guide &rarr;'}</span>
      </div>
    </a>`;
  }).join('');

  const alternates = [
    { hreflang: 'en', href: '/blog' },
    { hreflang: 'de-CH', href: '/de/blog' },
    { hreflang: 'de', href: '/de/blog' },
    { hreflang: 'x-default', href: '/blog' }
  ];

  const langSwitcherHtml = `<div class="lang-switcher">
    <span class="muted">${isDe ? 'Sprache:' : 'Language:'}</span>
    <a class="lang-pill ${!isDe ? 'active' : ''}" href="/blog">🇬🇧 English (${enPosts.length})</a>
    <a class="lang-pill ${isDe ? 'active' : ''}" href="/de/blog">🇨🇭 Deutsch (${dePosts.length})</a>
  </div>`;

  const title = isDe
    ? 'Schweizer Familien-Ratgeber & Guides (Spielplätze, Schlechtwetter, Thermalbäder) | SwissForKids'
    : 'Swiss Family Blog & Guides (Playparks, Hiking, Mineral Baths & Sledging) | SwissForKids';
  const description = isDe
    ? 'Praxisnahe Familien-Ratgeber für die Schweiz: Die besten Schlechtwetter-Ausflüge in Zürich, Indoor-Spielplätze in Bern, Basel & Luzern und die schönsten Thermalbäder mit echten Altersregeln.'
    : 'Honest, family-tested guides in Switzerland: playparks in Zürich, Lucerne & Interlaken, summer/autumn/winter hikes, mineral baths with real age rules, and sledging runs by distance & price.';
  const canonical = isDe ? '/de/blog' : '/blog';
  const h1 = isDe ? 'Schweizer Familien-Ratgeber & Guides' : 'Swiss Family Blog & Guides';
  const breadcrumbs = isDe
    ? [['Start', '/'], ['Ratgeber & Blog', '/de/blog']]
    : [['Home', '/'], ['Family Guides & Blog', '/blog']];

  return page({
    lang: isDe ? 'de' : 'en',
    title,
    description,
    canonical,
    h1,
    alternates,
    breadcrumbs,
    body: `${langSwitcherHtml}
    <p class="subtitle">${isDe
      ? 'Praktische, von Eltern getestete Empfehlungen für Schweizer Familienausflüge – mit echten ÖV-Verbindungen, Preis-Checks und direkten Kartenlinks.'
      : 'Practical, parent-tested guides to Switzerland\'s best playgrounds, seasonal hiking trails, mineral baths, and winter sledging runs — complete with SBB tips, honest price checks, and direct map links.'}</p>
    <div class="blog-grid">${cards}</div>
    <div class="card" style="margin-top:28px">
      <h2 style="margin-top:0">${isDe ? 'Entdecke über 6\'300 Ausflugsziele & 1\'481 Wanderungen' : 'Browse All 6,300+ Kids Spots & 1,481 Hikes by Region'}</h2>
      <p>${isDe ? 'Nutze unsere interaktive Karte mit Live-MeteoSchweiz-Wettercheck oder stöbere in den kantonalen Verzeichnissen:' : 'Use our interactive map with live MeteoSwiss weather suitability checks or browse our canton directories:'}</p>
      <p>
        <a class="btn" href="/">${isDe ? 'Interaktive Karte &amp; Wetterfinder' : 'Open Interactive Map &amp; Weather Finder'}</a>
        <a class="btn-sec" href="/spielplaetze">${isDe ? 'Alle Spielplätze nach Kanton' : 'All Playgrounds by Canton'}</a>
        <a class="btn-sec" href="/schwimmbaeder">${isDe ? 'Alle Schwimmbäder &amp; Badis' : 'All Swimming Pools &amp; Badis'}</a>
        <a class="btn-sec" href="/wandern">${isDe ? 'Alle 1\'481 Familienwanderungen' : 'All 1,481 Family Hikes'}</a>
      </p>
    </div>`
  });
}

function blogPostPage(slug, requestedLang) {
  const post = BLOG_POSTS.find(p => p.slug === slug);
  if (!post) return null;

  const postLang = post.lang || 'en';
  const isDe = postLang === 'de';

  let translationPost = null;
  if (post.translationSlug) {
    translationPost = BLOG_POSTS.find(p => p.slug === post.translationSlug);
  }

  const enSlug = isDe ? (translationPost ? translationPost.slug : null) : post.slug;
  const deSlug = isDe ? post.slug : (translationPost ? translationPost.slug : null);

  const canonical = isDe ? `/de/blog/${post.slug}` : `/blog/${post.slug}`;
  const alternates = [];
  if (enSlug) {
    alternates.push({ hreflang: 'en', href: `/blog/${enSlug}` });
  }
  if (deSlug) {
    alternates.push({ hreflang: 'de-CH', href: `/de/blog/${deSlug}` });
    alternates.push({ hreflang: 'de', href: `/de/blog/${deSlug}` });
  }
  if (enSlug) {
    alternates.push({ hreflang: 'x-default', href: `/blog/${enSlug}` });
  }

  let langSwitcherHtml = '';
  if (translationPost) {
    const enUrl = isDe ? `/blog/${translationPost.slug}` : `/blog/${post.slug}`;
    const deUrl = isDe ? `/de/blog/${post.slug}` : `/de/blog/${translationPost.slug}`;
    langSwitcherHtml = `<div class="lang-switcher">
      <span class="muted">${isDe ? 'Sprache:' : 'Language:'}</span>
      <a class="lang-pill ${isDe ? 'active' : ''}" href="${esc(deUrl)}">🇨🇭 Deutsch</a>
      <a class="lang-pill ${!isDe ? 'active' : ''}" href="${esc(enUrl)}">🇬🇧 English</a>
    </div>`;
  }

  const locationLabel = isDe ? '📍 Standort &amp; Anreise:' : '📍 Location &amp; Getting There:';
  const tipLabel = isDe ? '💡 Familien-Tipp:' : '💡 Parent Tip:';
  const factSheetLabel = (isHike) => isDe ? (isHike ? 'Routen-Details' : 'Ausflugsziel-Details') : (isHike ? 'Route Fact Sheet' : 'Spot Fact Sheet');

  const itemCards = post.items.map(item => {
    const isHike = !!item.hikeId;
    const ref = isHike ? state.hikeById[item.hikeId] : (item.spotId ? state.spotById[item.spotId] : null);
    const imgUrl = item.imageUrl || (ref && ref.imageUrl) || post.heroImage || '';
    const mapHref = item.hikeId
      ? `/?hike=${encodeURIComponent(item.hikeId)}`
      : (item.eventId
        ? `/?event=${encodeURIComponent(item.eventId)}`
        : (item.spotId ? `/?spot=${encodeURIComponent(item.spotId)}` : (item.actionHref || '/')));
    const seoHref = ref && ref.slug ? (isHike ? `/wandern/${ref.slug}` : (ref.curated ? `/ausflug/${ref.slug}` : null)) : null;

    const primaryLabel = isDe
      ? (item.hikeId ? 'Wanderroute &amp; SBB' : (item.spotId ? 'Auf interaktiver Karte öffnen' : (item.actionLabel || 'Auf Karte ansehen')))
      : (item.hikeId ? 'Open Trail Map, Elevation &amp; SBB' : (item.spotId ? 'Open on Interactive Map &amp; Weather' : (item.actionLabel || 'Explore on Interactive Map')));

    const mapRel = mapHref.startsWith('/?') ? ' rel="nofollow"' : '';
    const imgLinkHref = seoHref || mapHref;
    const imgLinkRel = (!seoHref && mapHref.startsWith('/?')) ? ' rel="nofollow"' : '';

    const imgs = (Array.isArray(item.images) && item.images.length > 0)
      ? item.images
      : (imgUrl ? [imgUrl] : []);
    const primaryImg = imgs[0] || imgUrl;
    const galleryBlock = primaryImg ? `<div class="spot-gallery" data-imgs="${esc(JSON.stringify(imgs))}" data-idx="0" data-title="${esc(item.name)}">
          <div class="spot-main-wrap" onclick="sfkOpenLb(this)" title="${isDe ? 'Foto vergrössern' : 'Click to enlarge photos'}">
            <img class="spot-guide-img" src="${esc(primaryImg)}" alt="${esc(item.name)}" loading="lazy" onerror="this.onerror=null;this.src='/favicon.png';this.style.objectFit='contain';this.style.padding='18px'">
            ${imgs.length > 1 ? `<span class="spot-photo-badge">📷 1 / ${imgs.length}</span>` : ''}
          </div>
          ${imgs.length > 1 ? `<div class="spot-thumbs">${imgs.slice(0, 4).map((u, idx) =>
            `<img class="spot-thumb${idx === 0 ? ' active' : ''}" src="${esc(u)}" alt="${esc(item.name)} ${idx + 1}" loading="lazy" onclick="sfkPickThumb(this,${idx})" onerror="this.style.display='none'">`
          ).join('')}</div>` : ''}
        </div>` : '';

    return `<article class="card" id="rank-${item.rank}">
      <div style="display:flex;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px">
        <span class="rank-badge">${item.rank}</span>
        <h2 style="margin:0;font-size:1.28rem;flex:1">${esc(item.name)}</h2>
        <span class="badge">${esc(item.badge)}</span>
      </div>
      <div class="spot-guide-card">
        ${galleryBlock}
        <div>
          <p class="muted" style="margin:0 0 8px"><strong>${locationLabel}</strong> ${esc(item.location)}</p>
          <p style="margin:0 0 10px">${esc(item.summary)}</p>
          ${item.tip ? `<div class="tip-box"><strong>${tipLabel}</strong> ${esc(item.tip)}</div>` : ''}
          <div>
            <a class="btn" href="${mapHref}"${mapRel}>${primaryLabel}</a>
            ${seoHref ? `<a class="btn-sec" href="${seoHref}">${factSheetLabel(isHike)}</a>` : ''}
          </div>
        </div>
      </div>
    </article>`;
  }).join('');

  const tableHtml = post.table ? `<div class="card">
    <h2 style="margin-top:0;font-size:1.15rem">${esc(post.table.title || (isDe ? 'Schnellvergleich' : 'Quick Comparison'))}</h2>
    <div class="table-wrap"><table class="guide-table">
      <thead><tr>${post.table.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${post.table.rows.map(row => `<tr>${row.map((cell, i) => `<td>${i === 0 ? `<strong>${esc(cell)}</strong>` : esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>
  </div>` : '';

  const otherPosts = BLOG_POSTS.filter(p => (p.lang || 'en') === postLang && p.slug !== slug).map(p => {
    const postHref = isDe ? `/de/blog/${esc(p.slug)}` : `/blog/${esc(p.slug)}`;
    return `<li><a href="${postHref}"><strong>${esc(p.title)}</strong></a> <span class="muted">(${esc(p.category)})</span></li>`;
  }).join('');

  const relatedLinks = (post.internalLinks || []).map(l =>
    `<a class="btn-sec" href="${esc(l.href)}" style="margin-right:8px">${esc(l.label)}</a>`
  ).join('');

  const firstItem = post.items[0];
  const firstRef = firstItem && (firstItem.spotId ? state.spotById[firstItem.spotId] : (firstItem.hikeId ? state.hikeById[firstItem.hikeId] : null));
  const rawOgImage = (firstItem && firstItem.imageUrl) || (firstRef && firstRef.imageUrl) || post.heroImage;
  const ogImage = fullImageUrl(rawOgImage);
  const postDate = post.updatedAt || post.publishedAt || state.latestBlogDate;

  const extraSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.metaDescription,
      datePublished: post.publishedAt,
      dateModified: postDate,
      author: { '@type': 'Organization', name: 'SwissForKids', url: SITE },
      publisher: { '@type': 'Organization', name: 'SwissForKids', url: SITE },
      mainEntityOfPage: `${SITE}${canonical}`,
      image: ogImage ? [ogImage] : undefined,
      inLanguage: isDe ? 'de-CH' : 'en'
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: post.title,
      numberOfItems: post.items.length,
      itemListElement: post.items.map(it => {
        const ref = it.hikeId ? state.hikeById[it.hikeId] : (it.spotId ? state.spotById[it.spotId] : null);
        const seoUrl = ref && ref.slug ? (it.hikeId ? `${SITE}/wandern/${ref.slug}` : (ref.curated ? `${SITE}/ausflug/${ref.slug}` : null)) : null;
        const cleanAction = (it.actionHref && !it.actionHref.startsWith('/?')) ? `${SITE}${it.actionHref}` : null;
        return {
          '@type': 'ListItem',
          position: it.rank,
          name: it.name,
          description: it.summary,
          url: seoUrl || cleanAction || `${SITE}${canonical}#rank-${it.rank}`
        };
      })
    },
    ...(post.items.length >= 2 ? [{
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: isDe ? `Welche sind die Top-Empfehlungen für «${post.title}»?` : `What are the top recommendations in "${post.title}"?`,
          acceptedAnswer: { '@type': 'Answer', text: post.items.slice(0, 3).map(x => `${x.rank}. ${x.name} (${x.badge})`).join(' · ') }
        },
        {
          '@type': 'Question',
          name: isDe ? `Gibt es ÖV-Verbindungen und Kartenlinks für diese Ausflüge?` : `Are public transit directions and map links included?`,
          acceptedAnswer: { '@type': 'Answer', text: isDe ? 'Ja, jeder Eintrag enthält den Standort, aktuelle Tipps sowie einen direkten Link auf die interaktive SwissForKids-Karte mit Live-Wetter und SBB-Haltestellen.' : 'Yes, every entry includes location details, parent tips, and a direct link to the interactive SwissForKids map with live weather and SBB stops.' }
        }
      ]
    }] : [])
  ];

  const breadcrumbs = isDe
    ? [['Start', '/de'], ['Ratgeber & Blog', '/de/blog'], [post.title, canonical]]
    : [['Home', '/'], ['Family Guides & Blog', '/blog'], [post.title, canonical]];

  return page({
    lang: isDe ? 'de' : 'en',
    title: `${post.title} | SwissForKids`,
    description: post.metaDescription,
    canonical,
    alternates,
    h1: post.title,
    ogImage,
    extraSchema,
    breadcrumbs,
    body: `${langSwitcherHtml}
    <p class="subtitle">${esc(post.subtitle)}</p>
    <p><span class="badge">${esc(post.category)}</span> <span class="muted">${isDe ? 'Veröffentlicht' : 'Published'} ${esc(postDate)} &bull; ${esc(post.readTime)}</span></p>
    <div class="card"><p style="margin:0;font-size:1.03rem">${esc(post.intro)}</p></div>
    ${tableHtml}
    ${itemCards}
    ${relatedLinks ? `<div class="card"><h3>${isDe ? 'Mehr in dieser Kategorie entdecken' : 'Explore More in This Category'}</h3><p>${relatedLinks}</p></div>` : ''}
    <div class="card">
      <h3 style="margin-top:0">${isDe ? 'Weitere Schweizer Familien-Ratgeber' : 'More Swiss Family Guides'}</h3>
      <ul class="list">${otherPosts}</ul>
      <p><a class="btn" href="${isDe ? '/de/blog' : '/blog'}">${isDe ? 'Alle Ratgeber ansehen' : 'View All Family Guides'}</a> <a class="btn-sec" href="/">${isDe ? 'Interaktive Karte öffnen' : 'Open Interactive Map'}</a></p>
    </div>`
  });
}

function deHomePage() {
  const totalSpots = Object.keys(state.spotById).length;
  const totalHikes = Object.keys(state.hikes).length;
  const dePosts = BLOG_POSTS.filter(p => p.lang === 'de').slice(0, 6).map(p =>
    `<li><a href="/de/blog/${esc(p.slug)}"><strong>${esc(p.title)}</strong></a> <span class="muted">(${esc(p.category)})</span></li>`
  ).join('');
  const topCantons = ['zuerich', 'bern', 'luzern', 'basel-stadt', 'aargau', 'st-gallen', 'zug', 'graubuenden'];
  const cantonLinks = topCantons.map(ks => {
    const kt = cantonKeyFromSlug(ks);
    const cn = kt ? CANTONS[kt] : ks;
    return `<a class="btn-sec" href="/spielplaetze/${ks}" style="margin:4px 6px 4px 0">Spielplätze ${esc(cn)}</a>`;
  }).join('');
  const deFaq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Was findet man auf SwissForKids?',
        acceptedAnswer: { '@type': 'Answer', text: `Über ${totalSpots} Spielplätze, Schwimmbäder & Indoorspielplätze sowie ${totalHikes} Familienwanderungen in allen 26 Schweizer Kantonen – inklusive Live-Wettercheck und ÖV-Verbindungen.` }
      },
      {
        '@type': 'Question',
        name: 'Ist die Nutzung von SwissForKids kostenlos?',
        acceptedAnswer: { '@type': 'Answer', text: 'Ja, die interaktive Karte, der Wetter-Finder, die Wanderprofile und alle Familien-Ratgeber sind komplett kostenlos nutzbar.' }
      },
      {
        '@type': 'Question',
        name: 'Gibt es auch Tipps für Regentage und Kinderwagen-Ausflüge?',
        acceptedAnswer: { '@type': 'Answer', text: 'Ja! Es gibt eigene Verzeichnisse für Indoorspielplätze, Hallenbäder, kinderwagentaugliche Wanderungen, Winterwanderungen sowie Familiencafés mit Spielecke.' }
      }
    ]
  };
  return page({
    lang: 'de',
    title: `SwissForKids Schweiz (2026) – ${totalSpots}+ Spielplätze, Familienwanderungen & Badis`,
    description: `Entdecke ${totalSpots}+ Spielplätze, ${totalHikes} Familienwanderungen, Schwimmbäder, Indoorspielplätze & Cafés mit Spielecke in der ganzen Schweiz – mit Live-Wetter & ÖV.`,
    canonical: '/de',
    alternates: [
      { hreflang: 'de-CH', href: '/de' },
      { hreflang: 'de', href: '/de' },
      { hreflang: 'en', href: '/' },
      { hreflang: 'x-default', href: '/' }
    ],
    h1: 'Familienausflüge, Spielplätze & Wanderungen in der Schweiz',
    ogImage: `${SITE}/images/blogs/spot-spot-16-3.jpg`,
    extraSchema: [
      { '@context': 'https://schema.org', '@type': 'WebSite', name: 'SwissForKids Schweiz', url: `${SITE}/de`, inLanguage: 'de-CH' },
      deFaq
    ],
    breadcrumbs: [['Start (DE)', '/de']],
    body: `<div class="lang-switcher">
      <span class="muted">Sprache:</span>
      <a class="lang-pill active" href="/de">🇨🇭 Deutsch</a>
      <a class="lang-pill" href="/">🇬🇧 English (Interactive Map)</a>
    </div>
    <p class="subtitle">Finde geprüfte Ausflugsziele für Kinder in deiner Nähe – inklusive Live-MeteoSchweiz-Wettercheck, Kinderwagen-Filter und SBB-Haltestellen.</p>
    <p><a class="btn" href="/">Interaktive Schweizer Karte &amp; Wetterfinder öffnen</a> <a class="btn-sec" href="/de/blog">Alle Familien-Ratgeber (DE)</a></p>
    <div class="card">
      <h2 style="margin-top:0">Nach Kategorie entdecken</h2>
      <p>
        <a class="btn-sec" href="/spielplaetze">Spielplätze in der Schweiz</a>
        <a class="btn-sec" href="/schwimmbaeder">Schwimmbäder &amp; Badis</a>
        <a class="btn-sec" href="/indoor-spielplaetze">Indoorspielplätze (Regentage)</a>
        <a class="btn-sec" href="/wandern">Alle ${totalHikes} Familienwanderungen</a>
        <a class="btn-sec" href="/wandern/kinderwagen">Kinderwagen-Wanderungen</a>
        <a class="btn-sec" href="/wandern/winter">Winterwanderungen</a>
      </p>
    </div>
    <div class="card">
      <h2 style="margin-top:0">Spielplätze nach Kanton</h2>
      <p>${cantonLinks}</p>
    </div>
    <div class="card">
      <h2 style="margin-top:0">Aktuelle Familien-Ratgeber</h2>
      <ul class="list">${dePosts}</ul>
      <p><a href="/de/blog">Alle Schweizer Familien-Ratgeber anzeigen →</a></p>
    </div>`
  });
}

// ---------- Routing ----------
function render(pathname) {
  const p = decodeURIComponent(pathname).replace(/\/+$/, '') || '/';
  const parts = p.split('/').filter(Boolean);
  if (!parts.length) return null;
  const [a, b, c] = parts;

  if (a === 'de' && parts.length === 1) return deHomePage();
  if (a === 'de' && b === 'blog') {
    if (parts.length === 2) return blogHub('de');
    if (parts.length === 3) return blogPostPage(c, 'de');
    return null;
  }
  if (a === 'blog') {
    if (parts.length === 1) return blogHub('en');
    if (parts.length === 2) {
      const p = BLOG_POSTS.find(x => x.slug === b);
      if (p && p.lang === 'de') return blogPostPage(b, 'de');
      return blogPostPage(b, 'en');
    }
    return null;
  }
  if (state.sections[a]) {
    if (parts.length === 1) return sectionHub(a);
    const kt = cantonKeyFromSlug(b);
    if (!kt) return null;
    if (parts.length === 2) return sectionCanton(a, kt);
    if (parts.length === 3) return sectionCity(a, kt, c);
    return null;
  }
  if (a === 'ausflug' && parts.length === 2) return curatedPage(b);
  if (a === 'wandern') {
    const all = Object.values(state.hikes);
    if (parts.length === 1) return hikesHub();
    if (b === 'kinderwagen' && parts.length === 2) return hikeList({
      title: `Kinderwagen-Wanderungen in der Schweiz – ${all.filter(h => h.stroller).length} Routen | SwissForKids`,
      h1: 'Kinderwagentaugliche Wanderungen in der Schweiz', canonical: '/wandern/kinderwagen',
      intro: 'Wanderungen mit Kinderwagen: Routen auf befestigten oder gut begehbaren Wegen, mit Distanz, Dauer und ÖV-Anreise.',
      items: all.filter(h => h.stroller), crumbs: [['Start', '/'], ['Wandern', '/wandern'], ['Kinderwagen', '/wandern/kinderwagen']] });
    if (b === 'winter' && parts.length === 2) return hikeList({
      title: `Winterwanderungen mit Kindern – ${all.filter(h => h.winter).length} Winterwanderwege | SwissForKids`,
      h1: 'Winterwanderungen mit Kindern in der Schweiz', canonical: '/wandern/winter',
      intro: 'Präparierte Winterwanderwege für Familien in der ganzen Schweiz, mit Distanz, Dauer und Anreise mit dem ÖV.',
      items: all.filter(h => h.winter), crumbs: [['Start', '/'], ['Wandern', '/wandern'], ['Winter', '/wandern/winter']] });
    if (b === 'kanton' && parts.length === 3) {
      const kt = cantonKeyFromSlug(c);
      if (!kt || !state.hikesByCanton[kt]) return null;
      const cn = CANTONS[kt];
      return hikeList({ title: `Familienwanderungen im Kanton ${cn} – ${state.hikesByCanton[kt].length} Routen | SwissForKids`,
        h1: `Familienwanderungen im Kanton ${cn}`, canonical: `/wandern/kanton/${c}`,
        intro: `${state.hikesByCanton[kt].length} Wanderungen für Familien im Kanton ${cn}, sortiert nach Länge – mit Höhenmetern, Dauer und ÖV-Anreise.`,
        items: state.hikesByCanton[kt], crumbs: [['Start', '/'], ['Wandern', '/wandern'], [cn, `/wandern/kanton/${c}`]] });
    }
    if (parts.length === 2) return hikePage(b);
  }
  return null;
}

function buildSitemapBuckets() {
  const core = [
    { loc: '/', lastmod: state.latestBlogDate },
    { loc: '/de', lastmod: state.latestDeBlogDate },
    { loc: '/blog', lastmod: state.latestEnBlogDate }
  ];
  if (BLOG_POSTS.some(p => p.lang === 'de')) {
    core.push({ loc: '/de/blog', lastmod: state.latestDeBlogDate });
  }
  for (const p of BLOG_POSTS) {
    const loc = p.lang === 'de' ? `/de/blog/${p.slug}` : `/blog/${p.slug}`;
    core.push({ loc, lastmod: p.updatedAt || p.publishedAt || state.latestBlogDate });
  }
  for (const sec of Object.keys(state.groups)) {
    core.push({ loc: `/${sec}`, lastmod: state.spotsLastMod });
  }
  core.push(
    { loc: '/wandern', lastmod: state.hikesLastMod },
    { loc: '/wandern/kinderwagen', lastmod: state.hikesLastMod },
    { loc: '/wandern/winter', lastmod: state.hikesLastMod }
  );

  const spots = [];
  for (const slug of Object.keys(state.curatedPages)) {
    spots.push({ loc: `/ausflug/${slug}`, lastmod: state.spotsLastMod });
  }
  for (const [sec, g] of Object.entries(state.groups)) {
    for (const [kt, cities] of Object.entries(g)) {
      const ks = slugify(CANTONS[kt]);
      if (Object.values(cities).reduce((t, a) => t + a.length, 0) >= MIN_ITEMS_TO_INDEX) {
        spots.push({ loc: `/${sec}/${ks}`, lastmod: state.spotsLastMod });
      }
      for (const [city, items] of Object.entries(cities)) {
        if (items.length >= MIN_ITEMS_TO_INDEX) {
          spots.push({ loc: `/${sec}/${ks}/${slugify(city)}`, lastmod: state.spotsLastMod });
        }
      }
    }
  }

  const hikes = [];
  for (const [kt, items] of Object.entries(state.hikesByCanton)) {
    if (items.length >= MIN_ITEMS_TO_INDEX) {
      hikes.push({ loc: `/wandern/kanton/${slugify(CANTONS[kt] || kt)}`, lastmod: state.hikesLastMod });
    }
  }
  for (const slug of Object.keys(state.hikes)) {
    hikes.push({ loc: `/wandern/${slug}`, lastmod: state.hikesLastMod });
  }

  const dedup = (arr) => {
    const seen = new Set();
    return arr.filter(x => !seen.has(x.loc) && seen.add(x.loc));
  };
  return { core: dedup(core), spots: dedup(spots), hikes: dedup(hikes) };
}

function sitemapUrls() {
  const b = buildSitemapBuckets();
  return [...new Set([...b.core, ...b.spots, ...b.hikes].map(x => x.loc))];
}
function renderUrlsetXml(entries) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    entries.map(e => `<url><loc>${SITE}${encodeURI(e.loc)}</loc><lastmod>${e.lastmod}</lastmod></url>`).join('\n') + '\n</urlset>\n';
}
function renderSitemapIndexXml() {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `<sitemap><loc>${SITE}/sitemap-core.xml</loc><lastmod>${state.latestBlogDate}</lastmod></sitemap>\n` +
    `<sitemap><loc>${SITE}/sitemap-spots.xml</loc><lastmod>${state.spotsLastMod}</lastmod></sitemap>\n` +
    `<sitemap><loc>${SITE}/sitemap-hikes.xml</loc><lastmod>${state.hikesLastMod}</lastmod></sitemap>\n` +
    `</sitemapindex>\n`;
}

module.exports = {
  init(options) { cfg = options; build(); },
  rebuild: build,
  sitemapUrls: () => sitemapUrls(),
  // Returns true if the request was handled.
  handle(req, res, pathname) {
    if (!state || (req.method !== 'GET' && req.method !== 'HEAD')) return false;
    if (pathname === '/sitemap.xml' || pathname === '/sitemap-core.xml' || pathname === '/sitemap-spots.xml' || pathname === '/sitemap-hikes.xml') {
      const xml = pathname === '/sitemap.xml'
        ? renderSitemapIndexXml()
        : renderUrlsetXml(buildSitemapBuckets()[pathname === '/sitemap-core.xml' ? 'core' : (pathname === '/sitemap-spots.xml' ? 'spots' : 'hikes')]);
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
      res.end(req.method === 'HEAD' ? undefined : xml);
      return true;
    }
    if (pathname.startsWith('/api/') || /\.[a-z0-9]{2,5}$/i.test(pathname)) return false;
    let html;
    try { html = render(pathname); } catch (e) { console.error('SEO render failed', pathname, e); return false; }
    if (!html) return false;
    // Redirect trailing-slash variants to the canonical form
    if (pathname.length > 1 && pathname.endsWith('/')) {
      res.writeHead(301, { Location: pathname.replace(/\/+$/, '') });
      res.end();
      return true;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
    res.end(req.method === 'HEAD' ? undefined : html);
    return true;
  }
};
