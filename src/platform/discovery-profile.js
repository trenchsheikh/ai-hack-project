export const steps = [
  [
    "name",
    "What’s your name?",
    "Use the name you’d put on a hackathon application.",
    "Full name",
  ],
  [
    "goal",
    "What should we show you first?",
    "You can still explore all three.",
    ["Hackathons", "Jobs", "Funding"],
  ],
  [
    "location",
    "Where are you based?",
    "We’ll prioritise opportunities nearby.",
    "City, country",
  ],
  [
    "format",
    "How do you like to take part?",
    "This helps us match events and jobs.",
    ["In person", "Remote", "Either"],
  ],
  [
    "stage",
    "Where are you in your journey?",
    "Choose the closest fit.",
    [
      "Student",
      "Early career",
      "Professional",
      "Founder",
      "Independent builder",
      "Researcher",
    ],
  ],
  [
    "skills",
    "What do you bring to a team?",
    "Pick all that apply.",
    [
      "Engineering",
      "Python",
      "JavaScript",
      "Design",
      "Product",
      "Data",
      "Research",
      "Marketing",
      "Operations",
      "Pitching",
    ],
  ],
  [
    "interests",
    "What are you curious about?",
    "Choose one or more topics for your recommendations.",
    [
      "AI agents",
      "Machine learning",
      "Robotics",
      "Web3",
      "Climate",
      "Health",
      "Education",
      "Fintech",
      "Cybersecurity",
      "Developer tools",
      "Creative AI",
      "Infrastructure",
    ],
  ],
  [
    "team",
    "How will you join a hackathon?",
    "You can change this later.",
    ["Solo", "Looking for teammates", "Already have a team", "Undecided"],
  ],
  [
    "bio",
    "What have you worked on?",
    "Optional · A short introduction for future applications.",
    "I built…",
  ],
  [
    "portfolio",
    "Where can people see your work?",
    "Optional · Add a GitHub, LinkedIn or portfolio link.",
    "https://",
  ],
];
export const multi = (k) => k === "skills" || k === "interests";
export const category = {
  Hackathons: "event",
  Jobs: "opportunity",
  Funding: "funding",
};
export function valid(step, value) {
  const [key, , , options] = step;
  if (Array.isArray(options))
    return multi(key)
      ? Array.isArray(value) &&
          value.length > 0 &&
          value.length <= options.length &&
          value.every((x) => options.includes(x))
      : options.includes(value);
  if (
    typeof value !== "string" ||
    value.length > (key === "bio" ? 500 : key === "portfolio" ? 300 : 90)
  )
    return false;
  if (key === "portfolio") {
    if (!value) return true;
    try {
      const url = new URL(value);
      return (
        url.protocol === "https:" &&
        !url.username &&
        !url.password &&
        url.hostname.includes(".")
      );
    } catch {
      return false;
    }
  }
  return key === "bio" || !!value.trim();
}
const aliases = {
  "AI agents": ["agent", "agents", "agentic", "llm"],
  "Machine learning": ["ml", "deep learning"],
  Web3: ["blockchain", "crypto", "solana", "ethereum"],
  Climate: ["sustainability", "energy"],
  Health: ["healthcare", "healthtech"],
  Education: ["edtech"],
  Fintech: ["finance"],
  Cybersecurity: ["security"],
  "Developer tools": ["devtools", "sdk", "api"],
  "Creative AI": ["generative", "art", "media"],
  Engineering: ["engineer", "developer", "software"],
  JavaScript: ["typescript", "react"],
  Design: ["designer", "ux", "ui"],
  Student: ["internship", "intern", "university"],
  "Early career": ["graduate", "junior", "entry level"],
  Founder: ["startup", "startups", "accelerator", "seed"],
  Researcher: ["research", "academic"],
  Remote: ["online", "virtual"],
  "In person": ["onsite", "on site"],
};
const clean = (s) =>
  " " +
  String(s)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim() +
  " ";
export function rank(items, p) {
  if (!p) return items;
  const city = p.location.split(",")[0].trim();
  function score(x) {
    const body = clean(
      [
        x.title,
        x.summary,
        x.location,
        x.region,
        ...(x.tags instanceof Array ? x.tags : []),
        ...Object.values(x.attributes || {}).filter(
          (v) => typeof v === "string" || Array.isArray(v),
        ),
      ].join(" "),
    );
    const hit = (term) =>
      [term, ...(aliases[term] || [])].some((v) => body.includes(clean(v)));
    return (
      p.interests.filter(hit).length * 4 +
      p.skills.filter(hit).length * 2 +
      Number(hit(p.stage)) * 2 +
      Number(p.format !== "Either" && hit(p.format)) * 2 +
      Number(!!city && hit(city)) * 3 +
      Number(p.goal === "Hackathons" && hit("hackathon"))
    );
  }
  return items
    .map((item) => ({ item, score: score(item) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);
}
