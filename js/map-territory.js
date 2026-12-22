// Day 6, morning. An island, and a paper map that flattens whatever it covers.
import { T, V, rng, noise, fbm, clamp, smooth, lerp, damp, paint, merge, solid, toon, pineTree, roundTree, cloud, water, slider, choices, readout } from './engine.js';

const HALF = 6.2, LIE = 0.3;           // half the sheet's width; height at which the sheet lies
const bump = (x, z, cx, cz, s) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * s * s));
function toSegment(x, z, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); return Math.hypot(ax + t * dx - x, az + t * dz - z); }
const roadZ = x => 2 + 0.28 * Math.sin(x * 0.9 + 0.4);
const RAVINE = 1.15;
function land(x, z) {
  const edge = Math.hypot(x, z * 1.06) + fbm(x * 0.45 + 3, z * 0.45) * 1.5, mask = smooth(5.9, 4.7, edge);
  let h = 0.52 + 0.13 * fbm(x * 0.8, z * 0.8 + 7);
  const hill = bump(x, z, 2.5, -1.9, 1.05); h += hill * (2.35 + 0.9 * Math.abs(fbm(x * 1.3, z * 1.3))) + 0.35 * bump(x, z, 3.7, -0.6, 0.6);
  h -= 1.15 * bump(x, z, -2.7, -2.0, 0.85);
  h += 0.85 * Math.exp(-(toSegment(x, z, -4.0, 3.3, -0.9, 3.9) ** 2) / 0.16) * (0.8 + 0.4 * noise(x * 3, z * 3));
  if (z > -0.5) h -= smooth(-0.5, 0.4, z) * 1.25 * Math.exp(-((x - RAVINE - 0.12 * Math.sin(z * 2.2)) ** 2) / 0.055);
  h -= 0.5 * bump(x, z, -0.25, -0.1, 0.2);
  return lerp(-0.75, h, mask);
}
const HOMES = [[2.15, 2.75, 0.2], [2.75, 1.45, -0.3], [2.85, 2.9, -0.4], [3.55, 2.7, 0.1], [0.3, 1.35, 0.3], [-1.2, 1.4, 0], [-1.8, 2.75, 0.5]];
const FEATURES = [
  { name: 'Mountain', x: 2.5, z: -1.9, up: 0.05, size: 3 }, { name: 'Lake', x: -2.7, z: -2, up: 0, size: 1.8 }, { name: 'Ridge', x: -2.6, z: 3.6, up: 0.1, size: 0.9 },
  { name: 'Ravine', x: RAVINE, z: 5.5, up: 0, mapZ: 3.7, size: 0.4 }, { name: 'Sinkhole', x: -0.25, z: -0.1, up: 0, size: 0.25 }, { name: 'Bridge', x: RAVINE, z: roadZ(RAVINE), up: 0.3, size: -1 },
];

export default {
  look: {
    top: '#1f78a8', mid: '#2c8dbb', low: '#3f9fc9', disc: '#fffbe2', discAt: [-0.75, 0.33, -1], halo: 0.8,
    hemi: ['#d8f0ff', '#8aa070', 1.7], sun: '#fff0cf', sunPower: 3.1, sunAt: [-0.75, 0.85, 0.35], shadow: 8.5, fogNear: 26, fogFar: 85,
  },
  build({ scene, dock, frame, tag }) {
    const split = { value: -0.55 }; let want = split.value, cells = 8;
    // everything under the sheet is pressed flat: applied to terrain and trees, and to their shadows
    const press = (m, instanced) => { m.onBeforeCompile = s => { s.uniforms.split = split; s.vertexShader = 'uniform float split;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n` + (instanced
      ? 'float wx = instanceMatrix[3].x, k = smoothstep(split + .1, split + 1.2, wx); transformed *= k; transformed.y += (k - 1.) * instanceMatrix[3].y / length(instanceMatrix[1].xyz);'
      : 'float k = smoothstep(split - .1, split + 1.2, position.x); if (transformed.y > 0.) transformed.y *= k;')); }; m.customProgramCacheKey = () => 'press' + instanced; return m; };
    const shadowed = (mesh, instanced) => { mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = press(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), instanced); return mesh; };

    const sea = water({ deep: '#1c8fc0', shallow: '#7fe0d6', ground: land }); scene.add(sea);

    // the ground
    const g0 = new T.PlaneGeometry(14, 14, 150, 150).rotateX(-Math.PI / 2), pos = g0.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, land(pos.getX(i), pos.getZ(i)));
    const g = g0.toNonIndexed(), q = g.attributes.position, col = new Float32Array(q.count * 3), c = new T.Color(), C = n => new T.Color(n);
    const sand = C('#f3deA0'.toLowerCase()), grass = C('#8cc152'), grass2 = C('#4f9f52'), rock = C('#8d8a96'), rock2 = C('#6d6a7c'), snow = C('#ffffff'), road = C('#f6e3b8'), pit = C('#4b3b3a'), clay = C('#c07f55');
    for (let i = 0; i < q.count; i += 3) {
      const x = (q.getX(i) + q.getX(i + 1) + q.getX(i + 2)) / 3, y = (q.getY(i) + q.getY(i + 1) + q.getY(i + 2)) / 3, z = (q.getZ(i) + q.getZ(i + 1) + q.getZ(i + 2)) / 3;
      const steep = Math.max(q.getY(i), q.getY(i + 1), q.getY(i + 2)) - Math.min(q.getY(i), q.getY(i + 1), q.getY(i + 2));
      c.copy(grass).lerp(grass2, clamp(0.5 + fbm(x * 0.9, z * 0.9) * 1.3));
      if (steep > 0.11) c.lerp(y > 0.75 ? rock : clay, clamp((steep - 0.11) * 14));
      if (y > 1.15) c.lerp(noise(x * 4, z * 4) > 0 ? rock : rock2, smooth(1.15, 1.5, y));
      if (y > 2.0 + 0.3 * noise(x * 3, z * 3)) c.copy(snow);
      if (y < 0.2) c.copy(sand).lerp(clay, Math.abs(x - RAVINE) < 0.45 && z > 0 ? 0.6 : 0);
      if (Math.abs(z - roadZ(x)) < 0.1 && y > 0.25) c.copy(road);
      if (Math.hypot(x + 0.25, z + 0.1) < 0.24) c.copy(pit);
      const k = 1 + (noise(x * 31, z * 37)) * 0.05; for (let j = 0; j < 3; j++) col.set([c.r * k, c.g * k, c.b * k], (i + j) * 3);
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g0.dispose();
    scene.add(shadowed(new T.Mesh(g, press(toon(), false)), false));

    // woods
    const r = rng(4), spots = [[], []];
    for (let n = 0; n < 6000 && spots[0].length + spots[1].length < 420; n++) {
      const x = (r() - 0.5) * 11, z = (r() - 0.5) * 11, y = land(x, z);
      if (y < 0.36 || y > 1.35 || fbm(x * 0.55 + 4, z * 0.55) < 0.02 || Math.abs(z - roadZ(x)) < 0.36 || (Math.abs(x - RAVINE) < 0.68 && z > -0.6) || Math.hypot(x + 0.25, z + 0.1) < 0.6 || HOMES.some(h => Math.abs(x - h[0]) < 0.4 && z - h[1] > -0.3 && z - h[1] < 0.75)) continue;
      spots[y > 0.72 || r() < 0.45 ? 0 : 1].push([x, y, z]);
    }
    const mx = new T.Matrix4(), quat = new T.Quaternion(), up = V(0, 1, 0);
    [pineTree('#2f7d5b', '#3b9468', '#6b4a3a'), roundTree('#5fae4a', '#7cc458', '#7a5540')].forEach((geo, i) => {
      const m = new T.InstancedMesh(geo, press(toon(), true), spots[i].length); m.frustumCulled = false;
      spots[i].forEach(([x, y, z], j) => { const s = 0.5 + r() * 0.4; m.setMatrixAt(j, mx.compose(V(x, y - 0.02, z), quat.setFromAxisAngle(up, r() * 6), V(s, s, s))); });
      scene.add(shadowed(m, true));
    });

    // things that stand on the ground and sink with it
    const things = [], stand = (m, x, z, dy = 0, turn = 0) => { m.position.set(x, land(x, z) + dy, z); m.rotation.y = turn; m.userData.y = m.position.y; things.push(m); scene.add(m); return m; };
    const house = wall => solid([paint(new T.BoxGeometry(0.34, 0.24, 0.26).translate(0, 0.12, 0), wall), paint(new T.CylinderGeometry(0.001, 0.29, 0.2, 4).rotateY(Math.PI / 4).scale(1, 1, 0.78).translate(0, 0.34, 0), '#e4572e'), paint(new T.BoxGeometry(0.06, 0.12, 0.02).translate(0.05, 0.06, 0.135), '#5b3a35'), paint(new T.BoxGeometry(0.05, 0.14, 0.05).translate(-0.09, 0.4, 0), '#8a5a4c')]);
    HOMES.forEach(([x, z, a], i) => stand(house(i % 2 ? '#fff6e6' : '#ffe1c4'), x, z, -0.03, a));
    // the bridge that washed out: two stubs, posts, and planks in the water
    const plank = '#a86b43', bz = roadZ(RAVINE), side = s => { const p = []; for (let i = 0; i < 2; i++) p.push(paint(new T.BoxGeometry(0.1, 0.045, 0.36).translate(s * (0.42 - i * 0.12), -i * 0.02, 0), plank, 0.2)); for (const z of [-0.17, 0.17]) p.push(paint(new T.BoxGeometry(0.045, 0.3, 0.045).translate(s * 0.45, 0.1, z), '#7b4a31'), paint(new T.BoxGeometry(0.03, 0.03, 0.03).translate(s * 0.45, 0.26, z), '#e4572e')); return p; };
    const bridge = solid([...side(-1), ...side(1)]); bridge.position.set(RAVINE + 0.05, 0.56, bz); bridge.userData.y = 0.56; things.push(bridge); scene.add(bridge);
    const wreck = solid([0, 1, 2].map(i => paint(new T.BoxGeometry(0.1, 0.04, 0.36).rotateY(i * 1.1 + 0.4).rotateZ(0.2).translate((i - 1) * 0.07, 0, 0.35 + i * 0.32), plank, 0.2))); wreck.position.set(RAVINE + 0.05, 0.05, bz); wreck.userData.y = 0.05; things.push(wreck); scene.add(wreck);

    // boats and clouds
    const boat = s => { const m = solid([paint(new T.CylinderGeometry(0.2, 0.1, 0.16, 6).scale(1.9, 1, 0.8), '#e4572e'), paint(new T.CylinderGeometry(0.015, 0.015, 0.8, 5).translate(0, 0.45, 0), '#6b4a3a'), paint(new T.ConeGeometry(0.3, 0.66, 3).scale(1, 1, 0.12).translate(0.14, 0.5, 0), '#ffffff')]); m.scale.setScalar(s * 1.2); scene.add(m); return m; };
    const boats = [boat(0.9), boat(0.65)];
    const clouds = [[5.4, 2.6, -6.5, 1.1], [9.5, 1.9, -3.2, 0.8], [5.9, 2.7, 1.6, 0.5]].map(([x, y, z, s], i) => { const m = cloud(i + 3); m.position.set(x, y, z); m.scale.setScalar(s); m.userData.x = x; scene.add(m); return m; });

    // ---------- the sheet ----------
    const cv = document.createElement('canvas'); cv.width = cv.height = 1400; const X = cv.getContext('2d'), P = v => (v + HALF) / (2 * HALF) * 1400;
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    const onMap = f => f.size > 0 && 2 * HALF / cells <= f.size * 1.15;
    function drawMap() {
      X.fillStyle = '#fbf4e1'; X.fillRect(0, 0, 1400, 1400);
      const w = 2 * HALF / cells, px = 1400 / cells;
      for (let i = 0; i < cells; i++) for (let j = 0; j < cells; j++) {
        let s = 0; for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) s += land(-HALF + (i + (a + 0.5) / 5) * w, -HALF + (j + (b + 0.5) / 5) * w); s /= 25;
        X.fillStyle = s < 0.08 ? '#a9d9e2' : s < 0.7 ? '#cfe0a0' : s < 1.2 ? '#e6cf96' : s < 1.8 ? '#d9ab7e' : '#c98d74'; X.fillRect(i * px + 1, j * px + 1, px - 2, px - 2);
      }
      X.strokeStyle = '#33506b'; X.lineWidth = 5; X.strokeRect(22, 22, 1356, 1356); X.lineWidth = 2; X.strokeRect(34, 34, 1332, 1332);
      // the road, still whole here
      const line = (a, b) => { X.beginPath(); for (let x = a; x <= b; x += 0.1) X.lineTo(P(x), P(roadZ(x))); X.stroke(); };
      X.lineCap = 'round'; X.strokeStyle = '#fbf4e1'; X.lineWidth = 22; line(-4.4, 4.3); X.strokeStyle = '#d8432b'; X.lineWidth = 11; line(-4.4, 4.3);
      const bx = P(RAVINE), by = P(bz); X.strokeStyle = '#33506b'; X.lineWidth = 6; for (const s of [-1, 1]) { X.beginPath(); X.moveTo(bx - 40, by + s * 34); X.lineTo(bx - 26, by + s * 20); X.lineTo(bx + 26, by + s * 20); X.lineTo(bx + 40, by + s * 34); X.stroke(); }
      X.fillStyle = '#26415c'; X.textAlign = 'center'; X.font = '44px "Young Serif", Georgia, serif';
      for (const f of FEATURES) if (onMap(f)) X.fillText(f.name, P(f.x), P(f.mapZ ?? f.z) + 14);
      X.fillText('Bridge', bx, by - 52);
      X.save(); X.translate(170, 1210); X.fillStyle = '#d8432b'; X.beginPath(); X.moveTo(0, -78); X.lineTo(20, 0); X.lineTo(-20, 0); X.fill(); X.fillStyle = '#33506b'; X.beginPath(); X.moveTo(0, 78); X.lineTo(20, 0); X.lineTo(-20, 0); X.fill(); X.font = '38px "Young Serif", Georgia, serif'; X.fillText('N', 0, -90); X.restore();
      tex.needsUpdate = true;
    }
    drawMap(); document.fonts?.load('44px "Young Serif"').then(drawMap);
    const SEG = 700, sheet = new T.PlaneGeometry(2 * HALF, 2 * HALF, SEG, 1).rotateX(-Math.PI / 2), sp = sheet.attributes.position;
    const front = new T.Mesh(sheet, new T.MeshStandardMaterial({ map: tex, roughness: 0.95 })), back = new T.Mesh(sheet, new T.MeshStandardMaterial({ color: '#f3e3bd', roughness: 0.95, side: T.BackSide }));
    front.castShadow = front.receiveShadow = back.receiveShadow = true; front.frustumCulled = back.frustumCulled = false; scene.add(front, back);
    function roll() {
      const s = split.value, left = HALF - s, thick = 0.035, R = Math.sqrt(0.16 ** 2 + left * thick / Math.PI); let th = 0;
      for (let i = 0; i <= SEG; i++) {
        const a = -HALF + i / SEG * 2 * HALF; let x = a, y = LIE + 0.012 * Math.sin(a * 2.4);
        if (a > s) { const rad = Math.sqrt(0.16 ** 2 + (HALF - a) * thick / Math.PI); th += Math.min(a - s, 2 * HALF / SEG) / rad; x = s + rad * Math.sin(th); y = LIE + R - rad * Math.cos(th); }
        for (const j of [i, i + SEG + 1]) { sp.setX(j, x); sp.setY(j, y); }
      }
      sp.needsUpdate = true; sheet.computeVertexNormals();
      for (const m of things) { const k = smooth(s + 0.1, s + 1.2, m.position.x); m.scale.y = Math.max(0.001, k); m.visible = k > 0.02; m.position.y = m.userData.y * k; }
    }

    const tags = FEATURES.map(f => tag('', f.up || f.name !== 'Ravine' ? V(f.x, Math.max(land(f.x, f.z), 0.3) + f.up, f.z) : V(f.x, 0, f.z), f.name === 'Ravine' ? '' : 'pin'));
    const out = readout(dock);
    function tell() {
      const bare = FEATURES.filter(f => f.x > split.value + 0.6);
      FEATURES.forEach((f, i) => { tags[i].hidden = !bare.includes(f); const t = f.size < 0 ? 'Bridge: gone' : f.name; if (tags[i].text !== t + onMap(f)) { tags[i].text = t + onMap(f); tags[i].el.innerHTML = `<b>${t}</b><span>${f.size < 0 ? 'map says it’s there' : onMap(f) ? 'on the map' : 'not on the map'}</span>`; tags[i].el.classList.toggle('miss', !onMap(f)); } });
    }
    function say() {
      const miss = FEATURES.filter(f => f.size > 0 && !onMap(f)).map(f => f.name.toLowerCase());
      out.innerHTML = want > 4.4 ? '<b>This is all a map-reader sees.</b> A clear road, a sound bridge. Nothing here says otherwise.'
        : `<b>${miss.length ? 'The map leaves out the ' + new Intl.ListFormat('en').format(miss) + '.' : 'Every landform made it onto the map.'}</b> No grid is fine enough to show the bridge: it washed out after the survey.`;
    }
    slider(dock, { id: 'map-roll', label: 'Unroll the map', min: 0, max: 100, step: 1, value: Math.round((want + HALF) / (2 * HALF - 0.4) * 100), show: v => v < 4 ? 'All ground' : v > 96 ? 'All map' : v + '% covered', on: v => { want = -HALF + 0.1 + v / 100 * (2 * HALF - 0.4); say(); } });
    choices(dock, 'Detail of the survey', [4, 8, 16, 32].map(n => [n, `${n} × ${n}`]), cells, n => { cells = n; drawMap(); say(); tell(); });
    dock.append(out); roll(); say(); tell();
    frame(14.4, 9.7, V(0.25, 0.45, 0.15), V(0.12, 0.56, 1), [0.6, 0.25]);
    return {
      update(dt, t) {
        sea.tick(t);
        if (Math.abs(want - split.value) > 0.002) { split.value += (want - split.value) * damp(5, dt); roll(); tell(); }
        boats.forEach((b, i) => { const a = (i ? -1.15 : -0.12) + 0.3 * Math.sin(t * 0.04 + i); b.position.set(Math.cos(a) * (7.6 + i), 0.08 + 0.03 * Math.sin(t * 1.3 + i), Math.sin(a) * (7 + i * 0.6)); b.rotation.set(0.05 * Math.sin(t + i), -a, 0.05 * Math.sin(t * 1.2)); });
        clouds.forEach((m, i) => { m.position.x = m.userData.x + Math.sin(t * 0.05 + i) * 0.8; });
      },
    };
  },
};
