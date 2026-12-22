# Segnali ferroviari

[segnali.giope.re](https://segnali.giope.re) turns the drawing of an Italian railway signal, as found on the
*piani schematici*, into OpenStreetMap tags. The page is in Italian, static, and has no build step: open `index.html`.

- Figures and their meaning: [I piani schematici](https://www.segnalifs.it/sfi/it/ac/N_schematici.htm)
- Tags: [OpenRailwayMap/Signals in Italy](https://wiki.openstreetmap.org/wiki/OpenRailwayMap/Signals_in_Italy)

## How the states are worked out

- A single steady light (`R`, `Y`, `G`) comes from the figure of the first light, which is always lit.
- Every aspect with more lights, or with blinking ones, needs its complementary symbol above or below the signal.
  The figure of a second light says which colours it can show, not which combinations exist.
- With the dot above the signal (yellow over yellow), yellow alone needs the upside down V too.
- A light that can never be off is part of every aspect.
- A symbol that the chosen lights cannot show is left out, with a warning.

Letters differ between the two worlds: on the plans `G` is yellow and `V` is green, in OSM `Y` is yellow and `G` is green.

| | Plan | OSM |
|---|---|---|
| Red over yellow | `R/G` | `R-Y` |
| Blinking yellow | `Gx` | `(Y)` |
| Yellow and green blinking together | `Gx/Vx` | `(Y-G)` |
| Yellow and green blinking in turn | `Gx./Vx.` | `(Y)-(G)` |

## Files

- `data.js`: figures, symbols, the 15 aspects, tag values
- `logic.js`: from the figure to states and tags, without touching the page
- `script.js`, `index.html`, `style.css`: the page. Raise the `?v=` numbers in `index.html` when a file changes
- `test.js`: `node --test test.js`
