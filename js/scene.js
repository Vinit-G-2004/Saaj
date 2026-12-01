/* Saaj Resort — scroll-driven 3D coastline.
   Scroll moves the camera along the shore and the sky from morning → noon → sunset → night. */
(function () {
  const canvas = document.getElementById('sea');
  if (!window.THREE || !canvas) { document.documentElement.classList.add('no-gl'); return; }
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { document.documentElement.classList.add('no-gl'); return; }

  const mobile = matchMedia('(max-width: 760px)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(mobile ? 62 : 52, innerWidth / innerHeight, 0.1, 3000);

  // ---------- time-of-day keyframes ----------
  const K = [
    { t: 0.00, top: '#e9a46f', hor: '#ffe0b3', deep: '#0f3d4b', shal: '#3c8e8f', sun: '#ffd29a', el: 0.07, li: 1.0, star: 0, sand: '#d9b48a' },
    { t: 0.36, top: '#2f86c0', hor: '#d4ecf3', deep: '#0b4a5c', shal: '#2a9fa4', sun: '#fff7e6', el: 0.62, li: 1.55, star: 0, sand: '#e7cfa8' },
    { t: 0.70, top: '#4a3570', hor: '#ff9658', deep: '#1a2b42', shal: '#9b5446', sun: '#ff7436', el: 0.035, li: 0.85, star: 0.15, sand: '#b9785a' },
    { t: 1.00, top: '#050919', hor: '#1a2446', deep: '#040914', shal: '#132540', sun: '#e4ebff', el: 0.32, li: 0.22, star: 1, sand: '#3a3c4c' }
  ].map(k => ({ ...k, top: new THREE.Color(k.top), hor: new THREE.Color(k.hor), deep: new THREE.Color(k.deep), shal: new THREE.Color(k.shal), sun: new THREE.Color(k.sun), sand: new THREE.Color(k.sand) }));

  const U = {
    uTime: { value: 0 },
    uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() },
    uDeep: { value: new THREE.Color() }, uShal: { value: new THREE.Color() },
    uSun: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3() },
    uStar: { value: 0 }, uMoon: { value: 0 }
  };

  // ---------- sky ----------
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(1500, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: U,
      vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `
        uniform vec3 uTop,uHor,uSun,uSunDir; uniform float uStar,uMoon,uTime; varying vec3 vD;
        float hash(vec3 p){ p=fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
        void main(){
          vec3 d = normalize(vD);
          float h = d.y;
          vec3 col = mix(uHor, uTop, smoothstep(-0.02, 0.55, h));
          col = mix(col, uHor*0.55, smoothstep(0.0,-0.2,h));
          float s = max(dot(d, normalize(uSunDir)), 0.0);
          col += uSun * (pow(s, 8.0)*0.35 + pow(s, 64.0)*0.6) * (1.0-uMoon*0.7);
          float disc = smoothstep(0.9993 - uMoon*0.0002, 0.9997, s);
          col = mix(col, uSun*1.25, disc);
          // stars
          vec3 g = floor(d*420.0);
          float st = step(0.9965, hash(g)) * smoothstep(0.02, 0.25, h);
          st *= 0.6 + 0.4*sin(uTime*2.0 + hash(g+3.0)*40.0);
          col += vec3(st) * uStar;
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`
    })
  );
  scene.add(sky);

  // ---------- ocean ----------
  const seg = mobile ? 160 : 260;
  const oceanGeo = new THREE.PlaneGeometry(900, 900, seg, seg);
  oceanGeo.rotateX(-Math.PI / 2);
  oceanGeo.translate(0, 0, -440);
  const ocean = new THREE.Mesh(oceanGeo, new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `
      uniform float uTime; varying vec3 vW; varying vec3 vN; varying float vShore;
      float H(vec2 p, float t){
        return sin(p.x*.07 + t*.8)*.55 + sin(p.y*.10 + t*1.05 + p.x*.03)*.45
             + sin((p.x+p.y)*.19 + t*1.6)*.18 + sin((p.x-p.y*.6)*.37 + t*2.2)*.08
             + sin((p.x*.8+p.y)*.71 + t*3.1)*.03;
      }
      void main(){
        vec4 w = modelMatrix*vec4(position,1.);
        float damp = mix(1.0, 0.12, smoothstep(-40.0, 8.0, w.z));
        float e = .35;
        float y  = H(w.xz, uTime)*damp;
        float yx = H(w.xz+vec2(e,0.), uTime)*damp;
        float yz = H(w.xz+vec2(0.,e), uTime)*damp;
        w.y += y;
        vN = normalize(vec3(-(yx-y)/e, 1.0, -(yz-y)/e));
        vW = w.xyz; vShore = smoothstep(-14.0, 9.0, w.z);
        gl_Position = projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader: `
      uniform vec3 uTop,uHor,uDeep,uShal,uSun,uSunDir; uniform float uTime,uMoon;
      varying vec3 vW; varying vec3 vN; varying float vShore;
      void main(){
        vec3 N = normalize(vN);
        vec3 V = normalize(cameraPosition - vW);
        float fr = pow(1.0 - max(dot(N,V),0.0), 4.0);
        vec3 base = mix(uDeep, uShal, clamp(vW.y*.45+.35, 0., 1.)*.7 + vShore*.25);
        vec3 R = reflect(-V, N);
        vec3 sk = mix(uHor, uTop, smoothstep(0.0, 0.5, R.y));
        vec3 col = mix(base, sk, .15 + fr*.75);
        vec3 L = normalize(uSunDir);
        float sp = pow(max(dot(R, L), 0.0), 180.0)*3.0 + pow(max(dot(R, L), 0.0), 14.0)*.25;
        col += uSun * sp;
        float foam = smoothstep(.75, 1.15, vW.y) * .35;
        float shoreFoam = vShore * (.55 + .45*sin(vW.x*.35 + uTime*1.3 + sin(vW.x*.11)*3.0)) * smoothstep(2.0, 8.5, vW.z);
        col = mix(col, vec3(.95,.97,.98)*(.35+.65*max(L.y,.15)), clamp(foam + shoreFoam*.7, 0., 1.));
        float dist = length(vW.xz - cameraPosition.xz);
        col = mix(col, uHor, smoothstep(80.0, 520.0, dist));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`
  }));
  scene.add(ocean);

  // ---------- beach ----------
  const sandGeo = new THREE.PlaneGeometry(500, 120, mobile ? 80 : 140, 40);
  sandGeo.rotateX(-Math.PI / 2);
  sandGeo.translate(0, 0, 66);
  const sp = sandGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), z = sp.getZ(i);
    const y = (z - 8) * 0.075 - 0.45 + Math.sin(x * 0.07) * 0.25 * Math.max(0, (z - 14) / 40) + Math.sin(x * 0.31 + z * 0.2) * 0.05;
    sp.setY(i, y);
  }
  sandGeo.computeVertexNormals();
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xd9b48a, roughness: 1, metalness: 0 });
  scene.add(new THREE.Mesh(sandGeo, sandMat));
  const sandY = (x, z) => (z - 8) * 0.075 - 0.45 + Math.sin(x * 0.07) * 0.25 * Math.max(0, (z - 14) / 40);

  // ---------- palms ----------
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5b4332, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f5b2c, roughness: .85, side: THREE.DoubleSide });

  function frondGeo(len) {
    const n = 12, pos = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, w = Math.sin(Math.PI * Math.min(1, s * 1.15)) * 0.75 + 0.05;
      const y = -s * s * len * 0.55, z = s * len;
      pos.push(-w, y - w * 0.15, z, w, y - w * 0.15, z, 0, y + 0.05, z);
    }
    for (let i = 0; i < n; i++) {
      const a = i * 3;
      idx.push(a, a + 3, a + 2, a + 3, a + 5, a + 2, a + 2, a + 5, a + 1, a + 5, a + 4, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const frond = [frondGeo(4.6), frondGeo(5.4)];
  const palms = [];
  function palm(x, z, h, lean) {
    const g = new THREE.Group();
    const top = new THREE.Vector3(lean * h * 0.35, h, lean * 0.4);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * h * 0.05, h * 0.55, 0), top);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.28, 7, false), trunkMat);
    g.add(trunk);
    const crown = new THREE.Group(); crown.position.copy(top);
    const n = 9;
    for (let i = 0; i < n; i++) {
      const f = new THREE.Mesh(frond[i % 2], leafMat);
      f.rotation.y = (i / n) * Math.PI * 2 + rnd() * 0.3;
      f.rotation.x = -0.25 + rnd() * 0.35;
      crown.add(f);
    }
    g.add(crown);
    g.position.set(x, sandY(x, z) - 0.2, z);
    g.rotation.y = rnd() * Math.PI * 2;
    g.userData = { crown, ph: rnd() * 6 };
    scene.add(g); palms.push(g);
  }
  const count = mobile ? 16 : 28;
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side * (7 + rnd() * 46);
    const z = 13 + rnd() * 50;
    palm(x, z, 7 + rnd() * 6, (rnd() - 0.5) * 0.9 + side * -0.25);
  }

  // ---------- fairy lights (night) ----------
  const lightPts = [];
  for (let i = 0; i < 70; i++) {
    const s = i / 69;
    const x = -22 + s * 44, z = 44 - Math.sin(s * Math.PI) * 6;
    lightPts.push(x, sandY(x, z) + 3.4 - Math.sin(s * Math.PI * 5) * 0.5, z);
  }
  const fireflies = [];
  for (let i = 0; i < 120; i++) { const x = (rnd() - .5) * 70, z = 16 + rnd() * 40; fireflies.push(x, sandY(x, z) + .6 + rnd() * 4, z); }
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,220,160,.8)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  })();
  const mkPts = (arr, size, color) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    const m = new THREE.PointsMaterial({ size, map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
    const p = new THREE.Points(g, m); scene.add(p); return p;
  };
  const string = mkPts(lightPts, 0.9, 0xffc777);
  const flies = mkPts(fireflies, 0.5, 0xfff0a0);

  // ---------- lights ----------
  const sun = new THREE.DirectionalLight(0xffffff, 1.4); scene.add(sun);
  const hemi = new THREE.HemisphereLight(0xbfe3ff, 0x6b4a2e, 0.6); scene.add(hemi);
  scene.fog = new THREE.Fog(0xffffff, 60, 420);

  // ---------- camera path ----------
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const camPath = new THREE.CatmullRomCurve3([V(0, 2.4, -8), V(-6, 7, 4), V(-12, 11, 18), V(10, 7, 26), V(-4, 4.2, 34), V(1, 3.6, 42)]);
  const lookPath = new THREE.CatmullRomCurve3([V(0, 3.5, -220), V(18, 1, -140), V(8, -2, -60), V(-20, 2, -110), V(6, 3, -170), V(0, 8, -230)]);

  // ---------- state ----------
  let target = 0, prog = 0, mx = 0, my = 0, smx = 0, smy = 0;
  const readScroll = () => {
    if (typeof window.saajProgress === 'function') { target = window.saajProgress(); return; }
    const max = document.documentElement.scrollHeight - innerHeight;
    target = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  };
  addEventListener('scroll', readScroll, { passive: true });
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight); readScroll();
  });

  const tmp = { a: null };
  function sample(p) {
    let i = 0; while (i < K.length - 2 && p > K[i + 1].t) i++;
    const a = K[i], b = K[i + 1];
    let f = (p - a.t) / (b.t - a.t); f = Math.min(1, Math.max(0, f)); f = f * f * (3 - 2 * f);
    U.uTop.value.copy(a.top).lerp(b.top, f);
    U.uHor.value.copy(a.hor).lerp(b.hor, f);
    U.uDeep.value.copy(a.deep).lerp(b.deep, f);
    U.uShal.value.copy(a.shal).lerp(b.shal, f);
    U.uSun.value.copy(a.sun).lerp(b.sun, f);
    sandMat.color.copy(a.sand).lerp(b.sand, f);
    const el = a.el + (b.el - a.el) * f;
    const li = a.li + (b.li - a.li) * f;
    U.uStar.value = a.star + (b.star - a.star) * f;
    U.uMoon.value = smooth(0.82, 0.95, p);
    const az = -0.25 + p * 0.5;
    U.uSunDir.value.set(Math.sin(az), Math.sin(el * 1.4), -Math.cos(az)).normalize();
    sun.position.copy(U.uSunDir.value).multiplyScalar(100);
    sun.color.copy(U.uSun.value); sun.intensity = li;
    hemi.intensity = 0.25 + li * 0.35;
    hemi.color.copy(U.uTop.value).lerp(new THREE.Color(1, 1, 1), .4);
    scene.fog.color.copy(U.uHor.value);
    const night = smooth(0.72, 0.92, p);
    string.material.opacity = night; flies.material.opacity = night * .9;
    leafMat.color.setRGB(.18, .36, .17).lerp(new THREE.Color(.04, .06, .08), night * .8);
    trunkMat.color.setRGB(.36, .26, .2).lerp(new THREE.Color(.06, .06, .08), night * .8);
  }
  function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  const clock = new THREE.Clock();
  const fpos = flies.geometry.attributes.position; const base = fpos.array.slice();
  let running = true;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) loop(); });

  function loop() {
    if (!running) return;
    const t = clock.getElapsedTime();
    U.uTime.value = reduce ? 4 : t;
    prog += (target - prog) * (reduce ? 1 : 0.06);
    smx += (mx - smx) * 0.04; smy += (my - smy) * 0.04;
    sample(prog);
    window.saajP = prog;
    const p = Math.min(0.9999, prog);
    const cp = camPath.getPoint(p), lp = lookPath.getPoint(p);
    camera.position.set(cp.x + smx * 2.2, cp.y - smy * 1.2 + Math.sin(t * .5) * .08, cp.z);
    camera.lookAt(lp.x + smx * 20, lp.y - smy * 8, lp.z);
    sky.position.copy(camera.position);
    if (!reduce) {
      for (const g of palms) { const c = g.userData.crown; c.rotation.z = Math.sin(t * .7 + g.userData.ph) * .04; c.rotation.x = Math.cos(t * .5 + g.userData.ph) * .03; }
      if (flies.material.opacity > 0.01) {
        for (let i = 0; i < fpos.count; i++) {
          fpos.array[i * 3] = base[i * 3] + Math.sin(t * .6 + i) * .6;
          fpos.array[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * .9 + i * 1.7) * .4;
        }
        fpos.needsUpdate = true;
      }
    }
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  window.saajRead = readScroll;
  readScroll(); prog = target;
  loop();
  window.dispatchEvent(new Event('scene-ready'));
})();
