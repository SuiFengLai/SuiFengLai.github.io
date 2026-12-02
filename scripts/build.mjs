#!/usr/bin/env node
// Static site builder — Summer Breeze & Sunlit Glass with Video Backdrop,
// Floating Right-Side Dot-Matrix Clock, and Floating Music Player.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  escapeHtml,
  escapeAttr,
  parseFrontmatter,
  renderMarkdown,
  extractPlainText,
  estimateReading,
} from "./markdown.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CONTENT_DIR = path.join(ROOT, "content");
const SRC_DIR = path.join(ROOT, "src");
const PUBLIC_DIR = path.join(ROOT, "public");
const DIST_DIR = path.join(ROOT, "dist");

const CATEGORY_ORDER = ["daily", "notes", "thoughts"];

function loadConfig() {
  const raw = fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8");
  return JSON.parse(raw);
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const m = String(dateStr).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!m) return String(dateStr);
  return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
}

function formatMonthDay(dateStr) {
  if (!dateStr) return "";
  const m = String(dateStr).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!m) return String(dateStr);
  return `${m[2].padStart(2, "0")}月${m[3].padStart(2, "0")}日`;
}

function slugFromFilename(filename) {
  const base = filename.replace(/\.md$/i, "");
  return base
    .toLowerCase()
    .replace(/[^\p{L}\p{N}_-]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeTags(rawTags) {
  if (!rawTags) return [];
  if (Array.isArray(rawTags)) return rawTags.map((t) => String(t).trim()).filter(Boolean);
  return String(rawTags)
    .split(/[,，]/)
    .map((t) => t.trim())
    .filter(Boolean);
}

function collectPosts(config) {
  const posts = [];
  const usedSlugs = new Set();

  for (const folder of CATEGORY_ORDER) {
    const dir = path.join(CONTENT_DIR, folder);
    if (!fs.existsSync(dir)) continue;

    const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const raw = fs.readFileSync(fullPath, "utf8");
      const { data, content } = parseFrontmatter(raw);

      if (data.draft === true) continue;

      const category = CATEGORY_ORDER.includes(data.category) ? data.category : folder;
      const catMeta = config.categories[category] || { label: category, en: category };

      let slug = data.slug ? slugFromFilename(String(data.slug)) : slugFromFilename(file);
      if (usedSlugs.has(slug)) {
        slug = `${category}-${slug}`;
      }
      usedSlugs.add(slug);

      const dateMatch = file.match(/^(\d{4}-\d{2}-\d{2})/);
      const date = String(data.date || (dateMatch ? dateMatch[1] : new Date().toISOString().slice(0, 10)));

      const rendered = renderMarkdown(content);
      const plain = extractPlainText(content);
      const reading = estimateReading(content);
      const summary =
        data.summary && String(data.summary).trim()
          ? String(data.summary).trim()
          : plain.length > 135
          ? `${plain.slice(0, 135)}…`
          : plain;

      posts.push({
        slug,
        url: `/posts/${encodeURIComponent(slug)}/`,
        fileSlug: slug,
        title: String(data.title || file.replace(/\.md$/i, "")),
        date,
        year: date.slice(0, 4) || "未分类",
        category,
        categoryLabel: catMeta.label,
        categoryEn: catMeta.en || category,
        mood: data.mood ? String(data.mood) : "",
        pinned: Boolean(data.pinned),
        tags: normalizeTags(data.tags),
        summary,
        plain,
        html: rendered.html,
        toc: rendered.toc,
        hasMath: rendered.hasMath,
        words: reading.words,
        minutes: reading.minutes,
        isShort: plain.length <= 260 && rendered.toc.length === 0,
      });
    }
  }

  posts.sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    return a.title.localeCompare(b.title, "zh-CN");
  });

  return posts;
}

function loadAboutPage() {
  const aboutPath = path.join(CONTENT_DIR, "about.md");
  if (!fs.existsSync(aboutPath)) {
    return {
      title: "关于",
      subtitle: "",
      html: "<p>编辑 <code>content/about.md</code> 即可更新本页内容。</p>",
      hasMath: false,
    };
  }
  const raw = fs.readFileSync(aboutPath, "utf8");
  const { data, content } = parseFrontmatter(raw);
  const rendered = renderMarkdown(content);
  return {
    title: String(data.title || "关于"),
    subtitle: data.subtitle ? String(data.subtitle) : "",
    html: rendered.html,
    hasMath: rendered.hasMath,
  };
}

function computeStats(posts) {
  const counts = { daily: 0, notes: 0, thoughts: 0 };
  const tagCounts = new Map();
  let totalWords = 0;

  for (const post of posts) {
    if (counts[post.category] !== undefined) counts[post.category]++;
    totalWords += post.words;
    for (const tag of post.tags) {
      tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
    }
  }

  const topTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]);
  return { counts, tagCounts, topTags, totalWords };
}

function renderSidebar(config, posts, stats, activeNav = "") {
  const avatarHtml = config.avatarImage
    ? `<img src="${escapeAttr(config.avatarImage)}" alt="${escapeAttr(config.author)}" />`
    : `<span class="avatar-glyph art-sui">${escapeHtml(config.avatarText || "随")}</span>`;

  return `<aside class="blog-sidebar" aria-label="侧边栏">
    <div class="glass-card author-card">
      <div class="avatar-stage">
        <button type="button" class="avatar-flip-btn" id="avatarFlipBtn" aria-label="点击翻转头像" title="点击翻转头像 ✨">
          <div class="avatar-flip-inner">
            <div class="avatar-face avatar-front">
              ${avatarHtml}
              <span class="avatar-ring" aria-hidden="true"></span>
            </div>
            <div class="avatar-face avatar-back">
              <span class="avatar-back-spark" aria-hidden="true">✦</span>
              <span class="avatar-back-text">${escapeHtml(config.avatarBackText || "随风而来 ✨")}</span>
            </div>
          </div>
        </button>
        <div class="author-status">
          <span class="status-dot" aria-hidden="true"></span>
          <span>${escapeHtml(config.statusText || "随风记录中")}</span>
        </div>
      </div>

      <h2 class="author-name">${escapeHtml(config.author)}</h2>
      <p class="author-bio">${escapeHtml(config.bio)}</p>

      <div class="author-stats">
        <a class="stat-box" href="/archive/">
          <strong>${posts.length}</strong>
          <span>文章</span>
        </a>
        <a class="stat-box" href="/archive/">
          <strong>${stats.topTags.length}</strong>
          <span>标签</span>
        </a>
        <div class="stat-box">
          <strong>${stats.totalWords >= 1000 ? `${(stats.totalWords / 1000).toFixed(1)}k` : stats.totalWords}</strong>
          <span>字数</span>
        </div>
      </div>

      <div class="author-social">
        ${(config.social || [])
          .map((item) => {
            const isExt = /^https?:\/\//i.test(item.url);
            return `<a class="social-pill" href="${escapeAttr(item.url)}"${isExt ? ' target="_blank" rel="noopener noreferrer"' : ""}>${escapeHtml(item.label)}</a>`;
          })
          .join("\n        ")}
      </div>
    </div>

    <div class="glass-card nav-widget-card">
      <div class="widget-title">栏目分类</div>
      <div class="cat-list">
        ${CATEGORY_ORDER.map((key) => {
          const meta = config.categories[key];
          return `<a class="cat-row cat-row-${key}${activeNav === key ? " is-current" : ""}" href="/${key}/">
          <span class="cat-row-left">
            <span class="cat-dot" aria-hidden="true"></span>
            <span>${escapeHtml(meta.label)}</span>
            <small>${escapeHtml(meta.en)}</small>
          </span>
          <span class="cat-count">${stats.counts[key]}</span>
        </a>`;
        }).join("\n        ")}
      </div>
    </div>

    <div class="glass-card tag-widget-card">
      <div class="widget-title">标签云</div>
      <div class="tag-cloud">
        ${stats.topTags
          .slice(0, 16)
          .map(
            ([tag, count]) =>
              `<a class="tag-cloud-item" href="/archive/?tag=${encodeURIComponent(tag)}">#${escapeHtml(tag)} <span>${count}</span></a>`
          )
          .join("\n        ")}
      </div>
    </div>
  </aside>`;
}

function renderLayout({ config, pageTitle, description, activeNav, content, hasMath = false, extraClass = "", canonicalPath = "/" }) {
  const fullTitle = pageTitle ? `${pageTitle} · ${config.title}` : `${config.title} · ${config.subtitle}`;
  const desc = description || config.description;
  const canonical = `${config.siteUrl.replace(/\/$/, "")}${canonicalPath}`;

  const wallpapers = Array.isArray(config.wallpapers) && config.wallpapers.length
    ? config.wallpapers
    : [{ id: "tyndall", label: "丁达尔光", src: "/media/bg-tyndall.mp4" }];
  const wallpapersJson = escapeAttr(JSON.stringify(wallpapers));

  const tracks = Array.isArray(config.music) ? config.music : [];
  const tracksJson = escapeAttr(JSON.stringify(tracks));
  const firstTrack = tracks[0] || { title: "Summer", subtitle: "夏日旋律", src: "" };

  const navItems = [
    { key: "home", label: "首页", href: "/" },
    { key: "daily", label: config.categories.daily.label, href: "/daily/" },
    { key: "notes", label: config.categories.notes.label, href: "/notes/" },
    { key: "thoughts", label: config.categories.thoughts.label, href: "/thoughts/" },
    { key: "archive", label: "归档", href: "/archive/" },
    { key: "about", label: "关于", href: "/about/" },
  ];

  const katexHead = hasMath
    ? `
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" crossorigin="anonymous" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js" crossorigin="anonymous"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" crossorigin="anonymous"
    onload="renderMathInElement(document.body,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});"></script>`
    : "";

  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="${escapeAttr(config.language || "zh-CN")}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeAttr(desc)}" />
  <meta property="og:title" content="${escapeAttr(fullTitle)}" />
  <meta property="og:description" content="${escapeAttr(desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${escapeAttr(canonical)}" />
  <link rel="canonical" href="${escapeAttr(canonical)}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+SC:wght@400;500;600&family=Noto+Serif+SC:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link href="https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&family=Zhi+Mang+Xing&text=%E9%9A%8F&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/assets/styles.css" />${katexHead}
</head>
<body class="${escapeAttr(extraClass)}">
  <div class="video-backdrop" data-wallpapers="${wallpapersJson}" aria-hidden="true">
    <video id="bgVideo" class="bg-video" autoplay muted loop playsinline preload="auto">
      <source src="${escapeAttr(wallpapers[0].src)}" type="video/mp4" />
    </video>
    <div class="bg-scrim"></div>
  </div>

  <div class="reading-progress" id="readingProgress" aria-hidden="true"></div>

  <header class="site-header">
    <div class="header-shell">
      <a class="brand" href="/">
        <span class="brand-seal" aria-hidden="true"><span class="art-sui">${escapeHtml(config.avatarText || "随")}</span></span>
        <span class="brand-name">${escapeHtml(config.title)}</span>
      </a>

      <nav class="site-nav" aria-label="主导航">
        ${navItems
          .map(
            (item) =>
              `<a class="nav-link${activeNav === item.key ? " is-active" : ""}" href="${item.href}">${escapeHtml(item.label)}</a>`
          )
          .join("\n        ")}
      </nav>

      <div class="header-actions">
        <button type="button" class="scene-switch-btn" id="wallpaperSwitchBtn" title="切换动态风景壁纸" aria-label="切换动态风景壁纸">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9z"/></svg>
          <span id="wallpaperLabel">${escapeHtml(wallpapers[0].label)}</span>
        </button>

        <button type="button" class="icon-btn" id="searchOpenBtn" aria-label="站内搜索" title="搜索 (/)">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
          <span class="kbd-hint">/</span>
        </button>
      </div>
    </div>
  </header>

  <main class="site-main">
    ${content}
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="glass-card footer-inner">
        <div class="footer-left">
          <p class="footer-note">${escapeHtml(config.footerNote || "")}</p>
          <p class="footer-meta">&copy; ${year} ${escapeHtml(config.author)} · Powered by Markdown &amp; GitHub Pages</p>
        </div>
        <div class="footer-links">
          ${(config.social || [])
            .map((item) => {
              const isExt = /^https?:\/\//i.test(item.url);
              return `<a href="${escapeAttr(item.url)}"${isExt ? ' target="_blank" rel="noopener noreferrer"' : ""}>${escapeHtml(item.label)}</a>`;
            })
            .join("\n          ")}
        </div>
      </div>
    </div>
  </footer>

  <!-- Floating Right-Side LED Dot-Matrix Particle Clock -->
  <aside class="floating-clock-dock" id="floatingClockDock" aria-label="悬浮 LED 点阵时钟">
    <button type="button" class="floating-dock-pill glass-card" id="clockExpandBtn" hidden aria-label="展开 LED 点阵时钟">
      <span class="pill-led-dot" aria-hidden="true"></span>
      <span id="clockMiniText">--:--</span>
    </button>
    <div class="glass-card floating-clock-card" id="floatingClockCard">
      <div class="floating-clock-head" id="clockDragHandle" title="按住可拖动位置">
        <div class="clock-head-left">
          <span class="pill-led-dot" aria-hidden="true"></span>
          <span class="card-label">LED CLOCK</span>
        </div>
        <div class="clock-head-right">
          <span class="clock-greeting" id="clockGreeting">你好呀</span>
          <button type="button" class="dock-mini-btn" id="clockCollapseBtn" aria-label="收起时钟" title="收起至右侧">—</button>
        </div>
      </div>
      <div class="matrix-clock-stage" title="点击时钟绽放彩色粒子 ✨">
        <canvas id="matrixClockCanvas" class="matrix-clock-canvas" role="img" aria-label="实时 LED 点阵数字时钟"></canvas>
      </div>
      <div class="clock-foot">
        <span class="clock-date" id="liveDate">----.--.--</span>
        <span class="clock-tip">点一下绽放粒子 ✨</span>
      </div>
    </div>
  </aside>

  <!-- Floating Bottom-Left Glass Music Player -->
  <aside class="music-dock" id="musicDock" data-tracks="${tracksJson}" aria-label="音乐播放器">
    <button type="button" class="music-mini-pill glass-card" id="musicExpandBtn" hidden aria-label="展开音乐播放器" title="展开音乐播放器">
      <span class="mini-disc" aria-hidden="true"><span class="art-sui">随</span></span>
      <span class="mini-track-name" id="musicMiniTitle">${escapeHtml(firstTrack.title)}</span>
    </button>

    <div class="glass-card music-card" id="musicCard">
      <div class="music-playlist" id="musicPlaylist" hidden>
        ${tracks
          .map(
            (t, idx) =>
              `<button type="button" class="playlist-row${idx === 0 ? " is-active" : ""}" data-track-index="${idx}"><span class="pl-idx">0${idx + 1}</span><span class="pl-title">${escapeHtml(t.title)}</span><span class="pl-sub">${escapeHtml(t.subtitle || "")}</span></button>`
          )
          .join("\n        ")}
      </div>

      <div class="music-main-row">
        <div class="music-disc" id="musicDisc" aria-hidden="true">
          <span class="disc-core"><span class="art-sui">${escapeHtml(config.avatarText || "随")}</span></span>
        </div>

        <div class="music-info">
          <div class="music-title-row">
            <span class="music-title" id="musicTitle">${escapeHtml(firstTrack.title)}</span>
            <span class="music-eq" aria-hidden="true"><i></i><i></i><i></i></span>
          </div>
          <div class="music-sub" id="musicSub">${escapeHtml(firstTrack.subtitle || "轻音乐")}</div>
        </div>

        <div class="music-controls">
          <button type="button" class="m-btn" id="musicPrevBtn" aria-label="上一首" title="上一首">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>
          </button>
          <button type="button" class="m-btn m-btn-play" id="musicPlayBtn" aria-label="播放或暂停" title="播放 / 暂停">
            <svg class="icon-play" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
            <svg class="icon-pause" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>
          </button>
          <button type="button" class="m-btn" id="musicNextBtn" aria-label="下一首" title="下一首">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M6 18l8.5-6L6 6v12zM16 6h2v12h-2z"/></svg>
          </button>
        </div>
      </div>

      <div class="music-progress-row">
        <span class="music-time" id="musicCurrentTime">0:00</span>
        <input type="range" class="music-seek" id="musicSeek" min="0" max="100" value="0" step="0.1" aria-label="播放进度" />
        <span class="music-time" id="musicDuration">0:00</span>
        <button type="button" class="m-tool-btn" id="musicMuteBtn" aria-label="静音切换" title="静音">
          <svg class="icon-vol-on" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
          <svg class="icon-vol-off" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
        </button>
        <button type="button" class="m-tool-btn" id="musicListBtn" aria-label="播放列表" title="曲目列表">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="16" y2="12"/><line x1="4" y1="17" x2="12" y2="17"/></svg>
        </button>
        <button type="button" class="m-tool-btn" id="musicCollapseBtn" aria-label="收起播放器" title="收起">—</button>
      </div>
    </div>
    <audio id="bgAudio" preload="metadata"></audio>
  </aside>

  <div class="search-modal" id="searchModal" hidden aria-hidden="true" role="dialog" aria-modal="true" aria-label="站内搜索">
    <div class="search-backdrop" data-close-search></div>
    <div class="search-panel glass-card">
      <div class="search-input-wrap">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
        <input type="search" id="searchInput" placeholder="搜索日常、笔记、思考或标签…" autocomplete="off" />
        <button type="button" class="search-esc" data-close-search>ESC</button>
      </div>
      <div class="search-results" id="searchResults">
        <p class="search-empty">输入关键词即可检索全部文章与标签。</p>
      </div>
    </div>
  </div>

  <button type="button" class="back-to-top" id="backToTop" aria-label="回到顶部" hidden>
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>
  </button>

  <script src="/assets/client.js" defer></script>
</body>
</html>`;
}

function renderTagPills(tags, limit = 4) {
  if (!tags || tags.length === 0) return "";
  return `<div class="tag-row">${tags
    .slice(0, limit)
    .map((tag) => `<a class="tag-pill" href="/archive/?tag=${encodeURIComponent(tag)}">#${escapeHtml(tag)}</a>`)
    .join("")}</div>`;
}

function renderPostCard(post) {
  const pinnedBadge = post.pinned ? `<span class="meta-pinned">置顶</span>` : "";
  const moodBadge = post.mood ? `<span class="meta-mood">${escapeHtml(post.mood)}</span>` : "";

  return `<article class="glass-card post-card post-card-${escapeAttr(post.category)}" data-category="${escapeAttr(post.category)}">
    <div class="post-card-accent" aria-hidden="true"></div>
    <div class="post-card-body">
      <div class="post-card-meta">
        <a class="cat-badge cat-${escapeAttr(post.category)}" href="/${escapeAttr(post.category)}/">${escapeHtml(post.categoryLabel)}</a>
        <time datetime="${escapeAttr(post.date)}">${escapeHtml(formatDate(post.date))}</time>
        <span class="meta-dot">·</span>
        <span>${post.words} 字</span>
        <span class="meta-dot">·</span>
        <span>${post.minutes} 分钟</span>
        ${moodBadge}
        ${pinnedBadge}
      </div>
      <h3 class="post-card-title">
        <a href="${escapeAttr(post.url)}">
          <span>${escapeHtml(post.title)}</span>
          <span class="title-arrow" aria-hidden="true">→</span>
        </a>
      </h3>
      <p class="post-card-summary">${escapeHtml(post.summary)}</p>
      ${renderTagPills(post.tags)}
    </div>
  </article>`;
}

function renderHomePage(config, posts, stats) {
  const orderedPosts = [...posts].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.date.localeCompare(a.date);
  });

  const taglinesJson = escapeAttr(JSON.stringify(config.taglines || [config.subtitle]));
  const quotesJson = escapeAttr(JSON.stringify(config.quotes || [{ text: config.footerNote, from: config.author }]));
  const firstQuote = (config.quotes && config.quotes[0]) || { text: config.footerNote, from: config.author };

  const content = `
  <section class="hero-section">
    <div class="container">
      <div class="glass-card hero-banner">
        <div class="hero-sunbeam" aria-hidden="true"></div>
        <div class="hero-inner">
          <div class="hero-kicker">
            <span class="kicker-dot" aria-hidden="true"></span>
            <span>SUMMER BREEZE · ${escapeHtml(config.title.toUpperCase())}</span>
          </div>
          <h1 class="hero-title">你好，欢迎来到 <span class="hero-accent">${escapeHtml(config.title)}</span> 的清风小窝</h1>
          <p class="hero-typewriter" data-typewriter="${taglinesJson}">
            <span class="typewriter-text">${escapeHtml((config.taglines && config.taglines[0]) || config.subtitle)}</span><span class="typewriter-cursor" aria-hidden="true"></span>
          </p>

          <div class="led-nav-row" aria-label="快捷入口">
            <a class="led-btn led-daily" href="/daily/">
              <span class="led-dot" aria-hidden="true"></span>
              <span>日常</span>
              <small>${stats.counts.daily}</small>
            </a>
            <a class="led-btn led-notes" href="/notes/">
              <span class="led-dot" aria-hidden="true"></span>
              <span>笔记</span>
              <small>${stats.counts.notes}</small>
            </a>
            <a class="led-btn led-thoughts" href="/thoughts/">
              <span class="led-dot" aria-hidden="true"></span>
              <span>思考</span>
              <small>${stats.counts.thoughts}</small>
            </a>
            <a class="led-btn led-about" href="/about/">
              <span class="led-dot" aria-hidden="true"></span>
              <span>关于我</span>
            </a>
          </div>

          <div class="quote-strip" data-quotes="${quotesJson}">
            <span class="quote-badge">一言</span>
            <p class="quote-text" id="quoteText">「${escapeHtml(firstQuote.text)}」</p>
            <span class="quote-from" id="quoteFrom">—— ${escapeHtml(firstQuote.from || config.author)}</span>
            <button type="button" class="quote-refresh" id="quoteRefreshBtn" aria-label="换一句" title="换一句">↻</button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="workspace-section">
    <div class="container blog-shell">
      ${renderSidebar(config, posts, stats, "home")}

      <div class="blog-main">
        <div class="glass-card filter-bar">
          <div class="filter-bar-left">
            <h2 class="section-heading">最新文章</h2>
            <span class="section-count">共 ${posts.length} 篇</span>
          </div>
          <div class="filter-tabs" role="tablist" aria-label="按栏目筛选">
            <button type="button" class="filter-tab is-active" data-filter="all" role="tab" aria-selected="true">全部</button>
            <button type="button" class="filter-tab" data-filter="daily" role="tab" aria-selected="false">日常</button>
            <button type="button" class="filter-tab" data-filter="notes" role="tab" aria-selected="false">笔记</button>
            <button type="button" class="filter-tab" data-filter="thoughts" role="tab" aria-selected="false">思考</button>
          </div>
        </div>

        <div class="post-list" id="homePostList">
          ${orderedPosts.map(renderPostCard).join("\n")}
        </div>
      </div>
    </div>
  </section>`;

  return renderLayout({
    config,
    pageTitle: "",
    description: config.description,
    activeNav: "home",
    content,
    canonicalPath: "/",
  });
}

function renderDailyPage(config, posts, stats) {
  const cat = config.categories.daily;
  const dailyPosts = posts.filter((p) => p.category === "daily");

  const entriesHtml = dailyPosts.length
    ? dailyPosts
        .map(
          (post) => `<article class="glass-card journal-entry">
        <div class="journal-head">
          <div class="journal-date-pill">
            <time datetime="${escapeAttr(post.date)}">${escapeHtml(post.year)} · ${escapeHtml(formatMonthDay(post.date))}</time>
          </div>
          ${post.mood ? `<span class="meta-mood">${escapeHtml(post.mood)}</span>` : ""}
        </div>
        <h2 class="journal-title"><a href="${escapeAttr(post.url)}">${escapeHtml(post.title)}</a></h2>
        ${
          post.isShort
            ? `<div class="prose prose-compact">${post.html}</div>`
            : `<p class="post-card-summary">${escapeHtml(post.summary)}</p><a class="read-more" href="${escapeAttr(post.url)}">展开全文 →</a>`
        }
        ${renderTagPills(post.tags)}
      </article>`
        )
        .join("\n")
    : `<div class="glass-card empty-state">还没有日常记录，在 <code>content/daily/</code> 下新建一篇 Markdown 开始吧。</div>`;

  const content = `
  <section class="workspace-section page-top-gap">
    <div class="container blog-shell">
      ${renderSidebar(config, posts, stats, "daily")}
      <div class="blog-main">
        <header class="glass-card section-hero section-hero-daily">
          <div class="section-eyebrow">DAILY · 日常碎片</div>
          <h1 class="page-title">${escapeHtml(cat.label)}</h1>
          <p class="page-desc">${escapeHtml(cat.description)}</p>
        </header>
        <div class="journal-stream">
          ${entriesHtml}
        </div>
      </div>
    </div>
  </section>`;

  return renderLayout({
    config,
    pageTitle: cat.label,
    description: cat.description,
    activeNav: "daily",
    content,
    canonicalPath: "/daily/",
  });
}

function renderNotesPage(config, posts, stats) {
  const cat = config.categories.notes;
  const notePosts = posts.filter((p) => p.category === "notes");
  const tags = [...new Set(notePosts.flatMap((p) => p.tags))];

  const tagBar = tags.length
    ? `<div class="glass-card tag-filter-bar" data-tag-filter-group>
        <button type="button" class="filter-chip is-active" data-tag-filter="all">全部 (${notePosts.length})</button>
        ${tags.map((t) => `<button type="button" class="filter-chip" data-tag-filter="${escapeAttr(t)}">#${escapeHtml(t)}</button>`).join("")}
      </div>`
    : "";

  const listHtml = notePosts.length
    ? notePosts
        .map(
          (post) => `<article class="glass-card note-item" data-tags="${escapeAttr(post.tags.join(","))}">
        <div class="note-item-main">
          <div class="post-card-meta">
            <time datetime="${escapeAttr(post.date)}">${escapeHtml(formatDate(post.date))}</time>
            <span class="meta-dot">·</span>
            <span>${post.words} 字</span>
            <span class="meta-dot">·</span>
            <span>${post.minutes} 分钟</span>
          </div>
          <h2 class="note-item-title"><a href="${escapeAttr(post.url)}">${escapeHtml(post.title)}</a></h2>
          <p class="note-item-summary">${escapeHtml(post.summary)}</p>
          ${renderTagPills(post.tags, 6)}
        </div>
      </article>`
        )
        .join("\n")
    : `<div class="glass-card empty-state">还没有笔记，在 <code>content/notes/</code> 下新建 Markdown 即可。</div>`;

  const content = `
  <section class="workspace-section page-top-gap">
    <div class="container blog-shell">
      ${renderSidebar(config, posts, stats, "notes")}
      <div class="blog-main">
        <header class="glass-card section-hero section-hero-notes">
          <div class="section-eyebrow">NOTES · 知识与备忘</div>
          <h1 class="page-title">${escapeHtml(cat.label)}</h1>
          <p class="page-desc">${escapeHtml(cat.description)}</p>
        </header>
        ${tagBar}
        <div class="notes-list" data-tag-filter-list>
          ${listHtml}
        </div>
      </div>
    </div>
  </section>`;

  return renderLayout({
    config,
    pageTitle: cat.label,
    description: cat.description,
    activeNav: "notes",
    content,
    canonicalPath: "/notes/",
  });
}

function renderThoughtsPage(config, posts, stats) {
  const cat = config.categories.thoughts;
  const thoughtPosts = posts.filter((p) => p.category === "thoughts");

  const listHtml = thoughtPosts.length
    ? thoughtPosts
        .map(
          (post) => `<article class="glass-card essay-card">
        <div class="post-card-meta">
          <span class="cat-badge cat-thoughts">${escapeHtml(cat.label)}</span>
          <time datetime="${escapeAttr(post.date)}">${escapeHtml(formatDate(post.date))}</time>
          <span class="meta-dot">·</span>
          <span>约 ${post.words} 字</span>
          <span class="meta-dot">·</span>
          <span>${post.minutes} 分钟阅读</span>
        </div>
        <h2 class="essay-title"><a href="${escapeAttr(post.url)}">${escapeHtml(post.title)}</a></h2>
        <p class="essay-summary">${escapeHtml(post.summary)}</p>
        <div class="essay-footer">
          ${renderTagPills(post.tags)}
          <a class="read-more" href="${escapeAttr(post.url)}">阅读全文 →</a>
        </div>
      </article>`
        )
        .join("\n")
    : `<div class="glass-card empty-state">还没有思考文章，在 <code>content/thoughts/</code> 下写下第一篇随笔吧。</div>`;

  const content = `
  <section class="workspace-section page-top-gap">
    <div class="container blog-shell">
      ${renderSidebar(config, posts, stats, "thoughts")}
      <div class="blog-main">
        <header class="glass-card section-hero section-hero-thoughts">
          <div class="section-eyebrow">THOUGHTS · 随笔与沉思</div>
          <h1 class="page-title">${escapeHtml(cat.label)}</h1>
          <p class="page-desc">${escapeHtml(cat.description)}</p>
        </header>
        <div class="essay-list">
          ${listHtml}
        </div>
      </div>
    </div>
  </section>`;

  return renderLayout({
    config,
    pageTitle: cat.label,
    description: cat.description,
    activeNav: "thoughts",
    content,
    canonicalPath: "/thoughts/",
  });
}

function renderArchivePage(config, posts, stats) {
  const byYear = new Map();
  for (const post of posts) {
    if (!byYear.has(post.year)) byYear.set(post.year, []);
    byYear.get(post.year).push(post);
  }

  const yearsHtml = [...byYear.entries()]
    .map(
      ([year, items]) => `<section class="glass-card archive-year-group" data-archive-year>
      <h2 class="archive-year">${escapeHtml(year)} <span class="archive-year-count">${items.length} 篇</span></h2>
      <ul class="archive-list">
        ${items
          .map(
            (post) => `<li class="archive-item" data-tags="${escapeAttr(post.tags.join(","))}">
          <time class="archive-date" datetime="${escapeAttr(post.date)}">${escapeHtml(post.date.slice(5))}</time>
          <a class="cat-badge cat-${escapeAttr(post.category)}" href="/${escapeAttr(post.category)}/">${escapeHtml(post.categoryLabel)}</a>
          <a class="archive-link" href="${escapeAttr(post.url)}">${escapeHtml(post.title)}</a>
        </li>`
          )
          .join("\n")}
      </ul>
    </section>`
    )
    .join("\n");

  const content = `
  <section class="workspace-section page-top-gap">
    <div class="container blog-shell">
      ${renderSidebar(config, posts, stats, "archive")}
      <div class="blog-main">
        <header class="glass-card section-hero">
          <div class="section-eyebrow">ARCHIVE · 时光轴与标签</div>
          <h1 class="page-title">归档</h1>
          <p class="page-desc">按时间线与标签检索全部 ${posts.length} 篇记录。</p>
        </header>

        <div class="glass-card tag-filter-bar" id="archiveTagBar">
          <button type="button" class="filter-chip is-active" data-archive-tag="all">全部 (${posts.length})</button>
          ${stats.topTags
            .map(
              ([tag, count]) =>
                `<button type="button" class="filter-chip" data-archive-tag="${escapeAttr(tag)}">#${escapeHtml(tag)} <span>${count}</span></button>`
            )
            .join("")}
        </div>

        <div id="archiveActiveNotice" class="archive-notice" hidden></div>
        <div id="archiveContainer" class="archive-stack">
          ${yearsHtml}
        </div>
      </div>
    </div>
  </section>`;

  return renderLayout({
    config,
    pageTitle: "归档",
    description: "按年份与标签归档全部日常、笔记与思考。",
    activeNav: "archive",
    content,
    canonicalPath: "/archive/",
  });
}

function renderAboutPage(config, about, posts, stats) {
  const content = `
  <section class="workspace-section page-top-gap">
    <div class="container blog-shell">
      ${renderSidebar(config, posts, stats, "about")}
      <div class="blog-main">
        <header class="glass-card section-hero">
          <div class="section-eyebrow">ABOUT · 关于小窝</div>
          <h1 class="page-title">${escapeHtml(about.title)}</h1>
          ${about.subtitle ? `<p class="page-desc">${escapeHtml(about.subtitle)}</p>` : ""}
        </header>
        <article class="glass-card prose about-prose">
          ${about.html}
        </article>
      </div>
    </div>
  </section>`;

  return renderLayout({
    config,
    pageTitle: about.title,
    description: config.bio,
    activeNav: "about",
    content,
    hasMath: about.hasMath,
    canonicalPath: "/about/",
  });
}

function renderPostPage(config, post, prevPost, nextPost) {
  const hasToc = post.toc.length >= 2;

  const tocHtml = hasToc
    ? `<aside class="post-toc" aria-label="文章目录">
        <div class="glass-card toc-inner">
          <div class="toc-title">目录导航</div>
          <nav class="toc-nav">
            ${post.toc
              .map(
                (item) =>
                  `<a class="toc-link toc-l${item.level}" href="#${escapeAttr(item.id)}">${escapeHtml(item.text)}</a>`
              )
              .join("\n            ")}
          </nav>
        </div>
      </aside>`
    : "";

  const prevNextHtml =
    prevPost || nextPost
      ? `<nav class="post-pager" aria-label="上下篇导航">
        ${
          nextPost
            ? `<a class="glass-card pager-card pager-prev" href="${escapeAttr(nextPost.url)}"><span class="pager-label">← 较新一篇</span><span class="pager-title">${escapeHtml(nextPost.title)}</span></a>`
            : `<div></div>`
        }
        ${
          prevPost
            ? `<a class="glass-card pager-card pager-next" href="${escapeAttr(prevPost.url)}"><span class="pager-label">较早一篇 →</span><span class="pager-title">${escapeHtml(prevPost.title)}</span></a>`
            : `<div></div>`
        }
      </nav>`
      : "";

  const content = `
  <section class="post-section page-top-gap">
    <div class="container ${hasToc ? "post-layout-with-toc" : "container-narrow"}">
      <div class="post-column">
        <article class="glass-card post-article">
          <header class="post-header">
            <div class="post-breadcrumb">
              <a href="/">首页</a>
              <span>/</span>
              <a href="/${escapeAttr(post.category)}/">${escapeHtml(post.categoryLabel)}</a>
            </div>
            <h1 class="post-title">${escapeHtml(post.title)}</h1>
            <div class="post-meta">
              <a class="cat-badge cat-${escapeAttr(post.category)}" href="/${escapeAttr(post.category)}/">${escapeHtml(post.categoryLabel)}</a>
              <time datetime="${escapeAttr(post.date)}">${escapeHtml(formatDate(post.date))}</time>
              <span class="meta-dot">·</span>
              <span>约 ${post.words} 字</span>
              <span class="meta-dot">·</span>
              <span>预计阅读 ${post.minutes} 分钟</span>
              ${post.mood ? `<span class="meta-mood">${escapeHtml(post.mood)}</span>` : ""}
            </div>
            ${renderTagPills(post.tags, 10)}
          </header>

          <div class="prose post-body">
            ${post.html}
          </div>

          <footer class="post-footer-bar">
            <a class="back-link" href="/${escapeAttr(post.category)}/">← 返回「${escapeHtml(post.categoryLabel)}」</a>
          </footer>
        </article>
        ${prevNextHtml}
      </div>
      ${tocHtml}
    </div>
  </section>`;

  return renderLayout({
    config,
    pageTitle: post.title,
    description: post.summary,
    activeNav: post.category,
    content,
    hasMath: post.hasMath,
    extraClass: "is-post-page",
    canonicalPath: post.url,
  });
}

function renderNotFoundPage(config) {
  const content = `
  <section class="page-section page-top-gap">
    <div class="container container-narrow">
      <div class="glass-card not-found">
        <div class="not-found-code">404</div>
        <h1>这阵风吹向了未知的角落</h1>
        <p>你访问的链接可能已经移动或不存在，可以回到首页或按 <code>/</code> 搜一下。</p>
        <div class="led-nav-row" style="justify-content:center; margin-top: 1.5rem;">
          <a class="led-btn led-notes" href="/">回到首页</a>
          <a class="led-btn led-thoughts" href="/archive/">查看归档</a>
        </div>
      </div>
    </div>
  </section>`;

  return renderLayout({
    config,
    pageTitle: "页面未找到",
    description: "404 Not Found",
    activeNav: "",
    content,
    canonicalPath: "/404.html",
  });
}

function renderSitemap(config, posts) {
  const base = config.siteUrl.replace(/\/$/, "");
  const staticPaths = ["/", "/daily/", "/notes/", "/thoughts/", "/archive/", "/about/"];
  const urls = [
    ...staticPaths.map((p) => `  <url><loc>${escapeHtml(base + p)}</loc></url>`),
    ...posts.map(
      (post) => `  <url><loc>${escapeHtml(base + post.url)}</loc><lastmod>${escapeHtml(post.date)}</lastmod></url>`
    ),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;
}

function writeOut(relPath, content) {
  const target = path.join(DIST_DIR, relPath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, "utf8");
}

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

export function buildSite() {
  const start = Date.now();
  const config = loadConfig();
  const posts = collectPosts(config);
  const about = loadAboutPage();
  const stats = computeStats(posts);

  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  // Static assets
  fs.mkdirSync(path.join(DIST_DIR, "assets"), { recursive: true });
  fs.copyFileSync(path.join(SRC_DIR, "styles.css"), path.join(DIST_DIR, "assets", "styles.css"));
  fs.copyFileSync(path.join(SRC_DIR, "client.js"), path.join(DIST_DIR, "assets", "client.js"));
  fs.copyFileSync(path.join(SRC_DIR, "favicon.svg"), path.join(DIST_DIR, "favicon.svg"));
  copyDirRecursive(PUBLIC_DIR, DIST_DIR);

  // Core pages
  writeOut("index.html", renderHomePage(config, posts, stats));
  writeOut("daily/index.html", renderDailyPage(config, posts, stats));
  writeOut("notes/index.html", renderNotesPage(config, posts, stats));
  writeOut("thoughts/index.html", renderThoughtsPage(config, posts, stats));
  writeOut("archive/index.html", renderArchivePage(config, posts, stats));
  writeOut("about/index.html", renderAboutPage(config, about, posts, stats));
  writeOut("404.html", renderNotFoundPage(config));

  // Individual post pages (posts are newest-first)
  for (let i = 0; i < posts.length; i++) {
    const post = posts[i];
    const newer = i > 0 ? posts[i - 1] : null;
    const older = i < posts.length - 1 ? posts[i + 1] : null;
    writeOut(`posts/${post.fileSlug}/index.html`, renderPostPage(config, post, older, newer));
  }

  // Search index, Sitemap, .nojekyll (no RSS feed)
  const searchIndex = posts.map((p) => ({
    title: p.title,
    url: p.url,
    category: p.category,
    categoryLabel: p.categoryLabel,
    date: p.date,
    tags: p.tags,
    summary: p.summary,
    excerpt: p.plain.slice(0, 400),
  }));
  writeOut("search-index.json", JSON.stringify(searchIndex));
  writeOut("sitemap.xml", renderSitemap(config, posts));
  writeOut(".nojekyll", "");

  const elapsed = Date.now() - start;
  console.log(`Built ${posts.length} posts into dist/ in ${elapsed}ms.`);
}

const isDirect = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) {
  buildSite();
}
