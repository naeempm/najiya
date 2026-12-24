// One strong page for Saudi Arabia, Qatar, Oman, Kuwait and Bahrain. It
// replaces five near-identical country pages that Google would not index;
// the old addresses redirect to this page's sections (see vercel.json).
// Sessions are in "multiple languages"; never state prices.

const country = (name) => ({ "@type": "Country", name });

const GULF_COUNTRIES = [
  {
    id: "saudi-arabia",
    name: "Saudi Arabia",
    places: ["Riyadh", "Jeddah", "Dammam", "Al Khobar", "Dhahran", "Jubail", "Makkah", "Madinah", "Taif", "Yanbu", "Al Ahsa", "Abha", "Tabuk"],
    paragraphs: [
      "Saudi Arabia is large, and specialist speech therapy is concentrated in the big cities. Families in Riyadh and Jeddah often face long drives across the city, while families in the Eastern Province, Jubail, Taif or Tabuk may have no specialist nearby at all.",
      "India is two and a half hours ahead of Saudi Arabia, so after-school sessions fall in the Indian late afternoon or evening. Saturday, part of the Saudi weekend, is popular for families who want sessions without rushing.",
      "In Saudi Arabia, healthcare practitioners are licensed through the Saudi Commission for Health Specialties. If your school or insurer requires a locally licensed provider, check before booking.",
    ],
  },
  {
    id: "qatar",
    name: "Qatar",
    places: ["Doha", "Al Wakrah", "Al Rayyan", "Lusail", "Al Khor", "The Pearl", "West Bay", "Al Sadd", "Bin Mahmoud", "Al Mansoura", "Old Airport", "Umm Salal"],
    paragraphs: [
      "In Qatar, the summer heat and Doha traffic can make even a short appointment a major outing with a young child. Online sessions happen at home, so attending every week is far easier, and regular attendance is what drives progress.",
      "India is two and a half hours ahead of Qatar. After-school slots in Doha line up with the Indian evening, and many families keep a regular Saturday session.",
      "In Qatar, healthcare practitioners are licensed through the Ministry of Public Health. If your school or insurer requires a locally licensed provider, check before booking.",
    ],
  },
  {
    id: "oman",
    name: "Oman",
    places: ["Muscat", "Ruwi", "Al Khuwair", "Seeb", "Bawshar", "Barka", "Sohar", "Salalah", "Nizwa", "Sur", "Ibri"],
    paragraphs: [
      "Outside Muscat, the nearest specialist can be hours away. Families in Salalah, Sohar, Nizwa or Sur can work with the same therapist as families in the capital, without long drives or time away from work.",
      "Oman has the smallest time difference with India of any Gulf country: just one and a half hours. After-school sessions fit comfortably into the Indian afternoon and evening.",
      "In Oman, healthcare practitioners are licensed through the Ministry of Health. If your school or insurer requires a locally licensed provider, check before booking.",
    ],
  },
  {
    id: "kuwait",
    name: "Kuwait",
    places: ["Kuwait City", "Abbasiya", "Salmiya", "Hawally", "Farwaniya", "Khaitan", "Jleeb Al-Shuyoukh", "Fahaheel", "Mangaf", "Mahboula", "Abu Halifa"],
    paragraphs: [
      "Kuwait has a large Malayali community in areas like Abbasiya, Salmiya and Mangaf. With both parents often working and heavy evening traffic, clinic visits are easily postponed. Online sessions take the travel out, so therapy happens every week.",
      "India is two and a half hours ahead of Kuwait, so after-school sessions in Kuwait sit comfortably in the Indian evening. Saturday is a weekend day in Kuwait and works well for regular sessions.",
      "In Kuwait, healthcare practitioners are licensed through the Ministry of Health. If your school or insurer requires a locally licensed provider, check before booking.",
    ],
  },
  {
    id: "bahrain",
    name: "Bahrain",
    places: ["Manama", "Juffair", "Adliya", "Gudaibiya", "Muharraq", "Riffa", "Isa Town", "Hamad Town", "Sitra", "Budaiya"],
    paragraphs: [
      "Bahrain is small, which can also mean a small choice of speech therapists, and fewer still who understand an Indian or Malayali home. Online therapy widens that choice, with regular one-to-one sessions planned around your family's week.",
      "India is two and a half hours ahead of Bahrain. After-school sessions fall in the Indian evening, and Saturday sessions fit the Bahraini weekend.",
      "In Bahrain, healthcare practitioners are licensed through the National Health Regulatory Authority (NHRA). If your school or insurer requires a locally licensed provider, check before booking.",
    ],
  },
];

export const GULF_PAGE = {
  id: "gulf",
  region: "Middle East",
  path: "/online-speech-therapy-gulf",
  navLabel: "Gulf countries",
  seoTitle: "Online Speech Therapy in the Gulf (GCC) | Speech Connect",
  seoDescription:
    "Affordable online speech therapy for families in Saudi Arabia, Qatar, Oman, Kuwait and Bahrain. Live one-to-one sessions in multiple languages.",
  eyebrow: "Saudi Arabia · Qatar · Oman · Kuwait · Bahrain",
  heading: ["Online speech therapy", "across the Gulf"],
  intro:
    "Families in Saudi Arabia, Qatar, Oman, Kuwait and Bahrain can work with a speech-language pathologist registered with the RCI and the Department of Health (DOH), UAE, by live video call from home, at times that fit Gulf school days and weekends.",
  // Shown on /areas-we-serve and in llms.txt
  places: GULF_COUNTRIES.flatMap((item) => item.places.slice(0, 3)),
  areaServed: GULF_COUNTRIES.flatMap((item) => [
    country(item.name),
    ...item.places.map((name) => ({ "@type": "Place", name: `${name}, ${item.name}` })),
  ]),
  sections: [
    {
      heading: "Therapy that fits Gulf family life",
      paragraphs: [
        "Families across the Gulf tell us the same things: specialist therapy is hard to find nearby, appointments clash with long working days, and summers are spent travelling home. Online sessions solve all three. Your child works with the same therapist every week, from home, and sessions can continue when you travel, as long as you have a stable internet connection.",
        "Many children in the Gulf hear an Indian language at home, English at school and Arabic around them. Learning several languages does not cause speech delay, and you never need to give up your home language.",
      ],
    },
    ...GULF_COUNTRIES.map((item) => ({
      id: item.id,
      heading: `Online speech therapy in ${item.name}`,
      paragraphs: item.paragraphs,
      places: item.places,
    })),
    {
      heading: "Who we help across the Gulf",
      paragraphs: ["Families and adults in the Gulf come to us about:"],
      points: [
        "Toddlers and preschoolers who are late to talk",
        "Autistic children, with neurodiversity-affirming communication support",
        "Stuttering and stammering in children and adults",
        "Unclear speech and misarticulation",
        "Parents or grandparents recovering speech after a stroke",
      ],
    },
    {
      heading: "Your therapist",
      paragraphs: [
        "Najiya P M holds an M.Sc. in Speech-Language Pathology, is certified in Oral Placement Therapy (OPT) and is registered with the Rehabilitation Council of India and the Department of Health (DOH), UAE. She works with every family directly, from the first consultation onwards.",
      ],
    },
  ],
  faqs: [
    {
      q: "Which Gulf countries do you serve?",
      a: "Families in Saudi Arabia, Qatar, Oman, Kuwait and Bahrain, as well as the UAE, which has its own page. Sessions are online, so you can book from any city with a stable internet connection.",
    },
    {
      q: "What time are sessions across the Gulf?",
      a: "India is two and a half hours ahead of Saudi Arabia, Qatar, Kuwait and Bahrain, and one and a half hours ahead of Oman. Sessions run Monday to Saturday with flexible timings, so after-school and Saturday slots are easy to arrange.",
    },
    {
      q: "Are you licensed in Saudi Arabia, Qatar, Oman, Kuwait or Bahrain?",
      a: "Najiya P M is registered with the Rehabilitation Council of India and the Department of Health (DOH), UAE. Each Gulf country has its own health regulator, so if your school or insurer requires a locally licensed provider, check before booking.",
    },
    {
      q: "Can sessions continue when we travel to India for the summer?",
      a: "Yes. Sessions are online, so they can continue from India or anywhere else, as long as you have a stable internet connection.",
    },
  ],
  relatedPosts: ["malayalam-speech-therapy-uae-bilingual-children", "how-to-help-a-late-talker-at-home"],
};

// Old per-country addresses, redirected to this page (vercel.json)
export const GULF_REDIRECTS = GULF_COUNTRIES.map((item) => item.id);
