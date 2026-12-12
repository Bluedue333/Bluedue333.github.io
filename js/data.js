/* =========================================================
   SITE CONTENT — edit this file to make the site yours.
   Everything on the site (projects, news, about, links)
   comes from here. No coding needed beyond editing text.
   ========================================================= */

const SITE = {
  name: "YourName",                       // shown in the logo + titles
  handle: "@yourname",
  tagline: "Indie game developer & porter",
  intro: "I build original games and port classics to new platforms. Here you can grab my latest builds, follow development news, and talk with the community.",
  avatar: "",                             // e.g. "images/me.png" (leave empty for initials)
  location: "Earth",
  github: "https://github.com/yourname",
  email: "you@example.com",
  socials: [
    { label: "GitHub",  url: "https://github.com/yourname" },
    { label: "YouTube", url: "https://youtube.com/@yourname" },
    { label: "Discord", url: "https://discord.gg/yourinvite" },
    { label: "itch.io", url: "https://yourname.itch.io" }
  ],
  skills: ["C / C++", "C#", "Unity", "Godot", "SDL2", "OpenGL", "Reverse engineering", "Homebrew toolchains", "Pixel art"],

  /* Contact form: leave empty to open the visitor's email app.
     Or create a free form at https://formspree.io and paste the endpoint
     (looks like https://formspree.io/f/abcdwxyz) to receive messages directly. */
  formspreeEndpoint: "",

  /* Comments & discussions.
     By default comments are saved in the visitor's own browser (great for testing).
     To make comments PUBLIC for everyone, turn on Giscus (free, uses GitHub Discussions):
       1. Make your site repo public and enable Discussions in its settings
       2. Install the giscus app: https://github.com/apps/giscus
       3. Go to https://giscus.app, enter your repo, and copy repo/repoId/category/categoryId here
       4. Set enabled: true */
  giscus: {
    enabled: false,
    repo: "yourname/yourname.github.io",
    repoId: "",
    category: "General",
    categoryId: ""
  }
};

/* ---------------- PROJECTS ----------------
   type: "Game" or "Port"
   status: "Released", "In Development", "Beta", "Alpha", "On Hold"
   colors: two colors used for placeholder art until you add real images
   cover / screenshots[].src: put image paths here once you have them, e.g. "images/skybound/1.png"
   github: repo link  |  download: release/download link (usually .../releases/latest) */
const PROJECTS = [
  {
    id: "neon-drift",
    title: "Neon Drift",
    type: "Game",
    status: "In Development",
    version: "v0.4.2",
    platforms: ["Windows", "Linux"],
    engine: "Godot 4",
    tags: ["Racing", "Synthwave", "Arcade"],
    colors: ["#ff2bd6", "#2b6bff"],
    cover: "",
    short: "An arcade racer through endless neon cities with a reactive synthwave soundtrack.",
    description: "Neon Drift is a high-speed arcade racer where the track is generated from the music. Drift to build boost, chain near-misses for combos, and climb the online leaderboards. Currently in active development — new tracks and cars every update.",
    features: ["Music-reactive procedural tracks", "Drift + boost combo system", "Local split-screen", "Online leaderboards"],
    screenshots: [
      { src: "", caption: "Night city circuit" },
      { src: "", caption: "Boost combo in action" },
      { src: "", caption: "Garage & car customization" },
      { src: "", caption: "Split-screen mode" }
    ],
    github: "https://github.com/yourname/neon-drift",
    download: "https://github.com/yourname/neon-drift/releases/latest"
  },
  {
    id: "retro-quest-port",
    title: "Retro Quest — PS Vita Port",
    type: "Port",
    status: "Released",
    version: "v1.2.0",
    platforms: ["PS Vita"],
    engine: "C / SDL2",
    tags: ["Homebrew", "RPG", "Open source"],
    colors: ["#00e5a0", "#0b7cff"],
    cover: "",
    short: "A full port of an open-source RPG engine to PS Vita with touch controls and 60fps.",
    description: "This port brings an open-source RPG engine to the PS Vita. It includes native controller mapping, rear touchpad shortcuts, save-state support and performance work to hit a stable 60fps on original hardware.",
    features: ["Stable 60fps on hardware", "Front & rear touch support", "Save states", "Configurable controls"],
    screenshots: [
      { src: "", caption: "Title screen on Vita" },
      { src: "", caption: "Overworld" },
      { src: "", caption: "Battle system" }
    ],
    github: "https://github.com/yourname/retro-quest-vita",
    download: "https://github.com/yourname/retro-quest-vita/releases/latest"
  },
  {
    id: "dungeon-byte",
    title: "Dungeon Byte",
    type: "Game",
    status: "Beta",
    version: "v0.9.0-beta",
    platforms: ["Windows", "Web"],
    engine: "Unity",
    tags: ["Roguelike", "Pixel art"],
    colors: ["#ffb02b", "#ff3b3b"],
    cover: "",
    short: "A bite-sized pixel roguelike where every floor rewrites its own rules.",
    description: "Dungeon Byte is a fast roguelike: each floor rolls a random 'rule' (gravity flips, enemies explode, gold is cursed...). Runs last 15 minutes and no two are the same.",
    features: ["Rule-changing floors", "40+ items", "Daily seeded challenge", "Controller support"],
    screenshots: [
      { src: "", caption: "Floor 1" },
      { src: "", caption: "Boss fight" },
      { src: "", caption: "Item shop" }
    ],
    github: "https://github.com/yourname/dungeon-byte",
    download: "https://github.com/yourname/dungeon-byte/releases/latest"
  },
  {
    id: "classic-shooter-switch",
    title: "Classic Shooter — Switch Port",
    type: "Port",
    status: "Alpha",
    version: "v0.2.0",
    platforms: ["Nintendo Switch (homebrew)"],
    engine: "C++ / libnx",
    tags: ["Homebrew", "FPS", "Source port"],
    colors: ["#9b5cff", "#ff2b6b"],
    cover: "",
    short: "Work-in-progress source port of a classic open-source shooter to Switch homebrew.",
    description: "An early port of an open-source FPS engine to Switch homebrew. Handheld and docked modes work, gyro aiming is in progress. Requires your own legally owned game data.",
    features: ["Docked & handheld", "Gyro aiming (WIP)", "Joy-Con & Pro Controller", "Mod support"],
    screenshots: [
      { src: "", caption: "Docked mode" },
      { src: "", caption: "Handheld HUD" }
    ],
    github: "https://github.com/yourname/classic-shooter-nx",
    download: "https://github.com/yourname/classic-shooter-nx/releases/latest"
  }
];

/* ---------------- NEWS ----------------
   date: YYYY-MM-DD   |   project: optional project id to link to
   body: paragraphs separated by a blank line */
const NEWS = [
  {
    id: "neon-drift-042",
    title: "Neon Drift v0.4.2 is out — new night circuit!",
    date: "2026-12-08",
    tag: "Update",
    project: "neon-drift",
    summary: "A brand new circuit, smoother drifting and a pile of bug fixes.",
    body: "Version 0.4.2 adds the Night City circuit, reworked drift physics that feel a lot more forgiving on controller, and fixes for the leaderboard upload bug.\n\nGrab it from the Downloads button on the project page and let me know what you think in the comments!"
  },
  {
    id: "vita-port-120",
    title: "Retro Quest Vita port hits 1.2",
    date: "2026-11-21",
    tag: "Release",
    project: "retro-quest-port",
    summary: "Save states, rear-touch shortcuts and a stable 60fps.",
    body: "The Vita port is now at 1.2.0. Biggest change is save states, mapped to the rear touchpad.\n\nThanks to everyone who reported bugs in the discussions!"
  },
  {
    id: "switch-port-announce",
    title: "Announcing: Classic Shooter for Switch homebrew",
    date: "2026-10-30",
    tag: "Announcement",
    project: "classic-shooter-switch",
    summary: "My next port is underway — early alpha builds are already on GitHub.",
    body: "I've started porting a classic open-source shooter engine to Switch homebrew. It boots, it runs, and it's surprisingly playable already.\n\nExpect rough edges. Follow along here and on GitHub."
  }
];

/* Starter discussion threads (visitors can create more). */
const DISCUSSIONS = [
  { id: "welcome", title: "👋 Welcome — introduce yourself!", category: "General", author: "YourName", date: "2026-10-01",
    body: "Say hi, tell everyone what you're playing, and what you'd like to see ported next." },
  { id: "port-requests", title: "What should I port next?", category: "Ideas", author: "YourName", date: "2026-10-15",
    body: "Drop your port requests here. Open-source engines only, please!" },
  { id: "bug-reports", title: "Bug reports & help", category: "Support", author: "YourName", date: "2026-10-20",
    body: "Having trouble with a build? Post your platform, version and what happened." }
];
