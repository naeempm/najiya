// Guides: one page per question for families in the UAE and Australia.
// Only the small details needed for routing, titles and links live here (this
// file is part of the main bundle). The full text of each batch loads when a
// guide is opened.
//
// Publishing: batches inside the import.meta.env.DEV block show on the local
// dev server only. They are not in the live site, the sitemap or llms.txt. To
// publish a batch, move its line up into LIVE and push.
//
// Rules for these pages:
// - Each page answers a different question. Don't copy a page and change the
//   place name: Google treats near-identical pages as spam.
// - Don't name the therapist, show fees or promise results.
// - Link every official fact to its source, and check it again once a year.
import { AUSTRALIA_1, UAE_1 } from "./meta1.js";
import { AUSTRALIA_2, UAE_2 } from "./meta2.js";
import { AUSTRALIA_3, UAE_3 } from "./meta3.js";
import { AUSTRALIA_4, UAE_4 } from "./meta4.js";
import { AUSTRALIA_5, UAE_5 } from "./meta5.js";

const batch = (uae, australia, load) => ({
  load,
  guides: [
    ...uae.map((guide) => ({ ...guide, country: "uae" })),
    ...australia.map((guide) => ({ ...guide, country: "australia" })),
  ],
});

const LIVE = [batch(UAE_1, AUSTRALIA_1, () => import("./batch1.js"))];

const LOCAL_ONLY = import.meta.env.DEV
  ? [
      batch(UAE_2, AUSTRALIA_2, () => import("./batch2.js")),
      batch(UAE_3, AUSTRALIA_3, () => import("./batch3.js")),
      batch(UAE_4, AUSTRALIA_4, () => import("./batch4.js")),
      batch(UAE_5, AUSTRALIA_5, () => import("./batch5.js")),
    ]
  : [];

const BATCHES = [...LIVE, ...LOCAL_ONLY];

export const GUIDES = BATCHES.flatMap((item) => item.guides);

// parent: the existing country page each guide belongs under
export const GUIDE_COUNTRIES = {
  uae: { name: "UAE", inName: "the UAE", parent: "/online-speech-therapy-uae" },
  australia: { name: "Australia", inName: "Australia", parent: "/online-speech-therapy-australia" },
};

// Order and headings of the groups on the country pages
export const GUIDE_GROUPS = [
  ["place", "By place"],
  ["local", "Schools, services and funding"],
  ["family", "Languages and family life"],
  ["child", "Children's speech and language"],
  ["adult", "Adults"],
];

export const findGuide = (path) => GUIDES.find((guide) => guide.path === path);

// Full text of one guide, or null if it can't be found
export async function loadGuide(id) {
  const source = BATCHES.find((item) => item.guides.some((guide) => guide.id === id));
  if (!source) return null;
  const { default: bodies } = await source.load();
  return bodies[id] ? { id, ...bodies[id] } : null;
}
