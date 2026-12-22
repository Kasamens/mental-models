// Days 7, 14 and 21. A ring of standing stones, one for each model: name the right one and it rises out of the ground.
import { T, V, rng, noise, fbm, clamp, smooth, damp, paint, solid, terrain, scatter, roundTree, pineTree, rockGeo, person, cloud, ridge, glow, rod, box, readout, lerp, el } from './engine.js';
import { MODELS } from './content.js';
import { REVIEWS } from './review-data.js';

const NAME = Object.fromEntries(MODELS.map(m => [m.id, m.title])), DAY = Object.fromEntries(MODELS.map(m => [m.id, m.day])), link = id => `<a href="#${id}">${NAME[id]}</a>`;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const IDLE = 1.35, UP = 3.1, DOWN = 0.22, DIM = 0.95, land = (x, z) => 0.04 * fbm(x, z) + smooth(8, 26, Math.hypot(x * 0.65, z)) * (0.8 + 4 * Math.max(0, 0.25 + fbm(x * 0.09, z * 0.09)));
const KIND = {
  'week-1-review': { grass: ['#6cc07a', '#a6dc84'], ring: '#e8d9b0', tree: ['#3f9a68', '#74c47a', '#7a5540'], hills: ['#a5d3dc', '#7fbcae'], bloom: ['#ffffff', '#ffd84a', '#ff8fb0'], stone: '#8fa6b8',
    look: { top: '#2f8fd0', mid: '#8fd4ec', low: '#f2f8dc', disc: '#ffffff', discAt: [0.4, 0.6, -1], hemi: ['#f0faff', '#7fae78', 1.9], sun: '#fff4d0', sunPower: 2.9, sunAt: [0.45, 0.95, 0.5] } },
  'week-2-review': { grass: ['#d3a848', '#ecce72'], ring: '#f3dfae', tree: ['#c06a34', '#e39a3f', '#6b4632'], hills: ['#eebc84', '#d3935c'], bloom: ['#fff3cf', '#e8603c', '#c83f5a'], stone: '#a89684',
    look: { top: '#7fb0d0', mid: '#ffd694', low: '#fff0c4', disc: '#fff8dc', discAt: [-0.35, 0.2, -1], hemi: ['#fff1d4', '#a87a3c', 1.8], sun: '#ffd08a', sunPower: 3, sunAt: [-0.75, 0.5, 0.45] } },
  'final-review': { grass: ['#7f8fb8', '#b3a8cc'], ring: '#e6cfd8', tree: ['#4f5f96', '#8a80b4', '#453a68'], hills: ['#c3a3cc', '#9684b8'], bloom: ['#ffffff', '#ffd0a8', '#f7a0b8'], stone: '#8a88ac', mist: true,
    look: { top: '#5a62ae', mid: '#e0a8cc', low: '#ffe2bc', disc: '#fff6da', discAt: [0.24, 0.07, -1], discSize: 0.9975, hemi: ['#ffe6f0', '#7468a4', 1.8], sun: '#ffd9b4', sunPower: 2.5, sunAt: [0.6, 0.5, 0.4] } },
};

const make = id => {
  const K = KIND[id], { questions, fixed } = REVIEWS[id], N = questions.length, n = fixed ? 6 : 4, cols = n / 2;
  return { look: { shadow: 10, fogNear: 24, fogFar: 85, ...K.look }, build({ scene, camera, canvas, dock, frame, tag }) {
    scene.add(terrain({ w: 80, d: 60, z: -13, nx: 150, nz: 112, height: land, shade: (x, y, z, s, c) => { const r = Math.hypot(x * 0.78, z * 1.12); c.set(K.grass[0]).lerp(new T.Color(K.grass[1]), clamp(0.5 + fbm(x * 0.3, z * 0.3) * 1.5)); if (r < 5.5 && r > 5 - 0.3 * noise(x * 2, z * 2)) c.lerp(new T.Color(K.ring), 0.75); } }));
    scene.add(ridge(-110, 0, 18, K.hills[0], 6, 340, 0.035), ridge(-75, -1, 10, K.hills[1], 13, 290, 0.055), scatter((id === 'final-review' ? pineTree : roundTree)(...K.tree), 100, 5, r => { const x = (r() - 0.5) * 50, z = -7 - r() * 22; return [x, land(x, z) - 0.05, z, 1.7 + r() * 1.6]; }), scatter(rockGeo(K.stone, 5), 26, 8, r => { const x = (r() - 0.5) * 24, z = 5 - r() * 13; return Math.hypot(x * 0.78, z) < 6.2 ? null : [x, land(x, z), z, 0.12 + r() * 0.3]; }));
    K.bloom.forEach((c, i) => { const m = scatter(solid([paint(rod(0.012, 0.012, 0.2, 3, 0, 0.1, 0), '#6f9a58'), paint(new T.IcosahedronGeometry(0.055, 0).translate(0, 0.22, 0), c)]).geometry, 190, 20 + i, r => { const x = (r() - 0.5) * 26, z = 6 - r() * 14; return Math.hypot(x * 0.78, z * 1.12) < 5.6 ? null : [x, land(x, z), z, 0.8 + r() * 0.7]; }); m.castShadow = false; scene.add(m); });
    [[-9, 9, -26], [8, 10, -30]].forEach(([x, y, z], i) => { const c = cloud(i + 70, K.ring); c.position.set(x, y, z); c.scale.setScalar(2); scene.add(c); });
    const mist = K.mist ? Array.from({ length: 9 }, (_, i) => { const g = glow('#ffe6f0', 9, 0.16); g.material.blending = T.NormalBlending; g.scale.y = 1.5; g.position.set(-14 + i * 3.6, 0.5, -5.5 - (i % 3) * 2.5); scene.add(g); return g; }) : [];
    // stones: a tall rough block, buried so far that only `h` of it shows
    const r = rng(id.length), idle = new T.Color(K.stone), good = new T.Color('#f2b632'), bad = new T.Color('#c8283f'), dull = new T.Color(K.stone).lerp(new T.Color(K.grass[0]), 0.45);
    const stones = Array.from({ length: n }, (_, i) => {
      const g = new T.CylinderGeometry(0.5, 0.68, 3.4, 7, 4), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k), f = 1 + 0.16 * noise(p.getX(k) * 2 + i * 7, y * 1.3 + p.getZ(k)); p.setXYZ(k, p.getX(k) * f, y + (y > 1.6 ? p.getX(k) * 0.35 * (i % 2 ? 1 : -1) : 0), p.getZ(k) * f * 0.72); } g.computeVertexNormals();
      const m = new T.Mesh(paint(g, '#ffffff', 0.12), new T.MeshStandardMaterial({ vertexColors: true, color: K.stone, roughness: 0.95, flatShading: true, emissive: '#ffb020', emissiveIntensity: 0 })); m.castShadow = m.receiveShadow = true; m.userData.i = i; m.rotation.y = r() * 0.8 - 0.4;
      const c = i % cols, back = i < cols; m.position.set((c - (cols - 1) / 2) * (cols === 3 ? 3.5 : 4.4) * (back ? 0.94 : 1.06), 0, back ? -2.5 : 1.7); scene.add(m); const t = tag('', V(m.position.x, 0, m.position.z + 0.1)), h = glow('#ffc84a', 5, 0); h.position.set(m.position.x, 1.8, m.position.z - 0.4); scene.add(h); return { m, t, h: 0.01, to: IDLE, halo: h, lit: 0, id: null, col: idle };
    });
    // one lamp for each question, along the front of the ring
    const lamps = questions.map((_, i) => { const x = (i - (N - 1) / 2) * 0.86, z = 4.7 - Math.abs(x) * 0.09, post = solid([paint(rod(0.035, 0.05, 0.42, 5, 0, 0.21, 0), '#6b4a3a'), paint(box(0.26, 0.05, 0.26, 0, 0.43, 0), '#6b4a3a')]); post.position.set(x, 0, z); const bulb = new T.Mesh(new T.IcosahedronGeometry(0.13, 1), new T.MeshBasicMaterial({ color: K.stone, toneMapped: false })), g = glow('#ffffff', 1.2, 0); bulb.position.set(x, 0.58, z); g.position.copy(bulb.position); scene.add(post, bulb, g); return { bulb, g }; });
    const you = person('#e8604c', '#fff0b8'); you.scale.setScalar(1.35); scene.add(you);

    const ask = el('p', 'ask'), picks = el('div', 'picks'), text = readout(dock), on = el('button', 'act', ''); ask.setAttribute('aria-live', 'polite'); picks.setAttribute('role', 'group'); picks.setAttribute('aria-label', 'Which model is it?'); on.type = 'button'; dock.append(ask, picks, text, on);
    let order, at, picked, score, missed, opts;
    const label = (s, cls = '') => { s.t.el.innerHTML = `<b>${NAME[s.id]}</b>`; s.t.el.classList.toggle('miss', cls === 'miss'); };
    function pose() { picked = null; const q = order[at]; opts = fixed ?? shuffle([...q.opts, q.a]); ask.innerHTML = `<small>Question ${at + 1} of ${N}</small>${q.q}`; picks.replaceChildren(...opts.map((o, i) => { const b = el('button', '', NAME[o]); b.type = 'button'; b.addEventListener('click', () => answer(i)); return b; }));
      stones.forEach((s, i) => { s.id = opts[i]; s.to = IDLE; s.col = idle; s.lit = 0; label(s); }); text.innerHTML = 'Which model is it? Pick a stone or a name.'; on.hidden = true; }
    function answer(i) { if (picked != null || at >= N) return; picked = i; const q = order[at], ok = opts[i] === q.a; ok ? score++ : missed.add(q.a); const L = lamps[at]; L.bulb.material.color.set(ok ? '#ffd45a' : '#e0304a'); L.g.material.color.set(ok ? '#ffb52e' : '#ff3048'); L.g.material.opacity = 0.9;
      stones.forEach((s, k) => { const right = s.id === q.a; s.to = right ? UP : k === i ? DOWN : DIM; s.col = right ? good : k === i ? bad : dull; s.lit = right ? 1 : 0; label(s, k === i && !right ? 'miss' : ''); });
      [...picks.children].forEach((b, k) => { b.disabled = true; b.className = opts[k] === q.a ? 'right' : k === i ? 'wrong' : ''; }); text.innerHTML = `<b>${ok ? 'Right.' : `Not quite. It’s ${NAME[q.a]}.`}</b> ${q.why} Go back to ${link(q.a)}.`; on.textContent = at + 1 < N ? 'Next question' : 'See your score'; on.hidden = false; on.focus({ preventScroll: true }); }
    function finish() { ask.innerHTML = `<small>Done</small>You got ${score} of ${N}.`; picks.replaceChildren(); stones.forEach(s => { const m = missed.has(s.id); s.to = m ? DOWN : IDLE * 1.3; s.col = m ? bad : good; s.lit = m ? 0 : 0.4; label(s, m ? 'miss' : ''); }); text.innerHTML = missed.size ? `Worth another look: ${[...missed].map(link).join(', ')}.` : 'A clean sweep. Come back later and the questions arrive in a new order.'; on.textContent = 'Try again'; on.hidden = false; }
    function start() { order = shuffle(questions); at = score = 0; missed = new Set(); lamps.forEach(l => { l.bulb.material.color.set(K.stone); l.g.material.opacity = 0; }); pose(); }
    on.addEventListener('click', () => { if (at >= N) return start(); at++; at < N ? pose() : finish(); }); start();
    // the stones answer to a click too, but not to the end of a drag
    const ray = new T.Raycaster(), p = new T.Vector2(); let down = null; const hit = e => { const b = canvas.getBoundingClientRect(); ray.setFromCamera(p.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), camera); return ray.intersectObjects(stones.map(s => s.m))[0]?.object.userData.i; };
    const press = e => { down = [e.clientX, e.clientY]; }, click = e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const i = hit(e); if (i != null) answer(i); }, move = e => { canvas.style.cursor = picked == null && at < N && hit(e) != null ? 'pointer' : ''; };
    canvas.addEventListener('pointerdown', press); canvas.addEventListener('click', click); canvas.addEventListener('pointermove', move);
    frame(cols === 3 ? 12.6 : 11.8, 8.8, V(0, K.mist ? 2.3 : 1.7, 0.4), V(0, K.mist ? 0.2 : 0.3, 1), [0.45, 0.16]);
    return { update(dt, t) {
      const k = damp(5, dt); stones.forEach(s => { s.h = lerp(s.h, s.to, k); s.m.position.y = s.h - 1.7; s.m.material.color.lerp(s.col, k); s.m.material.emissiveIntensity = lerp(s.m.material.emissiveIntensity, s.lit * 0.3, k); s.halo.material.opacity = lerp(s.halo.material.opacity, s.lit * 0.55, k); s.halo.position.y = s.h * 0.6; s.t.at.y = s.h + 0.62; });
      const l = lamps[Math.min(at, N - 1)].bulb.position; you.position.x = lerp(you.position.x, l.x, damp(3, dt)); you.position.z = l.z - 0.55; you.rotation.y = Math.PI; mist.forEach((m, i) => { m.position.x += dt * (0.12 + i % 3 * 0.05); if (m.position.x > 17) m.position.x -= 34; });
    }, dispose() { canvas.removeEventListener('pointerdown', press); canvas.removeEventListener('click', click); canvas.removeEventListener('pointermove', move); canvas.style.cursor = ''; } };
  } };
};
export const worlds = Object.fromEntries(Object.keys(KIND).map(id => [id, make(id)]));
export const BODY = Object.fromEntries(Object.entries(REVIEWS).map(([id, r]) => [id, r.body.replace(/>Day \d+: /g, '>')]));
