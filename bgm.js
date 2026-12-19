/* Background music: "360 (Arr. For Cello Obligato and String Quartet)" by Peter Gregson — Bridgerton Season 4 */
(() => {
  'use strict';

  const TRACKS = ['ojseFo4Siio', '5JYw1z_VtkM'];
  let trackIdx = 0;
  let player = null;
  let ready = false;
  let playing = false;
  let muted = false;
  let wantsPlay = false;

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
    'border:1px solid rgba(170,129,80,.65)',
    'background:rgba(25,55,95,.86)',
    'color:#fffdf6',
    'font:19px/1 Georgia,serif',
    'display:grid',
    'place-items:center',
    'cursor:pointer',
    'box-shadow:0 6px 18px rgba(25,55,95,.25)',
    'backdrop-filter:blur(6px)',
    '-webkit-backdrop-filter:blur(6px)',
    'transition:transform .2s,background .2s'
  ].join(';');

  const paint = () => {
    const active = playing && !muted;
    button.textContent = active ? '♪' : '♪̸';
    button.setAttribute(
      'aria-label',
      active
        ? 'Pause background music: 360 (Arr. For Cello) by Peter Gregson'
        : 'Play background music: 360 (Arr. For Cello) by Peter Gregson'
    );
    button.setAttribute('aria-pressed', String(active));
  };
  paint();

  // Hidden (but non-zero, non-display:none) YouTube player mount for reliable playback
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
      player.setVolume(75);
      player.playVideo();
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
    if (!playing || muted) {
      muted = false;
      playNow();
    } else {
      muted = true;
      pauseNow();
    }
    paint();
  });

  const onUserGesture = () => {
    if (muted) return;
    wantsPlay = true;
    if (ready && !playing) {
      playNow();
    }
    if (playing) {
      removeEventListener('pointerdown', onUserGesture, true);
      removeEventListener('keydown', onUserGesture, true);
    }
  };

  addEventListener('pointerdown', onUserGesture, true);
  addEventListener('keydown', onUserGesture, true);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pauseNow();
    } else if (wantsPlay && !muted) {
      playNow();
    }
  });

  const prevReady = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => {
    if (typeof prevReady === 'function') {
      try { prevReady(); } catch {}
    }
    const vars = {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
      loop: 1,
      playlist: TRACKS[trackIdx]
    };
    if (location.protocol.startsWith('http')) {
      vars.origin = location.origin;
    }

    player = new window.YT.Player('bgm-yt-player', {
      width: '200',
      height: '200',
      videoId: TRACKS[trackIdx],
      playerVars: vars,
      events: {
        onReady: () => {
          ready = true;
          if (wantsPlay && !muted) playNow();
        },
        onStateChange: (ev) => {
          const YTState = window.YT.PlayerState;
          if (ev.data === YTState.PLAYING) {
            playing = true;
            removeEventListener('pointerdown', onUserGesture, true);
            removeEventListener('keydown', onUserGesture, true);
            paint();
          } else if (ev.data === YTState.PAUSED) {
            playing = false;
            paint();
          } else if (ev.data === YTState.ENDED && !muted) {
            try {
              player.seekTo(0);
              player.playVideo();
            } catch {}
          }
        },
        onError: () => {
          if (trackIdx + 1 < TRACKS.length) {
            trackIdx += 1;
            try {
              player.loadVideoById(TRACKS[trackIdx]);
              if (wantsPlay && !muted) playNow();
              else pauseNow();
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
