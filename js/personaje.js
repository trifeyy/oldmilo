// Personaje de Minecraft en 3D (Sobre mí)
// Se carga solo en las páginas que lo usan. Lo compartido viene de script.js (window.OM).
(() => {
  const { L, EN, root, reduceMotion, gifts, saveGifts, setAccent, ACCENTS, confetti, isXmas, now } = window.OM || {};
  if (!L) return;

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
    // tambien se gira con las flechas del teclado
    stage.tabIndex = 0;
    stage.setAttribute('role', 'img');
    stage.setAttribute('aria-label', L('Mi personaje de Minecraft en 3D. Usa las flechas para girarlo.', 'My Minecraft character in 3D. Use the arrow keys to spin it.'));
    stage.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: [-18, 0], ArrowRight: [18, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key];
      if (!k) return;
      e.preventDefault(); auto = false; clearTimeout(idle);
      ry += k[0]; rx = Math.max(-35, Math.min(25, rx + k[1])); paint();
      idle = setTimeout(() => { auto = true; }, 2500);
    });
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
})();
