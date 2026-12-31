(function (global) {
  const TAU = Math.PI * 2;

  const TONES = [
    {
      body: ['rgba(214,100,46,.98)', 'rgba(255,154,70,1)', 'rgba(255,206,116,1)', 'rgba(255,236,174,1)', 'rgba(255,252,228,1)'],
      halo: 'rgba(255,196,108,.52)',
      haloMid: 'rgba(255,148,70,.22)',
      rim: 'rgba(120,42,20,.6)',
      rib: 'rgba(136,52,20,.2)'
    },
    {
      body: ['rgba(210,78,50,.98)', 'rgba(255,128,68,1)', 'rgba(255,182,96,1)', 'rgba(255,230,160,1)', 'rgba(255,250,220,1)'],
      halo: 'rgba(255,168,98,.52)',
      haloMid: 'rgba(255,116,64,.22)',
      rim: 'rgba(112,30,18,.62)',
      rib: 'rgba(120,34,22,.2)'
    },
    {
      body: ['rgba(222,142,64,.98)', 'rgba(255,186,88,1)', 'rgba(255,226,142,1)', 'rgba(255,246,200,1)', 'rgba(255,253,238,1)'],
      halo: 'rgba(255,208,122,.5)',
      haloMid: 'rgba(255,166,80,.2)',
      rim: 'rgba(128,62,24,.54)',
      rib: 'rgba(144,70,26,.18)'
    },
    {
      body: ['rgba(212,84,42,.98)', 'rgba(255,140,64,1)', 'rgba(255,194,104,1)', 'rgba(255,232,164,1)', 'rgba(255,250,222,1)'],
      halo: 'rgba(255,186,104,.5)',
      haloMid: 'rgba(255,134,66,.2)',
      rim: 'rgba(116,38,20,.6)',
      rib: 'rgba(128,44,20,.2)'
    }
  ];

  function traceBody(g) {
    g.beginPath();
    g.moveTo(100, 38);
    g.bezierCurveTo(122, 38, 137, 52, 141, 78);
    g.bezierCurveTo(146, 110, 154, 152, 149, 188);
    g.bezierCurveTo(146, 199, 127, 203, 100, 203);
    g.bezierCurveTo(73, 203, 54, 199, 51, 188);
    g.bezierCurveTo(46, 152, 54, 110, 59, 78);
    g.bezierCurveTo(63, 52, 78, 38, 100, 38);
    g.closePath();
  }

  const MOTIFS = ['康', '福', '吉', '欢', '喜'];

  function drawMotif(g, ch) {
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';

    g.strokeStyle = 'rgba(255,238,180,.34)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(100, 105, 31, 0, TAU);
    g.stroke();

    g.strokeStyle = 'rgba(255,238,180,.2)';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(100, 105, 35.5, 0, TAU);
    g.stroke();

    g.font = '700 38px "STKaiti","KaiTi","STSong","SimSun","Microsoft YaHei",serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = 'rgba(126,28,14,.42)';
    g.fillText(ch, 101.4, 107);
    g.fillStyle = 'rgba(255,246,202,.92)';
    g.fillText(ch, 100, 105);
    g.restore();
  }

  function makeSprite(tone, motif) {
    const c = document.createElement('canvas');
    c.width = 200;
    c.height = 240;
    const g = c.getContext('2d');

    const halo = g.createRadialGradient(100, 122, 8, 100, 122, 98);
    halo.addColorStop(0, tone.halo);
    halo.addColorStop(0.48, tone.haloMid);
    halo.addColorStop(1, 'rgba(255,130,50,0)');
    g.fillStyle = halo;
    g.fillRect(0, 0, 200, 244);

    traceBody(g);
    const body = g.createLinearGradient(0, 38, 0, 203);
    body.addColorStop(0, tone.body[0]);
    body.addColorStop(0.26, tone.body[1]);
    body.addColorStop(0.58, tone.body[2]);
    body.addColorStop(0.84, tone.body[3]);
    body.addColorStop(1, tone.body[4]);
    g.fillStyle = body;
    g.fill();

    g.save();
    traceBody(g);
    g.clip();

    const side = g.createLinearGradient(46, 0, 154, 0);
    side.addColorStop(0, 'rgba(86,22,10,.22)');
    side.addColorStop(0.22, 'rgba(120,34,12,.03)');
    side.addColorStop(0.47, 'rgba(255,252,230,.28)');
    side.addColorStop(0.7, 'rgba(120,34,12,.02)');
    side.addColorStop(1, 'rgba(86,22,10,.2)');
    g.fillStyle = side;
    g.fillRect(40, 30, 120, 180);

    g.strokeStyle = tone.rib;
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(100, 38);
    g.bezierCurveTo(94, 82, 88, 148, 84, 202);
    g.stroke();
    g.beginPath();
    g.moveTo(100, 38);
    g.bezierCurveTo(108, 82, 116, 148, 121, 202);
    g.stroke();
    g.beginPath();
    g.moveTo(71, 48);
    g.bezierCurveTo(64, 94, 54, 154, 62, 201);
    g.stroke();
    g.beginPath();
    g.moveTo(129, 48);
    g.bezierCurveTo(137, 94, 148, 154, 140, 201);
    g.stroke();

    const inner = g.createRadialGradient(100, 198, 2, 100, 190, 80);
    inner.addColorStop(0, 'rgba(255,254,236,.96)');
    inner.addColorStop(0.42, 'rgba(255,230,158,.52)');
    inner.addColorStop(1, 'rgba(255,196,96,0)');
    g.fillStyle = inner;
    g.fillRect(40, 100, 120, 110);

    drawMotif(g, motif);
    g.restore();

    traceBody(g);
    g.strokeStyle = 'rgba(104,34,18,.3)';
    g.lineWidth = 1.5;
    g.stroke();

    g.strokeStyle = tone.rim;
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(79, 41.5);
    g.quadraticCurveTo(100, 33, 121, 41.5);
    g.stroke();

    const openGlow = g.createRadialGradient(100, 199, 2, 100, 199, 44);
    openGlow.addColorStop(0, 'rgba(255,255,240,1)');
    openGlow.addColorStop(0.44, 'rgba(255,230,150,.98)');
    openGlow.addColorStop(1, 'rgba(255,144,54,.86)');
    g.save();
    g.beginPath();
    g.ellipse(100, 198, 39, 8.6, 0, 0, TAU);
    g.clip();
    g.fillStyle = openGlow;
    g.fillRect(54, 184, 92, 30);
    g.restore();

    g.beginPath();
    g.ellipse(100, 198, 41, 10.5, 0, 0, TAU);
    g.strokeStyle = tone.rim;
    g.lineWidth = 2.8;
    g.stroke();

    const flame = g.createRadialGradient(100, 188, 1, 100, 188, 14);
    flame.addColorStop(0, 'rgba(255,255,248,1)');
    flame.addColorStop(0.48, 'rgba(255,226,132,.92)');
    flame.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = flame;
    g.beginPath();
    g.ellipse(100, 186, 6.6, 15, 0, 0, TAU);
    g.fill();

    g.fillStyle = 'rgba(255,246,206,.9)';
    for (let i = 0; i < 5; i++) {
      const a = i * 1.9 + 0.6;
      g.beginPath();
      g.arc(100 + Math.cos(a) * 25, 183 + Math.sin(a) * 5, 1.1 + (i % 2) * 0.5, 0, TAU);
      g.fill();
    }

    return c;
  }

  const RED_TONES = [
    {
      body: ['rgba(196,34,32,.99)', 'rgba(244,58,44,1)', 'rgba(255,104,58,1)', 'rgba(255,164,92,1)', 'rgba(255,220,164,1)'],
      halo: 'rgba(255,92,58,.52)',
      haloMid: 'rgba(255,58,40,.24)',
      rim: 'rgba(104,18,14,.62)',
      rib: 'rgba(122,26,16,.2)'
    },
    {
      body: ['rgba(184,26,36,.99)', 'rgba(236,46,48,1)', 'rgba(255,88,58,1)', 'rgba(255,148,82,1)', 'rgba(255,212,150,1)'],
      halo: 'rgba(255,78,64,.52)',
      haloMid: 'rgba(255,44,44,.24)',
      rim: 'rgba(96,14,16,.64)',
      rib: 'rgba(114,20,18,.22)'
    },
    {
      body: ['rgba(202,48,32,.99)', 'rgba(250,76,48,1)', 'rgba(255,120,66,1)', 'rgba(255,176,100,1)', 'rgba(255,228,174,1)'],
      halo: 'rgba(255,108,64,.5)',
      haloMid: 'rgba(255,68,44,.22)',
      rim: 'rgba(108,24,14,.58)',
      rib: 'rgba(126,30,16,.2)'
    },
    {
      body: ['rgba(190,30,30,.99)', 'rgba(242,52,42,1)', 'rgba(255,96,54,1)', 'rgba(255,156,88,1)', 'rgba(255,216,158,1)'],
      halo: 'rgba(255,84,56,.52)',
      haloMid: 'rgba(255,52,40,.24)',
      rim: 'rgba(100,18,14,.62)',
      rib: 'rgba(118,24,16,.22)'
    }
  ];

  function createSkyLanterns(canvas, options) {
    const ctx = canvas.getContext('2d');
    const tones = options && options.red ? RED_TONES : TONES;
    const sprites = [];
    for (let t = 0; t < tones.length; t++) {
      for (let m = 0; m < MOTIFS.length; m++) {
        sprites.push(makeSprite(tones[t], MOTIFS[m]));
      }
    }
    let W = 1, H = 1, dpr = 1;
    let items = [];
    let running = false;
    let rafId = 0;
    let last = 0;
    let time = 0;

    function spawn(atBottom) {
      return {
        x: Math.random() * W,
        y: atBottom ? H + 80 + Math.random() * 140 : H * 0.06 + Math.random() * H * 0.94,
        speed: 11 + Math.random() * 15,
        scale: 0.38 + Math.random() * 0.44,
        swayAmp: 8 + Math.random() * 18,
        swaySpeed: 0.3 + Math.random() * 0.5,
        phase: Math.random() * TAU,
        alpha: 0.76 + Math.random() * 0.2,
        sprite: (Math.random() * sprites.length) | 0
      };
    }

    function resize() {
      W = Math.max(1, window.innerWidth);
      H = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const maxPixels = 1800000;
      dpr = Math.max(0.6, Math.min(dpr, Math.sqrt(maxPixels / (W * H))));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const targetCount = options && options.dense ? (W < 700 ? 12 : 22) : (W < 700 ? 6 : 11);
      if (items.length !== targetCount) {
        items = [];
        for (let i = 0; i < targetCount; i++) {
          const it = spawn(false);
          if (options && options.dense) {
            it.x = ((i + 0.5 + (Math.random() - 0.5) * 0.7) / targetCount) * W;
          }
          items.push(it);
        }
      }
    }

    function update(dt) {
      time += dt;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        it.y -= it.speed * dt;
        if (it.y < -160) {
          items[i] = spawn(true);
        }
      }
    }

    function render() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      const sizeFactor = W < 700 ? 0.78 : 1;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const sx = it.x + Math.sin(time * it.swaySpeed + it.phase) * it.swayAmp;
        const pulse = 1 + 0.018 * Math.sin(time * 2.2 + it.phase);
        const w = 150 * it.scale * pulse * sizeFactor;
        const h = 180 * it.scale * pulse * sizeFactor;
        const tilt = Math.sin(time * it.swaySpeed + it.phase) * 0.045 + Math.sin(time * 0.7 + it.phase * 1.3) * 0.018;
        const flicker = 0.93 + 0.07 * Math.sin(time * 3.2 + it.phase * 2.1);
        ctx.save();
        ctx.translate(sx, it.y);
        ctx.rotate(tilt);
        ctx.globalAlpha = Math.min(1, it.alpha * flicker);
        ctx.drawImage(sprites[it.sprite], -w / 2, -h / 2, w, h);
        ctx.restore();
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
      if (dt > 0.08) dt = 0.08;
      update(dt);
      render();
    }

    function start() {
      if (running) return;
      running = true;
      last = 0;
      resize();
      render();
      rafId = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
    }

    window.addEventListener('resize', function () {
      if (!running) return;
      resize();
    }, { passive: true });

    return { start: start, stop: stop, resize: resize };
  }

  global.SkyLanterns = { create: createSkyLanterns };
})(typeof window !== 'undefined' ? window : this);
