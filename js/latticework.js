// Day 20, night. The other seventeen models as stars; a problem joins up the ones it needs.
import { T, V, rng, paint, solid, toon, pineTree, person, ridge, stars, glow, fbm, noise, smooth, choices, readout, water, reduce } from './engine.js';
import { MODELS, PROBLEMS } from './content.js';

const SHORT = { 'map-territory': 'Map and territory', 'probabilistic-thinking': 'Thinking in odds' };
// places in the sky as fractions of the free area: [wide], [narrow]
const AT = {
  'first-principles': [[0.10, 0.20], [0.20, 0.03]], 'inversion': [[0.30, 0.08], [0.55, 0.00]], 'second-order-thinking': [[0.52, 0.17], [0.80, 0.09]], 'opportunity-cost': [[0.74, 0.05], [0.42, 0.15]], 'circle-of-competence': [[0.92, 0.19], [0.17, 0.25]],
  'map-territory': [[0.17, 0.44], [0.78, 0.27]], 'probabilistic-thinking': [[0.38, 0.34], [0.46, 0.35]], 'occams-razor': [[0.64, 0.36], [0.16, 0.45]], 'hanlons-razor': [[0.85, 0.43], [0.82, 0.45]], 'sunk-cost-fallacy': [[0.07, 0.68], [0.50, 0.54]],
  'margin-of-safety': [[0.29, 0.62], [0.18, 0.64]], 'incentives': [[0.49, 0.54], [0.80, 0.63]], 'compounding': [[0.70, 0.62], [0.47, 0.73]], 'feedback-loops': [[0.93, 0.68], [0.17, 0.83]], 'leverage': [[0.18, 0.88], [0.78, 0.81]],
  'bottlenecks': [[0.42, 0.80], [0.45, 0.92]], 'regret-minimization': [[0.62, 0.87], [0.80, 0.99]],
};
const FAR = 60;

export default {
  look: {
    top: '#0d1440', mid: '#27327c', low: '#7a5fae', disc: '#c9b8ff', discAt: [0, -1, 0], halo: 0,
    hemi: ['#6f7fe0', '#141636', 1.5], sun: '#aebcff', sunPower: 1.5, sunAt: [-0.5, 0.8, 0.3], shadow: 9, fogNear: 14, fogFar: 80, fog: '#3a3a86',
  },
  build({ scene, camera, dock, frame, tag, extra }) {
    scene.add(stars(1500, 3, 1.5, 0.02), stars(130, 44, 2.6, 0.08));
    scene.add(ridge(-150, -10, 26, '#5a4f9e', 1.2, 420, 0.02), ridge(-110, -9, 15, '#40408a', 4.4, 340, 0.03), ridge(-80, -7, 7, '#2b2f70', 7.7, 280, 0.05));
    const lake = water({ deep: '#26307c', shallow: '#26307c', wave: 0.03 }); lake.position.y = -0.9; scene.add(lake);

    // the near bank
    const top = (x, z) => 0.95 * smooth(8.5, 1, Math.hypot(x * 0.62, Math.min(0, z - 2.5) * 1.15)) * 1.6 - 1.5 + 0.14 * fbm(x * 0.6, z * 0.6);
    const g = new T.PlaneGeometry(34, 26, 100, 80).rotateX(-Math.PI / 2).translate(0, 0, 8).toNonIndexed(), p = g.attributes.position, c = new T.Color(), col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) p.setY(i, top(p.getX(i), p.getZ(i)));
    for (let i = 0; i < p.count; i += 3) { c.set(noise(p.getX(i), p.getZ(i)) > 0 ? '#2f4a78' : '#29406c').multiplyScalar(1 + 0.12 * noise(p.getX(i) * 9, p.getZ(i) * 9)); for (let j = 0; j < 3; j++) col.set([c.r, c.g, c.b], (i + j) * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const bank = new T.Mesh(g, toon()); bank.receiveShadow = true; scene.add(bank);
    const r = rng(21), spots = []; while (spots.length < 60) { const x = (r() - 0.5) * 19, z = 0.2 + r() * 4.4; if (Math.abs(x) > 3.1 && top(x, z) > -0.7) spots.push([x, z]); }
    const wood = new T.InstancedMesh(pineTree('#24457a', '#2c5288', '#1f2550'), toon(), 60), mx = new T.Matrix4(), q = new T.Quaternion(); spots.forEach(([x, z], i) => { const s = 0.9 + r() * 1.1; wood.setMatrixAt(i, mx.compose(V(x, top(x, z) - 0.03, z), q, V(s, s, s))); }); wood.castShadow = true; scene.add(wood);

    // someone looking up, a tent, a telescope
    const put = (m, x, z, turn = 0) => { m.position.set(x, top(x, z), z); m.rotation.y = turn; scene.add(m); return m; };
    put(person('#ff8c7a', '#ffe9b8'), 0.25, 2.6, 3.4).scale.setScalar(1.15);
    const scope = put(solid([paint(new T.CylinderGeometry(0.07, 0.05, 0.7, 8).rotateX(-0.95).translate(0, 0.62, -0.06), '#e6e4ff'), ...[0, 2.1, 4.2].map(a => paint(new T.CylinderGeometry(0.014, 0.014, 0.62, 4).rotateZ(0.32).translate(0.1, 0.29, 0).rotateY(a), '#b9b6e6'))]), 0.8, 2.35, -0.3);
    const tent = put(new T.Mesh(new T.ConeGeometry(0.72, 0.95, 4, 1).rotateY(Math.PI / 4).scale(1.15, 1, 0.9).translate(0, 0.44, 0), new T.MeshStandardMaterial({ color: '#ffb35c', emissive: '#ff8a3a', emissiveIntensity: 0.95, flatShading: true })), -1.5, 2.3, 0.35);
    const lamp = new T.PointLight('#ff9a4a', 9, 7, 1.6); lamp.position.set(-1.1, top(-1.1, 3) + 0.55, 3.2); scene.add(lamp);
    const halo = glow('#ff9a4a', 4.6, 0.35); halo.position.set(-1.5, top(-1.5, 2.3) + 0.5, 2.2); scene.add(halo);

    // the lattice
    const nodes = MODELS.filter(m => AT[m.id]).map(m => {
      const s = glow('#ffffff', 1.6); scene.add(s);
      const g = tag(`<button type="button" id="star-${m.id}">${SHORT[m.id] ?? m.title}</button>`, V(0, 0, 0), 'star'); g.el.firstChild.addEventListener('click', () => pick(m.id));
      return { m, s, g, at: V(0, 0, 0), on: false, size: 1.2 };
    });
    const web = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: '#b9c0ff', transparent: true, opacity: 0.16, fog: false, toneMapped: false }));
    const path = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#ffd9e6', transparent: true, opacity: 0.8, fog: false, toneMapped: false, side: T.DoubleSide, depthWrite: false })); path.frustumCulled = web.frustumCulled = false; scene.add(web, path);
    const spark = glow('#ffffff', 1.9); scene.add(spark);
    let problem = PROBLEMS[0], chosen = null, route = [], began = 0, clock = 0;

    function layout(W, H, pads) {
      const wide = W >= 900, L = wide ? pads.left + 30 : 8, Rr = W - (wide ? 50 : 8), Tt = wide ? 56 : pads.top + 6, B = H * (wide ? 0.6 : 0.72), ray = V(0, 0, 0), dir = V(0, 0, 0);
      camera.getWorldDirection(dir);
      const world = (x, y) => { ray.set(x / W * 2 - 1, 1 - y / H * 2, 0.5).unproject(camera).sub(camera.position).normalize(); return ray.clone().multiplyScalar(FAR / ray.dot(dir)).add(camera.position); };
      const below = wide ? 22 : 17;
      nodes.forEach(n => { const [u, v] = AT[n.m.id][wide ? 0 : 1], x = L + (Rr - L) * u, y = Tt + (B - Tt) * v; n.at.copy(world(x, y)); n.s.position.copy(n.at); n.g.at.copy(world(x, y + below)); n.xy = [x, y]; });
      unit = world(1, 0).distanceTo(world(0, 0));
      const near = []; nodes.forEach((a, i) => nodes.map((b, j) => [Math.hypot(a.xy[0] - b.xy[0], a.xy[1] - b.xy[1]), j]).filter(([, j]) => j !== i).sort((x, y) => x[0] - y[0]).slice(0, 3).forEach(([, j]) => near.push(a.at, nodes[j].at)));
      web.geometry.dispose(); web.geometry = new T.BufferGeometry().setFromPoints(near); trace();
    }
    let unit = 0.05;
    function trace() { // a short path through the lit stars, drawn as thin ribbons that stop short of each star
      const left = nodes.filter(n => n.on); route = []; if (!left.length || !left[0].xy) return;
      let at = left.sort((a, b) => a.xy[0] - b.xy[0]).shift(); route.push(at);
      while (left.length) { left.sort((a, b) => Math.hypot(a.xy[0] - at.xy[0], a.xy[1] - at.xy[1]) - Math.hypot(b.xy[0] - at.xy[0], b.xy[1] - at.xy[1])); at = left.shift(); route.push(at); }
      const v = [], n = V(0, 0, 0), view = V(0, 0, 0); camera.getWorldDirection(view);
      for (let i = 1; i < route.length; i++) { const a = route[i - 1].at, b = route[i].at, d = b.clone().sub(a), len = d.length(); d.normalize(); n.crossVectors(d, view).normalize().multiplyScalar(unit * 0.8); const s = a.clone().addScaledVector(d, Math.min(len * 0.3, unit * 11)), e = b.clone().addScaledVector(d, -Math.min(len * 0.3, unit * 11)); for (const k of [[s, 1], [s, -1], [e, 1], [s, -1], [e, -1], [e, 1]]) v.push(k[0].x + n.x * k[1], k[0].y + n.y * k[1], k[0].z + n.z * k[1]); }
      path.geometry.dispose(); path.geometry = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(v, 3));
    }
    const out = readout(dock);
    const link = m => `<a href="#${m.id}">Open ${m.title}</a>`;
    function pick(id) { chosen = id; nodes.forEach(n => n.g.el.classList.toggle('chosen', n.m.id === id)); const m = MODELS.find(x => x.id === id), why = problem.uses[id]; out.innerHTML = `<b>${m.title}</b> ${why ?? 'This one stays dark for this problem.'} ${link(m)}`; }
    function choose(id) {
      problem = PROBLEMS.find(x => x.id === id); nodes.forEach(n => { n.on = !!problem.uses[n.m.id]; n.g.el.classList.toggle('lit', n.on); }); began = clock; trace(); pick(nodes.find(n => n.on).m.id);
      const list = document.getElementById('extra'); list.hidden = false; list.innerHTML = `<h2>${problem.label}</h2><dl>${nodes.filter(n => n.on).map(n => `<div><dt>${n.m.title}</dt><dd>${problem.uses[n.m.id]}</dd></div>`).join('')}</dl>`;
    }
    choices(dock, 'Bring a problem', PROBLEMS.map(x => [x.id, x.label]), problem.id, choose); dock.append(out);
    frame(9.5, 6.8, V(0, 3.0, 2), V(0, -0.13, 1), [0.12, 0.05]); choose(problem.id);
    return {
      layout,
      update(dt, t) {
        clock = t; lake.tick(t);
        nodes.forEach((n, i) => { const to = n.on ? 58 : 20; n.size += (to - n.size) * (reduce ? 1 : 1 - Math.exp(-5 * dt)); n.s.scale.setScalar(unit * n.size * (1 + (n.on ? 0.08 : 0.15) * Math.sin(t * 2 + i * 1.7))); n.s.material.color.set(n.m.id === chosen ? '#ff9fc0' : n.on ? '#ffe8d6' : '#aab4ff'); });
        spark.visible = !reduce && route.length > 1; if (spark.visible) { const u = ((t - began) * 0.7) % (route.length - 1), i = Math.floor(u); spark.position.lerpVectors(route[i].at, route[i + 1].at, u - i); spark.scale.setScalar(unit * 26); }
        lamp.intensity = 9 + Math.sin(t * 7) * 0.6 + Math.sin(t * 11.3) * 0.5;
      },
      dispose() { document.getElementById('extra').hidden = true; },
    };
  },
};
