# Signal State Selector

This repository contains a simple static site that helps you construct railway signal states
in an OpenStreetMap-compatible notation. It is based on the list of signal aspects and
complementary symbols published at https://www.segnalifs.it/sfi/it/ac/N_schematici.htm.
A signal can have a difefrent number of lights and the state of the lights is described based on the symbol selected, which meaning can be found in the page.

## How it works

- Choose how many lights your signal has (1–3).
- For each light you can select an image corresponding to the state the light can be in.
- You can select the complementary symbols noted on the page that are also present in the image
- After selecting how the signal looks the program will generate all the states this can be in following the OSM Italian convention.
- The textbox at the bottom will contain the final string: states separated by `;`.
  Within each state, different lights are joined with `-`.  Blinks are wrapped in
  parentheses, for example `R-(Y)`.

## Italian Convention
    You can indicate all the possible states of the signals using the "-" to separate different lights and ";" to separate the states. Use the "R" for red, "Y" for yellow and "G" for green starting from the upper light. Use (•) for blinking and (•-•) for for blinking simultaneously and (•)-(•) for blinking alternating. (Example: "G;R-G;R-Y;R-(Y)")

## Running the site
Just open `index.html` in any modern browser.  No build step is required.

The repository contains the following files:

- `index.html` – the main page
- `style.css` – minimal styling
- `script.js` – JavaScript logic for building the string and updating the preview

Feel free to enhance the list of pre‑defined complements or adapt the format if you
need to match a specific tagging scheme.

