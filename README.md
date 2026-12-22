# G0617: Herbarium Quadrupole

A bioluminescent botanical puzzle game built with HTML5 Canvas, vanilla JavaScript, and CSS. Command four flora control points to steer drifting ions through winding glass pathways, master reversing ebb & flood currents, and evade toxic spore contamination across 10 conservatory levels.

## Conservatory Backgrounds & Themes

The game features layered Victorian glasshouse backgrounds both in the UI shell (arched dome framing, geometric lattice, diagonal sunbeams, fern silhouettes, and animated ambient particles) and baked onto the HTML5 Canvas per level (skylight dome ribs, foliage silhouettes, vines, specular glass tube highlights, and theme-aware floating motes).

Choose from **6 conservatory themes** via the **Themes** button on the Main Menu, Level Select, Gameplay HUD, or Pause modal—or press **`T`** anytime to cycle live:

| Theme | Icon | Atmosphere | Ambient Particles |
| --- | --- | --- | --- |
| **Emerald Conservatory** | 🌿 | Classic moss & jade bioluminescent glasshouse | Floating pollen |
| **Sakura Atrium** | 🌸 | Twilight cherry blossom pavilion | Drifting rose petals |
| **Amber Autumn** | 🍂 | Golden-hour honey & copper glasshouse | Falling leaves |
| **Midnight Moonpool** | 🌙 | Deep indigo aquatic grotto | Rising bubbles |
| **Frost Orchidarium** | ❄️ | Alpine crystal conservatory dusted with rime | Frost crystals |
| **Solaris Desert Dome** | 🌵 | Sun-baked terracotta dome with jade glass | Warm dust motes |

All 6 themes are persisted in `localStorage` alongside your level progress and ambient particles toggle.

## Controls

| Action | Input |
| --- | --- |
| Steer Ion | `WASD`, Arrow Keys, or on-screen Flora buttons |
| Pause / Resume | `P` or `Esc` |
| Restart Level | `R` |
| Cycle Theme | `T` |
| Toggle Sound | `M` |

## Running Locally

```bash
node server.js
```

Or open `index.html` directly in any modern browser.
