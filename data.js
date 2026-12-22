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

// I due esempi con gli aspetti dichiarati da segnalifs.it.
const EXAMPLES = [
    { text: '1 luce: R, G, Gx, V', lamps: ['r-g-v'], above: ['x'], below: [] },
    { text: '2 luci: R, V, R/G, R/Gx, R/V', lamps: ['r-v', 'sp-g-v'], above: [], below: ['lambda', 'x', 'v'] }
];

// ---- Deviatoi ----

const SWITCHES = [
    { id: 'simple', text: 'Deviatoio semplice' },
    { id: 'single_slip', text: 'Inglese semplice', value: 'single_slip' },
    { id: 'double_slip', text: 'Inglese doppio', value: 'double_slip' },
    { id: 'crossover', text: 'Comunicazione semplice' }
];

// Figure che si aggiungono al deviatoio. Per nessuna esiste un tag documentato.
const SWITCH_PARTS = [
    { id: 'heavy', text: 'Armamento pesante' },
    { id: 'disc-info', text: 'Dischetto indicativo' },
    { id: 'disc-stop', text: 'Dischetto imperativo' },
    { id: 'trail', text: 'Indicatore, tallonabile' },
    { id: 'notrail', text: 'Indicatore, intallonabile' },
    { id: 'sid', text: 'Indicatore luminoso SID TM32' },
    { id: 'dcf', text: 'Dispositivo contatto funghi (DCF)' },
    { id: 'limit', text: 'Traversa limite' },
    { id: 'limit-neg', text: 'Traversa limite negativa', note: 'Il giunto isolante del circuito di binario va su un nodo a parte: railway=vacancy_detection con railway:vacancy_detection=insulated_rail_joint.' }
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
    system: { label: 'Sistema', key: 'railway:signal:stop', options: [['IT:HALT:SCMT', 'SCMT'], ['IT:HALT:SCC', 'SCC']] },
    destinations: { label: 'Destinazioni, da sinistra a destra', key: 'railway:signal:route:states', clean: 'panel', placeholder: '|Milano|Verona' },
    exit: { label: 'Nome del luogo', key: 'railway:signal:emergency:caption' },
    exitNext: { label: 'Nome del luogo', key: 'railway:signal:emergency_distant:caption' },
    position: { label: 'Progressiva scritta sul cippo', key: 'railway:position', clean: 'km', placeholder: '110.5' }
};

// signal: chiede verso e posizione. where: su quale oggetto OSM vanno i tag. none: perché non c'è un tag.
// tags può essere una funzione dei valori ripuliti; notes dà gli avvisi che dipendono dai valori.
const boardNotes = v => v.boardType === 'distance' && v.stripes > 4 ? ['Le tavole distanziometriche sono 4: controlla il numero di strisce.'] : [];
const needsNumber = (a, b) => v => v[a] || v[b] ? [] : ['Scrivi almeno un numero: senza, il cartello non ha tag.'];
const ranks = (key, field) => v => signalTags(key, `IT:${Math.min(3, (v[field] || '').split(';').length)}R`, 'sign');
const ranksNote = field => v => (v[field] || '').split(';').length > 3 ? ['I ranghi documentati sono al massimo 3.'] : [];
const generic = 'Il disegno è solo indicativo: non riproduce il cartello vero.';
const COMPONENTS = {
    manovra: [
        { id: 'low-light', signal: true, text: 'Segnale basso luminoso', info: 'Due luci orizzontali: fermata. Due luci verticali: passaggio consentito alla manovra.', tags: signalTags('shunting', 'IT:MAR', 'light'), fields: ['ref', 'km'] },
        { id: 'low-turn', signal: true, text: 'Segnale basso girevole', info: 'Fanale meccanico che ruota: faccia a strisce diagonali fermata, faccia bianca passaggio consentito.', tags: signalTags('shunting', 'IT:MAR', 'semaphore'), fields: ['ref', 'km'] },
        { id: 'low-virtual', text: 'Segnale basso virtuale', none: 'Esiste solo nella logica dell\'apparato: sul terreno non c\'è nulla da mappare.' },
        { id: 'high', signal: true, text: 'Segnale alto di manovra', info: 'Schermo esagonale delle grandi stazioni. Striscia orizzontale: via impedita. Una o due strisce verticali: via libera.', tags: signalTags('shunting', 'IT:MAN', 'light'), fields: ['ref', 'km'] },
        { id: 'stake', signal: true, text: 'Picchetto limite di manovra', info: 'Limite della stazione entro cui si possono svolgere le manovre.', tags: signalTags('shunting', 'IT:PLIM', 'sign'), fields: ['km'] },
        { id: 'start-high', signal: true, text: 'Indicatore alto di partenza', info: 'Due luci bianche verticali, accese quando il segnale di partenza è a via libera.', tags: signalTags('departure', 'IT:PAR', 'light'), fields: ['ref', 'km', 'routes', 'avv'] },
        { id: 'start-low', signal: true, text: 'Indicatore basso di partenza', info: 'Come quello alto, ma a terra. Il wiki italiano non distingue i due con un tag.', tags: signalTags('departure', 'IT:PAR', 'light'), fields: ['ref', 'km', 'routes', 'avv'] },
        { id: 'pl', signal: true, text: 'Protezione propria PL', info: 'L\'albero di Natale: protegge passaggi a livello automatici sulle linee a semplice binario.', tags: signalTags('crossing', 'IT:CT', 'light'), fields: ['ref', 'km', 'crossings'] },
        { id: 'pl-distant', signal: true, text: 'Avviso di protezione propria PL', info: 'Sta a distanza di frenatura dal segnale di protezione. Sul piano ha la stessa figura.', tags: signalTags('crossing_distant', 'IT:D_CT', 'light'), fields: ['ref', 'km', 'crossings'] }
    ],
    impianti: [
        { id: 'track', where: 'Sulla way del binario', text: 'Binario in genere', tags: [['railway', 'rail']], fields: ['service', 'track'] },
        { id: 'track-main', where: 'Sulla way del binario', text: 'Binario di corsa', tags: [['railway', 'rail']], fields: ['usage', 'track'] },
        { id: 'stop', where: 'Sul nodo finale del binario', text: 'Binario tronco', info: 'Il tag descrive il paraurti in fondo al binario.', tags: [['railway', 'buffer_stop']], fields: [] },
        { id: 'building', where: "Sull'area del fabbricato", text: 'Fabbricato', tags: [['building', 'yes']], fields: ['name'] },
        { id: 'station', where: "Sull'area del fabbricato", text: 'Fabbricato viaggiatori', tags: [['building', 'train_station']], fields: [] },
        { id: 'box', where: "Sull'area del fabbricato", text: 'Cabina di apparato centrale', tags: [['building', 'yes'], ['railway', 'signal_box']], fields: ['box', 'name'] },
        { id: 'station-box', where: "Sull'area del fabbricato", text: 'Cabina addossata al fabbricato viaggiatori', info: 'Se la cabina è riconoscibile come edificio a sé, disegna due aree e usa le due figure separate.', tags: [['building', 'train_station'], ['railway', 'signal_box']], fields: ['box'] },
        { id: 'turntable', where: "Sull'area circolare", text: 'Piattaforma girevole', tags: [['railway', 'turntable']], fields: ['ref'] },
        { id: 'gauge', where: 'Su un nodo del binario', text: 'Sagoma limite', tags: [['railway', 'loading_gauge']], fields: [] },
        { id: 'scale', where: 'Su un nodo del binario, al centro della pesa', text: 'Pesa o stadera a ponte', info: 'La portata scritta sul piano non ha un tag documentato.', tags: [['railway', 'track_scale']], fields: [] },
        { id: 'gate', where: 'Su un nodo del binario', text: 'Cancello per chiusura raccordi', tags: [['barrier', 'gate']], fields: [] }
    ],
    cartelli: [
        { id: 'board-main', signal: true, text: 'Tavola: 1ª categoria', info: 'Tavola di orientamento, preannuncia un segnale di 1ª categoria. Strisce inclinate.', tags: signalTags('distant', 'IT:MAIN', 'sign'), fields: ['boardType', 'stripes', 'boardHeight'], notes: boardNotes },
        { id: 'board-distant', signal: true, text: 'Tavola: avviso', info: 'Tavola di orientamento, preannuncia un segnale di avviso. Strisce orizzontali.', tags: signalTags('distant', 'IT:DISTANT', 'sign'), fields: ['boardType', 'stripes', 'boardHeight'], notes: boardNotes },
        { id: 'board-permissive', signal: true, text: 'Tavola: permissivo', info: 'Tavola di orientamento, preannuncia un segnale permissivo. Strisce inclinate con una striscia gialla verticale.', tags: signalTags('distant', 'IT:PERMISSIVE', 'sign'), fields: ['boardType', 'stripes', 'boardHeight'], notes: boardNotes },
        { id: 'board-pl', signal: true, text: 'Tavola: PL senza barriere', info: 'Preannuncia il segnale di protezione di un passaggio a livello senza barriere.', tags: signalTags('distant', 'IT:PROTECTION_LCWB', 'sign'), fields: [] },
        { id: 'board-stop', signal: true, text: 'Tavola: Stop marker', info: 'Preannuncia uno Stop marker. I triangoli indicano il binario.', tags: signalTags('distant', 'IT:SM', 'sign'), fields: ['triangles'] },
        { id: 'board-location', signal: true, text: 'Tavola: Location marker', info: 'Preannuncia un Location marker. I triangoli indicano il binario.', tags: signalTags('distant', 'IT:LM', 'sign'), fields: ['triangles'] },
        { id: 'etcs-stop', signal: true, text: 'Stop marker ETCS', info: 'La freccia indica il binario.', tags: [['railway:signal:train_protection', 'ETCS:marker'], ...signalTags('train_protection:main', 'ETCS:stop_marker', 'sign')], fields: ['ref', 'km'] },
        { id: 'etcs-location', signal: true, text: 'Location marker ETCS', info: 'La freccia indica il binario.', tags: [['railway:signal:train_protection', 'ETCS:marker'], ...signalTags('train_protection:main', 'ETCS:location_marker', 'sign')], fields: ['ref', 'km'] },
        { id: 'speed', signal: true, text: 'Velocità di linea', info: 'Una velocità per ogni rango: 1, 2 o 3 numeri.', tags: ranks('speed_limit', 'speeds'), fields: ['speeds', 'speedArrow'], notes: ranksNote('speeds') },
        { id: 'speed-distant', signal: true, text: 'Avviso di velocità', info: 'Le strisce sotto il numero dicono a che distanza è il cartello di velocità.', tags: ranks('speed_limit_distant', 'speedsNext'), fields: ['speedsNext', 'speedStripes', 'speedArrowNext'], notes: ranksNote('speedsNext') },
        { id: 'speed-depot', signal: true, text: 'Velocità in deposito o scalo', info: `Con la scritta «Velocità Max km/h». ${generic}`, tags: signalTags('speed_limit', 'IT:SPEED_DEPOT', 'sign'), fields: ['speedDepot'] },
        { id: 'halt', signal: true, text: 'Fermata', info: 'Dove si fermano i treni nelle fermate senza segnali luminosi.', tags: signalTags('stop', 'IT:HALT', 'sign'), fields: ['km'] },
        { id: 'halt-distant', signal: true, text: 'Avviso di fermata', info: 'Prima del cartello di fermata ce n\'è sempre almeno uno.', tags: signalTags('stop_distant', 'IT:HALT', 'sign'), fields: ['haltStripes', 'km'] },
        { id: 'halt-size', signal: true, text: 'Fermata per lunghezza del treno', info: 'Cartelli nuovi, in metri. Su un palo possono esserci insieme la fermata e gli avvisi.', tags: [], fields: ['size', 'sizeNext'], notes: needsNumber('size', 'sizeNext') },
        { id: 'halt-cars', signal: true, text: 'Fermata per numero di carrozze', info: 'Cartelli vecchi, a quattro riquadri. Si leggono in senso orario da quello in basso a sinistra.', tags: [], fields: ['cars', 'carsNext'], notes: needsNumber('cars', 'carsNext') },
        { id: 'halt-model', signal: true, text: 'Fermata per modello di treno', tags: signalTags('stop', 'IT:HALT:MODEL', 'sign'), fields: ['model'] },
        { id: 'halt-system', signal: true, text: 'Limite di fermata SCMT o SCC', info: generic, tags: [['railway:signal:stop:form', 'sign']], fields: ['system'] },
        { id: 'route-board', signal: true, text: 'Tabella direzionale', info: 'Per bivi e stazioni di diramazione. Separa le destinazioni con |, anche quando una direzione manca: 2 barre per tre direzioni, 4 per cinque.', tags: signalTags('route', 'IT:ROUTE', 'sign'), fields: ['destinations'], notes: v => /^[^|]*(\|[^|]*){2}$|^[^|]*(\|[^|]*){4}$/.test(v.destinations || '||') ? [] : ['Le barre | devono essere 2 oppure 4.'] },
        { id: 'pl-sign', signal: true, text: 'Tabella PL', info: 'Il tag è quello del wiki. La mappa OpenRailwayMap per ora disegna questo cartello solo con railway:signal:crossing=IT:PL.', tags: signalTags('crossing_info', 'IT:PL', 'sign'), fields: ['km'] },
        { id: 'milestone', where: 'Su un nodo accanto al binario', text: 'Cippo chilometrico', tags: [['railway', 'milestone'], ['railway:milestone', 'IT:STD']], fields: ['position', 'km'] },
        { id: 'milestone-av', where: 'Su un nodo accanto al binario', text: 'Cippo AV/AC', info: 'Chilometri sopra, ettometri sotto.', tags: [['railway', 'milestone'], ['railway:milestone', 'IT:AV']], fields: ['position', 'km'] },
        { id: 'exit', signal: true, text: 'Posto di esodo', info: 'Uscita di emergenza sulle linee ERTMS.', tags: signalTags('emergency', 'IT:ERTMS:HALT', 'sign'), fields: ['exit'] },
        { id: 'exit-distant', signal: true, text: 'Avviso di posto di esodo', tags: signalTags('emergency_distant', 'IT:ERTMS:HALT', 'sign'), fields: ['exitNext'] },
        { id: 'summit', signal: true, text: 'Culmine', info: `In cima a una salita forte. ${generic}`, tags: signalTags('slope', 'IT:CULMINE', 'sign'), fields: ['km'] },
        { id: 'rocks', signal: true, text: 'Caduta massi', info: generic, tags: signalTags('hazard', 'IT:ROCK_FALL', 'sign'), fields: ['km'] },
        { id: 'torches', signal: true, text: 'Deposito torce', info: `Torce per l'illuminazione di emergenza, in galleria. ${generic}`, tags: signalTags('emergency', 'IT:TORCHES', 'sign'), fields: ['km'] }
    ]
};

if (typeof module !== 'undefined') module.exports = { LAMPS, ASPECTS, SYMBOLS, CATEGORIES, EXTRAS, SPEEDS, PLATES, PLATE_ROLES, EXAMPLES, SWITCHES, SWITCH_PARTS, FIELDS, COMPONENTS };
