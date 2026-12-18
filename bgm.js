/* Background music: "360 (Arr. For Cello Obligato and String Quartet)" by Peter Gregson */
(() => {
  'use strict';

  const TRACKS = ['ojseFo4Siio', '5JYw1z_VtkM'];
  let trackIdx = 0;
  let player = null;
  let ready = false;
  let started = false;
  let muted = false;
  let wantsPlay = false;

  // Floating toggle button matching Chapel Bells aesthetic
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'bgm-toggle';
  button.className = 'bgm-toggle';
  button.title = '360 (Arr. For Cello) — Peter Gregson';
  button.style.cssText = [
    'position:fixed',
    'right:16px',
    'bottom:16px',
    'z-index:2147483000',
    'width:44px',
    'height:44px',
    'border-radius:50%',
    'border:1px solid rgba(255,253,246,.55)',
    'background:rgba(25,55,95,.82)',
    'color:#fffdf6',
    'font:19px/1 Georgia,serif',
    'display:grid',
    'place-items:center',
    'cursor:pointer',
    'box-shadow:0 6px 18px rgba(25,55,95,.24)',
    'backdrop-filter:blur(6px)',
    '-webkit-backdrop-filter:blur(6px)',
    'transition:transform .2s,background .2s'
  ].join(';');

  const paint = () => {
    const playing = started && !muted;
    button.textContent = playing ? '♪' : '♪̸';
    button.setAttribute(
      'aria-label',
      playing
        ? 'Pause background music: 360 (Arr. For Cello) by Peter Gregson'
        : 'Play background music: 360 (Arr. For Cello) by Peter Gregson'
    );
    button.setAttribute('aria-pressed', String(playing));
  };
  paint();

  // Hidden (but non-zero, non-display:none) YouTube player mount for reliable browser playback
  const wrap = document.createElement('div');
  wrap.setAttribute('aria-hidden', 'true');
  wrap.style.cssText =
    'position:fixed;right:0;bottom:0;width:200px;height:200px;opacity:.001;pointer-events:none;overflow:hidden;z-index:-1';
  const host = document.createElement('div');
  host.id = 'bgm-yt-player';
  wrap.appendChild(host);

  const playNow = () => {
    if (!player || !ready) return;
    try {
      player.unMute();
      player.setVolume(72);
      player.playVideo();
      started = true;
      muted = false;
      paint();
    } catch {}
  };

  const pauseNow = () => {
    if (!player || !ready) return;
    try {
      player.pauseVideo();
    } catch {}
  };

  button.addEventListener('click', (e) => {
    e.stopPropagation();
    wantsPlay = true;
    if (!started || muted) {
      muted = false;
      started = true;
      playNow();
    } else {
      muted = true;
      pauseNow();
    }
    paint();
  });

  const onFirstGesture = () => {
    if (wantsPlay) return;
    wantsPlay = true;
    started = true;
    muted = false;
    removeEventListener('pointerdown', onFirstGesture, true);
    removeEventListener('keydown', onFirstGesture, true);
    playNow();
    paint();
  };

  addEventListener('pointerdown', onFirstGesture, true);
  addEventListener('keydown', onFirstGesture, true);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pauseNow();
    } else if (started && !muted) {
      playNow();
    }
  });

  window.onYouTubeIframeAPIReady = () => {
    player = new window.YT.Player('bgm-yt-player', {
      width: '200',
      height: '200',
      videoId: TRACKS[trackIdx],
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
        loop: 1,
        playlist: TRACKS[trackIdx]
      },
      events: {
        onReady: () => {
          ready = true;
          if (wantsPlay && !muted) playNow();
        },
        onStateChange: (ev) => {
          if (ev.data === window.YT.PlayerState.ENDED && !muted) {
            try {
              player.seekTo(0);
              player.playVideo();
            } catch {}
          }
          if (ev.data === window.YT.PlayerState.PLAYING) {
            started = true;
            if (!muted) paint();
          }
        },
        onError: () => {
          if (trackIdx + 1 < TRACKS.length) {
            trackIdx += 1;
            const nextId = TRACKS[trackIdx];
            try {
              player.loadPlaylist({ list: [nextId], index: 0 });
              if (wantsPlay && !muted) playNow();
            } catch {}
          }
        }
      }
    });
  };

  const mount = () => {
    document.body.appendChild(wrap);
    document.body.appendChild(button);
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    document.head.appendChild(tag);
  };

  if (document.body) mount();
  else addEventListener('DOMContentLoaded', mount);
})();
