// Page header 3D scenes, built from rounded brand tiles with three.js.
// Each element with data-scene="name" gets one. None of them draws the logo:
// the kit (p7) forbids a 3D logo.
// Motion follows kit p13: slow and smooth, no bouncing, no endless loop on
// phones, and a single still frame when "reduce motion" is on.
{
  const boxes = [...document.querySelectorAll('[data-scene]')].filter(b => b.dataset.scene !== 'css');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 900px), (hover: none)').matches;
  const C = { navy: '#1C1C78', navy2: '#13135C', purple: '#9B30FF', purple7: '#7B1FD6', lilac: '#B97AFF', white: '#FFFFFF', amber: '#F59E0B' };

  // ---- The layouts. Units are tiles: 1 tile = 154 px in the logo grid, plus its 14 px gap. ----
  const S = 1.09;
  const L = {
    // Services: three layers of work (build it, get found, run smoother), drifting apart and back.
    layers() {
      const t = [];
      const cols = [C.navy, C.purple, C.lilac];
      for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++)
        t.push({ x: (i - 1.5) * S, y: (j - 1.5) * S, z: k * 1.25, h: .32, c: (k === 2 && i === 2 && j === 1) ? C.white : cols[k], k });
      return { t, fit: 11, look: [0, 0, 1.3], move: (q, s, now) => { s.z = s.base + s.k * (.32 + .26 * Math.sin(now * .0007)); }, spin: .25 };
    },
    // Pricing: three towers for Starter, Growth and Scale.
    towers() {
      const t = [], hs = [2, 4, 6], cs = [C.lilac, C.purple, C.navy];
      hs.forEach((n, k) => { for (let m = 0; m < n; m++) t.push({ x: (k - 1) * 1.3, y: -(k - 1) * 1.3, z: m * S, h: 1, c: m === n - 1 && k === 1 ? C.white : cs[k], k, m }); });
      return { t, fit: 11.5, look: [0, 0, 2.9], intro: s => s.m * 120 + s.k * 260, spin: .35 };
    },
    // About: a quiet field with one white tile lifted out of it, the detail.
    field() {
      const t = [];
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
        const c = (i === 3 && j === 3) ? C.white : ((i * 7 + j) % 5 === 0 ? C.purple : ((i + j) % 2 ? C.navy : C.navy2));
        t.push({ x: (i - 3) * S, y: (j - 3) * S, z: 0, h: 1, c, d: Math.hypot(i - 3, j - 3), hero: i === 3 && j === 3 });
      }
      return { t, fit: 10.5, look: [0, 0, .4], move: (q, s, now) => { s.z = (s.hero ? 1.1 + .15 * Math.sin(now * .0012) : 0) + .22 * Math.sin(now * .0016 - s.d * .9); }, spin: .2 };
    },
    // Blog: a fan of pages.
    pages() {
      const t = [];
      for (let k = 0; k < 6; k++) t.push({ x: 0, y: 0, z: k * .2, h: .1, w: 3.2, l: 4.1, c: k === 5 ? C.white : (k % 2 ? C.purple : C.lilac), k, rz: 0 });
      return { t, fit: 9.5, look: [0, 0, .6], move: (q, s, now) => { s.rz = (s.k - 2.5) * (.07 + .05 * Math.sin(now * .0008)); s.z = s.base + .12 * s.k * (1 + Math.sin(now * .0008)); }, spin: .3 };
    },
    // Contact: three steps (we read it, we reply, you decide) with the white tile on top.
    steps() {
      const t = [];
      for (let k = 0; k < 3; k++) for (let m = 0; m <= k; m++) for (let i = 0; i < 2; i++)
        t.push({ x: (k - 1) * S + (i - .5) * S * .7, y: -(k - 1) * S + (i - .5) * S * .7, z: m * S, h: 1, c: [C.lilac, C.purple, C.navy][k], k, m });
      t.push({ x: S, y: -S, z: 3 * S, h: 1, c: C.white, top: true, k: 3, m: 3 });
      return { t, fit: 10.5, look: [0, 0, 1.7], intro: s => s.k * 260 + s.m * 140, move: (q, s, now) => { if (s.top) s.z = 3 * S + .25 + .2 * Math.sin(now * .0012); }, spin: .3 };
    },
    // Legal and other quiet pages: a low, slow field.
    calm() {
      const t = [];
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) t.push({ x: (i - 2) * S, y: (j - 2) * S, z: 0, h: .5, c: (i + j) % 3 ? C.navy : C.purple, d: i + j });
      return { t, fit: 9, look: [0, 0, 0], move: (q, s, now) => { s.z = .18 * Math.sin(now * .001 - s.d * .6); }, spin: .2 };
    },
    // Work: three concept screens in a fan.
    screens(box) {
      const imgs = (box.dataset.images || '').split(',').filter(Boolean);
      const t = imgs.map((src, k) => ({ x: (k - 1) * 1.6, y: (k - 1) * -.6, z: k * .55, h: .08, w: 4.4, l: 2.75, c: '#E9ECF4', k, img: src, rx: 1.2 }));
      return { t, fit: 11.5, look: [.6, -.3, .8], move: (q, s, now) => { s.z = s.base + .14 * Math.sin(now * .0009 + s.k); }, spin: .3, screens: true };
    }
  };

  // ---- One rounded box geometry, shared by every tile ----
  const rounded = (T, w, l, h, r) => {
    const g = new T.BoxGeometry(w, l, h, 8, 8, 8), pos = g.attributes.position, nor = g.attributes.normal;
    const v = new T.Vector3(), c = new T.Vector3();
    const cut = (x, half) => { const n = Math.round((x / half + 1) * 4); return [-half, -half + r * .35, -half + r * .7, -half + r, 0, half - r, half - r * .7, half - r * .35, half][n]; };
    for (let k = 0; k < pos.count; k++) {
      v.fromBufferAttribute(pos, k);
      v.set(cut(v.x, w / 2), cut(v.y, l / 2), cut(v.z, h / 2));
      c.set(T.MathUtils.clamp(v.x, -w / 2 + r, w / 2 - r), T.MathUtils.clamp(v.y, -l / 2 + r, l / 2 - r), T.MathUtils.clamp(v.z, -h / 2 + r, h / 2 - r));
      v.sub(c).normalize();
      nor.setXYZ(k, v.x, v.y, v.z);
      pos.setXYZ(k, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
    }
    return g;
  };

  const build = box => {
    const T = window.THREE;
    const make = L[box.dataset.scene];
    if (!make) return;
    const canvas = document.createElement('canvas');
    let gl;
    try { gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); } catch { return; }
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.5 : 2));
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = T.PCFSoftShadowMap;
    gl.setClearColor(0, 0);

    const scene = new T.Scene();
    const room = new T.Scene();
    room.background = new T.Color('#0b0838');
    const panel = (col, power, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(power), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
    panel('#a77bff', 6, 8, 8, -8, 3, 7); panel('#ffffff', 2.5, 6, 6, 8, 8, 8); panel('#9B30FF', 5, 5, 6, 5, -9, 3);
    const pm = new T.PMREMGenerator(gl);
    scene.environment = pm.fromScene(room, .04).texture;
    scene.add(new T.HemisphereLight('#c9b6ff', '#02023C', .5));
    const key = new T.DirectionalLight('#e4d6ff', 2.2); key.position.set(-6, -3, 10); scene.add(key, key.target);
    key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
    key.shadow.bias = -.0008; key.shadow.normalBias = .03;
    const rim = new T.DirectionalLight('#9B30FF', 1.6); rim.position.set(7, 8, 4); scene.add(rim);

    const lay = make(box);
    const group = new T.Group(); scene.add(group);
    const mats = {}, geos = {};
    const mat = col => mats[col] || (mats[col] = new T.MeshStandardMaterial({ color: col, roughness: col === C.white ? .35 : .42, metalness: .06, envMapIntensity: col === C.white ? .5 : .8 }));
    const loader = new T.TextureLoader();
    lay.t.forEach(s => {
      const w = s.w || 1, l = s.l || 1, key2 = w + 'x' + l + 'x' + s.h;
      const g = geos[key2] || (geos[key2] = rounded(T, w, l, s.h, Math.min(.12, s.h / 2.2, w / 5)));
      const m = new T.Mesh(g, mat(s.c));
      m.castShadow = m.receiveShadow = true;
      if (s.img) {
        const tex = loader.load(s.img, () => draw(performance.now()));
        tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
        const face = new T.Mesh(new T.PlaneGeometry(w - .16, l - .16), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
        face.position.z = s.h / 2 + .005; m.add(face);
        m.rotation.x = s.rx || 0;
      }
      s.base = s.z; s.mesh = m; group.add(m);
    });
    // A soft floor that only catches shadow.
    const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .35 }));
    floor.position.z = -(lay.t[0].h || 1) / 2 - .01; floor.receiveShadow = true; group.add(floor);

    const camera = new T.PerspectiveCamera(30, 1, .5, 80);
    camera.up.set(0, 0, 1);
    const look = new T.Vector3(...lay.look);
    let aim = { x: 0, y: 0 }, now0 = performance.now(), raf = 0, seen = false, w = 1, h = 1, rest = false;

    const size = () => {
      w = box.clientWidth; h = box.clientHeight;
      if (!w || !h) return;
      gl.setSize(w, h, false);
      camera.aspect = w / h;
      const d = lay.fit * Math.max(1, 1.25 / camera.aspect);
      camera.position.set(look.x - d * .62, look.y - d * .62, look.z + d * .66);
      camera.lookAt(look);
      camera.updateProjectionMatrix();
    };
    const place = now => {
      const age = now - now0;
      lay.t.forEach(s => {
        if (lay.move && !calm) lay.move(lay, s, now);
        let z = s.z;
        // Entry: each tile glides down into place once (kit p13: no bouncing).
        if (lay.intro && !calm) { const p = Math.min(1, Math.max(0, (age - lay.intro(s)) / 700)); z += (1 - (1 - (1 - p) ** 3)) * 4; s.mesh.visible = p > 0; }
        s.mesh.position.set(s.x, s.y, z);
        if (s.rz !== undefined) s.mesh.rotation.z = s.rz;
      });
      const t = calm ? 0 : now * .00012;
      group.rotation.z += ((lay.spin * Math.sin(t) + aim.x * .35) - group.rotation.z) * .06;
      group.rotation.x += ((aim.y * .12) - group.rotation.x) * .06;
    };
    const draw = now => { place(now); gl.render(scene, camera); };
    const loop = now => {
      raf = 0; draw(now);
      // Phones: play the entry, then rest (no endless loops).
      if (phone && now - now0 > 3200) { rest = true; return; }
      wake();
    };
    const wake = () => { if (!raf && seen && !document.hidden && !calm && !rest) raf = requestAnimationFrame(loop); };

    size();
    box.append(canvas);
    if (calm) { lay.t.forEach(s => { s.z = s.base; }); draw(0); }
    requestAnimationFrame(() => canvas.classList.add('on'));
    new ResizeObserver(() => { size(); draw(performance.now()); }).observe(box);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(box);
    document.addEventListener('visibilitychange', wake);
    if (!calm && matchMedia('(hover: hover)').matches) {
      const area = box.closest('section') || box;
      area.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); aim = { x: (e.clientX - r.left) / r.width - .5, y: (e.clientY - r.top) / r.height - .5 }; }, { passive: true });
      area.addEventListener('pointerleave', () => { aim = { x: 0, y: 0 }; });
    }
    canvas.addEventListener('webglcontextlost', () => canvas.remove());
  };

  if (boxes.length && !navigator.connection?.saveData) {
    const go = () => boxes.forEach(build);
    const need = () => {
      if (window.THREE) return go();
      let s = document.querySelector('script[src$="three.min.js"]');
      if (!s) {
        const self = document.querySelector('script[src*="scene.js"]');
        const prefix = self ? self.getAttribute('src').replace(/scene\.js.*$/, '') : 'js/';
        s = document.createElement('script');
        s.src = prefix + 'three.min.js';
        document.body.append(s);
      }
      s.addEventListener('load', go);
    };
    document.readyState === 'complete' ? need() : addEventListener('load', need);
  }
}
