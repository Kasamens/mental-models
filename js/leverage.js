// Day 17, dusk. A place to stand, a long plank, and the Earth.
import { T, V, rng, noise, fbm, clamp, smooth, lerp, damp, paint, solid, toon, person, stars, slider, readout } from './engine.js';
import { LAND } from './landmask.js';

const ARM = 5.2, TALL = 1.5, LOAD = 200, R = 1.7, CLIFF = 3.5, BEYOND = 0.95; // the plank runs on a little under the Earth
const bits = Uint8Array.from(atob(LAND), c => c.charCodeAt(0));
const isLand = v => { const lat = Math.asin(clamp(v.y, -1, 1)) * 57.2958, lon = Math.atan2(-v.z, v.x) * 57.2958, i = clamp(Math.floor((90 - lat) / 2), 0, 89) * 180 + ((Math.floor((lon + 180) / 2) + 180) % 180); return bits[i >> 3] >> (i & 7) & 1; };

function earth() {
  const g = new T.IcosahedronGeometry(1, 26), p = g.attributes.position, n = p.count, col = new Float32Array(n * 3), m = V(0, 0, 0), v = V(0, 0, 0), c = new T.Color();
  for (let i = 0; i < n; i += 3) {
    m.set(0, 0, 0); for (let j = 0; j < 3; j++) m.add(v.fromBufferAttribute(p, i + j)); m.normalize();
    const lat = Math.abs(m.y), ground = isLand(m), s = noise(m.x * 5 + 3, m.z * 5 + m.y * 4);
    if (ground) { c.set(lat > 0.9 ? '#ffffff' : lat > 0.8 ? '#cfd8c0' : lat < 0.48 && lat > 0.24 && s > -0.35 ? '#e8c47a' : '#5fb068'); if (lat < 0.2) c.set('#3d9a5b'); } else c.set(lat > 0.95 ? '#eef8ff' : lat < 0.6 ? '#2f7fd6' : '#2a6cc0');
    c.multiplyScalar(1 + 0.12 * s);
    for (let j = 0; j < 3; j++) { col.set([c.r, c.g, c.b], (i + j) * 3); v.fromBufferAttribute(p, i + j).multiplyScalar(ground ? 1.028 + 0.012 * s : 1); p.setXYZ(i + j, v.x, v.y, v.z); }
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals();
  const e = new T.Mesh(g, toon({ roughness: 0.7 })); e.scale.setScalar(R); e.castShadow = e.receiveShadow = true;
  const r = rng(5), puffs = []; for (let i = 0; i < 26; i++) { const a = r() * 6.28, y = (r() - 0.5) * 1.5, q = Math.sqrt(Math.max(0, 1 - y * y)); for (let k = 0; k < 3; k++) { const s = 0.05 + r() * 0.06, d = V(Math.cos(a + k * 0.1) * q, y + k * 0.015, Math.sin(a + k * 0.1) * q).normalize().multiplyScalar(1.12); puffs.push(paint(new T.IcosahedronGeometry(s, 1).translate(d.x, d.y, d.z), '#ffffff')); } }
  const w = solid(puffs, { emissive: '#ffffff', emissiveIntensity: 0.35 }); w.castShadow = false; e.add(w); e.userData.clouds = w; return e;
}

export default {
  look: {
    top: '#2b2a66', mid: '#a4579a', low: '#ff9e8f', disc: '#ffe9d6', discAt: [0.62, 0.42, -1], discSize: 0.9988, halo: 0.45,
    hemi: ['#c9a2e8', '#5a3a63', 1.7], sun: '#ffb59a', sunPower: 3.2, sunAt: [-0.55, 0.62, 0.62], shadow: 9, fogNear: 20, fogFar: 90, fog: '#e88f92', spread: 1.7,
  },
  build({ scene, dock, frame, tag }) {
    let f = -1.6, effort = 40, th = 0, fShown = f;
    scene.add(stars(420, 8, 1.5, 0.28));

    // the headland
    const g0 = new T.PlaneGeometry(22, 12, 130, 74).rotateX(-Math.PI / 2).translate(-5.6, 0, -0.6), p0 = g0.attributes.position;
    const top = (x, z) => { const e = Math.max((x - CLIFF) + 0.7 * fbm(z * 0.7, 3), (z - 2.7) - 0.9 * fbm(x * 0.5, 8), (-z - 4.0) - 0.9 * fbm(x * 0.4, 1)); return e; };
    for (let i = 0; i < p0.count; i++) { const x = p0.getX(i), z = p0.getZ(i), e = top(x, z), flat = Math.exp(-(z * z) / 2.4); let y = (1 - flat) * (0.22 * fbm(x * 0.8, z * 0.8) + 0.1); if (e > 0) y -= Math.min(9, e * 7 + 0.8 * fbm(x * 1.7, z * 1.7)); p0.setY(i, y); }
    const g = g0.toNonIndexed(), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color();
    for (let i = 0; i < p.count; i += 3) { const x = p.getX(i), y = Math.min(p.getY(i), p.getY(i + 1), p.getY(i + 2)), z = p.getZ(i); c.set(y > -0.18 ? (fbm(x, z) > 0 ? '#6f9b7a' : '#5a8873') : noise(x * 3, y * 2 + z) > 0 ? '#8a6486' : '#74527a').multiplyScalar(1 + 0.1 * noise(x * 13, z * 11)); for (let j = 0; j < 3; j++) col.set([c.r, c.g, c.b], (i + j) * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const head = new T.Mesh(g, toon()); head.castShadow = head.receiveShadow = true; scene.add(head);

    // a sea of cloud, and peaks standing in it
    const r = rng(12), N = 520, sea = new T.InstancedMesh(paint(new T.IcosahedronGeometry(1, 1), '#ffd3d0'), toon({ roughness: 1 }), N), mx = new T.Matrix4(), q = new T.Quaternion();
    const puff = Array.from({ length: N }, () => { const z = 9 - r() ** 0.8 * 90, s = 1.5 + r() * 2 + Math.max(0, -z) * 0.05; return { x: (r() - 0.5) * (44 + Math.max(0, -z) * 1.5), y: -4.6 - r() * 0.9, z, s, a: r() * 6 }; });
    sea.frustumCulled = false; sea.receiveShadow = true; scene.add(sea);
    [[-24, -46, 13, 1], [-9, -62, 17, 2], [15, -40, 10, 3], [27, -58, 16, 4], [6, -74, 15, 5]].forEach(([x, z, h, s]) => {
      const k = new T.ConeGeometry(h * 0.8, h, 9, 7).toNonIndexed(), kp = k.attributes.position, cc = new Float32Array(kp.count * 3);
      for (let i = 0; i < kp.count; i++) { const a = kp.getX(i), b = kp.getY(i), d = kp.getZ(i), w = 1 + 0.35 * noise(a * 0.7 + s * 9, d * 0.7 + b); kp.setXYZ(i, a * w, b, d * w); }
      for (let i = 0; i < kp.count; i += 3) { c.set((kp.getY(i) + kp.getY(i + 1) + kp.getY(i + 2)) / 3 > h * 0.16 ? '#ffe6e4' : '#7d5a8c'); for (let j = 0; j < 3; j++) cc.set([c.r, c.g, c.b], (i + j) * 3); }
      k.setAttribute('color', new T.BufferAttribute(cc, 3)); k.computeVertexNormals(); const m = new T.Mesh(k, toon()); m.position.set(x, -5.5 + h / 2, z); scene.add(m);
    });

    // fulcrum, plank, load, effort
    const stone = solid([paint(new T.CylinderGeometry(0.1, 0.62, TALL * 0.62, 6).translate(0, TALL * 0.69, 0), '#cbb3c4', 0.1), paint(new T.CylinderGeometry(0.66, 0.85, TALL * 0.4, 7).translate(0, TALL * 0.19, 0), '#a88ca6', 0.1)]); scene.add(stone);
    const pivot = new T.Group(), bar = new T.Group(); pivot.add(bar); scene.add(pivot);
    const planks = []; const long = ARM * 2 + BEYOND + 0.35, mid = (0.35 - BEYOND) / 2; for (let i = 0; i < 14; i++) planks.push(paint(new T.BoxGeometry(long / 14 - 0.02, 0.15, 0.78).translate(mid - long / 2 + (i + 0.5) * long / 14, 0, 0), i % 2 ? '#c98a5a' : '#b97a4e', 0.06)); for (const z of [-0.3, 0.3]) planks.push(paint(new T.BoxGeometry(long, 0.08, 0.1).translate(mid, -0.1, z), '#8a5540')); bar.add(solid(planks));
    const globe = earth(); globe.position.set(-ARM, R + 0.2, 0); globe.rotation.set(0.3, -1.45, 0.2);
    bar.add(globe, solid([paint(new T.TorusGeometry(0.95, 0.13, 6, 14).rotateX(Math.PI / 2).translate(-ARM, 0.2, 0), '#8a5540')]));
    const you = person('#f4c04e', '#f2f0ff'); you.scale.setScalar(1.35); you.position.set(ARM, 0.07, 0); you.rotation.y = -0.6; bar.add(you);
    const weights = Array.from({ length: 20 }, (_, i) => { const w = solid([paint(new T.BoxGeometry(0.3, 0.26, 0.3), i % 2 ? '#ffd166' : '#f7b84a', 0.05)]); w.position.set(ARM - 0.6 - (i % 4 > 1 ? 0.33 : 0), 0.21 + Math.floor(i / 4) * 0.27, (i % 2 ? 0.17 : -0.17)); w.rotation.y = (i * 0.7 % 0.3) - 0.15; bar.add(w); return w; });

    // a low stone near the Earth, a tall one further off, so the plank always slopes the same way
    const high = at => Math.min(TALL, 0.42 * (at + ARM + BEYOND));
    const lifts = () => effort * (ARM - f) >= LOAD * (f + ARM);
    // resting: the load end is on the grass. lifted: the far end hangs over the edge
    const goal = () => lifts() ? -Math.asin(Math.min(0.5, (high(f) - 0.1) / Math.max(1.2, CLIFF + 0.2 - f))) : Math.asin(Math.min(0.9, (high(f) - 0.02) / (f + ARM + BEYOND)));
    const tE = tag('', V(0, 0, 0), 'big'), tY = tag('', V(0, 0, 0), 'big'), tF = tag('', V(0, 0, 0));
    const out = readout(dock);
    function say() {
      const adv = (ARM - f) / (f + ARM), need = Math.ceil(LOAD / adv);
      tE.el.innerHTML = `<b>${LOAD}</b>the load`; tY.el.innerHTML = `<b>${effort}</b>your push`; tF.el.innerHTML = `<b>× ${adv.toFixed(1)}</b>`;
      out.innerHTML = lifts() ? `<b>It moves.</b> From here, a push of ${need} is enough. The price: your end travels ${adv.toFixed(1)}× as far as the Earth does.` : `<b>Not yet.</b> From here it takes a push of ${need}. Slide the stone toward the Earth and the same ${effort} goes further.`;
      weights.forEach((w, i) => { w.visible = i < Math.round(effort / 10); });
    }
    slider(dock, { id: 'lev-fulcrum', label: 'Where the stone sits', min: -38, max: 20, step: 1, value: f * 10, show: v => v < -28 ? 'By the Earth' : v < -8 ? 'Nearer the Earth' : v < 8 ? 'Middle' : 'Nearer you', on: v => { f = v / 10; say(); } });
    slider(dock, { id: 'lev-effort', label: 'How hard you push', min: 10, max: 200, step: 10, value: effort, show: v => String(v), on: v => { effort = v; say(); } });
    dock.append(out); say(); th = goal();
    frame(14.6, 8.6, V(-0.45, 1.6, 0), V(0.1, 0.13, 1), [0.5, 0.12]);
    return {
      update(dt, t) {
        fShown = lerp(fShown, f, damp(7, dt)); th = lerp(th, goal(), damp(2.6, dt));
        const h = high(fShown); stone.position.x = fShown; stone.scale.y = h / TALL; pivot.position.set(fShown, h + 0.1, 0); pivot.rotation.z = th; bar.position.x = -fShown;
        globe.rotateY(dt * 0.12); globe.userData.clouds.rotateY(dt * 0.03);
        pivot.updateMatrixWorld(true); globe.getWorldPosition(tE.at); tE.at.y += R + 0.55; you.getWorldPosition(tY.at); tY.at.y += 1.55; tF.at.set(fShown, 0.45, 1.1);
        puff.forEach((c, i) => sea.setMatrixAt(i, mx.compose(V(c.x + Math.sin(t * 0.05 + c.a) * 0.8, c.y + 0.18 * Math.sin(t * 0.3 + c.a), c.z), q, V(c.s * 1.5, c.s * 0.55, c.s)))); sea.instanceMatrix.needsUpdate = true;
      },
    };
  },
};
