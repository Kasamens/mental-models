// Day 1, first light. A sealed battery pack in a quarry: break it into its ores, then rebuild it as a cart.
import { T, V, rng, noise, fbm, clamp, smooth, damp, paint, solid, crowd, setAt, terrain, scatter, pineTree, rockGeo, ridge, box, rod, choices, readout, toon, lerp } from './engine.js';

// illustrative cost per kWh; n cubes, roughly by mass
const PARTS = [['Nickel', '#7fd6c2', 22, 14], ['Cobalt', '#3f6fe8', 14, 6], ['Lithium', '#fff3fb', 12, 6], ['Graphite', '#4b4660', 8, 8], ['Aluminium', '#c9dcea', 6, 8], ['Steel', '#7d8fbd', 4, 6], ['Other', '#ff9560', 14, 6]];
const S = 0.6, GAP = 1.95, floor = (x, z) => 1.7 * smooth(-3.2, -4.4, z + 0.5 * noise(x * 0.4, 2)) + 1.5 * smooth(-6.2, -7.2, z + 0.7 * noise(x * 0.3, 5)) + 1.3 * smooth(-9.6, -10.8, z + noise(x * 0.25, 9)) + 0.05 * fbm(x, z);
export default {
  look: { top: '#6c86c9', mid: '#f3b6c0', low: '#ffe3c4', disc: '#fff4dc', discAt: [0.5, 0.2, -1], hemi: ['#ffdfe4', '#8f7fae', 1.9], sun: '#ffd0a6', sunPower: 2.9, sunAt: [0.8, 0.62, 0.4], shadow: 11, fogNear: 22, fogFar: 90 },
  build({ scene, dock, frame, tag }) {
    scene.add(terrain({ w: 70, d: 44, z: -8, nx: 170, nz: 110, height: floor, shade: (x, y, z, steep, c) => { c.set(steep > 0.3 ? (noise(0, y * 3) > 0 ? '#b98fb4' : '#a47fa8') : y > 0.6 ? '#d9b2b8' : '#e6c3c0'); if (y > 4.1 && steep < 0.3) c.set('#8fb59a'); } }));
    scene.add(ridge(-90, 2, 22, '#d9a3ba', 3, 300, 0.04));
    scene.add(scatter(pineTree('#4f8f86', '#66a896', '#7a5560'), 60, 5, r => { const x = (r() - 0.5) * 50, z = -12 - r() * 9; return [x, floor(x, z), z, 1.3 + r()]; }));
    scene.add(scatter(rockGeo('#d3a0b2', 2), 40, 8, r => { const x = (r() - 0.5) * 34, z = r() < 0.5 ? -2.6 - r() : 4 + r() * 4; return [x, 0, z, 0.12 + r() * 0.3]; }));
    // a derrick on the first ledge
    const rig = solid([paint(rod(0.07, 0.1, 3.6, 6, 0, 1.8, 0), '#7a4d5c'), paint(new T.CylinderGeometry(0.05, 0.06, 3.6, 6).rotateZ(1.05).translate(1.4, 2.7, 0), '#7a4d5c'), paint(rod(0.015, 0.015, 1.7, 4, 2.9, 2.7, 0), '#4b3550'), paint(box(0.5, 0.36, 0.4, 2.9, 1.7, 0), '#ff9560')]); rig.position.set(4.6, 1.7, -5.2); rig.rotation.y = 0.4; scene.add(rig);
    PARTS.forEach((p, i) => { const s = solid([paint(rod(0.86, 0.92, 0.12, 9), '#f4dcd4', 0.06)]); s.position.set((i - 3) * GAP, 0.06, 0); scene.add(s); });

    const cubes = PARTS.flatMap((p, k) => Array.from({ length: p[3] }, (_, j) => ({ k, j }))), r = rng(7), order = cubes.map((_, i) => i).sort(() => r() - 0.5), N = cubes.length;
    const mesh = crowd(paint(box(0.56, 0.56, 0.56), '#ffffff', 0.05), N), dark = new T.Color('#4a4478'), c = new T.Color(); scene.add(mesh);
    cubes.forEach((q, i) => { const g = order.indexOf(i);
      q.spots = [V(((g % 6) - 2.5) * S, 0.42 + Math.floor(g / 18) * S, ((Math.floor(g / 6) % 3) - 1) * S), V((q.k - 3) * GAP + ((q.j % 2) - 0.5) * S, 0.42 + Math.floor(q.j / 4) * S, (((q.j >> 1) % 2) - 0.5) * S), V(((i % 9) - 4) * S, 0.86, (Math.floor(i / 9) - 2.5) * S)];
      q.at = q.spots[0].clone(); q.wait = 0; q.tint = 0; q.own = new T.Color(PARTS[q.k][1]); mesh.setColorAt(i, dark); });
    const lid = solid([paint(box(3.75, 0.14, 1.95), '#332d5c'), paint(rod(0.16, 0.16, 0.26, 10, -1.2, 0.18, 0), '#ff9560'), paint(rod(0.16, 0.16, 0.26, 10, 1.2, 0.18, 0), '#c9dcea')]); lid.position.y = 1.98; scene.add(lid);
    const cart = solid([paint(box(5.7, 0.14, 3.8, 0, 0.48, 0), '#5a4d86'), ...[[-1.9, 1.95], [1.9, 1.95], [-1.9, -1.95], [1.9, -1.95]].flatMap(([x, z]) => [paint(new T.CylinderGeometry(0.5, 0.5, 0.26, 14).rotateX(Math.PI / 2).translate(x, 0.5, z), '#37305e'), paint(new T.CylinderGeometry(0.2, 0.2, 0.3, 8).rotateX(Math.PI / 2).translate(x, 0.5, z), '#ffe3c4')]),
      ...[[-2.6, 1.6], [2.6, 1.6], [-2.6, -1.6], [2.6, -1.6]].map(([x, z]) => paint(rod(0.05, 0.05, 1.7, 6, x, 1.35, z), '#ff9560')), paint(box(5.9, 0.12, 3.8, 0, 2.25, 0), '#fff1e4'), paint(box(0.1, 0.5, 3.2, 2.7, 1.4, 0), '#ff9560')]); cart.scale.setScalar(0.001); scene.add(cart);

    const whole = tag('<b>$600</b>quoted, per kWh', V(0, 3, 0), 'big'), built = tag('<b>about $150</b>$80 of parts, $70 of making', V(0, 3.15, 0), 'big');
    const piles = PARTS.map((p, i) => tag(`<b>$${p[2]}</b><span>${p[0]}</span>`, i % 2 ? V((i - 3) * GAP, -0.1, 1.5) : V((i - 3) * GAP, 0.7 + Math.ceil(p[3] / 4) * S, 0)));
    let state = 0;
    const SAY = ['<b>It has always cost about $600.</b> So, by analogy, it always will. Break the pack open to see what you are paying for.', '<b>The raw materials come to $80.</b> The other $520 isn’t physics. It is how packs happen to be made today.', '<b>Same parts, new design: about $150.</b> That is a floor you reasoned up to, not a price someone quoted you.'];
    const go = s => { state = s; cubes.forEach((q, i) => { q.wait = s === 1 ? i * 0.012 : (N - i) * 0.008; }); whole.hidden = s !== 0; built.hidden = s !== 2; piles.forEach(p => { p.hidden = s !== 1; }); text.innerHTML = SAY[s] + ' <small>Illustrative prices per kWh.</small>'; };
    choices(dock, 'The battery pack', [[0, 'As quoted'], [1, 'Break into parts'], [2, 'Rebuild it']], 0, go); const text = readout(dock); go(0);
    frame(14.6, 8.6, V(0, 2.2, 0), V(0.06, 0.17, 1), [0.6, 0.2]);
    return { update(dt, t) {
      const k = damp(6, dt);
      cubes.forEach((q, i) => { q.wait -= dt; if (q.wait > 0) return; const to = q.spots[state], far = q.at.distanceTo(to); q.at.lerp(to, k); q.tint = lerp(q.tint, state ? 1 : 0, k); setAt(mesh, i, q.at.x, q.at.y + Math.min(0.7, far * 0.12), q.at.z, 1, far * 0.4); mesh.setColorAt(i, c.copy(dark).lerp(q.own, q.tint)); });
      mesh.instanceColor.needsUpdate = true;
      lid.position.y = lerp(lid.position.y, state ? 7.5 : 1.98, k * 0.8); lid.visible = lid.position.y < 6.5; cart.scale.setScalar(Math.max(0.001, lerp(cart.scale.x, state === 2 ? 1 : 0, k * 0.7))); cart.visible = cart.scale.x > 0.02;
    } };
  },
};
