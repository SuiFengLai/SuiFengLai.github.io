// Client runtime: Seamless PJAX Navigation (zero-stutter music & persistent clock),
// Full-Area Draggable Right-Side Canvas 2D LED Dot-Matrix Particle Clock,
// Persistent Floating Music Player, Typewriter, Search Modal, Filters, TOC Scroll-Spy, Copy Code.

(function () {
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let typewriterTimer = null;
  let tocLinks = [];
  let tocTargets = [];
  let katexPromise = null;

  // =========================================================================
  // 1. Floating Right-Side LED Dot-Matrix Particle Clock (Full-Card Draggable)
  // =========================================================================
  const clockDock = document.getElementById("floatingClockDock");
  const clockCard = document.getElementById("floatingClockCard");
  const clockExpandBtn = document.getElementById("clockExpandBtn");
  const clockCollapseBtn = document.getElementById("clockCollapseBtn");
  const clockMiniText = document.getElementById("clockMiniText");
  const clockCanvas = document.getElementById("matrixClockCanvas");
  const dateEl = document.getElementById("liveDate");
  const greetingEl = document.getElementById("clockGreeting");

  if (clockDock && clockCard && clockCanvas && clockCanvas.getContext) {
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
      "#CDBBFF",
      "#9AC8F5",
      "#33B5E5",
      "#AA66CC",
      "#99CC00",
      "#FFBB33",
      "#FF8800",
      "#F472B6",
      "#5EEAD4",
      "#FF5C77",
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
    let suppressCanvasClick = false;

    function setClockCollapsed(collapsed, persist = true) {
      if (!clockCard || !clockExpandBtn) return;
      clockCard.hidden = collapsed;
      clockExpandBtn.hidden = !collapsed;
      clockDock.classList.toggle("is-collapsed", collapsed);
      if (!collapsed) requestAnimationFrame(resizeCanvas);
      if (persist) {
        try { sessionStorage.setItem("clockCollapsed", collapsed ? "1" : "0"); } catch {}
      }
    }

    let initCollapsed = window.innerWidth <= 720;
    try {
      const saved = sessionStorage.getItem("clockCollapsed");
      if (saved === "1") initCollapsed = true;
      else if (saved === "0") initCollapsed = false;
    } catch {}
    setClockCollapsed(initCollapsed, false);

    if (clockCollapseBtn) clockCollapseBtn.addEventListener("click", () => setClockCollapsed(true, true));
    if (clockExpandBtn) clockExpandBtn.addEventListener("click", () => setClockCollapsed(false, true));

    // Full-area dragging anywhere on the clock card (excluding buttons)
    let pointerDown = false;
    let hasDragged = false;
    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    clockCard.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.target.closest("button")) return;
      pointerDown = true;
      hasDragged = false;
      activePointerId = e.pointerId;
      const rect = clockDock.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      origLeft = rect.left;
      origTop = rect.top;
    });

    window.addEventListener("pointermove", (e) => {
      if (!pointerDown || e.pointerId !== activePointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!hasDragged && Math.hypot(dx, dy) >= 5) {
        hasDragged = true;
        suppressCanvasClick = true;
        clockCard.classList.add("is-dragging");
        clockDock.style.left = `${origLeft}px`;
        clockDock.style.top = `${origTop}px`;
        clockDock.style.right = "auto";
        clockDock.style.bottom = "auto";
        try { clockCard.setPointerCapture(activePointerId); } catch {}
      }
      if (hasDragged) {
        const nextLeft = Math.max(8, Math.min(window.innerWidth - clockDock.offsetWidth - 8, origLeft + dx));
        const nextTop = Math.max(8, Math.min(window.innerHeight - clockDock.offsetHeight - 8, origTop + dy));
        clockDock.style.left = `${nextLeft}px`;
        clockDock.style.top = `${nextTop}px`;
      }
    });

    const endClockDrag = (e) => {
      if (!pointerDown || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      pointerDown = false;
      clockCard.classList.remove("is-dragging");
      try { clockCard.releasePointerCapture(activePointerId); } catch {}
      activePointerId = null;
      if (hasDragged) {
        setTimeout(() => { suppressCanvasClick = false; }, 60);
      }
    };

    window.addEventListener("pointerup", endClockDrag);
    window.addEventListener("pointercancel", endClockDrag);

    // Double-click any non-button area to snap clock back to default right dock
    clockCard.addEventListener("dblclick", (e) => {
      if (e.target.closest("button") || e.target === clockCanvas) return;
      clockDock.style.left = "";
      clockDock.style.top = "";
      clockDock.style.right = "";
      clockDock.style.bottom = "";
    });

    function resizeCanvas() {
      if (!clockCanvas.parentElement || clockCard.hidden) return;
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
      if (clockMiniText) clockMiniText.textContent = `${pad(h)}:${pad(m)}`;
      if (greetingEl) {
        if (h < 6) greetingEl.textContent = "夜深早休";
        else if (h < 11) greetingEl.textContent = "早安";
        else if (h < 14) greetingEl.textContent = "午安";
        else if (h < 18) greetingEl.textContent = "下午好";
        else greetingEl.textContent = "晚安";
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
            ctx.fillStyle = "#CDBBFF";
            ctx.shadowColor = "rgba(205, 187, 255, 0.65)";
            ctx.shadowBlur = 5;
            ctx.fill();
            ctx.shadowBlur = 0;
          } else {
            ctx.fillStyle = "rgba(255, 255, 255, 0.055)";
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

        if (jump <= 2 && !clockCard.hidden) {
          for (let i = 0; i < current.digits.length; i++) {
            if (i === 2 || i === 5) continue;
            if (current.digits[i] !== prevTime.digits[i]) {
              spawnDigitBalls(i, prevTime.digits[i]);
            }
          }
        }
        prevTime = current;
      }

      if (!clockCard.hidden) {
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
      if (suppressCanvasClick || !prevTime || reduceMotion) return;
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

  // =========================================================================
  // 2. Persistent Floating Bottom-Left Music Player (Never reloads on PJAX)
  // =========================================================================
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
            try { sessionStorage.setItem("musicCollapsed", collapsed ? "1" : "0"); } catch {}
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
              JSON.stringify({ idx: trackIdx, time: audio.currentTime || 0, playing: !audio.paused, muted: audio.muted })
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
                if (Number.isFinite(audio.duration) && seekTo < audio.duration) audio.currentTime = seekTo;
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

        let savedState = null;
        try { savedState = JSON.parse(sessionStorage.getItem("musicState") || "null"); } catch {}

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
          row.addEventListener("click", () => loadTrack(Number(row.dataset.trackIndex), true));
        });

        audio.addEventListener("play", () => { musicDock.classList.add("is-playing"); saveState(); });
        audio.addEventListener("pause", () => { musicDock.classList.remove("is-playing"); saveState(); });
        audio.addEventListener("loadedmetadata", () => { if (durTimeEl) durTimeEl.textContent = fmtTime(audio.duration); });
        audio.addEventListener("timeupdate", () => {
          if (curTimeEl) curTimeEl.textContent = fmtTime(audio.currentTime);
          if (seekInput && !isSeeking && Number.isFinite(audio.duration) && audio.duration > 0) {
            seekInput.value = String((audio.currentTime / audio.duration) * 100);
          }
        });
        audio.addEventListener("ended", () => loadTrack(trackIdx + 1, true));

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

  // =========================================================================
  // 3. Page-Local Widget Initializer (runs on initial load & every PJAX swap)
  // =========================================================================
  function ensureKatexAndRender(container) {
    if (!container.querySelector(".math-inline, .math-block")) return;
    const renderNow = () => {
      if (typeof window.renderMathInElement === "function") {
        window.renderMathInElement(container, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false },
          ],
          throwOnError: false,
        });
      }
    };
    if (typeof window.renderMathInElement === "function") {
      renderNow();
      return;
    }
    if (!katexPromise) {
      katexPromise = new Promise((resolve) => {
        if (!document.querySelector('link[href*="katex.min.css"]')) {
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css";
          link.crossOrigin = "anonymous";
          document.head.appendChild(link);
        }
        const s1 = document.createElement("script");
        s1.src = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js";
        s1.crossOrigin = "anonymous";
        s1.onload = () => {
          const s2 = document.createElement("script");
          s2.src = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js";
          s2.crossOrigin = "anonymous";
          s2.onload = resolve;
          document.head.appendChild(s2);
        };
        document.head.appendChild(s1);
      });
    }
    katexPromise.then(renderNow);
  }

  function initPageContent() {
    if (typewriterTimer) {
      clearTimeout(typewriterTimer);
      typewriterTimer = null;
    }

    const main = document.getElementById("pjaxMain") || document;

    // Typewriter rotating tagline
    const typewriterEl = main.querySelector("[data-typewriter]");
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
                typewriterTimer = setTimeout(tick, 2800);
                return;
              }
              typewriterTimer = setTimeout(tick, 75);
            } else {
              charIdx--;
              textSpan.textContent = current.slice(0, charIdx);
              if (charIdx <= 0) {
                deleting = false;
                lineIdx = (lineIdx + 1) % lines.length;
                typewriterTimer = setTimeout(tick, 380);
                return;
              }
              typewriterTimer = setTimeout(tick, 38);
            }
          };
          typewriterTimer = setTimeout(() => {
            deleting = true;
            tick();
          }, 2800);
        }
      } catch {}
    }

    // Quote switcher
    const quoteStrip = main.querySelector("[data-quotes]");
    const quoteText = main.querySelector("#quoteText");
    const quoteFrom = main.querySelector("#quoteFrom");
    const quoteRefreshBtn = main.querySelector("#quoteRefreshBtn");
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

    // Home Category Filter Tabs
    const homeList = main.querySelector("#homePostList");
    const filterTabs = main.querySelectorAll(".filter-tab[data-filter]");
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

    // Notes Tag Filter
    const notesGroup = main.querySelector("[data-tag-filter-group]");
    const notesList = main.querySelector("[data-tag-filter-list]");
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

    // Archive Tag Filter + ?tag= query
    const archiveBar = main.querySelector("#archiveTagBar");
    const archiveContainer = main.querySelector("#archiveContainer");
    const archiveNotice = main.querySelector("#archiveActiveNotice");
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

    // Copy Code Buttons
    main.querySelectorAll("[data-copy-code]").forEach((btn) => {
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

    // Refresh TOC targets & scroll state
    tocLinks = [...main.querySelectorAll(".toc-link")];
    tocTargets = tocLinks
      .map((link) => {
        const id = decodeURIComponent((link.getAttribute("href") || "").slice(1));
        return { link, el: document.getElementById(id) };
      })
      .filter((item) => item.el);

    ensureKatexAndRender(main);
    onScroll();
  }

  // =========================================================================
  // 4. Instant Search Modal
  // =========================================================================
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

  // =========================================================================
  // 5. Seamless Soft Navigation (PJAX) — Zero-Stutter Music Across Pages
  // =========================================================================
  const pjaxMain = document.getElementById("pjaxMain");
  const navLinks = [...document.querySelectorAll(".site-nav .nav-link[data-nav-key]")];
  let navSeq = 0;

  async function navigateTo(targetUrl, push = true) {
    if (!pjaxMain) {
      window.location.href = targetUrl;
      return;
    }
    const url = new URL(targetUrl, window.location.href);

    // Hash-only jump on the exact same page
    if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) {
      const targetEl = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
        if (push) history.pushState(null, "", url.href);
        return;
      }
    }

    const token = ++navSeq;
    pjaxMain.classList.add("is-swapping");

    try {
      const res = await fetch(url.href, { headers: { "X-Requested-With": "pjax" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();
      if (token !== navSeq) return;

      const doc = new DOMParser().parseFromString(html, "text/html");
      const nextMain = doc.getElementById("pjaxMain");
      if (!nextMain) throw new Error("Missing #pjaxMain");

      document.title = doc.title || document.title;
      document.body.className = nextMain.dataset.bodyClass || "";
      pjaxMain.dataset.activeNav = nextMain.dataset.activeNav || "";
      pjaxMain.dataset.bodyClass = nextMain.dataset.bodyClass || "";
      pjaxMain.innerHTML = nextMain.innerHTML;

      const activeKey = nextMain.dataset.activeNav || "";
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.navKey === activeKey);
      });

      if (push) history.pushState(null, "", url.href);
      closeSearch();

      if (url.hash) {
        const hashEl = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (hashEl) hashEl.scrollIntoView({ behavior: "auto" });
        else window.scrollTo(0, 0);
      } else {
        window.scrollTo(0, 0);
      }

      if (progressBar) progressBar.style.width = "0%";
      initPageContent();
    } catch {
      window.location.href = url.href;
    } finally {
      if (token === navSeq) {
        requestAnimationFrame(() => pjaxMain.classList.remove("is-swapping"));
      }
    }
  }

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const anchor = e.target.closest("a[href]");
    if (!anchor) return;
    if (anchor.hasAttribute("download")) return;
    const target = anchor.getAttribute("target");
    if (target && target !== "_self") return;

    const rawHref = anchor.getAttribute("href") || "";
    if (!rawHref || rawHref.startsWith("mailto:") || rawHref.startsWith("javascript:")) return;

    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    if (/\.(mp3|m4a|mp4|png|jpe?g|webp|svg|pdf|xml|json)$/i.test(url.pathname)) return;
    if (url.pathname === window.location.pathname && url.search === window.location.search && !url.hash) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      return;
    }

    e.preventDefault();
    navigateTo(url.href, true);
  });

  window.addEventListener("popstate", () => {
    navigateTo(window.location.href, false);
  });

  // =========================================================================
  // 6. Scroll Handlers (Header backdrop, Reading Progress, Back-to-top, TOC)
  // =========================================================================
  const siteHeader = document.getElementById("siteHeader");
  const progressBar = document.getElementById("readingProgress");
  const backToTop = document.getElementById("backToTop");

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    if (siteHeader) siteHeader.toggleAttribute("data-scrolled", scrollTop > 16);

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) {
      if (document.body.classList.contains("is-post-page") && docHeight > 0) {
        progressBar.style.width = `${Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))}%`;
      } else {
        progressBar.style.width = "0%";
      }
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
  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  initPageContent();
})();
