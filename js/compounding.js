// Day 15, late afternoon. Two woods, one tree for each unit of value.
import { T, V, rng, noise, fbm, clamp, smooth, lerp, paint, merge, solid, toon, roundTree, person, ridge, slider, button, readout, reduce } from './engine.js';

const START = 100, MAX = 4600, GOLDEN = Math.PI * (3 - Math.sqrt(5)), STEP = 0.2;
const num = n => Math.round(n).toLocaleString('en-US');

export default {
  look: {
    top: '#7f7fb8', mid: '#f5a98a', low: '#ffd9a0', disc: '#fff6d2', discAt: [0.24, 0.115, -1], discSize: 0.9988, halo: 1,
    hemi: ['#ffd9c0', '#7a5a4a', 1.9], sun: '#ffc07a', sunPower: 3.4, sunAt: [0.75, 0.5, -0.45], shadow: 11, fogNear: 22, fogFar: 95,
  },
  build({ scene, dock, frame, tag }) {
    let rate = 8, years = 25, now = reduce ? years : 6;
    // meadow, flat where the woods stand
    const g = new T.PlaneGeometry(150, 110, 210, 154).rotateX(-Math.PI / 2).translate(0, 0, -20).toNonIndexed(), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), far = smooth(8, 22, Math.hypot(x, z * 1.3)); p.setY(i, far * (fbm(x * 0.07, z * 0.07) * 3.2 + (z < 0 ? 1.1 : -0.8)) - 0.01); }
    g.computeVertexNormals();
    const col = new Float32Array(p.count * 3), a = new T.Color('#d9b45a'), b = new T.Color('#a9a34c'), c = new T.Color();
    for (let i = 0; i < p.count; i += 3) { const x = p.getX(i), z = p.getZ(i); c.copy(a).lerp(b, clamp(0.5 + fbm(x * 0.16, z * 0.16) * 0.9)).multiplyScalar(1 + 0.08 * noise(x * 9, z * 9)); for (let j = 0; j < 3; j++) col.set([c.r, c.g, c.b], (i + j) * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); const field = new T.Mesh(g, toon({ roughness: 1 })); field.receiveShadow = true; scene.add(field);
    scene.add(ridge(-150, -4, 21, '#f3b592', 2.3, 420, 0.022), ridge(-120, -5, 15, '#e59c86', 5.1, 380, 0.03), ridge(-95, -5, 9.5, '#c97f79', 8.4, 320, 0.045));

    // woods: every tree knows the year it was planted; the shader grows it when the clock passes that year
    const clock = { value: now }, half = { value: 99 };
    const grow = (m, tint) => { m.onBeforeCompile = s => { s.uniforms.clock = clock; s.uniforms.halfAt = half;
      s.vertexShader = 'uniform float clock; attribute float born; varying float vBorn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat k = clamp((clock - born) * 1.4, 0., 1.); k = k * (1.6 - .6 * k); transformed *= k; vBorn = born;');
      if (tint) s.fragmentShader = 'uniform float halfAt; varying float vBorn;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (vBorn > halfAt && diffuseColor.g > diffuseColor.r) diffuseColor.rgb = mix(vec3(.95,.2,.09), vec3(1.,.5,.06), fract(vBorn * 7.3)) * (.75 + diffuseColor.g);');
      }; m.customProgramCacheKey = () => 'grow' + tint; return m; };
    const geo = roundTree('#4a9a5c', '#74b45a', '#6d4334');
    const wood = max => {
      const gg = geo.clone(), born = new T.InstancedBufferAttribute(new Float32Array(max), 1); gg.setAttribute('born', born);
      const m = new T.InstancedMesh(gg, grow(toon(), true), max); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
      m.customDepthMaterial = grow(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), false);
      const r = rng(max), mx = new T.Matrix4(), q = new T.Quaternion(), up = V(0, 1, 0);
      for (let i = 0; i < max; i++) { const d = STEP * Math.sqrt(i + 0.5), t = i * GOLDEN, s = 0.55 + r() * 0.65; m.setMatrixAt(i, mx.compose(V(Math.cos(t) * d + (r() - 0.5) * 0.26, 0, Math.sin(t) * d + (r() - 0.5) * 0.26), q.setFromAxisAngle(up, r() * 6), V(s, s * (0.9 + r() * 0.3), s))); }
      const group = new T.Group(); group.add(m); scene.add(group); return { m, born, group };
    };
    const plain = wood(520), comp = wood(MAX);
    const simple = y => START * (1 + rate / 100 * y), compound = y => START * (1 + rate / 100) ** y;

    // long grass in the foreground
    const tuft = [0, 1, 2, 3].map(i => paint(new T.ConeGeometry(0.03, 0.34, 3).translate(0, 0.15, 0).rotateZ((i - 1.5) * 0.28).rotateY(i * 1.3), i % 2 ? '#f6d27a' : '#cfae4a')), rr = rng(77), blades = new T.InstancedMesh(merge(tuft), toon(), 900), m4 = new T.Matrix4(), turn = new T.Quaternion();
    for (let i = 0; i < 900; i++) { const z = 4.3 + rr() * 6.5, x = (rr() - 0.5) * 24 + Math.floor(rr() * 5) * 0.4, s = 0.6 + rr() * 0.9; blades.setMatrixAt(i, m4.compose(V(x, 0, z + noise(x, z)), turn.setFromAxisAngle(V(0, 1, 0), rr() * 6), V(s, s, s))); }
    blades.castShadow = blades.receiveShadow = true; scene.add(blades);

    const walker = person('#5b3f6b', '#f4efe6'); walker.scale.setScalar(0.95); walker.position.set(0, 0, 2.6); walker.rotation.y = 2.7; scene.add(walker);
    const birds = new T.Group(); for (let i = 0; i < 9; i++) { const w = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -0.3, 0.09, 0, -0.1, -0.03, 0, 0, 0, 0, 0.1, -0.03, 0, 0.3, 0.09, 0], 3)), new T.MeshBasicMaterial({ color: '#5b3f5b', side: T.DoubleSide })); w.position.set((i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.55, -Math.ceil(i / 2) * 0.05, Math.ceil(i / 2) * 0.4); birds.add(w); } scene.add(birds);

    const tagA = tag('', V(0, 0, 0), 'big'), tagB = tag('', V(0, 0, 0), 'big');
    let shape = null, aim = null;
    function plan() {
      const nA = simple(years), nB = compound(years), rA = STEP * Math.sqrt(nA), rB = STEP * Math.sqrt(nB), gap = 1.5, k = Math.min(1.15, 13.6 / (2 * rA + 2 * rB + gap)), full = 2 * rA + 2 * rB + gap;
      for (let i = 0; i < 520; i++) plain.born.array[i] = i < START ? -1 : (i + 1) > nA + 0.5 ? 1e4 : ((i + 1) / START - 1) / (rate / 100) - 0.5;
      for (let i = 0; i < MAX; i++) comp.born.array[i] = i < START ? -1 : (i + 1) > nB + 0.5 ? 1e4 : Math.log((i + 1) / START) / Math.log(1 + rate / 100) - 0.5;
      plain.born.needsUpdate = comp.born.needsUpdate = true;
      aim = { k, xA: (-full / 2 + rA) * k, xB: (full / 2 - rB) * k, xm: (-full / 2 + 2 * rA + gap / 2) * k, rA: rA * k, rB: rB * k }; if (!shape || reduce) shape = { ...aim };
      half.value = Math.log((1 + (nB - START) / 2 / START)) / Math.log(1 + rate / 100);
      const last = Math.max(1, Math.round(years - half.value));
      out.innerHTML = `<b>${(nB / nA).toFixed(1)}× as many trees, from the same start.</b> The orange trees came in the last ${last} of ${years} years. In the wood on the right, that is half of all the growth.`;
    }
    slider(dock, { id: 'comp-rate', label: 'Growth each year', min: 1, max: 10, step: 1, value: rate, show: v => v + '%', on: v => { rate = v; now = years + 1; plan(); } });
    slider(dock, { id: 'comp-years', label: 'Years', min: 1, max: 40, step: 1, value: years, show: v => v + (v === 1 ? ' year' : ' years'), on: v => { years = v; now = v + 1; plan(); } });
    const again = button(dock, 'Grow them again', () => { now = reduce ? years + 1 : 0; });
    const out = readout(dock); plan(); if (reduce) now = years + 1;
    frame(15.2, 8.6, V(0, 2.1, 0), V(0, 0.155, 1), [0.5, 0.14]);
    return {
      update(dt, t) {
        if (now < years + 1) now = Math.min(years + 1, now + dt * Math.max(3, years / 6));
        clock.value = now;
        const e = reduce ? 1 : 1 - Math.exp(-4 * dt); for (const n in aim) shape[n] = lerp(shape[n], aim[n], e);
        plain.group.position.x = shape.xA; comp.group.position.x = shape.xB; plain.group.scale.setScalar(shape.k); comp.group.scale.setScalar(shape.k);
        walker.position.x = shape.xm;
        const y = Math.min(now, years);
        tagA.at.set(shape.xA, 0.9 * shape.k + 0.95, -shape.rA * 0.9); tagB.at.set(shape.xB, 0.9 * shape.k + 0.95, -shape.rB * 0.9);
        const A = `<b>${num(simple(y))}</b>gains taken out`, B = `<b>${num(compound(y))}</b>gains left in`; if (tagA.was !== A) tagA.el.innerHTML = tagA.was = A; if (tagB.was !== B) tagB.el.innerHTML = tagB.was = B;
        birds.position.set(-9 + (t * 0.35) % 26, 5.1 + Math.sin(t * 0.4) * 0.2, -9);  birds.children.forEach((w, i) => { w.scale.y = 0.9 + 0.9 * Math.sin(t * 5 + i); });
      },
    };
  },
};
