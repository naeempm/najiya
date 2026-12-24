// Country landing pages outside India, the UAE and the UK (those live in
// landingPages.js). Same rules apply: each page is written for its own
// audience, sessions are in multiple languages only, and every page states
// plainly which registrations Najiya holds (RCI, India and DOH, UAE) rather
// than implying a local licence.

const country = (name) => ({ "@type": "Country", name });
const city = (name) => ({ "@type": "City", name });

const REGISTRATION =
  "Najiya P M holds an M.Sc. in Speech-Language Pathology, is certified in Oral Placement Therapy (OPT) and is registered with the Rehabilitation Council of India and the Department of Health (DOH), UAE. She works with every family directly, from the first consultation onwards.";

// Well-known Dubai neighbourhoods, grouped by part of the city. They stay on
// one Dubai page: a near-identical page per neighbourhood would count as
// "doorway pages", which Google penalises.
const DUBAI_AREAS = [
  ["Old Dubai", ["Deira", "Bur Dubai", "Al Karama", "Oud Metha"]],
  ["Towards Sharjah and the east", ["Al Nahda", "Al Qusais", "Mirdif", "International City", "Dubai Silicon Oasis"]],
  ["Central Dubai", ["Downtown Dubai", "Business Bay", "Jumeirah", "Al Barsha", "Jumeirah Village Circle (JVC)"]],
  ["New Dubai and the south-west", ["Dubai Marina", "Jumeirah Lake Towers (JLT)", "Discovery Gardens", "Al Furjan", "Dubai Sports City", "Arabian Ranches", "Dubai Investments Park"]],
];
const DUBAI_PLACES = DUBAI_AREAS.flatMap(([, places]) => places);

export const ABROAD_PAGES = [
  {
    id: "dubai",
    parent: "uae",
    region: "Middle East",
    path: "/online-speech-therapy-dubai",
    navLabel: "Dubai",
    seoTitle: "Online Speech Therapy in Dubai | Speech Connect",
    seoDescription:
      "Online speech therapy for families in Deira, Karama, Al Nahda, Jumeirah, Dubai Marina and across Dubai. Live sessions in multiple languages.",
    eyebrow: "Dubai",
    heading: ["Online speech therapy", "in Dubai"],
    intro:
      "Wherever you live in Dubai, from Deira and Al Karama to Dubai Marina and Arabian Ranches, your child or family member can have live, one-to-one speech therapy at home by video call.",
    places: DUBAI_PLACES,
    areaServed: [city("Dubai"), ...DUBAI_PLACES.map((name) => ({ "@type": "Place", name: `${name}, Dubai` }))],
    sections: [
      {
        heading: "Areas of Dubai we serve",
        paragraphs: [
          "Speech Connect is online only, with no clinic to travel to, so the same therapy is available at any Dubai address. That includes these well-known neighbourhoods and the communities around them:",
        ],
        points: DUBAI_AREAS.map(([part, places]) => `${part}: ${places.join(", ")}`),
      },
      {
        heading: "No crossing the city for a session",
        paragraphs: [
          "A short appointment on the other side of Dubai can take up a whole evening once you add traffic, parking and the trip home. A family living in Mirdif or Al Qusais may find that the available slot is across town, and a child who has sat in the car for an hour often arrives too tired to take part.",
          "With online therapy, your child starts the session rested, in a familiar room. A parent can sit alongside, younger brothers and sisters can stay at home, and the activities can use the toys and books your child already knows.",
        ],
      },
      {
        heading: "Fitting around school and work in Dubai",
        paragraphs: [
          "Dubai is one and a half hours behind India. Sessions run Monday to Saturday with flexible timings, so an after-school slot in Dubai falls in the Indian late afternoon or evening. Saturday, part of the UAE weekend, suits parents who cannot manage a weekday.",
          "If your routine changes during Ramadan, school holidays or a trip abroad, let us know and we will look for a new time. Sessions can continue from outside Dubai as long as you have a stable internet connection.",
        ],
      },
      {
        heading: "Homes with several languages",
        paragraphs: [
          "Many children in Dubai move between a home language, English at school and Arabic around them. Learning more than one language does not cause speech or language delay. A real difficulty usually shows in all of a child's languages, so it helps to tell the therapist what your child can say in each one.",
          "Sessions are available in multiple languages. Tell us which languages your family speaks when you get in touch.",
        ],
      },
      {
        heading: "What we help with",
        paragraphs: ["Families and adults in Dubai can ask for support with:"],
        points: [
          "Late talking and language delay in young children",
          "Neurodiversity-affirming communication support for autistic children",
          "Stuttering and stammering at any age",
          "Unclear speech and speech sound difficulties",
          "Aphasia and dysarthria after a stroke or brain injury",
        ],
      },
      {
        heading: "Your therapist",
        paragraphs: [REGISTRATION],
      },
    ],
    faqs: [
      {
        q: "Do you have a speech therapy clinic in Dubai?",
        a: "No. Speech Connect is an online speech therapy platform, so every session is a live video call. There is no clinic to visit in Dubai.",
      },
      {
        q: "Which parts of Dubai can book?",
        a: "All of them. Families in Deira, Bur Dubai, Al Nahda, Mirdif, Business Bay, Jumeirah, Dubai Marina, JLT, JVC and every other area can book, with a device that has a camera and a stable internet connection.",
      },
      {
        q: "Are you licensed by the Dubai Health Authority (DHA)?",
        a: "Najiya P M is registered with the Rehabilitation Council of India (RCI) and the Department of Health (DOH), UAE. The Dubai Health Authority is a separate regulator. If your school or insurer requires a DHA-licensed provider, please check with them before booking.",
      },
      {
        q: "How do we book from Dubai?",
        a: "Fill in the appointment form or message us on WhatsApp, and mention that you are in Dubai. We will arrange a first consultation at a time that works for you.",
      },
    ],
    relatedPosts: ["malayalam-speech-therapy-uae-bilingual-children", "how-to-help-a-late-talker-at-home"],
  },

  {
    id: "us",
    region: "North America",
    path: "/online-speech-therapy-usa",
    navLabel: "US",
    seoTitle: "Online Speech Therapy in the USA | Speech Connect",
    seoDescription:
      "Online speech therapy for Malayali and Indian families across the USA. Live sessions in multiple languages with an RCI-registered therapist.",
    eyebrow: "United States",
    heading: ["Online speech therapy for families", "in the USA"],
    intro:
      "From New Jersey and New York to Houston, Dallas, Chicago and the Bay Area, Malayali and Indian families in the US can work with a speech-language pathologist who understands a bilingual Kerala home, by live video call.",
    areaServed: [country("United States"), city("New York"), city("Houston"), city("Dallas"), city("Chicago")],
    sections: [
      {
        heading: "Why families in the US reach out to us",
        paragraphs: [
          "Most Indian families we hear from in the US already know about Early Intervention and school-based services. What they are looking for is something extra: a therapist who understands why a child might hear Malayalam from grandparents, English at daycare and Hindi from the neighbours, and who will not tell them to drop their home language.",
          "Others are on a waiting list for a local evaluation, or have services that cover only a short session each week, and want to keep progress going in between. Online sessions with Speech Connect can sit alongside the support you already have.",
        ],
      },
      {
        heading: "Working across the time difference",
        paragraphs: [
          "India is nine and a half to ten and a half hours ahead of the US East Coast, depending on daylight saving, and twelve and a half to thirteen and a half hours ahead of the West Coast. Sessions run Monday to Saturday on Indian Standard Time, so Indian evening slots fall in your morning.",
          "That suits families on the East Coast and in the Central time zone best, particularly for toddlers who are not yet at school and for Saturday mornings. West Coast families need more planning; tell us your city when you get in touch and we will look at what is realistic.",
        ],
      },
      {
        heading: "Keeping Malayalam alive at home",
        paragraphs: [
          "Many parents in the US worry that speaking Malayalam at home will hold their child back at school. Research consistently shows that growing up with two languages does not cause speech or language delay, and a strong home language supports English rather than competing with it.",
          "Sessions are available in multiple languages. Some families choose Malayalam so that grandparents can join in; others choose English to match preschool. Either way, we will help you use both languages with confidence.",
        ],
      },
      {
        heading: "Who we help in the US",
        paragraphs: ["Families across the US most often come to us about:"],
        points: [
          "Toddlers who are late to talk, in English, Malayalam or both",
          "Autistic children, with neurodiversity-affirming communication support",
          "Stuttering in children and teenagers",
          "Unclear speech and speech sound difficulties",
          "Parents or grandparents recovering communication after a stroke",
        ],
      },
      {
        heading: "Your therapist",
        paragraphs: [REGISTRATION],
      },
    ],
    faqs: [
      {
        q: "Can we book from anywhere in the US?",
        a: "Families from any state can contact us. Because sessions follow Indian Standard Time, East Coast and Central time zones are the easiest to schedule; tell us your city and we will check what times work.",
      },
      {
        q: "Is Najiya licensed in the US?",
        a: "Najiya P M is registered with the Rehabilitation Council of India and the Department of Health (DOH), UAE. Speech-language pathology is regulated by each US state, so if you need services covered by insurance, Early Intervention or a school plan, check their requirements before booking.",
      },
      {
        q: "Can online sessions run alongside Early Intervention or school services?",
        a: "Yes, many families use online sessions as extra support. Let us know what other therapy your child receives so the plans can work together.",
      },
      {
        q: "Are sessions available in Malayalam?",
        a: "Yes. Sessions are available in multiple languages, so you can choose the language your child understands best.",
      },
    ],
    relatedPosts: ["malayalam-speech-therapy-uae-bilingual-children", "how-to-help-a-late-talker-at-home"],
  },

  {
    id: "canada",
    region: "North America",
    path: "/online-speech-therapy-canada",
    navLabel: "Canada",
    seoTitle: "Online Speech Therapy in Canada | Speech Connect",
    seoDescription:
      "Online speech therapy for Malayali and Indian families in Toronto, Brampton, Calgary, Edmonton and across Canada, in multiple languages.",
    eyebrow: "Canada",
    heading: ["Online speech therapy for families", "in Canada"],
    intro:
      "Malayali and Indian families in Toronto, Brampton, Mississauga, Calgary, Edmonton, Vancouver and across Canada can work with a speech-language pathologist who understands a bilingual Kerala home, by live video call.",
    areaServed: [country("Canada"), city("Toronto"), city("Calgary"), city("Edmonton")],
    sections: [
      {
        heading: "Why Canadian families get in touch",
        paragraphs: [
          "Many newcomer families in Canada tell us the same thing: they are waiting for a publicly funded assessment, private sessions are expensive, and they would like someone who understands why their child hears Malayalam at home and English at daycare.",
          "Online sessions with Speech Connect can give you guidance and regular practice while you wait, or extra support alongside local services.",
        ],
      },
      {
        heading: "Scheduling across time zones",
        paragraphs: [
          "India is nine and a half to ten and a half hours ahead of Ontario and Quebec, and further ahead of Alberta and British Columbia. Sessions run Monday to Saturday on Indian Standard Time, so Indian evening slots fall in your morning.",
          "That works best for families in eastern Canada, especially for preschoolers and Saturday mornings. Families further west need more planning; tell us your city and we will look at what is possible.",
        ],
      },
      {
        heading: "Keeping your home language",
        paragraphs: [
          "Newcomer parents are sometimes told to speak only English at home. Research shows that maintaining the home language does not cause speech delay and supports a child's overall development, including their English.",
          "Sessions are available in multiple languages, and we will coach you to use language-building strategies in whichever language you speak at home.",
        ],
      },
      {
        heading: "Who we help in Canada",
        paragraphs: ["Families across Canada come to us about:"],
        points: [
          "Late talking in toddlers and preschoolers",
          "Communication support for autistic children",
          "Stuttering",
          "Speech sound difficulties",
          "Parents or grandparents recovering after a stroke",
        ],
      },
      {
        heading: "Your therapist",
        paragraphs: [REGISTRATION],
      },
    ],
    faqs: [
      {
        q: "Is Najiya registered in Canada?",
        a: "Najiya P M is registered with the Rehabilitation Council of India and the Department of Health (DOH), UAE. Speech-language pathology is regulated by each Canadian province, so if you need services covered by insurance or required by a school, check their requirements before booking.",
      },
      {
        q: "What times are available from Canada?",
        a: "Sessions follow Indian Standard Time, so Indian evening slots fall in the Canadian morning. Eastern Canada is the easiest to schedule; tell us your city and we will check what works.",
      },
      {
        q: "Can online sessions run alongside local services?",
        a: "Yes. Many families use online sessions while they wait for, or alongside, local services. Let us know about any other therapy so the plans fit together.",
      },
      {
        q: "Are sessions available in Malayalam?",
        a: "Yes. Sessions are available in multiple languages.",
      },
    ],
    relatedPosts: ["malayalam-speech-therapy-uae-bilingual-children", "how-to-help-a-late-talker-at-home"],
  },

  {
    id: "australia",
    region: "Asia-Pacific",
    path: "/online-speech-therapy-australia",
    navLabel: "Australia",
    seoTitle: "Online Speech Therapy in Australia | Speech Connect",
    seoDescription:
      "Online speech therapy for Malayali and Indian families in Melbourne, Sydney, Brisbane, Perth and across Australia, in multiple languages.",
    eyebrow: "Australia",
    heading: ["Online speech therapy for families", "in Australia"],
    intro:
      "Malayali and Indian families in Melbourne, Sydney, Brisbane, Perth, Adelaide and across Australia can work with a speech-language pathologist by live video call, in multiple languages, at after-school times.",
    areaServed: [country("Australia"), city("Melbourne"), city("Sydney"), city("Brisbane"), city("Perth")],
    sections: [
      {
        heading: "Why Australian families choose online sessions",
        paragraphs: [
          "Parents in Australia often face long waits for a speech pathologist, especially in growing suburbs and regional areas. Many Indian families also want a therapist who understands a home where Malayalam is spoken and grandparents visit for months at a time.",
          "Online sessions with Speech Connect give your child regular, one-to-one support from home, with a parent learning every strategy alongside them.",
        ],
      },
      {
        heading: "After-school timings that work",
        paragraphs: [
          "Australia is ahead of India: by four and a half to five and a half hours on the east coast, depending on daylight saving, and by two and a half hours in Perth. Sessions run Monday to Saturday on Indian Standard Time, so Indian morning and midday slots fall in your afternoon.",
          "That makes after-school sessions easy to arrange, which is rarely true for families in Europe or the Americas.",
        ],
      },
      {
        heading: "Two languages, no delay",
        paragraphs: [
          "Many children in Australia hear Malayalam at home and English at childcare. Learning two languages does not cause speech or language delay, and dropping the home language usually takes away the richest conversations a child has with their parents.",
          "Sessions are available in multiple languages, so you can choose the language that suits your child best.",
        ],
      },
      {
        heading: "Who we help in Australia",
        paragraphs: ["Families across Australia come to us about:"],
        points: [
          "Toddlers who are late to talk",
          "Autistic children, with neurodiversity-affirming support",
          "Stuttering",
          "Speech sound difficulties",
          "Adults recovering communication after a stroke",
        ],
      },
      {
        heading: "Your therapist",
        paragraphs: [REGISTRATION],
      },
    ],
    faqs: [
      {
        q: "What times are sessions in Australia?",
        a: "Australia is two and a half to five and a half hours ahead of India, depending on your state and daylight saving. Indian morning and midday slots fall in the Australian afternoon, so after-school sessions are easy to arrange.",
      },
      {
        q: "Can we claim sessions through NDIS or private health insurance?",
        a: "Najiya P M is registered with the Rehabilitation Council of India and the Department of Health (DOH), UAE. Funding rules vary, so check with your NDIS plan manager or insurer before booking if you want to claim.",
      },
      {
        q: "Are sessions available in Malayalam?",
        a: "Yes. Sessions are available in multiple languages.",
      },
      {
        q: "How do we get started from Australia?",
        a: "Fill in the appointment form or message us on WhatsApp, mention your city, and we will arrange a first consultation at a time that suits you.",
      },
    ],
    relatedPosts: ["malayalam-speech-therapy-uae-bilingual-children", "how-to-help-a-late-talker-at-home"],
  },

  {
    id: "ireland",
    region: "Europe",
    path: "/online-speech-therapy-ireland",
    navLabel: "Ireland",
    seoTitle: "Online Speech Therapy in Ireland | Speech Connect",
    seoDescription:
      "Online speech therapy for Malayali and Indian families in Dublin, Cork, Limerick, Galway and across Ireland, in multiple languages.",
    eyebrow: "Ireland",
    heading: ["Online speech therapy for families", "in Ireland"],
    intro:
      "Ireland is home to a large Malayali community, many working in healthcare. Families in Dublin, Cork, Limerick, Galway and across the country can work with a speech-language pathologist by live video call, in multiple languages.",
    areaServed: [country("Ireland"), city("Dublin"), city("Cork")],
    sections: [
      {
        heading: "When you are waiting for an appointment",
        paragraphs: [
          "Parents in Ireland often tell us about long waits for speech and language therapy, and about shift patterns that make regular clinic appointments hard to keep. For a toddler who is late to talk, those months matter.",
          "Online sessions can give you practical guidance and regular practice while you wait, or extra support alongside local services. Your child works from home, and a parent learns every strategy as it is used.",
        ],
      },
      {
        heading: "Timings from Ireland",
        paragraphs: [
          "India is five and a half hours ahead of Ireland in winter and four and a half hours ahead in summer. Sessions run Monday to Saturday on Indian Standard Time, so Indian afternoon and evening slots fall in your morning or early afternoon.",
          "That suits preschoolers, parents working shifts and Saturday mornings.",
        ],
      },
      {
        heading: "Malayalam, English and Irish",
        paragraphs: [
          "Children in Ireland may hear Malayalam at home, English everywhere else, and Irish at primary school. Parents sometimes worry this is too much. It is not: children can learn several languages, and multilingualism does not cause speech delay.",
          "Sessions are available in multiple languages. Keep using your home language with your child every day.",
        ],
      },
      {
        heading: "Who we help in Ireland",
        paragraphs: ["Families across Ireland come to us about:"],
        points: [
          "Late talking and language delay",
          "Communication support for autistic children",
          "Stammering and stuttering",
          "Speech sound difficulties",
          "Communication after a stroke",
        ],
      },
      {
        heading: "Your therapist",
        paragraphs: [REGISTRATION],
      },
    ],
    faqs: [
      {
        q: "Is Najiya registered with CORU?",
        a: "Najiya P M is registered with the Rehabilitation Council of India and the Department of Health (DOH), UAE. If you need a CORU-registered speech and language therapist for HSE, school or insurance purposes, please check their requirements before booking.",
      },
      {
        q: "What times are sessions in Ireland?",
        a: "India is four and a half to five and a half hours ahead of Ireland, depending on the time of year. Most families choose a morning, early afternoon or Saturday slot.",
      },
      {
        q: "Can online sessions run alongside HSE services?",
        a: "Yes. Many families use online sessions while they wait for, or alongside, local services. Let us know about any other therapy so the plans work together.",
      },
      {
        q: "Are sessions available in Malayalam?",
        a: "Yes. Sessions are available in multiple languages.",
      },
    ],
    relatedPosts: ["malayalam-speech-therapy-uae-bilingual-children", "how-to-help-a-late-talker-at-home"],
  },
];
