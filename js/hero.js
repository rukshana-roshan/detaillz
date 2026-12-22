// Home hero: the device slideshow and the live 3D tile field behind it.
// The field needs three.js (js/three.min.js). Without it, the still picture stays.
{
  const hero = document.querySelector('.hero');
  const media = hero && hero.querySelector('.media');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 900px)').matches;
  const HOLD = 5000;
  let ripple = () => {};

  // ---- Slideshow ----
  if (hero) {
    const shots = [...hero.querySelectorAll('.stage img')];
    let at = 0, timer = 0, seen = true, shown = 1, token = 0;
    let playing = !calm;
    const play = hero.querySelector('.play');

    const ready = img => {
      if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
      return img.decode().catch(() => {});
    };
    const queue = () => {
      clearTimeout(timer);
      media.classList.toggle('playing', playing);
      hero.classList.toggle('paused', !playing);
      play.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
      if (!playing || !seen || document.hidden) return;
      timer = setTimeout(() => {
        // On phones the show runs once through, then rests. The Pause button stops it anywhere.
        if (phone && shown >= shots.length) { playing = false; shown = 1; go(0); return; }
        go((at + 1) % shots.length);
      }, HOLD);
    };
    const go = async n => {
      const mine = ++token;
      clearTimeout(timer);
      await ready(shots[n]);
      if (mine !== token) return;
      if (n !== at) {
        shown++;
        // The new picture fades in over the old one, so the devices never flicker.
        shots.forEach((s, i) => { s.classList.toggle('under', i === at); s.classList.toggle('on', i === n); s.setAttribute('aria-hidden', i !== n); });
        at = n;
        ripple();
      }
      ready(shots[(n + 1) % shots.length]);
      queue();
    };
    play.addEventListener('click', () => { playing = !playing; shown = 1; queue(); });
    document.addEventListener('visibilitychange', queue);
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; queue(); });
    watch.observe(hero);
  }

  // ---- Tile field ----
  // [height, colour] for a 25 x 25 grid. Colours: 0 and 1 navy, 2 and 3 purple, 4 the white tile.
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
    const canvas = document.createElement('canvas');
    let gl;
    try { gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { return; }
    let dpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75);
    gl.setPixelRatio(dpr);
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = T.PCFSoftShadowMap;
    gl.toneMapping = T.NoToneMapping;

    const scene = new T.Scene();
    scene.background = new T.Color('#02023C');
    const camera = new T.PerspectiveCamera(27.5, FRAME_W / FRAME_H, .5, 60);
    camera.up.set(0, 0, 1);
    camera.position.set(-7.2, -7.2, 10.2);
    camera.lookAt(.2, .2, 0);

    // Soft studio panels, only seen as reflections on the tiles.
    const studio = new T.Scene();
    const panel = (color, power, w, h, x, y, z) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
    };
    studio.background = new T.Color('#0b0838');
    panel('#8f4dff', 7, 7, 7, -8, 3, 6); panel('#a79bff', 3, 6, 6, 8, 8, 8); panel('#9B30FF', 6, 4, 6, 4, -9, 3);
    const pm = new T.PMREMGenerator(gl);
    scene.environment = pm.fromScene(studio, .04).texture;

    const light = (color, power, x, y, z) => { const l = new T.DirectionalLight(color, power); l.position.set(x, y, z); scene.add(l, l.target); return l; };
    const key = light('#cdb0ff', 2, -7, 4, 8);
    light('#9d92ff', .5, 8, 7, 8);
    light('#9B30FF', 1.1, 4, -9, 3);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 30 });
    key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 4;

    // A rounded block: push a finely cut box onto a rounded shell.
    const geo = new T.BoxGeometry(1, 1, 3, 8, 8, 8);
    const pos = geo.attributes.position, nor = geo.attributes.normal, v = new T.Vector3(), c = new T.Vector3(), R = .1;
    for (let k = 0; k < pos.count; k++) {
      v.fromBufferAttribute(pos, k);
      // Spend the cuts on the rounded rim, where they show.
      const cut = (x, half) => { const n = Math.round((x / half + 1) * 4); return [-half, -half + R * .35, -half + R * .7, -half + R, 0, half - R, half - R * .7, half - R * .35, half][n]; };
      v.set(cut(v.x, .5), cut(v.y, .5), cut(v.z, 1.5));
      c.set(T.MathUtils.clamp(v.x, -.5 + R, .5 - R), T.MathUtils.clamp(v.y, -.5 + R, .5 - R), T.MathUtils.clamp(v.z, -1.5 + R, 1.5 - R));
      v.sub(c).normalize();
      nor.setXYZ(k, v.x, v.y, v.z);
      pos.setXYZ(k, c.x + v.x * R, c.y + v.y * R, c.z + v.z * R);
    }

    const mat = new T.MeshStandardMaterial({ roughness: .42, metalness: .08, envMapIntensity: .6 });
    mat.onBeforeCompile = s => {
      // Darken each block towards its foot, where its neighbours would block the light.
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFoot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFoot = position.z;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFoot;')
        .replace('#include <opaque_fragment>', 'outgoingLight *= mix(.16, 1., smoothstep(-.7, 1.45, vFoot));\noutgoingLight += diffuseColor.rgb * smoothstep(.55, .9, max(diffuseColor.r, diffuseColor.b)) * .22 * smoothstep(-.6, 1.4, vFoot);\n#include <opaque_fragment>');
    };
    const tiles = [];
    const paint = ['#070655', '#05053a', '#9124F0', '#A033FF', '#ffffff'];
    TILES.forEach((row, i) => row.forEach(([h, col], j) => tiles.push({ x: (i - 12) * STEP, y: (j - 12) * STEP, h, col, lift: 0, seed: i * .83 + j * .57 })));
    const mesh = new T.InstancedMesh(geo, mat, tiles.length);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    tiles.forEach((t, k) => mesh.setColorAt(k, new T.Color(paint[t.col])));
    scene.add(mesh);

    const origin = { x: (WHITE[0] - 12) * STEP, y: (WHITE[1] - 12) * STEP };
    const m4 = new T.Matrix4(), ray = new T.Raycaster(), floor = new T.Plane(new T.Vector3(0, 0, 1), -.6), hit = new T.Vector3(), mouse = new T.Vector2();
    let aim = null, waves = [], last = 0, raf = 0, seen = true, w = 1, h = 1, drift = 0;

    const place = (now, dt) => {
      waves = waves.filter(s => now - s < 4200);
      // The gentle drift rests when the slideshow does.
      drift = Math.max(0, Math.min(1, drift + (media.classList.contains('playing') ? dt : -dt) * .5));
      const calmDrift = phone ? 0 : drift;
      tiles.forEach((t, k) => {
        const d = Math.hypot(t.x - origin.x, t.y - origin.y);
        let z = t.h + Math.sin(now * .0006 + t.seed) * .14 * calmDrift;
        for (const s of waves) {
          const age = (now - s) / 1000, gap = d - age * 4.6;
          z += 1.05 * Math.exp(-gap * gap / 1.3) * Math.exp(-age * .38) * Math.min(1, age * 4);
        }
        const want = aim ? .8 * Math.exp(-((t.x - aim.x) ** 2 + (t.y - aim.y) ** 2) / 1.8) : 0;
        t.lift += (want - t.lift) * Math.min(1, dt * 6);
        m4.setPosition(t.x, t.y, z + t.lift - 1.5);
        mesh.setMatrixAt(k, m4);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    const draw = now => { place(now, Math.min(.05, (now - last) / 1000)); last = now; gl.render(scene, camera); };

    // Frame the scene like background-size: cover, so it lines up with the still picture.
    const size = () => {
      w = box.clientWidth; h = box.clientHeight;
      if (!w || !h) return;
      gl.setSize(w, h, false);
      const k = Math.max(w / FRAME_W, h / FRAME_H), fw = FRAME_W * k, fh = FRAME_H * k;
      camera.setViewOffset(fw, fh, (fw - w) / 2, (fh - h) / 2, w, h);
    };
    let slow = 0, frames = 0, rest = false;
    const loop = now => {
      raf = 0;
      const gap = now - last;
      draw(now);
      // Weak graphics: first draw fewer pixels, then rest between ripples.
      if (++frames > 20 && gap < 400) slow = slow * .9 + gap * .1;
      if (slow > 45 && frames > 60) { if (dpr > 1) { dpr = 1; gl.setPixelRatio(1); size(); } else rest = true; slow = 0; frames = 0; }
      wake();
    };
    const wake = () => {
      if (raf || !seen || document.hidden) return;
      if ((phone || rest) && !waves.length) return;
      raf = requestAnimationFrame(loop);
    };
    ripple = () => { if (!seen) return; waves.push(performance.now()); if (!raf) last = performance.now(); wake(); };

    size(); last = performance.now(); draw(last);
    box.append(canvas);
    requestAnimationFrame(() => { canvas.classList.add('on'); setTimeout(ripple, 250); });
    canvas.addEventListener('webglcontextlost', () => canvas.remove());
    const ro = new ResizeObserver(() => { size(); draw(performance.now()); wake(); });
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = performance.now(); wake(); });
    io.observe(hero);
    document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); });
    if (matchMedia('(hover: hover)').matches) {
      media.addEventListener('pointermove', e => {
        const r = box.getBoundingClientRect();
        mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
        ray.setFromCamera(mouse, camera);
        aim = ray.ray.intersectPlane(floor, hit) ? { x: hit.x, y: hit.y } : null;
        hero.style.setProperty('--mx', mouse.x.toFixed(3)); hero.style.setProperty('--my', mouse.y.toFixed(3));
      }, { passive: true });
      media.addEventListener('pointerleave', () => { aim = null; hero.style.setProperty('--mx', 0); hero.style.setProperty('--my', 0); });
    }
  };

  if (hero && !calm && !navigator.connection?.saveData) {
    const load = () => {
      const s = document.createElement('script');
      s.src = 'js/three.min.js';
      s.onload = field;
      document.body.append(s);
    };
    document.readyState === 'complete' ? load() : addEventListener('load', load);
  }
}
