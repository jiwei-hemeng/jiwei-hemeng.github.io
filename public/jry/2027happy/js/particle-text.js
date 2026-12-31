(function (global) {
  const TAU = Math.PI * 2;

  function clamp(v, a, b) {
    return v < a ? a : (v > b ? b : v);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  const RAW_PALETTES = {
    countdown: ['#ffe7ab', '#fff8dd', '#ffcc54', '#ff7248', '#fff1c2'],
    '2027': ['#ffd88a', '#fff8dd', '#7ed6ff', '#ffbf36', '#ffffff'],
    newyear: ['#ffd88a', '#ff5a3c', '#fff8dd', '#ffbf36', '#ffe7ab']
  };

  const glowSprites = {};

  function getGlowSprite(rgb) {
    if (glowSprites[rgb]) return glowSprites[rgb];
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(' + rgb + ',1)');
    grd.addColorStop(0.2, 'rgba(' + rgb + ',0.86)');
    grd.addColorStop(0.46, 'rgba(' + rgb + ',0.3)');
    grd.addColorStop(0.75, 'rgba(' + rgb + ',0.07)');
    grd.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    glowSprites[rgb] = c;
    return c;
  }

  const PALETTES = {};
  Object.keys(RAW_PALETTES).forEach(function (key) {
    PALETTES[key] = RAW_PALETTES[key].map(function (hex) {
      const n = parseInt(hex.slice(1), 16);
      const r = (n >> 16) & 255;
      const g = (n >> 8) & 255;
      const b = n & 255;
      const str = r + ',' + g + ',' + b;
      return { str: str, sprite: getGlowSprite(str) };
    });
  });

  const CLARITY_RAW = {
    countdown: ['#ffe7ab', '#fff8dd', '#ffcc54', '#ff8a52', '#fff1c2'],
    '2027': ['#ffe2a0', '#fff8dd', '#ffcf6a', '#9fe1ff', '#ffffff', '#ffcf6a'],
    newyear: ['#ffe2a0', '#fff8dd', '#ffbf36', '#ffffff', '#ffb36a', '#ffe7ab']
  };

  const CLARITY_PALETTES = {};
  Object.keys(CLARITY_RAW).forEach(function (key) {
    CLARITY_PALETTES[key] = CLARITY_RAW[key].map(function (hex) {
      const n = parseInt(hex.slice(1), 16);
      const r = (n >> 16) & 255;
      const g = (n >> 8) & 255;
      const b = n & 255;
      const str = r + ',' + g + ',' + b;
      return { str: str, sprite: getGlowSprite(str) };
    });
  });

  const sampleCanvas = document.createElement('canvas');
  const sctx = sampleCanvas.getContext('2d', { willReadFrequently: true });

  function isDigits(text) {
    return /^[0-9]+$/.test(text);
  }

  function getLines(text, W) {
    if (W < 700 && text.length === 4 && !isDigits(text)) {
      return [text.slice(0, 2), text.slice(2)];
    }
    return [text];
  }

  function fontFor(text, dense) {
    if (isDigits(text)) {
      if (text.length === 1) {
        return '700 160px "Arial","Microsoft YaHei",sans-serif';
      }
      return '900 160px "Arial Black","Impact","Microsoft YaHei",sans-serif';
    }
    if (dense) {
      return '900 160px "Microsoft YaHei","PingFang SC","Noto Sans SC","Heiti SC",sans-serif';
    }
    return '700 160px "STKaiti","KaiTi","STSong","SimSun","Microsoft YaHei",serif';
  }

  function centerYFor(text, W, H) {
    const lines = getLines(text, W);
    if (W < 700) return H * (lines.length > 1 ? 0.39 : 0.385);
    return H * 0.385;
  }

  function sampleTargets(text, count, W, H, dense) {
    const lines = getLines(text, W);
    const fontSize = 160;
    const lineH = fontSize * 1.06;
    const pad = 18;
    const font = fontFor(text, dense);

    sctx.font = font;
    let maxW = 0;
    for (let i = 0; i < lines.length; i++) {
      maxW = Math.max(maxW, sctx.measureText(lines[i]).width);
    }

    const cw = Math.ceil(maxW) + pad * 2;
    const ch = Math.ceil(lineH * lines.length) + pad * 2;
    sampleCanvas.width = cw;
    sampleCanvas.height = ch;

    sctx.font = font;
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillStyle = '#ffffff';
    for (let i = 0; i < lines.length; i++) {
      sctx.fillText(lines[i], cw / 2, pad + lineH * (i + 0.5));
    }

    const img = sctx.getImageData(0, 0, cw, ch).data;
    const raw = [];
    const step = dense ? 1 : (isDigits(text) ? 3 : 2);
    for (let y = 0; y < ch; y += step) {
      for (let x = 0; x < cw; x += step) {
        if (img[(y * cw + x) * 4 + 3] > 120) {
          raw.push([x - cw / 2, y - ch / 2]);
        }
      }
    }

    if (!raw.length) raw.push([0, 0]);

    for (let i = raw.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = raw[i];
      raw[i] = raw[j];
      raw[j] = tmp;
    }

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < raw.length; i++) {
      const p = raw[i];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }

    const bw = Math.max(1, maxX - minX);
    const bh = Math.max(1, maxY - minY);
    let maxTextW;
    let maxTextH;
    if (dense) {
      maxTextW = isDigits(text) ? (W < 700 ? W * 0.87 : W * 0.62) : (W < 700 ? W * 0.93 : W * 0.74);
      maxTextH = H * (lines.length > 1 ? 0.37 : (W < 700 ? 0.28 : 0.34));
    } else {
      if (isDigits(text)) {
        maxTextW = W < 700 ? W * 0.88 : W * 0.54;
      } else {
        maxTextW = W < 700 ? W * 0.9 : W * 0.62;
      }
      maxTextH = H * (lines.length > 1 ? 0.30 : (W < 700 ? 0.27 : 0.27));
    }
    const scale = Math.min(maxTextW / bw, maxTextH / bh);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const centerX = W / 2;
    const centerY = centerYFor(text, W, H);

    const pts = [];
    for (let i = 0; i < count; i++) {
      const r = raw[i % raw.length];
      let jx = 0, jy = 0;
      if (i >= raw.length) {
        jx = (Math.random() - 0.5) * 2.2;
        jy = (Math.random() - 0.5) * 2.2;
      }
      pts.push({
        x: centerX + (r[0] - cx) * scale + jx,
        y: centerY + (r[1] - cy) * scale + jy
      });
    }
    return pts;
  }

  function createParticleText(canvas, options) {
    options = options || {};
    const clarity = !!options.clarity;
    const ctx = canvas.getContext('2d');
    let W = 1, H = 1, dpr = 1;
    let particles = [];
    let mode = 'idle';
    let currentText = '';
    let currentPalette = 'countdown';
    let running = false;
    let rafId = 0;
    let last = 0;
    let time = 0;
    let disperseT = 0;
    let disperseDuration = 1.15;
    let activeCount = 0;

    function poolSize() {
      if (clarity) return W < 700 ? 1750 : 3500;
      return W < 700 ? 700 : 1400;
    }

    function targetCountFor(text) {
      const chinese = !isDigits(text);
      if (clarity) {
        if (W < 700) return chinese ? 1650 : 920;
        return chinese ? 3400 : 2100;
      }
      if (W < 700) return chinese ? 700 : 300;
      return chinese ? 1400 : 520;
    }

    function makeParticle() {
      return {
        x: 0, y: 0,
        sx: 0, sy: 0,
        tx: 0, ty: 0,
        t: 0, dur: 0.5, delay: 0,
        swirl: 0, swirlAngle: 0,
        phase: 0,
        size: 1.6,
        rgb: '255,220,150',
        sprite: null,
        baseAlpha: 1,
        vx: 0, vy: 0
      };
    }

    function resize() {
      W = Math.max(1, window.innerWidth);
      H = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const maxPixels = 2000000;
      dpr = Math.max(0.6, Math.min(dpr, Math.sqrt(maxPixels / (W * H))));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      const want = poolSize();
      if (particles.length !== want) {
        particles = [];
        activeCount = 0;
        for (let i = 0; i < want; i++) particles.push(makeParticle());
        if (mode === 'active') {
          mode = 'idle';
          currentText = '';
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      } else if (mode === 'active' && currentText) {
        applyText(currentText, { palette: currentPalette, duration: 0.42, bloom: false });
      }
    }

    function applyText(text, opts) {
      const wasIdle = mode !== 'active';
      const prevCount = wasIdle ? 0 : activeCount;
      currentText = text;
      currentPalette = opts.palette || 'countdown';

      const pal = (clarity ? CLARITY_PALETTES : PALETTES)[currentPalette] || (clarity ? CLARITY_PALETTES.countdown : PALETTES.countdown);
      const count = Math.min(targetCountFor(text), particles.length);
      activeCount = count;

      const pts = sampleTargets(text, count, W, H, clarity);
      const centerY = centerYFor(text, W, H);
      const bloom = opts.bloom !== false && wasIdle;
      const baseDuration = opts.duration || 0.48;
      const chinese = !isDigits(text);
      const baseSize = clarity
        ? (chinese ? (W < 700 ? 0.94 : 1.06) : (W < 700 ? 1.12 : 1.32))
        : (chinese ? (W < 700 ? 0.72 : 0.84) : (W < 700 ? 1.0 : 1.15));
      const sizeVar = clarity
        ? (chinese ? (W < 700 ? 0.9 : 0.98) : (W < 700 ? 1.05 : 1.2))
        : (chinese ? (W < 700 ? 1.0 : 1.1) : 1.6);
      const cx = W / 2;

      let targetFor = null;
      let pOrder = null;
      if (clarity && !bloom && prevCount > 0) {
        const order = new Array(count);
        const tAng = new Array(count);
        for (let i = 0; i < count; i++) {
          order[i] = i;
          tAng[i] = Math.atan2(pts[i].y - centerY, pts[i].x - cx);
        }
        order.sort(function (a, b) { return tAng[a] - tAng[b]; });
        pOrder = [];
        for (let i = 0; i < prevCount; i++) pOrder.push(i);
        pOrder.sort(function (a, b) {
          return Math.atan2(particles[a].y - centerY, particles[a].x - cx) -
            Math.atan2(particles[b].y - centerY, particles[b].x - cx);
        });
        const used = new Uint8Array(count);
        targetFor = new Array(count).fill(-1);
        const n = Math.min(prevCount, count);
        for (let k = 0; k < n; k++) {
          let ti;
          if (n === count) ti = order[k];
          else ti = order[Math.min(count - 1, Math.round(k * (count - 1) / Math.max(1, n - 1)))];
          while (used[ti] && ti < count - 1) ti++;
          used[ti] = 1;
          targetFor[pOrder[k]] = ti;
        }
        const rest = [];
        for (let j = 0; j < count; j++) if (!used[order[j]]) rest.push(order[j]);
        let rp = 0;
        for (let i = 0; i < count; i++) {
          if (targetFor[i] === -1) targetFor[i] = rest[rp++];
        }
      }

      for (let i = 0; i < count; i++) {
        const p = particles[i];
        const idx = targetFor ? targetFor[i] : i;
        const t = pts[idx];
        const isNew = bloom || i >= prevCount;
        if (bloom) {
          const a = Math.random() * TAU;
          const r = 24 + Math.random() * Math.min(W, H) * (clarity ? 0.17 : 0.20);
          p.x = cx + Math.cos(a) * r;
          p.y = centerY + Math.sin(a) * r * 0.85;
        } else if (isNew) {
          if (clarity) {
            const a = Math.atan2(t.y - centerY, t.x - cx) + (Math.random() - 0.5) * 0.5;
            const r = 16 + Math.random() * Math.min(W, H) * 0.07;
            p.x = cx + Math.cos(a) * r;
            p.y = centerY + Math.sin(a) * r * 0.82;
          } else {
            const a = Math.random() * TAU;
            const r = 24 + Math.random() * Math.min(W, H) * 0.13;
            p.x = cx + Math.cos(a) * r;
            p.y = centerY + Math.sin(a) * r * 0.85;
          }
        }
        p.sx = p.x;
        p.sy = p.y;
        p.tx = t.x;
        p.ty = t.y;
        p.t = 0;
        if (clarity) {
          if (isNew) {
            p.delay = 0.02 + Math.random() * 0.08;
            p.dur = baseDuration * (0.86 + Math.random() * 0.14);
          } else {
            const wave = (Math.atan2(t.y - centerY, t.x - cx) + Math.PI) / TAU;
            p.delay = wave * 0.055 + Math.random() * 0.025;
            p.dur = baseDuration * (0.8 + Math.random() * 0.12);
          }
          p.swirl = 4 + Math.random() * 10;
          p.swirlAngle = Math.atan2(t.y - p.sy, t.x - p.sx) + Math.PI * 0.5 + (Math.random() - 0.5) * 0.8;
        } else {
          p.dur = baseDuration * (0.86 + Math.random() * 0.28);
          p.delay = Math.random() * 0.09;
          p.swirl = 12 + Math.random() * 32;
          p.swirlAngle = Math.random() * TAU;
        }
        p.phase = Math.random() * TAU;
        p.size = baseSize + Math.random() * sizeVar;
        p.baseAlpha = clarity ? (0.82 + Math.random() * 0.18) : (0.7 + Math.random() * 0.3);
        const c = pal[(Math.random() * pal.length) | 0];
        p.rgb = c.str;
        p.sprite = c.sprite;
      }
      mode = 'active';
    }

    function setText(text, opts) {
      opts = opts || {};
      if (!running) start();
      applyText(text, opts);
    }

    function disperse() {
      if (mode !== 'active') return;
      const cx = W / 2;
      const cy = centerYFor(currentText || '2027', W, H);
      for (let i = 0; i < activeCount; i++) {
        const p = particles[i];
        const dx = p.x - cx;
        const dy = p.y - cy;
        const d = Math.hypot(dx, dy) || 1;
        const ang = Math.atan2(dy, dx) + (Math.random() - 0.5) * (clarity ? 0.45 : 0.9);
        const sp = clarity ? (120 + Math.random() * 230) : (150 + Math.random() * 330);
        p.vx = Math.cos(ang) * sp;
        p.vy = Math.sin(ang) * sp - (clarity ? 28 : 45);
      }
      mode = 'disperse';
      disperseT = 0;
    }

    function clear() {
      mode = 'idle';
      currentText = '';
      activeCount = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    function update(dt) {
      time += dt;
      if (mode === 'active') {
        for (let i = 0; i < activeCount; i++) {
          const p = particles[i];
          p.t += dt;
          const u = clamp((p.t - p.delay) / p.dur, 0, 1);
          const e = easeInOutCubic(u);
          const wob = Math.sin(Math.PI * e) * p.swirl;
          const jitter = clarity ? 0.65 : 1.05;
          p.x = p.sx + (p.tx - p.sx) * e + Math.cos(p.swirlAngle) * wob + Math.sin(time * 2.3 + p.phase) * jitter * e;
          p.y = p.sy + (p.ty - p.sy) * e + Math.sin(p.swirlAngle) * wob + Math.cos(time * 2.7 + p.phase) * jitter * e;
        }
      } else if (mode === 'disperse') {
        disperseT += dt;
        const drag = Math.pow(0.985, dt * 60);
        for (let i = 0; i < activeCount; i++) {
          const p = particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= drag;
          p.vy = p.vy * drag + 55 * dt;
        }
        if (disperseT >= disperseDuration) {
          mode = 'idle';
          currentText = '';
          activeCount = 0;
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
    }

    function render() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (mode === 'idle') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, W, H);
        return;
      }

      if (clarity) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0,0,0,0.58)';
        ctx.fillRect(0, 0, W, H);

        const fade = mode === 'disperse' ? Math.max(0, 1 - disperseT / disperseDuration) : 1;

        ctx.globalCompositeOperation = 'source-over';
        for (let i = 0; i < activeCount; i++) {
          const p = particles[i];
          const tw = 0.92 + 0.08 * Math.sin(time * 3.4 + p.phase);
          const a = p.baseAlpha * fade * tw;
          if (a <= 0.01) continue;
          const r = p.size;
          ctx.globalAlpha = Math.min(1, a * 0.82);
          ctx.fillStyle = 'rgb(' + p.rgb + ')';
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 1.02, 0, TAU);
          ctx.fill();

          ctx.globalAlpha = Math.min(1, a);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 0.46, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        return;
      }

      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = 'lighter';
      const fade = mode === 'disperse' ? Math.max(0, 1 - disperseT / disperseDuration) : 1;
      const glowMul = isDigits(currentText) ? 10.5 : 8.2;

      for (let i = 0; i < activeCount; i++) {
        const p = particles[i];
        const tw = 0.74 + 0.26 * Math.sin(time * 3.4 + p.phase);
        const a = p.baseAlpha * fade * tw;
        if (a <= 0.01) continue;
        const r = p.size;
        const glowSize = r * glowMul;

        ctx.globalAlpha = Math.min(1, a * 0.92);
        ctx.drawImage(p.sprite, p.x - glowSize / 2, p.y - glowSize / 2, glowSize, glowSize);

        ctx.globalAlpha = Math.min(1, a);
        ctx.fillStyle = 'rgb(' + p.rgb + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 0.68, 0, TAU);
        ctx.fill();

        ctx.globalAlpha = Math.min(1, a * 0.9);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 0.27, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      if (!running) return;
      rafId = requestAnimationFrame(frame);
      if (document.hidden) {
        last = now;
        return;
      }
      if (!last) last = now;
      let dt = (now - last) / 1000;
      last = now;
      if (dt > 0.1) dt = 0.1;
      update(dt);
      render();
    }

    function start() {
      if (running) return;
      running = true;
      last = 0;
      resize();
      rafId = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
    }

    window.addEventListener('resize', function () {
      if (running) resize();
    }, { passive: true });

    return {
      setText: setText,
      disperse: disperse,
      clear: clear,
      resize: resize,
      start: start,
      stop: stop
    };
  }

  global.ParticleText = { create: createParticleText };
})(typeof window !== 'undefined' ? window : this);
