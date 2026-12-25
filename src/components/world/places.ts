/** Everything the avatar can walk to. Buildings are a 7 x 6 metre footprint. */
export type PlaceId =
  | "home"
  | "gnani"
  | "100x"
  | "gsoc"
  | "conversa"
  | "justexecute"
  | "pagelead"
  | "clippy"
  | "vouch";
export type SpotId = "desk" | "shelf" | "mail" | "phone" | "bed" | "coffee" | "lamp" | "duck";
export type Target = PlaceId | SpotId;

export type Building = {
  id: Exclude<PlaceId, "home">;
  name: string;
  kind: "work" | "product";
  x: number;
  z: number;
  wall: string;
  trim: string;
};

export const FOOT = { w: 7, d: 6, h: 3.4 };
export const HOUSE = { w: 8, d: 7, h: 3 };
export const LAND = { x0: -8, x1: 47, z0: -8, z1: 25 };

export const buildings: Building[] = [
  { id: "gnani", name: "Gnani.ai", kind: "work", x: 14, z: -1, wall: "#f3e3d3", trim: "#ff6028" },
  { id: "100x", name: "100x", kind: "work", x: 24, z: -1, wall: "#cbc2f6", trim: "#4b3f94" },
  { id: "gsoc", name: "GSoC '25", kind: "work", x: 34, z: -1, wall: "#b7d6bc", trim: "#2d5a3d" },
  { id: "conversa", name: "Conversa", kind: "product", x: 0, z: 13, wall: "#ffd9a8", trim: "#b5400f" },
  { id: "justexecute", name: "JustExecute", kind: "product", x: 14, z: 13, wall: "#d5cdfa", trim: "#5a4bb0" },
  { id: "pagelead", name: "PageLead", kind: "product", x: 24, z: 13, wall: "#ffc4ad", trim: "#cb400e" },
  { id: "clippy", name: "Clippy", kind: "product", x: 42, z: -1, wall: "#abe1ee", trim: "#14627c" },
  { id: "vouch", name: "Vouch", kind: "product", x: 34, z: 13, wall: "#c5e0c9", trim: "#32975d" },
];

export const DESK_MIN = 70;
export const DESK_MAX = 120;
/** Above this height the avatar stands up to work. */
export const DESK_STAND = 95;

/** Turns "show me your projects" into somewhere to go. First match wins. */
const intents: [RegExp, Target | "map" | "resume" | "sit" | "stand" | "night"][] = [
  [/clippy|leet\s?code|you\s?tube|\byt\b|extension/, "clippy"],
  [/\bmap\b|overview|tour\b/, "map"],
  [/\bcall\b|phone|\bring\b|speak/, "phone"],
  [/\bstand(ing)?\b|raise.*desk/, "stand"],
  [/\bsit\b|\blower\b/, "sit"],
  [/r[eé]sum[eé]|\bcv\b/, "resume"],
  [/gnani|current(ly)? (job|work)|where do you work/, "gnani"],
  [/100\s?x|netsuite|automation/, "100x"],
  [/gsoc|summer of code|ihr|open source|internet health/, "gsoc"],
  [/conversa|hinglish/, "conversa"],
  [/just\s?execute|validat/, "justexecute"],
  [/page\s?lead|chatbot|leads?\b/, "pagelead"],
  [/vouch|review/, "vouch"],
  [/project|product|portfolio|laptop|computer|monitor|\bdesk\b|built|build|terminal/, "desk"],
  [/voice ai|experience|\bjobs?\b|work|career|intern/, "gnani"],
  [/skill|about|educat|college|bits|stud(y|ied)|who are you|stack|book/, "shelf"],
  [/voice agent/, "phone"],
  [/contact|e-?mail|hire|hiring|reach|\btalk\b|mail|interview/, "mail"],
  [/everything|around/, "map"],
  [/coffee|drink|chai|\btea\b/, "coffee"],
  [/sleep|nap|\bbed\b|\brest\b/, "bed"],
  [/night|dark|\bday\b|light mode/, "night"],
  [/lamp|light/, "lamp"],
  [/duck|debug/, "duck"],
  [/home|room|house|back/, "home"],
];

export function understand(text: string) {
  const t = text.toLowerCase();
  return intents.find(([pattern]) => pattern.test(t))?.[1];
}
