import { useMemo, useState, useEffect, useRef } from "react";
import { Icon, Blob, WaveDivider, iconFor } from "./ui.jsx";
import { PrivacyPolicy, TermsAndConditions } from "./legal.jsx";
import { API_URL, COUNTRY_OPTIONS, PAGE_PATHS, PORTRAIT_PATH, PORTRAIT_SRCSET, cdnImage, legacyHashPath, resolvePath } from "./site.js";
import { FAQS } from "./content/faqs.js";
import { FOOTER_AREA_IDS, LANDING_PAGES } from "./content/landingPages.js";
import { REVIEWS } from "./content/reviews.js";
import { applySeo, buildSeo } from "./seo.js";
import GuidePage from "./GuidePage.jsx";
import LandingPage from "./LandingPage.jsx";
import { loadGuide } from "./content/guides/index.js";
import AreasPage from "./AreasPage.jsx";
import AreaLinks from "./AreaLinks.jsx";
import EnquiryPopup from "./EnquiryPopup.jsx";
import { BlogIndex, BlogPost, NotFound } from "./blog.jsx";

// Posts kept in code load only on pages that show posts, so the articles don't
// slow down the rest of the site. Resolves to null if the file can't be loaded.
const loadCodePosts = () => import("./content/codePosts.js").catch(() => null);

// v2: the old key was written on every visit (defaulting to dark), so it
// can't distinguish a real choice from the old default.
const THEME_STORAGE_KEY = "speech_connect_theme_v3";

function readSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "dark" || saved === "light" ? saved : null;
  } catch {
    return null;
  }
}

// Shown at 44px, so a small copy instead of the 1254px original
const CLINIC_LOGO_URL = cdnImage(
  "https://res.cloudinary.com/c4qcrdad/image/upload/v1793698975/speech_connect/logo.jpg",
  144
);

export const DEFAULT_CONTENT = {
  therapist: {
    name: "Najiya P M",
    degrees: "M.Sc. SLP, OPT",
    role: "Founder & Lead Speech-Language Pathologist",
    crr: "CRR No: A84512",
    council: "Rehabilitation Council of India (RCI)",
    photo: "https://res.cloudinary.com/c4qcrdad/image/upload/v1791043691/speech_connect/najiya-pm.jpg",
    aboutPhoto: "https://res.cloudinary.com/c4qcrdad/image/upload/v1791043695/speech_connect/najiya-pm-about.jpg",
    email: "contact@speechconnect.in",
    call: "+91 8281753253",
    whatsapp: "+91 9349412153",
    linkedIn: "https://www.linkedin.com/in/najiya-p-m-69b349322",
    linkedInName: "NAJIYA P M",
    bioParagraphs: [
      "Najiya P M is a certified Speech-Language Pathologist holding a Master of Science (M.Sc.) in Speech-Language Pathology and specialized certification in Oral Placement Therapy (OPT). Registered under the Rehabilitation Council of India, she brings extensive clinical expertise and an empathetic, patient-centered approach.",
      "Recognizing the profound impact of timely communication therapy, she established Speech Connect to make premium, evidence-based speech and language therapy accessible to families and individuals anywhere in the world through secure online telepractice.",
      "Her therapy protocols integrate evidence-based clinical practices with practical, engaging home-stimulation plans. Whether helping a toddler find their first words, assisting a school-aged child with stuttering or clarity, or guiding an adult through post-stroke communication recovery, each treatment plan is customized to the person’s unique needs.",
    ],
  },
  hero: {
    badge: "Certified Telepractice • RCI Registered",
    title: "Empowering Speech & Language Through Expert Care",
    description:
      "Personalized, evidence-based online speech therapy led by certified specialist Najiya P M (M.Sc. SLP, OPT). Transforming communication for toddlers, children, and adults in Kerala, across India, the UAE and the UK.",
    photos: [
      "https://res.cloudinary.com/c4qcrdad/image/upload/v1791043691/speech_connect/najiya-pm.jpg",
      "https://res.cloudinary.com/c4qcrdad/image/upload/v1791043693/speech_connect/najiya-pm-2.jpg",
    ],
  },
  highlights: [
    {
      num: "01",
      title: "Individualized Care",
      desc: "Bespoke therapy plans designed around your unique communication strengths and goals.",
    },
    {
      num: "02",
      title: "Pediatric & Adult",
      desc: "Specialized interventions across the lifespan — from early childhood to adult rehab.",
    },
    {
      num: "03",
      title: "Flexible Telepractice",
      desc: "Live interactive teletherapy sessions from the comfort and privacy of your home.",
    },
    {
      num: "04",
      title: "Early Intervention",
      desc: "Evidence-based developmental stimulation targeting essential speech milestones.",
    },
    {
      num: "05",
      title: "Caregiver Coaching",
      desc: "Actionable home plans and parental training for continuous daily progress.",
    },
    {
      num: "06",
      title: "Neurological Rehab",
      desc: "Rehabilitative clinical protocols for aphasia, dysarthria, apraxia, and stroke recovery.",
    },
  ],
  services: [
    {
      num: "01",
      tag: "Online Telepractice",
      title: "Speech Therapy & Online Teletherapy",
      desc: "Comprehensive evidence-based speech and language therapy delivered via secure interactive telepractice. Individualized for toddlers, children, and adults worldwide.",
    },
    {
      num: "02",
      tag: "Early Intervention",
      title: "Early Intervention for Language Delay",
      desc: "Milestone-focused developmental stimulation for toddlers and young children aged 1–5 years showing receptive, expressive, or developmental speech and language delays.",
    },
    {
      num: "03",
      tag: "Specialized Motor",
      title: "Oral Placement Therapy (OPT)",
      desc: "Certified tactile-proprioceptive therapy building jaw stability, lip closure, and tongue coordination for clear, effortless speech sound mechanics.",
    },
    {
      num: "04",
      tag: "Fluency Care",
      title: "Stuttering & Stammering Fluency Therapy",
      desc: "Evidence-based fluency shaping and stuttering modification techniques reducing speech tension, blocks, and anxiety to achieve smooth conversational flow.",
    },
    {
      num: "05",
      tag: "Affirming Care",
      title: "Neurodiversity Affirmation & Autism Spectrum Disorder (ASD)",
      desc: "Respectful, neurodiversity-affirming communication support honoring unique autistic communication profiles, authentic connection, self-advocacy, and gestalt language processing.",
    },
    {
      num: "06",
      tag: "Speech Clarity",
      title: "Misarticulation & Speech Sound Disorders",
      desc: "Targeted correction for misarticulation, lisping, and sound substitutions (/r/, /s/, /l/, /k/, /th/). Establishing crisp, intelligible articulation in everyday speech.",
    },
    {
      num: "07",
      tag: "Adult Neuro Rehab",
      title: "Aphasia Rehabilitation",
      desc: "Dedicated clinical rehabilitation restoring functional word finding, auditory comprehension, reading, and sentence expression after stroke or brain injury.",
    },
    {
      num: "08",
      tag: "Stroke Recovery",
      title: "Stroke Rehabilitation & Dysarthria Care",
      desc: "Intensive neuroplastic rehabilitation strengthening facial and vocal muscles, clarity, and independent communication for adult stroke survivors.",
    },
    {
      num: "09",
      tag: "Cognitive Skills",
      title: "Cognitive Communication Therapy",
      desc: "Structured exercises to improve attention, memory, executive functioning, and social communication dynamics for academic and career success.",
    },
    {
      num: "10",
      tag: "Parent Coaching",
      title: "Caregiver Training & Home Stimulation Plans",
      desc: "Actionable, evidence-based home routines empowering parents and caregivers to reinforce therapy progress in natural daily conversations.",
    },
  ],
  specializations: [
    "Speech Therapy & Online Teletherapy",
    "Early Intervention for Language Delay",
    "Oral Placement Therapy (OPT)",
    "Stuttering & Fluency Disorders",
    "Neurodiversity Affirmation & Autism (ASD)",
    "Misarticulation & Speech Sound Clarity",
    "Aphasia Rehabilitation",
    "Stroke Rehabilitation & Dysarthria",
    "Cognitive Communication Therapy",
    "Caregiver Coaching & Home Protocols",
  ],
  concernSuggestions: [
    "Language Delay",
    "Speech Therapy Online",
    "Stuttering / Stammering",
    "Oral Placement Therapy (OPT)",
    "Autism Spectrum Disorder",
    "Neurodiversity Affirmation",
    "Misarticulation & Clarity",
    "Aphasia Rehabilitation",
    "Stroke Rehabilitation",
    "Early Intervention (1-5 yrs)",
  ],
  availabilityText: "Monday – Saturday • Flexible Timings",
  enquiryForm: {
    concernLabel: "Primary concerns or goals",
    concernHint: "Tap the topics that apply, or describe in your own words",
    concernPlaceholder: "Describe the main communication concerns, difficulties or goals...",
    customFields: [
      {
        id: "country_place",
        label: "Country / Place",
        type: "text",
        placeholder: "e.g. Kerala, India / Dubai, UAE / London, UK / New York, US",
        options: [],
        required: true,
        enabled: true,
      },
      {
        id: "preferred_timings_ist",
        label: "Preferred timings for appointment in IST",
        type: "text",
        placeholder: "e.g. Weekdays 5:00 PM – 7:00 PM IST",
        options: [],
        required: true,
        enabled: true,
      },
      {
        id: "language",
        label: "Language",
        type: "text",
        placeholder: "e.g. English, Malayalam, Hindi",
        options: [],
        required: true,
        enabled: true,
      },
      {
        id: "profession",
        label: "Profession",
        type: "text",
        placeholder: "e.g. Student, Teacher, Engineer, Homemaker",
        options: [],
        required: false,
        enabled: true,
      },
    ],
  },
};

const HOW_IT_WORKS = [
  {
    icon: "calendar",
    title: "Request a session",
    desc: "Share a few details through the booking form or WhatsApp.",
  },
  {
    icon: "message",
    title: "Intake consultation",
    desc: "A relaxed first conversation about history, milestones and goals.",
  },
  {
    icon: "map",
    title: "Personalised plan",
    desc: "A clear therapy roadmap with realistic, measurable milestones.",
  },
  {
    icon: "home",
    title: "Sessions & home coaching",
    desc: "Live online sessions plus simple routines to practise at home.",
  },
];

const TRUST_POINTS = [
  { icon: "award", title: "RCI registered", sub: "Licensed clinical practice" },
  { icon: "graduation", title: "M.Sc. SLP · OPT", sub: "Specialist qualifications" },
  { icon: "users", title: "Toddlers to adults", sub: "Care across the lifespan" },
  { icon: "globe", title: "100% online", sub: "Join from anywhere" },
];

const WHO_WE_HELP = [
  {
    title: "Children & teens",
    image: "/images/gallery/child-session.jpg",
    alt: "A young girl and her mother taking part in an online speech therapy session",
    desc: "Playful, structured sessions that help little ones find their words and older children speak with clarity and confidence.",
    topics: ["Language delay", "Stuttering", "Autism (ASD)", "Speech sound clarity"],
  },
  {
    title: "Adults",
    image: "/images/gallery/adult-session.jpg",
    alt: "An adult joining a video therapy session from her kitchen table",
    desc: "Patient, goal-focused rehabilitation to rebuild everyday communication after stroke, brain injury or long-standing fluency difficulties.",
    topics: ["Stroke recovery", "Aphasia", "Dysarthria", "Fluency"],
  },
];

const HOME_BENEFITS = [
  { icon: "home", title: "No travel, no waiting rooms", desc: "Sessions fit around school, work and family life." },
  { icon: "heart", title: "Familiar, relaxed surroundings", desc: "Children often open up more in their own space." },
  { icon: "users", title: "Parents learn alongside", desc: "You see every strategy and can use it in daily routines." },
  { icon: "globe", title: "Care that travels with you", desc: "Continue therapy wherever your family is in the world." },
];

const EMPTY_FORM = {
  name: "",
  email: "",
  age: "",
  gender: "",
  phone: "",
  country: "",
  concerns: "",
  customValues: {},
};

// Sets "&" in the display italic; works on admin-edited titles too
function withAmpersand(text = "") {
  return text.split(/(&)/).map((part, i) =>
    part === "&" ? (
      <span className="amp" key={i}>
        &amp;
      </span>
    ) : (
      part
    )
  );
}

function splitConcerns(text) {
  return text
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

const navItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "appointment", label: "Appointment" },
  { id: "blog", label: "Blog" },
  { id: "contact", label: "Contact" },
];

// Admin-edited content over the defaults; empty lists keep the previous value
export function mergeContent(prev, liveData) {
  return {
    ...DEFAULT_CONTENT,
    ...liveData,
    therapist: {
      ...DEFAULT_CONTENT.therapist,
      ...(liveData.therapist || {}),
      ...(liveData.therapist?.email?.trim().toLowerCase() === PREVIOUS_EMAIL && {
        email: DEFAULT_CONTENT.therapist.email,
      }),
      bioParagraphs:
        Array.isArray(liveData.therapist?.bioParagraphs) && liveData.therapist.bioParagraphs.length
          ? liveData.therapist.bioParagraphs
          : (prev.therapist?.bioParagraphs || DEFAULT_CONTENT.therapist.bioParagraphs),
    },
    hero: {
      ...DEFAULT_CONTENT.hero,
      ...(liveData.hero || {}),
      photos:
        Array.isArray(liveData.hero?.photos) && liveData.hero.photos.length
          ? liveData.hero.photos
          : (prev.hero?.photos || DEFAULT_CONTENT.hero.photos),
    },
    highlights:
      Array.isArray(liveData.highlights)
        ? liveData.highlights
        : (prev.highlights || DEFAULT_CONTENT.highlights),
    services:
      Array.isArray(liveData.services)
        ? liveData.services
        : (prev.services || DEFAULT_CONTENT.services),
    specializations:
      Array.isArray(liveData.specializations)
        ? liveData.specializations
        : (prev.specializations || DEFAULT_CONTENT.specializations),
    concernSuggestions:
      Array.isArray(liveData.concernSuggestions)
        ? liveData.concernSuggestions
        : (prev.concernSuggestions || DEFAULT_CONTENT.concernSuggestions),
    availabilityText:
      liveData.availabilityText || prev.availabilityText || DEFAULT_CONTENT.availabilityText,
    enquiryForm: {
      ...DEFAULT_CONTENT.enquiryForm,
      ...(prev.enquiryForm || {}),
      ...(liveData.enquiryForm || {}),
      customFields: withDefaultCustomFields(
        Array.isArray(liveData.enquiryForm?.customFields)
          ? liveData.enquiryForm.customFields
          : (prev.enquiryForm?.customFields || DEFAULT_CONTENT.enquiryForm.customFields)
      ),
    },
  };
}

// Saved Admin Panel content can predate newer default fields (e.g. Profession);
// add any missing defaults so new fields show without re-saving in the Admin Panel.
// To hide a field, untick "Show on Enquiry Form" in the Admin Panel instead of deleting it.
function withDefaultCustomFields(savedFields) {
  const list = Array.isArray(savedFields) ? savedFields : [];
  const savedIds = new Set(list.map((field) => field && field.id));
  const missing = DEFAULT_CONTENT.enquiryForm.customFields.filter(
    (field) => !savedIds.has(field.id)
  );
  return [...list, ...missing];
}

const WHATSAPP_GREETING = "Hi, I would like to enquire about Speech & Language Therapy Services";
const EMAIL_SUBJECT = "Speech & Language Therapy enquiry";

// mailto: does nothing on computers without a mail app set up, so on
// desktop the link opens a Gmail draft in a new tab instead. Phones keep
// mailto:, which opens their mail app.
function emailLinkProps(email) {
  const subject = encodeURIComponent(EMAIL_SUBJECT);
  return {
    href: `mailto:${email}?subject=${subject}`,
    onClick: (event) => {
      if (!isPlainClick(event) || !window.matchMedia("(pointer: fine)").matches) return;
      event.preventDefault();
      window.open(
        `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${subject}`,
        "_blank",
        "noopener,noreferrer"
      );
    },
  };
}

// Content saved in the admin panel can still hold the practice's previous
// address, which would override the new one in the defaults
const PREVIOUS_EMAIL = "speechconnect.in@gmail.com";

// The CRR registration number is no longer shown anywhere; this also
// strips it from bio text saved in the admin panel before this change
function withoutCrr(text = "") {
  return text.replace(/\s*\(?CRR\s*No[:.]?\s*[A-Z0-9]+\)?/gi, "");
}

function currentPath() {
  return typeof window === "undefined" ? "/" : window.location.pathname;
}

// Opens in-site links without a page reload. Modified clicks (new tab etc.)
// fall through to the browser, and crawlers just follow the href.
function isPlainClick(event) {
  return !(
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  );
}

// initialPath/initialData come from the prerender step (entry-server.jsx)
// or from window.__PRERENDER_DATA__ in the browser.
function App({ initialPath, initialData = {} }) {
  const [content, setContent] = useState(() =>
    initialData.content ? mergeContent(DEFAULT_CONTENT, initialData.content) : DEFAULT_CONTENT
  );
  const [path, setPath] = useState(() => initialPath || currentPath());
  const route = useMemo(() => resolvePath(path), [path]);
  const activeView = route.view;
  const [posts, setPosts] = useState(initialData.posts || null);
  // Prerendered posts date from the last build, so fetch the live list once
  // per page load even when we already have some.
  const [postsLoaded, setPostsLoaded] = useState(false);
  const prerenderedSlug = useRef(initialData.post?.slug);
  const [postCache, setPostCache] = useState(() =>
    initialData.post ? { [initialData.post.slug]: initialData.post } : {}
  );
  // Full text of the guides opened so far; false when one could not be loaded
  const [guideCache, setGuideCache] = useState(() =>
    initialData.guide ? { [initialData.guide.id]: initialData.guide } : {}
  );
  const [heroIndex, setHeroIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState("");
  const [toasts, setToasts] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [expandedServices, setExpandedServices] = useState(() => new Set());
  const [swipeHintDone, setSwipeHintDone] = useState(false);
  const [heroCtaInView, setHeroCtaInView] = useState(true);
  const heroTrackRef = useRef(null);
  const heroCtaRef = useRef(null);
  const isFirstRender = useRef(true);

  // Compact header once the page scrolls
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Browser back/forward, and old #section links from before pages had URLs
  useEffect(() => {
    const legacy = window.location.pathname === "/" && legacyHashPath(window.location.hash);
    if (legacy) {
      window.history.replaceState(null, "", legacy);
      setPath(legacy);
    }
    const onPopState = () => setPath(currentPath());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // While the mobile menu is open: hold the page still, close on Escape,
  // and close if the window grows past the mobile breakpoint
  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 861px)");
    const onDesktop = (e) => {
      if (e.matches) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktop);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [menuOpen]);

  // Tuck the mobile quick-action dock away while the hero's own buttons
  // are on screen, so the same two actions never show twice
  useEffect(() => {
    const target = heroCtaRef.current;
    if (activeView !== "home" || !target || !("IntersectionObserver" in window)) {
      setHeroCtaInView(false);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setHeroCtaInView(entry.isIntersecting),
      // Buttons hidden under the sticky header don't count as on screen
      { rootMargin: "-64px 0px 0px 0px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [activeView]);

  // Gentle fade-up reveal as sections enter the viewport. Content stays
  // visible when IntersectionObserver is missing or motion is reduced.
  useEffect(() => {
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) return;

    const root = document.documentElement;
    // On the first load, content already in view stays visible instead of
    // fading in after the scripts arrive (that delay hurt LCP badly)
    if (!root.classList.contains("js-reveal")) {
      document.querySelectorAll(".reveal").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-visible");
      });
    }
    root.classList.add("js-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    document.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // guideCache: a guide opened from a link gets its text after the page shows
  }, [path, submitted, posts, postCache, guideCache]);

  // Theme: defaults to light mode. Explicit user choice is saved and respected.
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    const saved = readSavedTheme();
    return saved || "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Theme-dependent UI (toggle icon, labels) renders as the prerendered HTML
  // did until after hydration, so a saved dark theme can't cause a mismatch.
  // The page colours come from data-theme, set before React even loads.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const uiTheme = hydrated ? theme : "light";

  function chooseTheme(next) {
    setTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage unavailable (private mode); choice lasts for this visit only
    }
  }

  const toggleTheme = () => {
    chooseTheme(theme === "dark" ? "light" : "dark");
  };

  // Fetch dynamic content updated from Admin Panel
  useEffect(() => {
    async function loadSiteContent() {
      try {
        const response = await fetch(`${API_URL}/content?t=${Date.now()}`);
        if (response.ok) {
          const liveData = await response.json();
          if (liveData && typeof liveData === "object") {
            setContent((prev) => mergeContent(prev, liveData));
          }
        }
      } catch (err) {
        console.warn("Using default content fallback:", err);
      }
    }

    loadSiteContent();

    // Re-fetch when user returns to this tab
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadSiteContent();
      }
    };
    window.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", loadSiteContent);

    // Cross-tab real-time sync with Admin panel
    let channel;
    try {
      channel = new BroadcastChannel("speech_connect_sync");
      channel.onmessage = (event) => {
        if (event.data === "content_updated") {
          loadSiteContent();
        }
      };
    } catch {
      // BroadcastChannel optional fallback
    }

    const handleStorage = (e) => {
      if (e.key === "speech_connect_content_updated") {
        loadSiteContent();
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", loadSiteContent);
      window.removeEventListener("storage", handleStorage);
      if (channel) channel.close();
    };
  }, []);

  const therapist = content.therapist || DEFAULT_CONTENT.therapist;
  const hero = content.hero || DEFAULT_CONTENT.hero;
  const heroPhotos =
    hero.photos && hero.photos.length
      ? hero.photos
      : DEFAULT_CONTENT.hero.photos;
  const highlights =
    content.highlights && content.highlights.length
      ? content.highlights
      : DEFAULT_CONTENT.highlights;
  const servicesList =
    content.services && content.services.length
      ? content.services
      : DEFAULT_CONTENT.services;
  const specializations =
    content.specializations && content.specializations.length
      ? content.specializations
      : DEFAULT_CONTENT.specializations;
  const concernSuggestions =
    content.concernSuggestions && content.concernSuggestions.length
      ? content.concernSuggestions
      : DEFAULT_CONTENT.concernSuggestions;
  const availabilityText =
    content.availabilityText || DEFAULT_CONTENT.availabilityText;
  const enquiryForm = {
    ...DEFAULT_CONTENT.enquiryForm,
    ...(content.enquiryForm || {}),
  };
  const activeCustomFields = withDefaultCustomFields(
    Array.isArray(enquiryForm.customFields)
      ? enquiryForm.customFields
      : DEFAULT_CONTENT.enquiryForm.customFields
  ).filter((field) => field && field.enabled !== false && field.label && field.label.trim());

  // Blog posts: the list feeds /blog plus "related reading" on landing and
  // post pages. A post cached as null was not found.
  const needsPosts = ["blog", "landing", "post"].includes(activeView);
  useEffect(() => {
    if (!needsPosts || postsLoaded) return;
    let cancelled = false;
    const fromApi = fetch(`${API_URL}/blog`)
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null);
    Promise.all([fromApi, loadCodePosts()])
      .then(([list, code]) => {
        if (cancelled) return;
        const merge = (items) => (code ? code.withCodePosts(items) : items);
        // If the API is unreachable, keep the prerendered list
        setPosts((current) => (Array.isArray(list) ? merge(list) : current || merge([])));
        setPostsLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [needsPosts, postsLoaded]);

  const postSlug = route.view === "post" ? route.slug : null;
  const currentPost = postSlug ? postCache[postSlug] : undefined;
  // Slugs whose request failed. That is not the same as "not found": a failed
  // request must never mark an article as missing (and so noindex)
  const [postErrors, setPostErrors] = useState({});
  useEffect(() => {
    // A prerendered post is refetched once in case it was edited since the build
    const stale = postSlug && postSlug === prerenderedSlug.current;
    if (!postSlug || (postSlug in postCache && !stale)) return;
    let cancelled = false;
    fetch(`${API_URL}/blog/${postSlug}`)
      .then((res) => {
        if (res.ok) return res.json();
        // Not in the database: it may be a post kept in code
        if (res.status === 404) {
          return loadCodePosts().then((code) => {
            if (!code) throw new Error("Could not load the posts kept in code");
            return code.findCodePost(postSlug) || null;
          });
        }
        throw new Error(`HTTP ${res.status}`);
      })
      .then((post) => {
        if (cancelled) return;
        if (stale) prerenderedSlug.current = null;
        // Keep the prerendered copy if the refetch fails
        if (stale && !post) return;
        setPostCache((cache) => ({ ...cache, [postSlug]: post }));
      })
      .catch(async () => {
        const codePost = (await loadCodePosts())?.findCodePost(postSlug);
        if (cancelled) return;
        if (stale) {
          prerenderedSlug.current = null;
          return;
        }
        if (codePost) setPostCache((cache) => ({ ...cache, [postSlug]: codePost }));
        else setPostErrors((errors) => ({ ...errors, [postSlug]: true }));
      });
    return () => {
      cancelled = true;
    };
  }, [postSlug, postCache]);

  const guideId = route.view === "guide" ? route.guide.id : null;
  const currentGuide = guideId ? guideCache[guideId] ?? null : null;
  useEffect(() => {
    if (!guideId || guideCache[guideId]) return;
    let cancelled = false;
    loadGuide(guideId)
      .catch(() => null)
      .then((guide) => {
        if (!cancelled) setGuideCache((cache) => ({ ...cache, [guideId]: guide || false }));
      });
    return () => {
      cancelled = true;
    };
    // Only when the guide changes: a failed load must not retry in a loop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guideId]);

  useEffect(() => {
    applySeo(buildSeo(route, { therapist, post: currentPost, guide: currentGuide }));
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (typeof window !== "undefined" && typeof window.fbq === "function") {
      window.fbq("track", "PageView");
    }
  }, [route, therapist, currentPost, currentGuide]);

  // A blog post keeps "Blog" highlighted in the navigation
  const navActive = activeView === "post" ? "blog" : activeView;

  // Hero photos change only when the visitor swipes or picks a dot (no
  // auto-rotation). The track is a native scroll-snap carousel, so the
  // scroll position is the source of truth and the dots follow it.
  const activeHeroIndex = Math.min(heroIndex, heroPhotos.length - 1);

  function handleHeroScroll(event) {
    const track = event.currentTarget;
    if (!track.clientWidth) return;
    setHeroIndex(Math.round(track.scrollLeft / track.clientWidth));
    setSwipeHintDone(true);
  }

  function goToHeroPhoto(index) {
    const track = heroTrackRef.current;
    if (!track) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({
      left: index * track.clientWidth,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  function showToast(message, type = "success") {
    const id = Date.now();
    setToasts((current) => [...current, { id, message, type }]);
    setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id));
    }, 4500);
  }

  const whatsappLink = useMemo(() => {
    const customLines = activeCustomFields
      .map((field) => {
        const val = (form.customValues?.[field.id] || "").trim();
        return val ? `${field.label}: ${val}` : "";
      })
      .filter(Boolean);

    const textParts = [
      WHATSAPP_GREETING,
      form.name ? `Name: ${form.name}` : "",
      form.email ? `Email: ${form.email}` : "",
      form.age ? `Age: ${form.age}` : "",
      form.gender ? `Gender: ${form.gender}` : "",
      form.phone ? `Mobile: ${form.phone}` : "",
      ...customLines,
      form.concerns ? `${enquiryForm.concernLabel || "Primary concerns or goals"}: ${form.concerns}` : "",
    ].filter(Boolean);

    const message = encodeURIComponent(textParts.join("\n"));
    return `https://wa.me/${(therapist.whatsapp || "919349412153").replace(/\D/g, "")}?text=${message}`;
  }, [form, therapist.whatsapp, therapist.name, activeCustomFields, enquiryForm.concernLabel]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function updateCustomField(fieldId, value) {
    setForm((current) => ({
      ...current,
      customValues: {
        ...(current.customValues || {}),
        [fieldId]: value,
      },
    }));
  }

  const selectedConcerns = splitConcerns(form.concerns);

  function toggleConcern(tag) {
    setForm((current) => {
      const parts = splitConcerns(current.concerns);
      const next = parts.includes(tag)
        ? parts.filter((part) => part !== tag)
        : [...parts, tag];
      return { ...current, concerns: next.join(", ") };
    });
  }

  function toggleService(key) {
    setExpandedServices((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function navigate(nextPath) {
    setPath(nextPath);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, "", nextPath);
    }
    setStatus("");
    setSubmitted(false);
    setMenuOpen(false);
    // The hero track remounts at its first photo, so the dots must too
    setHeroIndex(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function changeView(view) {
    navigate(PAGE_PATHS[view]);
  }

  // Props for an in-site <a>: a real href for crawlers, no reload for people
  function linkTo(targetPath) {
    return {
      href: targetPath,
      onClick: (event) => {
        if (!isPlainClick(event)) return;
        event.preventDefault();
        navigate(targetPath);
      },
    };
  }

  function bookForService(serviceTitle) {
    setForm((current) => ({
      ...current,
      concerns: `Interested in: ${serviceTitle}`,
    }));
    changeView("appointment");
  }

  async function submitAppointment(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus("Submitting your appointment request...");

    try {
      const customFieldsPayload = activeCustomFields
        .map((field) => ({
          id: field.id,
          label: field.label,
          value: String(form.customValues?.[field.id] || "").trim(),
        }))
        .filter((item) => item.value);

      const response = await fetch(`${API_URL}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          age: form.age,
          gender: form.gender,
          phone: form.phone,
          country: String(form.customValues?.country_place || form.country || "").trim(),
          concerns: form.concerns,
          customFields: customFieldsPayload,
        }),
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      setStatus("Appointment request received! We will contact you shortly.");
      showToast("Appointment request submitted successfully!", "success");
      setForm(EMPTY_FORM);
      setSubmitted(true);
      if (typeof window !== "undefined" && typeof window.fbq === "function") {
        window.fbq("track", "Lead");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setStatus("Unable to connect to server. Redirecting you to WhatsApp...");
      showToast("Opening WhatsApp to send your request directly.", "info");
      setTimeout(() => {
        window.open(whatsappLink, "_blank");
      }, 1200);
    } finally {
      setIsSubmitting(false);
    }
  }

  const whatsappDirect = `https://wa.me/${(therapist.whatsapp || "919349412153").replace(/\D/g, "")}?text=${encodeURIComponent(WHATSAPP_GREETING)}`;
  const emailLink = emailLinkProps(therapist.email);
  const callHref = `tel:${(therapist.call || "").replace(/\s+/g, "")}`;

  return (
    <div className="site-wrapper">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      {/* Header */}
      <header className={`topbar ${scrolled ? "is-scrolled" : ""}`}>
        <div className="topbar-inner">
          <a className="brand-link" {...linkTo("/")} aria-label="Speech Connect home">
            <img
              src={CLINIC_LOGO_URL}
              alt="Speech Connect logo"
              className="brand-logo-img"
            />
            <span className="brand-text-wrap">
              <span className="brand-title">Speech Connect</span>
              <span className="brand-sub">Online therapy</span>
            </span>
          </a>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {navItems.map((item) => (
              <a
                className={`nav-btn ${navActive === item.id ? "active-nav" : ""}`}
                key={item.id}
                aria-current={navActive === item.id ? "page" : undefined}
                {...linkTo(PAGE_PATHS[item.id])}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="topbar-right-group">
            <button
              className="topbar-cta-btn"
              type="button"
              onClick={() => changeView("appointment")}
            >
              Book a session
            </button>

            <button
              className="theme-toggle-btn"
              type="button"
              onClick={toggleTheme}
              aria-label={uiTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={uiTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              <Icon name={uiTheme === "dark" ? "sun" : "moon"} size={19} />
            </button>

            <button
              className={`menu-toggle ${menuOpen ? "open" : ""}`}
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-drawer"
            >
              <span className="hamburger-line"></span>
              <span className="hamburger-line"></span>
              <span className="hamburger-line"></span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <div
          id="mobile-drawer"
          className={`mobile-drawer ${menuOpen ? "drawer-open" : ""}`}
        >
          <nav className="mobile-nav-links" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <a
                className={`mobile-nav-btn ${navActive === item.id ? "active-mobile-nav" : ""}`}
                key={item.id}
                aria-current={navActive === item.id ? "page" : undefined}
                {...linkTo(PAGE_PATHS[item.id])}
              >
                <span>{item.label}</span>
                <Icon name="arrowRight" size={18} className="mobile-nav-arrow" />
              </a>
            ))}
          </nav>

          <div className="mobile-drawer-footer">
            <div className="mobile-theme-row">
              <span className="mobile-theme-label">Appearance</span>
              <div className="theme-toggle-chips" role="group" aria-label="Colour theme">
                <button
                  type="button"
                  className={`theme-chip ${uiTheme === "light" ? "active" : ""}`}
                  aria-pressed={uiTheme === "light"}
                  onClick={() => chooseTheme("light")}
                >
                  <Icon name="sun" size={16} /> Light
                </button>
                <button
                  type="button"
                  className={`theme-chip ${uiTheme === "dark" ? "active" : ""}`}
                  aria-pressed={uiTheme === "dark"}
                  onClick={() => chooseTheme("dark")}
                >
                  <Icon name="moon" size={16} /> Dark
                </button>
              </div>
            </div>

            <button
              className="primary-btn"
              type="button"
              onClick={() => changeView("appointment")}
            >
              Book an appointment
            </button>
            <a
              className="whatsapp-btn"
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="whatsapp" size={18} />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      {/* Dims the page behind the mobile menu; tapping it closes the menu */}
      <div
        className={`mobile-drawer-scrim ${menuOpen ? "scrim-open" : ""}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      <main className="main-content" id="main" tabIndex={-1}>
        {/* HOME VIEW */}
        {activeView === "home" && (
          <>
            <section className="hero-section" id="home">
              <div className="section-wrap hero-grid">
                <div className="hero-text-col">
                  <span className="eyebrow reveal">
                    <span className="eyebrow-dot" aria-hidden="true" />
                    {hero.badge}
                  </span>

                  <h1 className="hero-heading reveal">{withAmpersand(hero.title)}</h1>

                  <p className="lead reveal">{hero.description}</p>

                  <p className="hero-location reveal">
                    <Icon name="globe" size={16} />
                    <span>
                      Based in India, offering international online speech therapy
                    </span>
                  </p>

                  <div className="hero-cta-group reveal" ref={heroCtaRef}>
                    <button
                      className="primary-btn"
                      type="button"
                      onClick={() => changeView("appointment")}
                    >
                      <span>Book an appointment</span>
                      <Icon name="arrowRight" size={18} className="btn-arrow" />
                    </button>
                    <a
                      className="whatsapp-btn"
                      href={whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Icon name="whatsapp" size={18} />
                      <span>Chat on WhatsApp</span>
                    </a>
                  </div>

                  <p className="hero-note reveal">
                    <Icon name="clock" size={16} />
                    {availabilityText}
                  </p>
                </div>

                <div className="hero-visual reveal">
                  <span className="voice-ripples" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                  <Blob variant={2} className="hero-accent-blob" />
                  <div className="blob-frame hero-photo-frame">
                    {/* Swipe on touch screens (one photo per swipe); the dots scroll it too */}
                    <div
                      ref={heroTrackRef}
                      className={`hero-track ${heroPhotos.length > 1 && !swipeHintDone ? "swipe-hint" : ""}`}
                      onScroll={handleHeroScroll}
                      onPointerDown={() => setSwipeHintDone(true)}
                      onAnimationEnd={(e) => {
                        if (e.animationName === "swipeHint") setSwipeHintDone(true);
                      }}
                    >
                      {heroPhotos.map((photo, index) => (
                        <img
                          key={photo}
                          src={cdnImage(photo, 900)}
                          srcSet={`${cdnImage(photo, 480)} 480w, ${cdnImage(photo, 900)} 900w, ${cdnImage(photo, 1200)} 1200w`}
                          sizes="(max-width: 860px) 85vw, 560px"
                          // Hero images are illustrations, not photos of Najiya
                          alt="Illustration of an online speech therapy session by video call"
                          className="hero-slide"
                          loading={index < 2 ? "eager" : "lazy"}
                          fetchPriority={index === 0 ? "high" : "auto"}
                          draggable={false}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="floating-card float-a">
                    <span className="icon-badge small tint-0">
                      <Icon name="video" size={18} />
                    </span>
                    <span>
                      <strong>Live online sessions</strong>
                      <small>From the comfort of home</small>
                    </span>
                  </div>
                  <div className="floating-card float-b">
                    <span className="icon-badge small tint-1">
                      <Icon name="users" size={18} />
                    </span>
                    <span>
                      <strong>Children &amp; adults</strong>
                      <small>Individualised care</small>
                    </span>
                  </div>

                  {heroPhotos.length > 1 && (
                    <div className="photo-dots" role="group" aria-label="Choose photo">
                      {heroPhotos.map((photo, index) => (
                        <button
                          key={photo}
                          type="button"
                          className={`photo-dot ${index === activeHeroIndex ? "active" : ""}`}
                          aria-label={`Show photo ${index + 1}`}
                          aria-pressed={index === activeHeroIndex}
                          onClick={() => goToHeroPhoto(index)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Trust strip */}
              <div className="section-wrap">
                <ul className="trust-strip reveal" aria-label="Why families choose Speech Connect">
                  {TRUST_POINTS.map((point, idx) => (
                    <li className="trust-item" key={point.title}>
                      <span className={`icon-badge small tint-${idx % 4}`}>
                        <Icon name={point.icon} size={20} />
                      </span>
                      <span>
                        <strong>{point.title}</strong>
                        <small>{point.sub}</small>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Who we help */}
            <section className="who-section" aria-labelledby="who-title">
              <div className="section-wrap">
                <div className="section-head centered reveal">
                  <span className="eyebrow">Who we help</span>
                  <h2 className="section-title" id="who-title">
                    Support for every <em>stage of life</em>
                  </h2>
                  <p className="lead">
                    Whether it is a toddler's first words or an adult relearning
                    to speak after a stroke, every plan starts with listening.
                  </p>
                </div>

                <div className="who-grid">
                  {WHO_WE_HELP.map((group, idx) => (
                    <article className={`who-card tint-${idx === 0 ? 1 : 2} reveal`} key={group.title}>
                      <div className="who-media">
                        <img src={group.image} alt={group.alt} loading="lazy" />
                      </div>
                      <div className="who-body">
                        <h3 className="card-title who-title">{group.title}</h3>
                        <p>{group.desc}</p>
                        <ul className="who-topics" aria-label={`Common areas for ${group.title.toLowerCase()}`}>
                          {group.topics.map((topic) => (
                            <li key={topic}>{topic}</li>
                          ))}
                        </ul>
                        <button
                          type="button"
                          className="text-link"
                          onClick={() => changeView("services")}
                        >
                          Explore services <Icon name="arrowRight" size={16} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* Highlights band */}
            <WaveDivider />
            <section className="band highlights-section" aria-labelledby="approach-title">
              <div className="section-wrap">
                <div className="section-head centered reveal">
                  <span className="eyebrow">Our clinical approach</span>
                  <h2 className="section-title" id="approach-title">
                    Care designed <em>around you</em>
                  </h2>
                  <p className="lead">
                    Evidence-based therapy, delivered with warmth and tailored to
                    each person's strengths and goals.
                  </p>
                </div>

                <div className="highlights-grid" role="list">
                  {highlights.map((item, idx) => (
                    <article
                      className={`highlight-card tint-${idx % 4} reveal`}
                      key={item.num || idx}
                      role="listitem"
                    >
                      <span className="card-num" aria-hidden="true">
                        {item.num || String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="icon-badge">
                        <Icon name={iconFor(item.title)} />
                      </span>
                      <h3 className="card-title">{item.title}</h3>
                      <p>{item.desc}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
            <WaveDivider flip />

            {/* Founder */}
            <section className="meet-section" aria-labelledby="meet-title">
              <div className="section-wrap meet-grid">
                <div className="meet-visual reveal">
                  <Blob variant={1} className="meet-blob" />
                  <div className="blob-frame meet-photo-frame">
                    <img
                      src={PORTRAIT_PATH}
                      srcSet={PORTRAIT_SRCSET}
                      sizes="(max-width: 860px) 80vw, 480px"
                      width="1600"
                      height="1600"
                      alt={`${therapist.name}, ${therapist.role}`}
                      className="blob-photo"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="meet-body">
                  <span className="eyebrow reveal">Founder</span>
                  <h2 className="section-title reveal" id="meet-title">
                    Hello, I'm <em>{therapist.name}</em>
                  </h2>
                  <p className="meet-role reveal">{therapist.role}</p>
                  {therapist.bioParagraphs?.[1] && (
                    <p className="lead reveal">{therapist.bioParagraphs[1]}</p>
                  )}
                  <ul className="credential-pills reveal" aria-label="Credentials">
                    <li className="chip">
                      <Icon name="graduation" size={18} />
                      {therapist.degrees}
                    </li>
                    <li className="chip">
                      <Icon name="award" size={18} />
                      RCI registered
                    </li>
                  </ul>
                  <div className="action-row reveal">
                    <button
                      className="secondary-btn"
                      type="button"
                      onClick={() => changeView("about")}
                    >
                      Read full profile
                      <Icon name="arrowRight" size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* How it works */}
            <section className="steps-section" aria-labelledby="steps-title">
              <div className="section-wrap">
                <div className="section-head centered reveal">
                  <span className="eyebrow">How online therapy works</span>
                  <h2 className="section-title" id="steps-title">
                    Four gentle steps to <em>clearer communication</em>
                  </h2>
                </div>

                <div className="steps-track">
                  <svg
                    className="steps-path"
                    viewBox="0 0 1000 120"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M125,60 C220,0 280,120 375,60 S530,0 625,60 S780,120 875,60" />
                  </svg>
                  <ol className="steps-list">
                    {HOW_IT_WORKS.map((step, idx) => (
                      <li className="step reveal" key={step.title}>
                        <span className={`step-circle tint-${idx % 4}`}>
                          <span className="step-num">{idx + 1}</span>
                        </span>
                        <div className="step-body">
                          <h3 className="card-title">{step.title}</h3>
                          <p>{step.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </section>

            {/* Therapy from home */}
            <section className="home-benefits" aria-labelledby="benefits-title">
              <div className="section-wrap benefits-grid">
                <div className="benefits-media reveal">
                  <img
                    src="/images/gallery/therapy-at-home.jpg"
                    alt="A parent joining an online therapy session on a tablet from her living room"
                    loading="lazy"
                  />
                  <div className="floating-card benefits-badge">
                    <span className="icon-badge small tint-0">
                      <Icon name="lock" size={18} />
                    </span>
                    <span>
                      <strong>Private &amp; secure</strong>
                      <small>Confidential video sessions</small>
                    </span>
                  </div>
                </div>
                <div className="benefits-body">
                  <span className="eyebrow reveal">Therapy from home</span>
                  <h2 className="section-title reveal" id="benefits-title">
                    Real progress, <em>right where life happens</em>
                  </h2>
                  <ul className="benefit-list">
                    {HOME_BENEFITS.map((benefit, idx) => (
                      <li className="benefit reveal" key={benefit.title}>
                        <span className={`icon-badge small tint-${idx % 4}`}>
                          <Icon name={benefit.icon} size={18} />
                        </span>
                        <span>
                          <strong>{benefit.title}</strong>
                          <small>{benefit.desc}</small>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <AreaLinks linkTo={linkTo} />

            {/* Client reviews: real ones only, listed in src/content/reviews.js */}
            {REVIEWS.length > 0 && (
              <section className="reviews-section" aria-labelledby="reviews-title">
                <div className="section-wrap">
                  <div className="section-head centered reveal">
                    <span className="eyebrow">Client reviews</span>
                    <h2 className="section-title" id="reviews-title">
                      What families <em>say</em>
                    </h2>
                    <p className="lead">
                      Parents and adults from around the world share their experience of online
                      speech therapy with Speech Connect.
                    </p>
                  </div>
                  <div className="reviews-grid">
                    {REVIEWS.map((review, index) => (
                      <figure className="review-card reveal" key={`${review.name}-${index}`}>
                        {Number(review.rating) > 0 && (
                          <div className="review-stars" role="img" aria-label={`${review.rating} out of 5 stars`}>
                            {"★".repeat(Math.min(5, Number(review.rating)))}
                            <span aria-hidden="true">{"★".repeat(5 - Math.min(5, Number(review.rating)))}</span>
                          </div>
                        )}
                        <blockquote>
                          <p>{review.text}</p>
                        </blockquote>
                        <figcaption>
                          <strong>{review.name}</strong>
                          <span>
                            {[review.relation, review.location].filter(Boolean).join(" · ")}
                          </span>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* FAQ */}
            <section className="faq-section" aria-labelledby="faq-title">
              <div className="section-wrap faq-grid">
                <div className="section-head faq-head reveal">
                  <span className="eyebrow">Questions parents ask</span>
                  <h2 className="section-title" id="faq-title">
                    Frequently asked <em>questions</em>
                  </h2>
                  <p className="lead">
                    Can't find your answer? Message us on WhatsApp and we will
                    get back to you.
                  </p>
                  <a
                    className="whatsapp-btn"
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon name="whatsapp" size={18} />
                    <span>Ask a question</span>
                  </a>
                </div>
                <div className="faq-list">
                  {FAQS.map((item, idx) => (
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

            {/* Closing CTA */}
            <section className="section-wrap cta-section">
              <div className="cta-band reveal">
                <Blob variant={2} className="cta-blob" />
                <div className="cta-band-text">
                  <h2>
                    Every voice deserves <em>to be heard</em>
                  </h2>
                  <p>
                    Take the first step today. Tell us a little about your
                    concerns and we will guide you to the right therapy plan.
                  </p>
                </div>
                <div className="cta-band-actions">
                  <button
                    className="primary-btn"
                    type="button"
                    onClick={() => changeView("appointment")}
                  >
                    Book an appointment
                  </button>
                  <button
                    className="secondary-btn"
                    type="button"
                    onClick={() => changeView("services")}
                  >
                    Explore services
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {/* ABOUT VIEW */}
        {activeView === "about" && (
          <section className="page-section about-page" id="about">
            <div className="section-wrap about-grid">
              <div className="about-visual reveal">
                <Blob variant={2} className="about-photo-blob" />
                <div className="blob-frame about-photo-frame">
                  <img
                    src={PORTRAIT_PATH}
                    srcSet={PORTRAIT_SRCSET}
                    sizes="(max-width: 860px) 80vw, 480px"
                    width="1600"
                    height="1600"
                    alt={`${therapist.name}, ${therapist.role}`}
                    className="blob-photo"
                  />
                </div>
                <div className="floating-card about-caption">
                  <span className="icon-badge small tint-0">
                    <Icon name="award" size={18} />
                  </span>
                  <span>
                    <strong>{therapist.council || "RCI Certified"}</strong>
                    <small>Registered speech-language pathologist</small>
                  </span>
                </div>
              </div>

              <div className="about-bio-column">
                <span className="eyebrow reveal">Founder</span>
                <h1 className="bio-title reveal">{therapist.name}</h1>
                <p className="bio-subtitle reveal">{therapist.role}</p>

                <ul className="credential-pills reveal" aria-label="Credentials">
                  <li className="chip">
                    <Icon name="graduation" size={18} />
                    {therapist.degrees}
                  </li>
                  <li className="chip">
                    <Icon name="award" size={18} />
                    RCI registered
                  </li>
                </ul>

                <div className="bio-prose reveal">
                  {(therapist.bioParagraphs || []).map((paragraph, index) => (
                    <p key={index}>{withoutCrr(paragraph)}</p>
                  ))}
                </div>

                <div className="expertise-block reveal">
                  <h2 className="card-title">Areas of clinical specialisation</h2>
                  <ul className="expertise-tags">
                    {specializations.map((spec, idx) => (
                      <li className={`expertise-tag tint-${idx % 4}`} key={spec}>
                        {spec}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="action-row reveal">
                  <button
                    className="primary-btn"
                    type="button"
                    onClick={() => changeView("appointment")}
                  >
                    Schedule an assessment
                  </button>
                  <a
                    className="whatsapp-btn"
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon name="whatsapp" size={18} />
                    <span>Ask a question</span>
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* SERVICES VIEW */}
        {activeView === "services" && (
          <section className="page-section services-page" id="services">
            <div className="section-wrap">
              <div className="section-head centered reveal">
                <span className="eyebrow">Our clinical services</span>
                <h1 className="page-main-heading">
                  Comprehensive <em>telepractice care</em>
                </h1>
                <p className="lead">
                  Specialised evaluation and individualised therapy programmes,
                  delivered online for toddlers, school-age children, teens and
                  adults.
                </p>
              </div>

              <div className="services-bento">
                {servicesList.map((service, idx) => {
                  const key = service.num || String(idx);
                  const expanded = expandedServices.has(key);
                  const descId = `service-desc-${idx}`;
                  return (
                    <article
                      className={`service-card tint-${idx % 4} ${idx % 5 === 0 ? "wide" : ""} reveal`}
                      key={key}
                    >
                      <div className="service-card-top">
                        <span className="icon-badge">
                          <Icon name={iconFor(service.title)} />
                        </span>
                        {service.tag && (
                          <span className="service-tag">{service.tag}</span>
                        )}
                      </div>
                      <h2 className="card-title">{service.title}</h2>
                      <p
                        id={descId}
                        className={`service-desc ${expanded ? "expanded" : ""}`}
                      >
                        {service.desc}
                      </p>
                      <div className="service-card-actions">
                        <button
                          type="button"
                          className="text-link"
                          aria-expanded={expanded}
                          aria-controls={descId}
                          onClick={() => toggleService(key)}
                        >
                          {expanded ? "Show less" : "Learn more"}
                          <Icon
                            name="chevronDown"
                            size={16}
                            className={`chevron ${expanded ? "up" : ""}`}
                          />
                        </button>
                        <button
                          type="button"
                          className="book-pill"
                          onClick={() => bookForService(service.title)}
                        >
                          Book this
                          <Icon name="arrowRight" size={16} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="cta-band reveal">
                <Blob variant={0} className="cta-blob" />
                <div className="cta-band-text">
                  <h2>
                    Unsure which service <em>fits?</em>
                  </h2>
                  <p>
                    Reach out for an initial consultation and we will guide you
                    to the right therapeutic plan.
                  </p>
                </div>
                <div className="cta-band-actions">
                  <button
                    className="primary-btn"
                    type="button"
                    onClick={() => changeView("appointment")}
                  >
                    Book an assessment
                  </button>
                  <a
                    className="whatsapp-btn"
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon name="whatsapp" size={18} />
                    <span>Ask on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
            <AreaLinks linkTo={linkTo} />
          </section>
        )}

        {/* APPOINTMENT VIEW */}
        {activeView === "appointment" && (
          <section className="booking-page" id="appointment">
            <div className="section-wrap section-head centered reveal booking-head">
              <span className="eyebrow">Consultation booking</span>
              <h1 className="page-main-heading">
                Book an <em>appointment</em>
              </h1>
              <p className="lead">
                Share a few details and we will get in touch promptly to confirm
                a time that suits you.
              </p>
            </div>

            <WaveDivider />
            <div className="band booking-band">
              <div className="section-wrap booking-layout">
                {submitted ? (
                  <div className="booking-card success-card" role="status">
                    <span className="success-icon">
                      <Icon name="check" size={30} strokeWidth={2.2} />
                    </span>
                    <h2>Thank you, your request is in</h2>
                    <p className="lead">
                      {therapist.name} will review your details and contact you
                      shortly to confirm your consultation.
                    </p>
                    <ol className="next-steps">
                      <li>
                        <strong>We review your request</strong>
                        <span>Usually the same or next working day.</span>
                      </li>
                      <li>
                        <strong>We contact you to confirm</strong>
                        <span>By phone or WhatsApp, at a time that suits you.</span>
                      </li>
                      <li>
                        <strong>Your first session</strong>
                        <span>A relaxed intake consultation, fully online.</span>
                      </li>
                    </ol>
                    <div className="action-row">
                      <button
                        className="primary-btn"
                        type="button"
                        onClick={() => changeView("home")}
                      >
                        Back to home
                      </button>
                      <button
                        className="secondary-btn"
                        type="button"
                        onClick={() => setSubmitted(false)}
                      >
                        Send another request
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="booking-card">
                    <form className="booking-form" onSubmit={submitAppointment}>
                      <div className="form-field">
                        <label className="form-label" htmlFor="form-name">
                          Full name <span className="req" aria-hidden="true">*</span>
                        </label>
                        <input
                          id="form-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          className="form-input"
                          placeholder="e.g. Sarah Jenkins"
                          value={form.name}
                          onChange={updateField}
                          required
                        />
                      </div>

                      <div className="form-row">
                        <div className="form-field">
                          <label className="form-label" htmlFor="form-age">
                            Age (years) <span className="req" aria-hidden="true">*</span>
                          </label>
                          <input
                            id="form-age"
                            name="age"
                            type="number"
                            min="0"
                            max="120"
                            inputMode="numeric"
                            className="form-input"
                            placeholder="e.g. 5"
                            value={form.age}
                            onChange={updateField}
                            required
                          />
                        </div>

                        <div className="form-field">
                          <label className="form-label" htmlFor="form-gender">
                            Gender <span className="req" aria-hidden="true">*</span>
                          </label>
                          <select
                            id="form-gender"
                            name="gender"
                            className="form-input form-select"
                            value={form.gender}
                            onChange={updateField}
                            required
                          >
                            <option value="">Select</option>
                            <option value="Female">Female</option>
                            <option value="Male">Male</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-row">
                        <div className="form-field">
                          <label className="form-label" htmlFor="form-phone">
                            Mobile / WhatsApp <span className="req" aria-hidden="true">*</span>
                          </label>
                          <input
                            id="form-phone"
                            name="phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            className="form-input"
                            placeholder="e.g. +91 98765 43210"
                            value={form.phone}
                            onChange={updateField}
                            required
                          />
                        </div>

                        <div className="form-field">
                          <label className="form-label" htmlFor="form-email">
                            Email <span className="field-hint">(for instant confirmation)</span>
                          </label>
                          <input
                            id="form-email"
                            name="email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            className="form-input"
                            placeholder="e.g. parent@gmail.com"
                            value={form.email}
                            onChange={updateField}
                          />
                        </div>
                      </div>

                      {activeCustomFields.length > 0 &&
                        activeCustomFields.map((field) => {
                          const fieldId = `form-custom-${field.id}`;
                          const fieldVal = form.customValues?.[field.id] || "";
                          return (
                            <div className="form-field" key={field.id}>
                              <label className="form-label" htmlFor={fieldId}>
                                {field.label}{" "}
                                {field.required && (
                                  <span className="req" aria-hidden="true">*</span>
                                )}
                              </label>
                              {field.type === "select" ? (
                                <select
                                  id={fieldId}
                                  className="form-input form-select"
                                  value={fieldVal}
                                  onChange={(e) => updateCustomField(field.id, e.target.value)}
                                  required={Boolean(field.required)}
                                >
                                  <option value="">
                                    {field.placeholder || "Select"}
                                  </option>
                                  {(Array.isArray(field.options) ? field.options : []).map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              ) : field.type === "textarea" ? (
                                <textarea
                                  id={fieldId}
                                  className="form-input form-textarea"
                                  rows="3"
                                  placeholder={field.placeholder || ""}
                                  value={fieldVal}
                                  onChange={(e) => updateCustomField(field.id, e.target.value)}
                                  required={Boolean(field.required)}
                                />
                              ) : (
                                <input
                                  id={fieldId}
                                  type="text"
                                  className="form-input"
                                  placeholder={field.placeholder || ""}
                                  value={fieldVal}
                                  onChange={(e) => updateCustomField(field.id, e.target.value)}
                                  required={Boolean(field.required)}
                                />
                              )}
                            </div>
                          );
                        })}

                      <div className="form-field">
                        <div className="label-with-hint">
                          <label className="form-label" htmlFor="form-concerns">
                            {enquiryForm.concernLabel || "Primary concerns or goals"}{" "}
                            <span className="req" aria-hidden="true">*</span>
                          </label>
                          <span className="field-hint" id="concern-hint">
                            {enquiryForm.concernHint || "Tap the topics that apply, or describe in your own words"}
                          </span>
                        </div>

                        <div className="concern-chips" role="group" aria-describedby="concern-hint">
                          {concernSuggestions.map((tag) => {
                            const selected = selectedConcerns.includes(tag);
                            return (
                              <button
                                key={tag}
                                type="button"
                                className={`concern-chip ${selected ? "selected" : ""}`}
                                aria-pressed={selected}
                                onClick={() => toggleConcern(tag)}
                              >
                                {selected && <Icon name="check" size={14} strokeWidth={2.4} />}
                                {tag}
                              </button>
                            );
                          })}
                        </div>

                        <textarea
                          id="form-concerns"
                          name="concerns"
                          className="form-input form-textarea"
                          value={form.concerns}
                          onChange={updateField}
                          placeholder={
                            enquiryForm.concernPlaceholder ||
                            "Describe the main speech or language concerns, difficulties or goals..."
                          }
                          rows="4"
                          required
                        />
                      </div>

                      <div className="form-actions">
                        <button
                          className="primary-btn submit-btn"
                          type="submit"
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? (
                            <>
                              <span className="spinner" aria-hidden="true" />
                              <span>Sending request...</span>
                            </>
                          ) : (
                            <span>Submit appointment request</span>
                          )}
                        </button>

                        <a
                          className="whatsapp-btn"
                          href={whatsappLink}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Icon name="whatsapp" size={18} />
                          <span>Or book via WhatsApp</span>
                        </a>
                      </div>

                      <p className="form-legal-note">
                        By submitting, you agree to our{" "}
                        <a {...linkTo(PAGE_PATHS.terms)}>Terms &amp; Conditions</a> and{" "}
                        <a {...linkTo(PAGE_PATHS.privacy)}>Privacy Policy</a>
                        .
                      </p>

                      <div className="status-region" aria-live="polite">
                        {status && <p className="status-notice">{status}</p>}
                      </div>
                    </form>
                  </div>
                )}

                <aside className="booking-aside">
                  <div className="aside-card tint-0">
                    <h2 className="card-title">What to expect</h2>
                    <ul className="info-checklist">
                      <li>
                        <span className="check-bullet" aria-hidden="true">
                          <Icon name="check" size={14} strokeWidth={2.4} />
                        </span>
                        <div>
                          <strong>Confidential assessment</strong>
                          <p>A detailed intake on speech history, milestones and challenges.</p>
                        </div>
                      </li>
                      <li>
                        <span className="check-bullet" aria-hidden="true">
                          <Icon name="check" size={14} strokeWidth={2.4} />
                        </span>
                        <div>
                          <strong>Personalised roadmap</strong>
                          <p>Clear therapy objectives and a realistic milestone timeline.</p>
                        </div>
                      </li>
                      <li>
                        <span className="check-bullet" aria-hidden="true">
                          <Icon name="check" size={14} strokeWidth={2.4} />
                        </span>
                        <div>
                          <strong>Flexible sessions</strong>
                          <p>Online appointments planned around your family's routine.</p>
                        </div>
                      </li>
                    </ul>
                  </div>

                  <div className="aside-card tint-2 privacy-card">
                    <span className="icon-badge small">
                      <Icon name="lock" size={18} />
                    </span>
                    <div>
                      <strong>Privacy &amp; confidentiality</strong>
                      <p>
                        All clinical communication and records are handled with
                        strict professional confidentiality.
                      </p>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
            <WaveDivider flip />
          </section>
        )}

        {/* CONTACT VIEW */}
        {activeView === "contact" && (
          <section className="page-section contact-page" id="contact">
            <div className="section-wrap">
              <div className="section-head centered reveal">
                <span className="eyebrow">Get in touch</span>
                <h1 className="page-main-heading">
                  We are <em>here to help</em>
                </h1>
                <p className="lead">
                  Reach {therapist.name} directly for questions, consultations or
                  scheduling, whichever way suits you best.
                </p>
              </div>

              <div className="contact-tiles">
                <a className="contact-tile tint-0 reveal" href={callHref}>
                  <span className="icon-badge">
                    <Icon name="phone" />
                  </span>
                  <span className="contact-category">Phone consultation</span>
                  <strong className="contact-headline">{therapist.call}</strong>
                  <span className="contact-action">
                    Call now <Icon name="arrowRight" size={16} />
                  </span>
                </a>

                <a
                  className="contact-tile tint-1 reveal"
                  href={whatsappDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="icon-badge">
                    <Icon name="whatsapp" />
                  </span>
                  <span className="contact-category">Instant chat</span>
                  <strong className="contact-headline">{therapist.whatsapp}</strong>
                  <span className="contact-action">
                    Chat on WhatsApp <Icon name="arrowRight" size={16} />
                  </span>
                </a>

                <a className="contact-tile tint-2 reveal" {...emailLink}>
                  <span className="icon-badge">
                    <Icon name="mail" />
                  </span>
                  <span className="contact-category">Email</span>
                  <strong className="contact-headline">{therapist.email}</strong>
                  <span className="contact-action">
                    Write to us <Icon name="arrowRight" size={16} />
                  </span>
                </a>

                <a
                  className="contact-tile tint-3 reveal"
                  href={therapist.linkedIn}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="icon-badge">
                    <Icon name="linkedin" />
                  </span>
                  <span className="contact-category">Professional network</span>
                  <strong className="contact-headline">{therapist.linkedInName}</strong>
                  <span className="contact-action">
                    View LinkedIn profile <Icon name="arrowRight" size={16} />
                  </span>
                </a>
              </div>

              <div className="hours-card reveal">
                <div>
                  <h2 className="card-title">Availability</h2>
                  <p>Online appointments through secure telepractice.</p>
                  <span className="hours-pill">
                    <Icon name="clock" size={16} />
                    {availabilityText}
                  </span>
                </div>
                <button
                  className="primary-btn"
                  type="button"
                  onClick={() => changeView("appointment")}
                >
                  Book your consultation
                </button>
              </div>
            </div>
          </section>
        )}

        {activeView === "landing" && (
          <LandingPage
            key={route.landing.id}
            page={route.landing}
            therapist={therapist}
            posts={posts}
            linkTo={linkTo}
            whatsappLink={whatsappLink}
          />
        )}
        {activeView === "guide" && (
          <GuidePage
            key={guideId}
            guide={route.guide}
            body={currentGuide}
            linkTo={linkTo}
            whatsappLink={whatsappLink}
          />
        )}
        {activeView === "blog" && <BlogIndex posts={posts} linkTo={linkTo} />}
        {activeView === "post" && (
          <BlogPost
            key={postSlug}
            post={currentPost}
            failed={Boolean(postErrors[postSlug])}
            posts={posts}
            therapist={therapist}
            linkTo={linkTo}
            whatsappLink={whatsappLink}
          />
        )}
        {activeView === "notFound" && <NotFound linkTo={linkTo} />}
        {activeView === "areas" && <AreasPage linkTo={linkTo} whatsappLink={whatsappLink} />}

        {activeView === "privacy" && <PrivacyPolicy therapist={therapist} />}
        {activeView === "terms" && <TermsAndConditions therapist={therapist} />}
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <div className="section-wrap footer-grid">
          <div className="footer-brand">
            <div className="footer-brand-badge">
              <img src={CLINIC_LOGO_URL} alt="Speech Connect logo" className="brand-logo-img" />
              <span className="brand-text-wrap">
                <span className="brand-title">Speech Connect</span>
                <span className="brand-sub">Online speech &amp; language telepractice</span>
              </span>
            </div>
            <p>
              Evidence-based online care led by{" "}
              <strong>{therapist.name || "Najiya P M"}</strong> (
              {therapist.degrees || "M.Sc. SLP, OPT"}), registered with the
              Rehabilitation Council of India (RCI) &amp; Department of Health
              (DOH), UAE.
            </p>
          </div>

          <nav className="footer-col" aria-label="Footer navigation">
            <h2 className="footer-heading">Explore</h2>
            <ul className="footer-links">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    className={`footer-link ${navActive === item.id ? "active" : ""}`}
                    {...linkTo(PAGE_PATHS[item.id])}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer-col footer-areas" aria-label="Areas we serve">
            <h2 className="footer-heading">Areas we serve</h2>
            <ul className="footer-links">
              {LANDING_PAGES.filter((page) => FOOTER_AREA_IDS.includes(page.id)).map((page) => (
                <li key={page.id}>
                  <a
                    className={`footer-link ${route.landing?.id === page.id ? "active" : ""}`}
                    {...linkTo(page.path)}
                  >
                    {page.navLabel}
                  </a>
                </li>
              ))}
              <li>
                <a
                  className={`footer-link footer-link-more ${activeView === "areas" ? "active" : ""}`}
                  {...linkTo(PAGE_PATHS.areas)}
                >
                  View more <Icon name="arrowRight" size={14} />
                </a>
              </li>
            </ul>
          </nav>

          <div className="footer-col">
            <h2 className="footer-heading">Get in touch</h2>
            <ul className="footer-links">
              {therapist.whatsapp && (
                <li>
                  <a className="footer-link" href={whatsappDirect} target="_blank" rel="noopener noreferrer">
                    <Icon name="whatsapp" size={16} /> WhatsApp
                  </a>
                </li>
              )}
              {therapist.call && (
                <li>
                  <a className="footer-link" href={callHref}>
                    <Icon name="phone" size={16} /> {therapist.call}
                  </a>
                </li>
              )}
              {therapist.email && (
                <li>
                  <a className="footer-link" {...emailLink}>
                    <Icon name="mail" size={16} /> Email us
                  </a>
                </li>
              )}
            </ul>
            {/* The footer column is too narrow for one line, so split the
                days from the timings ("Monday – Saturday • Flexible Timings") */}
            <span className="hours-pill footer-hours">
              <Icon name="clock" size={16} />
              <span className="footer-hours-text">
                {availabilityText
                  .split("•")
                  .map((part) => part.trim())
                  .filter(Boolean)
                  .map((part) => (
                    <span key={part}>{part}</span>
                  ))}
              </span>
            </span>
          </div>
        </div>

        <div className="section-wrap footer-bottom">
          <span>© {new Date().getFullYear()} Speech Connect. All rights reserved.</span>
          <nav className="footer-legal" aria-label="Legal">
            <a className={activeView === "privacy" ? "active" : ""} {...linkTo(PAGE_PATHS.privacy)}>
              Privacy Policy
            </a>
            <a className={activeView === "terms" ? "active" : ""} {...linkTo(PAGE_PATHS.terms)}>
              Terms &amp; Conditions
            </a>
          </nav>
        </div>
      </footer>

      {/* Mobile sticky quick actions (hidden on the booking page) */}
      {activeView !== "appointment" && (
        <aside
          className={`mobile-sticky-dock ${heroCtaInView ? "is-tucked" : ""}`}
          aria-label="Quick actions"
        >
          <button
            className="dock-book-btn"
            type="button"
            onClick={() => changeView("appointment")}
          >
            Book a consultation
          </button>
          <a
            className="dock-whatsapp-btn"
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Message on WhatsApp"
          >
            <Icon name="whatsapp" size={20} />
            <span>WhatsApp</span>
          </a>
        </aside>
      )}

      <EnquiryPopup
        paused={activeView === "appointment" || submitted || menuOpen}
        whatsappLink={whatsappLink}
      />

      {/* Toast Notifications */}
      <div className="toast-container" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <span className="toast-dot" />
            <span className="toast-text">{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
