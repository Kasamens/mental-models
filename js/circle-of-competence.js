// Day 5, morning mist. You build the fence; the ground decides where it should have gone.
import { T, V, rng, noise, fbm, clamp, smooth, damp, paint, merge, solid, crowd, setAt, terrain, scatter, roundTree, person, cottage, cloud, ridge, water, box, rod, slider, toggle, readout, toon, lerp } from './engine.js';

const REAL = 3.2, Q = [['Spot early sepsis', 1.0, 200], ['Dose a common drug', 1.7, 320], ['Calm a scared patient', 2.3, 75], ['Read a tricky ECG', 2.9, 150], ['Diet plan for diabetes', 3.7, 20], ['Run the hospital budget', 4.7, 250], ['Pick a stock', 5.6, 118], ['Fix a leaking roof', 6.3, 300]].map(([n, d, a]) => ({ n, d, a: a * Math.PI / 180 }));
{ const r = rng(11); for (let i = 0; i < 24; i++) Q.push({ d: 0.5 + r() * 6.3, a: r() * 6.283 }); }
const ground = (x, z) => { const d = Math.hypot(x, z); return 0.62 * smooth(REAL + 0.9, REAL - 0.1, d + 0.35 * fbm(x * 0.9, z * 0.9)) + 0.1 * fbm(x * 0.8, z * 0.8) - 0.02 + 1.3 * smooth(9, 18, d) * (1 + fbm(x * 0.15, z * 0.15)); };
export default {
  look: { top: '#7fc0e0', mid: '#cfeaea', low: '#f4f6e4', disc: '#ffffff', discAt: [0.6, 0.35, -1], hemi: ['#f1fbff', '#7f9f86', 2], sun: '#fff0cc', sunPower: 2.6, sunAt: [0.7, 0.8, 0.3], shadow: 11, fogNear: 22, fogFar: 62 },
  build({ scene, dock, frame, tag }) {
    // firm green ground inside the real edge, bog outside; mist lies over the bog until you ask
    scene.add(terrain({ w: 70, d: 60, z: -6, nx: 200, nz: 170, height: ground, shade: (x, y, z, s, c) => { const d = Math.hypot(x, z); c.set('#5f8f78').lerp(new T.Color('#86a37e'), clamp(0.5 + fbm(x * 0.5, z * 0.5) * 1.4)); if (y > 0.3 && d < 5) c.set('#7cc95b').lerp(new T.Color('#a6dc6a'), clamp(0.5 + fbm(x, z))); else if (d < 4.6 && y > 0.12) c.set('#a9875c'); } }));
    const bog = water({ deep: '#3d7f86', shallow: '#5aa79a', size: 36, segs: 40, wave: 0.01 }); bog.position.y = 0.0; scene.add(bog);
    scene.add(ridge(-70, 0, 13, '#b4d3d3', 3, 260, 0.06));
    scene.add(scatter(roundTree('#5a9a7a', '#7ab48a', '#6b5a50'), 160, 5, r => { const a = r() * 6.283, d = 9.5 + r() * 14, x = Math.cos(a) * d, z = Math.sin(a) * d - 2; return z > 6 ? null : [x, ground(x, z) - 0.05, z, 1.3 + r() * 1.3]; }));
    const dead = merge([paint(rod(0.03, 0.07, 1.1, 5, 0, 0.55, 0), '#5d5652'), paint(new T.CylinderGeometry(0.014, 0.03, 0.6, 4).rotateZ(-0.9).translate(0.24, 0.85, 0), '#5d5652'), paint(new T.CylinderGeometry(0.014, 0.03, 0.5, 4).rotateZ(0.8).translate(-0.18, 1.0, 0), '#5d5652')]);
    const snags = scatter(dead, 34, 17, r => { const a = r() * 6.283, d = 4.5 + r() * 4.2; return Q.some(q => Math.hypot(Math.cos(q.a) * q.d - Math.cos(a) * d, Math.sin(q.a) * q.d - Math.sin(a) * d) < 0.5) ? null : [Math.cos(a) * d, -0.05, Math.sin(a) * d, 0.7 + r() * 0.7]; }); scene.add(snags);
    const hut = cottage('#ffffff', '#e8604c', 0.95, 0.62, 0.75); hut.position.set(-0.35, 0.6, -0.55); scene.add(hut); const you = person('#ffffff', '#3f9bd8'); you.scale.setScalar(1.2); you.position.set(0.35, 0.6, 0.35); scene.add(you);

    const poles = crowd(merge([paint(rod(0.028, 0.034, 1, 5, 0, 0.5, 0), '#6b5a50')]), Q.length), flags = crowd(paint(new T.ConeGeometry(0.16, 0.5, 3).rotateZ(-Math.PI / 2).scale(1, 1, 0.2).translate(0.26, 0.86, 0), '#ffffff'), Q.length); scene.add(poles, flags);
    const COL = { yes: new T.Color('#1fa05a'), no: new T.Color('#e0343c'), pass: new T.Color('#93a0ab') };
    Q.forEach((q, i) => { q.x = Math.cos(q.a) * q.d; q.z = Math.sin(q.a) * q.d; q.y = Math.max(0, ground(q.x, q.z)); const s = q.n ? 1.25 : 0.72; setAt(poles, i, q.x, q.y, q.z, s, 0.2); setAt(flags, i, q.x, q.y, q.z, s, 0.2); flags.setColorAt(i, COL.pass); if (q.n) q.t = tag(`<b>${q.n}</b>`, V(q.x, q.y + 1.55, q.z), 'slim'); });
    const POSTS = 84, posts = crowd(merge([paint(rod(0.045, 0.05, 0.62, 5, 0, 0.31, 0), '#ffffff'), paint(new T.ConeGeometry(0.065, 0.1, 5).translate(0, 0.66, 0), '#ffffff')]), POSTS), rails = crowd(paint(box(1, 0.05, 0.03), '#ffffff'), POSTS * 2); scene.add(posts, rails);
    const fog = Array.from({ length: 46 }, (_, i) => { const m = new T.Mesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.35, transparent: true, opacity: 0.86, flatShading: true, roughness: 1 })), a = i * 2.399, d = 3.9 + (i / 46) * 4.6; m.position.set(Math.cos(a) * d, -0.02, Math.sin(a) * d); m.userData.s = 0.75 + (i * 0.37 % 0.6); m.scale.set(1.5, 0.34, 1.2); scene.add(m); return m; });
    const mine = tag('<b>Your claim</b>', V(0, 0, 0)), edge = tag('<b>Firm ground ends here</b>', V(0, 0.75, -REAL - 0.2), 'pin'); edge.hidden = true;

    let claim = 4.5, shown = 4.5, drawn = 0, show = false, clear = 0; const text = readout(dock);
    function say() { let yes = 0, no = 0, knew = 0; Q.forEach(q => { if (q.d <= claim) q.d <= REAL ? yes++ : no++; else if (q.d <= REAL) knew++; });
      text.innerHTML = `<b>${yes} right, ${no} confident mistake${no === 1 ? '' : 's'}${knew ? `, ${knew} passed up` : ''}.</b> ` + (Math.abs(claim - REAL) < 0.35 ? 'Your fence follows the firm ground. Knowing where it ends matters more than how big it is.' : claim > REAL ? 'The red flags cost the most: you acted sure, and the ground wasn’t there.' : 'Safe but small. You sent away questions you could have answered.'); }
    slider(dock, { id: 'circle-claim', label: 'How far you claim to know', min: 0.6, max: 6.8, step: 0.1, value: claim, show: x => x < REAL - 0.35 ? 'Modest' : x <= REAL + 0.35 ? 'About right' : x < 5 ? 'Stretching' : 'Expert in everything', on: v => { claim = v; say(); } });
    toggle(dock, 'circle-real', 'Lift the mist', show, v => { show = v; edge.hidden = !v; }); dock.append(text); say();
    dock.prepend(Object.assign(document.createElement('p'), { className: 'readout', textContent: 'You are a nurse with ten years on a ward. Each flag is a question someone brings you.' }));
    frame(15.2, 10.4, V(0, 0.1, 0.1), V(0, 0.82, 1), [0.6, 0.25]);
    return { update(dt, t) {
      bog.tick(t); shown = lerp(shown, claim, damp(8, dt)); clear = lerp(clear, show ? 1 : 0, damp(2.5, dt));
      if (Math.abs(shown - drawn) > 0.004) { drawn = shown; const n = Math.round(clamp(shown * 13, 14, POSTS)); for (let i = 0; i < POSTS; i++) { const a = i / n * 6.283, x = Math.cos(a) * shown, z = Math.sin(a) * shown, y = Math.max(0, ground(x, z)), b = (i + 1) / n * 6.283, X = Math.cos(b) * shown, Z = Math.sin(b) * shown, Y = Math.max(0, ground(X, Z)), on = i < n; setAt(posts, i, x, y - 0.05, z, on ? 1 : 0.001); for (const k of [0, 1]) { const L = Math.hypot(X - x, Z - z); rails.setMatrixAt(i * 2 + k, new T.Matrix4().compose(V((x + X) / 2, (y + Y) / 2 + 0.2 + k * 0.22, (z + Z) / 2), new T.Quaternion().setFromEuler(new T.Euler(0, -Math.atan2(Z - z, X - x), 0)), V(on ? L : 0.001, 1, 1))); } } rails.instanceMatrix.needsUpdate = true;
        Q.forEach((q, i) => { const c = q.d <= shown ? (q.d <= REAL ? 'yes' : 'no') : 'pass'; flags.setColorAt(i, COL[c]); q.t?.el.classList.toggle('miss', c === 'no'); q.t?.el.classList.toggle('far', c === 'pass'); }); flags.instanceColor.needsUpdate = true; mine.at.set(0, Math.max(0, ground(0, shown)) - 0.1, shown + 0.35); }
      fog.forEach((m, i) => { m.material.opacity = 0.8 * (1 - clear); m.visible = clear < 0.98; m.position.y = -0.02 + clear * 1.6 + 0.05 * Math.sin(t * 0.5 + i); m.scale.set(m.userData.s * 1.5 * (1 + clear), m.userData.s * 0.4, m.userData.s * 1.2 * (1 + clear)); });
    } };
  },
};
