const $ = id => document.getElementById(id);
const state = {
    tab: 'segnali', count: 1, lamps: ['r-g-v', 'sp-g-v', 'sp-g-v'], above: [], below: [], extras: [], speed: '', category: '', shown: '',
    guide: GUIDE_EXAMPLES[1], lit: {}, parts: [], switchType: 'simple', component: { manovra: 'low-light', impianti: 'track', cartelli: 'speed', trazione: 'etcs-stop' }, position: ''
};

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

// Le figure con un gruppo stanno sotto il suo titolo, le altre una dopo l'altra.
function groups(items, draw) {
    const names = [...new Set(items.map(x => x.group))];
    if (!names[0]) return items.map(draw);
    return names.map(name => {
        const set = document.createElement('fieldset');
        set.innerHTML = '<legend></legend><div class="tiles wide"></div>';
        set.dataset.group = set.firstChild.textContent = name;
        set.lastChild.append(...items.filter(x => x.group === name).map(draw));
        return set;
    });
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
    for (const group of ['extras', 'letters']) {
        $(group).replaceChildren(...EXTRAS.filter(e => e.group === group).map(e => tile({
            type: 'checkbox', name: 'extras', value: e.id, checked: state.extras.includes(e.id), text: e.text,
            art: svg('-28 -18 56 36', e.blink ? fieldExtra(e.id) : planExtra(e.id))
        })));
    }
    $('speed').replaceChildren(...SPEEDS.map(s => tile({
        type: 'radio', name: 'speed', value: s.id, checked: state.speed === s.id, text: s.text,
        art: svg('-21 -18 42 36', s.id ? planExtra(s.id) : '')
    })));
}

// Scegliere una tabella sceglie anche la funzione del segnale, perché ne decide il colore.
function renderPlates() {
    const role = $('role').value, chosen = state.position && `${role}:${state.position}`;
    for (const [id, name] of Object.entries(PLATE_ROLES)) {
        $(`plates-${id}`).replaceChildren(...PLATES.map(p => tile({
            type: 'radio', name: 'plate', value: `${id}:${p}`, checked: chosen === `${id}:${p}`, text: p,
            art: svg('-20 -18 40 36', rolePlate(id, p)), label: `${name}: ${p}`
        })));
    }
    $('plate-none').checked = !state.position;
}

function renderSwitch() {
    $('switch-type').replaceChildren(...SWITCHES.map(s => tile({
        type: 'radio', name: 'switch-type', value: s.id, checked: state.switchType === s.id, text: s.text, art: svg('0 0 60 46', SWITCH_ICON[s.id])
    })));
    // Dove se ne sceglie una sola, la prima voce è «nessuna».
    const items = SWITCH_PARTS.flatMap((p, i) => p.one && SWITCH_PARTS.findIndex(x => x.one === p.one) === i ? [{ id: '', one: p.one, text: SWITCH_NONE[p.one], group: p.group }, p] : [p]);
    const picked = p => p.id ? state.parts.includes(p.id) : !SWITCH_PARTS.some(x => x.one === p.one && state.parts.includes(x.id));
    $('switch-parts').replaceChildren(...groups(items, p => tile({
        type: p.one ? 'radio' : 'checkbox', name: p.one ? `parts-${p.one}` : 'parts', value: p.id, checked: picked(p), text: p.text, art: svg('-21 -18 42 36', PART_ART[p.id] || '')
    })));
}

function renderFields(tab) {
    const component = COMPONENTS[tab].find(c => c.id === state.component[tab]);
    const box = $(`${tab}-fields`);
    const place = component.signal ? `
        <label>Lato del binario<select name="side"><option value="left">Sinistra</option><option value="right">Destra</option></select></label>
        <label>Il segnale vale<select name="direction"><option value="forward">Nel verso della way</option><option value="backward">Nel verso opposto alla way</option></select></label>` : '';
    const kept = Object.fromEntries([...box.querySelectorAll('[name]')].map(el => [el.name, el.type === 'checkbox' ? el.checked : el.value]));
    box.innerHTML = place + (component.fields || []).map(id => {
        const f = FIELDS[id];
        if (f.check) return `<label class="check"><input type="checkbox" name="${id}"> ${f.label}</label>`;
        if (f.options) return `<label>${f.label}<select name="${id}">${f.options.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`;
        return `<label>${f.label}<input type="${f.type || 'text'}" name="${id}" placeholder="${f.placeholder || ''}"></label>`;
    }).join('') + (component.group ? '<button type="button" class="jump">Mostra disegno e tag</button>' : '');
    // Nelle schede con più gruppi la descrizione e i campi stanno sotto il gruppo del cartello scelto.
    if (component.group) $(`${tab}-tiles`).querySelector(`[data-group="${component.group}"]`).append($(`${tab}-info`), box);
    // Cambiando figura restano i valori dei campi in comune.
    for (const el of box.querySelectorAll('[name]')) {
        if (!(el.name in kept)) continue;
        if (el.type === 'checkbox') el.checked = kept[el.name]; else el.value = kept[el.name];
    }
}

function renderComponents(tab) {
    // La descrizione e i campi stanno dentro un gruppo: prima di ridisegnare i gruppi tornano fuori, o sparirebbero.
    $(`${tab}-tiles`).after($(`${tab}-info`), $(`${tab}-fields`));
    $(`${tab}-tiles`).replaceChildren(...groups(COMPONENTS[tab], c => tile({
        type: 'radio', name: `component-${tab}`, value: c.id, checked: state.component[tab] === c.id, text: c.text, art: svg('0 0 100 80', componentArt(c.id))
    })));
    renderFields(tab);
}

// ---- Il disegno sul terreno ----

// Un solo SVG con tutti i pezzi: si carica una volta e poi cambia solo quello che si vede.
let signalSvg = null, fieldDrawing = null;
function drawField(o, name = 'Il segnale') {
    fieldDrawing = o && { o, name };
    if (!o || !signalSvg) { $('field').replaceChildren(); return; }
    if (signalSvg.parentNode !== $('field')) $('field').replaceChildren(signalSvg);
    signalSvg.setAttribute('aria-label', `${name} come appare sul terreno`);
    showSignal(signalSvg, compose(o));
}
fetch('segnale.svg?v=17').then(r => r.ok ? r.text() : Promise.reject(r.status)).then(text => {
    signalSvg = document.importNode(new DOMParser().parseFromString(text, 'image/svg+xml').documentElement, true);
    signalSvg.setAttribute('role', 'img');
    if (fieldDrawing) drawField(fieldDrawing.o, fieldDrawing.name);
}).catch(() => { $('field').textContent = 'Il disegno del segnale non si è caricato.'; });

// Quello che mostrano i segnali di manovra e dei passaggi a livello, disegnati con lo stesso SVG.
const SIGNAL_HEAD = {
    pl: v => ({ head: 'crossing', lit: [{ id: v.crossingAspect || 'stop' }] }),
    'pl-distant': v => ({ head: 'crossing-distant', lit: [{ id: v.crossingDistantAspect || 'stop' }] }),
    hump: v => ({ head: 'hump', lit: [{ id: v.humpAspect || 'stop' }] }),
    high: v => ({ head: 'shunting', lit: [v.highAspect === 'occupied' ? { id: 'stop', blink: true } : { id: v.highAspect || 'stop' }] }),
    'start-high': () => ({ head: 'departure', lit: [{ id: 'lit' }] })
};

const LIT_NAMES = { matrix: 'Matrice delle lettere', lamps: 'Luci sotto le vele', panel: 'Rappel', direction: 'Indicatore di direzione' };
function renderLit(choices) {
    const lit = pickLit(choices, state.lit);
    $('lit').hidden = !Object.keys(choices).length;
    $('lit').lastElementChild.innerHTML = Object.entries(choices).map(([k, list]) => `<div role="group" aria-label="${LIT_NAMES[k]}"><span>${LIT_NAMES[k]}</span>${list.map(([v, text]) =>
        `<button type="button" data-lit="${k}" value="${escape(v)}" aria-pressed="${v === lit[k]}">${escape(text)}</button>`).join('')}</div>`).join('');
}

// ---- Risultato ----

// Ogni scheda dà la figura, i tag e gli avvisi; solo i segnali hanno anche gli aspetti.
function signalResult() {
    const lamps = state.lamps.slice(0, state.count);
    const { aspects, states, warnings } = generateStates({ lamps, above: state.above, below: state.below });
    const suggested = suggestCategory(aspects);
    $('category').options[0].textContent = `Dalla figura: ${CATEGORIES[suggested]}`;
    const category = state.category || suggested, role = $('role').value;
    $('extras-section').hidden = category === 'distant';
    $('routes-label').hidden = !state.extras.includes('i');
    $('plates-section').hidden = category === 'distant';

    // Un avviso non ha segnali integrativi: le scelte restano, ma non entrano nel risultato.
    const extras = category === 'distant' ? [] : state.extras, speed = category === 'distant' ? '' : state.speed;
    const o = {
        category, states, role, extras, speed, count: state.count,
        side: $('side').value, direction: $('direction').value, tunnel: $('tunnel').checked, gantry: $('gantry').checked,
        routes: $('routes').value, rolePosition: state.position, caption: $('caption').value, ref: $('ref').value, km: $('km').value
    };
    const tags = buildTags(o), letters = EXTRAS.some(e => e.letter && e.id !== 'p' && extras.includes(e.id));
    $('rear-label').hidden = $('rear-way-label').hidden = !letters;
    const rear = letters && CLEAN.text($('rear').value) && { letters: $('rear').value, same: $('rear-way').value === 'same' };
    const numbers = (tags.find(([k]) => k === 'railway:signal:route:states') || ['', ''])[1].split(';').map(n => n.replace(/[^\w]/g, '')).filter(Boolean);
    const shown = aspects.find(a => a.code === state.shown) || aspects[0];

    const seen = shown && { ...o, aspect: shown, numbers, position: state.position, caption: CLEAN.models(o.caption), ref: CLEAN.text(o.ref), km: CLEAN.km(o.km), lit: state.lit };
    drawField(seen);
    renderLit(seen ? litChoices(seen) : {});
    $('aspects').innerHTML = aspects.map(a => `<li><button type="button" data-aspect="${a.code}" aria-pressed="${a === shown}">
        ${smallSignal(a, o)}<span><b>${a.plan}</b> <code>${a.code}</code><small>${a.text}</small></span></button></li>`).join('');
    $('states').textContent = states;
    return {
        tags, plan: drawPlan({ ...o, rear, lamps: lamps.map(id => LAMPS.find(l => l.id === id)), above: state.above, below: state.below }),
        warnings: [...warnings, ...checkCategory(category, aspects, state.count), ...(rear ? ['Le sigle del lato posteriore entrano solo nel disegno: non hanno un tag documentato.'] : [])], where: 'Su un nodo del binario, dove si trova il segnale.'
    };
}

function switchResult() {
    const simple = state.switchType === 'simple', slip = state.switchType.endsWith('slip');
    $('normal-label').hidden = !simple;
    $('switch-side-label').hidden = slip;
    const speed = CLEAN.number($('switch-speed').value), o = { type: state.switchType, side: $('switch-side').value, normal: $('normal').value, speed, parts: state.parts, keys: CLEAN.text($('switch-keys').value) };
    $('switch-keys-label').hidden = !SWITCH_PARTS.some(p => p.key && state.parts.includes(p.id));
    const { tags, proposed, notes } = buildSwitchTags({ ...o, electric: $('switch-electric').value, local: $('switch-local').value, ref: $('switch-ref').value });
    return { tags, proposed, warnings: notes, plan: drawSwitch(o), where: 'Sul nodo dove i binari si dividono.' };
}

function componentResult(tab) {
    const component = COMPONENTS[tab].find(c => c.id === state.component[tab]);
    const values = Object.fromEntries([...$(`${tab}-fields`).querySelectorAll('[name]')].map(el => [el.name, el.type === 'checkbox' ? el.checked : el.value]));
    const { tags, proposed, notes } = buildComponentTags(component, values);
    $(`${tab}-info`).textContent = component.info || '';
    const field = FIELD_ART[component.id], clean = { ...values, ...cleanValues(component, values) };
    const head = SIGNAL_HEAD[component.id];
    if (head) drawField({ ...head(clean), ref: clean.ref, crossings: component.fields.includes('crossings') ? clean.crossings || '' : undefined }, component.text);
    else { fieldDrawing = null; $('field').innerHTML = field ? svg('0 0 100 114', field(clean), `${component.text}, sul terreno`) : ''; }
    return {
        tags, proposed, warnings: notes, plan: svg('0 0 100 80', componentArt(component.id, clean), component.text),
        where: component.where ? `${component.where}.` : component.signal ? 'Su un nodo del binario, dove si trova il segnale.' : ''
    };
}

// ---- Guida ----

const guideSpeeds = [['0', 'Dritto'], ['30', 'In deviata a 30 km/h'], ['60', 'In deviata a 60 km/h'], ['100', 'In deviata a 100 km/h']];
const aspectIcon = a => smallSignal({ ...a, at: a.lights.map((_, i) => i) }, { count: a.lights.length, side: 'left' });

function renderGuide() {
    const g = state.guide;
    $('guide-kind').innerHTML = GUIDE_KINDS.map(k => `<label><input type="radio" name="guide-kind" value="${k.id}" ${k.id === g.kind ? 'checked' : ''}> ${k.text}</label>`).join('');
    for (const key of ['go', 'next']) {
        $(`guide-${key}`).innerHTML = guideSpeeds.map(([v, t]) => `<label><input type="checkbox" name="guide-${key}" value="${v}" ${g[key].includes(v) ? 'checked' : ''}> ${t}</label>`).join('');
    }
    $('guide-distance').value = g.distance;
    $('guide-close').checked = !!g.close;
    $('guide-stub').value = g.stub || '';
    $('guide-lights').value = g.lights || '';
    $('guide-table').innerHTML = GUIDE_ROWS.map(r => `<tr><th scope="row">${r.when}</th>${r.codes.map(code => {
        const a = ASPECTS.find(x => x.code === code);
        return `<td>${aspectIcon(a)}<b>${a.plan}</b> <code>${code}</code></td>`;
    }).join('')}</tr>`).join('');
}

function guideResult() {
    const checked = name => [...document.querySelectorAll(`[name=${name}]:checked`)].map(el => el.value);
    const o = {
        kind: checked('guide-kind')[0], go: checked('guide-go'), next: checked('guide-next'), distance: $('guide-distance').value,
        close: $('guide-close').checked, stub: $('guide-stub').value, lights: Number($('guide-lights').value)
    };
    const distant = o.kind === 'distant';
    // Le risposte dei passi nascosti non contano.
    if (distant) Object.assign(o, { distance: 'normal', stub: '' });
    if (o.distance === 'far') Object.assign(o, { next: [], close: false, stub: '' });
    $('guide-go-step').hidden = $('guide-distance-step').hidden = $('guide-stub-label').hidden = distant;
    $('guide-next-step').hidden = !distant && o.distance === 'far';
    const guess = guessAspects(o), most = Math.max(...guess.aspects.map(a => a.lights.length));
    const warnings = [...guess.warnings];
    if (!distant && !o.go.length) warnings.push('Scegli almeno una direzione al passo 2: per ora resta solo il rosso.');
    $('aspects').innerHTML = guess.aspects.map(a => `<li><div>${aspectIcon(a)}<span><b>${a.plan}</b> <code>${a.code}</code>${a.sure ? '' : ' <em>da verificare</em>'}<small>${a.text}</small></span></div></li>`).join('');
    $('states').textContent = guess.states;
    $('guide-checks').hidden = false;
    $('guide-checks').replaceChildren(...[
        most > 1 && `Luci: per questi aspetti ne servono almeno ${most}. Se in una foto ne vedi di meno, indicalo al passo 6.`,
        guess.before.length && `Segnale precedente: deve poter annunciare questo, quindi mostrare ${guess.before.map(a => a.plan).join(', ')}.`
    ].filter(Boolean).map(t => Object.assign(document.createElement('li'), { textContent: t })));
    return {
        tags: buildGuessTags(o, guess), warnings, plan: svg('0 26 320 108', drawGuide(o), 'La situazione scelta'),
        where: 'È una stima: togli il fixme solo dopo aver visto il segnale, una foto o il piano. Gli altri tag si completano nella scheda Segnali luminosi.'
    };
}

// ---- Riconoscere sul posto ----

function photo([id, caption]) {
    const [file, author, licence, place] = PHOTOS[id], [name, version, country] = licence.split('/');
    const free = { zero: 'CC0', mark: 'pubblico dominio' }[name];
    const figure = document.createElement('figure');
    figure.innerHTML = `<img src="img/${id}.webp?v=14" loading="lazy" alt=""><figcaption><span></span> <small>Foto: <a></a>, <a></a>${place ? `. ${place}` : ''}</small></figcaption>`;
    const [page, rights] = figure.querySelectorAll('a');
    figure.querySelector('img').alt = figure.querySelector('span').textContent = caption;
    page.textContent = author;
    page.href = `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`;
    rights.textContent = free || `CC ${name.toUpperCase()} ${version}${country ? ` ${country}` : ''}`;
    rights.href = `https://creativecommons.org/${free ? 'publicdomain' : 'licenses'}/${licence}/`;
    return figure;
}

const tagItems = ({ tags = [], proposed = [] }) => [...tags, ...proposed].map(tag => {
    const li = document.createElement('li');
    li.innerHTML = `<code></code>${proposed.includes(tag) ? ' <em>proposta</em>' : ''}`;
    li.firstChild.textContent = tag;
    return li;
});

function openButton(open) {
    const button = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Apri nel generatore' });
    button.addEventListener('click', () => openInGenerator(open));
    return button;
}

// Il testo in cui cercare: quello che si legge, più le parole e i tag che non sono scritti.
function searchable(el, ...more) {
    el.dataset.search = plainText([...el.querySelectorAll('h3, h4, p, dd, code'), ...more.map(textContent => ({ textContent }))].map(x => x.textContent || '').join(' '));
    return el;
}

function card(item) {
    const el = document.createElement('article');
    el.id = `card-${item.id}`;
    el.classList.toggle('wide', !!item.wide);
    el.innerHTML = '<div class="pictures"></div><div class="body"><h3></h3><p></p><dl><dt>Che cosa vuol dire</dt><dd></dd><dt>Esempio</dt><dd></dd><dt>Da non confondere</dt><dd></dd></dl><ul class="tag-list"></ul></div>';
    const [pictures, body] = el.children, [title, look, text, tags] = body.children, [means, example, confuse] = text.querySelectorAll('dd');
    title.textContent = item.title;
    pictures.append(...(item.photos || []).map(photo));
    if (item.art) {
        const figure = document.createElement('figure');
        figure.innerHTML = `<div class="drawing">${RECOGNIZE_ART[item.art]()}</div><figcaption></figcaption>`;
        figure.lastChild.textContent = item.caption;
        pictures[item.artFirst ? 'prepend' : 'append'](figure);
    }
    look.textContent = item.look;
    means.textContent = item.means;
    example.textContent = item.example;
    confuse.textContent = item.confuse;
    if (item.extra) text.append(...['dt', 'dd'].map((name, i) => Object.assign(document.createElement(name), { textContent: item.extra[i] })));
    tags.append(...tagItems(item));
    if (!tags.children.length) tags.remove();
    if (item.note) body.append(Object.assign(document.createElement('p'), { className: 'hint', textContent: item.note }));
    if (item.source) {
        const p = document.createElement('p');
        p.append(Object.assign(document.createElement('a'), { textContent: item.source[0], href: item.source[1] }));
        body.append(p);
    }
    if (item.open) body.append(openButton(item.open));
    if (item.variants) {
        const list = document.createElement('div');
        list.className = 'variants';
        list.append(...item.variants.map(variant => {
            const box = document.createElement('section');
            box.innerHTML = `<div class="drawing">${svg('-13 6 26 78', POST_ART[variant.art]())}</div><div><h4></h4><p></p><p></p><ul class="tag-list"></ul></div>`;
            const [name, meaning, sample, own] = box.lastChild.children;
            name.textContent = variant.title;
            meaning.textContent = variant.means;
            sample.textContent = `Esempio: ${variant.example}`;
            own.append(...tagItems(variant));
            if (variant.open) box.lastChild.append(openButton(variant.open));
            return box;
        }));
        el.append(list);
    }
    return searchable(el, 'apparecchio');
}

// Ogni voce del catalogo prende nome, disegni e tag da data.js.
// drawings: quello che si vede sul posto, poi la figura del piano se è diversa.
const tagText = ({ tags = [], proposed = [], notes = [] }) => [...tags, ...proposed].map(t => t.join('=')).concat(notes).join(' ');
const CATALOG_KINDS = {
    aspect: code => {
        const a = ASPECTS.find(x => x.code === code);
        // «Rosso, giallo lampeggiante»: chi guarda il segnale vede i colori, non le sigle.
        const blinking = code.match(/\([^)]*\)/g) || [], names = { R: 'rosso', Y: 'giallo', G: 'verde' };
        const name = a.lights.map(l => names[l] + (blinking.some(b => b.includes(l)) ? ' lampeggiante' : '')).join(', ');
        return { name: name[0].toUpperCase() + name.slice(1), sub: `${a.text}.`, codes: `Sul piano <code>${a.plan}</code>, in OSM <code>${code}</code>`, drawings: [['ground lights', aspectIcon(a)]], open: { tab: 'segnali', name: 'aspect', value: code } };
    },
    symbol: id => {
        const s = SYMBOLS.find(x => x.id === id);
        return s ? { name: s.name, sub: `Aspetto ${[s.above && `${planCode(s.above)} se è sopra`, `${planCode(s.below)} se è sotto`].filter(Boolean).join(', ')}.`, drawings: [['plan', svg('-18 -12 36 24', drawSymbol(id))]], open: { tab: 'segnali', name: 'below', value: id } }
            : { drawings: [['plan', svg('-23 -23 46 46', drawLamp(LAMPS.find(l => l.id === 'r-g')))]], open: { tab: 'segnali', name: 'lamp-0', value: 'r-g' } };
    },
    extra: id => {
        const e = EXTRAS.find(x => x.id === id);
        return { name: e.letter && !e.text.startsWith(e.letter) ? `${e.text}, ${e.letter}` : e.text, drawings: [['ground', svg('-20 -18 40 36', fieldExtra(id))], ['plan', svg('-28 -18 56 36', planExtra(id))]], open: { tab: 'segnali', name: 'extras', value: id }, tags: `railway:signal:main:substitute_signal=${e.value || ''}` };
    },
    speed: id => {
        const s = SPEEDS.find(x => x.id === id);
        return s ? { name: s.text, drawings: [['ground', svg('-20 -18 40 36', fieldExtra(id))]], open: { tab: 'segnali', name: 'speed', value: id }, tags: s.type }
            : { drawings: [['ground', ['entry', 'exit'].map(role => svg('-20 -18 40 36', rolePlate(role, id))).join('')]], open: { tab: 'segnali', name: 'plate', value: `entry:${id}` } };
    },
    type: id => ({ name: SWITCHES.find(s => s.id === id).text, drawings: [['plan', svg('0 0 60 46', SWITCH_ICON[id])]], open: { tab: 'deviatoi', name: 'switch-type', value: id }, tags: `railway:switch=${id}` }),
    part: id => ({
        name: SWITCH_PARTS.find(p => p.id === id).text, drawings: [['plan', svg('-21 -18 42 36', PART_ART[id])]], open: { tab: 'deviatoi', part: id },
        tags: tagText(buildSwitchTags({ type: 'simple', side: 'left', speed: '', electric: '', local: '', ref: '', parts: [id] }))
    }),
    component: (id, tab) => {
        const c = COMPONENTS[tab].find(x => x.id === id), values = Object.fromEntries((c.fields || []).map(f => [f, FIELDS[f].options ? [FIELDS[f].options[0]].flat()[0] : '']));
        const sign = tab === 'cartelli' || tab === 'trazione', field = FIELD_ART[id];
        return {
            name: c.text, sub: tab === 'trazione' && id.startsWith('etcs-') && c.group.startsWith('Trazione') ? 'Sulle linee ETCS' : '', open: { tab, id }, tags: tagText(buildComponentTags(c, values)),
            drawings: [...(field ? [['ground', svg('0 0 100 114', field(values))]] : []), [sign ? 'ground' : 'plan', svg('0 0 100 80', componentArt(id))]]
        };
    }
};

function entry(group, [id, [what, example, more = {}]]) {
    const { name, sub, codes, drawings, open, tags } = CATALOG_KINDS[group.kind](id, group.tab), el = document.createElement('article');
    el.id = `voce-${id}`;
    el.innerHTML = '<div class="pictures"></div><div class="body"><h3></h3><p class="hint"></p><p></p><p><b>Esempio:</b> <span></span></p></div>';
    const [pictures, body] = el.children, [title, second, text] = body.children;
    const boxes = drawings.map(([kind, art]) => `<div class="drawing ${kind}">${art}<small>${kind === 'plan' ? 'Sul piano' : 'Sul posto'}</small></div>`).join('');
    if (more.photo) {
        const figure = photo(more.photo);
        figure.firstChild.insertAdjacentHTML('afterend', `<div class="inset ${more.photo[2] || ''}">${boxes}</div>`);
        pictures.append(figure);
    } else pictures.innerHTML = `<div class="drawings">${boxes}</div>`;
    title.textContent = more.title || name;
    if (sub) second.textContent = sub; else second.remove();
    text.textContent = what;
    if (codes) text.insertAdjacentHTML('beforebegin', `<p class="hint">${codes}</p>`);
    body.querySelector('span').textContent = example;
    if (more.card) {
        const p = document.createElement('p');
        p.append(Object.assign(document.createElement('a'), { href: `#riconoscere/${more.card}`, textContent: 'Come riconoscerlo sul posto' }));
        body.append(p);
    }
    body.append(openButton(open));
    return searchable(el, tags, more.words, group.kind === 'component' ? COMPONENTS[group.tab].find(c => c.id === id).group : group.title, group.kind === 'aspect' ? 'luci aspetto semaforo' : '');
}

function renderRecognize() {
    $('doubts').replaceChildren(...DOUBTS.flatMap(([seen, answer, id]) => {
        const dt = document.createElement('dt'), dd = document.createElement('dd');
        dt.append(Object.assign(document.createElement('a'), { textContent: seen, href: `#riconoscere/${id}` }));
        dd.textContent = answer;
        return [dt, dd];
    }));
    // Ogni gruppo si apre e si chiude: tutte le voci insieme sarebbero troppo lunghe da scorrere.
    const section = (title, className, items) => {
        const el = document.createElement('details');
        el.className = 'group';
        el.innerHTML = `<summary><h2></h2><span>${items.length}</span></summary><div class="cards ${className}"></div>`;
        el.querySelector('h2').textContent = title;
        el.lastChild.append(...items);
        return el;
    };
    $('cards').replaceChildren(...RECOGNIZE.map(group => section(group.title, '', group.items.map(card))));
    $('catalog').replaceChildren(...CATALOG.map(group => section(group.title, 'small', Object.entries(group.items).map(item => entry(group, item)))));
    search();
}

// Lascia solo le voci che hanno tutte le parole cercate. Prima quelle che le hanno nel titolo, insieme al loro gruppo.
function search() {
    const words = searchWords($('search').value), before = $('panel-riconoscere').classList.contains('searching');
    let found = 0;
    for (const part of document.querySelectorAll('.group')) {
        // Durante la ricerca i gruppi sono aperti. Alla fine tornano come erano.
        if (words.length && !before) part.dataset.open = part.open;
        if (words.length) part.open = true; else if (before) part.open = part.dataset.open === 'true';
        const items = [...part.querySelectorAll('article')];
        for (const el of items) {
            el.hidden = !matches(el.dataset.search, words);
            el.style.order = words.length && !el.hidden && matches(plainText(el.querySelector('h3').textContent), words) ? -1 : '';
        }
        const shown = items.filter(el => !el.hidden).length;
        part.style.order = !words.length ? '' : items.some(el => el.style.order) ? 1 : 2;
        part.hidden = !shown;
        part.querySelector('summary span').textContent = shown;
        found += shown;
    }
    document.querySelectorAll('[data-browse]').forEach(el => { el.hidden = !!words.length; });
    $('search-clear').hidden = !$('search').value;
    $('panel-riconoscere').classList.toggle('searching', !!words.length);
    $('found').textContent = !words.length ? '' : found === 0 ? 'Niente con queste parole. Prova con un colore, una forma o la scritta sul cartello.' : found === 1 ? '1 risultato' : `${found} risultati`;
}

// Un segnale che può mostrare quell'aspetto, senza le altre scelte sulle luci.
function openSignal({ name, value }) {
    const source = name === 'aspect' ? signalFor(value) : name === 'below' ? signalFor(SYMBOLS.find(s => s.id === value).below)
        : name === 'lamp-0' ? { lamps: [value], above: [], below: [] } : null;
    if (source) {
        state.count = source.lamps.length;
        source.lamps.forEach((id, i) => { state.lamps[i] = id; });
        Object.assign(state, { above: source.above, below: source.below, shown: name === 'aspect' ? value : '' });
    } else {
        // Un avviso non ha lettere, tabelle e rappel: il segnale torna di 1ª categoria.
        state.category = $('category').value = 'main';
        if (name === 'extras' && !state.extras.includes(value)) state.extras.push(value);
        if (name === 'speed') state.speed = value;
        if (name === 'plate') [$('role').value, state.position] = value.split(':');
    }
    renderCount();
    renderLamps();
    renderSymbols();
    renderExtras();
    renderPlates();
}

// Sceglie la figura nella sua scheda, senza togliere le altre già scelte che possono stare insieme.
function openInGenerator({ tab, part, id, set = {}, name, value }) {
    if (tab === 'segnali') {
        openSignal({ name, value });
    } else if (name === 'switch-type') {
        state.switchType = value;
        renderSwitch();
    } else if (part) {
        if (!state.parts.includes(part)) state.parts = pickPart(state.parts, part, true, SWITCH_PARTS.find(p => p.id === part).one);
        renderSwitch();
    } else {
        state.component[tab] = id;
        renderComponents(tab);
        for (const [key, content] of Object.entries(set)) {
            const field = $(`${tab}-fields`).querySelector(`[name="${key}"]`);
            if (field.type === 'checkbox') field.checked = content; else field.value = content;
        }
    }
    history.pushState(null, '', `#${tab}`);
    showTab(tab);
    const chosen = name === 'aspect' ? $('aspects').querySelector('[aria-pressed=true]')
        : $(`panel-${tab}`).querySelector(name ? `[name="${name}"][value="${value}"]` : `[name^="${part ? 'parts' : 'component-'}"][value="${part || id}"]`);
    (chosen.closest('.tile') || chosen).scrollIntoView({ block: 'center' });
    chosen.focus({ preventScroll: true });
}

function update() {
    // La scheda per riconoscere gli apparecchi non ha un risultato.
    $('result').hidden = state.tab === 'riconoscere';
    if (state.tab === 'riconoscere') return;
    const signals = state.tab === 'segnali';
    const { tags, proposed = [], plan, warnings, where } = signals ? signalResult() : state.tab === 'guida' ? guideResult() : state.tab === 'deviatoi' ? switchResult() : componentResult(state.tab);
    document.querySelectorAll('[data-signals]').forEach(el => { el.hidden = !signals && state.tab !== 'guida'; });
    if (state.tab !== 'guida') $('guide-checks').hidden = true;
    if (!signals) $('lit').hidden = true;
    $('field-figure').hidden = !(signals || FIELD_ART[state.component[state.tab]]);
    const signs = ['cartelli', 'trazione'].includes(state.tab);
    $('result').dataset.tab = state.tab;
    $('result').classList.toggle('signs', signs);
    $('plan-caption').textContent = state.tab === 'guida' ? 'La situazione scelta' : signs ? 'Sul terreno' : 'Sul piano';
    $('plan').innerHTML = plan;
    $('tags').textContent = tags.map(([k, v]) => `${k}=${v}`).join('\n');
    $('tags-box').hidden = !tags.length;
    $('proposed').textContent = proposed.map(([k, v]) => `${k}=${v}`).join('\n');
    $('proposed-box').hidden = !proposed.length;
    $('proposed-where').textContent = tags.length ? '' : where;
    $('where').textContent = where;
    $('warnings').replaceChildren(...warnings.map(text => {
        const p = document.createElement('p');
        p.textContent = text;
        return p;
    }));
    updateBar(warnings);
}

// ---- Barra dei tag ----

// Su schermi stretti il risultato è una barra in fondo allo schermo, che si apre su disegno e tag.
const narrow = matchMedia('(max-width:959px)');
const bar = { tab: '', lines: [] };

function updateBar(warnings) {
    const [tags, proposed] = ['tags', 'proposed'].map(id => $(id).textContent.split('\n').filter(Boolean)), lines = tags.length ? tags : proposed;
    const suggested = proposed.length && `${proposed.length} ${tags.length ? '' : 'tag '}${proposed.length === 1 ? 'proposto' : 'proposti'}`;
    const count = [tags.length && `${tags.length} tag`, suggested].filter(Boolean).join(', ');
    $('bar-count').textContent = `Disegno${count ? ` e ${count}` : ', nessun tag'}${warnings.length ? `, ${warnings.length} ${warnings.length === 1 ? 'avviso' : 'avvisi'}` : ''}`;
    // Si legge il tag appena cambiato. All'inizio quello degli stati, o il primo che dice di che cosa si tratta.
    const main = list => list.find(line => line.includes(':states=')) || list.find(line => !/^railway(=signal|:signal:(direction|position)=)/.test(line)) || list[0];
    const same = bar.tab === state.tab, kept = $('bar-tag').textContent;
    $('bar-tag').textContent = same && main(lines.filter(line => !bar.lines.includes(line))) || same && lines.includes(kept) && kept || main(lines) || '';
    Object.assign(bar, { tab: state.tab, lines });
    $('bar-copy').hidden = !lines.length;
    $('bar-copy').dataset.copy = tags.length ? 'tags' : 'proposed';
    $('bar-status').textContent = $('result').classList.contains('open') ? '' : warnings.join(' ');
}

function openResult(open) {
    $('result').classList.toggle('open', open);
    $('bar-toggle').setAttribute('aria-expanded', open);
}

// Nella barra aperta vengono prima gli avvisi e i tag, poi il disegno.
function arrangeResult() {
    $('result-body')[narrow.matches ? 'prepend' : 'append']($('tags-box'), $('proposed-box'));
    if (narrow.matches) $('result-body').prepend($('warnings')); else $('field-credit').after($('warnings'));
}

function renderAll() {
    renderCount();
    renderLamps();
    renderSymbols();
    renderExtras();
    renderPlates();
    renderSwitch();
    Object.keys(COMPONENTS).forEach(renderComponents);
    renderGuide();
    renderRecognize();
    update();
}

// ---- Schede ----

const tabs = [...document.querySelectorAll('[role=tab]')];

function showTab(id) {
    if (state.tab !== id) openResult(false);
    state.tab = id;
    for (const tab of tabs) {
        const on = tab.dataset.tab === id;
        tab.setAttribute('aria-selected', on);
        tab.tabIndex = on ? 0 : -1;
        if (on) tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        $(`panel-${tab.dataset.tab}`).hidden = !on;
    }
    update();
}

// L'indirizzo è #scheda, oppure #riconoscere/apparecchio.
function showHash() {
    const [name, item] = location.hash.slice(1).split('/');
    showTab((tabs.find(t => t.dataset.tab === name) || tabs[0]).dataset.tab);
    const target = item && ($(`card-${item}`) || $(`voce-${item}`));
    if (!target) return;
    // Una scheda nascosta dalla ricerca torna visibile.
    if (target.hidden) { $('search').value = ''; search(); }
    target.closest('.group').open = true;
    target.scrollIntoView();
}

// ---- Avvio ----

$('category').innerHTML = '<option value=""></option>' + Object.entries(CATEGORIES).map(([id, text]) => `<option value="${id}">${text}</option>`).join('');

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

$('guide-examples').append(...GUIDE_EXAMPLES.map(example => {
    const button = Object.assign(document.createElement('button'), { type: 'button', textContent: example.text });
    button.addEventListener('click', () => { state.guide = example; renderGuide(); update(); });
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
    } else if (name === 'parts' || name.startsWith('parts-')) {
        state.parts = pickPart(state.parts, value, target.checked, name.slice(6));
    } else if (name === 'plate') {
        const [role, position] = value.split(':');
        if (position) $('role').value = role;
        state.position = position || '';
        renderPlates();
        $('form').querySelector('[name=plate]:checked').focus();
    } else if (target.id === 'role') {
        if (!(value in PLATE_ROLES)) state.position = '';
        renderPlates();
    } else if (name === 'speed') {
        state.speed = value;
    } else if (name === 'switch-type') {
        state.switchType = value;
    } else if (name.startsWith('component-')) {
        const tab = name.slice(10);
        state.component[tab] = value;
        renderFields(tab);
    } else if (target.id === 'category') {
        state.category = value;
    }
    update();
});

document.querySelectorAll('[data-copy]').forEach(button => {
    const label = button.textContent;
    button.addEventListener('click', async () => {
        const source = $(button.dataset.copy), short = button.id === 'bar-copy';
        try {
            await navigator.clipboard.writeText(source.textContent);
            button.textContent = 'Copiato';
        } catch {
            // Senza permesso per gli appunti il testo resta selezionato, pronto per Ctrl+C.
            if (short) openResult(true);
            getSelection().selectAllChildren(source);
            button.textContent = short ? 'Selezionato' : 'Selezionato: copialo con Ctrl+C';
        }
        setTimeout(() => { button.textContent = label; }, 2000);
    });
});

$('bar-toggle').addEventListener('click', () => openResult(!$('result').classList.contains('open')));
$('result').addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !narrow.matches) return;
    openResult(false);
    $('bar-toggle').focus();
});
$('form').addEventListener('click', event => {
    if (event.target.closest('.jump')) {
        openResult(true);
        $('bar-toggle').focus();
    }
    // Un collegamento alla voce già nell'indirizzo non cambia l'indirizzo, ma deve riaprire il suo gruppo.
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash) showHash();
});
narrow.addEventListener('change', arrangeResult);

$('aspects').addEventListener('click', event => {
    const button = event.target.closest('[data-aspect]');
    if (!button) return;
    state.shown = button.dataset.aspect;
    update();
    $('aspects').querySelector('[aria-pressed=true]').focus();
});

$('lit').addEventListener('click', event => {
    const button = event.target.closest('[data-lit]');
    if (!button) return;
    const { lit } = button.dataset, { value } = button;
    state.lit = { ...state.lit, [lit]: value };
    update();
    [...$('lit').querySelectorAll(`[data-lit=${lit}]`)].find(b => b.value === value).focus();
});

for (const tab of tabs) {
    tab.addEventListener('click', () => {
        history.replaceState(null, '', `#${tab.dataset.tab}`);
        showTab(tab.dataset.tab);
    });
    tab.addEventListener('keydown', event => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!step) return;
        const next = tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length];
        next.click();
        next.focus();
    });
}
addEventListener('hashchange', showHash);
$('search').addEventListener('input', event => {
    event.stopPropagation();
    search();
    // Le voci trovate cominciano subito sotto la casella, anche se si era più in basso.
    if ($('panel-riconoscere').getBoundingClientRect().top < 0) $('panel-riconoscere').scrollIntoView();
});
$('search-clear').addEventListener('click', () => { $('search').value = ''; search(); $('search').focus(); });

arrangeResult();
renderAll();
showHash();
