// node --test test.js
const test = require('node:test'), assert = require('node:assert');
const { SWITCHES, SPEEDS, PLATES, SWITCH_PARTS, SWITCH_NONE, EXAMPLES, ASPECTS, SYMBOLS, COMPONENTS, FIELDS, EXTRAS, GUIDE_ROWS } = require('./data.js');
const { PHOTOS, DOUBTS, RECOGNIZE } = require('./riconoscere.js');
const { CATALOG } = require('./catalogo.js');
const { generateStates, suggestCategory, checkCategory, buildTags, pickPart, buildSwitchTags, buildComponentTags, guessAspects, buildGuessTags, signalFor, plainText, searchWords, matches } = require('./logic.js');
const states = (lamps, above = [], below = []) => generateStates({ lamps, above, below }).states;
const planCodes = e => generateStates(e).aspects.map(a => a.plan).sort();

test('gli esempi di segnalifs.it danno gli aspetti dichiarati', () => {
    assert.deepEqual(planCodes(EXAMPLES[0]), ['R', 'G', 'Gx', 'V'].sort());
    assert.deepEqual(planCodes(EXAMPLES[1]), ['R', 'V', 'R/G', 'R/Gx', 'R/V'].sort());
});
test('ogni simbolo aggiunge il suo aspetto e nessun altro', () => {
    const lamps = ['r-g-v', 'sp-g-v', 'sp-g-v'];
    assert.equal(states(lamps), 'R;Y;G');
    for (const s of SYMBOLS) for (const side of ['above', 'below']) {
        if (!s[side]) continue;
        const got = generateStates({ lamps, above: [], below: [], [side]: [s.id] }).aspects.map(a => a.code);
        const base = side === 'above' && s.id === 'dot' ? ['R', 'G'] : ['R', 'Y', 'G'];
        assert.deepEqual([...got].sort(), [...new Set([...base, s[side]])].sort(), `${s.id} ${side}`);
    }
});
test('tutti i simboli insieme danno i 15 aspetti', () => {
    const above = SYMBOLS.filter(s => s.above).map(s => s.id), below = SYMBOLS.map(s => s.id);
    assert.equal(states(['r-g-v', 'sp-g-v', 'sp-g-v'], above, below), ASPECTS.map(a => a.code).join(';'));
});
test('giallo da solo con il pallino', () => {
    assert.equal(states(['r-g-v', 'sp-g'], ['dot']), 'R;Y-Y;G');
    assert.equal(states(['r-g-v', 'sp-g'], ['dot', 'lambda']), 'R;Y;Y-Y;G');
});
test('un simbolo impossibile per le luci non entra negli stati', () => {
    const r = generateStates({ lamps: ['r-v', 'sp-v'], above: [], below: ['lambda', 'v'] });
    assert.equal(r.states, 'R;R-G;G');
    assert.equal(r.warnings.length, 1);
    assert.equal(states(['r-g-v', 'sp-g-v'], [], ['line']), 'R;Y;G');
});
test('una luce che non si spegne fa parte di ogni aspetto', () => {
    assert.equal(states(['g', 'v']), 'Y-G');
    assert.equal(states(['g', 'v'], ['z']), '(Y-G)');
});
test('su tre luci il rosso/verde può usare la terza', () => {
    assert.deepEqual(generateStates({ lamps: ['r', 'sp-g', 'sp-v'], above: [], below: ['v'] }).aspects.map(a => a.at), [[0], [0, 2]]);
});
test('categoria', () => {
    const a = (...x) => generateStates({ lamps: x[0], above: x[1] || [], below: x[2] || [] }).aspects;
    assert.equal(suggestCategory(a(['r-v'])), 'main');
    assert.equal(suggestCategory(a(['r-g-v'])), 'combined');
    assert.equal(suggestCategory(a(['g-v'])), 'distant');
    assert.equal(checkCategory('distant', a(['r-g-v']), 1).length, 1);
    assert.equal(checkCategory('combined', a(['r-g-v']), 1).length, 0);
});
test('tag', () => {
    const base = { category: 'combined', count: 2, states: 'R;R-Y', side: 'left', direction: 'backward', extras: ['avv', 'ava', 'arrow', 'i'], speed: 'rap1', routes: '1, 2 3', role: 'exit', rolePosition: 'est1', ref: ' 12 ' };
    assert.deepEqual(Object.fromEntries(buildTags(base)), {
        railway: 'signal', 'railway:signal:direction': 'backward', 'railway:signal:position': 'right',
        'railway:signal:combined': 'IT:2V', 'railway:signal:combined:form': 'light', 'railway:signal:combined:states': 'R;R-Y',
        'railway:signal:combined:shape': 'round', 'railway:signal:combined:function': 'exit', 'railway:signal:combined:function:exit': 'EST1',
        'railway:signal:combined:arrow': 'yes', 'railway:signal:combined:substitute_signal': 'IT:AVA;IT:AVV',
        'railway:signal:speed_limit': 'IT:RAP', 'railway:signal:speed_limit:form': 'light', 'railway:signal:speed_limit:speed': '30;60',
        'railway:signal:route': 'IT:ROUTE', 'railway:signal:route:form': 'light', 'railway:signal:route:states': '1;2;3', ref: '12'
    });
    const distant = Object.fromEntries(buildTags({ ...base, category: 'distant', tunnel: true, gantry: true }));
    assert.equal(distant['railway:signal:distant:shape'], 'no');
    assert.equal(distant['railway:signal:position'], 'bridge');
    assert.ok(!Object.keys(distant).some(k => /substitute|speed|route|function|arrow/.test(k)));
});
test('lettere e progressiva', () => {
    const o = { category: 'main', count: 1, states: 'R;G', side: 'left', direction: 'forward', extras: ['avv', 'avv2', 'ax', 'la', 'p'], speed: '', km: '12+345' };
    const tags = Object.fromEntries(buildTags(o));
    assert.equal(tags['railway:signal:main:substitute_signal'], 'IT:AVV;IT:P;IT:(A);IT:(La)');
    assert.equal(tags['railway:position:exact'], '12.345');
});
test('deviatoi', () => {
    const base = { type: 'simple', side: 'left', speed: '60 km/h', electric: 'yes', local: '', ref: '12a', parts: [] };
    assert.deepEqual(buildSwitchTags(base), {
        tags: [['railway', 'switch'], ['railway:switch', 'default'], ['railway:turnout_side', 'left'], ['railway:maxspeed:diverging', '60'], ['railway:switch:electric', 'yes'], ['ref', '12a']], proposed: [], notes: []
    });
    const slip = buildSwitchTags({ ...base, type: 'double_slip', speed: '', parts: ['disc-info', 'limit-neg'] });
    assert.deepEqual(slip.tags.slice(0, 3), [['railway', 'switch'], ['railway:switch', 'double_slip'], ['railway:switch:electric', 'yes']]);
    assert.equal(slip.notes.length, 3);
});
test('altri componenti', () => {
    const all = Object.values(COMPONENTS).flat(), find = id => all.find(c => c.id === id);
    for (const c of all) {
        const { tags, proposed } = buildComponentTags(c, { direction: 'forward', side: 'left' }), both = [...tags, ...proposed];
        assert.equal(both.length > 0, !c.none, c.id);
        assert.equal(new Set(both.map(t => t[0])).size, both.length, c.id);
        assert.equal(tags.length > 0, !!c.tags, c.id);
        assert.ok((c.fields || []).every(f => FIELDS[f]), c.id);
    }
    assert.deepEqual(Object.fromEntries(buildComponentTags(find('start-high'), { direction: 'forward', side: 'right', avv: true, routes: '1 2' }).tags), {
        railway: 'signal', 'railway:signal:direction': 'forward', 'railway:signal:position': 'right', 'railway:signal:departure': 'IT:PAR', 'railway:signal:departure:form': 'light',
        'railway:signal:route': 'IT:ROUTE', 'railway:signal:route:form': 'light', 'railway:signal:route:states': '1;2', 'railway:signal:departure:substitute_signal': 'IT:AVV'
    });
});
test('tabelle EST. e INT. e altre scritte', () => {
    const o = { category: 'main', count: 1, states: 'R;G', side: 'left', direction: 'forward', extras: [], speed: '', role: 'entry', rolePosition: 'INT2', caption: ' 2 PL ;Sez. BA 450 m' };
    const tags = Object.fromEntries(buildTags(o));
    assert.equal(tags['railway:signal:main:function:entry'], 'INT2');
    assert.equal(tags['railway:signal:main:caption'], '2 PL;Sez. BA 450 m');
    assert.ok(!Object.keys(Object.fromEntries(buildTags({ ...o, category: 'distant' }))).some(k => /function|caption/.test(k)));
});
test('cartelli', () => {
    const sign = (id, values) => {
        const r = buildComponentTags(COMPONENTS.cartelli.find(c => c.id === id), { direction: 'forward', side: 'left', ...values });
        return { ...Object.fromEntries(r.tags), notes: r.notes.length };
    };
    const speed = sign('speed', { speeds: '140 160,180', speedArrow: 'left' });
    assert.equal(speed['railway:signal:speed_limit'], 'IT:3R');
    assert.equal(speed['railway:signal:speed_limit:speed'], '140;160;180');
    assert.equal(sign('speed-distant', { speedsNext: '160', speedStripes: '2' })['railway:signal:speed_limit_distant'], 'IT:1R');
    assert.equal(sign('board-main', { boardType: 'distance', stripes: '5' }).notes, 1);
    assert.equal(sign('board-main', { boardType: 'normal', stripes: '5' }).notes, 0);
    const size = sign('halt-size', { sizeNext: '150' });
    assert.equal(size['railway:signal:stop_distant'], 'IT:HALT:SIZE');
    assert.equal(size['railway:signal:stop'], undefined);
    assert.equal(sign('halt-size', {}).notes, 1);
    assert.equal(sign('route-board', { destinations: ' | Milano | Verona' })['railway:signal:route:states'], '|Milano|Verona');
    assert.equal(sign('route-board', { destinations: 'Milano' }).notes, 1);
    assert.equal(sign('halt-system', { system: 'IT:HALT:SCMT' })['railway:signal:stop'], 'IT:HALT:SCMT');
    assert.deepEqual(sign('milestone', { position: '110,5' }), { railway: 'milestone', 'railway:milestone': 'IT:STD', 'railway:position': '110.5', notes: 0 });
});
test('marker, zone e trazione', () => {
    const tags = (id, values) => Object.fromEntries(buildComponentTags(COMPONENTS.trazione.find(c => c.id === id), { direction: 'forward', side: 'left', ...values }).tags);
    const stop = tags('etcs-stop', { markerRole: 'entry', markerText: 'INT. N° 2', ref: '354', km: '60+251' });
    assert.equal(stop['railway:signal:train_protection:main'], 'ETCS:stop_marker');
    assert.equal(stop['railway:signal:train_protection:main:function'], 'entry');
    assert.equal(stop['railway:position:exact'], '60.251');
    const zone = tags('zone-etcs', { etcsZone: 'IT:Distant_End_ETCS' });
    assert.equal(zone['railway:signal:train_protection:system_change'], 'IT:Distant_End_ETCS');
    assert.equal(tags('etcs-off')['railway:signal:electricity:type'], 'power_off');
    // Un campo senza key cambia solo il disegno.
    const low = buildComponentTags(COMPONENTS.manovra.find(c => c.id === 'low-light'), { direction: 'forward', side: 'left', lowAspect: 'go' }).tags;
    assert.ok(!low.flat().includes('go') && low.every(([k]) => k !== 'undefined'));
});
test('i simboli aggiunti ai deviatoi e ai passaggi a livello', () => {
    const o = { type: 'simple', side: 'left', speed: '', electric: '', local: '', ref: '', parts: ['lock-key-both-control', 'heating', 'lever'] };
    const { tags, notes } = buildSwitchTags(o), got = Object.fromEntries(tags);
    assert.equal(tags.filter(([k]) => k === 'railway:local_operated:lockable').length, 1);
    assert.equal(got['railway:switch:heated'], 'yes');
    // La leva da sola è una manovra a mano, insieme a una manovra elettrica no.
    assert.equal(got['railway:switch:electric'], 'no');
    assert.equal(got['railway:local_operated'], 'yes');
    const motor = Object.fromEntries(buildSwitchTags({ ...o, parts: ['lever', 'drive-trail'] }).tags);
    assert.deepEqual([motor['railway:switch:electric'], motor['railway:local_operated']], ['yes', undefined]);
    assert.equal(notes.length, 0);
    const four = Object.fromEntries(buildComponentTags(COMPONENTS.impianti.find(c => c.id === 'lc-four'), { lcRef: '1', km: '15+068', paipl: true }).tags);
    assert.deepEqual(four, { railway: 'level_crossing', 'crossing:barrier': 'double_half', 'crossing:light': 'yes', 'railway:ref': '1', 'railway:position:exact': '15.068', 'crossing:supervision': 'automatic' });
});
test('i tag generali e le proposte', () => {
    const all = Object.values(COMPONENTS).flat();
    const build = (id, v = {}) => { const r = buildComponentTags(all.find(c => c.id === id), { direction: 'forward', side: 'left', ...v }); return { tags: Object.fromEntries(r.tags), proposed: Object.fromEntries(r.proposed) }; };
    // Le proposte non sono legate a un Paese.
    for (const c of all) for (const [, v] of buildComponentTags(c, {}).proposed) assert.doesNotMatch(String(v), /^[A-Z]{2}[:-]/, c.id);
    const up = build('te-up', { voltage: '25' }).tags;
    assert.equal(up['railway:signal:electricity:type'], 'pantograph_up');
    assert.equal(up['railway:signal:electricity:voltage'], '25000');
    assert.equal(build('te-neutral', { powerArrow: 'left' }).tags['railway:signal:electricity:turn_direction'], 'left');
    const type = (id, field, value) => build(id, { [field]: value }).tags['railway:signal:train_protection:type'];
    assert.deepEqual([type('zone-cod', 'zone', 'Start'), type('zone-cod', 'zone', 'End'), type('zone-nc', 'zoneStart', 'Start')], ['start', 'end', 'end']);
    const ahead = build('zone-cod', { zone: 'Distant_End' });
    assert.equal(ahead.tags['railway:signal:train_protection_distant'], 'yes');
    assert.equal(ahead.proposed['railway:signal:train_protection_distant:type'], 'end');
    // Senza tag documentati la proposta è completa e l'altro elenco resta vuoto.
    const line = build('phone-call');
    assert.deepEqual(line.tags, {});
    assert.equal(line.proposed.railway, 'signal');
    assert.equal(line.proposed['railway:signal:direction'], 'forward');
    const portal = v => build('te-portal', { portal: v }).proposed['railway:signal:electricity:type'];
    assert.deepEqual(['I', 'II', 'III', 'IV'].map(portal), ['begin_of_isolated_overlap', 'end_of_isolated_overlap', 'begin_of_isolated_overlap', 'end_of_isolated_overlap']);
    const keys = buildSwitchTags({ type: 'simple', side: 'left', parts: ['lock-key-notrail', 'lock-electric'], keys: '25/35' });
    assert.deepEqual(keys.proposed, [['railway:switch:lock', 'key;electric'], ['railway:switch:trailable', 'no'], ['railway:switch:lock:ref', '25/35']]);
});
test('il telefono di emergenza di un passaggio a livello', () => {
    const crossings = COMPONENTS.impianti.filter(c => c.id.startsWith('lc-'));
    const phone = v => { const { tags, notes } = buildComponentTags(crossings[0], { emergencyPhone: v }); return [Object.fromEntries(tags)['emergency:phone'], notes.length]; };
    assert.ok(crossings.every(c => c.fields.includes('emergencyPhone')));
    assert.deepEqual(phone('045/123 4567'), ['+39 045 123 4567', 0]);
    assert.deepEqual(phone('+39 045 1234567'), ['+39 045 1234567', 0]);
    assert.deepEqual(phone('0039 045 1234567; 800 123 456'), ['+39 045 1234567;+39 800 123 456', 0]);
    assert.deepEqual(phone('112'), ['112', 1]);
    assert.deepEqual(phone(''), [undefined, 0]);
});
test('la guida: dai binari agli aspetti', () => {
    const base = { kind: 'entry', go: ['0'], next: ['0'], distance: 'normal', close: false, stub: '', lights: 0 };
    const guess = o => guessAspects({ ...base, ...o });
    assert.equal(guess({}).states, 'R;Y;G');
    assert.equal(guess({ kind: 'exit', distance: 'far', next: ['60'] }).states, 'R;G');
    assert.equal(guess({ go: ['0', '30'], next: ['0', '60'] }).states, 'R;R-Y;R-(Y-G);R-G;Y;(Y-G);G');
    assert.equal(guess({ close: true }).states, 'R;Y;(Y);G');
    assert.equal(guess({ distance: 'veryshort' }).states, 'R;Y-Y;G');
    // Un avviso non è mai rosso e non mostra mai il giallo/giallo.
    assert.equal(guess({ kind: 'distant', go: ['0', '30'], next: ['0', '30', '60', '100'], distance: 'veryshort', close: true, stub: 'both' }).states, 'Y;(Y);Y-G;(Y-G);(Y)-(G);G');
    // Tutte le risposte insieme danno tutti gli aspetti, e ogni riga della tabella è uno di loro.
    const all = guess({ go: ['0', '30'], next: ['0', '30', '60', '100'], close: true, stub: 'both' });
    assert.equal(all.states, ASPECTS.map(a => a.code).join(';'));
    assert.deepEqual([...GUIDE_ROWS.flatMap(r => r.codes), 'R'].sort(), ASPECTS.map(a => a.code).sort());
    const two = guess({ go: ['0', '30'], next: ['0', '60'], lights: 2 });
    assert.equal(two.states, 'R;R-Y;R-G;Y;(Y-G);G');
    assert.equal(two.warnings.length, 1);
    assert.deepEqual(guess({ go: ['0', '60'] }).before.map(a => a.code), ['Y', '(Y-G)', 'G']);
    const o = { ...base, kind: 'exit', distance: 'far' }, tags = Object.fromEntries(buildGuessTags(o, guessAspects(o)));
    assert.equal(tags['railway:signal:main:states'], 'R;G');
    assert.equal(tags['railway:signal:main:function'], 'exit');
    assert.ok(tags.fixme);
});
test('ogni componente ha un disegno, ogni cartello un gruppo', () => {
    const drawings = ['figures.js', 'signs.js'].map(f => require('node:fs').readFileSync(`${__dirname}/${f}`, 'utf8')).join('');
    const ids = Object.values(COMPONENTS).flat().map(c => c.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.match(drawings, new RegExp(`(^|\\s)('${id}'|${id})(:|,)`, 'm'), id);
    assert.ok([...COMPONENTS.cartelli, ...COMPONENTS.trazione, ...COMPONENTS.impianti].every(c => c.group));
});
test('gli esempi delle ISD, allegato 4', () => {
    const check = (lamps, above, below, plan) => assert.deepEqual(planCodes({ lamps, above, below }), plan.split(' ').sort(), plan);
    const [, , six, eleven, fifteen] = EXAMPLES;
    check(six.lamps, six.above, six.below, 'R G V G/V R/G R/V');
    check(eleven.lamps, eleven.above, eleven.below, 'R G/G G Gx V G/V Gx/Vx Gx./Vx. R/G R/Gx R/V');
    check(fifteen.lamps, fifteen.above, fifteen.below, 'R G/G G Gx V G/V Gx/Vx Gx./Vx. R/G/G R/G R/Gx R/V R/G/V R/Gx/Vx R/Gx./Vx.');
    check(['g-v'], ['x'], [], 'G Gx V');
    check(['g-v', 'v-sp'], ['line'], [], 'G V G/V');
    check(['g-v', 'v-sp'], ['line', 'z'], [], 'G V G/V Gx/Vx');
    check(['g-r-v', 'g-v-sp'], ['dot', 'lambda', 'line', 'z'], [], 'R G/G G V G/V Gx/Vx');
    check(['r-g-v', 'g-v-sp'], [], ['lambda', 'x', 'v'], 'R G V R/G R/Gx R/V');
    check(['r-g-v', 'g-v-sp', 'v-g-sp'], ['x', 'z'], ['dot', 'lambda', 'x', 'v', 'z', 'arrow'], 'R G Gx V Gx/Vx R/G/G R/G R/Gx R/V R/Gx/Vx R/Gx./Vx.');
});
test('la manovra elettrica sul deviatoio ha un tag', () => {
    const o = { type: 'simple', side: 'left', speed: '', electric: '', local: '', ref: '', parts: ['drive-notrail', 'control'] };
    const { tags, proposed, notes } = buildSwitchTags(o);
    assert.equal(Object.fromEntries(tags)['railway:switch:electric'], 'yes');
    assert.deepEqual(proposed, [['railway:switch:position_detection', 'yes'], ['railway:switch:trailable', 'no']]);
    assert.equal(notes.length, 0);
    assert.equal(Object.fromEntries(buildSwitchTags({ ...o, electric: 'no' }).tags)['railway:switch:electric'], 'no');
});
test('manovra elettrica, fermadeviatoio e segnale si escludono, leva e controlli si aggiungono', () => {
    const choose = (...ids) => ids.reduce((parts, id) => pickPart(parts, id, true, SWITCH_PARTS.find(p => p.id === id).one), []);
    assert.deepEqual(choose('drive-trail', 'lever', 'drive-half', 'drive-notrail'), ['lever', 'drive-notrail']);
    assert.deepEqual(choose('lock-key', 'lock-electric', 'control', 'control-trail', 'dcf', 'lock-external'), ['control', 'control-trail', 'dcf', 'lock-external']);
    assert.deepEqual(choose('disc-info', 'sid', 'drive-trail', 'trail'), ['drive-trail', 'trail']);
    // La voce «nessuna» toglie solo le figure del suo gruppo; le altre si tolgono una alla volta.
    assert.deepEqual(pickPart(['lever', 'drive-trail', 'lock-key'], '', true, 'drive'), ['lever', 'lock-key']);
    assert.deepEqual(pickPart(['lever', 'drive-trail'], 'lever', false), ['drive-trail']);
    // Il DCF è di uno dei due tipi, e ha sempre il suo indicatore luminoso.
    assert.deepEqual(choose('dcf', 'dcf-rpa'), ['dcf-rpa']);
    const o = { type: 'simple', side: 'left', speed: '', electric: '', local: '', ref: '', parts: ['drive-notrail', 'dcf'] };
    assert.equal(buildSwitchTags(o).notes.length, 1);
    assert.match(buildSwitchTags({ ...o, parts: [...o.parts, 'sid'] }).notes.join(), /^Su un nodo a parte.*railway:signal:switch:form=light/);
    for (const one of Object.keys(SWITCH_NONE)) assert.equal(new Set(SWITCH_PARTS.filter(p => p.one === one).map(p => p.group)).size, 1);
    assert.ok(SWITCH_PARTS.every(p => !p.one || SWITCH_NONE[p.one]));
});
test('le schede per riconoscere gli apparecchi sono complete', () => {
    const fs = require('node:fs'), items = RECOGNIZE.flatMap(g => g.items), ids = items.map(i => i.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const i of items) {
        assert.ok(i.title && i.look && i.means && i.example && i.confuse && (i.photos || i.art) && (i.tags || i.proposed || i.variants), i.id);
        for (const tag of [...i.tags || [], ...i.proposed || []]) assert.match(tag, /^[a-z:_]+=\S.*$/);
    }
    for (const [, , id] of DOUBTS) assert.ok(ids.includes(id), id);
    // Ogni foto usata esiste e ha autore e licenza; nessun file resta senza una scheda.
    const entries = CATALOG.flatMap(g => Object.values(g.items));
    const used = new Set([...items.flatMap(i => i.photos || []), ...entries.flatMap(([, , more = {}]) => more.photo ? [more.photo] : [])].map(([id]) => id));
    assert.deepEqual([...used].sort(), Object.keys(PHOTOS).sort());
    assert.deepEqual(fs.readdirSync(`${__dirname}/img`).sort(), [...used].map(id => `${id}.webp`).sort());
    for (const [file, author, licence] of Object.values(PHOTOS)) assert.ok(/\.jpe?g$/i.test(file) && author && /^(by(-sa)?\/\d\.\d(\/jp)?|(zero|mark)\/1\.0)$/.test(licence), file);
});
test('le boe: quante sono, se una ha il cavo, per quale verso', () => {
    const balise = COMPONENTS.impianti.find(c => c.id === 'balise');
    const made = (baliseKind, baliseWay = '', baliseRef = '') => buildComponentTags(balise, { baliseKind, baliseWay, baliseRef });
    assert.deepEqual(made('switchable;fixed', 'backward', 'PA').proposed, [['railway', 'balise_group'], ['balise_count', '2'], ['railway:balise:switchable', 'yes'], ['railway:balise:direction', 'backward'], ['ref', 'PA']]);
    assert.deepEqual(made('fixed').proposed, [['railway', 'balise_group'], ['balise_count', '1'], ['railway:balise:switchable', 'no']]);
    assert.deepEqual(made('fixed;fixed').tags, []);
});
test('i tag delle schede sono quelli del generatore', () => {
    const switchBase = { type: 'simple', side: 'left', speed: '', electric: '', local: '', ref: '' };
    for (const { id, title, open, tags = [], proposed = [] } of RECOGNIZE.flatMap(g => g.items).flatMap(i => [i, ...i.variants || []])) {
        if (!open) continue;
        const component = open.id && COMPONENTS[open.tab].find(c => c.id === open.id);
        const made = open.part ? buildSwitchTags({ ...switchBase, parts: [open.part] })
            : buildComponentTags(component, { ...Object.fromEntries(component.fields.map(f => [f, ''])), ...open.set });
        // I tag del nodo a parte sono scritti nelle note. Il valore delle barriere e i campi dipendono da quello che si vede.
        const all = [...made.tags, ...made.proposed].map(t => t.join('=')).join('\n') + made.notes.join('\n');
        for (const tag of [...tags, ...proposed]) {
            if (/^(crossing:barrier|railway:position:exact|emergency:phone|railway:scmt|railway:balise:direction)=/.test(tag)) assert.ok(component.fields.length, id);
            else assert.ok(all.includes(tag), `${id || title}: ${tag}`);
        }
        assert.ok(proposed.every(tag => !made.tags.some(t => t.join('=') === tag)), id);
    }
});
test('il catalogo spiega ogni elemento delle altre schede, con un esempio', () => {
    const listed = kind => CATALOG.filter(g => g.kind === kind).flatMap(g => Object.entries(g.items).flatMap(([id, [, , more = {}]]) => [id, ...(more.also || []).filter(x => x !== id)])).sort();
    const ids = list => list.map(x => x.id).filter(Boolean).sort();
    assert.deepEqual(listed('aspect'), ASPECTS.map(a => a.code).sort());
    assert.deepEqual(listed('symbol'), [...ids(SYMBOLS), 'lamps'].sort());
    assert.deepEqual(listed('extra'), ids(EXTRAS));
    assert.deepEqual(listed('speed'), [...ids(SPEEDS), ...PLATES].sort());
    assert.deepEqual(listed('type'), ids(SWITCHES));
    assert.deepEqual(listed('part'), ids(SWITCH_PARTS));
    for (const [tab, list] of Object.entries(COMPONENTS)) {
        assert.deepEqual(Object.keys(CATALOG.find(g => g.kind === 'component' && g.tab === tab).items).sort(), ids(list), tab);
    }
    const cards = RECOGNIZE.flatMap(g => g.items).map(i => i.id);
    for (const [id, [what, example, more = {}]] of CATALOG.flatMap(g => Object.entries(g.items))) {
        assert.match(what, /[.)]$/, id);
        assert.match(example, /[.)]$/, id);
        assert.ok(!more.card || cards.includes(more.card), id);
    }
});
test('ogni aspetto del catalogo si apre in un segnale che lo può mostrare', () => {
    for (const { code } of ASPECTS) {
        const { aspects, warnings } = generateStates(signalFor(code));
        assert.ok(aspects.some(a => a.code === code), code);
        assert.deepEqual(warnings, [], code);
    }
});
test('la ricerca ignora maiuscole, accenti, plurali e parole piccole', () => {
    const finds = (query, text) => matches(plainText(text), searchWords(query));
    assert.ok(finds('Frecce gialle', 'Quadrato blu con una freccia gialla'));
    assert.ok(finds('velocita', 'VELOCITÀ MAX'));
    assert.ok(finds('luce blu del deviatoio', 'Luci blu, numero dei deviatoi'));
    assert.ok(finds('P', 'P nera su tabella bianca') && !finds('P', 'Portale'));
    assert.ok(finds('railway:signal:stop', 'railway:signal:stop=IT:HALT'));
    assert.ok(!finds('freccia rossa', 'freccia gialla'));
    assert.deepEqual(searchWords('  '), []);
});

// ---- Il segnale sul terreno ----

const { compose, litChoices, MATRIX } = require('./segnale.js');
const drawing = require('node:fs').readFileSync(`${__dirname}/segnale.svg`, 'utf8');
const field = (code, more = {}) => {
    const aspect = ASPECTS.find(a => a.code === code);
    return { aspect: { ...aspect, at: aspect.lights.map((_, i) => i) }, count: 3, side: 'left', category: 'combined', role: 'entry', extras: [], speed: '', numbers: [], ...more };
};
test('ogni pezzo e ogni luce del segnale sta in segnale.svg', () => {
    const extras = EXTRAS.map(e => e.id), piece = id => {
        const from = drawing.indexOf(`data-part="${id}"`);
        assert.ok(from > 0, id);
        return drawing.slice(from);
    };
    for (const { code, lights } of ASPECTS) for (const side of ['left', 'right']) for (const place of [{}, { tunnel: true }, { gantry: true }, { category: 'distant' }, { category: 'main_repeated' }])
        for (const speed of SPEEDS) for (const position of ['', 'EST', 'INT2']) {
            const o = field(code, { side, ...place, speed: speed.id, position, extras, count: Math.max(lights.length, 1), ref: '12', km: '1.234', caption: '2 PL;PVB', numbers: ['1'] });
            const { parts, view } = compose(o);
            assert.ok(view.every(Number.isFinite) && Object.values(parts).every(p => Number.isFinite(p.x) && Number.isFinite(p.y)));
            for (const [id, p] of Object.entries(parts)) {
                const art = piece(id);
                for (const x of [...(p.states || []).map(s => `data-state="${s.id}"`), ...Object.keys(p.text || {}).map(k => `data-text="${k}"`), ...(p.inner || []).map(k => `data-part="${k}"`)]) assert.ok(art.includes(x), `${id} ${x}`);
            }
        }
    assert.equal(new Set(drawing.match(/ id="[^"]+"/g)).size, drawing.match(/ id="[^"]+"/g).length);
});
test('le lettere si accendono nella stessa matrice, una alla volta', () => {
    const extras = Object.keys(MATRIX), one = lit => compose(field('R', { extras, lit })).parts.matrix.states;
    assert.deepEqual(litChoices(field('R', { extras })).matrix.map(([id]) => id), [...extras, '']);
    for (const id of extras) assert.deepEqual(one({ matrix: id }).map(s => s.id), [MATRIX[id]]);
    assert.equal(one({ matrix: 'ax' })[0].blink, true);
    assert.deepEqual(one({ matrix: '' }), []);
    assert.equal(compose(field('R', { extras: ['p'] })).parts.matrix, undefined);
});
test('rappel, avvio e indicatore si accendono solo con gli aspetti giusti', () => {
    const o = { extras: ['ava', 'avv', 'i'], speed: 'rap2', numbers: ['1', '2'] };
    assert.deepEqual(Object.keys(litChoices(field('R', o))), ['lamps']);
    assert.deepEqual(Object.keys(litChoices(field('R-G', o))), ['panel', 'direction']);
    assert.deepEqual(Object.keys(litChoices(field('G', o))), ['direction']);
    assert.deepEqual(Object.keys(litChoices(field('G', { ...o, category: 'distant' }))), []);
    const { parts } = compose(field('R', { ...o, lit: { lamps: 'blue-blink' } }));
    assert.deepEqual([parts['lamps-white'].states.length, parts['lamps-blue'].states], [0, [{ id: 'lit', blink: true }]]);
});
test('le luci alternate lampeggiano una dopo l\'altra', () => {
    const second = code => Object.values(compose(field(code)).parts).flatMap(p => p.states || []).filter(s => s.blink).map(s => s.second);
    assert.deepEqual(second('R-(Y)-(G)'), [false, true]);
    assert.deepEqual(second('R-(Y-G)'), [false, false]);
});
test('le tabelle restano sopra la base del palo', () => {
    const { parts } = compose(field('R', { extras: EXTRAS.map(e => e.id), position: 'EST1', category: 'main_repeated', ref: '12', caption: '2 PL;A;B;C' }));
    assert.ok(parts.position.y + 27 * parts.position.scale <= -10 && parts.position.scale > 0.2, JSON.stringify(parts.position));
});
test('la cima del palo resta nel disegno', () => {
    for (const [lamps, top] of [[1, -296], [2, -324], [3, -327]]) assert.ok(compose(field('R', { count: lamps })).view[1] < top, String(lamps));
});
