// Day 3, early morning. One stone in a pond; each ring of ripples reaches lilies further out.
import { T, V, rng, noise, fbm, clamp, smooth, damp, paint, merge, solid, terrain, scatter, roundTree, pineTree, rockGeo, water, ridge, box, choices, slider, readout, reduce, toon, lerp } from './engine.js';

const PICKS = {
  price: ['Cut prices by 30%', [['Sales jump', 2], ['Thinner margins', -1], ['Rivals match it', -1], ['More volume', 1], ['Less to reinvest', -1], ['Customers wait for sales', -1], ['Price war', -2], ['Lower unit costs', 1], ['Product falls behind', -2], ['Full price stops working', -1]]],
  gym: ['Start exercising', [['Sore and tired', -1], ['Less free time', -1], ['Sleep better', 1], ['Body adapts', 1], ['Drop a bad habit', 1], ['Routine sticks', 1], ['Energy all day', 2], ['Stronger at 60', 2], ['Better evenings', 1], ['Confidence spreads', 1]]],
  tickets: ['Pay the team per ticket', [['Tickets close fast', 2], ['Dashboards look great', 1], ['Jobs split into bits', -1], ['Hard bugs dodged', -2], ['Managers trust the number', -1], ['People game it', -1], ['Metric means nothing', -2], ['Quality drops', -2], ['Bad data, bad calls', -2], ['Best people leave', -2]]],
};
const R = [0, 2.6, 4.7, 6.8], ANG = [0, 180, -30, 30, 150, 210, -64, 64, 116, 244], ORD = [1, 1, 2, 2, 2, 2, 3, 3, 3, 3], FROM = [-1, -1, 0, 0, 1, 1, 2, 3, 4, 5];
const at = ANG.map((a, i) => V(R[ORD[i]] * Math.cos(a * Math.PI / 180) * 1.05, 0.05, R[ORD[i]] * Math.sin(a * Math.PI / 180) * 0.86));
const shore = (x, z) => { const e = Math.hypot(x / 1.12, z) - 7.4 + 0.9 * fbm(x * 0.35, z * 0.35); return e < 0 ? Math.max(-1, e * 0.7) : 0.55 * smooth(0, 1.1, e) + 0.12 * e * (0.5 + 0.6 * fbm(x * 0.2, z * 0.2)); };
const petals = (n, r, h, lean, color) => Array.from({ length: n }, (_, i) => paint(new T.ConeGeometry(r, h, 4).translate(0, h / 2, 0).rotateZ(-lean).translate(0.05, 0.05, 0).rotateY(i / n * 6.283 + lean), color, 0.05));
export default {
  look: { top: '#69bccb', mid: '#c4ead9', low: '#fbf6cf', disc: '#ffffff', discAt: [0.5, 0.2, -1], hemi: ['#eafff2', '#5f9070', 1.9], sun: '#fff2c4', sunPower: 2.8, sunAt: [0.7, 0.8, 0.15], shadow: 12, fogNear: 30, fogFar: 85 },
  build({ scene, dock, frame, tag }) {
    scene.add(terrain({ w: 80, d: 70, z: -6, nx: 170, nz: 150, height: shore, shade: (x, y, z, s, c) => { c.set('#4fa368').lerp(new T.Color('#9ccc62'), clamp(0.5 + fbm(x * 0.4, z * 0.4) * 1.5)); if (y < 0.22) c.set('#d9cf95'); } }));
    const pond = water({ deep: '#17777f', shallow: '#4fbfae', foam: '#bfeee0', ground: shore, span: 20, size: 20, segs: 60, wave: 0.014 }); scene.add(pond);
    const wild = (min, k) => r => { const a = r() * 6.283, d = 8.6 + r() ** 1.5 * 17, x = Math.cos(a) * d * 1.15, z = Math.sin(a) * d; return z > 6 || shore(x, z) < min ? null : [x, shore(x, z) - 0.05, z, k + r() * k]; };
    scene.add(scatter(roundTree('#3f9a62', '#63b86a', '#6b4a3a'), 150, 3, wild(0.4, 1.4)), scatter(pineTree('#2f7f68', '#3f967a', '#6b4a3a'), 90, 9, wild(0.4, 1.5)), scatter(rockGeo('#b9b8a4', 3), 30, 12, r => { const a = r() * 6.283; return [Math.cos(a) * 8.3 * 1.1, 0.1, Math.sin(a) * 7.8, 0.15 + r() * 0.3]; }));
    const reed = merge([0, 1, 2, 3, 4].flatMap(i => [paint(new T.CylinderGeometry(0.014, 0.02, 0.9 + i * 0.08, 3).translate(0, 0.45, 0).rotateZ((i - 2) * 0.1).translate((i - 2) * 0.05, 0, (i % 2) * 0.08), '#8aa84a'), paint(new T.CylinderGeometry(0.035, 0.035, 0.2, 5).translate(0, 0.9 + i * 0.06, 0).rotateZ((i - 2) * 0.1).translate((i - 2) * 0.05, 0, (i % 2) * 0.08), '#7a4a34')]));
    scene.add(scatter(reed, 70, 15, r => { const a = r() * 6.283, x = Math.cos(a) * 7.9 * 1.12, z = Math.sin(a) * 7.5; return z > 5.5 ? null : [x, -0.05, z, 0.8 + r() * 0.7]; }));

    const stone = new T.Mesh(rockGeo('#e7a24a', 5, 0.75), toon()); stone.scale.setScalar(0.62); stone.position.y = 0.12; stone.castShadow = true; scene.add(stone);
    const ripple = [0, 1, 2, 3].map(() => { const m = new T.Mesh(new T.RingGeometry(0.965, 1, 90).rotateX(-Math.PI / 2).scale(1.05, 1, 0.86), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); m.position.y = 0.09; scene.add(m); return m; });
    const padGeo = paint(new T.CylinderGeometry(0.62, 0.58, 0.05, 14, 1, false, 0.25, 5.8), '#5cb45a', 0.1), small = padGeo.clone().scale(0.24, 1, 0.24);
    const good = () => solid([...petals(8, 0.13, 0.5, 0.95, '#ffd6e8'), ...petals(7, 0.12, 0.5, 0.5, '#fff4fa'), paint(new T.IcosahedronGeometry(0.11, 0).translate(0, 0.2, 0), '#ffcb3d')]);
    const bad = () => solid([...petals(7, 0.07, 0.62, 0.8, '#a3182f'), ...petals(6, 0.06, 0.62, 0.35, '#d8324a'), paint(new T.IcosahedronGeometry(0.12, 0).translate(0, 0.16, 0), '#4a1330')]);
    const lilies = at.map((p, i) => { const g = new T.Group(), pad = new T.Mesh(padGeo, toon()); pad.receiveShadow = true; pad.rotation.y = i * 2.1; const yes = good(), no = bad(); g.add(pad, yes, no); g.position.copy(p); scene.add(g);
      const from = FROM[i] < 0 ? V(0, 0.05, 0) : at[FROM[i]], trail = [0.32, 0.5, 0.68].map(k => { const m = new T.Mesh(small, toon()); m.position.lerpVectors(from, p, k); m.rotation.y = k * 20; m.receiveShadow = true; scene.add(m); return m; });
      return { g, yes, no, trail, a: 0, t: tag('', V(p.x, 0.95, p.z), 'lean') }; });
    const centre = tag('', V(0, 0.75, 0));

    let pick = 'price', time = 1; const appear = i => clamp((time - (ORD[i] - 0.45)) / 0.4), signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
    function say() {
      const list = PICKS[pick][1], seen = list.filter((_, i) => appear(i) >= 0.5), first = list[0][1] + list[1][1], net = seen.reduce((a, n) => a + n[1], 0), order = Math.max(0, ...ORD.filter((_, i) => appear(i) >= 0.5));
      lilies.forEach((l, i) => { const near = ORD[i] === order; l.t.el.classList.toggle('miss', list[i][1] < 0); l.t.el.classList.toggle('far', !near); });
      text.innerHTML = !order ? '<b>Only the stone so far.</b> Let time run to see who reacts.' : `<b>${['', 'First', 'Second', 'Third'][order]}-order view: net ${signed(net)}, ${net > 0 ? 'a good call' : net < 0 ? 'a mistake' : 'a wash'}.</b> ${order === 3 ? `The first ripple said ${signed(first)}. ${Math.sign(first) !== Math.sign(net) ? 'The answer flipped.' : 'Same direction, very different size.'}` : 'And then what?'} <small>Weights are illustrative.</small>`;
    }
    function set(p) { pick = p; centre.el.innerHTML = `<b>${PICKS[p][0]}</b>`; lilies.forEach((l, i) => { const [name, v] = PICKS[p][1][i]; l.v = v; l.yes.visible = v > 0; l.no.visible = v < 0; l.t.el.innerHTML = `<b>${signed(v)}</b><span>${name}</span>`; }); say(); }
    choices(dock, 'Throw in a decision', Object.entries(PICKS).map(([k, v]) => [k, v[0]]), pick, set);
    slider(dock, { id: 'second-time', label: 'Time since', min: 0, max: 3, step: 0.05, value: time, show: x => x < 0.55 ? 'Today' : x < 1.55 ? 'A month' : x < 2.55 ? 'A year' : 'Years', on: v => { time = v; say(); } });
    const text = readout(dock); set(pick);
    frame(16.6, 12.2, V(0, 0, 0.3), V(0, 1.02, 1), [0.5, 0.25]);
    return { update(dt, t) {
      pond.tick(t); const k = damp(7, dt);
      lilies.forEach((l, i) => { l.a = lerp(l.a, appear(i), k); l.t.hidden = l.a < 0.5; const s = Math.max(0.001, l.a); l.g.scale.setScalar(s); l.g.position.y = 0.06 + 0.02 * Math.sin(t * 1.2 + i); const f = (Math.abs(l.v) === 2 ? 1.5 : 1); l.yes.scale.setScalar(f); l.no.scale.setScalar(f); l.trail.forEach((m, j) => m.scale.setScalar(Math.max(0.001, smooth(j * 0.25, j * 0.25 + 0.4, l.a)))); });
      const reach = 0.9 + time * 2.15; ripple.forEach((m, i) => { const u = reduce ? (i + 1) / 4 : (t * 0.2 + i / 4) % 1; m.scale.setScalar(Math.max(0.01, u * reach)); m.material.opacity = 0.75 * (1 - u); });
    } };
  },
};
