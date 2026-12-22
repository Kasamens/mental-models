// Day 9, just after noon. A wet lawn, and three stories about it, each a cairn with one stone per assumption.
import { T, V, rng, noise, fbm, clamp, smooth, damp, paint, solid, setAt, terrain, scatter, roundTree, rockGeo, ridge, cloud, cottage, car, box, rod, slider, button, row, toggle, readout, toon, lerp } from './engine.js';

const X = [-3.9, 0, 3.9], H = 0.56, BASE = 0.32, NAMES = ['It rained', 'The sprinkler', 'A prank'], TINT = ['#6fa8d8', '#7fc6a6', '#b79ad8'], pct = v => v < 0.01 ? (v * 100).toFixed(1) + '%' : Math.round(v * 100) + '%';
const ROAD = -5.1, land = (x, z) => { const far = smooth(9, 24, Math.hypot(x * 0.6, z + 3)); return far * (1.3 + 3 * fbm(x * 0.09, z * 0.09)) * (Math.abs(z - ROAD) < 1.2 ? 0 : 1) + 0.03 * fbm(x * 2, z * 2); };
export default {
  look: { top: '#2f95d6', mid: '#9fd8ec', low: '#fbf4cf', disc: '#ffffff', discAt: [-0.4, 0.8, -1], hemi: ['#ecf8ff', '#7fa870', 1.9], sun: '#fff2c8', sunPower: 2.9, sunAt: [-0.5, 0.95, 0.5], shadow: 11, fogNear: 28, fogFar: 95 },
  build({ scene, dock, frame, tag }) {
    let dry = false, wetCar = false, p = 0.8; const wet = new T.Color('#8d97a6'), pale = new T.Color('#d8d2c4');
    scene.add(terrain({ w: 80, d: 56, z: -12, nx: 160, nz: 112, height: land, shade: (x, y, z, s, c) => c.set('#5fb565').lerp(new T.Color('#9ad37a'), clamp(0.5 + fbm(x * 0.5, z * 0.5) * 1.4)) })); scene.add(ridge(-85, 0, 14, '#9cc9cf', 5, 300, 0.05));
    const street = new T.Mesh(box(80, 0.06, 2.1, 0, 0.03, ROAD), new T.MeshStandardMaterial({ color: wet, roughness: 0.4 })); street.receiveShadow = true; const curb = solid([paint(box(80, 0.12, 0.16, 0, 0.05, ROAD + 1.12), '#fff4e0')]); scene.add(street, curb);
    const ride = car('#e8604c'); ride.scale.setScalar(1.35); ride.position.set(4.4, 0.06, ROAD + 0.1); scene.add(ride);
    [['#fff1da', '#d9573f', -5.6], ['#ffffff', '#4f83b8', 0.4], ['#ffe1c4', '#c94f5e', 7.2]].forEach(([a, b, x], i) => { const h = cottage(a, b, 1.9, 1.2, 1.4); h.position.set(x, 0, -8 - (i % 2) * 0.5); scene.add(h); });
    scene.add(scatter(roundTree('#3f9a5a', '#6cbf66', '#7a5540'), 80, 6, r => { const x = (r() - 0.5) * 46, z = -7 - r() * 18; return [-5.6, 0.4, 7.2].some(h => Math.abs(h - x) < 1.9 && z > -10) ? null : [x, land(x, z) - 0.05, z, 1.8 + r() * 1.4]; }));
    const fence = []; for (let x = -12; x <= 12; x += 0.42) if (Math.abs(x - 1.8) > 0.8) fence.push(paint(box(0.24, 0.62, 0.05, x, 0.33, -3.4), '#ffffff')); fence.push(paint(box(13, 0.07, 0.04, -5.6, 0.4, -3.44), '#e8eef0'), paint(box(9.6, 0.07, 0.04, 7.4, 0.4, -3.44), '#e8eef0')); scene.add(solid(fence));
    const dew = scatter(new T.IcosahedronGeometry(0.03, 0), 900, 12, r => [(r() - 0.5) * 19, 0.06 + r() * 0.05, 6 - r() * 9, 0.7 + r()], new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#bfe9ff', emissiveIntensity: 0.7, roughness: 0.1 })); dew.castShadow = false; scene.add(dew);
    // a clue at the foot of each story: a rain cloud, a sprinkler, a hose
    const rain = cloud(9, '#c9d8e8'); rain.scale.setScalar(0.62); rain.position.set(X[0] - 1.45, 2.4, -0.7); scene.add(rain); const drops = scatter(new T.CylinderGeometry(0.012, 0.012, 0.16, 3), 40, 4, r => [r() - 0.5, r() * 2.1, (r() - 0.5) * 0.5, 1], new T.MeshStandardMaterial({ color: '#7fc4f0' })), dropAt = []; { const r = rng(4); for (let i = 0; i < 40; i++) dropAt.push([(r() - 0.5) * 1.5, r() * 2.1, (r() - 0.5) * 0.5]); } drops.castShadow = false; drops.position.set(X[0] - 1.45, 0, -0.7); scene.add(drops);
    const spr = solid([paint(rod(0.16, 0.2, 0.08, 8, 0, 0.05, 0), '#37506b'), paint(rod(0.03, 0.03, 0.42, 6, 0, 0.25, 0), '#37506b'), paint(box(0.4, 0.05, 0.06, 0, 0.47, 0), '#e8604c')]); spr.position.set(X[1] - 1.5, 0, 0.5); scene.add(spr);
    const hose = solid([0, 1, 2].map(i => paint(new T.TorusGeometry(0.34 - i * 0.05, 0.05, 6, 16).rotateX(Math.PI / 2).translate(0, 0.06 + i * 0.08, 0), '#5b8f3e'))); hose.position.set(X[2] - 1.5, 0, 0.5); scene.add(hose);
    X.forEach(x => { const s = solid([paint(rod(0.98, 1.08, BASE, 9, 0, BASE / 2, 0), '#f3ead8', 0.05)]); s.position.set(x, 0, 0); scene.add(s); });

    const roll = rng(Date.now() % 1e6), geos = [1, 2, 3, 4, 5, 6].map(i => rockGeo('#ffffff', i * 3, 0.42)); let piles = [], held = null, one = false; const text = readout(dock), heads = X.map(x => tag('', V(x, 0, 0), 'big'));
    function build() {
      piles.flat().forEach(s => { scene.remove(s.m); s.m.material.dispose(); s.t.hidden = true; s.t.el.style.display = 'none'; }); held = null; one = false;
      const a = [[['Rain overnight', p]], [['Timer was set', p], ['It switched on', p]], [['A motive', p], ['Came at night', p], ['Brought a hose', p], ['Left no trace', p]]];
      if (dry) a[0].push(['Missed the street', 0.03]); if (wetCar) { a[1].push(['Reached the car', 0.05]); a[2].push(['Hosed the car too', p]); }
      piles = a.map((list, i) => list.map(([name, q], j) => { const m = new T.Mesh(geos[(i * 2 + j) % 6], toon({ color: q < 0.2 ? '#ff9f43' : TINT[i] })), w = 0.98 - j * 0.075; m.scale.set(w, 0.64, w * 0.85); m.rotation.y = j * 1.9 + i; m.castShadow = m.receiveShadow = true; m.position.set(X[i] + (j % 2 ? 0.06 : -0.05), BASE + 0.27 + j * H + 1.4, 0); scene.add(m); return { m, q, x: m.position.x, y: BASE + 0.27 + j * H, ty: BASE + 0.27 + j * H, tx: m.position.x, tz: 0, home: m.material.color.clone(), t: tag(`<b>${name}</b>`, V(0, 0, 0), 'slim' + (q < 0.2 ? ' miss' : '')) }; })); say();
    }
    const odds = () => piles.map(l => l.reduce((a, s) => a * s.q, 1));
    function say() {
      const o = odds(), rank = held ?? o, best = rank.indexOf(Math.max(...rank)); heads.forEach((h, i) => { h.el.innerHTML = `<b>${held ? Math.round(held[i] * 1000) + ' of 1,000' : pct(o[i])}</b>${NAMES[i]}`; h.at.y = BASE + piles[i].length * H + 0.75; });
      text.innerHTML = (one ? `<b>${piles.filter(l => l.every(s => !s.fell)).length} of 3 still standing.</b> One test is luck. Try it a few times, or a thousand. ` : `<b>Best supported: ${NAMES[best].toLowerCase()}.</b> `) + (best === 0 ? 'The same odds for every ordinary stone, so the shortest cairn wins.' : 'The one-stone story now needs a near-impossible extra stone, so a longer story wins. Simplest has to mean simplest that fits.') + ' <small>Illustrative odds.</small>';
    }
    const reset = () => piles.flat().forEach(s => { s.fell = false; s.ty = s.y; s.tx = s.x; s.tz = 0; s.m.material.color.copy(s.home); });
    function test() { reset(); held = null; one = true; piles.forEach((l, i) => { let down = 0; l.forEach((s, j) => { if (roll() > s.q) { s.fell = true; s.ty = 0.27; s.tx = X[i] + (down % 2 ? -0.75 : 0.8); s.tz = 1.5 + 0.35 * down; s.m.material.color.set('#d8324a'); down++; } else s.ty = s.y - down * H; }); }); say(); }
    function many() { reset(); one = false; held = piles.map(l => { let n = 0; for (let i = 0; i < 1000; i++) n += l.every(s => roll() <= s.q); return n / 1000; }); say(); }
    row(dock, button(dock, 'Test the stories', test), button(dock, 'Test 1,000 times', many)); toggle(dock, 'occam-dry', 'New evidence: the street is dry', dry, v => { dry = v; build(); }); toggle(dock, 'occam-car', 'New evidence: the car roof is wet', wetCar, v => { wetCar = v; build(); });
    slider(dock, { id: 'occam-p', label: 'How likely is each ordinary stone?', min: 50, max: 98, step: 1, value: 80, show: v => v + '%', on: v => { p = v / 100; build(); } }); dock.append(text); build();
    frame(14, 8.4, V(0, 1.75, 0), V(0, 0.27, 1), [0.5, 0.18]);
    return { update(dt, t) {
      const k = damp(7, dt); piles.flat().forEach(s => { const q = s.m.position; q.x = lerp(q.x, s.tx, k); q.y = lerp(q.y, s.ty, k); q.z = lerp(q.z, s.tz, k); s.t.at.set(q.x, q.y, q.z + 0.95); });
      street.material.color.lerp(dry ? pale : wet, k); dropAt.forEach(([x, y, z], i) => setAt(drops, i, x, (y - t * 1.8 % 2.1 + 2.1) % 2.1 + 0.05, z)); spr.rotation.y = t * 1.6;
    } };
  },
};
