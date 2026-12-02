// Calendario de Adviento y regalos (portada)
// Se carga solo en las páginas que lo usan. Lo compartido viene de script.js (window.OM).
(() => {
  const { L, EN, root, reduceMotion, gifts, saveGifts, setAccent, ACCENTS, confetti, isXmas, now } = window.OM || {};
  if (!L) return;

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
})();
