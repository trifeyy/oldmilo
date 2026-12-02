const CONFIG = {
  discordId: '920277732288516117',
  tiktok: 'user81737491837',
  spotifyProfile: 'https://open.spotify.com/user/31m6ciqimxrfobgx45ibn7wowaky',
  birthDate: '2004-12-12',
  timeZone: 'Europe/Madrid'
};

const PLAYLIST = [
  { id: '4WkyOBjeLPk7rAisyKl0uN', title: 'VETE A LA FREGADA', artist: 'Eslabon Armado', cover: '5ba60b8e0ba5ed0d8b275ca2' },
  { id: '3vP62cjz1b4QvUS5vSyEVY', title: 'La Canción Feliz Del Disco', artist: 'Eladio Carrión, Milo J', cover: 'ec105eaf625391e95540ba97' },
  { id: '5WEF0icHWmAZBBMglBd599', title: 'WELTiTA', artist: 'Bad Bunny, Chuwi', cover: 'bbd45c8d36e0e045ef640411' },
  { id: '6VNXmo59yDYgcwLS17UNAW', title: 'CAFé CON RON', artist: 'Bad Bunny, Los Pleneros de la Cresta', cover: 'bbd45c8d36e0e045ef640411' },
  { id: '6r6IPuFvUX72kQGc9b46rk', title: 'Amor', artist: 'Emmanuel Cortes', cover: 'c6c1db32c9b68f4659795763' },
  { id: '4dWY6RpM9zmYvwqxrNvwtV', title: 'Tocame', artist: 'La Santa Grifa', cover: '3d97cd87f1d68903bf1ea3a6' },
  { id: '2pPjtn3Pd3nTueJXeizwGk', title: 'Niña Elegante', artist: 'La Santa Grifa', cover: '2984d4cb03ccde15afc59b90' },
  { id: '1wYFvhxzKJ8W3B8TM0Ag2k', title: 'Aparentemente', artist: 'Yaga & Mackie, Arcángel, De La Ghetto', cover: '3805b73889aebcf17d527d3d' }
];

(() => {
  const root = document.documentElement;
  const EN = root.lang === 'en';
  const L = (es, en) => (EN ? en : es);

  if (EN) {
    document.querySelectorAll('[data-en]').forEach((el) => { el.textContent = el.dataset.en; });
    document.querySelectorAll('[data-en-href]').forEach((a) => { a.href = a.dataset.enHref; });
  }
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // 1. Loader
  const loader = document.getElementById('loader-screen');
  const reveal = () => document.body.classList.add('loaded');
  document.querySelectorAll('.animate-item').forEach((el, i) => el.style.setProperty('--i', i));
  // Titulos letra a letra
  if (!reduceMotion) {
    document.querySelectorAll('.card h1, .pack-container h1').forEach((h) => {
      if (h.children.length) return;
      const word = h.textContent;
      h.setAttribute('aria-label', word);
      h.classList.add('split');
      let k = 0;
      h.innerHTML = word.split(' ').map((w) => `<span class="w" aria-hidden="true">${w.split('').map((c) => `<span class="ch" style="--c:${k++}">${c}</span>`).join('')}</span>`).join(' ');
    });
  }

  try { localStorage.setItem('om-visited', '1'); sessionStorage.setItem('om-visited', '1'); } catch (e) { }

  if (loader && !root.classList.contains('no-loader')) {
    const percent = document.getElementById('loaderPercent');
    const win = loader.querySelector('.ld-win');
    const later = (ms) => new Promise((r) => setTimeout(r, ms));
    const frame = () => new Promise((r) => requestAnimationFrame(r));

    const zoom = () => {
      const size = win.offsetWidth || 86;
      const end = (2.4 * Math.hypot(innerWidth, innerHeight)) / size;
      const keys = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        keys.push({ transform: `translateZ(0) scale(${Math.pow(end, e)})` });
      }
      return win.animate(keys, { duration: 620, easing: 'linear', fill: 'forwards' }).finished;
    };

    const open = async () => {
      loader.classList.add('is-open');
      await later(120);
      loader.classList.add('is-clear');
      await later(160);
      await frame();
      reveal();
      loader.setAttribute('aria-hidden', 'true');
      await zoom().catch(() => { });
      loader.remove();
    };

    const run = () => {
      loader.classList.add('is-go');
      const duration = 800;
      const start = performance.now();
      let last = -1;
      const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        const n = Math.floor(eased * 100);
        if (n !== last && percent) { percent.textContent = n; last = n; }
        if (p < 1) return requestAnimationFrame(step);
        setTimeout(open, 80);
      };
      requestAnimationFrame(step);
    };

    const sheet = document.querySelector('link[href*="fontshare"]');
    const sheetReady = !sheet || sheet.media === 'all' ? Promise.resolve() : new Promise((r) => { sheet.addEventListener('load', r, { once: true }); sheet.addEventListener('error', r, { once: true }); });
    const fonts = sheetReady.then(() => (document.fonts ? document.fonts.load('700 40px "Clash Display"') : null));
    Promise.race([fonts, later(250)]).catch(() => { }).then(() => requestAnimationFrame(run));
  } else {
    if (loader) loader.remove();
    const items = document.querySelectorAll('.animate-item');
    items.forEach((el, i) => el.style.setProperty('--i', i));
    setTimeout(() => requestAnimationFrame(reveal), root.classList.contains('wipe-pending') ? 90 : 0);
  }

  // 2. Edad
  document.querySelectorAll('[data-age]').forEach((el) => {
    const b = new Date(CONFIG.birthDate + 'T00:00:00');
    const t = new Date();
    let age = t.getFullYear() - b.getFullYear();
    if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) age--;
    el.textContent = age;
  });

  const todayIn = () => {
    try {
      const p = new Intl.DateTimeFormat('en-CA', { timeZone: CONFIG.timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      const [y, m, d] = p.split('-').map(Number);
      return { y, m, d };
    } catch (e) {
      const t = new Date();
      return { y: t.getFullYear(), m: t.getMonth() + 1, d: t.getDate() };
    }
  };
  const [, bMonth, bDay] = CONFIG.birthDate.split('-').map(Number);
  const now = todayIn();
  const isBirthday = now.m === bMonth && now.d === bDay;
  // 2a. Regalos guardados (calendario de Adviento)
  const gifts = (() => { try { return JSON.parse(localStorage.getItem('om-gifts') || '{}'); } catch (e) { return {}; } })();
  const saveGifts = () => { try { localStorage.setItem('om-gifts', JSON.stringify(gifts)); } catch (e) { } };
  if (gifts.aurora) root.classList.add('fx-aurora');
  if (gifts.copo) root.classList.add('fx-copo');

  // 2b. Navidad: del 1 de diciembre al 6 de enero (hora de Espana)
  const isXmas = now.m === 12 || (now.m === 1 && now.d <= 6);
  if (isXmas) {
    root.classList.add('is-xmas');
    if (!reduceMotion) {
      const snow = document.createElement('div');
      snow.className = 'snow';
      snow.setAttribute('aria-hidden', 'true');
      if (gifts.snow) snow.classList.add('is-' + gifts.snow);
      for (let i = 0; i < (gifts.snow === 'mas' ? 60 : 26); i++) {
        const f = document.createElement('i');
        const s = 2 + Math.random() * 3.5;
        f.style.cssText = `left:${Math.random() * 100}%;animation-duration:${9 + Math.random() * 10}s;animation-delay:${-Math.random() * 18}s`;
        f.innerHTML = `<b style="width:${s}px;height:${s}px;opacity:${0.35 + Math.random() * 0.5};animation-duration:${3 + Math.random() * 3}s;animation-delay:${-Math.random() * 4}s"></b>`;
        snow.appendChild(f);
      }
      document.body.appendChild(snow);
    }
    // gorro navideño en la foto de la portada
    document.querySelectorAll('.avatar-wrap').forEach((w) => {
      const h = document.createElement('span');
      h.className = 'xmas-hat';
      h.setAttribute('aria-hidden', 'true');
      h.innerHTML = '<svg viewBox="0 0 64 56"><path d="M8 44C14 22 26 6 44 6c8 0 13 6 12 14-4-6-9-7-13-4 2 10 5 20 7 28z" fill="#d6262b"/><path d="M8 44C14 22 26 6 44 6c4 0 7 1 9 4-3-1-8 0-12 3C30 18 20 30 16 44z" fill="#ef4444" opacity=".7"/><rect x="2" y="40" width="54" height="13" rx="6.5" fill="#f5f5f5"/><circle cx="56" cy="21" r="7" fill="#f5f5f5"/></svg>';
      w.appendChild(h);
    });
  }
  const daysLeft = (() => {
    const t = Date.UTC(now.y, now.m - 1, now.d);
    let next = Date.UTC(now.y, bMonth - 1, bDay);
    if (next < t) next = Date.UTC(now.y + 1, bMonth - 1, bDay);
    return Math.round((next - t) / 86400000);
  })();

  document.querySelectorAll('[data-birthday]').forEach((el) => {
    const span = el.querySelector('span') || el;
    const t = isBirthday ? L('¡Hoy es mi cumple!', "It's my birthday!") : daysLeft === 1 ? L('Cumplo mañana', 'Birthday tomorrow') : L(`Cumplo en ${daysLeft} días`, `Birthday in ${daysLeft} days`);
    span.textContent = el.dataset.birthday === 'text' ? t : t.toUpperCase();
    el.hidden = false;
  });

  // 3. Links
  const links = {
    discord: CONFIG.discordId ? `https://discord.com/users/${CONFIG.discordId}` : '',
    tiktok: CONFIG.tiktok ? `https://www.tiktok.com/@${CONFIG.tiktok.replace(/^@/, '')}` : ''
  };
  document.querySelectorAll('[data-link]').forEach((el) => {
    const url = links[el.dataset.link];
    if (url) { el.href = url; el.hidden = false; }
    else if (el.dataset.optional !== undefined) el.hidden = true;
  });

  // 4. Cursor e Inclinación 3D
  if (finePointer && !reduceMotion) {
    const ring = document.createElement('div');
    const dot = document.createElement('div');
    ring.className = 'cursor-ring'; dot.className = 'cursor-dot';
    ring.setAttribute('aria-hidden', 'true'); dot.setAttribute('aria-hidden', 'true');
    document.body.append(ring, dot);
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, seen = false;
    document.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (!seen) { seen = true; rx = mx; ry = my; root.classList.add('has-cursor'); }
      const hot = e.target.closest('a, button, [role="slider"], .slot, label');
      ring.classList.toggle('is-hot', !!hot);
      ring.classList.toggle('is-text', !!e.target.closest('input, textarea'));
    });
    document.addEventListener('pointerdown', () => ring.classList.add('is-down'));
    document.addEventListener('pointerup', () => ring.classList.remove('is-down'));
    document.documentElement.addEventListener('mouseleave', () => root.classList.remove('has-cursor'));
    document.documentElement.addEventListener('mouseenter', () => root.classList.add('has-cursor'));
    const follow = () => {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);

    document.querySelectorAll('.action-btn, .icon-btn, .live-row, .discord-widget, .dl-btn, .chip, .gear-card, .wall-card').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--bx', e.clientX - r.left + 'px');
        el.style.setProperty('--by', e.clientY - r.top + 'px');
      });
    });

    document.querySelectorAll('.card-border-wrap').forEach((wrap) => {
      const inner = wrap.firstElementChild;
      if (inner && !inner.querySelector('.card-glow')) {
        const g = document.createElement('div');
        g.className = 'card-glow';
        g.setAttribute('aria-hidden', 'true');
        inner.prepend(g);
      }
      let raf = 0, mx = 0, my = 0;
      wrap.addEventListener('pointermove', (e) => {
        const r = wrap.getBoundingClientRect();
        mx = e.clientX - r.left;
        my = e.clientY - r.top;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          wrap.style.setProperty('--mx', mx + 'px');
          wrap.style.setProperty('--my', my + 'px');
        });
      });
      wrap.addEventListener('pointerenter', () => wrap.classList.add('is-lit'));
      wrap.addEventListener('pointerleave', () => wrap.classList.remove('is-lit'));
    });

    document.querySelectorAll('.action-btn, .icon-btn').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
        const y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        btn.style.translate = `${x * 4}px ${y * 3}px`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.translate = ''; });
    });

    const name = document.querySelector('.username');
    if (name) {
      const word = name.textContent.trim();
      const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>';
      let busy = false;
      name.setAttribute('aria-label', word);
      name.addEventListener('pointerenter', () => {
        if (busy) return;
        busy = true;
        const t0 = performance.now();
        const step = (now) => {
          const p = Math.min((now - t0) / 520, 1);
          const k = Math.floor(p * word.length);
          name.textContent = word.split('').map((c, i) => (i < k ? c : CH[Math.floor(Math.random() * CH.length)].toLowerCase())).join('');
          if (p < 1) return requestAnimationFrame(step);
          name.textContent = word;
          setTimeout(() => (busy = false), 300);
        };
        requestAnimationFrame(step);
      });
    }

    const card = document.getElementById('tiltCard');
    if (card) {
      const max = Number(card.dataset.tilt || 5);
      document.addEventListener('mousemove', (e) => {
        const x = (e.clientX - innerWidth / 2) / (innerWidth / 2);
        const y = (e.clientY - innerHeight / 2) / (innerHeight / 2);
        card.style.transform = `rotateX(${-y * max}deg) rotateY(${x * max}deg)`;
      });
      document.documentElement.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    }
  }

  if (!reduceMotion) {
    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('.action-btn, .icon-btn');
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.2;
      const w = document.createElement('span');
      w.className = 'ripple';
      w.style.width = w.style.height = size + 'px';
      w.style.left = e.clientX - r.left - size / 2 + 'px';
      w.style.top = e.clientY - r.top - size / 2 + 'px';
      btn.appendChild(w);
      setTimeout(() => w.remove(), 650);
    });
  }

  // 5. Control de Modales
  const FOCUSABLE = 'a[href]:not([hidden]), button:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const main = document.querySelector('main');
  let openOverlay = null;
  let lastTrigger = null;

  const closeModal = () => {
    if (!openOverlay) return;
    openOverlay.classList.remove('open');
    openOverlay.setAttribute('aria-hidden', 'true');
    if (main) main.inert = false;
    openOverlay = null;
    if (lastTrigger) lastTrigger.focus();
  };

  const openModal = (overlay, trigger) => {
    lastTrigger = trigger;
    openOverlay = overlay;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    if (main) main.inert = true;
    const first = overlay.querySelector('.dialog').querySelectorAll(FOCUSABLE)[0];
    setTimeout(() => (first || overlay.querySelector('.dialog')).focus(), 50);
  };

  document.querySelectorAll('[data-open]').forEach((btn) => {
    const overlay = document.getElementById(btn.dataset.open);
    if (!overlay) return;
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.addEventListener('click', () => openModal(overlay, btn));
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay || e.target.closest('[data-close]')) closeModal();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (!openOverlay) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key !== 'Tab') return;
    const items = [...openOverlay.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // 6. Copiar
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.textContent;
    btn.addEventListener('click', async () => {
      const target = document.querySelector(btn.dataset.copy);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent.trim());
        btn.textContent = L('¡Copiado!', 'Copied!');
      } catch (e) {
        const range = document.createRange();
        range.selectNodeContents(target);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        btn.textContent = L('Selecciónalo y copia', 'Select and copy it');
      }
      setTimeout(() => (btn.textContent = label), 2000);
    });
  });

  // 7. Transiciones
  const makeWipe = () => {
    const w = document.createElement('div');
    w.className = 'wipe';
    w.setAttribute('aria-hidden', 'true');
    w.innerHTML = '<i class="wipe-a"></i><i class="wipe-b"></i><img class="wipe-logo" src="/milopack/logo.svg" alt="">';
    document.body.appendChild(w);
    return w;
  };

  // 7b. Precarga: las paginas internas se piden antes de hacer clic
  const warmed = new Set();
  const warm = (href) => {
    const u = new URL(href, location.href);
    if (u.origin !== location.origin || warmed.has(u.pathname) || u.pathname === location.pathname) return;
    if (/\.(png|jpe?g|webp|svg|zip|mp4)$/i.test(u.pathname)) return;
    warmed.add(u.pathname);
    try { fetch(u.pathname, { credentials: 'same-origin', priority: 'low' }).catch(() => { }); } catch (e) { }
  };
  const warmLinks = () => document.querySelectorAll('a[href^="/"]').forEach((a) => warm(a.href));
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1800));
  window.addEventListener('load', () => idle(warmLinks), { once: true });
  ['pointerover', 'touchstart', 'focusin'].forEach((ev) => document.addEventListener(ev, (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (a) warm(a.href);
  }, { passive: true }));

  const navigate = (href) => {
    if (reduceMotion) { location.href = href; return; }
    const w = makeWipe();
    void w.offsetWidth;
    w.classList.add('is-in');
    try { sessionStorage.setItem('om-wipe', '1'); } catch (e) { }
    warm(href);
    setTimeout(() => { location.href = href; }, 360);
  };

  if (root.classList.contains('wipe-pending')) {
    try { sessionStorage.removeItem('om-wipe'); } catch (e) { }
    if (reduceMotion) root.classList.remove('wipe-pending');
    else {
      const w = makeWipe();
      w.classList.add('is-covering');
      root.classList.remove('wipe-pending');
      requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('is-out')));
      setTimeout(() => w.remove(), 900);
    }
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || a.target === '_blank' || a.hasAttribute('download')) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.protocol.indexOf('http') !== 0) return;
    if (url.pathname === location.pathname) return;
    if (/\.(png|jpe?g|webp|svg|zip|mp4)$/i.test(url.pathname)) return;
    e.preventDefault();
    navigate(url.href);
  });

  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    document.querySelectorAll('.wipe').forEach((w) => w.remove());
    root.classList.remove('wipe-pending');
  });

  // 8. Easter Egg
  const egg = (() => {
    let running = false;
    let found = false;
    return () => {
      if (running) return;
      running = true;

      const card = document.querySelector('.card-border-wrap');
      if (card && !reduceMotion) {
        card.classList.remove('egg-jump');
        void card.offsetWidth;
        card.classList.add('egg-jump');
      }

      if (!reduceMotion) {
        const layer = document.createElement('div');
        layer.className = 'egg-rain';
        layer.setAttribute('aria-hidden', 'true');
        const shades = ['#ffffff', '#e4e5e9', '#b9bdc8', '#8a8f9c', '#5b606d'];
        const count = innerWidth < 600 ? 28 : 46;
        for (let i = 0; i < count; i++) {
          const b = document.createElement(Math.random() < 0.18 ? 'img' : 'span');
          const size = 14 + Math.random() * 26;
          if (b.tagName === 'IMG') {
            b.src = '/milopack/logo.svg';
            b.alt = '';
          } else {
            const c1 = shades[Math.floor(Math.random() * shades.length)];
            const c2 = shades[Math.floor(Math.random() * shades.length)];
            b.style.background = `linear-gradient(135deg, ${c1} 0 50%, ${c2} 50% 100%)`;
          }
          b.className = 'egg-block';
          b.style.width = b.style.height = size + 'px';
          b.style.left = Math.random() * 100 + 'vw';
          b.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
          b.style.setProperty('--drift', (Math.random() * 120 - 60) + 'px');
          b.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
          b.style.animationDelay = Math.random() * 0.9 + 's';
          layer.appendChild(b);
        }
        document.body.appendChild(layer);
        setTimeout(() => layer.remove(), 4600);
      }

      const toast = document.createElement('div');
      toast.className = 'egg-toast';
      toast.setAttribute('role', 'status');
      toast.innerHTML = `<img src="/milopack/logo.svg" alt="" width="40" height="40">
        <span><strong>${L('¡Logro desbloqueado!', 'Achievement unlocked!')}</strong><small></small></span>`;
      toast.querySelector('small').textContent = found
        ? L('Otra vez por aquí, ¿eh? 👀', 'Back again, huh? 👀')
        : L('Has encontrado el secreto de oldmilo', "You found oldmilo's secret");
      document.body.appendChild(toast);
      requestAnimationFrame(() => toast.classList.add('is-in'));
      setTimeout(() => toast.classList.remove('is-in'), 3600);
      setTimeout(() => { toast.remove(); running = false; }, 4200);

      if (!found) window.goatcounter?.count?.({ path: 'easter-egg', title: 'Easter egg encontrado', event: true });
      found = true;
    };
  })();

  let typed = '';
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    if (e.target.closest('input, textarea, [contenteditable]')) return;
    typed = (typed + e.key.toLowerCase()).slice(-4);
    if (typed === 'milo') { typed = ''; egg(); }
  });

  const avatarImg = document.querySelector('.avatar');
  if (avatarImg) {
    let taps = 0;
    let tapTimer = null;
    avatarImg.addEventListener('click', () => {
      taps++;
      clearTimeout(tapTimer);
      tapTimer = setTimeout(() => (taps = 0), 1200);
      if (taps >= 5) { taps = 0; egg(); }
    });
  }

  if (reduceMotion) document.querySelectorAll('video[autoplay]').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });

  // 9. Animación Scroll
  const revealItems = document.querySelectorAll('.gear-card, .spec-row, .wall-card');
  if (revealItems.length && 'IntersectionObserver' in window && !reduceMotion) {
    document.documentElement.classList.add('reveal-ready');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        el.classList.add('is-visible');
        io.unobserve(el);
        setTimeout(() => { el.classList.remove('reveal', 'is-visible'); el.style.transitionDelay = ''; }, 800);
      });
    }, { threshold: 0.15 });
    revealItems.forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 3) * 60 + 'ms';
      io.observe(el);
    });
  }

  // 10. Reproductor
  const player = document.getElementById('player');
  if (player) {
    const $ = (id) => document.getElementById(id);
    const list = $('playerList');
    const coverUrl = (hash, size) => `https://i.scdn.co/image/ab67616d0000${size === 'sm' ? '4851' : '1e02'}${hash}`;
    const fmt = (ms) => {
      const t = Math.max(0, Math.floor(ms / 1000));
      return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    };

    let current = 0;
    let controller = null;
    let apiRequested = false;
    let playWhenReady = false;
    let isPaused = true;
    let duration = 0;
    let position = 0;
    let wasPlaying = false;
    let hasStarted = false;
    const quick = $('musicQuick');

    PLAYLIST.forEach((t, i) => {
      const li = document.createElement('li');
      li.innerHTML = `<button type="button" class="player-track">
          <img src="${coverUrl(t.cover, 'sm')}" alt="" width="36" height="36" loading="lazy">
          <span class="player-track-text"><span class="player-track-title"></span><span class="player-track-artist"></span></span>
          <span class="music-eq" aria-hidden="true"><span></span><span></span><span></span></span>
        </button>`;
      li.querySelector('.player-track-title').textContent = t.title;
      li.querySelector('.player-track-artist').textContent = t.artist;
      li.querySelector('button').addEventListener('click', () => select(i, true));
      list.appendChild(li);
    });

    const paint = () => {
      const t = PLAYLIST[current];
      $('playerCover').src = coverUrl(t.cover);
      $('playerCover').alt = L(`Portada de ${t.title}`, `${t.title} cover art`);
      $('playerTitle').textContent = t.title;
      $('playerArtist').textContent = t.artist;
      [...list.children].forEach((li, i) => {
        const b = li.querySelector('button');
        b.classList.toggle('is-current', i === current);
        if (i === current) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
      paintState();
    };

    const paintState = () => {
      const playing = !isPaused;
      player.classList.toggle('is-playing', playing);
      document.dispatchEvent(new CustomEvent('om:song', { detail: { from: 'player', url: playing ? coverUrl(PLAYLIST[current].cover) : null } }));
      document.getElementById('musicBtn')?.classList.toggle('is-playing', playing);
      if (quick) {
        quick.hidden = !hasStarted;
        quick.parentElement.classList.toggle('has-quick', hasStarted);
        quick.classList.toggle('is-playing', playing);
        quick.setAttribute('aria-label', playing ? L('Pausar música', 'Pause music') : L('Reanudar música', 'Resume music'));
      }
      $('playerPlay').setAttribute('aria-label', playing ? L('Pausar', 'Pause') : L('Reproducir', 'Play'));
      $('playerPos').textContent = fmt(position);
      $('playerDur').textContent = fmt(duration);
      const pct = duration ? (position / duration) * 100 : 0;
      $('playerFill').style.transform = `scaleX(${pct / 100})`;
      $('playerBar').setAttribute('aria-valuenow', Math.round(pct));
    };

    const loadApi = () => {
      if (apiRequested) return;
      apiRequested = true;
      window.onSpotifyIframeApiReady = (IFrameAPI) => {
        IFrameAPI.createController($('spotifyEmbed'), {
          uri: `spotify:track:${PLAYLIST[current].id}`,
          width: '100%',
          height: 80
        }, (c) => {
          controller = c;
          const frame = document.querySelector('.player-embed iframe');
          if (frame && !frame.title) frame.title = L('Reproductor de Spotify', 'Spotify player');
          c.addListener('ready', () => {
            if (playWhenReady) { playWhenReady = false; c.play(); }
          });
          c.addListener('playback_update', (e) => {
            const d = e.data;
            if (d.playingURI && d.playingURI !== `spotify:track:${PLAYLIST[current].id}`) return;
            isPaused = d.isPaused;
            duration = d.duration;
            position = d.position;
            if (!isPaused && position > 0 && !wasPlaying) {
              window.goatcounter?.count?.({ path: 'musica-' + PLAYLIST[current].title, title: 'Música: ' + PLAYLIST[current].title, event: true });
            }
            if (!isPaused && position > 0) { wasPlaying = true; hasStarted = true; }
            if (wasPlaying && duration && position >= duration - 800) {
              wasPlaying = false;
              select((current + 1) % PLAYLIST.length, true);
              return;
            }
            paintState();
          });
        });
      };
      const sc = document.createElement('script');
      sc.src = 'https://open.spotify.com/embed/iframe-api/v1';
      sc.async = true;
      document.body.appendChild(sc);
    };

    const select = (i, autoplay) => {
      current = (i + PLAYLIST.length) % PLAYLIST.length;
      position = 0; duration = 0; wasPlaying = false;
      paint();
      if (!controller) { playWhenReady = autoplay; loadApi(); return; }
      playWhenReady = autoplay;
      controller.loadUri(`spotify:track:${PLAYLIST[current].id}`);
    };

    $('playerPlay').addEventListener('click', () => {
      if (!controller) { playWhenReady = true; loadApi(); return; }
      controller.togglePlay();
    });
    $('playerPrev').addEventListener('click', () => {
      if (controller && position > 3000) controller.seek(0);
      else select(current - 1, true);
    });
    $('playerNext').addEventListener('click', () => select(current + 1, true));
    quick?.addEventListener('click', () => controller && controller.togglePlay());

    const seekTo = (ratio) => {
      if (!controller || !duration) return;
      controller.seek((Math.min(Math.max(ratio, 0), 1) * duration) / 1000);
    };
    $('playerBar').addEventListener('click', (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      seekTo((e.clientX - r.left) / r.width);
    });
    $('playerBar').addEventListener('keydown', (e) => {
      if (!duration) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); seekTo((position + 5000) / duration); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); seekTo((position - 5000) / duration); }
    });

    document.querySelector('[data-open="musicOverlay"]')?.addEventListener('click', loadApi);
    paint();
  }

  // 11. Compartir
  const shareNative = document.getElementById('shareNative');
  if (shareNative && navigator.share) {
    shareNative.hidden = false;
    shareNative.addEventListener('click', () => {
      navigator.share({ title: 'oldmilo', text: L('Mira la página de oldmilo', 'Check out oldmilo'), url: EN ? 'https://oldmilo.xyz/en/' : 'https://oldmilo.xyz' }).catch(() => { });
    });
  }

  // 12. Hora y estado
  const lt = {
    clock: document.getElementById('ltClock'),
    text: document.getElementById('ltText'),
    dot: document.getElementById('ltDot')
  };
  let presence = null;

  const hourNow = () => {
    try {
      const parts = new Intl.DateTimeFormat('es-ES', { timeZone: CONFIG.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      const get = (t) => (parts.find((p) => p.type === t) || {}).value || '00';
      return { h: +get('hour'), label: `${get('hour')}:${get('minute')}` };
    } catch (e) {
      const d = new Date();
      return { h: d.getHours(), label: d.toTimeString().slice(0, 5) };
    }
  };

  // 12b. Ambiente del fondo segun la hora de Espana
  const paintSky = () => {
    const { h } = hourNow();
    root.dataset.sky = h >= 22 || h < 6 ? 'noche' : h < 9 ? 'amanecer' : h < 18 ? 'dia' : 'tarde';
  };
  paintSky();
  setInterval(paintSky, 60000);

  // 12c. Hora del visitante si no esta en la hora de Espana
  const ltYou = document.getElementById('ltYou');
  const paintYou = (label) => {
    if (!ltYou) return;
    const d = new Date();
    const mine = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    ltYou.hidden = mine === label;
    ltYou.textContent = L(`Para ti son las ${mine}`, `It's ${mine} for you`);
  };

  const paintTime = () => {
    if (!lt.clock) return;
    const { h, label } = hourNow();
    paintYou(label);
    const status = presence ? presence.discord_status : 'offline';
    const game = presence && (presence.activities || []).find((a) => a.type === 0);
    const awake = status === 'online' || status === 'idle' || status === 'dnd';
    const night = h >= 1 && h < 8;
    let text, mood;

    // el juego ya sale en la fila de Discord: aquí solo el momento del día
    if (isBirthday) { text = L('hoy es mi cumpleaños', "it's my birthday"); mood = 'play'; }
    else if (game && night) { text = L('despierto a estas horas', 'still up at this hour'); mood = 'play'; }
    else if (game) { text = h < 13 ? L('empezando el día', 'starting the day') : h < 16 ? L('hora de comer', 'lunch time') : h < 20 ? L('por la tarde', 'afternoon mode') : L('hora de jugar', 'gaming time'); mood = 'play'; }
    else if (status === 'dnd') { text = L('ocupado', 'busy'); mood = 'busy'; }
    else if (night) { text = awake ? L('despierto a estas horas', 'still up at this hour') : L('probablemente durmiendo', 'probably asleep'); mood = awake ? 'online' : 'sleep'; }
    else {
      if (h < 13) text = L('empezando el día', 'starting the day');
      else if (h < 16) text = L('hora de comer', 'lunch time');
      else if (h < 20) text = L('por la tarde', 'afternoon mode');
      else text = L('hora de jugar', 'gaming time');
      mood = status === 'online' ? 'online' : 'day';
    }

    lt.clock.textContent = label;
    // reloj estilo Minecraft: arriba el sol a mediodia y la luna a medianoche
    const dial = document.getElementById('mcDial');
    if (dial) { const [hh, mm] = label.split(':').map(Number); dial.style.transform = `rotate(${-((hh + mm / 60 - 12) / 24) * 360}deg)`; }
    lt.text.textContent = text;
    lt.dot.dataset.mood = mood;
    // 4. de madrugada y desconectado: avatar dormido
    document.querySelectorAll('.avatar-wrap').forEach((w) => w.classList.toggle('is-asleep', mood === 'sleep'));
  };

  paintTime();
  setInterval(paintTime, 15000);
  document.addEventListener('om:presence', (e) => { presence = e.detail; paintTime(); });

  // 13. Anillo de estado
  const ring = document.querySelector('.avatar-wrap');
  if (ring && document.querySelector('[data-lanyard]')) {
    document.addEventListener('om:presence', (e) => {
      const d = e.detail || {};
      const playing = (d.activities || []).some((a) => a.type === 0);
      ring.dataset.ring = playing ? 'play' : d.discord_status || 'offline';
    });
  }

  // 14. Color de la canción
  const songs = { player: null, lanyard: null };
  let songUrl = null;
  const tint = (url) => {
    if (url === songUrl) return;
    songUrl = url;
    if (!url) { root.classList.remove('has-song'); return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (songUrl !== url) return;
      try {
        const c = document.createElement('canvas');
        c.width = c.height = 24;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, 24, 24);
        const px = ctx.getImageData(0, 0, 24, 24).data;
        let r = 0, g = 0, b = 0, w = 0;
        for (let i = 0; i < px.length; i += 4) {
          const max = Math.max(px[i], px[i + 1], px[i + 2]);
          const min = Math.min(px[i], px[i + 1], px[i + 2]);
          const k = (max - min) / 255 + 0.05;
          r += px[i] * k; g += px[i + 1] * k; b += px[i + 2] * k; w += k;
        }
        r /= w; g /= w; b /= w;
        const m = Math.max(r, g, b, 1);
        const lift = Math.min(220 / m, 2.2);
        root.style.setProperty('--song', `rgb(${Math.round(r * lift)}, ${Math.round(g * lift)}, ${Math.round(b * lift)})`);
        root.classList.add('has-song');
      } catch (e) { root.classList.remove('has-song'); }
    };
    img.onerror = () => root.classList.remove('has-song');
    img.src = url;
  };
  document.addEventListener('om:song', (e) => {
    songs[e.detail.from] = e.detail.url;
    tint(songs.player || songs.lanyard);
  });

  // 15. Tarjeta reversible
  let cardFlip = null;
  const flipCard = document.getElementById('tiltCard');
  const flipWrap = flipCard && flipCard.closest('.card-border-wrap');
  const back = document.getElementById('cardBack');
  if (flipWrap && back) {
    let flipping = false;
    const flip = async () => {
      if (flipping) return;
      flipping = true;
      const toBack = !flipCard.classList.contains('is-back');
      if (!reduceMotion && flipWrap.animate) {
        await flipWrap.animate([{ transform: 'perspective(1200px) rotateY(0deg)' }, { transform: 'perspective(1200px) rotateY(90deg)' }], { duration: 230, easing: 'cubic-bezier(0.55, 0, 1, 0.45)' }).finished;
      }
      flipCard.classList.toggle('is-back', toBack);
      back.setAttribute('aria-hidden', !toBack);
      if (!reduceMotion && flipWrap.animate) {
        await flipWrap.animate([{ transform: 'perspective(1200px) rotateY(-90deg)' }, { transform: 'perspective(1200px) rotateY(0deg)' }], { duration: 320, easing: 'cubic-bezier(0, 0.55, 0.45, 1)' }).finished;
      }
      if (toBack) window.goatcounter?.count?.({ path: 'tarjeta-girada', title: 'Tarjeta girada', event: true });
      flipping = false;
    };
    cardFlip = flip;

    const blocked = (t) => t.closest('a, button, img, input, .accent-menu');
    let hold = null;
    let held = false;
    flipCard.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || blocked(e.target)) return;
      hold = setTimeout(() => { hold = null; held = true; navigator.vibrate?.(12); flip(); }, 550);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => flipCard.addEventListener(ev, () => { clearTimeout(hold); hold = null; }));
    flipCard.addEventListener('contextmenu', (e) => { if (!blocked(e.target)) e.preventDefault(); });
    flipCard.addEventListener('mousedown', (e) => { if (e.detail > 1 && !blocked(e.target)) e.preventDefault(); });
    flipCard.addEventListener('dblclick', (e) => { if (!blocked(e.target) && !e.target.closest('.card-back')) flip(); });
    back.addEventListener('click', () => {
      if (held) { held = false; return; }
      if (flipCard.classList.contains('is-back')) flip();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && flipCard.classList.contains('is-back')) flip(); });
  }

  // 15b. Visor de fondos
  const walls = [...document.querySelectorAll('.wall-card[data-wall]')];
  if (walls.length) {
    const v = document.createElement('div');
    v.className = 'viewer';
    v.hidden = true;
    v.setAttribute('role', 'dialog');
    v.setAttribute('aria-modal', 'true');
    v.innerHTML = `
      <button class="viewer-close" type="button" aria-label="${L('Cerrar', 'Close')}">×</button>
      <button class="viewer-nav is-prev" type="button" aria-label="${L('Anterior', 'Previous')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button class="viewer-nav is-next" type="button" aria-label="${L('Siguiente', 'Next')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
      <figure class="viewer-stage"><div class="viewer-shot"><img class="viewer-pc" alt=""><img class="viewer-phone" alt=""></div></figure>
      <div class="viewer-info"><div><h2 class="viewer-name"></h2><p class="viewer-desc"></p></div><div class="viewer-btns wall-btns"></div><span class="viewer-count"></span></div>`;
    document.body.appendChild(v);
    const pc = v.querySelector('.viewer-pc'), ph = v.querySelector('.viewer-phone');
    let cur = 0, lastFocus = null;

    const fill = (i) => {
      const c = walls[i], n = c.dataset.wall;
      pc.src = `/fondos/vistas/${n}-pc.webp`;
      ph.src = `/fondos/vistas/${n}-movil.webp`;
      const hd = new Image(); hd.onload = () => { if (cur === i) pc.src = hd.src; }; hd.src = `/fondos/vistas/${n}-pc-hd.webp`;
      const hp = new Image(); hp.onload = () => { if (cur === i) ph.src = hp.src; }; hp.src = `/fondos/vistas/${n}-movil-hd.webp`;
      pc.alt = c.querySelector('.wall-pc').alt; ph.alt = c.querySelector('.wall-phone').alt;
      v.querySelector('.viewer-name').textContent = c.querySelector('.wall-name').textContent;
      v.querySelector('.viewer-desc').textContent = c.querySelector('.wall-desc').textContent;
      v.querySelector('.viewer-btns').innerHTML = c.querySelector('.wall-btns').innerHTML;
      v.querySelector('.viewer-count').textContent = `${i + 1} / ${walls.length}`;
      v.setAttribute('aria-label', v.querySelector('.viewer-name').textContent);
    };

    const open = (i) => {
      cur = i; lastFocus = document.activeElement; fill(i);
      const from = walls[i].querySelector('.wall-pc').getBoundingClientRect();
      v.hidden = false;
      document.querySelector('main')?.setAttribute('inert', '');
      requestAnimationFrame(() => {
        v.classList.add('is-open');
        const to = pc.getBoundingClientRect();
        if (!reduceMotion && to.width) {
          const sx = from.width / to.width, sy = from.height / to.height;
          const dx = from.left + from.width / 2 - (to.left + to.width / 2), dy = from.top + from.height / 2 - (to.top + to.height / 2);
          pc.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, borderRadius: '18px' }, { transform: 'none', borderRadius: '14px' }],
            { duration: 700, easing: 'cubic-bezier(0.22, 1.2, 0.36, 1)' });
        }
        v.querySelector('.viewer-close').focus();
      });
      window.goatcounter?.count?.({ path: 'ver-fondo-' + walls[i].dataset.wall, title: 'Ver fondo', event: true });
    };

    const close = () => {
      v.classList.remove('is-open');
      document.querySelector('main')?.removeAttribute('inert');
      setTimeout(() => { v.hidden = true; }, reduceMotion ? 0 : 320);
      lastFocus?.focus?.();
    };

    const step = (d) => {
      const next = (cur + d + walls.length) % walls.length;
      if (reduceMotion) { cur = next; fill(next); return; }
      const out = [{ transform: 'none', opacity: 1 }, { transform: `translateX(${-d * 60}px) scale(0.96)`, opacity: 0 }];
      Promise.all([pc, ph].map((el) => el.animate(out, { duration: 200, easing: 'ease-in', fill: 'forwards' }).finished)).then(() => {
        cur = next; fill(next);
        [pc, ph].forEach((el, k) => el.animate([{ transform: `translateX(${d * 60}px) scale(0.96)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
          { duration: 520, delay: k * 60, easing: 'cubic-bezier(0.22, 1.2, 0.36, 1)', fill: 'forwards' }));
      });
    };

    walls.forEach((c, i) => c.querySelector('.wall-preview').addEventListener('click', () => open(i)));
    v.querySelector('.viewer-close').addEventListener('click', close);
    v.querySelector('.is-prev').addEventListener('click', () => step(-1));
    v.querySelector('.is-next').addEventListener('click', () => step(1));
    v.addEventListener('click', (e) => { if (e.target === v) close(); });
    document.addEventListener('keydown', (e) => {
      if (v.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    });
    let tx = null;
    v.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
    v.addEventListener('touchend', (e) => {
      if (tx === null) return;
      const dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    });
  }

  // 16. Visitas
  const visitBox = document.getElementById('visitCount');
  if (visitBox) {
    fetch('https://oldmilo.goatcounter.com/counter/TOTAL.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !d.count) return;
        const total = parseInt(String(d.count).replace(/\D/g, ''), 10) || 0;
        const out = document.getElementById('visitNum');
        const fmtN = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : '.');
        visitBox.hidden = false;
        if (reduceMotion || !total) { out.textContent = fmtN(total); return; }
        const t0 = performance.now();
        const tick = (now) => {
          const p = Math.min((now - t0) / 1400, 1);
          out.textContent = fmtN(Math.round(total * (1 - Math.pow(1 - p, 4))));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      })
      .catch(() => { });
  }

  // 17. Color
  const ACCENTS = [
    { id: 'rojo', name: L('Rojo', 'Red'), rgb: '255, 74, 36' },
    { id: 'azul', name: L('Azul', 'Blue'), rgb: '76, 141, 255' },
    { id: 'verde', name: L('Verde', 'Green'), rgb: '52, 211, 153' },
    { id: 'morado', name: L('Morado', 'Purple'), rgb: '167, 139, 250' },
    { id: 'rosa', name: L('Rosa', 'Pink'), rgb: '255, 92, 154' },
    { id: 'amarillo', name: L('Amarillo', 'Yellow'), rgb: '251, 191, 36' }
  ];
  const accentBtn = document.getElementById('accentBtn');
  const accentMenu = document.getElementById('accentMenu');

  const setAccent = (rgb, save) => {
    root.style.setProperty('--accent', `rgb(${rgb})`);
    root.style.setProperty('--accent-rgb', rgb);
    if (save) { try { localStorage.setItem('om-accent', rgb); } catch (e) { } }
    if (accentMenu) accentMenu.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.rgb === rgb));
  };

  if (accentBtn && accentMenu) {
    let saved = ACCENTS[0].rgb;
    try { saved = localStorage.getItem('om-accent') || saved; } catch (e) { }
    (document.getElementById('accentColors') || accentMenu).innerHTML = ACCENTS.map((a) => `<button type="button" data-rgb="${a.rgb}" data-id="${a.id}" style="--c:${a.rgb}" aria-label="${a.name}" title="${a.name}" aria-pressed="${a.rgb === saved}"></button>`).join('');

    const toggle = (open) => {
      accentMenu.hidden = !open;
      accentBtn.setAttribute('aria-expanded', open);
    };
    accentBtn.addEventListener('click', (e) => { e.stopPropagation(); toggle(accentMenu.hidden); });
    accentMenu.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      setAccent(b.dataset.rgb, true);
      window.goatcounter?.count?.({ path: 'color-' + b.dataset.id, title: 'Color: ' + b.dataset.id, event: true });
    });
    document.addEventListener('click', (e) => { if (!accentMenu.hidden && !e.target.closest('.accent-pick')) toggle(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !accentMenu.hidden) { toggle(false); accentBtn.focus(); } });
  }

  // 18. Confeti
  const confetti = () => {
    const cv = document.createElement('canvas');
    cv.className = 'confetti';
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = innerWidth * dpr;
    cv.height = innerHeight * dpr;
    ctx.scale(dpr, dpr);
    const acc = getComputedStyle(root).getPropertyValue('--accent-rgb').trim() || '255, 74, 36';
    const cols = [`rgb(${acc})`, '#ffffff', '#9ca3af'];
    const bits = Array.from({ length: 140 }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 120,
      y: innerHeight * 0.45,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 14 - 4,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      w: 5 + Math.random() * 5,
      c: cols[Math.floor(Math.random() * cols.length)]
    }));
    const t0 = performance.now();
    const tick = (now) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - 2.2) / 0.8);
      bits.forEach((b) => {
        b.vy += 0.35; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.r += b.vr;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
        ctx.fillStyle = b.c; ctx.fillRect(-b.w / 2, -b.w / 4, b.w, b.w / 2);
        ctx.restore();
      });
      if (t < 3) requestAnimationFrame(tick); else cv.remove();
    };
    requestAnimationFrame(tick);
  };

  if (isBirthday && document.getElementById('tiltCard') && !reduceMotion) {
    let seen = false;
    try { seen = sessionStorage.getItem('om-cumple'); sessionStorage.setItem('om-cumple', '1'); } catch (e) { }
    if (!seen) {
      setTimeout(confetti, root.classList.contains('no-loader') ? 500 : 4200);
    }
  }

  // 19. Idioma
  document.querySelectorAll('[data-lang]').forEach((a) => {
    a.addEventListener('click', () => { try { localStorage.setItem('om-lang', a.dataset.lang); } catch (e) { } });
  });

  const otherLang = () => {
    const alt = document.querySelector(`link[rel="alternate"][hreflang="${EN ? 'es' : 'en'}"]`);
    return alt ? new URL(alt.href).pathname : (EN ? '/' : '/en/');
  };

  // 20. Menú Ctrl+K
  const toast = (msg) => {
    const t = document.createElement('div');
    t.className = 'egg-toast';
    t.setAttribute('role', 'status');
    t.innerHTML = '<img src="/milopack/logo.svg" alt="" width="40" height="40"><span><strong></strong></span>';
    t.querySelector('strong').textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('is-in'));
    setTimeout(() => t.classList.remove('is-in'), 2400);
    setTimeout(() => t.remove(), 3000);
  };

  const copy = async (text, msg) => {
    try { await navigator.clipboard.writeText(text); toast(msg); } catch (e) { prompt('', text); }
  };

  const matrix = () => {
    if (reduceMotion) return toast('Wake up, Neo...');
    const cv = document.createElement('canvas');
    cv.className = 'confetti';
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    cv.width = innerWidth; cv.height = innerHeight;
    const size = 16, cols = Math.ceil(innerWidth / size);
    const drops = Array.from({ length: cols }, () => Math.random() * -40);
    const acc = getComputedStyle(root).getPropertyValue('--accent-rgb').trim() || '255, 74, 36';
    const chars = 'OLDMILO0123456789';
    const t0 = performance.now();
    const tick = (now) => {
      const t = (now - t0) / 1000;
      ctx.fillStyle = 'rgba(8, 9, 12, 0.18)';
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.font = `${size}px ui-monospace, Menlo, Consolas, monospace`;
      drops.forEach((y, i) => {
        ctx.fillStyle = Math.random() < 0.08 ? '#ffffff' : `rgb(${acc})`;
        ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * size, y * size);
        drops[i] = y * size > cv.height && Math.random() > 0.96 ? 0 : y + 1;
      });
      cv.style.opacity = Math.max(0, 1 - Math.max(0, t - 3.2) / 0.8);
      if (t < 4) requestAnimationFrame(tick); else cv.remove();
    };
    requestAnimationFrame(tick);
  };

  const go = (path) => () => navigate(path);
  const ext = (url) => () => { window.open(url, '_blank', 'noopener'); };
  const has = (id) => !!document.getElementById(id);
  const P = (es, en) => (EN ? en : es);

  const ICON = {
    page: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
    link: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    act: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
    dot: '<circle cx="12" cy="12" r="5"/>',
    lang: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'
  };

  const COMMANDS = [
    { g: L('Ir a', 'Go to'), i: 'page', t: L('Inicio', 'Home'), k: 'home inicio principal', run: go(P('/', '/en/')) },
    { g: L('Ir a', 'Go to'), i: 'page', t: L('Sobre mí', 'About me'), k: 'about sobre quien bio camilo', run: go(P('/aboutme/', '/en/aboutme/')) },
    { g: L('Ir a', 'Go to'), i: 'page', t: L('Ahora', 'Now'), k: 'now ahora jugando bucle objetivo', run: go(P('/ahora/', '/en/now/')) },
    { g: L('Ir a', 'Go to'), i: 'page', t: L('Mi setup', 'My setup'), k: 'setup pc specs gpu perifericos teclado raton monitor', run: go(P('/setup/', '/en/setup/')) },
    { g: L('Ir a', 'Go to'), i: 'page', t: L('Fondos de pantalla', 'Wallpapers'), k: 'fondos wallpapers 4k descargar', run: go(P('/fondos/', '/en/wallpapers/')) },
    { g: L('Ir a', 'Go to'), i: 'page', t: 'miloPack', k: 'milopack pack texturas minecraft', run: go(P('/milopack/', '/en/milopack/')) },
    { g: L('Ir a', 'Go to'), i: 'page', t: L('Recursos para creadores', 'Creator resources'), k: 'recursos resources logo creators', run: go(P('/milopack/recursos/', '/en/milopack/resources/')) },
    { g: L('Ir a', 'Go to'), i: 'page', t: L('Historial de cambios', 'Changelog'), k: 'historial changelog cambios novedades', run: go(P('/milopack/historial/', '/en/milopack/changelog/')) },
    { g: L('Acciones', 'Actions'), i: 'act', t: L('Copiar mi email', 'Copy my email'), k: 'email correo contacto contact mail', run: () => copy('contacto@oldmilo.xyz', L('Email copiado', 'Email copied')) },
    { g: L('Acciones', 'Actions'), i: 'act', t: L('Copiar el enlace de esta página', 'Copy link to this page'), k: 'copiar link enlace url', run: () => copy(location.href.split('#')[0], L('Enlace copiado', 'Link copied')) },
    { g: L('Acciones', 'Actions'), i: 'act', t: L('Compartir y QR', 'Share and QR code'), k: 'share compartir qr', when: () => has('shareOverlay'), run: () => openModal(document.getElementById('shareOverlay'), document.querySelector('[data-open="shareOverlay"]')) },
    { g: L('Acciones', 'Actions'), i: 'act', t: L('Abrir mi música', 'Open my music'), k: 'musica music spotify canciones songs player', when: () => has('musicOverlay'), run: () => openModal(document.getElementById('musicOverlay'), document.getElementById('musicBtn')) },
    { g: L('Acciones', 'Actions'), i: 'act', t: L('Girar la tarjeta', 'Flip the card'), k: 'girar flip tarjeta card qr', when: () => !!cardFlip, run: () => cardFlip() },
    { g: L('Acciones', 'Actions'), i: 'lang', t: L('Ver en inglés', 'Ver en español'), k: 'english ingles español spanish idioma language', run: () => { try { localStorage.setItem('om-lang', EN ? 'es' : 'en'); } catch (e) { } navigate(otherLang()); } },
    ...ACCENTS.map((a) => ({ g: 'Color', i: 'dot', c: a.rgb, t: `Color: ${a.name}`, k: 'color colour tema theme ' + a.id + ' ' + a.name.toLowerCase(), run: () => setAccent(a.rgb, true) })),
    { g: L('Redes', 'Socials'), i: 'link', t: 'YouTube', k: 'youtube videos', run: ext('https://www.youtube.com/@oldmiilo') },
    { g: L('Redes', 'Socials'), i: 'link', t: 'Twitch', k: 'twitch directo stream live', run: ext('https://twitch.tv/plaiices') },
    { g: L('Redes', 'Socials'), i: 'link', t: 'TikTok', k: 'tiktok', run: ext('https://www.tiktok.com/@' + CONFIG.tiktok) },
    { g: L('Redes', 'Socials'), i: 'link', t: 'Instagram', k: 'instagram ig', run: ext('https://www.instagram.com/camilo.magiic/') },
    { g: L('Redes', 'Socials'), i: 'link', t: 'Discord', k: 'discord', run: ext('https://discord.com/users/' + CONFIG.discordId) },
    { g: L('Redes', 'Socials'), i: 'link', t: 'Spotify', k: 'spotify', run: ext(CONFIG.spotifyProfile) }
  ];

  const SECRETS = {
    milo: () => egg(),
    sudo: () => toast(L('Buen intento 😏', 'Nice try 😏')),
    matrix: () => matrix(),
    fiesta: () => (reduceMotion ? toast('🎉') : confetti()),
    party: () => (reduceMotion ? toast('🎉') : confetti()),
    hola: () => toast(L('¡Hola! Gracias por pasarte 👋', 'Hey! Thanks for stopping by 👋')),
    hello: () => toast(L('¡Hola! Gracias por pasarte 👋', 'Hey! Thanks for stopping by 👋')),
    gg: () => toast('GG WP 🏆')
  };

  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

  const cmdk = document.createElement('div');
  cmdk.className = 'cmdk';
  cmdk.hidden = true;
  cmdk.innerHTML = `
    <div class="cmdk-panel" role="dialog" aria-modal="true" aria-label="${L('Menú de comandos', 'Command menu')}">
      <div class="cmdk-head">
        <span class="cmdk-prompt" aria-hidden="true">&gt;</span>
        <input class="cmdk-input" type="text" role="combobox" aria-label="${L('Buscar', 'Search')}" aria-expanded="true" aria-controls="cmdkList" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="${L('Busca una página o acción', 'Search for a page or action')}">
        <kbd class="cmdk-esc">esc</kbd>
      </div>
      <ul class="cmdk-list" id="cmdkList" role="listbox"></ul>
      <div class="cmdk-foot">
        <span class="cmdk-keys"><kbd>↑</kbd><kbd>↓</kbd> ${L('moverse', 'navigate')} <kbd>↵</kbd> ${L('abrir', 'open')}</span>
        <span>${L('Hay comandos secretos 👀', 'There are secret commands 👀')}</span>
      </div>
    </div>`;
  document.body.appendChild(cmdk);

  const input = cmdk.querySelector('.cmdk-input');
  const list = cmdk.querySelector('.cmdk-list');
  let shown = [];
  let sel = 0;
  let lastFocus = null;

  const paint = () => {
    const q = norm(input.value);
    const pool = COMMANDS.filter((c) => !c.when || c.when());
    shown = !q ? pool : pool
      .map((c) => {
        const hay = norm(c.t + ' ' + c.k + ' ' + c.g);
        const title = norm(c.t);
        let score = title.startsWith(q) ? 3 : title.includes(q) ? 2 : hay.includes(q) ? 1 : 0;
        if (!score) {
          let i = 0;
          for (const ch of hay) if (ch === q[i]) i++;
          if (i === q.length) score = 0.5;
        }
        return { c, score };
      })
      .filter((x) => x.score)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.c);

    const secret = SECRETS[q] ? [{ g: '???', i: 'act', t: L(`Ejecutar "${q}"`, `Run "${q}"`), secret: true, run: SECRETS[q] }] : [];
    shown = secret.concat(shown);
    sel = Math.min(sel, Math.max(shown.length - 1, 0));

    let html = '';
    let group = '';
    shown.forEach((c, i) => {
      if (c.g !== group) { group = c.g; html += `<li class="cmdk-group" role="presentation">${group}</li>`; }
      const icon = c.i === 'dot'
        ? `<span class="cmdk-dot" style="--c:${c.c}"></span>`
        : `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[c.i]}</svg>`;
      html += `<li class="cmdk-item${c.secret ? ' is-secret' : ''}" role="option" id="cmdk-${i}" data-i="${i}" aria-selected="${i === sel}">${icon}<span></span>${c.i === 'link' ? '<em>↗</em>' : ''}</li>`;
    });
    if (!shown.length) html = `<li class="cmdk-empty" role="presentation">${L('Nada por aquí. Prueba otra cosa', 'Nothing here. Try something else')}</li>`;
    list.innerHTML = html;
    list.querySelectorAll('.cmdk-item').forEach((li) => { li.querySelector('span').textContent = shown[+li.dataset.i].t; });
    input.setAttribute('aria-activedescendant', shown.length ? 'cmdk-' + sel : '');
    list.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: 'nearest' });
  };

  const openCmdk = () => {
    if (!cmdk.hidden) return;
    lastFocus = document.activeElement;
    input.value = '';
    sel = 0;
    paint();
    cmdk.hidden = false;
    input.focus();
    requestAnimationFrame(() => cmdk.classList.add('is-open'));
    document.querySelector('main')?.setAttribute('inert', '');
    window.goatcounter?.count?.({ path: 'menu-comandos', title: 'Menú de comandos', event: true });
  };

  const closeCmdk = () => {
    if (cmdk.hidden) return;
    cmdk.classList.remove('is-open');
    document.querySelector('main')?.removeAttribute('inert');
    setTimeout(() => { cmdk.hidden = true; }, 160);
    lastFocus?.focus?.();
  };

  const runSel = () => {
    const c = shown[sel];
    if (!c) return;
    closeCmdk();
    setTimeout(c.run, 120);
    if (c.secret) window.goatcounter?.count?.({ path: 'secreto-' + norm(input.value), title: 'Comando secreto', event: true });
  };

  input.addEventListener('input', () => { sel = 0; paint(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) { e.preventDefault(); sel = (sel + 1) % Math.max(shown.length, 1); paint(); }
    else if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(shown.length, 1); paint(); }
    else if (e.key === 'Enter') { e.preventDefault(); runSel(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeCmdk(); }
  });
  list.addEventListener('pointermove', (e) => {
    const li = e.target.closest('.cmdk-item');
    if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; list.querySelectorAll('.cmdk-item').forEach((x) => x.setAttribute('aria-selected', +x.dataset.i === sel)); }
  });
  list.addEventListener('click', (e) => {
    const li = e.target.closest('.cmdk-item');
    if (li) { sel = +li.dataset.i; runSel(); }
  });
  cmdk.addEventListener('click', (e) => { if (e.target === cmdk) closeCmdk(); });
  cmdk.querySelector('.cmdk-esc').addEventListener('click', closeCmdk);

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      cmdk.hidden ? openCmdk() : closeCmdk();
    } else if (e.key === '/' && cmdk.hidden && !openOverlay && !e.target.closest('input, textarea, [contenteditable]')) {
      e.preventDefault();
      openCmdk();
    }
  });
  document.querySelectorAll('[data-cmdk]').forEach((b) => b.addEventListener('click', openCmdk));

  // 22. miloPack: elegir color del pack
  const packShow = document.getElementById('packShow');
  if (packShow) {
    const items = document.getElementById('packItems');
    const dl = document.getElementById('packDl');
    const choose = (b, fromSite) => {
      if (b.getAttribute('aria-checked') === 'true') return;
      const id = b.dataset.pack, name = b.dataset.name;
      packShow.querySelectorAll('[data-pack]').forEach((x) => x.setAttribute('aria-checked', x === b));
      packShow.style.setProperty('--pk', b.dataset.rgb);
      items.classList.add('is-swap');
      setTimeout(() => {
        items.src = `/milopack/vista/${id}.png`;
        items.onload = () => items.classList.remove('is-swap');
      }, 180);
      document.getElementById('packName').textContent = `miloPack ${name}`;
      document.getElementById('packDlText').textContent = L(`Descargar miloPack ${name}`, `Download miloPack ${name}`);
      document.getElementById('packSize').textContent = b.dataset.size;
      dl.href = `/milopack/descargas/miloPack-${id}-32x.zip`;
      dl.setAttribute('download', `miloPack ${name} [32x].zip`);
      dl.dataset.goatcounterClick = `descarga-milopack-${id}`;
      document.dispatchEvent(new CustomEvent('om:pack', { detail: { id, rgb: b.dataset.rgb } }));
      // el color del pack tambien cambia el color de toda la web
      const acc = ACCENTS.find((x) => x.id === id);
      if (acc && !fromSite) setAccent(acc.rgb, true);
    };
    packShow.querySelectorAll('[data-pack]').forEach((b) => b.addEventListener('click', () => choose(b)));
    // al entrar, el pack sale del color que tenga la web
    let savedAcc = null;
    try { savedAcc = localStorage.getItem('om-accent'); } catch (e) { }
    const accNow = ACCENTS.find((x) => x.rgb === savedAcc);
    const startBtn = accNow && packShow.querySelector(`[data-pack="${accNow.id}"]`);
    if (startBtn) choose(startBtn, true);
  }

  // 23. miloPack: probador (inventario con las texturas del pack)
  const inv = document.getElementById('probInv');
  if (inv) {
    const IT = [
      [L('Espada de diamante', 'Diamond Sword'), L('Filo II', 'Sharpness II')],
      [L('Caña de pescar', 'Fishing Rod')],
      [L('Arco', 'Bow'), L('Poder II', 'Power II')],
      [L('Manzana dorada', 'Golden Apple')],
      [L('Perla de Ender', 'Ender Pearl')],
      [L('Poción arrojadiza de curación', 'Splash Potion of Healing'), L('Curación instantánea II', 'Instant Health II')],
      [L('Poción arrojadiza de rapidez', 'Splash Potion of Swiftness'), L('Velocidad II (1:30)', 'Speed II (1:30)')],
      [L('Filete', 'Steak')],
      [L('Cubo de agua', 'Water Bucket')],
      [L('Cubo de lava', 'Lava Bucket')],
      [L('Flecha', 'Arrow')],
      [L('Pico de diamante', 'Diamond Pickaxe'), L('Eficiencia III', 'Efficiency III')],
      [L('Hacha de diamante', 'Diamond Axe')],
      [L('Mechero', 'Flint and Steel')],
      [L('Casco de diamante', 'Diamond Helmet'), L('Protección II', 'Protection II')],
      [L('Peto de diamante', 'Diamond Chestplate'), L('Protección II', 'Protection II')],
      [L('Grebas de diamante', 'Diamond Leggings'), L('Protección II', 'Protection II')],
      [L('Botas de diamante', 'Diamond Boots'), L('Protección II', 'Protection II')],
      [L('Tablones de roble', 'Oak Planks')],
      [L('Roca', 'Cobblestone')]
    ];
    // [objeto, cantidad]
    const ARMOR = [[14], [15], [16], [17]];
    const HOT = [[0], [1], [2], [3, 8], [4, 16], [5], [5], [7, 64], [18, 64]];
    const MAIN = [
      [10, 64], [6], [6], [5], [5], [4, 16], [3, 8], [8], [9],
      [11], [12], [13], [19, 64], [18, 64], null, null, null, null,
      null, null, null, null, null, null, null, null, null
    ];

    const mkItem = (d) => {
      const it = document.createElement('div');
      it.className = 'mc-item';
      it.style.setProperty('--i', d[0]);
      it.dataset.i = d[0];
      if (IT[d[0]][1]) it.dataset.ench = '';
      if (d[1] > 1) { const c = document.createElement('span'); c.className = 'mc-count'; c.textContent = d[1]; it.appendChild(c); }
      return it;
    };
    const mkSlot = (d, extra) => {
      const sl = document.createElement('div');
      sl.className = 'mc-slot';
      Object.assign(sl.dataset, extra || {});
      if (d) sl.appendChild(mkItem(d));
      return sl;
    };
    const row = (cls) => { const r = document.createElement('div'); r.className = 'prob-row ' + cls; inv.appendChild(r); return r; };

    const ar = row('is-armor');
    ARMOR.forEach((d, k) => {
      const sl = mkSlot(d, { accept: 14 + k, empty: '' });
      sl.style.setProperty('--e', 20 + k);
      ar.appendChild(sl);
    });
    const tag = document.createElement('div');
    tag.className = 'prob-tag';
    tag.innerHTML = '<img src="/milopack/logo.svg" alt="" width="18" height="18"><span>oldmilo</span>';
    ar.appendChild(tag);
    const main = row('is-main');
    MAIN.forEach((d) => main.appendChild(mkSlot(d)));
    const held = document.createElement('div');
    held.className = 'prob-held';
    inv.appendChild(held);
    const hot = row('is-hotbar');
    HOT.forEach((d) => hot.appendChild(mkSlot(d)));

    // casilla elegida de la barra
    let sel = 0, heldT = null;
    const select = (n) => {
      sel = n;
      hot.querySelectorAll('.mc-slot').forEach((x, k) => x.classList.toggle('is-sel', k === n));
      const it = hot.children[n].querySelector('.mc-item');
      held.textContent = it ? IT[+it.dataset.i][0] : '';
      held.classList.toggle('is-on', !!it);
      clearTimeout(heldT);
      heldT = setTimeout(() => held.classList.remove('is-on'), 1800);
    };
    select(0);
    held.classList.remove('is-on');
    let invOnScreen = false;
    new IntersectionObserver((e) => { invOnScreen = e[0].isIntersecting; }).observe(inv);
    document.addEventListener('keydown', (e) => {
      if (!invOnScreen || e.target.closest('input, textarea') || e.ctrlKey || e.metaKey) return;
      if (e.key >= '1' && e.key <= '9') select(+e.key - 1);
    });

    // tooltip estilo Minecraft
    const tip = document.createElement('div');
    tip.className = 'mc-tip';
    document.body.appendChild(tip);
    const showTip = (it, x, y) => {
      const d = IT[+it.dataset.i];
      tip.innerHTML = `${d[0]}${d[1] ? `<small class="is-ench">${d[1]}</small>` : ''}`;
      tip.style.left = Math.min(x + 14, innerWidth - tip.offsetWidth - 8) + 'px';
      tip.style.top = Math.max(8, y - 36) + 'px';
      tip.classList.add('is-on');
    };
    const hideTip = () => tip.classList.remove('is-on');
    inv.addEventListener('pointermove', (e) => {
      if (drag || e.pointerType !== 'mouse') return;
      const it = e.target.closest('.mc-item');
      it ? showTip(it, e.clientX, e.clientY) : hideTip();
    });
    inv.addEventListener('pointerleave', hideTip);

    // arrastrar y soltar
    let drag = null;
    const slotAt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest('.mc-slot'); };
    const fits = (sl, it) => !sl.dataset.accept || (it && +sl.dataset.accept === +it.dataset.i);
    inv.addEventListener('pointerdown', (e) => {
      const it = e.target.closest('.mc-item');
      if (!it || e.button > 0) return;
      e.preventDefault();
      drag = { it, from: it.parentElement, x: e.clientX, y: e.clientY, moved: false, ghost: null, over: null, id: e.pointerId };
      it.setPointerCapture(e.pointerId);
    });
    inv.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      if (!drag.moved) {
        drag.moved = true; hideTip();
        const g = document.createElement('div');
        g.className = 'mc-ghost';
        g.style.setProperty('--atlas', getComputedStyle(inv).getPropertyValue('--atlas'));
        g.style.setProperty('--i', drag.it.dataset.i);
        if ('ench' in drag.it.dataset) g.dataset.ench = '';
        g.innerHTML = '<div class="mc-ghost-ic"></div>';
        const c = drag.it.querySelector('.mc-count');
        if (c) g.appendChild(c.cloneNode(true));
        document.body.appendChild(g);
        drag.ghost = g;
        drag.it.classList.add('is-lifted');
      }
      drag.ghost.style.left = e.clientX + 'px';
      drag.ghost.style.top = e.clientY + 'px';
      const sl = slotAt(e.clientX, e.clientY);
      if (drag.over && drag.over !== sl) drag.over.classList.remove('is-target');
      drag.over = sl && inv.contains(sl) && fits(sl, drag.it) ? sl : null;
      if (drag.over) drag.over.classList.add('is-target');
    });
    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { it, from, moved, ghost, over } = drag;
      drag = null;
      if (ghost) ghost.remove();
      it.classList.remove('is-lifted');
      if (over) over.classList.remove('is-target');
      if (!moved) {
        const k = [...hot.children].indexOf(from);
        if (k >= 0) select(k);
        if (e.pointerType !== 'mouse') { const r = it.getBoundingClientRect(); showTip(it, r.left, r.top); setTimeout(hideTip, 1400); }
        return;
      }
      if (!over || over === from) return;
      const other = over.querySelector('.mc-item');
      if (other && !fits(from, other)) return;
      over.appendChild(it);
      if (other) from.appendChild(other);
      if (hot.contains(over) || hot.contains(from)) select(sel);
    };
    inv.addEventListener('pointerup', endDrag);
    inv.addEventListener('pointercancel', endDrag);

    // cambiar de color con los botones del pack
    document.addEventListener('om:pack', (e) => {
      inv.style.setProperty('--atlas', `url('/milopack/probador/${e.detail.id}.png')`);
      inv.style.setProperty('--pk', e.detail.rgb);
      inv.closest('.probador').style.setProperty('--pk', e.detail.rgb);
    });
    const cur = document.querySelector('#packShow [data-pack][aria-checked="true"]');
    if (cur && cur.dataset.pack !== 'rojo') {
      inv.style.setProperty('--atlas', `url('/milopack/probador/${cur.dataset.pack}.png')`);
      inv.style.setProperty('--pk', cur.dataset.rgb);
      inv.closest('.probador').style.setProperty('--pk', cur.dataset.rgb);
    }
  }

  // 24. Contador del gym (dias desde el 4 de marzo de 2026)
  document.querySelectorAll('[data-gym]').forEach((el) => {
    const d = Math.max(1, Math.floor((Date.now() - new Date(2026, 2, 4)) / 86400000));
    el.textContent = d === 1 ? L('1 día', '1 day') : L(`${d.toLocaleString('es-ES')} días`, `${d.toLocaleString('en-GB')} days`);
  });

  // 25. Personaje de Minecraft en 3D (solo CSS, sin librerias)
  // la skin se carga en directo por el nick; si falla, sale la provisional
  const loadSkin = (url, fallback) => new Promise((res) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      let slim = false;
      try {
        const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
        const x = c.getContext('2d'); x.drawImage(img, 0, 0);
        slim = img.naturalHeight === 64 && x.getImageData(54, 20, 1, 1).data[3] === 0;
      } catch (e) { }
      res({ url, h: img.naturalHeight === 32 ? 32 : 64, slim });
    };
    img.onerror = () => (url === fallback ? res({ url, h: 64, slim: false }) : loadSkin(fallback, fallback).then(res));
    img.src = url;
  });
  document.querySelectorAll('[data-mc3d]').forEach(async (wrap) => {
    const U = +wrap.dataset.unit || 8;
    const sk = await loadSkin(wrap.dataset.skin, wrap.dataset.fallback || wrap.dataset.skin);
    const skin = sk.url, cape = gifts.cape ? `/sobre/capas/${gifts.cape}.gif` : wrap.dataset.cape, TH = sk.h, AW = sk.slim ? 3 : 4;
    const px = (n) => `${n * U}px`;
    // caja con sus 6 caras recortadas de la textura (u, v = esquina de la plantilla)
    const box = (w, h, d, u, v, tex, tw, th) => {
      const b = document.createElement('div');
      b.className = 'mc3d-box';
      const faces = [
        ['front', w, h, u + d, v + d, `translateZ(${px(d / 2)})`],
        ['back', w, h, u + 2 * d + w, v + d, `rotateY(180deg) translateZ(${px(d / 2)})`],
        ['right', d, h, u, v + d, `rotateY(-90deg) translateZ(${px(w / 2)})`],
        ['left', d, h, u + d + w, v + d, `rotateY(90deg) translateZ(${px(w / 2)})`],
        ['top', w, d, u + d, v, `rotateX(90deg) translateZ(${px(h / 2)})`],
        ['bottom', w, d, u + d + w, v, `rotateX(-90deg) translateZ(${px(h / 2)})`]
      ];
      faces.forEach(([n, fw, fh, fu, fv, tr]) => {
        const f = document.createElement('i');
        f.className = 'mc3d-f is-' + n;
        f.style.cssText = `width:${px(fw)};height:${px(fh)};margin:${px(-fh / 2)} 0 0 ${px(-fw / 2)};transform:${tr};background-image:url('${tex}');background-size:${px(tw)} ${px(th)};background-position:${px(-fu)} ${px(-fv)}`;
        b.appendChild(f);
      });
      return b;
    };
    // pieza: se coloca en (x, y, z) y gira desde su punto de giro
    const part = (cls, x, y, z, pivotY, inner) => {
      const p = document.createElement('div');
      p.className = 'mc3d-part ' + cls;
      p.style.transform = `translate3d(${px(x)}, ${px(y)}, ${px(z)})`;
      const r = document.createElement('div');
      r.className = 'mc3d-rot';
      r.style.transformOrigin = `0 ${px(pivotY)} 0`;
      r.appendChild(inner); p.appendChild(r);
      return p;
    };
    const stage = document.createElement('div');
    stage.className = 'mc3d-stage';
    const rig = document.createElement('div');
    rig.className = 'mc3d-rig';
    stage.appendChild(rig);
    const add = (cls, x, y, z, pivot, el) => rig.appendChild(part(cls, x, y, z, pivot, el));
    // medidas en pixeles de skin; el centro del cuerpo es (0, 0, 0)
    const head = box(8, 8, 8, 0, 0, skin, 64, TH);
    const hat = box(8, 8, 8, 32, 0, skin, 64, TH);
    hat.classList.add('is-layer');
    hat.style.transform = 'scale3d(1.125, 1.125, 1.125)';
    const headWrap = document.createElement('div'); headWrap.className = 'mc3d-box'; headWrap.append(head, hat);
    add('is-head', 0, -10, 0, 4, headWrap);
    add('is-body', 0, 0, 0, 0, box(8, 12, 4, 16, 16, skin, 64, TH));
    // gorro de Navidad en el personaje
    if (root.classList.contains('is-xmas')) {
      const solid = (w, h, d, col) => {
        const bx = document.createElement('div');
        bx.className = 'mc3d-box';
        [['front', w, h, `translateZ(${px(d / 2)})`], ['back', w, h, `rotateY(180deg) translateZ(${px(d / 2)})`],
         ['right', d, h, `rotateY(-90deg) translateZ(${px(w / 2)})`], ['left', d, h, `rotateY(90deg) translateZ(${px(w / 2)})`],
         ['top', w, d, `rotateX(90deg) translateZ(${px(h / 2)})`], ['bottom', w, d, `rotateX(-90deg) translateZ(${px(h / 2)})`]]
          .forEach(([n, fw, fh, tr]) => {
            const f = document.createElement('i');
            f.className = 'mc3d-f is-' + n;
            f.style.cssText = `width:${px(fw)};height:${px(fh)};margin:${px(-fh / 2)} 0 0 ${px(-fw / 2)};transform:${tr};background:${col}`;
            bx.appendChild(f);
          });
        return bx;
      };
      // el gorro va dentro de la cabeza para girar con ella
      const onHead = (x, y, z, el) => { const p = document.createElement('div'); p.className = 'mc3d-part'; p.style.transform = `translate3d(${px(x)}, ${px(y + 10)}, ${px(z)})`; p.appendChild(el); headWrap.appendChild(p); };
      const H1 = gifts.gold ? '#e8b923' : '#d6262b', H2 = gifts.gold ? '#d4a017' : '#c81e24', H3 = gifts.gold ? '#b8860b' : '#b91c1c';
      onHead(0, -14.6, 0, solid(9, 1.6, 9, '#f2f2f2'));
      onHead(0.3, -16.8, -0.3, solid(7, 3, 7, H1));
      onHead(1, -19.3, -0.8, solid(5, 2, 5, H2));
      onHead(2, -20.8, -1.2, solid(3, 1.4, 3, H3));
      onHead(3, -21.8, -1.4, solid(2, 2, 2, '#f5f5f5'));
      if (gifts.scarf) {
        add('is-scarf', 0, -5.6, 0, 0, solid(9, 1.6, 5, '#c81e24'));
        add('is-scarf', 2.2, -2.4, 2.8, 0, solid(2, 5, 1, '#f2f2f2'));
      }
    }
    // skins antiguas (64x32) no tienen brazo ni pierna izquierdos: se repiten los derechos
    const old = TH === 32;
    add('is-arm-r', -4 - AW / 2, 0, 0, -6, box(AW, 12, 4, 40, 16, skin, 64, TH));
    add('is-arm-l', 4 + AW / 2, 0, 0, -6, box(AW, 12, 4, old ? 40 : 32, old ? 16 : 48, skin, 64, TH));
    add('is-leg-r', -2, 12, 0, -6, box(4, 12, 4, 0, 16, skin, 64, TH));
    add('is-leg-l', 2, 12, 0, -6, box(4, 12, 4, old ? 0 : 16, old ? 16 : 48, skin, 64, TH));
    if (cape) {
      const c = box(10, 16, 1, 0, 0, cape, 64, 32);
      c.style.transform = 'rotateY(180deg)';
      const cw = document.createElement('div'); cw.className = 'mc3d-box'; cw.appendChild(c);
      add('is-cape', 0, 2, -2.6, -8, cw);
    }
    // nombre flotando encima de la cabeza, como en el juego
    if (wrap.dataset.nick) {
      const tag = document.createElement('div');
      tag.className = 'mc3d-tag';
      tag.textContent = wrap.dataset.nick;
      stage.appendChild(tag);
    }
    wrap.insertBefore(stage, wrap.querySelector('.mc3d-info'));

    // girar arrastrando (raton o dedo)
    let ry = -28, rx = -8, auto = true, last = null, idle;
    const paint = () => { rig.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; };
    paint();
    stage.addEventListener('pointerdown', (e) => { last = [e.clientX, e.clientY]; auto = false; stage.setPointerCapture(e.pointerId); stage.classList.add('is-grab'); clearTimeout(idle); });
    stage.addEventListener('pointermove', (e) => {
      if (!last) return;
      ry += (e.clientX - last[0]) * 0.6; rx = Math.max(-35, Math.min(25, rx - (e.clientY - last[1]) * 0.4));
      last = [e.clientX, e.clientY]; paint();
    });
    const up = () => { last = null; stage.classList.remove('is-grab'); idle = setTimeout(() => { auto = true; }, 2500); };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    // gira solo muy despacio cuando nadie lo toca, y solo si se ve
    let on = false, raf, t0 = 0;
    // la cabeza mira hacia el cursor (o el dedo)
    const headRot = rig.querySelector('.is-head .mc3d-rot');
    let lookX = 0, lookY = 0, hx = 0, hy = 0;
    const look = (e) => {
      const r = stage.getBoundingClientRect();
      lookX = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
      lookY = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.3)) / (innerHeight / 2)));
    };
    document.addEventListener('pointermove', look, { passive: true });
    document.addEventListener('pointerdown', look, { passive: true });
    const aimHead = () => {
      // giro de la cabeza respecto al cuerpo: compensa hacia donde mira el cuerpo
      let yaw = lookX * 55 - ry;
      yaw = ((yaw + 540) % 360) - 180;
      yaw = Math.max(-70, Math.min(70, yaw));
      const pitch = Math.max(-25, Math.min(25, -lookY * 30 - rx * 0.6));
      hx += (yaw - hx) * 0.12; hy += (pitch - hy) * 0.12;
      if (headRot) headRot.style.transform = `rotateY(${hx.toFixed(2)}deg) rotateX(${hy.toFixed(2)}deg)`;
    };
    const spin = (t) => { if (auto && !reduceMotion) { ry += Math.min(50, t - (t0 || t)) * 0.012; paint(); } aimHead(); t0 = t; raf = on && requestAnimationFrame(spin); };
    new IntersectionObserver((e) => {
      on = e[0].isIntersecting; wrap.classList.toggle('is-on', on);
      if (on) { t0 = 0; raf = requestAnimationFrame(spin); }
    }).observe(wrap);
  });

  // 26. Calendario de Adviento (1 dic - 6 ene)
  const adBtn = document.getElementById('adventBtn');
  if (adBtn && isXmas) {
    const C = (id, es, en) => ({ t: 'cape', id, n: L(`Capa ${es}`, `${en} cape`), d: L('Para tu personaje de Sobre mí.', 'For the character on the About page.') });
    const K = (rgb, es, en) => ({ t: 'color', rgb, n: L(`Color ${es}`, `${en} colour`), d: L('Un color secreto para toda la web.', 'A secret colour for the whole site.') });
    const G = [
      C('respira', 'Respira', 'Breathe'), K('34, 160, 94', 'Pino', 'Pine'),
      { t: 'snow', v: 'mas', n: L('Más nieve', 'More snow'), d: L('Que nieve el doble en toda la web.', 'Twice as much snow on the whole site.') },
      C('orbita', 'Órbita', 'Orbit'),
      { t: 'gold', n: L('Gorro dorado', 'Golden hat'), d: L('Tu personaje con el gorro de Navidad en dorado.', 'Your character with a golden Christmas hat.') },
      K('125, 211, 252', 'Hielo', 'Ice'),
      { t: 'copo', n: L('Cursor de copo', 'Snowflake cursor'), d: L('El cursor se convierte en un copo de nieve (en ordenador).', 'Your cursor turns into a snowflake (on desktop).') },
      C('polvo', 'Polvo', 'Dust'),
      { t: 'confeti', n: L('Confeti secreto', 'Secret confetti'), d: L('Toca mi foto en la portada y suelta confeti.', 'Tap my photo on the home page to pop confetti.') },
      K('234, 179, 8', 'Oro', 'Gold'),
      { t: 'aurora', n: L('Aurora boreal', 'Northern lights'), d: L('Una aurora suave en el fondo de la web.', 'Soft northern lights in the site background.') },
      C('glitch', 'Glitch', 'Glitch'),
      { t: 'scarf', n: L('Bufanda', 'Scarf'), d: L('Una bufanda roja para tu personaje.', 'A red scarf for your character.') },
      K('226, 232, 240', 'Nieve', 'Snow'),
      { t: 'wall', file: 'navidad-1', n: L('Fondo Navidad roja', 'Red Christmas wallpaper'), d: L('Un fondo de pantalla 4K que solo está aquí.', 'A 4K wallpaper you can only get here.') },
      C('trazo', 'Trazo', 'Stroke'),
      { t: 'snow', v: 'm', n: L('Copos con mi M', 'M snowflakes'), d: L('La nieve cae con la forma de mi M.', 'The snow falls in the shape of my M.') },
      K('200, 16, 46', 'Rojo Navidad', 'Christmas red'),
      { t: 'snow', v: 'oro', n: L('Nieve dorada', 'Golden snow'), d: L('Que la nieve caiga dorada.', 'Make the snow fall golden.') },
      K('110, 231, 183', 'Menta', 'Mint'),
      { t: 'wall', file: 'navidad-2', n: L('Fondo Navidad verde', 'Green Christmas wallpaper'), d: L('Otro fondo 4K exclusivo, en verde.', 'Another exclusive 4K wallpaper, in green.') },
      K('147, 51, 234', 'Uva', 'Grape'),
      K('99, 102, 241', 'Medianoche', 'Midnight'),
      { t: 'cape', id: 'navidad', n: L('Capa de Navidad', 'Christmas cape'), d: L('La capa más especial: roja, con mi M y nieve cayendo.', 'The most special one: red, with my M and falling snow.') }
    ];
    const ic = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
    const SNOW = ic('<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>');
    const ICON = {
      cape: ic('<path d="M8 4h8l3 16-7-3-7 3z"/><path d="M8 4c0 2 1.8 3.5 4 3.5S16 6 16 4"/>'),
      color: ic('<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2s-1-1.5-1-2.6S14 15 15.5 15H18a3 3 0 0 0 3-3c0-5-4-9-9-9z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>'),
      snow: SNOW, copo: SNOW,
      gold: ic('<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>'),
      confeti: ic('<path d="M4 20l5-14 9 9z"/><path d="M14 4l1-1M18 8h2M17 4l-1 2M20 11l1 1"/>'),
      aurora: ic('<path d="M3 16c3-6 5-9 9-9s6 3 9 9"/><path d="M6 19c2-4 3.6-6 6-6s4 2 6 6"/>'),
      scarf: ic('<path d="M5 6h14v4H5z"/><path d="M13 10v10l3-2V10"/>'),
      wall: ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>')
    };
    const GIFT = ic('<rect x="3.5" y="9" width="17" height="11.5" rx="1.8"/><path d="M2.5 9h19M12 9v11.5"/><path d="M12 9c-1.5-3.5-5.5-4.5-6-2.2C5.6 8.6 9 9 12 9zm0 0c1.5-3.5 5.5-4.5 6-2.2.4 1.8-3 2.2-6 2.2z"/>');
    const LOCK = ic('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
    let opened = [];
    try { opened = JSON.parse(localStorage.getItem('om-advent') || '[]'); } catch (e) { }
    const saveOpened = () => { try { localStorage.setItem('om-advent', JSON.stringify(opened)); } catch (e) { } };
    const maxDay = now.m === 12 ? Math.min(24, now.d) : 24;
    const grid = document.getElementById('adventGrid'), box = document.getElementById('adventGift');
    adBtn.hidden = false;
    const dot = document.getElementById('adventDot');
    const refreshDot = () => { dot.hidden = opened.includes(maxDay); };
    refreshDot();

    const isOn = (g) => (g.t === 'cape' ? gifts.cape === g.id : g.t === 'color' ? (localStorage.getItem('om-accent') || '') === g.rgb
      : g.t === 'snow' ? gifts.snow === g.v : !!gifts[g.t]);
    const use = (g) => {
      if (g.t === 'color') { setAccent(isOn(g) ? ACCENTS[0].rgb : g.rgb, true); return; }
      if (g.t === 'cape') gifts.cape = isOn(g) ? '' : g.id;
      else if (g.t === 'snow') gifts.snow = isOn(g) ? '' : g.v;
      else gifts[g.t] = !gifts[g.t];
      saveGifts();
      if (g.t === 'aurora') root.classList.toggle('fx-aurora', !!gifts.aurora);
      if (g.t === 'copo') root.classList.toggle('fx-copo', !!gifts.copo);
    };
    const showGift = (i) => {
      const g = G[i];
      box.hidden = false;
      let action;
      if (g.t === 'wall') action = `<a class="advent-use" href="/fondos/${g.file}.png" download="oldmilo-${g.file}.png" data-goatcounter-click="regalo-${g.file}">${L('Descargar 4K', 'Download 4K')}</a>`;
      else action = `<button type="button" class="advent-use">${isOn(g) ? L('Quitar', 'Remove') : L('Usar', 'Use')}</button>`;
      const where = g.t === 'cape' || g.t === 'gold' || g.t === 'scarf' ? `<a class="advent-go" href="${L('/aboutme/', '/en/aboutme/')}">${L('Ver en Sobre mí', 'See it on About')}</a>` : '';
      box.innerHTML = `<span class="advent-ic">${ICON[g.t]}</span><div class="advent-txt"><small>${L('Día', 'Day')} ${i + 1}</small><b>${g.n}</b><span>${g.d}</span></div><div class="advent-acts">${action}${where}</div>`;
      const b = box.querySelector('button.advent-use');
      if (b) b.addEventListener('click', () => { use(g); b.textContent = isOn(g) ? L('Quitar', 'Remove') : L('Usar', 'Use'); });
      if (!reduceMotion) box.animate([{ opacity: 0, transform: 'translateY(8px) scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(0.22, 1.2, 0.36, 1)' });
    };
    // casillas
    for (let i = 0; i < 24; i++) {
      const d = i + 1, b = document.createElement('button');
      b.type = 'button';
      b.className = 'advent-day';
      const locked = d > maxDay, isOpen = opened.includes(d);
      if (locked) { b.classList.add('is-locked'); b.disabled = true; b.innerHTML = `<span>${d}</span><i>${LOCK}</i>`; b.setAttribute('aria-label', L(`Día ${d}, todavía cerrado`, `Day ${d}, still locked`)); }
      else {
        if (isOpen) b.classList.add('is-open');
        if (d === maxDay && now.m === 12) b.classList.add('is-today');
        b.innerHTML = `<span>${d}</span><i>${isOpen ? ICON[G[i].t] : GIFT}</i>`;
        b.setAttribute('aria-label', L(`Día ${d}`, `Day ${d}`));
        b.addEventListener('click', () => {
          if (!opened.includes(d)) {
            opened.push(d); saveOpened(); refreshDot();
            b.classList.add('is-open'); b.querySelector('i').innerHTML = ICON[G[i].t];
            if (!reduceMotion) b.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(180deg) scale(1.08)' }, { transform: 'rotateY(360deg)' }], { duration: 600, easing: 'ease-out' });
            window.goatcounter?.count?.({ path: `adviento-dia-${d}`, title: 'Adviento', event: true });
          }
          grid.querySelectorAll('.is-sel').forEach((x) => x.classList.remove('is-sel'));
          b.classList.add('is-sel');
          showGift(i);
        });
      }
      grid.appendChild(b);
    }
    if (now.m === 1) document.getElementById('adventSub').textContent = L('Ya están todas abiertas: aprovecha antes del 7 de enero.', 'Every box is open now: enjoy them before 7 January.');
  }
  // confeti secreto al tocar la foto
  if (gifts.confeti) document.querySelectorAll('.avatar-wrap').forEach((w) => { w.style.cursor = 'pointer'; w.addEventListener('click', () => confetti()); });

  // 21. Discord + Spotify (Lanyard)
  const widget = document.querySelector('[data-lanyard]');
  if (!widget) return;

  const pill = document.getElementById('spotifyPill');
  const cover = document.getElementById('spotifyCover');
  const track = document.getElementById('spotifyTrack');
  const label = document.getElementById('spotifyLabel');
  const bar = document.getElementById('spotifyProgress');
  const dAvatar = document.getElementById('discordImg');
  const dUser = document.getElementById('discordUser');
  const dText = document.getElementById('discordStatus');
  const dDot = document.getElementById('discordDot');
  const defaultCover = cover ? cover.src : '';

  const STATUS = {
    online: L('En línea', 'Online'),
    idle: L('Ausente', 'Away'),
    dnd: L('No molestar', 'Do not disturb'),
    offline: L('Desconectado', 'Offline')
  };

  let progressTimer = null;

  const gameIcon = document.getElementById('discordGame');
  const paintGame = (game) => {
    if (!gameIcon) return;
    let src = '';
    if (game) {
      const big = (game.assets || {}).large_image || '';
      if (big.startsWith('mp:')) src = `https://media.discordapp.net/${big.slice(3)}`;
      else if (big && game.application_id) src = `https://cdn.discordapp.com/app-assets/${game.application_id}/${big}.png`;
      else if (game.application_id) src = `https://dcdn.dstn.to/app-icons/${game.application_id}`;
    }
    if (!src) { gameIcon.hidden = true; gameIcon.removeAttribute('src'); return; }
    if (gameIcon.getAttribute('src') !== src) {
      gameIcon.onload = () => { gameIcon.hidden = false; };
      gameIcon.onerror = () => { gameIcon.hidden = true; };
      gameIcon.src = src;
    }
    gameIcon.alt = game.name;
    gameIcon.title = game.name;
  };

  const setSpotifyIdle = () => {
    document.dispatchEvent(new CustomEvent('om:song', { detail: { from: 'lanyard', url: null } }));
    clearInterval(progressTimer);
    pill.classList.remove('is-playing');
    pill.tabIndex = -1; pill.setAttribute('aria-hidden', 'true');
    pill.href = CONFIG.spotifyProfile;
    cover.src = defaultCover;
    label.textContent = 'Spotify';
    track.textContent = L('Ahora mismo no suena nada', 'Nothing playing right now');
    pill.setAttribute('aria-label', L('Mi perfil de Spotify', 'My Spotify profile'));
    bar.style.transform = 'scaleX(0)';
  };

  // 21b. Juego con detalle: servidor o modo (si el juego lo comparte) y tiempo jugando
  let gameTimer = null;
  const since = (t) => {
    const m = Math.max(0, Math.floor((Date.now() - t) / 60000));
    if (m < 1) return L('ahora mismo', 'just now');
    return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
  };
  const gameText = (g) => {
    const extra = [g.details, g.state]
      .filter((x) => x && x.trim() && x.toLowerCase() !== g.name.toLowerCase())
      .map((x) => x.trim().slice(0, 40))
      .filter((x, k, arr) => arr.indexOf(x) === k);
    const parts = extra.length ? [g.name, ...extra] : [L(`Jugando a ${g.name}`, `Playing ${g.name}`)];
    return parts.join(' · ');
  };
  const dTime = document.getElementById('discordTime');
  const paintGameTime = (g) => {
    if (!dTime) return;
    const t = g && (g.timestamps || {}).start;
    dTime.hidden = !t;
    if (t) { dTime.textContent = since(t); dTime.title = L('Tiempo jugando', 'Time played'); }
  };

  const render = (d) => {
    document.dispatchEvent(new CustomEvent('om:presence', { detail: d }));
    const u = d.discord_user || {};
    if (u.avatar) {
      const ext = u.avatar.startsWith('a_') ? 'gif' : 'png';
      dAvatar.src = `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${ext}?size=128`;
    }
    if (u.username) dUser.textContent = '@' + u.username;
    const status = d.discord_status || 'offline';
    dDot.dataset.status = status;

    const custom = (d.activities || []).find((a) => a.type === 4 && a.state);
    const game = (d.activities || []).find((a) => a.type === 0);
    let text = STATUS[status] || STATUS.offline;
    const hNow = hourNow().h;
    if (status === 'offline' && hNow >= 1 && hNow < 8) text = L('Durmiendo', 'Asleep');
    if (game) text = gameText(game);
    else if (custom) text = (custom.emoji && !custom.emoji.id ? custom.emoji.name + ' ' : '') + custom.state;
    dText.textContent = text;
    dText.title = text;
    clearInterval(gameTimer);
    paintGameTime(game);
    if (game && (game.timestamps || {}).start) gameTimer = setInterval(() => paintGameTime(game), 30000);
    paintGame(game);
    widget.setAttribute('aria-label', `Discord: ${STATUS[status] || STATUS.offline}. ${text}`);

    if (!d.listening_to_spotify || !d.spotify) return setSpotifyIdle();
    const s = d.spotify;
    pill.classList.add('is-playing');
    pill.removeAttribute('tabindex'); pill.removeAttribute('aria-hidden');
    document.dispatchEvent(new CustomEvent('om:song', { detail: { from: 'lanyard', url: s.album_art_url } }));
    pill.href = `https://open.spotify.com/track/${s.track_id}`;
    cover.src = s.album_art_url || defaultCover;
    label.textContent = L('Escuchando', 'Listening to');
    track.textContent = `${s.song} · ${s.artist.replace(/;/g, ',')}`;
    pill.setAttribute('aria-label', L(`Escuchando ${s.song} de ${s.artist} en Spotify`, `Listening to ${s.song} by ${s.artist} on Spotify`));

    clearInterval(progressTimer);
    const { start, end } = s.timestamps || {};
    if (start && end) {
      const tick = () => {
        const p = Math.min(Math.max((Date.now() - start) / (end - start), 0), 1);
        bar.style.transform = `scaleX(${p})`;
      };
      tick();
      progressTimer = setInterval(tick, 1000);
    }
  };

  if (!CONFIG.discordId) {
    setSpotifyIdle();
    track.textContent = L('Mi perfil de Spotify', 'My Spotify profile');
    dText.textContent = 'Discord';
    return;
  }

  let heartbeat = null;
  let pollTimer = null;
  let retries = 0;

  const poll = async () => {
    try {
      const res = await fetch(`https://api.lanyard.rest/v1/users/${CONFIG.discordId}`);
      const json = await res.json();
      if (json.success) render(json.data);
    } catch (e) { }
  };

  const connect = () => {
    let ws;
    try { ws = new WebSocket('wss://api.lanyard.rest/socket'); }
    catch (e) { poll(); pollTimer = setInterval(poll, 30000); return; }

    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.op === 1) {
        retries = 0;
        clearInterval(heartbeat);
        heartbeat = setInterval(() => ws.send(JSON.stringify({ op: 3 })), msg.d.heartbeat_interval);
        ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: CONFIG.discordId } }));
      } else if (msg.op === 0 && (msg.t === 'INIT_STATE' || msg.t === 'PRESENCE_UPDATE')) {
        render(msg.d);
      }
    });

    ws.addEventListener('close', () => {
      clearInterval(heartbeat);
      if (++retries > 3) {
        if (!pollTimer) { poll(); pollTimer = setInterval(poll, 30000); }
        return;
      }
      setTimeout(connect, 3000 * retries);
    });
  };

  poll();
  connect();

})();
