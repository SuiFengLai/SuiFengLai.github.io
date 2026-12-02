// Client interactivity: Dual Video Wallpaper Switcher, Typewriter, 3D Avatar Flip,
// Floating Right-Side Draggable/Collapsible Canvas 2D LED Dot-Matrix Particle Clock,
// Floating Bottom-Left Glass Music Player, Search Modal, Filters, TOC Scroll-Spy, Copy Code.

(function () {
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Video Wallpaper Switcher (Tyndall Rays / Lone Tree)
  const videoBackdrop = document.querySelector(".video-backdrop");
  const bgVideo = document.getElementById("bgVideo");
  const wallpaperBtn = document.getElementById("wallpaperSwitchBtn");
  const wallpaperLabel = document.getElementById("wallpaperLabel");

  if (videoBackdrop && bgVideo) {
    try {
      const wallpapers = JSON.parse(videoBackdrop.dataset.wallpapers || "[]");
      if (Array.isArray(wallpapers) && wallpapers.length > 0) {
        let wpIdx = 0;
        try {
          const savedId = localStorage.getItem("wallpaperId");
          const found = wallpapers.findIndex((w) => w.id === savedId);
          if (found !== -1) wpIdx = found;
        } catch {}

        const applyWallpaper = (idx, animate = false) => {
          const wp = wallpapers[idx];
          if (!wp) return;
          if (wallpaperLabel) wallpaperLabel.textContent = wp.label;
          const currentSrc = bgVideo.getAttribute("data-src") || "";
          if (currentSrc === wp.src) return;

          const swap = () => {
            bgVideo.setAttribute("data-src", wp.src);
            bgVideo.src = wp.src;
            bgVideo.load();
            const playPromise = bgVideo.play();
            if (playPromise && playPromise.catch) playPromise.catch(() => {});
          };

          if (animate) {
            bgVideo.classList.add("is-switching");
            setTimeout(() => {
              swap();
              bgVideo.oncanplay = () => {
                bgVideo.classList.remove("is-switching");
                bgVideo.oncanplay = null;
              };
              setTimeout(() => bgVideo.classList.remove("is-switching"), 650);
            }, 200);
          } else {
            swap();
          }
        };

        // Sync initial source with saved preference
        const initialSource = bgVideo.querySelector("source")?.getAttribute("src") || "";
        bgVideo.setAttribute("data-src", initialSource);
        if (wallpapers[wpIdx].src !== initialSource) {
          applyWallpaper(wpIdx, false);
        } else if (wallpaperLabel) {
          wallpaperLabel.textContent = wallpapers[wpIdx].label;
        }

        if (wallpaperBtn && wallpapers.length > 1) {
          wallpaperBtn.addEventListener("click", () => {
            wpIdx = (wpIdx + 1) % wallpapers.length;
            try {
              localStorage.setItem("wallpaperId", wallpapers[wpIdx].id);
            } catch {}
            applyWallpaper(wpIdx, true);
          });
        }
      }
    } catch {}
  }

  // 2. 3D Flip Avatar
  const avatarBtn = document.getElementById("avatarFlipBtn");
  if (avatarBtn) {
    avatarBtn.addEventListener("click", () => {
      avatarBtn.classList.toggle("is-flipped");
    });
  }

  // 3. Typewriter Rotating Tagline
  const typewriterEl = document.querySelector("[data-typewriter]");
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

  // 4. Quote Switcher
  const quoteStrip = document.querySelector("[data-quotes]");
  const quoteText = document.getElementById("quoteText");
  const quoteFrom = document.getElementById("quoteFrom");
  const quoteRefreshBtn = document.getElementById("quoteRefreshBtn");
  if (quoteStrip && quoteText && quoteFrom && quoteRefreshBtn) {
    try {
      const quotes = JSON.parse(quoteStrip.dataset.quotes || "[]");
      if (Array.isArray(quotes) && quotes.length > 1) {
        let qIdx = 0;
        quoteRefreshBtn.addEventListener("click", () => {
          qIdx = (qIdx + 1) % quotes.length;
          const q = quotes[qIdx];
          quoteText.textContent = `「${q.text}」`;
          quoteFrom.textContent = `—— ${q.from || "随记"}`;
        });
      }
    } catch {}
  }

  // 5. Floating Right-Side Canvas 2D 7x10 LED Dot-Matrix Particle Clock
  const clockDock = document.getElementById("floatingClockDock");
  const clockCard = document.getElementById("floatingClockCard");
  const clockExpandBtn = document.getElementById("clockExpandBtn");
  const clockCollapseBtn = document.getElementById("clockCollapseBtn");
  const clockMiniText = document.getElementById("clockMiniText");
  const clockDragHandle = document.getElementById("clockDragHandle");
  const clockCanvas = document.getElementById("matrixClockCanvas");
  const dateEl = document.getElementById("liveDate");
  const greetingEl = document.getElementById("clockGreeting");

  if (clockDock && clockCanvas && clockCanvas.getContext) {
    const ctx = clockCanvas.getContext("2d");
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    const pad = (n) => String(n).padStart(2, "0");

    const DIGITS = [
      [
        [0, 0, 1, 1, 1, 0, 0],
        [0, 1, 1, 0, 1, 1, 0],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [0, 1, 1, 0, 1, 1, 0],
        [0, 0, 1, 1, 1, 0, 0],
      ],
      [
        [0, 0, 0, 1, 1, 0, 0],
        [0, 1, 1, 1, 1, 0, 0],
        [0, 0, 0, 1, 1, 0, 0],
        [0, 0, 0, 1, 1, 0, 0],
        [0, 0, 0, 1, 1, 0, 0],
        [0, 0, 0, 1, 1, 0, 0],
        [0, 0, 0, 1, 1, 0, 0],
        [0, 0, 0, 1, 1, 0, 0],
        [0, 0, 0, 1, 1, 0, 0],
        [1, 1, 1, 1, 1, 1, 1],
      ],
      [
        [0, 1, 1, 1, 1, 1, 0],
        [1, 1, 0, 0, 0, 1, 1],
        [0, 0, 0, 0, 0, 1, 1],
        [0, 0, 0, 0, 1, 1, 0],
        [0, 0, 0, 1, 1, 0, 0],
        [0, 0, 1, 1, 0, 0, 0],
        [0, 1, 1, 0, 0, 0, 0],
        [1, 1, 0, 0, 0, 0, 0],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 1, 1, 1, 1, 1],
      ],
      [
        [1, 1, 1, 1, 1, 1, 1],
        [0, 0, 0, 0, 0, 1, 1],
        [0, 0, 0, 0, 1, 1, 0],
        [0, 0, 0, 1, 1, 0, 0],
        [0, 0, 1, 1, 1, 1, 0],
        [0, 0, 0, 0, 0, 1, 1],
        [0, 0, 0, 0, 0, 1, 1],
        [0, 0, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [0, 1, 1, 1, 1, 1, 0],
      ],
      [
        [0, 0, 0, 0, 1, 1, 0],
        [0, 0, 0, 1, 1, 1, 0],
        [0, 0, 1, 1, 1, 1, 0],
        [0, 1, 1, 0, 1, 1, 0],
        [1, 1, 0, 0, 1, 1, 0],
        [1, 1, 1, 1, 1, 1, 1],
        [0, 0, 0, 0, 1, 1, 0],
        [0, 0, 0, 0, 1, 1, 0],
        [0, 0, 0, 0, 1, 1, 0],
        [0, 0, 0, 1, 1, 1, 1],
      ],
      [
        [1, 1, 1, 1, 1, 1, 1],
        [1, 1, 0, 0, 0, 0, 0],
        [1, 1, 0, 0, 0, 0, 0],
        [1, 1, 1, 1, 1, 1, 0],
        [0, 0, 0, 0, 0, 1, 1],
        [0, 0, 0, 0, 0, 1, 1],
        [0, 0, 0, 0, 0, 1, 1],
        [0, 0, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [0, 1, 1, 1, 1, 1, 0],
      ],
      [
        [0, 0, 0, 0, 1, 1, 0],
        [0, 0, 1, 1, 0, 0, 0],
        [0, 1, 1, 0, 0, 0, 0],
        [1, 1, 0, 0, 0, 0, 0],
        [1, 1, 0, 1, 1, 1, 0],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [0, 1, 1, 1, 1, 1, 0],
      ],
      [
        [1, 1, 1, 1, 1, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [0, 0, 0, 0, 1, 1, 0],
        [0, 0, 0, 0, 1, 1, 0],
        [0, 0, 0, 1, 1, 0, 0],
        [0, 0, 0, 1, 1, 0, 0],
        [0, 0, 1, 1, 0, 0, 0],
        [0, 0, 1, 1, 0, 0, 0],
        [0, 0, 1, 1, 0, 0, 0],
        [0, 0, 1, 1, 0, 0, 0],
      ],
      [
        [0, 1, 1, 1, 1, 1, 0],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [0, 1, 1, 1, 1, 1, 0],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [0, 1, 1, 1, 1, 1, 0],
      ],
      [
        [0, 1, 1, 1, 1, 1, 0],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [1, 1, 0, 0, 0, 1, 1],
        [0, 1, 1, 1, 0, 1, 1],
        [0, 0, 0, 0, 0, 1, 1],
        [0, 0, 0, 0, 0, 1, 1],
        [0, 0, 0, 0, 1, 1, 0],
        [0, 0, 0, 1, 1, 0, 0],
        [0, 1, 1, 0, 0, 0, 0],
      ],
      [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 1, 1, 0],
        [0, 1, 1, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 1, 1, 0],
        [0, 1, 1, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
    ];

    const BALL_COLORS = [
      "#33B5E5",
      "#5EEAD4",
      "#A7F3D0",
      "#FDE047",
      "#FBBF24",
      "#FB923C",
      "#F472B6",
      "#C084FC",
      "#38BDF8",
      "#4ADE80",
    ];

    const SLOT_COLS = [0, 8, 16, 21, 29, 37, 42, 50];
    const TOTAL_COLS = 57;

    let cssW = 234;
    let cssH = 92;
    let step = 4.0;
    let radius = 1.65;
    let offsetX = 4;
    let offsetY = 9;
    let balls = [];
    let prevTime = null;
    let lastSecondStamp = 0;
    let lastFrameTs = performance.now();

    function setClockCollapsed(collapsed, persist = true) {
      if (!clockCard || !clockExpandBtn) return;
      clockCard.hidden = collapsed;
      clockExpandBtn.hidden = !collapsed;
      clockDock.classList.toggle("is-collapsed", collapsed);
      if (!collapsed) {
        requestAnimationFrame(resizeCanvas);
      }
      if (persist) {
        try {
          sessionStorage.setItem("clockCollapsed", collapsed ? "1" : "0");
        } catch {}
      }
    }

    // Default collapsed on narrow phones; expanded on desktop/tablet
    let initCollapsed = window.innerWidth <= 720;
    try {
      const saved = sessionStorage.getItem("clockCollapsed");
      if (saved === "1") initCollapsed = true;
      else if (saved === "0") initCollapsed = false;
    } catch {}
    setClockCollapsed(initCollapsed, false);

    if (clockCollapseBtn) clockCollapseBtn.addEventListener("click", () => setClockCollapsed(true, true));
    if (clockExpandBtn) clockExpandBtn.addEventListener("click", () => setClockCollapsed(false, true));

    // Draggable header handle (snap back on double-click)
    if (clockDragHandle) {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let origLeft = 0;
      let origTop = 0;

      clockDragHandle.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) return;
        dragging = true;
        const rect = clockDock.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        origLeft = rect.left;
        origTop = rect.top;
        clockDock.style.left = `${origLeft}px`;
        clockDock.style.top = `${origTop}px`;
        clockDock.style.right = "auto";
        clockDock.style.bottom = "auto";
        clockDragHandle.setPointerCapture(e.pointerId);
      });

      clockDragHandle.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const nextLeft = Math.max(8, Math.min(window.innerWidth - clockDock.offsetWidth - 8, origLeft + (e.clientX - startX)));
        const nextTop = Math.max(8, Math.min(window.innerHeight - clockDock.offsetHeight - 8, origTop + (e.clientY - startY)));
        clockDock.style.left = `${nextLeft}px`;
        clockDock.style.top = `${nextTop}px`;
      });

      const endDrag = () => { dragging = false; };
      clockDragHandle.addEventListener("pointerup", endDrag);
      clockDragHandle.addEventListener("pointercancel", endDrag);
      clockDragHandle.addEventListener("dblclick", () => {
        clockDock.style.left = "";
        clockDock.style.top = "";
        clockDock.style.right = "";
        clockDock.style.bottom = "";
      });
    }

    function resizeCanvas() {
      if (!clockCanvas.parentElement || clockCard?.hidden) return;
      const rect = clockCanvas.parentElement.getBoundingClientRect();
      if (!rect.width) return;
      cssW = Math.max(196, Math.floor(rect.width));
      step = Math.min(4.8, (cssW - 10) / TOTAL_COLS);
      radius = Math.max(1.3, step * 0.41);
      cssH = Math.round(Math.max(86, Math.min(108, step * 22.5)));
      offsetX = (cssW - TOTAL_COLS * step) / 2;
      offsetY = Math.round(step * 2.1);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      clockCanvas.style.height = `${cssH}px`;
      clockCanvas.width = Math.round(cssW * dpr);
      clockCanvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function getTimeTuple() {
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();
      const s = now.getSeconds();
      return {
        now,
        h,
        m,
        s,
        digits: [Math.floor(h / 10), h % 10, 10, Math.floor(m / 10), m % 10, 10, Math.floor(s / 10), s % 10],
      };
    }

    function updateMeta(now, h, m) {
      if (dateEl) {
        dateEl.textContent = `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())} · ${weekdays[now.getDay()]}`;
      }
      if (clockMiniText) {
        clockMiniText.textContent = `${pad(h)}:${pad(m)}`;
      }
      if (greetingEl) {
        if (h < 6) greetingEl.textContent = "夜深早休";
        else if (h < 11) greetingEl.textContent = "早安清风";
        else if (h < 14) greetingEl.textContent = "午安小憩";
        else if (h < 18) greetingEl.textContent = "午后晴好";
        else greetingEl.textContent = "晚风温柔";
      }
    }

    function spawnDigitBalls(slotIndex, digitValue) {
      if (reduceMotion) return;
      const matrix = DIGITS[digitValue];
      if (!matrix) return;
      const startX = offsetX + SLOT_COLS[slotIndex] * step;
      const speedScale = step / 4.2;

      for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
          if (matrix[r][c] !== 1) continue;
          balls.push({
            x: startX + (c + 0.5) * step,
            y: offsetY + (r + 0.5) * step,
            vx: (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 2.2) * speedScale,
            vy: -(1.7 + Math.random() * 2.6) * speedScale,
            g: (0.26 + Math.random() * 0.16) * speedScale,
            color: BALL_COLORS[Math.floor(Math.random() * BALL_COLORS.length)],
            alpha: 1,
            bounces: 0,
          });
        }
      }
      if (balls.length > 320) balls = balls.slice(balls.length - 320);
    }

    function drawDigit(slotIndex, digitValue) {
      const matrix = DIGITS[digitValue];
      if (!matrix) return;
      const startX = offsetX + SLOT_COLS[slotIndex] * step;

      for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
          const cx = startX + (c + 0.5) * step;
          const cy = offsetY + (r + 0.5) * step;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          if (matrix[r][c] === 1) {
            ctx.fillStyle = "#6EE7B7";
            ctx.shadowColor = "rgba(52, 211, 153, 0.72)";
            ctx.shadowBlur = 6;
            ctx.fill();
            ctx.shadowBlur = 0;
          } else {
            ctx.fillStyle = "rgba(180, 235, 220, 0.08)";
            ctx.fill();
          }
        }
      }
    }

    function updateBalls(dt) {
      const floorY = cssH - radius - 2;
      const next = [];
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vy += b.g * dt;

        if (b.y >= floorY) {
          b.y = floorY;
          b.vy = -b.vy * 0.66;
          b.vx *= 0.94;
          b.bounces++;
          if (Math.abs(b.vy) < 0.45) b.vy = 0;
        }
        if (b.bounces >= 4) b.alpha -= 0.025 * dt;
        if (b.x + radius > -12 && b.x - radius < cssW + 12 && b.alpha > 0.04) {
          next.push(b);
        }
      }
      balls = next;
    }

    function renderFrame(ts) {
      const dt = Math.min(2.2, Math.max(0.2, (ts - lastFrameTs) / 16.667));
      lastFrameTs = ts;

      const current = getTimeTuple();
      const nowSec = Math.floor(current.now.getTime() / 1000);

      if (!prevTime) {
        prevTime = current;
        lastSecondStamp = nowSec;
        updateMeta(current.now, current.h, current.m);
        clockCanvas.setAttribute("aria-label", `当前时间 ${pad(current.h)}:${pad(current.m)}:${pad(current.s)}`);
      } else if (nowSec !== lastSecondStamp) {
        const jump = nowSec - lastSecondStamp;
        lastSecondStamp = nowSec;
        updateMeta(current.now, current.h, current.m);
        clockCanvas.setAttribute("aria-label", `当前时间 ${pad(current.h)}:${pad(current.m)}:${pad(current.s)}`);

        if (jump <= 2 && !clockCard?.hidden) {
          for (let i = 0; i < current.digits.length; i++) {
            if (i === 2 || i === 5) continue;
            if (current.digits[i] !== prevTime.digits[i]) {
              spawnDigitBalls(i, prevTime.digits[i]);
            }
          }
        }
        prevTime = current;
      }

      if (!clockCard?.hidden) {
        ctx.clearRect(0, 0, cssW, cssH);
        for (let i = 0; i < prevTime.digits.length; i++) {
          drawDigit(i, prevTime.digits[i]);
        }
        if (balls.length > 0) {
          updateBalls(dt);
          for (let i = 0; i < balls.length; i++) {
            const b = balls[i];
            ctx.globalAlpha = b.alpha;
            ctx.fillStyle = b.color;
            ctx.beginPath();
            ctx.arc(b.x, b.y, radius * 1.05, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }

      requestAnimationFrame(renderFrame);
    }

    clockCanvas.addEventListener("click", () => {
      if (!prevTime || reduceMotion) return;
      [0, 1, 3, 4, 6, 7].forEach((slot) => spawnDigitBalls(slot, prevTime.digits[slot]));
    });

    resizeCanvas();
    if (typeof ResizeObserver !== "undefined" && clockCanvas.parentElement) {
      new ResizeObserver(resizeCanvas).observe(clockCanvas.parentElement);
    } else {
      window.addEventListener("resize", resizeCanvas);
    }
    requestAnimationFrame(renderFrame);
  }

  // 6. Floating Bottom-Left Glass Music Player (Summer.m4a & 起风了.mp3)
  const musicDock = document.getElementById("musicDock");
  const audio = document.getElementById("bgAudio");
  if (musicDock && audio) {
    try {
      const tracks = JSON.parse(musicDock.dataset.tracks || "[]");
      if (Array.isArray(tracks) && tracks.length > 0) {
        const musicCard = document.getElementById("musicCard");
        const musicExpandBtn = document.getElementById("musicExpandBtn");
        const musicCollapseBtn = document.getElementById("musicCollapseBtn");
        const musicTitle = document.getElementById("musicTitle");
        const musicSub = document.getElementById("musicSub");
        const musicMiniTitle = document.getElementById("musicMiniTitle");
        const playBtn = document.getElementById("musicPlayBtn");
        const prevBtn = document.getElementById("musicPrevBtn");
        const nextBtn = document.getElementById("musicNextBtn");
        const muteBtn = document.getElementById("musicMuteBtn");
        const listBtn = document.getElementById("musicListBtn");
        const playlistEl = document.getElementById("musicPlaylist");
        const seekInput = document.getElementById("musicSeek");
        const curTimeEl = document.getElementById("musicCurrentTime");
        const durTimeEl = document.getElementById("musicDuration");
        const playlistRows = [...musicDock.querySelectorAll("[data-track-index]")];

        let trackIdx = 0;
        let isSeeking = false;

        const fmtTime = (sec) => {
          if (!Number.isFinite(sec) || sec < 0) return "0:00";
          const m = Math.floor(sec / 60);
          const s = Math.floor(sec % 60);
          return `${m}:${String(s).padStart(2, "0")}`;
        };

        const setMusicCollapsed = (collapsed, persist = true) => {
          if (!musicCard || !musicExpandBtn) return;
          musicCard.hidden = collapsed;
          musicExpandBtn.hidden = !collapsed;
          if (persist) {
            try {
              sessionStorage.setItem("musicCollapsed", collapsed ? "1" : "0");
            } catch {}
          }
        };

        let initMusicCollapsed = window.innerWidth <= 720;
        try {
          const savedC = sessionStorage.getItem("musicCollapsed");
          if (savedC === "1") initMusicCollapsed = true;
          else if (savedC === "0") initMusicCollapsed = false;
        } catch {}
        setMusicCollapsed(initMusicCollapsed, false);

        if (musicCollapseBtn) musicCollapseBtn.addEventListener("click", () => setMusicCollapsed(true, true));
        if (musicExpandBtn) musicExpandBtn.addEventListener("click", () => setMusicCollapsed(false, true));

        const saveState = () => {
          try {
            sessionStorage.setItem(
              "musicState",
              JSON.stringify({
                idx: trackIdx,
                time: audio.currentTime || 0,
                playing: !audio.paused,
                muted: audio.muted,
              })
            );
          } catch {}
        };

        const loadTrack = (idx, autoPlay = false, seekTo = 0) => {
          trackIdx = (idx + tracks.length) % tracks.length;
          const t = tracks[trackIdx];
          if (musicTitle) musicTitle.textContent = t.title;
          if (musicSub) musicSub.textContent = t.subtitle || "轻音乐";
          if (musicMiniTitle) musicMiniTitle.textContent = t.title;
          playlistRows.forEach((row) => {
            row.classList.toggle("is-active", Number(row.dataset.trackIndex) === trackIdx);
          });

          audio.src = t.src;
          audio.load();
          if (seekTo > 0) {
            audio.addEventListener(
              "loadedmetadata",
              () => {
                if (Number.isFinite(audio.duration) && seekTo < audio.duration) {
                  audio.currentTime = seekTo;
                }
              },
              { once: true }
            );
          }
          if (autoPlay) {
            const p = audio.play();
            if (p && p.catch) p.catch(() => {});
          }
          saveState();
        };

        // Restore previous session playback state across page navigation
        let savedState = null;
        try {
          savedState = JSON.parse(sessionStorage.getItem("musicState") || "null");
        } catch {}

        if (savedState && typeof savedState.idx === "number") {
          audio.muted = Boolean(savedState.muted);
          musicDock.classList.toggle("is-muted", audio.muted);
          loadTrack(savedState.idx, Boolean(savedState.playing), Number(savedState.time || 0));
        } else {
          loadTrack(0, false, 0);
        }

        audio.volume = 0.72;

        if (playBtn) {
          playBtn.addEventListener("click", () => {
            if (audio.paused) {
              const p = audio.play();
              if (p && p.catch) p.catch(() => {});
            } else {
              audio.pause();
            }
          });
        }

        if (prevBtn) prevBtn.addEventListener("click", () => loadTrack(trackIdx - 1, true));
        if (nextBtn) nextBtn.addEventListener("click", () => loadTrack(trackIdx + 1, true));

        if (muteBtn) {
          muteBtn.addEventListener("click", () => {
            audio.muted = !audio.muted;
            musicDock.classList.toggle("is-muted", audio.muted);
            saveState();
          });
        }

        if (listBtn && playlistEl) {
          listBtn.addEventListener("click", () => {
            playlistEl.hidden = !playlistEl.hidden;
          });
        }

        playlistRows.forEach((row) => {
          row.addEventListener("click", () => {
            loadTrack(Number(row.dataset.trackIndex), true);
          });
        });

        audio.addEventListener("play", () => {
          musicDock.classList.add("is-playing");
          saveState();
        });

        audio.addEventListener("pause", () => {
          musicDock.classList.remove("is-playing");
          saveState();
        });

        audio.addEventListener("loadedmetadata", () => {
          if (durTimeEl) durTimeEl.textContent = fmtTime(audio.duration);
        });

        audio.addEventListener("timeupdate", () => {
          if (curTimeEl) curTimeEl.textContent = fmtTime(audio.currentTime);
          if (seekInput && !isSeeking && Number.isFinite(audio.duration) && audio.duration > 0) {
            seekInput.value = String((audio.currentTime / audio.duration) * 100);
          }
        });

        audio.addEventListener("ended", () => {
          loadTrack(trackIdx + 1, true);
        });

        if (seekInput) {
          seekInput.addEventListener("input", () => {
            isSeeking = true;
            if (Number.isFinite(audio.duration) && curTimeEl) {
              curTimeEl.textContent = fmtTime((Number(seekInput.value) / 100) * audio.duration);
            }
          });
          seekInput.addEventListener("change", () => {
            if (Number.isFinite(audio.duration) && audio.duration > 0) {
              audio.currentTime = (Number(seekInput.value) / 100) * audio.duration;
            }
            isSeeking = false;
            saveState();
          });
        }

        window.addEventListener("beforeunload", saveState);
      }
    } catch {}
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
          card.style.display = filter === "all" || card.dataset.category === filter ? "" : "none";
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
        if (tag === "all") archiveNotice.hidden = true;
        else {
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
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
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
        setTimeout(() => { btn.textContent = orig; }, 1600);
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
    if (backToTop) backToTop.hidden = scrollTop < 260;
    if (tocTargets.length) {
      let current = tocTargets[0];
      for (const item of tocTargets) {
        if (item.el.getBoundingClientRect().top <= 130) current = item;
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
