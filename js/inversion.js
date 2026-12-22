// Day 2, sunrise. A frozen lake: the hopeful path is straight, and the thin ice is where you never looked.
import { T, V, rng, noise, fbm, clamp, smooth, damp, paint, solid, crowd, setAt, terrain, scatter, pineTree, person, ridge, cottage, flagPole, box, rod, choices, button, readout, reduce, lerp } from './engine.js';

const NX = 7, NZ = 11, START = [3, 0], GOAL = [3, 10];
const HOLES = [['No budget', [[2, 2], [3, 2], [4, 2]]], ['Old subscriptions', [[5, 0], [6, 0]]], ['Spending every raise', [[3, 5], [4, 5], [5, 5], [6, 5]]], ['No emergency fund', [[0, 7], [1, 7], [2, 7]]], ['Payday impulse buys', [[4, 8], [5, 8], [6, 8]]]];
const holeAt = {}; HOLES.forEach(([, cells], n) => cells.forEach(c => { holeAt[c] = n; }));
const pos = ([i, j]) => V((i - 3) * 1.08, 0, 4.9 - j * 0.98);
function safeRoute() { const back = { [START]: null }, q = [START]; while (q.length) { const [i, j] = q.shift(); if (i === GOAL[0] && j === GOAL[1]) break; for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const n = [i + a, j + b]; if (n[0] < 0 || n[1] < 0 || n[0] >= NX || n[1] >= NZ || n in back || n in holeAt) continue; back[n] = [i, j]; q.push(n); } } const p = []; for (let c = GOAL; c; c = back[c]) p.unshift(c); return p; }
const STRAIGHT = Array.from({ length: NZ }, (_, j) => [3, j]), SAFE = safeRoute();
const bank = (x, z) => { const e = Math.max(Math.abs(x) - 4.9, -z - 5.4, z - 6.6) + 0.6 * fbm(x * 0.4, z * 0.4); return e < 0 ? -0.15 : -0.15 + 1.1 * smooth(0, 1.6, e) + 2.6 * smooth(1.5, 12, e) * (0.6 + 0.6 * fbm(x * 0.12, z * 0.12)); };
export default {
  look: { top: '#5f9ad6', mid: '#f7bfb8', low: '#ffe2c6', disc: '#fff3cf', discAt: [-0.3, 0.12, -1], hemi: ['#e9f0ff', '#a9b6dc', 2], sun: '#ffd2ac', sunPower: 2.7, sunAt: [-0.8, 0.55, -0.1], shadow: 10, fogNear: 20, fogFar: 75 },
  build({ scene, dock, frame, tag }) {
    scene.add(terrain({ w: 60, d: 50, z: -10, nx: 150, nz: 120, height: bank, rough: 0.03, shade: (x, y, z, s, c) => c.set(s > 0.28 ? '#d5dcf2' : '#f7f6ff') }));
    const ice = terrain({ w: 14, d: 16, nx: 26, nz: 30, height: (x, z) => 0.012 * noise(x * 9, z * 9), rough: 0.03, shade: (x, y, z, s, c) => c.set('#a6d8ea').lerp(new T.Color('#cdeef4'), clamp(0.5 + fbm(x * 0.5, z * 0.5) * 1.4)) }); ice.material.roughness = 0.25; ice.castShadow = false; scene.add(ice);
    scene.add(ridge(-80, 1, 17, '#c9b3d6', 4, 260, 0.05), ridge(-62, 0, 9, '#a79bcb', 9, 240, 0.08));
    const spots = r => { const x = (r() - 0.5) * 34, z = 8 - r() * 26, y = bank(x, z); return y > 0.5 && !(Math.abs(x) < 3 && z < -5) ? [x, y - 0.05, z, 1.1 + r() * 1.3] : null; };
    scene.add(scatter(pineTree('#4b8796', '#f4f6ff', '#6b5468'), 130, 6, spots));
    const hut = cottage('#c9705a', '#ffffff', 1.5, 0.9, 1.1); hut.position.set(1.5, bank(1.5, -7.2) - 0.05, -7.2); scene.add(hut); const flag = flagPole('#e8423f', 2); flag.position.copy(pos(GOAL)); scene.add(flag);
    const smoke = [0, 1, 2, 3, 4].map(() => { const m = new T.Mesh(new T.IcosahedronGeometry(0.2, 1), new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, flatShading: true })); scene.add(m); return m; });

    const holes = HOLES.map(([name, cells], n) => { const g = new T.Group(), mid = cells.reduce((a, c) => a.add(pos(c)), V(0, 0, 0)).divideScalar(cells.length), L = cells.length * 0.54 + 0.05, r = rng(n + 3);
      const blob = (k, y, color) => { const s = new T.Shape(); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, w = k * (0.9 + 0.16 * noise(i * 1.7, n)); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * (L + k - 1) * (0.92 + 0.1 * noise(i, n * 3)), Math.sin(a) * 0.56 * w); } const m = new T.Mesh(new T.ShapeGeometry(s).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color, roughness: 0.3 })); m.position.y = y; m.receiveShadow = true; return m; };
      g.add(blob(1.18, 0.02, '#ffffff'), blob(1, 0.03, '#1d4f78')); for (const s of [-1, 1]) { const p = solid([paint(rod(0.03, 0.03, 0.8, 5, 0, 0.4, 0), '#ffffff'), paint(box(0.3, 0.2, 0.03, 0.14, 0.68, 0), '#e8423f')]); p.position.set(s * (L + 0.02), 0, 0.35); g.add(p); }
      g.position.copy(mid); g.scale.setScalar(0.001); scene.add(g); const t = tag(`<b>${name}</b>`, V(mid.x, 0.95, mid.z), 'miss'); return { g, t, open: false }; });
    const steps = crowd(paint(new T.CylinderGeometry(0.13, 0.13, 0.02, 8), '#4d7fae'), 40), you = person('#e8423f', '#ffe08a'); you.scale.setScalar(1.25); scene.add(steps, you);
    tag('<b>$10,000 saved</b><span>the goal</span>', V(0, 2.5, pos(GOAL).z));

    let mode = 'hope', path = STRAIGHT, s = 0, walking = false, end = 0, fell = false, sink = 0;
    const text = readout(dock);
    const say = () => { text.innerHTML = mode === 'hope' ? (fell ? `<b>Through the ice: ${HOLES[holeAt[path[end]]][0].toLowerCase()}.</b> You never looked for it, so you never saw it.` : '<b>One straight line to the goal.</b> It looks clear because you only drew the path you hope for.') : s && !walking ? `<b>Across safely, in ${path.length - 1} steps.</b> Longer than the straight line’s 10. It worked by avoiding failure, not by willpower.` : '<b>What would guarantee I save nothing?</b> Five answers, five flags. The path now goes round every one.'; };
    function set(m) { mode = m; path = m === 'hope' ? STRAIGHT : SAFE; s = 0; walking = fell = false; sink = 0; holes.forEach(h => { h.open = m === 'fail'; }); for (let i = 0; i < 40; i++) { const p = pos(path[Math.min(i, path.length - 1)]); setAt(steps, i, p.x, 0.03, p.z, i < path.length ? 1 : 0.001); } say(); }
    function walk() { set(mode); const n = path.findIndex(c => c in holeAt); end = n < 0 ? path.length - 1 : n; walking = true; if (reduce) { s = end; done(); } say(); }
    function done() { walking = false; if (path[end] in holeAt) { fell = true; holes[holeAt[path[end]]].open = true; } say(); }
    choices(dock, 'Plan: save $10,000 this year', [['hope', 'How do I succeed?'], ['fail', 'How would I fail?']], mode, set); button(dock, 'Walk it', walk); dock.append(text); set('hope');
    frame(12.6, 9.6, V(0, 0.2, -0.6), V(0.14, 0.62, 1), [0.55, 0.25]);
    return { update(dt, t) {
      if (walking) { s = Math.min(end, s + dt * 2.8); if (s >= end) done(); }
      const i = Math.floor(s), a = pos(path[i]), b = pos(path[Math.min(i + 1, path.length - 1)]), hop = walking ? Math.abs(Math.sin(s * Math.PI)) * 0.14 : 0;
      sink = lerp(sink, fell ? 1 : 0, damp(3, dt)); you.position.lerpVectors(a, b, s - i); you.position.y = hop - sink * 0.62; if (i < path.length - 1) you.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); you.rotation.z = sink * 0.25;
      holes.forEach(h => { h.g.scale.setScalar(Math.max(0.001, lerp(h.g.scale.x, h.open ? 1 : 0, damp(7, dt)))); h.g.visible = h.g.scale.x > 0.02; h.t.hidden = !h.open; });
      smoke.forEach((m, n) => { const u = (t * 0.12 + n / 5) % 1; m.position.set(1.12 + u * 1.4, hut.position.y + 1.6 + u * 2.6, -7.2); m.scale.setScalar(0.5 + u * 1.8); m.material.opacity = 0.75 * (1 - u); });
    } };
  },
};
