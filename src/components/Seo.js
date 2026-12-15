import React from "react";
import { Helmet } from "react-helmet-async";
import PAGES from "../data/pages.json";
import SERVICES from "../data/services.json";
import PROJECTS from "../data/projects.json";

export const SITE = "https://voithobyrgh.com";

// Single source of truth for page titles/descriptions. The same JSON files
// are read by scripts/prerender.cjs, which bakes these tags into each
// page's static HTML for Google and link-preview bots.
const META = Object.fromEntries([
  ...PAGES.map((p) => [p.path, p]),
  ...SERVICES.map((s) => [`/${s.slug}`, s]),
  ...PROJECTS.map((p) => [`/work/${p.slug}`, p]),
]);

/**
 * Per-page <title>, description and canonical URL.
 * Pass `path` to use the shared metadata, or `title`/`description`
 * directly. `noindex` keeps a page out of search results.
 */
export default function Seo({ path = "/", title, description, noindex }) {
  const meta = META[path] || {};
  const t = title || meta.title;
  const d = description || meta.description;

  return (
    <Helmet>
      {t ? <title>{t}</title> : null}
      {d ? <meta name="description" content={d} /> : null}
      {noindex ? (
        <meta name="robots" content="noindex" />
      ) : (
        <link rel="canonical" href={`${SITE}${path}`} />
      )}
    </Helmet>
  );
}
