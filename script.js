document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

  /* ---------- Memory data — extracted from the letter ---------- */
  const memories = [{
    date: '21 July 2021',
    title: '“Who is this Nour?”',
    body: 'The first moment I realized you existed on this planet. A simple question that would lead to everything that followed — five years of friendship, laughter, and unforgettable moments.',
    stamp: '✧',
    chips: ['First glance', 'Everything started here']
  }, {
    date: '11 August 2023',
    title: 'The day you planned, hour by hour',
    body: 'You mapped out my entire day, from the second I opened my eyes to the second I closed them. Still, unreasonably, one of the best and most beautiful days of my life.',
    stamp: '📅',
    chips: ['Hour by hour', 'Best day energy']
  }, {
    date: '15 January 2024',
    title: 'Late nights & inside stories',
    body: 'A whole season of staying up too late, playing games we loved, telling stories, and somehow learning something new about each other every single time. A beautiful period I\'ll always carry with me.',
    stamp: '🌙',
    chips: ['Games', 'Inside jokes', 'Never boring']
  }, {
    date: '28 June 2025',
    title: 'The chance meeting',
    body: 'A coincidence in Roxy. After months apart, we found each other again. A reminder that some paths are meant to cross, and some people are worth holding onto.',
    stamp: '💫',
    chips: ['Coincidence', 'Meant to cross']
  }, {
    date: 'still going',
    title: 'To be continued…',
    body: 'Five years down, and I\'m hoping for a lot more trail left to walk — whatever the next chapter looks like. You are, and always will be, the best person I\'ve ever known.',
    stamp: '🗺️',
    chips: ['More trail', 'Next chapter']
  }];

  /* ---------- Screen management ---------- */
  const screens = {
    intro: document.getElementById('screenIntro'),
    map: document.getElementById('screenMap'),
    question: document.getElementById('screenQuestion'),
    celebrate: document.getElementById('screenCelebrate')
  };

  function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[name].classList.add('active');
    window.scrollTo(0, 0);
  }

  /* ---------- Particles ---------- */
  const particleLayer = document.getElementById('particles');
  const particleColors = ['#EF93A0', '#F3B88A', '#C6AEE0', '#9ED4DC', '#D4A86A'];
  const pCount = window.innerWidth < 640 ? 10 : 16;
  for (let i = 0; i < pCount; i++) {
    const p = document.createElement('span');
    p.className = 'particle';
    const s = 4 + Math.random() * 7;
    p.style.width = s + 'px';
    p.style.height = s + 'px';
    p.style.left = Math.random() * 100 + '%';
    p.style.background = particleColors[i % particleColors.length];
    p.style.setProperty('--drift-x', (Math.random() - 0.5) * 120 + 'px');
    p.style.animationDuration = (14 + Math.random() * 16) + 's';
    p.style.animationDelay = (-Math.random() * 20) + 's';
    particleLayer.appendChild(p);
  }

  /* ---------- Cursor sparkles (desktop) ---------- */
  if (!reduceMotion && !isTouch) {
    const sparkleColors = ['#EF93A0', '#F3B88A', '#C6AEE0', '#9ED4DC', '#D4A86A'];
    let lastSpawn = 0;
    window.addEventListener('mousemove', (e) => {
      const now = performance.now();
      if (now - lastSpawn < 55) return;
      lastSpawn = now;
      const dot = document.createElement('span');
      dot.className = 'sparkle-dot';
      dot.style.background = sparkleColors[Math.floor(Math.random() * sparkleColors.length)];
      dot.style.left = e.clientX + 'px';
      dot.style.top = e.clientY + 'px';
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 800);
    });
  }

  /* ---------- Start button ---------- */
  document.getElementById('btnStart').addEventListener('click', () => {
    showScreen('map');
    startMusic();
  });

  /* ---------- Map / unlock logic ---------- */
  let unlocked = new Set();
  const stops = document.querySelectorAll('.map-stop');
  const progressFill = document.getElementById('progressFill');
  const progressCount = document.getElementById('progressCount');
  const btnToQuestion = document.getElementById('btnToQuestion');
  let currentStopIndex = null;

  const modal = document.getElementById('memoryModal');
  const modalStamp = document.getElementById('modalStamp');
  const modalDate = document.getElementById('modalDate');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalMini = document.getElementById('modalMini');
  const modalUnlock = document.getElementById('modalUnlock');
  const modalClose = document.getElementById('modalClose');

  function updateProgress() {
    const n = unlocked.size;
    progressCount.textContent = n + ' / 5';
    progressFill.style.width = (n / 5 * 100) + '%';
    if (n === 5) {
      btnToQuestion.classList.remove('hidden');
      if (typeof confetti === 'function') {
        confetti({
          particleCount: 80,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#EF93A0', '#F3B88A', '#C6AEE0', '#9ED4DC', '#D4A86A']
        });
      }
    }
  }

  stops.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.stop, 10);
      currentStopIndex = idx;
      const mem = memories[idx];
      modalStamp.textContent = mem.stamp;
      modalDate.textContent = mem.date;
      modalTitle.textContent = mem.title;
      modalBody.textContent = mem.body;
      modalMini.innerHTML = mem.chips.map(c => `<span class="chip">${c}</span>`).join('');
      if (unlocked.has(idx)) {
        modalUnlock.textContent = 'Already unlocked ✨';
        modalUnlock.disabled = true;
        modalUnlock.style.opacity = '0.6';
      } else {
        modalUnlock.textContent = 'Unlock this memory';
        modalUnlock.disabled = false;
        modalUnlock.style.opacity = '1';
      }
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    });
  });

  modalUnlock.addEventListener('click', () => {
    if (currentStopIndex === null || unlocked.has(currentStopIndex)) return;
    unlocked.add(currentStopIndex);
    const stopEl = document.querySelector(`.map-stop[data-stop="${currentStopIndex}"]`);
    if (stopEl) stopEl.classList.add('unlocked');
    updateProgress();
    burstHearts(modalUnlock);
    closeModal();
  });

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }
  modalClose.addEventListener('click', closeModal);
  modal.querySelector('.modal-backdrop').addEventListener('click', closeModal);

  btnToQuestion.addEventListener('click', () => {
    showScreen('question');
    setTimeout(resetNoPosition, 60);
  });

  /* ---------- Hearts burst ---------- */
  function burstHearts(originEl) {
    if (reduceMotion) return;
    const rect = originEl.getBoundingClientRect();
    const icons = ['💛', '🩷', '✨', '💕', '🌸'];
    for (let i = 0; i < 10; i++) {
      const heart = document.createElement('span');
      heart.className = 'floating-heart';
      heart.textContent = icons[i % icons.length];
      heart.style.left = (rect.left + rect.width / 2 + (Math.random() - 0.5) * rect.width * 0.8) + 'px';
      heart.style.top = (rect.top + rect.height * 0.3) + 'px';
      heart.style.setProperty('--drift', ((Math.random() - 0.5) * 120) + 'px');
      heart.style.animationDelay = (Math.random() * 0.3) + 's';
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 3000);
    }
  }

  /* ---------- THE DODGING "NO" BUTTON ---------- */
  const btnNo = document.getElementById('btnNo');
  const btnMaybe = document.getElementById('btnMaybe');
  const answerArea = document.getElementById('answerArea');
  const mobileDeny = document.getElementById('mobileDeny');
  const btnForceAccept = document.getElementById('btnForceAccept');

  function resetNoPosition() {
    const area = answerArea.getBoundingClientRect();
    const btnW = btnNo.offsetWidth || 90;
    const btnH = btnNo.offsetHeight || 44;
    const x = (area.width - btnW) / 2;
    const y = 120;
    btnNo.style.left = x + 'px';
    btnNo.style.top = y + 'px';
    btnNo.style.transform = 'none';
  }

  function moveNoAway(clientX, clientY) {
    const area = answerArea.getBoundingClientRect();
    const btnW = btnNo.offsetWidth || 90;
    const btnH = btnNo.offsetHeight || 44;
    const padding = 12;

    const btnRect = btnNo.getBoundingClientRect();
    const btnCX = btnRect.left + btnRect.width / 2 - area.left;
    const btnCY = btnRect.top + btnRect.height / 2 - area.top;

    const mx = clientX - area.left;
    const my = clientY - area.top;
    let dx = btnCX - mx;
    let dy = btnCY - my;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;

    const push = 90 + Math.random() * 70;
    let newX = btnCX + (dx / dist) * push - btnW / 2;
    let newY = btnCY + (dy / dist) * push - btnH / 2;

    newX = Math.max(padding, Math.min(area.width - btnW - padding, newX));
    newY = Math.max(80, Math.min(area.height - btnH - padding, newY));

    if (Math.random() < 0.35) {
      newX = padding + Math.random() * (area.width - btnW - padding * 2);
      newY = 90 + Math.random() * Math.max(40, area.height - btnH - 110);
    }

    btnNo.style.left = newX + 'px';
    btnNo.style.top = newY + 'px';
  }

  if (!isTouch) {
    answerArea.addEventListener('mousemove', (e) => {
      if (!screens.question.classList.contains('active')) return;
      const btnRect = btnNo.getBoundingClientRect();
      const cx = btnRect.left + btnRect.width / 2;
      const cy = btnRect.top + btnRect.height / 2;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      if (dist < 110) {
        moveNoAway(e.clientX, e.clientY);
      }
    });

    btnNo.addEventListener('mouseenter', (e) => {
      moveNoAway(e.clientX, e.clientY);
    });
  }

  btnNo.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isTouch) {
      mobileDeny.classList.add('show');
      mobileDeny.setAttribute('aria-hidden', 'false');
    } else {
      const area = answerArea.getBoundingClientRect();
      const btnW = btnNo.offsetWidth || 90;
      const btnH = btnNo.offsetHeight || 44;
      btnNo.style.left = (12 + Math.random() * (area.width - btnW - 24)) + 'px';
      btnNo.style.top = (90 + Math.random() * 80) + 'px';
    }
  });

  if (isTouch) {
    btnNo.addEventListener('touchstart', (e) => {
      e.preventDefault();
      mobileDeny.classList.add('show');
      mobileDeny.setAttribute('aria-hidden', 'false');
    }, { passive: false });
  }

  btnForceAccept.addEventListener('click', () => {
    mobileDeny.classList.remove('show');
    acceptMeeting();
  });

  /* ---------- Maybe / Accept ---------- */
  function acceptMeeting() {
    showScreen('celebrate');
    if (typeof confetti === 'function') {
      const colors = ['#EF93A0', '#F3B88A', '#C6AEE0', '#9ED4DC', '#D4A86A', '#3B2A33'];
      confetti({ particleCount: 150, spread: 100, origin: { y: 0.5 }, colors });
      setTimeout(() => confetti({ particleCount: 70, angle: 60, origin: { x: 0 }, colors }), 300);
      setTimeout(() => confetti({ particleCount: 70, angle: 120, origin: { x: 1 }, colors }), 450);
      setTimeout(() => confetti({ particleCount: 100, spread: 130, origin: { y: 0.35 }, colors }), 700);
    }
    burstHearts(document.querySelector('.celebrate-title'));
  }

  btnMaybe.addEventListener('click', acceptMeeting);

  /* ---------- Replay ---------- */
  document.getElementById('btnReplay').addEventListener('click', () => {
    unlocked.clear();
    stops.forEach(s => s.classList.remove('unlocked'));
    updateProgress();
    btnToQuestion.classList.add('hidden');
    mobileDeny.classList.remove('show');
    showScreen('intro');
  });

  /* ---------- Piano music ---------- */
  let musicReady = false;
  let musicPlaying = false;
  let pianoSynth, bassSynth, melodyPart, bassPart;
  const soundToggle = document.getElementById('soundToggle');

  function updateSoundIcon() {
    if (!soundToggle) return;
    soundToggle.classList.toggle('is-playing', musicPlaying);
    soundToggle.setAttribute('aria-pressed', musicPlaying ? 'true' : 'false');
    soundToggle.title = musicPlaying ? 'Pause piano music' : 'Play piano music';
    soundToggle.querySelector('.icon').textContent = musicPlaying ? '♬' : '♫';
  }

  async function setupMusic() {
    if (typeof Tone === 'undefined') return false;
    try {
      const reverb = new Tone.Reverb({ decay: 4.5, wet: 0.4 });
      await reverb.generate();
      reverb.toDestination();
      const delay = new Tone.FeedbackDelay({ delayTime: '8n.', feedback: 0.15, wet: 0.18 });
      delay.connect(reverb);

      // Music box / gentle piano sound
      pianoSynth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sine' },
        envelope: { attack: 0.01, decay: 0.8, sustain: 0.1, release: 1.8 }
      });
      pianoSynth.connect(delay);
      pianoSynth.volume.value = -12;

      bassSynth = new Tone.Synth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.08, decay: 0.8, sustain: 0.4, release: 2.4 }
      });
      bassSynth.connect(reverb);
      bassSynth.volume.value = -24;

      // New simple, looping melody (Key of C)
      const melodyNotes = [
        // Bar 1: C - E - G - C
        { time: '0:0:0', note: 'C4', dur: '4n' },
        { time: '0:0:1', note: 'E4', dur: '4n' },
        { time: '0:0:2', note: 'G4', dur: '4n' },
        { time: '0:0:3', note: 'C5', dur: '4n' },
        // Bar 2: B - G - E - G
        { time: '1:0:0', note: 'B3', dur: '4n' },
        { time: '1:0:1', note: 'G4', dur: '4n' },
        { time: '1:0:2', note: 'E4', dur: '4n' },
        { time: '1:0:3', note: 'G4', dur: '4n' },
        // Bar 3: A - C - E - A
        { time: '2:0:0', note: 'A3', dur: '4n' },
        { time: '2:0:1', note: 'C4', dur: '4n' },
        { time: '2:0:2', note: 'E4', dur: '4n' },
        { time: '2:0:3', note: 'A4', dur: '4n' },
        // Bar 4: G - B - D - G
        { time: '3:0:0', note: 'G3', dur: '4n' },
        { time: '3:0:1', note: 'B3', dur: '4n' },
        { time: '3:0:2', note: 'D4', dur: '4n' },
        { time: '3:0:3', note: 'G4', dur: '4n' },
        // Bar 5: C - E - G - C (repeat)
        { time: '4:0:0', note: 'C4', dur: '4n' },
        { time: '4:0:1', note: 'E4', dur: '4n' },
        { time: '4:0:2', note: 'G4', dur: '4n' },
        { time: '4:0:3', note: 'C5', dur: '4n' },
        // Bar 6: C - G - B - G
        { time: '5:0:0', note: 'C4', dur: '4n' },
        { time: '5:0:1', note: 'G4', dur: '4n' },
        { time: '5:0:2', note: 'B4', dur: '4n' },
        { time: '5:0:3', note: 'G4', dur: '4n' },
        // Bar 7: A - C - E - A
        { time: '6:0:0', note: 'A3', dur: '4n' },
        { time: '6:0:1', note: 'C4', dur: '4n' },
        { time: '6:0:2', note: 'E4', dur: '4n' },
        { time: '6:0:3', note: 'A4', dur: '4n' },
        // Bar 8: F - A - C - F
        { time: '7:0:0', note: 'F3', dur: '4n' },
        { time: '7:0:1', note: 'A3', dur: '4n' },
        { time: '7:0:2', note: 'C4', dur: '4n' },
        { time: '7:0:3', note: 'F4', dur: '4n' }
      ];

      melodyPart = new Tone.Part((time, value) => {
        pianoSynth.triggerAttackRelease(value.note, value.dur, time);
      }, melodyNotes);
      melodyPart.loop = true;
      melodyPart.loopEnd = '8:0:0';

      // Simple bass root notes (whole notes)
      const bassNotes = [
        { time: '0:0:0', note: 'C2', dur: '1m' },
        { time: '1:0:0', note: 'C2', dur: '1m' },
        { time: '2:0:0', note: 'F2', dur: '1m' },
        { time: '3:0:0', note: 'F2', dur: '1m' },
        { time: '4:0:0', note: 'C2', dur: '1m' },
        { time: '5:0:0', note: 'C2', dur: '1m' },
        { time: '6:0:0', note: 'F2', dur: '1m' },
        { time: '7:0:0', note: 'F2', dur: '1m' }
      ];
      bassPart = new Tone.Part((time, value) => {
        bassSynth.triggerAttackRelease(value.note, value.dur, time);
      }, bassNotes);
      bassPart.loop = true;
      bassPart.loopEnd = '8:0:0';

      Tone.Transport.bpm.value = 80;
      melodyPart.start(0);
      bassPart.start(0);
      return true;
    } catch (err) {
      console.warn('Piano music setup failed', err);
      return false;
    }
  }

  async function startMusic() {
    if (musicPlaying) return;
    if (!musicReady) {
      musicReady = await setupMusic();
      if (!musicReady) return;
    }
    try {
      await Tone.start();
      Tone.Transport.start();
      musicPlaying = true;
      updateSoundIcon();
    } catch (err) {
      console.warn('Could not start audio', err);
    }
  }

  function stopMusic() {
    if (!musicPlaying) return;
    Tone.Transport.pause();
    musicPlaying = false;
    updateSoundIcon();
  }

  function toggleMusic() {
    if (musicPlaying) stopMusic();
    else startMusic();
  }

  if (soundToggle) soundToggle.addEventListener('click', toggleMusic);

  /* ---------- Resize: keep No button inside ---------- */
  window.addEventListener('resize', () => {
    if (screens.question.classList.contains('active')) {
      resetNoPosition();
    }
  });
});
