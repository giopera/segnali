// Fonte delle figure: https://www.segnalifs.it/sfi/it/ac/N_schematici.htm (ISD, allegato 4)
// Fonte dei tag: https://wiki.openstreetmap.org/wiki/OpenRailwayMap/Signals_in_Italy
// Attenzione: nei piani schematici G è il giallo e V il verde; in OSM Y è il giallo e G il verde.
// Qui i colori sono sempre quelli di OSM: R, Y, G.

// Le figure delle luci. Il primo colore è quello normale; OFF vuol dire luce spenta.
const LAMPS = [
    { id: 'r', colors: ['R'], text: 'Permanentemente rossa' },
    { id: 'g', colors: ['Y'], text: 'Permanentemente gialla' },
    { id: 'v', colors: ['G'], text: 'Permanentemente verde' },
    { id: 'r-g', colors: ['R', 'Y'], text: 'Normalmente rossa, può essere gialla' },
    { id: 'r-v', colors: ['R', 'G'], text: 'Normalmente rossa, può essere verde' },
    { id: 'r-g-v', colors: ['R', 'Y', 'G'], text: 'Normalmente rossa, può essere gialla o verde' },
    { id: 'g-r', colors: ['Y', 'R'], text: 'Normalmente gialla, può essere rossa' },
    { id: 'g-v', colors: ['Y', 'G'], text: 'Normalmente gialla, può essere verde' },
    { id: 'g-r-v', colors: ['Y', 'R', 'G'], text: 'Normalmente gialla, può essere rossa o verde' },
    { id: 'v-r', colors: ['G', 'R'], text: 'Normalmente verde, può essere rossa' },
    { id: 'v-g', colors: ['G', 'Y'], text: 'Normalmente verde, può essere gialla' },
    { id: 'v-r-g', colors: ['G', 'R', 'Y'], text: 'Normalmente verde, può essere rossa o gialla' },
    { id: 'sp-g', colors: ['OFF', 'Y'], text: 'Normalmente spenta, può essere gialla' },
    { id: 'sp-v', colors: ['OFF', 'G'], text: 'Normalmente spenta, può essere verde' },
    { id: 'sp-g-v', colors: ['OFF', 'Y', 'G'], text: 'Normalmente spenta, può essere gialla o verde' },
    { id: 'g-sp', colors: ['Y', 'OFF'], text: 'Normalmente gialla, può essere spenta' },
    { id: 'v-sp', colors: ['G', 'OFF'], text: 'Normalmente verde, può essere spenta' },
    { id: 'g-v-sp', colors: ['Y', 'G', 'OFF'], text: 'Normalmente gialla, può essere verde o spenta' },
    { id: 'v-g-sp', colors: ['G', 'Y', 'OFF'], text: 'Normalmente verde, può essere gialla o spenta' }
];

// I 15 aspetti dei segnali luminosi, nell'ordine in cui vengono scritti nel tag.
// plan è la sigla dei piani schematici, lights i colori dall'alto in basso.
const ASPECTS = [
    { code: 'R', plan: 'R', lights: ['R'], text: 'Via impedita' },
    { code: 'R-Y', plan: 'R/G', lights: ['R', 'Y'], text: 'Via libera a velocità ridotta, avviso di via impedita' },
    { code: 'R-(Y)', plan: 'R/Gx', lights: ['R', 'Y'], text: 'Via libera a velocità ridotta, avviso di via libera a distanza ridotta' },
    { code: 'R-Y-Y', plan: 'R/G/G', lights: ['R', 'Y', 'Y'], text: 'Via libera a 30 km/h, avviso di via impedita a distanza molto ridotta o binario tronco o ingombro' },
    { code: 'R-Y-G', plan: 'R/G/V', lights: ['R', 'Y', 'G'], text: 'Via libera a velocità ridotta, avviso di via libera a 30 km/h' },
    { code: 'R-(Y-G)', plan: 'R/Gx/Vx', lights: ['R', 'Y', 'G'], text: 'Via libera a velocità ridotta, avviso di via libera a 60 km/h' },
    { code: 'R-(Y)-(G)', plan: 'R/Gx./Vx.', lights: ['R', 'Y', 'G'], text: 'Via libera a velocità ridotta, avviso di via libera a 100 km/h' },
    { code: 'R-G', plan: 'R/V', lights: ['R', 'G'], text: 'Via libera a velocità ridotta' },
    { code: 'Y', plan: 'G', lights: ['Y'], text: 'Avviso di via impedita' },
    { code: '(Y)', plan: 'Gx', lights: ['Y'], text: 'Avviso di via libera a distanza ridotta' },
    { code: 'Y-Y', plan: 'G/G', lights: ['Y', 'Y'], text: 'Avviso di via impedita a distanza molto ridotta o binario tronco o ingombro' },
    { code: 'Y-G', plan: 'G/V', lights: ['Y', 'G'], text: 'Avviso di via libera a 30 km/h' },
    { code: '(Y-G)', plan: 'Gx/Vx', lights: ['Y', 'G'], text: 'Avviso di via libera a 60 km/h' },
    { code: '(Y)-(G)', plan: 'Gx./Vx.', lights: ['Y', 'G'], text: 'Avviso di via libera a 100 km/h' },
    { code: 'G', plan: 'V', lights: ['G'], text: 'Via libera' }
];

// I simboli complementari: l'aspetto che dichiarano sopra o sotto il segnale.
const SYMBOLS = [
    { id: 'lambda', name: 'V rovesciata', above: 'Y', below: 'R-Y' },
    { id: 'x', name: 'Croce', above: '(Y)', below: 'R-(Y)' },
    { id: 'v', name: 'V', above: null, below: 'R-G' },
    { id: 'line', name: 'Linea', above: 'Y-G', below: 'R-Y-G' },
    { id: 'z', name: 'Z', above: '(Y-G)', below: 'R-(Y-G)' },
    { id: 'arrow', name: 'Doppia freccia', above: '(Y)-(G)', below: 'R-(Y)-(G)' },
    { id: 'dot', name: 'Pallino', above: 'Y-Y', below: 'R-Y-Y' }
];

const CATEGORIES = {
    main: '1ª categoria',
    combined: '1ª categoria con avviso accoppiato',
    distant: 'Avviso',
    main_repeated: 'Ripetitore (RIP.)'
};

// Segnali integrativi. value va in railway:signal:<categoria>:substitute_signal.
const EXTRAS = [
    { id: 'ava', text: 'Avanzamento', value: 'IT:AVA' },
    { id: 'avv', text: 'Avvio', value: 'IT:AVV' },
    { id: 'arrow', text: 'Freccia indicatrice' },
    { id: 'p', text: 'Tabella P', value: 'IT:P' },
    { id: 'plum', letter: 'P', text: 'P luminosa', value: 'IT:PLum' },
    { id: 'i', letter: 'I', text: 'Indicatore di direzione' },
    { id: 't', letter: 'T', text: 'Chiamata telefonica', value: 'IT:T' },
    { id: 'c', letter: 'C', text: "Mezzi d'opera", value: 'IT:C' },
    { id: 'a', letter: 'A', text: 'Via libera di blocco', value: 'IT:A' },
    { id: 'd', letter: 'D', text: 'Posto impresenziato', value: 'IT:D' },
    { id: 'la', letter: 'L', text: 'Lambda lampeggiante', value: 'IT:(La)' },
    { id: 'laf', letter: 'Lf', text: 'Lambda fissa', value: 'IT:La' }
];

const SPEEDS = [
    { id: '', text: 'Nessuno' },
    { id: 'tri30', text: 'Triangolo 30 km/h', type: 'IT:TRI', form: 'sign', speed: '30' },
    { id: 'tri60', text: 'Triangolo 60 km/h', type: 'IT:TRI', form: 'sign', speed: '60' },
    { id: 'rap1', text: 'Rappel, una striscia', type: 'IT:RAP', form: 'light', speed: '30;60' },
    { id: 'rap2', text: 'Rappel, due strisce', type: 'IT:RAP', form: 'light', speed: '30;60;100' }
];

// I due esempi con gli aspetti dichiarati da segnalifs.it.
const EXAMPLES = [
    { text: '1 luce: R, G, Gx, V', lamps: ['r-g-v'], above: ['x'], below: [] },
    { text: '2 luci: R, V, R/G, R/Gx, R/V', lamps: ['r-v', 'sp-g-v'], above: [], below: ['lambda', 'x', 'v'] }
];

if (typeof module !== 'undefined') module.exports = { LAMPS, ASPECTS, SYMBOLS, CATEGORIES, EXTRAS, SPEEDS, EXAMPLES };
