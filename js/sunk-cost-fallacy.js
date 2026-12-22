// Day 11, mid-afternoon. A house going up on a bog: every floor already paid for only makes it sink further.
import { T, V, rng, noise, fbm, clamp, smooth, damp, paint, solid, crowd, setAt, terrain, scatter, roundTree, person, ridge, water, box, rod, button, row, toggle, readout, toon, lerp, reduce } from './engine.js';

const LEFT = [20, 22, 27, 35, 45, 60, 75, 95], WORTH = [80, 75, 70, 65, 60, 55, 50, 45], START = 40, FH = 0.52, TX = -2.1, CX = 3.7;   // illustrative, in thousands of pounds
const land = (x, z) => { const shore = smooth(1.5, 3, x + 0.6 * fbm(z * 0.6, 4)), back = smooth(6, 12, Math.hypot(x * 0.55, z)); return -0.35 + 0.75 * Math.max(shore * smooth(5.5, 3.5, Math.abs(z)), back) + 0.22 * fbm(x * 0.9, z * 0.9) + back * (0.5 + 2.4 * fbm(x * 0.1, z * 0.1)); };
export default {
  look: { top: '#4a9ac8', mid: '#b5dfcf', low: '#fbeeb8', disc: '#fffbe0', discAt: [-0.5, 0.35, -1], hemi: ['#f1fbea', '#7f8f5a', 1.8], sun: '#ffe9b0', sunPower: 2.9, sunAt: [-0.7, 0.75, 0.5], shadow: 11, fogNear: 24, fogFar: 85 },
  build({ scene, dock, frame, tag }) {
    scene.add(terrain({ w: 70, d: 54, z: -10, nx: 170, nz: 130, height: land, shade: (x, y, z, s, c) => c.set(y < 0.12 ? '#8a8a55' : '#9cb85c').lerp(new T.Color(y < 0.12 ? '#6f7a4c' : '#c9cf74'), clamp(0.5 + fbm(x * 0.6, z * 0.6) * 1.4)) }));
    const bog = water({ deep: '#3f8a80', shallow: '#7fb58a', foam: '#c9dfa8', ground: land, span: 30, size: 60, segs: 60, wave: 0.008 }); scene.add(bog, ridge(-75, 0, 13, '#9cc7b8', 2, 280, 0.05));
    const reeds = solid([0, 1, 2, 3, 4].map(i => paint(new T.CylinderGeometry(0.012, 0.022, 0.8 + i * 0.1, 3).translate(0, 0.42, 0).rotateZ((i - 2) * 0.13).rotateY(i), i % 2 ? '#b5b254' : '#8fa04a'))).geometry;
    scene.add(scatter(reeds, 420, 5, r => { const x = (r() - 0.5) * 26, z = 7 - r() * 16, y = land(x, z); return y > 0.12 || y < -0.42 || (Math.abs(x - TX) < 2 && Math.abs(z) < 2.2) ? null : [x, y, z, 0.9 + r() * 0.8]; }), scatter(roundTree('#5f9a55', '#93b95c', '#6b5040'), 90, 8, r => { const x = (r() - 0.5) * 44, z = -5 - r() * 20, y = land(x, z); return y < 0.3 ? null : [x, y - 0.05, z, 1.6 + r() * 1.3]; }));
    // jetty from the bank to the house
    const jet = []; for (let i = 0; i < 12; i++) jet.push(paint(box(0.24, 0.06, 0.62, -0.75 + i * 0.27, 0.3, 0.5), i % 2 ? '#b58a5e' : '#a67b52')); for (let i = 0; i < 4; i++) for (const z of [0.24, 0.76]) jet.push(paint(rod(0.035, 0.035, 0.9, 5, -0.6 + i * 0.9, 0, z), '#7a5a42')); scene.add(solid(jet));
    const house = new T.Group(); house.position.x = TX; scene.add(house);
    const storey = () => solid([paint(box(2.3, FH * 0.86, 2, 0, FH * 0.45, 0), '#ffffff', 0.03), paint(box(2.42, FH * 0.12, 2.12, 0, FH * 0.94, 0), '#c9c4bd'), ...[-0.7, 0, 0.7].flatMap(x => [paint(box(0.36, 0.28, 0.04, x, FH * 0.48, 1.0), '#5f7480')])], { color: '#aeb0ae', transparent: true });
    const floors = [], add = drop => { const f = storey(); f.userData.y = floors.length * FH; f.position.y = f.userData.y + (drop && !reduce ? 1.6 : 0); house.add(f); floors.push(f); }; for (let i = 0; i < START / 10; i++) add();
    // still to pay: scaffolding, its height set by the bill. Worth when done: the gold roof
    const frameParts = []; for (const x of [-1.15, 0, 1.15]) for (const z of [-1, 1]) frameParts.push(paint(box(0.07, 1, 0.07, x, 0.5, z), '#e0803a')); for (const y of [0.02, 0.5, 0.98]) for (const z of [-1, 1]) frameParts.push(paint(box(2.36, 0.035, 0.06, 0, y, z), '#e0803a')); for (const y of [0.02, 0.5, 0.98]) for (const x of [-1.15, 1.15]) frameParts.push(paint(box(0.06, 0.035, 2, x, y, 0), '#e0803a')); const scaffold = solid(frameParts, { transparent: true });
    const roof = solid([paint(new T.CylinderGeometry(0.001, 1.75, 0.95, 4).rotateY(Math.PI / 4).scale(1.05, 1, 0.92).translate(0, 0.48, 0), '#ffc933'), paint(rod(0.02, 0.02, 0.5, 5, 0, 1.15, 0), '#8a5a3c'), paint(box(0.34, 0.14, 0.02, 0.12, 1.32, 0), '#e8604c')], { transparent: true }); house.add(scaffold, roof);
    const coin = crowd(paint(rod(0.42, 0.42, 0.085, 16), '#ffc933', 0.06), 20), pad = solid([paint(rod(0.75, 0.82, 0.1, 9), '#f3e6c4')]); pad.position.set(CX, 0.5, 0); coin.position.set(CX, 0.6, 0); scene.add(coin, pad);
    const you = person('#e8604c', '#fff3c4'); you.scale.setScalar(1.45); scene.add(you); you.position.set(1.9, 0.33, 0.75);

    let step = 0, out = false, fade = false, cur = { sink: 0, h: LEFT[0] / 10 * FH * 0.62, w: 1, on: 1, grey: 1 }; const gone = tag('', V(0, 0, 0)), left = tag('', V(0, 0, 0)), worth = tag('', V(0, 0, 0), 'big'), kept = tag('', V(0, 0, 0)), text = readout(dock), sign = n => (n < 0 ? '−' : '+') + '£' + Math.abs(n) + 'k';
    function say() {
      const spent = START + step * 10, a = LEFT[step], b = WORTH[step], net = b - a, end = step === LEFT.length - 1; for (let i = 0; i < 20; i++) setAt(coin, i, (i % 3 - 1) * 0.02, i * 0.095 + 0.05, (i % 2) * 0.03, i < Math.round(a / 5) ? 1 : 0.001);
      gone.el.innerHTML = `<b>£${spent}k</b><span>spent, gone either way</span>`; left.el.innerHTML = `<b>£${a}k</b><span>still to pay</span>`; worth.el.innerHTML = `<b>£${b}k</b>worth when done`; kept.el.innerHTML = `<b>£${a}k</b><span>${out ? 'kept' : 'yours if you stop'}</span>`;
      text.innerHTML = `<b>From here: finish ${sign(net)}, stop £0.</b> ` + (out ? net > 0 ? 'You left while finishing still paid. Quitting too early is a mistake too: look at the numbers ahead, not at how fed up you are.' : `Good call. Only the £${spent}k already gone was arguing for more.` : net > 0 ? step ? 'Finishing still pays, but by less each time. The ground keeps giving way.' : 'On today’s numbers, finishing still pays.' : `Stopping is better. The taller grey house makes that feel wasteful, but the £${spent}k is gone whichever you choose.${end ? ' And the budget has run out.' : ''}`) + ' <small>Illustrative figures.</small>';
      keep.disabled = out || end; quit.disabled = out; }
    const keep = button(dock, 'Keep building, £10k', () => { step++; add(true); say(); }), quit = button(dock, 'Walk away', () => { out = true; say(); }); row(dock, keep, quit);
    button(dock, 'Start over', () => { step = 0; out = false; while (floors.length > START / 10) house.remove(floors.pop()); say(); }); toggle(dock, 'sunk-fade', 'Hide the money already spent', fade, v => { fade = v; }); dock.append(text); say();
    frame(13, 10, V(0.4, 3.1, 0), V(0.18, 0.24, 1), [0.55, 0.16]);
    return { update(dt, t) {
      bog.tick(t); const k = damp(4, dt); cur.sink = lerp(cur.sink, step * 0.27, k); cur.h = lerp(cur.h, LEFT[step] / 10 * FH * 0.62, k); cur.w = lerp(cur.w, Math.sqrt(WORTH[step] / 80), k); cur.on = lerp(cur.on, out ? 0.16 : 1, k); cur.grey = lerp(cur.grey, fade ? 0.12 : 1, k);
      house.position.y = 0.05 - cur.sink; house.rotation.z = cur.sink * 0.028; floors.forEach(f => { f.position.y = lerp(f.position.y, f.userData.y, damp(9, dt)); f.material.opacity = cur.grey; f.castShadow = cur.grey > 0.5; });
      const y = floors.length * FH; scaffold.position.y = y; scaffold.scale.y = cur.h; roof.position.y = y + cur.h; roof.scale.setScalar(cur.w); scaffold.material.opacity = roof.material.opacity = cur.on;
      const b = house.position.y; gone.at.set(TX - 1.75, b + y * 0.5, 1); left.at.set(TX + 1.75, b + y + cur.h * 0.5, 1); worth.at.set(TX, b + y + cur.h + 1.9 * cur.w, 0); kept.at.set(CX, 0.95 + Math.round(LEFT[step] / 5) * 0.095, 0); you.position.x = lerp(you.position.x, out ? CX - 1 : 1.9, damp(2, dt)); you.position.y = Math.max(0.33, land(you.position.x, 0.75)); worth.el.style.opacity = left.el.style.opacity = out ? 0.55 : 1;
    } };
  },
};
