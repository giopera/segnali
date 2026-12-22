const $ = id => document.getElementById(id);
const state = { count: 1, lamps: ['r-g-v', 'sp-g-v', 'sp-g-v'], above: [], below: [], extras: [], category: '' };

// ---- Figure, ridisegnate come sui piani schematici: nero rosso, tratteggio giallo, bianco verde ----

const FILL = { R: '#000', Y: 'url(#hatch)', G: '#fff' };
const circle = (r, color, width = 2) =>
    `<circle r="${r}" fill="#fff"/><circle r="${r}" fill="${FILL[color]}" stroke="#000" stroke-width="${width}"/>`;

// Una luce di raggio 20 centrata in 0,0. L'anello esterno ha l'altro colore, il centro quello normale.
function drawLamp({ colors }) {
    const lit = colors.filter(c => c !== 'OFF');
    const [center, other] = lit;
    let s;
    // Con tre colori gli anelli sono bianchi: conta solo il centro.
    if (lit.length === 3) s = circle(20, 'G', 2.5) + circle(13, 'G', 1.5) + circle(6.5, center, 1.5);
    else if (lit.length === 2) s = circle(20, other, 2.5) + circle(13, center, 1.5);
    else s = circle(20, center, 2.5);
    if (colors.includes('OFF')) {
        s += `<path d="M-19.6-3H19.6V3H-19.6Z" fill="${colors[0] === 'OFF' ? '#000' : '#fff'}" stroke="#000" stroke-width="1.2"/>`;
    }
    return s;
}

// I simboli complementari, centrati in 0,0 e alti al massimo 16.
const SYMBOL_ART = {
    lambda: '<path d="M-7 8 0-8 7 8"/>',
    v: '<path d="M-7-8 0 8 7-8"/>',
    x: '<path d="M-11-6 11 6M-11 6 11-6"/>',
    line: '<path d="M-14 0H14"/>',
    z: '<path d="M-12-6H12L-12 6H12"/>',
    arrow: '<path d="M-10 0H10"/><path d="M-15 0-8-4.5V4.5ZM15 0 8-4.5V4.5Z" fill="#000" stroke="none"/>',
    dot: '<circle r="5" fill="#000" stroke="none"/>'
};
const drawSymbol = id => `<g fill="none" stroke="#000" stroke-width="2.4">${SYMBOL_ART[id]}</g>`;

const EXTRA_ART = {
    ava: '<g stroke="#000" stroke-width="2.4" fill="#fff"><circle cx="-8" r="8"/><circle cx="8" r="8"/></g>',
    avv: '<g stroke="#000" stroke-width="2.4" fill="url(#hatch)"><circle cx="-8" r="8"/><circle cx="8" r="8"/></g>',
    arrow: '<path d="M-14-14H14V14H-14Z" fill="none" stroke="#000" stroke-width="2"/><path d="M10-10-4 4" stroke="#000" stroke-width="3"/><path d="M-10 10-7 0 0 7Z"/>',
    p: '<path d="M-12-12H12V12H-12Z" fill="none" stroke="#000" stroke-width="2.4"/><text y="7" text-anchor="middle" font-size="20" font-weight="700">P</text>'
};

const svg = (box, content, label) =>
    `<svg viewBox="${box}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${content}</svg>`;

// Il tratteggio è uno solo per tutta la pagina.
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" class="defs" aria-hidden="true"><defs>
    <pattern id="hatch" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M2.25 0V4.5" stroke="#000" stroke-width="1.3"/></pattern>
</defs></svg>`);

function drawSignal() {
    const lamps = state.lamps.slice(0, state.count).map(id => LAMPS.find(l => l.id === id));
    const right = $('side').value === 'right', tunnel = $('tunnel').checked, gantry = $('gantry').checked;
    let y = 4, s = '';
    const stack = ids => SYMBOLS.filter(x => ids.includes(x.id)).forEach(x => {
        s += `<g transform="translate(0 ${y + 9})">${drawSymbol(x.id)}</g>`;
        y += 21;
    });
    stack(state.above);
    if (gantry) {
        s += `<path d="M-34 ${y + 2}H34" stroke="#000" stroke-width="5"/><path d="M0 ${y}V${y + 14}" stroke="#000" stroke-width="3.5"/>`;
        y += 12;
    }
    for (const lamp of lamps) {
        if (right) s += `<path d="M-22 ${y}H22V${y + 44}H-22Z"/>`;
        s += `<g transform="translate(0 ${y + 22})">${drawLamp(lamp)}</g>`;
        y += right ? 44 : 41;
    }
    if (!right) y += 3;
    if (tunnel) {
        s += `<path d="M-34 ${y + 1}H34" stroke="#000" stroke-width="5"/>`;
        y += 8;
    } else if (!gantry) {
        s += `<path d="M0 ${y - 1}V${y + 38}M-11 ${y + 38}H11" stroke="#000" stroke-width="3.5"/>`;
        y += 44;
    }
    y += 4;
    stack(state.below);
    return svg(`-40 0 80 ${y + 4}`, s, 'Il segnale come appare sul piano schematico');
}

// ---- Scelte ----

function tile({ type, name, value, checked, disabled, art, text, label }) {
    const el = document.createElement('label');
    el.className = 'tile';
    el.innerHTML = `<input type="${type}"><span class="figure">${art}</span><span class="text"></span>`;
    const input = el.firstChild;
    Object.assign(input, { name, value, checked, disabled: !!disabled });
    if (label) input.setAttribute('aria-label', label);
    el.lastChild.textContent = text;
    return el;
}

const planLetter = { R: 'R', Y: 'G', G: 'V', OFF: 'spenta' };
const planCode = code => ASPECTS.find(a => a.code === code).plan;

function renderCount() {
    $('count').innerHTML = [1, 2, 3].map(n =>
        `<label><input type="radio" name="count" value="${n}" ${n === state.count ? 'checked' : ''}><span>${n}</span></label>`).join('');
}

function renderLamps() {
    const names = state.count === 1 ? ['La luce'] : ['Prima luce, in alto', 'Seconda luce', 'Terza luce'];
    $('lamps').replaceChildren(...names.slice(0, state.count).map((name, i) => {
        const set = document.createElement('fieldset');
        set.innerHTML = '<legend></legend><p class="hint"></p><div class="tiles lamps"></div>';
        set.firstChild.textContent = name;
        for (const lamp of lampsFor(i)) {
            const [normal, ...others] = lamp.colors.map(c => planLetter[c]);
            set.lastChild.append(tile({
                type: 'radio', name: `lamp-${i}`, value: lamp.id, checked: state.lamps[i] === lamp.id,
                art: svg('-23 -23 46 46', drawLamp(lamp)), label: lamp.text,
                text: others.length ? `${normal} → ${others.join(', ')}` : `sempre ${normal}`
            }));
        }
        return set;
    }));
    describeLamps();
}

function describeLamps() {
    document.querySelectorAll('#lamps .hint').forEach((p, i) => {
        p.textContent = `${LAMPS.find(l => l.id === state.lamps[i]).text}.`;
    });
}

function renderSymbols() {
    for (const side of ['above', 'below']) {
        const fits = s => s[side] && ASPECTS.find(a => a.code === s[side]).lights.length <= state.count;
        // Un aspetto con più luci di quelle del segnale non è possibile: il simbolo si toglie.
        state[side] = state[side].filter(id => fits(SYMBOLS.find(s => s.id === id)));
        $(side).replaceChildren(...SYMBOLS.filter(s => s[side]).map(s => tile({
            type: 'checkbox', name: side, value: s.id, checked: state[side].includes(s.id), disabled: !fits(s),
            art: svg('-18 -12 36 24', drawSymbol(s.id)), text: planCode(s[side]), label: `${s.name}: aspetto ${planCode(s[side])}`
        })));
    }
}

function renderExtras() {
    $('extras').replaceChildren(...EXTRAS.map(e => tile({
        type: 'checkbox', name: 'extras', value: e.id, checked: state.extras.includes(e.id), text: e.text,
        art: svg('-20 -18 40 36', EXTRA_ART[e.id] || `<path d="M-15-13H15V13H-15Z"/><text y="7" text-anchor="middle" font-size="19" font-weight="700" fill="#fff">${e.letter}</text>`)
    })));
}

// ---- Risultato ----

function drawLights(aspect) {
    let next = 0;
    const alternate = aspect.code.includes(')-(');
    const lights = Array.from({ length: state.count }, (_, i) => {
        const n = aspect.at.indexOf(i);
        if (n < 0) return '<i></i>';
        const color = aspect.lights[n], blinks = aspect.code.includes('(') && color !== 'R';
        return `<i class="${color}${blinks ? ' blink' : ''}${blinks && alternate && next++ ? ' second' : ''}"></i>`;
    });
    return `<span class="lights" aria-hidden="true">${lights.join('')}</span>`;
}

function update() {
    const { aspects, states, warnings } = generateStates({
        lamps: state.lamps.slice(0, state.count), above: state.above, below: state.below
    });
    const suggested = suggestCategory(aspects);
    $('category').options[0].textContent = `Dalla figura: ${CATEGORIES[suggested]}`;
    const category = state.category || suggested;
    const role = $('role').value;
    $('extras-section').hidden = category === 'distant';
    $('routes-label').hidden = !state.extras.includes('i');
    $('role-label').hidden = role !== 'entry' && role !== 'exit';

    const tags = buildTags({
        category, states, role, count: state.count, extras: state.extras,
        side: $('side').value, direction: $('direction').value, tunnel: $('tunnel').checked, gantry: $('gantry').checked,
        speed: $('speed').value, routes: $('routes').value, rolePosition: $('role-position').value, ref: $('ref').value
    });

    $('preview').innerHTML = drawSignal();
    $('aspects').innerHTML = aspects.map(a =>
        `<li>${drawLights(a)}<span><b>${a.plan}</b> <code>${a.code}</code><small>${a.text}</small></span></li>`).join('');
    $('states').textContent = states;
    $('tags').textContent = tags.map(([k, v]) => `${k}=${v}`).join('\n');
    $('warnings').replaceChildren(...[...warnings, ...checkCategory(category, aspects, state.count)].map(text => {
        const p = document.createElement('p');
        p.textContent = text;
        return p;
    }));
}

function renderAll() {
    renderCount();
    renderLamps();
    renderSymbols();
    renderExtras();
    update();
}

// ---- Avvio ----

$('category').innerHTML = '<option value=""></option>' + Object.entries(CATEGORIES).map(([id, text]) => `<option value="${id}">${text}</option>`).join('');
$('speed').innerHTML = SPEEDS.map(s => `<option value="${s.id}">${s.text}</option>`).join('');

$('examples').append(...EXAMPLES.map(example => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = example.text;
    button.addEventListener('click', () => {
        state.count = example.lamps.length;
        example.lamps.forEach((id, i) => { state.lamps[i] = id; });
        state.above = [...example.above];
        state.below = [...example.below];
        renderAll();
    });
    return button;
}));

$('form').addEventListener('submit', event => event.preventDefault());
$('form').addEventListener('input', ({ target }) => {
    const { name, value } = target;
    if (name === 'count') {
        state.count = Number(value);
        renderLamps();
        renderSymbols();
    } else if (name.startsWith('lamp-')) {
        state.lamps[Number(name.slice(5))] = value;
        describeLamps();
    } else if (name === 'above' || name === 'below' || name === 'extras') {
        state[name] = target.checked ? [...state[name], value] : state[name].filter(id => id !== value);
    } else if (target.id === 'category') {
        state.category = value;
    }
    update();
});

document.querySelectorAll('[data-copy]').forEach(button => {
    const label = button.textContent;
    button.addEventListener('click', async () => {
        const source = $(button.dataset.copy);
        try {
            await navigator.clipboard.writeText(source.textContent);
            button.textContent = 'Copiato';
        } catch {
            // Senza permesso per gli appunti il testo resta selezionato, pronto per Ctrl+C.
            getSelection().selectAllChildren(source);
            button.textContent = 'Selezionato: copialo con Ctrl+C';
        }
        setTimeout(() => { button.textContent = label; }, 2000);
    });
});

renderAll();
