// Page around the stage: eighteen hours on one day's arc, the control panel, and the reading below.
import { createStage, reduce, clamp } from './engine.js';
import { BODY } from './content.js';

// hues: ink on the picture, deep strip, page, text, accent, sun. The hour decides them, not the viewer's theme.
const WORLDS = [
  ['first-principles', 1, 'First light', 'First principles', 'Strip a problem down to what is actually true, then build up from there instead of copying how it is usually done.', '#33265c #4a3a78 #fdeae2 #33265c #b8353f #ffd08a #f3b6c0'],
  ['inversion', 2, 'Sunrise', 'Inversion', 'Instead of asking how to succeed, ask what would guarantee failure, then avoid those things.', '#1f3d6b #2f5a8f #f6f7ff #1f3558 #c42f3a #ffd98a #a6d8ea'],
  ['second-order-thinking', 3, 'Early morning', 'Second-order thinking', 'Every action has consequences, and those consequences have consequences. Keep asking “and then what?”', '#ffffff #14585c #f8faea #17423c #b3203a #fff0a0 #17777f'],
  ['opportunity-cost', 4, 'Morning', 'Opportunity cost', 'The real cost of a choice is the best thing you gave up to make it.', '#0f3554 #1c5f8a #ffffff #14364f #c8402f #ffe27a #94d3f3'],
  ['circle-of-competence', 5, 'Mid-morning', 'Circle of competence', 'Know what you really know, and act differently inside that circle than outside it.', '#123f4a #1f5f66 #f6faf4 #173f45 #c62f38 #fff3b8 #cfeaea'],
  ['map-territory', 6, 'Late morning', 'The map is not the territory', 'Every model, plan or number is a simplification of reality. Useful, but never the thing itself.', '#ffffff #0f4a6b #ffffff #17324a #c93a22 #ffe27a #1c8fc0'],
  ['week-1-review', 7, 'Almost noon', 'Week 1 review', 'Six models in, the hard part is recognising which one a situation calls for. Practise on six short scenarios.', '#123a5a #1f5c7a #f6fbf2 #14384a #b8303f #ffe46a #9fdcec'],
  ['probabilistic-thinking', 8, 'Noon', 'Probabilistic thinking', 'Any one outcome is noise. The pattern over many is something you can plan on.', '#ffffff #0c4f86 #fff6e2 #143a5c #c4480c #ffe04a #1b74b8'],
  ['occams-razor', 9, 'Just after noon', 'Occam’s razor', 'When several explanations fit the facts, prefer the one that needs the fewest assumptions. Every extra one is another way to be wrong.', '#0f3a56 #235c49 #fbfdf0 #173c3a #b8362a #ffe66b #a6dcec'],
  ['hanlons-razor', 10, 'Early afternoon', 'Hanlon’s razor', 'Never attribute to malice that which is adequately explained by stupidity.', '#173a5c #274a75 #fff7e8 #20364f #c22338 #ffe08a #bfe0e6'],
  ['sunk-cost-fallacy', 11, 'Mid-afternoon', 'Sunk cost fallacy', 'Money and time already spent are gone whatever you do next. Only future costs and future value count.', '#143f42 #1d5450 #fbf6de #1c3f3c #b2432a #ffdf70 #bfe0c8'],
  ['margin-of-safety', 12, 'Afternoon', 'Margin of safety', 'Build a buffer between what you expect and what would break you. Your estimates will sometimes be wrong in the bad direction.', '#4a1c1c #6e2a26 #fff0e0 #4a2020 #b8321e #ffd35c #f3cfa4'],
  ['incentives', 13, 'Later afternoon', 'Incentives', 'People do what they’re rewarded for, not what you meant. Change the reward and you change the behaviour.', '#3d2713 #5a3a1c #fff3d6 #40290f #a8301c #ffcf4a #ffd9a0'],
  ['week-2-review', 14, 'Low sun', 'Week 2 review', 'Week 2 was about deciding well under uncertainty. Six scenarios: name the model at the heart of each.', '#4a2a18 #6b3f1f #fff3dc #43270f #b0302a #ffc850 #ffdc9a'],
  ['compounding', 15, 'Late afternoon', 'Compounding', 'When growth is added to the base, next year’s growth is bigger. It looks flat for years, then bends upward.', '#43203a #5b2a45 #ffe3c6 #3f2036 #b92c14 #ffc35c #f7b08c'],
  ['feedback-loops', 16, 'Sunset', 'Feedback loops', 'A system’s output feeds back into its input. Balancing loops pull it toward a target; reinforcing loops push it further away.', '#ffffff #4a2560 #5a2f66 #ffeef0 #ffc061 #ffb45c #a8456f dark'],
  ['leverage', 17, 'Dusk', 'Leverage', 'It matters more where you push than how hard you push.', '#ffffff #251d52 #33276a #f4ecff #ffd166 #ff9e8f #8d4c95 dark'],
  ['bottlenecks', 18, 'Blue hour', 'Bottlenecks', 'A system can produce no faster than its slowest step, so improving anything else just moves the pile.', '#ffffff #151c48 #202a60 #ecefff #ffb14a #ffb98a #3a4a94 dark'],
  ['regret-minimization', 19, 'Moonrise', 'Regret minimization', 'Picture yourself at 80 looking back, and choose the path you’ll regret least. It’s usually the one where you tried.', '#ffffff #10163f #1b2457 #e9ecff #ff9a7a #f3ecff #39478f dark'],
  ['latticework', 20, 'Night', 'The latticework', 'No single model is enough. Bring a problem, and the useful ones light up together.', '#ffffff #0b1036 #121a4e #e8eaff #ff9fc0 #e9e4ff #1a2360 dark'],
  ['final-review', 21, 'First light again', 'Final review', 'Three weeks, eighteen models. Ten scenarios from across all of them, each with four plausible answers.', '#2f2a5c #453d80 #fdf0f0 #2f2a5c #b8303f #ffe0a0 #e6bcd8'],
].map(([id, day, hour, name, line, hues]) => { const [ink, deep, page, text, accent, orb, sky, dark] = hues.split(' '); return { id, day, hour, name, line, dark, hues: { ink, deep, page, text, accent, orb, sky } }; });

// Without WebGL the explainers still work; the picture is replaced by a line that says so.
function makeStage() { try { return createStage(document.getElementById('scene'), document.getElementById('labels')); } catch (e) { console.error(e); return { pads: {}, resize() {}, show() { throw e; } }; } }
const $ = id => document.getElementById(id), stage = makeStage(), wide = matchMedia('(min-width: 900px)'), LAST = WORLDS.length - 1;
const across = i => (i + 0.5) / WORLDS.length, up = u => 4 * u * (1 - u);
let current = -1, sunAt = null, turn = 0;

$('stops').innerHTML = WORLDS.map((w, i) => `<a href="#${w.id}" id="stop-${w.id}" aria-label="Day ${w.day}: ${w.name}" style="--u:${across(i)};--up:${up(across(i))}"><i></i><span>${w.day}</span></a>`).join('');
const WEEKS = [['The core six', 1, 7], ['Better decisions', 8, 14], ['How things grow and connect', 15, 21]];
$('list').innerHTML = WEEKS.map(([t, a, b], n) => `<section><h3>Week ${n + 1}: ${t.toLowerCase()}</h3><ol>${WORLDS.filter(w => w.day >= a && w.day <= b).map(w => `<li><a href="#${w.id}"><i style="background:linear-gradient(${w.hues.sky}, ${w.hues.deep})"><b style="background:${w.hues.orb}"></b></i><span><b>${w.name}</b>Day ${w.day}, ${w.hour.toLowerCase()}</span></a></li>`).join('')}</ol></section>`).join('');

function moveSun(i) {
  const to = across(i), from = sunAt ?? to, t0 = performance.now(), set = u => { sunAt = u; $('sun').style.setProperty('--u', u); $('sun').style.setProperty('--up', up(u)); };
  if (reduce || from === to) return set(to);
  (function go(now) { if (current !== i) return; const k = clamp((now - t0) / 1000), e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; set(from + (to - from) * e); if (k < 1) requestAnimationFrame(go); })(t0);
}
const caption = i => { const w = WORLDS[i]; $('caption').innerHTML = `<b>${w.name}</b><span>Day ${w.day}, ${w.hour.toLowerCase()}</span>`; };
function pads() { const r = $('head').getBoundingClientRect(), s = $('stage').getBoundingClientRect(); stage.pads.left = wide.matches ? r.right - s.left + 12 : 0; stage.pads.top = wide.matches ? 0 : r.bottom - s.top; }
function step(a, i) { a.toggleAttribute('hidden', !WORLDS[i]); if (WORLDS[i]) { a.href = '#' + WORLDS[i].id; a.setAttribute('aria-label', `${a.id === 'back' ? 'Earlier' : 'Later'}: ${WORLDS[i].name}`); } }

const file = w => w.id.endsWith('review') ? './review.js' : `./${w.id}.js`; // the three review days share one

async function open(i, lost) {
  const w = WORLDS[i], mine = ++turn, coming = import(file(w)); current = i; moveSun(i);
  const world = await coming.catch(e => (console.error(e), null)); if (mine !== turn) return;
  const root = document.documentElement; for (const k in w.hues) root.style.setProperty('--' + k, w.hues[k]); root.style.colorScheme = w.dark ? 'dark' : 'light'; root.dataset.world = w.id;
  $('title').textContent = w.name; $('line').textContent = lost ? `There’s no model called “${lost}”, so here’s day ${w.day}. ${w.line}` : w.line; caption(i); step($('back'), i - 1); step($('on'), i + 1);
  $('dock').replaceChildren(); $('extra').hidden = true; $('body').innerHTML = world?.BODY?.[w.id] ?? BODY[w.id];
  WORLDS.forEach((x, j) => { const a = $('stop-' + x.id); j === i ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  const n = WORLDS[(i + 1) % WORLDS.length]; $('next').href = '#' + n.id; $('next').style.cssText = `background:${n.hues.deep}`; $('next').innerHTML = `<span>${i < LAST ? `Next, day ${n.day}, ${n.hour.toLowerCase()}` : 'Back to first light'}</span><b>${n.name}</b>`;
  pads();
  try { stage.show(world.worlds?.[w.id] ?? world.default, $('dock')); } catch (e) { console.error(e); $('line').textContent += ' (The picture could not be drawn on this device.)'; }
  pads(); stage.resize(); $('veil').classList.remove('on');
  if (WORLDS[i + 1]) setTimeout(() => import(file(WORLDS[i + 1])).catch(() => {}), 1500);
}
function route(first) {
  const id = location.hash.slice(1), found = WORLDS.findIndex(w => w.id === id), i = Math.max(0, found); let lost = '';
  if (id && found < 0) { try { lost = decodeURIComponent(id); } catch { lost = id; } history.replaceState(null, '', '#' + WORLDS[0].id); } // so a reload or a shared link lands on a real day
  if (i === current) return;
  $('all').close?.();
  if (first) return open(i, lost);
  $('veil').classList.add('on'); setTimeout(() => { scrollTo(0, 0); open(i, lost); }, reduce ? 0 : 340);
}
addEventListener('hashchange', () => route(false));
addEventListener('keydown', e => { if (e.target.matches('input') || $('all').open) return; const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d && WORLDS[current + d]) location.hash = WORLDS[current + d].id; });
$('stops').addEventListener('pointerover', e => { const a = e.target.closest('a'); if (a) caption(WORLDS.findIndex(w => 'stop-' + w.id === a.id)); }); $('stops').addEventListener('pointerleave', () => caption(current));
$('stops').addEventListener('focusin', e => caption(WORLDS.findIndex(w => 'stop-' + w.id === e.target.id))); $('stops').addEventListener('focusout', () => caption(current));
$('menu').addEventListener('click', () => $('all').showModal()); $('shut').addEventListener('click', () => $('all').close());
$('all').addEventListener('click', e => { if (e.target === $('all') || e.target.closest('a')) $('all').close(); });
const ro = new ResizeObserver(() => { pads(); stage.resize(); }); ro.observe($('head')); ro.observe($('stage'));
window.stage = stage;
route(true); document.fonts?.ready.then(() => { pads(); stage.resize(); });
