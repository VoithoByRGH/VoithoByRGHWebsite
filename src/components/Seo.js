import React from "react";
import { Helmet } from "react-helmet-async";

const SITE = "https://voithobyrgh.com";

/**
 * Per-page <title>, description and canonical URL.
 * Social (og:/twitter:) tags stay static in public/index.html, because
 * link-preview bots don't run JavaScript.
 */
export default function Seo({ title, description, path = "/" }) {
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={`${SITE}${path}`} />
    </Helmet>
  );
}
