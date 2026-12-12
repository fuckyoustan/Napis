// Profile + repository data for Muhammad Navis Ihsan's portfolio.
// All repo data is fetched live from github.com/fuckyoustan via the GitHub plugin
// (snapshot taken 2026-12-12). Descriptions are the user's own, used verbatim (R-38).

export interface Repo {
  name: string;
  description: string;
  html_url: string;
  language: string; // primary language, or "Other" if none detected
  stars: number;
  forks: number;
  topics: string[];
  updated_at: string; // ISO
  homepage: string | null;
}

export const profile = {
  name: "Muhammad Navis Ihsan",
  monogram: "V",
  email: "muhnavis17@gmail.com",
  birthPlace: "Jakarta",
  birthDate: "07 Dec 2001",
  education: "S1, Nahdlatul Ulama University, Jepara",
  location: "Jepara, Indonesia",
  timezone: "UTC+7",
  eyebrow: "Self-Taught Programmer",
  heroTitle:
    "Building Android performance modules, and learning eight languages along the way.",
  heroDesc:
    "I'm Muhammad Navis Ihsan, based in Jepara, Indonesia. I build Android system modules for thermal, network, and rendering tweaks, and I'm actively learning shell, HTML, Java, CSS, Python, Kotlin, Go, and Astro.",
  // Photo served from /profile.jpg (binary decoded from profile.jpg.b64 at build).
  photoUrl: "/profile.jpg",
  socials: [
    { label: "Instagram", url: "https://www.instagram.com/napiies_", handle: "@napiies_" },
    { label: "WhatsApp", url: "https://wa.me/+6288216733546", handle: "+62 882-1673-3546" },
    { label: "Telegram", url: "https://t.me/fuckyoustan", handle: "@fuckyoustan" },
    { label: "GitHub", url: "https://github.com/fuckyoustan", handle: "fuckyoustan" },
  ],
  languages: ["Shell", "HTML", "Java", "CSS", "Python", "Kotlin", "Go", "Astro"],
};

// 8 repos from github.com/fuckyoustan (user-selected, excluding the GitHub Pages
// and profile-README meta repos). Ordered by stars desc.
export const repos: Repo[] = [
  {
    name: "PingPimp",
    description: "Stop blaming lag. It's time to take absolute control of your connection.",
    html_url: "https://github.com/fuckyoustan/PingPimp",
    language: "Kotlin",
    stars: 34,
    forks: 7,
    topics: ["apatch-module", "app", "kernelsu-module", "ksu-module", "magisk-modules", "network", "network-tweak", "tweaks", "universal-module"],
    updated_at: "2026-12-08T07:57:23Z",
    homepage: null,
  },
  {
    name: "Licking-Thermal",
    description: "Annihilate everything that smells like heat management.",
    html_url: "https://github.com/fuckyoustan/Licking-Thermal",
    language: "JavaScript",
    stars: 23,
    forks: 3,
    topics: ["apatch-module", "automatic", "ksu-module", "magisk-module", "thermal", "thermal-mod", "thermal-module", "webui"],
    updated_at: "2026-12-07T22:29:43Z",
    homepage: null,
  },
  {
    name: "Ultimate-Rendering-Optimization",
    description: "It's built to kick performance bottlenecks right in the face.",
    html_url: "https://github.com/fuckyoustan/Ultimate-Rendering-Optimization",
    language: "Shell",
    stars: 10,
    forks: 1,
    topics: ["magisk-module", "optimization", "rendering", "tweaks"],
    updated_at: "2026-12-03T01:26:32Z",
    homepage: null,
  },
  {
    name: "Force-DeepSleep",
    description: "Make Your Droid Nap Like a Champ.",
    html_url: "https://github.com/fuckyoustan/Force-DeepSleep",
    language: "Shell",
    stars: 2,
    forks: 0,
    topics: [],
    updated_at: "2026-10-30T09:12:33Z",
    homepage: null,
  },
  {
    name: "Ultimate-Thermal-Destroyer",
    description: "No mercy for thermals. Just raw performance.",
    html_url: "https://github.com/fuckyoustan/Ultimate-Thermal-Destroyer",
    language: "HTML",
    stars: 1,
    forks: 0,
    topics: [],
    updated_at: "2026-12-06T22:28:41Z",
    homepage: null,
  },
  {
    name: "Serenity-Astro-Portfolio",
    description: "An Astro portfolio template.",
    html_url: "https://github.com/fuckyoustan/Serenity-Astro-Portfolio",
    language: "MDX",
    stars: 0,
    forks: 0,
    topics: [],
    updated_at: "2026-12-11T10:46:31Z",
    homepage: null,
  },
  {
    name: "Ultimate-Low-Memory-Killer-Engine",
    description: "A lightweight userspace low-memory killer daemon for Android, written in pure C.",
    html_url: "https://github.com/fuckyoustan/Ultimate-Low-Memory-Killer-Engine",
    language: "C",
    stars: 0,
    forks: 0,
    topics: [],
    updated_at: "2026-12-12T00:00:00Z",
    homepage: null,
  },
  {
    name: "Acceleration-N-Utility",
    description: "Because smooth is never enough.",
    html_url: "https://github.com/fuckyoustan/Acceleration-N-Utility",
    language: "Shell",
    stars: 2,
    forks: 0,
    topics: [],
    updated_at: "2026-04-18T07:09:13Z",
    homepage: null,
  },
];

// Filter chips derived from the set of languages present across repos.
export const languageFilters: string[] = ["All", ...Array.from(new Set(repos.map((r) => r.language)))];
