// Client interactivity: Theme toggle, Hue customizer, Typewriter, 3D Avatar flip,
// Live clock, Hitokoto quote switcher, Search modal, Filters, TOC scroll-spy, Copy code.

(function () {
  const root = document.documentElement;

  // 1. Dark / Light theme toggle
  const themeBtn = document.getElementById("themeToggleBtn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch {}
    });
  }

  // 2. Live Theme Hue Customizer (Fuwari / Ethereal signature)
  const hueToggleBtn = document.getElementById("hueToggleBtn");
  const huePopover = document.getElementById("huePopover");
  const hueSlider = document.getElementById("hueSlider");
  const hueValueText = document.getElementById("hueValueText");
  const hueResetBtn = document.getElementById("hueResetBtn");

  function applyHue(val, persist = true) {
    const num = Math.max(0, Math.min(360, Math.round(Number(val) || 215)));
    root.style.setProperty("--hue", String(num));
    if (hueSlider) hueSlider.value = String(num);
    if (hueValueText) hueValueText.textContent = String(num);
    if (persist) {
      try {
        localStorage.setItem("themeHue", String(num));
      } catch {}
    }
  }

  try {
    const savedHue = localStorage.getItem("themeHue");
    if (savedHue !== null && !isNaN(Number(savedHue))) {
      applyHue(savedHue, false);
    }
  } catch {}

  if (hueToggleBtn && huePopover) {
    hueToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = huePopover.hidden;
      huePopover.hidden = !willOpen;
      hueToggleBtn.setAttribute("aria-expanded", String(willOpen));
    });

    huePopover.addEventListener("click", (e) => e.stopPropagation());

    document.addEventListener("click", () => {
      if (!huePopover.hidden) {
        huePopover.hidden = true;
        hueToggleBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  if (hueSlider) {
    hueSlider.addEventListener("input", (e) => applyHue(e.target.value, true));
  }

  if (hueResetBtn) {
    hueResetBtn.addEventListener("click", () => {
      applyHue(hueResetBtn.dataset.defaultHue || 215, true);
    });
  }

  document.querySelectorAll("[data-hue-preset]").forEach((btn) => {
    btn.addEventListener("click", () => applyHue(btn.dataset.huePreset, true));
  });

  // 3. 3D Flip Avatar (Tech-Home signature)
  const avatarBtn = document.getElementById("avatarFlipBtn");
  if (avatarBtn) {
    avatarBtn.addEventListener("click", () => {
      avatarBtn.classList.toggle("is-flipped");
    });
  }

  // 4. Typewriter rotating tagline (Stalux signature)
  const typewriterEl = document.querySelector("[data-typewriter]");
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typewriterEl && !reduceMotion) {
    try {
      const lines = JSON.parse(typewriterEl.dataset.typewriter || "[]");
      const textSpan = typewriterEl.querySelector(".typewriter-text");
      if (textSpan && Array.isArray(lines) && lines.length > 1) {
        let lineIdx = 0;
        let charIdx = lines[0].length;
        let deleting = false;

        const tick = () => {
          const current = lines[lineIdx];
          if (!deleting) {
            charIdx++;
            textSpan.textContent = current.slice(0, charIdx);
            if (charIdx >= current.length) {
              deleting = true;
              setTimeout(tick, 2800);
              return;
            }
            setTimeout(tick, 75);
          } else {
            charIdx--;
            textSpan.textContent = current.slice(0, charIdx);
            if (charIdx <= 0) {
              deleting = false;
              lineIdx = (lineIdx + 1) % lines.length;
              setTimeout(tick, 380);
              return;
            }
            setTimeout(tick, 38);
          }
        };
        setTimeout(() => {
          deleting = true;
          tick();
        }, 2800);
      }
    } catch {}
  }

  // 5. Hitokoto / Quote Switcher
  const quoteStrip = document.querySelector("[data-quotes]");
  const quoteText = document.getElementById("quoteText");
  const quoteFrom = document.getElementById("quoteFrom");
  const quoteRefreshBtn = document.getElementById("quoteRefreshBtn");
  if (quoteStrip && quoteText && quoteFrom && quoteRefreshBtn) {
    try {
      const quotes = JSON.parse(quoteStrip.dataset.quotes || "[]");
      if (Array.isArray(quotes) && quotes.length > 1) {
        let qIdx = 0;
        const showQuote = (idx) => {
          const q = quotes[idx];
          quoteText.textContent = `「${q.text}」`;
          quoteFrom.textContent = `—— ${q.from || "随记"}`;
        };
        quoteRefreshBtn.addEventListener("click", () => {
          qIdx = (qIdx + 1) % quotes.length;
          showQuote(qIdx);
        });
      }
    } catch {}
  }

  // 6. Live Local Clock Widget
  const clockEl = document.getElementById("liveClock");
  const dateEl = document.getElementById("liveDate");
  const greetingEl = document.getElementById("clockGreeting");
  if (clockEl && dateEl) {
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    const pad = (n) => String(n).padStart(2, "0");
    const updateClock = () => {
      const now = new Date();
      const h = now.getHours();
      clockEl.textContent = `${pad(h)}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      dateEl.textContent = `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())} · ${weekdays[now.getDay()]}`;
      if (greetingEl) {
        if (h < 6) greetingEl.textContent = "夜深了，早点休息";
        else if (h < 11) greetingEl.textContent = "早安，新的一天";
        else if (h < 14) greetingEl.textContent = "午安，歇一会儿吧";
        else if (h < 18) greetingEl.textContent = "下午好，来杯咖啡";
        else greetingEl.textContent = "晚安，慢慢沉淀";
      }
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  // 7. Home Category Filter Tabs
  const homeList = document.getElementById("homePostList");
  const filterTabs = document.querySelectorAll(".filter-tab[data-filter]");
  if (homeList && filterTabs.length) {
    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const filter = tab.dataset.filter;
        filterTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        homeList.querySelectorAll(".post-card").forEach((card) => {
          const show = filter === "all" || card.dataset.category === filter;
          card.style.display = show ? "" : "none";
        });
      });
    });
  }

  // 8. Notes Tag Filter
  const notesGroup = document.querySelector("[data-tag-filter-group]");
  const notesList = document.querySelector("[data-tag-filter-list]");
  if (notesGroup && notesList) {
    const chips = notesGroup.querySelectorAll("[data-tag-filter]");
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const target = chip.dataset.tagFilter;
        chips.forEach((c) => c.classList.toggle("is-active", c === chip));
        notesList.querySelectorAll(".note-item").forEach((item) => {
          const tags = (item.dataset.tags || "").split(",").filter(Boolean);
          item.style.display = target === "all" || tags.includes(target) ? "" : "none";
        });
      });
    });
  }

  // 9. Archive Tag Filter + ?tag= URL param support
  const archiveBar = document.getElementById("archiveTagBar");
  const archiveContainer = document.getElementById("archiveContainer");
  const archiveNotice = document.getElementById("archiveActiveNotice");
  if (archiveBar && archiveContainer) {
    const chips = archiveBar.querySelectorAll("[data-archive-tag]");
    const applyArchiveTag = (tag) => {
      chips.forEach((c) => c.classList.toggle("is-active", c.dataset.archiveTag === tag));
      let visibleCount = 0;
      archiveContainer.querySelectorAll("[data-archive-year]").forEach((group) => {
        let groupVisible = 0;
        group.querySelectorAll(".archive-item").forEach((item) => {
          const tags = (item.dataset.tags || "").split(",").filter(Boolean);
          const match = tag === "all" || tags.includes(tag);
          item.style.display = match ? "" : "none";
          if (match) {
            groupVisible++;
            visibleCount++;
          }
        });
        group.style.display = groupVisible > 0 ? "" : "none";
      });
      if (archiveNotice) {
        if (tag === "all") {
          archiveNotice.hidden = true;
        } else {
          archiveNotice.hidden = false;
          archiveNotice.textContent = `当前筛选标签：#${tag}（共 ${visibleCount} 篇）`;
        }
      }
    };

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const tag = chip.dataset.archiveTag;
        applyArchiveTag(tag);
        const url = new URL(window.location.href);
        if (tag === "all") url.searchParams.delete("tag");
        else url.searchParams.set("tag", tag);
        history.replaceState(null, "", url.toString());
      });
    });

    const initialTag = new URLSearchParams(window.location.search).get("tag");
    if (initialTag) applyArchiveTag(initialTag);
  }

  // 10. Instant Client-Side Search Modal
  const searchModal = document.getElementById("searchModal");
  const searchOpenBtn = document.getElementById("searchOpenBtn");
  const searchInput = document.getElementById("searchInput");
  const searchResults = document.getElementById("searchResults");
  let searchData = null;

  async function ensureSearchData() {
    if (searchData) return searchData;
    try {
      const res = await fetch("/search-index.json");
      searchData = await res.json();
    } catch {
      searchData = [];
    }
    return searchData;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function openSearch() {
    if (!searchModal) return;
    searchModal.hidden = false;
    searchModal.setAttribute("aria-hidden", "false");
    ensureSearchData();
    setTimeout(() => searchInput && searchInput.focus(), 30);
  }

  function closeSearch() {
    if (!searchModal) return;
    searchModal.hidden = true;
    searchModal.setAttribute("aria-hidden", "true");
  }

  if (searchOpenBtn) searchOpenBtn.addEventListener("click", openSearch);
  document.querySelectorAll("[data-close-search]").forEach((el) => el.addEventListener("click", closeSearch));

  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable;
    if ((e.key === "/" && !isTyping) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
      e.preventDefault();
      openSearch();
    } else if (e.key === "Escape") {
      closeSearch();
    }
  });

  if (searchInput && searchResults) {
    searchInput.addEventListener("input", async () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        searchResults.innerHTML = '<p class="search-empty">输入关键词即可检索全部文章与标签。</p>';
        return;
      }
      const items = await ensureSearchData();
      const hits = items.filter((item) => {
        const hay = `${item.title} ${item.categoryLabel} ${(item.tags || []).join(" ")} ${item.summary} ${item.excerpt}`.toLowerCase();
        return hay.includes(q);
      });
      if (hits.length === 0) {
        searchResults.innerHTML = `<p class="search-empty">没有找到包含「${escapeHtml(searchInput.value.trim())}」的内容。</p>`;
        return;
      }
      searchResults.innerHTML = hits
        .slice(0, 12)
        .map(
          (item) => `<a class="search-hit" href="${escapeHtml(item.url)}">
          <div class="search-hit-head">
            <span class="cat-badge cat-${escapeHtml(item.category)}">${escapeHtml(item.categoryLabel)}</span>
            <span class="search-hit-title">${escapeHtml(item.title)}</span>
          </div>
          <p class="search-hit-desc">${escapeHtml(item.summary)}</p>
        </a>`
        )
        .join("");
    });
  }

  // 11. Copy Code Button
  document.querySelectorAll("[data-copy-code]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const block = btn.closest(".code-block");
      if (!block) return;
      const lines = [...block.querySelectorAll(".line-txt")].map((el) => el.textContent);
      const text = lines.length ? lines.join("\n") : block.querySelector("code")?.textContent || "";
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = "已复制 ✓";
        setTimeout(() => {
          btn.textContent = orig;
        }, 1600);
      } catch {
        btn.textContent = "复制失败";
      }
    });
  });

  // 12. Reading Progress Bar, Back-to-Top, TOC Scroll Spy
  const progressBar = document.getElementById("readingProgress");
  const backToTop = document.getElementById("backToTop");
  const tocLinks = [...document.querySelectorAll(".toc-link")];
  const tocTargets = tocLinks
    .map((link) => {
      const id = decodeURIComponent((link.getAttribute("href") || "").slice(1));
      return { link, el: document.getElementById(id) };
    })
    .filter((item) => item.el);

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && document.body.classList.contains("is-post-page") && docHeight > 0) {
      progressBar.style.width = `${Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))}%`;
    }
    if (backToTop) {
      backToTop.hidden = scrollTop < 260;
    }
    if (tocTargets.length) {
      let current = tocTargets[0];
      for (const item of tocTargets) {
        if (item.el.getBoundingClientRect().top <= 130) {
          current = item;
        }
      }
      tocLinks.forEach((l) => l.classList.toggle("is-active", l === current.link));
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }
})();
