import { chatTopics, fallbackReply, schoolContact, type ChatChip, type ChatReply, type ChatTopic } from "@/content/chatbot";
import { transportRoutes } from "@/content/pages/transportRoutes";

/** Dependency-free question matching: phrases, keywords and small typos. */

const normalise = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’.]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const stem = (word: string) => {
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
};

/** Edit distance where swapping two neighbouring letters counts once. */
function distance(a: string, b: string) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j += 1) rows[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    }
  }
  return rows[a.length][b.length];
}

const STRONG = 3;
const PHRASE = 5;

const index = chatTopics.map((topic) => ({
  topic,
  phrases: (topic.phrases ?? []).map(normalise),
  strong: new Set((topic.strong ?? []).map(stem)),
  weak: new Set((topic.weak ?? []).map(stem)),
}));
const vocabulary = new Set(index.flatMap((entry) => [...entry.strong, ...entry.weak]));
// Everyday words one letter away from a keyword.
const neverCorrect = new Set(["there", "their", "these", "those", "which", "would", "could", "should", "other", "right", "hello", "please", "house", "great", "start", "thing", "place", "story", "month", "weather", "write", "leave", "heart", "party"]);

function correct(word: string) {
  if (word.length < 5 || vocabulary.has(word) || neverCorrect.has(word)) return word;
  const allowed = word.length >= 8 ? 2 : 1;
  let best = word;
  let bestDistance = allowed + 1;
  for (const candidate of vocabulary) {
    if (candidate.length < 4 || candidate[0] !== word[0] || Math.abs(candidate.length - word.length) > allowed) continue;
    const d = distance(word, candidate);
    if (d < bestDistance) [best, bestDistance] = [candidate, d];
  }
  return best;
}

function rank(text: string) {
  const padded = ` ${normalise(text)} `;
  const words = new Set(padded.trim().split(" ").map((word) => correct(stem(word))));
  return index
    .map(({ topic, phrases, strong, weak }) => {
      let score = 0;
      for (const phrase of phrases) if (padded.includes(` ${phrase} `)) score += PHRASE;
      for (const word of words) score += strong.has(word) ? STRONG : weak.has(word) ? 1 : 0;
      return { topic, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);
}

/* ---------- Bus stops ---------- */

const squash = (value: string) => normalise(value).replace(/ /g, "");

const stops = transportRoutes.flatMap((route) =>
  route.stops.flatMap((stop) =>
    stop
      .split(/[/()]/)
      .map((part) => part.trim())
      .filter(Boolean)
      .flatMap((part) => {
        const short = part.replace(/x road|colony|main road|e-seva|ph-3|-iii/gi, "");
        return [...new Set([squash(part), squash(short)])]
          .filter((key) => key.length >= 3)
          .map((key) => ({ key, stop, routeId: route.id }));
      }),
  ),
);

function findStop(text: string) {
  const words = normalise(text).split(" ");
  let best = { score: Infinity, length: 0, size: 0 };
  let found: typeof stops = [];
  for (let size = Math.min(5, words.length); size >= 1; size -= 1) {
    for (let at = 0; at + size <= words.length; at += 1) {
      const gram = words.slice(at, at + size).join("");
      const allowed = gram.length >= 11 ? 2 : gram.length >= 8 ? 1 : 0;
      for (const entry of stops) {
        if (Math.abs(entry.key.length - gram.length) > allowed) continue;
        const d = entry.key === gram ? 0 : allowed ? distance(entry.key, gram) : Infinity;
        if (d > allowed) continue;
        if (d < best.score || (d === best.score && gram.length > best.length)) {
          best = { score: d, length: gram.length, size };
          found = [entry];
        } else if (d === best.score && gram.length === best.length) {
          found.push(entry);
        }
      }
    }
  }
  return { found, otherWords: words.length - best.size };
}

function stopReply(found: typeof stops): ChatReply {
  const route = transportRoutes
    .filter((item) => found.some((entry) => entry.routeId === item.id))
    .map((item) => ({ id: item.id, stops: item.stops, match: found.find((entry) => entry.routeId === item.id)!.stop }));
  const numbers = route.map((item) => item.id).join(route.length > 2 ? ", " : " and ");
  return {
    text: `Yes, ${route[0].match} is listed on ${route.length === 1 ? "Route" : "Routes"} ${numbers}. Please confirm the pickup point, timing and seat availability with the office.`,
    route,
    links: [
      { label: `Call ${schoolContact.phone}`, href: schoolContact.phoneHref },
      { label: "See every route", href: "/routes" },
    ],
    chips: [
      { label: "Check another area", to: "flow:stop" },
      { label: "Ask about transport", to: "flow:enquiry" },
    ],
  };
}

/** Used when the visitor has just been asked for their area. */
export function lookupStop(text: string): ChatReply | null {
  const { found } = findStop(text);
  return found.length ? stopReply(found) : null;
}

export const noStopReply = (area: string): ChatReply => ({
  text: `I couldn’t find “${area}” on the published routes. It may be listed under a nearby landmark, so try that, or ask the office.`,
  links: [
    { label: "See every route", href: "/routes" },
    { label: `Call ${schoolContact.phone}`, href: schoolContact.phoneHref },
  ],
  chips: [{ label: "Try another area", to: "flow:stop" }],
});

/* ---------- Classes ---------- */

const roman: Record<string, number> = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12 };
const ordinals: Record<string, number> = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12 };

function findClass(text: string) {
  const value = normalise(text);
  const after = value.match(/\b(?:class|grade|std|standard) ([a-z]+|\d{1,2})(?:st|nd|rd|th)?\b/)?.[1];
  const before = value.match(/\b(\d{1,2}|[a-z]+)(?:st|nd|rd|th)? (?:class|grade|std|standard)\b/)?.[1];
  const ordinalWord = value.match(/\b([a-z]+) (?:class|grade|std|standard)\b/)?.[1];
  const ordinal = value.match(/\b(\d{1,2})(?:st|nd|rd|th)\b/)?.[1];
  for (const token of [after, before, ordinalWord, ordinal]) {
    if (!token) continue;
    const grade = Number(token) || roman[token] || ordinals[token];
    if (grade >= 1 && grade <= 12) return grade;
  }
  return null;
}

const stageFor = (grade: number) => (grade <= 5 ? "primary" : grade <= 7 ? "middle" : grade <= 10 ? "high" : "isc");
const stageNames: Record<string, string> = { primary: "Primary School", middle: "Middle School", high: "High School", isc: "ISC" };

/* ---------- Replies ---------- */

const asReply = ({ text, list, facts, photo, route, links, chips }: ChatTopic): ChatReply => ({ text, list, facts, photo, route, links, chips });

export function replyForTopic(id: string): ChatReply {
  const topic = chatTopics.find((item) => item.id === id);
  if (!topic) return fallbackReply;
  return id === "hours" ? { ...asReply(topic), text: `${officeStatus().label}. ${topic.text}` } : asReply(topic);
}

const topicLabels: Record<string, string> = {
  "pre-primary": "Pre-Primary",
  isc: "ISC · XI & XII",
  special: "Special Section",
  high: "High School",
  middle: "Middle School",
  about: "About the school",
  portal: "Parent portal",
  transport: "School bus",
  hours: "Office hours",
  location: "School address",
  visit: "Visiting the school",
  leadership: "School leadership",
  facilities: "Campus facilities",
};
const labelFor = (id: string) => topicLabels[id] ?? id[0].toUpperCase() + id.slice(1).replace("-", " ");

const greeting = /^(hi+|hello|hey|namaste|namaskar\w*|good (morning|afternoon|evening))( there| sir| madam| team)?$/;

export function answer(text: string): { reply: ChatReply; confident: boolean } {
  const ranked = rank(text);
  const top = ranked[0];
  const sure = (reply: ChatReply) => ({ reply, confident: true });

  // Welfare questions win over anything else in the sentence.
  if (ranked.some((entry) => entry.topic.id === "concern" && entry.score >= STRONG)) return sure(replyForTopic("concern"));

  if (greeting.test(normalise(text))) {
    return sure({
      text: "Hello, and welcome to Niraj Public School. What would you like to know?",
      chips: [
        { label: "Admissions", to: "admissions" },
        { label: "Find my bus stop", to: "flow:stop" },
        { label: "Programmes", to: "programmes" },
      ],
    });
  }

  const { found, otherWords } = findStop(text);
  const aboutTransport = ranked.some((entry) => entry.topic.id === "transport" && entry.score >= STRONG);
  // "Ameerpet" on its own most likely means the school itself.
  if (found.length && (aboutTransport || (otherWords <= 1 && !normalise(text).includes("ameerpet")))) return sure(stopReply(found));

  const area = normalise(text).match(/\b(?:to|from|in|near|at|via|reach) (?!the |my |our |school|home|nps|niraj|area|time|what|which)([a-z0-9 ]{4,30})$/)?.[1];
  if (top?.topic.id === "transport" && area) return sure(noStopReply(area));

  const grade = findClass(text);
  if (grade) {
    const stage = stageFor(grade);
    if (!top || top.score < STRONG || [stage, "programmes", "age"].includes(top.topic.id)) return sure(replyForTopic(stage));
    if (top.topic.id === "admissions") {
      const reply = replyForTopic("admissions");
      const chips: ChatChip[] = [
        { label: "Send an enquiry", to: "flow:new" },
        { label: `About ${stageNames[stage]}`, to: stage },
        { label: "What about fees?", to: "fees" },
      ];
      return sure({ ...reply, text: `Class ${grade} is part of ${stageNames[stage]} at Niraj. ${reply.text}`, chips });
    }
  }

  if (!top) return { reply: fallbackReply, confident: false };
  if (top.score < STRONG) {
    return {
      confident: false,
      reply: {
        text: "I’m not sure I followed. Did you mean one of these?",
        chips: [...ranked.slice(0, 3).map(({ topic }) => ({ label: labelFor(topic.id), to: topic.id })), { label: "Ask the office", to: "flow:enquiry" }],
      },
    };
  }

  const reply = replyForTopic(top.topic.id);
  // Other clear subjects in the same message are offered, not dropped.
  const others = ranked
    .slice(1, 4)
    .filter((entry) => entry.score >= STRONG && !reply.chips?.some((chip) => chip.to === entry.topic.id))
    .map((entry) => ({ label: labelFor(entry.topic.id), to: entry.topic.id }));
  return sure(others.length ? { ...reply, chips: [...others, ...(reply.chips ?? [])] } : reply);
}

/** Whether the office is open, in India time wherever the visitor is. */
export function officeStatus(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", weekday: "short", hour: "numeric", hourCycle: "h23" }).formatToParts(now);
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const day = names.indexOf(parts.find((part) => part.type === "weekday")!.value);
  const hour = Number(parts.find((part) => part.type === "hour")!.value);
  const { openDays, openHour, closeHour } = schoolContact;
  if (openDays.includes(day) && hour >= openHour && hour < closeHour) return { open: true, label: "Office hours until 4:00 PM" };
  if (openDays.includes(day) && hour < openHour) return { open: false, label: "Office opens at 8:00 AM" };
  const tomorrow = openDays.includes((day + 1) % 7);
  return { open: false, label: `Office closed, opens ${tomorrow ? "tomorrow" : "Monday"} 8:00 AM` };
}
