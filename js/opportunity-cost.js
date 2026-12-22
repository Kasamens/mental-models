// Day 4, mid-morning. One fork, four roads; what each road was worth is stacked at its end in coins.
import { T, V, rng, noise, fbm, clamp, smooth, damp, paint, solid, crowd, setAt, terrain, scatter, roundTree, person, cloud, car, ridge, box, rod, choices, toggle, readout, toon, lerp } from './engine.js';

const OPTS = [['Leave it in savings', 'Savings', 250], ['Index fund', 'Index fund', 4000], ['Pay off the 20% card', 'Card paid off', 14900], ['Upgrade the car', 'New car', -3500]];
const FORK = V(0, 0, 4.2), ENDS = [-5.4, -1.9, 1.9, 5.4].map((x, i) => V(x, 0, i === 0 || i === 3 ? -0.9 : -2.6)), COIN = 125, THICK = 0.034;
const usd = v => (v < 0 ? '−$' : '$') + Math.abs(v).toLocaleString('en-US');
const bend = (i, u) => { const e = ENDS[i]; return V(lerp(FORK.x, e.x, smooth(0, 1, u) * 0.6 + u * 0.4), 0, lerp(FORK.z, e.z, u)); };
const PATHS = ENDS.map((_, i) => Array.from({ length: 25 }, (_, k) => bend(i, k / 24)));
const near = (x, z) => { let d = 9; for (const p of PATHS) for (const q of p) d = Math.min(d, Math.hypot(q.x - x, q.z - z)); return z > FORK.z ? Math.min(d, Math.abs(x - 0.25 * Math.sin(z)) + 0) : d; };
const land = (x, z) => { const far = smooth(6, 16, Math.hypot(x * 0.8, z + 1)); return far * (1.4 + 2.6 * fbm(x * 0.1, z * 0.1)) + 0.05 * fbm(x, z) - 0.7 * smooth(1.0, 0.75, Math.hypot(x - ENDS[3].x, z - ENDS[3].z)); };
export default {
  look: { top: '#2f93dc', mid: '#94d3f3', low: '#e6f6ee', disc: '#ffffff', discAt: [-0.6, 0.5, -1], hemi: ['#e6f6ff', '#79a860', 1.8], sun: '#fff3cf', sunPower: 3, sunAt: [-0.6, 0.85, 0.45], shadow: 11, fogNear: 28, fogFar: 95 },
  build({ scene, dock, frame, tag }) {
    scene.add(terrain({ w: 80, d: 60, z: -10, nx: 330, nz: 250, height: land, shade: (x, y, z, s, c) => { const d = Math.abs(x) < 9 && z > -5 ? near(x, z) : 9; c.set('#7dbd74').lerp(new T.Color('#b5d88a'), clamp(0.5 + fbm(x * 0.3, z * 0.3) * 1.4)); if (d < 0.36) c.set('#f2dba6'); if (Math.hypot(x - ENDS[3].x, z - ENDS[3].z) < 0.92) c.set('#8a5a44'); } }));
    scene.add(ridge(-85, 0, 16, '#8cc3cf', 6, 300, 0.045));
    const free = (x, z) => near(x, z) > 0.75 && ENDS.every(e => Math.hypot(e.x - x, e.z - z) > 1.7);
    scene.add(scatter(roundTree('#3d9b57', '#66bd62', '#7a5540'), 210, 4, r => { const x = (r() - 0.5) * 44, z = 6.5 - r() * 28; return free(x, z) && fbm(x * 0.25, z * 0.25) > -0.05 ? [x, land(x, z) - 0.05, z, 1 + r() * 0.9] : null; }));
    const bloom = [0, 1, 2].map(i => paint(new T.IcosahedronGeometry(0.06, 0).translate(i * 0.16, 0.16 + i * 0.03, (i % 2) * 0.12), ['#ffffff', '#ffd84d', '#ff8fa8'][i])); scene.add(scatter(bloom.length && solid(bloom).geometry, 260, 10, r => { const x = (r() - 0.5) * 20, z = 8 - r() * 13; return near(x, z) > 0.5 ? [x, land(x, z), z, 0.8 + r()] : null; }));
    // signpost, and a landmark by each stack
    const post = solid([paint(rod(0.06, 0.07, 1.7, 6, 0, 0.85, 0), '#7a5540'), ...[-0.55, -0.2, 0.2, 0.55].map((a, i) => paint(box(0.75, 0.17, 0.05, a < 0 ? -0.32 : 0.32, 1.6 - i * 0.22, 0).rotateY(-a * 0.7), i === 2 ? '#ffd84d' : '#fff4dc'))]); post.position.set(0.75, 0, 3.9); scene.add(post);
    const safe = solid([paint(box(0.8, 0.8, 0.7, 0, 0.45, 0), '#5f7fa8'), paint(new T.CylinderGeometry(0.2, 0.2, 0.08, 12).rotateX(Math.PI / 2).translate(0, 0.45, 0.38), '#dfe8f2'), paint(box(0.1, 0.1, 0.6, -0.3, 0.02, 0), '#33486b'), paint(box(0.1, 0.1, 0.6, 0.3, 0.02, 0), '#33486b')]); safe.position.copy(ENDS[0]).add(V(-0.95, 0, -0.5));
    const tree = new T.Mesh(roundTree('#e8b530', '#ffd84d', '#7a5540'), toon()); tree.castShadow = true; tree.scale.setScalar(2.7); tree.position.copy(ENDS[1]).add(V(-1.1, 0, -0.7));
    const card = solid([paint(box(1.35, 0.86, 0.05, -0.2, 0.75, 0).rotateZ(0.12), '#e8504a'), paint(box(1.35, 0.17, 0.06, -0.2, 0.95, 0).rotateZ(0.12), '#38284a'), paint(box(0.26, 0.2, 0.07, -0.62, 0.68, 0).rotateZ(0.12), '#ffd84d')]); card.position.copy(ENDS[2]).add(V(1.55, 0.05, -0.5)); card.rotation.y = -0.4;
    const ride = car('#e8504a'); ride.position.copy(ENDS[3]).add(V(0, -0.42, 0)); ride.rotation.set(0.1, 0.5, -0.28); scene.add(safe, tree, card, ride);

    const coinGeo = paint(new T.CylinderGeometry(0.52, 0.52, THICK * 0.86, 18), '#ffffff', 0.08), gold = new T.Color('#ffc933'), ghost = new T.Color('#b9cbd8'), rose = new T.Color('#ff6f61');
    const stacks = OPTS.map(([, , v], i) => { const n = Math.max(0, Math.round(v / COIN)), m = crowd(coinGeo, Math.max(1, n), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.1, color: '#ffc933' })), r = rng(i + 2); for (let k = 0; k < Math.max(1, n); k++) setAt(m, k, (r() - 0.5) * 0.05, THICK * (k + 0.5) + 0.06, (r() - 0.5) * 0.05, n ? 1 : 0.001); m.position.copy(ENDS[i]); scene.add(m); return { m, h: n * THICK, tag: tag('', V(ENDS[i].x, n * THICK + (v < 0 ? 1.15 : 0.65), ENDS[i].z)) }; });
    const mist = OPTS.map((_, i) => { const m = cloud(i + 20); m.material.transparent = true; m.castShadow = false; m.position.copy(ENDS[i]).add(V(0, 0.8, 0.5)); m.scale.setScalar(0.001); scene.add(m); return m; });
    const sky = [[-9, 6, -14, 1.7], [7, 6.6, -16, 2], [1, 7.4, -20, 1.6]].map(([x, y, z, s], i) => { const m = cloud(i + 40); m.position.set(x, y, z); m.scale.setScalar(s); scene.add(m); return m; });
    const you = person('#3f55b0', '#ffd84d'); you.scale.setScalar(1.35); scene.add(you);

    let pick = 0, all = true, u = 1, on = 0, back = false; const text = readout(dock);
    function say() {
      const rest = [0, 1, 2, 3].filter(i => i !== pick), best = rest.reduce((a, i) => OPTS[i][2] > OPTS[a][2] ? i : a), a = OPTS[pick], b = OPTS[best], gap = a[2] - b[2];
      stacks.forEach((s, i) => { s.want = i === pick ? gold : i === best ? rose : ghost; const o = OPTS[i]; s.tag.hidden = i !== pick && !all; s.tag.el.classList.toggle('miss', all && i === best); s.tag.el.innerHTML = `<b>${o[2] > 0 ? '+' : ''}${usd(o[2])}</b><span>${i === best ? 'what you gave up' : o[1]}</span>`; });
      text.innerHTML = !all ? `<b>${a[0]}: ${a[2] > 0 ? '+' : ''}${usd(a[2])}.</b> Nothing looks lost. That is how opportunity cost hides.` : gap >= 0 ? `<b>${usd(gap)} ahead of the next best road.</b> The best one you gave up was “${b[1].toLowerCase()}”, at ${usd(b[2])}.` : `<b>${usd(-gap)} behind your best option.</b> The price of this road is the one best road you didn’t take, not all of them added up.`; text.innerHTML += ' <small>You hold $10,000 and owe $10,000. Illustrative, over five years.</small>';
    }
    choices(dock, 'Spend $10,000', OPTS.map((o, i) => [i, o[0]]), pick, i => { pick = i; back = true; say(); }); toggle(dock, 'opp-all', 'Show the roads not taken', all, v => { all = v; say(); }); dock.append(text); say();
    frame(15, 9.2, V(0, 1.25, 0.2), V(0, 0.42, 1), [0.5, 0.2]);
    return { update(dt, t) {
      const step = dt * 1.1; if (back) { u -= step * 1.6; if (u <= 0 || on === pick) { u = Math.max(0, u); on = pick; back = false; } } else u = Math.min(0.86, u + step); if (damp(1, 1) === 1) { on = pick; u = 0.86; }
      const p = bend(on, clamp(u)), q = bend(on, clamp(u + 0.03)); you.position.set(p.x, (u < 0.86 ? Math.abs(Math.sin(u * 40)) * 0.06 : 0), p.z + 0.35); you.rotation.y = back || u >= 0.86 ? 0 : Math.atan2(q.x - p.x, q.z - p.z);
      stacks.forEach(s => s.m.material.color.lerp(s.want, damp(5, dt))); mist.forEach((m, i) => { const w = !all && i !== pick ? 1.15 : 0; m.scale.setScalar(Math.max(0.001, lerp(m.scale.x, w, damp(4, dt)))); m.visible = m.scale.x > 0.02; m.scale.y = m.scale.x * (i === 2 ? 3.4 : 1.6); m.position.y = i === 2 ? 1.7 : 0.7; });
      sky.forEach((m, i) => { m.position.x += dt * 0.05 * (i + 1); if (m.position.x > 18) m.position.x = -18; });
    } };
  },
};
