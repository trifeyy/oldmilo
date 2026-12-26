// La pagina: dos vistas (web y portfolio) sobre la misma escena 3D
(() => {
  const $ = (id) => document.getElementById(id);
  const all = (q, d = document) => [...d.querySelectorAll(q)];
  const { L, EN, root, isXmas, gifts, setAccent, ACCENTS } = window.OM;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const estrecho = matchMedia('(max-width: 999px)');
  const base = document.currentScript.src;
  const url = (p) => new URL('../' + p, base).href;
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const acento = () => (getComputedStyle(root).getPropertyValue('--accent-rgb').match(/\d+/g) || [255, 74, 36]).map(Number);
  const hex = () => '#' + acento().map((n) => n.toString(16).padStart(2, '0')).join('');
  const mezcla = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(', ')})`;
  const parte = (t) => t.split('|')[EN ? 1 : 0];
  let isla = null, F = null, S = [], sec = null, fija = false;

  // 1. Titulos: las palabras suben una a una
  all('.pf-h').forEach((h) => {
    const t = h.textContent;
    h.setAttribute('aria-label', t);
    h.innerHTML = t.split(' ').map((w, i) => `<span class="w1" aria-hidden="true"><i style="--i:${i}">${esc(w).replace('íb', '<span class="ib">ı<b></b></span>b')}</i></span>`).join(' ');
  });

  // 2. Que se ve detras de cada seccion. w y h: lo que ocupa la figura, en bloques. m: lo mismo en estrecho
  let pack = [235, 57, 32], color = 'rojo', item = 0, pieza = 'pc';
  const PIEZAS = {
    pc: ['torre', {}, 24, 27], pantallas: ['pantallas', { mira: -0.42, vaiven: 0.26 }, 30, 19], perifericos: ['teclado', { tumba: 0.5 }, 27, 16], simracing: ['volante', { tumba: -0.22, rueda: 0.85 }, 26, 26],
    audio: ['micro', {}, 29, 28], contenido: ['camara', {}, 27, 20], software: ['ventana', { mira: -0.3 }, 25, 18]
  };
  const PASOS = { idea: ['idea', { mira: 0.1 }, 27, 23], prueba: ['prueba', { mira: 0.1 }, 28, 24], entrega: ['entrega', { mira: 0.2, vaiven: 0.3 }, 21, 25] };
  let paso = 'idea';
  const ISLA = { f: 'isla', w: 27, h: 25, nube: 1 };
  const PLANO = {
    inicio: { f: 'yo', az: 0.36, el: 0.08, w: 18, h: 33, m: { w: 16, h: 24, ty: 4.6 } },
    'sobre-mi': { f: 'yo', az: -0.5, el: 0.12, w: 18, h: 26, ty: 3.4, luz: '#ffb35c', m: { h: 20, ty: 6.4 } },
    ahora: { f: 'reloj', az: 0.1, el: 0.06, w: 25, h: 25, luz: '#4fd6e8' },
    setup: { f: 'aro', el: 0.3 },
    piezas: { f: 'pieza', az: 0.42, el: 0.26, luz: '#9a86ff' },
    fondos: { f: 'ola', el: 0.2, ty: 3.4, luz: '#ff5c9a' },
    milopack: { f: 'pack', az: 0.1, el: 0.08, w: 23, h: 23 },
    'pack-info': { f: 'pack', az: -0.4, el: 0.16, w: 23, h: 23 },
    proyectos: { ...ISLA, az: 0.55, el: 0.4, nube: 0 },
    contacto: { f: 'm', el: 0.08, w: 25, h: 23 },
    portfolio: { ...ISLA, az: 0.5, el: 0.4, w: 25, h: 23 },
    'p-configurador': { ...ISLA, az: 0.95, el: 0.5 },
    'p-plugins': { ...ISLA, az: 0.02, el: 0.24, w: 23, h: 21, ty: 2, nube: 0 },
    'p-servicios': { ...ISLA, az: -0.85, el: 0.78, nube: 0 },
    'p-vyrex': { f: 'v', el: 0.05, w: 25, h: 26, luz: '#a66bff' },
    'p-pixelario': { f: 'aro2', el: 0.3, luz: '#4c8dff' },
    'p-milopack': { f: 'pack', az: 0.1, el: 0.08, w: 23, h: 23 },
    'p-staff': { f: 'ola2', el: 0.2, ty: 3.4 },
    'p-trabajo': { f: 'paso', az: 0.3, el: 0.24, luz: '#ff7ad1' },
    'p-contacto': { ...ISLA, az: -0.4, el: 0.34, nube: 0 }
  };

  // hueco libre que deja el texto en esa seccion
  const hueco = (s) => {
    const W = innerWidth, H = innerHeight, r = s.getBoundingClientRect(), caja = (e) => { const c = e.getBoundingClientRect(); return { l: c.left, r: c.right, t: c.top - r.top, b: c.bottom - r.top }; };
    if (estrecho.matches) return [8, 66, W - 8, Math.max(66 + H * 0.2, caja(s.firstElementChild).t - 2)];
    if (s.classList.contains('is-centro')) { const a = caja(s.querySelector('li')), li = all('li', s), d = caja(s.id === 'ahora' ? li[3] : li[1]); return [a.r + 14, caja(s.firstElementChild).b + 6, d.l - 14, H - 30]; }
    if (s.id === 'portfolio') return [W * 0.36, 64, W - 62, H * 0.9];
    const c = caja(s.querySelector('.pf-col'));
    return s.classList.contains('is-der') ? [16, 72, c.l - 24, H - 22] : [c.r + 24, 72, W - 64, H - 22];
  };
  const planoDe = (s) => {
    const P = PLANO[s.id], W = innerWidth, H = innerHeight, Q = estrecho.matches ? { ...P, ...P.m } : P, o = { forma: P.f, az: Q.az, el: Q.el, ty: Q.ty, nube: Q.nube, luz: P.luz || (P.f === 'pack' ? `rgb(${pack})` : hex()) };
    if (P.f.startsWith('ola')) return { ...o, px: Math.max(H / 26, W / 40), x: 0, y: H * 0.12 };
    let [x0, y0, x1, y1] = hueco(s), w = Q.w, h = Q.h;
    if (P.f.startsWith('aro')) { const c = s.querySelector('.w-fotos'), r = c.getBoundingClientRect(), t = s.getBoundingClientRect().top; return { ...o, px: c.offsetWidth / 30, x: r.left + r.width / 2 - W / 2, y: c.offsetTop + (estrecho.matches ? c.offsetHeight / 2 : 0) - H / 2 }; }
    if (P.f === 'pieza') [, , w, h] = PIEZAS[pieza];
    if (P.f === 'paso') [, , w, h] = PASOS[paso];
    return { ...o, px: Math.min((x1 - x0) / w, (y1 - y0) / h), x: (x0 + x1) / 2 - W / 2, y: (y0 + y1) / 2 - H / 2 };
  };

  // 3. Cielo de cada seccion
  const HORA = { atardecer: ['#c2502f', '#3a1430'], dia: ['#3f8fd8', '#123a66'] };
  const cielo = () => {
    const ac = acento(), id = sec.id, P = PLANO[id], osc = (c, a, b) => [mezcla(c, [18, 12, 26], a), mezcla(c, [12, 10, 20], b)];
    const C = { 'sobre-mi': ['#a8641c', '#241019'], ahora: ['#17707c', '#081f2d'], piezas: ['#5136c4', '#120d33'], fondos: ['#a3285d', '#210a1e'], 'p-vyrex': ['#6d3be0', '#1a0c3a'], 'p-pixelario': ['#1f5fc4', '#0a1836'], 'p-trabajo': ['#8d2f86', '#210b27'] }[id]
      || (P.f === 'pack' ? osc(pack, 0.42, 0.86) : P.f === 'isla' ? HORA[puesta.hora] || osc(ac, 0.6, 0.9) : osc(ac, 0.5, 0.9));
    const x = estrecho.matches || sec.classList.contains('is-centro') || P.f.startsWith('ola') ? 0.5 : sec.classList.contains('is-der') ? 0.3 : 0.7;
    if (isla) return isla.cielo(C[0], C[1], x);
    $('cielo').style.cssText = `--ga:${C[0]};--gb:${C[1]};--gx:${x * 100}%`;
  };

  // 4. La isla: la configuracion del visitante y la postal del atardecer
  const cfg = { hora: 'noche', clima: 'despejado', bioma: 'pradera', tamano: 3, arboles: 7, portal: true, faroles: true, jugadores: 12 };
  const POSTAL = { hora: 'atardecer', bioma: 'cerezo', clima: 'despejado', arboles: 12, tamano: 3 };
  let puesta = cfg, hecha = '';
  const ponMundo = (id) => {
    puesta = id === 'proyectos' || id === 'p-contacto' ? { ...cfg, ...POSTAL } : { ...cfg };
    const k = JSON.stringify(puesta);
    if (!isla || k === hecha) return null;
    hecha = k;
    return isla.aplica(puesta);
  };

  // cada parte de la web tiene su enlace, el mismo de siempre. En la vista previa no hay esas paginas y se usa la almohadilla
  const PROPIA = !!document.querySelector('link[rel="canonical"]'), CASA = 'https://oldmilo.xyz';
  const PAGINA = { inicio: ['/', '/en/'], 'sobre-mi': ['/aboutme/', '/en/aboutme/'], ahora: ['/ahora/', '/en/now/'], setup: ['/setup/', '/en/setup/'], fondos: ['/fondos/', '/en/wallpapers/'], milopack: ['/milopack/', '/en/milopack/'], portfolio: ['/portfolio/', '/en/portfolio/'] };
  const ruta = (id) => {
    const de = PAGINA[id] ? id : id.startsWith('p-') ? 'portfolio' : { piezas: 'setup', 'pack-info': 'milopack' }[id] || 'inicio';
    return PAGINA[de][EN ? 1 : 0] + (de === id ? '' : '#' + id);
  };
  const apunta = (id, nueva) => { try { history[nueva ? 'pushState' : 'replaceState'](null, '', PROPIA ? (id === 'inicio' ? '/' : ruta(id)) : id === 'inicio' ? location.pathname + location.search : '#' + id); } catch (e) { } };
  const donde = () => location.hash.slice(1) || (PROPIA && window.OM.seccionDe(location.href)) || 'inicio';
  window.OM.enlace = () => CASA + ruta(sec ? sec.id : 'inicio');
  let tApunta = 0;

  // 5. Ir a una seccion. Si esta lejos no se pasa por las de en medio: el texto se apaga, los bloques van directos y aparece lo nuevo
  let espera = 0, tSig = 0;
  const pon = (s, ya) => {
    clearTimeout(espera);
    const antes = sec;
    sec = s;
    all('#puntos a').forEach((a) => a.setAttribute('aria-current', a.hash === '#' + s.id));
    if (PROPIA && antes) { clearTimeout(tApunta); tApunta = setTimeout(() => apunta(sec.id), 350); }
    const mira = () => {
      if (PLANO[s.id].f === 'isla') ponMundo(s.id);
      cielo();
      isla?.ve(planoDe(s), ya);
      if (s.id === 'p-plugins' && !tocado && antes !== s) setTimeout(() => { if (sec === s && !tocado) lanza('/evento oro'); }, 1500);
    };
    if (ya || fija) mira(); else espera = setTimeout(mira, 60);
    // la figura de la seccion siguiente se prepara en un rato libre
    clearTimeout(tSig);
    tSig = setTimeout(() => (window.requestIdleCallback || setTimeout)(() => { const n = S[S.indexOf(sec) + 1]; if (n && isla) isla.adelanta(PLANO[n.id].f); }), 1500);
  };
  const lee = () => {
    pend = false;
    const H = innerHeight, y = scrollY;
    let c = S[0];
    S.forEach((s) => {
      if (s.offsetTop <= y + H * 0.5) c = s;
      s.classList.toggle('is-in', !fija && s.offsetTop < y + H * 0.66 && s.offsetTop + s.offsetHeight > y + H * 0.3);
    });
    if (!fija && c !== sec) pon(c);
    const v = estrecho.matches ? 0 : Math.max(-0.5, Math.min(0.5, (y - sec.offsetTop) / H));
    if (isla && !fija) isla.desliza(Math.abs(v) < 0.004 ? 0 : v);
  };
  let pend = false;
  const pide = () => { if (!pend) { pend = true; requestAnimationFrame(lee); } };
  addEventListener('scroll', pide, { passive: true });
  const vista = (v) => {
    const port = v === $('vPort');
    root.dataset.vista = port ? 'port' : 'web';
    $('vWeb').hidden = port; $('vPort').hidden = !port;
    S = all('.pf-s', v);
    $('puntos').innerHTML = S.map((s) => `<a href="#${s.id}"><span>${parte(s.dataset.n)}</span></a>`).join('');
    largas();
  };
  const largas = () => S.forEach((s) => { s.classList.remove('es-larga'); if (estrecho.matches && !['setup', 'fondos', 'p-pixelario', 'p-staff'].includes(s.id) && s.firstElementChild.offsetTop < innerHeight * 0.3) s.classList.add('es-larga'); });
  // si piden otra seccion a mitad del salto, manda la ultima
  let salto = 0, suelta = 0;
  const ir = (destino, historia = true) => {
    const [id, t] = destino.split('/'), s = $(id);
    if (!s || !s.matches('.pf-s')) return;
    if (t) s.querySelector(`[data-t="${t}"]`)?.click();
    const v = s.closest('.vista'), misma = !v.hidden, cerca = misma && !fija && Math.abs(S.indexOf(s) - S.indexOf(sec)) <= 1;
    clearTimeout(tApunta);
    if (historia) apunta(id, !misma);
    if (cerca) { scrollTo({ top: s.offsetTop, behavior: quieto ? 'auto' : 'smooth' }); return; }
    clearTimeout(salto); clearTimeout(suelta);
    fija = true;
    root.classList.add('salta');
    S.forEach((x) => x.classList.remove('is-in'));
    salto = setTimeout(() => {
      if (v.hidden) vista(v);
      scrollTo({ top: s.offsetTop, behavior: 'instant' });
      pon(s);
      suelta = setTimeout(() => { root.classList.remove('salta'); suelta = setTimeout(() => { fija = false; lee(); }, 200); }, 20);
    }, quieto ? 0 : 110);
  };
  window.irA = ir;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    if (a.dataset.pieza) $('tabPiezas').querySelector(`[data-t="${a.dataset.pieza}"]`).click();
    ir(a.hash.slice(1));
  });
  addEventListener('popstate', () => ir(donde(), false));
  let tam = 0, anchoV = innerWidth, altoV = innerHeight;
  // al llegar la letra de los titulos cambian las medidas
  document.fonts?.addEventListener?.('loadingdone', () => dispatchEvent(new Event('resize')));
  addEventListener('resize', (e) => {
    // en el movil la barra del navegador cambia el alto al bajar: no hay que recolocar nada
    if (e.isTrusted && !fino && innerWidth === anchoV && Math.abs(innerHeight - altoV) < 160) return;
    anchoV = innerWidth; altoV = innerHeight;
    clearTimeout(tam); tam = setTimeout(() => { largas(); if (sec) { isla?.ve(planoDe(sec)); cielo(); } pide(); }, 120); });

  // 6. Pestañas
  const pestanas = (id, alCambiar) => {
    const t = $(id), P = t.parentNode;
    t.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      all('button', t).forEach((x) => x.setAttribute('aria-selected', x === b));
      all('[data-p]', P).forEach((x) => { x.hidden = x.dataset.p !== b.dataset.t; x.classList.toggle('es-nuevo', !x.hidden); });
      alCambiar?.(b.dataset.t);
      largas();
      isla?.ve(planoDe(sec));
    });
  };
  pestanas('tabPiezas', (t) => { if (pieza !== t) { pieza = t; isla?.renueva('pieza'); } });
  pestanas('tabPack');

  // 7. miloPack: objeto y color. Como antes, el color del pack tambien es el de la web
  const laminas = {};
  const imagen = async (u) => { try { return await createImageBitmap(await (await fetch(u)).blob()); } catch (e) { return null; } };
  const lamina = async (c) => laminas[c] || (laminas[c] = await imagen(url(`milopack/vista/${c}.png`)));
  const ponPack = async (avisa) => {
    all('.pf-items i').forEach((i) => i.style.setProperty('--im', `url("${url(`milopack/vista/${color}.png`)}")`));
    all('.w-pal [data-n]').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.n === item));
    all('.w-pal [data-pack]').forEach((x) => x.setAttribute('aria-checked', x.dataset.pack === color));
    await lamina(color);
    if (avisa) isla?.renueva('pack');
  };
  const elige = (id, manual) => {
    const b = document.querySelector(`.w-pal [data-pack="${id}"]`), n = L(b.dataset.name, b.dataset.nameEn), d = $('baja');
    color = id; pack = b.dataset.rgb.split(',').map(Number);
    d.href = d.getAttribute('href').replace(/miloPack-\w+-32x/, `miloPack-${id}-32x`);
    d.setAttribute('download', `miloPack ${n} [32x].zip`);
    d.dataset.goatcounterClick = `descarga-milopack-${id}`;
    d.firstElementChild.textContent = L('Descargar', 'Download') + ' miloPack ' + n;
    d.lastElementChild.textContent = EN ? b.dataset.size.replace(',', '.') : b.dataset.size;
    document.dispatchEvent(new CustomEvent('om:pack', { detail: { id, rgb: b.dataset.rgb } }));
    const ac = ACCENTS.find((x) => x.id === id);
    if (manual && ac) setAccent(ac.rgb, true);
  };
  all('.w-pal').forEach((p) => p.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.n) item = +b.dataset.n; else { await lamina(b.dataset.pack); elige(b.dataset.pack, true); }
    await ponPack(true);
    if (sec) { cielo(); isla?.ve(planoDe(sec)); }
  }));

  // 8. Fondos y fotos
  const tira = $('tira');
  all('[data-m]').forEach((b) => b.addEventListener('click', () => tira.scrollBy({ left: b.dataset.m * (tira.firstElementChild.offsetWidth + 16), behavior: quieto ? 'auto' : 'smooth' })));
  all('[data-foto]').forEach((b) => b.addEventListener('click', () => {
    let d = document.querySelector('.w-luz');
    if (!d) { d = document.createElement('dialog'); d.className = 'w-luz'; d.innerHTML = '<img alt="">'; d.addEventListener('click', () => d.close()); document.body.append(d); }
    d.firstElementChild.src = b.firstElementChild.src; d.firstElementChild.alt = b.firstElementChild.alt; d.showModal();
  }));
  // el video solo se carga y se mueve cuando se ve
  all('video[data-src]').forEach((v) => new IntersectionObserver(([x]) => {
    if (x.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!quieto) v.play().catch(() => { }); } else v.pause();
  }, { threshold: 0.2 }).observe(v));

  // 9. Portfolio: configuracion
  let tocado = false, tEst = 0, monedas = 0;
  const OPS = [
    ['hora', L('Hora', 'Time'), [['noche', L('Noche', 'Night')], ['atardecer', L('Atardecer', 'Sunset')], ['dia', L('Día', 'Day')]]],
    ['clima', L('Tiempo', 'Weather'), [['despejado', L('Despejado', 'Clear')], ['lluvia', L('Lluvia', 'Rain')], ['nieve', L('Nieve', 'Snow')]]],
    ['bioma', L('Bioma', 'Biome'), [['pradera', L('Pradera', 'Plains')], ['cerezo', L('Cerezo', 'Cherry')], ['nevado', L('Nevado', 'Snowy')], ['desierto', L('Desierto', 'Desert')]]],
    ['tamano', L('Tamaño', 'Size'), [[1, L('Pequeña', 'Small')], [3, L('Mediana', 'Medium')], [5, L('Grande', 'Large')]]],
    ['jugadores', L('Jugadores', 'Players'), [[0, '0'], [12, '12'], [30, '30']]]
  ];
  const yml = () => `mundo:\n  hora: ${cfg.hora}\n  clima: ${cfg.clima}\n  bioma: ${cfg.bioma}\nisla:\n  tamano: ${cfg.tamano}\nspawn:\n  jugadores: ${cfg.jugadores}`;
  const RE = {
    java: /(\/\/.*$)|("[^"]*")|\b(new|for|if|return|void|final)\b|\b([A-Z]\w*)\b|\b(\d+L?)\b/g,
    yml: /(^\s*#.*$)|("[^"]*")|\b(true|false)\b|(^\s*[\w-]+(?=:))|\b(\d+)\b/g
  };
  const colores = (l, tipo) => {
    let o = '', u = 0;
    for (const m of l.matchAll(RE[tipo])) {
      o += esc(l.slice(u, m.index)) + `<span class="${['c-c', 'c-s', 'c-k', 'c-y', 'c-n'][m.slice(1).findIndex((x) => x !== undefined)]}">${esc(m[0])}</span>`;
      u = m.index + m[0].length;
    }
    return o + esc(l.slice(u));
  };
  const escribe = (el, txt, tipo, clave) => {
    el.innerHTML = txt.split('\n').map((l) => `<span class="ln${clave && l.trim().startsWith(clave + ':') ? ' is-hot' : ''}">${colores(l, tipo) || ' '}</span>`).join('');
    el.scrollLeft = 0;
  };
  const tabla = () => {
    $('bJ').textContent = cfg.jugadores;
    $('bM').textContent = monedas;
    if (isla && hecha) $('bB').textContent = isla.estado().bloques;
  };
  const aplica = (cambio, clave) => {
    Object.assign(cfg, cambio);
    const r = sec && PLANO[sec.id].f === 'isla' ? ponMundo(sec.id) : null;
    tabla();
    all('#ops button').forEach((b) => b.setAttribute('aria-pressed', String(cfg[b.dataset.k]) === b.dataset.v));
    escribe($('yml'), yml(), 'yml', clave);
    if (sec) cielo();
    if (!clave || !r) return;
    $('est').textContent = r.cambios ? `${r.cambios} ${L('bloques', 'blocks')}` : L('Guardado', 'Saved');
    clearTimeout(tEst);
    tEst = setTimeout(() => { $('est').textContent = ''; }, 2400);
  };
  $('ops').innerHTML = OPS.map(([k, t, vs]) => `<div class="pf-op"><span class="pf-k">${t}</span><div class="pf-seg" role="group" aria-label="${t}">${vs.map(([v, n]) => `<button type="button" data-k="${k}" data-v="${v}">${n}</button>`).join('')}</div></div>`).join('');
  $('ops').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    tocado = true;
    aplica({ [b.dataset.k]: /^\d+$/.test(b.dataset.v) ? +b.dataset.v : b.dataset.v }, b.dataset.k);
  });

  // 10. Portfolio: plugins de ejemplo
  let clanes = false;
  const PLUG = {
    '/evento oro': ['LluviaDeOro.java', L('Llueven monedas y van a por ellas', 'It rains coins and they chase them'), `World mundo = jugador.getWorld();
new LluviaDeOro(mundo, 110)
    .runTaskTimer(plugin, 0L, 2L);
Bukkit.broadcast(mm.deserialize(
    "<gold>Llueve oro en el spawn"));`, () => { monedas = 0; isla?.oro(); $('board').classList.remove('is-off'); tabla(); }],
    '/clan crear': ['Clanes.java', L('Dos clanes se reparten la isla', 'Two clans split the island'), `Clan clan = clanes.crear(nombre, jefe);
clan.reclamar(jefe.getChunk());
for (Player m : clan.miembros()) {
    m.playerListName(clan.prefijo(m));
}`, () => { clanes = !clanes; isla?.clanes(clanes); }],
    '/fuegos': ['Fuegos.java', L('Fuegos artificiales en el spawn', 'Fireworks at spawn'), `mundo.spawn(spawn, Firework.class, f -> {
    FireworkMeta meta = f.getFireworkMeta();
    meta.addEffect(FireworkEffect.builder()
        .withColor(Color.ORANGE).build());
    f.setFireworkMeta(meta); });`, () => isla?.fuegos()],
    '/marcador': ['Marcador.java', L('Los datos del servidor en directo', 'Live server stats'), `Objective lado = tabla.registerNewObjective(
    "lado", Criteria.DUMMY,
    Component.text("oldmilo"));
lado.setDisplaySlot(DisplaySlot.SIDEBAR);
lado.getScore("Monedas").setScore(saldo);`, () => { $('board').classList.toggle('is-off'); tabla(); }]
  };
  $('cmd').innerHTML = Object.entries(PLUG).map(([k, [, t]]) => `<button type="button" data-c="${k}">${k}<small>${t}</small></button>`).join('');
  const ensena = (k) => {
    $('file').textContent = PLUG[k][0];
    all('#cmd button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === k));
    escribe($('java'), PLUG[k][2], 'java');
  };
  const lanza = (k) => { ensena(k); if (hecha) PLUG[k][3](); };
  $('cmd').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) { tocado = true; lanza(b.dataset.c); }
  });

  // 11. Portfolio: mensaje de contacto
  const texto = () => {
    const v = (n) => all(`#form [name="${n}"]:checked`).map((x) => +x.value), m = v('m')[0], idea = $('idea').value.trim(), modo = ['Survival', 'Skyblock', 'Practice'][m];
    const n = v('n').map((i) => L(['configurarlo entero', 'un plugin', 'arreglar lo que tengo'], ['a full setup', 'a plugin', 'help fixing what I have'])[i]);
    const lista = n.length > 1 ? n.slice(0, -1).join(', ') + L(' y ', ' and ') + n.at(-1) : n[0] || L('que me orientes', 'some guidance');
    return L(`Hola, Camilo. Quiero un servidor ${modo ? 'de ' + modo : 'de otra modalidad'}. Necesito ${lista}.`, `Hi Camilo. I want a ${modo || 'custom'} server. I need ${lista}.`) + (idea ? `\n${idea}` : '');
  };
  const pinta = () => {
    const t = texto();
    $('msg').textContent = t;
    $('mail').href = `mailto:contacto@oldmilo.xyz?subject=${encodeURIComponent(L('Servidor de Minecraft', 'Minecraft server'))}&body=${encodeURIComponent(t)}`;
  };
  const copia = async (t, b, nodo) => {
    const antes = b.dataset.a || (b.dataset.a = b.textContent);
    try { await navigator.clipboard.writeText(t); b.textContent = L('Copiado', 'Copied'); }
    catch (e) { getSelection().selectAllChildren(nodo); b.textContent = L('Seleccionado', 'Selected'); }
    setTimeout(() => { b.textContent = antes; }, 1600);
  };
  $('form').addEventListener('input', pinta);
  $('form').addEventListener('submit', (e) => e.preventDefault());
  $('cop').addEventListener('click', () => copia(texto(), $('cop'), $('msg')));
  $('dis').addEventListener('click', () => copia('plaices', $('dis'), $('dis')));

  // 11b. Portfolio: como trabajo. Los pasos avanzan solos hasta que alguien toca uno
  let manda = false;
  const da = (k) => {
    if (paso === k) return;
    paso = k;
    all('#pasos button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === k));
    isla?.renueva('paso');
    if (sec.id === 'p-trabajo') isla?.ve(planoDe(sec));
  };
  $('pasos').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { manda = true; da(b.dataset.f); } });
  if (!quieto) setInterval(() => {
    if (manda || document.hidden || sec?.id !== 'p-trabajo' || !isla || isla.enVuelo() || $('pasos').matches(':hover')) return;
    const n = Object.keys(PASOS);
    da(n[(n.indexOf(paso) + 1) % n.length]);
  }, 3600);

  // 12. Idioma
  all('[data-idioma]').forEach((b) => {
    b.setAttribute('aria-pressed', b.dataset.idioma === (EN ? 'en' : 'es'));
    b.addEventListener('click', () => { try { localStorage.setItem('om-lang', b.dataset.idioma); } catch (e) { } location.reload(); });
  });

  // 13. Arranque: primero el texto, luego la escena
  const [de, pes] = donde().split('/'), ini = $(de)?.matches('.pf-s') ? $(de) : $('inicio');
  if (pes) ini.querySelector(`[data-t="${pes}"]`)?.click();
  const suyo = ACCENTS.find((a) => a.rgb.replace(/\s/g, '') === acento().join(','));
  if (suyo && suyo.id !== 'rojo') elige(suyo.id); else elige('rojo');
  sec = ini;
  vista(ini.closest('.vista'));
  aplica({});
  ensena('/evento oro');
  pinta();
  ponPack();
  cielo();
  scrollTo({ top: ini.offsetTop, behavior: 'instant' });
  setTimeout(() => { pon(ini, true); lee(); }, 30);

  const lienzo = $('lienzo');
  const skin = () => imagen(url('sobre/skin-oldmilo.png'));
  // si la he cambiado en Minecraft, entra la nueva, pero la pagina no espera por ella
  const huella = (b) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return x.getImageData(0, 0, 64, 64).data.join(); };
  const skinNueva = () => imagen('https://mc-heads.net/skin/oldmilo').then((b) => { if (b && b.width === 64 && b.height === 64 && (!sk || huella(b) !== huella(sk))) { sk = b; isla.renueva('yo'); } });
  let sk = null, capa = null;
  const ponCapa = async () => { capa = await imagen(url(gifts.cape ? `sobre/capas/${gifts.cape}.png` : 'sobre/capa.png')); };
  // cada figura se dibuja la primera vez que hace falta
  const figura = (n) => {
    if (n === 'yo' && sk) return { L: F.personaje(sk, { gorro: isXmas, dorado: !!gifts.gold, bufanda: !!gifts.scarf, capa }), brillo: 0.16 };
    if (n === 'reloj') { const h = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/Madrid' }).split(':').map(Number); return { L: F.reloj(h[0], h[1], hex()), brillo: 0.16 }; }
    if (n === 'aro') return { L: F.aro([hex(), '#ffffff', '#ffb35c', hex(), '#8d889c', '#ff8c6b', '#3b3745']), brillo: 0.35, gira: 0.13 };
    if (n === 'aro2') return { L: F.aro(['#4c8dff', '#7ab8ff', '#2f6fe8', '#ffffff', '#34d399', '#ff5c9a', '#fbbf24', '#4c8dff', '#a78bfa']), brillo: 0.35, gira: 0.13 };
    if (n === 'pieza') { const [f, o] = PIEZAS[pieza]; return { L: F[f](hex()), brillo: 0.2, ...o }; }
    if (n === 'paso') { const [f, o] = PASOS[paso]; return { L: F[f](hex()), brillo: 0.18, ...o }; }
    if (n === 'ola') return { L: F.ola([255, 74, 140]), brillo: 0.22, ola: true };
    if (n === 'ola2') return { L: F.ola(acento()), brillo: 0.22, ola: true };
    if (n === 'pack' && laminas[color]) return { L: F.objeto(laminas[color], item), brillo: 0.14 };
    if (n === 'v') return { L: F.letraV(), brillo: 0.32 };
    return { L: F.letraM(hex()), brillo: 0.35 };
  };
  const empieza = () => Promise.all([import(url('js/escena.js?v=7660d802')), import(url('js/formas.js?v=7660d802')), skin().then((x) => { sk = x; }), ponCapa(), lamina(color)]).then(([{ crearEscena }, f]) => {
    F = f;
    let color0 = hex();
    isla = window.isla = crearEscena(lienzo, { quieto, movil: !fino, acento: color0, figura, alBajar: (n) => root.classList.toggle('floja', n > 1) });
    isla.al('moneda', () => { monedas++; tabla(); });
    // al entrar: la M se convierte en lo que toque
    const s = sec, P = planoDe(s);
    if (PLANO[s.id].f === 'isla') ponMundo(s.id);
    isla.ve(quieto ? P : { ...P, forma: 'm', luz: hex() }, true);
    cielo();
    const noche = () => isla.noche(root.dataset.sky === 'noche');
    noche();
    new MutationObserver(noche).observe(root, { attributes: true, attributeFilter: ['data-sky'] });
    isla.arranca().then(() => {
      lienzo.classList.add('is-on');
      setTimeout(() => { isla.ve(planoDe(sec)); cielo(); }, isla.nivel() ? 0 : 320);
    });
    skinNueva().catch(() => { });
    // la isla se prepara cuando hay un momento libre
    (window.requestIdleCallback || ((q) => setTimeout(q, 1500)))(() => { if (!hecha) { ponMundo('portfolio'); tabla(); isla.calienta(); } }, { timeout: 4000 });
    new MutationObserver(() => { const c = hex(); if (c !== color0) { color0 = c; isla.acento(c); cielo(); isla.ve(planoDe(sec)); } }).observe(root, { attributes: true, attributeFilter: ['style'] });
    // con un dialogo abierto no hace falta dibujar
    // al cerrarla, el 3D espera a que la ventana se haya ido
    let tVent = 0;
    const cambiaVentana = () => {
      const si = document.querySelector('main').inert;
      clearTimeout(tVent);
      root.classList.toggle('ventana', si);
      if (si) isla.pausa(true); else tVent = setTimeout(() => isla.pausa(false), 180);
    };
    new MutationObserver(cambiaVentana).observe(document.querySelector('main'), { attributes: true, attributeFilter: ['inert'] });
    document.addEventListener('click', (e) => { if (e.target.closest('button.advent-use')) setTimeout(() => ponCapa().then(() => isla.renueva('yo')), 60); });
    if (!quieto) {
      addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || on) isla.raton(e.clientX, e.clientY); }, { passive: true });
      root.addEventListener('mouseleave', () => isla.suelta());
    }
    let on = false, ux = 0, x0 = 0, y0 = 0, m = 0;
    lienzo.addEventListener('pointerdown', (e) => { on = isla.agarrado = true; m = 0; x0 = ux = e.clientX; y0 = e.clientY; if (!quieto) isla.raton(x0, y0); });
    addEventListener('pointermove', (e) => {
      if (!on) return;
      m = Math.max(m, Math.hypot(e.clientX - x0, e.clientY - y0));
      isla.gira((ux - e.clientX) * 0.009);
      ux = e.clientX;
    }, { passive: true });
    addEventListener('pointerup', (e) => { if (on && m < 6 && !isla.rompe(e.clientX, e.clientY)) isla.estalla(); on = isla.agarrado = false; if (e.pointerType !== 'mouse') isla.suelta(); });
    addEventListener('pointercancel', () => { on = isla.agarrado = false; isla.suelta(); });
    // mientras nadie toque nada, el mundo del portfolio va cambiando solo
    const GUION = [['hora', 'atardecer'], ['bioma', 'cerezo'], ['tamano', 5], ['hora', 'dia'], ['bioma', 'desierto'], ['clima', 'nieve'], ['bioma', 'nevado'], ['hora', 'noche'], ['tamano', 3], ['clima', 'despejado'], ['bioma', 'pradera']];
    let g = 0;
    if (!quieto) setInterval(() => {
      if (tocado || document.hidden || isla.enVuelo() || isla.nivel() || !['portfolio', 'p-configurador'].includes(sec.id)) return;
      const [k, v] = GUION[g++ % GUION.length];
      aplica({ [k]: v }, k);
    }, 5200);
  }).catch((e) => { console.warn(e); lienzo.remove(); });
  requestAnimationFrame(() => setTimeout(empieza, 60));
})();
