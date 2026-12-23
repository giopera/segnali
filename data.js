// Fonte delle figure: ISD di RFI, allegato 4 (pagine 241-267), e https://www.segnalifs.it/sfi/it/ac/N_schematici.htm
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

// Segnali integrativi, nell'ordine in cui stanno sul palo.
// value va in railway:signal:<categoria>:substitute_signal; letter è la scritta della figura.
const EXTRAS = [
    { id: 'arrow', group: 'extras', text: 'Freccia per segnale a destra' },
    { id: 'ava', group: 'extras', text: 'Avanzamento', value: 'IT:AVA' },
    { id: 'avv', group: 'extras', text: 'Avvio', value: 'IT:AVV' },
    { id: 'avv2', group: 'extras', text: 'Avvio doppio, anche sul retro', value: 'IT:AVV' },
    { id: 'i', group: 'extras', letter: 'I', text: 'Indicatore di direzione' },
    { id: 'p', group: 'letters', letter: 'P', text: 'Tabella, permissivo', value: 'IT:P' },
    { id: 'plum', group: 'letters', letter: 'P', text: 'Permissività temporanea', value: 'IT:PLum' },
    { id: 'plumx', group: 'letters', letter: 'P', blink: true, text: 'P lampeggiante', value: 'IT:(PLum)' },
    { id: 't', group: 'letters', letter: 'T', text: 'Chiamata telefonica', value: 'IT:T' },
    { id: 'c', group: 'letters', letter: 'C', text: "Avanzamento mezzi d'opera", value: 'IT:C' },
    { id: 'a', group: 'letters', letter: 'A', text: 'Via libera di blocco, posto impresenziato', value: 'IT:A' },
    { id: 'ax', group: 'letters', letter: 'A', blink: true, text: 'A lampeggiante', value: 'IT:(A)' },
    { id: 'd', group: 'letters', letter: 'D', text: 'Protezione di posto impresenziato', value: 'IT:D' },
    { id: 'dx', group: 'letters', letter: 'D', blink: true, text: 'D lampeggiante', value: 'IT:(D)' },
    { id: 'la', group: 'letters', letter: 'Λ', plan: 'L', blink: true, text: 'Prosecuzione itinerario', value: 'IT:(La)' },
    { id: 'laf', group: 'letters', letter: 'Λ', plan: 'Lf', text: 'Manovra in modalità treno', value: 'IT:La' },
    { id: 'x', group: 'letters', letter: 'X', text: 'Lettera X', value: 'IT:X' }
];

const SPEEDS = [
    { id: '', text: 'Nessuno' },
    { id: 'tri30', text: 'Triangolo, 30 km/h', type: 'IT:TRI', form: 'sign', speed: '30' },
    { id: 'tri60', text: 'Triangolo, 60 km/h', type: 'IT:TRI', form: 'sign', speed: '60' },
    { id: 'rap1', text: 'Rappel, 30 o 60 km/h', type: 'IT:RAP', form: 'light', speed: '30;60' },
    { id: 'rap2', text: 'Rappel, 30, 60 o 100 km/h', type: 'IT:RAP', form: 'light', speed: '30;60;100' }
];

// Tabelle dei segnali plurimi: gialle sulla protezione, bianche sulla partenza (segnalifs.it, 2016_segnali.htm).
const PLATES = ['EST', 'INT', 'INT1', 'INT2', 'INT3', 'EST1', 'EST2'];
const PLATE_ROLES = { entry: 'Protezione, fondo giallo', exit: 'Partenza, fondo bianco' };

// Esempi delle ISD, allegato 4, con gli aspetti che dichiarano.
const EXAMPLES = [
    { text: '1 luce: R, G, Gx, V', lamps: ['r-g-v'], above: ['x'], below: [] },
    { text: '2 luci: R, V, R/G, R/Gx, R/V', lamps: ['r-v', 'sp-g-v'], above: [], below: ['lambda', 'x', 'v'] },
    { text: '2 luci, 6 aspetti', lamps: ['r-g-v', 'sp-g-v'], above: ['line'], below: ['lambda', 'v'] },
    { text: '2 luci, 11 aspetti', lamps: ['r-g-v', 'sp-g-v'], above: ['dot', 'lambda', 'x', 'line', 'z', 'arrow'], below: ['lambda', 'x', 'v'] },
    { text: '3 luci, 15 aspetti', lamps: ['r-g-v', 'sp-g-v', 'sp-g-v'], above: ['dot', 'lambda', 'x', 'line', 'z', 'arrow'], below: ['dot', 'lambda', 'x', 'v', 'line', 'z', 'arrow'] }
];

// ---- Guida: dai binari agli aspetti ----

// L'aspetto che annuncia una deviata del segnale successivo, per velocità.
const NOTICE = { 30: 'Y-G', 60: '(Y-G)', 100: '(Y)-(G)' };
// Che cosa trova il treno al segnale successivo, e che cosa mostra questo segnale: andando dritto o in deviata.
const GUIDE_ROWS = [
    { when: 'Il successivo è rosso', codes: ['Y', 'R-Y'] },
    { when: 'Il successivo è libero, dritto', codes: ['G', 'R-G'] },
    { when: 'Il successivo è libero in deviata a 30 km/h', codes: ['Y-G', 'R-Y-G'] },
    { when: 'Il successivo è libero in deviata a 60 km/h', codes: ['(Y-G)', 'R-(Y-G)'] },
    { when: 'Il successivo è libero in deviata a 100 km/h', codes: ['(Y)-(G)', 'R-(Y)-(G)'] },
    { when: 'Il successivo è libero, ma quello dopo ancora è vicino e rosso, o in deviata', codes: ['(Y)', 'R-(Y)'] },
    { when: 'Il successivo è rosso e vicinissimo, oppure il binario è tronco, corto o in parte occupato', codes: ['Y-Y', 'R-Y-Y'] }
];
const GUIDE_KINDS = [
    { id: 'entry', text: 'Protezione: prima degli scambi di ingresso di una stazione', role: 'entry' },
    { id: 'exit', text: 'Partenza: alla fine dei binari di stazione', role: 'exit' },
    { id: 'block', text: 'Blocco: in piena linea, senza scambi', role: 'block' },
    { id: 'distant', text: 'Avviso: palo a strisce bianche e nere, non è mai rosso' }
];
// go: dove si può andare dopo questo segnale; next: dopo il successivo. 0 vuol dire dritto.
const GUIDE_EXAMPLES = [
    { text: 'Avviso prima di una stazione', kind: 'distant', go: ['0'], next: ['0', '60'], distance: 'normal' },
    { text: 'Protezione con precedenza a 60', kind: 'entry', go: ['0', '60'], next: ['0'], distance: 'normal' },
    { text: 'Partenza, segnale successivo lontano', kind: 'exit', go: ['0'], next: ['0'], distance: 'far' },
    { text: 'Blocco automatico in linea', kind: 'block', go: ['0'], next: ['0'], distance: 'normal' },
    { text: 'Stazione di testa', kind: 'entry', go: ['0', '30'], next: [], distance: 'normal', stub: 'both' }
];

// ---- Deviatoi ----

const SWITCHES = [
    { id: 'simple', text: 'Deviatoio semplice' },
    { id: 'single_slip', text: 'Inglese semplice', value: 'single_slip' },
    { id: 'double_slip', text: 'Inglese doppio', value: 'double_slip' },
    { id: 'crossover', text: 'Comunicazione semplice' }
];

// Figure che si aggiungono al deviatoio. electric scrive railway:switch:electric, tags gli altri tag documentati, proposed le proposte.
// trail dice se il deviatoio è tallonabile; node è il segnale da mettere su un nodo a parte; hand vale se non c'è una manovra elettrica.
// key: fermadeviatoio a chiave, con il numero delle chiavi accanto.
const LOCKABLE = [['railway:local_operated:lockable', 'yes']];
const RAILS = { '': 'sulla rotaia di sinistra', '-right': 'sulla rotaia di destra', '-both': 'uno per rotaia' };
const keyLocks = Object.keys(RAILS).flatMap(rail => ['', '-control'].flatMap(control => ['', '-notrail'].map(trail => ({
    id: `lock-key${rail}${control}${trail}`, key: true, tags: LOCKABLE, trail: trail ? 'no' : 'yes', proposed: [['railway:switch:lock', 'key']], group: 'Fermadeviatoi', one: 'lock',
    text: `A chiave, ${RAILS[rail]}, ${trail ? 'non tallonabile' : 'tallonabile'}${control ? ', con controllo elettrico' : ''}`
}))));
// Le figure con lo stesso one si escludono: se ne sceglie una sola, oppure nessuna.
const SWITCH_NONE = { drive: 'Nessuna manovra elettrica', lock: 'Nessun fermadeviatoio', dcf: 'Nessun DCF', signal: 'Nessun segnale' };
const SWITCH_PARTS = [
    { id: 'drive-trail', group: 'Manovra', one: 'drive', text: 'Manovra elettrica, tallonabile', electric: true, trail: 'yes' },
    { id: 'drive-half', group: 'Manovra', one: 'drive', text: 'Manovra elettrica, non tallonabile per i treni', electric: true, trail: 'shunting' },
    { id: 'drive-notrail', group: 'Manovra', one: 'drive', text: 'Manovra elettrica, non tallonabile', electric: true, trail: 'no' },
    { id: 'lever', group: 'Manovra', text: 'Leva per la manovra a mano', hand: true },
    ...keyLocks,
    { id: 'lock-electric-normal', group: 'Fermadeviatoi', one: 'lock', text: 'Fermadeviatoio elettrico, posizione normale, tallonabile', trail: 'yes', proposed: [['railway:switch:lock', 'electric']] },
    { id: 'lock-electric-normal-notrail', group: 'Fermadeviatoi', one: 'lock', text: 'Fermadeviatoio elettrico, posizione normale, intallonabile', trail: 'no', proposed: [['railway:switch:lock', 'electric']] },
    { id: 'lock-electric', group: 'Fermadeviatoi', one: 'lock', text: 'Fermadeviatoio elettrico, due posizioni, tallonabile', trail: 'yes', proposed: [['railway:switch:lock', 'electric']] },
    { id: 'lock-electric-notrail', group: 'Fermadeviatoi', one: 'lock', text: 'Fermadeviatoio elettrico, due posizioni, intallonabile', trail: 'no', proposed: [['railway:switch:lock', 'electric']] },
    { id: 'lock-external', group: 'Fermadeviatoi', one: 'lock', text: 'Fermadeviatoio esterno alla manovra elettrica', proposed: [['railway:switch:lock', 'external']] },
    { id: 'control', group: 'Controlli', text: 'Controllo punte aghi', proposed: [['railway:switch:position_detection', 'yes']] },
    { id: 'control-trail', group: 'Controlli', text: 'Controllo di tallonamento', proposed: [['railway:switch:trailing_detection', 'yes']] },
    { id: 'dcf', group: 'Dispositivo contatto funghi (DCF)', one: 'dcf', text: 'DCF con scatole di controllo aghi', proposed: [['railway:switch:position_detection', 'yes']] },
    { id: 'dcf-rpa', group: 'Dispositivo contatto funghi (DCF)', one: 'dcf', text: 'DCF con rilevatore di posizione aghi', proposed: [['railway:switch:position_detection', 'yes']] },
    { id: 'disc-info', group: 'Segnali da deviatoio', one: 'signal', text: 'Dischetto indicativo', node: ['switch', 'sign'] },
    { id: 'disc-stop', group: 'Segnali da deviatoio', one: 'signal', text: 'Dischetto imperativo', node: ['switch', 'sign'] },
    { id: 'trail', group: 'Segnali da deviatoio', one: 'signal', text: 'Indicatore, tallonabile', trail: 'yes', node: ['switch', 'sign'] },
    { id: 'notrail', group: 'Segnali da deviatoio', one: 'signal', text: 'Indicatore, intallonabile', trail: 'no', node: ['switch', 'sign'] },
    { id: 'indicator', group: 'Segnali da deviatoio', one: 'signal', text: 'Indicatore, inglese doppio', node: ['switch', 'sign'] },
    { id: 'sid', group: 'Segnali da deviatoio', one: 'signal', text: 'Indicatore luminoso (SID), intallonabile', trail: 'no', node: ['switch', 'light'] },
    { id: 'heavy', group: 'Armamento, riscaldamento e limiti', text: 'Armamento pesante', note: 'Proposta per l\'armamento pesante: railway:rail_weight sulla way, con il peso della rotaia in kg/m, se lo conosci.' },
    { id: 'heating', group: 'Armamento, riscaldamento e limiti', text: 'Riscaldamento', tags: [['railway:switch:heated', 'yes']] },
    { id: 'limit', group: 'Armamento, riscaldamento e limiti', text: 'Traversa limite', node: ['fouling_point', 'sign'] },
    { id: 'limit-neg', node: ['fouling_point', 'sign'], group: 'Armamento, riscaldamento e limiti', text: 'Traversa limite negativa', note: 'Il giunto isolante del circuito di binario va su un nodo a parte: railway=vacancy_detection con railway:vacancy_detection=insulated_rail_joint.' }
];

const signalTags = (key, value, form) => [[`railway:signal:${key}`, value], [`railway:signal:${key}:form`, form]];
const ARROWS = [['', 'Nessuna'], ['left', 'A sinistra'], ['right', 'A destra']];

// ---- Altri componenti: una figura, i suoi tag e i campi che la completano ----

// key è il tag scritto dal campo; clean dice come ripulire il testo (vedi logic.js).
const FIELDS = {
    ref: { label: 'Numero o sigla', key: 'ref' },
    km: { label: 'Progressiva chilometrica', key: 'railway:position:exact', clean: 'km', placeholder: '123+456' },
    avv: { label: 'Con segnale di avvio', check: true, tags: [['railway:signal:departure:substitute_signal', 'IT:AVV']] },
    routes: { label: "Numeri dell'indicatore di direzione", key: 'railway:signal:route:states', clean: 'list', placeholder: '1;2;3', tags: [['railway:signal:route', 'IT:ROUTE'], ['railway:signal:route:form', 'light']] },
    crossings: { label: 'Quanti passaggi a livello protegge', key: 'railway:signal:crossing:protected_crossings', clean: 'number' },
    lcRef: { label: 'Numero del passaggio a livello', key: 'railway:ref', placeholder: '1' },
    emergencyPhone: {
        label: 'Telefono di emergenza sul cartello', key: 'emergency:phone', clean: 'phone', type: 'tel', placeholder: '045 123 4567',
        note: v => v.split(';').some(n => /^\d{2,4}$/.test(n)) ? 'I numeri unici come il 112 non vanno in emergency:phone: scrivi solo il numero indicato per questo passaggio a livello.' : ''
    },
    paipl: { label: 'Con PAI-PL, che rileva gli ostacoli', check: true, tags: [['crossing:supervision', 'automatic']] },
    track: { label: 'Numero del binario', key: 'railway:track_ref' },
    usage: { label: 'Linea', key: 'usage', options: [['main', 'Principale'], ['branch', 'Secondaria']] },
    service: { label: 'Uso del binario', key: 'service', options: [['', 'Non indicato'], ['siding', 'Precedenza o incrocio'], ['yard', 'Scalo o deposito'], ['spur', 'Raccordo'], ['crossover', 'Comunicazione']] },
    box: { label: 'Tipo di apparato', key: 'railway:signal_box', options: [['yes', 'Non noto'], ['mechanical', 'Meccanico'], ['electric', 'Elettrico'], ['track_diagram', 'A itinerari, con quadro luminoso'], ['electronic', 'Elettronico']] },
    name: { label: 'Nome', key: 'name' },
    // Cartelli
    boardType: { label: 'Serie', key: 'railway:signal:distant:type', options: [['normal', 'Normali: fino a 7 tavole, ogni 50 m'], ['distance', 'Distanziometriche: fino a 4 tavole, ogni 100 m']] },
    stripes: { label: 'Numero di strisce', key: 'railway:signal:distant:distance', options: [1, 2, 3, 4, 5, 6, 7].map(n => [String(n), String(n)]) },
    boardHeight: { label: 'Formato', key: 'railway:signal:distant:height', options: [['normal', 'Normale'], ['dwarf', 'Basso'], ['painted', 'Dipinta sul palo']] },
    triangles: { label: 'Numero di triangoli', key: 'railway:signal:distant:distance', options: [['1', '1, a 100 m'], ['2', '2, a 200 m']] },
    speeds: { label: 'Velocità, dal rango A in poi', key: 'railway:signal:speed_limit:speed', clean: 'list', placeholder: '140;160;180' },
    speedArrow: { label: 'Freccia verso il binario', key: 'railway:signal:speed_limit:arrow', options: ARROWS },
    speedsNext: { label: 'Velocità, dal rango A in poi', key: 'railway:signal:speed_limit_distant:speed', clean: 'list', placeholder: '140;160;180' },
    speedArrowNext: { label: 'Freccia verso il binario', key: 'railway:signal:speed_limit_distant:arrow', options: ARROWS },
    speedStripes: { label: 'Strisce sotto il numero', key: 'railway:signal:speed_limit_distant:distance', options: [['1', '1'], ['2', '2']] },
    speedDepot: { label: 'Velocità massima', key: 'railway:signal:speed_limit:speed', clean: 'number', placeholder: '30' },
    haltStripes: { label: 'Strisce sotto il cartello', key: 'railway:signal:stop_distant:distance', options: [['1', '1, a distanza di frenatura'], ['2', '2, almeno 200 m prima']] },
    size: { label: 'Fermata, fondo rosso: metri', key: 'railway:signal:stop:size', clean: 'number', placeholder: '250', tags: signalTags('stop', 'IT:HALT:SIZE', 'sign') },
    sizeNext: { label: 'Avviso, fondo giallo: metri', key: 'railway:signal:stop_distant:size', clean: 'list', placeholder: '150;200', tags: signalTags('stop_distant', 'IT:HALT:SIZE', 'sign') },
    cars: { label: 'Fermata, riquadro rosso: carrozze', key: 'railway:signal:stop:cars', clean: 'number', placeholder: '8', tags: signalTags('stop', 'IT:HALT:CAR', 'sign') },
    carsNext: { label: 'Altri riquadri, in senso orario', key: 'railway:signal:stop_distant:cars', clean: 'list', placeholder: '10;12;15', tags: signalTags('stop_distant', 'IT:HALT:CAR', 'sign') },
    model: { label: 'Modello del treno', key: 'railway:signal:stop:model', clean: 'models', placeholder: 'ETR480;ETR500' },
    system: { label: 'Sistema', key: 'railway:signal:stop', options: [['IT:HALT:SCMT', 'SCMT'], ['IT:HALT:SCC', 'SSC']] },
    destinations: { label: 'Destinazioni, da sinistra a destra', key: 'railway:signal:route:states', clean: 'panel', placeholder: '|Milano|Verona' },
    exit: { label: 'Nome del luogo', key: 'railway:signal:emergency:caption' },
    exitNext: { label: 'Nome del luogo', key: 'railway:signal:emergency_distant:caption' },
    position: { label: 'Progressiva scritta sul cippo', key: 'railway:position', clean: 'km', placeholder: '110.5' },
    carsColors: { label: 'Colori degli altri riquadri', key: 'railway:signal:stop_distant:distance', clean: 'list', placeholder: 'yellow;white;crossed' },
    rescue: { label: 'Nome del luogo', key: 'railway:signal:stop:caption' },
    rescueNext: { label: 'Nome del luogo', key: 'railway:signal:emergency:caption' },
    rescueStripes: { label: 'Strisce sotto il cartello', key: 'railway:signal:emergency:distance', options: [['1', '1, a distanza di frenatura'], ['2', '2, almeno 200 m prima']] },
    // Marker ETCS e zone
    markerRole: { label: 'Funzione', key: 'railway:signal:train_protection:main:function', options: [['', 'Non indicata, targa bianca'], ['entry', 'Protezione, targa gialla'], ['exit', 'Partenza, targa bianca'], ['block', 'Blocco, targa bianca']] },
    markerText: { label: 'Altre scritte sulla targa', key: 'railway:signal:train_protection:main:caption', placeholder: 'INT. N° 2' },
    etcsZone: { label: 'Cartello', key: 'railway:signal:train_protection:system_change', options: [['IT:Start_ETCS', 'Inizio'], ['IT:Distant_Start_ETCS', 'Avviso di inizio, tratteggiato'], ['IT:End_ETCS', 'Fine, barrato'], ['IT:Distant_End_ETCS', 'Avviso di fine, tratteggiato e barrato']] },
    // Senza key: cambiano solo il disegno.
    zone: { label: 'Cartello', options: [['Start', 'Inizio'], ['Distant_Start', 'Avviso di inizio, tratteggiato'], ['End', 'Fine, barrato'], ['Distant_End', 'Avviso di fine, tratteggiato e barrato']] },
    zoneStart: { label: 'Cartello', options: [['Start', 'Inizio'], ['Distant_Start', 'Avviso, tratteggiato']] },
    voltage: { label: 'Tensione scritta sul cartello', options: [['', 'Nessuna'], ['3', '3 kV'], ['25', '25 kV']] },
    powerArrow: { label: 'Freccia', options: ARROWS },
    portal: { label: 'Numero del portale', options: [['I', 'I, il primo entrando'], ['II', 'II, il secondo entrando'], ['III', 'III, il primo uscendo'], ['IV', 'IV, il secondo uscendo']] },
    linePortal: { label: 'Numero del portale', options: [['I', 'I'], ['II', 'II']] },
    keyboxName: { label: 'Sigla', placeholder: 'D10' },
    keys: { label: 'Numeri delle chiavi', placeholder: '10' },
    lock: { label: 'Serratura', options: [['', 'Nessuna'], ['key', 'A chiave'], ['control', 'A chiave, con rilevazione del tallonamento']] },
    barLock: { label: 'Serratura', options: [['', 'Nessuna'], ['key', 'A chiave']] },
    lever: { label: 'La serratura blocca la leva', options: [['normal', 'In posizione normale'], ['reverse', 'In posizione rovescia']] },
    pedal: { label: 'Tipo di pedale', options: [['one', 'Semplice, su una rotaia'], ['two', 'Doppio, sul binario'], ['left', 'A braccetti, per movimento a sinistra'], ['right', 'A braccetti, per movimento a destra'], ['pair', 'A braccetti doppio, per movimento a destra'], ['both', 'Bidirezionale non meccanico']] },
    circuit: { label: 'Numero del circuito di binario', placeholder: '13' },
    baliseKind: { label: 'Boe', options: [['fixed;fixed', 'Due fisse, senza cavo'], ['switchable;fixed', 'Una commutata, con il cavo, e una fissa'], ['switchable;switchable', 'Due commutate, con il cavo'], ['fixed', 'Una sola, fissa'], ['switchable', 'Una sola, commutata']] },
    baliseWay: { label: 'Valgono per i treni che vanno', key: 'railway:balise:direction', options: [['', 'Non si sa'], ['forward', 'Nel verso della way'], ['backward', 'Nel verso opposto alla way'], ['both', 'In tutti e due i versi']] },
    baliseRef: { label: 'Nome del punto informativo', key: 'ref', placeholder: 'PA' },
    slowStripes: { label: 'Numero di bande nere', options: [['3', '3'], ['2', '2'], ['1', '1']] },
    plNumber: { label: 'Numero scritto sul cartello', clean: 'number', placeholder: '1' },
    openLight: { label: 'Luce nel disegno', options: [['on', 'Accesa'], ['off', 'Spenta']] },
    outForm: { label: 'Forma', options: [['cross', 'Croce bianca sulla vela'], ['lit', 'X a punti luminosi']] },
    receiving: { label: 'Scritta', placeholder: 'I-II' },
    parity: { label: 'Lettera', options: [['P', 'P, binario pari'], ['D', 'D, binario dispari']] },
    trainLetter: { label: 'Lettera', options: [['C', 'C'], ['L', 'L'], ['V', 'V']] },
    ferryLetter: { label: 'Lettera', options: [['E', 'E, entrare'], ['R', 'R, rallentare'], ['F', 'F, fermare'], ['U', 'U, uscire']] },
    country: { label: "Sigla nell'ovale", placeholder: 'I' },
    bridgeDistance: { label: 'Distanza, in metri', clean: 'number', placeholder: '1000' },
    lowAspect: { label: 'Aspetto nel disegno', options: [['stop', 'Fermata'], ['go', 'Passaggio consentito']] },
    highAspect: { label: 'Aspetto nel disegno', options: [['stop', 'Via impedita'], ['next', 'Via libera, il prossimo è impedito'], ['clear', 'Via libera, anche il prossimo è libero'], ['occupied', 'Via libera su binario ingombro, lampeggiante']] },
    humpAspect: { label: 'Aspetto nel disegno', options: [['stop', 'Fermata'], ['slow', 'Via libera a velocità ridotta'], ['go', 'Via libera a velocità normale']] },
    crossingAspect: { label: 'Aspetto nel disegno', options: [['stop', 'Tre luci rosse: PL non protetto'], ['go', 'Due luci verdi: PL protetto']] },
    crossingDistantAspect: { label: 'Aspetto nel disegno', options: [['stop', 'Tre luci gialle: PL non protetto'], ['go', 'Due luci verdi: PL protetto']] }
};

// signal: chiede verso e posizione. where: su quale oggetto OSM vanno i tag. none: perché non c'è niente da mappare.
// tags: i tag documentati sul wiki. proposed: quelli che non lo sono, mostrati a parte come proposta.
// tags può essere una funzione dei valori ripuliti; notes dà gli avvisi che dipendono dai valori.
const LEVEL_CROSSING = [['railway', 'level_crossing'], ['crossing:barrier', 'yes']];
const boardNotes = v => v.boardType === 'distance' && v.stripes > 4 ? ['Le tavole distanziometriche sono 4: controlla il numero di strisce.'] : [];
const needsNumber = (a, b) => v => v[a] || v[b] ? [] : ['Scrivi almeno un numero: senza, il cartello non ha tag.'];
const ranks = (key, field) => v => signalTags(key, `IT:${Math.min(3, (v[field] || '').split(';').length)}R`, 'sign');
const ranksNote = field => v => (v[field] || '').split(';').length > 3 ? ['I ranghi documentati sono al massimo 3.'] : [];
// I tag generali: la categoria è uguale in tutti i Paesi e yes vuol dire che non c'è un codice nazionale.
const generic = (key, form = 'sign') => [[`railway:signal:${key}`, 'yes'], [`railway:signal:${key}:form`, form]];
const optional = (key, value) => value ? [[key, value]] : [];
// Dove inizia una zona non codificata finisce la protezione. L'avviso sta in una categoria a parte.
const codedZone = (field, reverse) => {
    const type = v => v[field].endsWith('End') !== reverse ? 'end' : 'start', distant = v => v[field].startsWith('Distant');
    return {
        tags: v => generic(distant(v) ? 'train_protection_distant' : 'train_protection').concat(distant(v) ? [] : [['railway:signal:train_protection:type', type(v)]]),
        proposed: v => distant(v) ? [['railway:signal:train_protection_distant:type', type(v)]] : []
    };
};
// I portali numerati delimitano a coppie il tratto in cui due zone elettriche si sovrappongono.
const isolatedOverlap = field => ({
    tags: v => [...generic('electricity'), ['railway:signal:electricity:caption', v[field]]],
    proposed: v => [['railway:signal:electricity:type', ['I', 'III'].includes(v[field]) ? 'begin_of_isolated_overlap' : 'end_of_isolated_overlap']],
    notes: () => ['Che i portali segnino inizio e fine della sovrapposizione è una nostra lettura. Il punto di sezionamento sul binario ha un tag suo: railway:electricity=joint.']
});
const etcsMarker = (key, value) => [['railway:signal:train_protection', 'ETCS:marker'], ...signalTags(`train_protection:${key}`, value, 'sign')];
const etcsPower = type => [...signalTags('electricity', `ETCS:${type}`, 'sign'), ['railway:signal:electricity:type', type]];
// I cartelli sono divisi in gruppi, mostrati uno sotto l'altro nella loro scheda.
const group = (name, items) => items.map(item => ({ group: name, ...item }));
const COMPONENTS = {
    manovra: [
        { id: 'low-light', signal: true, text: 'Segnale basso luminoso', info: 'Due luci orizzontali: fermata. Due luci verticali: passaggio consentito alla manovra. A destra del binario ha una freccia.', tags: signalTags('shunting', 'IT:MAR', 'light'), fields: ['lowAspect', 'ref', 'km'] },
        { id: 'low-turn', signal: true, text: 'Segnale basso girevole', info: 'Fanale meccanico che ruota. Faccia a strisce diagonali e luce viola: fermata. Faccia bianca e luce bianca: passaggio consentito.', tags: signalTags('shunting', 'IT:MAR', 'semaphore'), fields: ['lowAspect', 'ref', 'km'] },
        { id: 'low-virtual', text: 'Segnale basso virtuale', none: 'Esiste solo nella logica dell\'apparato: sul terreno non c\'è nulla da mappare.' },
        { id: 'high', signal: true, text: 'Segnale alto di manovra', info: 'Schermo esagonale delle grandi stazioni, da solo o sotto un segnale tondo. Striscia orizzontale: via impedita. Una striscia verticale: via libera, ma il segnale successivo è impedito. Due: è libero anche il successivo.', tags: signalTags('shunting', 'IT:MAN', 'light'), fields: ['highAspect', 'ref', 'km'] },
        { id: 'stake', signal: true, text: 'Picchetto limite di manovra', info: 'Limite della stazione entro cui si possono svolgere le manovre.', tags: signalTags('shunting', 'IT:PLIM', 'sign'), fields: ['km'] },
        { id: 'start-high', signal: true, text: 'Indicatore alto di partenza', info: 'Due luci bianche verticali, accese quando il segnale di partenza è a via libera.', tags: signalTags('departure', 'IT:PAR', 'light'), fields: ['ref', 'km', 'routes', 'avv'] },
        { id: 'start-low', signal: true, text: 'Indicatore basso di partenza', info: 'Come quello alto, ma a terra. Il wiki italiano non distingue i due con un tag.', tags: signalTags('departure', 'IT:PAR', 'light'), fields: ['ref', 'km', 'routes', 'avv'] },
        { id: 'hump', text: 'Segnale per sella di lancio', info: 'Schermo ottagonale. Striscia orizzontale: fermata. Obliqua: velocità ridotta. Verticale: velocità normale.', fields: ['humpAspect'], signal: true, tags: v => [...generic('humping', 'light')], proposed: [['railway:signal:humping:states', 'stop;push_slow;push']], notes: () => ['La sella si indica con railway=hump_yard, su un nodo del binario nel punto più alto.'] },
        { id: 'pl', signal: true, text: 'Protezione propria PL', info: 'L\'albero di Natale: protegge passaggi a livello automatici sulle linee a semplice binario.', tags: signalTags('crossing', 'IT:CT', 'light'), fields: ['crossingAspect', 'ref', 'km', 'crossings'] },
        { id: 'pl-distant', signal: true, text: 'Avviso di protezione propria PL', info: 'Sta a distanza di frenatura dal segnale di protezione. Sul piano ha la stessa figura.', tags: signalTags('crossing_distant', 'IT:D_CT', 'light'), fields: ['crossingDistantAspect', 'ref', 'km', 'crossings'] }
    ],
    impianti: [
        ...group('Binari', [
            { id: 'track', where: 'Sulla way del binario', text: 'Binario in genere', tags: [['railway', 'rail']], fields: ['service', 'track'] },
            { id: 'track-main', where: 'Sulla way del binario', text: 'Binario di corsa', tags: [['railway', 'rail']], fields: ['usage', 'track'] },
            { id: 'stop', where: 'Sul nodo finale del binario', text: 'Binario tronco', info: 'Il tag descrive il paraurti in fondo al binario.', tags: [['railway', 'buffer_stop']], fields: [] },
            { id: 'one-way', where: 'Sulla way del binario, disegnata nel verso della freccia', text: 'Marcia in un solo senso', info: 'La freccia del piano indica il verso della marcia.', tags: [['railway', 'rail'], ['railway:preferred_direction', 'forward']], fields: ['usage', 'track'] },
            { id: 'two-way', where: 'Sulla way del binario', text: 'Marcia nei due sensi', info: 'Questi tag valgono per la linea a semplice binario. Su un binario di una linea a più binari usa railway:bidirectional=regular.', tags: [['railway', 'rail'], ['railway:preferred_direction', 'both']], fields: ['usage', 'track'] },
            { id: 'joint-one', where: 'Su un nodo del binario', text: 'Giunto isolante su una rotaia', tags: [['railway', 'vacancy_detection'], ['railway:vacancy_detection', 'insulated_rail_joint']], fields: ['ref'] },
            { id: 'joint-two', where: 'Su un nodo del binario', text: 'Giunto isolante su due rotaie', tags: [['railway', 'vacancy_detection'], ['railway:vacancy_detection', 'insulated_rail_joint']], fields: ['ref'] },
            { id: 'circuit', text: 'Numero del circuito di binario', info: 'Il numero nel cerchio individua il tratto tra due giunti isolanti, non il binario.', fields: ['circuit'], where: 'Sulla way del binario, tra i due giunti isolanti', tags: [['railway:block_section', 'track_circuit']], proposed: v => optional('railway:block_section:ref', v.circuit), notes: () => ['Il numero non va in ref, che è della linea o del binario.'] },
            { id: 'pedal', text: 'Pedale', info: 'Avverte del passaggio di un treno in un punto del binario.', fields: ['pedal'], where: 'Su un nodo del binario', proposed: [['railway', 'vacancy_detection'], ['railway:vacancy_detection', 'treadle']], notes: () => ['railway=vacancy_detection è documentato per i giunti isolanti e i contaassi. Il valore treadle è una proposta.'] },
            { id: 'balise', text: 'Boe SCMT o ETCS', info: 'Una o due boe vicine formano un punto informativo (PI). Sul piano la punta indica il verso, e la sigla accanto dice il nome del PI e il segnale a cui si riferisce.', fields: ['baliseKind', 'baliseWay', 'baliseRef'], where: 'Su un solo nodo del binario, a metà tra le due boe', proposed: v => [['railway', 'balise_group'], ['balise_count', String((v.baliseKind || 'fixed;fixed').split(';').length)], ['railway:balise:switchable', /switchable/.test(v.baliseKind) ? 'yes' : 'no']], notes: () => ['railway=balise_group con balise_count è già usato in OSM su più di 600 nodi, ma il wiki non lo documenta. Chi vuole mappare ogni boa da sola usa railway=balise su due nodi, con lo stesso verso.', 'Se vicine ci sono due coppie, sono due punti informativi: metti un nodo per ognuna, con il suo verso.'] }
        ]),
        ...group('Passaggi a livello', [
            { id: 'lc-local', text: 'PL manovrato sul posto', tags: [...LEVEL_CROSSING, ['crossing:activation', 'local']], fields: ['lcRef', 'km', 'emergencyPhone'] },
            { id: 'lc-wire', text: 'PL, manovra a filo', tags: LEVEL_CROSSING, fields: ['lcRef', 'km', 'emergencyPhone'] },
            { id: 'lc-wire2', text: 'PL, manovra a doppio filo', tags: LEVEL_CROSSING, fields: ['lcRef', 'km', 'emergencyPhone'] },
            { id: 'lc-electric', text: 'PL, manovra elettrica', tags: LEVEL_CROSSING, fields: ['lcRef', 'km', 'emergencyPhone', 'paipl'] },
            { id: 'lc-lights', text: 'PL elettrico con segnali stradali', tags: [...LEVEL_CROSSING, ['crossing:light', 'yes']], fields: ['lcRef', 'km', 'emergencyPhone', 'paipl'] },
            { id: 'lc-tv', text: 'PL elettrico con televisione', tags: [...LEVEL_CROSSING, ['crossing:supervision', 'camera']], fields: ['lcRef', 'km', 'emergencyPhone'] },
            { id: 'lc-four', text: 'PL a quattro semibarriere, con segnali stradali', info: 'Quattro bracci, due in entrata e due in uscita. Le punte accanto alle manovre sono i segnali luminosi stradali.', tags: [['railway', 'level_crossing'], ['crossing:barrier', 'double_half'], ['crossing:light', 'yes']], fields: ['lcRef', 'km', 'emergencyPhone', 'paipl'] }
        ]).map(c => ({ where: 'Sul nodo tra binario e strada', ...c })),
        ...group('Apparecchiature', [
            { id: 'keybox', text: 'Unità bloccabile o trasmettichiave', info: 'Custodisce la chiave che sblocca la manovra a mano o il fermadeviatoio. La sigla e il numero della chiave sono scritti sul piano.', fields: ['keyboxName', 'keys'], where: 'Su un nodo accanto al binario', proposed: v => [['railway', 'key_switch'], ...optional('ref', v.keyboxName), ...optional('railway:key_switch:ref', v.keys)], notes: () => ['railway=key_switch è documentato in Germania per i comandi a chiave, non per le custodie delle chiavi.'] },
            { id: 'ground-lever', text: 'Leva a terra con serratura', fields: ['lever', 'keys'], where: 'Su un nodo accanto al binario', proposed: v => [['railway', 'ground_frame'], ['railway:local_operated:lockable', 'yes'], ...optional('railway:ground_frame:key_ref', v.keys)], notes: () => ['railway=ground_frame è già usato in OSM, ma solo una decina di volte.'] },
            { id: 'bar', text: 'Sbarra fermacarri', fields: ['barLock', 'keys'], where: 'Su un nodo del binario', proposed: v => [['railway', 'wheel_stop'], ...(v.barLock ? [['railway:local_operated:lockable', 'yes']] : []), ...optional('railway:wheel_stop:key_ref', v.keys)], notes: () => ['railway=wheel_stop è già usato in OSM, ma solo una decina di volte.'] },
            { id: 'derail-one', where: 'Su un nodo del binario', text: 'Scarpa fermacarri, una rotaia', tags: [['railway', 'derail'], ['railway:derail', 'wedge']], proposed: v => v.lock ? [['railway:derail:lock', 'key'], ...optional('railway:derail:lock:ref', v.keys)] : [], fields: ['ref', 'lock', 'keys'] },
            { id: 'derail-two', where: 'Su un nodo del binario', text: 'Scarpa fermacarri, due rotaie', tags: [['railway', 'derail'], ['railway:derail', 'wedge']], proposed: v => v.lock ? [['railway:derail:lock', 'key'], ...optional('railway:derail:lock:ref', v.keys)] : [], fields: ['ref', 'lock', 'keys'] },
            { id: 'gate', where: 'Su un nodo del binario', text: 'Cancello per chiusura raccordi', tags: [['barrier', 'gate']], fields: [] },
            { id: 'phone', where: 'Su un nodo accanto al binario', text: 'Posto telefonico', tags: [['railway', 'phone']], fields: ['ref'] },
            { id: 'phone-booth', where: 'Su un nodo accanto al binario', text: 'Posto telefonico in garitta', tags: [['railway', 'phone']], fields: ['ref'] },
            { id: 'trolley', text: 'Posto di liberazione carrelli', info: 'Posto di stabilizzazione e liberazione per la circolazione dei carrelli.', where: 'Su un nodo accanto al binario', proposed: [['railway', 'trolley_release']], notes: () => ['Per questo posto non c\'è niente di simile in OSM: il nome è una proposta.'] }
        ]),
        ...group('Fabbricati e impianti', [
            { id: 'building', where: "Sull'area del fabbricato", text: 'Fabbricato', tags: [['building', 'yes']], fields: ['name'] },
            { id: 'station', where: "Sull'area del fabbricato", text: 'Fabbricato viaggiatori', tags: [['building', 'train_station']], fields: [] },
            { id: 'box', where: "Sull'area del fabbricato", text: 'Cabina di apparato centrale', tags: [['building', 'yes'], ['railway', 'signal_box']], fields: ['box', 'name'] },
            { id: 'station-box', where: "Sull'area del fabbricato", text: 'Cabina addossata al fabbricato viaggiatori', info: 'Se la cabina è riconoscibile come edificio a sé, disegna due aree e usa le due figure separate.', tags: [['building', 'train_station'], ['railway', 'signal_box']], fields: ['box'] },
            { id: 'platform', where: "Sull'area o sulla linea del marciapiede", text: 'Marciapiede', tags: [['railway', 'platform'], ['public_transport', 'platform']], fields: ['ref'] },
            { id: 'turntable', where: "Sull'area circolare", text: 'Piattaforma girevole', tags: [['railway', 'turntable']], fields: ['ref'] },
            { id: 'gauge', where: 'Su un nodo del binario', text: 'Sagoma limite', tags: [['railway', 'loading_gauge']], fields: [] },
            { id: 'scale', where: 'Su un nodo del binario, al centro della pesa', text: 'Pesa o stadera a ponte', info: 'La portata scritta sul piano non ha un tag documentato.', tags: [['railway', 'track_scale']], fields: [] }
        ])
    ],
    cartelli: [
        ...group('Velocità', [
            { id: 'speed', signal: true, text: 'Velocità di linea', info: 'Una velocità per ogni rango: 1, 2 o 3 numeri.', tags: ranks('speed_limit', 'speeds'), fields: ['speeds', 'speedArrow'], notes: ranksNote('speeds') },
            { id: 'speed-distant', signal: true, text: 'Avviso di velocità', info: 'Le strisce sotto il numero dicono a che distanza è il cartello di velocità.', tags: ranks('speed_limit_distant', 'speedsNext'), fields: ['speedsNext', 'speedStripes', 'speedArrowNext'], notes: ranksNote('speedsNext') },
            { id: 'speed-depot', signal: true, text: 'Velocità in deposito o scalo', info: 'Con la scritta «Velocità max km/ora».', tags: signalTags('speed_limit', 'IT:SPEED_DEPOT', 'sign'), fields: ['speedDepot'] }
        ]),
        ...group('Fermata', [
            { id: 'halt', signal: true, text: 'Fermata', info: 'Dove si fermano i treni nelle fermate senza segnali luminosi.', tags: signalTags('stop', 'IT:HALT', 'sign'), fields: ['km'] },
            { id: 'halt-distant', signal: true, text: 'Avviso di fermata', info: 'Prima del cartello di fermata ce n\'è sempre almeno uno.', tags: signalTags('stop_distant', 'IT:HALT', 'sign'), fields: ['haltStripes', 'km'] },
            { id: 'halt-size', signal: true, text: 'Fermata per lunghezza del treno', info: 'Cartelli nuovi, in metri. Su un palo la fermata, rossa, sta sopra gli avvisi, gialli.', tags: [], fields: ['size', 'sizeNext'], notes: needsNumber('size', 'sizeNext') },
            { id: 'halt-cars', signal: true, text: 'Fermata per numero di carrozze', info: 'Cartelli vecchi, a quattro riquadri. Si leggono in senso orario da quello in basso a sinistra. Rosso: ci si ferma qui. Giallo: ci si ferma al prossimo cartello. I colori sono quelli del wiki: yellow, white, crossed.', tags: [], fields: ['cars', 'carsNext', 'carsColors'], notes: needsNumber('cars', 'carsNext') },
            { id: 'halt-model', signal: true, text: 'Fermata per modello di treno', tags: signalTags('stop', 'IT:HALT:MODEL', 'sign'), fields: ['model'] },
            { id: 'halt-system', signal: true, text: 'Limite di fermata SCMT o SSC', info: 'Sul cartello c\'è scritto SSC; il wiki usa il valore IT:HALT:SCC.', tags: [['railway:signal:stop:form', 'sign']], fields: ['system'] },
            { id: 'pes', signal: true, text: 'Punto di Evacuazione e Soccorso', info: 'Come il cartello di fermata, con il nome del luogo.', tags: signalTags('emergency', 'IT:HALT', 'sign'), fields: ['rescue', 'km'] },
            { id: 'pes-distant', signal: true, text: 'Avviso di Punto di Evacuazione', tags: signalTags('emergency_distant', 'IT:HALT', 'sign'), fields: ['rescueStripes', 'rescueNext', 'km'] },
            { id: 'exit', signal: true, text: 'Posto di esodo', info: 'Uscita di emergenza sulle linee ERTMS.', tags: signalTags('emergency', 'IT:ERTMS:HALT', 'sign'), fields: ['exit'] },
            { id: 'exit-distant', signal: true, text: 'Avviso di posto di esodo', tags: signalTags('emergency_distant', 'IT:ERTMS:HALT', 'sign'), fields: ['exitNext'] }
        ]),
        ...group('Tavole di orientamento', [
            { id: 'board-main', signal: true, text: 'Tavola: 1ª categoria', info: 'Tavola di orientamento, preannuncia un segnale di 1ª categoria. Strisce inclinate.', tags: signalTags('distant', 'IT:MAIN', 'sign'), fields: ['boardType', 'stripes', 'boardHeight'], notes: boardNotes },
            { id: 'board-distant', signal: true, text: 'Tavola: avviso', info: 'Tavola di orientamento, preannuncia un segnale di avviso. Strisce orizzontali.', tags: signalTags('distant', 'IT:DISTANT', 'sign'), fields: ['boardType', 'stripes', 'boardHeight'], notes: boardNotes },
            { id: 'board-permissive', signal: true, text: 'Tavola: permissivo', info: 'Tavola di orientamento, preannuncia un segnale permissivo. Strisce inclinate con una striscia gialla verticale.', tags: signalTags('distant', 'IT:PERMISSIVE', 'sign'), fields: ['boardType', 'stripes', 'boardHeight'], notes: boardNotes },
            { id: 'board-pl', signal: true, text: 'Tavola: PL senza barriere', info: 'Preannuncia il segnale di protezione di un passaggio a livello senza barriere.', tags: signalTags('distant', 'IT:PROTECTION_LCWB', 'sign'), fields: [] },
            { id: 'board-stop', signal: true, text: 'Tavola: Stop marker', info: 'Preannuncia uno Stop marker. I triangoli indicano il binario.', tags: signalTags('distant', 'IT:SM', 'sign'), fields: ['triangles'] },
            { id: 'board-location', signal: true, text: 'Tavola: Location marker', info: 'Preannuncia un Location marker. I triangoli indicano il binario.', tags: signalTags('distant', 'IT:LM', 'sign'), fields: ['triangles'] },
            { id: 'board-crossing', text: 'Tavola: passaggio a livello', info: 'Preannuncia un passaggio a livello.', signal: true, tags: v => [...generic('crossing_hint', 'sign')] },
            { id: 'board-slow', text: 'Tavola: rallentamenti ripetuti', info: 'Sta prima dell\'avviso del secondo rallentamento. Il numero di bande cala nel senso di marcia.', fields: ['slowStripes'], signal: true, tags: v => [...generic('speed_limit_distant', 'sign')], proposed: v => [['railway:signal:speed_limit_distant:type', 'temporary'], ['railway:signal:speed_limit_distant:stripes', v.slowStripes]], notes: () => ['I cartelli dei rallentamenti sono spesso provvisori: mappali solo se restano a lungo.'] }
        ]),
        ...group('Passaggi a livello', [
            { id: 'pl-sign', signal: true, text: 'Tabella PL', info: 'Individua un passaggio a livello. Il tag è quello del wiki. La mappa OpenRailwayMap per ora disegna questo cartello solo con railway:signal:crossing=IT:PL.', tags: signalTags('crossing_info', 'IT:PL', 'sign'), fields: ['km'] },
            { id: 'pl-ahead', text: 'PL a distanza di frenatura', info: 'Sta alla distanza di frenatura dal passaggio a livello. Può avere un numero.', fields: ['plNumber'], signal: true, tags: v => [...generic('crossing_hint', 'sign'), ...optional('railway:signal:crossing_hint:caption', v.plNumber)] },
            { id: 'pl-closed', text: 'PL su linea chiusa al traffico', info: 'Fondo rosso: per le linee normalmente chiuse al traffico.', fields: ['km'], signal: true, tags: v => [...generic('crossing_hint', 'sign')], proposed: [['railway:signal:crossing_hint:type', 'closed_line']] },
            { id: 'pl-sight', text: 'PL ancora da superare a vista', info: 'In fondo al marciapiede: quanti passaggi a livello restano da superare con marcia a vista.', fields: ['plNumber'], signal: true, tags: v => [...generic('crossing_hint', 'sign'), ...optional('railway:signal:crossing_hint:caption', v.plNumber)], proposed: [['railway:signal:crossing_hint:type', 'on_sight']] },
            { id: 'pl-open', text: 'Protezione di PL senza barriere', info: 'Scacchiera gialla e nera con una luce bianca.', fields: ['openLight'], signal: true, tags: v => [...generic('crossing', 'light')] },
            { id: 'pl-open-ahead', text: 'Attenzione a PL senza barriere', info: 'Preannuncia il segnale di protezione a scacchiera.', signal: true, tags: v => [...generic('crossing_distant', 'sign')] }
        ]),
        ...group('Stazione e linea', [
            { id: 'route-board', signal: true, text: 'Tabella direzionale', info: 'Per bivi e stazioni di diramazione. Separa le destinazioni con |, anche quando una direzione manca: 2 barre per tre direzioni, 4 per cinque.', tags: signalTags('route', 'IT:ROUTE', 'sign'), fields: ['destinations'], notes: v => /^[^|]*(\|[^|]*){2}$|^[^|]*(\|[^|]*){4}$/.test(v.destinations || '||') ? [] : ['Le barre | devono essere 2 oppure 4.'] },
            { id: 'track-number', text: 'Binario di ricevimento', info: 'Numeri romani: individuano il binario di arrivo dove la stazione è telecomandata.', fields: ['receiving'], signal: true, tags: v => [...generic('route_info', 'sign'), ...optional('railway:signal:route_info:caption', v.receiving)], proposed: [['railway:signal:route_info:type', 'track_name']] },
            { id: 'parity', text: 'Binario pari o dispari', fields: ['parity'], signal: true, tags: v => [...generic('route_info', 'sign'), ...optional('railway:signal:route_info:caption', v.parity)], proposed: [['railway:signal:route_info:type', 'track_parity']] },
            { id: 'linea', text: 'LINEA', info: 'Fine dell\'itinerario di partenza e inizio della linea, nelle stazioni con più segnali di protezione.', signal: true, tags: [...generic('route_info'), ['railway:signal:route_info:caption', 'LINEA']], proposed: [['railway:signal:route_info:type', 'line_start']] },
            { id: 'occupied', text: 'Limite binario ingombro', info: 'Da qui il binario può essere occupato.', signal: true, tags: v => [...generic('short_route', 'sign')] },
            { id: 'pvb', text: 'PVB', info: 'Posto di verifica boccole.', signal: true, tags: [...generic('stop'), ['railway:signal:stop:caption', 'PVB']], proposed: [['railway:signal:stop:type', 'axle_box_check']], notes: () => ['Se c\'è anche un rilevatore automatico, mappalo su un nodo del binario con railway=defect_detector e defect_detector:hot_box=yes.'] },
            { id: 'whistle', text: 'Fischio', info: 'Il macchinista fischia.', signal: true, tags: v => [...generic('whistle', 'sign')] },
            { id: 'phone-call', text: 'Chiamata telefonica', info: 'Il macchinista va al telefono.', signal: true, proposed: [...generic('radio'), ['railway:signal:radio:type', 'phone_call']], notes: () => ['Il telefono accanto al binario ha già un tag: railway=phone, su un nodo suo.'] },
            { id: 'gsmr', text: 'Rete GSM-R', fields: ['country'], signal: true, tags: v => [...generic('radio'), ['railway:signal:radio:function', 'entry'], ['railway:signal:radio:caption', ['GSM-R', v.country].filter(Boolean).join(' ')]] },
            { id: 'works', text: 'Lettere C, L, V', info: 'C riguarda i mezzi d\'opera, L le linee AV/AC con ERTMS di livello 2, V i trasferimenti veloci.', fields: ['trainLetter'], signal: true, proposed: v => [...generic('traversable'), ['railway:signal:traversable:caption', v.trainLetter], ...(v.trainLetter === 'C' ? [['railway:signal:traversable:for', 'maintenance']] : [])], notes: () => ['traversable riunisce i cartelli che dicono come superare un segnale. Che valga anche per L e V è un\'ipotesi.'] },
            { id: 'ferry', text: 'Carico sui traghetti', info: 'Regola il carico e lo scarico delle navi.', fields: ['ferryLetter'], signal: true, proposed: [...generic('shunting', 'light'), ['railway:signal:shunting:type', 'ferry_loading'], ['railway:signal:shunting:states', 'enter;slow;stop;exit']] },
            { id: 'switch-light', text: 'Indicatore luminoso con numero del deviatoio', info: 'Luce blu accesa: gli aghi sono ben chiusi e girati verso il binario scelto per il treno. Spenta: manca almeno una delle due cose.', fields: ['ref'], signal: true, tags: v => [...generic('switch', 'light')] },
            { id: 'out-of-service', text: 'Segnale fuori servizio', info: 'La croce copre un segnale che non vale.', fields: ['outForm'], where: 'Sul nodo del segnale coperto, insieme ai tag che ha già', tags: [['railway', 'signal'], ['railway:signal:main:deactivated', 'yes']], notes: () => ['Al posto di main scrivi la categoria del segnale: combined, distant, shunting…'] }
        ]),
        ...group('Progressive e pericoli', [
            { id: 'milestone', where: 'Su un nodo accanto al binario', text: 'Cippo chilometrico', tags: [['railway', 'milestone'], ['railway:milestone', 'IT:STD']], fields: ['position', 'km'] },
            { id: 'milestone-av', where: 'Su un nodo accanto al binario', text: 'Cippo AV/AC', info: 'Chilometri sopra, ettometri sotto. La freccia nera indica dove cresce la progressiva.', tags: [['railway', 'milestone'], ['railway:milestone', 'IT:AV']], fields: ['position', 'km'] },
            { id: 'summit', signal: true, text: 'Culmine', info: 'In cima a una salita forte.', tags: signalTags('slope', 'IT:CULMINE', 'sign'), fields: ['km'] },
            { id: 'rocks', signal: true, text: 'Zona caduta massi', info: 'Inizio della zona protetta.', tags: signalTags('hazard', 'IT:ROCK_FALL', 'sign'), fields: ['km'] },
            { id: 'rocks-end', text: 'Fine zona caduta massi', signal: true, proposed: [...generic('hazard'), ['railway:signal:hazard:type', 'rock_fall'], ['railway:signal:hazard:function', 'exit']], notes: () => ['Il wiki documenta solo il cartello di inizio.'] },
            { id: 'bridge', text: 'Preavviso di ponte', fields: ['bridgeDistance', 'km'], signal: true, proposed: v => [...generic('hazard'), ['railway:signal:hazard:type', 'bridge'], ...optional('railway:signal:hazard:distance', v.bridgeDistance)] },
            { id: 'torches', signal: true, text: 'Deposito torce', info: "Torce per l'illuminazione di emergenza, in galleria.", tags: signalTags('emergency', 'IT:TORCHES', 'sign'), fields: ['km'] },
            { id: 'shelter', text: 'Zona di ricovero', info: 'Dove il personale si ripara al passaggio dei treni.', where: 'Su un nodo accanto al binario', proposed: [['railway', 'refuge']] },
            { id: 'obstacle', text: 'Ostacolo vicino al binario', info: 'Bande gialle e nere dipinte sull\'ostacolo.', signal: true, tags: v => [...generic('clearance', 'sign')] }
        ])
    ],
    trazione: [
        ...group('Marker e segnali delle linee ETCS', [
            { id: 'etcs-stop', signal: true, text: 'Stop marker ETCS', info: 'La freccia indica il binario. La targa sotto è gialla sulla protezione e bianca sulla partenza.', tags: etcsMarker('main', 'ETCS:stop_marker'), fields: ['markerRole', 'markerText', 'ref', 'km'] },
            { id: 'etcs-location', signal: true, text: 'Location marker ETCS', info: 'La freccia indica il binario.', tags: etcsMarker('main', 'ETCS:location_marker'), fields: ['markerText', 'ref', 'km'] },
            { id: 'old-stop', text: 'Segnale imperativo, vecchio tipo', info: 'Protezione o partenza sulle prime linee AV, poi sostituito dallo Stop marker.', fields: ['ref', 'km'], signal: true, tags: [...generic('train_protection'), ['railway:signal:train_protection:type', 'block_marker']] },
            { id: 'old-end', text: 'Fine sezione, vecchio tipo', info: 'Fine di una sezione di blocco sulle prime linee AV, poi sostituito dal Location marker.', fields: ['ref', 'km'], signal: true, tags: generic('train_protection'), proposed: [['railway:signal:train_protection:type', 'location_marker']], notes: () => ['Il valore location_marker è già usato più di 200 volte in OSM, ma non è spiegato sul wiki.'] },
            { id: 'etcs-start', text: 'START', info: 'Nelle stazioni ETCS di livello 2 senza segnali luminosi: dove il treno inizia la missione.', signal: true, tags: generic('train_protection'), proposed: [['railway:signal:train_protection:type', 'start_of_mission']] }
        ]),
        ...group('Zone di protezione', [
            { id: 'zone-etcs', signal: true, text: 'Zona ETCS di livello 2', tags: [['railway:signal:train_protection', 'ETCS:marker'], ['railway:signal:train_protection:system_change:form', 'sign']], fields: ['etcsZone'] },
            { id: 'zone-level', signal: true, text: 'Transizione di livello ETCS', tags: etcsMarker('system_change', 'ETCS:level_transition'), fields: [] },
            { id: 'zone-cod', text: 'Zona codificata', fields: ['zone'], signal: true, ...codedZone('zone', false) },
            { id: 'zone-nc', text: 'Zona non codificata', fields: ['zoneStart'], signal: true, ...codedZone('zoneStart', true) }
        ]),
        ...group('Trazione elettrica', [
            { id: 'te-down', text: 'Abbassamento pantografi', signal: true, tags: v => [...generic('electricity'), ['railway:signal:electricity:type', 'pantograph_down']] },
            { id: 'te-down-ahead', text: 'Preavviso di abbassamento', signal: true, tags: v => [...generic('electricity'), ['railway:signal:electricity:type', 'pantograph_down_advance']] },
            { id: 'te-up', text: 'Alzamento pantografi', info: 'Può avere la tensione della linea.', fields: ['voltage'], signal: true, tags: v => [...generic('electricity'), ['railway:signal:electricity:type', 'pantograph_up'], ...optional('railway:signal:electricity:voltage', v.voltage && `${v.voltage}000`)] },
            { id: 'te-neutral', text: 'Inizio tratto neutro', info: 'La freccia vale solo per quella direzione del bivio.', fields: ['powerArrow'], signal: true, tags: v => [...generic('electricity'), ['railway:signal:electricity:type', 'power_off'], ...optional('railway:signal:electricity:turn_direction', v.powerArrow)], notes: () => ['Il tratto neutro si indica anche sulla way del binario, con railway:main_switch_off=yes.'] },
            { id: 'te-neutral-ahead', text: 'Preavviso di tratto neutro', signal: true, tags: v => [...generic('electricity'), ['railway:signal:electricity:type', 'power_off_advance']] },
            { id: 'te-neutral-end', text: 'Fine tratto neutro', signal: true, tags: v => [...generic('electricity'), ['railway:signal:electricity:type', 'power_on']] },
            { id: 'te-portal', text: 'Portale TE di stazione', info: 'I e II si incontrano entrando, III e IV uscendo.', fields: ['portal'], signal: true, ...isolatedOverlap('portal') },
            { id: 'te-line-portal', text: 'Portale TE di linea', fields: ['linePortal', 'km'], signal: true, ...isolatedOverlap('linePortal') },
            { id: 'te-line-ahead', text: 'Preavviso di portali TE di linea', signal: true, tags: generic('electricity'), proposed: [['railway:signal:electricity:type', 'isolated_overlap_advance']] }
        ]),
        ...group('Trazione elettrica sulle linee ETCS', [
            { id: 'etcs-down', signal: true, text: 'Abbassamento pantografi', tags: etcsPower('pantograph_down'), fields: [] },
            { id: 'etcs-down-ahead', signal: true, text: 'Preavviso di abbassamento', tags: etcsPower('pantograph_down_advance'), fields: [] },
            { id: 'etcs-up', signal: true, text: 'Alzamento pantografi', tags: etcsPower('pantograph_up'), fields: [] },
            { id: 'etcs-off', signal: true, text: 'Inizio tratto neutro', tags: etcsPower('power_off'), fields: [] },
            { id: 'etcs-off-ahead', signal: true, text: 'Preavviso di tratto neutro', tags: etcsPower('power_off_advance'), fields: [] },
            { id: 'etcs-on', signal: true, text: 'Fine tratto neutro', tags: etcsPower('power_on'), fields: [] }
        ])
    ]
};

if (typeof module !== 'undefined') module.exports = { LAMPS, ASPECTS, SYMBOLS, CATEGORIES, EXTRAS, SPEEDS, PLATES, PLATE_ROLES, EXAMPLES, SWITCHES, SWITCH_PARTS, SWITCH_NONE, FIELDS, COMPONENTS, NOTICE, GUIDE_ROWS, GUIDE_KINDS, GUIDE_EXAMPLES, generic, optional };
