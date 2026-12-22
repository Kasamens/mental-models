// Day 13, later afternoon. Seven gardeners, one field of weeds, and whatever you decide to pay them for.
import { T, V, rng, noise, fbm, clamp, smooth, damp, paint, solid, crowd, setAt, terrain, scatter, roundTree, person, cottage, ridge, box, rod, choices, button, readout, reduce, lerp } from './engine.js';

const FW = 11.5, FD = 6.4, HANDS = 7, WINDOW = 20, MODES = {
  weeds: ['Weeds pulled', 1.7, 0.45, 0.55, 'They grab the small, near ones and rush. About half grow back, while the thorn bushes spread.'],
  hours: ['Hours in the field', 0.8, 2.2, 1, 'They pick the furthest weed and take their time. The hours pile up and little gets cleared.'],
  harm: ['Harm removed', 1.7, 1, 1, 'They weigh harm against effort, so the thorn bushes go first. Fewer weeds pulled, far more good done.'],
};
const land = (x, z) => { const inside = Math.abs(x) < FW / 2 + 0.3 && Math.abs(z) < FD / 2 + 0.3; return inside ? 0.05 * Math.sin(z * 9) : 0.05 * fbm(x, z) + smooth(8, 22, Math.hypot(x * 0.7, z)) * (1 + 3 * fbm(x * 0.1, z * 0.1)); };
export default {
  look: { top: '#6fa6d6', mid: '#ffdca8', low: '#ffeec0', disc: '#fffbe0', discAt: [0.4, 0.26, -1], hemi: ['#fff3da', '#a98a4a', 1.9], sun: '#ffdf9c', sunPower: 2.9, sunAt: [0.75, 0.62, 0.35], shadow: 11, fogNear: 26, fogFar: 85 },
  build({ scene, dock, frame, tag }) {
    scene.add(terrain({ w: 72, d: 54, z: -10, nx: 200, nz: 230, height: land, shade: (x, y, z, s, c) => { if (Math.abs(x) < FW / 2 + 0.2 && Math.abs(z) < FD / 2 + 0.2) c.set(Math.sin(z * 9) > 0 ? '#b07a4c' : '#96643e'); else c.set('#c9c364').lerp(new T.Color('#e3cf78'), clamp(0.5 + fbm(x * 0.35, z * 0.35) * 1.4)); } })); scene.add(ridge(-80, 0, 14, '#e6b98a', 5, 290, 0.045), ridge(-60, -1, 8, '#cfa070', 11, 250, 0.07));
    scene.add(scatter(roundTree('#7f9a48', '#a8b850', '#7a5540'), 80, 7, r => { const x = (r() - 0.5) * 44, z = -5.5 - r() * 18; return Math.abs(x + 5) < 2.4 && z > -9 ? null : [x, land(x, z) - 0.05, z, 1.7 + r() * 1.3]; }));
    const barn = cottage('#c94a38', '#fff3da', 2.6, 1.7, 1.8); barn.position.set(-5, 0, -7); scene.add(barn); const rails = []; for (let i = 0; i <= 12; i++) rails.push(paint(box(0.09, 0.6, 0.09, -6.6 + i * 1.1, 0.3, -4.1), '#fff3da')); rails.push(paint(box(13.3, 0.07, 0.05, 0, 0.45, -4.1), '#fff3da'), paint(box(13.3, 0.07, 0.05, 0, 0.24, -4.1), '#fff3da')); scene.add(solid(rails));
    const crop = solid([0, 1, 2, 3].map(i => paint(new T.ConeGeometry(0.05, 0.22, 4).translate(0, 0.11, 0).rotateZ(0.6).rotateY(i * 1.57), '#8fc255'))).geometry; scene.add(scatter(crop, 300, 3, (r, i) => { const z = -FD / 2 + 0.35 + (i % 9) * 0.7, x = -FW / 2 + 0.3 + Math.floor(i / 9) * 0.335; return [x, 0.04, z, 0.9 + r() * 0.4]; }));
    // small pale sprouts to big red thorns
    const spikes = (n, h, lean, c, w = 0.07) => Array.from({ length: n }, (_, i) => paint(new T.ConeGeometry(w, h, 4).translate(0, h / 2, 0).rotateZ(lean * (0.7 + (i % 3) * 0.3)).rotateY(i * 2.399), c, 0.1));
    const KIND = [0, [...spikes(5, 0.34, 0.6, '#e8d84a')], [...spikes(8, 0.48, 0.7, '#f0a93a')], [...spikes(12, 0.72, 0.8, '#e8703a', 0.09), paint(new T.IcosahedronGeometry(0.16, 0).translate(0, 0.2, 0), '#b84a30')], [...spikes(20, 1.05, 0.85, '#d1283a', 0.11), ...spikes(7, 1.25, 0.25, '#a81f3c', 0.12), paint(new T.IcosahedronGeometry(0.28, 0).translate(0, 0.3, 0), '#7f1838')]].map(k => k ? solid(k).geometry : 0), meshes = KIND.map(k => k ? crowd(k, 40) : null); meshes.slice(1).forEach(m => scene.add(m));
    const r = rng(13), hands = Array.from({ length: HANDS }, (_, i) => { const m = person(['#2f7fb8', '#3f9a8a', '#7f68b8'][i % 3], '#fff0b8'); m.scale.setScalar(1.25); m.position.set((i / 6 - 0.5) * 9, 0.03, FD / 2 - 0.2); scene.add(m); return { m, job: null, busy: false, a: r() * 6 }; });

    let mode = 'weeds', weeds = [], run = !reduce, since = 0, grow = 0, tick = 0, log = [], cur = { paid: 0, real: 0, n: 0 }; const worst = tag('<b>Nobody is paid for this one</b>', V(0, 0, 0), 'pin miss'), text = readout(dock);
    const spawn = () => { const u = r(); weeds.push({ s: u < 0.5 ? 1 : u < 0.75 ? 2 : u < 0.9 ? 3 : 4, x: (r() - 0.5) * (FW - 0.9), z: (r() - 0.5) * (FD - 0.9), age: r() * 8, k: 0, by: null, done: 0, a: r() * 6 }); }; for (let i = 0; i < 22; i++) { spawn(); weeds[i].k = 1; }
    function pick(h) { const [, v, w] = MODES[mode]; let best = null, top = -1e9; for (const q of weeds) { if (q.by) continue; const d = Math.hypot(q.x - h.m.position.x, q.z - h.m.position.z), e = d / v + w * q.s, s = mode === 'weeds' ? 1 / e : mode === 'hours' ? d + q.s : q.s * q.s / e; if (s > top) { top = s; best = q; } } if (best) { best.by = h; h.job = best; } }
    function sim(dt) {
      const [, v, w, luck] = MODES[mode]; since += dt; grow += dt; tick += dt;
      if (grow > 0.55) { grow = 0; if (weeds.length >= 28) { const i = weeds.findIndex(q => q.s < 3 && !q.by); if (i >= 0) weeds.splice(i, 1); } if (weeds.length < 28) spawn(); }
      for (const q of weeds) { q.k = Math.min(1, q.k + dt * 2); if (!q.by) { q.age += dt; if (q.s === 3 && q.age > 15) { q.s = 4; q.age = 0; q.k = 0.7; } } }
      for (const h of hands) { if (!h.job) pick(h); if (mode === 'hours') cur.paid += dt; const q = h.job; if (!q) continue; const p = h.m.position, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), reach = 0.34 + q.s * 0.1; h.busy = d <= reach + 0.01; if (!h.busy) { const m = Math.min(v * dt, d - reach); p.x += dx / d * m; p.z += dz / d * m; h.m.rotation.y = Math.atan2(dx, dz); } else { q.done += dt / (w * q.s); if (q.done >= 1) { cur.n++; if (mode === 'weeds') cur.paid++; if (mode === 'harm') cur.paid += q.s * q.s; if (r() < luck) { cur.real += q.s * q.s; weeds.splice(weeds.indexOf(q), 1); } else { q.by = null; q.done = 0; q.k = 0.35; } h.job = null; } } }
      if (tick >= 1) { tick = 0; log.push(cur); if (log.length > WINDOW) log.shift(); cur = { paid: 0, real: 0, n: 0 }; }
    }
    function say() { const sum = k => Math.round(log.reduce((a, b) => a + b[k], cur[k])), big = weeds.filter(q => q.s > 2).length, sec = Math.min(WINDOW, Math.round(since)), what = mode === 'weeds' ? `${sum('n')} weeds pulled` : mode === 'hours' ? `${sum('paid')} hours logged` : `${sum('paid')} harm points paid`; text.innerHTML = `<b>${what}. ${sum('real')} points of harm removed. ${big} big ones left.</b> ${MODES[mode][4]} <small>Last ${sec} seconds. An illustrative simulation.</small>`; }
    const start = m => { mode = m; hands.forEach(h => { if (h.job) { h.job.by = null; h.job.done = 0; } h.job = null; }); log = []; cur = { paid: 0, real: 0, n: 0 }; since = tick = 0; if (reduce) for (let i = 0; i < 400; i++) sim(0.05); say(); };
    choices(dock, 'Pay the gardeners for', Object.entries(MODES).map(([k, v]) => [k, v[0]]), mode, start); const b = button(dock, run ? 'Pause' : 'Play', () => { run = !run; b.textContent = run ? 'Pause' : 'Play'; }); dock.append(text); start(mode); let said = 0;
    frame(14.2, 9.2, V(0, 0.95, -0.2), V(0, 0.62, 1), [0.55, 0.22]);
    return { update(dt, t) {
      if (run) for (let left = Math.min(dt, 2); left > 0; left -= 0.05) sim(Math.min(0.05, left)); said += dt; if (run && said > 0.4) { said = 0; say(); }
      const n = [0, 0, 0, 0, 0]; for (const q of weeds) setAt(meshes[q.s], n[q.s]++, q.x + (q.by?.busy ? Math.sin(t * 22) * 0.03 : 0), 0.02, q.z, Math.max(0.01, q.k), q.a); meshes.forEach((m, i) => { if (m) m.count = n[i]; });
      hands.forEach(h => { h.m.position.y = 0.03 + (h.busy ? 0 : Math.abs(Math.sin(t * 8 + h.a)) * 0.07); h.m.rotation.x = h.busy ? 0.3 + 0.15 * Math.sin(t * 9 + h.a) : 0; });
      const w = weeds.find(q => q.s === 4 && !q.by); worst.hidden = !w || mode === 'harm'; if (w) worst.at.set(w.x, 1.35, w.z);
    } };
  },
};
