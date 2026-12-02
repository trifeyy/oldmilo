// miloPack: colores del pack y probador
// Se carga solo en las páginas que lo usan. Lo compartido viene de script.js (window.OM).
(() => {
  const { L, EN, root, reduceMotion, gifts, saveGifts, setAccent, ACCENTS, confetti, isXmas, now } = window.OM || {};
  if (!L) return;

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
})();
