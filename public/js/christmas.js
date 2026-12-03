class ChristmasDashboard {
  constructor() {
    this.refreshInterval = 5000;
    this.track = document.getElementById('mantelTrack');
    this.mantelWindow = document.getElementById('mantelWindow');
    this.presentCount = document.getElementById('presentCount');
    this.mantelIndicator = document.getElementById('mantelIndicator');
    this.previousButton = document.getElementById('previousMantel');
    this.nextButton = document.getElementById('nextMantel');
    this.audioButton = document.getElementById('toggleAudioBtn');
    this.toastContainer = document.getElementById('hearthToastContainer');

    this.currentPage = 0;
    this.people = [];
    this.knownPresentKeys = new Set();
    this.peopleKey = null;
    this.hasRendered = false;
    this.autoRotateDelay = 20000;
    this.autoRotateDirection = 1;
    this.autoRotateTimer = null;
    this.scrollFrame = null;
    this.mantelScrollFrame = null;
    this.mantelCapacity = this.getMantelCapacity();

    // Web Audio hearth crackle & chime state
    this.audioEnabled = false;
    this.audioCtx = null;
    this.crackleGain = null;
    this.crackleTimer = null;

    if (typeof initializeTimezone === 'function') initializeTimezone();
    this.populateSceneDecorations();
    this.setupRegistrationModal();
    this.updateRegistrationButtonText();
    this.setupNavigation();
    this.setupAudioControls();
    this.startAutoRotate();
    if (typeof loadDeviceInfo === 'function') loadDeviceInfo();

    if (!window.FIREBASE_MODE) {
      this.fetchDashboardData();
      this.pollTimer = window.setInterval(() => this.fetchDashboardData(), this.refreshInterval);
    }
  }

  getMantelCapacity() {
    return window.innerWidth <= 740 ? 4 : 6;
  }

  populateSceneDecorations() {
    this.populateTreeLights();
    this.populateMantelLights();
    this.populateWindowSnow();
    this.populateEmberSparks();
  }

  populateTreeLights() {
    const container = document.getElementById('treeLights');
    if (!container) return;
    // Coordinates mapped neatly inside the triangular fir foliage of christmas-tree.svg
    const bulbs = [
      [50, 22, '#ffe699'], [45, 29, '#ff6b6b'], [56, 30, '#ffd470'],
      [40, 38, '#ffd470'], [50, 40, '#72e39a'], [61, 39, '#ff6b6b'],
      [35, 49, '#ff6b6b'], [46, 51, '#ffe699'], [57, 48, '#ffd470'], [66, 50, '#72e39a'],
      [29, 60, '#72e39a'], [40, 62, '#ffe699'], [52, 60, '#ff6b6b'], [63, 63, '#ffe699'], [72, 60, '#ff6b6b'],
      [23, 72, '#ffe699'], [34, 74, '#ff6b6b'], [46, 72, '#72e39a'], [58, 75, '#ffd470'], [70, 72, '#ff6b6b'], [78, 74, '#ffe699']
    ];
    container.innerHTML = bulbs.map(([x, y, color], idx) => {
      const dur = (1.7 + (idx % 5) * 0.35).toFixed(2);
      const delay = (-0.4 * idx).toFixed(2);
      return `<span class="tree-bulb" style="left:${x}%;top:${y}%;--bulb-color:${color};--twinkle-dur:${dur}s;--twinkle-delay:${delay}s;"></span>`;
    }).join('');
  }

  populateMantelLights() {
    const container = document.getElementById('mantelLights');
    if (!container) return;
    const bulbs = [
      [6, 32], [13, 55], [21, 62], [29, 36], [37, 58], [45, 65],
      [55, 65], [63, 58], [71, 36], [79, 62], [87, 55], [94, 32]
    ];
    const colors = ['#ffe596', '#ffcf6b', '#fff2c2', '#ffd875'];
    container.innerHTML = bulbs.map(([x, y], idx) => {
      const color = colors[idx % colors.length];
      const dur = (1.8 + (idx % 4) * 0.4).toFixed(2);
      const delay = (-0.5 * idx).toFixed(2);
      return `<span class="mantel-bulb" style="left:${x}%;top:${y}%;--bulb-color:${color};--twinkle-dur:${dur}s;--twinkle-delay:${delay}s;"></span>`;
    }).join('');
  }

  populateWindowSnow() {
    const container = document.getElementById('windowSnow');
    if (!container) return;
    const count = 24;
    container.innerHTML = Array.from({ length: count }, (_, i) => {
      const left = ((i * 37 + 11) % 94) + 3;
      const size = (2.2 + (i % 4) * 0.9).toFixed(1);
      const dur = (4.8 + (i % 5) * 1.1).toFixed(1);
      const delay = (-0.7 * i).toFixed(1);
      const drift = ((i % 2 === 0 ? 1 : -1) * (8 + (i % 4) * 5)).toFixed(0);
      return `<span class="window-flake" style="left:${left}%;--flake-size:${size}px;--fall-dur:${dur}s;--fall-delay:${delay}s;--drift:${drift}px;"></span>`;
    }).join('');
  }

  populateEmberSparks() {
    const container = document.getElementById('emberSparks');
    if (!container) return;
    const count = 14;
    container.innerHTML = Array.from({ length: count }, (_, i) => {
      const x = 22 + ((i * 19) % 56);
      const size = (2 + (i % 3) * 1.1).toFixed(1);
      const dur = (2.1 + (i % 4) * 0.55).toFixed(2);
      const delay = (-0.45 * i).toFixed(2);
      const drift = ((i % 2 === 0 ? 1 : -1) * (8 + (i % 5) * 6)).toFixed(0);
      return `<span class="ember-spark" style="--spark-x:${x}%;--spark-size:${size}px;--spark-dur:${dur}s;--spark-delay:${delay}s;--spark-drift:${drift}px;"></span>`;
    }).join('');
  }

  setupNavigation() {
    this.previousButton?.addEventListener('click', () => {
      this.goToPage(this.currentPage - 1);
      this.resetAutoRotate();
    });
    this.nextButton?.addEventListener('click', () => {
      this.goToPage(this.currentPage + 1);
      this.resetAutoRotate();
    });

    this.mantelWindow?.addEventListener('scroll', () => {
      if (this.scrollFrame) cancelAnimationFrame(this.scrollFrame);
      this.scrollFrame = requestAnimationFrame(() => this.syncNavigationToScroll());
    }, { passive: true });

    this.mantelWindow?.addEventListener('wheel', event => {
      const pages = this.track?.querySelectorAll('[data-mantel-index]').length || 1;
      if (pages <= 1) return;
      this.cancelMantelScroll();
      this.resetAutoRotate();
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        event.preventDefault();
        this.mantelWindow.scrollLeft += event.deltaY;
      }
    }, { passive: false });

    this.mantelWindow?.addEventListener('pointerdown', () => {
      this.cancelMantelScroll();
      this.resetAutoRotate();
    }, { passive: true });

    document.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
      const key = event.key.toLowerCase();
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        this.goToPage(this.currentPage + 1);
        this.resetAutoRotate();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        this.goToPage(this.currentPage - 1);
        this.resetAutoRotate();
      } else if (key === 'c') {
        this.playHolidayChime(true);
      } else if (key === 'm') {
        this.toggleAudio();
      }
    });

    window.addEventListener('resize', () => {
      const nextCapacity = this.getMantelCapacity();
      if (nextCapacity !== this.mantelCapacity) {
        this.mantelCapacity = nextCapacity;
        if (this.hasRendered) this.renderStockings(this.people, this.currentPage);
      }
    }, { passive: true });
  }

  startAutoRotate() {
    if (this.autoRotateTimer) window.clearInterval(this.autoRotateTimer);
    this.autoRotateTimer = window.setInterval(() => this.performAutoRotate(), this.autoRotateDelay);
  }

  resetAutoRotate() {
    this.startAutoRotate();
  }

  performAutoRotate() {
    if (document.hidden) return;
    const pages = this.track?.querySelectorAll('[data-mantel-index]').length || 1;
    if (pages <= 1) return;
    let nextPage = this.currentPage + this.autoRotateDirection;
    if (nextPage < 0 || nextPage >= pages) {
      this.autoRotateDirection *= -1;
      nextPage = this.currentPage + this.autoRotateDirection;
    }
    this.goToPage(nextPage);
  }

  async fetchDashboardData() {
    try {
      const response = await fetch('/api/dashboard');
      if (!response.ok) return;
      this.updateDashboard(await response.json());
    } catch (error) {
      console.warn('[Christmas Hearth] Presence refresh failed:', error);
    }
  }

  updateDashboard(data) {
    if (!data) return;
    const people = (Array.isArray(data.mapped_present) ? data.mapped_present : [])
      .slice()
      .sort((a, b) => {
        const nameOrder = String(a?.person ?? '').localeCompare(String(b?.person ?? ''));
        return nameOrder || String(a?.mac ?? '').localeCompare(String(b?.mac ?? ''));
      });

    // Detect newly arrived people for gentle chime & toast
    const nextKeys = new Set(people.map(person => this.personIdentityKey(person)));
    if (this.hasRendered) {
      const newcomers = people.filter(person => !this.knownPresentKeys.has(this.personIdentityKey(person)));
      if (newcomers.length > 0) {
        newcomers.slice(0, 2).forEach(person => {
          this.showArrivalToast(person?.person || 'Someone');
        });
        this.playHolidayChime(false);
      }
    }
    this.knownPresentKeys = nextKeys;
    this.people = people;

    if (this.presentCount) this.presentCount.textContent = data.present_count ?? people.length;
    this.updateClock(data.now);
    this.renderWeeklyRanking(data.top_attendees);

    const peopleKey = JSON.stringify(people.map(person => [
      person?.person, person?.medal, person?.status, person?.image_url, person?.mac
    ]));
    if (this.hasRendered && peopleKey === this.peopleKey) return;
    this.peopleKey = peopleKey;
    this.renderStockings(people, this.currentPage, this.hasRendered);
  }

  personIdentityKey(person) {
    return `${person?.user_id || person?.mac || person?.person || 'unknown'}`;
  }

  renderWeeklyRanking(attendees) {
    const ranking = document.querySelector('#weeklyRanking ol');
    if (!ranking) return;
    if (!Array.isArray(attendees) || attendees.length === 0) {
      ranking.innerHTML = '<li class="weekly-ranking-empty">No standings yet</li>';
      return;
    }
    const rankMarks = ['★', '❄', '✦', '✧', '◇'];
    ranking.innerHTML = attendees.slice(0, 5).map((attendee, index) => {
      const name = [attendee?.person, attendee?.medal].filter(Boolean).join(' ');
      const days = Number(attendee?.days) || 0;
      return `<li><span class="weekly-rank-mark" aria-label="Rank ${index + 1}">${rankMarks[index]}</span><span class="weekly-attendee-name" title="${this.escapeHtml(name)}">${this.escapeHtml(name || 'Mystery Elf')}</span><span class="weekly-attendance-days">${days}d</span></li>`;
    }).join('');
  }

  updateClock(utcNow) {
    const clock = document.getElementById('currentTime');
    if (!clock || !utcNow) return;
    clock.dataset.utc = utcNow;
    const normalizedUtc = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(utcNow) ? utcNow : `${utcNow}Z`;
    const date = new Date(normalizedUtc);
    if (typeof formatLocalTime === 'function') {
      const formatted = formatLocalTime(utcNow);
      const match = formatted.match(/\b\d{1,2}:\d{2}\b/);
      if (match) clock.textContent = match[0];
    } else if (!Number.isNaN(date.getTime())) {
      clock.textContent = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(date);
    }
    const dateEl = document.getElementById('currentDate');
    if (dateEl && !Number.isNaN(date.getTime())) {
      dateEl.textContent = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(date);
    }
  }

  renderStockings(people, requestedPage = 0, preserveScroll = false) {
    if (!this.track || !this.mantelWindow) return;
    this.cancelMantelScroll();

    const capacity = this.mantelCapacity;
    const pages = [];
    for (let start = 0; start < people.length; start += capacity) {
      pages.push(people.slice(start, start + capacity));
    }
    if (pages.length === 0) pages.push([]);

    this.currentPage = Math.max(0, Math.min(requestedPage, pages.length - 1));
    this.track.innerHTML = pages.map((pagePeople, pageIndex) => {
      const content = pagePeople.length
        ? pagePeople.map((person, index) => this.renderStocking(person, pageIndex * capacity + index)).join('')
        : `<div class="empty-hearth" id="emptyHearth">
             <span aria-hidden="true">🧦</span>
             <h3>The hearth is warm &amp; waiting</h3>
             <p>When someone arrives at the office, their stocking and photo pin will hang here.</p>
           </div>`;
      return `<div class="mantel-page" data-mantel-index="${pageIndex}">${content}</div>`;
    }).join('');

    this.hasRendered = true;
    this.updateNavigation();

    const targetPage = this.track.querySelector(`[data-mantel-index="${this.currentPage}"]`);
    if (preserveScroll) {
      this.mantelWindow.scrollTo({ left: targetPage?.offsetLeft || 0, behavior: 'auto' });
    } else {
      this.mantelWindow.scrollTo({ left: targetPage?.offsetLeft || 0, behavior: 'auto' });
    }
  }

  hashString(str) {
    let hash = 0;
    const value = String(str || '');
    for (let i = 0; i < value.length; i += 1) {
      hash = ((hash << 5) - hash) + value.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }

  renderStocking(person, index) {
    const rawName = person?.person || 'Holiday Guest';
    const name = person?.medal ? `${rawName} ${person.medal}` : rawName;
    const status = person?.status === 'active' ? 'active' : 'inactive';
    const stockings = [
      'stocking-crimson.svg',
      'stocking-emerald.svg',
      'stocking-cream.svg',
      'stocking-tartan.svg'
    ];
    const hash = this.hashString(this.personIdentityKey(person));
    const stockingArt = stockings[(hash + index) % stockings.length];
    const baseTilt = (((hash % 7) - 3) * 0.7).toFixed(1);
    const swayDur = (4.6 + (index % 4) * 0.6).toFixed(1);
    const swayDelay = (-0.9 * index).toFixed(1);
    const initial = this.escapeHtml(rawName.trim().charAt(0).toUpperCase() || '?');

    const pinPhoto = person?.image_url
      ? `<img class="pin-photo" src="${this.escapeHtml(person.image_url)}" alt="${this.escapeHtml(rawName)}" loading="eager" decoding="async" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="pin-initial" hidden>${initial}</span>`
      : `<span class="pin-initial">${initial}</span>`;

    return `
      <article class="stocking-card" style="--base-tilt:${baseTilt}deg;--sway-dur:${swayDur}s;--sway-delay:${swayDelay}s;" title="${this.escapeHtml(name)} (${status === 'active' ? 'By the fire' : 'Stepped away'})">
        <span class="brass-hook" aria-hidden="true"></span>
        <div class="stocking-visual">
          <img class="stocking-art" src="/img/christmas/${stockingArt}" alt="" aria-hidden="true">
          <div class="photo-pin">
            <span class="pin-clasp" aria-hidden="true"></span>
            <div class="pin-inner">
              ${pinPhoto}
            </div>
            <span class="pin-status status-${status}" title="${status === 'active' ? 'At the office' : 'Away'}"></span>
          </div>
        </div>
        <div class="stocking-nametag">${this.escapeHtml(name)}</div>
      </article>`;
  }

  syncNavigationToScroll() {
    const pages = [...(this.track?.querySelectorAll('[data-mantel-index]') || [])];
    if (!pages.length || !this.mantelWindow) return;
    const left = this.mantelWindow.scrollLeft;
    let nearest = 0;
    let bestDistance = Infinity;
    pages.forEach((page, index) => {
      const distance = Math.abs(page.offsetLeft - left);
      if (distance < bestDistance) {
        bestDistance = distance;
        nearest = index;
      }
    });
    if (nearest !== this.currentPage) {
      this.currentPage = nearest;
      this.updateNavigation();
    }
  }

  goToPage(index) {
    const pages = this.track?.querySelectorAll('[data-mantel-index]');
    if (!pages?.length || !this.mantelWindow) return;
    const next = Math.max(0, Math.min(index, pages.length - 1));
    this.currentPage = next;
    this.updateNavigation();
    this.animateMantelScroll(pages[next]);
  }

  cancelMantelScroll() {
    if (this.mantelScrollFrame) cancelAnimationFrame(this.mantelScrollFrame);
    this.mantelScrollFrame = null;
  }

  animateMantelScroll(targetPage) {
    if (!targetPage || !this.mantelWindow) return;
    this.cancelMantelScroll();
    const startLeft = this.mantelWindow.scrollLeft;
    const targetLeft = targetPage.offsetLeft;
    const distance = Math.abs(targetLeft - startLeft);
    if (distance < 2) {
      this.mantelWindow.scrollLeft = targetLeft;
      return;
    }
    const duration = Math.min(900, Math.max(450, distance * 0.7));
    let startedAt = null;
    const step = timestamp => {
      if (startedAt === null) startedAt = timestamp;
      const progress = Math.min(1, (timestamp - startedAt) / duration);
      const eased = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      this.mantelWindow.scrollLeft = startLeft + (targetLeft - startLeft) * eased;
      if (progress < 1) {
        this.mantelScrollFrame = requestAnimationFrame(step);
      } else {
        this.mantelScrollFrame = null;
        this.mantelWindow.scrollLeft = targetLeft;
      }
    };
    this.mantelScrollFrame = requestAnimationFrame(step);
  }

  updateNavigation() {
    const pageCount = this.track?.querySelectorAll('[data-mantel-index]').length || 1;
    if (this.previousButton) this.previousButton.disabled = this.currentPage <= 0;
    if (this.nextButton) this.nextButton.disabled = this.currentPage >= pageCount - 1;
    if (this.mantelIndicator) {
      this.mantelIndicator.textContent = pageCount <= 1
        ? 'Main Mantel'
        : `Mantel ${this.currentPage + 1} of ${pageCount}`;
    }
  }

  setupAudioControls() {
    if (!this.audioButton) return;
    this.audioButton.addEventListener('click', () => this.toggleAudio());
  }

  ensureAudioContext() {
    if (this.audioCtx) return this.audioCtx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    this.audioCtx = new AudioCtx();
    return this.audioCtx;
  }

  toggleAudio() {
    this.audioEnabled = !this.audioEnabled;
    if (this.audioButton) {
      this.audioButton.setAttribute('aria-pressed', String(this.audioEnabled));
      const icon = this.audioButton.querySelector('.audio-icon');
      if (icon) icon.textContent = this.audioEnabled ? '🔥' : '🔇';
    }
    if (this.audioEnabled) {
      this.startHearthCrackle();
      this.playHolidayChime(true);
    } else {
      this.stopHearthCrackle();
    }
  }

  startHearthCrackle() {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (this.crackleGain) return;

    // Gentle low-rumble hearth bed using filtered noise
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.035 * white) / 1.035;
      lastOut = output[i];
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    const gain = ctx.createGain();
    gain.gain.value = 0.08;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    this.crackleSource = noise;
    this.crackleGain = gain;

    const schedulePop = () => {
      if (!this.audioEnabled || !this.audioCtx) return;
      this.triggerWoodPop();
      this.crackleTimer = window.setTimeout(schedulePop, 450 + Math.random() * 2200);
    };
    schedulePop();
  }

  triggerWoodPop() {
    const ctx = this.audioCtx;
    if (!ctx || !this.audioEnabled) return;
    const now = ctx.currentTime;
    const dur = 0.025 + Math.random() * 0.03;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.25));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1200 + Math.random() * 2200;
    bandpass.Q.value = 2.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.035 + Math.random() * 0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  stopHearthCrackle() {
    if (this.crackleTimer) {
      window.clearTimeout(this.crackleTimer);
      this.crackleTimer = null;
    }
    if (this.crackleSource) {
      try { this.crackleSource.stop(); } catch (e) { /* ignore */ }
      this.crackleSource.disconnect();
      this.crackleSource = null;
    }
    if (this.crackleGain) {
      this.crackleGain.disconnect();
      this.crackleGain = null;
    }
  }

  playHolidayChime(force = false) {
    if (!this.audioEnabled && !force) return;
    const ctx = this.ensureAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    // Gentle warm sleigh/celesta triad notes: E5 -> G#5 -> B5 -> E6
    const notes = [659.25, 830.61, 987.77, 1318.51];
    const startAt = ctx.currentTime + 0.02;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startAt + idx * 0.11);
      gain.gain.setValueAtTime(0.0001, startAt + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.055, startAt + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + idx * 0.11 + 0.95);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startAt + idx * 0.11);
      osc.stop(startAt + idx * 0.11 + 1.0);
    });
  }

  showArrivalToast(name) {
    if (!this.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'hearth-toast';
    toast.innerHTML = `<span aria-hidden="true">🧦</span><span><strong>${this.escapeHtml(name)}</strong> hung a stocking by the fire!</span>`;
    this.toastContainer.appendChild(toast);
    window.setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.4s ease';
      window.setTimeout(() => toast.remove(), 420);
    }, 5200);
  }

  setupRegistrationModal() {
    const modal = document.getElementById('registrationModal');
    if (!modal) return;
    const open = () => {
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      if (typeof loadDeviceInfo === 'function') loadDeviceInfo();
      if (typeof initializeRegistration === 'function') initializeRegistration();
    };
    const close = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
    };
    document.getElementById('openRegistrationBtn')?.addEventListener('click', open);
    document.getElementById('closeRegistrationBtn')?.addEventListener('click', close);
    modal.querySelector('[data-close-modal]')?.addEventListener('click', close);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) close();
    });
  }

  async updateRegistrationButtonText() {
    if (window.FIREBASE_MODE) return;
    const openBtn = document.getElementById('openRegistrationBtn');
    if (!openBtn) return;
    try {
      const response = await fetch('/api/my-device');
      if (!response.ok) return;
      const data = await response.json();
      if (data.registered) {
        openBtn.innerHTML = '<span aria-hidden="true">✦</span> Update your stocking';
      }
    } catch (error) {
      /* ignore */
    }
  }

  escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.christmasDashboard = new ChristmasDashboard();
});
