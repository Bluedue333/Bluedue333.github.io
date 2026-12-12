/* =========================================================
   SITE CONTENT — managed by the site editor (admin.html).
   You can still edit this file by hand: keep the "quotes",
   commas and brackets exactly as they are.
   ========================================================= */

const SITE = {
  "name": "BigCP",
  "handle": "@Bluedue333",
  "tagline": "Solo game porter & developer",
  "intro": "I'm a solo developer working on game ports and my own projects. Right now I'm focused on an ambitious one: getting Grand Theft Auto V running natively on the Wii U. Follow the progress here, grab builds when they're ready, and join the discussion.",
  "about": "I got into porting because I love seeing games run on hardware nobody expected them to. I work solo and use AI-assisted (\"vibe\") coding to help me move faster and learn as I go.\n\nEverything I make is shared on GitHub, and I post progress updates in the news section here. If you want to help out, test builds, or just follow along, the discussions are open to everyone.",
  "avatar": "",
  "location": "",
  "github": "https://github.com/Bluedue333",
  "email": "",
  "socials": [
    {
      "label": "GitHub",
      "url": "https://github.com/Bluedue333"
    }
  ],
  "skills": [
    "Game porting",
    "Wii U homebrew",
    "AI-assisted coding",
    "Git & GitHub",
    "HTML / CSS / JavaScript"
  ],
  "formspreeEndpoint": "",
  "giscus": {
    "enabled": true,
    "repo": "Bluedue333/Bluedue333.github.io",
    "repoId": "R_kgDOWQ0y9w",
    "category": "Announcements",
    "categoryId": "DIC_kwDOWQ0y984DNTNy"
  }
};

const PROJECTS = [
  {
    "id": "gta-v-wii-u",
    "title": "GTA V — Wii U Port",
    "type": "Port",
    "status": "In Development",
    "version": "Early development",
    "platforms": [
      "Wii U"
    ],
    "engine": "Native Wii U homebrew",
    "tags": [
      "Homebrew",
      "Wii U",
      "Solo project"
    ],
    "colors": [
      "#2bd96b",
      "#0b6cff"
    ],
    "cover": "",
    "short": "A solo project to get Grand Theft Auto V running natively on the Wii U.",
    "description": "This is a solo porting project with one goal: run Grand Theft Auto V natively on Nintendo's Wii U. I'm building it with help from AI-assisted (\"vibe\") coding and documenting everything on GitHub as I go.\n\nThe project just started, so there are no builds yet. Follow the news page for progress updates, and feel free to share ideas or offer help in the comments.\n\nThis is an unofficial fan project, not affiliated with or endorsed by Rockstar Games, Take-Two Interactive, or Nintendo. No game files will be distributed; you'll need your own legally owned copy.",
    "features": [
      "Native Wii U target (no streaming)",
      "Open development on GitHub",
      "Progress updates on this site"
    ],
    "screenshots": [
      {
        "src": "",
        "caption": "Screenshots coming soon"
      }
    ],
    "github": "https://github.com/Bluedue333/GTA-Wii-U-Porting-Project",
    "download": ""
  }
];

const NEWS = [
  {
    "id": "gta-wiiu-kickoff",
    "title": "Starting the GTA V Wii U port",
    "date": "2026-12-12",
    "tag": "Announcement",
    "project": "gta-v-wii-u",
    "summary": "My first big project is officially underway. Here's the plan.",
    "body": "I've started a solo project to get Grand Theft Auto V running natively on the Wii U. It's a huge challenge and it's going to take time, but that's half the fun.\n\nThe GitHub repo is up and I'll be posting progress here as things come together. If you have Wii U homebrew experience or ideas, drop a comment!"
  },
  {
    "id": "site-launch",
    "title": "Welcome to my new site",
    "date": "2026-12-12",
    "tag": "Site",
    "project": "",
    "summary": "A home for my games, ports, devlog and community.",
    "body": "This site is where I'll share everything I'm working on: projects, downloads, news and screenshots.\n\nEvery project and post has comments, and there's a discussions section for ideas, port requests and bug reports. Say hi!"
  }
];

const DISCUSSIONS = [
  {
    "id": "welcome",
    "title": "👋 Welcome — introduce yourself!",
    "category": "General",
    "author": "Bluedue333",
    "date": "2026-12-12",
    "body": "Say hi, tell everyone what you're playing, and what you'd like to see ported next."
  },
  {
    "id": "port-requests",
    "title": "What should I port next?",
    "category": "Ideas",
    "author": "Bluedue333",
    "date": "2026-12-12",
    "body": "Drop your port requests here. What game and what console?"
  },
  {
    "id": "wiiu-help",
    "title": "Wii U homebrew help & ideas for the GTA V port",
    "category": "GTA V — Wii U Port",
    "author": "Bluedue333",
    "date": "2026-12-12",
    "body": "Know your way around Wii U homebrew, or have ideas for how to approach this port? Share them here."
  }
];
