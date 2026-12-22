// Day 16, sunset. A balloon whose burner answers to a reading of its own height, sometimes a stale one.
import { T, V, rng, noise, fbm, clamp, smooth, damp, paint, solid, terrain, scatter, pineTree, roundTree, ridge, cloud, cottage, glow, box, rod, slider, choices, button, row, readout, lerp } from './engine.js';

const AIM = 20, N = 240, STEP = 1 / 30, LO = 0, HI = 40, BX = 3.3, LONG = 8.6, up = v => 0.75 + v * 0.185, m = v => Math.round(v * 10) + ' m';   // one unit is ten metres
const land = (x, z) => 0.1 * fbm(x * 0.6, z * 0.6) + smooth(7, 26, Math.hypot(x * 0.55, z)) * (0.8 + 4.5 * Math.max(0, 0.3 + fbm(x * 0.08, z * 0.08)));
export default {
  look: { top: '#4a3f8f', mid: '#e0708a', low: '#ffc27a', disc: '#fff0c0', discAt: [-0.32, 0.1, -1], discSize: 0.9975, hemi: ['#ffc8c0', '#5a3a70', 1.7], sun: '#ffb27a', sunPower: 2.7, sunAt: [-0.75, 0.42, 0.45], shadow: 11, fogNear: 24, fogFar: 85, fog: '#f29a80' },
  build({ scene, dock, frame, tag }) {
    scene.add(terrain({ w: 90, d: 64, z: -16, nx: 150, nz: 110, height: land, shade: (x, y, z, s, c) => { const k = Math.sin(Math.floor(x / 2.6) * 3.1 + Math.floor(z / 1.9) * 5.3); c.set(k > 0.35 ? '#c98a4c' : k > -0.3 ? '#8f8a4a' : '#a86a58').lerp(new T.Color('#e0a060'), clamp(0.3 + fbm(x * 0.3, z * 0.3))); } }));
    scene.add(ridge(-150, 0, 22, '#c4688c', 4, 420, 0.03), ridge(-110, -1, 15, '#94507f', 9, 360, 0.045), ridge(-70, -1, 7, '#6d3f70', 15, 260, 0.07));
    scene.add(scatter(roundTree('#6f7a42', '#a0934a', '#5b3a45'), 90, 4, r => { const x = (r() - 0.5) * 50, z = -4 - r() * 26; return [x, land(x, z) - 0.05, z, 1 + r() * 0.9]; }), scatter(pineTree('#4d6350', '#7d8056', '#4a3040'), 60, 14, r => { const x = (r() - 0.5) * 60, z = -10 - r() * 26; return [x, land(x, z) - 0.05, z, 1.2 + r()]; }));
    [[-3.2, -5.2], [0.4, -6.4], [6.6, -5.6]].forEach(([x, z], i) => { const h = cottage('#ffe3c8', ['#b8453f', '#8f3a58', '#c9603f'][i], 1.1, 0.7, 0.8); h.position.set(x, land(x, z), z); h.rotation.y = 0.3 - i * 0.3; scene.add(h); });
    // the two ends of the scale: the ground, and a lid of cloud at 400 m
    const lid = []; for (let i = 0; i < 6; i++) { const c = cloud(i + 30, '#ffd3c4'); c.position.set(-7 + i * 3, up(HI) + 1.65 + (i % 2) * 0.3, -2.6 - (i % 3)); c.scale.setScalar(1.25); scene.add(c); lid.push(c); }
    const dash = scatter(box(0.2, 0.035, 0.035), 27, 1, (r, i) => [0, 0, 0, 1], new T.MeshBasicMaterial({ color: '#fff3c0', toneMapped: false })); dash.castShadow = false; { const o = new T.Object3D(); for (let i = 0; i < 27; i++) { o.position.set(-5.6 + i * 0.4, up(AIM), 0); o.updateMatrix(); dash.setMatrixAt(i, o.matrix); } } scene.add(dash);
    // balloon
    const pts = [[0.001, 1.12], [0.36, 1.06], [0.72, 0.86], [0.95, 0.5], [1, 0.14], [0.9, -0.22], [0.66, -0.6], [0.38, -0.92], [0.24, -1.06]].map(([x, y]) => new T.Vector2(x, y)), skin = new T.LatheGeometry(pts, 16).toNonIndexed(), q = skin.attributes.position, col = new Float32Array(q.count * 3), c = new T.Color();
    for (let i = 0; i < q.count; i += 3) { const x = (q.getX(i) + q.getX(i + 1) + q.getX(i + 2)) / 3, y = (q.getY(i) + q.getY(i + 1) + q.getY(i + 2)) / 3, z = (q.getZ(i) + q.getZ(i + 1) + q.getZ(i + 2)) / 3, k = Math.floor((Math.atan2(x, z) + Math.PI) / (Math.PI / 8) + 0.001) % 4; c.set(y < 0.3 && y > -0.05 ? '#ffd166' : ['#e8465a', '#fff1e0', '#e8465a', '#ff8a5a'][k]); for (let j = 0; j < 3; j++) col.set([c.r, c.g, c.b], (i + j) * 3); }
    skin.setAttribute('color', new T.BufferAttribute(col, 3)); skin.computeVertexNormals(); const bag = new T.Mesh(skin, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true, emissive: '#ff7a3a', emissiveIntensity: 0, side: T.DoubleSide })); bag.castShadow = true; bag.position.y = 1.95;
    const car = solid([paint(box(0.42, 0.32, 0.42, 0, 0.16, 0), '#9a5f3a', 0.12), paint(box(0.48, 0.06, 0.48, 0, 0.33, 0), '#d9a066'), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => paint(rod(0.012, 0.012, 0.62, 4, x * 0.19, 0.64, z * 0.19), '#5a3540')), paint(new T.IcosahedronGeometry(0.075, 1).translate(0.06, 0.44, 0), '#f0c39c'), paint(rod(0.05, 0.08, 0.14, 6, 0.06, 0.33, 0), '#2f7fb8')]);
    const fire = new T.Mesh(new T.ConeGeometry(0.11, 0.5, 7).translate(0, 0.25, 0), new T.MeshBasicMaterial({ color: '#ffe08a', toneMapped: false })); fire.position.y = 0.62; const halo = glow('#ff9a3a', 2.2, 0.8); halo.position.y = 0.85; const ship = new T.Group(); ship.add(bag, car, fire, halo); scene.add(ship);
    // everywhere it has been in the last eight seconds, as a ribbon on the wind
    const pos = new Float32Array(N * 6), shade = new Float32Array(N * 6), idx = []; for (let i = 0; i < N - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    const band = new T.BufferGeometry(); band.setIndex(idx); band.setAttribute('position', new T.BufferAttribute(pos, 3)); band.setAttribute('color', new T.BufferAttribute(shade, 3)); const ribbon = new T.Mesh(band, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false })); ribbon.frustumCulled = false; scene.add(ribbon);
    const eye = new T.Mesh(new T.TorusGeometry(0.17, 0.045, 6, 20), new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); scene.add(eye);

    let mode = 'bal', delay = 1.4, gain = 1, x = AIM, hist = [], acc = 0, tick = 0, push = 0; const text = readout(dock), now = tag('', V(BX, 0, 0), 'big'), aim = tag('<b>200 m</b><span>target</span>', V(-5.6, up(AIM) - 0.42, 0)), stale = tag('', V(0, 0, 0), 'pin');
    const old = () => clamp(Math.round(delay / STEP), 0, N - 1);
    function step() { const e = hist[N - 1 - old()] - AIM; push = (mode === 'bal' ? -gain : 0.8 * gain) * e; x = clamp(x + push * STEP, LO, HI); hist.push(x); hist.shift(); }
    function fresh() { hist = new Array(N).fill(AIM); x = AIM + (mode === 'bal' ? 8 : 1.5); for (let i = 0; i < N; i++) step(); }
    function verdict() {
      const d = hist.slice(N - 150).map(v => v - AIM), a = Math.max(...d.slice(0, 75).map(Math.abs)), b = Math.max(...d.slice(75).map(Math.abs)), gap = Math.abs(x - AIM); let cross = 0; for (let i = 1; i < d.length; i++) if (Math.sign(d[i]) !== Math.sign(d[i - 1]) && Math.abs(d[i]) > 0.05) cross++;
      if (mode === 'bal') { if (gap < 0.25 && b < 0.4) return '<b>Settled on target.</b> The burner measured the gap and closed it.'; if (b > a * 1.15 && b > 1) return `<b>The swings are growing.</b> The burner acts on readings ${delay.toFixed(1)} s old, so each correction lands too late and too hard. Shorten the delay or soften the response.`; if (cross >= 2) return '<b>It overshoots, then rings.</b> With a delay, the burner keeps going after the balloon has passed the target.'; return '<b>Closing in on the target.</b> A balancing loop shrinks the gap.'; }
      if (x <= LO + 0.01 || x >= HI - 0.01) return `<b>It ran away, and ${x >= HI - 0.01 ? 'hit the cloud lid' : 'hit the ground'}.</b> A reinforcing loop stops only when something outside it does.`; if (gap < 0.25) return '<b>Balanced on a knife edge.</b> At the target nothing changes, but any nudge will grow. Knock it and see.'; return `<b>The gap is feeding itself.</b> The ${x > AIM ? 'higher it gets, the harder it burns' : 'lower it gets, the faster it sinks'}.`;
    }
    let was = ''; const say = () => { const h = verdict() + ' <small>Illustrative numbers.</small>'; if (h !== was) text.innerHTML = was = h; };
    choices(dock, 'The burner', [['bal', 'Corrects the gap'], ['rein', 'Feeds the gap']], mode, v => { mode = v; fresh(); say(); });
    slider(dock, { id: 'loop-delay', label: 'How old the reading is', min: 0, max: 3, step: 0.1, value: delay, show: v => v.toFixed(1) + ' s', on: v => { delay = v; } }); slider(dock, { id: 'loop-gain', label: 'Strength of response', min: 0.3, max: 3, step: 0.1, value: gain, show: v => v.toFixed(1) + '×', on: v => { gain = v; } });
    row(dock, button(dock, 'Knock it up 60 m', () => { x = Math.min(HI, x + 6); }), button(dock, 'Reset', () => { fresh(); say(); })); dock.append(text); fresh(); say();
    const calm = new T.Color('#fff3c0'), hot = new T.Color('#ff3f5f'), cold = new T.Color('#6fd0ff'); let heat = 0;
    frame(12.8, 12.9, V(-0.6, 5.4, 0), V(0, 0.04, 1), [0.4, 0.14]);
    return { update(dt, t) {
      acc += Math.min(dt, 2); while (acc >= STEP) { step(); acc -= STEP; } tick += dt; if (tick > 0.25) { tick = 0; say(); }
      const at = i => BX - (N - 1 - i) / (N - 1) * LONG;
      for (let i = 0; i < N; i++) { const y = up(hist[i]) + 0.16, w = 0.035 + 0.06 * i / N, d = hist[i] - AIM; pos.set([at(i), y + w, -0.05, at(i), y - w, -0.05], i * 6); c.copy(calm).lerp(d > 0 ? hot : cold, clamp(Math.abs(d) / 9)); shade.set([c.r, c.g, c.b, c.r, c.g, c.b], i * 6); } band.attributes.position.needsUpdate = band.attributes.color.needsUpdate = true;
      heat = lerp(heat, clamp(push / 7), damp(10, dt)); const f = heat * (0.9 + 0.1 * Math.sin(t * 31)); fire.scale.set(0.5 + f * 0.7, 0.05 + f * 1.3, 0.5 + f * 0.7); halo.material.opacity = 0.15 + 0.85 * f; bag.material.emissiveIntensity = f * 0.42;
      ship.position.set(BX, up(x), 0); ship.rotation.z = Math.sin(t * 0.8) * 0.02; ship.rotation.y = t * 0.12; const k = N - 1 - old(); eye.position.set(at(k), up(hist[k]) + 0.16, 0.02); eye.visible = delay > 0.05; stale.at.set(at(k), up(hist[k]) + 0.3, 0); stale.hidden = delay < 0.35;
      const a = `<b>${m(x)}</b>now`, b = `<b>${m(hist[k])}</b><span>what the burner sees</span>`; if (now.was !== a) now.el.innerHTML = now.was = a; if (stale.was !== b) stale.el.innerHTML = stale.was = b; now.at.set(BX + 1.75, up(x) + 0.35, 0); lid.forEach((l, i) => { l.position.x += dt * 0.05; if (l.position.x > 11) l.position.x -= 18; });
    } };
  },
};
