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
      "#FFD76A",
      "#7DD3FC",
      "#FFA69E",
      "#33B5E5",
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
            ctx.fillStyle = "#FFD76A";
            ctx.shadowColor = "rgba(255, 215, 106, 0.72)";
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
  // 2.5 aibrium.cn-Style Geolocation Weather Module (4-Tier Location + Open-Meteo)
  // =========================================================================
  const WEATHER_LOC_KEY = "suifenglai:weather-location";
  const WEATHER_CACHE_KEY = "suifenglai:weather-cache";
  const DEFAULT_WEATHER_LOC = { name: "上海市", latitude: 31.2304, longitude: 121.4737, source: "default" };
  const SOURCE_LABELS = { gps: "精确定位", ip: "网络定位", manual: "手动位置", default: "默认位置" };
  let memoryWeather = null;
  let weatherFetchPromise = null;

  function mapWeatherCode(code) {
    if (code === 0) return { label: "晴朗", icon: "sun" };
    if (code === 1 || code === 2) return { label: "局部多云", icon: "cloud-sun" };
    if (code === 3) return { label: "阴天", icon: "cloud" };
    if (code === 45 || code === 48) return { label: "有雾", icon: "fog" };
    if (code >= 51 && code <= 57) return { label: "毛毛雨", icon: "drizzle" };
    if (code === 61 || code === 80) return { label: "小雨", icon: "rain" };
    if (code === 63 || code === 81) return { label: "中雨", icon: "rain" };
    if (code === 65 || code === 82) return { label: "大雨", icon: "rain" };
    if (code === 66 || code === 67) return { label: "冻雨", icon: "rain" };
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { label: "降雪", icon: "snow" };
    if (code >= 95) return { label: "雷暴", icon: "storm" };
    return { label: "多云", icon: "cloud" };
  }

  function renderWeatherIconSvg(kind, isDay, size = 38) {
    const k = kind === "sun" && !isDay ? "moon" : kind === "cloud-sun" && !isDay ? "cloud-moon" : kind;
    const base = `viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
    switch (k) {
      case "sun":
        return `<svg ${base}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
      case "moon":
        return `<svg ${base}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
      case "cloud-sun":
        return `<svg ${base}><path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/></svg>`;
      case "cloud-moon":
        return `<svg ${base}><path d="M13 16a3 3 0 0 1 0 6H7a5 5 0 1 1 4.9-6z"/><path d="M18.376 14.512a6 6 0 0 0 3.461-4.127c.148-.625-.659-.97-1.248-.714a4 4 0 0 1-5.259-5.26c.255-.589-.09-1.395-.716-1.248a6 6 0 0 0-4.594 5.36"/></svg>`;
      case "fog":
        return `<svg ${base}><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 17H7M17 21H9"/></svg>`;
      case "drizzle":
        return `<svg ${base}><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M8 19v1M8 14v1M16 19v1M16 14v1M12 21v1M12 16v1"/></svg>`;
      case "rain":
        return `<svg ${base}><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6M8 14v6M12 16v6"/></svg>`;
      case "snow":
        return `<svg ${base}><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M8 15h.01M8 19h.01M12 17h.01M12 21h.01M16 15h.01M16 19h.01"/></svg>`;
      case "storm":
        return `<svg ${base}><path d="M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973"/><path d="m13 12-3 5h4l-3 5"/></svg>`;
      default:
        return `<svg ${base}><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`;
    }
  }

  async function fetchJsonWithTimeout(url, ms = 8000) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), ms);
    try {
      const res = await fetch(url, { signal: ac.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function reverseGeocode(coords, source) {
    const qs = new URLSearchParams({ localityLanguage: "zh" });
    if (coords) {
      qs.set("latitude", String(coords.latitude));
      qs.set("longitude", String(coords.longitude));
    }
    const d = await fetchJsonWithTimeout(`https://api.bigdatacloud.net/data/reverse-geocode-client?${qs.toString()}`);
    const lat = Number(d.latitude);
    const lon = Number(d.longitude);
    const name = [d.city, d.locality, d.principalSubdivision].find((s) => typeof s === "string" && s.trim().length > 0)?.trim();
    if (!name || !Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error("Incomplete geocode");
    return { name, latitude: lat, longitude: lon, source };
  }

  async function resolveWeatherLocation() {
    try {
      const saved = JSON.parse(localStorage.getItem(WEATHER_LOC_KEY) || "null");
      if (saved && saved.name && Number.isFinite(saved.latitude) && Number.isFinite(saved.longitude)) {
        return { ...saved, source: "manual" };
      }
    } catch {}

    // 1. Browser GPS geolocation (if permitted within 6.5s)
    const gpsCoords = await new Promise((resolve) => {
      if (!("geolocation" in navigator)) return resolve(null);
      let done = false;
      const finish = (val) => {
        if (!done) {
          done = true;
          clearTimeout(t);
          resolve(val);
        }
      };
      const t = setTimeout(() => finish(null), 6500);
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => finish({ latitude: coords.latitude, longitude: coords.longitude }),
        () => finish(null),
        { enableHighAccuracy: false, timeout: 6500, maximumAge: 1800000 }
      );
    });

    if (gpsCoords) {
      try {
        return await reverseGeocode(gpsCoords, "gps");
      } catch {
        return { name: "当前位置", latitude: gpsCoords.latitude, longitude: gpsCoords.longitude, source: "gps" };
      }
    }

    // 2. Network IP geolocation (BigDataCloud -> ip.sb -> ipinfo)
    try {
      return await reverseGeocode(null, "ip");
    } catch {}
    try {
      const sb = await fetchJsonWithTimeout("https://api.ip.sb/geoip", 6000);
      if (sb && sb.city && Number.isFinite(sb.latitude) && Number.isFinite(sb.longitude)) {
        return { name: String(sb.city), latitude: sb.latitude, longitude: sb.longitude, source: "ip" };
      }
    } catch {}
    try {
      const info = await fetchJsonWithTimeout("https://ipinfo.io/json", 6000);
      if (info && info.city && typeof info.loc === "string") {
        const [lat, lon] = info.loc.split(",").map(Number);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          return { name: String(info.city), latitude: lat, longitude: lon, source: "ip" };
        }
      }
    } catch {}

    // 3. Default city fallback
    return DEFAULT_WEATHER_LOC;
  }

  async function loadWeatherData(force = false) {
    const savedLocRaw = (() => { try { return localStorage.getItem(WEATHER_LOC_KEY); } catch { return null; } })();
    if (!force && memoryWeather && Date.now() - memoryWeather.savedAt < 900000 && memoryWeather.savedLocRaw === savedLocRaw) {
      return memoryWeather.weather;
    }
    if (!force) {
      try {
        const cached = JSON.parse(sessionStorage.getItem(WEATHER_CACHE_KEY) || "null");
        if (cached && Date.now() - cached.savedAt < 900000 && cached.savedLocation === savedLocRaw && cached.weather) {
          memoryWeather = { savedAt: cached.savedAt, savedLocRaw, weather: cached.weather };
          return cached.weather;
        }
      } catch {}
    }
    if (weatherFetchPromise && !force) return weatherFetchPromise;

    weatherFetchPromise = (async () => {
      const loc = await resolveWeatherLocation();
      const qs = new URLSearchParams({
        latitude: loc.latitude.toFixed(4),
        longitude: loc.longitude.toFixed(4),
        current: "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day",
        hourly: "temperature_2m,weather_code,precipitation_probability,is_day",
        daily: "temperature_2m_max,temperature_2m_min",
        timezone: "auto",
        forecast_days: "2",
      });
      const data = await fetchJsonWithTimeout(`https://api.open-meteo.com/v1/forecast?${qs.toString()}`, 9000);
      if (!data.current || !data.hourly || !data.daily) throw new Error("Incomplete weather data");

      const cond = mapWeatherCode(data.current.weather_code);
      const curHourKey = `${String(data.current.time).slice(0, 13)}:00`;
      const curIdx = data.hourly.time.indexOf(curHourKey);
      const upcoming = data.hourly.time
        .map((t, i) => ({ time: t, index: i }))
        .filter((item) => item.time > curHourKey)
        .slice(0, 4);

      const hourly = [
        {
          time: "现在",
          isNow: true,
          temperature: Math.round(data.current.temperature_2m),
          pop: Math.round((curIdx >= 0 ? data.hourly.precipitation_probability?.[curIdx] : 0) ?? 0),
          isDay: data.current.is_day === 1,
          ...cond,
        },
        ...upcoming.map(({ time, index }) => ({
          time: `${time.slice(11, 13)}时`,
          isNow: false,
          temperature: Math.round(data.hourly.temperature_2m[index]),
          pop: Math.round(data.hourly.precipitation_probability?.[index] ?? 0),
          isDay: data.hourly.is_day?.[index] === 1,
          ...mapWeatherCode(data.hourly.weather_code[index]),
        })),
      ];

      const weather = {
        city: loc.name,
        source: loc.source,
        temperature: Math.round(data.current.temperature_2m),
        apparent: Math.round(data.current.apparent_temperature),
        humidity: Math.round(data.current.relative_humidity_2m),
        windSpeed: Math.round(data.current.wind_speed_10m),
        high: Math.round(data.daily.temperature_2m_max[0]),
        low: Math.round(data.daily.temperature_2m_min[0]),
        isDay: data.current.is_day === 1,
        label: cond.label,
        icon: cond.icon,
        hourly,
      };

      const savedAt = Date.now();
      memoryWeather = { savedAt, savedLocRaw, weather };
      try {
        sessionStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({ savedAt, savedLocation: savedLocRaw, weather }));
      } catch {}
      return weather;
    })().finally(() => {
      weatherFetchPromise = null;
    });

    return weatherFetchPromise;
  }

  function renderWeatherMarkup(w) {
    const pinIcon =
      w.source === "gps"
        ? '<svg class="weather-pin-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>'
        : '<svg class="weather-pin-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';

    return `
      <header class="weather-head">
        <div class="weather-city-wrap">
          ${pinIcon}
          <h3 class="weather-city">${escapeHtml(w.city)}</h3>
        </div>
        <button type="button" class="weather-source-btn" data-weather-open title="切换或搜索城市">
          <span>${escapeHtml(SOURCE_LABELS[w.source] || "自动定位")}</span>
          <span>▾</span>
        </button>
      </header>
      <div class="weather-hero">
        <div>
          <div class="weather-temp-row">
            <span class="weather-temp-num">${w.temperature}</span>
            <span class="weather-temp-unit">°</span>
          </div>
          <p class="weather-cond">${escapeHtml(w.label)}</p>
          <p class="weather-range">最高 ${w.high}° · 最低 ${w.low}°</p>
        </div>
        <div class="weather-icon-badge">${renderWeatherIconSvg(w.icon, w.isDay, 38)}</div>
      </div>
      <div class="weather-hourly-wrap">
        <p class="weather-sub-label">逐小时预报</p>
        <div class="weather-hourly-strip">
          ${w.hourly
            .map(
              (h) => `<div class="weather-hour-tile${h.isNow ? " is-now" : ""}">
            <span class="weather-hour-time">${escapeHtml(h.time)}</span>
            <span class="weather-hour-icon">${renderWeatherIconSvg(h.icon, h.isDay, 16)}</span>
            <span class="weather-hour-temp">${h.temperature}°</span>
            <span class="weather-hour-pop">${h.pop >= 20 ? `${h.pop}%` : ""}</span>
          </div>`
            )
            .join("")}
        </div>
      </div>
      <div class="weather-metrics">
        <div class="weather-metric">
          <div class="weather-metric-head"><span>体感</span></div>
          <p class="weather-metric-val">${w.apparent}°</p>
        </div>
        <div class="weather-metric">
          <div class="weather-metric-head"><span>湿度</span></div>
          <p class="weather-metric-val">${w.humidity}%</p>
        </div>
        <div class="weather-metric">
          <div class="weather-metric-head"><span>风速</span></div>
          <p class="weather-metric-val">${w.windSpeed} km/h</p>
        </div>
      </div>`;
  }

  function initWeatherWidgets(container) {
    const widget = container.querySelector("[data-weather-widget]");
    if (!widget) return;

    const bodyEl = widget.querySelector("[data-weather-body]");
    const pickerEl = widget.querySelector("[data-weather-picker]");
    const closeBtn = widget.querySelector("[data-weather-close]");
    const formEl = widget.querySelector("[data-weather-form]");
    const inputEl = widget.querySelector("[data-weather-input]");
    const submitBtn = widget.querySelector("[data-weather-submit]");
    const resultsEl = widget.querySelector("[data-weather-results]");
    const resetBtn = widget.querySelector("[data-weather-reset]");

    const paint = async (force = false) => {
      try {
        const w = await loadWeatherData(force);
        if (!document.body.contains(widget)) return;
        bodyEl.innerHTML = renderWeatherMarkup(w);
        const openBtn = bodyEl.querySelector("[data-weather-open]");
        if (openBtn && pickerEl) {
          openBtn.addEventListener("click", () => {
            pickerEl.hidden = false;
            setTimeout(() => inputEl && inputEl.focus(), 20);
          });
        }
      } catch {
        if (!document.body.contains(widget)) return;
        bodyEl.innerHTML = `<div class="weather-search-msg">天气暂时加载失败<br/><button type="button" class="weather-reset-btn" data-weather-retry>点击重试</button></div>`;
        const retryBtn = bodyEl.querySelector("[data-weather-retry]");
        if (retryBtn) retryBtn.addEventListener("click", () => paint(true));
      }
    };

    if (closeBtn && pickerEl) {
      closeBtn.addEventListener("click", () => { pickerEl.hidden = true; });
    }

    if (resetBtn && pickerEl) {
      resetBtn.addEventListener("click", () => {
        try {
          localStorage.removeItem(WEATHER_LOC_KEY);
          sessionStorage.removeItem(WEATHER_CACHE_KEY);
        } catch {}
        memoryWeather = null;
        pickerEl.hidden = true;
        if (resultsEl) resultsEl.innerHTML = "";
        if (inputEl) inputEl.value = "";
        paint(true);
      });
    }

    if (formEl && inputEl && resultsEl) {
      formEl.addEventListener("submit", async (e) => {
        e.preventDefault();
        const q = inputEl.value.trim();
        if (!q) return;
        if (submitBtn) submitBtn.disabled = true;
        resultsEl.innerHTML = '<p class="weather-search-msg">搜索城市中…</p>';
        try {
          const qs = new URLSearchParams({ name: q, count: "5", language: "zh", format: "json" });
          const data = await fetchJsonWithTimeout(`https://geocoding-api.open-meteo.com/v1/search?${qs.toString()}`, 7000);
          const list = Array.isArray(data.results) ? data.results : [];
          if (list.length === 0) {
            resultsEl.innerHTML = '<p class="weather-search-msg">未找到匹配城市，请换个关键词</p>';
          } else {
            resultsEl.innerHTML = list
              .map((c, idx) => {
                const detail = [c.admin1, c.country].filter(Boolean).join(" · ");
                return `<button type="button" class="weather-city-option" data-city-idx="${idx}"><span><span class="weather-city-opt-name">${escapeHtml(c.name)}</span><span class="weather-city-opt-sub">${escapeHtml(detail || "城市位置")}</span></span><span>›</span></button>`;
              })
              .join("");
            resultsEl.querySelectorAll("[data-city-idx]").forEach((btn) => {
              btn.addEventListener("click", () => {
                const chosen = list[Number(btn.dataset.cityIdx)];
                if (!chosen) return;
                const loc = { name: chosen.name, latitude: chosen.latitude, longitude: chosen.longitude, source: "manual" };
                try {
                  localStorage.setItem(WEATHER_LOC_KEY, JSON.stringify(loc));
                  sessionStorage.removeItem(WEATHER_CACHE_KEY);
                } catch {}
                memoryWeather = null;
                pickerEl.hidden = true;
                resultsEl.innerHTML = "";
                inputEl.value = "";
                paint(true);
              });
            });
          }
        } catch {
          resultsEl.innerHTML = '<p class="weather-search-msg">城市搜索失败，请稍后重试</p>';
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }

    paint(false);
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
    initWeatherWidgets(main);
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
