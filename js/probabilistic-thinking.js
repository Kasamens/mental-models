// Day 8, noon. An orange grove and a tall wooden peg board: one orange is a guess, a thousand are a shape.
import { T, V, rng, noise, fbm, clamp, smooth, paint, solid, crowd, setAt, terrain, scatter, ridge, cloud, person, box, rod, slider, button, row, readout, reduce, toon } from './engine.js';

const ROWS = 12, BINS = 13, SP = 0.56, DY = 0.31, TOP = 6.75, TALL = 2.6, ORANGE = 0.09, DEEP = 14, PER = 3 * DEEP;
const bx = k => (k - ROWS / 2) * SP, ry = r => TOP - r * DY, num = n => n.toLocaleString('en-US'), pct = v => v < 0.001 ? 'under 0.1%' : v < 0.1 ? (v * 100).toFixed(1) + '%' : Math.round(v * 100) + '%';
const land = (x, z) => 0.05 * fbm(x, z) + smooth(8, 24, Math.hypot(x * 0.7, z)) * (1 + 3 * fbm(x * 0.09, z * 0.09));
export default {
  look: { top: '#0f6fbe', mid: '#45a9e6', low: '#bfeaf2', disc: '#ffffff', discAt: [0.5, 1, -1], hemi: ['#dff2ff', '#c79a5a', 1.8], sun: '#fff6dc', sunPower: 3.1, sunAt: [0.35, 0.95, 0.55], shadow: 10, fogNear: 26, fogFar: 90 },
  build({ scene, dock, frame, tag }) {
    scene.add(terrain({ w: 80, d: 56, z: -12, nx: 150, nz: 110, height: land, shade: (x, y, z, s, c) => c.set('#efcf8a').lerp(new T.Color(z < -3 ? '#b9cc6a' : '#e2b56c'), clamp(0.5 + fbm(x * 0.3, z * 0.3) * 1.5)) })); scene.add(ridge(-85, 0, 15, '#7fb9d2', 8, 300, 0.045));
    const tree = solid([paint(rod(0.05, 0.08, 0.4, 5, 0, 0.2, 0), '#7a5540'), paint(new T.IcosahedronGeometry(0.4, 1).scale(1, 0.9, 1).translate(0, 0.66, 0), '#3b9150', 0.14), ...Array.from({ length: 12 }, (_, i) => { const a = i * 2.4, y = -0.5 + i / 11; return paint(new T.IcosahedronGeometry(0.055, 0).translate(Math.cos(a) * 0.39 * Math.sqrt(1 - y * y), 0.66 + y * 0.35, Math.sin(a) * 0.39 * Math.sqrt(1 - y * y)), '#ff8a1c'); })]).geometry;
    scene.add(scatter(tree, 96, 3, (r, i) => { const row = Math.floor(i / 16), x = (i % 16 - 7.5) * 2.5 + (row % 2) * 1.2, z = -3.6 - row * 2.6; return [x + r() * 0.3, land(x, z), z, 1.9 + r() * 0.5]; }));
    // the board
    const W = BINS * SP + 0.3, wood = '#c98a55', dark = '#8d5a3c', parts = [paint(box(W, TOP + 0.6, 0.1, 0, (TOP + 0.6) / 2, -0.24), '#ffe9c4', 0.03), paint(box(0.22, TOP + 1.1, 0.6, -W / 2 - 0.1, (TOP + 1.1) / 2, 0), wood), paint(box(0.22, TOP + 1.1, 0.6, W / 2 + 0.1, (TOP + 1.1) / 2, 0), wood), paint(box(W + 0.9, 0.24, 0.75, 0, 0.02, 0), dark), paint(box(W * 0.44, 0.2, 0.6, -W * 0.28, TOP + 0.95, 0), wood), paint(box(W * 0.44, 0.2, 0.6, W * 0.28, TOP + 0.95, 0), wood), paint(box(0.1, 0.8, 0.6, -0.3, TOP + 1.2, 0), dark), paint(box(0.1, 0.8, 0.6, 0.3, TOP + 1.2, 0), dark)];
    for (const s of [-1, 1]) parts.push(paint(box(0.2, 3.6, 0.2, 0, 0, 0).rotateX(0.42).translate(s * (W / 2 - 0.1), 1.6, -1.05), dark)); for (let k = -1; k < BINS; k++) parts.push(paint(box(0.05, TALL + 0.1, 0.42, bx(k) + SP / 2, TALL / 2 + 0.1, 0), wood));
    const board = solid(parts); board.position.y = 0.05; scene.add(board);
    const pegs = crowd(paint(new T.CylinderGeometry(0.055, 0.055, 0.36, 8).rotateX(Math.PI / 2), '#4f6f8f'), ROWS * (ROWS + 1) / 2); let n = 0; for (let r = 0; r < ROWS; r++) for (let j = 0; j <= r; j++) setAt(pegs, n++, (j - r / 2) * SP, ry(r), -0.02); scene.add(pegs);
    const fruit = paint(new T.IcosahedronGeometry(ORANGE, 1), '#ff8a1c', 0.06), heap = crowd(fruit, BINS * PER), air = crowd(fruit, 500), r = rng(8); air.count = 0; air.castShadow = false; scene.add(heap, air);
    for (let k = 0; k < BINS; k++) for (let i = 0; i < PER; i++) setAt(heap, k * PER + i, 0, -9, 0);
    const marks = Array.from({ length: BINS }, (_, k) => { const m = solid([paint(box(SP * 0.94, 0.05, 0.12), '#ffffff')]); m.position.set(bx(k), 0, 0.26); m.material.emissive.set('#ffffff'); m.material.emissiveIntensity = 0.3; scene.add(m); return m; });
    const a = person('#2f66b3', '#ffe04a'); a.scale.setScalar(1.7); a.position.set(-5.1, 0, 1.1); a.rotation.y = 0.8; scene.add(a);
    const crate = solid([paint(box(1.1, 0.55, 0.8, 0, 0.28, 0), wood, 0.1), ...Array.from({ length: 14 }, (_, i) => paint(new T.IcosahedronGeometry(0.13, 1).translate((i % 5 - 2) * 0.2, 0.58 + (i % 3) * 0.03, (Math.floor(i / 5) - 1) * 0.22), '#ff8a1c'))]); crate.position.set(5.2, 0, 0.8); crate.rotation.y = -0.4; scene.add(crate);
    [[-10, 9, -22, 2], [9, 10.5, -26, 2.4]].forEach(([x, y, z, s], i) => { const m = cloud(i + 60); m.position.set(x, y, z); m.scale.setScalar(s); scene.add(m); });

    let p = 0.5, pmf = [], counts = Array(BINS).fill(0), total = 0, queue = 0, flying = [], last = -1, top = 1; const drawn = Array(BINS).fill(0), text = readout(dock), peak = tag('<b>Where they should pile up</b>', V(0, 0, 0.3));
    const roll = rng(Date.now() % 1e6);
    function layout() {
      const f = counts.map(c => total ? c / total : 0); top = Math.max(...pmf, total > 30 ? Math.max(...f) : 0); let best = 0;
      for (let k = 0; k < BINS; k++) { marks[k].position.y = 0.2 + pmf[k] / top * (TALL - 0.35); if (pmf[k] > pmf[best]) best = k; const want = Math.min(PER, counts[k] && Math.max(1, Math.round((total > 30 ? f[k] / top : counts[k] / 60) * PER)));
        for (let i = Math.min(want, drawn[k]); i < Math.max(want, drawn[k]); i++) i < want ? setAt(heap, k * PER + i, bx(k) + (i % 3 - 1) * 0.165 + (Math.floor(i / 3) % 2 ? 0.02 : -0.02), 0.27 + Math.floor(i / 3) * (TALL - 0.35) / DEEP, (i % 2) * 0.09 - 0.03) : setAt(heap, k * PER + i, 0, -9, 0); drawn[k] = want; }
      peak.at.set(bx(best), marks[best].position.y + 0.42, 0.4); peak.hidden = total > 0;
    }
    function say() {
      if (!total) { text.innerHTML = '<b>Try to call where the next one lands.</b> You can’t. But the white marks show where a thousand of them will.'; return; }
      let off = 0; for (let k = 0; k < BINS; k++) off += Math.abs(counts[k] / total - pmf[k]) / 2;
      text.innerHTML = `<b>${num(total)} dropped, ${pct(off)} away from the expected shape.</b> The last one landed in bin ${last}, where only ${pct(pmf[last])} should. ${total < 30 ? 'One result tells you almost nothing.' : off < 0.06 ? 'Every orange was unpredictable. The pile wasn’t.' : 'The mismatch shrinks as the count grows.'}`;
    }
    function fresh() { counts.fill(0); total = queue = 0; flying = []; last = -1; pmf = []; let c = 1; for (let k = 0; k <= ROWS; k++) { pmf.push(c * p ** k * (1 - p) ** (ROWS - k)); c = c * (ROWS - k) / (k + 1); } layout(); say(); }
    const make = () => { let k = 0; const pts = [[0, TOP + 1.3]]; for (let i = 0; i < ROWS; i++) { pts.push([(k - i / 2) * SP, ry(i) + 0.14]); if (roll() < p) k++; } pts.push([bx(k), ry(ROWS)]); return { pts, k, u: 0 }; }, land1 = k => { counts[k]++; total++; last = k; };
    row(dock, ...[1, 100, 1000].map(v => button(dock, `Drop ${num(v)}`, () => { if (reduce) { for (let i = 0; i < v; i++) land1(make().k); layout(); say(); } else queue += v; })));
    slider(dock, { id: 'prob-odds', label: 'Chance of bouncing right', min: 10, max: 90, step: 5, value: 50, show: v => v + '%', on: v => { p = v / 100; fresh(); } }); button(dock, 'Clear the board', fresh); dock.append(text); fresh();
    frame(11.6, 10.6, V(0, 4.0, 0), V(-0.12, 0.1, 1), [0.5, 0.12]);
    return { update(dt) {
      const bulk = queue > 20 || flying.length > 20, want = Math.min(queue, bulk ? Math.ceil(240 * dt) : flying.length ? 0 : 1); for (let i = 0; i < want && flying.length < 500; i++) { const b = make(); b.v = bulk ? 22 : 7; flying.push(b); queue--; }
      let hit = false; flying = flying.filter(b => { b.u += b.v * dt; if (b.u < ROWS + 2) return true; land1(b.k); hit = true; return false; });
      flying.forEach((b, i) => { const s = Math.floor(b.u), f = b.u - s, q = b.pts[s], e = b.pts[s + 1] ?? [bx(b.k), 0.3 + drawn[b.k] / PER * (TALL - 0.35)]; setAt(air, i, q[0] + (e[0] - q[0]) * f, q[1] + (e[1] - q[1]) * f + (s && s <= ROWS ? Math.sin(Math.PI * f) * 0.12 : 0), 0.06, 1.15, b.u); }); air.count = flying.length;
      if (hit) { layout(); say(); }
    } };
  },
};
