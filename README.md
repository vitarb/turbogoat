# TurboGoat

![TurboGoat gameplay screenshot](screenshot.png)

**TurboGoat** is a zero-dependency alpine jetpack arcade game built with HTML5 Canvas, vanilla ES modules, and synthesized Web Audio.

Hold to fire the rocket and climb, release to dive, collect **6 lightning bolts** to ignite **Turbo**, and smash straight through ice spires on a 12,000 px sprint to the finish line.

## Controls

| Action | Input |
| --- | --- |
| Climb / Dive | Hold / release `Space`, `W`, `↑`, mouse button, or touch |
| Pause / Resume | `P` or `Esc` |
| Restart | `R` |
| Mute / Unmute | `M` |

## Scoring & Medals

- **Bolt pickup:** `+100` pts (6 bolts charge Turbo for `2.2 s`)
- **Ice smash (during Turbo):** `+250` pts
- **Medals:** Bronze `2,000` · Silver `4,000` · Gold `6,000`

## Run Locally

With [just](https://github.com/casey/just):

```bash
just play
```

Or serve directly over HTTP (ES modules require a local server):

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Tests

Requires Node.js:

```bash
just test   # or: node --test game.test.js
```

## License & Credits

- Code & artwork: [MIT License](LICENSE).
- Bundled typography: [Barlow](https://github.com/jpt/barlow) (SIL Open Font License 1.1; licenses included in `fonts/`).
