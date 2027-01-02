import React from "react";
import { Icon } from "./ui.jsx";
import { GUIDES, GUIDE_COUNTRIES, GUIDE_GROUPS } from "./content/guides/index.js";

// Every live guide for one country, grouped by topic. Shown on the country
// and city pages so visitors and search engines can reach each guide.
export default function GuideLinks({ country, linkTo }) {
  const guides = GUIDES.filter((guide) => guide.country === country);
  if (!guides.length) return null;
  return (
    <section className="section-wrap guide-more" aria-labelledby="guides-title">
      <h2 className="section-title reveal" id="guides-title">
        Guides for families in <em>{GUIDE_COUNTRIES[country].inName}</em>
      </h2>
      <div className="guide-groups">
        {GUIDE_GROUPS.map(([group, label]) => {
          const items = guides.filter((guide) => guide.group === group);
          if (!items.length) return null;
          return (
            <div key={group}>
              <h3>{label}</h3>
              <ul className="guide-list">
                {items.map((guide) => (
                  <li key={guide.id}>
                    <a {...linkTo(guide.path)}>
                      <span>{guide.navLabel}</span>
                      <Icon name="arrowRight" size={16} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
