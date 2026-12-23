// Tutti i disegni. Restituiscono testo SVG; nessuno legge le scelte della pagina.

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

const svg = (box, content, label) =>
    `<svg viewBox="${box}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${content}</svg>`;

// Il tratteggio è uno solo per tutta la pagina.
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" class="defs" aria-hidden="true"><defs>
    <pattern id="hatch" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M2.25 0V4.5" stroke="#000" stroke-width="1.3"/></pattern>
</defs></svg>`);


const escape = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const text = (s, size, fill = '#000', y = size * 0.36) =>
    `<text y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}" stroke="none">${escape(s)}</text>`;

// ---- Segnali integrativi, in un riquadro di 32 per 32 centrato in 0,0 ----

const pair = (fill, stroke = '#000') => `<g fill="${fill}" stroke="${stroke}" stroke-width="2.4"><circle cx="-8" r="8"/><circle cx="8" r="8"/></g>`;
const ARROW = '<path d="M10-10-3 3" stroke-width="3.5" fill="none"/><path d="M-10 10-7-1 1 7Z" stroke="none"/>';
const DOUBLE = '<path d="M0-9V9" stroke="#000" stroke-width="2"/><path d="M0-15-4-8H4ZM0 15-4 8H4Z"/>';

// Come sul piano schematico.
function planExtra(id) {
    const extra = EXTRAS.find(e => e.id === id);
    switch (id) {
        case 'arrow': return `<path d="M-15-15H15V15H-15Z" fill="#fff" stroke="#000" stroke-width="2"/><g stroke="#000">${ARROW}</g>`;
        case 'ava': return pair('#fff');
        case 'avv': return pair('url(#hatch)');
        case 'avv2': return `<g transform="translate(5 0)">${pair('url(#hatch)')}</g><g transform="translate(-16 0)">${DOUBLE}</g>`;
        case 'tri30': return '<path d="M-15-13H15L0 14Z" fill="#fff" stroke="#000" stroke-width="2.2"/>';
        case 'tri60': return `<path d="M-15-13H15L0 14Z" fill="#fff" stroke="#000" stroke-width="2.2"/>${text('60', 12, '#000', -1)}`;
        case 'rap1': case 'rap2': return fieldExtra(id);
        case 'p': return `<path d="M-14-14H14V14H-14Z" fill="#fff" stroke="#000" stroke-width="2.4"/>${text('P', 21)}`;
        default: return `<g transform="translate(7 0)">${indicator([extra.plan || extra.letter])}</g>`;
    }
}
// L'indicatore luminoso: un riquadro barrato, con le sue sigle a sinistra sopra una linea.
function indicator(letters, rear) {
    const label = letters.map(l => `${l}.`).join(''), size = Math.min(13, 58 / label.length), half = Math.max(14, label.length * size * 0.66);
    return `<path d="M-11-11H11V11H-11ZM-11-11 11 11M11-11-11 11" fill="#fff" stroke="#000" stroke-width="2"/><path d="M-14 9h${-half}" stroke="#000" stroke-width="1.4"/><text x="${-14 - half / 2}" y="6" text-anchor="middle" font-size="${size}" font-weight="700">${label}</text>` + (rear ? rearLetters(rear, half) : '');
}
// L'indicatore doppio: sotto la linea le sigle del lato posteriore, a sinistra le frecce con il verso per cui valgono.
function rearLetters({ letters, same }, half) {
    const label = letters.toUpperCase().split(/[^\p{L}\d]+/u).filter(Boolean).map(l => `${l}.`).join(''), x = -21 - half;
    const up = y => `<path d="M${x} ${y}V${y - 9}" stroke="#000" stroke-width="1.8"/><path d="M${x} ${y - 14}l-3.5 6h7Z"/>`;
    return `<text x="${-14 - half / 2}" y="20" text-anchor="middle" font-size="${Math.min(13, 58 / label.length)}" font-weight="700">${escape(label)}</text>${up(8)}` + (same ? up(24) : `<path d="M${x} 11V19" stroke="#000" stroke-width="1.8"/><path d="M${x} 24l-3.5-6h7Z"/>`);
}

// Le lettere luminose sono fatte di punti, cinque colonne per sette righe.
const DOTS = {
    P: '11110 10001 10001 11110 10000 10000 10000', D: '11110 10001 10001 10001 10001 10001 11110', A: '00100 01010 10001 10001 11111 10001 10001',
    X: '10001 10001 01010 00100 01010 10001 10001', I: '01110 00100 00100 00100 00100 00100 01110',
    0: '01110 10001 10001 10001 10001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00110 01000 10000 11111',
    3: '11110 00001 00001 01110 00001 00001 11110', 4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
    6: '01110 10000 11110 10001 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000', 8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 10001 01111 00001 01110'
};
const dots = (letter, on = '#fffbd0') => `<path d="M-13-16.5H13V16.5H-13Z" fill="#111" stroke="#fff" stroke-width="1"/><g fill="${on}">` + DOTS[letter].split(' ').flatMap((row, y) =>
    [...row].map((dot, x) => dot === '1' ? `<circle cx="${((x - 2) * 4.1).toFixed(1)}" cy="${((y - 3) * 4.1).toFixed(1)}" r="1.6"/>` : '')).join('') + '</g>';

// Come sul terreno. lit dice se è acceso con l'aspetto mostrato.
function fieldExtra(id, lit = true, number = '') {
    const extra = EXTRAS.find(e => e.id === id), on = lit ? '#fff' : '#3a3a3a', points = lit ? undefined : '#3a3a3a';
    const box = '<path d="M-14-15H14V15H-14Z" fill="#111" stroke="#fff" stroke-width="1"/>', blinking = art => extra.blink ? `<g class="blink">${art}</g>` : art;
    switch (id) {
        case 'arrow': return `<path d="M-15-15H15V15H-15Z" fill="#111" stroke="#fff" stroke-width="1.5"/><g stroke="${on}" fill="${on}">${ARROW}</g>`;
        // Avanzamento: due luci bianche in una custodia nera. Avvio: due luci blu.
        case 'ava': return `<path d="M-12-9H12Q19-9 19 0T12 9H-12Q-19 9-19 0T-12-9Z" fill="#23262a" stroke="#8b8f92"/><g fill="${lit ? '#fffbd0' : '#4b4f53'}"><circle cx="-8.5" r="6"/><circle cx="8.5" r="6"/></g>`;
        case 'avv': case 'avv2': return `<g fill="${lit ? '#2346d8' : '#4b4f53'}" stroke="#111" stroke-width="2.4"><circle cx="-9.5" r="8"/><circle cx="9.5" r="8"/></g>`;
        case 'tri30': case 'tri60': return `<path d="M-15-13H15L0 14Z" fill="#fff" stroke="#111" stroke-width="4.5"/>${id === 'tri60' ? text('60', 11, '#111', -2) : ''}`;
        case 'rap1': return `${box}<path d="M-9 0H9" stroke="${on}" stroke-width="3.5"/>`;
        case 'rap2': return `${box}<path d="M-9-6H9M-9 6H9" stroke="${on}" stroke-width="3.5"/>`;
        case 'p': return `<path d="M-14-14H14V14H-14Z" fill="#fff" stroke="#111"/>${text('P', 21)}`;
        case 'i': {
            const shown = (number || 'I').toUpperCase();
            return DOTS[shown] ? dots(shown, points) : box + text(shown.slice(0, 2), 18, on);
        }
        case 'la': case 'laf': return `<path d="M-12-16.5H12V16.5H-12Z" fill="#111" stroke="#fff"/>` + blinking(`<path d="M-9 14-2-14H2L9 14H5L0-7-5 14Z" fill="${on}"/>`);
        default: return DOTS[extra.letter] ? (extra.blink ? '<path d="M-13-16.5H13V16.5H-13Z" fill="#111"/>' : '') + blinking(dots(extra.letter, points)) : box + blinking(text(extra.letter, 22, on));
    }
}

// Le file sotto le luci: triangolo o rappel, lettere a coppie, indicatore, luci ausiliarie.
function extraRows(extras, speed) {
    const has = id => extras.includes(id), rows = [];
    if (speed) rows.push([speed]);
    const letters = EXTRAS.filter(e => e.group === 'letters' && has(e.id)).map(e => e.id);
    for (let i = 0; i < letters.length; i += 2) rows.push(letters.slice(i, i + 2));
    for (const id of ['i', 'ava', 'avv', 'avv2']) if (has(id)) rows.push([id]);
    return rows;
}
// Sul terreno la P sta subito sotto le vele, poi le luci ausiliarie e le lettere.
function fieldRows(extras, speed) {
    const rows = extraRows(extras.filter(id => id !== 'p'), speed), lights = row => row[0].startsWith('av');
    return [...rows.filter(lights), ...rows.filter(row => !lights(row))];
}
// La tabella P porta la progressiva in rosso e, sotto, il numero di passaggi a livello protetti.
function permissivePlate(km, crossings) {
    const h = crossings ? 44 : 27;
    return [h, `<path d="M-20 ${-h / 2}H20V${h / 2}H-20Z" fill="#fff" stroke="#111"/><g transform="translate(-11 ${-h / 2 + 13})">${text('P', 23)}</g>` +
        (km ? `<text x="18.5" y="${-h / 2 + 19}" text-anchor="end" font-size="${Math.min(5, 34 / (km.length + 3)).toFixed(1)}" font-weight="700" fill="#d3202a">km ${escape(km.replace('.', '+'))}</text>` : '') +
        (crossings ? `<g transform="translate(0 ${h / 2 - 10})">${text(crossings, Math.min(17, 60 / crossings.length))}</g>` : '')];
}
// Sul piano le lettere luminose e la direzione stanno in un solo indicatore.
function planRows(extras, speed, rear) {
    const lit = EXTRAS.filter(e => e.letter && e.id !== 'p' && extras.includes(e.id)).map(e => e.plan || e.letter);
    const rows = extraRows(extras.filter(id => !EXTRAS.find(e => e.id === id).letter || id === 'p'), speed).map(row => drawRow(row, 0, planExtra));
    const lights = rows.length && extras.some(id => id.startsWith('av')) ? rows.pop() : '';
    return [...rows, lit.length ? indicator([...new Set(lit)], rear) : '', lights].filter(Boolean);
}
const drawRow = (row, y, draw) => row.map((id, i) =>
    `<g transform="translate(${(i - (row.length - 1) / 2) * 34} ${y})">${draw(id)}</g>`).join('');

// Le tabelle sul palo, centrate in 0,0. EST. e INT. sono quasi quadrate, con il numero su una seconda riga.
const lineText = (s, size, y = 0, weight = 600) => `<text y="${y + size * 0.36}" text-anchor="middle" font-size="${size}" font-weight="${weight}">${escape(s)}</text>`;
const plateBack = (w, h, fill, edge = 1.8) => `<path d="M${-w / 2} ${-h / 2}h${w}v${h}h${-w}Z" fill="${fill}" stroke="#141412" stroke-width="${edge}"/>`;
function rolePlate(role, position) {
    const [, name, n] = /^(EST|INT)\s*(\d*)$/.exec(position), fill = role === 'entry' ? '#f5e211' : '#fff';
    return plateBack(37, 30, fill, 2.6) + (n ? lineText(`${name}.`, 13, -6, 800) + lineText(`N° ${n}`, 13, 7, 800) : lineText(`${name}.`, 14, 0, 800));
}
// Le altre scritte sono nere su bianco. Il numero dei passaggi a livello è più piccolo di PL.
function plate(s) {
    const pl = /^(\d+)\s*PL$/i.exec(s);
    if (pl) return plateBack(38, 22, '#fff', 1) + `<text x="17" y="8" text-anchor="end" font-size="21" font-weight="800"><tspan font-size="15">${pl[1]}</tspan>PL</text>`;
    if (s === 'RIP.') return plateBack(37, 25, '#fff', 2.2) + lineText(s, 14, 0, 800);
    const size = Math.min(15, 104 / s.length);
    return plateBack(Math.max(28, s.length * size * 0.68 + 8), 20, '#fff') + lineText(s, size, 0, 700);
}

// ---- Il segnale intero ----

function drawPlan({ lamps, above, below, side, tunnel, gantry, extras, speed, rear }) {
    let y = 4, s = '';
    const stack = ids => SYMBOLS.filter(x => ids.includes(x.id)).forEach(x => {
        s += `<g transform="translate(0 ${y + 9})">${drawSymbol(x.id)}</g>`;
        y += 21;
    });
    stack(above);
    if (extras.includes('arrow')) {
        s += drawRow(['arrow'], y + 17, planExtra);
        y += 38;
    }
    if (gantry) {
        s += `<path d="M-34 ${y + 2}H34" stroke="#000" stroke-width="5"/><path d="M0 ${y}V${y + 14}" stroke="#000" stroke-width="3.5"/>`;
        y += 12;
    }
    const right = side === 'right';
    for (const lamp of lamps) {
        if (right) s += `<path d="M-22 ${y}H22V${y + 44}H-22Z"/>`;
        s += `<g transform="translate(0 ${y + 22})">${drawLamp(lamp)}</g>`;
        y += right ? 44 : 41;
    }
    if (!right) y += 3;
    const rows = planRows(extras, speed, rear), top = y;
    let parts = '';
    for (const row of rows) {
        parts += `<g transform="translate(0 ${y + 21})">${row}</g>`;
        y += 36;
    }
    if (tunnel) {
        s += `<path d="M-34 ${y + 1}H34" stroke="#000" stroke-width="5"/>`;
        y += 8;
    } else if (!gantry) {
        s += `<path d="M0 ${top - 1}V${y + 38}M-11 ${y + 38}H11" stroke="#000" stroke-width="3.5"/>`;
        y += 44;
    }
    y += 4;
    s += parts;
    stack(below);
    const half = rear && parts.includes('font-size') ? 80 : parts.includes('font-size') ? 66 : 40;
    return svg(`${-half} 0 ${half * 2} ${y + 4}`, s, 'Il segnale come appare sul piano schematico');
}

const LIGHT = { R: '#ff3b30', Y: '#ffc21a', G: '#2fd366' };

// Le vele con le luci di un aspetto: tonda a sinistra, quadra a destra, assente in galleria.
function drawBoards(aspect, { count, side, tunnel }, y = 0) {
    let s = '', next = 0;
    const alternate = aspect.code.includes(')-(');
    for (let i = 0; i < count; i++, y += 42) {
        const n = aspect.at.indexOf(i), color = aspect.lights[n];
        const blinks = n >= 0 && aspect.code.includes('(') && color !== 'R';
        const board = tunnel ? '<circle r="12" fill="#111"/>'
            : side === 'right' ? '<path d="M-20-20H20V20H-20Z" class="board"/>' : '<circle r="20" class="board"/>';
        s += `<g transform="translate(0 ${y + 21})">${board}<circle r="8" fill="#3a3a3a" stroke="#fff" stroke-width="1.6"/>`;
        if (n >= 0) s += `<circle r="8" fill="${LIGHT[color]}"${blinks ? ` class="blink${alternate && next++ ? ' second' : ''}"` : ''}/>`;
        s += '</g>';
    }
    return s;
}

const smallSignal = (aspect, o) => svg(`-22 -1 44 ${o.count * 42 + 2}`, drawBoards(aspect, o));

function drawField(aspect, o) {
    let y = 4, s = '';
    const stop = aspect.code === 'R';
    if (o.gantry) {
        s += '<path d="M-40 3H40" class="pole"/>';
        y += 6;
    }
    const top = y;
    // Sui ponti il numero sta sopra le vele.
    if (o.gantry && o.ref) {
        s += `<g transform="translate(0 ${y + 11})">${plate(o.ref)}</g>`;
        y += 23;
    }
    if (o.extras.includes('arrow')) {
        s += drawRow(['arrow'], y + 17, id => fieldExtra(id, !stop));
        y += 36;
    }
    s += drawBoards(aspect, o, y);
    // Sui ponti EST. e INT. stanno a fianco delle vele, sui pali sotto a tutto.
    const role = o.position && rolePlate(o.role, o.position);
    if (role && o.gantry) s += `<g transform="translate(42 ${y + 34})">${role}</g>`;
    y += o.count * 42;
    const plates = [...(o.category === 'main_repeated' ? ['RIP.'] : []), ...(o.caption ? o.caption.split(';') : [])];
    if (o.extras.includes('p')) {
        const pl = plates.findIndex(s => /^\d*\s*PL$/i.test(s)), [h, art] = permissivePlate(CLEAN.km(o.km), pl < 0 ? '' : plates.splice(pl, 1)[0].replace(' ', ''));
        s += `<g transform="translate(0 ${y + 3 + h / 2})">${art}</g>`;
        y += h + 3;
    }
    for (const row of fieldRows(o.extras, o.speed)) {
        // Rappel solo con una riduzione di velocità, avvio e avanzamento solo con il rosso.
        const lit = id => id.startsWith('rap') ? aspect.lights[0] === 'R' && !stop : id.startsWith('av') ? stop : id === 'i' ? !stop : true;
        s += drawRow(row, y + 19, id => fieldExtra(id, lit(id), o.number));
        y += 36;
    }
    for (const p of plates) {
        s += `<g transform="translate(0 ${y + 15})">${plate(p)}</g>`;
        y += 27;
    }
    if (role && !o.gantry) {
        s += `<g transform="translate(0 ${y + 20})">${role}</g>`;
        y += 36;
    }
    let pole = '';
    if (!o.tunnel) {
        const end = o.gantry ? y : y + 56;
        pole = `<path d="M0 ${top}V${end}" class="pole"/>`;
        // Il palo dei segnali di avviso è a strisce bianche e nere.
        if (o.category === 'distant') for (let p = o.gantry ? end : y + 6; p < end; p += 14) pole += `<path d="M0 ${p}V${p + 7}" class="stripe"/>`;
        y = end;
    }
    const half = role && o.gantry ? 64 : 42;
    return svg(`${-half} 0 ${half * 2} ${y + 4}`, pole + s, 'Il segnale come appare sul terreno');
}

// ---- Deviatoi ----

const track = (d, width = 4) => `<path d="${d}" fill="none" stroke="#000" stroke-width="${width}"/>`;
const PART_ART = {
    heavy: '<path d="M-14 12H12V-14Z"/>',
    'disc-info': '<g fill="none" stroke="#000" stroke-width="3"><path d="M-17-15V15M17-15V15"/><circle r="15"/></g><path d="M-15 0 14-6V6Z"/>',
    'disc-stop': '<g fill="none" stroke="#000" stroke-width="3"><path d="M-17-15V15M17-15V15"/><circle r="15"/></g><circle r="5"/>',
    trail: '<path d="M-14-14H14V14H-14ZM14-12-12 0 14 12" fill="#fff" stroke="#000" stroke-width="2.6"/>',
    notrail: '<path d="M-14-14H14V14H-14Z" fill="#fff" stroke="#000" stroke-width="2.6"/><path d="M-9-7V7M-9 0H9" stroke="#000" stroke-width="2.6"/>',
    indicator: '<path d="M-14-14H14V14H-14ZM-14-14 14 14M14-14-14 14" fill="#fff" stroke="#000" stroke-width="2.6"/>',
    'drive-trail': '<path d="M-17-8H17V8H-17Z" fill="#fff" stroke="#000" stroke-width="2.4"/>',
    'drive-half': '<path d="M-17-8H17V8H-17Z" fill="#fff" stroke="#000" stroke-width="2.4"/><path d="M-17-8H0V8H-17Z"/>',
    'drive-notrail': '<path d="M-17-8H17V8H-17Z" stroke="#000" stroke-width="2.4"/>',
    control: '<path d="M-8-9H8L0 9Z"/>',
    'control-trail': '<path d="M-8-9H8L0 9Z" fill="#fff" stroke="#000" stroke-width="2"/><path d="M0-9H8L0 9Z"/>',
    sid: '<path d="M-14 14H14M-8 14V-13H8V14M-5-7V5M-5-1H4" fill="none" stroke="#000" stroke-width="2.4"/>',
    // I segni del DCF sono quelli della presentazione RFI del 2021 per il CIFI: nell'allegato 4 dell'ISD non ci sono.
    dcf: '<path d="M-17 0-8.5-15H8.5L17 0 8.5 15H-8.5Z" fill="#fff" stroke="#000" stroke-width="2.4"/><path d="M-8.5-15H8.5L-8.5 15H8.5Z"/>',
    'dcf-rpa': '<path d="M-17 0-8.5-15H8.5L17 0 8.5 15H-8.5ZM-8.5-15V15M8.5-15V15" fill="#fff" stroke="#000" stroke-width="2.4"/>',
    limit: '<path d="M-4-15V15M4-15V15" stroke="#000" stroke-width="2.2"/>',
    'limit-neg': '<path d="M-4-15V15M4-15V15" stroke="#000" stroke-width="2.2"/><path d="M-18 0H-13M13 0H18M-13-5V5M-10-5V5M10-5V5M13-5V5" stroke="#000" stroke-width="2"/>'
};
// I fermadeviatoi: cerchio sulla rotaia di sinistra o quadro su quella di destra, sbarrati se non tallonabili, con un triangolo se controllati.
const stem = '<path d="M0 3V16" stroke="#000" stroke-width="2.4"/>', slash = '<path d="M-10 6 10-16" stroke="#000" stroke-width="2.4"/>';
for (const { id } of SWITCH_PARTS.filter(p => p.key)) {
    const lock = shape => stem + shape + ' fill="#fff" stroke="#000" stroke-width="2.4"/>' + (id.endsWith('notrail') ? slash : '') + (id.includes('control') ? '<path d="M9-5 18-10V0Z"/>' : '');
    const left = lock('<circle cy="-5" r="8"'), right = lock('<path d="M-7.5-12.5H7.5V2.5H-7.5Z"');
    PART_ART[id] = id.includes('both') ? `<g transform="translate(-12 0) scale(.66)">${left}</g><g transform="translate(8 0) scale(.66)">${right}</g>` : id.includes('right') ? right : left;
}
const crossbar = '<path d="M-14-5H14" stroke="#000" stroke-width="2.4"/>', halfLock = '<circle cy="-5" r="8" fill="#fff" stroke="#000" stroke-width="2.4"/><path d="M0-13A8 8 0 0 1 0 3Z"/>';
Object.assign(PART_ART, {
    'lock-electric': `<circle cy="-5" r="8"/>${stem}${crossbar}`,
    'lock-electric-notrail': `<circle cy="-5" r="8"/>${stem}${crossbar}${slash}`,
    'lock-electric-normal': halfLock + stem + crossbar,
    'lock-electric-normal-notrail': halfLock + stem + crossbar + slash,
    'lock-external': '<circle r="4"/>',
    lever: '<path d="M-14-12V6H14" fill="none" stroke="#000" stroke-width="2.4"/><circle cy="6" r="4"/>',
    heating: '<path d="M-19 0H19M-13 6-9-6-4 6 0-6 4 6 9-6 13 6" fill="none" stroke="#000" stroke-width="2.2" stroke-linejoin="bevel"/>'
});
// La leva a mano è attaccata alla sua manovra elettrica.
const LEVER_ON_DRIVE = '<path d="M-17-8V16H8" fill="none" stroke="#000" stroke-width="2.4"/><circle cx="-4" cy="16" r="4"/>';
const SWITCH_ICON = {
    simple: track('M0 34H60') + track('M10 29H22L36 12H60'),
    single_slip: track('M0 24H60') + track('M18 20H28L42 6H60') + track('M0 42H16L37 18'),
    double_slip: track('M0 24H60') + track('M18 20H28L42 6H60') + track('M0 42H16L30 28H42') + track('M24 31 37 17'),
    crossover: track('M0 8H60') + track('M0 38H60') + track('M10 34H20L38 12H50')
};

// Le misure sono quelle delle figure di segnalifs.it. Per il ramo a destra il disegno è capovolto.
function drawSwitch({ type, side, normal, speed, parts, keys }) {
    const has = id => parts.includes(id), slip = type.endsWith('slip');
    const height = slip ? 176 : type === 'crossover' ? 122 : 116;
    const flip = side === 'right' && !slip;
    const place = (x, y, art) => `<g transform="translate(${x} ${flip ? height - y : y})">${art}</g>`;
    let s = '', over = '';
    if (type === 'simple') {
        const straight = normal === 'straight';
        s += track(straight ? 'M0 95H300' : 'M60 95H300') + track(straight ? 'M32 86H90L148 28H300' : 'M0 86H90L148 28H300');
        if (has('heavy')) s += '<path d="M90 86H115V61Z"/>';
    } else if (slip) {
        s += track('M0 88H300') + track('M82 77H140L194 23H300');
        s += type === 'double_slip' ? track('M0 153H93L146 100H202') + track('M112 115 163 66') : track('M0 153H76L163 66');
        if (has('heavy')) s += '<path d="M122 88H140L122 106ZM143 88H158V72Z"/>';
        over += [['b', 14, 74], ['a', 14, 140], ['c', 284, 14], ['d', 284, 74]].map(([t, x, y]) => place(x, y, `<text text-anchor="middle" font-size="20">${t}</text>`)).join('');
    } else {
        s += track('M0 22H300') + track('M0 100H300') + track('M75 90H122L180 32H221');
        if (has('heavy')) s += '<path d="M122 90H147V65ZM180 32H155V57Z"/>';
    }
    // La traversa limite sta dove il ramo deviato si stacca, tra i due binari.
    if (has('limit') || has('limit-neg')) {
        const [x, top, bottom] = slip ? [186, 33, 86] : type === 'crossover' ? [149, 66, 98] : [122, 56, 93];
        s += track(`M${x} ${top}V${bottom}M${x + 11} ${top - 11}V${bottom}`, 2.4);
        if (has('limit-neg')) s += '<g fill="none" stroke="#fff" stroke-width="5">' + (type === 'crossover' ? '' : `<path d="M262 ${slip ? 23 : 28}H268"/>`) + '</g>' +
            (type === 'crossover' ? '' : track(`M261 ${slip ? 14 : 19}V${slip ? 32 : 37}M269 ${slip ? 14 : 19}V${slip ? 32 : 37}`, 2.4));
    }
    if (speed) {
        const [x, y] = slip ? [138, 34] : type === 'crossover' ? [122, 52] : [92, 48];
        over += place(x, y, `<g transform="${flip ? 'scale(1 -1)' : ''}"><path d="M-14 14 14-14" stroke="#000" stroke-width="2.6"/><path d="M-19 19-15 8-8 15ZM19-19 15-8 8-15Z"/></g>`);
        over += place(x - 26, y - 8, text(speed, 20));
    }
    // Le altre figure stanno in fila sotto il disegno, sei per riga.
    const driven = SWITCH_PARTS.some(p => p.electric && has(p.id)), locked = SWITCH_PARTS.filter(p => p.key && has(p.id)).map(p => p.id);
    const marks = SWITCH_PARTS.map(p => p.id).filter(id => has(id) && id !== 'heavy' && !id.startsWith('limit') && !(id === 'lever' && driven) && !locked.includes(id));
    // I fermadeviatoi a chiave stanno in fondo, seguiti dai numeri delle chiavi.
    marks.push(...locked);
    marks.forEach((id, i) => { over += `<g transform="translate(${24 + i % 6 * 48} ${height + 26 + Math.floor(i / 6) * 44})">${PART_ART[id]}${id.startsWith('drive') && has('lever') ? LEVER_ON_DRIVE : ''}</g>`; });
    let rows = Math.ceil(marks.length / 6);
    if (locked.length && keys) {
        const label = `(${keys})`, size = 19, free = 6 - marks.length % 6;
        // Se non ci stanno accanto, i numeri vanno sulla riga sotto.
        const fits = marks.length % 6 && label.length * size * 0.6 < free * 48, x = fits ? marks.length % 6 * 48 + 2 : 4;
        if (!fits) rows++;
        over += `<text x="${x}" y="${height + 28 + (rows - 1) * 44}" font-size="${Math.min(size, 290 / label.length / 0.6).toFixed(1)}">${escape(label)}</text>`;
    }
    const extra = rows * 44 + (rows ? 6 : 0);
    return svg(`-4 0 308 ${height + extra}`, `<g transform="${flip ? `translate(0 ${height}) scale(1 -1)` : ''}">${s}</g>${over}`, 'Il deviatoio come appare sul piano schematico');
}

// ---- Altri componenti, in un riquadro di 100 per 80 ----

// La situazione scelta nella guida, con il treno che va da sinistra a destra.
function drawGuide({ kind, go, next, distance, close, stub }) {
    const rail = (d, width = 3) => `<path d="${d}" fill="none" stroke="#000" stroke-width="${width}"/>`;
    const word = (x, y, s, anchor = 'middle', weight = 400) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="11.5" font-weight="${weight}">${s}</text>`;
    const post = (x, name, bold) => `<path d="M${x} 84V62" stroke="#000" stroke-width="2"/><circle cx="${x}" cy="55" r="7" fill="${bold ? '#1f66c1' : '#fff'}" stroke="#000" stroke-width="2"/>${word(x, 40, name, 'middle', bold ? 700 : 400)}`;
    const speeds = list => list.filter(v => v !== '0').join(', ');
    const distant = kind === 'distant', away = !distant && speeds(go), ends = !distant && (stub === 'straight' || stub === 'both'), sideEnds = away && (stub === 'diverging' || stub === 'both');
    const far = { far: 'oltre 2000 m', normal: '600-2000 m', veryshort: 'molto vicino' }[distance];
    let out = rail(ends ? 'M6 84H176' : 'M6 84H314');
    if (ends) out += rail('M170 76H177V92H170');
    if (away) out += rail(`M52 84 74 112H${sideEnds ? 176 : 196}`) + (sideEnds ? rail('M170 104H177V120H170') : '') + word(120, 128, `deviata a ${away} km/h`);
    out += post(34, distant ? 'Avviso' : 'Questo', true);
    if (!ends) {
        out += post(196, 'Successivo') + word(distance === 'far' ? 82 : 115, 76, distant ? 'distanza di frenatura' : far);
        if (!distant && distance === 'far') out += post(130, 'Avviso');
        if (speeds(next)) out += rail('M212 84 234 112H314') + word(270, 128, `a ${speeds(next)} km/h`);
        if (close) out += post(286, 'Seguente') + word(241, 76, '&lt; 1200 m');
    }
    return out;
}

const line = (d, width = 3) => `<path d="${d}" fill="none" stroke="#000" stroke-width="${width}"/>`;
const rings = points => points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#000" stroke-width="1.8"/>`).join('');
const LOW = '<path d="M35 22V58" stroke="#000" stroke-width="3"/>';
const TREE = line('M32 6H68V42H32Z') + rings([[50, 13], [50, 24], [40, 35], [50, 35], [60, 35]]) + line('M50 42V74M43 74H57');
const cabin = (x, y, w, h) => line(`M${x} ${y}h${w}v${h}h${-w}Z`) + `<path d="M${x + w / 4} ${y + h * 0.26}h${w / 2}" stroke="#000" stroke-width="5"/><circle cx="${x + w / 2}" cy="${y + h * 0.66}" r="3.5"/>`;
// Le sbarre stanno ai due lati della strada; drive è la figura della manovra, dir il verso verso l'esterno.
function crossing(drive, over = '') {
    const half = dir => line(`M${50 - 9 * dir} ${40 - 34 * dir}V${40 - 9 * dir}M${50 + 9 * dir} ${40 - 34 * dir}V${40 - 9 * dir}H${50 - 22 * dir}`, 2.6) + `<g transform="translate(${50 - 26 * dir} ${40 - 9 * dir}) scale(${dir})">${drive}</g>`;
    return '<path d="M0 40H100" stroke="#000" stroke-width="3" stroke-dasharray="11 6"/>' + half(1) + half(-1) + over;
}
// Quattro bracci, ognuno con la sua manovra e il suo segnale stradale.
const fourArms = '<path d="M0 40H100" stroke="#000" stroke-width="3" stroke-dasharray="11 6"/>' + line('M34 4V27M66 4V27M34 53V76M66 53V76', 2.6) + line('M22 22H47M53 22H78M22 58H47M53 58H78', 2.4) +
    [[22, 22, 1], [78, 22, 1], [22, 58, -1], [78, 58, -1]].map(([x, y, dir]) => `<g transform="translate(${x} ${y}) scale(1 ${dir})"><path d="M-5-5H5V5H-5Z"/><path d="M-6-18 0-8 6-18" fill="none" stroke="#000" stroke-width="1.8"/><path d="M0-8-3.6-14H3.6Z"/></g>`).join('');
const paipl = (v, x, y) => v.paipl ? `<g transform="translate(${x} ${y})">${text('PAIPL', 11)}</g>` : '';
const keyText = (v, x, y, size = 13) => v.keys ? `<g transform="translate(${x} ${y})">${text(`(${v.keys})`, Math.min(size, 34 / v.keys.length))}</g>` : '';
const keyRing = (x, y) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#fff" stroke="#000" stroke-width="2"/>`;
// Il pedale a braccetti: il cuneo punta nel verso del movimento.
const arms = (x, y, dir) => `<g transform="translate(${x} ${y}) scale(${dir} 1)"><path d="M-12-12H12V12H-12ZM-12 7H12M-12-12 12-2.5-12 7" fill="#fff" stroke="#000" stroke-width="2"/></g>`;
const derail = (v, wedges) => (v.lock ? line('M34 30V62', 2.4) + keyRing(34, 66) + keyText(v, 60, 67) : '') + (v.lock === 'control' ? '<path d="M34 36 24 30V42Z"/>' : '') + wedges;
const DRIVE = fill => `<path d="M-5-5H5V5H-5Z" fill="${fill}" stroke="#000" stroke-width="2"/>`;
const WEDGE = '<path d="M0 0H15L21 16H0Z"/>';
const COMPONENT_ART = {
    'low-light': LOW + '<circle cx="52" cy="40" r="16" fill="#fff" stroke="#000" stroke-width="3"/>' + line('M41 29 63 51M63 29 41 51', 2.5),
    'low-turn': LOW + '<circle cx="52" cy="40" r="17"/>',
    'low-virtual': LOW + '<circle cx="52" cy="40" r="16" fill="#fff" stroke="#000" stroke-width="3"/>',
    high: '<path d="M22 40 36 16H64L78 40 64 64H36Z" fill="#111"/><path d="M36 40H64" stroke="#fff" stroke-width="6"/>',
    stake: '<path d="M40 18 50 7 60 18V74H40Z" fill="#fff" stroke="#000" stroke-width="2"/><path d="M40 18H60V29H40ZM40 40H60V51H40ZM40 63H60V74H40Z"/>',
    'start-high': line('M40 8H60V44H40Z') + rings([[50, 18], [50, 33]]) + line('M50 44V72M43 72H57'),
    'start-low': line('M40 28H60V64H40Z') + rings([[50, 38], [50, 53]]) + line('M32 65H68', 4),
    pl: TREE,
    'pl-distant': TREE,
    track: line('M0 40H100'),
    'track-main': line('M0 40H100', 8),
    stop: line('M0 40H66') + line('M58 28H67V52H58', 4),
    building: line('M18 18H82V62H18Z'),
    station: line('M18 18H82V62H18Z') + `<g transform="translate(50 40)">${text('FV', 26)}</g>`,
    box: cabin(18, 18, 64, 44),
    'station-box': cabin(27, 4, 46, 26) + line('M18 30H82V74H18Z') + `<g transform="translate(50 52)">${text('FV', 26)}</g>`,
    turntable: '<circle cx="50" cy="40" r="20" fill="#fff" stroke="#000" stroke-width="3"/>' + line('M0 40H100') + line('M22 12 36 26M64 54 78 68'),
    gauge: line('M0 40H100') + line('M66 8V72M40 14H49L61 29V51L49 66H40') + line('M61 35H66M61 45H66', 2),
    scale: line('M0 48H100') + line('M28 32H72M28 64H72M34 32V64M41 32V64M48 32V64M55 32V64M62 32V64M67 32V64', 2.4) + `<g transform="translate(50 17)">${text('00t', 17)}</g>`,
    hump: '<circle cx="50" cy="24" r="17" fill="#fff" stroke="#000" stroke-width="3"/>' + line('M33 24H67M50 7V74M38 36 62 12M43 74H57'),
    platform: line('M0 14H100M0 66H100', 2) + line('M12 24H88V56H12ZM17 24V56M22 24V56M78 24V56M83 24V56', 2.4),
    'one-way': line('M0 40H100', 6) + '<path d="M66 28 86 40 66 52Z"/>',
    'two-way': line('M0 40H100', 6) + '<path d="M66 28 86 40 66 52ZM34 28 14 40 34 52Z"/>',
    'joint-one': line('M0 40H46M50 40H100M50 30V50'),
    'joint-two': line('M0 40H46M54 40H100M46 30V50M54 30V50'),
    'derail-one': v => derail(v, `<g transform="translate(34 ${v.lock ? 14 : 27}) scale(1.6)">${WEDGE}</g>`),
    'derail-two': v => derail(v, [v.lock ? 34 : 14, v.lock ? 66 : 52].map(x => `<g transform="translate(${x} ${v.lock ? 14 : 27}) scale(${v.lock ? 1.4 : 1.6} 1.6)">${WEDGE}</g>`).join('')),
    bar: v => '<path d="M46 26H54V66H46Z"/>' + (v.barLock ? line('M50 26V16', 2.4) + keyRing(50, 12) + keyText(v, 74, 13) : ''),
    phone: `<circle cx="50" cy="40" r="17" fill="#fff" stroke="#000" stroke-width="3"/><g transform="translate(50 40)">${text('T', 22)}</g>`,
    'phone-booth': line('M33 23H67V57H33Z') + `<g transform="translate(50 40)">${text('T', 22)}</g>`,
    'lc-local': crossing('<path d="M-2-6V6M-2 0H6" stroke="#000" stroke-width="2.6"/>'),
    'lc-wire': crossing(DRIVE('#fff')),
    'lc-wire2': crossing(DRIVE('#fff') + '<path d="M-12-3H-5M-12 3H-5" stroke="#000" stroke-width="2"/>'),
    'lc-electric': v => crossing(DRIVE('#000')) + paipl(v, 20, 68),
    'lc-lights': v => crossing(DRIVE('#000') + '<path d="M0-7-4-14H4Z"/><circle cx="17" r="2.6"/>') + paipl(v, 20, 68),
    'lc-four': v => fourArms + (v.paipl ? `<g transform="translate(50 33)">${text('PAIPL', 9)}</g>` : ''),
    keybox: v => line('M27 4H73V76H27Z', 2.4) + `<g transform="translate(50 15)">${text(v.keyboxName || 'D10', Math.min(15, 62 / (v.keyboxName || 'D10').length))}</g>` +
        '<circle cx="42" cy="32" r="4.5"/><path d="M42 32 47 50H37Z"/>' + `<g transform="translate(60 40)">${text(`(${v.keys || '10'})`, Math.min(12, 36 / ((v.keys || '10').length + 2)))}</g>` +
        [38, 62].map(x => `<circle cx="${x}" cy="63" r="7" fill="#fff" stroke="#000" stroke-width="1.8"/>`).join('') + line('M33 58 43 68M43 58 33 68', 1.8) + '<circle cx="62" cy="63" r="2"/>',
    'ground-lever': v => {
        const reverse = v.lever === 'reverse', x = reverse ? 36 : 54;
        return line(`M${reverse ? 14 : 24} 34H86`, 2.6) + '<path d="M72 28H84V40H72Z"/>' + (reverse ? '<path d="M14 28H26V40H14Z" fill="#fff" stroke="#000" stroke-width="2.4"/><circle cx="50" cy="34" r="4"/>' : '<circle cx="24" cy="34" r="4"/>') +
            line(`M${x} 34V52`, 2.4) + keyRing(x, 56) + keyText({ keys: v.keys || '1' }, x + 20, 57);
    },
    pedal: v => ({
        two: line('M0 40H100') + '<path d="M38 32H62V48H38Z"/>',
        left: line('M0 52H100') + arms(50, 39, -1),
        right: line('M0 52H100') + arms(50, 39, 1),
        pair: line('M0 40H100') + arms(26, 53, 1) + arms(74, 27, 1),
        both: line('M0 52H100') + '<path d="M38 28H62V51H38ZM38 45H62" fill="#fff" stroke="#000" stroke-width="2"/><path d="M38 28 50 36.5 38 45ZM62 28 50 36.5 62 45Z"/>'
    })[v.pedal] || line('M0 48H100') + '<path d="M38 34H62V48H38Z"/>',
    // Una freccia aperta è una boa fissa, un triangolo una commutata; il verso opposto gira tutto il disegno.
    balise: v => {
        const kinds = (v.baliseKind || 'fixed;fixed').split(';'), left = 50 - kinds.length * 15;
        const plates = kinds.map((kind, i) => `<g transform="translate(${left + i * 30} 0)">${line(`M0 28H30V52H0ZM8 33 23 40 8 47${kind === 'switchable' ? 'Z' : ''}`, 2)}</g>`).join('');
        return line(`M0 40H${left}M${100 - left} 40H100`) + (v.baliseWay === 'backward' ? `<g transform="rotate(180 50 40)">${plates}</g>` : plates) +
            (v.baliseRef ? `<g transform="translate(50 66)">${text(v.baliseRef, Math.min(16, 90 / v.baliseRef.length))}</g>` : '');
    },
    circuit: v => line('M0 58H46M54 58H100M46 48V68M54 48V68') + `<circle cx="22" cy="30" r="17" fill="#fff" stroke="#000" stroke-width="2.2"/><g transform="translate(22 30)">${text(v.circuit || '13', Math.min(18, 34 / (v.circuit || '13').length))}</g>`,
    trolley: line('M24 22H76V58H24Z', 2.6) + '<circle cx="50" cy="40" r="15" fill="#fff" stroke="#000" stroke-width="2.4"/><path d="M50 25A15 15 0 0 0 50 55Z"/>',
    'lc-tv': crossing(DRIVE('#000') + '<circle cx="17" r="2.6"/>', '<path d="M38 32H62V48H38Z" fill="#fff"/>' + `<g transform="translate(50 40)">${text('TV', 17)}</g>`),
    gate: line('M0 40H100') + line('M70 8H42V72H70') + '<path d="M70 8Q68 32 46 40 68 48 70 72" fill="none" stroke="#000" stroke-width="3" stroke-dasharray="6 4"/>'
};
