// City pages. Only for cities where there is something genuinely local to
// say (regulator, public services, travel costs, time zone, communities).
// Never add a city page that only swaps the place name: Google treats those
// as doorway pages. Sessions are in "multiple languages"; never state prices.

const city = (name) => ({ "@type": "City", name });
const place = (name, country) => ({ "@type": "Place", name: `${name}, ${country}` });

const AFFORDABLE_POINTS = [
  "Live one-to-one sessions with a registered speech-language pathologist",
  "No travel, parking or time off work",
  "Fees shared clearly before your first session",
];

export const CITY_PAGES = [
  {
    id: "abu-dhabi",
    parent: "uae",
    region: "Middle East",
    path: "/online-speech-therapy-abu-dhabi",
    navLabel: "Abu Dhabi",
    seoTitle: "Online Speech Therapy in Abu Dhabi | Speech Connect",
    seoDescription:
      "Affordable online speech therapy for families in Abu Dhabi, Khalifa City, MBZ City, Al Reem and Al Ain, with a DOH-registered therapist.",
    eyebrow: "Abu Dhabi",
    heading: ["Online speech therapy", "in Abu Dhabi"],
    intro:
      "Families across Abu Dhabi, from Al Reem Island and the city centre to Khalifa City, Mohammed Bin Zayed City, Mussafah and Al Ain, can work with a speech-language pathologist registered with the Department of Health (DOH), by live video call from home.",
    places: ["Abu Dhabi City", "Al Reem Island", "Al Raha", "Khalifa City", "Mohammed Bin Zayed City", "Mussafah", "Baniyas", "Shakhbout City", "Al Shamkha", "Al Ain"],
    areaServed: [city("Abu Dhabi"), city("Al Ain"), ...["Al Reem Island", "Khalifa City", "Mohammed Bin Zayed City", "Mussafah", "Baniyas", "Shakhbout City"].map((n) => place(n, "Abu Dhabi"))],
    sections: [
      {
        heading: "Registered with the Department of Health",
        paragraphs: [
          "Najiya P M, who leads Speech Connect, is registered with the Department of Health (DOH) as well as the Rehabilitation Council of India (RCI). For families in Abu Dhabi, that means working with a therapist registered with the emirate's own health department, while having the flexibility of sessions at home.",
          "If your school or insurer has specific requirements for therapy reports, please check them before booking, and we will tell you honestly what we can provide.",
        ],
      },
      {
        heading: "Affordable therapy without the trip across the island",
        paragraphs: [
          "For many families living off the island, in Khalifa City, MBZ City, Shakhbout City or Al Shamkha, a clinic appointment means a drive across the bridges at the busiest time of day. Over weeks of therapy, fuel, parking and missed work add up to far more than the sessions themselves.",
          "Online therapy removes those costs. Your child works from home, in a familiar room, and a parent learns every strategy alongside them, which is where most progress happens.",
        ],
        points: AFFORDABLE_POINTS,
      },
      {
        heading: "Al Ain families too",
        paragraphs: [
          "Specialist speech therapy can be harder to find in Al Ain than in the capital. Online sessions give families in Al Ain the same therapist, the same assessment and the same plan as families in the city, without the long drive.",
        ],
      },
      {
        heading: "Timings that suit Abu Dhabi schools",
        paragraphs: [
          "India is one and a half hours ahead of the UAE, so after-school sessions in Abu Dhabi fall in the Indian late afternoon or evening. Saturday sessions suit families who keep weekdays free, and sessions run Monday to Saturday with flexible timings.",
        ],
      },
      {
        heading: "Who we help in Abu Dhabi",
        paragraphs: ["Families and adults across the emirate come to us about:"],
        points: [
          "Toddlers who are late to talk",
          "Autistic children, with neurodiversity-affirming communication support",
          "Stuttering and stammering",
          "Unclear speech and misarticulation",
          "Adults recovering speech and language after a stroke",
        ],
      },
    ],
    faqs: [
      {
        q: "Is the therapist registered with the Department of Health in Abu Dhabi?",
        a: "Najiya P M is registered with the Department of Health (DOH) and the Rehabilitation Council of India (RCI). If your school or insurer has specific requirements, please check them before booking.",
      },
      {
        q: "Is online speech therapy more affordable than a clinic in Abu Dhabi?",
        a: "Many families find it is, once fuel, parking and time off work are counted. Fees are shared before your first session, so you can compare before you decide.",
      },
      {
        q: "Can families in Al Ain book?",
        a: "Yes. Sessions are online, so families anywhere in the emirate, including Al Ain, can book with the same therapist.",
      },
    ],
    relatedPosts: ["malayalam-speech-therapy-uae-bilingual-children", "how-to-help-a-late-talker-at-home"],
  },

  {
    id: "london",
    parent: "uk",
    region: "Europe",
    path: "/online-speech-therapy-london",
    navLabel: "London",
    seoTitle: "Online Speech Therapy in London | Speech Connect",
    seoDescription:
      "Affordable online speech and language therapy for families in London: Harrow, Ilford, Wembley, Croydon, East Ham and beyond. No travel, no ULEZ.",
    eyebrow: "London",
    heading: ["Online speech therapy", "in London"],
    intro:
      "Families across London, from Harrow, Wembley and Southall to Ilford, East Ham and Croydon, can have live one-to-one speech and language therapy at home, without crossing the city for appointments.",
    places: ["Harrow", "Wembley", "Southall", "Hounslow", "Ealing", "Ilford", "East Ham", "Barking", "Croydon", "Tooting", "Romford", "Enfield"],
    areaServed: [city("London"), ...["Harrow", "Wembley", "Southall", "Hounslow", "Ealing", "Ilford", "East Ham", "Barking", "Croydon", "Tooting", "Romford", "Enfield"].map((n) => place(n, "London"))],
    sections: [
      {
        heading: "Waiting lists vary from borough to borough",
        paragraphs: [
          "Many London parents tell us they have been referred for NHS speech and language therapy and are now on a long waiting list, often with little support in the meantime. How long you wait can depend on which borough you live in.",
          "Online sessions can bridge that gap, or run alongside NHS therapy once it starts, so your child keeps making progress instead of waiting.",
        ],
      },
      {
        heading: "Affordable: no Tube fares, congestion charge or ULEZ",
        paragraphs: [
          "Private therapy in London is expensive before you even arrive: travel across zones, parking, the congestion charge or ULEZ, and time away from work. With online sessions, all of that disappears, and your budget goes on therapy itself.",
          "It also saves time. A 45-minute session no longer takes up a whole afternoon, which makes it much easier to keep therapy going every week.",
        ],
        points: AFFORDABLE_POINTS,
      },
      {
        heading: "Fitting therapy into a London day",
        paragraphs: [
          "India is five and a half hours ahead of London in winter and four and a half hours ahead during British Summer Time. Indian afternoon and evening slots fall in your morning or early afternoon, which suits toddlers not yet in full-time school, flexible workers and Saturday mornings.",
        ],
      },
      {
        heading: "Families who speak more than one language",
        paragraphs: [
          "Many London children hear Malayalam, Tamil, Hindi, Gujarati, Punjabi, Urdu or another language at home and English at nursery. Growing up with more than one language does not cause speech delay. Sessions are offered in multiple languages, and whichever you choose, your family's own language stays welcome at home.",
        ],
      },
      {
        heading: "About registration in the UK",
        paragraphs: [
          "Najiya P M is registered with the Rehabilitation Council of India and the Department of Health (DOH), UAE, and is not registered with the HCPC. If you need reports for the NHS, an EHCP or a school, check what they require before booking. Many families use online sessions alongside these services.",
        ],
      },
    ],
    faqs: [
      {
        q: "Can online speech therapy help while we wait for the NHS in London?",
        a: "Yes. Many families use online sessions while they wait for NHS therapy, or alongside it, so their child keeps progressing. Let us know about any other therapy so the plans work together.",
      },
      {
        q: "Is online speech therapy cheaper than private therapy in London?",
        a: "Many London families find it more affordable, especially with no travel, parking, congestion charge or ULEZ costs. Fees are shared before the first session so you can compare.",
      },
      {
        q: "What times are sessions in London?",
        a: "India is four and a half to five and a half hours ahead of London. Most London families choose a morning, early afternoon or Saturday slot.",
      },
    ],
    relatedPosts: ["how-to-help-a-late-talker-at-home", "online-speech-therapy-stuttering-children-adults"],
  },

  {
    id: "toronto",
    parent: "canada",
    region: "North America",
    path: "/online-speech-therapy-toronto",
    navLabel: "Toronto (GTA)",
    seoTitle: "Online Speech Therapy in Toronto & the GTA | Speech Connect",
    seoDescription:
      "Affordable online speech therapy for families in Toronto, Brampton, Mississauga, Scarborough and Markham. Live sessions in multiple languages.",
    eyebrow: "Toronto and the GTA",
    heading: ["Online speech therapy", "in Toronto and the GTA"],
    intro:
      "Families across the Greater Toronto Area, in Brampton, Mississauga, Scarborough, Markham, Etobicoke and North York, can have live one-to-one speech therapy at home, with no winter commute.",
    places: ["Toronto", "Brampton", "Mississauga", "Scarborough", "Markham", "Etobicoke", "North York", "Vaughan", "Ajax", "Pickering", "Oakville", "Milton"],
    areaServed: [city("Toronto"), ...["Brampton", "Mississauga", "Markham", "Vaughan", "Ajax", "Pickering", "Oakville", "Milton"].map((n) => city(n)), ...["Scarborough", "Etobicoke", "North York"].map((n) => place(n, "Toronto"))],
    sections: [
      {
        heading: "Support while you wait for local services",
        paragraphs: [
          "Ontario has publicly funded preschool speech and language services, but many newcomer families in the GTA tell us about long waits for an assessment or therapy. Private clinics can be costly, and appointments often clash with work.",
          "Online sessions with Speech Connect can give your child regular support and give you clear guidance while you wait, or run alongside local services.",
        ],
      },
      {
        heading: "Affordable and time-saving across the GTA",
        paragraphs: [
          "Driving across the GTA, especially in winter, can turn a short appointment into a half day. Online therapy removes travel, parking and time off work, which makes regular sessions more affordable for many families.",
          "Extended health plans may not cover an overseas provider, so compare the total cost. Fees are shared before your first session.",
        ],
        points: AFFORDABLE_POINTS,
      },
      {
        heading: "Scheduling from Toronto",
        paragraphs: [
          "India is ten and a half hours ahead of Toronto in winter and nine and a half hours ahead in summer. Indian evening slots fall in your morning, which works well for preschoolers and for Saturday mornings. Tell us your routine and we will find a regular time.",
        ],
      },
      {
        heading: "Getting ready for JK and SK",
        paragraphs: [
          "In Ontario, many children start Junior Kindergarten (JK) the year they turn four. GTA parents often come to us in the months before JK, worried that their child will not be understood by teachers or will struggle to join in. Starting early gives your child time to build words, clearer speech and the confidence to speak up in class.",
          "If your child is already in JK or Senior Kindergarten (SK), we can work on the skills their teacher has raised, such as following instructions, answering questions or speaking clearly, and share simple ideas you can pass on to the school.",
        ],
      },
      {
        heading: "About registration in Ontario",
        paragraphs: [
          "In Ontario, speech-language pathologists are regulated by CASLPO. Najiya P M is registered with the Rehabilitation Council of India and the Department of Health (DOH), UAE, and is not registered with CASLPO. If you need services covered by insurance or required by a school, check their requirements before booking.",
        ],
      },
    ],
    faqs: [
      {
        q: "Can online speech therapy help while we wait for services in Ontario?",
        a: "Yes. Many families use online sessions while they wait for, or alongside, local services. Let us know about any other therapy so the plans fit together.",
      },
      {
        q: "Is online speech therapy affordable for GTA families?",
        a: "Many families find it more affordable than private in-person therapy, with no travel or time off work. Insurance may not cover an overseas provider, so compare the total cost. Fees are shared before the first session.",
      },
      {
        q: "What times work from Toronto?",
        a: "Indian evening slots fall in the Toronto morning. Saturday mornings are popular with GTA families.",
      },
    ],
    relatedPosts: ["malayalam-speech-therapy-uae-bilingual-children", "how-to-help-a-late-talker-at-home"],
  },

  {
    id: "melbourne",
    parent: "australia",
    region: "Asia-Pacific",
    path: "/online-speech-therapy-melbourne",
    navLabel: "Melbourne",
    seoTitle: "Online Speech Therapy in Melbourne | Speech Connect",
    seoDescription:
      "Affordable online speech therapy for families in Melbourne: Point Cook, Tarneit, Truganina, Werribee, Craigieburn and Cranbourne. After-school times.",
    eyebrow: "Melbourne",
    heading: ["Online speech therapy", "in Melbourne"],
    intro:
      "Families in Melbourne's west, north and south-east, from Point Cook, Tarneit and Werribee to Craigieburn, Clyde and Cranbourne, can have live one-to-one speech therapy at home, at after-school times.",
    places: ["Point Cook", "Tarneit", "Truganina", "Werribee", "Hoppers Crossing", "Wyndham Vale", "Craigieburn", "Epping", "Clyde", "Cranbourne", "Dandenong", "Glen Waverley"],
    areaServed: [city("Melbourne"), ...["Point Cook", "Tarneit", "Truganina", "Werribee", "Hoppers Crossing", "Wyndham Vale", "Craigieburn", "Epping", "Clyde", "Cranbourne", "Dandenong", "Glen Waverley"].map((n) => place(n, "Melbourne"))],
    sections: [
      {
        heading: "Growing suburbs, long waitlists",
        paragraphs: [
          "Many families in Melbourne's fast-growing suburbs tell us the nearest speech pathologist has a long waitlist, or that appointments mean a drive across the city after school. Online therapy brings regular, one-to-one sessions to your home instead.",
        ],
      },
      {
        heading: "Affordable, after-school sessions",
        paragraphs: [
          "Melbourne is four and a half hours ahead of India, or five and a half during daylight saving. That makes after-school sessions easy: 4:00 pm in Melbourne is late morning in India. There is no driving, no parking and no leaving work early.",
          "NDIS or private health funding may not cover an overseas provider, so check your plan and compare the total cost. Fees are shared before your first session.",
        ],
        points: AFFORDABLE_POINTS,
      },
      {
        heading: "Ready for kinder and Prep",
        paragraphs: [
          "In Victoria, many children start three-year-old kinder, then four-year-old kinder, before Prep. Parents in Melbourne's growing suburbs often contact us when a kinder teacher mentions that their child is hard to understand or is not yet joining in with other children.",
          "Online sessions can start before or during kinder, so your child has time to build language and clearer speech before Prep. Sessions are available in multiple languages, and you never need to stop speaking your home language.",
        ],
      },
      {
        heading: "Who we help in Melbourne",
        paragraphs: ["Melbourne families come to us about:"],
        points: [
          "Toddlers and kinder children who are late to talk",
          "Autistic children, with neurodiversity-affirming support",
          "Stuttering in children and adults",
          "Speech sound difficulties",
          "Adults recovering communication after a stroke",
        ],
      },
      {
        heading: "About registration in Australia",
        paragraphs: [
          "Najiya P M is registered with the Rehabilitation Council of India and the Department of Health (DOH), UAE. If you need a provider recognised by NDIS, Medicare or your health fund, check their requirements before booking.",
        ],
      },
    ],
    faqs: [
      {
        q: "What time are sessions in Melbourne?",
        a: "Melbourne is four and a half to five and a half hours ahead of India, so after-school sessions in Melbourne fall in the Indian late morning or midday.",
      },
      {
        q: "Is online speech therapy more affordable in Melbourne?",
        a: "Many families find it is, with no driving, parking or time off work. NDIS or private health funding may not cover an overseas provider, so compare the total cost. Fees are shared before the first session.",
      },
      {
        q: "Can families in Point Cook, Tarneit or Cranbourne book?",
        a: "Yes. Sessions are online, so families in every Melbourne suburb can book with the same therapist.",
      },
    ],
    relatedPosts: ["online-speech-therapy-australia-parents-guide", "how-to-help-a-late-talker-at-home"],
  },
];

// Place names that have their own page, so country pages can link to them
export const CITY_LINKS = Object.fromEntries([
  ["Abu Dhabi", "/online-speech-therapy-abu-dhabi"],
  ["London", "/online-speech-therapy-london"],
  ["Toronto", "/online-speech-therapy-toronto"],
  ["Melbourne", "/online-speech-therapy-melbourne"],
  ["Dubai", "/online-speech-therapy-dubai"],
]);
