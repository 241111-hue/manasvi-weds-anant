document.addEventListener('DOMContentLoaded', () => {
  /* ================= RSVP WHATSAPP CONFIG ================= */
  const RSVP_WHATSAPP_NUMBER = '919001813466'; // +919001813466 (wa.me requires digits without '+')

  /* ================= HELPER: ROYAL TOAST ================= */
  const royalToast = document.getElementById('royalToast');
  let toastTimer;
  function showRoyalToast(msg) {
    if (!royalToast) return;
    royalToast.textContent = msg;
    royalToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => royalToast.classList.remove('show'), 2600);
  }

  /* ================= 0. GATE & PALACE IMAGE AUTO-DETECTOR ================= */
  const gateCandidates = [
    'images/gate.jpg', 'gate.jpg',
    'images/gate.png', 'gate.png',
    'images/gate.jpeg', 'gate.jpeg'
  ];
  (function resolveGateImage(index) {
    if (index >= gateCandidates.length) return;
    const probe = new Image();
    probe.onload = () => {
      document.querySelectorAll('.gate-door').forEach((door) => {
        door.style.backgroundImage = `url('${gateCandidates[index]}')`;
        door.style.backgroundSize = '200% 100%';
        door.style.backgroundRepeat = 'no-repeat';
        if (door.classList.contains('gate-left')) {
          door.style.backgroundPosition = 'left center';
        } else {
          door.style.backgroundPosition = 'right center';
        }
      });
    };
    probe.onerror = () => resolveGateImage(index + 1);
    probe.src = gateCandidates[index];
  })(0);

  const heroPalaceImg = document.getElementById('heroPalaceImg');
  const palaceBackdrop = document.getElementById('palaceBackdrop');
  const palaceCandidates = [
    'images/palace.jpg', 'palace.jpg',
    'images/palace.png', 'palace.png',
    'images/palace.jpeg', 'palace.jpeg',
    'images/palace.webp', 'palace.webp',
    'images/hero.jpg', 'hero.jpg',
    'images/hero.png', 'hero.png',
    'images/front.jpg', 'front.jpg',
    'images/front.png', 'front.png'
  ];
  (function resolvePalaceImage(index) {
    if (index >= palaceCandidates.length) return;
    const probe = new Image();
    probe.onload = () => {
      if (heroPalaceImg) {
        heroPalaceImg.src = palaceCandidates[index];
        heroPalaceImg.style.opacity = '1';
      }
      if (palaceBackdrop) {
        palaceBackdrop.style.backgroundImage = `url('${palaceCandidates[index]}')`;
        palaceBackdrop.style.backgroundSize = 'cover';
        palaceBackdrop.style.backgroundPosition = 'center center';
      }
    };
    probe.onerror = () => resolvePalaceImage(index + 1);
    probe.src = palaceCandidates[index];
  })(0);

  document.querySelectorAll('img:not(#heroPalaceImg)').forEach((img) => {
    img.addEventListener('error', function handleImgFallback() {
      const src = this.getAttribute('src') || '';
      if (src.startsWith('images/')) {
        this.setAttribute('src', src.replace('images/', ''));
      } else if (src.endsWith('.jpg')) {
        this.setAttribute('src', src.replace('.jpg', '.png'));
      } else if (src.endsWith('.png')) {
        this.setAttribute('src', src.replace('.png', '.jpeg'));
      } else {
        this.style.opacity = '0';
      }
    });
  });

  /* ================= 0A. SMOOTH ROYAL PRELOADER ================= */
  const preloader = document.getElementById('royalPreloader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      if (preloader) preloader.classList.add('hidden');
    }, 350);
  });
  setTimeout(() => {
    if (preloader) preloader.classList.add('hidden');
  }, 1200);

  /* ================= 0B. PERSONALIZED ?guest= LINK GREETING ================= */
  const urlParams = new URLSearchParams(window.location.search);
  const rawGuest = urlParams.get('guest');
  if (rawGuest && rawGuest.trim()) {
    const cleanGuest = rawGuest.trim().replace(/\+/g, ' ');
    const guestDisplay = document.getElementById('guestDisplayName');
    const postcardLine = document.getElementById('postcardGuestLine');
    const guestInput = document.getElementById('guestName');
    if (guestDisplay) guestDisplay.textContent = cleanGuest;
    if (postcardLine) postcardLine.textContent = cleanGuest;
    if (guestInput) guestInput.value = cleanGuest;
  }

  /* ================= 1. ROYAL BELL CHIME + CONTINUOUS AUDIO PLAYBACK ================= */
  const bgMusic = document.createElement('audio');
  bgMusic.src = 'song-cut.mp3';
  const START_TIME = 27;
  const TARGET_VOL = 0.75;
  bgMusic.loop = true;
  bgMusic.volume = 0;
  bgMusic.preload = 'auto';
  bgMusic.setAttribute('playsinline', '');
  bgMusic.setAttribute('webkit-playsinline', '');
  document.body.appendChild(bgMusic);

  let isPlaying = false;
  let userPaused = false;
  let audioStartedOnce = false;
  let fadeInterval = null;

  const musicToggle = document.getElementById('musicToggle');
  const vinylDisc = document.getElementById('vinylDisc');

  function playRoyalTempleChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [528, 792, 1056].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.07 / (idx + 1), now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.85);
      });
    } catch (_) {}
  }

  function fadeInWeddingAudio() {
    clearInterval(fadeInterval);
    if (bgMusic.volume < 0.05) bgMusic.volume = 0.05;
    fadeInterval = setInterval(() => {
      if (bgMusic.volume < TARGET_VOL - 0.05) {
        bgMusic.volume = Math.min(TARGET_VOL, bgMusic.volume + 0.06);
      } else {
        bgMusic.volume = TARGET_VOL;
        clearInterval(fadeInterval);
      }
    }, 120);
  }

  bgMusic.addEventListener('ended', () => {
    if (!userPaused) {
      bgMusic.currentTime = START_TIME;
      bgMusic.play().catch(() => {});
    }
  });

  bgMusic.addEventListener('pause', () => {
    if (!userPaused && audioStartedOnce && !document.hidden) {
      bgMusic.play().catch(() => {});
    }
  });

  function startWeddingMusic() {
    userPaused = false;
    audioStartedOnce = true;
    if (isPlaying && !bgMusic.paused) return;
    if (bgMusic.currentTime < START_TIME) {
      try { bgMusic.currentTime = START_TIME; } catch (_) {}
    }
    bgMusic.play().then(() => {
      isPlaying = true;
      vinylDisc.classList.add('spinning');
      musicToggle.classList.add('playing-glow');
      fadeInWeddingAudio();
    }).catch(() => {});
  }

  function stopWeddingMusic() {
    userPaused = true;
    isPlaying = false;
    clearInterval(fadeInterval);
    vinylDisc.classList.remove('spinning');
    musicToggle.classList.remove('playing-glow');
    bgMusic.pause();
  }

  musicToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isPlaying) stopWeddingMusic();
    else startWeddingMusic();
  });

  function ensureContinuousMusic() {
    if (!userPaused && bgMusic.paused && audioStartedOnce) {
      startWeddingMusic();
    }
  }

  ['click', 'touchstart', 'keydown'].forEach((evt) => {
    document.addEventListener(evt, () => {
      if (audioStartedOnce && !userPaused && bgMusic.paused) {
        startWeddingMusic();
      }
    }, { passive: true });
  });

  window.addEventListener('pageshow', ensureContinuousMusic);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !userPaused && audioStartedOnce && bgMusic.paused) {
      bgMusic.play().then(() => {
        isPlaying = true;
        vinylDisc.classList.add('spinning');
        musicToggle.classList.add('playing-glow');
      }).catch(() => {});
    }
  });

  /* ================= 2. FLOATING ROSE PETALS, HERO FIREFLIES & SPARKLE TRAIL ================= */
  const petalLayer = document.getElementById('petalLayer');
  const petalColors = ['#f4acb7', '#ffccd5', '#e5c37b', '#f8ad9d'];

  function spawnFallingPetals(count = 16, fastBurst = false) {
    for (let i = 0; i < count; i++) {
      const petal = document.createElement('span');
      petal.className = 'petal';
      const size = Math.random() * 8 + 7;
      petal.style.width = `${size}px`;
      petal.style.height = `${size * 0.75}px`;
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.background = petalColors[i % petalColors.length];
      if (fastBurst) {
        petal.style.animationDuration = `${Math.random() * 2.5 + 3}s`;
        petal.style.animationDelay = `${Math.random() * 0.4}s`;
        setTimeout(() => petal.remove(), 5800);
      } else {
        petal.style.animationDuration = `${Math.random() * 7 + 8}s`;
        petal.style.animationDelay = `${Math.random() * 6}s`;
      }
      petalLayer.appendChild(petal);
    }
  }

  spawnFallingPetals(16, false);

  const heroFireflies = document.getElementById('heroFireflies');
  if (heroFireflies) {
    for (let i = 0; i < 18; i++) {
      const ff = document.createElement('span');
      ff.className = 'firefly';
      ff.style.left = `${Math.random() * 94 + 3}%`;
      ff.style.top = `${Math.random() * 88 + 6}%`;
      ff.style.animationDuration = `${Math.random() * 3 + 2.5}s`;
      ff.style.animationDelay = `${Math.random() * 3}s`;
      heroFireflies.appendChild(ff);
    }
  }

  let lastSparkleTime = 0;
  function createSparkleTrail(x, y) {
    const now = Date.now();
    if (now - lastSparkleTime < 45) return;
    lastSparkleTime = now;
    const sp = document.createElement('span');
    sp.className = 'cursor-sparkle';
    sp.style.left = `${x}px`;
    sp.style.top = `${y}px`;
    document.body.appendChild(sp);
    setTimeout(() => sp.remove(), 860);
  }

  window.addEventListener('mousemove', (e) => createSparkleTrail(e.clientX, e.clientY), { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (e.touches[0]) createSparkleTrail(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  /* ================= 3. GATE OPENING, CHIME & SKIP ================= */
  const gateOverlay = document.getElementById('gateOverlay');
  const waxSealBtn = document.getElementById('waxSealBtn');
  const skipBtn = document.getElementById('skipBtn');

  function openRoyalGate() {
    if (!gateOverlay.classList.contains('opening')) {
      playRoyalTempleChime();
      startWeddingMusic();
      spawnFallingPetals(24, true);
      gateOverlay.classList.add('opening');
      setTimeout(() => {
        gateOverlay.classList.add('opened');
      }, 1550);
    }
  }

  waxSealBtn.addEventListener('click', openRoyalGate);
  gateOverlay.addEventListener('click', openRoyalGate);

  skipBtn.addEventListener('click', () => {
    startWeddingMusic();
    document.getElementById('formalInvite').scrollIntoView({ behavior: 'smooth' });
  });

  /* ================= 3B. HASHTAG 1-TAP COPY & SHOWER BLESSINGS (STARTS FROM 0) ================= */
  const hashtagCopyBtn = document.getElementById('hashtagCopyBtn');
  if (hashtagCopyBtn) {
    hashtagCopyBtn.addEventListener('click', () => {
      const tag = '#ManasviKiAnantKahaani';
      if (navigator.clipboard) {
        navigator.clipboard.writeText(tag).catch(() => {});
      }
      showRoyalToast('Hashtag Copied: #ManasviKiAnantKahaani ✨');
    });
  }

  let blessingCount = Number(localStorage.getItem('ma_blessing_count_v2') || 0);
  const showerBlessingsBtn = document.getElementById('showerBlessingsBtn');
  const blessingCountLabel = document.getElementById('blessingCountLabel');
  if (blessingCountLabel) {
    blessingCountLabel.textContent = `${blessingCount.toLocaleString('en-IN')} Blessings Showered`;
  }
  if (showerBlessingsBtn) {
    showerBlessingsBtn.addEventListener('click', () => {
      blessingCount++;
      localStorage.setItem('ma_blessing_count_v2', String(blessingCount));
      blessingCountLabel.textContent = `${blessingCount.toLocaleString('en-IN')} Blessings Showered`;
      spawnFallingPetals(32, true);
      showRoyalToast('🌸 Blessings Showered on Dr. Manasvi & Dr. Anant!');
    });
  }

  /* ================= 4. INTERACTIVE HEART SCRATCH CARD + CONFETTI BURST ================= */
  const scratchBox = document.getElementById('scratchBox');
  const canvas = document.getElementById('scratchCanvas');
  const ctx = canvas.getContext('2d');
  const scratchPrompt = document.getElementById('scratchPrompt');
  let isDrawing = false;
  let revealed = false;

  function triggerScratchConfetti() {
    const colors = ['#f4acb7', '#e5c37b', '#ffccd5', '#d4a13b', '#9e1c2b'];
    for (let i = 0; i < 34; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      const angle = (Math.PI * 2 * i) / 34 + (Math.random() * 0.25);
      const dist = 85 + Math.random() * 95;
      piece.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      piece.style.setProperty('--ty', `${Math.sin(angle) * dist - 15}px`);
      piece.style.setProperty('--rot', `${Math.random() * 540 - 270}deg`);
      piece.style.background = colors[i % colors.length];
      scratchBox.appendChild(piece);
      setTimeout(() => piece.remove(), 1650);
    }
  }

  function drawGoldHeartFoil() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(130, 222);
    ctx.bezierCurveTo(130, 222, 18, 148, 18, 76);
    ctx.bezierCurveTo(18, 38, 48, 14, 82, 14);
    ctx.bezierCurveTo(106, 14, 122, 28, 130, 42);
    ctx.bezierCurveTo(138, 28, 154, 14, 178, 14);
    ctx.bezierCurveTo(212, 14, 242, 38, 242, 76);
    ctx.bezierCurveTo(242, 148, 130, 222, 130, 222);
    ctx.closePath();

    const grad = ctx.createLinearGradient(20, 15, 240, 220);
    grad.addColorStop(0, '#f3d57a');
    grad.addColorStop(0.45, '#d4a13b');
    grad.addColorStop(1, '#b68122');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(88, 65, 24, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fill();
    ctx.restore();
  }

  drawGoldHeartFoil();

  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  function scratchAt(pos) {
    if (revealed) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
    ctx.fill();
    checkScratchCompletion();
  }

  function checkScratchCompletion() {
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparentCount = 0;
    for (let i = 3; i < pixels.length; i += 32) {
      if (pixels[i] === 0) transparentCount++;
    }
    const totalSampled = pixels.length / 32;
    if (transparentCount / totalSampled > 0.62) {
      revealed = true;
      canvas.style.opacity = '0';
      scratchPrompt.innerHTML = 'SAVE THE DATE &bull; 24 JAN 2027 ✨';
      triggerScratchConfetti();
      setTimeout(() => { canvas.style.pointerEvents = 'none'; }, 600);
    }
  }

  canvas.addEventListener('mousedown', (e) => { isDrawing = true; scratchAt(getPointerPos(e)); });
  canvas.addEventListener('mousemove', (e) => { if (isDrawing) scratchAt(getPointerPos(e)); });
  window.addEventListener('mouseup', () => { isDrawing = false; });

  canvas.addEventListener('touchstart', (e) => { isDrawing = true; scratchAt(getPointerPos(e)); }, { passive: true });
  canvas.addEventListener('touchmove', (e) => { if (isDrawing) scratchAt(getPointerPos(e)); }, { passive: true });
  window.addEventListener('touchend', () => { isDrawing = false; });

  /* ================= 5. LIVE WEDDING COUNTDOWN & EVENT STATUS BADGES ================= */
  const weddingTarget = new Date('2027-01-24T11:15:00+05:30').getTime();

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, weddingTarget - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    document.getElementById('cdDays').textContent = String(days).padStart(2, '0');
    document.getElementById('cdHours').textContent = String(hours).padStart(2, '0');
    document.getElementById('cdMins').textContent = String(mins).padStart(2, '0');
    document.getElementById('cdSecs').textContent = String(secs).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  const todayStr = new Date().toISOString().slice(0, 10);
  document.querySelectorAll('.event-status-badge').forEach((badge) => {
    const evDate = badge.dataset.date;
    const label = badge.dataset.label;
    if (evDate === todayStr) {
      badge.textContent = '✨ HAPPENING TODAY';
      badge.classList.add('live-today');
    } else if (evDate < todayStr) {
      badge.textContent = `CELEBRATED • ${label}`;
    } else {
      badge.textContent = `UPCOMING • ${label}`;
    }
  });

  /* ================= 6. CENTER-FOCUSED CAROUSEL + CLICKABLE DOTS + LIGHTBOX ================= */
  const carouselWrapper = document.getElementById('carouselWrapper');
  const slides = document.querySelectorAll('#carouselTrack .photo-slide');
  const dots = document.querySelectorAll('#carouselDots .dot');
  let slideIdx = 1;
  let pauseAutoSlideUntil = 0;

  function focusSlide(idx, smooth = true) {
    if (!carouselWrapper || !slides[idx]) return;
    slideIdx = idx;
    const targetSlide = slides[idx];
    const scrollPos = targetSlide.offsetLeft - (carouselWrapper.clientWidth - targetSlide.offsetWidth) / 2;
    carouselWrapper.scrollTo({ left: Math.max(0, scrollPos), behavior: smooth ? 'smooth' : 'auto' });
    slides.forEach((s, i) => s.classList.toggle('active', i === idx));
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  }

  window.addEventListener('load', () => focusSlide(1, false));
  setTimeout(() => focusSlide(1, false), 250);

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      pauseAutoSlideUntil = Date.now() + 7000;
      focusSlide(Number(dot.dataset.slide), true);
    });
  });

  if (carouselWrapper) {
    carouselWrapper.addEventListener('touchstart', () => {
      pauseAutoSlideUntil = Date.now() + 7000;
    }, { passive: true });
  }

  setInterval(() => {
    if (Date.now() < pauseAutoSlideUntil) return;
    slideIdx = (slideIdx + 1) % slides.length;
    focusSlide(slideIdx, true);
  }, 3800);

  const photoLightbox = document.getElementById('photoLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const closeLightboxBtn = document.getElementById('closeLightboxBtn');

  slides.forEach((slide) => {
    slide.addEventListener('click', () => {
      const img = slide.querySelector('img');
      if (!img) return;
      lightboxImg.src = img.src;
      lightboxCaption.textContent = img.alt;
      photoLightbox.classList.add('open');
      photoLightbox.setAttribute('aria-hidden', 'false');
    });
  });

  function closeLightbox() {
    photoLightbox.classList.remove('open');
    photoLightbox.setAttribute('aria-hidden', 'true');
  }

  if (closeLightboxBtn) closeLightboxBtn.addEventListener('click', closeLightbox);
  if (photoLightbox) {
    photoLightbox.addEventListener('click', (e) => {
      if (e.target === photoLightbox) closeLightbox();
    });
  }

  /* ================= 6B. COUPLE HEART-SYNC TAP COUNTER (STARTS FROM 0) ================= */
  let heartCount = Number(localStorage.getItem('ma_heart_count_v2') || 0);
  const heartSyncBtn = document.getElementById('heartSyncBtn');
  const heartSyncCount = document.getElementById('heartSyncCount');
  if (heartSyncCount) {
    heartSyncCount.textContent = `${heartCount.toLocaleString('en-IN')} Hearts Sent to Dr. Manasvi & Dr. Anant`;
  }
  if (heartSyncBtn) {
    heartSyncBtn.addEventListener('click', () => {
      heartCount++;
      localStorage.setItem('ma_heart_count_v2', String(heartCount));
      heartSyncCount.textContent = `${heartCount.toLocaleString('en-IN')} Hearts Sent to Dr. Manasvi & Dr. Anant`;

      const rect = heartSyncBtn.getBoundingClientRect();
      for (let i = 0; i < 4; i++) {
        const h = document.createElement('span');
        h.className = 'floating-mini-heart';
        h.textContent = '♥';
        h.style.left = `${rect.left + rect.width / 2}px`;
        h.style.top = `${rect.top}px`;
        h.style.setProperty('--hx', `${(Math.random() - 0.5) * 90}px`);
        document.body.appendChild(h);
        setTimeout(() => h.remove(), 1250);
      }
    });
  }

  /* ================= 6C. SHAGUN LIFAFA & AASHIRWAD WALL ================= */
  const shagunEnvelope = document.getElementById('shagunEnvelope');
  const envelopePrompt = document.getElementById('envelopePrompt');
  if (shagunEnvelope) {
    shagunEnvelope.addEventListener('click', () => {
      shagunEnvelope.classList.toggle('open');
      envelopePrompt.textContent = shagunEnvelope.classList.contains('open')
        ? 'WITH WARMEST BLESSINGS 💛'
        : 'TAP TO OPEN SHAGUN LIFAFA ✨';
    });
  }

  const blessingsWallList = document.getElementById('blessingsWallList');
  const wallWishForm = document.getElementById('wallWishForm');

  function appendWishToWall(author, message) {
    if (!blessingsWallList) return;
    const note = document.createElement('div');
    note.className = 'wish-note';
    const p = document.createElement('p');
    p.textContent = `“${message}”`;
    const span = document.createElement('span');
    span.textContent = `— ${author}`;
    note.appendChild(p);
    note.appendChild(span);
    blessingsWallList.prepend(note);
  }

  try {
    const savedWishes = JSON.parse(localStorage.getItem('ma_aashirwad_wall') || '[]');
    savedWishes.forEach((w) => appendWishToWall(w.author, w.message));
  } catch (_) {}

  if (wallWishForm) {
    wallWishForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const author = document.getElementById('wallAuthor').value.trim();
      const message = document.getElementById('wallMessage').value.trim();
      if (!author || !message) return;
      appendWishToWall(author, message);
      try {
        const existing = JSON.parse(localStorage.getItem('ma_aashirwad_wall') || '[]');
        existing.push({ author, message });
        localStorage.setItem('ma_aashirwad_wall', JSON.stringify(existing.slice(-20)));
      } catch (_) {}
      wallWishForm.reset();
      showRoyalToast('Your Blessing is Pinned on the Wall! 💛');
    });
  }

  /* ================= 7. BOARDING PASS RSVP + SIDE TOGGLE + VIP BADGE + VCARD ================= */
  let guestSide = "Bride's Side (Dr. Manasvi)";
  let attendance = 'Joyfully Yes';
  let guests = 1;

  const rsvpForm = document.getElementById('rsvpForm');
  const guestNameEl = document.getElementById('guestName');
  const guestPhoneEl = document.getElementById('guestPhone');
  const guestCountEl = document.getElementById('guestCount');
  const guestMsgEl = document.getElementById('guestMsg');
  const vipBadge = document.getElementById('vipConfirmedBadge');
  const vipGuestTitle = document.getElementById('vipGuestTitle');

  document.querySelectorAll('.side-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.side-opt').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      guestSide = btn.dataset.side;
    });
  });

  document.querySelectorAll('.toggle-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.toggle-opt').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      attendance = btn.dataset.val;
    });
  });

  document.getElementById('decGuest').addEventListener('click', () => {
    if (guests > 1) {
      guests--;
      guestCountEl.textContent = guests;
    }
  });

  document.getElementById('incGuest').addEventListener('click', () => {
    if (guests < 15) {
      guests++;
      guestCountEl.textContent = guests;
    }
  });

  function buildWhatsAppRsvpUrl(payload) {
    const lines = [
      '*Royal Wedding RSVP — Dr. Manasvi & Dr. Anant*',
      '24 Jan 2027 • Mansingh Palace & Resort, Jhalawar',
      '',
      `*Name:* ${payload.name}`,
      `*Phone:* ${payload.phone}`,
      `*Side:* ${payload.side}`,
      `*Response:* ${payload.attendance}`,
      `*Guests:* ${payload.guests}`,
      `*Wishes:* ${payload.message || 'Heartiest Congratulations!'}`
    ];
    return `https://wa.me/${RSVP_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = guestNameEl ? guestNameEl.value.trim() : '';
      const phone = guestPhoneEl ? guestPhoneEl.value.trim() : '';
      const msg = guestMsgEl ? guestMsgEl.value.trim() : '';

      if (!name || !phone) {
        showRoyalToast('Please enter your name and phone number.');
        return;
      }

      const payload = {
        name,
        phone,
        side: guestSide,
        attendance,
        guests,
        message: msg
      };

      if (vipBadge && vipGuestTitle) {
        vipGuestTitle.textContent = `${name} (${guestSide}) • ${guests} Guest(s) • ${attendance}`;
        vipBadge.classList.remove('hidden');
      }

      const waUrl = buildWhatsAppRsvpUrl(payload);
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      rsvpForm.reset();
      guests = 1;
      if (guestCountEl) guestCountEl.textContent = '1';
      showRoyalToast('Opening WhatsApp RSVP for +91 90018 13466... ✨');
    });
  }

  const saveVcardBtn = document.getElementById('saveVcardBtn');
  if (saveVcardBtn) {
    saveVcardBtn.addEventListener('click', () => {
      const vcard = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'FN:Dr. Manasvi & Dr. Anant Royal Wedding',
        'ORG:Verma Family - Jhalawar',
        `TEL;TYPE=CELL:+${RSVP_WHATSAPP_NUMBER}`,
        'ADR;TYPE=WORK:;;Mansingh Palace & Resort, Vrindavan, NH 52 Kota Road;Jhalawar;Rajasthan;;India',
        'NOTE:Royal Wedding Celebrations on 22-24 January 2027 at Mansingh Palace & Resort, Jhalawar.',
        'END:VCARD'
      ].join('\r\n');

      const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Manasvi-Anant-Wedding-Jhalawar.vcf';
      a.click();
      URL.revokeObjectURL(url);
      showRoyalToast('Wedding Contact Saved (.vcf) 📇');
    });
  }

  /* ================= 8. SCROLL PROGRESS, 3D CARD TILT & REVEAL ================= */
  const scrollProgress = document.getElementById('scrollProgress');

  window.addEventListener('scroll', () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      scrollProgress.style.width = `${pct}%`;
    }
  }, { passive: true });

  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.14 }
  );

  document.querySelectorAll('.reveal-up').forEach((el) => observer.observe(el));
});