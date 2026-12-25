/** Everything the avatar can walk to. Buildings are a 7 x 6 metre footprint. */
export type PlaceId =
  "home" | "gnani" | "100x" | "gsoc" | "conversa" | "justexecute" | "pagelead" | "clippy" | "vouch";
export type SpotId = "desk" | "shelf" | "mail" | "phone" | "bed" | "coffee" | "lamp" | "duck";
export type Target = PlaceId | SpotId;

export type Building = {
  id: Exclude<PlaceId, "home">;
  name: string;
  theme: string;
  description: string;
  kind: "work" | "product";
  x: number;
  z: number;
  wall: string;
  trim: string;
};

export const HQ = "Ronit’s HQ";
export const FOOT = { w: 7, d: 6, h: 3.4 };
export const HOUSE = { w: 8, d: 7, h: 3 };
export const LAND = { x0: -8, x1: 47, z0: -8, z1: 25 };

/** In tour order. The first four line the street outside the front door. */
export const buildings: Building[] = [
  {
    id: "gsoc",
    theme: "Network observatory",
    description:
      "Explore internet infrastructure by expanding connected nodes, just like the graph feature I built for IYP Browser.",
    name: "GSoC '25",
    kind: "work",
    x: 14,
    z: -1,
    wall: "#b7d6bc",
    trim: "#2d5a3d",
  },
  {
    id: "gnani",
    theme: "Voice AI studio",
    description:
      "Debug a customer call and see how I handle voicemail, busy callers and repeated prompts in production.",
    name: "Gnani.ai",
    kind: "work",
    x: 24,
    z: -1,
    wall: "#f3e3d3",
    trim: "#ff6028",
  },
  {
    id: "conversa",
    theme: "Hinglish call lab",
    description: "Test a prompt change against simulated calls. A higher pass rate can hide a new failure.",
    name: "Conversa",
    kind: "product",
    x: 34,
    z: -1,
    wall: "#ffd9a8",
    trim: "#b5400f",
  },
  {
    id: "100x",
    theme: "Automation factory",
    description:
      "Follow a purchase order through a NetSuite workflow, then compare manual testing with an AI agent.",
    name: "100x.bot",
    kind: "work",
    x: 42,
    z: -1,
    wall: "#cbc2f6",
    trim: "#4b3f94",
  },
  {
    id: "clippy",
    theme: "Coding study hall",
    description: "Try a LeetCode or YouTube example and ask for hints one step at a time.",
    name: "Clippy",
    kind: "product",
    x: 0,
    z: 13,
    wall: "#abe1ee",
    trim: "#14627c",
  },
  {
    id: "justexecute",
    theme: "Startup launchpad",
    description: "Pick a startup idea and follow the five stages from market research to a 90-day launch plan.",
    name: "JustExecute",
    kind: "product",
    x: 14,
    z: 13,
    wall: "#d5cdfa",
    trim: "#5a4bb0",
  },
  {
    id: "pagelead",
    theme: "Chat storefront",
    description: "Ask a website chatbot a question and see how a conversation turns into a sales lead.",
    name: "PageLead",
    kind: "product",
    x: 24,
    z: 13,
    wall: "#ffc4ad",
    trim: "#cb400e",
  },
  {
    id: "vouch",
    theme: "Review bureau",
    description: "Change six ratings to explore how written feedback can become a portable performance record.",
    name: "Vouch",
    kind: "product",
    x: 34,
    z: 13,
    wall: "#c5e0c9",
    trim: "#32975d",
  },
];

export const DESK_MIN = 70;
export const DESK_MAX = 120;
/** Above this height the avatar stands up to work. */
export const DESK_STAND = 95;

/** Turns "show me your projects" into somewhere to go. First match wins. */
export type Destination = Target | "map" | "resume" | "sit" | "stand" | "night" | "outside";
const intents: [RegExp, Destination][] = [
  [/clippy|leet\s?code|you\s?tube|\byt\b|extension/, "clippy"],
  [/\bmap\b|overview|tour\b/, "map"],
  [/outside|street|leave (the )?room/, "outside"],
  [/\bstand(ing)?\b|raise.*desk/, "stand"],
  [/\bsit\b|\blower\b/, "sit"],
  [/r[eé]sum[eé]|\bcv\b/, "resume"],
  [/gnani|current(ly)? (job|work)|where do you work/, "gnani"],
  [/100\s?x|netsuite|automation|\byc\b|y combinator/, "100x"],
  [/gsoc|summer of code|ihr|open source|internet health/, "gsoc"],
  [/conversa|hinglish/, "conversa"],
  [/just\s?execute|validat/, "justexecute"],
  [/page\s?lead|chatbot|leads?\b/, "pagelead"],
  [/vouch|review/, "vouch"],
  [/\bcall\b|phone|\bring\b|speak/, "phone"],
  [/project|product|portfolio|laptop|computer|monitor|\bdesk\b|built|build|terminal/, "desk"],
  [/voice ai|experience|\bjobs?\b|work|career|intern/, "gnani"],
  [/skill|about|introduce|educat|college|bits|stud(y|ied)|who are you|stack|book/, "shelf"],
  [/voice agent/, "phone"],
  [/contact|linkedin|e-?mail|hire|hiring|reach|\btalk\b|mail|interview/, "mail"],
  [/everything|around/, "map"],
  [/coffee|drink|chai|\btea\b/, "coffee"],
  [/sleep|nap|\bbed\b|\brest\b/, "bed"],
  [/night|dark|\bday\b|light mode/, "night"],
  [/lamp|light/, "lamp"],
  [/duck|debug/, "duck"],
  [/home|room|house|\bhq\b|\bback\b|follow/, "home"],
];

export function understand(text: string) {
  const t = text.trim().toLowerCase().replace(/\s+/g, " ");
  const building = buildings.find((b) =>
    t.includes(b.name.toLowerCase()) || t.includes(b.theme.toLowerCase())
  );
  if (building) return building.id;
  const match = intents.find(([pattern]) => pattern.test(t));
  if (match) return match[1];
  if (t.length >= 3) return buildings.find((b) => b.name.toLowerCase().startsWith(t))?.id;
}
