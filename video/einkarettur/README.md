# SVIF einkaréttur – útskýringarmyndband

3D explainer video (Icelandic, 1920×1080, 30 fps, ~2:33) for companies about SVIF, the book for
expecting parents: who we are, what we do (design, print and deliver to every expecting parent, so
your company is the first they see), how SVIF works (a page, up to three companies per category),
what exclusivity (einkaréttur) is, why it pays off and how bidding works. "SVIF" is a placeholder name.

Built with three.js (rendered headless in Chromium via Playwright) plus an HTML text layer.
Everything is timed to a 110 BPM grid (`B(bar, beat)` in `lib.js`), and the soundtrack
(`audio.py`) is generated from the same timeline, so cuts and pops land on the beat.

## Files

| File | What it is |
| --- | --- |
| `story.js` | The whole script: every scene, text line, price and camera move. Edit this. |
| `intro.js` | The 15-second opening: expecting couple, 54 category tiles flying into the book, page flips through discount pages, book closes. |
| `deals.js` | The six discount pages the book flips through. |
| `adpage.js` | Your company's ad page in the "first they see" scene. |
| `icons.js` | Flat icons used on shop signs and pages (clothes, pram, toy, swim, camera…). |
| `lib.js` | Engine: easing, keyframes, text animation, 3D models (shops, book, crown…). |
| `index.html` | Fonts and text styles. |
| `audio.py` | Original music + sound effects, generated from `events.json` (arrangement hints come from `MUSIC` in `story.js`). |
| `render.js` / `render_all.sh` | Frame renderer and full render (4 parallel workers). |
| `stills.js` / `sheet.sh` | Render single frames to check a layout, e.g. `node stills.js out b11.3 b26.2`. |

## Render

```bash
npm install
./render_all.sh            # → einkarettur_svif.mp4 (~15–20 min on 4 CPU cores)
```

The video shows no page price. The only amounts are the example bids (45/50/55 þús.) in the
bidding example. Up to three companies per category; the highest bid after the deadline wins
exclusivity for 3 months. Companies are shown as shops with category icons.
