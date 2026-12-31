(function (global) {
  'use strict';

  const FW = global.FW;
  const COLOR = FW.COLOR;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function createAudio() {
    const pools = { launch: [], boom: [] };
    const files = { launch: 'audio/烟花发射.mp3', boom: 'audio/爆炸.mp3' };
    Object.keys(files).forEach(function (kind) {
      for (let i = 0; i < 2; i++) {
        try {
          const a = new Audio(files[kind]);
          a.preload = 'auto';
          a.volume = kind === 'boom' ? 0.48 : 0.3;
          pools[kind].push(a);
        } catch (e) {}
      }
    });
    const cursor = { launch: 0, boom: 0 };
    let unlocked = false;
    let on = true;

    function playback(kind) {
      const list = pools[kind];
      if (!unlocked || !on || !list.length) return;
      const a = list[cursor[kind]++ % list.length];
      try {
        a.currentTime = 0;
        const p = a.play();
        if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    }

    return {
      unlock: function () { unlocked = true; },
      launch: function () { playback('launch'); },
      boom: function () { playback('boom'); },
      isOn: function () { return on; },
      setOn: function (v) {
        on = !!v;
        if (!on) Object.keys(pools).forEach(function (k) {
          pools[k].forEach(function (a) { a.pause(); });
        });
      }
    };
  }

  function createCrossYearShow(opts) {
    opts = opts || {};
    const audio = createAudio();
    const fw = FW.createFireworks({
      canvas: opts.fxCanvas,
      maxPixels: 1500000,
      auto: false,
      crisp: !!opts.crisp,
      onLaunch: function () { audio.launch(); },
      onBurst: function () { audio.boom(); }
    });
    const lanterns = global.SkyLanterns.create(opts.lanternCanvas, { red: !!opts.redLanterns, dense: !!opts.lanternDense });
    const particles = global.ParticleText.create(opts.particleCanvas, { clarity: !!opts.particleClarity });
    const shows = Array.isArray(opts.shapes) && opts.shapes.length ? opts.shapes : (global.NEWYEAR_SHOWS || []);

    const onPhase = typeof opts.onPhase === 'function' ? opts.onPhase : function () {};
    const onCountdown = typeof opts.onCountdown === 'function' ? opts.onCountdown : function () {};
    const onCaption = typeof opts.onCaption === 'function' ? opts.onCaption : function () {};

    let timers = [];
    let generation = 0;
    let ambientOn = false;
    let pace = 0;
    let shapeLoopOn = false;
    let shapeCursor = 0;
    let regularStyleCursor = 0;

    function ringShellWords(radius, count, color, life, rot) {
      const pts = [];
      for (let i = 0; i < count; i++) {
        const a = rot + i / count * Math.PI * 2;
        pts.push([Math.sin(a) * radius, Math.cos(a) * radius, color, life]);
      }
      return pts;
    }

    const REGULAR_STYLES = Array.isArray(opts.regularStyles) && opts.regularStyles.length ? opts.regularStyles : [
      function (s) {
        return {
          spreadSize: 325 + s * 86, starLife: 1080 + s * 180, starLifeVariation: 0.1, starDensity: 1.28,
          color: [COLOR.Gold, COLOR.White], glitter: 'light', glitterColor: COLOR.Gold,
          pistil: true, pistilColor: COLOR.Red
        };
      },
      function (s) {
        const rot = Math.random() * Math.PI * 2;
        const shape = ringShellWords(1, 46, COLOR.Gold, 1, rot)
          .concat(ringShellWords(0.58, 22, COLOR.Red, 0.86, -rot * 0.6))
          .concat(ringShellWords(0.17, 9, COLOR.White, 0.72, 0));
        return {
          spreadSize: 300 + s * 86, starLife: 1120 + s * 170, starLifeVariation: 0.08,
          color: COLOR.Gold, shape: shape, shapeSoy: 0, shapeScale: 1,
          glitter: 'light', glitterColor: COLOR.Gold
        };
      },
      function (s) {
        return {
          spreadSize: 300 + s * 80, starLife: 1050 + s * 180, starLifeVariation: 0.14, starDensity: 1.0,
          color: [COLOR.Green, COLOR.Gold], glitter: 'streamer', glitterColor: COLOR.White,
          streamers: true, pistil: true, pistilColor: COLOR.Gold
        };
      },
      function (s) {
        return {
          spreadSize: 310 + s * 82, starLife: 1080 + s * 180, starLifeVariation: 0.12, starDensity: 0.8,
          color: [COLOR.Purple, COLOR.Gold], crossette: true, glitter: 'light', glitterColor: COLOR.White,
          pistil: true, pistilColor: COLOR.Gold
        };
      },
      function (s) {
        return {
          spreadSize: 310 + s * 82, starLife: 1250 + s * 200, starLifeVariation: 0.16, starDensity: 1.02,
          color: [COLOR.Blue, COLOR.White], strobe: true, strobeColor: COLOR.White,
          glitter: 'medium', glitterColor: COLOR.Blue, pistil: true, pistilColor: COLOR.Gold
        };
      },
      function (s) {
        return {
          spreadSize: 300 + s * 80, starLife: 1600 + s * 260, starLifeVariation: 0.2, starDensity: 0.82,
          color: COLOR.Gold, glitter: 'willow', glitterColor: COLOR.Gold,
          pistil: true, pistilColor: COLOR.White
        };
      },
      function (s) {
        return {
          spreadSize: 280 + s * 62, starLife: 1020 + s * 150, starLifeVariation: 0.16, starDensity: 0.56,
          color: [COLOR.Red, COLOR.Gold], floral: true, glitter: 'light', glitterColor: COLOR.Gold,
          pistil: true, pistilColor: COLOR.White
        };
      },
      function (s) {
        return {
          spreadSize: 320 + s * 80, starLife: 800 + s * 130, starLifeVariation: 0.28, starDensity: 0.95,
          color: [COLOR.Red, COLOR.Blue], crackle: true, glitter: 'light', glitterColor: COLOR.Gold,
          pistil: true, pistilColor: COLOR.Gold
        };
      }
    ];

    function later(fn, ms) {
      const id = setTimeout(function () {
        const idx = timers.indexOf(id);
        if (idx >= 0) timers.splice(idx, 1);
        fn();
      }, ms);
      timers.push(id);
      return id;
    }

    function clearTimers() {
      for (let i = 0; i < timers.length; i++) clearTimeout(timers[i]);
      timers = [];
    }

    function viewScale() {
      return clamp(window.innerWidth / 1150, 0.70, 1.15);
    }

    function classicShell(size) {
      const s = size * viewScale();
      const cfg = REGULAR_STYLES[regularStyleCursor++ % REGULAR_STYLES.length](s);
      if (window.innerWidth < 700) {
        cfg.spreadSize *= 0.82;
        if (cfg.starDensity) cfg.starDensity *= 0.8;
      }
      return cfg;
    }

    function shapeStage() {
      const W = window.innerWidth;
      const H = window.innerHeight;
      const narrow = W < 760;
      const topPad = narrow ? 158 : 96;
      const bottomPad = Math.max(88, H * 0.16);
      const space = Math.max(150, H - topPad - bottomPad);
      return {
        x: W * 0.5,
        y: topPad + space * 0.48,
        fit: space * 0.94 / 0.92
      };
    }

    function shapeShell(show, size) {
      const stage = shapeStage();
      const base = (show.spread + size * 45) * viewScale();
      const zoom = typeof opts.shapeScale === 'function' ? opts.shapeScale(window.innerWidth, window.innerHeight) : (opts.shapeScale || 1);
      return {
        spreadSize: Math.min(base, stage.fit),
        starLife: show.life + size * 120,
        starLifeVariation: 0.08,
        color: show.comet,
        keepComet: true,
        shape: show.shape,
        shapeSoy: -0.6,
        shapeScale: zoom,
        glitter: 'light'
      };
    }

    function launchRegular(size, tx, ty) {
      const W = window.innerWidth;
      const H = window.innerHeight;
      const x = tx != null ? clamp(tx, 16, W - 16) : W * (0.14 + Math.random() * 0.72);
      const y = ty != null ? clamp(ty, H * 0.12, H * 0.58) : H * (0.16 + Math.random() * 0.3);
      fw.launch(classicShell(size || (1 + Math.random() * 1.5)), {
        x: x,
        y: y,
        fromX: tx != null ? clamp(tx, W * 0.1, W * 0.9) : W * (0.2 + Math.random() * 0.6),
        fromY: H
      });
    }

    function regularTick(gen) {
      if (gen !== generation || !ambientOn) return;
      launchRegular();
      const wait = pace >= 2 ? (520 + Math.random() * 380) : (pace === 1 ? (900 + Math.random() * 500) : (1350 + Math.random() * 850));
      later(function () { regularTick(gen); }, wait);
    }

    function startAmbient(level) {
      if (ambientOn) return;
      ambientOn = true;
      pace = level ? 2 : 0;
      const gen = generation;
      lanterns.start();
      if (pace >= 2) {
        launchRegular(1.25);
        launchRegular(1.45);
      }
      later(function () { regularTick(gen); }, pace >= 2 ? 260 : 220);
    }

    function launchShape(show, gen, captionDelay, hold) {
      const stage = shapeStage();
      fw.launch(shapeShell(show, 2), {
        x: stage.x,
        y: stage.y,
        fromX: stage.x,
        fromY: window.innerHeight
      });
      if (captionDelay >= 0) {
        later(function () {
          if (gen === generation) onCaption(show.name, hold || 2800);
        }, captionDelay);
      }
    }

    function scheduleShape(gen) {
      if (gen !== generation || !shapeLoopOn || !shows.length) return;
      const show = shows[shapeCursor++ % shows.length];
      launchShape(show, gen, 2700, 2800);
      later(function () { scheduleShape(gen); }, 4400);
    }

    function prelaunchFirstShape(gen) {
      if (!shows.length) return;
      shapeCursor = 1;
      launchShape(shows[0], gen, 2700, 2800);
    }

    function celebrationSalvo(gen) {
      for (let k = 0; k < 6; k++) {
        later(function () {
          if (gen === generation) launchRegular(1.2 + Math.random() * 0.8);
        }, k * 130);
      }
    }

    function startShapePhase(gen) {
      if (gen !== generation) return;
      pace = 2;
      shapeLoopOn = true;
      onPhase('shapes');
      celebrationSalvo(gen);
      if (!shows.length) return;
      if (shapeCursor === 0) {
        scheduleShape(gen);
      } else {
        later(function () { scheduleShape(gen); }, 1850);
      }
    }

    function resetShow() {
      generation++;
      clearTimers();
      ambientOn = false;
      pace = 0;
      shapeLoopOn = false;
      shapeCursor = 0;
      regularStyleCursor = 0;
      fw.clear();
      particles.clear();
    }

    function playFinale() {
      resetShow();
      const gen = generation;
      lanterns.start();
      onPhase('countdown');
      onCountdown(5);
      startAmbient(true);

      const digits = ['5', '4', '3', '2', '1'];
      digits.forEach(function (digit, i) {
        later(function () {
          if (gen !== generation) return;
          particles.setText(digit, { palette: 'countdown', duration: 0.4 });
          onCountdown(5 - i);
        }, i * 1000);
      });

      later(function () {
        if (gen !== generation) return;
        pace = 1;
        particles.setText('2027', { palette: '2027', duration: 0.65 });
        onPhase('2027');
        onCountdown(0);
      }, 5000);

      later(function () {
        if (gen !== generation) return;
        particles.setText('新年快乐', { palette: 'newyear', duration: 0.65 });
        onPhase('newyear');
        prelaunchFirstShape(gen);
      }, 7400);

      later(function () {
        if (gen !== generation) return;
        particles.disperse();
        startShapePhase(gen);
      }, 10000);
    }

    function startAfterMidnight() {
      resetShow();
      const gen = generation;
      lanterns.start();
      startAmbient(true);
      pace = 1;
      particles.setText('2027', { palette: '2027', duration: 0.65 });
      onPhase('2027');

      later(function () {
        if (gen !== generation) return;
        particles.setText('新年快乐', { palette: 'newyear', duration: 0.65 });
        onPhase('newyear');
        prelaunchFirstShape(gen);
      }, 2200);

      later(function () {
        if (gen !== generation) return;
        particles.disperse();
        startShapePhase(gen);
      }, 4600);
    }

    window.addEventListener('pointerdown', function (e) {
      audio.unlock();
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const t = e.target;
      if (t && t.closest && t.closest('button,.title,.countdown,.demo-panel,.hud')) return;
      launchRegular(1 + Math.random() * 1.6, e.clientX, e.clientY);
    }, { passive: true });

    return {
      audio: audio,
      playFinale: playFinale,
      startAmbient: function () { lanterns.start(); startAmbient(false); },
      startAfterMidnight: startAfterMidnight,
      replay: playFinale,
      launchRegularAt: launchRegular,
      stop: function () {
        generation++;
        clearTimers();
        ambientOn = false;
        shapeLoopOn = false;
        fw.stop();
        particles.stop();
        lanterns.stop();
      }
    };
  }

  global.CrossYearShow = { create: createCrossYearShow };
})(typeof window !== 'undefined' ? window : this);
