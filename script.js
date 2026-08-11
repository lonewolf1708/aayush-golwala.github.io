/* ==========================================================================
   AAYUSH GOLWALA - SPACE ENGINEERING PORTFOLIO SCRIPT
   Interactive Canvases, Orbital Mechanics Engine & Web Audio Synth
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // 1. BACKGROUND SPACE & NEBULA CANVAS
  const bgCanvas = document.getElementById('space-canvas');
  const bgCtx = bgCanvas.getContext('2d');
  let stars = [];
  let mouse = { x: null, y: null, radius: 150 };

  function resizeBgCanvas() {
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
    initStars();
  }

  function initStars() {
    stars = [];
    const count = Math.floor((bgCanvas.width * bgCanvas.height) / 4000);
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * bgCanvas.width,
        y: Math.random() * bgCanvas.height,
        radius: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.8 + 0.2,
        speed: Math.random() * 0.3 + 0.05,
        color: Math.random() > 0.3 ? '#00f0ff' : (Math.random() > 0.5 ? '#7b2cbf' : '#ffffff')
      });
    }
  }

  function drawBgStars() {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    stars.forEach(star => {
      star.y -= star.speed;
      if (star.y < 0) {
        star.y = bgCanvas.height;
        star.x = Math.random() * bgCanvas.width;
      }
      bgCtx.beginPath();
      bgCtx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      bgCtx.fillStyle = star.color;
      bgCtx.globalAlpha = star.alpha;
      bgCtx.fill();
    });
    bgCtx.globalAlpha = 1.0;
    requestAnimationFrame(drawBgStars);
  }

  window.addEventListener('resize', resizeBgCanvas);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  resizeBgCanvas();
  drawBgStars();

  // 2. HERO ORBITAL DYNAMICS SIMULATOR CANVAS
  const orbitCanvas = document.getElementById('orbit-sim-canvas');
  const orbitCtx = orbitCanvas.getContext('2d');
  let currentMode = 'collider'; // 'collider', 'cubesat', 'thermal'
  let angle = 0;
  let particles = [];

  function resizeOrbitCanvas() {
    const rect = orbitCanvas.parentElement.getBoundingClientRect();
    orbitCanvas.width = rect.width - 48; // padding accounted
    orbitCanvas.height = 320;
    initSimParticles();
  }

  function initSimParticles() {
    particles = [];
    const num = 180;
    for (let i = 0; i < num; i++) {
      particles.push({
        orbitRadius: 90 + Math.random() * 25,
        angle: (i / num) * Math.PI * 2,
        speed: 0.01 + Math.random() * 0.005,
        size: Math.random() * 2 + 1,
        color: i % 12 === 0 ? '#ff007f' : (i % 3 === 0 ? '#00ff9d' : '#00f0ff')
      });
    }
  }

  function renderOrbitSim() {
    orbitCtx.clearRect(0, 0, orbitCanvas.width, orbitCanvas.height);
    const cx = orbitCanvas.width / 2;
    const cy = orbitCanvas.height / 2;

    if (currentMode === 'collider') {
      // Draw Earth Core
      const earthGradient = orbitCtx.createRadialGradient(cx, cy, 10, cx, cy, 60);
      earthGradient.addColorStop(0, '#3a86ff');
      earthGradient.addColorStop(0.7, '#00f0ff');
      earthGradient.addColorStop(1, '#050713');
      
      orbitCtx.beginPath();
      orbitCtx.arc(cx, cy, 65, 0, Math.PI * 2);
      orbitCtx.fillStyle = earthGradient;
      orbitCtx.fill();
      orbitCtx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
      orbitCtx.lineWidth = 1.5;
      orbitCtx.stroke();

      // Earth atmosphere glow
      orbitCtx.beginPath();
      orbitCtx.arc(cx, cy, 70, 0, Math.PI * 2);
      orbitCtx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
      orbitCtx.lineWidth = 6;
      orbitCtx.stroke();

      // Render 47,000 Satellite Ring Particles in 1000km SSO
      orbitCtx.save();
      orbitCtx.translate(cx, cy);
      orbitCtx.rotate(0.35); // SSO Inclination slant angle

      // Orbit track line
      orbitCtx.beginPath();
      orbitCtx.ellipse(0, 0, 110, 45, 0, 0, Math.PI * 2);
      orbitCtx.strokeStyle = 'rgba(0, 240, 255, 0.2)';
      orbitCtx.lineWidth = 1;
      orbitCtx.setLineDash([4, 4]);
      orbitCtx.stroke();
      orbitCtx.setLineDash([]);

      // Satellite particles
      particles.forEach(p => {
        p.angle += p.speed;
        const x = Math.cos(p.angle) * p.orbitRadius;
        const y = Math.sin(p.angle) * (p.orbitRadius * 0.4);

        orbitCtx.beginPath();
        orbitCtx.arc(x, y, p.size, 0, Math.PI * 2);
        orbitCtx.fillStyle = p.color;
        orbitCtx.fill();

        // Connect nearby nodes
        if (p.size > 2) {
          orbitCtx.beginPath();
          orbitCtx.arc(x, y, p.size * 2, 0, Math.PI * 2);
          orbitCtx.fillStyle = 'rgba(0, 240, 255, 0.15)';
          orbitCtx.fill();
        }
      });

      orbitCtx.restore();

    } else if (currentMode === 'cubesat') {
      // 8U CubeSat 3D Wireframe Rotator
      angle += 0.015;
      orbitCtx.save();
      orbitCtx.translate(cx, cy);

      // CubeSat Bus wireframe box
      const size = 60;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      // Draw CubeSat structure
      orbitCtx.strokeStyle = '#00f0ff';
      orbitCtx.lineWidth = 2;
      orbitCtx.strokeRect(-size, -size * 0.6, size * 2, size * 1.2);

      // Solar Panels
      orbitCtx.fillStyle = 'rgba(123, 44, 191, 0.4)';
      orbitCtx.fillRect(-size * 2.2, -size * 0.4, size * 1.1, size * 0.8);
      orbitCtx.strokeRect(-size * 2.2, -size * 0.4, size * 1.1, size * 0.8);

      orbitCtx.fillRect(size * 1.1, -size * 0.4, size * 1.1, size * 0.8);
      orbitCtx.strokeRect(size * 1.1, -size * 0.4, size * 1.1, size * 0.8);

      // 360° Rotating Camera Payload Mount
      const camX = Math.cos(angle * 2) * 20;
      const camY = Math.sin(angle * 2) * 10;
      orbitCtx.beginPath();
      orbitCtx.arc(camX, camY, 14, 0, Math.PI * 2);
      orbitCtx.fillStyle = '#ff007f';
      orbitCtx.fill();
      orbitCtx.strokeStyle = '#ffffff';
      orbitCtx.stroke();

      // Camera lens beam
      orbitCtx.beginPath();
      orbitCtx.moveTo(camX, camY);
      orbitCtx.lineTo(camX + Math.cos(angle * 2) * 80, camY + Math.sin(angle * 2) * 60);
      orbitCtx.strokeStyle = 'rgba(255, 0, 127, 0.3)';
      orbitCtx.lineWidth = 3;
      orbitCtx.stroke();

      orbitCtx.restore();

    } else if (currentMode === 'thermal') {
      // 100 kN Solid Rocket Motor Thermal Gradient Nozzle
      angle += 0.02;
      const gradient = orbitCtx.createLinearGradient(50, cy, orbitCanvas.width - 50, cy);
      gradient.addColorStop(0, '#ff0055'); // Combustion Chamber hot
      gradient.addColorStop(0.35, '#ffb703'); // Throat max heat
      gradient.addColorStop(0.7, '#00f0ff'); // Water Jacket Cooled
      gradient.addColorStop(1, '#050713'); // Exhaust

      orbitCtx.beginPath();
      orbitCtx.moveTo(40, cy - 80);
      orbitCtx.lineTo(130, cy - 30); // Throat constriction
      orbitCtx.lineTo(orbitCanvas.width - 60, cy - 90); // Divergent section
      orbitCtx.lineTo(orbitCanvas.width - 60, cy + 90);
      orbitCtx.lineTo(130, cy + 30);
      orbitCtx.lineTo(40, cy + 80);
      orbitCtx.closePath();

      orbitCtx.fillStyle = gradient;
      orbitCtx.fill();
      orbitCtx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      orbitCtx.lineWidth = 2;
      orbitCtx.stroke();

      // Water cooling jacket lines
      orbitCtx.beginPath();
      orbitCtx.arc(130, cy, 45, 0, Math.PI * 2);
      orbitCtx.strokeStyle = '#00ff9d';
      orbitCtx.lineWidth = 3;
      orbitCtx.setLineDash([6, 6]);
      orbitCtx.stroke();
      orbitCtx.setLineDash([]);
    }

    requestAnimationFrame(renderOrbitSim);
  }

  // Simulation mode buttons
  document.getElementById('sim-mode-collider').addEventListener('click', (e) => {
    setSimMode('collider', e.target);
  });
  document.getElementById('sim-mode-cubesat').addEventListener('click', (e) => {
    setSimMode('cubesat', e.target);
  });
  document.getElementById('sim-mode-thermal').addEventListener('click', (e) => {
    setSimMode('thermal', e.target);
  });

  function setSimMode(mode, targetBtn) {
    currentMode = mode;
    document.querySelectorAll('.sim-btn').forEach(b => b.classList.remove('active'));
    targetBtn.classList.add('active');

    // Update telemetry readouts
    if (mode === 'collider') {
      document.getElementById('readout-alt').textContent = '1,000 km SSO';
      document.getElementById('readout-grav').textContent = 'J2–J6 Zonal + 4x4';
      document.getElementById('readout-drift').textContent = '< 1.0 km/day';
      document.getElementById('readout-dv').textContent = 'mN-Class Active';
    } else if (mode === 'cubesat') {
      document.getElementById('readout-alt').textContent = '500 km SSO (8U)';
      document.getElementById('readout-grav').textContent = 'EnduroSat Gen Bus';
      document.getElementById('readout-drift').textContent = '360° Cam Actuated';
      document.getElementById('readout-dv').textContent = 'Ground Link Active';
    } else if (mode === 'thermal') {
      document.getElementById('readout-alt').textContent = '100 kN Solid Motor';
      document.getElementById('readout-grav').textContent = 'Throat MEOP Verified';
      document.getElementById('readout-drift').textContent = 'Water Jacket Active';
      document.getElementById('readout-dv').textContent = 'Monte Carlo Robust';
    }
  }

  window.addEventListener('resize', resizeOrbitCanvas);
  setTimeout(() => {
    resizeOrbitCanvas();
    renderOrbitSim();
  }, 100);

  // 3. MINI CANVASES IN PROJECT CARDS
  function initMiniCanvases() {
    // Mini Canvas 1: Collider Ring
    const c1 = document.getElementById('canvas-collider');
    if (c1) {
      c1.width = 320; c1.height = 180;
      const ctx = c1.getContext('2d');
      let t = 0;
      function anim1() {
        ctx.clearRect(0,0,320,180);
        t += 0.02;
        ctx.beginPath();
        ctx.arc(160, 90, 50, 0, Math.PI * 2);
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 2;
        ctx.stroke();

        for (let i = 0; i < 24; i++) {
          const a = t + (i / 24) * Math.PI * 2;
          const x = 160 + Math.cos(a) * 65;
          const y = 90 + Math.sin(a) * 25;
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fillStyle = i % 2 === 0 ? '#ff007f' : '#00ff9d';
          ctx.fill();
        }
        requestAnimationFrame(anim1);
      }
      anim1();
    }

    // Mini Canvas 2: 8U CubeSat 360 Camera
    const c2 = document.getElementById('canvas-cubesat');
    if (c2) {
      c2.width = 320; c2.height = 180;
      const ctx = c2.getContext('2d');
      let t = 0;
      function anim2() {
        ctx.clearRect(0,0,320,180);
        t += 0.03;
        ctx.strokeStyle = '#3a86ff';
        ctx.strokeRect(110, 60, 100, 60);

        const cx = 160 + Math.cos(t) * 35;
        const cy = 90 + Math.sin(t) * 20;
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#ff007f';
        ctx.fill();
        requestAnimationFrame(anim2);
      }
      anim2();
    }

    // Mini Canvas 3: Nozzle Thermal Heatmap
    const c3 = document.getElementById('canvas-thermal');
    if (c3) {
      c3.width = 320; c3.height = 180;
      const ctx = c3.getContext('2d');
      let t = 0;
      function anim3() {
        ctx.clearRect(0,0,320,180);
        t += 0.05;
        const grad = ctx.createRadialGradient(160, 90, 5, 160, 90, 70);
        grad.addColorStop(0, '#ff0055');
        grad.addColorStop(0.5, '#ffb703');
        grad.addColorStop(1, '#050713');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(160, 90, 70, 0, Math.PI * 2);
        ctx.fill();
        requestAnimationFrame(anim3);
      }
      anim3();
    }

    // Mini Canvas 4: HRE ECT Tomography
    const c4 = document.getElementById('canvas-ect');
    if (c4) {
      c4.width = 320; c4.height = 180;
      const ctx = c4.getContext('2d');
      let t = 0;
      function anim4() {
        ctx.clearRect(0,0,320,180);
        t += 0.04;
        ctx.beginPath();
        ctx.arc(160, 90, 55, 0, Math.PI * 2);
        ctx.strokeStyle = '#00ff9d';
        ctx.lineWidth = 3;
        ctx.stroke();

        const pulse = Math.sin(t) * 15 + 30;
        ctx.beginPath();
        ctx.arc(160, 90, pulse, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 240, 255, 0.3)';
        ctx.fill();
        requestAnimationFrame(anim4);
      }
      anim4();
    }
  }

  initMiniCanvases();

  // 4. SKILLS FILTER TABS
  const filterBtns = document.querySelectorAll('.filter-btn');
  const skillChips = document.querySelectorAll('.skill-chip');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const cat = btn.getAttribute('data-category');
      skillChips.forEach(chip => {
        if (cat === 'all' || chip.getAttribute('data-category') === cat) {
          chip.style.display = 'flex';
        } else {
          chip.style.display = 'none';
        }
      });
    });
  });

  // 5. SCI-FI WEB AUDIO SYNTHESIZER (AMBIENCE TOGGLE)
  let audioCtx = null;
  let isAudioPlaying = false;
  let oscillator = null;
  let gainNode = null;

  const audioBtn = document.getElementById('audio-toggle-btn');
  audioBtn.addEventListener('click', () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (!isAudioPlaying) {
      oscillator = audioCtx.createOscillator();
      gainNode = audioCtx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(110, audioCtx.currentTime); // Low space hum A2
      gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.start();

      isAudioPlaying = true;
      audioBtn.textContent = '🔊';
      showToast('Space Ambience Audio Enabled');
    } else {
      if (gainNode) {
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.5);
        setTimeout(() => {
          oscillator.stop();
          isAudioPlaying = false;
          audioBtn.textContent = '🔇';
          showToast('Space Ambience Audio Muted');
        }, 500);
      }
    }
  });

  // 6. MODAL SYSTEM & ACTIONS
  const hostingModal = document.getElementById('hosting-modal');
  const resumeModal = document.getElementById('resume-modal');

  document.getElementById('hosting-guide-btn').addEventListener('click', () => {
    openModal(hostingModal);
  });

  document.getElementById('view-resume-btn').addEventListener('click', () => {
    openModal(resumeModal);
  });

  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', (e) => {
      closeModal(e.target.closest('.modal-backdrop'));
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  function openModal(modal) {
    modal.classList.add('active');
  }
  function closeModal(modal) {
    modal.classList.remove('active');
  }

  // 7. SHARE & COPY BUTTONS
  document.getElementById('share-link-btn').addEventListener('click', () => {
    navigator.clipboard.writeText(window.location.href);
    showToast('🔗 Website Link Copied to Clipboard!');
  });

  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      navigator.clipboard.writeText('golwalaaayush@gmail.com');
      showToast('✉️ Email (golwalaaayush@gmail.com) Copied!');
    });
  }

  // 8. INTERACTIVE PROJECT BUTTONS
  document.querySelectorAll('.btn-sim-interact').forEach(btn => {
    btn.addEventListener('click', () => {
      const proj = btn.getAttribute('data-project');
      const simWidget = document.querySelector('.sim-hud-card');
      simWidget.scrollIntoView({ behavior: 'smooth' });

      if (proj === 'collider') {
        document.getElementById('sim-mode-collider').click();
      } else if (proj === 'cubesat') {
        document.getElementById('sim-mode-cubesat').click();
      } else if (proj === 'thermal' || proj === 'ect') {
        document.getElementById('sim-mode-thermal').click();
      } else {
        document.getElementById('sim-mode-collider').click();
      }
      showToast(`Switched HUD Simulator to ${proj.toUpperCase()} Mode`);
    });
  });

  // 9. TOAST NOTIFICATION HELPER
  function showToast(msg) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.5s ease';
      setTimeout(() => toast.remove(), 500);
    }, 3000);
  }

});
