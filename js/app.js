/* Site engine — you normally don't need to edit this file. Edit js/data.js instead. */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $("#app");

  /* ---------- helpers ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDate = (d) => new Date(d + (String(d).length === 10 ? "T12:00:00" : "")).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  const ago = (ts) => {
    const s = Math.floor((Date.now() - ts) / 1000);
    if (s < 60) return "just now";
    const units = [["y", 31536000], ["mo", 2592000], ["d", 86400], ["h", 3600], ["m", 60]];
    for (const [u, n] of units) if (s >= n) return Math.floor(s / n) + u + " ago";
  };
  const hash = (str) => { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  const colorFor = (name) => `hsl(${hash(name) % 360} 65% 45%)`;
  const initials = (n) => String(n).trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "?";
  const paras = (t) => String(t).split(/\n\s*\n/).map((p) => `<p>${esc(p)}</p>`).join("");
  const projectById = (id) => PROJECTS.find((p) => p.id === id);
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const PREVIEW = new URLSearchParams(location.search).has("preview");   // live preview inside the site editor
  let PREVIEW_IMGS = {};
  const img = (src) => PREVIEW_IMGS[src] || src;
  const myId = store.get("me:id", null) || (() => { const id = uid(); store.set("me:id", id); return id; })();

  function toast(msg) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* Generated placeholder art, used until you add real images. */
  function art(colors = ["#8b5cff", "#00e5a0"], label = "", seed = 0) {
    const [a, b] = colors, r = (n) => (hash(label + seed + n) % 1000) / 1000;
    let shapes = "";
    for (let i = 0; i < 7; i++) {
      const x = r(i) * 800, h = 60 + r(i + 9) * 160, w = 40 + r(i + 20) * 90;
      shapes += `<rect x="${x.toFixed(0)}" y="${(330 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#000" opacity="${(0.25 + r(i + 3) * 0.35).toFixed(2)}"/>`;
    }
    let grid = "";
    for (let i = -8; i <= 8; i++) grid += `<line x1="${400 + i * 20}" y1="330" x2="${400 + i * 140}" y2="500" />`;
    for (let j = 0; j < 6; j++) { const y = 330 + Math.pow(j / 5, 1.8) * 170; grid += `<line x1="0" y1="${y.toFixed(0)}" x2="800" y2="${y.toFixed(0)}" />`; }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
      <radialGradient id="s" cx=".5" cy=".62" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="${a}" stop-opacity=".6"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient></defs>
      <rect width="800" height="500" fill="#0a0a14"/><rect width="800" height="330" fill="url(#g)" opacity=".55"/>
      <circle cx="${300 + r(50) * 200}" cy="250" r="${90 + r(51) * 50}" fill="url(#s)"/>
      ${shapes}<rect y="330" width="800" height="170" fill="#07070d"/>
      <g stroke="${b}" stroke-opacity=".55" stroke-width="1.5">${grid}</g>
      <text x="32" y="470" font-family="Segoe UI,Arial" font-size="22" font-weight="700" fill="#fff" fill-opacity=".85">${esc(label)}</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  const coverOf = (p) => img(p.cover || (p.screenshots && p.screenshots[0] && p.screenshots[0].src)) || art(p.colors, p.title, "cover");
  const shotSrc = (p, s, i) => img(s.src) || art(p.colors, s.caption || p.title, i);
  const statusClass = (s) => /released/i.test(s) ? "released" : /hold/i.test(s) ? "hold" : "";

  const ICON = {
    github: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.2-3.1-.1-.4-.5-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.2.8.8 1.2 1.9 1.2 3.1 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z"/></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 21h16"/></svg>`
  };

  /* ---------- shared pieces ---------- */
  function projectCard(p) {
    const n = Comments.count("project:" + p.id);
    return `<a class="card fade-in" href="#/project/${p.id}">
      <img class="card-img" src="${coverOf(p)}" alt="${esc(p.title)} cover" loading="lazy">
      <div class="card-body">
        <div class="card-top"><span class="chip ${p.type === "Port" ? "port" : "game"}">${esc(p.type)}</span><span class="status ${statusClass(p.status)}">${esc(p.status)}</span></div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.short)}</p>
        <div class="card-foot"><span>${esc(p.platforms.join(" · "))}</span>${n === "" ? "" : `<span>💬 ${n}</span>`}</div>
      </div></a>`;
  }
  function newsItem(n) {
    const p = projectById(n.project);
    const img = p ? coverOf(p) : art(["#8b5cff", "#ff2bd6"], n.tag, n.id);
    return `<a class="news-item fade-in" href="#/news/${n.id}">
      <img src="${img}" alt="" loading="lazy">
      <div class="nb">
        <div class="meta"><span class="chip">${esc(n.tag)}</span><span>${fmtDate(n.date)}</span>${Comments.giscus() ? "" : `<span>💬 ${Comments.count("news:" + n.id)}</span>`}</div>
        <h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p>
      </div></a>`;
  }
  function gallery(p, limit) {
    const shots = p.screenshots.slice(0, limit || 99);
    return `<div class="gallery">${shots.map((s, i) =>
      `<button data-lb="${p.id}" data-i="${i}" aria-label="Open screenshot: ${esc(s.caption)}"><img src="${shotSrc(p, s, i)}" alt="${esc(s.caption)}" loading="lazy"><span class="cap">${esc(s.caption)}</span></button>`
    ).join("")}</div>`;
  }
  const downloadButtons = (p, sm) => `
    ${p.download
      ? `<a class="btn green ${sm ? "sm" : ""}" href="${esc(p.download)}" target="_blank" rel="noopener">${ICON.download} Download ${esc(p.version || "")}</a>`
      : `<span class="btn ${sm ? "sm" : ""}" style="opacity:.6;cursor:default" title="No release has been published yet">${ICON.download} No release yet</span>`}
    <a class="btn ${sm ? "sm" : ""}" href="${esc(p.github)}" target="_blank" rel="noopener">${ICON.github} View on GitHub</a>`;

  /* ---------- comments engine ----------
     Local mode: stored in this browser (localStorage).
     Giscus mode: public comments via GitHub Discussions (see data.js). */
  const Comments = {
    giscus: () => !PREVIEW && SITE.giscus && SITE.giscus.enabled && SITE.giscus.repoId && SITE.giscus.categoryId,
    key: (t) => "comments:" + t,
    all: (t) => store.get(Comments.key(t), []),
    save: (t, list) => store.set(Comments.key(t), list),
    count(t) {
      if (Comments.giscus()) return "";
      const list = Comments.all(t);
      return list.reduce((n, c) => n + 1 + (c.replies || []).length, 0);
    },
    render(thread, title = "Comments") {
      if (PREVIEW) return `<section class="comments"><h2>${esc(title)}</h2><p class="notice">Comments show up here on the live site.</p></section>`;
      if (Comments.giscus()) {
        return `<section class="comments"><h2>${esc(title)}</h2><div class="giscus-mount" data-term="${esc(thread)}"></div></section>`;
      }
      return `<section class="comments" data-thread="${esc(thread)}">
        <h2>${esc(title)} <span class="count">${Comments.count(thread)}</span></h2>
        <form class="form panel comment-form">
          <div class="form-row">
            <label>Name<input name="name" maxlength="40" required placeholder="Your name" value="${esc(store.get("me:name", ""))}"></label>
            <label>Website / GitHub (optional)<input name="link" maxlength="120" placeholder="https://..."></label>
          </div>
          <label>Comment<textarea name="text" maxlength="2000" required placeholder="Share your thoughts..."></textarea></label>
          <div class="btn-row" style="justify-content:space-between;align-items:center">
            <span class="notice">Comments are saved in your browser for now. Turn on Giscus in <code>js/data.js</code> to make them public.</span>
            <button class="btn primary" type="submit">Post comment</button>
          </div>
        </form>
        <ul class="comment-list">${Comments.listHTML(thread)}</ul>
      </section>`;
    },
    one(c, thread, parent) {
      const liked = (c.likes || []).includes(myId), mine = c.owner === myId;
      const isOwner = c.name.trim().toLowerCase() === SITE.name.toLowerCase();
      const nameHTML = c.link && /^https?:\/\//i.test(c.link) ? `<a href="${esc(c.link)}" target="_blank" rel="noopener nofollow">${esc(c.name)}</a>` : esc(c.name);
      return `<li class="comment" data-id="${c.id}" ${parent ? `data-parent="${parent}"` : ""}>
        <div class="avatar" style="background:${colorFor(c.name)}">${esc(initials(c.name))}</div>
        <div>
          <div class="c-head"><b>${nameHTML}</b>${isOwner ? '<span class="badge">DEV</span>' : ""}<span class="muted" style="font-size:.8rem">${ago(c.ts)}</span></div>
          <div class="c-text">${esc(c.text)}</div>
          <div class="c-actions">
            <button data-act="like" class="${liked ? "liked" : ""}">♥ ${(c.likes || []).length || ""}</button>
            ${parent ? "" : `<button data-act="reply">↩ Reply</button>`}
            ${mine ? `<button data-act="delete">🗑 Delete</button>` : ""}
          </div>
          ${!parent && c.replies && c.replies.length ? `<ul class="replies">${c.replies.map((r) => Comments.one(r, thread, c.id)).join("")}</ul>` : ""}
        </div></li>`;
    },
    listHTML(thread) {
      const list = Comments.all(thread);
      return list.length ? list.slice().reverse().map((c) => Comments.one(c, thread)).join("") : `<li class="empty">No comments yet — be the first!</li>`;
    },
    refresh(section) {
      const t = section.dataset.thread;
      $(".comment-list", section).innerHTML = Comments.listHTML(t);
      $(".count", section).textContent = Comments.count(t);
    },
    mount(root) {
      $$(".giscus-mount", root).forEach((el) => {
        const g = SITE.giscus, s = document.createElement("script");
        Object.entries({
          "data-repo": g.repo, "data-repo-id": g.repoId, "data-category": g.category, "data-category-id": g.categoryId,
          "data-mapping": "specific", "data-term": el.dataset.term, "data-reactions-enabled": "1", "data-emit-metadata": "0",
          "data-input-position": "top", "data-theme": "transparent_dark", "data-lang": "en", "data-loading": "lazy"
        }).forEach(([k, v]) => s.setAttribute(k, v));
        s.src = "https://giscus.app/client.js"; s.crossOrigin = "anonymous"; s.async = true;
        el.appendChild(s);
      });
      $$(".comments[data-thread]", root).forEach((sec) => {
        const thread = sec.dataset.thread;
        $(".comment-form", sec).addEventListener("submit", (e) => {
          e.preventDefault();
          const f = e.target, name = f.name.value.trim(), text = f.text.value.trim();
          if (!name || !text) return;
          store.set("me:name", name);
          const list = Comments.all(thread);
          list.push({ id: uid(), name, link: f.link.value.trim(), text, ts: Date.now(), owner: myId, likes: [], replies: [] });
          Comments.save(thread, list); f.text.value = ""; Comments.refresh(sec); toast("Comment posted!");
        });
        sec.addEventListener("click", (e) => {
          const btn = e.target.closest("[data-act]"); if (!btn) return;
          const li = btn.closest(".comment"), id = li.dataset.id, parentId = li.dataset.parent;
          const list = Comments.all(thread);
          const top = list.find((c) => c.id === (parentId || id));
          const target = parentId ? top.replies.find((r) => r.id === id) : top;
          const act = btn.dataset.act;
          if (act === "like") {
            target.likes = target.likes || [];
            const i = target.likes.indexOf(myId); i >= 0 ? target.likes.splice(i, 1) : target.likes.push(myId);
          } else if (act === "delete") {
            if (!confirm("Delete this comment?")) return;
            if (parentId) top.replies = top.replies.filter((r) => r.id !== id);
            else list.splice(list.indexOf(top), 1);
          } else if (act === "reply") {
            if ($(".reply-form", li)) return;
            const form = document.createElement("form");
            form.className = "form reply-form";
            form.innerHTML = `<input name="name" required maxlength="40" placeholder="Your name" value="${esc(store.get("me:name", ""))}">
              <textarea name="text" required maxlength="2000" placeholder="Write a reply..." style="min-height:70px"></textarea>
              <div class="btn-row"><button class="btn primary sm">Reply</button><button type="button" class="btn sm ghost" data-cancel>Cancel</button></div>`;
            btn.closest(".c-actions").after(form);
            form.text.focus();
            form.querySelector("[data-cancel]").onclick = () => form.remove();
            form.onsubmit = (ev) => {
              ev.preventDefault(); ev.stopPropagation();
              const l = Comments.all(thread), t = l.find((c) => c.id === id);
              store.set("me:name", form.name.value.trim());
              t.replies = t.replies || [];
              t.replies.push({ id: uid(), name: form.name.value.trim(), text: form.text.value.trim(), ts: Date.now(), owner: myId, likes: [] });
              Comments.save(thread, l); Comments.refresh(sec); toast("Reply posted!");
            };
            return;
          }
          Comments.save(thread, list); Comments.refresh(sec);
        });
      });
    }
  };

  /* ---------- discussions (local threads + starters) ---------- */
  const Threads = {
    all() {
      const user = store.get("threads", []);
      return [...user, ...DISCUSSIONS].sort((a, b) => (b.ts || Date.parse(b.date)) - (a.ts || Date.parse(a.date)));
    },
    get: (id) => Threads.all().find((t) => t.id === id)
  };

  /* ---------- pages ---------- */
  const pages = {
    home() {
      const featured = PROJECTS[0];
      const games = PROJECTS.filter((p) => p.type === "Game").length, ports = PROJECTS.filter((p) => p.type === "Port").length;
      return `
      <section class="hero"><div class="wrap hero-grid">
        <div class="fade-in">
          <div class="eyebrow">${esc(SITE.tagline)}</div>
          <h1>Hi, I'm <span class="grad">${esc(SITE.name)}</span></h1>
          <p class="lead">${esc(SITE.intro)}</p>
          <div class="btn-row">
            <a class="btn primary" href="#/projects">Browse projects</a>
            <a class="btn" href="${esc(SITE.github)}" target="_blank" rel="noopener">${ICON.github} GitHub</a>
          </div>
          <div class="stats">
            ${[[games, "Games"], [ports, "Ports"], [PROJECTS.filter((p) => /released/i.test(p.status)).length, "Released"], [NEWS.length, "News posts"]]
              .filter(([n]) => n > 0).map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("")}
          </div>
        </div>
        ${featured ? `<a class="hero-card fade-in" href="#/project/${featured.id}">
          <img src="${coverOf(featured)}" alt="${esc(featured.title)}">
          <div class="overlay"><span class="eyebrow">Featured · ${esc(featured.status)}</span><b>${esc(featured.title)}</b><span class="muted">${esc(featured.short)}</span></div>
        </a>` : ""}
      </div></section>

      <section class="section"><div class="wrap">
        <div class="section-head"><div><div class="eyebrow">Portfolio</div><h2>Latest projects</h2></div><a href="#/projects">All projects →</a></div>
        <div class="grid">${PROJECTS.slice(0, 3).map(projectCard).join("")}</div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="section-head"><div><div class="eyebrow">Devlog</div><h2>Latest news</h2></div><a href="#/news">All news →</a></div>
        <div class="news-list">${NEWS.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3).map(newsItem).join("")}</div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="section-head"><div><div class="eyebrow">Screenshots</div><h2>Gallery</h2></div><a href="#/projects#gallery">Full gallery →</a></div>
        <div class="gallery">${PROJECTS.flatMap((p) => p.screenshots.slice(0, 2).map((s, i) =>
          `<button data-lb="${p.id}" data-i="${i}"><img src="${shotSrc(p, s, i)}" alt="${esc(s.caption)}" loading="lazy"><span class="cap">${esc(p.title)} — ${esc(s.caption)}</span></button>`)).join("")}</div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="panel" style="display:flex;justify-content:space-between;align-items:center;gap:1.5rem;flex-wrap:wrap;padding:2rem">
          <div><h2 style="margin:0 0 .3rem">Join the discussion</h2><p class="muted" style="margin:0">Request ports, report bugs, or just hang out.</p></div>
          <a class="btn primary" href="#/discussions">Open discussions</a>
        </div>
      </div></section>`;
    },

    projects() {
      const types = ["All", "Game", "Port"];
      return `<section class="section"><div class="wrap">
        <div class="section-head"><div><div class="eyebrow">Portfolio</div><h1 style="font-size:clamp(1.8rem,4vw,2.6rem);margin:0">Projects</h1></div>
          <div class="filters">
            ${types.map((t, i) => `<button class="filter-btn ${i ? "" : "active"}" data-filter="${t}">${t === "All" ? "All" : t + "s"}</button>`).join("")}
            <input class="search" type="search" placeholder="Search projects..." aria-label="Search projects">
          </div>
        </div>
        <div class="grid" id="project-grid">${PROJECTS.map(projectCard).join("")}</div>
        <p class="empty" id="no-results" hidden>No projects match your search.</p>
      </div></section>
      <section class="section" id="gallery"><div class="wrap">
        <div class="section-head"><div><div class="eyebrow">Screenshots</div><h2>Gallery</h2></div></div>
        ${PROJECTS.map((p) => `<div class="gallery-proj"><h3><a href="#/project/${p.id}">${esc(p.title)}</a></h3>${gallery(p)}</div>`).join("")}
      </div></section>`;
    },

    project(id) {
      const p = projectById(id);
      if (!p) return pages.notFound();
      const related = NEWS.filter((n) => n.project === p.id);
      return `<section class="page-hero"><div class="wrap">
        <a href="#/projects" class="muted">← All projects</a>
        <div class="banner fade-in" style="margin-top:1rem">
          <img src="${coverOf(p)}" alt="${esc(p.title)}">
          <div class="overlay">
            <div class="chips"><span class="chip ${p.type === "Port" ? "port" : "game"}">${esc(p.type)}</span>${p.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
            <h1>${esc(p.title)}</h1>
            <p class="muted" style="max-width:40rem;margin:0 0 1rem">${esc(p.short)}</p>
            <div class="btn-row">${downloadButtons(p)}</div>
          </div>
        </div>
        <div class="two-col">
          <div>
            <h2>About this ${p.type === "Port" ? "port" : "game"}</h2>
            <div class="prose">${paras(p.description)}</div>
            ${p.features && p.features.length ? `<h3>Features</h3><ul class="features">${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
            <h2 style="margin-top:2rem">Screenshots</h2>
            ${gallery(p)}
            ${related.length ? `<h2 style="margin-top:2rem">News</h2><div class="news-list">${related.map(newsItem).join("")}</div>` : ""}
            ${Comments.render("project:" + p.id)}
          </div>
          <aside>
            <div class="panel download-box"><h3>Download</h3>${downloadButtons(p)}<p class="muted" style="font-size:.82rem;margin:.3rem 0 0">${p.download ? "Builds are hosted on GitHub Releases." : "Builds will appear here once a release is published on GitHub."}</p></div>
            <div class="panel"><h3>Info</h3><ul class="info-list">
              <li><span>Status</span><span class="status ${statusClass(p.status)}">${esc(p.status)}</span></li>
              <li><span>Version</span><span>${esc(p.version)}</span></li>
              <li><span>Platforms</span><span>${esc(p.platforms.join(", "))}</span></li>
              <li><span>Built with</span><span>${esc(p.engine)}</span></li>
              <li><span>Type</span><span>${esc(p.type)}</span></li>
            </ul></div>
          </aside>
        </div>
      </div></section>`;
    },

    news() {
      const tags = ["All", ...new Set(NEWS.map((n) => n.tag))];
      return `<section class="section"><div class="wrap">
        <div class="section-head"><div><div class="eyebrow">Devlog</div><h1 style="font-size:clamp(1.8rem,4vw,2.6rem);margin:0">News</h1></div>
          <div class="filters">${tags.map((t, i) => `<button class="filter-btn ${i ? "" : "active"}" data-newsfilter="${esc(t)}">${esc(t)}</button>`).join("")}</div>
        </div>
        <div class="news-list" id="news-list">${NEWS.slice().sort((a, b) => b.date.localeCompare(a.date)).map(newsItem).join("")}</div>
      </div></section>`;
    },

    newsPost(id) {
      const n = NEWS.find((x) => x.id === id);
      if (!n) return pages.notFound();
      const p = projectById(n.project);
      return `<section class="section"><div class="wrap" style="max-width:820px">
        <a href="#/news" class="muted">← All news</a>
        <article class="fade-in" style="margin-top:1rem">
          <div class="meta"><span class="chip">${esc(n.tag)}</span><span>${fmtDate(n.date)}</span></div>
          <h1 style="font-size:clamp(1.6rem,4vw,2.4rem);margin:.6rem 0 1.2rem">${esc(n.title)}</h1>
          ${p ? `<div class="banner"><img src="${coverOf(p)}" alt="${esc(p.title)}" style="aspect-ratio:16/8"></div>` : ""}
          <div class="prose">${paras(n.body)}</div>
          ${p ? `<div class="panel" style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;align-items:center;margin-top:1.5rem">
            <div><div class="eyebrow">Related project</div><a href="#/project/${p.id}" style="color:var(--text);font-weight:700;font-size:1.1rem">${esc(p.title)}</a></div>
            <div class="btn-row">${downloadButtons(p, true)}</div></div>` : ""}
        </article>
        ${Comments.render("news:" + n.id)}
      </div></section>`;
    },

    discussions() {
      const cats = ["General", "Ideas", "Support", "Showcase", ...PROJECTS.map((p) => p.title)];
      const threads = Comments.giscus() ? DISCUSSIONS : Threads.all();
      const ghDisc = `https://github.com/${SITE.giscus.repo}/discussions`;
      return `<section class="section"><div class="wrap" style="max-width:920px">
        <div class="section-head"><div><div class="eyebrow">Community</div><h1 style="font-size:clamp(1.8rem,4vw,2.6rem);margin:0">Discussions</h1></div>
          ${Comments.giscus() ? `<a class="btn primary" href="${ghDisc}/new/choose" target="_blank" rel="noopener">+ New discussion on GitHub</a>` : `<button class="btn primary" id="new-thread-btn">+ New discussion</button>`}</div>
        <form class="form panel new-thread" id="new-thread" hidden>
          <div class="form-row">
            <label>Your name<input name="author" required maxlength="40" value="${esc(store.get("me:name", ""))}"></label>
            <label>Category<select name="category">${cats.map((c) => `<option>${esc(c)}</option>`).join("")}</select></label>
          </div>
          <label>Title<input name="title" required maxlength="120" placeholder="What's on your mind?"></label>
          <label>Message<textarea name="body" required maxlength="5000"></textarea></label>
          <div class="btn-row"><button class="btn primary">Post discussion</button><button type="button" class="btn ghost" id="cancel-thread">Cancel</button></div>
        </form>
        <div class="thread-list">${threads.map((t) => `
          <a class="thread fade-in" href="#/discussions/${t.id}">
            <div><h3>${esc(t.title)}</h3>
              <div class="meta"><span class="chip">${esc(t.category)}</span><span>by ${esc(t.author)}</span><span>${t.ts ? ago(t.ts) : fmtDate(t.date)}</span></div></div>
            ${Comments.giscus() ? `<span class="muted">→</span>` : `<div class="replies-count"><b>${Comments.count("discussion:" + t.id) || 0}</b><span>replies</span></div>`}
          </a>`).join("")}</div>
        ${Comments.giscus() ? `<p class="notice" style="margin-top:1.5rem">Replies are powered by GitHub Discussions. Sign in with GitHub to post. You can also browse <a href="${ghDisc}" target="_blank" rel="noopener">all discussions on GitHub</a>.</p>` : `<p class="notice" style="margin-top:1.5rem">New discussions and replies are saved in your browser until Giscus is turned on in <code>js/data.js</code>.</p>`}
      </div></section>`;
    },

    thread(id) {
      const t = Threads.get(id);
      if (!t) return pages.notFound();
      return `<section class="section"><div class="wrap" style="max-width:860px">
        <a href="#/discussions" class="muted">← All discussions</a>
        <div class="panel fade-in" style="margin-top:1rem">
          <div class="meta"><span class="chip">${esc(t.category)}</span><span>${t.ts ? ago(t.ts) : fmtDate(t.date)}</span></div>
          <h1 style="font-size:clamp(1.4rem,3.5vw,2rem);margin:.6rem 0 1rem">${esc(t.title)}</h1>
          <div style="display:flex;gap:.8rem;align-items:center;margin-bottom:1rem">
            <div class="avatar" style="background:${colorFor(t.author)}">${esc(initials(t.author))}</div><b>${esc(t.author)}</b></div>
          <div class="prose">${paras(t.body)}</div>
        </div>
        ${Comments.render("discussion:" + t.id, "Replies")}
      </div></section>`;
    },

    about() {
      const avatar = SITE.avatar ? `<img class="avatar-img" src="${esc(img(SITE.avatar))}" alt="${esc(SITE.name)}">`
        : `<div class="avatar lg" style="background:linear-gradient(135deg,var(--accent),var(--pink))">${esc(initials(SITE.name))}</div>`;
      return `<section class="section"><div class="wrap">
        <div class="about-grid">
          <div class="side panel fade-in">
            ${avatar}
            <h2 style="margin:0">${esc(SITE.name)}</h2>
            <p class="muted" style="margin:.2rem 0 1rem">${esc([SITE.handle, SITE.location].filter(Boolean).join(" · "))}</p>
            <div class="social-list">${SITE.socials.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} <span>↗</span></a>`).join("")}</div>
          </div>
          <div class="fade-in">
            <div class="eyebrow">About me</div>
            <h1 style="font-size:clamp(1.8rem,4vw,2.6rem)">${esc(SITE.tagline)}</h1>
            <div class="prose">${paras(SITE.intro)}${SITE.about ? paras(SITE.about) : ""}</div>
            <h2 style="font-size:1.3rem;margin-top:2rem">Skills & tools</h2>
            <div class="skills">${SITE.skills.map((s) => `<span>${esc(s)}</span>`).join("")}</div>
            <h2 style="font-size:1.3rem;margin-top:2rem">What I've made</h2>
            <ul class="info-list panel">${PROJECTS.map((p) => `<li><span><a href="#/project/${p.id}">${esc(p.title)}</a></span><span class="status ${statusClass(p.status)}">${esc(p.status)}</span></li>`).join("")}</ul>
            <div class="btn-row" style="margin-top:1.5rem"><a class="btn primary" href="#/contact">Get in touch</a><a class="btn" href="${esc(SITE.github)}" target="_blank" rel="noopener">${ICON.github} GitHub</a></div>
          </div>
        </div>
      </div></section>`;
    },

    contact() {
      return `<section class="section"><div class="wrap" style="max-width:980px">
        <div class="eyebrow">Contact</div>
        <h1 style="font-size:clamp(1.8rem,4vw,2.6rem)">Let's talk</h1>
        <p class="muted" style="max-width:36rem">Questions about a build, collaboration ideas, or port requests — send a message and I'll get back to you.</p>
        <div class="two-col" style="margin-top:1.5rem">
          ${SITE.email || SITE.formspreeEndpoint ? `<form class="form panel" id="contact-form">
            <div class="form-row">
              <label>Name<input name="name" required maxlength="60"></label>
              <label>Email<input name="email" type="email" required maxlength="120"></label>
            </div>
            <label>Subject<select name="subject"><option>General question</option><option>Bug report</option><option>Port request</option><option>Collaboration</option><option>Other</option></select></label>
            <label>Message<textarea name="message" required maxlength="5000" style="min-height:160px"></textarea></label>
            <button class="btn primary" style="justify-self:start">Send message</button>
          </form>` : `<div class="panel">
            <h3>Best way to reach me</h3>
            <p class="prose" style="margin-top:0">Post in the discussions or comment on a project. I read everything there. For bugs or code contributions, open an issue on GitHub.</p>
            <div class="btn-row"><a class="btn primary" href="#/discussions">Open discussions</a><a class="btn" href="${esc(SITE.github)}" target="_blank" rel="noopener">${ICON.github} GitHub</a></div>
          </div>`}
          <aside>
            <div class="panel"><h3>Elsewhere</h3><div class="social-list">
              ${SITE.email ? `<a href="mailto:${esc(SITE.email)}">Email <span>${esc(SITE.email)}</span></a>` : ""}
              ${SITE.socials.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} <span>↗</span></a>`).join("")}
            </div></div>
          </aside>
        </div>
      </div></section>`;
    },

    notFound() {
      return `<section class="section"><div class="wrap" style="text-align:center;padding:4rem 0">
        <h1 style="font-size:4rem">404</h1><p class="muted">Game over — this page doesn't exist.</p><a class="btn primary" href="#/">Respawn at home</a></div></section>`;
    }
  };

  /* ---------- page behaviour after render ---------- */
  function wire(route) {
    Comments.mount(app);

    if (route === "projects" && $("#project-grid")) {
      let type = "All", q = "";
      const apply = () => {
        let shown = 0;
        $$("#project-grid .card").forEach((card, i) => {
          const p = PROJECTS[i];
          const hay = (p.title + p.short + p.tags.join(" ") + p.platforms.join(" ")).toLowerCase();
          const ok = (type === "All" || p.type === type) && hay.includes(q);
          card.style.display = ok ? "" : "none"; if (ok) shown++;
        });
        $("#no-results").hidden = shown > 0;
      };
      $$("[data-filter]").forEach((b) => b.onclick = () => { $$("[data-filter]").forEach((x) => x.classList.remove("active")); b.classList.add("active"); type = b.dataset.filter; apply(); });
      $(".search").oninput = (e) => { q = e.target.value.toLowerCase().trim(); apply(); };
    }
    if (route === "news") {
      const sorted = NEWS.slice().sort((a, b) => b.date.localeCompare(a.date));
      $$("[data-newsfilter]").forEach((b) => b.onclick = () => {
        $$("[data-newsfilter]").forEach((x) => x.classList.remove("active")); b.classList.add("active");
        const t = b.dataset.newsfilter;
        $$("#news-list .news-item").forEach((el, i) => el.style.display = t === "All" || sorted[i].tag === t ? "" : "none");
      });
    }
    if (route === "discussions" && $("#new-thread-btn")) {
      const form = $("#new-thread");
      $("#new-thread-btn").onclick = () => { form.hidden = false; form.title.focus(); };
      $("#cancel-thread").onclick = () => form.hidden = true;
      form.onsubmit = (e) => {
        e.preventDefault();
        const t = { id: "t-" + uid(), title: form.title.value.trim(), category: form.category.value, author: form.author.value.trim(), body: form.body.value.trim(), ts: Date.now(), owner: myId };
        store.set("me:name", t.author);
        store.set("threads", [t, ...store.get("threads", [])]);
        location.hash = "#/discussions/" + t.id;
      };
    }
    if (route === "contact" && $("#contact-form")) {
      $("#contact-form").onsubmit = async (e) => {
        e.preventDefault();
        const f = e.target, data = Object.fromEntries(new FormData(f));
        if (SITE.formspreeEndpoint) {
          try {
            const r = await fetch(SITE.formspreeEndpoint, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify(data) });
            if (!r.ok) throw 0;
            f.reset(); toast("Message sent — thanks!");
          } catch { toast("Couldn't send right now. Try email instead."); }
        } else {
          location.href = `mailto:${SITE.email}?subject=${encodeURIComponent("[" + data.subject + "] from " + data.name)}&body=${encodeURIComponent(data.message + "\n\n— " + data.name + " (" + data.email + ")")}`;
        }
      };
    }
  }

  /* ---------- lightbox ---------- */
  const lb = { el: $("#lightbox"), p: null, i: 0 };
  function lbShow() {
    const s = lb.p.screenshots[lb.i];
    $("#lb-img").src = shotSrc(lb.p, s, lb.i); $("#lb-img").alt = s.caption;
    $("#lb-cap").textContent = `${lb.p.title} — ${s.caption} (${lb.i + 1}/${lb.p.screenshots.length})`;
  }
  const lbStep = (d) => { lb.i = (lb.i + d + lb.p.screenshots.length) % lb.p.screenshots.length; lbShow(); };
  const lbClose = () => { lb.el.hidden = true; document.body.style.overflow = ""; };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lb]");
    if (b) { lb.p = projectById(b.dataset.lb); lb.i = +b.dataset.i; lbShow(); lb.el.hidden = false; document.body.style.overflow = "hidden"; }
  });
  $(".lb-close").onclick = lbClose; $(".lb-prev").onclick = () => lbStep(-1); $(".lb-next").onclick = () => lbStep(1);
  lb.el.addEventListener("click", (e) => { if (e.target === lb.el) lbClose(); });
  document.addEventListener("keydown", (e) => {
    if (lb.el.hidden) return;
    if (e.key === "Escape") lbClose(); if (e.key === "ArrowLeft") lbStep(-1); if (e.key === "ArrowRight") lbStep(1);
  });
  let tx = 0;
  lb.el.addEventListener("touchstart", (e) => tx = e.touches[0].clientX, { passive: true });
  lb.el.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) lbStep(dx < 0 ? 1 : -1); });

  /* ---------- router ---------- */
  let keepScroll = false;
  function router() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [path, anchor] = raw.split("#");
    const [a, b] = path.split("/");
    let html, route = a || "home";
    switch (route) {
      case "home": html = pages.home(); break;
      case "projects": html = pages.projects(); break;
      case "project": html = pages.project(b); route = "projects"; break;
      case "news": html = b ? pages.newsPost(b) : pages.news(); if (b) route = "news-post"; break;
      case "discussions": html = b ? pages.thread(b) : pages.discussions(); if (b) route = "thread"; break;
      case "about": html = pages.about(); break;
      case "contact": html = pages.contact(); break;
      default: html = pages.notFound();
    }
    app.innerHTML = html;
    const nav = route === "news-post" ? "news" : route === "thread" ? "discussions" : route;
    $$(".nav-links a").forEach((l) => l.classList.toggle("active", l.dataset.route === nav));
    $("#nav-links").classList.remove("open"); $(".nav-toggle").setAttribute("aria-expanded", "false");
    const titles = { home: SITE.tagline, projects: "Projects", news: "News", discussions: "Discussions", about: "About", contact: "Contact" };
    const h1 = $("h1", app);
    document.title = `${route === "home" ? titles.home : (h1 && (route !== "projects" || a === "project") ? h1.textContent : titles[nav] || "Page")} — ${SITE.name}`;
    wire(route);
    if (anchor && document.getElementById(anchor)) document.getElementById(anchor).scrollIntoView();
    else if (!keepScroll) window.scrollTo(0, 0);
    keepScroll = false;
  }

  /* ---------- static chrome ---------- */
  function chrome() {
  $("#logo-name").textContent = SITE.name;
  $("#footer-name").textContent = SITE.name;
  $("#footer-tagline").textContent = SITE.tagline;
  $("#footer-socials").innerHTML = SITE.socials.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join("");
  $("#footer-copy").textContent = `© ${new Date().getFullYear()} ${SITE.name}. Fan/homebrew projects, not affiliated with the original publishers. All trademarks belong to their owners.`;
  if (!PREVIEW && localStorage.getItem("admin:token")) $("#footer-socials").insertAdjacentHTML("beforeend", `<a href="admin.html">✎ Edit site</a>`);
  }
  chrome();
  $(".nav-toggle").onclick = (e) => {
    const open = $("#nav-links").classList.toggle("open");
    e.currentTarget.setAttribute("aria-expanded", String(open));
  };
  window.addEventListener("hashchange", router);

  if (PREVIEW) {
    window.addEventListener("message", (e) => {
      const m = e.data;
      if (e.origin !== location.origin || !m || m.type !== "cms-preview") return;
      Object.keys(SITE).forEach((k) => delete SITE[k]); Object.assign(SITE, m.data.SITE);
      PROJECTS.splice(0, PROJECTS.length, ...m.data.PROJECTS);
      NEWS.splice(0, NEWS.length, ...m.data.NEWS);
      DISCUSSIONS.splice(0, DISCUSSIONS.length, ...m.data.DISCUSSIONS);
      PREVIEW_IMGS = m.imgs || {};
      chrome();
      if (m.hash && m.hash !== location.hash) location.hash = m.hash;   // triggers router
      else { keepScroll = true; router(); }
    });
    document.addEventListener("click", (e) => {   // keep visitors' links from leaving the preview
      const a = e.target.closest("a[href]");
      if (a && !a.getAttribute("href").startsWith("#")) { e.preventDefault(); if (a.target === "_blank") window.open(a.href, "_blank", "noopener"); }
    });
  }
  router();
  if (PREVIEW && window.parent !== window) window.parent.postMessage({ type: "cms-ready" }, location.origin);
})();
