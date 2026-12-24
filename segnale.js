// Il segnale sul terreno: un solo SVG, segnale.svg, con tutti i pezzi. Qui si decide quali si vedono, dove stanno e che cosa è acceso.
// compose non legge la pagina e restituisce { parts, view, mirror }; showSignal porta il risultato nell'SVG.

if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'));

// Le lettere luminose stanno tutte nella stessa matrice: se ne accende una alla volta.
const MATRIX = { plum: 'P', plumx: 'P', a: 'A', ax: 'A', d: 'D', dx: 'D', la: 'L', laf: 'L', t: 'T', c: 'C', x: 'X' };
const PLATE_GAP = 1.5, PLATE_END = -14;

// Che cosa si può accendere oltre alle vele, con l'aspetto mostrato: [valore, scritta]. La prima voce è quella di partenza.
function litChoices(o) {
    const has = id => o.extras.includes(id), stop = o.aspect.code === 'R', slow = o.aspect.lights[0] === 'R' && !stop, choices = {};
    if (o.category === 'distant') return choices;
    const letters = o.extras.filter(id => MATRIX[id]);
    if (letters.length) choices.matrix = [...letters.map(id => [id, `${MATRIX[id] === 'L' ? 'Λ' : MATRIX[id]}${EXTRAS.find(e => e.id === id).blink ? ' lampeggiante' : ''}`]), ['', 'Spenta']];
    if (stop && (has('ava') || has('avv') || has('avv2'))) {
        choices.lamps = [['', 'Spente']];
        if (has('ava')) choices.lamps.push(['white', 'Avanzamento'], ['white-blink', 'Avanzamento lampeggiante']);
        if (has('avv') || has('avv2')) choices.lamps.push(['blue', 'Avvio'], ['blue-blink', 'Avvio lampeggiante']);
    }
    if (slow && o.speed.startsWith('rap')) choices.panel = [['60', '60 km/h'], ...(o.speed === 'rap2' ? [['100', '100 km/h']] : []), ['', '30 km/h, spento']];
    if (has('i') && !stop) choices.direction = [...(o.numbers.length ? o.numbers : ['I']).map(n => [n, n]), ['', 'Spento']];
    return choices;
}
const pickLit = (choices, lit = {}) => Object.fromEntries(Object.entries(choices).map(([k, list]) => [k, list.some(([v]) => v === lit[k]) ? lit[k] : list[0][0]]));

function compose(o) {
    const parts = {}, put = (id, x = 0, y = 0, more = {}) => { parts[id] = { x, y, ...more }; };
    if (o.head) return composeHead(o, parts, put);
    const { aspect, count, category } = o, has = id => o.extras.includes(id), lit = pickLit(litChoices(o), o.lit);
    const distant = category === 'distant', right = o.side === 'right', middle = distant || o.tunnel || o.gantry;
    const x = middle ? 0 : right ? -30 : 30, stop = aspect.code === 'R';
    // Le vele, dall'alto in basso.
    const step = distant ? 48 : 45.5, last = distant && !o.gantry && !o.tunnel ? (count === 1 ? -244 : -213.5) : count === 3 ? -232.5 : -250.5;
    const top = last - (count - 1) * step, alternate = aspect.code.includes(')-('), shape = o.tunnel ? 'bare' : right ? 'square' : 'round';
    let blinking = 0;
    for (let i = 0; i < count; i++) {
        const n = aspect.at.indexOf(i), color = aspect.lights[n], blink = n >= 0 && aspect.code.includes('(') && color !== 'R';
        put(`head-${i + 1}`, x, top + i * step, {
            inner: [shape, ...(middle ? (o.tunnel ? [] : ['joint']) : ['arm'])], flip: right && !middle,
            states: n >= 0 ? [{ id: color, blink, second: blink && alternate && blinking++ === 1 }] : []
        });
    }
    if (o.gantry) put('beam', 0, top - 24 - (o.ref ? 20 : 0));
    else if (!o.tunnel) put(distant ? `mast-distant-${Math.min(count, 2)}` : `mast-${count}`);
    if (has('arrow') && !distant) put('arrow', x, top - 44.5, { states: stop ? [] : [{ id: 'lit' }] });

    // Rappel e triangolo stanno sotto le vele; con le vele in mezzo tutto il resto va sotto di loro.
    let y = last + (o.tunnel ? 16 : 23.5);
    const under = o.speed && !distant;
    if (under && o.speed.startsWith('rap')) put('speed-panel', x, y, { states: lit.panel ? [{ id: lit.panel }] : [] });
    else if (under) put('speed-triangle', x, y + 0.5, { states: o.speed === 'tri60' ? [{ id: '60' }] : [] });
    if (middle) y += under ? 38 : 3; else y = last + 28.5;
    const pairs = distant ? [] : [has('ava') && 'white', (has('avv') || has('avv2')) && 'blue'].filter(Boolean);
    if (pairs.length && !middle) y = last + 35;
    for (const color of pairs) {
        put(`lamps-${color}`, 0, y + 7, { states: (lit.lamps || '').startsWith(color) ? [{ id: 'lit', blink: lit.lamps.endsWith('blink') }] : [] });
        y += 15.5;
    }
    const letters = !distant && o.extras.some(id => MATRIX[id]);
    if (letters) {
        put('matrix', 0, y, { states: lit.matrix ? [{ id: MATRIX[lit.matrix], blink: !!EXTRAS.find(e => e.id === lit.matrix).blink }] : [] });
        y += 33;
    }
    if (has('i') && !distant) {
        const aside = letters && !middle;
        put('direction', aside ? 8 : 0, y + (aside ? 3 : 0), { text: { direction: { s: lit.direction || '', w: 14, h: 14.4, wide: 0.82 } } });
        if (aside) put('direction-bracket', 0, y + 33);
        y += aside ? 52 : 33;
    }

    // Le tabelle, una sotto l'altra dal ballatoio in giù. Se non ci stanno si rimpiccioliscono insieme.
    const start = middle && !distant ? y + 1 : Math.max(y + 1, count === 3 ? -144 : distant ? -160 : -162), plates = [];
    const captions = distant ? [] : (o.caption || '').split(';').map(s => s.trim()).filter(Boolean);
    const number = o.ref && !has('p') ? o.ref : '', add = (id, h, text) => plates.push({ id, h, text });
    if (number) add('number', 18, { number: { s: number, w: 24, h: 11.3, y: 3.35 } });
    if (has('p') && !distant) {
        add('plate-P', 28, { km: { s: o.km ? `km ${o.km.replace('.', '+')}` : '', w: 22, h: 2.6, y: 22.4 } });
        if (o.ref) add('number', 18, { number: { s: o.ref, w: 24, h: 11.3, y: 3.35 } });
    }
    const pl = captions.findIndex(s => /^\d*\s*PL$/i.test(s));
    if (pl >= 0) add('crossings', 12, { crossings: { s: captions.splice(pl, 1)[0].replace(/\s*PL/i, ' PL'), w: 23, h: 5.3, y: 3.35 } });
    captions.slice(0, 3).forEach((s, i) => add(`caption-${i + 1}`, 13, { [`caption-${i + 1}`]: { s, w: 24, h: 6.5, y: 3.25 } }));
    if (category === 'main_repeated') add('plate-RIP', 37);
    if (o.position && !distant) {
        const [, name, n] = /^(EST|INT)\s*(\d*)$/.exec(o.position), text = n
            ? { 'position-1': { s: `${name}.`, w: 19, h: 6.8, y: 5.2 }, 'position-2': { s: `N°${n}`, w: 19, h: 6.9, y: 15.5 } }
            : { 'position-1': { s: `${name}.`, w: 19, h: 9, y: 9 }, 'position-2': { s: '' } };
        add('position', 27, text);
    }
    // Sul ponte il numero sta sopra le vele ed EST. e INT. al loro fianco.
    const place = (p, x, y, scale = 1) => put(p.id, x, y, { scale, text: p.text, back: p.id === 'position' ? (o.role === 'entry' ? '#fff200' : '#fff') : undefined });
    const take = id => plates.splice(plates.findIndex(p => p.id === id), 1)[0];
    let half = 0;
    if (o.gantry) {
        if (o.ref) place(take('number'), 0, top - 42);
        if (plates.some(p => p.id === 'position')) { place(take('position'), 40, top - 13.5); half = 58; }
    }
    const tall = plates.reduce((sum, p) => sum + p.h + PLATE_GAP, 0), scale = middle && !distant ? 1 : Math.min(1, (PLATE_END - start) / tall);
    y = start;
    for (const p of plates) { place(p, 0, y, scale); y += (p.h + PLATE_GAP) * scale; }
    if (!middle && y < -80) put('junction-box');

    if (o.gantry) put('hanger', 0, parts.beam.y, { tall: (y - parts.beam.y - 10) / 100 });
    // Con una o due vele il palo è più alto delle vele.
    const head = parts.beam ? parts.beam.y - 9 : Math.min(top - (parts.arrow ? 69 : 26), middle ? 0 : [-299, -327, 0][count - 1]), end = o.tunnel || o.gantry ? y + 4 : 4;
    if (middle) half = Math.max(half, 46);
    const left = middle ? -half : right ? -56 : -29;
    return { parts, mirror: right && !middle, view: [left, head, middle ? half * 2 : 85, end - head] };
}

// I segnali di manovra e dei passaggi a livello: un'altra testa sullo stesso palo.
function composeHead({ head, lit = [], crossings, ref, triangle }, parts, put) {
    put('mast-1');
    if (head === 'shunting') put(head, 0, -230, { states: lit }); else { put('holder'); put(head, 0, 0, { states: lit }); }
    let y = -162;
    if (ref) { put('number', 0, y, { text: { number: { s: ref, w: 24, h: 11.3, y: 3.35 } } }); y += 19.5; }
    if (crossings !== undefined) put('crossings', 0, y, { text: { crossings: { s: `${crossings} PL`.trim(), w: 23, h: 5.3, y: 3.35 } } });
    put('junction-box');
    return { parts, mirror: false, view: [-29, -300, 90, 304] };
}

// ---- Nella pagina ----

const GLYPH_NAME = { '.': 'punto', '°': 'grado', '-': 'meno', '/': 'barra', '+': 'piu', k: 'k', m: 'm' };
// Una scritta con le lettere delle tabelle, centrata, rimpicciolita se non sta in w.
function writeText(svg, group, { s = '', w = 20, h = 10, y, wide = 1 }) {
    const glyph = c => svg.querySelector(`#glifo-${GLYPH_NAME[c] || CSS.escape(c.toUpperCase())}`), gap = 3.4;
    let x = 0, art = '';
    for (const c of s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')) {
        const g = c === ' ' ? null : glyph(c);
        if (g) { art += `<use href="#${g.id}" x="${x}"/>`; x += Number(g.dataset.w) + gap; } else x += gap;
    }
    const long = Math.max(1, x - gap), k = Math.min(h / 10 * wide, w / long), kept = Math.min(h / 10, k * 1.7);
    group.innerHTML = art;
    group.setAttribute('transform', `translate(${(-long * k / 2).toFixed(2)} ${((y ?? 6.8) + (h - kept * 10) / 2).toFixed(2)}) scale(${k.toFixed(3)} ${kept.toFixed(3)})`);
}

function showSignal(svg, { parts, view, mirror }) {
    svg.setAttribute('viewBox', view.join(' '));
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    svg.querySelector('[data-group=structure]').setAttribute('transform', mirror ? 'scale(-1 1)' : '');
    // I pezzi dentro un altro pezzo, come la forma della vela, li accende il loro.
    for (const el of svg.querySelectorAll('[data-part]')) {
        const outer = el.parentNode.closest('[data-part]'), part = parts[el.dataset.part];
        if (outer) { el.classList.toggle('on', (parts[outer.dataset.part]?.inner || []).includes(el.dataset.part)); el.style.transform = el.dataset.part === 'arm' && parts[outer.dataset.part]?.flip ? 'scaleX(-1)' : ''; continue; }
        el.classList.toggle('on', !!part);
        if (!part) continue;
        el.style.transform = `translate(${part.x}px,${part.y}px) scale(${part.scale || 1},${part.tall || part.scale || 1})`;
        const states = part.states || [];
        el.classList.toggle('blinking', states.some(s => s.blink));
        for (const s of el.querySelectorAll('[data-state]')) {
            const on = states.find(x => x.id === s.dataset.state);
            s.classList.toggle('on', !!on);
            s.classList.toggle('flash', !!on?.blink);
            s.classList.toggle('second', !!on?.second);
        }
        for (const t of el.querySelectorAll('[data-text]')) writeText(svg, t, part.text?.[t.dataset.text] || {});
        if (part.back) el.querySelector('.back').setAttribute('fill', part.back);
    }
}

if (typeof module !== 'undefined') module.exports = { compose, litChoices, pickLit, MATRIX };
