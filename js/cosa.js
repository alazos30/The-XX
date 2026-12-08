(() => {
  const audio = { context: null, analyser: null, data: null, source: null, stream: null, player: null, level: 0 };
  const profiles = ['oliver', 'romy', 'jamie', 'reunion'];

  function setStatus(profile, message) {
    const element = document.querySelector(`#${profile} .audio-status`);
    if (element) element.textContent = message;
  }

  function makeAnalyser() {
    if (!audio.context) audio.context = new (window.AudioContext || window.webkitAudioContext)();
    if (!audio.analyser) {
      audio.analyser = audio.context.createAnalyser();
      audio.analyser.fftSize = 256;
      audio.analyser.smoothingTimeConstant = 0.78;
      audio.data = new Uint8Array(audio.analyser.frequencyBinCount);
    }
    return audio.analyser;
  }

  function disconnectSource() {
    if (audio.source) {
      try { audio.source.disconnect(); } catch (_) {}
      audio.source = null;
    }
    if (audio.stream) {
      audio.stream.getTracks().forEach(track => track.stop());
      audio.stream = null;
    }
    if (audio.player) {
      audio.player.pause();
      // las canciones guardadas solo se pausan: así continúan donde se quedaron
      if (!audio.player._cached) {
        audio.player.removeAttribute('src');
        audio.player.load();
      }
      audio.player = null;
    }
    document.querySelectorAll('.audio-button').forEach(button => {
      button.classList.remove('is-active');
      button.innerHTML = '<span class="audio-icon">◉</span> Activar micrófono';
    });
    document.querySelectorAll('.song-button').forEach(button => {
      button.classList.remove('is-active');
      button.textContent = '▶ Reproducir canción';
    });
  }

  // ---------- Canciones guardadas: cada una conserva su posición y suena en loop ----------
  // Se crea un solo reproductor por canción (la clave es su primer archivo), así que
  // pausar y volver a dar play continúa donde se quedó, desde cualquier botón.
  const tracks = new Map();
  function getTrack(srcList) {
    const sources = String(srcList).split(',');
    const key = sources[0];
    if (tracks.has(key)) return tracks.get(key);
    const player = new Audio();
    player.loop = true;
    player.preload = 'auto';
    player._cached = true;
    let index = 0;
    player.addEventListener('error', () => {
      if (index < sources.length) { player.src = sources[index++]; player.play().catch(() => {}); }
    });
    player.src = sources[index++];
    if (/^https?:$/.test(location.protocol)) {
      makeAnalyser();
      const node = audio.context.createMediaElementSource(player);
      node.connect(audio.analyser);
      node.connect(audio.context.destination);
    }
    const track = { player, key };
    tracks.set(key, track);
    return track;
  }

  // ---------- Canción de cada artista (sound/<nombre>.mp3 o .m4a) ----------
  function playSong(profile, button) {
    const wasActive = button.classList.contains('is-active');
    disconnectSource();
    if (music) music.pause();
    if (wasActive) { setStatus(profile, 'Canción en pausa.'); return; }

    const canAnalyse = /^https?:$/.test(location.protocol);
    const { player } = getTrack(button.dataset.song);
    audio.player = player;
    if (audio.context) audio.context.resume().catch(() => {});
    const onPlaying = () => {
      if (audio.player !== player) return;
      button.classList.add('is-active');
      button.textContent = '❚❚ Pausar canción';
      setStatus(profile, canAnalyse ? 'Reproduciendo. El fondo reacciona a la canción.' : 'Reproduciendo. Abre la página con un servidor local para que el fondo reaccione.');
    };
    player.addEventListener('playing', onPlaying, { once: true });
    player.play().catch(() => setStatus(profile, `No encontré la canción. Guárdala como ${button.dataset.song.split(',')[0]}`));
  }

  document.querySelectorAll('.song-button').forEach(button => {
    button.addEventListener('click', () => playSong(button.closest('.profile').dataset.profile, button));
  });

  async function useMicrophone(profile, button) {
    disconnectSource();
    if (music) music.pause(); // al activar el micrófono se pausa la música
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audio.stream = stream;
      await audio.context.resume();
      audio.source = audio.context.createMediaStreamSource(stream);
      audio.source.connect(makeAnalyser());
      button.classList.add('is-active');
      button.innerHTML = '<span class="audio-icon">◉</span> Micrófono activo';
      setStatus(profile, 'Escuchando. El audio permanece en tu dispositivo.');
    } catch (error) {
      setStatus(profile, error.name === 'NotAllowedError' ? 'Permite el micrófono en tu navegador para activar el visual.' : 'No se pudo acceder al micrófono.');
    }
  }

  function readLevel() {
    if (!audio.analyser || !audio.data) {
      audio.level *= 0.92;
      return audio.level;
    }
    audio.analyser.getByteFrequencyData(audio.data);
    const average = audio.data.reduce((sum, value) => sum + value, 0) / audio.data.length / 255;
    audio.level += (average - audio.level) * 0.32;
    return audio.level;
  }

  document.querySelectorAll('.audio-button').forEach(button => {
    button.addEventListener('click', async () => {
      const profile = button.dataset.audio;
      if (button.classList.contains('is-active')) {
        disconnectSource();
        setStatus(profile, 'El visual responde al sonido de tu entorno.');
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus(profile, 'El micrófono requiere una conexión segura (HTTPS o localhost).');
        return;
      }
      makeAnalyser();
      await useMicrophone(profile, button);
    });
  });

  // ---------- Aviso inicial + música de fondo (sound/Intro.m4a) ----------
  const music = document.getElementById('intro-music');
  const modal = document.getElementById('intro-modal');
  const toggle = document.getElementById('music-toggle');
  let musicRouted = false;

  function routeMusic() {
    // Solo se conecta al analizador en http(s): en file:// el navegador silenciaría el audio.
    if (musicRouted || !/^https?:$/.test(location.protocol)) return;
    try {
      const node = makeAnalyser().context.createMediaElementSource(music);
      node.connect(audio.analyser);
      node.connect(audio.context.destination);
      musicRouted = true;
    } catch (_) {}
  }

  function updateToggle() {
    toggle.textContent = music.paused ? '♪ REPRODUCIR MÚSICA' : '♪ PAUSAR MÚSICA';
  }

  function closeModal() {
    modal.classList.add('is-hidden');
    setTimeout(() => modal.remove(), 600);
    toggle.hidden = false;
    updateToggle();
  }

  if (music && modal) {
    document.getElementById('intro-play').addEventListener('click', () => {
      makeAnalyser();
      routeMusic();
      audio.context.resume().catch(() => {});
      music.play().catch(() => {}).finally(updateToggle);
      closeModal();
    });
    document.getElementById('intro-skip').addEventListener('click', closeModal);
    toggle.addEventListener('click', () => {
      if (music.paused) {
        if (audio.player) disconnectSource();
        makeAnalyser();
        routeMusic();
        audio.context.resume().catch(() => {});
        music.play().catch(() => {});
      } else music.pause();
    });
    music.addEventListener('play', updateToggle);
    music.addEventListener('pause', updateToggle);
  }

  // ---------- Cursor / toques: las partículas se apartan ----------
  // hover = cursor presente (computadora); burst = empujón de un clic o toque (móvil)
  const pointer = { x: -9999, y: -9999, hover: 0, burst: 0, tap: -1e9, mouse: false };
  window.addEventListener('pointermove', e => {
    pointer.x = e.clientX; pointer.y = e.clientY;
    if (e.pointerType === 'mouse') { pointer.mouse = true; pointer.hover = 1; }
  }, { passive: true });
  window.addEventListener('pointerdown', e => {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.tap = performance.now();
  }, { passive: true });
  document.addEventListener('mouseleave', () => { pointer.mouse = false; });

  // el empujón del clic/toque y la presencia del cursor se desvanecen poco a poco
  function updatePointer() {
    pointer.burst = Math.exp(-(performance.now() - pointer.tap) / 220);
    pointer.hover += ((pointer.mouse ? 1 : 0) - pointer.hover) * .1;
  }

  // empuja un punto (en píxeles del canvas) lejos del cursor o del toque
  function repel(p, dot, x, y) {
    const rect = p.canvas.getBoundingClientRect();
    const px = pointer.x - rect.left, py = pointer.y - rect.top;
    const dx = x - px, dy = y - py;
    const dist = Math.hypot(dx, dy) || 1;
    const hoverR = 150, burstR = 260;
    let force = 0;
    if (pointer.hover > .01 && dist < hoverR) force += (1 - dist / hoverR) ** 2 * 1.2 * pointer.hover;
    if (pointer.burst > .01 && dist < burstR) force += (1 - dist / burstR) * 9 * pointer.burst;
    if (!force) return;
    dot.vx += (dx / dist) * force * 6;
    dot.vy += (dy / dist) * force * 6;
  }

  const baseSketch = (profile) => (p) => {
    let active = false;
    let phase = 0;
    let particles = [];

    p.setup = () => {
      const parent = document.getElementById(`sketch-${profile}`);
      const canvas = p.createCanvas(parent.clientWidth, parent.clientHeight);
      canvas.elt.setAttribute('aria-hidden', 'true');
      p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
      p.noiseSeed(profile === 'oliver' ? 8 : profile === 'romy' ? 22 : 36);
      particles = Array.from({ length: profile === 'oliver' ? 110 : 34 }, (_, i) => ({
        // órbitas alrededor del cuadro principal, desde cerca hasta las orillas de la sección
        a: p.random(p.TWO_PI), rf: Math.pow(p.random(), 1.15), w: p.random(.6, 1.4) * (i % 3 ? 1 : -1),
        ox: 0, oy: 0, vx: 0, vy: 0, speed: p.random(.002, .012), offset: i * .22,
      }));
      const observer = new IntersectionObserver(entries => {
        active = entries[0].isIntersecting;
        active ? p.loop() : p.noLoop();
      }, { threshold: .08 });
      observer.observe(parent);
      p.noLoop();
    };

    p.windowResized = () => {
      const parent = document.getElementById(`sketch-${profile}`);
      p.resizeCanvas(parent.clientWidth, parent.clientHeight);
    };

    p.draw = () => {
      const energy = readLevel();
      phase += .005 + energy * (profile === 'jamie' ? .09 : .045);
      const center = nameCenter(p, profile);
      updatePointer();
      if (profile === 'oliver') drawOliver(p, energy, phase, particles, center);
      if (profile === 'romy') drawRomy(p, energy, phase, center);
      if (profile === 'jamie') drawJamie(p, energy, phase);
      if (profile === 'reunion') drawReunion(p, energy);
    };
  };

  // Centro del visual = posición del nombre (h2), para que la foto no lo tape.
  function nameCenter(p, profile) {
    const parent = document.getElementById(`sketch-${profile}`);
    const title = document.getElementById(`${profile}-title`);
    if (!parent || !title) return { x: p.width * .5, y: p.height * .51 };
    const a = parent.getBoundingClientRect(), b = title.getBoundingClientRect();
    return { x: b.left - a.left + b.width * .45, y: b.top - a.top + b.height * .5 };
  }

  function drawOliver(p, energy, phase, particles, center) {
    p.background(21, 20, 18, 230);
    const cx = center.x, cy = center.y;
    const unit = Math.min(p.width, p.height) * (.14 + energy * .22);
    p.push(); p.translate(cx, cy); p.rotate(Math.sin(phase) * .06);
    p.noFill(); p.stroke(232, 222, 201, 165); p.strokeWeight(1);
    for (let i = 0; i < 6; i++) {
      const size = unit * (1 + i * .42 + energy * .55);
      p.stroke(232, 222, 201, 125 - i * 13);
      p.rectMode(p.CENTER); p.rect(0, 0, size, size);
    }
    p.noStroke(); p.fill(238, 235, 226, 230); p.rectMode(p.CENTER);
    const flash = p.constrain(energy * 2.4, 0, 1);
    p.rect(0, 0, unit * (.16 + flash * .36), unit * (.16 + flash * .36));
    p.pop();
    particles.forEach((dot, i) => {
      // Rodean el cuadro de Oliver: cada punto gira en su propia órbita alrededor del nombre
      // y las órbitas llegan hasta las orillas de la sección.
      const rMin = unit * 1.9, rMax = Math.hypot(p.width, p.height) * .5;
      dot.a += dot.w * dot.speed * .35 * (1 + energy * 6);
      const r = rMin + (rMax - rMin) * dot.rf + Math.sin(phase * 1.3 + dot.offset * 4) * unit * .35;
      const bx = cx + Math.cos(dot.a) * r * 1.15, by = cy + Math.sin(dot.a) * r * .85;
      // se apartan del cursor o del toque y luego regresan a su órbita
      repel(p, dot, bx + dot.ox, by + dot.oy);
      dot.vx = (dot.vx - dot.ox * .015) * .9; dot.vy = (dot.vy - dot.oy * .015) * .9;
      dot.ox += dot.vx; dot.oy += dot.vy;
      // Puntos más brillantes: color más claro, opacidad alta y un halo suave alrededor
      const x = bx + dot.ox, y = by + dot.oy;
      if (x < -20 || y < -20 || x > p.width + 20 || y > p.height + 20) return;
      const size = 1.5 + energy * 5;
      const twinkle = .75 + .25 * Math.sin(phase * 6 + dot.offset * 9);
      const bright = i % 4 === 0;
      p.noStroke();
      p.fill(255, 250, 235, 28 * twinkle);
      p.rect(x - size * 1.5, y - size * 1.5, size * 4);
      p.fill(255, 250, 235, 60 * twinkle);
      p.rect(x - size * .5, y - size * .5, size * 2);
      p.fill(bright ? 255 : 245, bright ? 253 : 238, bright ? 245 : 215, 235 * twinkle);
      p.rect(x, y, size);
    });
  }

  function drawRomy(p, energy, phase, center) {
    p.background(5, 16, 17, 75);
    const cx = center.x, cy = center.y;
    const radius = Math.min(p.width, p.height) * (.12 + energy * .11);
    p.push(); p.translate(cx, cy); p.blendMode(p.ADD);
    for (let ring = 0; ring < 10; ring++) {
      const pulse = .5 + .5 * Math.sin(phase * 2.1 - ring * .72);
      const r = radius + ring * (8 + energy * 14) + pulse * (3 + energy * 25);
      p.noFill(); p.strokeWeight(1 + pulse * 1.4);
      const hue = ring % 3;
      p.stroke(hue === 0 ? 21 : hue === 1 ? 0 : 245, hue === 0 ? 255 : hue === 1 ? 199 : 54, hue === 0 ? 140 : hue === 1 ? 255 : 183, 105 + pulse * 100);
      p.ellipse(0, 0, r * 2, r * 2);
    }
    for (let i = 0; i < 48; i++) {
      const angle = i * p.TWO_PI / 48 + phase * .16;
      const length = radius * (1.4 + .5 * Math.sin(phase * 2 + i * .6)) + energy * 100;
      const col = i % 3;
      p.stroke(col === 0 ? 16 : col === 1 ? 0 : 255, col === 0 ? 255 : col === 1 ? 197 : 51, col === 0 ? 137 : col === 1 ? 255 : 182, 100);
      p.strokeWeight(1); p.line(Math.cos(angle) * radius, Math.sin(angle) * radius, Math.cos(angle) * (radius + length), Math.sin(angle) * (radius + length));
    }
    p.noStroke(); p.fill(244, 255, 248, 210); p.circle(0, 0, 4 + energy * 18);
    p.pop();
  }

  // ---------- Círculos del inicio reaccionan a la música ----------
  const hero = document.getElementById('inicio');
  const heroRings = hero ? hero.querySelectorAll('.hero-ring, .hero-photo') : [];
  let heroVisible = true, heroLevel = 0;
  if (hero) new IntersectionObserver(e => { heroVisible = e[0].isIntersecting; }, { threshold: .05 }).observe(hero);
  (function animateHero() {
    if (heroVisible && heroRings.length) {
      heroLevel += (readLevel() - heroLevel) * .18;
      const t = performance.now() * .001;
      const amounts = [.32, .55, .12]; // anillo exterior, anillo interior, foto
      heroRings.forEach((el, i) => {
        const breathe = Math.sin(t * 1.2 + i) * .012; // respiración suave aunque no haya música
        el.style.transform = `scale(${1 + breathe + heroLevel * amounts[i % 3]})`;
        if (i < 2) el.style.borderColor = `rgba(239,238,233,${.12 + heroLevel * 1.2})`;
      });
    }
    requestAnimationFrame(animateHero);
  })();

  // ---------- El regreso: los tres universos unidos ----------
  // Cuadrados (Oliver) dibujados con ondas (Jamie XX) en blanco y negro,
  // centrados en el título "Tres caminos que vuelven a encontrarse".
  const reunion = { energy: 0, travel: 0, grow: 0, last: 0 };
  const NEON = [[255, 255, 255], [205, 205, 200], [150, 150, 146]]; // blanco y grises sobre negro

  function waveSquare(p, half, travel, amp, freq) {
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const normals = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const samples = 56; // puntos por lado
    p.beginShape();
    for (let side = 0; side < 4; side++) {
      const [ax, ay] = corners[side], [bx, by] = corners[(side + 1) % 4], [nx, ny] = normals[side];
      for (let i = 0; i < samples; i++) {
        const u = i / samples;
        // la onda se apaga cerca de las esquinas para que el cuadrado se lea limpio
        const fade = Math.sin(Math.PI * u);
        const dist = (side + u) * half * 2;
        const w = Math.sin(dist * freq - travel) * amp * fade;
        p.vertex((ax + (bx - ax) * u) * half + nx * w, (ay + (by - ay) * u) * half + ny * w);
      }
    }
    p.endShape(p.CLOSE);
  }

  function drawReunion(p, energy) {
    const now = p.millis() * .001;
    const dt = Math.min(now - (reunion.last || now), .05);
    reunion.last = now;
    reunion.energy += (energy - reunion.energy) * .06;
    const e = reunion.energy;
    reunion.travel += dt * (1.4 + e * 4);   // las ondas recorren el contorno
    reunion.grow += dt * (.12 + e * .35);   // los cuadrados se repiten hacia afuera

    const c = nameCenter(p, 'reunion');
    const unit = Math.min(p.width, p.height);
    const count = 9, gap = unit * .075;

    p.blendMode(p.BLEND);
    p.background(10, 10, 9, 200);
    p.push(); p.translate(c.x, c.y); p.rotate(Math.sin(now * .2) * .08);
    p.noFill(); // sin mezcla aditiva: las líneas no se suman ni brillan
    for (let k = 0; k < count; k++) {
      const step = (k + reunion.grow) % count;          // repetición radial (Romy)
      const half = unit * .07 + step * gap * (1 + e * .35);
      const life = 1 - step / count;                     // se desvanecen al alejarse
      const col = NEON[k % 3]; // cada cuadrado conserva su color: sin parpadeos
      p.stroke(col[0], col[1], col[2], 18 + life * 70 + e * 30);
      p.strokeWeight(.6 + life * .7 + e * .6);
      const amp = (3 + e * 22) * (.5 + life);
      waveSquare(p, half, reunion.travel + k * .9, amp, .045 / (1 + step * .12));
    }
    p.pop();
    p.blendMode(p.BLEND);
  }

  const jamieWave = { energy: 0, travel: 0, last: 0 };

  function drawJamie(p, energy, phase) {
    // Ondas horizontales apiladas que viajan de derecha a izquierda.
    // Suavizado propio: la energía y la velocidad cambian poco a poco, sin saltos.
    const now = p.millis() * .001;
    const dt = Math.min(now - (jamieWave.last || now), .05);
    jamieWave.last = now;
    jamieWave.energy += (energy - jamieWave.energy) * .04;
    const e = jamieWave.energy;
    jamieWave.travel += dt * (.7 + e * 1.8); // velocidad acumulada → movimiento continuo
    const travel = jamieWave.travel;
    const t = now;

    p.background(9, 9, 9, 200);
    p.noFill();
    const count = 34;
    const gap = p.height / (count - 1);
    const step = Math.max(6, p.width / 160);
    for (let i = 0; i < count; i++) {
      const baseY = i * gap;
      const amp = gap * (.7 + e * 2.4) * (.6 + .4 * Math.sin(i * .45 + t * .25));
      const freq = .006 + (i % 4) * .0012;
      p.stroke(245, 244, 239, 70 + 150 * (i % 3) / 2 + e * 50);
      p.strokeWeight(i % 6 === 0 ? 1.8 + e * 1.2 : .8 + e * .6);
      p.beginShape();
      for (let x = -step; x <= p.width + step; x += step) {
        const y = baseY
          + Math.sin(x * freq + travel + i * .35) * amp
          + Math.sin(x * freq * 2.3 + travel * 1.7 - i * .2) * amp * .35;
        p.curveVertex(x, y);
      }
      p.endShape();
    }
  }

  // ---------- Easter egg: zona secreta (clic en la foto de la banda) ----------
  // Un solo visual que se transforma sin cortes entre los tres universos:
  // cuadrado beige (Oliver) → anillos neón (Romy) → ondas blancas (Jamie XX).
  const secret = document.getElementById('secret');
  const secretPhoto = document.querySelector('.hero-photo');
  const secretNames = ['secret-oliver', 'secret-romy', 'secret-jamie', 'secret-alec'].map(id => document.getElementById(id));
  let secretSketch = null, secretOpen = false;

  const mixColor = (w, cols) => [0, 1, 2].map(c => cols.reduce((sum, col, i) => sum + (w[i] || 0) * col[c], 0));

  // Sliders de la zona secreta (0–100, 50 = normal → factor 0–2)
  const secretCtl = { intensity: 1, amount: 1, motion: 1 };
  document.querySelectorAll('.secret-slider input').forEach(input => {
    const update = () => {
      secretCtl[input.dataset.ctl] = Number(input.value) / 50;
      input.style.setProperty('--fill', `${input.value}%`);
      const out = input.closest('.secret-slider').querySelector('output');
      if (out) out.textContent = input.value;
    };
    input.addEventListener('input', update);
    update();
  });

  const secretP5 = (p) => {
    const st = { e: 0, t: 0, travel: 0, grow: 0, last: 0, clock: 0, sparks: [], leaves: [], leafRot: 0 };

    p.setup = () => {
      p.createCanvas(window.innerWidth, window.innerHeight).elt.setAttribute('aria-hidden', 'true');
      p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
      // la echeveria del About me, de fondo
      const golden = Math.PI * (3 - Math.sqrt(5));
      st.leaves = Array.from({ length: 48 }, (_, k) => ({ a: k * golden, f: Math.sqrt((k + 1) / 48), seed: Math.random() * 100 }));
      st.sparks = Array.from({ length: 160 }, () => ({
        a: p.random(p.TWO_PI), r: p.random(.05, .75), ox: 0, oy: 0, vx: 0, vy: 0, s: p.random(.0006, .003), tw: p.random(100), z: p.random(.6, 1.6),
      }));
      p.background(8, 8, 8);
    };
    p.windowResized = () => { p.resizeCanvas(window.innerWidth, window.innerHeight); p.background(8, 8, 8); };

    p.draw = () => {
      // Controles: intensidad, cantidad y movimiento (1 = valor original)
      const I = secretCtl.intensity, N = secretCtl.amount, M = secretCtl.motion;
      const A = .25 + .75 * I;                       // multiplicador de brillo
      const real = p.millis() * .001;
      const dt = Math.min(real - (st.last || real), .05) * M;
      st.last = real;
      st.clock += dt;
      const now = st.clock;                          // reloj que acelera o frena con "movimiento"
      st.e += (readLevel() - st.e) * .07;
      const e = st.e * (.4 + .6 * I);                // más intensidad = reacciona más al sonido
      st.t += dt * (.042 + e * .06);          // ciclo de transformación (lento y continuo, 4 universos)
      st.travel += dt * (1 + e * 3.5);
      st.grow += dt * (.18 + e * .5);

      // Pesos suaves de cada universo: Oliver → Romy → Jamie XX → Alec. Siempre suman 1 y nunca saltan
      const raw = [0, 1, 2, 3].map(i => Math.pow(.5 + .5 * Math.cos(p.TWO_PI * (st.t - i / 4)), 2.6));
      const sum = raw[0] + raw[1] + raw[2] + raw[3];
      const w = raw.map(v => v / sum);
      secretNames.forEach((el, i) => { if (el) el.style.opacity = (.18 + w[i] * .82).toFixed(2); });

      const W = p.width, H = p.height, unit = Math.min(W, H);
      p.blendMode(p.BLEND);
      p.noStroke(); p.fill(8, 8, 8, 34 + w[2] * 30);   // estela: deja rastro mágico
      p.rect(0, 0, W, H);

      // Universo de Alec: la echeveria del About me nace desde el centro cuando le toca
      st.leafRot += dt * (.03 + e * .6);
      if (w[3] > .01) {
        const ctx = p.drawingContext, Lmax = Math.max(W, H) * .5 * (1 + e * .1) * (.35 + .65 * Math.sqrt(w[3]));
        const la = Math.min(1, w[3] * 1.3) * (.4 + .6 * I);
        ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-st.leafRot);
        for (let k = st.leaves.length - 1; k >= 0; k--) {
          const lf = st.leaves[k];
          const L = Lmax * (.3 + .7 * lf.f) * (1 + e * .18 * Math.sin(now * 5 - lf.f * 6));
          ctx.save();
          ctx.rotate(lf.a + Math.sin(now * .9 + lf.seed) * .025 * (1 + e * 3));
          succulentLeaf(ctx, L, L * (.2 + .1 * (1 - lf.f)), Math.min(1, e * 1.6) * (.5 + .5 * Math.sin(now * 3 - lf.f * 5)), la);
          ctx.restore();
        }
        ctx.restore();
      }

      p.push(); p.translate(W / 2, H / 2);
      p.blendMode(p.ADD); p.noFill();

      // Ondas de fondo (Jamie XX) que se desvanecen según su peso
      if (w[2] > .02) {
        const lines = Math.round(6 + 10 * N), step = Math.max(10, W / 120);
        for (let i = 0; i < lines; i++) {
          const y0 = (i / (lines - 1) - .5) * H * .9;
          p.stroke(245, 244, 239, (14 + e * 30) * w[2] * A);
          p.strokeWeight(.8);
          p.beginShape();
          for (let x = -W / 2 - step; x <= W / 2 + step; x += step) {
            p.curveVertex(x, y0 + Math.sin(x * .006 + st.travel * 1.6 + i * .4) * (10 + e * 40));
          }
          p.endShape();
        }
      }

      // Forma principal: anillos que se repiten hacia afuera y cambian de figura
      const rings = Math.max(3, Math.round(5 + 7 * N)), samples = 180;
      const neon = [[21, 255, 140], [0, 199, 255], [245, 54, 183]];
      const rot = now * .05 + Math.sin(now * .3) * .1 * w[0];
      p.rotate(rot);
      for (let k = 0; k < rings; k++) {
        const step = (k + st.grow) % rings;
        const life = 1 - step / rings;
        const R = unit * (.04 + step * (.456 / rings)) * (1 + e * .35);
        const col = mixColor(w, [[232, 222, 201], neon[k % 3], [245, 244, 239], k % 2 ? [52, 170, 108] : [236, 72, 104]]);
        p.stroke(col[0], col[1], col[2], (30 + life * 120) * (.7 + e * .6) * A * (1 - w[3] * .75));
        p.strokeWeight((.7 + life * 1.3 + e) * (.6 + .4 * I));
        const waveAmp = R * (.03 + w[2] * .16) * (.4 + e * 1.6) + w[1] * R * .02;
        const lobes = 6 + (k % 3) * 2;
        p.beginShape();
        for (let s = 0; s < samples; s++) {
          const a = s / samples * p.TWO_PI;
          const square = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));  // Oliver
          const shape = 1 + (square * .86 - 1) * w[0];                                    // círculo ↔ cuadrado
          const ripple = Math.sin(a * lobes + st.travel * 1.3 - k * .6) * waveAmp;        // ondas (Jamie)
          const pulse = Math.sin(now * 2 - k * .7) * R * .04 * w[1];                       // latido (Romy)
          const r = R * shape + ripple + pulse;
          p.vertex(Math.cos(a) * r, Math.sin(a) * r);
        }
        p.endShape(p.CLOSE);
      }

      // Chispas que orbitan y titilan (los puntos de Oliver, ahora en todos los colores)
      p.noStroke();
      const sparkCount = Math.round(20 + 70 * N);
      // cursor / toque llevado al marco girado del visual, para que las chispas lo esquiven
      updatePointer();
      const cos = Math.cos(-rot), sin = Math.sin(-rot);
      const qx = pointer.x - W / 2, qy = pointer.y - H / 2;
      const mx = qx * cos - qy * sin, my = qx * sin + qy * cos;
      st.sparks.forEach((sp, i) => {
        if (i >= sparkCount) return;
        sp.a += sp.s * (1 + e * 6) * M * (i % 2 ? 1 : -1);
        const r = unit * sp.r * (1 + Math.sin(now * .4 + sp.tw) * .06 + e * .15);
        const bx = Math.cos(sp.a) * r, by = Math.sin(sp.a) * r * (1 - w[2] * .45);
        // se apartan del cursor (suave) o salen disparadas con un clic / toque
        const dx = bx + sp.ox - mx, dy = by + sp.oy - my, d = Math.hypot(dx, dy) || 1;
        let f = 0;
        if (pointer.hover > .01 && d < 170) f += (1 - d / 170) ** 2 * 2.2 * pointer.hover;
        if (pointer.burst > .01 && d < 300) f += (1 - d / 300) * 14 * pointer.burst;
        sp.vx += dx / d * f; sp.vy += dy / d * f;
        sp.vx = (sp.vx - sp.ox * .02) * .88; sp.vy = (sp.vy - sp.oy * .02) * .88;   // regresan poco a poco
        sp.ox += sp.vx; sp.oy += sp.vy;
        const x = bx + sp.ox, y = by + sp.oy;
        const tw = .5 + .5 * Math.sin(now * 3 + sp.tw);
        const c = mixColor(w, [[255, 246, 225], neon[i % 3], [255, 255, 255], i % 2 ? [90, 210, 140] : [255, 110, 140]]);
        const size = (1.2 + e * 4) * sp.z;
        p.fill(c[0], c[1], c[2], 26 * tw * A); p.circle(x, y, size * 5);
        p.fill(c[0], c[1], c[2], Math.min(255, 200 * tw * A)); p.circle(x, y, size);
      });

      // Núcleo de luz que late con la música
      for (let g = 4; g > 0; g--) {
        p.fill(255, 250, 240, (8 + e * 30) / g * A);
        p.circle(0, 0, unit * (.05 + e * .14) * g);
      }
      p.pop();
      p.blendMode(p.BLEND);
    };
  };

  function openSecret(event) {
    if (!secret || secretOpen || !window.p5) return;
    secretOpen = true;
    const rect = secretPhoto.getBoundingClientRect();
    secret.style.setProperty('--x', `${rect.left + rect.width / 2}px`);
    secret.style.setProperty('--y', `${rect.top + rect.height / 2}px`);
    secret.hidden = false;
    document.body.classList.add('secret-open');
    requestAnimationFrame(() => requestAnimationFrame(() => secret.classList.add('is-open')));
    if (!secretSketch) secretSketch = new p5(secretP5, document.getElementById('sketch-secret'));
    else secretSketch.loop();
    // Si no suena nada, la magia empieza con la música
    if (music && music.paused && !audio.player && !audio.stream) {
      makeAnalyser(); routeMusic();
      audio.context.resume().catch(() => {});
      music.play().catch(() => {});
      if (toggle) toggle.hidden = false;
    }
    if (music && !music.paused) secretCurrent = 'intro';
    markSecretTrack();
    document.getElementById('secret-close').focus({ preventScroll: true });
  }

  function closeSecret() {
    if (!secretOpen) return;
    secretOpen = false;
    secret.classList.remove('is-open');
    document.body.classList.remove('secret-open');
    setTimeout(() => {
      if (secretOpen) return;
      secret.hidden = true;
      if (secretSketch) secretSketch.noLoop();
    }, 1100);
  }

  // Selector de las 4 canciones dentro de la zona secreta
  const secretTracks = document.querySelectorAll('.secret-track');
  let secretCurrent = null;

  function markSecretTrack() {
    const playing = linkActive ? 'link'
      : (music && !music.paused) ? 'intro'
      : (audio.player && !audio.player.paused ? secretCurrent : null);
    secretTracks.forEach(b => {
      const on = b.dataset.track === playing;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  function playSecretTrack(button) {
    const key = button.dataset.track;
    const isPlaying = button.classList.contains('is-active');
    disconnectSource();               // detiene micrófono o canción anterior
    clearLink();
    if (isPlaying) { if (music) music.pause(); secretCurrent = null; markSecretTrack(); return; }
    makeAnalyser();
    audio.context.resume().catch(() => {});
    if (key === 'intro') {
      routeMusic();
      music.play().catch(() => {}).finally(markSecretTrack);
      secretCurrent = 'intro';
      return;
    }
    if (music) music.pause();
    const { player } = getTrack(button.dataset.src);
    audio.player = player;
    secretCurrent = key;
    if (!player._secretMarks) {
      player._secretMarks = true;
      player.addEventListener('playing', markSecretTrack);
      player.addEventListener('pause', markSecretTrack);
    }
    player.play().catch(() => {});
    markSecretTrack();
  }

  document.querySelectorAll('button.secret-track[data-src]').forEach(b => b.addEventListener('click', () => playSecretTrack(b)));

  // ---------- Link de YouTube, SoundCloud o Spotify ----------
  // Sus reproductores no dejan leer el audio, así que la canción se reproduce en un
  // reproductor incrustado y el visual la "escucha" compartiendo el audio de la pestaña
  // (Chrome/Edge de computadora) o con el micrófono como alternativa.
  const linkPanel = document.getElementById('secret-link-panel');
  const linkForm = document.getElementById('secret-link-form');
  const linkInput = document.getElementById('secret-link-input');
  const linkEmbed = document.getElementById('secret-link-embed');
  const linkStatus = document.getElementById('secret-link-status');
  const linkConnect = document.getElementById('secret-link-connect');
  const linkMic = document.getElementById('secret-link-mic');
  let linkActive = false;

  const setLinkStatus = msg => { if (linkStatus) linkStatus.textContent = msg; };
  const canCaptureTab = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) && !/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

  function embedFromUrl(raw) {
    let url;
    try { url = new URL(raw.trim()); } catch (_) { return null; }
    const host = url.hostname.replace(/^www\.|^m\.|^music\./, '');
    if (host === 'youtu.be' || host === 'youtube.com') {
      let id = host === 'youtu.be' ? url.pathname.slice(1) : url.searchParams.get('v');
      if (!id) { const m = url.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{6,})/); if (m) id = m[1]; }
      if (!id) return null;
      return { src: `https://www.youtube.com/embed/${id.split(/[?&/]/)[0]}?autoplay=1&playsinline=1&rel=0`, height: 200, name: 'YouTube' };
    }
    if (host === 'open.spotify.com') {
      const m = url.pathname.match(/(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/);
      if (!m) return null;
      return { src: `https://open.spotify.com/embed/${m[1]}/${m[2]}?theme=0`, height: m[1] === 'track' || m[1] === 'episode' ? 152 : 352, name: 'Spotify' };
    }
    if (host === 'soundcloud.com' || host === 'on.soundcloud.com') {
      return { src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(url.href)}&auto_play=true&visual=false&color=%23efeee9&show_comments=false`, height: 166, name: 'SoundCloud' };
    }
    return null;
  }

  function clearLink() {
    if (!linkActive) return;
    linkActive = false;
    if (linkEmbed) linkEmbed.innerHTML = '';
    if (linkPanel) linkPanel.classList.remove('has-embed');
    setLinkStatus('');
  }

  async function connectTabAudio() {
    if (!canCaptureTab) { setLinkStatus('Tu navegador no deja compartir el audio de la pestaña. Usa el micrófono.'); return; }
    disconnectSource();
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        preferCurrentTab: true, selfBrowserSurface: 'include', systemAudio: 'include',
      });
      if (!stream.getAudioTracks().length) {
        stream.getTracks().forEach(t => t.stop());
        setLinkStatus('No se compartió el audio. Elige "Esta pestaña" y activa "Compartir audio de la pestaña".');
        return;
      }
      stream.getVideoTracks().forEach(t => { t.enabled = false; });   // solo nos interesa el sonido
      makeAnalyser();
      await audio.context.resume();
      audio.stream = stream;
      audio.source = audio.context.createMediaStreamSource(stream);
      audio.source.connect(audio.analyser);   // sin conectar a las bocinas: evita eco
      stream.getAudioTracks()[0].addEventListener('ended', () => setLinkStatus('Se dejó de compartir el audio.'));
      setLinkStatus('✦ Conectado: el visual está escuchando la canción.');
    } catch (err) {
      setLinkStatus(err && err.name === 'NotAllowedError' ? 'Cancelaste el permiso para compartir el audio.' : 'No se pudo conectar el audio de la pestaña.');
    }
  }

  async function connectMic() {
    disconnectSource();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      makeAnalyser();
      await audio.context.resume();
      audio.stream = stream;
      audio.source = audio.context.createMediaStreamSource(stream);
      audio.source.connect(audio.analyser);
      setLinkStatus('✦ Micrófono activo: sube el volumen de tus bocinas.');
    } catch (_) {
      setLinkStatus('No se pudo usar el micrófono.');
    }
  }

  document.getElementById('secret-link-open')?.addEventListener('click', () => {
    linkPanel.hidden = !linkPanel.hidden;
    if (!linkPanel.hidden) linkInput.focus();
  });
  document.getElementById('secret-link-close')?.addEventListener('click', () => { linkPanel.hidden = true; });

  linkForm?.addEventListener('submit', e => {
    e.preventDefault();
    const embed = embedFromUrl(linkInput.value);
    if (!embed) { setLinkStatus('Pega un link de YouTube, SoundCloud o Spotify.'); return; }
    disconnectSource();
    if (music) music.pause();
    linkActive = true;
    secretCurrent = 'link';
    linkEmbed.innerHTML = '';
    const frame = document.createElement('iframe');
    frame.src = embed.src;
    frame.height = embed.height;
    frame.title = `Reproductor de ${embed.name}`;
    frame.allow = 'autoplay; encrypted-media; clipboard-write; picture-in-picture; fullscreen';
    frame.loading = 'eager';
    linkEmbed.appendChild(frame);
    linkPanel.classList.add('has-embed');
    linkConnect.hidden = !canCaptureTab;
    setLinkStatus(canCaptureTab
      ? `Dale play en ${embed.name} y luego "Conectar al visual".`
      : `Dale play en ${embed.name} y usa el micrófono para que el visual reaccione.`);
    markSecretTrack();
  });
  linkConnect?.addEventListener('click', connectTabAudio);
  linkMic?.addEventListener('click', connectMic);

  if (music) { music.addEventListener('play', markSecretTrack); music.addEventListener('pause', markSecretTrack); }

  if (secret && secretPhoto) {
    secretPhoto.addEventListener('click', openSecret);
    document.getElementById('secret-close').addEventListener('click', closeSecret);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSecret(); });
  }

  if (window.p5) profiles.forEach(profile => new p5(baseSketch(profile), document.getElementById(`sketch-${profile}`)));
  // Hoja de echeveria (About me y easter egg): negra, solo se insinúa la punta
  // verde → rojo/rosa. alpha permite usarla más tenue.
  function succulentLeaf(ctx, L, wd, glow, alpha = 1) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(L * .22, -wd, L * .68, -wd * .62, L, 0);   // punta afilada: un pico
    ctx.bezierCurveTo(L * .68, wd * .62, L * .22, wd, 0, 0);
    ctx.closePath();
    const fill = ctx.createLinearGradient(0, 0, L, 0);
    fill.addColorStop(0, `rgba(5,6,5,${alpha})`);
    fill.addColorStop(.72, `rgba(5,6,5,${alpha})`);
    fill.addColorStop(1, `rgba(${Math.round(30 + 40 * glow)},14,22,${alpha})`);
    ctx.fillStyle = fill;
    ctx.fill();
    const edge = ctx.createLinearGradient(0, 0, L, 0);
    edge.addColorStop(0, 'rgba(40,140,90,0)');
    edge.addColorStop(.5, 'rgba(40,140,90,0)');
    edge.addColorStop(.78, `rgba(52,170,108,${(.6 + .3 * glow) * alpha})`);
    edge.addColorStop(1, `rgba(236,72,104,${(.55 + .45 * glow) * alpha})`);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // ---------- Sección oculta: About me (Alec) ----------
  // Una echeveria hecha de picos que nace desde el centro: base verde oscuro → puntas rojizas/rosas.
  // Gira al ritmo de la música.
  const alec = document.getElementById('alec');
  let alecSketch = null, alecOpen = false, alecPlayer = null, alecResumeIntro = false;

  const alecP5 = (p) => {
    const st = { e: 0, rot: 0, clock: 0, last: 0, born: 0, leaves: [] };
    const GOLDEN = Math.PI * (3 - Math.sqrt(5));     // ángulo dorado: así crecen las suculentas
    const TOTAL = 56;

    p.setup = () => {
      p.createCanvas(window.innerWidth, window.innerHeight).elt.setAttribute('aria-hidden', 'true');
      p.pixelDensity(Math.min(window.devicePixelRatio || 1, 1.5));
      st.leaves = Array.from({ length: TOTAL }, (_, k) => ({
        a: k * GOLDEN, f: Math.sqrt((k + 1) / TOTAL), seed: Math.random() * 100,
      }));
    };
    p.windowResized = () => p.resizeCanvas(window.innerWidth, window.innerHeight);
    p._alecReset = () => { st.born = st.clock; st.last = 0; };

    p.draw = () => {
      const real = p.millis() * .001;
      const dt = Math.min(real - (st.last || real), .05);
      st.last = real; st.clock += dt;
      const now = st.clock;
      st.e += (readLevel() - st.e) * .08;
      const e = st.e;
      st.rot += dt * (.035 + e * .9);                 // gira más rápido cuando la música sube

      const W = p.width, H = p.height, ctx = p.drawingContext;
      const cx = W / 2, cy = H / 2;
      const Lmax = Math.max(W, H) * (W < 600 ? .5 : .46) * (1 + e * .1);
      const born = Math.min(1, (now - st.born) / 2.6);  // nace desde el centro al abrir

      p.background(7, 9, 7);
      // halo muy tenue solo alrededor de las puntas; el centro se queda negro
      const halo = ctx.createRadialGradient(cx, cy, Lmax * .35, cx, cy, Lmax * 1.05);
      halo.addColorStop(0, 'rgba(7,9,7,0)');
      halo.addColorStop(.6, `rgba(232,72,104,${.03 + e * .08})`);
      halo.addColorStop(1, 'rgba(7,9,7,0)');
      ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(st.rot);
      // de afuera hacia adentro: las hojas del centro quedan encima, como en la planta real
      for (let k = TOTAL - 1; k >= 0; k--) {
        const lf = st.leaves[k];
        const appear = Math.min(1, Math.max(0, born * 1.5 - lf.f * .5));
        if (appear <= 0) continue;
        const grow = 1 - Math.pow(1 - appear, 3);
        const beat = 1 + e * .22 * Math.sin(now * 5 - lf.f * 6);
        const L = Lmax * (.12 + .88 * lf.f) * grow * beat;
        const wd = L * (.2 + .1 * (1 - lf.f));
        ctx.save();
        ctx.rotate(lf.a + Math.sin(now * .9 + lf.seed) * .025 * (1 + e * 3));
        ctx.translate(L * .04, 0);
        succulentLeaf(ctx, L, wd, Math.min(1, e * 1.6) * (.5 + .5 * Math.sin(now * 3 - lf.f * 5)));
        ctx.restore();
      }
      ctx.restore();
    };
  };

  function openAlec(event) {
    if (event) event.preventDefault();
    if (!alec || alecOpen || !window.p5) return;
    alecOpen = true;
    alec.hidden = false;
    document.body.classList.add('alec-open');
    requestAnimationFrame(() => requestAnimationFrame(() => alec.classList.add('is-open')));
    if (!alecSketch) alecSketch = new p5(alecP5, document.getElementById('sketch-alec'));
    else alecSketch.loop();
    // la planta vuelve a nacer desde el centro cada vez que se abre
    if (alecSketch._alecReset) alecSketch._alecReset();
    // Al abrir suena "Waited All Night"
    alecResumeIntro = !!(music && !music.paused);
    disconnectSource();
    if (music) music.pause();
    makeAnalyser();
    audio.context.resume().catch(() => {});
    const { player } = getTrack('sound/waited.mp3');
    audio.player = player;
    alecPlayer = player;
    player.play().catch(() => {});
    document.getElementById('alec-close').focus({ preventScroll: true });
  }

  function closeAlec() {
    if (!alecOpen) return;
    alecOpen = false;
    alec.classList.remove('is-open');
    document.body.classList.remove('alec-open');
    // al salir se detiene "Waited All Night" y vuelve la música que sonaba antes
    if (alecPlayer && audio.player === alecPlayer) {
      disconnectSource();
      if (alecResumeIntro && music) { routeMusic(); music.play().catch(() => {}); }
    }
    alecPlayer = null;
    setTimeout(() => {
      if (alecOpen) return;
      alec.hidden = true;
      if (alecSketch) alecSketch.noLoop();
    }, 1200);
  }

  if (alec) {
    document.getElementById('alec-open')?.addEventListener('click', openAlec);
    document.getElementById('alec-close')?.addEventListener('click', closeAlec);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAlec(); });
  }

})();

// ---------- Menú de tres rayas (móvil) ----------
(() => {
  const button = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  if (!button || !nav) return;
  const setOpen = open => {
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };
  button.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  // "THE XX" siempre regresa al inicio (y cierra el menú si está abierto)
  document.querySelector('.wordmark')?.addEventListener('click', e => {
    e.preventDefault();
    setOpen(false);
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', location.pathname + location.search);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 800) setOpen(false); });
})();

// ---------- Recorrer y leer toda la página con el tabulador ----------
// Solo si el usuario lo pide: con el primer Tab aparece "Activar lectura con teclado".
// Al activarlo, el Tab también se detiene en las partes importantes (títulos, descripciones
// y álbumes). La zona secreta (easter egg) se queda fuera: la foto de la banda no recibe foco.
(() => {
  const IMPORTANT = [
    '#hero-title', '.hero-description',
    '#about-title', '.about-text', '.band-album',
    '#members-title',
    '.profile-copy h2', '.profile-description', '.profile .album',
    '#reunion-title', '.reunion-lead',
    '#alec-title', '.alec-sub', '.alec-text',
  ].join(', ');
  const main = document.querySelector('main');
  const alec = document.getElementById('alec');
  const kbButton = document.getElementById('kb-mode');
  // En celular (pantalla táctil) no hay tabulador: se quita todo lo del modo teclado
  const touch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (touch) {
    kbButton?.remove();
  }
  let readMode = false;

  function setReadMode(on) {
    readMode = on;
    document.querySelectorAll(IMPORTANT).forEach(el => {
      if (el.closest('[aria-hidden="true"]')) return;
      if (on) { el.setAttribute('tabindex', '0'); el.classList.add('kb-read'); }
      else { el.removeAttribute('tabindex'); el.classList.remove('kb-read'); }
    });
    document.body.classList.toggle('kb-mode', on);
    if (kbButton) {
      kbButton.textContent = on ? 'Desactivar lectura con teclado' : 'Activar lectura con teclado';
      kbButton.setAttribute('aria-pressed', String(on));
    }
  }
  if (kbButton) kbButton.addEventListener('click', () => {
    setReadMode(!readMode);
    if (readMode) document.getElementById('hero-title')?.focus();
  });

  // Al llegar con el Tab, el bloque se acomoda al centro de la pantalla
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let usingKeys = false;
  document.addEventListener('keydown', e => { if (e.key === 'Tab') usingKeys = true; });
  document.addEventListener('mousedown', () => { usingKeys = false; });
  document.addEventListener('focusin', e => {
    if (!usingKeys || !readMode) return;
    const el = e.target;
    if (!(main && main.contains(el))) return;
    const r = el.getBoundingClientRect(), vh = window.innerHeight;
    const tall = r.height > vh * .7;
    if (tall ? Math.abs(r.top - vh * .14) < 30 : (r.top > vh * .2 && r.bottom < vh * .8)) return;
    el.scrollIntoView({ block: tall ? 'start' : 'center', behavior: reduce ? 'auto' : 'smooth' });
  });

  // El Tab se queda dentro de lo que esté abierto (aviso, menú de móvil o About me)
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';
  function trapIn(container, extra) {
    const list = [...(extra ? [extra] : []), ...container.querySelectorAll(FOCUSABLE)]
      .filter(el => !el.hidden && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
    return list;
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    let list = null;
    const modal = document.getElementById('intro-modal');
    const nav = document.getElementById('main-nav');
    if (modal && document.body.contains(modal) && !modal.classList.contains('is-hidden')) list = trapIn(modal);
    else if (alec && !alec.hidden && alec.classList.contains('is-open')) list = trapIn(alec);
    else if (nav && nav.classList.contains('is-open')) list = trapIn(nav, document.getElementById('menu-toggle'));
    if (!list || !list.length) return;
    const first = list[0], last = list[list.length - 1];
    const idx = list.indexOf(document.activeElement);
    if (e.shiftKey && (idx <= 0)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (idx === -1 || idx === list.length - 1)) { e.preventDefault(); first.focus(); }
  });

  // Al cerrar About me, el foco regresa a donde estaba (✦ del menú o el botón de menú en móvil)
  function backFromAlec() {
    setTimeout(() => {
      const opener = document.getElementById('alec-open');
      const target = opener && opener.getClientRects().length && getComputedStyle(opener).visibility !== 'hidden'
        ? opener : document.getElementById('menu-toggle');
      target?.focus({ preventScroll: true });
    }, 60);
  }
  document.getElementById('alec-close')?.addEventListener('click', backFromAlec);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && alec && !alec.hidden) backFromAlec(); });

  // El aviso inicial recibe el foco para que el primer Tab ya funcione
  const play = document.getElementById('intro-play');
  if (play) play.focus({ preventScroll: true });
  // Al cerrar el aviso, el foco pasa a "Activar lectura con teclado"
  // (solo si se cerró con el teclado: con el mouse no aparece nada)
  ['intro-play', 'intro-skip'].forEach(id => document.getElementById(id)?.addEventListener('click', e => {
    if (e.detail !== 0) { document.activeElement?.blur(); return; }
    setTimeout(() => document.getElementById('kb-mode')?.focus({ preventScroll: true }), 60);
  }));
})();
