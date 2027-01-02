import React from "react";
import { AREA_REGIONS, LANDING_PAGES } from "./content/landingPages.js";
import { PAGE_PATHS } from "./site.js";
import { Icon } from "./ui.jsx";

// Links to every country and city page, grouped by region. Shown on the home
// page, the Services page and every blog post so search engines find and
// value the area pages (internal links from pages they already crawl).
// Short names shown on screen. The full phrase stays in each link's text
// (visually hidden) for screen readers and search engines.
const PLACE_NAMES = { uae: "UAE", uk: "UK", us: "US", gulf: "Gulf countries" };
const ARTICLE = { uae: "the ", uk: "the ", us: "the " };
const REGION_TINTS = {
  India: "peach",
  "Middle East": "sage",
  Europe: "sky",
  "North America": "lilac",
  "Asia-Pacific": "peach",
};

export default function AreaLinks({ linkTo, compact = false }) {
  return (
    <section
      className={`area-links ${compact ? "area-links-compact" : "section-wrap"}`}
      aria-labelledby={compact ? "area-links-title-post" : "area-links-title"}
    >
      <div className={compact ? "" : "section-head centered reveal"}>
        {!compact && <span className="eyebrow">Areas we serve</span>}
        <h2 className={compact ? "area-links-heading" : "section-title"} id={compact ? "area-links-title-post" : "area-links-title"}>
          {compact ? (
            "Online speech therapy where you live"
          ) : (
            <>
              Affordable online therapy, <em>wherever you live</em>
            </>
          )}
        </h2>
        {!compact && (
          <p className="lead">
            One-to-one sessions with no travel and no time off work, for families in these countries and cities.
          </p>
        )}
      </div>
      <div className="area-links-grid">
        {AREA_REGIONS.map((region) => {
          const pages = LANDING_PAGES.filter((page) => page.region === region);
          if (!pages.length) return null;
          return (
            <div className={`area-links-region tint-${REGION_TINTS[region] || "sage"}`} key={region}>
              <h3>{region}</h3>
              <ul>
                {pages.map((page) => (
                  <li key={page.id}>
                    <a {...linkTo(page.path)}>
                      <span>
                        <span className="visually-hidden">Online speech therapy in {ARTICLE[page.id]}</span>
                        {PLACE_NAMES[page.id] || page.navLabel}
                      </span>
                      <Icon name="arrowRight" size={16} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="area-links-more">
        <a {...linkTo(PAGE_PATHS.areas)}>
          See all areas we serve
          <Icon name="arrowRight" size={18} />
        </a>
      </p>
    </section>
  );
}
