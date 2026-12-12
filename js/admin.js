/* Site editor: edit js/data.js visually and publish straight to GitHub. */
(() => {
  "use strict";
  const DEFAULT_REPO = "Bluedue333/Bluedue333.github.io";
  const BRANCH = "main";
  const DATA_PATH = "js/data.js";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 50) || "item";
  const rand = () => Math.random().toString(36).slice(2, 7);
  const today = () => new Date().toISOString().slice(0, 10);
  const ls = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
    del(k) { localStorage.removeItem(k); }
  };
  const repoGuess = location.hostname.endsWith(".github.io") ? `${location.hostname.split(".")[0]}/${location.hostname}` : DEFAULT_REPO;

  const S = {
    repo: ls.get("admin:repo", repoGuess),
    token: ls.get("admin:token", ""),
    data: null, dataSha: null,
    pending: {},     // images waiting to publish: path -> { b64, dataUrl }
    published: {},   // images published this session (Pages may not have rebuilt yet)
    dirty: false, section: "profile", sel: null
  };

  /* ---------------- encoding ---------------- */
  const toB64 = (str) => {
    const bytes = new TextEncoder().encode(str); let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  };
  const fromB64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));

  function parseData(src) {
    // data.js is the site's own content file from this repo.
    const d = new Function(src + "\n;return { SITE, PROJECTS, NEWS, DISCUSSIONS };")();
    return JSON.parse(JSON.stringify(d));
  }
  function serialize(d) {
    const j = (v) => JSON.stringify(v, null, 2);
    return `/* =========================================================
   SITE CONTENT — managed by the site editor (admin.html).
   You can still edit this file by hand: keep the "quotes",
   commas and brackets exactly as they are.
   ========================================================= */

const SITE = ${j(d.SITE)};

const PROJECTS = ${j(d.PROJECTS)};

const NEWS = ${j(d.NEWS)};

const DISCUSSIONS = ${j(d.DISCUSSIONS)};
`;
  }

  /* ---------------- GitHub API ---------------- */
  async function gh(path, opts = {}) {
    const headers = { Accept: "application/vnd.github+json" };
    if (S.token) headers.Authorization = "Bearer " + S.token;
    if (opts.body) headers["Content-Type"] = "application/json";
    const r = await fetch("https://api.github.com" + path, { cache: "no-store", ...opts, headers });
    if (!r.ok) {
      const e = await r.json().catch(() => ({}));
      const err = new Error(e.message || r.statusText); err.status = r.status; throw err;
    }
    return r.status === 204 ? null : r.json();
  }
  const api = (p) => `/repos/${S.repo}${p}`;

  /* ---------------- status / dirty / draft ---------------- */
  function status(msg, cls = "") { const el = $("#a-status"); el.textContent = msg; el.className = "a-status " + cls; }
  function refreshStatus() {
    const n = Object.keys(S.pending).length;
    if (S.dirty) status(`● Unpublished changes${n ? ` (+${n} image${n > 1 ? "s" : ""})` : ""}`, "dirty");
    else status("✓ Everything is published", "ok");
    $("#a-publish").disabled = !S.dirty;
  }
  let draftT, previewT;
  function touch(rerenderList) {
    S.dirty = true; refreshStatus();
    clearTimeout(draftT); draftT = setTimeout(saveDraft, 600);
    clearTimeout(previewT); previewT = setTimeout(pushPreview, 250);
    if (rerenderList) render();
  }
  function saveDraft() {
    if (!S.dirty) return;
    const ok = ls.set("admin:draft", { repo: S.repo, base: S.dataSha, data: S.data, pending: S.pending, ts: Date.now() });
    if (!ok) ls.set("admin:draft", { repo: S.repo, base: S.dataSha, data: S.data, pending: {}, ts: Date.now() });
  }
  window.addEventListener("beforeunload", (e) => { if (S.dirty) { saveDraft(); e.preventDefault(); e.returnValue = ""; } });

  /* ---------------- images ---------------- */
  const imgSrc = (path) => !path ? "" : (S.pending[path] || S.published[path] || {}).dataUrl || (/^(https?:|data:)/.test(path) ? path : path);
  const readURL = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
  async function processImage(file, maxW = 1920) {
    if (!file.type.startsWith("image/")) throw new Error("That file isn't an image.");
    let dataUrl, ext;
    if (file.type === "image/gif" || file.type === "image/svg+xml") {
      dataUrl = await readURL(file); ext = file.type === "image/gif" ? "gif" : "svg";
    } else {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, maxW / bmp.width);
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      dataUrl = c.toDataURL("image/webp", 0.86); ext = "webp";
      if (!dataUrl.startsWith("data:image/webp")) { dataUrl = c.toDataURL("image/jpeg", 0.88); ext = "jpg"; }
    }
    return { dataUrl, b64: dataUrl.split(",")[1], ext };
  }
  async function addImage(file, folder, maxW) {
    const img = await processImage(file, maxW);
    const name = slug(file.name.replace(/\.[^.]+$/, "")) || "image";
    const path = `images/${folder}/${name}-${rand()}.${img.ext}`;
    S.pending[path] = { b64: img.b64, dataUrl: img.dataUrl };
    return path;
  }
  function pickFiles(multiple) {
    return new Promise((res) => {
      const inp = $("#a-file"); inp.multiple = !!multiple; inp.value = "";
      inp.onchange = () => res([...inp.files]); inp.click();
    });
  }
  function dropzone(el, onFiles) {
    el.addEventListener("dragover", (e) => { e.preventDefault(); el.classList.add("over"); });
    el.addEventListener("dragleave", () => el.classList.remove("over"));
    el.addEventListener("drop", (e) => { e.preventDefault(); el.classList.remove("over"); onFiles([...e.dataTransfer.files].filter((f) => f.type.startsWith("image/"))); });
  }

  /* ---------------- form building blocks ---------------- */
  function h(html) { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; }

  // field(obj, key, label, {type, options, help, rows, placeholder, onChange})
  function field(obj, key, label, o = {}) {
    const type = o.type || "text";
    const wrap = h(`<label>${esc(label)}${o.help ? ` <span class="a-help">${esc(o.help)}</span>` : ""}</label>`);
    let el;
    const val = obj[key];
    if (type === "textarea" || type === "lines") {
      el = document.createElement("textarea"); el.rows = o.rows || 4;
      el.value = type === "lines" ? (val || []).join("\n") : (val ?? "");
    } else if (type === "select") {
      el = document.createElement("select");
      el.innerHTML = o.options.map((op) => { const [v, t] = Array.isArray(op) ? op : [op, op]; return `<option value="${esc(v)}">${esc(t)}</option>`; }).join("");
      el.value = val ?? "";
    } else if (type === "checkbox") {
      const lab = h(`<label class="a-check"><input type="checkbox"> ${esc(label)}</label>`);
      el = $("input", lab); el.checked = !!val;
      el.onchange = () => { obj[key] = el.checked; touch(); o.onChange && o.onChange(); };
      return lab;
    } else {
      el = document.createElement("input"); el.type = type === "csv" ? "text" : type;
      el.value = type === "csv" ? (val || []).join(", ") : (val ?? "");
    }
    if (o.placeholder) el.placeholder = o.placeholder;
    const read = () => {
      if (type === "csv") return el.value.split(",").map((s) => s.trim()).filter(Boolean);
      if (type === "lines") return el.value.split("\n").map((s) => s.trim()).filter(Boolean);
      return el.value;
    };
    el.addEventListener(type === "select" || type === "date" || type === "color" ? "change" : "input", () => { obj[key] = read(); touch(); o.onChange && o.onChange(); });
    if (type === "color") el.addEventListener("input", () => { obj[key] = read(); touch(); });
    wrap.appendChild(el);
    return wrap;
  }
  function group(title, ...children) {
    const g = h(`<div class="a-group">${title ? `<h3>${esc(title)}</h3>` : ""}</div>`);
    children.flat().filter(Boolean).forEach((c) => g.appendChild(c)); return g;
  }
  function row(...children) { const r = h(`<div class="a-row"></div>`); children.forEach((c) => r.appendChild(c)); return r; }

  function imagePicker(obj, key, label, { folder = "misc", round = false, maxW = 1920, help = "" } = {}) {
    const w = h(`<div><label style="margin-bottom:.4rem">${esc(label)}${help ? ` <span class="a-help">${esc(help)}</span>` : ""}</label>
      <div class="a-img ${round ? "round" : ""}"><div class="preview"></div>
      <div><div class="dropzone">Drag an image here or <b>click to upload</b></div>
      <div class="btn-row" style="margin-top:.5rem"><button type="button" class="btn sm ghost" data-rm>Remove image</button></div></div></div></div>`);
    const pv = $(".preview", w), dz = $(".dropzone", w), rm = $("[data-rm]", w);
    const show = () => {
      const src = imgSrc(obj[key]);
      pv.style.backgroundImage = src ? `url("${src}")` : ""; pv.textContent = src ? "" : "No image";
      rm.hidden = !obj[key];
    };
    const take = async (files) => {
      if (!files[0]) return;
      try { obj[key] = await addImage(files[0], folder, maxW); show(); touch(); } catch (e) { alert(e.message); }
    };
    dz.onclick = async () => take(await pickFiles(false));
    dropzone(dz, take);
    rm.onclick = () => { obj[key] = ""; show(); touch(); };
    show(); return w;
  }

  function moveTools(arr, i, after) {
    const t = h(`<div class="a-tools">
      <button type="button" title="Move up" data-a="up">↑</button>
      <button type="button" title="Move down" data-a="down">↓</button>
      <button type="button" title="Delete" class="danger" data-a="del">🗑</button></div>`);
    t.addEventListener("click", (e) => {
      e.stopPropagation();
      const a = e.target.closest("button")?.dataset.a; if (!a) return;
      if (a === "up" && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
      else if (a === "down" && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
      else if (a === "del") { if (!confirm("Delete this? You can undo by not publishing (reload and discard).")) return; arr.splice(i, 1); }
      else return;
      touch(); after();
    });
    return t;
  }
  const uniqueId = (arr, base) => { let id = slug(base), n = 2; while (arr.some((x) => x.id === id)) id = `${slug(base)}-${n++}`; return id; };

  /* ---------------- sections ---------------- */
  const E = () => $("#a-editor");
  function header(title, sub, actions) {
    const el = h(`<div class="a-head"><div><h2>${esc(title)}</h2><p class="sub">${esc(sub)}</p></div></div>`);
    if (actions) el.appendChild(actions);
    return el;
  }
  function backBtn(label, to) { const b = h(`<button class="a-back">← ${esc(label)}</button>`); b.onclick = () => { S.sel = null; render(); }; return b; }

  const sections = {
    profile() {
      const s = S.data.SITE;
      const ed = E();
      ed.append(
        header("Profile", "Your name, intro and links. This shows on the Home and About pages."),
        group("Basics",
          row(field(s, "name", "Name / gamer tag"), field(s, "handle", "Handle", { placeholder: "@you" })),
          field(s, "tagline", "Tagline", { help: "short line under your name" }),
          row(field(s, "location", "Location", { help: "optional" }), field(s, "email", "Public email", { type: "email", help: "optional, shown on Contact" })),
          imagePicker(s, "avatar", "Profile picture", { folder: "profile", round: true, maxW: 600 })),
        group("Text",
          field(s, "intro", "Home page intro", { type: "textarea", rows: 4 }),
          field(s, "about", "About me", { type: "textarea", rows: 7, help: "leave a blank line between paragraphs" }),
          field(s, "skills", "Skills & tools", { type: "csv", help: "separate with commas" })),
        group("Links", field(s, "github", "GitHub profile link", { type: "url" }), socialsEditor(s))
      );
    },

    projects() {
      const list = S.data.PROJECTS;
      if (S.sel) { const p = list.find((x) => x.id === S.sel); if (p) return projectForm(p); S.sel = null; }
      const add = h(`<button class="btn primary">+ New project</button>`);
      add.onclick = () => {
        const title = prompt("Project name?", "My new game"); if (!title) return;
        const p = { id: uniqueId(list, title), title, type: "Game", status: "In Development", version: "v0.1", platforms: [], engine: "", tags: [],
          colors: ["#8b5cff", "#00e5a0"], cover: "", short: "", description: "", features: [], screenshots: [], github: S.data.SITE.github || "", download: "" };
        list.unshift(p); S.sel = p.id; touch(true);
      };
      E().append(header("Projects", "Your games and ports. Click one to edit it. The first one is featured on the Home page.", add));
      const L = h(`<div class="a-list"></div>`);
      if (!list.length) L.appendChild(h(`<div class="empty">No projects yet. Click “New project”.</div>`));
      list.forEach((p, i) => {
        const cover = imgSrc(p.cover || (p.screenshots[0] || {}).src);
        const it = h(`<div class="a-item"><div class="thumb" style="background:${cover ? `url('${cover}') center/cover` : `linear-gradient(135deg,${esc(p.colors?.[0])},${esc(p.colors?.[1])})`}"></div>
          <div><b>${esc(p.title)}</b><small>${esc(p.type)} · ${esc(p.status)}${i === 0 ? " · ⭐ Featured" : ""}</small></div></div>`);
        it.appendChild(moveTools(list, i, render));
        it.onclick = () => { S.sel = p.id; render(); };
        L.appendChild(it);
      });
      E().appendChild(L);
    },

    news() {
      const list = S.data.NEWS;
      if (S.sel) { const n = list.find((x) => x.id === S.sel); if (n) return newsForm(n); S.sel = null; }
      const add = h(`<button class="btn primary">+ New post</button>`);
      add.onclick = () => {
        const title = prompt("Post title?", "New update!"); if (!title) return;
        const n = { id: uniqueId(list, title), title, date: today(), tag: "Update", project: S.data.PROJECTS[0]?.id || "", summary: "", body: "" };
        list.unshift(n); S.sel = n.id; touch(true);
      };
      E().append(header("News", "Devlog posts and announcements. Newest dates show first on the site.", add));
      const L = h(`<div class="a-list"></div>`);
      if (!list.length) L.appendChild(h(`<div class="empty">No posts yet.</div>`));
      list.forEach((n, i) => {
        const it = h(`<div class="a-item no-thumb"><div><b>${esc(n.title)}</b><small>${esc(n.date)} · ${esc(n.tag)}</small></div></div>`);
        it.appendChild(moveTools(list, i, render));
        it.onclick = () => { S.sel = n.id; render(); };
        L.appendChild(it);
      });
      E().appendChild(L);
    },

    discussions() {
      const list = S.data.DISCUSSIONS;
      if (S.sel) { const t = list.find((x) => x.id === S.sel); if (t) return threadForm(t); S.sel = null; }
      const add = h(`<button class="btn primary">+ New thread</button>`);
      add.onclick = () => {
        const title = prompt("Thread title?", "Let's talk about…"); if (!title) return;
        const t = { id: uniqueId(list, title), title, category: "General", author: S.data.SITE.name, date: today(), body: "" };
        list.unshift(t); S.sel = t.id; touch(true);
      };
      E().append(header("Discussions", "Starter threads you pin on the Discussions page. Visitors reply with comments.", add));
      const L = h(`<div class="a-list"></div>`);
      list.forEach((t, i) => {
        const it = h(`<div class="a-item no-thumb"><div><b>${esc(t.title)}</b><small>${esc(t.category)} · ${esc(t.date)}</small></div></div>`);
        it.appendChild(moveTools(list, i, render));
        it.onclick = () => { S.sel = t.id; render(); };
        L.appendChild(it);
      });
      E().appendChild(L);
    },

    settings() {
      const s = S.data.SITE; s.giscus = s.giscus || { enabled: false, repo: S.repo, repoId: "", category: "Announcements", categoryId: "" };
      const conn = h(`<div class="a-group"><h3>Publishing</h3>
        <p style="margin:0">${S.token ? `✅ Connected to GitHub. Publishing goes to <b>${esc(S.repo)}</b>.` : "Not connected yet. You need to connect once before you can publish."}</p>
        <div class="btn-row"></div></div>`);
      const b = $(".btn-row", conn);
      const c = h(`<button class="btn sm ${S.token ? "" : "primary"}">${S.token ? "Change token" : "Connect GitHub"}</button>`); c.onclick = connectModal; b.appendChild(c);
      if (S.token) { const d = h(`<button class="btn sm ghost">Disconnect this browser</button>`); d.onclick = () => { if (confirm("Remove the saved token from this browser?")) { S.token = ""; ls.del("admin:token"); render(); } }; b.appendChild(d); }
      E().append(
        header("Settings", "Comments, contact form and publishing."),
        conn,
        group("Comments (Giscus)",
          field(s.giscus, "enabled", "Public comments with GitHub Discussions", { type: "checkbox" }),
          row(field(s.giscus, "repo", "Repository"), field(s.giscus, "category", "Category")),
          row(field(s.giscus, "repoId", "Repo ID"), field(s.giscus, "categoryId", "Category ID"))),
        group("Contact form",
          field(s, "formspreeEndpoint", "Formspree endpoint", { type: "url", help: "optional: get one free at formspree.io to receive messages", placeholder: "https://formspree.io/f/..." }))
      );
    }
  };

  function socialsEditor(s) {
    s.socials = s.socials || [];
    const w = h(`<div><label style="margin-bottom:.4rem">Social links <span class="a-help">YouTube, Discord, itch.io, X…</span></label><div class="a-socials"></div>
      <button type="button" class="btn sm ghost" style="margin-top:.5rem">+ Add link</button></div>`);
    const L = $(".a-socials", w);
    const draw = () => {
      L.innerHTML = "";
      s.socials.forEach((so, i) => {
        const r = h(`<div class="a-social"><input placeholder="Name" value="${esc(so.label)}"><input placeholder="https://..." value="${esc(so.url)}"><button type="button" title="Remove">✕</button></div>`);
        const [a, b] = $$("input", r);
        a.oninput = () => { so.label = a.value; touch(); };
        b.oninput = () => { so.url = b.value; touch(); };
        $("button", r).onclick = () => { s.socials.splice(i, 1); draw(); touch(); };
        L.appendChild(r);
      });
    };
    $("button.btn", w).onclick = () => { s.socials.push({ label: "", url: "" }); draw(); $$("input", L).slice(-2)[0].focus(); };
    draw(); return w;
  }

  function projectForm(p) {
    p.screenshots = p.screenshots || []; p.colors = p.colors || ["#8b5cff", "#00e5a0"];
    const statuses = ["In Development", "Alpha", "Beta", "Released", "On Hold"];
    E().append(
      backBtn("All projects"),
      header(p.title || "Untitled project", "Changes show in the preview as you type."),
      group("Basics",
        field(p, "title", "Title", { onChange: () => $(".a-head h2", E()).textContent = p.title }),
        row(field(p, "type", "Type", { type: "select", options: ["Game", "Port"] }),
            field(p, "status", "Status", { type: "select", options: statuses.includes(p.status) ? statuses : [p.status, ...statuses] })),
        field(p, "short", "One-line summary", { help: "shown on project cards" }),
        field(p, "description", "Full description", { type: "textarea", rows: 7, help: "blank line between paragraphs" }),
        field(p, "features", "Features", { type: "lines", rows: 4, help: "one per line" })),
      group("Details",
        row(field(p, "version", "Version", { placeholder: "v1.0.0" }), field(p, "engine", "Built with", { placeholder: "Unity, C++, Godot…" })),
        row(field(p, "platforms", "Platforms", { type: "csv", help: "comma separated" }), field(p, "tags", "Tags", { type: "csv", help: "comma separated" }))),
      group("Downloads",
        field(p, "github", "GitHub repo link", { type: "url" }),
        field(p, "download", "Download link", { type: "url", help: "e.g. your GitHub releases page. Leave empty to show “No release yet”" })),
      group("Images",
        imagePicker(p, "cover", "Cover image", { folder: slug(p.id), help: "if empty, the first screenshot is used" }),
        screenshotsEditor(p),
        row(field(p.colors, 0, "Placeholder color 1", { type: "color" }), field(p.colors, 1, "Placeholder color 2", { type: "color" })))
    );
  }

  function screenshotsEditor(p) {
    const w = h(`<div><label style="margin-bottom:.4rem">Screenshots gallery</label><div class="a-shots"></div>
      <div class="dropzone" style="margin-top:.8rem">Drag screenshots here or <b>click to add</b> (you can pick several)</div></div>`);
    const G = $(".a-shots", w), dz = $(".dropzone", w);
    const draw = () => {
      G.innerHTML = "";
      p.screenshots.forEach((s, i) => {
        const src = imgSrc(s.src);
        const it = h(`<div class="a-shot"><div class="preview" style="${src ? `background-image:url('${src}')` : `background:linear-gradient(135deg,${esc(p.colors[0])},${esc(p.colors[1])})`}">${src ? "" : "placeholder"}</div>
          <input placeholder="Caption" value="${esc(s.caption)}">
          <div class="a-shot-tools"><span><button type="button" data-a="l" title="Move left">←</button> <button type="button" data-a="r" title="Move right">→</button></span>
          <span><button type="button" data-a="rep" title="Replace image">🖼</button> <button type="button" data-a="del" class="danger" title="Remove">✕</button></span></div></div>`);
        $("input", it).oninput = (e) => { s.caption = e.target.value; touch(); };
        it.addEventListener("click", async (e) => {
          const a = e.target.closest("button")?.dataset.a; if (!a) return;
          const arr = p.screenshots;
          if (a === "l" && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
          else if (a === "r" && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
          else if (a === "del") arr.splice(i, 1);
          else if (a === "rep") { const f = await pickFiles(false); if (!f[0]) return; try { s.src = await addImage(f[0], slug(p.id)); } catch (er) { return alert(er.message); } }
          else return;
          draw(); touch();
        });
        G.appendChild(it);
      });
    };
    const take = async (files) => {
      for (const f of files) {
        try { p.screenshots.push({ src: await addImage(f, slug(p.id)), caption: f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") }); }
        catch (e) { alert(e.message); }
      }
      // drop the "coming soon" placeholder once real screenshots exist
      if (p.screenshots.some((s) => s.src)) p.screenshots = p.screenshots.filter((s) => s.src);
      draw(); touch();
    };
    dz.onclick = async () => take(await pickFiles(true));
    dropzone(dz, take);
    draw(); return w;
  }

  function newsForm(n) {
    const projects = [["", "— none —"], ...S.data.PROJECTS.map((p) => [p.id, p.title])];
    E().append(
      backBtn("All news"),
      header(n.title || "Untitled post", "Write your update. The preview shows the post page."),
      group("Post",
        field(n, "title", "Title", { onChange: () => $(".a-head h2", E()).textContent = n.title }),
        row(field(n, "date", "Date", { type: "date" }), field(n, "tag", "Tag", { placeholder: "Update, Release, Announcement…" })),
        field(n, "project", "Related project", { type: "select", options: projects, help: "its cover image is used for the post" }),
        field(n, "summary", "Summary", { help: "one line shown in the news list" }),
        field(n, "body", "Post text", { type: "textarea", rows: 12, help: "blank line between paragraphs" }))
    );
  }

  function threadForm(t) {
    const cats = ["General", "Ideas", "Support", "Showcase", ...S.data.PROJECTS.map((p) => p.title)];
    E().append(
      backBtn("All discussions"),
      header(t.title || "Untitled thread", "A starter thread visitors can reply to."),
      group("Thread",
        field(t, "title", "Title", { onChange: () => $(".a-head h2", E()).textContent = t.title }),
        row(field(t, "category", "Category", { type: "select", options: cats.includes(t.category) ? cats : [t.category, ...cats] }), field(t, "date", "Date", { type: "date" })),
        field(t, "author", "Author"),
        field(t, "body", "Message", { type: "textarea", rows: 6 }))
    );
  }

  /* ---------------- render + preview ---------------- */
  function render() {
    $$(".a-side button").forEach((b) => b.classList.toggle("active", b.dataset.sec === S.section));
    E().innerHTML = "";
    sections[S.section]();
    E().scrollTop = 0;
    pushPreview();
  }
  function previewHash() {
    if (S.section === "projects") return S.sel ? `#/project/${S.sel}` : "#/projects";
    if (S.section === "news") return S.sel ? `#/news/${S.sel}` : "#/news";
    if (S.section === "discussions") return S.sel ? `#/discussions/${S.sel}` : "#/discussions";
    if (S.section === "profile") return "#/about";
    return "#/";
  }
  let frameReady = false;
  function pushPreview() {
    const f = $("#a-frame");
    if (!S.data || !frameReady || !f.contentWindow) return;
    const imgs = {};
    for (const [k, v] of Object.entries({ ...S.published, ...S.pending })) imgs[k] = v.dataUrl;
    f.contentWindow.postMessage({ type: "cms-preview", data: S.data, imgs, hash: previewHash() }, location.origin);
  }
  window.addEventListener("message", (e) => {
    if (e.origin === location.origin && e.data && e.data.type === "cms-ready") { frameReady = true; pushPreview(); }
  });

  /* ---------------- connect / publish ---------------- */
  function modal(html) {
    const m = $("#a-modal"); $("#a-modal-box").innerHTML = html; m.hidden = false;
    m.onclick = (e) => { if (e.target === m) m.hidden = true; };
    return $("#a-modal-box");
  }
  const closeModal = () => { $("#a-modal").hidden = true; };

  function connectModal() {
    const [owner, name] = S.repo.split("/");
    const url = `https://github.com/settings/personal-access-tokens/new?name=${encodeURIComponent("Site editor")}&description=${encodeURIComponent("Publish from admin.html")}&target_name=${encodeURIComponent(owner)}&contents=write`;
    const box = modal(`<h2>Connect to GitHub</h2>
      <p class="muted">You only do this once per device. It gives this editor permission to publish to your site repo, and nothing else.</p>
      <ol>
        <li><a href="${url}" target="_blank" rel="noopener"><b>Open GitHub's token page ↗</b></a></li>
        <li>Give it a name like <code>Site editor</code> and pick an expiration (for example 1 year).</li>
        <li>Under <b>Repository access</b>, choose <b>Only select repositories</b> → <code>${esc(name)}</code></li>
        <li>Under <b>Permissions → Repository permissions</b>, set <b>Contents</b> to <b>Read and write</b>.</li>
        <li>Click <b>Generate token</b>, copy it, and paste it below.</li>
      </ol>
      <label>Token<input id="a-token" type="password" placeholder="github_pat_..." autocomplete="off"></label>
      <p class="a-help" style="margin:.5rem 0 1rem">It's saved only in this browser. Only connect on your own device.</p>
      <p class="err" id="a-token-err"></p>
      <div class="btn-row" style="justify-content:flex-end"><button class="btn ghost" id="a-cancel">Cancel</button><button class="btn primary" id="a-save">Connect</button></div>`);
    $("#a-cancel", box).onclick = closeModal;
    $("#a-save", box).onclick = async () => {
      const tok = $("#a-token", box).value.trim(), err = $("#a-token-err", box);
      if (!tok) return;
      const prev = S.token; S.token = tok; err.textContent = "Checking…";
      try {
        await gh(api(""));
        ls.set("admin:token", tok); closeModal(); render();
        status("✓ Connected to GitHub", "ok"); setTimeout(refreshStatus, 2000);
      } catch (e) {
        S.token = prev; err.textContent = e.status === 401 ? "GitHub didn't accept that token. Copy it again and paste it in." : e.status === 404 ? `That token can't see ${S.repo}. Make sure you picked that repository.` : "Couldn't connect: " + e.message;
      }
    };
  }

  async function publish() {
    if (!S.token) return connectModal();
    const btn = $("#a-publish"); btn.disabled = true; status("Publishing…");
    try {
      const ref = await gh(api(`/git/ref/heads/${BRANCH}`));
      const head = ref.object.sha;
      const cur = await gh(api(`/contents/${DATA_PATH}?ref=${head}`));
      if (cur.sha !== S.dataSha && !confirm("Your site content was changed somewhere else (for example directly on GitHub) since you opened the editor.\n\nPublishing will replace those changes with what you see here. Continue?")) { refreshStatus(); return; }
      const commit = await gh(api(`/git/commits/${head}`));
      const files = [{ path: DATA_PATH, b64: toB64(serialize(S.data)) }, ...Object.entries(S.pending).map(([path, v]) => ({ path, b64: v.b64 }))];
      const tree = [];
      for (let i = 0; i < files.length; i++) {
        status(`Publishing… uploading ${i + 1} of ${files.length}`);
        const b = await gh(api("/git/blobs"), { method: "POST", body: JSON.stringify({ content: files[i].b64, encoding: "base64" }) });
        tree.push({ path: files[i].path, mode: "100644", type: "blob", sha: b.sha });
      }
      const t = await gh(api("/git/trees"), { method: "POST", body: JSON.stringify({ base_tree: commit.tree.sha, tree }) });
      const c = await gh(api("/git/commits"), { method: "POST", body: JSON.stringify({ message: "Update site content (from site editor)", tree: t.sha, parents: [head] }) });
      await gh(api(`/git/refs/heads/${BRANCH}`), { method: "PATCH", body: JSON.stringify({ sha: c.sha }) });
      S.dataSha = tree[0].sha;
      Object.assign(S.published, S.pending); S.pending = {};
      S.dirty = false; ls.del("admin:draft");
      refreshStatus();
      modal(`<h2>🚀 Published!</h2><p>Your changes are saved to GitHub. The live site updates in about a minute.</p>
        <div class="btn-row" style="justify-content:flex-end"><a class="btn" href="./" target="_blank" rel="noopener">Open live site ↗</a><button class="btn primary" id="a-ok">Keep editing</button></div>`);
      $("#a-ok").onclick = closeModal;
    } catch (e) {
      S.dirty = true; refreshStatus();
      const msg = e.status === 401 ? "Your GitHub token expired or was removed. Connect again in Settings."
        : e.status === 403 || e.status === 404 ? "Your token doesn't have permission to publish. Make a new one with Contents: Read and write for your site repo (Settings → Change token)."
        : e.status === 422 ? "GitHub rejected the update (the site may have changed at the same moment). Reload the editor and try again; your changes are kept as a draft."
        : e.message;
      modal(`<h2>Couldn't publish</h2><p>${esc(msg)}</p><p class="a-help">Nothing was lost: your changes are still here and saved as a draft in this browser.</p>
        <div class="btn-row" style="justify-content:flex-end"><button class="btn primary" id="a-ok">OK</button></div>`);
      $("#a-ok").onclick = closeModal;
    }
  }

  /* ---------------- startup ---------------- */
  async function load() {
    status("Loading your site from GitHub…");
    let src, sha;
    try {
      const f = await gh(api(`/contents/${DATA_PATH}?ref=${BRANCH}`));
      src = fromB64(f.content); sha = f.sha;
    } catch (e) {
      // offline / rate-limited: fall back to the copy served with this page
      const r = await fetch(DATA_PATH + "?t=" + Date.now(), { cache: "no-store" });
      src = await r.text(); sha = null;
      status("Loaded the local copy (couldn't reach GitHub)", "dirty");
    }
    S.data = parseData(src); S.dataSha = sha;

    const draft = ls.get("admin:draft", null);
    if (draft && draft.repo === S.repo && draft.data) {
      const when = new Date(draft.ts).toLocaleString();
      if (confirm(`You have unpublished changes from ${when}.\n\nOK = restore them\nCancel = throw them away`)) {
        S.data = draft.data; S.pending = draft.pending || {}; S.dirty = true;
      } else ls.del("admin:draft");
    }
    refreshStatus();
    render();
    if (!S.token) setTimeout(() => status(S.dirty ? "● Unpublished changes (connect GitHub in Settings to publish)" : "Not connected: you can edit and preview, then connect GitHub to publish", "dirty"), 50);
  }

  $$(".a-side button").forEach((b) => b.onclick = () => { S.section = b.dataset.sec; S.sel = null; render(); });
  $("#a-publish").onclick = publish;
  $$(".a-devices button").forEach((b) => b.onclick = () => {
    $$(".a-devices button").forEach((x) => x.classList.toggle("active", x === b));
    $(".a-frame-wrap").classList.toggle("mobile", b.dataset.dev === "mobile");
  });
  $("#a-preview-toggle").onclick = () => $("#a-preview").classList.add("open");
  $("#a-preview-close").onclick = () => $("#a-preview").classList.remove("open");
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); if (S.dirty) publish(); }
    if (e.key === "Escape") closeModal();
  });
  load().catch((e) => { E().innerHTML = `<div class="empty">Couldn't load the site content: ${esc(e.message)}</div>`; status("Error", "dirty"); });
})();
