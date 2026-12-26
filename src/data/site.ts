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
  education: "Bachelor's in Islamic Religious Education, Nahdlatul Ulama University, Jepara",
  location: "Jepara, Indonesia",
  timezone: "UTC+7",
  eyebrow: "Self-Taught Programmer",
  heroTitle: "Mobile developer focused on Android.",
  heroDesc:
    "Based in Jepara. Currently learning Shell, HTML, Java, CSS, Python, Kotlin, Go, and Astro.",
  // Transparent cutout of the supplied portrait, background removed.
  photoUrl: "/profile-cutout.webp",
  socials: [
    { label: "Instagram", url: "https://www.instagram.com/napiies_", handle: "@napiies_" },
    { label: "WhatsApp", url: "https://wa.me/+6288216733546", handle: "+62 882-1673-3546" },
    { label: "Telegram", url: "https://t.me/fuckyoustan", handle: "@fuckyoustan" },
    { label: "GitHub", url: "https://github.com/fuckyoustan", handle: "fuckyoustan" },
  ],
  languages: ["Shell", "HTML", "Java", "CSS", "Python", "Kotlin", "Go", "Astro"],
};

// The first project is featured. Each project's position determines its cover art.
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
    homepage: "https://fuckyoustan.github.io/PingPimp",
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
  {
    name: "SoNara",
    description: "A YouTube and YouTube Music client for Android with ad-free playback, Google sign-in, and a floating player.",
    html_url: "https://github.com/fuckyoustan/SoNara",
    language: "Kotlin",
    stars: 0,
    forks: 0,
    topics: [],
    updated_at: "2026-12-22T21:40:43Z",
    homepage: "https://appsonara.vercel.app/",
  },
];

// Filter chips derived from the set of languages present across repos.
export const languageFilters: string[] = ["All", ...Array.from(new Set(repos.map((r) => r.language)))];
