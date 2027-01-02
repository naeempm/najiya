import React from "react";
import { Blob, Icon } from "./ui.jsx";
import { AREA_REGIONS, LANDING_PAGES } from "./content/landingPages.js";
import { AREA_FAQS } from "./content/areaFaqs.js";
import { GUIDES } from "./content/guides/index.js";
import { PAGE_PATHS } from "./site.js";

const PLACES_SHOWN = 8;
const regionId = (region) => `region-${region.toLowerCase().replace(/[^a-z]+/g, "-")}`;

const VALUES = [
  ["Affordable", "No travel costs or time off work, and fees shared clearly before you start.", "heart"],
  ["Saves time", "Sessions at home, at times planned around your time zone, school and work.", "clock"],
  ["Quality care", "Live one-to-one sessions with a registered speech-language pathologist.", "award"],
];

// /areas-we-serve: every country page grouped by region, with its city pages
// and a preview of the places it covers
export default function AreasPage({ linkTo, whatsappLink }) {
  const countries = LANDING_PAGES.filter((page) => !page.parent);
  const citiesOf = (page) => [
    ...LANDING_PAGES.filter((item) => item.parent === page.id),
    ...GUIDES.filter((guide) => guide.country === page.id && guide.group === "place"),
  ];

  return (
    <section className="page-section areas-page">
      <div className="section-wrap">
        <div className="section-head centered reveal">
          <span className="eyebrow">Areas we serve</span>
          <h1 className="page-main-heading">
            Online speech therapy, <em>wherever you live</em>
          </h1>
          <p className="lead">
            Affordable, time-saving, one-to-one sessions in multiple languages for families across
            India, the Middle East, Europe, North America and Australia.
          </p>
        </div>

        <ul className="areas-value reveal" aria-label="Why families choose online therapy">
          {VALUES.map(([title, text, icon]) => (
            <li key={title}>
              <span className="icon-badge small tint-0">
                <Icon name={icon} size={18} />
              </span>
              <strong>{title}</strong>
              <span>{text}</span>
            </li>
          ))}
        </ul>

        <nav className="areas-jump reveal" aria-label="Jump to a region">
          {AREA_REGIONS.map((region) => (
            <a key={region} href={`#${regionId(region)}`}>
              {region}
            </a>
          ))}
        </nav>

        {AREA_REGIONS.map((region) => {
          const pages = countries.filter((page) => page.region === region);
          if (!pages.length) return null;
          return (
            <section className="areas-region" key={region} id={regionId(region)} aria-labelledby={`${regionId(region)}-title`}>
              <h2 className="section-title reveal" id={`${regionId(region)}-title`}>
                {region}
              </h2>
              <div className="areas-grid">
                {pages.map((page) => {
                  const cities = citiesOf(page);
                  const places = (page.places || []).filter((place) => !cities.some((c) => c.navLabel === place));
                  return (
                    <article className="area-card reveal" key={page.id}>
                      <span className="blog-card-category">{page.eyebrow}</span>
                      <h3>
                        <a {...linkTo(page.path)}>{page.heading.join(" ")}</a>
                      </h3>
                      <p>{page.seoDescription}</p>

                      {cities.length > 0 && (
                        <div className="area-card-cities">
                          <span>City pages:</span>
                          {cities.map((cityPage) => (
                            <a key={cityPage.id} className="area-chip" {...linkTo(cityPage.path)}>
                              {cityPage.navLabel}
                            </a>
                          ))}
                        </div>
                      )}

                      {places.length > 0 && (
                        <p className="area-card-places">
                          Including {places.slice(0, PLACES_SHOWN).join(", ")}
                          {places.length > PLACES_SHOWN && ` and ${places.length - PLACES_SHOWN} more`}.
                        </p>
                      )}

                      <a className="blog-card-more" {...linkTo(page.path)}>
                        Timings, fees and how it works <Icon name="arrowRight" size={16} />
                      </a>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <section className="faq-section areas-faq" aria-labelledby="areas-faq-title">
        <div className="section-wrap faq-grid">
          <div className="section-head faq-head reveal">
            <span className="eyebrow">Common questions</span>
            <h2 className="section-title" id="areas-faq-title">
              Therapy from <em>anywhere</em>
            </h2>
            <p className="lead">Not sure if we can help where you live? Message us on WhatsApp and ask.</p>
          </div>
          <div className="faq-list">
            {AREA_FAQS.map((item, idx) => (
              <details className="faq-item reveal" key={item.q} open={idx === 0}>
                <summary>
                  <span>{item.q}</span>
                  <span className="faq-icon" aria-hidden="true">
                    <Icon name="chevronDown" size={18} />
                  </span>
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section-wrap cta-section">
        <div className="cta-band reveal">
          <Blob variant={2} className="cta-blob" />
          <div className="cta-band-text">
            <h2>
              Wherever you are, <em>start today</em>
            </h2>
            <p>Tell us your city and your concerns, and we will arrange a first consultation at a time that suits your time zone.</p>
          </div>
          <div className="cta-band-actions">
            <a className="primary-btn" {...linkTo(PAGE_PATHS.appointment)}>
              Book a consultation
            </a>
            <a className="secondary-btn" href={whatsappLink} target="_blank" rel="noopener noreferrer">
              Message on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </section>
  );
}
