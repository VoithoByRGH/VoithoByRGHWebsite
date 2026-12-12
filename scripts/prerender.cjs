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

const routes = [
  ...PAGES.map((p) => ({ ...p, jsonld: [] })),
  ...SERVICES.map((s) => ({
    path: `/${s.slug}`,
    title: s.title,
    description: s.description,
    ogImage: s.ogImage,
    priority: "0.9",
    jsonld: serviceJsonLd(s),
  })),
  ...PROJECTS.map((p) => ({
    path: `/work/${p.slug}`,
    title: p.title,
    description: p.description,
    ogImage: p.ogImage,
    priority: "0.7",
    jsonld: projectJsonLd(p),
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
