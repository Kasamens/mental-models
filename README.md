# Mental Models

**A 3-week plan, one mental model a day, each taught through a small interactive 3D world.**
Live: **[kasamens.github.io/mental-models](https://kasamens.github.io/mental-models/)**

Reading about a mental model is easy; using one is harder. Each day here gives you a scene to poke at. For example, you take a $600/kWh battery pack apart into its raw materials, then rebuild it to see what it should really cost (first principles).

## The plan

| Week | Theme | Models |
|---|---|---|
| 1 | The core six | First principles, inversion, second-order thinking, opportunity cost, circle of competence, the map is not the territory |
| 2 | Better decisions | Probabilistic thinking, Occam's razor, Hanlon's razor, sunk cost fallacy, margin of safety, incentives |
| 3 | How things grow and connect | Compounding, feedback loops, leverage, bottlenecks, regret minimization, the latticework |

Each week ends with a **review day**: a quiz where you identify which model fits a situation.

The three weeks run as one day of light. Day 1 is first light, day 8 is noon, day 20 is night, and the final review is the next sunrise.

## How it's built

- **Plain HTML, CSS and JavaScript modules:** no framework and no build step, hosted on GitHub Pages.
- **Three.js 0.170** and the two fonts (Young Serif and Figtree) are served from this repo, so nothing loads from a CDN. If WebGL isn't available, the explainers still work.
- **One file per world:** each `js/<model-id>.js` exports `{ look, build }`. `look` sets the sky, sun and fog; `build` makes the scene and its controls. Worlds load only when you open them.
- **A shared stage:** `js/engine.js` handles rendering, camera framing, overlay labels, controls and small props, and cleans up when you switch days.
- The hour of the day sets the page's colours, and the site respects `prefers-reduced-motion`.

```
index.html          shell and styles
js/main.js          the order of the days, their colours, navigation
js/engine.js        shared Three.js stage, controls and props
js/content.js       the written explainers
js/review.js        the three review days (questions in review-data.js)
js/<model-id>.js    one world per model
```

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Built with

Designed and built with [Claude Code](https://claude.com/claude-code), using AI-assisted development for the engine and scenes, with the content and interactions reviewed by hand.
