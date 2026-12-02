// Reproductor de "Mi música" (portada)
// Se carga solo en las páginas que lo usan. Lo compartido viene de script.js (window.OM).
(() => {
  const { L, EN, root, reduceMotion, gifts, saveGifts, setAccent, ACCENTS, confetti, isXmas, now } = window.OM || {};
  if (!L) return;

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
})();
