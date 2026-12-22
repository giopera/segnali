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
function indicator(letters) {
    const label = letters.map(l => `${l}.`).join(''), size = Math.min(13, 58 / label.length), half = Math.max(14, label.length * size * 0.66);
    return `<path d="M-11-11H11V11H-11ZM-11-11 11 11M11-11-11 11" fill="#fff" stroke="#000" stroke-width="2"/><path d="M-14 9h${-half}" stroke="#000" stroke-width="1.4"/><text x="${-14 - half / 2}" y="6" text-anchor="middle" font-size="${size}" font-weight="700">${label}</text>`;
}

// Come sul terreno. lit dice se è acceso con l'aspetto mostrato.
function fieldExtra(id, lit = true, number = '') {
    const extra = EXTRAS.find(e => e.id === id), on = lit ? '#fff' : '#3a3a3a';
    const box = '<path d="M-15-15H15V15H-15Z" fill="#111" stroke="#fff" stroke-width="1.5"/>';
    // Le strisce del rappel sono file di punti luminosi.
    const strip = `stroke="${on}" stroke-width="4" stroke-dasharray="2.6 1.2"`;
    switch (id) {
        case 'arrow': return `${box}<g stroke="${on}" fill="${on}">${ARROW}</g>`;
        case 'ava': case 'avv': case 'avv2':
            return `<path d="M-19-10H19V10H-19Z" fill="#111" stroke="#fff" stroke-width="1.5"/><g fill="${!lit ? '#3a3a3a' : id === 'ava' ? '#4aa3ff' : '#fff'}"><circle cx="-9" r="5.5"/><circle cx="9" r="5.5"/></g>`;
        case 'tri30': case 'tri60': return planExtra(id);
        case 'rap1': return `${box}<path d="M-11 0H12" ${strip}/>`;
        case 'rap2': return `${box}<path d="M-11-8H12M-11 8H12" ${strip}/>`;
        case 'p': return `<path d="M-14-14H14V14H-14Z" fill="#fff" stroke="#000" stroke-width="2"/>${text('P', 21)}`;
        case 'i': return box + text((number || '1').slice(0, 2), 20, on);
        default: return `${box}<g${extra.blink ? ' class="blink"' : ''}>${text(extra.letter, 20, on)}</g>`;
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
// Sul piano le lettere luminose e la direzione stanno in un solo indicatore.
function planRows(extras, speed) {
    const lit = EXTRAS.filter(e => e.letter && e.id !== 'p' && extras.includes(e.id)).map(e => e.plan || e.letter);
    const rows = extraRows(extras.filter(id => !EXTRAS.find(e => e.id === id).letter || id === 'p'), speed).map(row => drawRow(row, 0, planExtra));
    const lights = rows.length && extras.some(id => id.startsWith('av')) ? rows.pop() : '';
    return [...rows, lit.length ? indicator([...new Set(lit)]) : '', lights].filter(Boolean);
}
const drawRow = (row, y, draw) => row.map((id, i) =>
    `<g transform="translate(${(i - (row.length - 1) / 2) * 34} ${y})">${draw(id)}</g>`).join('');

// Le tabelle sul palo, centrate in 0,0. EST. e INT. sono quasi quadrate, con il numero su una seconda riga.
const lineText = (s, size, y = 0, weight = 600) => `<text y="${y + size * 0.36}" text-anchor="middle" font-size="${size}" font-weight="${weight}">${escape(s)}</text>`;
const plateBack = (w, h, fill) => `<path d="M${-w / 2} ${-h / 2}h${w}v${h}h${-w}Z" fill="${fill}" stroke="#222" stroke-width="1.8"/>`;
function rolePlate(role, position) {
    const [, name, n] = /^(EST|INT)\s*(\d*)$/.exec(position), fill = role === 'entry' ? '#eaa61c' : '#f4f3ee';
    return plateBack(36, 32, fill) + (n ? lineText(`${name}.`, 13, -7) + lineText(`N° ${n}`, 13, 8) : lineText(`${name}.`, 13));
}
// Le altre scritte sono nere su bianco. Il numero dei passaggi a livello è più piccolo di PL.
function plate(s) {
    const pl = /^(\d+)\s*PL$/i.exec(s);
    if (pl) return plateBack(38, 24, '#fff') + `<text x="17" y="8" text-anchor="end" font-size="21" font-weight="800"><tspan font-size="14">${pl[1]}</tspan>PL</text>`;
    const size = Math.min(15, 104 / s.length);
    return plateBack(Math.max(28, s.length * size * 0.68 + 8), 20, '#fff') + lineText(s, size, 0, 700);
}

// ---- Il segnale intero ----

function drawPlan({ lamps, above, below, side, tunnel, gantry, extras, speed }) {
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
    const rows = planRows(extras, speed), top = y;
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
    const half = parts.includes('font-size') ? 66 : 40;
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
        s += `<g transform="translate(0 ${y + 21})">${board}<circle r="8" fill="#3a3a3a"/>`;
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
    for (const row of extraRows(o.extras, o.speed)) {
        // Rappel solo con una riduzione di velocità, avvio e avanzamento solo con il rosso.
        const lit = id => id.startsWith('rap') ? aspect.lights[0] === 'R' && !stop : id.startsWith('av') ? stop : id === 'i' ? !stop : true;
        s += drawRow(row, y + 19, id => fieldExtra(id, lit(id), o.number));
        y += 36;
    }
    const plates = [...(o.category === 'main_repeated' ? ['RIP.'] : []), ...(o.caption ? o.caption.split(';') : [])].map(s => plate(s));
    for (const p of plates) {
        s += `<g transform="translate(0 ${y + 15})">${p}</g>`;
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
    'lock-key': '<circle cy="-5" r="8" fill="#fff" stroke="#000" stroke-width="2.4"/><path d="M0 3V16" stroke="#000" stroke-width="2.4"/>',
    'lock-key-notrail': '<circle cy="-5" r="8" fill="#fff" stroke="#000" stroke-width="2.4"/><path d="M0 3V16M-10 6 10-16" stroke="#000" stroke-width="2.4"/>',
    'lock-electric': '<circle cy="-5" r="8"/><path d="M0-3V16M-14-5H14" stroke="#000" stroke-width="2.4"/>',
    control: '<path d="M-8-9H8L0 9Z"/>',
    'control-trail': '<path d="M-8-9H8L0 9Z" fill="#fff" stroke="#000" stroke-width="2"/><path d="M0-9H8L0 9Z"/>',
    sid: '<path d="M-17 0-8.5-15H8.5L17 0 8.5 15H-8.5Z" fill="#fff" stroke="#000" stroke-width="2.4"/><path d="M-8.5-15H8.5L-8.5 15H8.5Z"/>',
    dcf: '<path d="M-19-8H19V8H-19Z"/>',
    limit: '<path d="M-4-15V15M4-15V15" stroke="#000" stroke-width="2.2"/>',
    'limit-neg': '<path d="M-4-15V15M4-15V15" stroke="#000" stroke-width="2.2"/><path d="M-18 0H-13M13 0H18M-13-5V5M-10-5V5M10-5V5M13-5V5" stroke="#000" stroke-width="2"/>'
};
const SWITCH_ICON = {
    simple: track('M0 34H60') + track('M10 29H22L36 12H60'),
    single_slip: track('M0 24H60') + track('M18 20H28L42 6H60') + track('M0 42H16L37 18'),
    double_slip: track('M0 24H60') + track('M18 20H28L42 6H60') + track('M0 42H16L30 28H42') + track('M24 31 37 17'),
    crossover: track('M0 8H60') + track('M0 38H60') + track('M10 34H20L38 12H50')
};

// Le misure sono quelle delle figure di segnalifs.it. Per il ramo a destra il disegno è capovolto.
function drawSwitch({ type, side, normal, speed, parts }) {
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
    const marks = SWITCH_PARTS.map(p => p.id).filter(id => has(id) && id !== 'heavy' && !id.startsWith('limit'));
    marks.forEach((id, i) => { over += `<g transform="translate(${24 + i % 6 * 48} ${height + 26 + Math.floor(i / 6) * 44})">${PART_ART[id]}</g>`; });
    const extra = Math.ceil(marks.length / 6) * 44 + (marks.length ? 6 : 0);
    return svg(`-4 0 308 ${height + extra}`, `<g transform="${flip ? `translate(0 ${height}) scale(1 -1)` : ''}">${s}</g>${over}`, 'Il deviatoio come appare sul piano schematico');
}

// ---- Altri componenti, in un riquadro di 100 per 80 ----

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
    'derail-one': `<g transform="translate(34 27) scale(1.6)">${WEDGE}</g>`,
    'derail-two': `<g transform="translate(14 27) scale(1.6)">${WEDGE}</g><g transform="translate(52 27) scale(1.6)">${WEDGE}</g>`,
    bar: '<path d="M46 20H54V60H46Z"/>',
    phone: `<circle cx="50" cy="40" r="17" fill="#fff" stroke="#000" stroke-width="3"/><g transform="translate(50 40)">${text('T', 22)}</g>`,
    'phone-booth': line('M33 23H67V57H33Z') + `<g transform="translate(50 40)">${text('T', 22)}</g>`,
    'lc-local': crossing('<path d="M-2-6V6M-2 0H6" stroke="#000" stroke-width="2.6"/>'),
    'lc-wire': crossing(DRIVE('#fff')),
    'lc-wire2': crossing(DRIVE('#fff') + '<path d="M-12-3H-5M-12 3H-5" stroke="#000" stroke-width="2"/>'),
    'lc-electric': crossing(DRIVE('#000')),
    'lc-lights': crossing(DRIVE('#000') + '<path d="M0-7-4-14H4Z"/><circle cx="17" r="2.6"/>'),
    'lc-tv': crossing(DRIVE('#000') + '<circle cx="17" r="2.6"/>', '<path d="M38 32H62V48H38Z" fill="#fff"/>' + `<g transform="translate(50 40)">${text('TV', 17)}</g>`),
    gate: line('M0 40H100') + line('M70 8H42V72H70') + '<path d="M70 8Q68 32 46 40 68 48 70 72" fill="none" stroke="#000" stroke-width="3" stroke-dasharray="6 4"/>'
};

// ---- Cartelli, come sono sul terreno ----
// L'aspetto segue le icone di OpenRailwayMap-vector e le descrizioni di segnalifs.it; i disegni sono fatti qui.

const box = (x, y, w, h, fill = '#111', stroke = '#fff') => `<path d="M${x} ${y}h${w}v${h}h${-w}Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;
const at = (x, y, art) => `<g transform="translate(${x} ${y})">${art}</g>`;
const fit = (s, width, max, fill) => text(s, Math.min(max, width / Math.max(1, String(s).length) / 0.6), fill);
const RED = '#d3202a', YELLOW = '#ffd21f', POLE = '<path d="M50 30V80" class="pole"/>';
// La freccia o i triangoli puntano verso il binario.
const toTrack = v => v.side === 'right' ? -1 : 1;

function board(v, slant, middle = '') {
    const n = Number(v.stripes) || 3, w = 22, h = 72, step = Math.min(13, (slant ? h - 12 : h) / n), thick = step * 0.5;
    let s = '';
    for (let i = 0; i < n; i++) {
        const y = 40 + (i - (n - 1) / 2) * step, d = slant ? 6 : 0;
        s += `<path d="M39 ${y + d - thick / 2}L61 ${y - d - thick / 2}V${y - d + thick / 2}L39 ${y + d + thick / 2}Z" fill="#fff"/>`;
    }
    return box(39, 4, w, h) + s + middle + box(39, 4, w, h, 'none', '#111');
}
function triangleBoard(v, back, front) {
    const dir = toTrack(v), marks = v.triangles === '2' ? [20, 60] : [40];
    return box(39, 4, 22, 72, back, '#111') + marks.map(y => at(50, y, `<path d="M${-7 * dir}-9 ${8 * dir} 0 ${-7 * dir} 9Z" fill="${front}"/>`)).join('');
}
const marker = (v, back, front, edge) => POLE + box(24, 8, 52, 52, back, edge) + at(50, 34, `<g transform="scale(${toTrack(v)} 1)">${front}</g>`);

// Un riquadro nero per ogni rango, uno sotto l'altro; sotto, le strisce dell'avviso.
function speedSign(list, arrow, stripes) {
    const speeds = (list || '160').split(';').slice(0, 3), foot = stripes ? 18 : 0, h = Math.min(30, (76 - foot) / speeds.length);
    let y = (80 - h * speeds.length - foot) / 2, s = POLE;
    for (const speed of speeds) {
        s += box(18, y, 64, h) + at(50, y + h / 2, fit(speed, 56, h * 0.85, '#fff'));
        y += h;
    }
    if (stripes) s += slashes(y, foot, stripes);
    if (arrow) s += at(arrow === 'left' ? 9 : 91, 40, `<path d="M${arrow === 'left' ? '-7 0 6-8V8' : '7 0-6-8V8'}Z" fill="#111"/>`);
    return s;
}
const slashes = (y, h, n) => box(18, y, 64, h) + (n === '2' ? [34, 62] : [50]).map(x => `<path d="M${x - 12} ${y + h - 2}L${x + 12} ${y + 2}" stroke="#fff" stroke-width="4"/>`).join('');
const haltSign = y => box(18, y, 64, 34) + `<path d="M50 ${y}v34" stroke="#fff" stroke-width="9"/>`;

// Cartelli affiancati: rosso dove ci si ferma, giallo per l'avviso.
function sizeSign(v) {
    const signs = [...(v.size ? [[v.size, RED, '#fff']] : []), ...(v.sizeNext || '').split(';').filter(Boolean).slice(0, 3).map(s => [s, YELLOW, '#000'])];
    if (!signs.length) signs.push(['250', RED, '#fff']);
    const w = Math.min(44, 96 / signs.length), left = 50 - w * signs.length / 2;
    return POLE + signs.map(([s, back, ink], i) => box(left + i * w, 18, w, 36, back, '#111') + at(left + (i + 0.5) * w, 36, fit(s, w - 6, 22, ink))).join('');
}
function carsSign(v) {
    const next = (v.carsNext || '').split(';').filter(Boolean), empty = !v.cars && !next.length;
    // In senso orario dal riquadro in basso a sinistra.
    return POLE + [[20, 38], [20, 6], [52, 6], [52, 38]].map(([x, y], i) => {
        const s = i ? next[i - 1] || '' : v.cars || (empty ? '8' : '');
        return box(x, y, 32, 32, !s ? '#fff' : i ? YELLOW : RED, '#111') + at(x + 16, y + 16, fit(s, 28, 20, i ? '#000' : '#fff'));
    }).join('');
}
function routeBoard(v) {
    const names = (v.destinations || '|Milano|Verona').split('|'), five = names.length > 3;
    const turns = five ? [-90, -45, 0, 45, 90] : [-45, 0, 45];
    return box(3, 6, 94, 68) + names.slice(0, turns.length).map((name, i) => {
        if (!name) return '';
        const [x, y] = five ? [[20, 67], [24, 20], [50, 13], [76, 20], [80, 67]][i] : [[22, 24], [50, 14], [78, 24]][i];
        return `<g transform="translate(50 ${five ? 54 : 62}) rotate(${turns[i]})"><path d="M0-4V-22" stroke="#fff" stroke-width="4"/><path d="M0-32-6-20H6Z" fill="#fff"/></g>` + at(x, y, fit(name, 28, 9, '#fff'));
    }).join('');
}
const exitSign = (name, dash) => POLE + box(18, 6, 64, 64, '#fff', '#111') + `<circle cx="50" cy="38" r="27" fill="none" stroke="#111" stroke-width="4"${dash ? ' stroke-dasharray="9 6"' : ''}/>` + at(50, 38, fit(name || 'Nome', 44, 13));
// Cartelli di cui non c'è un riferimento: una targa neutra con il nome.
const nameplate = rows => POLE + '<path d="M8 18H92V56H8Z" fill="#fff" stroke="#555" stroke-width="1.6" stroke-dasharray="5 3"/>' + rows.map((s, i) => at(50, 37 + (i - (rows.length - 1) / 2) * 15, fit(s, 78, 14))).join('');
const splitKm = v => (v.position || v.km || '110.5').split('.');

Object.assign(COMPONENT_ART, {
    'board-main': v => board(v, true),
    'board-distant': v => board(v, false),
    'board-permissive': v => board(v, true, `<path d="M50 4V76" stroke="${YELLOW}" stroke-width="4"/>`),
    'board-pl': () => box(39, 4, 22, 72, '#111', '#111') + `<path d="M39 4h11v18h-11ZM50 22h11v18h-11ZM39 40h11v18h-11ZM50 58h11v18h-11Z" fill="${YELLOW}"/>`,
    'board-stop': v => triangleBoard(v, '#111', '#fff'),
    'board-location': v => triangleBoard(v, '#fff', '#111'),
    speed: v => speedSign(v.speeds, v.speedArrow),
    'speed-distant': v => speedSign(v.speedsNext, v.speedArrowNext, v.speedStripes || '1'),
    'speed-depot': v => nameplate(['Velocità Max', `km/h ${v.speedDepot || '30'}`]),
    halt: () => POLE + haltSign(18),
    'halt-distant': v => POLE + haltSign(8) + slashes(42, 18, v.haltStripes || '1'),
    'halt-size': sizeSign,
    'halt-cars': carsSign,
    'halt-model': v => {
        const models = (v.model || 'ETR 500').split(';').slice(0, 3);
        return POLE + box(12, 14, 76, 46, RED) + models.map((s, i) => at(50, 37 + (i - (models.length - 1) / 2) * 14, fit(s, 70, models.length > 1 ? 13 : 18, '#fff'))).join('');
    },
    'halt-system': v => nameplate([v.system === 'IT:HALT:SCC' ? 'SCC' : 'SCMT']),
    'route-board': routeBoard,
    'pl-sign': () => POLE + box(18, 12, 64, 44, '#fff', '#111') + at(50, 34, text('PL', 32)),
    milestone: v => {
        const [km, rest] = splitKm(v);
        return '<path d="M28 76V26Q28 6 50 6T72 26V76Z" fill="#fff" stroke="#111" stroke-width="2"/>' + at(50, 34, fit(km, 38, 22)) + (rest ? at(50, 58, fit(rest, 34, 15)) : '');
    },
    'milestone-av': v => {
        const [km, rest = '0'] = splitKm(v);
        return POLE + box(24, 6, 52, 32, '#fff', '#111') + at(50, 22, fit(km, 46, 22)) + box(24, 38, 52, 26, '#fff', '#111') + at(50, 51, fit(rest[0], 46, 18));
    },
    exit: v => exitSign(v.exit),
    'exit-distant': v => exitSign(v.exitNext, true),
    summit: () => nameplate(['Culmine']),
    rocks: () => nameplate(['Caduta massi']),
    torches: () => nameplate(['Torce']),
    'etcs-stop': v => marker(v, '#0b4ea2', `<path d="M-18-9H2V-20L20 0 2 20V9H-18Z" fill="${YELLOW}"/>`, '#fff'),
    'etcs-location': v => marker(v, '#fff', '<path d="M-18-9H2V-20L20 0 2 20V9H-18Z"/>', '#111')
});
// Come si vedono sul terreno i componenti che sul piano hanno una figura diversa.
const lamp = (x, y, color, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color || '#3a3a3a'}"/>`;
const plates = v => at(50, 72, plate(v.crossings ? `${v.crossings} PL` : 'PL'));
const FIELD_ART = {
    pl: v => '<path d="M50 40V110" class="pole"/><path d="M24 4H76V52H24Z" fill="#23262a" stroke="#f2ab10" stroke-width="5"/>' + lamp(50, 14) + lamp(50, 26) + [36, 50, 64].map(x => lamp(x, 41, LIGHT.R)).join('') + plates(v),
    'pl-distant': v => '<path d="M50 40V110" class="pole"/><path d="M38 4H62L78 32V52H22V32Z" fill="#23262a" stroke="#f2ab10" stroke-width="5"/>' + lamp(50, 14) + lamp(50, 26) + [36, 50, 64].map(x => lamp(x, 41, LIGHT.Y)).join('') + plates(v),
    'low-light': v => '<path d="M28 84V50Q28 34 44 34H54Q72 40 72 58V84Z" fill="#23262a"/>' + lamp(41, 66, '#ffe9a8', 8) + lamp(60, 66, '#ffe9a8', 8) + '<path d="M26 84H74V108H26Z" fill="#a9aba8"/>' + (v.ref ? `<path d="M36 88H64V102H36Z" fill="#eaa61c"/>${at(50, 95, fit(v.ref, 24, 12))}` : ''),
    high: () => '<path d="M50 50V110" class="pole"/><path d="M18 34 34 6H66L82 34 66 62H34Z" fill="#111" stroke="#fff" stroke-width="2.5"/>' + [34, 45, 56, 67].map(x => lamp(x, 34, '#fff', 4)).join(''),
    'start-high': () => '<path d="M50 50V110" class="pole"/><path d="M35 6H65V60H35Z" fill="#111" stroke="#fff" stroke-width="1.6"/>' + lamp(50, 20, '#fff', 8) + lamp(50, 45, '#fff', 8),
    'start-low': () => '<path d="M35 52H65V106H35Z" fill="#111" stroke="#fff" stroke-width="1.6"/>' + lamp(50, 66, '#fff', 8) + lamp(50, 91, '#fff', 8)
};
function componentArt(id, values = {}) {
    const art = COMPONENT_ART[id];
    return typeof art === 'function' ? art(values) : art;
}
