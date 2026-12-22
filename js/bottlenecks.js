// Day 18, blue hour. Four stalls making paper lanterns. The sky fills only as fast as the slowest one works.
import { T, V, rng, noise, fbm, clamp, smooth, damp, paint, solid, crowd, setAt, terrain, scatter, pineTree, person, ridge, stars, glow, box, rod, button, row, readout, lerp } from './engine.js';

const NAMES = ['Cut', 'Glue', 'Paint', 'Light'], BASE = [1.2, 1.0, 0.5, 0.9], X = [-4.95, -1.75, 1.45, 4.65], CAP = 60, S = 0.3, WARM = ['#ff9a3c', '#ff6a4a', '#ffc24a', '#ff7f8a'];
const land = (x, z) => 0.03 * fbm(x, z) + smooth(7, 24, Math.hypot(x * 0.6, z)) * (0.6 + 4 * Math.max(0, 0.25 + fbm(x * 0.09, z * 0.09)));
export default {
  look: { top: '#0f1748', mid: '#35459c', low: '#c98aa8', disc: '#c98aa8', discAt: [0, -1, 0], halo: 0, hemi: ['#8a9aff', '#4a3568', 1.5], sun: '#9fb2ff', sunPower: 1.2, sunAt: [-0.4, 0.8, 0.5], shadow: 11, fogNear: 22, fogFar: 75, fog: '#6a5f9c' },
  build({ scene, dock, frame, tag }) {
    scene.add(stars(700, 5, 1.4, 0.12)); scene.add(terrain({ w: 80, d: 56, z: -13, nx: 130, nz: 96, height: land, shade: (x, y, z, s, c) => { const paved = Math.abs(z) < 3.4 && Math.abs(x) < 11; c.set(paved ? ((Math.floor(x / 0.9) + Math.floor(z / 0.9)) % 2 ? '#5f5c92' : '#585488') : '#3d4a7c').lerp(new T.Color('#55629a'), paved ? 0.1 : clamp(0.5 + fbm(x * 0.3, z * 0.3))); } }));
    scene.add(ridge(-120, 0, 19, '#5a5aa6', 3, 360, 0.035), ridge(-80, -1, 10, '#3c4289', 8, 300, 0.055), scatter(pineTree('#26386a', '#3d5288', '#2a2450'), 110, 5, r => { const x = (r() - 0.5) * 50, z = -5.5 - r() * 22; return [x, land(x, z) - 0.05, z, 1.5 + r() * 1.4]; }));
    const houses = [], r = rng(4), panes = []; for (let i = 0; i < 9; i++) { const x = -9.6 + i * 2.4, z = -5 - (i % 3) * 0.5, h = 1.3 + r() * 0.7; houses.push(paint(box(1.7, h, 1.3, x, h / 2, z), ['#6a6aa8', '#7a6aa0', '#5f70ac'][i % 3]), paint(new T.CylinderGeometry(0.001, 1.25, 0.9, 4).rotateY(Math.PI / 4).translate(x, h + 0.45, z), '#34366f')); for (const q of [-0.45, 0, 0.45]) if (r() > 0.25) panes.push(paint(box(0.26, 0.34, 0.03, x + q, h - 0.5, z + 0.66), '#ffd27a')); } scene.add(solid(houses)); const lit = solid(panes); lit.material.emissive.set('#ffb84a'); lit.material.emissiveIntensity = 0.9; lit.castShadow = false; scene.add(lit);
    // stalls: a counter, a striped awning, someone working, a lamp
    const awn = X.map((x, i) => {
      const p = [paint(box(1.5, 0.62, 0.8, 0, 0.31, 0), '#a8683f', 0.08), paint(box(1.64, 0.08, 0.94, 0, 0.66, 0), '#e0a066')]; for (const a of [-0.76, 0.76]) for (const b of [-0.95, 0.42]) p.push(paint(rod(0.035, 0.035, 2, 5, a, 1, b), '#7a4a44')); const g = solid(p); g.position.x = x; scene.add(g);
      const s = []; for (let k = 0; k < 7; k++) s.push(paint(box(0.25, 0.05, 1.62, (k - 3) * 0.25, 0, 0).rotateX(0.26).translate(0, 2.02, -0.24), k % 2 ? '#fff0dc' : '#ffffff', 0.02), paint(box(0.25, 0.2, 0.04, (k - 3) * 0.25, 1.75, 0.55), k % 2 ? '#fff0dc' : '#ffffff', 0.02)); const roof = solid(s.filter((_, k) => Math.floor(k / 2) % 2)), hue = solid(s.filter((_, k) => !(Math.floor(k / 2) % 2))); roof.position.x = hue.position.x = x; scene.add(roof, hue);
      const w = person(['#4a86d8', '#3f9a8a', '#a86ac0', '#d8784a'][i], '#ffe0a0'); w.scale.setScalar(1.35); w.position.set(x, 0, -0.75); scene.add(w); const l = new T.PointLight('#ffa850', 7, 5.5, 1.6); l.position.set(x, 1.5, 0.35); scene.add(l); const h = glow('#ffa94a', 1.5, 0.75); h.position.set(x + 0.55, 1.55, 0.4); scene.add(h); return { hue, w };
    });
    const pads = solid(X.slice(1).map(x => paint(box(1.12, 0.05, 1.12, x - 1.6, 0.03, 0.15), '#c9a0b8'))); scene.add(pads);
    // one mesh for each state of a lantern: paper, frame, painted, lit
    const skin = (c, e) => solid([paint(rod(0.13, 0.1, 0.24, 8), c, 0.04), paint(rod(0.135, 0.135, 0.03, 8, 0, 0.13, 0), '#7a4a44'), paint(rod(0.105, 0.105, 0.03, 8, 0, -0.13, 0), '#7a4a44')]).geometry, shape = [paint(box(0.27, 0.05, 0.27), '#fff6e4'), skin('#f3ead8'), skin('#ff7a4a'), rod(0.13, 0.1, 0.27, 8)], sets = shape.slice(0, 3).map(g => crowd(g, CAP + 4)); scene.add(...sets);
    const FLY = 90, sky = crowd(shape[3], FLY, new T.MeshBasicMaterial({ toneMapped: false, fog: false })); sky.castShadow = false; scene.add(sky); const col = new T.Color(); for (let i = 0; i < FLY; i++) { setAt(sky, i, 0, -9, 0, 0); sky.setColorAt(i, col.set(WARM[i % 4])); } const halos = Array.from({ length: 26 }, () => { const h = glow('#ff9a3c', 1.1, 0.7); scene.add(h); return h; });

    let rates, line, busy, timers, count, done, T0, note = '', flying = [], fly = 0; const heads = X.map(x => tag('', V(x, 2.75, 0))), waits = X.map(x => tag('', V(0, 0, 0), 'slim')), out = tag('', V(X[3] + 0.3, 4.6, 0), 'big'), text = readout(dock);
    const slow = () => rates.indexOf(Math.min(...rates)), spot = (i, k) => [X[i] - 1.6 + (k % 3 - 1) * (S + 0.03), 0.2 + Math.floor(k / 9) * (S - 0.02), 0.15 + (Math.floor(k / 3) % 3 - 1) * (S + 0.03)];
    function lift(age = 0) { flying.push({ x: X[3], z: 0.1, age, a: fly * 2.4, i: fly++ % FLY }); if (flying.length > FLY) flying.shift(); }
    function step(h) {
      T0 += h; for (let i = 3; i >= 0; i--) { if (busy[i] && (timers[i] -= h) <= 0) { const o = busy[i]; busy[i] = null; if (i === 3) { count--; done.push(T0); lift(); } else { o.s = i; line[i + 1].push(o); } }
        if (!busy[i]) { const o = i ? line[i].shift() : count < CAP ? (count++, { p: [X[0] - 1.2, 0.8, 0], s: 0 }) : null; if (o) { busy[i] = o; timers[i] = 1 / rates[i]; } } } while (done.length && done[0] < T0 - 20) done.shift(); flying.forEach(f => { f.age += h; }); }
    const place = k => { line.forEach((q, i) => q.forEach((o, j) => { const a = spot(i, j); for (let n = 0; n < 3; n++) o.p[n] = lerp(o.p[n], a[n], k); })); busy.forEach((o, i) => { if (o) [X[i], 0.86, 0.12].forEach((v, n) => { o.p[n] = lerp(o.p[n], v, k); }); }); };
    function say() {
      const b = slow(), span = Math.min(20, T0), got = span > 2 ? done.length / span : 0; rates.forEach((v, i) => { heads[i].el.innerHTML = `<b>${NAMES[i]}</b><span>${v.toFixed(1)} a second</span>`; heads[i].el.classList.toggle('miss', i === b); awn[i].hue.material.color.set(i === b ? '#f0304a' : '#4f8fe0'); waits[i].hidden = !line[i].length || i === 0; waits[i].el.innerHTML = `<b>${line[i].length}</b> waiting`; });
      out.el.innerHTML = `<b>${got.toFixed(2)}</b>a second reach the sky`; text.innerHTML = `${note || `<b>${NAMES[b]} is the slowest step, so it sets the pace.</b> `}${got.toFixed(2)} lanterns a second get finished, and ${NAMES[b]} manages ${rates[b].toFixed(1)}. <small>Last ${Math.round(span)} seconds. Illustrative rates.</small>`;
    }
    function faster(i) { const was = slow(), old = rates[i]; rates[i] = Math.round((old + 0.3) * 10) / 10; const is = slow(); note = i !== was ? `<b>${NAMES[i]} got faster. The sky didn’t notice.</b> It wasn’t the bottleneck, so the work still waits for ${NAMES[was]}. ` : is !== i ? `<b>${NAMES[i]} was the bottleneck. Now it’s ${NAMES[is]}.</b> Output rises, and the limit moves. ` : `<b>${NAMES[i]} is the bottleneck, so this one counts.</b> Output rises to match. `; say(); }
    function reset() { rates = BASE.slice(); line = NAMES.map(() => []); busy = NAMES.map(() => null); timers = [0, 0, 0, 0]; count = 0; done = []; T0 = 0; note = ''; flying = []; for (let i = 0; i < 800; i++) step(0.05); place(1); say(); }
    row(dock, button(dock, 'Speed up Cut', () => faster(0)), button(dock, 'Speed up Glue', () => faster(1))); row(dock, button(dock, 'Speed up Paint', () => faster(2)), button(dock, 'Speed up Light', () => faster(3))); button(dock, 'Reset the line', reset); dock.append(text); reset(); let tick = 0;
    frame(13.6, 9.4, V(-0.4, 3.1, 0), V(0, 0.16, 1), [0.5, 0.14]);
    return { update(dt, t) {
      for (let left = Math.min(dt, 2); left > 0; left -= 0.05) step(Math.min(left, 0.05)); place(damp(9, dt)); tick += dt; if (tick > 0.3) { tick = 0; say(); }
      const n = [0, 0, 0]; const put = o => setAt(sets[o.s], n[o.s]++, o.p[0], o.p[1], o.p[2], 1.05); line.forEach(q => q.forEach(put)); busy.forEach(o => o && put(o)); sets.forEach((s, i) => { s.count = n[i]; });
      for (let i = 0; i < FLY; i++) setAt(sky, i, 0, -9, 0, 0); let h = halos.length - 1; [...flying].reverse().forEach(f => { const a = f.age, y = 1 + a * 0.36 + Math.min(1, a) * 0.3, x = f.x - a * 0.2 + Math.sin(f.a) * smooth(1, 9, a) * 2.6 + Math.sin(t * 0.5 + f.a) * 0.08, z = f.z - a * 0.32; setAt(sky, f.i, x, y, z, 1.25); if (h >= 0) { halos[h].visible = true; halos[h--].position.set(x, y, z + 0.05); } }); while (h >= 0) halos[h--].visible = false;
      X.forEach((x, i) => { waits[i].at.set(x - 1.6, 0.55 + Math.ceil(line[i].length / 9) * (S - 0.02), 0.6); awn[i].w.position.y = busy[i] ? Math.abs(Math.sin(t * rates[i] * 7)) * 0.05 : 0; });
    } };
  },
};
