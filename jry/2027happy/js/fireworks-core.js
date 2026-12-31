(function (global) {
  'use strict';

  const TAU = Math.PI * 2;
  const HALF_PI = Math.PI * 0.5;
  const GRAVITY = 0.9;

  const COLOR = {
    Red: '#ff0043',
    Green: '#14fc56',
    Blue: '#1e7fff',
    Purple: '#e60aff',
    Gold: '#ffbf36',
    White: '#ffffff'
  };
  const INVISIBLE = '_invisible_';
  const COLOR_LIST = Object.values(COLOR);
  const BUCKET_KEYS = COLOR_LIST.concat(INVISIBLE);
  const MAX_STARS = 3400;
  const MAX_SPARKS = 5200;
  const starBuckets = {};
  const sparkBuckets = {};
  BUCKET_KEYS.forEach(k => { starBuckets[k] = []; sparkBuckets[k] = []; });
  const starPool = [];
  const sparkPool = [];
  const flashes = [];
  let starCount = 0;
  let sparkCount = 0;
  const DUMMY_STAR = { onDeath: null };

  let densityScale = 1;
  let hooks = {};

  function randomColorSimple() {
    return COLOR_LIST[(Math.random() * COLOR_LIST.length) | 0];
  }

  let lastRandomColor = '';
  function randomColor(o) {
    o = o || {};
    let c = randomColorSimple();
    let guard = 0;
    if (o.limitWhite && c === COLOR.White && Math.random() < 0.6) c = randomColorSimple();
    if (o.notSame) {
      while (c === lastRandomColor && guard++ < 20) c = randomColorSimple();
    } else if (o.notColor) {
      while (c === o.notColor && guard++ < 20) c = randomColorSimple();
    }
    lastRandomColor = c;
    return c;
  }

  function whiteOrGold() {
    return Math.random() < 0.5 ? COLOR.Gold : COLOR.White;
  }

  function makePistilColor(sc) {
    return (sc === COLOR.White || sc === COLOR.Gold) ? randomColor({ notColor: sc }) : whiteOrGold();
  }

  function addStar(x, y, color, angle, speed, life, sox, soy) {
    if (starCount >= MAX_STARS) return DUMMY_STAR;
    if (!starBuckets[color]) color = COLOR.Gold;
    const s = starPool.pop() || {};
    s.updateFrame = -1;
    s.visible = true;
    s.heavy = false;
    s.x = x;
    s.y = y;
    s.prevX = x;
    s.prevY = y;
    s.color = color;
    s.speedX = Math.sin(angle) * speed + (sox || 0);
    s.speedY = Math.cos(angle) * speed + (soy || 0);
    s.life = life;
    s.fullLife = life;
    s.spinAngle = Math.random() * TAU;
    s.spinSpeed = 0.8;
    s.spinRadius = 0;
    s.sparkFreq = 0;
    s.sparkSpeed = 1;
    s.sparkTimer = 0;
    s.sparkColor = color;
    s.sparkLife = 750;
    s.sparkLifeVariation = 0.25;
    s.strobe = false;
    s.strobeFreq = 0;
    s.onDeath = null;
    s.secondColor = null;
    s.transitionTime = 0;
    s.colorChanged = false;
    s.crackleColor = null;
    starBuckets[color].push(s);
    starCount++;
    return s;
  }

  function addSpark(x, y, color, angle, speed, life) {
    if (sparkCount >= MAX_SPARKS) return;
    if (!sparkBuckets[color]) color = COLOR.Gold;
    const p = sparkPool.pop() || {};
    p.x = x;
    p.y = y;
    p.prevX = x;
    p.prevY = y;
    p.color = color;
    p.speedX = Math.sin(angle) * speed;
    p.speedY = Math.cos(angle) * speed;
    p.life = life;
    sparkBuckets[color].push(p);
    sparkCount++;
  }

  function addFlash(x, y, radius) {
    if (flashes.length > 8) return;
    flashes.push({ x: x, y: y, radius: radius });
  }

  function createArc(start, len, count, rnd, fn) {
    const step = len / count;
    const end = start + len - step * 0.5;
    const dir = end > start ? 1 : -1;
    for (let a = start; dir > 0 ? a < end : a > end; a += step * dir) {
      fn(a + Math.random() * step * rnd);
    }
  }

  function createBurst(count, fn, sa, al) {
    sa = sa || 0;
    al = al || TAU;
    const R = 0.5 * Math.sqrt(count / Math.PI);
    const C = 2 * R * Math.PI;
    const CH = C / 2;
    for (let i = 0; i <= CH; i++) {
      const ra = i / CH * HALF_PI;
      const rs = Math.cos(ra);
      const pr = C * rs;
      const pa = pr * (al / TAU);
      const ai = TAU / pr;
      const ao = Math.random() * ai + sa;
      const mo = ai * 0.33;
      for (let j = 0; j < pa; j++) {
        fn(ai * j + ao + Math.random() * mo, rs);
      }
    }
  }

  function effectCrossette(s) {
    createArc(Math.random() * HALF_PI, TAU, 4, 0.5, a => {
      addStar(s.x, s.y, s.color, a, Math.random() * 0.6 + 0.75, 600);
    });
  }

  function effectFloral(s) {
    createBurst(12, (a, sm) => {
      addStar(s.x, s.y, s.color, a, sm * 2.4, 1000 + Math.random() * 300, s.speedX, s.speedY);
    });
    addFlash(s.x, s.y, 46);
  }

  function effectFallingLeaf(s) {
    createBurst(7, (a, sm) => {
      const n = addStar(s.x, s.y, INVISIBLE, a, sm * 2.4, 2400 + Math.random() * 600, s.speedX, s.speedY);
      n.sparkColor = COLOR.Gold;
      n.sparkFreq = 144;
      n.sparkSpeed = 0.28;
      n.sparkLife = 750;
      n.sparkLifeVariation = 3.2;
    });
    addFlash(s.x, s.y, 46);
  }

  function effectCrackle(s) {
    const cc = s.crackleColor || COLOR.Gold;
    const arr = Array.isArray(cc) ? cc : [cc];
    createArc(0, TAU, 24, 1.8, a => {
      addSpark(s.x, s.y, arr[(Math.random() * arr.length) | 0], a, Math.pow(Math.random(), 0.45) * 2.4, 300 + Math.random() * 200);
    });
  }

  function parseShape(str, paletteMap) {
    const cm = paletteMap || { W: COLOR.White, G: COLOR.Gold, B: COLOR.Blue, P: COLOR.Purple, R: COLOR.Red };
    const out = [];
    const parts = str.split(';');
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i].split(',');
      if (p.length < 3) continue;
      out.push([(+p[0]) / 1000, (+p[1]) / 1000, cm[p[2]] || COLOR.Gold, (+p[3]) || 1]);
    }
    return out;
  }

  function shapeFromText(text, opt) {
    opt = opt || {};
    const fontSize = opt.fontSize || 92;
    const pad = 10;
    const cvs = document.createElement('canvas');
    const c = cvs.getContext('2d', { willReadFrequently: true });
    const font = (opt.weight || 900) + ' ' + fontSize + 'px ' +
      (opt.font || '"STKaiti","KaiTi","STSong","SimSun","Microsoft YaHei",serif');
    c.font = font;
    const w = Math.ceil(c.measureText(text).width) + pad * 2;
    const h = Math.ceil(fontSize * 1.32) + pad * 2;
    cvs.width = w;
    cvs.height = h;
    c.font = font;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    c.fillText(text, w / 2, h / 2);

    const data = c.getImageData(0, 0, w, h).data;
    const step = opt.step || 4;
    const raw = [];
    let maxAbs = 1;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        if (data[(y * w + x) * 4 + 3] > 120) {
          const px = x - w / 2;
          const py = y - h / 2;
          raw.push(px, py);
          if (Math.abs(px) > maxAbs) maxAbs = Math.abs(px);
          if (Math.abs(py) > maxAbs) maxAbs = Math.abs(py);
        }
      }
    }

    const span = opt.span || 0.6;
    const k = span / maxAbs;
    const palette = opt.palette || [COLOR.Gold];
    const out = [];
    for (let i = 0; i < raw.length; i += 2) {
      const px = raw[i] * k;
      const py = raw[i + 1] * k;
      const idx = i / 2;
      const color = typeof opt.colorFn === 'function'
        ? opt.colorFn(px, py, idx)
        : palette[idx % palette.length];
      out.push([px, py, color, opt.life || 1]);
    }
    return out;
  }

  function addCrackleHalo(shape, opt) {
    opt = opt || {};
    const n = opt.count || 78;
    const radius = opt.radius || 1.12;
    const colors = opt.colors || [COLOR.Red, COLOR.Gold, COLOR.Purple, COLOR.Green, COLOR.Blue];
    for (let i = 0; i < n; i++) {
      const t = i / n * TAU + (Math.random() - 0.5) * 0.06;
      const rad = radius + (i % 3 === 0 ? 0.12 : 0) + (i % 3 === 1 ? 0.24 : 0) + Math.random() * 0.05;
      const color = colors[i % colors.length];
      shape.push([
        Math.cos(t) * rad,
        Math.sin(t) * rad,
        color,
        0.42 + Math.random() * 0.32,
        [color, colors[(i + 1) % colors.length]]
      ]);
    }
    return shape;
  }

  class Shell {
    constructor(opt) {
      Object.assign(this, opt);
      this.starLifeVariation = opt.starLifeVariation || 0.125;
      this.color = opt.color || randomColor();
      this.glitterColor = opt.glitterColor || this.color;
      if (!this.starCount) {
        const d = (opt.starDensity || 1) * densityScale;
        const ss = this.spreadSize / 54;
        this.starCount = Math.max(6, ss * ss * d);
      }
    }

    launch(toX, toY, fromX, fromY) {
      const x0 = fromX == null ? toX : fromX;
      const y0 = fromY == null ? toY : fromY;
      const dy = Math.max(40, y0 - toY);
      const lv = Math.pow(dy * 0.04, 0.64);
      const cometColor = (typeof this.color === 'string' && this.color !== 'random') ? this.color : COLOR.White;
      const c = addStar(
        x0, y0, cometColor,
        Math.PI,
        lv * (this.horsetail ? 1.2 : 1),
        lv * (this.horsetail ? 100 : 400)
      );
      if (c === DUMMY_STAR) return;
      c.heavy = true;
      c.spinRadius = 0.32 + Math.random() * 0.53;
      c.sparkFreq = 20;
      c.sparkLife = 320;
      c.sparkLifeVariation = 3;
      if (this.glitter === 'willow' || this.fallingLeaves) {
        c.sparkFreq = 15;
        c.sparkSpeed = 0.5;
        c.sparkLife = 500;
      }
      if (this.color === INVISIBLE) c.sparkColor = COLOR.Gold;
      if (Math.random() > 0.4 && !this.horsetail && !this.keepComet) {
        c.secondColor = INVISIBLE;
        c.transitionTime = Math.pow(Math.random(), 1.5) * 700 + 500;
      }
      c.onDeath = cc => {
        this.burst(cc.x, cc.y);
      };
    }

    notify(x, y) {
      if (!this._silent && hooks.onBurst) hooks.onBurst(x, y, this);
    }

    burst(x, y) {
      this.notify(x, y);
      if (this.shape) {
        this.burstShape(x, y);
        return;
      }
      const sp = this.spreadSize / 96;
      let color;
      let onDeath = null;
      let sf = 0, ss = 1, sl = 750, slv = 0.25;

      if (this.crossette) onDeath = effectCrossette;
      if (this.crackle) onDeath = effectCrackle;
      if (this.floral) onDeath = effectFloral;
      if (this.fallingLeaves) onDeath = effectFallingLeaf;

      if (this.glitter === 'light') { sf = 400; ss = 0.3; sl = 300; slv = 2; }
      else if (this.glitter === 'medium') { sf = 200; ss = 0.44; sl = 700; slv = 2; }
      else if (this.glitter === 'heavy') { sf = 80; ss = 0.8; sl = 1400; slv = 2; }
      else if (this.glitter === 'thick') { sf = 16; ss = 1.5; sl = 1400; slv = 3; }
      else if (this.glitter === 'streamer') { sf = 32; ss = 1.05; sl = 620; slv = 2; }
      else if (this.glitter === 'willow') { sf = 60; ss = 0.9; sl = 2500; slv = 3; }

      const sis = this.spreadSize / 1800;
      const fac = (angle, sm) => {
        const s = addStar(
          x, y, color || randomColor(), angle, sm * sp,
          this.starLife + Math.random() * this.starLife * this.starLifeVariation,
          this.horsetail ? (this.comet && this.comet.speedX) : 0,
          this.horsetail ? (this.comet && this.comet.speedY) : -sis
        );
        if (s === DUMMY_STAR) return;
        if (this.secondColor) {
          s.transitionTime = this.starLife * (Math.random() * 0.05 + 0.32);
          s.secondColor = this.secondColor;
        }
        if (this.strobe) {
          s.transitionTime = this.starLife * (Math.random() * 0.08 + 0.46);
          s.strobe = true;
          s.strobeFreq = Math.random() * 20 + 40;
          if (this.strobeColor) s.secondColor = this.strobeColor;
        }
        s.onDeath = onDeath;
        if (this.glitter) {
          s.sparkFreq = sf;
          s.sparkSpeed = ss;
          s.sparkLife = sl;
          s.sparkLifeVariation = slv;
          s.sparkColor = this.glitterColor;
          s.sparkTimer = Math.random() * sf;
        }
      };

      if (typeof this.color === 'string') {
        color = this.color === 'random' ? null : this.color;
        if (this.ring) {
          const rs = Math.random() * Math.PI;
          const rsq = Math.pow(Math.random(), 2) * 0.85 + 0.15;
          createArc(0, TAU, this.starCount, 0, a => {
            const ix = Math.sin(a) * sp * rsq;
            const iy = Math.cos(a) * sp;
            const ns = Math.sqrt(ix * ix + iy * iy);
            const na = Math.atan2(ix, iy) + rs;
            const s = addStar(x, y, color, na, ns, this.starLife + Math.random() * this.starLife * this.starLifeVariation);
            if (s === DUMMY_STAR) return;
            if (this.glitter) {
              s.sparkFreq = sf;
              s.sparkSpeed = ss;
              s.sparkLife = sl;
              s.sparkLifeVariation = slv;
              s.sparkColor = this.glitterColor;
              s.sparkTimer = Math.random() * sf;
            }
          });
        } else {
          createBurst(this.starCount, fac);
        }
      } else if (Array.isArray(this.color)) {
        color = this.color[0];
        createBurst(this.starCount / 2, fac);
        color = this.color[1];
        createBurst(this.starCount / 2, fac);
      }

      if (this.pistil) {
        const inner = new Shell({
          _silent: true,
          spreadSize: this.spreadSize * 0.5,
          starLife: this.starLife * 0.6,
          starLifeVariation: this.starLifeVariation,
          starDensity: 1.4,
          color: this.pistilColor,
          glitter: 'light',
          glitterColor: this.pistilColor === COLOR.Gold ? COLOR.Gold : COLOR.White
        });
        inner.burst(x, y);
      }
      if (this.streamers) {
        const inner = new Shell({
          _silent: true,
          spreadSize: this.spreadSize * 0.9,
          starLife: this.starLife * 0.8,
          starLifeVariation: this.starLifeVariation,
          starCount: Math.floor(Math.max(6, this.spreadSize / 45)),
          color: COLOR.White,
          glitter: 'streamer'
        });
        inner.burst(x, y);
      }
      addFlash(x, y, this.spreadSize / 4);
    }

    burstShape(x, y) {
      const k = this.spreadSize / 96 * (this.shapeScale || 1);
      let sf = 0, ss = 1, sl = 750, slv = 0.25;
      if (this.glitter === 'light') { sf = 400; ss = 0.3; sl = 300; slv = 2; }
      else if (this.glitter === 'medium') { sf = 200; ss = 0.44; sl = 700; slv = 2; }
      else if (this.glitter === 'heavy') { sf = 80; ss = 0.8; sl = 1400; slv = 2; }
      else if (this.glitter === 'thick') { sf = 16; ss = 1.5; sl = 1400; slv = 3; }
      else if (this.glitter === 'streamer') { sf = 32; ss = 1.05; sl = 620; slv = 2; }
      else if (this.glitter === 'willow') { sf = 60; ss = 0.9; sl = 2500; slv = 3; }

      const soy = this.shapeSoy || 0;
      const lifeVar = this.starLifeVariation || 0;
      const shape = this.shape;
      const fallbackColor = (typeof this.color === 'string' && this.color !== 'random') ? this.color : COLOR.Gold;
      for (let i = 0; i < shape.length; i++) {
        const p = shape[i];
        const px = p[0];
        const py = p[1];
        const dist = Math.sqrt(px * px + py * py);
        const s = addStar(
          x, y, p[2] || fallbackColor,
          Math.atan2(px, py),
          dist * k,
          this.starLife * (p[3] || 1) * (1 + Math.random() * lifeVar),
          0, soy
        );
        if (s === DUMMY_STAR) continue;
        if (p[4]) {
          s.onDeath = effectCrackle;
          s.crackleColor = p[4];
        }
        if (this.glitter) {
          s.sparkFreq = sf;
          s.sparkSpeed = ss;
          s.sparkLife = sl;
          s.sparkLifeVariation = slv;
          s.sparkColor = p[2] === COLOR.White ? COLOR.Gold : (p[2] || fallbackColor);
          s.sparkTimer = Math.random() * sf;
        }
      }
      addFlash(x, y, this.spreadSize / 4);
    }
  }

  function createFireworks(opts) {
    const canvas = opts.canvas;
    const ctx = canvas.getContext('2d');
    const maxPixels = opts.maxPixels || 1400000;
    const crisp = !!opts.crisp;

    let W = 1, H = 1, dpr = 1;
    let running = false;
    let paused = false;
    let rafId = 0;
    let lastTime = 0;
    let frameNo = 0;
    let resizeQueued = false;

    let qLevel = 2;
    let frameAvg = 16.7;
    let statFrames = 0;
    const QUALITY = [0.55, 0.78, 1];

    let launchIndex = 0;
    let nextLaunchAt = 0;
    const autoOn = opts.auto !== false && typeof opts.createShell === 'function';

    hooks = {
      onLaunch: opts.onLaunch || null,
      onBurst: opts.onBurst || null
    };

    function resize() {
      W = Math.max(1, window.innerWidth);
      H = Math.max(1, window.innerHeight);
      const rawDpr = window.devicePixelRatio || 1;
      dpr = Math.min(rawDpr, 2, Math.sqrt(maxPixels / (W * H)));
      dpr = Math.max(0.6, dpr);
      const cw = Math.max(1, Math.round(W * dpr));
      const ch = Math.max(1, Math.round(H * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
    }

    function queueResize() {
      if (resizeQueued) return;
      resizeQueued = true;
      const run = () => { resizeQueued = false; resize(); };
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
      else setTimeout(run, 30);
    }

    function launch(cfg, target) {
      if (!cfg) return null;
      const shell = cfg instanceof Shell ? cfg : new Shell(cfg);
      let tx, ty, fx, fy;
      if (target && target.x != null && target.y != null) {
        tx = target.x;
        ty = target.y;
        fx = target.fromX != null ? target.fromX : tx;
        fy = target.fromY != null ? target.fromY : H;
      } else {
        tx = W * (0.16 + Math.random() * 0.68);
        ty = H * (0.14 + Math.random() * 0.32);
        fx = tx;
        fy = H;
      }
      tx = Math.max(12, Math.min(W - 12, tx));
      ty = Math.max(44, Math.min(H * 0.68, ty));
      fx = Math.max(0, Math.min(W, fx));
      shell.launch(tx, ty, fx, fy);
      if (opts.onLaunch) opts.onLaunch(shell, { x: fx, y: ty, index: launchIndex });
      return shell;
    }

    function nextInterval() {
      let base = opts.interval || 2200;
      if (typeof base === 'function') base = base(launchIndex);
      const slow = qLevel === 2 ? 1 : (qLevel === 1 ? 1.3 : 1.75);
      return base * (0.82 + Math.random() * 0.36) * slow;
    }

    function step(ms) {
      frameNo++;
      const sp = ms / 16.6667;
      const g = ms / 1000 * GRAVITY;
      const drag = 1 - (1 - 0.98) * sp;
      const dragHeavy = 1 - (1 - 0.992) * sp;
      const dragSpark = 1 - (1 - 0.9) * sp;

      for (let k = 0; k < BUCKET_KEYS.length; k++) {
        const col = BUCKET_KEYS[k];
        const bucket = starBuckets[col];

        for (let i = bucket.length - 1; i >= 0; i--) {
          const s = bucket[i];
          if (s.updateFrame === frameNo) continue;
          s.updateFrame = frameNo;
          s.life -= ms;

          if (s.life <= 0) {
            bucket.splice(i, 1);
            starCount--;
            const cb = s.onDeath;
            s.onDeath = null;
            if (cb) cb(s);
            s.onDeath = null;
            starPool.push(s);
            continue;
          }

          const br = Math.sqrt(s.life / s.fullLife);
          const bri = 1 - br;
          s.prevX = s.x;
          s.prevY = s.y;
          s.x += s.speedX * sp;
          s.y += s.speedY * sp;
          if (!s.heavy) {
            s.speedX *= drag;
            s.speedY *= drag;
          } else {
            s.speedX *= dragHeavy;
            s.speedY *= dragHeavy;
          }
          s.speedY += g;

          if (s.spinRadius) {
            s.spinAngle += s.spinSpeed * sp;
            s.x += Math.sin(s.spinAngle) * s.spinRadius * sp;
            s.y += Math.cos(s.spinAngle) * s.spinRadius * sp;
          }

          if (s.sparkFreq) {
            s.sparkTimer -= ms;
            while (s.sparkTimer < 0) {
              s.sparkTimer += s.sparkFreq * 0.75 + s.sparkFreq * bri * 4;
              addSpark(
                s.x, s.y, s.sparkColor,
                Math.random() * TAU,
                Math.random() * s.sparkSpeed * br,
                s.sparkLife * 0.8 + Math.random() * s.sparkLifeVariation * s.sparkLife
              );
            }
          }

          if (s.life < s.transitionTime) {
            if (s.secondColor && !s.colorChanged) {
              s.colorChanged = true;
              s.color = s.secondColor;
              bucket.splice(i, 1);
              starBuckets[s.secondColor].push(s);
              if (s.secondColor === INVISIBLE) s.sparkFreq = 0;
            }
            if (s.strobe) s.visible = Math.floor(s.life / s.strobeFreq) % 3 === 0;
          }
        }

        const sparks = sparkBuckets[col];
        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i];
          p.life -= ms;
          if (p.life <= 0) {
            sparks.splice(i, 1);
            sparkCount--;
            sparkPool.push(p);
            continue;
          }
          p.prevX = p.x;
          p.prevY = p.y;
          p.x += p.speedX * sp;
          p.y += p.speedY * sp;
          p.speedX *= dragSpark;
          p.speedY *= dragSpark;
          p.speedY += g;
        }
      }
    }

    function render(ms) {
      const sp = ms / 16.6667;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(0,0,0,' + (1 - Math.pow(crisp ? 0.825 : 0.82, sp)) + ')';
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = 'lighter';

      while (flashes.length) {
        const f = flashes.pop();
        const gr = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        gr.addColorStop(0.02, 'rgba(255,255,255,0.95)');
        gr.addColorStop(0.13, 'rgba(255,180,90,0.22)');
        gr.addColorStop(0.34, 'rgba(255,140,40,0.10)');
        gr.addColorStop(1, 'rgba(255,120,20,0)');
        ctx.fillStyle = gr;
        ctx.fillRect(f.x - f.radius, f.y - f.radius, f.radius * 2, f.radius * 2);
      }

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (crisp) {
        ctx.lineWidth = 3;
        for (let k = 0; k < COLOR_LIST.length; k++) {
          const col = COLOR_LIST[k];
          const list = starBuckets[col];
          if (!list.length) continue;
          ctx.beginPath();
          for (let i = 0; i < list.length; i++) {
            const s = list[i];
            if (!s.visible) continue;
            ctx.moveTo(s.prevX, s.prevY);
            ctx.lineTo(s.x, s.y);
          }
          ctx.strokeStyle = col;
          ctx.stroke();
        }
      } else {
        for (let k = 0; k < COLOR_LIST.length; k++) {
          const col = COLOR_LIST[k];
          const list = starBuckets[col];
          if (!list.length) continue;
          ctx.beginPath();
          for (let i = 0; i < list.length; i++) {
            const s = list[i];
            if (!s.visible) continue;
            ctx.moveTo(s.prevX, s.prevY);
            ctx.lineTo(s.x, s.y);
          }
          ctx.strokeStyle = col;
          ctx.globalAlpha = 0.22;
          ctx.lineWidth = 6.5;
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.lineWidth = 2.4;
          ctx.stroke();
        }
      }

      ctx.lineCap = 'butt';
      ctx.lineWidth = crisp ? 2 : 1.6;
      for (let k = 0; k < COLOR_LIST.length; k++) {
        const col = COLOR_LIST[k];
        const sparks = sparkBuckets[col];
        if (!sparks.length) continue;
        ctx.beginPath();
        for (let i = 0; i < sparks.length; i++) {
          const p = sparks[i];
          ctx.moveTo(p.prevX, p.prevY);
          ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = col;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      if (!running) return;
      rafId = requestAnimationFrame(frame);
      if (paused) return;
      if (!lastTime) { lastTime = now; return; }

      let dt = now - lastTime;
      lastTime = now;
      if (dt > 50) dt = 50;
      if (dt <= 0) return;

      frameAvg += (dt - frameAvg) * 0.05;
      if (++statFrames >= 45) {
        statFrames = 0;
        if (frameAvg > 23 && qLevel > 0) {
          qLevel--;
          densityScale = QUALITY[qLevel];
        } else if (frameAvg < 15 && qLevel < 2) {
          qLevel++;
          densityScale = QUALITY[qLevel];
        }
      }

      if (autoOn) {
        if (!nextLaunchAt) nextLaunchAt = now + 320;
        if (now >= nextLaunchAt) {
          const size = 1 + Math.random() * 2;
          const cfg = opts.createShell(launchIndex, size);
          if (cfg) {
            const tgt = opts.pickTarget ? opts.pickTarget(launchIndex, size) : null;
            launch(cfg, tgt);
          }
          launchIndex++;
          nextLaunchAt = now + nextInterval();
        }
      }

      step(dt);
      render(dt);
    }

    function start() {
      if (running) return;
      running = true;
      lastTime = 0;
      rafId = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
    }

    function clear() {
      BUCKET_KEYS.forEach(k => {
        starBuckets[k].length = 0;
        sparkBuckets[k].length = 0;
      });
      starCount = 0;
      sparkCount = 0;
      flashes.length = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    window.addEventListener('resize', queueResize, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        paused = true;
      } else {
        paused = false;
        lastTime = 0;
      }
    });

    densityScale = QUALITY[qLevel];
    resize();
    start();

    return {
      launch: launch,
      start: start,
      stop: stop,
      clear: clear,
      resize: resize,
      canvas: canvas,
      get quality() { return qLevel; },
      get frameTime() { return frameAvg; }
    };
  }

  global.FW = {
    COLOR: COLOR,
    INVISIBLE: INVISIBLE,
    TAU: TAU,
    randomColor: randomColor,
    randomColorSimple: randomColorSimple,
    whiteOrGold: whiteOrGold,
    makePistilColor: makePistilColor,
    parseShape: parseShape,
    shapeFromText: shapeFromText,
    addCrackleHalo: addCrackleHalo,
    createFireworks: createFireworks
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = global.FW;
})(typeof window !== 'undefined' ? window : this);