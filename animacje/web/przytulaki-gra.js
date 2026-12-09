/**
 * Przygody Przytulaków — ukryte mini-gry Easter Egg w stylu Google Doodle.
 * Zero zewnętrznych bibliotek, zero ciężkich plików audio (Web Audio API).
 *
 * Dobre praktyki cyfrowe dla dzieci:
 *  - KAŻDA gra i KAŻDY tryb ma jasny, naturalny i pogodny KONIEC (zero nieskończonego klikania!).
 *  - Ukryte jako Easter Egg — nie rozpraszają rodziców zaglądających po informacje.
 *
 * Odkrywanie po maskotce (każdy przytulak ma swoją przygodę!):
 *  - 5× klik w Zajączka  -> „Skaczący Zajączek” (styl Google Dino, meta przy tęczy 200 m)
 *  - 5× klik w Misia     -> „Złap Tęczę z Misiem” (35 s, łapanie spadających gwiazdek)
 *  - 5× klik w Kaczuszkę -> „Orkiestra Kaczuszki” (6-rundowa zagadka muzyczna Simon Says)
 *  - Link [data-przytulaki-gra-open="akuku|zajaczek|misio|orkiestra"] -> otwiera wybraną grę
 */

(function (global) {
  const BEST_PREFIX = 'przytulanka_best_v3_';
  const GOODBYE_NOTE = 'Przytulaki machają na pożegnanie — czas na prawdziwe zabawy! 💛';

  const SITE_URL = 'https://www.przedszkoleprzytulanka.pl';

  // Poprawna polska odmiana rzeczowników po liczebnikach (np. 1 przywitanie, 43 przywitania, 12 przywitań)
  function pluralPl(n, one, few, many) {
    const abs = Math.abs(Math.round(n));
    const mod10 = abs % 10;
    const mod100 = abs % 100;
    if (abs === 1) return `${n} ${one}`;
    if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return `${n} ${few}`;
    return `${n} ${many}`;
  }
  const GAMES_META = {
    zajaczek: { label: '🐰 Skaczący Zajączek', title: '🐰 Skaczący Zajączek — skok do tęczy', mascot: 'krolik' },
    misio: { label: '🧸 Złap Tęczę z Misiem', title: '🧸 Złap Tęczę z Misiem', mascot: 'misio' },
    orkiestra: { label: '🐥 Orkiestra Kaczuszki', title: '🐥 Orkiestra Kaczuszki — muzyczna zagadka', mascot: 'kaczuszka' },
    akuku: { label: '✨ A kuku, Przytulaki!', title: '✨ A kuku, Przytulaki!', mascot: 'kaczuszka' },
  };

  let soundEnabled = true;
  let audioCtx = null;

  function playTone(freq, duration = 0.18, type = 'sine', slideTo = null, vol = 0.12) {
    if (!soundEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();
      osc.type = type;
      filter.type = 'lowpass';
      filter.frequency.value = 1500;
      const now = audioCtx.currentTime;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.04);
    } catch (_) {}
  }

  function playMascotTone(kind) {
    if (kind === 'kaczuszka') {
      // Miękki, ciepły dzwoneczek / kalimba (G5 -> A5, bez ostrego pisku)
      playTone(784.0, 0.24, 'sine', null, 0.11);
      setTimeout(() => playTone(880.0, 0.26, 'sine', null, 0.095), 75);
    } else if (kind === 'krolik') {
      // Ciepły drewniany ksylofon (E5, krótki i miły dla ucha)
      playTone(659.3, 0.2, 'sine', null, 0.13);
      playTone(659.3, 0.1, 'triangle', null, 0.035);
    } else {
      // Przytulna marimba Misia (C4 + delikatna oktawa C5, wyraźna też na telefonie)
      playTone(261.6, 0.32, 'sine', null, 0.17);
      playTone(523.3, 0.22, 'sine', null, 0.055);
    }
  }

  function playFanfare() {
    [523.3, 659.3, 784.0, 1046.5].forEach((f, i) =>
      setTimeout(() => playTone(f, 0.26, 'sine', null, 0.11), i * 105)
    );
  }

  function playOops() {
    playTone(280, 0.24, 'sine', 210, 0.1);
  }

  const memoryBest = {};

  function getBest(gameKey) {
    let stored = 0;
    try {
      stored = parseInt(localStorage.getItem(BEST_PREFIX + gameKey) || '0', 10) || 0;
    } catch (_) {}
    return Math.max(stored, memoryBest[gameKey] || 0);
  }
  function saveBest(gameKey, score) {
    const prev = getBest(gameKey);
    if (score > prev) {
      memoryBest[gameKey] = score;
      try {
        localStorage.setItem(BEST_PREFIX + gameKey, String(score));
      } catch (_) {}
      return { best: score, isNew: true };
    }
    return { best: prev, isNew: false };
  }

  function collectSvgTemplates() {
    const map = {};
    ['kaczuszka', 'krolik', 'misio'].forEach((name) => {
      const svg = document.querySelector(`svg.przytulak--${name}`);
      if (svg) {
        const clone = svg.cloneNode(true);
        clone.classList.remove('is-excited');
        clone.removeAttribute('data-przytulak-bound');
        clone.removeAttribute('data-pg-easter-bound');
        clone.querySelectorAll('.p-snow-dust').forEach((n) => n.remove());
        map[name] = clone.outerHTML;
      }
    });
    return map;
  }

  function svgToImage(svgHtml, onReady) {
    const img = new Image();
    if (!svgHtml) return img;
    let fixed = svgHtml;
    if (!/\bwidth=/.test(fixed.slice(0, 260))) {
      fixed = fixed.replace('<svg ', '<svg width="320" height="320" ');
    }
    if (onReady) img.addEventListener('load', onReady);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fixed);
    return img;
  }

  function showToast(text) {
    let toast = document.querySelector('.pg-easter-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'pg-easter-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.classList.add('is-shown');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('is-shown'), 2100);
  }

  function mountGames(container, templates, onClose) {
    let redrawIdle = () => {};
    const images = {
      kaczuszka: svgToImage(templates.kaczuszka, () => redrawIdle()),
      krolik: svgToImage(templates.krolik, () => redrawIdle()),
      misio: svgToImage(templates.misio, () => redrawIdle()),
    };

    container.innerHTML = `
      <div class="pg-head">
        <h2 class="pg-title" data-pg-title>🐰 Skaczący Zajączek</h2>
        <div class="pg-head-actions">
          <button class="pg-icon-btn" type="button" data-pg-sound aria-pressed="true">🔊 Dźwięk</button>
          ${onClose ? '<button class="pg-icon-btn" type="button" data-pg-close aria-label="Zamknij">Zamknij ✕</button>' : ''}
        </div>
      </div>
      <div class="pg-game-tabs" role="tablist" aria-label="Wybierz przygodę przytulaka">
        ${Object.entries(GAMES_META)
          .map(
            ([k, m]) =>
              `<button class="pg-game-tab" type="button" role="tab" data-pg-switch="${k}">${m.label}</button>`
          )
          .join('')}
      </div>
      <div class="pg-body">
        <div class="pg-bar">
          <div class="pg-modes" data-pg-modes></div>
          <div class="pg-stats" data-pg-stats></div>
        </div>
        <div class="pg-stage" data-pg-stage>
          <div data-pg-mount></div>
          <div class="pg-overlay" data-pg-start-overlay>
            <h3 class="pg-result__title" data-pg-start-title>Gotowy na przygodę?</h3>
            <p class="pg-result__sub" data-pg-start-desc></p>
            <button class="pg-start-btn" type="button" data-pg-start>▶ Start!</button>
          </div>
          <div class="pg-result" data-pg-result hidden role="status" aria-live="polite">
            <span class="pg-result__badge" data-pg-res-badge>Koniec przygody!</span>
            <div class="pg-result__score" data-pg-res-score>0</div>
            <h3 class="pg-result__title" data-pg-res-title>Brawo!</h3>
            <p class="pg-result__sub" data-pg-res-sub></p>
            <div class="pg-result__actions">
              <button class="pg-start-btn" type="button" data-pg-replay>↻ Zagraj jeszcze raz</button>
              ${onClose ? '<button class="pg-mode-btn" type="button" data-pg-close-end>Wróć na stronę</button>' : ''}
            </div>
            <div class="pg-diploma-bar">
              <input class="pg-name-input" type="text" maxlength="24" placeholder="Imię na dyplomik (opcjonalnie)" aria-label="Imię na dyplomik (opcjonalnie)" data-pg-name />
              <button class="pg-share-btn" type="button" data-pg-diploma>🏅 Dyplomik PNG</button>
              <button class="pg-share-btn" type="button" data-pg-share>📤 Udostępnij</button>
            </div>
          </div>
        </div>
        <div class="pg-footer">
          <span class="pg-msg" data-pg-msg></span>
          <button class="pg-mode-btn" type="button" data-pg-restart hidden>↻ Od nowa</button>
        </div>
      </div>
    `;

    const titleEl = container.querySelector('[data-pg-title]');
    const soundBtn = container.querySelector('[data-pg-sound]');
    const closeBtn = container.querySelector('[data-pg-close]');
    const closeEndBtn = container.querySelector('[data-pg-close-end]');
    const tabBtns = Array.from(container.querySelectorAll('[data-pg-switch]'));
    const modesEl = container.querySelector('[data-pg-modes]');
    const statsEl = container.querySelector('[data-pg-stats]');
    const stageEl = container.querySelector('[data-pg-stage]');
    const mountEl = container.querySelector('[data-pg-mount]');
    const startOverlay = container.querySelector('[data-pg-start-overlay]');
    const startTitleEl = container.querySelector('[data-pg-start-title]');
    const startDescEl = container.querySelector('[data-pg-start-desc]');
    const resultEl = container.querySelector('[data-pg-result]');
    const resBadge = container.querySelector('[data-pg-res-badge]');
    const resScore = container.querySelector('[data-pg-res-score]');
    const resTitle = container.querySelector('[data-pg-res-title]');
    const resSub = container.querySelector('[data-pg-res-sub]');
    const replayBtn = container.querySelector('[data-pg-replay]');
    const nameInput = container.querySelector('[data-pg-name]');
    const shareBtn = container.querySelector('[data-pg-share]');
    const diplomaBtn = container.querySelector('[data-pg-diploma]');
    const msgEl = container.querySelector('[data-pg-msg]');
    const startBtn = container.querySelector('[data-pg-start]');
    const restartBtn = container.querySelector('[data-pg-restart]');

    let currentCleanup = () => {};
    let currentRestart = () => {};
    let activeKey = 'zajaczek';
    let lastResult = null;
    let resultGuardUntil = 0;

    function showStartOverlay(title, desc) {
      stageEl.classList.remove('is-showing-result');
      startTitleEl.textContent = title;
      startDescEl.textContent = desc;
      startOverlay.hidden = false;
      resultEl.hidden = true;
      restartBtn.hidden = true;
    }

    function hideResult() {
      stageEl.classList.remove('is-showing-result');
      resultEl.hidden = true;
      startOverlay.hidden = true;
      restartBtn.hidden = false;
    }

    function showResult({ badge, scoreText, title, sub }) {
      lastResult = { gameKey: activeKey, badge, scoreText, title, sub };
      resBadge.textContent = badge;
      resScore.textContent = scoreText;
      resTitle.textContent = title;
      resSub.textContent = sub;
      shareBtn.textContent = '📤 Udostępnij';
      stageEl.classList.add('is-showing-result');
      startOverlay.hidden = true;
      resultEl.hidden = false;
      restartBtn.hidden = true;
      // 1,4 s ochrony przed przypadkowym zrestartowaniem przy szybkim klikaniu / Spacji!
      resultGuardUntil = Date.now() + 1400;
      replayBtn.disabled = true;
      setTimeout(() => {
        replayBtn.disabled = false;
      }, 1400);
    }

    async function shareResult() {
      if (!lastResult) return;
      const meta = GAMES_META[lastResult.gameKey] || GAMES_META.zajaczek;
      const shareUrl = `${SITE_URL}/?przygoda=${lastResult.gameKey}`;
      const playerName = (nameInput.value || '').trim();
      const who = playerName ? `${playerName}: ` : '';
      const text = `${meta.label} — ${who}${lastResult.scoreText}! Pobaw się z przytulakami na stronie Przedszkola Przytulanka:`;

      if (navigator.share) {
        try {
          await navigator.share({
            title: `${meta.label} — Przedszkole Przytulanka`,
            text,
            url: shareUrl,
          });
          return;
        } catch (_) {
          /* użytkownik anulował okno udostępniania */
        }
      }
      const fullText = `${text} ${shareUrl}`;
      try {
        await navigator.clipboard.writeText(fullText);
        shareBtn.textContent = '✓ Skopiowano link!';
      } catch (_) {
        shareBtn.textContent = '✓ Gotowe!';
      }
      setTimeout(() => {
        shareBtn.textContent = '📤 Udostępnij';
      }, 2400);
    }

    function downloadDiploma() {
      if (!lastResult) return;
      const meta = GAMES_META[lastResult.gameKey] || GAMES_META.zajaczek;
      const playerName = (nameInput.value || '').trim();
      const c = document.createElement('canvas');
      c.width = 1080;
      c.height = 600;
      const ctx = c.getContext('2d');

      // Ciepłe tło dyplomiku
      const grad = ctx.createLinearGradient(0, 0, 0, 600);
      grad.addColorStop(0, '#FFFBF5');
      grad.addColorStop(1, '#F8EFFB');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 600);

      // Tęcza Przytulanki w tle
      const colors = ['#6B2D8B', '#EA76AC', '#EF7F1A', '#FFCC00', '#82B900'];
      colors.forEach((col, i) => {
        ctx.beginPath();
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 18;
        ctx.arc(540, 560, 440 - i * 20, Math.PI, 0);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      // Ramka
      ctx.strokeStyle = '#6B2D8B';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(28, 28, 1024, 544, 34);
      ctx.stroke();

      // Oficjalna nazwa przedszkola
      ctx.fillStyle = '#6B2D8B';
      ctx.font = 'bold 30px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PRZEDSZKOLE PRZYTULANKA', 540, 92);

      // Maskotka z lewej strony
      const mascotImg = images[meta.mascot] || images.krolik;
      if (mascotImg && mascotImg.complete) {
        ctx.drawImage(mascotImg, 88, 152, 230, 260);
      }

      // Treść dyplomiku (ze spersonalizowanym imieniem, jeśli podane)
      ctx.textAlign = 'left';
      ctx.fillStyle = '#EF7F1A';
      ctx.font = 'bold 26px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('DYPLOMIK PRZYGODY PRZYTULAKÓW', 360, 174);

      if (playerName) {
        ctx.fillStyle = '#6B2D8B';
        ctx.font = 'bold 34px "Segoe UI", system-ui, sans-serif';
        ctx.fillText(`Dyplom zdobywa: ${playerName}`, 360, 224);

        ctx.fillStyle = '#23284C';
        ctx.font = 'bold 34px "Segoe UI", system-ui, sans-serif';
        ctx.fillText(meta.label.replace(/^[^\wąćęłńóśźżĄĆĘŁŃÓŚŹŻ]+\s*/, ''), 360, 274);

        ctx.fillStyle = '#6B2D8B';
        ctx.font = '900 68px "Segoe UI", system-ui, sans-serif';
        ctx.fillText(lastResult.scoreText, 360, 356);

        ctx.fillStyle = '#4B5563';
        ctx.font = 'bold 26px "Segoe UI", system-ui, sans-serif';
        ctx.fillText(lastResult.title.replace(/^[^\wąćęłńóśźżĄĆĘŁŃÓŚŹŻ]+\s*/, ''), 360, 408);
      } else {
        ctx.fillStyle = '#23284C';
        ctx.font = 'bold 42px "Segoe UI", system-ui, sans-serif';
        ctx.fillText(meta.label.replace(/^[^\wąćęłńóśźżĄĆĘŁŃÓŚŹŻ]+\s*/, ''), 360, 240);

        ctx.fillStyle = '#6B2D8B';
        ctx.font = '900 72px "Segoe UI", system-ui, sans-serif';
        ctx.fillText(lastResult.scoreText, 360, 334);

        ctx.fillStyle = '#4B5563';
        ctx.font = 'bold 28px "Segoe UI", system-ui, sans-serif';
        ctx.fillText(lastResult.title.replace(/^[^\wąćęłńóśźżĄĆĘŁŃÓŚŹŻ]+\s*/, ''), 360, 394);
      }

      // Adres strony na dole
      ctx.textAlign = 'center';
      ctx.fillStyle = '#6B2D8B';
      ctx.beginPath();
      ctx.roundRect(300, 474, 480, 54, 27);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 24px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('www.przedszkoleprzytulanka.pl', 540, 509);

      const safeName = playerName
        ? '-' + playerName.toLowerCase().replace(/[^a-z0-9]+/gi, '').slice(0, 16)
        : '';
      const link = document.createElement('a');
      link.download = `przedszkole-przytulanka-dyplom-${lastResult.gameKey}${safeName}.png`;
      link.href = c.toDataURL('image/png');
      link.click();
    }

    function syncCanvasSize(canvas) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 80 && rect.height > 80) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.ceil(rect.width);
        const h = Math.ceil(rect.height);
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { W: w, H: h };
      }
      return { W: 600, H: 268 };
    }

    function clearFullCanvas(canvas, ctx) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    // ========================================================================
    // GRA 1: SKACZĄCY ZAJĄCZEK (styl Google Dino — meta przy tęczy 500 m!)
    // ========================================================================
    function initZajaczek() {
      const GOAL_DIST = 500;
      const MAX_LIVES = 4;
      modesEl.innerHTML = `<span class="pg-stat">Serduszka: <strong data-z-lives>❤️❤️❤️❤️</strong></span>`;
      statsEl.innerHTML = `
        <span class="pg-stat">Dystans: <strong data-z-dist>0</strong> / ${GOAL_DIST} m</span>
        <span class="pg-stat">Gwiazdki: <strong data-z-stars>0</strong></span>
        <span class="pg-stat">Rekord: <strong data-z-best>${getBest('zajaczek')}</strong></span>
      `;
      mountEl.innerHTML = `<div class="pg-canvas-wrap"><canvas class="pg-canvas" width="600" height="256"></canvas></div>`;
      msgEl.textContent = `Spacja, klik albo dotyk = skok Zajączka! Masz ${MAX_LIVES} serduszka — dobiegnij do tęczy na ${GOAL_DIST} m.`;
      showStartOverlay(
        '🐰 Skaczący Zajączek',
        `Przeskakuj klocki i kałuże (Spacja / klik / dotyk), zbieraj gwiazdki i dobiegnij do Tęczy na ${GOAL_DIST} m! Masz ${MAX_LIVES} serduszka.`
      );

      const canvas = mountEl.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      let { W, H } = syncCanvasSize(canvas);
      const livesEl = modesEl.querySelector('[data-z-lives]');
      const distEl = statsEl.querySelector('[data-z-dist]');
      const starsEl = statsEl.querySelector('[data-z-stars]');
      const bestEl = statsEl.querySelector('[data-z-best]');

      const groundY = () => H - 38;
      const bunnyX = () => Math.max(54, Math.min(88, Math.round(W * 0.16)));
      let raf = 0;
      let running = false;
      let dist = 0;
      let stars = 0;
      let lives = MAX_LIVES;
      let invulnFrames = 0;
      let speed = 3.7;
      let bunnyY = groundY();
      let vy = 0;
      let jumps = 0;
      let obstacles = [];
      let collectibles = [];
      let starPops = [];
      let spawnCd = 45;
      let starCd = 42;
      let clouds = [
        { x: W * 0.16, y: 38, r: 20 },
        { x: W * 0.52, y: 30, r: 24 },
        { x: W * 0.84, y: 44, r: 18 },
      ];

      function renderLives() {
        livesEl.textContent = '❤️'.repeat(lives) + '🤍'.repeat(Math.max(0, MAX_LIVES - lives));
      }

      function jump() {
        // Nie restartuj przypadkowo ekranu wyniku ani ekranu startowego!
        if (!running) {
          if (!startOverlay.hidden && resultEl.hidden) start();
          return;
        }
        if (jumps < 2) {
          vy = jumps === 0 ? -11.4 : -9.6;
          jumps += 1;
          playTone(jumps === 1 ? 520 : 680, 0.12, 'sine', jumps === 1 ? 780 : 980, 0.2);
        }
      }

      function drawScene() {
        const GY = groundY();
        const BX = bunnyX();
        clearFullCanvas(canvas, ctx);

        // Niebo + chmurki
        ctx.fillStyle = '#FFFFFF';
        clouds.forEach((c) => {
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
          ctx.arc(c.x + c.r * 0.8, c.y + 4, c.r * 0.75, 0, Math.PI * 2);
          ctx.arc(c.x - c.r * 0.8, c.y + 5, c.r * 0.7, 0, Math.PI * 2);
          ctx.fill();
        });

        // Zbliżająca się tęcza mety
        if (dist > GOAL_DIST - 55) {
          const rx = W + 40 - (dist - (GOAL_DIST - 55)) * (W / 63);
          const colors = ['#6B2D8B', '#EA76AC', '#EF7F1A', '#FFED00', '#82B900'];
          colors.forEach((col, i) => {
            ctx.beginPath();
            ctx.strokeStyle = col;
            ctx.lineWidth = 7;
            ctx.arc(rx, GY + 6, 94 - i * 8, Math.PI, 0);
            ctx.stroke();
          });
        }

        // Zielona łąka
        ctx.fillStyle = '#BFE27D';
        ctx.fillRect(0, GY, W, H - GY);
        ctx.fillStyle = '#82B900';
        ctx.fillRect(0, GY, W, 5);

        // Przeszkody
        obstacles.forEach((o) => {
          if (o.kind === 'block') {
            ctx.fillStyle = o.color;
            ctx.beginPath();
            ctx.roundRect(o.x, GY - o.h, o.w, o.h, 7);
            ctx.fill();
            ctx.strokeStyle = '#23284C';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.fillRect(o.x + 5, GY - o.h + 5, o.w - 10, 5);
          } else {
            ctx.fillStyle = '#6EC6FF';
            ctx.beginPath();
            ctx.ellipse(o.x + o.w / 2, GY + 2, o.w / 2, 7, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        // Gwiazdki
        collectibles.forEach((s) => {
          if (s.got) return;
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.fillStyle = '#FFCC00';
          ctx.strokeStyle = '#EF7F1A';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            const r = 12;
            const x = Math.cos(a) * r;
            const y = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });

        // Cień + Zajączek (bez zniekształceń proporcji na telefonie!)
        const air = Math.max(0, GY - bunnyY);
        const shadowScale = Math.max(0.45, 1 - air / 160);
        ctx.fillStyle = 'rgba(35, 40, 76, 0.16)';
        ctx.beginPath();
        ctx.ellipse(BX, GY + 4, 21 * shadowScale, 5 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();

        if (images.krolik.complete) {
          ctx.save();
          if (invulnFrames > 0 && Math.floor(invulnFrames / 5) % 2 === 0) {
            ctx.globalAlpha = 0.42;
          }
          ctx.translate(BX, bunnyY);
          const tilt = Math.max(-0.18, Math.min(0.16, vy * 0.014));
          ctx.rotate(tilt);
          ctx.drawImage(images.krolik, -31, -72, 62, 74);
          ctx.restore();
        }

        // Efekty "+1 ★" i "Ups!"
        starPops.forEach((p) => {
          ctx.globalAlpha = Math.max(0, p.life / 28);
          ctx.font = 'bold 14px system-ui';
          ctx.fillStyle = p.color || '#EF7F1A';
          ctx.textAlign = 'center';
          ctx.fillText(p.text || '+1 ★', p.x, p.y);
          ctx.globalAlpha = 1;
        });
      }

      function endRound(won) {
        running = false;
        cancelAnimationFrame(raf);
        // Spójna punktacja (kilkanaście–kilkadziesiąt pkt jak w pozostałych grach):
        // 1 pkt za każdą gwiazdkę + 1 pkt za każde 50 m + bonus za Tęczę (+5) i zachowane serduszka (+1/szt.)
        const distPts = Math.floor(dist / 50);
        const goalBonus = won ? 5 + lives : 0;
        const finalScore = stars + distPts + goalBonus;
        const { best, isNew } = saveBest('zajaczek', finalScore);
        bestEl.textContent = String(best);
        if (won) playFanfare();
        else playOops();

        showResult({
          badge: won ? '🌈 Meta przy Tęczy!' : isNew ? '🎉 Nowy rekord!' : 'Koniec biegu!',
          scoreText: `${finalScore} pkt`,
          title: won ? '🏆 Zajączek dotarł do tęczy!' : '🐰 Hop, świetny bieg!',
          sub: `Gwiazdki: ${stars} · Dystans: ${Math.round(dist)} m · Rekord: ${best} pkt. ${GOODBYE_NOTE}`,
        });
      }

      function tick() {
        if (!running) return;
        const GY = groundY();
        const BX = bunnyX();
        const scaleSpeed = W < 440 ? 0.8 : 1;
        speed = Math.min(5.9, 3.7 + dist * 0.0044) * scaleSpeed;
        dist += (speed / scaleSpeed) * 0.062;
        distEl.textContent = String(Math.min(GOAL_DIST, Math.round(dist)));

        vy += 0.6;
        bunnyY += vy;
        if (bunnyY >= GY) {
          bunnyY = GY;
          vy = 0;
          jumps = 0;
        }

        clouds.forEach((c) => {
          c.x -= speed * 0.25;
          if (c.x < -40) c.x = W + 40;
        });

        function addStarSafe(sx, sy) {
          if (collectibles.some((s) => Math.abs(s.x - sx) < 85)) return;
          collectibles.push({ x: sx, y: sy, got: false });
        }

        if (dist < GOAL_DIST - 28) {
          spawnCd -= 1;
          if (spawnCd <= 0) {
            const isBlock = Math.random() > 0.35;
            const obs = {
              x: W + 24,
              w: isBlock ? 26 + Math.random() * 12 : 40,
              h: isBlock ? 24 + Math.random() * 14 : 12,
              kind: isBlock ? 'block' : 'puddle',
              color: ['#EF7F1A', '#EA76AC', '#6B2D8B'][Math.floor(Math.random() * 3)],
            };
            obstacles.push(obs);
            if (Math.random() < 0.6) {
              addStarSafe(obs.x + obs.w / 2, GY - 80);
            }
            spawnCd = Math.max(72, 112 - dist * 0.065) + Math.random() * 34;
          }
          starCd -= 1;
          if (starCd <= 0) {
            const lowOrMid = Math.random() < 0.45 ? GY - 36 : GY - 76;
            addStarSafe(W + 24, lowOrMid);
            starCd = 62 + Math.random() * 40;
          }
        }

        obstacles.forEach((o) => (o.x -= speed));
        obstacles = obstacles.filter((o) => o.x > -70);

        collectibles.forEach((s) => {
          s.x -= speed;
          if (!s.got && Math.abs(s.x - BX) < 38 && Math.abs(s.y - (bunnyY - 36)) < 42) {
            s.got = true;
            stars += 1;
            starsEl.textContent = String(stars);
            starPops.push({ x: s.x, y: s.y - 6, life: 28 });
            playTone(880, 0.11, 'triangle', 1174, 0.24);
          }
        });
        collectibles = collectibles.filter((s) => s.x > -30 && !s.got);

        starPops.forEach((p) => {
          p.y -= 1.2;
          p.life -= 1;
        });
        starPops = starPops.filter((p) => p.life > 0);

        if (invulnFrames > 0) {
          invulnFrames -= 1;
        } else {
          for (const o of obstacles) {
            if (o.hit) continue;
            const hitX = BX + 13 > o.x + 5 && BX - 13 < o.x + o.w - 5;
            const hitY = bunnyY > GY - o.h + 7;
            if (hitX && hitY) {
              o.hit = true;
              lives -= 1;
              renderLives();
              if (lives <= 0) {
                drawScene();
                endRound(false);
                return;
              }
              invulnFrames = 72;
              vy = -6.8;
              starPops.push({ x: BX, y: bunnyY - 72, text: 'Ups! ❤️', color: '#EA76AC', life: 30 });
              playOops();
              break;
            }
          }
        }

        drawScene();

        if (dist >= GOAL_DIST) {
          endRound(true);
          return;
        }
        raf = requestAnimationFrame(tick);
      }

      function start() {
        hideResult();
        ({ W, H } = syncCanvasSize(canvas));
        cancelAnimationFrame(raf);
        running = true;
        dist = 0;
        stars = 0;
        lives = MAX_LIVES;
        invulnFrames = 0;
        renderLives();
        speed = 3.7;
        bunnyY = groundY();
        vy = 0;
        jumps = 0;
        obstacles = [];
        collectibles = [];
        starPops = [];
        spawnCd = 42;
        starCd = 40;
        distEl.textContent = '0';
        starsEl.textContent = '0';
        msgEl.textContent = 'Spacja / klik / dotyk = skok (gwiazdki wiszą w łuku skoku i nad trawą!).';
        raf = requestAnimationFrame(tick);
      }

      const onKey = (e) => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
        if (!resultEl.hidden) return;
        if (e.code === 'Space' || e.code === 'ArrowUp') {
          e.preventDefault();
          jump();
        }
      };
      const onPointer = (e) => {
        e.preventDefault();
        jump();
      };
      const onResize = () => {
        ({ W, H } = syncCanvasSize(canvas));
        if (!running) {
          bunnyY = groundY();
          drawScene();
        }
      };
      window.addEventListener('keydown', onKey);
      window.addEventListener('resize', onResize);
      canvas.addEventListener('pointerdown', onPointer);

      redrawIdle = drawScene;
      drawScene();
      currentRestart = start;
      currentCleanup = () => {
        running = false;
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('resize', onResize);
        canvas.removeEventListener('pointerdown', onPointer);
      };
    }

    // ========================================================================
    // GRA 2: ZŁAP TĘCZĘ Z MISIEM (35 s — zbierane kolory rozświetlają tęczę!)
    // ========================================================================
    function initMisio() {
      const ROUND_SEC = 35;
      modesEl.innerHTML = `<span class="pg-stat">Runda: <strong>${ROUND_SEC} s</strong></span>`;
      statsEl.innerHTML = `
        <span class="pg-stat">Punkty: <strong data-m-score>0</strong></span>
        <span class="pg-stat">Czas: <strong data-m-time>${ROUND_SEC}</strong> s</span>
        <span class="pg-stat">Rekord: <strong data-m-best>${getBest('misio')}</strong></span>
      `;
      mountEl.innerHTML = `<div class="pg-canvas-wrap"><canvas class="pg-canvas" width="600" height="256"></canvas></div>`;
      msgEl.textContent = 'Przesuwaj Misia palcem, myszką lub strzałkami ← →: kolory (+1), chmurki (-2)!';
      showStartOverlay(
        '🧸 Złap Tęczę z Misiem',
        `Łap spadające kolory tęczy (+1 pkt — każdy kolor rozświetla niebo!) i omijaj deszczowe chmurki (-2 pkt). Runda trwa ${ROUND_SEC} s.`
      );

      const canvas = mountEl.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      let { W, H } = syncCanvasSize(canvas);
      const scoreEl = statsEl.querySelector('[data-m-score]');
      const timeEl = statsEl.querySelector('[data-m-time]');
      const bestEl = statsEl.querySelector('[data-m-best]');

      let raf = 0;
      let clock = null;
      let running = false;
      let score = 0;
      let timeLeft = ROUND_SEC;
      let bearX = W / 2;
      let targetX = W / 2;
      let lastGoodX = W / 2;
      let hurtFrames = 0;
      let items = [];
      let spawnCd = 18;
      let keysHeld = { left: false, right: false };
      let pops = [];

      const COLORS = ['#6B2D8B', '#EA76AC', '#EF7F1A', '#FFCC00', '#82B900'];
      const colorCounts = [0, 0, 0, 0, 0];

      function draw() {
        clearFullCanvas(canvas, ctx);

        // Tęcza w tle (proporcjonalna do szerokości ekranu!)
        const maxR = Math.min(W * 0.44, H * 0.88);
        COLORS.forEach((col, i) => {
          const glow = Math.min(0.85, 0.12 + colorCounts[i] * 0.24);
          ctx.beginPath();
          ctx.strokeStyle = col;
          ctx.globalAlpha = glow;
          ctx.lineWidth = Math.max(7, Math.round(maxR * 0.048));
          ctx.arc(W / 2, H - 8, Math.max(20, maxR - i * Math.round(maxR * 0.055)), Math.PI, 0);
          ctx.stroke();
        });
        ctx.globalAlpha = 1;

        // Trawa
        ctx.fillStyle = '#C9E78F';
        ctx.fillRect(0, H - 28, W, 28);

        // Spadające kolory i chmurki
        items.forEach((it) => {
          ctx.save();
          ctx.translate(it.x, it.y);
          if (it.bad) {
            ctx.fillStyle = '#8490A8';
            ctx.beginPath();
            ctx.arc(0, 0, 13, 0, Math.PI * 2);
            ctx.arc(-10, 4, 9, 0, Math.PI * 2);
            ctx.arc(10, 4, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#4B5563';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-5, 14); ctx.lineTo(-8, 20);
            ctx.moveTo(0, 15); ctx.lineTo(-3, 21);
            ctx.moveTo(5, 14); ctx.lineTo(2, 20);
            ctx.stroke();
          } else {
            ctx.fillStyle = it.color;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
              const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
              const r = 13;
              const x = Math.cos(a) * r;
              const y = Math.sin(a) * r;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        });

        // Miś (1:1 proporcje na telefonie i komputerze!)
        if (images.misio.complete) {
          ctx.save();
          const shake = hurtFrames > 0 ? Math.sin(hurtFrames * 1.4) * 5 : 0;
          ctx.drawImage(images.misio, bearX - 36 + shake, H - 94, 72, 80);
          ctx.restore();
        }

        pops.forEach((p) => {
          ctx.globalAlpha = Math.max(0, p.life / 32);
          ctx.font = 'bold 14px system-ui';
          ctx.fillStyle = p.bad ? '#C81E1E' : '#6B2D8B';
          ctx.textAlign = 'center';
          ctx.fillText(p.text, p.x, p.y);
          ctx.globalAlpha = 1;
        });
      }

      function finish() {
        running = false;
        cancelAnimationFrame(raf);
        clearInterval(clock);
        const { best, isNew } = saveBest('misio', score);
        bestEl.textContent = String(best);
        playFanfare();
        const litCount = colorCounts.filter((c) => c > 0).length;
        const rank =
          score >= 22 ? '🌈 Mistrz Tęczy!' : score >= 12 ? '🧸 Przyjaciel Misia!' : '💛 Świetna zabawa!';
        showResult({
          badge: isNew ? '🎉 Nowy rekord!' : `Koniec czasu (${ROUND_SEC} s)`,
          scoreText: `${score} pkt`,
          title: rank,
          sub: `Rozświetlone kolory tęczy: ${litCount}/5 · Rekord: ${best} pkt. ${GOODBYE_NOTE}`,
        });
      }

      function tick() {
        if (!running) return;
        const padX = Math.max(38, Math.round(W * 0.09));
        if (keysHeld.left) targetX -= 9;
        if (keysHeld.right) targetX += 9;
        targetX = Math.max(padX, Math.min(W - padX, targetX));
        bearX += (targetX - bearX) * 0.38;
        if (hurtFrames > 0) hurtFrames -= 1;

        spawnCd -= 1;
        if (spawnCd <= 0) {
          const bad = Math.random() < 0.24;
          const speedBoost = (ROUND_SEC - timeLeft) * 0.038;
          let sx;
          if (bad) {
            sx = padX + Math.random() * (W - padX * 2);
          } else {
            const maxStep = Math.min(190, W * 0.42);
            const minX = Math.max(padX, lastGoodX - maxStep);
            const maxX = Math.min(W - padX, lastGoodX + maxStep);
            sx = minX + Math.random() * (maxX - minX);
            lastGoodX = sx;
          }
          const colorIdx = Math.floor(Math.random() * COLORS.length);
          items.push({
            x: sx,
            y: -16,
            vy: (bad ? 2.15 : 1.9) + Math.random() * 1.1 + speedBoost,
            bad,
            colorIdx,
            color: COLORS[colorIdx],
          });
          spawnCd = Math.max(20, 38 - (ROUND_SEC - timeLeft) * 0.42);
        }

        items.forEach((it) => {
          it.y += it.vy;
          const reach = it.bad ? 34 : 50;
          if (!it.done && it.y > H - 90 && it.y < H - 20 && Math.abs(it.x - bearX) < reach) {
            it.done = true;
            if (it.bad) {
              score = Math.max(0, score - 2);
              hurtFrames = 18;
              pops.push({ x: it.x, y: H - 94, text: '-2 🌧️', bad: true, life: 32 });
              playOops();
            } else {
              score += 1;
              colorCounts[it.colorIdx] += 1;
              pops.push({ x: it.x, y: H - 94, text: '+1 🌈', bad: false, life: 32 });
              playTone(620 + it.colorIdx * 75, 0.11, 'triangle', 940, 0.22);
            }
            scoreEl.textContent = String(score);
          }
        });
        items = items.filter((it) => !it.done && it.y < H + 20);

        pops.forEach((p) => {
          p.y -= 1.15;
          p.life -= 1;
        });
        pops = pops.filter((p) => p.life > 0);

        draw();
        raf = requestAnimationFrame(tick);
      }

      function start() {
        hideResult();
        ({ W, H } = syncCanvasSize(canvas));
        cancelAnimationFrame(raf);
        clearInterval(clock);
        running = true;
        score = 0;
        timeLeft = ROUND_SEC;
        items = [];
        pops = [];
        for (let i = 0; i < colorCounts.length; i++) colorCounts[i] = 0;
        bearX = W / 2;
        targetX = W / 2;
        lastGoodX = W / 2;
        hurtFrames = 0;
        scoreEl.textContent = '0';
        timeEl.textContent = String(ROUND_SEC);
        clock = setInterval(() => {
          timeLeft -= 1;
          timeEl.textContent = String(Math.max(0, timeLeft));
          if (timeLeft <= 0) finish();
        }, 1000);
        raf = requestAnimationFrame(tick);
      }

      const moveToClient = (clientX) => {
        const rect = canvas.getBoundingClientRect();
        targetX = ((clientX - rect.left) / rect.width) * W;
      };
      const onMove = (e) => moveToClient(e.clientX);
      const onDown = (e) => {
        moveToClient(e.clientX);
        if (!running && !startOverlay.hidden && resultEl.hidden) start();
      };
      const onTouchMove = (e) => {
        if (e.touches && e.touches[0]) {
          e.preventDefault();
          moveToClient(e.touches[0].clientX);
        }
      };
      const onResize = () => {
        ({ W, H } = syncCanvasSize(canvas));
        bearX = Math.min(W - 40, bearX);
        targetX = Math.min(W - 40, targetX);
        if (!running) draw();
      };
      const onKd = (e) => {
        if (e.key === 'ArrowLeft') keysHeld.left = true;
        if (e.key === 'ArrowRight') keysHeld.right = true;
      };
      const onKu = (e) => {
        if (e.key === 'ArrowLeft') keysHeld.left = false;
        if (e.key === 'ArrowRight') keysHeld.right = false;
      };

      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('touchmove', onTouchMove, { passive: false });
      window.addEventListener('keydown', onKd);
      window.addEventListener('keyup', onKu);
      window.addEventListener('resize', onResize);

      redrawIdle = draw;
      draw();
      currentRestart = start;
      currentCleanup = () => {
        running = false;
        cancelAnimationFrame(raf);
        clearInterval(clock);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('keydown', onKd);
        window.removeEventListener('keyup', onKu);
        window.removeEventListener('resize', onResize);
      };
    }

    // ========================================================================
    // GRA 3: ORKIESTRA KACZUSZKI (Muzyczna zagadka Simon Says — 6 rund do finału!)
    // ========================================================================
    function initOrkiestra() {
      const MAX_ROUNDS = 6;
      modesEl.innerHTML = `<span class="pg-stat">Koncert: <strong>${MAX_ROUNDS} rund</strong></span>`;
      statsEl.innerHTML = `
        <span class="pg-stat">Runda: <strong data-o-round>1</strong> / ${MAX_ROUNDS}</span>
        <span class="pg-stat">Rekord: <strong data-o-best>${getBest('orkiestra')}</strong></span>
      `;
      mountEl.innerHTML = `
        <div class="pg-orch-wrap">
          <div class="pg-orch-dots" data-o-dots></div>
          <div class="pg-orch-grid">
            <button class="pg-orch-pad pg-orch-pad--kaczuszka" type="button" data-pad="kaczuszka">
              <span class="pg-orch-pad__svg">${templates.kaczuszka || ''}</span>
              <span class="pg-orch-pad__name">Kaczuszka</span>
              <span class="pg-orch-pad__note">♪ Dzwoneczek</span>
            </button>
            <button class="pg-orch-pad pg-orch-pad--krolik" type="button" data-pad="krolik">
              <span class="pg-orch-pad__svg">${templates.krolik || ''}</span>
              <span class="pg-orch-pad__name">Zajączek</span>
              <span class="pg-orch-pad__note">♫ Ksylofon</span>
            </button>
            <button class="pg-orch-pad pg-orch-pad--misio" type="button" data-pad="misio">
              <span class="pg-orch-pad__svg">${templates.misio || ''}</span>
              <span class="pg-orch-pad__name">Miś</span>
              <span class="pg-orch-pad__note">♬ Ciepły bas</span>
            </button>
          </div>
        </div>
      `;
      msgEl.textContent = 'Posłuchaj kolejności przytulaków i powtórz melodyjkę! 6 rund = wielki finał.';
      showStartOverlay(
        '🐥 Orkiestra Kaczuszki',
        `Posłuchaj, w jakiej kolejności grają przytulaki i powtórz melodyjkę. ${MAX_ROUNDS} rund = wielki finał koncertu!`
      );

      const roundEl = statsEl.querySelector('[data-o-round]');
      const bestEl = statsEl.querySelector('[data-o-best]');
      const dotsEl = mountEl.querySelector('[data-o-dots]');
      const pads = Array.from(mountEl.querySelectorAll('[data-pad]'));
      const names = ['kaczuszka', 'krolik', 'misio'];

      let seq = [];
      let step = 0;
      let locked = true;
      let timers = [];

      function clearTimers() {
        timers.forEach((t) => clearTimeout(t));
        timers = [];
      }

      function renderDots() {
        dotsEl.innerHTML = seq
          .map((_, i) => `<span class="pg-orch-dot${i < step ? ' is-done' : ''}"></span>`)
          .join('');
      }

      function flashPad(name, ms = 430) {
        const pad = pads.find((p) => p.dataset.pad === name);
        if (!pad) return;
        pad.classList.add('is-lit');
        const svg = pad.querySelector('svg');
        if (svg) svg.classList.add('is-excited');
        playMascotTone(name);
        timers.push(
          setTimeout(() => {
            pad.classList.remove('is-lit');
            if (svg) svg.classList.remove('is-excited');
          }, ms)
        );
      }

      function pickNextNote() {
        // Losowe za każdym razem, ale melodyjne:
        // - w 2. nucie zawsze inny przytulak niż w 1. (żeby od początku była różnorodność),
        // - nigdy ten sam przytulak 3 razy pod rząd,
        // - w 3. rundzie premiujemy przytulaka, którego jeszcze nie było.
        let pool = names.slice();
        if (seq.length === 1) {
          pool = pool.filter((n) => n !== seq[0]);
        } else if (seq.length >= 2 && seq[seq.length - 1] === seq[seq.length - 2]) {
          pool = pool.filter((n) => n !== seq[seq.length - 1]);
        }
        if (seq.length === 2) {
          const unused = pool.filter((n) => !seq.includes(n));
          if (unused.length && Math.random() < 0.75) {
            return unused[Math.floor(Math.random() * unused.length)];
          }
        }
        return pool[Math.floor(Math.random() * pool.length)];
      }

      function playSequence() {
        locked = true;
        step = 0;
        renderDots();
        roundEl.textContent = String(seq.length);
        msgEl.textContent = `Słuchaj uważnie… (runda ${seq.length} z ${MAX_ROUNDS})`;
        seq.forEach((name, idx) => {
          timers.push(setTimeout(() => flashPad(name, 460), 480 + idx * 700));
        });
        timers.push(
          setTimeout(() => {
            locked = false;
            msgEl.textContent = 'Teraz Twoja kolej! Kliknij przytulaki w tej samej kolejności.';
          }, 540 + seq.length * 700)
        );
      }

      function finish(won) {
        locked = true;
        clearTimers();
        const completed = won ? MAX_ROUNDS : Math.max(0, seq.length - 1);
        const { best, isNew } = saveBest('orkiestra', completed);
        bestEl.textContent = String(best);
        if (won) playFanfare();
        else playOops();

        showResult({
          badge: won ? '🎵 Wielki Finał Koncertu!' : isNew ? '🎉 Nowy rekord!' : 'Koniec koncertu!',
          scoreText: `${completed} z ${MAX_ROUNDS} rund`,
          title: won ? '🏆 Dyrygent Orkiestry Przytulaków!' : '🐥 Świetny słuch muzyczny!',
          sub: `Najlepszy wynik: ${best} z ${MAX_ROUNDS} rund. ${GOODBYE_NOTE}`,
        });
      }

      function start() {
        hideResult();
        clearTimers();
        seq = [];
        seq.push(pickNextNote());
        playSequence();
      }

      pads.forEach((pad) => {
        pad.addEventListener('click', () => {
          const picked = pad.dataset.pad;
          if (!seq.length) {
            flashPad(picked, 380);
            return;
          }
          if (locked) return;
          flashPad(picked, 380);

          if (picked !== seq[step]) {
            locked = true;
            timers.push(setTimeout(() => finish(false), 450));
            return;
          }
          step += 1;
          renderDots();

          if (step === seq.length) {
            locked = true;
            if (seq.length >= MAX_ROUNDS) {
              timers.push(setTimeout(() => finish(true), 520));
            } else {
              msgEl.innerHTML = '<strong>Brawo!</strong> Dokładamy kolejną nutkę…';
              seq.push(pickNextNote());
              timers.push(setTimeout(playSequence, 820));
            }
          }
        });
      });

      currentRestart = start;
      currentCleanup = () => {
        locked = true;
        clearTimers();
      };
    }

    // ========================================================================
    // GRA 4: A KUKU, PRZYTULAKI! (Maluch = 10 przywitań i koniec! | Wyzwanie = 30 s)
    // ========================================================================
    function initAkuku() {
      const CALM_GOAL = 10;
      const TIMED_SEC = 30;
      const CHEERS = {
        kaczuszka: ['Kwa, cześć!', 'Brawo!', 'A kuku!'],
        krolik: ['Hop, cześć!', 'Super!', 'A kuku!'],
        misio: ['Przytul!', 'Hej!', 'Brawo!'],
      };

      let mode = 'calm';
      modesEl.innerHTML = `
        <button class="pg-mode-btn is-active" type="button" data-a-mode="calm">Maluch (${CALM_GOAL} przywitań)</button>
        <button class="pg-mode-btn" type="button" data-a-mode="timed">Wyzwanie (${TIMED_SEC} s)</button>
      `;
      statsEl.innerHTML = `
        <span class="pg-stat">Przywitania: <strong data-a-score>0</strong><span data-a-goal> / ${CALM_GOAL}</span></span>
        <span class="pg-stat" data-a-twrap hidden>Czas: <strong data-a-time>${TIMED_SEC}</strong> s</span>
        <span class="pg-stat" data-a-bwrap hidden>Rekord: <strong data-a-best>${getBest('akuku')}</strong></span>
      `;
      mountEl.innerHTML = `
        <div class="pg-board">
          ${Array.from({ length: 6 })
            .map(
              (_, i) => `
            <button class="pg-hole" type="button" data-a-hole="${i}" aria-label="Kryjówka ${i + 1}">
              <span class="pg-pop" data-a-pop></span>
              <span class="pg-slot" data-a-slot></span>
              <span class="pg-mound" aria-hidden="true"></span>
            </button>`
            )
            .join('')}
        </div>
      `;
      msgEl.textContent = `Tryb Maluch: przywitaj ${CALM_GOAL} przytulaków — bez pośpiechu i z radosnym finałem!`;
      showStartOverlay(
        '✨ A kuku, Przytulaki!',
        `Klikaj wyglądające z kryjówek przytulaki (lub klawisze 1–6). Tryb Maluch kończy się po ${CALM_GOAL} przywitaniach, Wyzwanie po ${TIMED_SEC} s.`
      );

      const holes = Array.from(mountEl.querySelectorAll('[data-a-hole]'));
      const modeBtns = Array.from(modesEl.querySelectorAll('[data-a-mode]'));
      const scoreEl = statsEl.querySelector('[data-a-score]');
      const goalSpan = statsEl.querySelector('[data-a-goal]');
      const twrap = statsEl.querySelector('[data-a-twrap]');
      const bwrap = statsEl.querySelector('[data-a-bwrap]');
      const timeEl = statsEl.querySelector('[data-a-time]');
      const bestEl = statsEl.querySelector('[data-a-best]');

      const keys = Object.keys(templates);
      let running = false;
      let score = 0;
      let timeLeft = TIMED_SEC;
      let spawnT = null;
      let clockT = null;
      const st = holes.map(() => ({ active: false, caught: false, mascot: null, t: null }));

      function clearHoles() {
        holes.forEach((h, i) => {
          clearTimeout(st[i].t);
          st[i] = { active: false, caught: false, mascot: null, t: null };
          h.classList.remove('is-up', 'is-caught');
          h.querySelector('[data-a-slot]').innerHTML = '';
        });
      }

      function stop() {
        running = false;
        clearTimeout(spawnT);
        clearInterval(clockT);
        clearHoles();
      }

      function finish(isCalmWin) {
        stop();
        playFanfare();
        if (isCalmWin) {
          showResult({
            badge: '🌟 Zadanie wykonane!',
            scoreText: `${CALM_GOAL} z ${CALM_GOAL} przywitań`,
            title: '💛 Wszystkie przytulaki przywitane!',
            sub: `Spokojna runda zakończona! ${GOODBYE_NOTE}`,
          });
        } else {
          const { best, isNew } = saveBest('akuku', score);
          bestEl.textContent = String(best);
          const rank =
            score >= 22 ? '🏆 Mistrz Przytulania!' : score >= 12 ? '⭐ Super Przyjaciel!' : '💛 Świetna zabawa!';
          showResult({
            badge: isNew ? '🎉 Nowy rekord!' : `Koniec czasu (${TIMED_SEC} s)`,
            scoreText: pluralPl(score, 'przywitanie', 'przywitania', 'przywitań'),
            title: rank,
            sub: `Twój najlepszy wynik: ${pluralPl(best, 'przywitanie', 'przywitania', 'przywitań')}. ${GOODBYE_NOTE}`,
          });
        }
      }

      function spawn() {
        if (!running || !keys.length) return;
        const free = holes.map((_, i) => i).filter((i) => !st[i].active);
        if (free.length) {
          const idx = free[Math.floor(Math.random() * free.length)];
          const m = keys[Math.floor(Math.random() * keys.length)];
          const h = holes[idx];
          h.querySelector('[data-a-slot]').innerHTML = templates[m];
          st[idx].active = true;
          st[idx].caught = false;
          st[idx].mascot = m;
          h.classList.remove('is-caught');
          h.classList.add('is-up');
          const stay =
            mode === 'calm'
              ? 2400 + Math.random() * 800
              : Math.max(850, 1450 - (TIMED_SEC - timeLeft) * 18) + Math.random() * 300;
          st[idx].t = setTimeout(() => {
            if (!st[idx].caught) {
              h.classList.remove('is-up');
              st[idx].active = false;
            }
          }, stay);
        }
        const next =
          mode === 'calm'
            ? 1000 + Math.random() * 400
            : Math.max(460, 820 - (TIMED_SEC - timeLeft) * 10);
        spawnT = setTimeout(spawn, next);
      }

      function start() {
        hideResult();
        stop();
        running = true;
        score = 0;
        timeLeft = TIMED_SEC;
        scoreEl.textContent = '0';
        timeEl.textContent = String(TIMED_SEC);

        if (mode === 'calm') {
          goalSpan.hidden = false;
          twrap.hidden = true;
          bwrap.hidden = true;
          msgEl.textContent = `Przywitaj ${CALM_GOAL} przytulaków, a czeka radosne zakończenie!`;
        } else {
          goalSpan.hidden = true;
          twrap.hidden = false;
          bwrap.hidden = false;
          msgEl.textContent = `Start! Ile przytulaków przywitasz w ${TIMED_SEC} sekund?`;
          clockT = setInterval(() => {
            timeLeft -= 1;
            timeEl.textContent = String(Math.max(0, timeLeft));
            if (timeLeft <= 0) finish(false);
          }, 1000);
        }
        spawn();
      }

      function hit(idx) {
        if (!running) {
          if (!startOverlay.hidden && resultEl.hidden) start();
          return;
        }
        const s = st[idx];
        if (!s.active || s.caught) return;
        s.caught = true;
        clearTimeout(s.t);
        score += 1;
        scoreEl.textContent = String(score);

        const h = holes[idx];
        const list = CHEERS[s.mascot] || ['Brawo!'];
        h.querySelector('[data-a-pop]').textContent = list[Math.floor(Math.random() * list.length)];
        const svg = h.querySelector('svg');
        if (svg) svg.classList.add('is-excited');
        h.classList.add('is-caught');
        playMascotTone(s.mascot);

        if (mode === 'calm' && score >= CALM_GOAL) {
          s.t = setTimeout(() => finish(true), 460);
          return;
        }
        s.t = setTimeout(() => {
          h.classList.remove('is-up', 'is-caught');
          s.active = false;
          s.caught = false;
        }, 500);
      }

      holes.forEach((h, i) => h.addEventListener('click', () => hit(i)));
      modeBtns.forEach((b) => {
        b.addEventListener('click', () => {
          mode = b.dataset.aMode;
          modeBtns.forEach((x) => x.classList.toggle('is-active', x === b));
          start();
        });
      });

      const onKey = (e) => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
        if (!resultEl.hidden) return;
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= 6) hit(n - 1);
      };
      window.addEventListener('keydown', onKey);

      currentRestart = start;
      currentCleanup = () => {
        stop();
        window.removeEventListener('keydown', onKey);
      };
    }

    function selectGame(key, autoStart = false) {
      currentCleanup();
      hideResult();
      activeKey = GAMES_META[key] ? key : 'zajaczek';
      titleEl.textContent = GAMES_META[activeKey].title;
      tabBtns.forEach((b) => {
        const on = b.dataset.pgSwitch === activeKey;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });

      if (activeKey === 'zajaczek') initZajaczek();
      else if (activeKey === 'misio') initMisio();
      else if (activeKey === 'orkiestra') initOrkiestra();
      else initAkuku();

      if (autoStart) currentRestart();
    }

    tabBtns.forEach((b) => b.addEventListener('click', () => selectGame(b.dataset.pgSwitch, false)));
    startBtn.addEventListener('click', () => currentRestart());
    restartBtn.addEventListener('click', () => currentRestart());
    replayBtn.addEventListener('click', () => {
      if (Date.now() < resultGuardUntil) return;
      currentRestart();
    });
    shareBtn.addEventListener('click', shareResult);
    diplomaBtn.addEventListener('click', downloadDiploma);
    soundBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundBtn.setAttribute('aria-pressed', String(soundEnabled));
      soundBtn.textContent = soundEnabled ? '🔊 Dźwięk' : '🔇 Cisza';
    });
    if (closeBtn && onClose) closeBtn.addEventListener('click', onClose);
    if (closeEndBtn && onClose) closeEndBtn.addEventListener('click', onClose);

    return {
      selectGame,
      cleanup: () => currentCleanup(),
    };
  }

  let modalApi = null;

  function openGame(gameKey = 'zajaczek') {
    const templates = collectSvgTemplates();
    if (!Object.keys(templates).length) return;
    let dlg = document.getElementById('przytulaki-gra-dialog');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'przytulaki-gra-dialog';
      dlg.className = 'pg-dialog';
      document.body.appendChild(dlg);
      modalApi = mountGames(dlg, templates, () => dlg.close());
      dlg.addEventListener('close', () => modalApi && modalApi.cleanup());
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) dlg.close();
      });
    }
    if (!dlg.open) dlg.showModal();
    modalApi.selectGame(gameKey, false);
  }

  function initEasterEgg(root = document) {
    // 1. Dyskretne linki otwierające konkretną przygodę (np. w stopce)
    root.querySelectorAll('[data-przytulaki-gra-open]').forEach((btn) => {
      if (btn.dataset.pgBound) return;
      btn.dataset.pgBound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const key = btn.dataset.przytulakiGraOpen || 'zajaczek';
        openGame(key);
      });
    });

    // 2. Prawdziwy Easter Egg — KAŻDY PRZYTULAK otwiera SWOJĄ przygodę po 5 kliknięciach!
    const mascotToGame = {
      krolik: { key: 'zajaczek', hint: 'Psst… Zajączek ma tajną przygodę! Jeszcze 2 kliknięcia 🐰' },
      misio: { key: 'misio', hint: 'Psst… Miś szykuje tęczową zabawę! Jeszcze 2 kliknięcia 🧸' },
      kaczuszka: { key: 'orkiestra', hint: 'Psst… Kaczuszka stroi orkiestrę! Jeszcze 2 kliknięcia 🐥' },
    };

    const streaks = { krolik: 0, misio: 0, kaczuszka: 0 };
    const timers = {};

    root.querySelectorAll('svg.przytulak').forEach((svg) => {
      if (svg.dataset.pgEasterBound || svg.closest('.pg-dialog')) return;
      svg.dataset.pgEasterBound = '1';

      const kind = svg.classList.contains('przytulak--krolik')
        ? 'krolik'
        : svg.classList.contains('przytulak--misio')
        ? 'misio'
        : 'kaczuszka';

      const wrapper = svg.closest('.przytulak-wrap') || svg;
      wrapper.addEventListener('click', () => {
        streaks[kind] += 1;
        clearTimeout(timers[kind]);
        timers[kind] = setTimeout(() => {
          streaks[kind] = 0;
        }, 3400);

        if (streaks[kind] === 3) {
          showToast(mascotToGame[kind].hint);
        } else if (streaks[kind] >= 5) {
          streaks[kind] = 0;
          openGame(mascotToGame[kind].key);
        }
      });
    });
    // 3. Bezpośredni link z udostępnienia (?przygoda=zajaczek|misio|orkiestra|akuku)
    try {
      const param = new URLSearchParams(window.location.search).get('przygoda');
      if (param && GAMES_META[param] && !root._pgParamHandled) {
        root._pgParamHandled = true;
        setTimeout(() => openGame(param), 400);
      }
    } catch (_) {}
  }

  global.PrzytulakiGra = { open: openGame, init: initEasterEgg, mount: mountGames };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initEasterEgg());
  } else {
    initEasterEgg();
  }
  document.addEventListener('astro:page-load', () => initEasterEgg());
})(window);
