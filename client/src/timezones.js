// Converts a visitor's preferred time window from their own time zone into
// India time (IST), so the admin panel, emails and the enquiry sheet show
// both. The visitor's time zone comes from their browser, which is more
// precise than the country they type (the US, Canada and Australia have
// several time zones). The country is only a fallback.

export const PRACTICE_ZONE = "Asia/Kolkata";

// Countries with a single time zone, used when the browser doesn't say
const COUNTRY_ZONES = [
  [/\b(india|kerala)\b/i, "Asia/Kolkata"],
  [/\b(uae|united arab emirates|dubai|abu dhabi|sharjah|ajman|al ain)\b/i, "Asia/Dubai"],
  [/\b(oman|muscat|salalah)\b/i, "Asia/Muscat"],
  [/\b(saudi|riyadh|jeddah|dammam)\b/i, "Asia/Riyadh"],
  [/\b(qatar|doha)\b/i, "Asia/Qatar"],
  [/\b(kuwait)\b/i, "Asia/Kuwait"],
  [/\b(bahrain|manama)\b/i, "Asia/Bahrain"],
  [/\b(uk|united kingdom|england|scotland|wales|london)\b/i, "Europe/London"],
  [/\b(ireland|dublin|cork)\b/i, "Europe/Dublin"],
  [/\b(singapore)\b/i, "Asia/Singapore"],
];

function isValidZone(zone) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

export function detectTimeZone(countryText = "") {
  try {
    let zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    // Some browsers still report India's old zone name
    if (zone === "Asia/Calcutta") zone = PRACTICE_ZONE;
    if (zone && isValidZone(zone)) return zone;
  } catch {
    // Fall through to the country
  }
  const match = COUNTRY_ZONES.find(([pattern]) => pattern.test(countryText));
  return match ? match[1] : PRACTICE_ZONE;
}

function partsIn(zone, instant) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(instant);
  return Object.fromEntries(parts.map((part) => [part.type, part.value]));
}

// Minutes the zone is ahead of UTC at that moment (handles daylight saving)
function offsetMinutes(zone, instant) {
  const p = partsIn(zone, instant);
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
  return (asUtc - Math.floor(instant / 60000) * 60000) / 60000;
}

// "17:30" today in `zone`, as a real moment in time
function wallTimeToday(hhmm, zone, now) {
  const today = partsIn(zone, now);
  const [hour, minute] = hhmm.split(":").map(Number);
  const guess = Date.UTC(+today.year, +today.month - 1, +today.day, hour, minute);
  const first = guess - offsetMinutes(zone, guess) * 60000;
  return guess - offsetMinutes(zone, first) * 60000;
}

const dayKey = (zone, instant) => {
  const p = partsIn(zone, instant);
  return `${p.year}-${p.month}-${p.day}`;
};

const clock = (zone, instant) =>
  new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(instant);

export function zoneLabel(zone, now = Date.now()) {
  const city = zone.split("/").pop().replace(/_/g, " ");
  let offset = "";
  try {
    offset = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "shortOffset" })
      .formatToParts(now)
      .find((part) => part.type === "timeZoneName")?.value;
  } catch {
    // Older browsers: the city alone is enough
  }
  return zone === PRACTICE_ZONE ? "India time (IST)" : `${city} time${offset ? ` (${offset})` : ""}`;
}

// Free-text version: finds the times in what the visitor typed, e.g.
// "Weekdays 5 PM – 7 PM" or "after 17:30", and rewrites them in IST.
// Returns ist: null when no time can be found (e.g. "any time").
const TIME_PATTERN = /\b(\d{1,2})(?:[:.](\d{2}))?(?:\s*(am|pm|a\.m\.|p\.m\.))?(?![\d:])/gi;

export function convertTimingsText(text, zone, now = Date.now()) {
  const trimmed = String(text || "").trim();
  const local = zone === PRACTICE_ZONE ? `${trimmed} (IST)` : `${trimmed} (${zoneLabel(zone, now)})`;
  if (zone === PRACTICE_ZONE) return { local, ist: local, same: true };
  // The visitor already wrote the times in India time
  if (/\b(ist|india(n)? (standard )?time)\b/i.test(trimmed)) {
    return { local: `${trimmed} (given in IST)`, ist: trimmed, same: false };
  }

  const matches = [...trimmed.matchAll(TIME_PATTERN)].filter(([, hour, minute, meridiem]) => {
    const h = Number(hour);
    return (meridiem || minute) ? h <= 23 : h >= 1 && h <= 12;
  });
  if (!matches.length) return { local, ist: null, same: false };

  // "5 - 7 PM": a time without AM/PM takes the next one's
  const meridiems = matches.map((m) => (m[3] || "").toLowerCase().replace(/\./g, ""));
  for (let i = meridiems.length - 2; i >= 0; i -= 1) {
    if (!meridiems[i] && !matches[i][2]) meridiems[i] = meridiems[i + 1];
  }

  let shift = "";
  let out = "";
  let last = 0;
  let previousHour = -1;
  matches.forEach((m, i) => {
    let hour = Number(m[1]) % 24;
    const minute = Number(m[2] || 0);
    const meridiem = meridiems[i];
    if (meridiem === "pm" && hour < 12) hour += 12;
    if (meridiem === "am" && hour === 12) hour = 0;
    // No AM/PM at all: 1–7 almost always means the afternoon or evening
    if (!meridiem && !m[2] && hour >= 1 && hour <= 7) hour += 12;
    // "7 to 9": the end of a range comes after its start
    if (!meridiem && !m[2] && hour < previousHour && hour + 12 <= 23) hour += 12;
    previousHour = hour;

    const hhmm = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    const instant = wallTimeToday(hhmm, zone, now);
    if (i === 0) {
      const localDay = dayKey(zone, instant);
      const indiaDay = dayKey(PRACTICE_ZONE, instant);
      if (indiaDay > localDay) shift = " (next day in India)";
      if (indiaDay < localDay) shift = " (previous day in India)";
    }
    out += trimmed.slice(last, m.index) + clock(PRACTICE_ZONE, instant);
    last = m.index + m[0].length;
  });
  out += trimmed.slice(last);
  return { local, ist: `${out.replace(/\s*\bIST\b\s*$/i, "")} IST${shift}`, same: false };
}
