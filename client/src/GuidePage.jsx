import React from "react";
import { Blob, Icon } from "./ui.jsx";
import { Markdown } from "./markdown.jsx";
import { GUIDES, GUIDE_COUNTRIES } from "./content/guides/index.js";
import { PAGE_PATHS } from "./site.js";

// What a family must know about registration and funding, per country
const COUNTRY_NOTES = {
  uae: "Need a therapist licensed by a certain authority (DHA, DOH or MOHAP) for school or insurance? Check with them before you book.",
  australia:
    "Our therapist is registered in India, not in Australia. Medicare does not cover sessions with a therapist overseas.",
};

// One guide (see content/guides). `guide` holds the small details known at
// once; `body` is the full text: null while loading, false if it failed.
export default function GuidePage({ guide, body, linkTo, whatsappLink }) {
  const country = GUIDE_COUNTRIES[guide.country];
  const [headingStart, headingEnd] = body ? body.heading : [guide.navLabel, ""];
  // Link only to guides that are live; a hidden one is simply left out
  const related = body ? body.related.map((id) => GUIDES.find((item) => item.id === id)).filter(Boolean) : [];

  return (
    <article className="page-section landing-page guide-page">
      <div className="section-wrap">
        <nav className="breadcrumbs reveal" aria-label="Breadcrumb">
          <a {...linkTo("/")}>Home</a>
          <span aria-hidden="true">/</span>
          <a {...linkTo(country.parent)}>{country.name}</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{guide.navLabel}</span>
        </nav>

        <header className="section-head landing-head reveal">
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            {country.name} guide
          </span>
          <h1 className="page-main-heading">
            {headingStart} <em>{headingEnd}</em>
          </h1>
          {body && <p className="lead">{body.answer}</p>}
        </header>

        {body === null && <p role="status">Loading…</p>}
        {body === false && (
          <p role="alert">This guide could not be loaded. Please check your connection and refresh the page.</p>
        )}

        {body && (
          <div className="landing-layout guide-layout">
            <div className="landing-body">
              <div className="prose">
                <Markdown source={body.content} linkTo={linkTo} />
              </div>

              {body.sources?.length > 0 && (
                <section className="guide-sources" aria-labelledby="guide-sources-title">
                  <h2 id="guide-sources-title">Sources</h2>
                  <ul>
                    {body.sources.map(([label, url]) => (
                      <li key={url}>
                        <a href={url} target="_blank" rel="noopener noreferrer">
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                  <p>
                    Checked in {body.checked || "January 2027"}. Rules and services change, so confirm with the
                    organisation before you decide. This page is general information, not medical advice.
                  </p>
                </section>
              )}
            </div>

            <aside className="landing-aside" aria-label="At a glance">
              <div className="landing-card reveal">
                <h2>At a glance</h2>
                <dl className="guide-facts">
                  {body.facts.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="guide-note reveal">
                <p>
                  Speech Connect sessions are live video calls with an{" "}
                  <a {...linkTo(PAGE_PATHS.about)}>RCI-registered speech-language pathologist</a>.{" "}
                  {COUNTRY_NOTES[guide.country]}
                </p>
                <a className="primary-btn" {...linkTo(PAGE_PATHS.appointment)}>
                  Book a consultation
                </a>
              </div>
            </aside>
          </div>
        )}
      </div>

      {body && (
        <>
          <section className="faq-section" aria-labelledby="guide-faq-title">
            <div className="section-wrap faq-grid">
              <div className="section-head faq-head reveal">
                <span className="eyebrow">Common questions</span>
                <h2 className="section-title" id="guide-faq-title">
                  Quick <em>answers</em>
                </h2>
              </div>
              <div className="faq-list">
                {body.faqs.map((item, idx) => (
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

          <section className="section-wrap guide-more" aria-labelledby="guide-more-title">
            <h2 className="section-title reveal" id="guide-more-title">
              Read <em>next</em>
            </h2>
            <ul className="guide-list">
              {related.map((item) => (
                <li key={item.id}>
                  <a {...linkTo(item.path)}>
                    <span>{item.navLabel}</span>
                    <Icon name="arrowRight" size={16} />
                  </a>
                </li>
              ))}
              {body.reading.map(([label, url]) => (
                <li key={url}>
                  <a {...linkTo(url)}>
                    <span>{label}</span>
                    <Icon name="arrowRight" size={16} />
                  </a>
                </li>
              ))}
              <li>
                <a {...linkTo(country.parent)}>
                  <span>Online speech therapy in {country.inName}</span>
                  <Icon name="arrowRight" size={16} />
                </a>
              </li>
            </ul>
          </section>

          <section className="section-wrap cta-section">
            <div className="cta-band reveal">
              <Blob variant={2} className="cta-blob" />
              <div className="cta-band-text">
                <h2>
                  Want to talk <em>it through?</em>
                </h2>
                <p>{body.cta}</p>
              </div>
              <div className="cta-band-actions">
                <a className="primary-btn" {...linkTo(PAGE_PATHS.appointment)}>
                  Book an appointment
                </a>
                <a className="secondary-btn" href={whatsappLink} target="_blank" rel="noopener noreferrer">
                  Message on WhatsApp
                </a>
              </div>
            </div>
          </section>
        </>
      )}
    </article>
  );
}
