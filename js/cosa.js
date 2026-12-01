(() => {
  const audio = { context: null, analyser: null, data: null, source: null, stream: null, player: null, level: 0 };
  const profiles = ['olliver', 'romie', 'jamie'];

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
      audio.player.removeAttribute('src');
      audio.player.load();
      audio.player = null;
    }
    document.querySelectorAll('.audio-button').forEach(button => {
      button.classList.remove('is-active');
      button.innerHTML = '<span class="audio-icon">◉</span> Activar micrófono';
    });
  }

  async function useMicrophone(profile, button) {
    disconnectSource();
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
      setStatus(profile, error.name === 'NotAllowedError' ? 'Permite el micrófono en tu navegador para activar el visual.' : 'No se pudo acceder al micrófono. Prueba con un archivo de audio.');
    }
  }

  function useFile(profile, file) {
    if (!file) return;
    disconnectSource();
    const player = new Audio();
    player.src = URL.createObjectURL(file);
    player.loop = true;
    player.crossOrigin = 'anonymous';
    audio.player = player;
    audio.source = audio.context.createMediaElementSource(player);
    audio.source.connect(makeAnalyser());
    audio.source.connect(audio.context.destination);
    audio.context.resume().then(() => player.play()).then(() => {
      setStatus(profile, `Reproduciendo: ${file.name}`);
    }).catch(() => setStatus(profile, 'No se pudo reproducir este archivo de audio.'));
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
        setStatus(profile, 'El micrófono requiere una conexión segura (HTTPS o localhost). También puedes elegir un archivo.');
        return;
      }
      makeAnalyser();
      await useMicrophone(profile, button);
    });
  });

  document.querySelectorAll('.audio-file').forEach(input => {
    input.addEventListener('change', () => {
      const profile = input.closest('.profile').dataset.profile;
      makeAnalyser();
      useFile(profile, input.files[0]);
    });
  });

  const baseSketch = (profile) => (p) => {
    let active = false;
    let phase = 0;
    let particles = [];

    p.setup = () => {
      const parent = document.getElementById(`sketch-${profile}`);
      const canvas = p.createCanvas(parent.clientWidth, parent.clientHeight);
      canvas.elt.setAttribute('aria-hidden', 'true');
      p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
      p.noiseSeed(profile === 'olliver' ? 8 : profile === 'romie' ? 22 : 36);
      particles = Array.from({ length: 34 }, (_, i) => ({
        x: p.random(-.5, .5), y: p.random(-.5, .5), speed: p.random(.002, .012), offset: i * .22,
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
      if (profile === 'olliver') drawOlliver(p, energy, phase, particles);
      if (profile === 'romie') drawRomie(p, energy, phase);
      if (profile === 'jamie') drawJamie(p, energy, phase);
    };
  };

  function drawOlliver(p, energy, phase, particles) {
    p.background(21, 20, 18, 230);
    const cx = p.width * .5, cy = p.height * .51;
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
      dot.x += Math.sin(phase + dot.offset) * dot.speed * (1 + energy * 6);
      dot.y += Math.cos(phase * .8 + dot.offset) * dot.speed * (1 + energy * 6);
      if (Math.abs(dot.x) > .48) dot.x *= -.95;
      if (Math.abs(dot.y) > .48) dot.y *= -.95;
      p.noStroke(); p.fill(i % 4 === 0 ? 239 : 205, i % 4 === 0 ? 236 : 195, i % 4 === 0 ? 227 : 171, 100);
      p.rect(p.width * (.5 + dot.x), p.height * (.5 + dot.y), 1.5 + energy * 5);
    });
  }

  function drawRomie(p, energy, phase) {
    p.background(5, 16, 17, 75);
    const cx = p.width * .5, cy = p.height * .51;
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

  function drawJamie(p, energy, phase) {
    p.background(9, 9, 9, 215);
    p.push(); p.translate(p.width / 2, p.height / 2);
    const count = 62;
    for (let i = 0; i < count; i++) {
      const y = (i / count - .5) * p.height * 1.5;
      const sway = Math.sin(phase * (1 + i % 5 * .12) + i * .38) * (8 + energy * 85);
      const x = sway + Math.sin(i * 9 + phase * 3) * energy * 16;
      const speed = 18 + energy * 220;
      p.stroke(245, 244, 239, 95 + 145 * (i % 4) / 4);
      p.strokeWeight(i % 7 === 0 ? 2 : .7);
      p.line(x - speed * (i % 2 ? 1 : .55), y, x + speed * (i % 2 ? .55 : 1), y + Math.sin(phase * 2 + i) * 6);
    }
    p.pop();
  }

  if (window.p5) profiles.forEach(profile => new p5(baseSketch(profile), document.getElementById(`sketch-${profile}`)));
})();
