// node --test test.js
const test = require('node:test'), assert = require('node:assert');
const { EXAMPLES, ASPECTS, SYMBOLS } = require('./data.js');
const { generateStates, suggestCategory, checkCategory, buildTags } = require('./logic.js');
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
