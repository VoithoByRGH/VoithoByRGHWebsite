// scripts/prerender.cjs
// Runs after `react-scripts build`. The app is a single-page React app, so
// every URL would otherwise get the same empty index.html with the homepage
// title. This writes a copy of index.html per route with that page's
// <title>, description, canonical, Open Graph / Twitter tags and JSON-LD,
// so Google and link-preview bots (WhatsApp, Facebook, LinkedIn…) see the
// right information without running JavaScript. It also generates
// sitemap.xml from the same data.
//
// Page data lives in src/data/pages.json, services.json and projects.json, which
// the React app reads too (src/components/Seo.js), so they never drift.

const fs = require("fs");
const path = require("path");

const SITE = "https://voithobyrgh.com";
const BUILD = path.join(__dirname, "..", "build");
const PAGES = require("../src/data/pages.json");
const SERVICES = require("../src/data/services.json");
const PROJECTS = require("../src/data/projects.json");

const escAttr = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
const escText = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// JSON inside <script> must not contain "</script"
const jsonLd = (obj) =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(
    /</g,
    "\\u003c"
  )}</script>`;

const BUSINESS = {
  "@type": "ProfessionalService",
  "@id": `${SITE}/#business`,
  name: "VoithóByRGH",
  url: `${SITE}/`,
};

function serviceJsonLd(s) {
  const url = `${SITE}/${s.slug}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: s.h1,
      description: s.description,
      url,
      serviceType: s.eyebrow,
      provider: BUSINESS,
      areaServed: { "@type": "Country", name: "Cyprus" },
      image: `${SITE}${s.ogImage}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: s.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: s.nav, item: url },
      ],
    },
  ];
}

function projectJsonLd(p) {
  const url = `${SITE}/work/${p.slug}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: p.h1,
      headline: p.h1,
      description: p.description,
      url,
      image: `${SITE}${p.ogImage}`,
      genre: p.eyebrow,
      creator: BUSINESS,
      locationCreated: { "@type": "Country", name: "Cyprus" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Portfolio", item: `${SITE}/portfolio` },
        { "@type": "ListItem", position: 3, name: p.h1, item: url },
      ],
    },
  ];
}

/* ---------- Static page content ----------
 * The React app builds each page in the browser, so without this the HTML
 * Google first downloads is an empty <div id="root"> — every page looks the
 * same and has no words, which is a common reason pages end up "Crawled -
 * currently not indexed". This writes the page's real text and links into
 * #root. React replaces it as soon as the app starts (createRoot), so
 * visitors see the normal page; crawlers and no-JS visitors get the same
 * content as plain HTML. Only class names the app already uses appear here,
 * because Tailwind only ships classes it finds in src/. */
const h = (tag, cls, inner) =>
  `<${tag}${cls ? ` class="${cls}"` : ""}>${inner}</${tag}>`;
const a = (href, text) => `<a href="${escAttr(href)}" class="underline">${escText(text)}</a>`;
const p = (text) => h("p", "mt-4 text-white/70 leading-relaxed max-w-3xl", escText(text));
const h2 = (text) => h("h2", "mt-16 font-display text-3xl", escText(text));
const ul = (items) =>
  h("ul", "mt-4 space-y-2 text-white/70", items.map((i) => `<li>${i}</li>`).join(""));

const SERVICE_BY_SLUG = Object.fromEntries(SERVICES.map((s) => [s.slug, s]));

const siteNav = () =>
  h(
    "nav",
    "py-6 text-sm text-white/70",
    [
      a("/", "VoithóByRGH"),
      a("/photography", "Photography"),
      a("/portfolio", "Portfolio"),
      ...SERVICES.map((s) => a(`/${s.slug}`, s.nav)),
      a("/#contact", "Check availability"),
    ].join(" · ")
  );

const serviceList = () =>
  ul(SERVICES.map((s) => `${a(`/${s.slug}`, s.h1)}: ${escText(s.description)}`));
const projectList = (list) =>
  ul(list.map((pr) => `${a(`/work/${pr.slug}`, pr.h1)}: ${escText(pr.description)}`));
const contact = () =>
  h2("Check availability") +
  p("Tell me about your project and preferred dates and I’ll reply with availability and a tailored quote.") +
  ul([
    `Email: ${a("mailto:info@voithobyrgh.com", "info@voithobyrgh.com")}`,
    `Instagram: ${a("https://instagram.com/voithobyrgh", "@voithobyrgh")}`,
    "Based in Paphos, Cyprus, working island-wide",
  ]);

function bodyHome() {
  return (
    h("h1", "font-display text-4xl", "Timeless photography &amp; cinematic films.") +
    p("VoithóByRGH is a photo and film studio in Paphos, Cyprus: editorial photography, drone and cinematic films for brands, people, real estate and automotive, across the island.") +
    h2("Services") + serviceList() +
    h2("Recent projects") + projectList(PROJECTS) +
    h2("About") +
    p("VoithóByRGH is my photo and film studio in Paphos. When you book, you work with me directly, from the first message and the shot plan to the shoot itself and the final files.") +
    p("I shoot people, places and things: family sessions and portraits, villas and venues from the air, cars, and short promo films for brands and artists.") +
    contact()
  );
}

function bodyService(s) {
  const projects = PROJECTS.filter((pr) => pr.service === s.slug);
  return (
    h("p", "text-[11px] uppercase tracking-[0.22em] text-white/50", escText(s.eyebrow)) +
    h("h1", "mt-4 font-display text-4xl", escText(s.h1)) +
    p(s.intro) +
    s.sections
      .map(
        (sec) =>
          h2(sec.heading) +
          (sec.bullets ? ul(sec.bullets.map(escText)) : "") +
          (sec.text ? p(sec.text) : "")
      )
      .join("") +
    (projects.length ? h2("Projects") + projectList(projects) : "") +
    h2("Questions") +
    s.faq.map((f) => h("h3", "mt-6 font-display text-xl", escText(f.q)) + p(f.a)).join("") +
    h2("Related services") +
    ul(s.related.filter((r) => SERVICE_BY_SLUG[r]).map((r) => a(`/${r}`, SERVICE_BY_SLUG[r].h1))) +
    contact()
  );
}

function bodyProject(pr) {
  const service = SERVICE_BY_SLUG[pr.service];
  return (
    h("p", "text-sm text-white/50", `${a("/", "Home")} / ${a("/portfolio", "Portfolio")}`) +
    h("h1", "mt-4 font-display text-4xl", escText(pr.h1)) +
    p(pr.intro) +
    ul(pr.details.map((d) => `${escText(d.label)}: ${escText(d.value)}`)) +
    h2("The work") +
    pr.story.map(p).join("") +
    (service ? h2("Want something like this?") + ul([a(`/${service.slug}`, service.h1)]) : "") +
    h2("More projects") +
    projectList(PROJECTS.filter((o) => o.slug !== pr.slug)) +
    contact()
  );
}

function bodyListing(title, description) {
  return (
    h("h1", "font-display text-4xl", escText(title)) +
    p(description) +
    h2("Projects") + projectList(PROJECTS) +
    h2("Services") + serviceList() +
    contact()
  );
}

const wrapBody = (inner) =>
  `<div class="min-h-screen bg-black text-white font-sans"><div class="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pb-24">${siteNav()}<main class="pt-10">${inner}</main></div></div>`;

const PAGE_BODIES = {
  "/": bodyHome,
  "/photography": () =>
    bodyListing("Photography", PAGES.find((pg) => pg.path === "/photography").description),
  "/portfolio": () =>
    bodyListing("Portfolio", PAGES.find((pg) => pg.path === "/portfolio").description),
};

const routes = [
  ...PAGES.map((pg) => ({ ...pg, jsonld: [], body: PAGE_BODIES[pg.path] })),
  ...SERVICES.map((s) => ({
    path: `/${s.slug}`,
    title: s.title,
    description: s.description,
    ogImage: s.ogImage,
    priority: "0.9",
    jsonld: serviceJsonLd(s),
    body: () => bodyService(s),
  })),
  ...PROJECTS.map((p) => ({
    path: `/work/${p.slug}`,
    title: p.title,
    description: p.description,
    ogImage: p.ogImage,
    priority: "0.7",
    jsonld: projectJsonLd(p),
    body: () => bodyProject(p),
  })),
];

const template = fs.readFileSync(path.join(BUILD, "index.html"), "utf8");

function setMeta(html, attr, key, value) {
  // Replace content of an existing <meta attr="key" content="..."> tag.
  const re = new RegExp(
    `(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`,
    "i"
  );
  if (!re.test(html)) throw new Error(`meta ${attr}="${key}" not found`);
  return html.replace(re, `$1${escAttr(value)}$2`);
}

function render(route) {
  const url = `${SITE}${route.path === "/" ? "/" : route.path}`;
  const image = `${SITE}${route.ogImage || "/og-image.jpg"}`;
  let html = template;

  if (!/<title>[^<]*<\/title>/.test(html)) throw new Error("<title> not found");
  html = html.replace(
    /<title>[^<]*<\/title>/,
    `<title>${escText(route.title)}</title>`
  );
  html = setMeta(html, "property", "og:title", route.title);
  html = setMeta(html, "property", "og:description", route.description);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:image", image);
  html = setMeta(html, "name", "twitter:title", route.title);
  html = setMeta(html, "name", "twitter:description", route.description);
  html = setMeta(html, "name", "twitter:image", image);

  // data-rh lets react-helmet-async take these over once the app loads,
  // instead of adding duplicates.
  const head = [
    `<meta data-rh="true" name="description" content="${escAttr(
      route.description
    )}"/>`,
    `<link data-rh="true" rel="canonical" href="${escAttr(url)}"/>`,
    ...route.jsonld.map(jsonLd),
  ].join("");
  html = html.replace("</head>", `${head}</head>`);

  if (route.body) {
    if (!html.includes('<div id="root"></div>')) throw new Error("#root not found");
    html = html.replace('<div id="root"></div>', `<div id="root">${wrapBody(route.body())}</div>`);
  }
  return html;
}

for (const route of routes) {
  const html = render(route);
  // "/foo" -> foo.html (not foo/index.html): Netlify serves foo.html at
  // /foo directly, whereas a folder makes it 301-redirect to /foo/, which
  // wouldn't match the canonical URL.
  const out =
    route.path === "/"
      ? path.join(BUILD, "index.html")
      : path.join(BUILD, `${route.path.slice(1)}.html`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log(`prerendered ${route.path} -> ${path.relative(BUILD, out)}`);
}

const today = new Date().toISOString().slice(0, 10);
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  routes
    .map(
      (r) =>
        `  <url>\n    <loc>${SITE}${r.path}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${r.priority}</priority>\n  </url>`
    )
    .join("\n") +
  `\n</urlset>\n`;
fs.writeFileSync(path.join(BUILD, "sitemap.xml"), sitemap);
console.log(`sitemap.xml: ${routes.length} URLs`);
