# Segnali ferroviari

[segnali.giope.re](https://segnali.giope.re) turns the drawings of Italian signals, switches and other railway
components, as found on the *piani schematici*, into OpenStreetMap tags. The page is in Italian, static, and has no build step: open `index.html`.

- Figures and their meaning: annex 4 of the RFI *Istruzione per il Servizio dei Deviatori* (pages 241-267) and [I piani schematici](https://www.segnalifs.it/sfi/it/ac/N_schematici.htm)
- Tags: [Signals in Italy](https://wiki.openstreetmap.org/wiki/OpenRailwayMap/Signals_in_Italy),
  [Signs in Italy](https://wiki.openstreetmap.org/wiki/OpenRailwayMap/Signs_in_Italy) and
  [OpenRailwayMap/Tagging](https://wiki.openstreetmap.org/wiki/OpenRailwayMap/Tagging)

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

## The guide

`#guida` explains how to guess the aspects of a signal from the tracks already mapped, and `guessAspects` in `logic.js`
does it from the answers: where the train can go after this signal, how far the next signal is, and where the train can
go after that one. The result is an estimate, so the tags carry a `fixme`.

## Recognising equipment on the ground

`#riconoscere` shows what the equipment looks like, what it means, what it is easily confused with, and its tags. Each card has its own
address, such as `#riconoscere/dcf`. Below the cards, `catalogo.js` explains every element of the other tabs with an example, so adding an element to
`data.js` means adding it there too (`test.js` checks it). The search box looks in titles, texts, extra words and tags. Texts, photo credits and drawings are in `riconoscere.js`. The photos in `img/` come from Wikimedia Commons,
cropped and resized, and each keeps the Creative Commons licence shown under it on the page. The drawings are our own.

## Tabs

Each tab has its own address: `#segnali`, `#deviatoi`, `#manovra`, `#impianti`, `#cartelli`, `#trazione`, `#guida`, `#riconoscere`. A tag that the wiki
does not document goes in `proposed`, not in `tags`: the page shows it apart, as a suggestion. New tags use the general
signal categories with `yes`, not a national code. To add a simple component, add an entry to
`COMPONENTS` in `data.js` and its drawing to `COMPONENT_ART` in `figures.js`, or in `signs.js` for a sign; a
drawing can be a function of the field values. The signs are our own drawings, after the figures of the *Regolamento sui Segnali*; the icons of
[OpenRailwayMap-vector](https://github.com/hiddewie/OpenRailwayMap-vector) (GPL-3.0-or-later) were used as a visual reference, no file was copied.

## Files

- `data.js`: figures, symbols, the 15 aspects, tag values
- `figures.js`: the drawings of the plan and the light signal as on the ground
- `signs.js`: the signs, and the other signals as on the ground
- `riconoscere.js`, `img/`: the cards and photos of `#riconoscere`
- `catalogo.js`: what every element of the other tabs is, with an example
- `logic.js`: from the figure to states and tags, without touching the page
- `script.js`, `index.html`, `style.css`: the page. Raise the `?v=` numbers in `index.html` when a file changes
- `test.js`: `node --test test.js`
