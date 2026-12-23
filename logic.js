// Dalla figura agli stati e ai tag. Nessun accesso alla pagina: lo usa anche test.js.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'));

const canBeOff = lamp => lamp.colors.includes('OFF');

// La prima luce è sempre accesa: se ne resta accesa una sola, è quella in alto.
// Le figure con la luce spenta valgono quindi solo per le altre, che non sono mai rosse.
const lampsFor = position => LAMPS.filter(l => position === 0 ? !canBeOff(l) : !l.colors.includes('R'));

// Le luci (per indice) che mostrano l'aspetto, oppure null se queste figure non possono mostrarlo.
function placeAspect(aspect, lamps) {
    const search = (light, from) => {
        if (light === aspect.lights.length) return lamps.slice(from).every(canBeOff) ? [] : null;
        for (let i = from; i < lamps.length; i++) {
            if (lamps[i].colors.includes(aspect.lights[light])) {
                const rest = search(light + 1, i + 1);
                if (rest) return [i, ...rest];
            }
            if (i === 0 || !canBeOff(lamps[i])) return null;
        }
        return null;
    };
    return search(0, 0);
}

function generateStates({ lamps, above, below }) {
    const figures = lamps.map(id => LAMPS.find(l => l.id === id));
    const possible = new Map(ASPECTS.map(a => [a.code, placeAspect(a, figures)]).filter(([, p]) => p));
    const codes = new Set(), warnings = [];

    // Una luce sola: la figura basta. Il giallo fa eccezione quando c'è il pallino sopra:
    // il giallo può servire solo per il giallo/giallo, e il giallo da solo richiede la V rovesciata.
    for (const code of ['R', 'Y', 'G']) {
        if (possible.has(code) && !(code === 'Y' && above.includes('dot'))) codes.add(code);
    }

    // Più luci, o luci lampeggianti: solo se c'è il simbolo.
    let declared = 0;
    for (const [side, ids] of [['above', above], ['below', below]]) {
        for (const symbol of SYMBOLS) {
            const code = ids.includes(symbol.id) && symbol[side];
            if (!code) continue;
            const aspect = ASPECTS.find(a => a.code === code);
            if (aspect.lights.length > 1) declared++;
            if (possible.has(code)) codes.add(code);
            else warnings.push(`${symbol.name} ${side === 'above' ? 'sopra' : 'sotto'}: dichiara ${aspect.plan}, che le luci scelte non possono mostrare. Non è stato aggiunto.`);
        }
    }

    if (figures.length > 1 && !declared) {
        if (figures.slice(1).every(canBeOff)) {
            warnings.push('Le luci sotto la prima possono accendersi, ma nessun simbolo dice con quale aspetto. Controlla i simboli sopra e sotto il segnale.');
        } else {
            // Una luce che non si spegne mai fa parte di ogni aspetto, anche senza simboli.
            for (const a of ASPECTS) if (a.lights.length > 1 && !a.code.includes('(') && possible.has(a.code)) codes.add(a.code);
        }
    }
    if (above.includes('lambda') && !above.includes('dot')) {
        warnings.push('Sopra il segnale la V rovesciata si usa solo insieme al pallino (giallo/giallo). Controlla la figura.');
    }
    if (above.includes('dot') && !above.includes('lambda') && possible.has('Y')) {
        warnings.push('Pallino sopra senza V rovesciata: il giallo da solo non è tra gli aspetti.');
    }

    const aspects = ASPECTS.filter(a => codes.has(a.code)).map(a => ({ ...a, at: possible.get(a.code) }));
    return { aspects, states: aspects.map(a => a.code).join(';'), warnings };
}

function suggestCategory(aspects) {
    const red = aspects.some(a => a.lights[0] === 'R'), yellow = aspects.some(a => a.lights.includes('Y'));
    return !red ? 'distant' : yellow ? 'combined' : 'main';
}

function checkCategory(category, aspects, count) {
    const warnings = [], has = color => aspects.some(a => a.lights.includes(color));
    if (category === 'distant') {
        if (has('R')) warnings.push('Un segnale di avviso non mostra mai il rosso.');
        if (aspects.some(a => a.code === 'Y-Y')) warnings.push('Il giallo/giallo esiste solo sui segnali con avviso accoppiato.');
        if (count > 2) warnings.push('Un segnale di avviso ha al massimo due luci.');
    }
    if (category === 'main' && has('Y')) warnings.push('Un segnale di 1ª categoria senza avviso accoppiato mostra solo R, V e R/V.');
    if (category === 'combined' && !has('R')) warnings.push('Un segnale di 1ª categoria deve poter mostrare il rosso.');
    if (category === 'main_repeated' && count > 1) warnings.push('I ripetitori hanno di solito una sola luce.');
    return warnings;
}

const CLEAN = {
    text: s => (s || '').replace(/\s+/g, ' ').trim(),
    list: s => CLEAN.text(s).split(/[\s,;]+/).filter(Boolean).join(';'),
    number: s => CLEAN.text(s).replace(/\D/g, ''),
    models: s => CLEAN.text(s).split(/\s*[,;]\s*/).filter(Boolean).join(';'),
    panel: s => CLEAN.text(s).split('|').map(x => x.trim()).join('|').replace(/^\|*$/, ''),
    // Formato internazionale: senza prefisso il numero è italiano. I numeri unici come il 112 restano così.
    phone: s => CLEAN.text(s).split(/[,;]/).map(n => n.replace(/[^\d+]+/g, ' ').trim().replace(/^00\s*/, '+'))
        .filter(n => /\d/.test(n)).map(n => /^\+|^\d{2,4}$/.test(n) ? n : `+39 ${n}`).join(';'),
    // 123+456 e 123,456 diventano 123.456
    km: s => CLEAN.text(s).replace(/^(\d+)\s*[+,]\s*(\d+)$/, '$1.$2')
};

// left e right si riferiscono al verso della way: se il segnale vale nel verso opposto si scambiano.
function placeTags({ direction, side, gantry }) {
    const flip = { left: 'right', right: 'left' };
    return [
        ['railway:signal:direction', direction],
        ['railway:signal:position', gantry ? 'bridge' : direction === 'backward' ? flip[side] : side]
    ];
}

function buildTags(o) {
    const key = `railway:signal:${o.category}`, tags = [['railway', 'signal'], ...placeTags(o)];
    const add = (k, v) => { if (v) tags.push([k, v]); };
    add(key, `IT:${o.count}V`);
    add(`${key}:form`, 'light');
    add(`${key}:states`, o.states);
    add(`${key}:shape`, o.tunnel ? 'no' : o.side === 'left' ? 'round' : 'square');
    if (o.category !== 'distant') {
        add(`${key}:function`, o.role);
        if (o.role === 'entry' || o.role === 'exit') add(`${key}:function:${o.role}`, CLEAN.text(o.rolePosition).toUpperCase());
        add(`${key}:caption`, CLEAN.models(o.caption));
        add(`${key}:arrow`, o.extras.includes('arrow') && 'yes');
        const substitutes = EXTRAS.filter(e => e.value && o.extras.includes(e.id)).map(e => e.value);
        add(`${key}:substitute_signal`, [...new Set(substitutes)].join(';'));
        const speed = SPEEDS.find(s => s.id === o.speed);
        if (speed && speed.type) {
            add('railway:signal:speed_limit', speed.type);
            add('railway:signal:speed_limit:form', speed.form);
            add('railway:signal:speed_limit:speed', speed.speed);
        }
        if (o.extras.includes('i')) {
            add('railway:signal:route', 'IT:ROUTE');
            add('railway:signal:route:form', 'light');
            add('railway:signal:route:states', CLEAN.list(o.routes));
        }
    }
    add('ref', CLEAN.text(o.ref));
    add('railway:position:exact', CLEAN.km(o.km));
    return tags;
}

// Aggiunge o toglie una figura. Tra quelle che si escludono resta solo l'ultima scelta; un id vuoto le toglie tutte.
function pickPart(parts, id, checked, one) {
    const alone = new Set(SWITCH_PARTS.filter(p => one && p.one === one).map(p => p.id));
    const rest = parts.filter(x => x !== id && !alone.has(x));
    return checked && id ? [...rest, id] : rest;
}

function buildSwitchTags(o) {
    const type = SWITCHES.find(s => s.id === o.type), tags = [['railway', 'switch']], notes = [];
    const add = (k, v) => { if (v) tags.push([k, v]); };
    add('railway:switch', type.value || 'default');
    if (!type.value) add('railway:turnout_side', o.side);
    add('railway:maxspeed:diverging', CLEAN.number(o.speed));
    const chosen = SWITCH_PARTS.filter(p => o.parts.includes(p.id));
    const drive = o.electric === 'yes' || chosen.some(p => p.electric), hand = !drive && chosen.some(p => p.hand);
    add('railway:switch:electric', o.electric || (drive ? 'yes' : hand && 'no'));
    add('railway:local_operated', o.local || (hand && 'yes'));
    for (const [k, v] of new Map(chosen.flatMap(p => p.tags || []))) add(k, v);
    add('ref', CLEAN.text(o.ref));
    if (o.type === 'crossover') notes.push('Una comunicazione sono due deviatoi: metti questi tag su entrambi i nodi, ognuno con il suo numero. La way che li unisce è railway=rail con service=crossover.');
    for (const [category, form] of new Map(chosen.filter(p => p.node).map(p => [p.node.join(), p.node])).values()) {
        notes.push(`Su un nodo a parte, vicino allo scambio: ${[['railway', 'signal'], ...generic(category, form)].map(t => t.join('=')).join(', ')}.`);
    }
    const suggested = chosen.flatMap(p => p.proposed || []);
    const proposed = [...new Set(suggested.map(([k]) => k))].map(key => [key, [...new Set(suggested.filter(([k]) => k === key).map(([, v]) => v))].join(';')]);
    const trail = ['no', 'shunting', 'yes'].find(v => chosen.some(p => p.trail === v));
    if (trail) proposed.push(['railway:switch:trailable', trail]);
    proposed.push(...optional('railway:switch:lock:ref', chosen.some(p => p.key) && CLEAN.text(o.keys)));
    for (const p of chosen) if (p.note) notes.push(p.note);
    if (chosen.some(p => p.one === 'dcf') && !o.parts.includes('sid')) notes.push('Un deviatoio con il DCF ha anche l\'indicatore luminoso (SID): controlla se è sul piano.');
    return { tags, proposed, notes };
}

// Il segnale più semplice che può dare un aspetto: le luci e il simbolo complementare che servono.
function signalFor(code) {
    // Un solo colore fisso si ha anche senza simboli. Il pallino sopra va con la V rovesciata, o manca il giallo da solo.
    const symbol = side => SYMBOLS.filter(s => code.length > 1 && s[side] === code).map(s => s.id);
    return { lamps: ['r-g-v', 'sp-g-v', 'sp-g-v'].slice(0, ASPECTS.find(a => a.code === code).lights.length), above: code === 'Y-Y' ? ['dot', 'lambda'] : symbol('above'), below: symbol('below') };
}

// ---- Ricerca ----

const SMALL_WORDS = new Set('a al alla con che da dal dalla dei del della di e gli i il in la le lo nel nella o per su sul sulla un una uno'.split(' '));
const plainText = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9λ]+/g, ' ').trim();
// Le parole cercate, senza la fine: rosso trova rossa e rossi, freccia trova frecce.
const searchWords = query => {
    const all = plainText(query).split(' ').filter(Boolean), useful = all.filter(w => !SMALL_WORDS.has(w));
    return (useful.length ? useful : all).map(w => /\d/.test(w) || w.length < 4 ? w : w.replace(/h?[aeiou]+$/, ''));
};
// Trova chi ha tutte le parole. Quelle di una o due lettere devono essere uguali, le altre bastano all'inizio.
const matches = (text, words) => words.every(w => ` ${text} `.includes(w.length < 3 ? ` ${w} ` : ` ${w}`));

// I valori dei campi come vanno nei tag; li usa anche il disegno.
const cleanValues = (component, values) => Object.fromEntries((component.fields || []).map(id =>
    [id, FIELDS[id].check ? values[id] : CLEAN[FIELDS[id].clean || 'text'](values[id])]));

function buildComponentTags(component, values) {
    if (component.none) return { tags: [], proposed: [], notes: [component.none] };
    const place = component.signal ? [['railway', 'signal'], ...placeTags(values)] : [], clean = cleanValues(component, values);
    const list = x => typeof x === 'function' ? x(clean) : x || [];
    const documented = !!component.tags, tags = documented ? [...place, ...list(component.tags)] : [];
    // Senza neanche un tag documentato, la proposta deve bastare da sola.
    const proposed = documented ? [...list(component.proposed)] : [...place, ...list(component.proposed)];
    const target = documented ? tags : proposed;
    for (const id of component.fields || []) {
        const field = FIELDS[id], value = clean[id];
        if (!value) continue;
        target.push(...(field.tags || []));
        if (field.key) target.push([field.key, value]);
    }
    const notes = (component.fields || []).map(id => FIELDS[id].note && clean[id] && FIELDS[id].note(clean[id])).filter(Boolean);
    return { tags, proposed, notes: [...(component.notes ? component.notes(clean) : []), ...notes] };
}

// ---- Guida: dai binari agli aspetti ----

// Una stima: sure è falso per gli aspetti che dai binari non si possono confermare.
// Il rosso sopra le altre luci vuol dire deviata; il resto dell'aspetto annuncia il segnale successivo.
function guessAspects({ kind, go, next, distance, close, stub, lights }) {
    const distant = kind === 'distant', codes = new Map(), warnings = [];
    const add = (code, sure = true) => { if (!codes.get(code)) codes.set(code, sure); };
    const warns = distant || distance !== 'far';
    if (!distant) add('R');
    const ways = distant ? [['', 'straight']] : [...(go.includes('0') ? [['', 'straight']] : []), ...(go.some(v => v !== '0') ? [['R-', 'diverging']] : [])];
    for (const [red, way] of ways) {
        // In partenza la deviata spesso non è confermata dal rosso sopra: vale il limite di 30 km/h sugli scambi di uscita.
        const sure = !(red && kind === 'exit');
        if (!warns) { add(`${red}G`, sure); continue; }
        if (distance === 'veryshort' && !distant) add(`${red}Y-Y`, false); else add(`${red}Y`, sure);
        if (!distant && (stub === way || stub === 'both')) add(`${red}Y-Y`, false);
        if (next.includes('0')) {
            add(`${red}G`, sure);
            if (close) add(`${red}(Y)`, false);
        }
        for (const v of next) if (v !== '0') add(red + NOTICE[v], sure);
    }
    // Sulle protezioni il binario tronco si annuncia di solito con il rosso/giallo/giallo, anche andando dritto.
    if (warns && kind === 'entry' && (stub === 'straight' || stub === 'both')) add('R-Y-Y', false);
    let aspects = ASPECTS.filter(a => codes.has(a.code)).map(a => ({ ...a, sure: codes.get(a.code) }));
    if (lights) {
        const out = aspects.filter(a => a.lights.length > lights);
        if (out.length) warnings.push(`Con ${lights === 1 ? 'una luce sola' : `${lights} luci`} questi aspetti non sono possibili, quindi sono stati tolti: ${out.map(a => a.plan).join(', ')}. Ricontrolla le risposte.`);
        aspects = aspects.filter(a => a.lights.length <= lights);
    }
    // Il segnale precedente annuncia questo: il giallo per il rosso, e una sigla per ogni velocità.
    const before = distant ? [] : ASPECTS.filter(a => a.code === 'Y' || a.code === 'G' && go.includes('0') || go.some(v => NOTICE[v] === a.code));
    return { aspects, before, warnings, states: aspects.map(a => a.code).join(';') };
}

function buildGuessTags(o, { aspects, states }) {
    const category = o.kind === 'distant' ? 'distant' : suggestCategory(aspects), role = GUIDE_KINDS.find(k => k.id === o.kind).role;
    const tags = [['railway', 'signal'], [`railway:signal:${category}:states`, states]];
    if (role) tags.push([`railway:signal:${category}:function`, role]);
    tags.push(['fixme', 'Aspetti dedotti dai binari, da verificare']);
    return tags;
}

if (typeof module !== 'undefined') module.exports = { guessAspects, buildGuessTags, lampsFor, generateStates, suggestCategory, checkCategory, buildTags, pickPart, buildSwitchTags, buildComponentTags, signalFor, plainText, searchWords, matches };
