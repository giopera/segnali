// Cartelli e segnali come sono sul terreno, in un riquadro di 100 per 80. Ogni disegno può dipendere dai valori dei campi.
// Le forme seguono le figure del Regolamento sui Segnali; i disegni sono fatti qui.

const INK = '#141412', RED = '#e3202b', YELLOW = '#f5e211', BLUE = '#1d4fa3', PALE = '#4a9be0';
const at = (x, y, art) => `<g transform="translate(${x} ${y})">${art}</g>`;
const box = (x, y, w, h, fill = INK, stroke = '#fff', width = 1.6) => `<path d="M${x} ${y}h${w}v${h}h${-w}Z" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const shape = (d, fill = INK) => `<path d="${d}" fill="${fill}"/>`;
const stroke = (d, color, width) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
// Una scritta centrata in x, y, rimpicciolita quando non sta nella larghezza.
function word(x, y, s, size, { width = 90, fill = INK, weight = 700, serif } = {}) {
    size = Math.min(size, width / Math.max(1, String(s).length) / (serif ? 0.58 : /[a-z]/.test(s) ? 0.6 : 0.7));
    return `<text x="${x}" y="${(y + size * 0.36).toFixed(1)}" text-anchor="middle" font-size="${size.toFixed(1)}" font-weight="${weight}" fill="${fill}"${serif ? ' font-family="Georgia,Times,serif"' : ''}>${escape(s)}</text>`;
}
const pole = (y = 30, x = 50) => `<path d="M${x} ${y}V80" class="pole"/>`;
const poles = y => pole(y, 28) + pole(y, 72);
// Un cartello con le sue righe: [y, scritta, dimensione, opzioni].
const sign = (x, y, w, h, fill, lines, { edge = fill === '#fff' || fill === YELLOW ? INK : '#fff', width = 1.6 } = {}) =>
    box(x, y, w, h, fill, edge, width) + lines.map(([ty, s, size, o]) => word(x + w / 2, ty, s, size, { width: w - 6, fill: fill === INK || fill === RED ? '#fff' : INK, ...o })).join('');
const placard = lines => pole(50) + sign(14, 10, 72, 46, '#fff', lines);
const letter = s => sign(32, 8, 36, 52, INK, [[34, s, 44, { width: 50 }]]);
const kmText = (km, empty = '.......') => `km ${km ? km.replace('.', '+') : empty}`;
const many = s => (s || '').split(';').filter(Boolean);
// Le frecce e i triangoli puntano verso il binario.
const toTrack = v => v.side === 'right' ? -1 : 1;
const facing = (v, art) => `<g transform="scale(${toTrack(v)} 1)">${art}</g>`;

// ---- Tavole di orientamento ----

function board(v, slant, middle = '') {
    const n = Number(v.stripes) || 7, normal = v.boardType !== 'distance', d = slant ? 7 : 0;
    // Le normali sono tutte a strisce, le distanziometriche hanno poche strisce bianche su fondo nero.
    const bands = normal && n > 1, step = bands ? 72 / n : 12, thick = bands ? step : 6, from = 40 - (n - 1) / 2 * step;
    let s = '';
    for (let i = bands ? -2 : 0; i < n + (bands ? 2 : 0); i++) {
        if (bands && i % 2 === 0) continue;
        const y = from + i * step;
        s += shape(`M39 ${y + d - thick / 2}L61 ${y - d - thick / 2}V${y - d + thick / 2}L39 ${y + d + thick / 2}Z`, '#fff');
    }
    // Quello che esce dalla tavola si taglia con un svg annidato.
    return box(39, 4, 22, 72) + `<svg x="39" y="4" width="22" height="72" viewBox="39 4 22 72">${s}${middle}</svg>` + box(39, 4, 22, 72, 'none', INK, 1.2);
}
function triangleBoard(v, back, front) {
    const marks = v.triangles === '2' ? [20, 60] : [40];
    return box(37, 3, 26, 74, front, INK, 0.8) + box(39, 5, 22, 70, back, front, 0.8) + marks.map(y => at(50, y, facing(v, shape('M-8-9 8 0-8 9Z', front)))).join('');
}
const checker = (x, y, cols, rows, w, h = w) => Array.from({ length: cols * rows }, (_, i) =>
    box(x + i % cols * w, y + Math.floor(i / cols) * h, w, h, (i % cols + Math.floor(i / cols)) % 2 ? INK : YELLOW, 'none')).join('') + box(x, y, cols * w, rows * h, 'none', INK, 1.2);

// ---- Marker ETCS e segnali imperativi delle linee AV ----

const TRACK_ARROW = 'M-24-10H1V-24L25 0 1 24V10H-24Z';
function marker(v, back, front) {
    const fill = v.markerRole === 'entry' ? YELLOW : '#fff', name = [v.ref, v.markerText].filter(Boolean).join(' ') || (v.markerRole === 'entry' ? 'EST.' : '4055');
    return pole(70) + box(24, 2, 52, 52, back, INK) + at(50, 28, facing(v, front)) + sign(24, 54, 52, 23, fill, [[61, name, 11, { width: 46, serif: true }], [71, kmText(v.km, v.ref || v.markerText ? '.......' : '59+405'), 8, { width: 46, weight: 400, serif: true }]]);
}
function oldMarker(v, art) {
    return pole(4, 26) + at(58, 24, facing(v, box(-22, -22, 44, 44, BLUE, '#fff', 2) + art)) + sign(10, 52, 34, 18, '#fff', [[58, v.ref || '4055', 8, { serif: true }], [65.5, kmText(v.km, '59+405'), 5.5, { width: 32, weight: 400, serif: true }]], { width: 1 });
}

// ---- Velocità ----

// Un riquadro nero per ogni rango, uno sotto l'altro; sotto, le strisce dell'avviso.
function speedSign(list, arrow, stripes) {
    const speeds = many(list || '140;160;180').slice(0, 3), foot = stripes ? 16 : 0, unit = Math.min(24, (74 - foot) / (speeds.length + 0.3));
    let y = Math.max(2, (74 - foot - unit * (speeds.length + 0.3)) / 2), s = poles(y);
    speeds.forEach((speed, i) => {
        // Il primo rango è più grande.
        const h = unit * (i ? 1 : 1.3);
        s += sign(20, y, 60, h, INK, [[y + h / 2, speed, h * 0.92]], { width: 1 });
        y += h;
    });
    if (stripes) s += slashes(20, y, 60, foot, stripes);
    if (arrow) s += at(arrow === 'left' ? 9 : 91, 40, shape(arrow === 'left' ? 'M-7 0 6-8V8Z' : 'M7 0-6-8V8Z'));
    return s;
}
// Una o due strisce bianche da un angolo all'altro di una fascia nera, tagliate ai bordi.
const slashes = (x, y, w, h, n) => box(x, y, w, h, INK, '#fff', 1) + `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    (n === '2' ? [-0.2, 0.2] : [0]).map(k => stroke(`M${-w} ${h * (2 + k)}L${w * 2} ${h * (k - 1)}`, '#fff', h * 0.16)).join('') + '</svg>';

// ---- Fermate ----

const striped = (y, end = 80) => `<svg x="46" y="${y}" width="8" height="${end - y}" viewBox="0 ${y} 8 ${end - y}">` + shape(`M0 ${y}H8V${end}H0Z`, '#fff') + Array.from({ length: 8 }, (_, i) => shape(`M0 ${y + i * 9}L8 ${y + i * 9 + 4}V${y + i * 9 + 9}L0 ${y + i * 9 + 5}Z`)).join('') + '</svg>';
const haltSign = (y, h) => box(14, y, 72, h, '#fff', INK, 1) + box(18, y + 4, 27, h - 8, INK, 'none') + box(55, y + 4, 27, h - 8, INK, 'none') +
    [0, 1, 2, 3, 4, 5].map(i => `<circle cx="50" cy="${y + h * (i + 0.5) / 6}" r="${h * 0.065}" fill="#fff" stroke="${INK}" stroke-width=".9"/>`).join('');
const haltDistant = stripes => striped(52) + haltSign(4, 34) + slashes(14, 38, 72, 22, stripes || '1');
const rescue = (v, name, title = 'Punto di Evacuazione e Soccorso') => striped(60) + haltSign(2, 34) + sign(14, 36, 72, 32, '#fff', [[42.5, title.slice(0, 21), 6.5], [49, title.slice(21), 6.5], [55.5, name || 'San Giorgio', 6.5, { weight: 400 }], [62.5, kmText(v.km, '12+345'), 6.5, { weight: 400 }]], { width: 1 });

// Un cartello per ogni lunghezza, uno sotto l'altro: rosso dove ci si ferma, giallo per l'avviso.
function sizeSign(v) {
    const signs = [...(v.size ? [[v.size, RED]] : []), ...many(v.sizeNext).slice(0, 3).map(s => [s, YELLOW])];
    if (!signs.length) signs.push(['150', RED], ['200', YELLOW]);
    const h = Math.min(28, 68 / signs.length), top = 36 - h * signs.length / 2;
    return pole(60) + signs.map(([s, back], i) => sign(16, top + i * h, 68, h, back, [[top + (i + 0.5) * h, `${s} m`, 17]], { edge: INK, width: 2 })).join('');
}
// I numeri crescono in senso orario dal riquadro in basso a sinistra; quelli già superati sono bianchi e vuoti.
function carsSign(v) {
    let list = [...(v.cars ? [[Number(v.cars), 'red']] : []), ...many(v.carsNext).slice(0, 4).map((n, i) => [Number(n) || n, many(v.carsColors)[i] || (i ? 'white' : 'yellow')])];
    if (!list.length) list = [[9, 'red'], [12, 'yellow'], [15, 'white'], [18, 'crossed']];
    list = list.sort((a, b) => a[0] - b[0]).slice(0, 4);
    list = [...Array(4 - list.length).fill(['', 'white']), ...list];
    return [[18, 40], [18, 8], [50, 8], [50, 40]].map(([x, y], i) => {
        const [n, color] = list[i];
        return sign(x, y, 32, 32, { red: RED, yellow: YELLOW }[color] || '#fff', [[y + 16, n, 20, { weight: 400, serif: true }]], { edge: INK, width: 1 }) + (color === 'crossed' ? stroke(`M${x} ${y}l32 32M${x + 32} ${y}l-32 32`, INK, 1.2) : '');
    }).join('');
}

// ---- Passaggi a livello, linea e stazione ----

function routeBoard(v) {
    const names = (v.destinations || '|Milano|Verona').split('|'), five = names.length > 3;
    const ways = five ? [[-34, 0], [-28, -20], [0, -30], [28, -20], [34, 0]] : [[-28, -18], [0, -32], [28, -18]];
    const spots = five ? [[19, 67], [22, 24], [50, 11], [78, 24], [81, 67]] : [[22, 32], [50, 13], [78, 32]];
    return box(2, 4, 96, 72, INK, '#fff') + names.slice(0, ways.length).map((name, i) => {
        if (!name) return '';
        const [x, y] = ways[i], length = Math.hypot(x, y), [ux, uy] = [x / length, y / length], base = five ? 56 : 62;
        return stroke(`M50 ${base}L${50 + x - ux * 6} ${base + y - uy * 6}`, '#fff', 4) +
            shape(`M${50 + x} ${base + y}L${50 + x - ux * 10 - uy * 6} ${base + y - uy * 10 + ux * 6}L${50 + x - ux * 10 + uy * 6} ${base + y - uy * 10 - ux * 6}Z`, '#fff') + word(...spots[i], name.toUpperCase(), 9, { width: 28, fill: '#fff', weight: 500, serif: true });
    }).join('') + (names.filter(Boolean).length ? stroke(`M50 ${five ? 56 : 62}V72`, '#fff', 4) : '');
}
const dashedBox = (x, y, size) => box(x, y, size, size, '#fff', INK, 1) + `<path d="M${x + 5} ${y + 5}h${size - 10}v${size - 10}h${10 - size}Z" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="${(size - 10) / 7}" stroke-dashoffset="${(size - 10) / 14}"/>`;

// ---- Trazione elettrica e zone ----

const tractionSign = (art, edge = 0) => pole(60) + box(20, 4, 60, 60, '#fff', INK, 1.4) + (edge ? dashedBox(20, 4, 60) : '') + art;
const BAR = shape('M20 28H80V40H20Z');
const NEUTRAL = shape('M27 14H38V25H27ZM62 14H73V25H62Z');
function neutralSign(v) {
    const arrow = 'M26 46.5 36 40V44H74V49H36V53Z';
    return tractionSign(NEUTRAL + (v.powerArrow === 'left' ? shape(arrow) : v.powerArrow === 'right' ? `<g transform="translate(100 0) scale(-1 1)">${shape(arrow)}</g>` : shape('M27 42H73V52H27Z')));
}
const blueSign = d => pole(60) + box(20, 4, 60, 60, BLUE, '#fff', 1.4) + shape(d, '#fff');
// Rombo: intero all'inizio, tratteggiato per l'avviso, barrato alla fine.
function zoneSign(name, phase = '') {
    const distant = /Distant/.test(phase), end = /End/.test(phase), size = name.length > 4 ? 12 : name.length > 2 ? 20 : 26;
    return pole(60) + shape('M50 0 90 40 50 80 10 40Z', '#fff') + '<path d="M50 .8 89.2 40 50 79.2 10.8 40Z" fill="none" stroke="#141412" stroke-width=".8"/>' +
        `<path d="M50 6.5 83.5 40 50 73.5 16.5 40Z" fill="none" stroke="${INK}" stroke-width="5"${distant ? ' stroke-dasharray="7.9 3.95" stroke-dashoffset="3.95"' : ''}/>` + (end ? stroke('M33 57 67 23', INK, 5) : '') +
        `<g${end ? ' stroke="#fff" stroke-width="2.5" paint-order="stroke"' : ''}>${word(50, 40, name, size, { width: 60 })}</g>`;
}
const portal = (n, km) => sign(26, 2, 48, 66, '#fff', [[10, 'PORTALE', 7.5], [18, 'T.E. DI LINEA', 7.5, { width: 46 }], [38, n, 28], [61, kmText(km, '.....+.....'), 7]], { width: 2 });

// ---- Progressive e pericoli ----

const splitKm = v => (v.position || v.km || '110.5').split('.');
function milestone(v) {
    const digits = splitKm(v)[0].slice(-4).split(''), h = 11, top = 9;
    let s = '<path d="M33 78V16Q33 3 50 3T67 16V78Z" fill="#fff" stroke="#141412" stroke-width="1.4"/><path d="M37 78V16Q37 7 50 7T63 16V78" fill="none" stroke="#141412" stroke-width=".8"/>';
    digits.forEach((d, i) => { s += word(50, top + (i + 0.5) * h, d, 12, { serif: true }) + stroke(`M37 ${top + (i + 1) * h}H63`, INK, 0.8); });
    for (let y = top + digits.length * h; y < 76; y += 10) s += shape(`M37.4 ${y}H62.6v${Math.min(5, 78 - y)}H37.4Z`, PALE);
    return s;
}
const exitSign = (v, name, distant) => pole(0) + box(18, 6, 64, 64, '#fff', INK) + `<circle cx="50" cy="38" r="29" fill="none" stroke="${INK}" stroke-width="2.5"${distant ? ' stroke-dasharray="10 5.2"' : ''}/>` +
    word(50, distant ? 33 : 38, name || 'EMILIA', 12, { width: 48, serif: true }) + (distant ? word(50, 45, kmText(v.km, '...'), 8, { width: 44, weight: 400, serif: true }) : '');
const TORCH = shape('M45 40H55L53 76H47Z', PALE) + '<path d="M44 40Q28 36 31 24 36 32 40 31 35 22 42 15 42 25 48 28 47 18 54 14 51 23 56 28 62 25 61 17 68 26 62 32 67 32 70 28 69 38 56 40Z" fill="#4a9be0" stroke="#141412" stroke-width="1.2"/>' +
    '<path d="M43 53Q37 55 40 62 43 66 50 65H57Q59 63 57 61 60 59 57 57 60 55 57 53Z" fill="#fff"/>' +
    '<path d="M43 53Q37 55 40 62 43 66 50 65H57L66 68M58 53 66 57M43 53H57Q60 55 57 57H47M57 57Q60 59 57 61H46M57 61Q59 63 57 65" fill="none" stroke="#141412" stroke-width="1.2"/>';

const PL_ROWS = v => [[24, 'PL', 26], [46, kmText(v.km), 11]];
Object.assign(COMPONENT_ART, {
    'board-main': v => board(v, true),
    'board-distant': v => board(v, false),
    'board-permissive': v => board(v, true, shape('M47.5 4H52.5V76H47.5Z', YELLOW)),
    'board-stop': v => triangleBoard(v, INK, '#fff'),
    'board-location': v => triangleBoard(v, '#fff', INK),
    'board-pl': () => checker(39, 4, 2, 4, 11, 18),
    'board-slow': v => { const n = Number(v.slowStripes) || 2; return box(39, 4, 22, 72, YELLOW, INK) + Array.from({ length: n }, (_, i) => shape(`M39 ${40 + (i - (n - 1) / 2) * 18 - 4.5}h22v9h-22Z`)).join(''); },
    'board-crossing': () => pole(50) + box(20, 4, 60, 54, '#fff', INK, 1) + box(24, 8, 52, 46, '#fff', INK, 1) + shape('M24 18H76V26H24ZM24 36H76V44H24Z'),

    'etcs-stop': v => marker(v, BLUE, `<path d="${TRACK_ARROW}" fill="#fbc90b" stroke="#fff" stroke-width="2.5"/>`),
    'etcs-location': v => marker(v, '#fff', shape(TRACK_ARROW)),
    'old-stop': v => oldMarker(v, stroke('M-18-14 10 0-18 14', '#f0671c', 8)),
    'old-end': v => oldMarker(v, shape('M-20-19 19 0-20 19Z', '#fff')),
    'etcs-start': () => placard([[33, 'START', 20, { serif: true }]]),

    speed: v => speedSign(v.speeds, v.speedArrow),
    'speed-distant': v => speedSign(v.speedsNext || '120;130', v.speedArrowNext, v.speedStripes || '1'),
    'speed-depot': v => pole(50) + sign(6, 18, 88, 38, '#fff', [[30, 'VELOCITÀ MAX', 12], [45, `km/ora ${v.speedDepot || '30'}`, 12]]),

    halt: () => striped(46) + haltSign(4, 46),
    'halt-distant': v => haltDistant(v.haltStripes),
    pes: v => rescue(v, v.rescue),
    'pes-distant': v => striped(70) + haltSign(2, 28) + slashes(14, 30, 72, 14, v.rescueStripes || '1') + sign(14, 44, 72, 28, '#fff', [[50, 'Punto di Evacuazione', 5.5], [55.5, 'e Soccorso', 5.5], [61, v.rescueNext || 'San Giorgio', 5.5, { weight: 400 }], [67, kmText(v.km, '12+345'), 5.5, { weight: 400 }]], { width: 1 }),
    'halt-size': sizeSign,
    'halt-cars': carsSign,
    'halt-model': v => {
        const models = many(v.model || 'ETR 500').slice(0, 3);
        return pole(50) + sign(12, 12, 76, 46, RED, models.map((s, i) => [35 + (i - (models.length - 1) / 2) * 14, s, models.length > 1 ? 13 : 18]), { edge: INK });
    },
    'halt-system': v => placard([[19, 'LIMITE', 9, { weight: 400, serif: true }], [29, 'FERMATA', 9, { weight: 400, serif: true }], [46, v.system === 'IT:HALT:SCC' ? 'SSC' : 'SCMT', 13, { serif: true }]]),

    'pl-sign': v => pole(50) + sign(16, 6, 68, 50, '#fff', PL_ROWS(v)),
    'pl-ahead': v => pole(50) + sign(16, 8, 68, 46, YELLOW, [[31, [v.plNumber, 'PL'].filter(Boolean).join(' '), 26]]),
    'pl-closed': v => pole(60) + box(24, 2, 52, 70, '#fff', INK, 1) + sign(27, 5, 46, 64, RED, [[26, 'PL', 26], [55, kmText(v.km), 9]], { edge: 'none' }),
    'pl-sight': v => pole(60) + dashedBox(20, 4, 60) + word(50, 25, v.plNumber || '1', 16, { serif: true }) + word(50, 43, 'PL', 14, { serif: true }),
    'pl-open': v => pole(56) + checker(20, 2, 3, 3, 20) + `<circle cx="50" cy="32" r="8" fill="${v.openLight === 'off' ? '#3a3a3a' : '#fff'}" stroke="#141412" stroke-width="1.5"/>`,
    'pl-open-ahead': () => pole(60) + `<path d="M50 5 88 66H12Z" fill="${YELLOW}" stroke="#141412" stroke-width="4"/>` + word(50, 52, 'PL', 24),

    'route-board': routeBoard,
    'track-number': v => sign(20, 14, 60, 44, INK, [[36, (v.receiving || 'II').toUpperCase(), 34, { serif: true, width: 52 }]]),
    parity: v => letter(v.parity === 'D' ? 'D' : 'P'),
    linea: () => pole(0) + box(14, 6, 72, 60, '#fff', INK) + stroke('M50 44V20', INK, 3) + shape('M50 11 43 24H57Z') + word(50, 54, 'LINEA', 17, { serif: true, weight: 500 }),
    occupied: () => placard([[21, 'LIMITE', 10, { weight: 400, serif: true }], [33, 'BINARIO', 10, { weight: 400, serif: true }], [45, 'INGOMBRO', 10, { weight: 400, serif: true }]]),
    pvb: () => placard([[33, 'PVB', 26]]),
    whistle: () => pole(60) + box(29, 2, 42, 62, '#fff', INK, 1) + sign(33, 6, 34, 54, INK, [[33, 'F', 44, { width: 60 }]], { edge: 'none' }),
    works: v => pole(50) + letter(v.trainLetter || 'C'),
    ferry: v => pole(50) + letter(v.ferryLetter || 'E'),
    'phone-call': () => pole(50) + letter('T'),
    gsmr: v => '<path d="M31 2H69Q74 2 74 7V73Q74 78 69 78H31Q26 78 26 73V7Q26 2 31 2Z" fill="#fff" stroke="#141412" stroke-width="1"/><path d="M33 5H67Q71 5 71 9V71Q71 75 67 75H33Q29 75 29 71V9Q29 5 33 5Z" fill="none" stroke="#141412" stroke-width="2.5"/>' +
        shape('M37 13 45 9 49 18 44 21Q46 30 53 36L58 33 65 40 59 47Q50 47 42 34 35 22 37 13Z') + word(50, 54, 'GSM-R', 11, { width: 36, weight: 500 }) + '<ellipse cx="50" cy="66" rx="11" ry="6" fill="none" stroke="#141412" stroke-width="1.3"/>' + word(50, 66, v.country || 'I', 9, { serif: true, weight: 400 }),
    'switch-light': v => pole(50) + box(28, 2, 44, 24, '#22242a', INK) + Array.from({ length: 24 }, (_, i) => `<circle cx="${33.5 + i % 8 * 4.7}" cy="${7 + Math.floor(i / 8) * 7}" r="1.7" fill="#4a9be0"/>`).join('') +
        sign(14, 28, 72, 34, YELLOW, [[45, v.ref || '25 a', 24, { serif: true }]]),

    milestone,
    'milestone-av': v => {
        const [km, rest = '0'] = splitKm(v);
        return pole(50, 20) + box(16, 6, 68, 62, '#fff', INK) + shape('M27 54V24H23.5L29 15 34.5 24H31V54Z', '#5b83cf') + word(60, 22, km, 21, { width: 40 }) + stroke('M42 37H70', INK, 3) + shape('M79 37 68 31V43Z') + word(60, 53, rest[0], 15, { weight: 400 });
    },
    summit: () => poles(40) + box(5, 18, 90, 28, '#fff', INK, 1) + sign(9, 22, 82, 20, INK, [[32, 'CULMINE', 15, { weight: 500 }]], { edge: 'none' }),
    rocks: () => poles(40) + sign(10, 12, 80, 44, INK, [[26, 'ZONA CADUTA', 12], [43, 'MASSI', 18]]),
    'rocks-end': () => poles(40) + box(10, 12, 80, 44, '#fff', INK) + shape('M10 56V48L82 12H90V20L18 56Z') +
        `<g stroke="#8d8d8a" stroke-width="1.8" paint-order="stroke">${word(50, 26, 'ZONA CADUTA', 12, { width: 74, fill: '#fff' })}${word(50, 43, 'MASSI', 18, { fill: '#fff' })}</g>`,
    bridge: v => box(24, 2, 52, 74, '#fff', INK, 1) + sign(27, 5, 46, 68, INK, [[19, `a ${v.bridgeDistance || '1000'} m`, 11], [36, 'PONTE', 12], [59, kmText(v.km), 9, { weight: 400 }]], { edge: 'none' }),
    torches: () => box(26, 1, 48, 78, '#fff', INK, 1) + word(50, 8, 'TORCE', 8.5) + TORCH,
    shelter: () => box(26, 2, 48, 76, INK, 'none') + sign(30.5, 6.5, 39, 67, YELLOW, [[30, 'Z', 44, { width: 50, weight: 500 }], [59, 'ZONA', 7.5, { weight: 500 }], [67, 'RICOVERO', 7.5, { weight: 500 }]], { edge: 'none' }),
    obstacle: () => box(36, 2, 28, 76, INK, INK) + [2, 27.4, 52.8].map(y => shape(`M36 ${y}h28v12.6h-28Z`, YELLOW)).join(''),
    'out-of-service': v => pole(40) + (v.outForm === 'lit' ? at(50, 36, `<g transform="scale(1.9)">${dots('X')}</g>`)
        : '<circle cx="50" cy="32" r="26" class="board"/><circle cx="50" cy="32" r="10" fill="#3a3a3a"/>' + ['M22 4 78 60', 'M78 4 22 60'].map(d => stroke(d, INK, 11) + stroke(d, '#fff', 9)).join('')),
    exit: v => exitSign(v, v.exit),
    'exit-distant': v => exitSign(v, v.exitNext, true),

    'zone-etcs': v => zoneSign('ETCS L2', v.etcsZone),
    'zone-level': () => pole(60) + sign(20, 4, 60, 60, '#fff', [[25, 'LT', 18], [44, 'ETCS', 18]]),
    'zone-cod': v => zoneSign('COD', v.zone),
    'zone-nc': v => zoneSign('NC', v.zoneStart),

    'te-down': () => tractionSign(BAR),
    'te-down-ahead': () => tractionSign(shape('M32 14H80V24H32ZM20 42H68V52H20Z')),
    'te-up': v => v.voltage ? pole(70) + box(26, 2, 48, 50, '#fff', INK, 1.4) + shape('M45 2H55V52H45Z') + sign(26, 52, 48, 16, '#fff', [[60, `${v.voltage} kV`, 12, { weight: 400, serif: true }]]) : tractionSign(shape('M44 4H56V64H44Z')),
    'te-neutral': neutralSign,
    'te-neutral-ahead': () => pole(60) + dashedBox(18, 2, 64) + shape('M32 18H41V27H32ZM59 18H68V27H59ZM32 42H68V50H32Z'),
    'te-neutral-end': () => tractionSign(shape('M27 14H38V42H62V14H73V53H27Z')),
    'te-portal': v => sign(24, 14, 52, 50, '#fff', [[39, v.portal || 'I', 40, { width: 46 }]]),
    'te-line-portal': v => portal(v.linePortal || 'I', v.km),
    'te-line-ahead': () => sign(26, 2, 48, 66, YELLOW, [[25, 'PORTALI', 9.5], [36, 'T.E.', 9.5], [47, 'DI LINEA', 9.5]], { width: 2 }),
    'etcs-down': () => blueSign('M26 29H74V39H26Z'),
    'etcs-down-ahead': () => blueSign('M38 14H78V24H38ZM22 42H62V52H22Z'),
    'etcs-up': () => blueSign('M45 10H55V58H45Z'),
    'etcs-off': () => blueSign('M26 12H37V34H26ZM63 12H74V34H63ZM26 42H74V53H26Z'),
    'etcs-off-ahead': () => blueSign('M26 20H37V48H26ZM63 20H74V48H63Z'),
    'etcs-on': () => blueSign('M26 12H37V42H63V12H74V53H26Z')
});

// ---- Come si vedono sul terreno i componenti che sul piano hanno una figura diversa, in un riquadro di 100 per 114 ----

const lamp = (x, y, color, r = 4.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color || '#55585b'}" stroke="${color ? '#fff' : '#8b8f92'}" stroke-width="1"/>`;
const plates = v => at(50, 80, plate(v.crossings ? `${v.crossings}PL` : 'PL'));
// Tre luci in basso quando il passaggio a livello non è protetto, due verdi in colonna quando è chiuso.
const crossingSignal = (frame, color, go, v) => pole(40).replace('V80', 'V114') + `<path d="${frame}" fill="${INK}" stroke="${YELLOW}" stroke-width="5"/>` + [15, 28].map(y => lamp(50, y, go && LIGHT.G)).join('') + [34, 50, 66].map(x => lamp(x, 44, !go && color)).join('') + plates(v);
const longPole = y => `<path d="M50 ${y}V114" class="pole"/>`;
const octagon = d => longPole(60) + `<path d="M36 6H64L84 26V54L64 74H36L16 54V26Z" fill="${INK}" stroke="#fff" stroke-width="2"/>` + stroke(d, '#fff', 8);
const lowArrow = (v, y) => v.side === 'right' ? stroke(`M40 ${y}H62M66 ${y - 3}l-6 3 6 3`, INK, 2) + shape(`M32 ${y} 42 ${y - 4}V${y + 4}Z`) : '';
const FIELD_ART = {
    pl: v => crossingSignal('M22 4H78V56H22Z', LIGHT.R, v.crossingAspect === 'go', v),
    'pl-distant': v => crossingSignal('M38 4H62L80 34V56H20V34Z', LIGHT.Y, v.crossingDistantAspect === 'go', v),
    'low-light': v => {
        const go = v.lowAspect === 'go';
        return shape('M14 114 22 96H78L86 114Z', '#9b9e9b') + `<path d="M28 96V34Q28 22 40 24 72 38 74 66V96Z" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` +
            [[42, 42, go], [42, 66, true], [62, 66, !go]].map(([x, y, on]) => `<circle cx="${x}" cy="${y}" r="8.5" fill="${on ? '#fffbd0' : '#8d908d'}" stroke="${INK}" stroke-width="1.6"/>`).join('') + lowArrow(v, 86) + (v.ref ? sign(38, 98, 24, 13, '#fff', [[104.5, v.ref, 10]]) : '');
    },
    'low-turn': v => {
        const go = v.lowAspect === 'go', stripes = Array.from({ length: 7 }, (_, i) => shape(`M28 ${24 + i * 22}L72 ${-20 + i * 22}V${-9 + i * 22}L28 ${35 + i * 22}Z`)).join('');
        return shape('M38 82H62V114H38Z', '#9b9e9b') + box(26, 6, 48, 7, '#fff', INK) + box(28, 14, 44, 68, '#fff', INK, 2) +
            (go ? box(32, 18, 36, 60, 'none', INK, 2) + `<circle cx="50" cy="52" r="13" fill="#fffbd0" stroke="${INK}" stroke-width="2"/>` : `<svg x="28" y="14" width="44" height="68" viewBox="28 14 44 68">${stripes}</svg><circle cx="50" cy="38" r="11" fill="#a0148c" stroke="${INK}"/>`) + lowArrow(v, 72);
    },
    high: v => {
        const state = v.highAspect || 'stop', bar = { next: 'M50 18V54', clear: 'M42 18V54M58 18V54' }[state] || 'M28 36H72';
        return longPole(60) + `<path d="M12 36 31 4H69L88 36 69 68H31Z" fill="${INK}" stroke="#fff" stroke-width="3"/><g${state === 'occupied' ? ' class="blink"' : ''}>${stroke(bar, '#fff', 6)}</g>`;
    },
    hump: v => octagon({ slow: 'M32 58 68 22', go: 'M50 16V64' }[v.humpAspect] || 'M26 40H74'),
    'start-high': () => longPole(50) + '<path d="M35 6H65V60H35Z" fill="#141412" stroke="#fff" stroke-width="1.6"/>' + lamp(50, 20, '#fff', 8) + lamp(50, 45, '#fff', 8),
    'start-low': () => '<path d="M35 52H65V106H35Z" fill="#141412" stroke="#fff" stroke-width="1.6"/>' + lamp(50, 66, '#fff', 8) + lamp(50, 91, '#fff', 8)
};
function componentArt(id, values = {}) {
    const art = COMPONENT_ART[id];
    return typeof art === 'function' ? art(values) : art;
}
