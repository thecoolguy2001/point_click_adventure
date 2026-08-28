# Blackwood Manor

A gothic **point-and-click adventure** for the browser. You wake locked inside a
dead man's mansion, lit by a single guttering candle, and must work a chain of
puzzles to reach the bolted front door.

Built with **vanilla HTML, CSS, and JavaScript** — no build step, no
dependencies, no image assets. Every room is drawn in **inline SVG** and lit
with CSS.

## Play

Open `index.html` in any modern browser. That's it.

```sh
open index.html        # macOS
```

## How to play

- **Click** anything to examine or pick it up.
- **Click an item** in your pockets to hold it, then **click where to use it**.
- **Click two items together** to combine them (some things only work as a pair).

> Hint: the cellar is pitch black. You'll want a light that lasts.

## What's under the hood

- Data-driven rooms: each scene is an SVG-returning function gated on game flags,
  re-rendered on every interaction.
- Inventory with select-to-use and item combining.
- A darkness "gate" that re-lights the cellar once you have a flame.
- Typewriter narrator, iris room transitions, drifting fog, a flickering
  candlelight vignette, and an SVG film-grain overlay.
- Optional synthesised ambient drone (Web Audio — no audio files).

## Files

| File | Purpose |
|------|---------|
| `index.html` | Screens (title / game / win) and HUD structure |
| `style.css`  | Gothic theme, atmosphere overlays, animations |
| `game.js`    | Engine: rooms, items, puzzle logic, interactions |

