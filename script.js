const $ = id => document.getElementById(id);
const state = {
    tab: 'segnali', count: 1, lamps: ['r-g-v', 'sp-g-v', 'sp-g-v'], above: [], below: [], extras: [], speed: '', category: '', shown: '',
    guide: GUIDE_EXAMPLES[1], parts: [], switchType: 'simple', component: { manovra: 'low-light', impianti: 'track', cartelli: 'speed', trazione: 'etcs-stop' }, position: ''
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
    const number = (tags.find(([k]) => k === 'railway:signal:route:states') || ['', ''])[1].split(';')[0].replace(/[^\w]/g, '');
    const shown = aspects.find(a => a.code === state.shown) || aspects[0];

    $('field').innerHTML = shown ? drawField(shown, { ...o, number, position: category === 'distant' ? '' : state.position, caption: category === 'distant' ? '' : CLEAN.models(o.caption) }) : '';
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
    $('field').innerHTML = field ? svg('0 0 100 114', field(clean), `${component.text}, sul terreno`) : '';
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
    const figure = document.createElement('figure');
    figure.innerHTML = `<img src="img/${id}.webp?v=13" loading="lazy" alt=""><figcaption><span></span> <small>Foto: <a></a>, <a></a>${place ? `. ${place}` : ''}</small></figcaption>`;
    const [page, rights] = figure.querySelectorAll('a');
    figure.querySelector('img').alt = figure.querySelector('span').textContent = caption;
    page.textContent = author;
    page.href = `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`;
    rights.textContent = `CC ${name.toUpperCase()} ${version}${country ? ` ${country}` : ''}`;
    rights.href = `https://creativecommons.org/licenses/${licence}/`;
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

function card(item) {
    const el = document.createElement('article');
    el.id = `card-${item.id}`;
    el.innerHTML = '<h3></h3><div class="pictures"></div><p></p><dl><dt>Che cosa vuol dire</dt><dd></dd><dt>Da non confondere</dt><dd></dd></dl><ul class="tag-list"></ul>';
    const [title, pictures, look, text, tags] = el.children, [means, confuse] = text.querySelectorAll('dd');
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
    confuse.textContent = item.confuse;
    if (item.extra) text.append(...['dt', 'dd'].map((name, i) => Object.assign(document.createElement(name), { textContent: item.extra[i] })));
    tags.append(...tagItems(item));
    for (const variant of item.variants || []) {
        const box = document.createElement('section');
        box.className = 'variant';
        box.innerHTML = `<div class="drawing">${svg('-13 6 26 78', POST_ART[variant.art]())}</div><div><h4></h4><p></p><ul class="tag-list"></ul></div>`;
        const [name, meaning, list] = box.lastChild.children;
        name.textContent = variant.title;
        meaning.textContent = variant.means;
        list.append(...tagItems(variant));
        if (variant.open) box.lastChild.append(openButton(variant.open));
        el.append(box);
    }
    if (!tags.children.length) tags.remove();
    if (item.note) el.append(Object.assign(document.createElement('p'), { className: 'hint', textContent: item.note }));
    if (item.source) {
        const p = document.createElement('p');
        p.append(Object.assign(document.createElement('a'), { textContent: item.source[0], href: item.source[1] }));
        el.append(p);
    }
    if (item.open) el.append(openButton(item.open));
    return el;
}

function renderRecognize() {
    $('doubts').replaceChildren(...DOUBTS.flatMap(([seen, answer, id]) => {
        const dt = document.createElement('dt'), dd = document.createElement('dd');
        dt.append(Object.assign(document.createElement('a'), { textContent: seen, href: `#riconoscere/${id}` }));
        dd.textContent = answer;
        return [dt, dd];
    }));
    $('cards').replaceChildren(...RECOGNIZE.map(group => {
        const section = document.createElement('section');
        section.innerHTML = '<h2></h2><div class="cards"></div>';
        section.firstChild.textContent = group.title;
        section.lastChild.append(...group.items.map(card));
        return section;
    }));
}

// Sceglie la figura nella sua scheda, senza togliere le altre già scelte che possono stare insieme.
function openInGenerator({ tab, part, id, set = {} }) {
    if (part) {
        if (!state.parts.includes(part)) state.parts = pickPart(state.parts, part, true, SWITCH_PARTS.find(p => p.id === part).one);
        renderSwitch();
    } else {
        state.component[tab] = id;
        renderComponents(tab);
        for (const [name, value] of Object.entries(set)) {
            const field = $(`${tab}-fields`).querySelector(`[name="${name}"]`);
            if (field.type === 'checkbox') field.checked = value; else field.value = value;
        }
    }
    history.pushState(null, '', `#${tab}`);
    showTab(tab);
    const input = $(`panel-${tab}`).querySelector(`input[value="${part || id}"]`);
    input.closest('.tile').scrollIntoView({ block: 'center' });
    input.focus({ preventScroll: true });
}

function update() {
    // La scheda per riconoscere gli apparecchi non ha un risultato.
    $('result').hidden = state.tab === 'riconoscere';
    if (state.tab === 'riconoscere') return;
    const signals = state.tab === 'segnali';
    const { tags, proposed = [], plan, warnings, where } = signals ? signalResult() : state.tab === 'guida' ? guideResult() : state.tab === 'deviatoi' ? switchResult() : componentResult(state.tab);
    document.querySelectorAll('[data-signals]').forEach(el => { el.hidden = !signals && state.tab !== 'guida'; });
    if (state.tab !== 'guida') $('guide-checks').hidden = true;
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
    if (item) $(`card-${item}`)?.scrollIntoView();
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

// Su schermi stretti il risultato sta in fondo alla pagina, dopo tutti i cartelli.
$('form').addEventListener('click', event => {
    if (event.target.closest('.jump')) $('result').scrollIntoView();
});

$('aspects').addEventListener('click', event => {
    const button = event.target.closest('[data-aspect]');
    if (!button) return;
    state.shown = button.dataset.aspect;
    update();
    $('aspects').querySelector('[aria-pressed=true]').focus();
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

renderAll();
showHash();
