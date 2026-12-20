import { infoBandContent } from "@/content/pages/shared";
import { schoolLeadershipContent } from "@/content/pages/schoolLeadership";
import { studentsAtNpsContent } from "@/content/pages/studentsAtNps";
import { transportRoutes } from "@/content/pages/transportRoutes";

/**
 * Everything the school assistant knows. Answers only restate what is
 * published on this website; where the site is silent (fees, uniforms…) the
 * answer says so and points to the office. Edit copy here; the matching
 * lives in lib/chatbot/engine.ts and the UI in components/chatbot.
 */

export interface ChatLink {
  label: string;
  href: string;
}

/** `to` is a topic id, or "flow:…" to start a guided step. */
export interface ChatChip {
  label: string;
  to: string;
}

export interface ChatReply {
  text: string;
  list?: string[];
  facts?: { label: string; value: string }[];
  photo?: { src: string; alt: string };
  route?: { id: number; stops: string[]; match: string }[];
  links?: ChatLink[];
  chips?: ChatChip[];
}

export interface ChatTopic extends ChatReply {
  id: string;
  /** Multi-word expressions: the clearest signal. */
  phrases?: string[];
  /** Words that identify this topic on their own. */
  strong?: string[];
  /** Words that only support a match. */
  weak?: string[];
}

const APPLICATION_URL =
  "https://niraj.myclassboard.com/ApplicationForm_Custom/09F71BA1-820B-4595-8D20-E0AAF4A95CAA/1/";
const PORTAL_URL = "https://niraj.myclassboard.com/";

export const schoolContact = {
  phone: "+91 40 2341 3543",
  phoneHref: "tel:+914023413543",
  email: "info@nirajpublicschool.com",
  mapHref: "https://www.google.com/maps/search/?api=1&query=Niraj+Public+School+Ameerpet+Hyderabad",
  /** Office hours in India time. Sunday is 0. */
  openDays: [1, 2, 3, 4, 5, 6],
  openHour: 8,
  closeHour: 16,
};

const call: ChatLink = { label: `Call ${schoolContact.phone}`, href: schoolContact.phoneHref };
const email: ChatLink = { label: "Email the office", href: `mailto:${schoolContact.email}` };
const enquire: ChatChip = { label: "Send an enquiry", to: "flow:enquiry" };
const howToApply: ChatChip = { label: "How to apply", to: "admissions" };

const address = infoBandContent.cards.find((card) => card.key === "address")!.lines.join(" ");
const hours = infoBandContent.cards.find((card) => card.key === "hours")!.lines.join(", ");
const latestResults = studentsAtNpsContent.years[0];
const activeRoutes = transportRoutes.filter((route) => route.stops.length > 0);

export const chatTopics: ChatTopic[] = [
  {
    id: "admissions",
    phrases: ["new admission", "admission process", "how to apply", "how do i apply", "how to join", "join the school", "application form", "admission open", "admissions open", "seats available", "new parent"],
    strong: ["admission", "apply", "application", "enrol", "enroll", "enrollment", "enrolment", "register", "registration"],
    weak: ["join", "seat", "vacancy", "form", "new", "child", "son", "daughter"],
    text: `${infoBandContent.tagline.replace("Admission Open", "Admissions are open")}. You can fill in the application online, or send the office an enquiry first if you have questions.`,
    links: [{ label: "Open the application form", href: APPLICATION_URL }, call],
    chips: [{ label: "Send an enquiry", to: "flow:new" }, { label: "Which programme fits?", to: "programmes" }, { label: "What about fees?", to: "fees" }],
  },
  {
    id: "fees",
    phrases: ["how much", "fee structure", "fees structure", "school fee"],
    strong: ["fee", "cost", "tuition", "price", "charges", "payment", "installment", "instalment"],
    weak: ["pay", "amount"],
    text: "Fees aren’t published on this website, so I can’t quote a figure. The school office can give you the current structure for your child’s class.",
    links: [call, email],
    chips: [{ label: "Ask about fees", to: "flow:enquiry" }, howToApply],
  },
  {
    id: "age",
    phrases: ["age limit", "age criteria", "minimum age", "years old", "year old", "right age", "old enough"],
    strong: ["age", "eligibility", "eligible"],
    text: "Age criteria aren’t listed on this website. Share your child’s date of birth with the office and they’ll confirm the right class.",
    links: [call],
    chips: [enquire, { label: "See all programmes", to: "programmes" }],
  },
  {
    id: "documents",
    phrases: ["documents required", "documents needed", "birth certificate", "transfer certificate", "entrance test"],
    strong: ["document", "certificate", "tc", "bonafide", "interview", "entrance"],
    weak: ["required", "aadhaar", "papers"],
    text: "Document lists and certificate requests aren’t covered on this website. Please check with the office before you visit, so you bring the right papers.",
    links: [call, email],
    chips: [enquire, { label: "Office hours", to: "hours" }],
  },
  {
    id: "programmes",
    phrases: ["which programme", "which program", "what classes", "which classes", "what grades"],
    strong: ["programme", "program", "stages"],
    weak: ["class", "grade", "offer", "study", "section"],
    text: "Niraj teaches from the first pre-primary years through to Class XII. Choose a stage and I’ll tell you more.",
    chips: [
      { label: "Pre-Primary", to: "pre-primary" },
      { label: "Primary", to: "primary" },
      { label: "Middle School", to: "middle" },
      { label: "High School", to: "high" },
      { label: "ISC · XI & XII", to: "isc" },
      { label: "Special Section", to: "special" },
    ],
  },
  {
    id: "pre-primary",
    phrases: ["pre primary", "pre school", "play school", "nature nurture"],
    strong: ["preprimary", "nursery", "lkg", "ukg", "kindergarten", "preschool", "toddler", "kg", "pp1", "pp2", "montessori"],
    text: "Pre-Primary learning at Niraj is play-based and hands-on, built with Nature Nurture and aligned with NEP 2020. Children learn through stories, movement and real objects.",
    photo: { src: "/page-images/pre-primary/img1.webp", alt: "Pre-primary children counting beads on an abacus" },
    links: [{ label: "Visit Pre-Primary School", href: "/nps-programs/pre-primary-school" }],
    chips: [howToApply, { label: "What comes next?", to: "primary" }],
  },
  {
    id: "primary",
    phrases: ["primary school", "primary section"],
    strong: ["primary", "elementary"],
    text: "Primary School covers Classes I to V. Lessons are thematic and connect subjects, with Happy Hour, assemblies, events and field trips through the year.",
    photo: { src: "/page-images/primary/activities-happy-hour.webp", alt: "Primary students during Happy Hour" },
    links: [{ label: "Visit Primary School", href: "/nps-programs/primary-school" }],
    chips: [howToApply, { label: "Middle School", to: "middle" }],
  },
  {
    id: "middle",
    phrases: ["middle school", "robo quest"],
    strong: ["middle"],
    text: "Middle School is Classes VI and VII. Specialist teachers take each subject, with labs, robotics and carpentry alongside.",
    list: [
      "English and Hindi / regional language",
      "Mathematics",
      "Physics, Chemistry and Biology",
      "History, Civics and Geography",
      "Computer Science and Robotics",
      "SUPW, Carpentry and Physical Education",
    ],
    links: [{ label: "Visit Middle School", href: "/nps-programs/middle-school" }],
    chips: [howToApply, { label: "High School", to: "high" }],
  },
  {
    id: "high",
    phrases: ["high school", "secondary school"],
    strong: ["secondary"],
    weak: ["high"],
    text: "High School leads to the ICSE examination in Class X. Students work in science, maths and computer labs, with robotics and AI, sport, yoga and the arts alongside academics.",
    links: [{ label: "Visit High School", href: "/nps-programs/high-school" }],
    chips: [{ label: "ICSE results", to: "results" }, { label: "ISC after Class X", to: "isc" }, howToApply],
  },
  {
    id: "isc",
    phrases: ["class 11", "class 12", "junior college", "plus two", "senior school", "senior secondary", "after 10th", "after class 10"],
    strong: ["isc", "intermediate", "stream", "commerce", "economics", "accounts", "psychology", "humanities", "mpc", "bipc"],
    weak: ["science", "subject", "combination", "maths", "physics", "biology", "chemistry", "arts"],
    text: "Niraj offers ISC for Classes XI and XII, affiliated to CISCE. English is compulsory. These are example study pathways; the senior-school team confirms which combinations are available.",
    list: [
      "Mathematics, Physics, Chemistry",
      "Biology, Physics, Chemistry",
      "Commerce, Economics, Accounts",
      "Business Studies, Economics, Commerce",
      "Optionals such as Computer Science, Psychology, Home Science and Mass Media",
    ],
    links: [{ label: "Explore ISC pathways", href: "/isc" }],
    chips: [{ label: "Ask about a combination", to: "flow:enquiry" }, howToApply],
  },
  {
    id: "special",
    phrases: ["special needs", "special section", "special education", "learning difficulty", "learning difficulties", "learning disability", "special child"],
    strong: ["special", "autism", "autistic", "adhd", "dyslexia", "therapy", "inclusive", "disability", "disabilities"],
    weak: ["needs", "support"],
    text: "Niraj’s Special Section has supported children with special needs since 1988. Admission begins with a formal assessment. Each child’s programme is then planned around motor, cognitive, speech and learning skills, with guidance for parents.",
    links: [{ label: "Visit the Special Section", href: "/nps-programs/special-section" }, call],
    chips: [{ label: "Arrange a conversation", to: "flow:enquiry" }],
  },
  {
    id: "activities",
    phrases: ["co curricular", "extra curricular", "after school", "field trip", "field trips"],
    strong: ["cca", "cocurricular", "extracurricular", "activity", "activities", "music", "dance", "art", "drama", "theatre", "choir", "debate", "mun", "olympiad", "excursion", "picnic", "festival", "club"],
    text: "Co-curricular life is part of the school week: music, choir, dance, theatre, art, debates, MUN, Olympiads, field trips and festivals.",
    links: [{ label: "Visit the CCA Department", href: "/nps-programs/cca-department" }, { label: "See the gallery", href: "/gallery" }],
    chips: [{ label: "Sports", to: "sports" }, { label: "Campus facilities", to: "facilities" }],
  },
  {
    id: "sports",
    strong: ["sport", "cricket", "basketball", "yoga", "chess", "karate", "football", "coaching", "playground", "athletics", "swimming", "games"],
    text: "The site lists professional coaching in cricket, basketball, yoga and chess, with after-school basketball on campus. For any other sport, please ask the office.",
    links: [{ label: "Meet our Young Achievers", href: "/the-place/young-achievers" }, { label: "Campus facilities", href: "/the-place/nps-campus-facilities" }],
    chips: [{ label: "Other activities", to: "activities" }],
  },
  {
    id: "facilities",
    phrases: ["smart board", "smart boards", "smart class", "computer lab", "air conditioned"],
    strong: ["facility", "facilities", "campus", "infrastructure", "lab", "laboratory", "library", "classroom", "robotics", "carpentry", "auditorium"],
    weak: ["building", "computer"],
    text: "Here’s what students use on campus:",
    list: [
      "Smart Boards in every classroom",
      "Library with more than 10,000 books",
      "Physics, chemistry, biology, robotics, computer and home-science labs",
      "Carpentry workshop",
      "Cricket, basketball, yoga and chess",
    ],
    links: [{ label: "Tour campus facilities", href: "/the-place/nps-campus-facilities" }],
    chips: [{ label: "Lunch", to: "lunch" }, { label: "Safety", to: "safety" }],
  },
  {
    id: "lunch",
    strong: ["lunch", "food", "meal", "canteen", "cafeteria", "vegetarian", "veg", "snack"],
    weak: ["water", "eat"],
    text: "The school provides a nutritious vegetarian meal, prepared in hygienic conditions, with clean drinking water. If your child has an allergy, please tell the office directly.",
    links: [{ label: "Campus facilities", href: "/the-place/nps-campus-facilities" }, call],
  },
  {
    id: "safety",
    phrases: ["is it safe", "medical support"],
    strong: ["safe", "safety", "security", "cctv", "medical", "nurse"],
    text: "The campus has been certified by safety personnel, and the school has CCTV and medical support.",
    links: [{ label: "About the school", href: "/the-place/introduction-of-nps" }],
    chips: [{ label: "Report a concern", to: "concern" }],
  },
  {
    id: "concern",
    phrases: ["not safe", "in danger", "got hurt", "is hurt", "is missing", "not reached home"],
    strong: ["emergency", "accident", "bully", "bullying", "bullied", "abuse", "abused", "ragging", "harassment", "injured", "complaint", "unsafe"],
    text: "Please speak to the school office by phone. I’m an automated assistant, and nobody is alerted by this chat. If a child is in immediate danger, call 112. Childline is available on 1098.",
    links: [call, { label: "Call 112", href: "tel:112" }, { label: "Call Childline 1098", href: "tel:1098" }],
  },
  {
    id: "transport",
    phrases: ["school bus", "bus route", "bus routes", "bus timing", "bus timings", "bus stop", "bus fee", "bus fees", "pick up", "drop off"],
    strong: ["bus", "transport", "transportation", "route", "pickup", "van"],
    weak: ["stop", "area", "near", "drop", "come"],
    text: `The school lists ${activeRoutes.length} bus routes across Hyderabad. Tell me your area and I’ll look for a stop. Pickup times and fares come from the office.`,
    links: [{ label: "See every route", href: "/routes" }],
    chips: [{ label: "Find my stop", to: "flow:stop" }],
  },
  {
    id: "results",
    phrases: ["pass percentage", "board results", "board exam", "icse results", "last year"],
    strong: ["result", "topper", "marks", "rank", "percentage", "score"],
    weak: ["board", "exam", "icse", "pass"],
    text: `Every ICSE batch in the school’s results archive has a 100% pass rate. The top scores for ${latestResults.yearLabel}:`,
    facts: latestResults.toppers.slice(0, 3).map((topper) => ({ label: topper.name, value: topper.detail ?? "" })),
    links: [{ label: "Open the results archive", href: "/the-people/students-at-nps" }],
    chips: [{ label: "High School", to: "high" }, { label: "ISC", to: "isc" }],
  },
  {
    id: "curriculum",
    phrases: ["which board", "what board", "medium of instruction", "english medium", "state board"],
    strong: ["curriculum", "syllabus", "icse", "cisce", "cbse", "affiliation", "affiliated", "medium", "board"],
    text: "Niraj is an English-medium school affiliated to CISCE, New Delhi. Students take ICSE in Class X and ISC in Class XII.",
    chips: [{ label: "ICSE results", to: "results" }, { label: "ISC subjects", to: "isc" }, { label: "All programmes", to: "programmes" }],
  },
  {
    id: "about",
    phrases: ["about the school", "about nps", "about niraj", "tell me about", "how old is the school", "when was the school", "why niraj", "why nps", "why choose"],
    strong: ["history", "established", "founded", "founder", "vision", "mission", "reputation"],
    weak: ["school", "niraj", "nps", "about", "started"],
    text: "Niraj Public School was established in 1986 in the heart of Hyderabad. It is an ICSE and ISC school run by the Niraj Educational Society. Dr. Mrs. B. Jyothi Reddy was its founder Principal.",
    links: [{ label: "Introduction of NPS", href: "/the-place/introduction-of-nps" }, { label: "Our vision", href: "/the-place/nps-vision" }],
    chips: [{ label: "School leadership", to: "leadership" }, { label: "Campus facilities", to: "facilities" }],
  },
  {
    id: "leadership",
    phrases: ["vice principal", "who runs", "head of school"],
    strong: ["principal", "director", "leadership", "management", "coordinator", "headmistress", "chairman", "teacher", "faculty", "staff"],
    weak: ["who", "head", "meet"],
    text: "These are the people who lead Niraj Public School. Mr. Jivitesh Reddy also writes the Principal’s Welcome.",
    facts: schoolLeadershipContent.leaders.map((leader) => ({ label: leader.name, value: leader.title })),
    links: [{ label: "Read their profiles", href: "/the-people/school-leadership" }, { label: "Principal’s Welcome", href: "/the-place/principals-welcome" }],
  },
  {
    id: "achievements",
    strong: ["achievement", "award", "achiever", "medal", "champion", "author", "prize"],
    text: "Niraj students have won national karate medals, published their own books and competed at national and international level.",
    links: [
      { label: "NPS Achievements", href: "/the-place/nps-achievements" },
      { label: "Young Achievers", href: "/the-place/young-achievers" },
      { label: "Young Authors", href: "/the-place/young-authors" },
    ],
  },
  {
    id: "portal",
    phrases: ["parent login", "parent portal", "log in", "sign in", "forgot password", "existing parent", "report card", "pay online", "pay fees", "pay fee"],
    strong: ["portal", "login", "password", "myclassboard", "homework", "attendance"],
    text: "Current parents can sign in through the school’s MyClassboard portal. If your login isn’t working, the office can help.",
    links: [{ label: "Open the parent portal", href: PORTAL_URL }, call],
    chips: [{ label: "Message the office", to: "flow:existing" }],
  },
  {
    id: "digital-library",
    phrases: ["digital library", "online library"],
    strong: ["ebook"],
    text: "The school’s Digital Library is online and opens in a new tab.",
    links: [{ label: "Open the Digital Library", href: "https://crewgame4.wixsite.com/digitallibrary" }],
  },
  {
    id: "careers",
    phrases: ["teaching job", "job opening", "job openings", "work at", "teacher vacancy", "teaching vacancy", "teacher job", "apply for job", "join as a teacher"],
    strong: ["job", "career", "hiring", "recruitment", "resume", "cv", "salary"],
    weak: ["vacancy", "teaching", "work"],
    text: "Niraj welcomes qualified teachers for Pre-Primary, Primary, High School and extra-curricular roles. The careers page lists subjects and requirements, and you can introduce yourself to the HR team there.",
    links: [{ label: "See teaching opportunities", href: "/careers" }, { label: "Email HR", href: "mailto:hrm@nirajpublicschool.com,career@nirajpublicschool.com" }],
  },
  {
    id: "hours",
    phrases: ["open now", "open today", "office hours", "working hours", "school timing", "school timings", "what time", "open on saturday", "open on sunday"],
    strong: ["timing", "hours", "open", "close", "closed", "saturday", "sunday"],
    weak: ["time", "today", "when", "office"],
    text: `The school is open ${hours}. Holidays can change this, so call before you travel. Class timings aren’t listed here; the office can confirm them.`,
    links: [call],
    chips: [{ label: "Where is the school?", to: "location" }],
  },
  {
    id: "location",
    phrases: ["where is", "how to reach", "school address", "where are you"],
    strong: ["address", "location", "located", "map", "direction", "ameerpet"],
    weak: ["where", "reach", "near"],
    text: `The school is at ${address}.`,
    links: [{ label: "Open in Google Maps", href: schoolContact.mapHref }],
    chips: [{ label: "Office hours", to: "hours" }, { label: "Find a bus stop", to: "flow:stop" }],
  },
  {
    id: "visit",
    phrases: ["visit the school", "school tour", "campus tour", "book a visit", "school visit", "come and see"],
    strong: ["visit", "tour", "appointment"],
    weak: ["see", "meet"],
    text: `To arrange a visit, please call the office first. It is open ${hours}.`,
    links: [call, { label: "Open in Google Maps", href: schoolContact.mapHref }],
    chips: [{ label: "Ask for a visit", to: "flow:enquiry" }, { label: "Look around online", to: "facilities" }],
  },
  {
    id: "contact",
    phrases: ["contact number", "phone number", "talk to", "speak to", "real person", "call you", "email address", "email id", "get in touch"],
    strong: ["contact", "phone", "email", "mail", "telephone", "mobile", "whatsapp", "human", "helpline"],
    weak: ["call", "number", "office", "person", "someone"],
    text: "Here’s how to reach the school office:",
    facts: [
      { label: "Phone", value: schoolContact.phone },
      { label: "Email", value: schoolContact.email },
      { label: "Hours", value: hours },
    ],
    links: [call, email],
    chips: [enquire, { label: "Where is the school?", to: "location" }],
  },
  {
    id: "gallery",
    strong: ["gallery", "photo", "picture", "image", "video", "instagram", "event"],
    text: "The gallery has photos from classes, celebrations, sports days and field trips.",
    links: [{ label: "Open the gallery", href: "/gallery" }, { label: "Follow on Instagram", href: "https://www.instagram.com/nirajpublicschool_/" }],
  },
  {
    id: "unpublished",
    phrases: ["academic calendar", "exam dates", "exam timetable", "class size", "student teacher ratio", "lost and found"],
    strong: ["uniform", "hostel", "boarding", "scholarship", "discount", "concession", "holiday", "vacation", "calendar", "timetable", "textbook", "daycare", "creche", "sibling"],
    text: "That isn’t published on this website, and I’d rather not guess. The office can give you the right answer.",
    links: [call, email],
    chips: [enquire],
  },
  {
    id: "assistant",
    phrases: ["who are you", "are you a bot", "are you real", "are you human", "what can you do", "your name"],
    strong: ["bot", "chatbot", "robot"],
    weak: ["help"],
    text: "I’m the Niraj Public School website assistant, an automated guide. I can answer questions about the school, look up bus stops and help you write to the office.",
    chips: [{ label: "Admissions", to: "admissions" }, { label: "Find my bus stop", to: "flow:stop" }, { label: "Contact the office", to: "contact" }],
  },
  {
    id: "thanks",
    phrases: ["thank you", "that is all", "thats all"],
    strong: ["thanks", "thank", "thankyou", "bye", "goodbye", "dhanyavad"],
    text: "You’re welcome. I’m here if anything else comes up.",
  },
];

/** Shown on the opening screen. `icon` is a key in components/chatbot/icons. */
export const homeTopics = [
  { icon: "form", label: "Admissions", to: "admissions" },
  { icon: "bus", label: "School bus", to: "flow:stop" },
  { icon: "book", label: "Programmes", to: "programmes" },
  { icon: "phone", label: "Contact", to: "contact" },
] as const;

/** Starter questions that fit the page being read. First match wins. */
export const pageSuggestions: { path: string; chips: ChatChip[] }[] = [
  { path: "/isc", chips: [{ label: "Which ISC subjects are offered?", to: "isc" }, { label: "How do I apply?", to: "admissions" }] },
  { path: "/routes", chips: [{ label: "Does the bus reach my area?", to: "flow:stop" }, { label: "Who do I call about transport?", to: "contact" }] },
  { path: "/careers", chips: [{ label: "Which teaching roles are there?", to: "careers" }, { label: "Where is the school?", to: "location" }] },
  { path: "/nps-programs/special-section", chips: [{ label: "How does admission work here?", to: "special" }, { label: "Arrange a conversation", to: "flow:enquiry" }] },
  { path: "/nps-programs/cca-department", chips: [{ label: "What sports are there?", to: "sports" }, { label: "Which activities can my child join?", to: "activities" }] },
  { path: "/nps-programs", chips: [{ label: "How do I apply?", to: "admissions" }, { label: "Which board is it?", to: "curriculum" }] },
  { path: "/the-people/students-at-nps", chips: [{ label: "What were the latest results?", to: "results" }, { label: "What comes after Class X?", to: "isc" }] },
  { path: "/the-people", chips: [{ label: "Who leads the school?", to: "leadership" }, { label: "Can I visit?", to: "visit" }] },
  { path: "/the-place", chips: [{ label: "What’s on campus?", to: "facilities" }, { label: "Can I visit?", to: "visit" }] },
  { path: "", chips: [{ label: "Which board is it?", to: "curriculum" }, { label: "Can I visit the school?", to: "visit" }] },
];

export const fallbackReply: ChatReply = {
  text: "I don’t have an answer to that. Try asking it another way, or put it to the school office.",
  links: [call],
  chips: [{ label: "Write to the office", to: "flow:enquiry" }, { label: "Admissions", to: "admissions" }, { label: "Programmes", to: "programmes" }],
};

/* ---------- Enquiries, asked one question at a time ---------- */

export interface EnquiryStep {
  key: "relation" | "name" | "student" | "stage" | "topic" | "message" | "phone" | "email";
  label: string;
  question: string;
  placeholder: string;
  options?: string[];
  optional?: boolean;
  inputType?: "text" | "tel" | "email";
  autoComplete?: string;
}

/** What the parent wants help with: the next question, then useful answers. */
interface EnquiryTopic {
  label: string;
  question: string;
  next: ChatChip[];
}

export interface EnquiryPath {
  steps: EnquiryStep[];
  topics: EnquiryTopic[];
  next: ChatChip[];
}

const nameStep: EnquiryStep = { key: "name", label: "Name", question: "What’s your name?", placeholder: "Your full name", autoComplete: "name" };
const phoneStep: EnquiryStep = { key: "phone", label: "Phone", question: "Which phone number should the office use?", placeholder: "10-digit mobile number", inputType: "tel", autoComplete: "tel" };
const emailStep: EnquiryStep = { key: "email", label: "Email", question: "And your email address?", placeholder: "you@example.com", inputType: "email", autoComplete: "email", optional: true };
const messageStep: EnquiryStep = { key: "message", label: "Message", question: "What would you like to ask the school?", placeholder: "Type your message" };
const classes = ["Pre-Primary", "Class I–V", "Class VI–VII", "Class VIII–X", "ISC XI–XII", "Special Section"];

const topicStep = (question: string, topics: EnquiryTopic[]): EnquiryStep => ({
  key: "topic", label: "About", question, placeholder: "Choose above, or type", options: topics.map((topic) => topic.label),
});

const newParentTopics: EnquiryTopic[] = [
  { label: "Admission process", question: "What would you like to know about admission?", next: [{ label: "How to apply", to: "admissions" }, { label: "Age criteria", to: "age" }] },
  { label: "Fees", question: "Is there anything particular you’d like to know about fees?", next: [{ label: "How to apply", to: "admissions" }] },
  { label: "School bus", question: "Which area would your child travel from?", next: [{ label: "Find a bus stop", to: "flow:stop" }] },
  { label: "Visiting the school", question: "Which day and time would suit you?", next: [{ label: "Where is the school?", to: "location" }, { label: "Office hours", to: "hours" }] },
  { label: "Learning support", question: "What support does your child need? Share only what you’re comfortable with.", next: [{ label: "Special Section", to: "special" }] },
  { label: "Something else", question: "What would you like to ask the school?", next: [] },
];

const existingParentTopics: EnquiryTopic[] = [
  { label: "Parent portal", question: "What happens when you try to use the portal? Please don’t share your password.", next: [{ label: "Open the portal", to: "portal" }] },
  { label: "School bus", question: "Which stop or route is this about, and what do you need?", next: [{ label: "Find a bus stop", to: "flow:stop" }] },
  { label: "Fees", question: "What’s your question about fees?", next: [{ label: "Parent portal", to: "portal" }] },
  { label: "Attendance or leave", question: "Which dates is this about, and what should the school know?", next: [{ label: "Parent portal", to: "portal" }] },
  { label: "Studies or exams", question: "Which subject or exam is this about?", next: [{ label: "Results", to: "results" }] },
  { label: "Certificates", question: "Which certificate do you need, and by when?", next: [{ label: "Office hours", to: "hours" }] },
  { label: "Something else", question: "What can the school help you with?", next: [] },
];

export const relationStep: EnquiryStep = {
  key: "relation", label: "From", question: "I’ll help you write to the school office. Which describes you?", placeholder: "Choose above, or type", options: ["New parent", "Existing parent", "Someone else"],
};

export const enquiryPaths: Record<string, EnquiryPath> = {
  "New parent": {
    steps: [
      { ...nameStep, question: "Welcome to Niraj. A few questions will help the office reply to you. What’s your name?" },
      { key: "stage", label: "Class", question: "Which class are you looking at for your child?", placeholder: "Choose above, or type a class", options: [...classes, "Not sure yet"] },
      topicStep("What would you like to know about?", newParentTopics),
      messageStep,
      phoneStep,
      emailStep,
    ],
    topics: newParentTopics,
    next: [{ label: "See programmes", to: "programmes" }, { label: "Tour the campus", to: "facilities" }],
  },
  "Existing parent": {
    steps: [
      { ...nameStep, question: "Good to have you here. A few questions will help the office find the right person. What’s your name?" },
      { key: "student", label: "Student", question: "What’s your child’s full name?", placeholder: "Student’s full name" },
      { key: "stage", label: "Class", question: "Which class and section are they in?", placeholder: "For example, 6D" },
      topicStep("What do you need help with?", existingParentTopics),
      messageStep,
      phoneStep,
      emailStep,
    ],
    topics: existingParentTopics,
    next: [{ label: "Contact the office", to: "contact" }],
  },
  "Someone else": {
    steps: [nameStep, messageStep, phoneStep, emailStep],
    topics: [],
    next: [{ label: "Contact the office", to: "contact" }, { label: "Teaching jobs", to: "careers" }],
  },
};

/** The two main doors on the opening screen. */
export const parentChoices = [
  { label: "New Parent", note: "Looking at Niraj for your child", to: "flow:new" },
  { label: "Existing Parent", note: "Your child already studies here", to: "flow:existing" },
] as const;
