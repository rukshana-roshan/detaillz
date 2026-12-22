// Homepage Hero: Interactive 3D Digital Ecosystem + Three.js Rounded Tile Depth Field
// Fallback: Static high-res tiles-2400.webp + layered CSS ecosystem remain visible without WebGL.
{
  const hero = document.querySelector('.hero');
  const media = hero && hero.querySelector('.media');
  const stage = hero && hero.querySelector('#eco-stage');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 900px)').matches;
  let ripple = () => {};

  // ---- Interactive Ecosystem Node Focus ----
  if (hero && stage) {
    const notes = {
      website: 'Desktop website — fast, clear pages built to turn visitors into enquiries.',
      mobile: 'Mobile experience — designed thumb-first so customers can book or buy anywhere.',
      social: 'Social content engine — scheduled posts that wait for your approval first.',
      crm: 'Detaillz Studio & CRM — leads, approvals and reporting in one calm workspace.',
      ai: 'AI chat assistant — answers routine questions 24/7 using your business knowledge.'
    };
    const pills = [...hero.querySelectorAll('[data-eco-pick]')];
    const nodes = [...stage.querySelectorAll('[data-eco-node]')];
    const wires = [...stage.querySelectorAll('[data-eco-wire]')];
    const caption = hero.querySelector('#eco-caption');
    let active = null;

    const selectNode = key => {
      active = active === key ? null : key;
      stage.classList.toggle('eco-dim', Boolean(active));
      nodes.forEach(n => n.classList.toggle('is-active', n.dataset.ecoNode === active));
      wires.forEach(w => w.classList.toggle('active', active && (w.dataset.ecoWire || '').includes(active)));
      pills.forEach(p => p.setAttribute('aria-pressed', String(p.dataset.ecoPick === active)));
      if (caption) caption.textContent = active ? notes[active] : 'Select any part of the ecosystem to see how everything connects.';
      if (active) ripple();
    };

    pills.forEach(p => p.addEventListener('click', () => selectNode(p.dataset.ecoPick)));
    nodes.forEach(n => n.addEventListener('click', () => selectNode(n.dataset.ecoNode)));

    // Pointer-responsive subtle 3D perspective on desktop
    if (!calm && matchMedia('(hover: hover)').matches) {
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        stage.style.setProperty('--ex', (x * 7).toFixed(2) + 'deg');
        stage.style.setProperty('--ey', (-y * 5).toFixed(2) + 'deg');
      }, { passive: true });
      hero.addEventListener('pointerleave', () => {
        stage.style.removeProperty('--ex');
        stage.style.removeProperty('--ey');
      });
    }

    // Play / Pause control
    const play = hero.querySelector('.play');
    if (play) {
      let playing = !calm;
      const sync = () => {
        hero.classList.toggle('paused', !playing);
        if (media) media.classList.toggle('playing', playing);
        play.setAttribute('aria-label', playing ? 'Pause hero motion' : 'Play hero motion');
      };
      sync();
      play.addEventListener('click', () => { playing = !playing; sync(); });
    }
  }

  // ---- Three.js Rounded Tile Field Background ----
  // [height, colour] for a 25 x 25 grid. Colours: 0 and 1 navy, 2 and 3 purple, 4 white tile.
  const TILES = [
    [[0.8,1],[0.8,0],[1.15,1],[0.25,0],[1.15,0],[1.6,1],[0.25,0],[0.8,0],[0.25,0],[1.15,1],[1.6,0],[1.15,0],[0.8,1],[1.6,1],[1.6,0],[1.15,0],[1.15,0],[0,0],[0.25,0],[1.15,0],[0.8,0],[0.8,1],[0.25,1],[0.25,1],[0.5,0]],
    [[0,1],[0,0],[1.6,0],[0.8,1],[0,1],[0.5,0],[0.25,1],[0.5,0],[0,1],[0,0],[0,0],[0.8,0],[0,1],[0,0],[0.25,0],[0.8,0],[1.6,0],[0.8,0],[1.15,1],[0.25,1],[0.5,0],[0,0],[0.5,0],[0.8,0],[0.25,0]],
    [[1.6,0],[0,0],[0.8,0],[0.25,1],[1.15,0],[0.8,1],[0.25,1],[0.25,0],[1.6,0],[0,0],[0.8,0],[0,0],[1.15,0],[0,0],[0.25,0],[1.15,1],[1.15,0],[0,0],[0.25,0],[0.5,0],[1.15,0],[0.5,0],[0,0],[0,0],[1.15,1]],
    [[0.25,0],[1.15,0],[0.5,1],[0.8,0],[1.15,0],[1.15,0],[0.8,0],[1.6,0],[0.5,0],[1.15,0],[1.6,0],[0.25,1],[1.6,1],[0.25,1],[0.8,0],[1.15,0],[0.8,0],[0,0],[0,1],[0.5,0],[1.6,1],[0.8,0],[0.8,1],[0.8,0],[1.15,0]],
    [[1.6,0],[0.25,0],[0.8,1],[1.6,1],[1.15,0],[0.5,0],[0.25,1],[0,0],[0.5,0],[0.8,0],[0,0],[0.25,0],[0.5,1],[1.15,0],[0,0],[0.25,0],[1.15,2],[1.15,0],[0,0],[0.5,1],[0.5,0],[0,1],[1.6,0],[0.8,0],[1.6,0]],
    [[0.5,0],[0,0],[0.8,1],[0.5,1],[0,1],[1.6,1],[0.25,0],[0.5,0],[1.6,0],[0,0],[1.15,2],[1.15,1],[0.8,0],[1.15,0],[1.15,0],[0,0],[1.6,0],[0.5,0],[1.6,0],[0.8,1],[1.6,1],[0.8,0],[0.8,1],[0,1],[1.15,0]],
    [[0.5,1],[0,0],[0,0],[1.6,0],[0.8,1],[1.6,0],[0.5,0],[0.5,0],[0.25,1],[1.15,0],[1.15,0],[0.5,1],[0.8,0],[1.15,3],[1.6,0],[0.25,1],[0.8,0],[0.25,0],[0.25,1],[0.5,0],[0.25,0],[0.8,0],[0,1],[0,0],[0.25,0]],
    [[0.8,0],[0.5,0],[0.8,0],[1.6,1],[0.8,1],[0.5,1],[1.15,0],[0.5,0],[0,0],[1.15,0],[1.6,1],[0.5,1],[0.5,0],[1.6,1],[0,1],[1.15,3],[0.25,0],[0.5,0],[0.25,0],[1.6,0],[0.8,0],[1.6,1],[1.6,1],[0.5,0],[1.6,0]],
    [[0.25,0],[0.5,0],[1.6,0],[0.8,1],[1.6,0],[0.25,0],[0.5,0],[1.15,1],[1.15,1],[1.15,0],[0.8,1],[1.15,3],[1.6,0],[0.25,0],[0.28,0],[1.6,0],[0.8,1],[1.15,1],[1.15,0],[0.8,0],[1.6,0],[0,1],[1.6,1],[0,0],[0.25,0]],
    [[0,0],[1.15,0],[0.5,1],[0,0],[1.15,0],[0,0],[0.5,1],[1.15,3],[0,0],[0.35,0],[0,0],[1.15,0],[1.6,0],[0.28,0],[0.4,1],[0.4,1],[1.6,0],[0.8,1],[1.6,0],[0.25,0],[1.15,1],[0.5,1],[1.15,1],[0.25,1],[1.15,1]],
    [[0.5,0],[1.6,0],[1.15,0],[0.5,0],[1.15,1],[0.5,1],[0.8,0],[0.8,1],[0,1],[0,1],[1.45,4],[1.15,0],[0.4,0],[0.4,1],[0.0,0],[0.0,1],[0.09,0],[1.4,3],[0.8,0],[0.25,0],[0.8,0],[0.5,0],[0.8,1],[0.5,0],[0.25,0]],
    [[1.15,0],[0.5,0],[1.6,0],[0,0],[0.25,0],[0,1],[0.5,0],[1.6,0],[0.25,1],[0.8,0],[0.8,1],[0.4,0],[0.4,1],[0.17,1],[0.09,1],[0.4,0],[0,0],[1.6,0],[1.15,1],[0.25,1],[0.25,1],[1.15,1],[0.25,1],[0.25,1],[1.15,1]],
    [[0.25,0],[1.6,1],[0.5,0],[0.5,1],[0.5,0],[0.25,0],[1.15,2],[0.25,1],[0,0],[0.8,0],[0.28,0],[0.4,1],[0.09,0],[0.28,1],[0.56,0],[0,0],[1.15,1],[0.5,0],[0,1],[1.15,1],[0.5,1],[1.6,0],[0,0],[0,0],[0,1]],
    [[1.15,1],[1.15,0],[0.25,0],[0.25,0],[0.25,0],[0.25,0],[1.6,0],[1.15,0],[0.25,1],[0.28,0],[0.0,0],[0.28,0],[0.28,1],[0.17,0],[0.25,1],[0.5,0],[1.6,1],[0,0],[0.25,0],[1.15,3],[0.8,0],[1.15,0],[0,1],[0,0],[0,1]],
    [[1.6,0],[1.15,1],[0.25,1],[1.15,0],[0.5,0],[0,1],[1.6,0],[0.8,0],[1.15,3],[0.28,0],[0.28,0],[0.56,0],[0.0,0],[0.5,0],[0,0],[0.5,1],[1.15,0],[0.25,0],[1.6,0],[0.5,0],[1.6,0],[1.15,0],[1.15,0],[0.8,1],[0.8,1]],
    [[0.25,1],[0,0],[1.15,0],[0,1],[0,1],[0.25,0],[0.8,0],[1.15,0],[0.25,1],[0.28,0],[0.0,0],[0.17,0],[0.5,1],[1.15,1],[0.8,1],[1.15,0],[1.85,2],[1.15,1],[1.6,0],[0.8,0],[0.8,0],[0.25,0],[1.15,1],[1.15,0],[0.8,0]],
    [[0.8,0],[1.15,0],[1.15,0],[0.5,1],[0.5,0],[1.6,0],[1.15,0],[1.6,1],[1.6,0],[0,0],[0.09,1],[0,1],[0.25,0],[1.6,0],[0,0],[1.6,0],[0,1],[1.6,0],[0,0],[0.8,1],[0.8,0],[0.25,0],[1.15,0],[1.6,0],[0.25,0]],
    [[1.15,1],[0,0],[1.15,0],[0.8,0],[0.25,0],[0.5,1],[0.25,0],[0.5,0],[0.25,1],[0.8,0],[1.15,0],[1.85,3],[0.5,1],[1.15,0],[0.5,1],[0.25,0],[0.8,0],[1.15,0],[1.15,1],[0.5,0],[0.5,1],[1.6,1],[1.15,1],[1.15,0],[1.6,0]],
    [[0.25,0],[0.25,1],[1.6,0],[1.6,0],[1.6,0],[0,0],[0.5,0],[0,1],[0,0],[0.25,1],[0.5,0],[0,1],[0.25,1],[0.25,1],[1.15,3],[0.5,0],[0.5,0],[0.8,1],[0.25,0],[0,0],[1.15,0],[0.8,0],[1.6,0],[0.8,0],[0.5,0]],
    [[1.6,1],[0.5,0],[1.15,1],[0.25,0],[1.6,0],[1.15,0],[0.8,0],[0,1],[0,0],[1.4,3],[1.6,0],[0.5,0],[0,0],[0.25,1],[1.15,0],[1.6,0],[0.8,1],[1.6,0],[0.5,0],[0.25,0],[1.6,1],[0.5,0],[0,0],[1.6,0],[1.15,1]],
    [[1.6,0],[0.8,1],[0.5,0],[0.5,0],[0.8,1],[1.15,0],[0,0],[0.5,0],[0.5,1],[0.8,1],[0.8,0],[1.6,1],[0.5,0],[1.4,2],[0.25,0],[0.8,0],[0,0],[1.15,0],[1.15,0],[1.15,0],[0,1],[0.8,0],[1.15,1],[0.5,1],[0,0]],
    [[0,0],[1.6,0],[0.5,0],[0,1],[1.6,0],[0,1],[1.6,0],[0.25,1],[0.25,0],[1.15,0],[0.8,0],[0.5,0],[0.5,1],[0.25,0],[0.8,1],[1.6,0],[1.6,1],[0,0],[1.6,0],[0,0],[0,0],[1.15,1],[0,1],[0.5,1],[0,0]],
    [[0.8,0],[0.25,0],[1.6,0],[1.6,0],[1.6,0],[0.5,0],[0.8,0],[1.15,0],[0.5,0],[0.8,0],[1.6,0],[0.5,1],[0.25,0],[0,0],[0,1],[0.8,0],[0.5,0],[0.25,0],[0.5,0],[1.15,0],[1.15,1],[0.8,1],[1.15,0],[0.8,0],[0.5,0]],
    [[0.25,0],[1.6,1],[1.15,0],[0.5,0],[0.8,0],[1.6,1],[0,0],[0.25,0],[0,0],[0.25,0],[1.15,1],[0.5,0],[1.6,0],[0,0],[0.5,0],[0.25,1],[0.8,1],[0.25,0],[0.25,0],[0.25,0],[1.15,0],[1.6,1],[1.15,0],[1.15,1],[0,0]],
    [[1.15,0],[0,0],[0.25,0],[0,0],[0.5,1],[1.6,1],[0,0],[1.6,0],[0,1],[1.15,1],[1.15,0],[0,0],[0.8,0],[1.6,0],[0.8,0],[0,1],[0.8,1],[0.8,0],[0.5,0],[0.5,0],[0,1],[0.5,0],[1.6,1],[0,0],[0,1]]
  ];
  const WHITE = [10, 10], STEP = 1.04, FRAME_W = 2400, FRAME_H = 1306;

  const field = () => {
    const T = window.THREE;
    const box = hero.querySelector('.field');
    if (!T || !box) return;
    const canvas = document.createElement('canvas');
    let gl;
    try { gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { return; }
    let dpr = Math.min(devicePixelRatio || 1, phone ? 1.25 : 1.75);
    gl.setPixelRatio(dpr);
    gl.shadowMap.enabled = !phone;
    gl.shadowMap.type = T.PCFSoftShadowMap;
    gl.toneMapping = T.NoToneMapping;

    const scene = new T.Scene();
    scene.background = new T.Color('#02023C');
    const camera = new T.PerspectiveCamera(27.5, FRAME_W / FRAME_H, 0.5, 60);
    camera.up.set(0, 0, 1);
    camera.position.set(-7.2, -7.2, 10.2);
    camera.lookAt(0.2, 0.2, 0);

    const studio = new T.Scene();
    const panel = (color, power, w, h, x, y, z) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
    };
    studio.background = new T.Color('#0b0838');
    panel('#8f4dff', 7, 7, 7, -8, 3, 6);
    panel('#a79bff', 3, 6, 6, 8, 8, 8);
    panel('#9B30FF', 6, 4, 6, 4, -9, 3);
    const pm = new T.PMREMGenerator(gl);
    scene.environment = pm.fromScene(studio, 0.04).texture;

    const light = (color, power, x, y, z) => { const l = new T.DirectionalLight(color, power); l.position.set(x, y, z); scene.add(l, l.target); return l; };
    const key = light('#cdb0ff', 2, -7, 4, 8);
    light('#9d92ff', 0.5, 8, 7, 8);
    light('#9B30FF', 1.1, 4, -9, 3);
    if (!phone) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 30 });
      key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
    }

    const geo = new T.BoxGeometry(1, 1, 3, 6, 6, 6);
    const pos = geo.attributes.position, nor = geo.attributes.normal, v = new T.Vector3(), c = new T.Vector3(), R = 0.1;
    for (let k = 0; k < pos.count; k++) {
      v.fromBufferAttribute(pos, k);
      c.set(T.MathUtils.clamp(v.x, -0.5 + R, 0.5 - R), T.MathUtils.clamp(v.y, -0.5 + R, 0.5 - R), T.MathUtils.clamp(v.z, -1.5 + R, 1.5 - R));
      v.sub(c).normalize();
      nor.setXYZ(k, v.x, v.y, v.z);
      pos.setXYZ(k, c.x + v.x * R, c.y + v.y * R, c.z + v.z * R);
    }

    const mat = new T.MeshStandardMaterial({ roughness: 0.42, metalness: 0.08, envMapIntensity: 0.6 });
    const tiles = [];
    const paint = ['#070655', '#05053a', '#9124F0', '#A033FF', '#ffffff'];
    TILES.forEach((row, i) => row.forEach(([h, col], j) => tiles.push({ x: (i - 12) * STEP, y: (j - 12) * STEP, h, col, lift: 0, seed: i * 0.83 + j * 0.57 })));
    const mesh = new T.InstancedMesh(geo, mat, tiles.length);
    mesh.castShadow = mesh.receiveShadow = !phone;
    mesh.frustumCulled = false;
    tiles.forEach((t, k) => mesh.setColorAt(k, new T.Color(paint[t.col])));
    scene.add(mesh);

    const origin = { x: (WHITE[0] - 12) * STEP, y: (WHITE[1] - 12) * STEP };
    const m4 = new T.Matrix4(), ray = new T.Raycaster(), floor = new T.Plane(new T.Vector3(0, 0, 1), -0.6), hit = new T.Vector3(), mouse = new T.Vector2();
    let aim = null, waves = [], last = 0, raf = 0, seen = true, drift = 0;

    const place = (now, dt) => {
      waves = waves.filter(s => now - s < 4200);
      drift = Math.max(0, Math.min(1, drift + (media && media.classList.contains('playing') ? dt : -dt) * 0.5));
      const calmDrift = phone ? 0 : drift;
      tiles.forEach((t, k) => {
        const d = Math.hypot(t.x - origin.x, t.y - origin.y);
        let z = t.h + Math.sin(now * 0.00055 + t.seed) * 0.14 * calmDrift;
        for (const s of waves) {
          const age = (now - s) / 1000, gap = d - age * 4.6;
          z += 1.0 * Math.exp(-gap * gap / 1.3) * Math.exp(-age * 0.38) * Math.min(1, age * 4);
        }
        const want = aim ? 0.75 * Math.exp(-((t.x - aim.x) ** 2 + (t.y - aim.y) ** 2) / 1.8) : 0;
        t.lift += (want - t.lift) * Math.min(1, dt * 6);
        m4.setPosition(t.x, t.y, z + t.lift - 1.5);
        mesh.setMatrixAt(k, m4);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    const draw = now => { place(now, Math.min(0.05, (now - last) / 1000)); last = now; gl.render(scene, camera); };

    const size = () => {
      const w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return;
      gl.setSize(w, h, false);
      const k = Math.max(w / FRAME_W, h / FRAME_H), fw = FRAME_W * k, fh = FRAME_H * k;
      camera.setViewOffset(fw, fh, (fw - w) / 2, (fh - h) / 2, w, h);
    };
    const loop = now => { raf = 0; draw(now); wake(); };
    const wake = () => {
      if (raf || !seen || document.hidden) return;
      if (phone && !waves.length) return;
      raf = requestAnimationFrame(loop);
    };
    ripple = () => { if (!seen) return; waves.push(performance.now()); if (!raf) last = performance.now(); wake(); };

    size(); last = performance.now(); draw(last);
    box.append(canvas);
    requestAnimationFrame(() => { canvas.classList.add('on'); setTimeout(ripple, 300); });
    canvas.addEventListener('webglcontextlost', () => canvas.remove());
    new ResizeObserver(() => { size(); draw(performance.now()); wake(); }).observe(box);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = performance.now(); wake(); }).observe(hero);
    document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); });

    if (matchMedia('(hover: hover)').matches) {
      hero.addEventListener('pointermove', e => {
        const r = box.getBoundingClientRect();
        mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
        ray.setFromCamera(mouse, camera);
        aim = ray.ray.intersectPlane(floor, hit) ? { x: hit.x, y: hit.y } : null;
      }, { passive: true });
      hero.addEventListener('pointerleave', () => { aim = null; });
    }
  };

  // Lazy-load Three.js only when desktop/motion allows & saveData is off
  if (hero && !calm && !phone && !navigator.connection?.saveData) {
    const load = () => {
      const s = document.createElement('script');
      s.src = 'js/three.min.js';
      s.onload = field;
      document.body.append(s);
    };
    document.readyState === 'complete' ? load() : addEventListener('load', load);
  }
}
