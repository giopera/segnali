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

function buildTags(o) {
    const key = `railway:signal:${o.category}`, tags = [['railway', 'signal']];
    const add = (k, v) => { if (v) tags.push([k, v]); };
    const clean = s => (s || '').replace(/\s+/g, ' ').trim();
    add('railway:signal:direction', o.direction);
    // left e right si riferiscono al verso della way: se il segnale vale nel verso opposto si scambiano.
    const flip = { left: 'right', right: 'left' };
    add('railway:signal:position', o.gantry ? 'bridge' : o.direction === 'backward' ? flip[o.side] : o.side);
    add(key, `IT:${o.count}V`);
    add(`${key}:form`, 'light');
    add(`${key}:states`, o.states);
    add(`${key}:shape`, o.tunnel ? 'no' : o.side === 'left' ? 'round' : 'square');
    if (o.category !== 'distant') {
        add(`${key}:function`, o.role);
        if (o.role === 'entry' || o.role === 'exit') add(`${key}:function:${o.role}`, clean(o.rolePosition).toUpperCase());
        add(`${key}:arrow`, o.extras.includes('arrow') && 'yes');
        add(`${key}:substitute_signal`, EXTRAS.filter(e => e.value && o.extras.includes(e.id)).map(e => e.value).join(';'));
        const speed = SPEEDS.find(s => s.id === o.speed);
        if (speed && speed.type) {
            add('railway:signal:speed_limit', speed.type);
            add('railway:signal:speed_limit:form', speed.form);
            add('railway:signal:speed_limit:speed', speed.speed);
        }
        if (o.extras.includes('i')) {
            add('railway:signal:route', 'IT:ROUTE');
            add('railway:signal:route:form', 'light');
            add('railway:signal:route:states', clean(o.routes).split(/[\s,;]+/).filter(Boolean).join(';'));
        }
    }
    add('ref', clean(o.ref));
    return tags;
}

if (typeof module !== 'undefined') module.exports = { lampsFor, generateStates, suggestCategory, checkCategory, buildTags };
