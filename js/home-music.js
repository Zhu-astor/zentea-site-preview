/*
 * 首頁背景配樂（12/02）：小聲循環播放，右下角按鈕可以開關。
 * 瀏覽器不允許網頁一打開就自動出聲，所以等訪客第一次點擊或按鍵時才開始（之前按過「關」就不會自己開）。
 * 換到別的分頁時暫停，回來再繼續。訪客的開關選擇記在這台瀏覽器。
 */
(function () {
  const SRC = "assets/audio/home-bgm.mp3";
  const VOLUME = 0.25; // 音量 0～1
  const KEY = "zt-home-music";
  const en = document.documentElement.lang === "en";
  const label = { on: en ? "Mute music" : "關閉音樂", off: en ? "Play music" : "播放音樂" };

  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch (e) { /* 無痕模式等：不記也沒關係 */ } };

  const audio = new Audio(SRC);
  audio.loop = true;
  audio.preload = "none";
  audio.volume = 0;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "home-music";
  btn.innerHTML =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/>' +
    '<g class="home-music__waves"><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></g>' +
    '<path class="home-music__mute" d="M16 9.5l5 5m0-5l-5 5"/></svg>';
  document.body.append(btn);

  let wanted = read() !== "off"; // 預設要播，除非訪客關過
  let fadeTimer = null;

  function render() {
    const playing = !audio.paused;
    btn.classList.toggle("is-on", playing);
    btn.setAttribute("aria-pressed", String(playing));
    btn.setAttribute("aria-label", playing ? label.on : label.off);
    btn.title = playing ? label.on : label.off;
  }

  function fadeTo(target, then) {
    clearInterval(fadeTimer);
    fadeTimer = setInterval(() => {
      const next = audio.volume + (target > audio.volume ? 0.02 : -0.03);
      if ((target > audio.volume && next >= target) || (target <= audio.volume && next <= target)) {
        audio.volume = Math.max(0, Math.min(1, target));
        clearInterval(fadeTimer);
        if (then) then();
      } else {
        audio.volume = Math.max(0, Math.min(1, next));
      }
    }, 60);
  }

  function play() {
    audio.play().then(() => { fadeTo(VOLUME); render(); }).catch(render);
  }
  function pause() {
    fadeTo(0, () => { audio.pause(); render(); });
  }

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    wanted = audio.paused;
    save(wanted ? "on" : "off");
    wanted ? play() : pause();
  });

  // 第一次點擊／按鍵才開始（瀏覽器規定）
  const startOnce = () => {
    ["pointerdown", "keydown"].forEach((t) => document.removeEventListener(t, startOnce, true));
    if (wanted && audio.paused) play();
  };
  ["pointerdown", "keydown"].forEach((t) => document.addEventListener(t, startOnce, true));

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { if (!audio.paused) { audio.pause(); render(); } }
    else if (wanted && audio.paused && navigator.userActivation && navigator.userActivation.hasBeenActive) play();
  });

  render();
})();
