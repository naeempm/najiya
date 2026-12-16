// "Affordable, time-saving, quality care" section and FAQ for each area page.
// Each page has its own wording (Google treats copy-pasted location text as
// low quality). Never state prices: fees are shared before the first session.


// Towns, cities and neighbourhoods named on each area page ("Places we serve"),
// in the page's areaServed schema, on /areas-we-serve and in llms.txt.
// One list per country page: no separate thin page per town.
export const AREA_PLACES = {
  kerala: ["Thiruvananthapuram", "Kollam", "Pathanamthitta", "Alappuzha", "Kottayam", "Idukki", "Ernakulam", "Kochi", "Thrissur", "Palakkad", "Malappuram", "Kozhikode", "Wayanad", "Kannur", "Kasaragod"],
  india: ["Bengaluru", "Chennai", "Hyderabad", "Mumbai", "Pune", "Delhi", "Gurugram", "Noida", "Kolkata", "Ahmedabad", "Coimbatore", "Mangaluru", "Mysuru", "Madurai", "Jaipur", "Lucknow", "Chandigarh", "Bhubaneswar", "Visakhapatnam"],
  uae: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain", "Al Ain", "Khalifa City", "Mohammed Bin Zayed City", "Al Reem Island", "Mussafah", "Al Majaz", "Al Taawun", "Muwaileh"],
  uk: ["London", "Croydon", "Harrow", "Ilford", "Wembley", "Southall", "Birmingham", "Manchester", "Leicester", "Leeds", "Coventry", "Nottingham", "Sheffield", "Liverpool", "Bristol", "Reading", "Milton Keynes", "Luton", "Cardiff", "Edinburgh", "Glasgow", "Belfast"],
  us: ["New York", "Long Island", "New Jersey", "Edison", "Houston", "Dallas", "Austin", "Chicago", "San Francisco Bay Area", "San Jose", "Los Angeles", "Seattle", "Atlanta", "Philadelphia", "Boston", "Washington DC area", "Detroit", "Phoenix", "Tampa"],
  "saudi-arabia": ["Riyadh", "Jeddah", "Dammam", "Al Khobar", "Dhahran", "Jubail", "Makkah", "Madinah", "Taif", "Yanbu", "Al Ahsa", "Abha", "Khamis Mushait", "Tabuk"],
  qatar: ["Doha", "Al Wakrah", "Al Rayyan", "Al Khor", "Lusail", "The Pearl", "West Bay", "Al Sadd", "Bin Mahmoud", "Al Mansoura", "Old Airport", "Umm Salal", "Mesaieed"],
  oman: ["Muscat", "Ruwi", "Al Khuwair", "Ghala", "Bawshar", "Seeb", "Barka", "Sohar", "Salalah", "Nizwa", "Sur", "Ibri"],
  kuwait: ["Kuwait City", "Abbasiya", "Salmiya", "Hawally", "Farwaniya", "Khaitan", "Jleeb Al-Shuyoukh", "Fahaheel", "Mangaf", "Mahboula", "Abu Halifa", "Jahra"],
  bahrain: ["Manama", "Juffair", "Adliya", "Gudaibiya", "Muharraq", "Riffa", "Isa Town", "Hamad Town", "Sitra", "Budaiya", "Zinj", "Saar"],
  canada: ["Toronto", "Brampton", "Mississauga", "Scarborough", "Markham", "Hamilton", "Kitchener-Waterloo", "London, Ontario", "Ottawa", "Montreal", "Calgary", "Edmonton", "Vancouver", "Surrey", "Winnipeg", "Regina", "Saskatoon", "Halifax"],
  australia: ["Melbourne", "Point Cook", "Tarneit", "Werribee", "Sydney", "Parramatta", "Blacktown", "Brisbane", "Gold Coast", "Perth", "Adelaide", "Canberra", "Hobart", "Darwin", "Geelong", "Newcastle", "Wollongong"],
  ireland: ["Dublin", "Swords", "Cork", "Limerick", "Galway", "Waterford", "Drogheda", "Dundalk", "Navan", "Athlone", "Kilkenny", "Sligo", "Letterkenny"],
};

const COUNTRY_NAMES = { uae: "the UAE", uk: "the UK", us: "the US", "saudi-arabia": "Saudi Arabia" };

const POINTS = [
  "Live one-to-one sessions with a registered speech-language pathologist",
  "No travel costs, parking or time off work",
  "Fees shared clearly before your first session",
];

export const AREA_VALUE = {
  kerala: {
    heading: "Affordable, time-saving care across Kerala",
    paragraphs: [
      "A weekly clinic visit in another town adds up: bus fares or fuel, parking, and often half a day off work for a short appointment. Online sessions take those costs away, which makes it far easier for families to keep therapy going week after week.",
      "Saving time does not mean less care. Every session is one-to-one with an RCI-registered speech-language pathologist, built around a written plan that is reviewed regularly.",
    ],
    faq: {
      q: "Is online speech therapy more affordable than visiting a clinic in Kerala?",
      a: "For many families, yes. There are no travel costs and no time lost on the road or in a waiting room. Session fees are shared before your first session, so you know the cost in advance.",
    },
  },
  india: {
    heading: "Quality care without the commute",
    paragraphs: [
      "In big cities, a single clinic visit can mean an hour or more in traffic each way. In smaller towns, specialist care may mean a long trip to the nearest city. Online sessions give that time, and the travel money, back to your family.",
      "You still get specialist care: live one-to-one sessions with an RCI-registered speech-language pathologist, clear goals, and coaching for parents and carers between sessions.",
    ],
    faq: {
      q: "Is online speech therapy affordable for families in India?",
      a: "Online therapy removes travel costs and the time lost getting to a clinic, which many families find makes regular therapy more affordable overall. Fees are shared before your first session.",
    },
  },
  uae: {
    heading: "Affordable, time-saving therapy for UAE families",
    paragraphs: [
      "Private speech therapy in the UAE can be costly, and a clinic appointment across the city can take up a whole evening once traffic and parking are added. Because Speech Connect works fully online, families often find regular therapy more affordable overall, with no taxi or fuel costs and no time lost on the road.",
      "Quality stays the same: one-to-one sessions with a speech-language pathologist registered with the RCI and the Department of Health (DOH), UAE, with a clear plan and regular reviews.",
    ],
    faq: {
      q: "Is online speech therapy more affordable than clinics in the UAE?",
      a: "Many UAE families find it is, once travel, parking and time off work are taken into account. Fees are shared before the first session, so you can compare before you decide.",
    },
  },
  dubai: {
    heading: "Save time, travel and money in Dubai",
    paragraphs: [
      "In Dubai, a 45-minute appointment can cost far more than the session itself: Salik tolls, parking, taxi fares and an evening spent on Sheikh Zayed Road. Online therapy removes all of that, so your budget goes on therapy, not on getting there.",
      "Your child still gets focused, one-to-one sessions with a qualified speech-language pathologist, planned around school and work, with a parent learning every strategy alongside them.",
    ],
    faq: {
      q: "Does online speech therapy save money for families in Dubai?",
      a: "It removes tolls, parking, taxi fares and travel time, which adds up over weeks of therapy. Fees are shared before your first session, so there are no surprises.",
    },
  },
  uk: {
    heading: "A more affordable way to get regular support in the UK",
    paragraphs: [
      "Private speech and language therapy in the UK can be expensive, and NHS waiting lists can be long. Online sessions with Speech Connect offer families an affordable way to get regular one-to-one support, whether you are waiting for NHS therapy or want extra help alongside it.",
      "There is no travel across town and no time off school or work for appointments. Sessions follow a clear plan with goals you can track, so you can see the value of every session.",
    ],
    faq: {
      q: "Is online speech therapy cheaper than private therapy in the UK?",
      a: "Many UK families find online sessions with Speech Connect more affordable than private in-person therapy, especially with no travel involved. Fees are shared before the first session so you can compare.",
    },
  },
  us: {
    heading: "Affordable support that fits a US family's schedule",
    paragraphs: [
      "Private speech therapy in the US can be expensive, and insurance coverage varies. Families who work with Speech Connect online often find regular sessions more affordable, with no driving, parking or time off work.",
      "Sessions are live and one-to-one, focused on goals that matter at home and at school, and can run alongside Early Intervention or school services.",
    ],
    faq: {
      q: "Is online speech therapy more affordable than private therapy in the US?",
      a: "Many families find it is. Insurance usually does not cover sessions with an overseas provider, so compare the total cost. Fees are shared before your first session.",
    },
  },
  "saudi-arabia": {
    heading: "Affordable, convenient therapy in Saudi Arabia",
    paragraphs: [
      "Long distances between cities and busy schedules make weekly clinic visits hard to keep up in Saudi Arabia. Online therapy removes travel time and costs, so families in Riyadh, Jeddah, Dammam and smaller towns can get regular support affordably.",
      "Each session is one-to-one with a qualified speech-language pathologist, with a written plan and coaching for parents to continue practice at home.",
    ],
    faq: {
      q: "Is online speech therapy a cost-effective option in Saudi Arabia?",
      a: "For many families it is, because there is no travel and no time lost getting to appointments. Fees are shared before your first session.",
    },
  },
  qatar: {
    heading: "Time-saving, affordable therapy in Qatar",
    paragraphs: [
      "Getting across Doha for an appointment, especially in the summer heat, takes time and energy. Online sessions happen at home, which saves travel and makes it easier to attend every week, and regular attendance is what drives progress.",
      "Families get the same quality of care: live one-to-one sessions with a registered speech-language pathologist and a clear, reviewed plan.",
    ],
    faq: {
      q: "Is online speech therapy more affordable for families in Qatar?",
      a: "Many families find it more affordable overall once travel and time are counted. Fees are shared before the first session.",
    },
  },
  oman: {
    heading: "Specialist care without the drive to Muscat",
    paragraphs: [
      "Outside Muscat, the nearest specialist can be hours away. Online therapy brings sessions to your home in Salalah, Sohar, Nizwa or anywhere in Oman, saving long drives, fuel and time away from work.",
      "Sessions are one-to-one with a qualified speech-language pathologist, with practical goals and home practice that fits family routines.",
    ],
    faq: {
      q: "Can online therapy save money for families outside Muscat?",
      a: "Yes, it removes long drives, fuel and time off work. Fees are shared before your first session so you know the cost in advance.",
    },
  },
  kuwait: {
    heading: "Affordable, time-saving support in Kuwait",
    paragraphs: [
      "With both parents often working and evening traffic in Kuwait City, clinic visits can be hard to fit in. Online sessions save that travel time and cost, so therapy happens consistently instead of being postponed.",
      "Quality care stays at the centre: live one-to-one sessions with a qualified speech-language pathologist and clear goals reviewed regularly.",
    ],
    faq: {
      q: "Is online speech therapy affordable in Kuwait?",
      a: "Many families find it more affordable overall, with no travel and no time lost. Fees are shared before your first session.",
    },
  },
  bahrain: {
    heading: "A wider choice of care, affordably, in Bahrain",
    paragraphs: [
      "Online therapy widens your choice beyond nearby clinics, without the cost of travel or the time spent on appointments. Families across Manama, Riffa and Muharraq can get regular, consistent support from home.",
      "Every session is one-to-one with a qualified speech-language pathologist, with coaching so parents can continue practice between sessions.",
    ],
    faq: {
      q: "Is online speech therapy cost-effective in Bahrain?",
      a: "For many families it is, as there is no travel and sessions fit around work and school. Fees are shared before the first session.",
    },
  },
  canada: {
    heading: "Affordable support while you wait, or alongside local services",
    paragraphs: [
      "Private speech-language pathology in Canada can be costly, and public waitlists can be long. Online sessions with Speech Connect offer an affordable way to get regular one-to-one support from home, with no commuting in winter weather.",
      "Each session follows a clear plan with goals you can track, and parents are coached to keep practice going between sessions.",
    ],
    faq: {
      q: "Is online speech therapy more affordable than private therapy in Canada?",
      a: "Many families find it is. Extended health plans may not cover an overseas provider, so compare the total cost. Fees are shared before the first session.",
    },
  },
  australia: {
    heading: "Affordable, after-school therapy in Australia",
    paragraphs: [
      "Private speech pathology fees and waitlists can make regular therapy hard to keep up in Australia. Online sessions with Speech Connect can be a more affordable option, with no driving to appointments and after-school times that work with the time difference.",
      "Sessions are one-to-one with a qualified speech-language pathologist, with a written plan and home practice designed around your family's routine.",
    ],
    faq: {
      q: "Is online speech therapy more affordable in Australia?",
      a: "Many families find it is. NDIS or private health funding may not cover an overseas provider, so check your plan and compare the total cost. Fees are shared before the first session.",
    },
  },
  ireland: {
    heading: "Affordable support alongside HSE services",
    paragraphs: [
      "Waiting for HSE speech and language therapy can take a long time, and private sessions can be expensive. Online therapy with Speech Connect offers an affordable way to keep progress going, with no travel and sessions that fit around shift work.",
      "Your child or family member gets focused one-to-one sessions with a qualified speech-language pathologist and a clear plan you can follow at home.",
    ],
    faq: {
      q: "Is online speech therapy affordable for families in Ireland?",
      a: "Many families find it more affordable than private in-person therapy, especially with no travel. Fees are shared before your first session.",
    },
  },
};

// Adds the section (as the page's second section) and the FAQ to a page
export function withAreaValue(page) {
  const value = AREA_VALUE[page.id];
  if (!value) return page;
  const sections = [...page.sections];
  sections.splice(1, 0, { heading: value.heading, paragraphs: value.paragraphs, points: POINTS });

  // Pages with their own neighbourhood section (Dubai) keep it as it is
  const places = page.places || AREA_PLACES[page.id] || [];
  const name = COUNTRY_NAMES[page.id] || page.navLabel;
  const placesSection = !page.places && places.length
    ? {
        heading: `Places we serve in ${name}`,
        paragraphs: [
          `Speech Connect is fully online, so every family in ${name} gets the same affordable, time-saving sessions, wherever they live: no travel costs, no parking and no time off work. Families in these places and the communities around them can book:`,
        ],
        places,
      }
    : null;
  if (placesSection) sections.splice(sections.length - 1, 0, placesSection);

  const placeNodes = places
    .filter((place) => !page.areaServed.some((area) => area.name === place))
    .map((place) => ({ "@type": "Place", name: `${place}, ${page.navLabel}` }));

  return {
    ...page,
    places,
    sections,
    areaServed: [...page.areaServed, ...(page.places ? [] : placeNodes)],
    faqs: [...page.faqs, value.faq],
  };
}
