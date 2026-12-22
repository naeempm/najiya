import React from "react";
import { AREA_REGIONS, LANDING_PAGES } from "./content/landingPages.js";
import { PAGE_PATHS } from "./site.js";

// Links to every country and city page, grouped by region. Shown on the home
// page, the Services page and every blog post so search engines find and
// value the area pages (internal links from pages they already crawl).
const PLACE_NAMES = { uae: "the UAE", uk: "the UK", us: "the US" };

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
            <div className="area-links-region" key={region}>
              <h3>{region}</h3>
              <ul>
                {pages.map((page) => (
                  <li key={page.id}>
                    <a {...linkTo(page.path)}>Online speech therapy in {PLACE_NAMES[page.id] || page.navLabel}</a>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="area-links-more">
        <a {...linkTo(PAGE_PATHS.areas)}>See all areas we serve →</a>
      </p>
    </section>
  );
}
