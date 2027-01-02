// Server entry used only by scripts/prerender.mjs at build time
import React from "react";
import { renderToString } from "react-dom/server";
import App, { DEFAULT_CONTENT, mergeContent } from "./App.jsx";

export { PORTRAIT_URL, buildSeo, renderSeoHead } from "./seo.js";
export { PAGE_PATHS, STATIC_PATHS, SITE_URL, blogPostPath, cdnImage, resolvePath } from "./site.js";
export { GUIDES, GUIDE_COUNTRIES, loadGuide } from "./content/guides/index.js";
export { LANDING_PAGES } from "./content/landingPages.js";
export { FAQS } from "./content/faqs.js";
export { REVIEWS } from "./content/reviews.js";
export { withCodePosts } from "./content/codePosts.js";

export function siteContent(liveContent) {
  return liveContent ? mergeContent(DEFAULT_CONTENT, liveContent) : DEFAULT_CONTENT;
}

export function render(path, initialData) {
  return renderToString(
    <React.StrictMode>
      <App initialPath={path} initialData={initialData} />
    </React.StrictMode>
  );
}
