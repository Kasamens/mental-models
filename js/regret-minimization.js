// Day 19, moonrise. A pair of scales above the sea: the ember of having tried, the cold stone of never trying.
import { T, V, rng, noise, fbm, clamp, smooth, damp, paint, solid, crowd, setAt, terrain, scatter, pineTree, person, ridge, stars, glow, water, box, rod, rockGeo, slider, choices, button, readout, lerp, reduce } from './engine.js';

const ARM = 2.75, BY = 4.1, HANG = 1.95, MAXS = 12, SEA = -3.2;
const land = (x, z) => { const edge = -2.6 + 0.9 * fbm(x * 0.35, 2) - 0.02 * x * x, d = edge - z; return d < 0 ? 0.06 * fbm(x, z) + 0.5 * smooth(6, 12, Math.abs(x)) : -4.4 * smooth(0, 1.1, d) + 0.35 * fbm(x * 1.5, z * 1.5) * smooth(0, 0.6, d); };
export default {
  look: { top: '#0b1038', mid: '#2b3a86', low: '#a884b8', disc: '#fff6e6', discAt: [0.16, 0.05, -1], discSize: 0.9982, halo: 0.75, hemi: ['#9aa6ff', '#3a2f60', 1.5], sun: '#cfd8ff', sunPower: 1.9, sunAt: [0.5, 0.75, 0.25], shadow: 9, fogNear: 26, fogFar: 130, fog: '#7a70a8' },
  build({ scene, dock, frame, tag }) {
    const heaven = scene.children.find(o => o.material?.uniforms?.dir); scene.add(stars(1100, 8, 1.5, 0.1));
    scene.add(terrain({ w: 46, d: 22, z: 1, nx: 150, nz: 76, height: land, shade: (x, y, z, s, c) => c.set(y < -0.35 ? '#4a4a80' : '#4f6a92').lerp(new T.Color(y < -0.35 ? '#6a628f' : '#6f88a8'), clamp(0.5 + fbm(x * 0.6, z * 0.6 + y))) }));
    const sea = water({ deep: '#26357f', shallow: '#26357f', size: 220, segs: 100, wave: 0.07 }); sea.position.set(0, SEA, -70); scene.add(sea, ridge(-170, SEA, 14, '#5b5598', 6, 520, 0.02));
    const glint = scatter(new T.PlaneGeometry(1, 0.1).rotateX(-0.6), 130, 6, r => [0, 0, 0, 1], new T.MeshBasicMaterial({ color: '#ffe9cf', transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); glint.castShadow = glint.receiveShadow = false; scene.add(glint); const r = rng(6), gl = Array.from({ length: 130 }, () => { const d = 8 + 120 * r() ** 1.4; return [d, (r() - 0.5) * (1 + d * 0.06), r() * 6.28, 0.5 + r()]; });
    const tuft = solid([0, 1, 2, 3].map(i => paint(new T.ConeGeometry(0.025, 0.3, 3).translate(0, 0.15, 0).rotateZ((i - 1.5) * 0.3).rotateY(i * 1.6), '#7d9ab8'))).geometry; scene.add(scatter(tuft, 420, 2, q => { const x = (q() - 0.5) * 24, z = 6 - q() * 9, y = land(x, z); return y < -0.1 ? null : [x, y, z, 0.8 + q()]; }), scatter(pineTree('#263a68', '#40588c', '#2b2450'), 16, 9, q => { const x = (q() < 0.5 ? -1 : 1) * (6.5 + q() * 9), z = -1.5 - q() * 1; return land(x, z) < -0.1 ? null : [x, land(x, z) - 0.05, z, 1.8 + q() * 1.2]; }), scatter(rockGeo('#5a5f94', 4), 14, 3, q => { const x = (q() - 0.5) * 20, z = 4.5 - q() * 6; return land(x, z) < -0.1 || Math.hypot(x, z) < 2 ? null : [x, land(x, z), z, 0.15 + q() * 0.25]; }));
    // the scales
    const gold = '#e8b860', dark = '#a8743f'; scene.add(solid([paint(rod(0.09, 0.15, BY - 0.2, 8, 0, BY / 2, 0), gold), paint(rod(0.8, 0.95, 0.2, 10, 0, 0.1, 0), dark), paint(rod(0.45, 0.62, 0.18, 10, 0, 0.28, 0), gold), paint(new T.IcosahedronGeometry(0.17, 1).translate(0, BY + 0.28, 0), gold), paint(rod(0.14, 0.14, 0.4, 8).rotateX(Math.PI / 2).translate(0, BY, 0), dark)]));
    const beam = solid([paint(box(ARM * 2 + 0.2, 0.13, 0.14), gold), paint(box(ARM * 1.1, 0.09, 0.16, 0, 0.09, 0), gold), ...[-1, 1].map(s => paint(new T.IcosahedronGeometry(0.12, 0).translate(s * ARM, 0, 0), dark))]); beam.position.y = BY; scene.add(beam);
    function pan(color, light, seed) {
      const g = new T.Group(); g.add(solid([paint(rod(1.08, 0.74, 0.17, 14, 0, 0, 0), gold), paint(rod(1.12, 1.12, 0.06, 14, 0, 0.1, 0), dark), ...[0, 1, 2].map(i => { const a = i * 2.094 + 0.5; return paint(new T.CylinderGeometry(0.014, 0.014, Math.hypot(HANG, 1), 4).rotateZ(Math.atan2(1, HANG)).translate(0.5, HANG / 2 + 0.05, 0).rotateY(a), dark); })]));
      const stones = Array.from({ length: MAXS }, (_, i) => { const l = i < 6 ? 0 : i < 10 ? 1 : 2, k = [i, i - 6, i - 10][l], n = [6, 4, 2][l], d = [0.6, 0.38, 0.2][l], a = k / n * 6.283 + l, m = new T.Mesh(rockGeo('#ffffff', seed + i, 0.85), new T.MeshStandardMaterial({ color, emissive: light, emissiveIntensity: 0.6, roughness: 0.8, flatShading: true })); m.position.set(Math.cos(a) * d, 0.34 + l * 0.42, Math.sin(a) * d); m.rotation.y = i * 1.7; m.scale.setScalar(0.001); m.castShadow = true; g.add(m); return m; });
      const h = glow(light, 4, 0.5); h.position.y = 0.5; g.add(h); scene.add(g); return { g, stones, h, n: 0 };
    }
    const L = pan('#ff7a4a', '#ff5a24', 3), R = pan('#7fb4ff', '#3f7fff', 20);
    const you = person('#e06a5a', '#ffe0c0'); you.scale.setScalar(1.5); you.position.set(0.95, 0, 1.5); you.rotation.y = Math.PI + 0.15; scene.add(you);

    let years = 50, how = 'fail', play = false, theta = 0, moon = 1, tick = 0; const a = tag('', V(0, 0, 0)), b = tag('', V(0, 0, 0)), when = tag('', V(0, BY + 0.95, 0), 'big'), text = readout(dock);
    const tried = y => how === 'fail' ? 1.5 + 8 * Math.exp(-y / 6) : 0.5 + 1.5 * Math.exp(-y / 4), never = y => how === 'fail' ? 1 + 6.5 * (1 - Math.exp(-y / 12)) : 0.8 + 7 * (1 - Math.exp(-y / 12));
    function say() {
      const y = Math.round(years), p = tried(y), q = never(y); L.n = Math.round(p); R.n = Math.round(q); a.el.innerHTML = `<b>${p.toFixed(1)}</b><span>${how === 'fail' ? 'Tried, and failed' : 'Tried, and it worked'}</span>`; b.el.innerHTML = `<b>${q.toFixed(1)}</b><span>Never tried</span>`; when.el.innerHTML = `<b>Age ${30 + y}</b>${y ? y + (y === 1 ? ' year on' : ' years on') : 'the day you decide'}`;
      text.innerHTML = (Math.abs(p - q) < 0.6 ? '<b>For now, the two weigh about the same.</b> The sting of trying has faded to meet the ache of not trying.' : p > q ? '<b>Right now, trying and failing hurts more.</b> This is the view that stops people: embarrassment is loudest at the start.' : how === 'fail' ? '<b>Never trying weighs more, even though the attempt failed.</b> The failure became a story. The “what if?” never got an answer.' : '<b>Never trying weighs far more.</b> The life you skipped is the heaviest thing on the scale.') + ' <small>Illustrative weights. The shape follows Gilovich and Medvec, 1995.</small>';
    }
    choices(dock, 'If you try', [['fail', 'It fails'], ['win', 'It works']], how, v => { how = v; say(); }); const s = slider(dock, { id: 'regret-years', label: 'Looking back from', min: 0, max: 50, step: 1, value: 50, show: v => 'age ' + (30 + v), on: v => { years = v; play = false; say(); } }); button(dock, 'Live it out, 30 to 80', () => { if (reduce) years = 50; else { years = 0; play = true; } s.set(Math.round(years)); say(); }); dock.append(text); say();
    frame(10.4, 7.9, V(0, 2.75, 0), V(0, 0.13, 1), [0.45, 0.1]);
    return { update(dt, t) {
      sea.tick(t * 0.8); if (play) { years = Math.min(50, years + dt * 7); tick += dt; if (years >= 50) play = false; if (tick > 0.12 || !play) { tick = 0; s.set(Math.round(years)); say(); } }
      const want = clamp((tried(years) - never(years)) * 0.06, -0.3, 0.3); theta = lerp(theta, want, damp(3.5, dt)); beam.rotation.z = theta; const c = Math.cos(theta), n = Math.sin(theta); L.g.position.set(-ARM * c, BY - ARM * n - HANG - 0.05, 0); R.g.position.set(ARM * c, BY + ARM * n - HANG - 0.05, 0);
      for (const P of [L, R]) { P.stones.forEach((m, i) => { m.scale.setScalar(lerp(m.scale.x, i < P.n ? 0.27 : 0.001, damp(7, dt))); m.material.emissiveIntensity = (P === L ? 0.75 : 0.45) + 0.2 * Math.sin(t * (P === L ? 3 : 1.2) + i); }); P.h.material.opacity = 0.12 + 0.05 * P.n; }
      a.at.set(L.g.position.x, L.g.position.y - 0.5, 0.6); b.at.set(R.g.position.x, R.g.position.y - 0.5, 0.6);
      moon = lerp(moon, years / 50, damp(4, dt)); heaven?.material.uniforms.dir.value.set(0.2 - 0.06 * moon, 0.04 + 0.11 * moon, -1).normalize(); const sx = 0.2 - 0.06 * moon; gl.forEach(([d, o, p, w], i) => setAt(glint, i, sx * d + o, SEA + 0.12, -d, w * (0.5 + d * 0.035) * Math.max(0, 0.45 + 0.55 * Math.sin(t * 1.4 + p)), 0));
    } };
  },
};
