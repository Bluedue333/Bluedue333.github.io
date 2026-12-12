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
    "id": "iron-requiem-pc-wii-u-new-3ds-xl",
    "title": "Iron Requiem - PC-Wii U - NEW 3DS XL",
    "type": "Game",
    "status": "In Development",
    "version": "v0.3",
    "platforms": [
      "PC",
      "Wii U",
      "NEW 3DS XL"
    ],
    "engine": "Claude",
    "tags": [],
    "colors": [
      "#f33312",
      "#d57f07"
    ],
    "cover": "images/iron-requiem-pc-wii-u-new-3ds-xl/screenshot-2026-12-12-080013-t6gi8.webp",
    "short": "DOOM Inspired Shooter",
    "description": "",
    "features": [],
    "screenshots": [
      {
        "src": "images/iron-requiem-pc-wii-u-new-3ds-xl/screenshot-2026-12-12-080051-yktzr.webp",
        "caption": "Screenshot 2026 12 12 080051"
      },
      {
        "src": "images/iron-requiem-pc-wii-u-new-3ds-xl/screenshot-2026-12-12-080137-fv518.webp",
        "caption": "Screenshot 2026 12 12 080137"
      }
    ],
    "github": "https://github.com/Bluedue333",
    "download": ""
  },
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
    "cover": "images/gta-v-wii-u/shot-15-201s-sryuo.webp",
    "short": "A solo project to get Grand Theft Auto V running natively on the Wii U.",
    "description": "This is a solo porting project with one goal: run Grand Theft Auto V natively on Nintendo's Wii U. I'm building it with help from AI-assisted (\"vibe\") coding and documenting everything on GitHub as I go.\n\nThe project just started, so there are no builds yet. Follow the news page for progress updates, and feel free to share ideas or offer help in the comments.\n\nThis is an unofficial fan project, not affiliated with or endorsed by Rockstar Games, Take-Two Interactive, or Nintendo. No game files will be distributed; you'll need your own legally owned copy.",
    "features": [
      "Native Wii U target (no streaming)",
      "Open development on GitHub",
      "Progress updates on this site"
    ],
    "screenshots": [
      {
        "src": "images/gta-v-wii-u/shot-15-201s-2naci.webp",
        "caption": "shot 15 201s"
      }
    ],
    "github": "https://github.com/Bluedue333/GTA-Wii-U-Porting-Project",
    "download": ""
  }
];

const NEWS = [
  {
    "id": "gtav-port-update",
    "title": "GTAV port update",
    "date": "2026-12-12",
    "tag": "Update",
    "project": "gta-v-wii-u",
    "summary": "Quick update",
    "body": "GTA V has been a game on  just about everything imaginable official or not. and one of the only platforms that hasn't got gta 5 in any official or unofficial way is the wii u. and I love the wii u. so with help of claude and myself I guess. I am working on getting gta 5 natively onto the wii u console. \n\nnow despite me being at this for a few days now, progress has been very slow. i have no release date or even if this port is going to be possible. something that i am still worrying about is the cpu. The cpu is much weaker than the ps3 and the xbox 360. which means massive sacrifices will most likely have to be made for the game to even get close to 30 fps. unfortunate but my job right now is to just get the game onto the console and working,\n\nnow as you can seee by the banner we havent gotten very far at all, however I do believe that this is possible with some time."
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
