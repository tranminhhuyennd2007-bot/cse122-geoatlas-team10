/* GeoAtlas — Cinematic Intro Controller */
(function () {
  const overlay = document.getElementById("geoatlas-intro");
  if (!overlay) return;

  const STORAGE_KEY = "geoatlas_intro_seen";
  const SCENES = [
    {
      id: "gi-scene-1",
      duration: 4600,
      tag: "Chương I · Đại ngàn",
      text: "Băng qua khu rừng rậm nguyên sinh...",
      speech: "Crossing through the dense primeval forest."
    },
    {
      id: "gi-scene-2",
      duration: 4600,
      tag: "Chương II · Dòng sông",
      text: "Bơi qua dòng sông giữa núi rừng...",
      speech: "Swimming across the wild mountain river."
    },
    {
      id: "gi-scene-3",
      duration: 4600,
      tag: "Chương III · Đỉnh cao",
      text: "Hãy theo chân Robinson nào, nhà thám hiểm",
      speech: "Follow Robinson now, explorer."
    }
  ];
  const TOTAL_MS = SCENES.reduce((sum, s) => sum + s.duration, 0);
  const VIDEO_FADE_LEAD = 1.8;

  const videoEl = document.getElementById("gi-video");
  const caption = document.getElementById("gi-caption");
  const tagEl = document.getElementById("gi-tag");
  const textEl = document.getElementById("gi-text");
  const flash = document.getElementById("gi-flash");
  const progressFill = document.getElementById("gi-progress-fill");
  const skipBtn = document.getElementById("gi-skip");
  const replayBtn = document.getElementById("gi-replay");
  const muteBtn = document.getElementById("gi-mute");
  const replayFromHome = document.getElementById("lh-replay-intro");
  const canvas = document.getElementById("gi-particles");

  function updateMuteBtn() {
    if (!muteBtn || !videoEl) return;
    muteBtn.textContent = videoEl.muted ? "🔇 Bật tiếng" : "🔊 Tắt tiếng";
  }

  function startWebMusic() {
    try { localStorage.setItem("geoatlas_music", "1"); } catch (e) {}
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "geoatlas-music-play" }, "*");
        return;
      }
    } catch (e) {}
    const musicToggle = document.getElementById("lh-music-toggle");
    if (musicToggle && musicToggle.getAttribute("aria-pressed") !== "true") {
      musicToggle.click();
    }
  }

  let timers = [];
  let rafId = null;
  let startTime = 0;
  let finishing = false;
  let lastCaptionIndex = -1;
  let useVideo = Boolean(videoEl);

  function clearTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
    if (rafId) cancelAnimationFrame(rafId);
  }

  function showScene(index) {
    SCENES.forEach((s, i) => {
      const el = document.getElementById(s.id);
      if (!el) return;
      if (i === index) {
        const img = el.querySelector("img");
        el.classList.remove("is-active");
        if (img) void img.offsetWidth;
        el.classList.add("is-active");
      } else {
        el.classList.remove("is-active");
      }
    });

    const scene = SCENES[index];
    if (scene) {
      tagEl.textContent = scene.tag;
      textEl.textContent = scene.text;
      caption.classList.add("is-show");
    }
  }

  function pauseWebMusic() {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "geoatlas-music-pause" }, "*");
      }
    } catch (e) {}
  }

  function pickDeepEnglishVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const enVoices = voices.filter((v) => /^en(-|_|$)/i.test(v.lang));
    if (!enVoices.length) return null;
    const preferredMale = enVoices.find((v) =>
      /david|daniel|mark|george|alex|guy|christopher|ryan|male|google uk english male/i.test(v.name)
    );
    return preferredMale || enVoices[0];
  }

  function speakSubtitle(text) {
    if (!("speechSynthesis" in window) || !text) return;
    if (videoEl && videoEl.muted) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-US";
      const voice = pickDeepEnglishVoice();
      if (voice) utter.voice = voice;
      utter.pitch = 0.72; // Giọng nam trầm kể chuyện
      utter.rate = 0.92;  // Đọc chậm rãi, rõ ràng
      utter.volume = 0.95;
      window.speechSynthesis.speak(utter);
    } catch (e) {}
  }

  function stopNarration() {
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  function setCaption(index) {
    if (index === lastCaptionIndex) return;
    lastCaptionIndex = index;
    const scene = SCENES[index];
    if (scene) {
      tagEl.textContent = scene.tag;
      textEl.textContent = scene.text;
      caption.classList.add("is-show");
      speakSubtitle(scene.speech || scene.text);
    }
  }

  function finishIntro() {
    if (finishing) return;
    finishing = true;
    clearTimers();
    stopNarration();
    if (videoEl) {
      try { videoEl.pause(); } catch (e) {}
    }
    progressFill.style.width = "100%";
    try { sessionStorage.setItem(STORAGE_KEY, "1"); } catch (e) {}

    flash.classList.add("is-show");
    caption.classList.remove("is-show");

    setTimeout(() => {
      overlay.classList.add("is-hidden");
      document.body.classList.remove("gi-revealing");
      startWebMusic();
      setTimeout(() => {
        flash.classList.remove("is-show");
        overlay.classList.add("is-gone");
      }, 1650);
    }, 280);
  }

  function tickProgress() {
    const elapsed = performance.now() - startTime;
    const pct = Math.min(100, (elapsed / TOTAL_MS) * 100);
    progressFill.style.width = pct + "%";
    if (elapsed < TOTAL_MS) {
      rafId = requestAnimationFrame(tickProgress);
    }
  }

  function playFallbackSlides() {
    if (videoEl) videoEl.classList.add("is-hidden");
    showScene(0);
    rafId = requestAnimationFrame(tickProgress);

    let offset = SCENES[0].duration;
    timers.push(setTimeout(() => showScene(1), offset));
    offset += SCENES[1].duration;
    timers.push(setTimeout(() => showScene(2), offset));
    offset += SCENES[2].duration;
    timers.push(setTimeout(finishIntro, offset));
  }

  function playIntro() {
    clearTimers();
    pauseWebMusic();
    finishing = false;
    lastCaptionIndex = -1;
    overlay.classList.remove("is-gone", "is-hidden");
    document.body.classList.add("gi-revealing");
    flash.classList.remove("is-show");
    progressFill.style.width = "0%";
    startTime = performance.now();

    if (useVideo && videoEl) {
      videoEl.classList.remove("is-hidden");
      SCENES.forEach((s) => {
        const el = document.getElementById(s.id);
        if (el) el.classList.remove("is-active");
      });
      setCaption(0);
      videoEl.currentTime = 0;
      videoEl.muted = false;
      updateMuteBtn();
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Browser blocked unmuted autoplay; play muted and unmute on first interaction
          videoEl.muted = true;
          updateMuteBtn();
          const retry = videoEl.play();
          if (retry && typeof retry.catch === "function") {
            retry.catch(() => {
              useVideo = false;
              playFallbackSlides();
            });
          }
        });
      }
      return;
    }

    playFallbackSlides();
  }

  if (videoEl) {
    videoEl.addEventListener("timeupdate", () => {
      if (!useVideo || !videoEl.duration || finishing) return;
      const t = videoEl.currentTime;
      const d = videoEl.duration;
      progressFill.style.width = Math.min(100, (t / d) * 100) + "%";

      if (t < d * 0.33) {
        setCaption(0);
      } else if (t < d * 0.66) {
        setCaption(1);
      } else {
        setCaption(2);
      }

      if (d - t <= VIDEO_FADE_LEAD) {
        finishIntro();
      }
    });

    videoEl.addEventListener("ended", finishIntro);
    videoEl.addEventListener("error", () => {
      if (useVideo && !finishing) {
        useVideo = false;
        playFallbackSlides();
      }
    });
  }

  if (muteBtn && videoEl) {
    muteBtn.addEventListener("click", () => {
      videoEl.muted = !videoEl.muted;
      if (!videoEl.muted && !finishing) {
        if (videoEl.paused) videoEl.play().catch(() => {});
        const currentScene = SCENES[lastCaptionIndex >= 0 ? lastCaptionIndex : 0];
        if (currentScene) speakSubtitle(currentScene.speech || currentScene.text);
      } else {
        stopNarration();
      }
      updateMuteBtn();
    });
  }
  if (skipBtn) skipBtn.addEventListener("click", finishIntro);
  if (replayBtn) replayBtn.addEventListener("click", playIntro);
  if (replayFromHome) replayFromHome.addEventListener("click", playIntro);

  // Floating golden dust particles
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const dust = [];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resize);
    resize();

    for (let i = 0; i < 38; i++) {
      dust.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2 + 0.6,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -Math.random() * 0.35 - 0.08,
        a: Math.random() * 0.5 + 0.2
      });
    }

    function draw() {
      if (!overlay.classList.contains("is-gone")) {
        ctx.clearRect(0, 0, w, h);
        for (const p of dust) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 224, 150, ${p.a})`;
          ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  // Auto-play on first visit of the session
  let seen = false;
  try { seen = sessionStorage.getItem(STORAGE_KEY) === "1"; } catch (e) {}
  if (seen) {
    overlay.classList.add("is-hidden", "is-gone");
  } else {
    playIntro();
  }
})();
