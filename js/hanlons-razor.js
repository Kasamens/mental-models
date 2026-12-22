// Day 10, early afternoon. A square full of suspects who all look the same, until the blade sorts them by why.
import { T, V, rng, noise, fbm, clamp, smooth, damp, paint, solid, crowd, setAt, terrain, scatter, roundTree, ridge, box, rod, slider, button, row, choices, readout, reduce, lerp } from './engine.js';

const N = 180, SP = 0.44, ROW = 0.42, CASES = {
  email: ['Email ignored for a week', [['Never saw it', 0.36], ['Saw it, forgot', 0.30], ['Waiting on someone', 0.15], ['Thought they replied', 0.14], ['Ignoring you on purpose', 0.05]]],
  drive: ['Cut off in traffic', [['Didn’t check the mirror', 0.40], ['Distracted', 0.25], ['Lost, needed the exit', 0.20], ['Late and rushing', 0.11], ['Did it to spite you', 0.04]]],
  revert: ['Your code got reverted', [['Broke a test they trust', 0.35], ['Merge conflict mess', 0.25], ['Misread the ticket', 0.20], ['Release freeze', 0.15], ['Undermining you', 0.05]]],
};
const COATS = ['#1f9aa0', '#4a86d8', '#8a78d0', '#5fae6a', '#d8223c'].map(c => new T.Color(c)), GREY = new T.Color('#8d94a8');
export default {
  look: { top: '#3f97d8', mid: '#b5e0ea', low: '#fff0cf', disc: '#ffffff', discAt: [0.5, 0.7, -1], hemi: ['#f3faff', '#c9ab84', 1.9], sun: '#ffeec4', sunPower: 2.8, sunAt: [0.55, 0.85, 0.4], shadow: 12, fogNear: 30, fogFar: 95 },
  build({ scene, dock, frame, tag }) {
    scene.add(terrain({ w: 80, d: 60, z: -12, nx: 100, nz: 76, height: () => 0, rough: 0.03, shade: (x, y, z, s, c) => c.set((Math.floor(x / 1.6) + Math.floor(z / 1.6)) % 2 ? '#f0dcb8' : '#e9d0a6') })); scene.add(ridge(-90, 0, 16, '#a9cfd6', 7, 320, 0.04));
    // the square: an arcade, houses, a clock tower
    const walls = ['#fff3e0', '#ffd9c0', '#ffe9b8', '#e8f0ea', '#ffcfae'], roofs = ['#d9614a', '#c9503f', '#e0785a'], r = rng(9), town = [];
    for (let i = 0; i < 13; i++) { const w = 2.5, x = (i - 6) * 2.55, h = 2.2 + r() * 1.5, z = -8.2; town.push(paint(box(w, h, 2, x, h / 2, z), walls[i % 5]), paint(new T.CylinderGeometry(0.001, 1.1, 0.8, 4).rotateY(Math.PI / 4).scale(1.65, 1, 1.4).translate(x, h + 0.4, z), roofs[i % 3])); for (const q of [-0.7, 0, 0.7]) { town.push(paint(box(0.34, 0.5, 0.05, x + q, h - 0.65, z + 1.01), '#4f7f9a'), paint(box(0.5, 0.95, 0.05, x + q, 0.5, z + 1.01), '#8a5a4c')); } town.push(paint(box(w - 0.2, 0.08, 0.8, x, 1.15, z + 1.35), i % 2 ? '#e8604c' : '#3f8fb0')); }
    town.push(paint(box(1.7, 6.2, 1.7, 3.8, 3.1, -9.6), '#fff3e0'), paint(new T.CylinderGeometry(0.001, 1.5, 1.7, 4).rotateY(Math.PI / 4).translate(3.8, 7, -9.6), '#3f8fb0'), paint(new T.CylinderGeometry(0.55, 0.55, 0.08, 20).rotateX(Math.PI / 2).translate(3.8, 5.2, -8.72), '#ffffff'), paint(box(0.06, 0.4, 0.04, 3.8, 5.35, -8.66), '#2b3a55'), paint(box(0.3, 0.06, 0.04, 3.92, 5.2, -8.66), '#2b3a55')); scene.add(solid(town));
    scene.add(scatter(roundTree('#4f9f5e', '#7cc06a', '#7a5540'), 14, 2, (q, i) => [(i - 6.5) * 2.3, 0, -5.6, 1.9 + q() * 0.4]));

    const coat = crowd(solid([paint(rod(0.08, 0.17, 0.46, 7, 0, 0.25, 0), '#ffffff')]).geometry, N), head = crowd(solid([paint(new T.IcosahedronGeometry(0.11, 1).translate(0, 0.58, 0), '#f0c39c'), paint(new T.SphereGeometry(0.12, 7, 4, 0, 6.3, 0, 1.4).translate(0, 0.6, 0), '#5a4438')]).geometry, N); scene.add(coat, head);
    const people = Array.from({ length: N }, () => { const x = (r() - 0.5) * 11, z = (r() - 0.5) * 5.6; return { x, z, sx: x, sz: z, tx: x, tz: z, g: -1, seen: false, c: GREY.clone(), a: r() * 6.28 }; });
    const blade = solid([paint(box(0.07, 2.5, 1, 0, 1.65, 0), '#dfe9f2'), paint(box(0.09, 0.3, 1, 0, 0.3, 0), '#ffffff'), paint(box(0.22, 0.26, 1.02, 0, 2.95, 0), '#274a75')], { roughness: 0.25, metalness: 0.35 }); scene.add(blade);

    let pick = 'email', times = 1, sorted = false, plan = [], split = 0, sweep = null, want = -7.2, x = -7.2, deep = 6; const tags = [0, 1, 2, 3, 4].map(() => tag('', V(0, 0, 0), 'lean')), text = readout(dock);
    const post = (b, n) => { const a = b * 0.9 ** (n - 1), c = (1 - b) * 0.3 ** (n - 1); return a / (a + c); };
    function assign() {
      const g = CASES[pick][1], base = g[4][1], bad = post(base, times), raw = g.map(([, s], i) => (i === 4 ? bad : s / (1 - base) * (1 - bad)) * N), c = raw.map(Math.floor); raw.map((v, i) => [v - c[i], i]).sort((a, b) => b[0] - a[0]).slice(0, N - c.reduce((a, b) => a + b)).forEach(([, i]) => c[i]++);
      const sets = [[], [], [], [], []], free = []; people.forEach(p => p.g >= 0 && sets[p.g].length < c[p.g] ? sets[p.g].push(p) : free.push(p)); sets.forEach((s, i) => { while (s.length < c[i]) s.push(free.pop()); });
      const cols = c.map(n => Math.max(1, Math.ceil(Math.sqrt(n * 0.72)))), W = cols.map(n => (n - 1) * SP), gaps = [0.85, 0.85, 0.85, 1.5, 0], all = W.reduce((a, b) => a + b) + 4.05; let at = -all / 2;
      plan = sets.map((s, i) => { const rows = Math.ceil(s.length / cols[i]), o = { n: s.length, x: at + W[i] / 2, front: (rows - 1) / 2 * ROW }; s.sort((a, b) => a.sx - b.sx).forEach((p, j) => { p.g = i; p.tx = at + (j % cols[i]) * SP; p.tz = (Math.floor(j / cols[i]) - (rows - 1) / 2) * ROW; }); if (i === 3) split = at + W[i] + 0.75; at += W[i] + gaps[i]; return o; });
      if (sorted && !sweep) want = split;
      tags.forEach((t, i) => { t.el.innerHTML = `<b>${plan[i].n}</b><span>${g[i][0]}</span>`; t.el.classList.toggle('miss', i === 4); t.at.set(plan[i].x, 0.1, plan[i].front + (i % 2 ? 1.35 : 0.75)); });
      const b100 = Math.round(bad * 100); text.innerHTML = !sorted ? `<b>${N} people who could have done this to you.</b> From where you stand they all look the same.` : times === 1 ? `<b>${plan[4].n} of ${N} meant it.</b> Everyone left of the blade made an honest mistake. Start by assuming error.` : `<b>${times} times now: ${b100}% likely on purpose.</b> ${bad < 0.25 ? 'Still most likely error.' : bad < 0.5 ? 'Getting suspicious. Ask, don’t accuse.' : 'Error no longer adequately explains it.'}`; text.innerHTML += ' <small>Illustrative shares.</small>';
      const s = document.getElementById('hanlon-times'); if (s) s.disabled = !sorted;
    }
    choices(dock, 'What happened', Object.entries(CASES).map(([k, v]) => [k, v[0]]), pick, k => { pick = k; assign(); });
    row(dock, button(dock, 'Apply the razor', () => { sorted = true; assign(); if (reduce) { people.forEach(p => { p.seen = true; }); x = want = split; } else { x = -7.2; people.forEach(p => { p.seen = false; }); sweep = 7.4; } }), button(dock, 'Mix them up', () => { sorted = false; sweep = null; want = -7.2; people.forEach(p => { p.seen = false; }); assign(); }));
    slider(dock, { id: 'hanlon-times', label: 'Times this person has done it', min: 1, max: 6, step: 1, value: 1, show: v => v === 1 ? 'Once' : v + ' times', on: v => { times = v; assign(); } }); dock.append(text); assign();
    frame(17.4, 9.4, V(0.5, 2, 0), V(0, 0.4, 1), [0.5, 0.2]);
    return { update(dt, t) {
      const k = damp(4, dt); if (sweep) { x += dt * 8; people.forEach(p => { if (p.x < x) p.seen = true; }); if (x >= sweep) { sweep = null; people.forEach(p => { p.seen = true; }); want = split; } } else x = lerp(x, want, damp(3, dt));
      blade.position.x = x; deep = lerp(deep, sorted && !sweep ? 4.6 : 6.4, k); blade.scale.z = deep;
      people.forEach((p, i) => { const gx = p.seen ? p.tx : p.sx, gz = p.seen ? p.tz : p.sz, dx = gx - p.x, dz = gz - p.z, go = Math.min(1, Math.hypot(dx, dz)); p.x += dx * k; p.z += dz * k; const y = reduce ? 0 : Math.abs(Math.sin(t * 9 + p.a)) * 0.16 * go, a = go > 0.05 ? Math.atan2(dx, dz) : p.seen ? 0 : p.a; setAt(coat, i, p.x, y, p.z, 1.12, a); setAt(head, i, p.x, y, p.z, 1.12, a); p.c.lerp(p.seen ? COATS[p.g] : GREY, damp(6, dt)); coat.setColorAt(i, p.c); }); coat.instanceColor.needsUpdate = true;
      tags.forEach((q, i) => { q.hidden = !sorted || !!sweep || !plan[i].n; });
    } };
  },
};
