// Scheda «Riconoscere sul posto»: come sono fatti gli apparecchi, che cosa vogliono dire e con che cosa si confondono.

// Foto di Wikimedia Commons, ritagliate e ridotte: [file, autore, licenza, luogo].
const PHOTOS = {
    cassa: ['Elektrischer_Weichenantrieb_in_Italien.jpg', 'Haraldmmueller', 'by-sa/4.0', 'Fornaci di Barga'],
    'fascia-si': ['L08_093_Bf_Noci,_Weichenantrieb.jpg', 'Falk2', 'by-sa/4.0', 'Noci'],
    'fascia-no': ['Deviatoio_su_rete_Trenitalia_(crop_2).jpg', 'Al*from*Lig', 'by-sa/4.0', ''],
    indicatore: ['Elektrischer_Weichenantrieb_in_Italien.jpg', 'Haraldmmueller', 'by-sa/4.0', 'Fornaci di Barga'],
    numero: ['Railway_Switch_with_ref_15a.jpg', 'GioPera06', 'by/4.0', ''],
    resistenze: ['J24_205_51_Bf_Leipzig_Hbf,_W_54,_Zungenheizung.jpg', 'Falk2', 'by-sa/4.0', 'Lipsia, Germania'],
    leva: ['Macaco_ferroviario_(3).jpg', 'VincentLR', 'by-sa/4.0', 'Misterbianco'],
    chiave: ['I07_899_Hakenverschluss_und_Riegelschloss.jpg', 'Falk2', 'by-sa/4.0', 'Valdaora'],
    elettrico: ['Railroad_switch_electrical_clamping_mechanism.jpg', 'I.sorry', 'by-sa/3.0', ''],
    'picchetto-giunto': ['Low_shunting_signal,_directions_and_switch.jpg', 'GioPera06', 'by/4.0', ''],
    'picchetto-limite': ['Stazione_ferroviaria_di_Contigliano_-_dal_PL_01.jpg', 'Alessandro Antonelli', 'by/3.0', 'Contigliano'],
    traversa: ['Limit_marker.jpg', 'GioPera06', 'by/4.0', ''],
    giunto: ['C01_040_Isolierstoß.jpg', 'Falk2', 'by-sa/4.0', 'Finlandia'],
    boa: ['Eurobalise_at_Ripafratta_train_station.jpg', 'DnaX', 'by-sa/4.0', 'Ripafratta'],
    rtb: ['RTA_Defect_Detector.jpg', 'BBT609', 'by-sa/4.0', 'Florida, Stati Uniti'],
    laser: ['CrossingSafety_07g4838.jpg', 'ISAKA Yoji (cory)', 'by/2.1/jp', 'Giappone'],
    pl: ['Un_passaggio_a_livello_automatico_di_tipo_italiano.jpg', 'VincentLR', 'by-sa/4.0', 'Ferrovia Circumetnea'],
    cartello: ['Stazione_ferroviaria_di_Terria_-_cartello_PL.jpg', 'Alessandro Antonelli', 'by/3.0', 'Terria'],
    suoneria: ['Zeleznicni_prejezd_pisa.jpg', 'Petr Sporer', 'by-sa/3.0', 'Pisa'],
    // Per le voci del catalogo.
    inglese: ['Doppelkreuzungsweiche.jpeg', 'LosHawlos', 'by-sa/3.0', ''],
    comunicazione: ['L07_862_Bf_Nardò_Centrale,_doppelte_Gleisverbindung.jpg', 'Falk2', 'by-sa/4.0', 'Nardò'],
    dischetto: ['Mh_eisenbahnweiche_mit_handhebel.jpeg', 'LosHawlos', 'by-sa/3.0', 'Viernheim, Germania'],
    marmotta: ['Low_shunting_signal,_directions_and_switch.jpg', 'GioPera06', 'by/4.0', ''],
    sella: ['Ablaufberg_Rangierbahnhof_Osnabrück.jpg', 'Ramsch', 'by-sa/4.0', 'Osnabrück, Germania'],
    scalo: ['Scalo_merci_stazione_Cuneo_17-08-2022_a.jpeg', 'Vale93b', 'by-sa/3.0', 'Cuneo'],
    corsa: ['Monza-via-Osculati-passaggio-livello-Monza-Lecco-.jpg', 'Albertomos', 'mark/1.0', 'Monza'],
    semplice: ['Ferrovia_Siena_-_Grosseto.jpg', 'Giovanni', 'by-sa/4.0', 'Linea Siena-Grosseto'],
    paraurti: ['Un_paraurti_ferroviario_per_lo_scartamento_ridotto_italiano.jpg', 'VincentLR', 'by-sa/4.0', ''],
    pedale: ['Rail_treadle.jpg', 'Signalhead', 'by-sa/3.0', 'Regno Unito'],
    'pl-mano': ['Passaggio_a_livello_italiano,_con_azionamento_manuale.jpg', 'VincentLR', 'by-sa/4.0', ''],
    'pl-luci': ['La_segnaletica_luminosa_e_la_barriera_di_un_passaggio_a_livello_automatico_di_tipo_italiano.jpg', 'VincentLR', 'by-sa/4.0', ''],
    'leva-terra': ['Hopwood_Ground_Frame_at_Heywood_East_Lancashire_Railway_(1).jpg', 'David Ingham', 'by-sa/2.0', 'Heywood, Inghilterra'],
    scarpa: ['Derailed_train_car_and_locked_derailer.jpeg', 'Peter Rippe', 'zero/1.0', ''],
    'scarpa-due': ['I12_050_Gleissperre.jpg', 'Falk2', 'by-sa/3.0', 'Jar, Norvegia'],
    telefono: ['Varberg_enkelspår_3.jpg', 'Flygklubben', 'by-sa/4.0', 'Varberg, Svezia'],
    fv: ['Siracusa_-_stazione_ferroviaria_-_fabbricato_viaggiatori_-_esterno.jpg', 'Azotoliquido', 'by-sa/3.0', 'Siracusa'],
    cabina: ['Verbania-Pallanza_staz_ferr_cabina.JPG', 'Arbalete', 'by-sa/4.0', 'Verbania-Pallanza'],
    marciapiede: ['Stazione_di_Trento_Nord.JPG', 'CristianNX', 'by-sa/3.0', 'Trento Nord'],
    piattaforma: ['Turntable_of_Railroad_001.jpg', 'Gnsin', 'by-sa/3.0', 'Nagoya, Giappone'],
    sagoma: ['Loading_gauge_at_Moccone.jpg', 'kitmasterbloke', 'by/2.0', 'Moccone'],
    cancello: ['Loading_gauge_at_Moccone.jpg', 'kitmasterbloke', 'by/2.0', 'Moccone'],
    pesa: ['Gleiswaage_im_Bahnhof_Seebrugg.jpg', 'Florian Jesse', 'zero/1.0', 'Seebrugg, Germania'],
    cippo: ['Moimacco_cippo_chilometrico_11+000_20120415.jpg', 'Moliva', 'by-sa/3.0', 'Moimacco'],
    'linea-aerea': ['Tratto_di_ferrovia_vicino_casa,_nei_pressi_della_stazione_di_Rovigo_01.jpg', 'Threecharlie', 'by-sa/4.0', 'Rovigo']
};

// Che cosa si vede, e la scheda da leggere.
const DOUBTS = [
    ['Una scatola di fianco agli aghi', 'Se ha aste che vanno verso gli aghi è la cassa di manovra. Se ha solo cavi ed è su un blocchetto di cemento, è la cassetta dei cavi: non si mappa.', 'motore'],
    ['Una riga rossa sul coperchio della cassa', 'Deviatoio intallonabile. Un\'etichetta gialla con un numero è invece solo il nome del deviatoio.', 'fascia-rossa'],
    ['Qualcosa di piatto o di giallo tra le due rotaie', 'Una placca su una traversa è una boa. Una scatola tra gli aghi, qualche metro dopo la punta, con un\'asta che li unisce, è il DCF. Una traversa di acciaio alla punta contiene la cassa di manovra.', 'dcf'],
    ['Una scatoletta attaccata alla rotaia', 'Con il buco per la chiave è un fermadeviatoio. Con dei cavi, lungo il binario e lontano dagli scambi, è un pedale. Due piastre imbullonate con una fessura in mezzo sono un giunto isolante.', 'fermadeviatoio-chiave'],
    ['Una luce blu', 'Una sola, sopra un numero su fondo giallo, riguarda un deviatoio. Due luci blu sono il segnale di avvio, per la partenza di un treno.', 'luce-blu'],
    ['Un paletto colorato basso', 'Conta la forma della testa: a scalpello, a piramide o a punta. Poi contano i colori.', 'picchetti'],
    ['Una telecamera al passaggio a livello', 'Da sola non basta per dire PAI-PL né per dire che un operatore controlla: cerca il sensore e i paletti con il triangolo di metallo.', 'pai-pl']
];

// open: dove si trova nel generatore, set: i campi da riempire. variants: casi con tag diversi nella stessa scheda. artFirst: il disegno prima delle foto. I tag proposti non sono documentati dal wiki.
const RECOGNIZE = [
    { title: 'Sul deviatoio', items: [
        { id: 'motore', title: 'Cassa di manovra, il motore', photos: [['cassa', 'La cassa grande muove gli aghi. A sinistra la cassetta dei cavi e l\'indicatore.']],
            look: 'Una cassa di metallo grande come una valigia, di fianco alla punta degli aghi, con le aste che passano sotto la rotaia.',
            means: 'Il deviatoio ha la manovra elettrica. Senza cassa e con una leva, è a mano.',
            example: 'Accanto al marciapiede vedi una cassa grigia con D1 e due aste verso gli aghi: è il motore del deviatoio 1.',
            confuse: 'La cassetta su un blocchetto di cemento lì accanto contiene solo i cavi. Alcuni deviatoi veloci hanno la manovra oleodinamica, con più attuatori lungo gli aghi.',
            tags: ['railway:switch:electric=yes'], open: { tab: 'deviatoi', part: 'drive-trail' } },
        { id: 'in-traversa', title: 'Manovra in traversa', art: 'sleeper', caption: 'Schema visto dall\'alto. La cassa è dentro la prima traversa.',
            look: 'Alla punta degli aghi una traversa è di acciaio, cava e con un coperchio. Di fianco al binario non c\'è nessuna cassa.',
            means: 'È una manovra elettrica come le altre, ma dentro la traversa.',
            example: 'Lo scambio si muove da solo ma accanto non c\'è niente. Vicino alla punta degli aghi una traversa ha un coperchio di acciaio e dei cavi: il motore è lì.',
            confuse: 'Se non vedi la cassa, prima di scrivere che lo scambio è a mano cerca una leva. Se non c\'è nemmeno quella, guarda la prima traversa.',
            tags: ['railway:switch:electric=yes'], open: { tab: 'deviatoi', part: 'drive-trail' } },
        { id: 'dcf', title: 'DCF, dispositivo contatto funghi', art: 'dcf', caption: 'Schema visto dall\'alto, non in scala. In alto a sinistra la cassa di manovra.',
            look: 'Una scatola ottagonale grigio-verde tra le rotaie, con due coperchi gialli ai lati e un\'asta che unisce i due aghi. È circa alla nona traversa dalla punta, quasi 6 metri dopo.',
            means: 'Controlla che gli aghi siano a posto anche lontano dalla punta, dove la ruota potrebbe toccare quello aperto. È sui deviatoi più lunghi e più veloci.',
            example: 'Un sasso resta tra ago e rotaia, 6 metri dopo la punta. La punta è chiusa bene, ma il DCF se ne accorge e il segnale resta rosso.',
            confuse: 'Insieme al DCF c\'è un secondo controllo, prima lungo il binario: una scatola gialla lunga tra le rotaie (rilevatore di posizione aghi) oppure due scatole all\'esterno delle rotaie (scatole di controllo). Una placca piatta su una traversa, senza aste, è invece una boa.',
            proposed: ['railway:switch:position_detection=yes'], open: { tab: 'deviatoi', part: 'dcf' },
            source: ['Le foto del DCF nella presentazione di RFI', 'https://www.cifi.it/UplDocumenti/Trieste21092021/3-Cher.pdf'] },
        { id: 'fascia-rossa', wide: true, title: 'Fascia rossa sulla cassa', photos: [['fascia-si', 'Con la fascia: intallonabile'], ['fascia-no', 'Senza fascia: tallonabile']],
            look: 'Una riga rossa dipinta su tutto il coperchio, parallela al binario.',
            means: 'Il deviatoio è intallonabile: se una ruota arriva dal ramo sbagliato e forza gli aghi, può romperli. Senza fascia è tallonabile, cioè gli aghi si possono spostare senza danni.',
            example: 'In uscita il deviatoio 1b ha la riga rossa e lo scambio 3a, sul binario di manovra, no: solo il primo è intallonabile.',
            confuse: 'La fascia c\'è sia sui deviatoi sempre intallonabili sia su quelli resi tali a comando: dalla sola fascia non si distinguono. Sul piano i primi sono un rettangolo tutto nero, gli altri uno nero a metà.',
            proposed: ['railway:switch:trailable=no'], open: { tab: 'deviatoi', part: 'drive-notrail' } },
        { id: 'luce-blu', title: 'Luce blu con il numero', art: 'blue', caption: 'La luce e la tabella con il numero',
            look: 'Una luce blu sullo stesso sostegno di una tabella gialla con il numero del deviatoio.',
            means: 'Dice al macchinista se lo scambio con quel numero è pronto per il suo treno. Accesa fissa vuol dire due cose insieme: gli aghi sono arrivati fino in fondo e l\'impianto lo conferma (il «controllo» del deviatoio), e sono girati verso il binario scelto per quel treno (l\'«itinerario»). Spenta vuol dire che manca almeno una delle due.',
            example: 'Un treno deve andare al binario 2 passando sul deviatoio 25a. Se gli aghi sono girati verso il binario 2 e ben chiusi, la luce è accesa. Se sono ancora girati verso il binario 1, o un sasso li tiene un po\' aperti, la luce è spenta. Da che parte sono girati lo dice l\'indicatore da deviatoio, non la luce.',
            confuse: 'Due luci blu affiancate sono il segnale di avvio. La sola tabella con il numero, senza luce, è molto più comune e dà soltanto il nome.',
            tags: ['railway=signal', 'railway:signal:switch=yes', 'railway:signal:switch:form=light'], open: { tab: 'cartelli', id: 'switch-light' } },
        { id: 'numero', title: 'Numero del deviatoio', photos: [['numero', 'Deviatoio 15a']],
            look: 'Una tabella gialla con un numero nero, oppure il numero dipinto sulla cassetta dei cavi o sulla cassa.',
            means: 'È il nome del deviatoio. Le lettere a e b indicano di solito due deviatoi che si muovono insieme.',
            example: 'Sulla cassa c\'è scritto D 15A e sulla tabella 15a: è lo stesso deviatoio, e il tag è ref=15a.',
            confuse: 'Una D davanti al numero sta per deviatoio e non fa parte del nome.',
            tags: ['railway=switch', 'ref=15a'] },
        { id: 'riscaldamento', title: 'Riscaldamento', photos: [['resistenze', 'Le resistenze lungo le rotaie e gli aghi']],
            look: 'Barre sottili o tubi fissati lungo il fianco delle rotaie, vicino agli aghi, con cavi o tubi che vanno verso un armadio.',
            means: 'Il deviatoio è riscaldato, così neve e ghiaccio non bloccano gli aghi. Sul piano è lo zigzag.',
            example: 'Dopo una nevicata tutto è bianco, tranne lo spazio tra gli aghi e le rotaie.',
            confuse: 'Un solo cavo saldato alla rotaia serve al circuito di binario o alla trazione elettrica.',
            tags: ['railway:switch:heated=yes'], open: { tab: 'deviatoi', part: 'heating' } },
        { id: 'indicatore', wide: true, title: 'Indicatore da deviatoio', photos: [['indicatore', 'Il cubo con la freccia, tra la cassetta dei cavi e la cassa di manovra']], art: 'indicator', caption: 'Le facce dell\'indicatore',
            look: 'Un cubo nero con una figura bianca, che cambia con la posizione degli aghi: striscia verticale per il dritto, freccia per il ramo deviato. Il SID ha le stesse figure ma è una cassetta luminosa che non gira, accesa quando gli aghi sono a posto.',
            means: 'Dice per quale ramo è disposto il deviatoio. Se la faccia verso i due rami mostra una striscia verticale accanto a strisce orizzontali, il deviatoio è intallonabile. Il SID si trova con il DCF e con la manovra oleodinamica.',
            example: 'Il cubo mostra una freccia verso sinistra: il treno prenderà il ramo di sinistra. Quando il deviatoio torna per il dritto, mostra una striscia verticale.',
            confuse: 'Un segnale basso di manovra ha luci bianche o rosse e vale per i treni, non per gli aghi.',
            tags: ['railway=signal', 'railway:signal:switch=yes', 'railway:signal:switch:form=sign'], open: { tab: 'deviatoi', part: 'trail' } }
    ] },
    { title: 'Leve e chiavi', items: [
        { id: 'leva', title: 'Leva di manovra a mano', photos: [['leva', 'La leva con il contrappeso, detta anche macaco']],
            look: 'Una leva con un contrappeso a disco e una maniglia, su un cavalletto accanto agli aghi.',
            means: 'Il deviatoio si sposta a mano, sul posto.',
            example: 'In un piccolo scalo il manovratore solleva il contrappeso e lo porta dall\'altra parte: gli aghi si spostano verso il binario di carico.',
            confuse: 'Una leva pieghevole o una manovella sulla cassa di manovra serve solo in caso di guasto: il deviatoio resta elettrico.',
            tags: ['railway:switch:electric=no', 'railway:local_operated=yes'], open: { tab: 'deviatoi', part: 'lever' } },
        { id: 'fermadeviatoio-chiave', title: 'Fermadeviatoio a chiave', photos: [['chiave', 'La serratura è fissata alla rotaia, vicino alla punta dell\'ago']],
            look: 'Una scatoletta di metallo contro la rotaia, vicino alla punta degli aghi, con il buco per la chiave e spesso un numero.',
            means: 'Tiene l\'ago fermo contro la rotaia. La chiave esce solo quando l\'ago è bloccato, così chi ha la chiave sa che lo scambio è sicuro.',
            example: 'Per entrare nel raccordo l\'agente chiede la chiave 12 in stazione, apre la serratura e solo allora può girare lo scambio.',
            confuse: 'Una serratura sul fianco della cassa di manovra è un\'altra cosa: sblocca la manovra a mano. Un morsetto a vite sull\'ago è temporaneo e non si mappa.',
            tags: ['railway:local_operated:lockable=yes'], proposed: ['railway:switch:lock=key'], open: { tab: 'deviatoi', part: 'lock-key' } },
        { id: 'fermadeviatoio-elettrico', title: 'Fermadeviatoio elettrico', photos: [['elettrico', 'La cassetta con scritto F.S. 55, a destra della leva']],
            look: 'Una cassetta di metallo contro la rotaia, alla punta degli aghi, con un cavo. Spesso accanto c\'è una leva a mano.',
            means: 'Lo scambio si gira a mano, ma solo quando il posto di comando lo sblocca.',
            example: 'Allo scambio 63A il manovratore chiama la stazione. Quando la cassetta si sblocca, gira lo scambio con la leva.',
            confuse: 'È più piccola di una cassa di manovra e non ha aste che spingono gli aghi.',
            proposed: ['railway:switch:lock=electric'], open: { tab: 'deviatoi', part: 'lock-electric' } },
        { id: 'unita-bloccabile', wide: true, title: 'Unità bloccabile e trasmettichiave', art: 'keybox', caption: 'Schema: i particolari cambiano da un modello all\'altro',
            look: 'Un armadietto vicino allo scambio, con uno sportello. Dentro ci sono la chiave, una lampada e un pulsante sigillato.',
            means: 'Custodisce la chiave per muovere lo scambio a mano o per aprire il fermadeviatoio. Il posto di comando decide quando si può prendere. Il trasmettichiave è fatto di due apparecchi collegati: uno al posto di comando e uno vicino allo scambio.',
            example: 'Il motore dello scambio 10 è guasto. La stazione sblocca l\'armadietto, e l\'agente prende la chiave per girarlo con la manovella.',
            confuse: 'Da fuori sembra un armadio qualsiasi. Lo dicono la sigla sullo sportello o il piano, dove è un simbolo con il numero della chiave.',
            proposed: ['railway=key_switch'], open: { tab: 'impianti', id: 'keybox' } }
    ] },
    { title: 'Paletti e apparecchi sul binario', items: [
        { id: 'picchetti', wide: true, title: 'Picchetti colorati', photos: [['picchetto-giunto', 'Testa a scalpello, con una faccia rossa'], ['picchetto-limite', 'Rosso, bianco e grigio, vicino a uno scambio']],
            look: 'Paletti alti poche decine di centimetri, di fianco al binario. La forma della testa e i colori dicono che cosa segnalano.',
            means: 'I primi tre indicano un apparecchio sul binario. Gli ultimi due sono punti di riferimento per chi muove i treni.',
            example: 'Un paletto con la testa gialla e rossa accanto al binario 2: lì c\'è un giunto isolante, anche se tra le rotaie non lo vedi bene.',
            confuse: 'Per i primi tre il tag va sull\'apparecchio, cioè sul nodo del binario. Per gli ultimi due va sul punto del binario accanto al paletto.',
            variants: [
                { art: 'joint', title: 'Giallo e rosso, a scalpello', means: 'Giunto isolante. Il rosso è dalla parte della rotaia isolata.', example: 'Accanto a un segnale di partenza, dove finisce il circuito del binario.',
                    tags: ['railway=vacancy_detection', 'railway:vacancy_detection=insulated_rail_joint'], open: { tab: 'impianti', id: 'joint-one' } },
                { art: 'axles', title: 'Azzurro, rosso e grigio', means: 'Contaassi: conta le ruote che entrano ed escono da un tratto.', example: 'Entrano 40 assi e ne escono 40: il tratto è libero.',
                    tags: ['railway=vacancy_detection', 'railway:vacancy_detection=axle_counter'] },
                { art: 'crossing', title: 'Azzurro e grigio', means: 'Pedali che comandano un passaggio a livello automatico.', example: 'Il treno ci passa sopra e un chilometro più avanti le barriere cominciano a scendere.',
                    proposed: ['railway=vacancy_detection', 'railway:vacancy_detection=treadle'], open: { tab: 'impianti', id: 'pedal' } },
                { art: 'lock', title: 'Rosso, bianco e grigio', means: 'Vicino a uno scambio telecomandato: la locomotiva ci porta oltre il primo asse, senza arrivare agli aghi, quando lo scambio va controllato o mosso a mano.', example: 'Lo scambio non risponde: il treno si ferma con il primo asse oltre il paletto, e l\'agente lo gira a mano.',
                    proposed: ['railway=signal', 'railway:signal:stop=yes', 'railway:signal:stop:form=sign', 'railway:signal:stop:type=switch_lock'] },
                { art: 'shunting', title: 'Strisce bianche e nere, a punta', means: 'Limite delle manovre in stazione.', example: 'Una locomotiva che cambia binario si ferma qui, circa 100 metri prima della protezione.',
                    tags: ['railway=signal', 'railway:signal:shunting=IT:PLIM', 'railway:signal:shunting:form=sign'], open: { tab: 'manovra', id: 'stake' } }
            ] },
        { id: 'traversa-limite', title: 'Traversa limite', photos: [['traversa', 'Le traverse bianche tra i binari che si uniscono']],
            look: 'Una traversa bianca appoggiata tra due binari che si avvicinano.',
            means: 'Un veicolo fermo oltre la traversa, verso lo scambio, può essere urtato da chi passa sull\'altro binario.',
            example: 'Un vagone fermo sul binario 3 deve stare tutto prima della traversa bianca, altrimenti il treno sul binario 2 lo urta.',
            confuse: 'Il segnale nero più dietro nella foto è un segnale basso, con un tag suo.',
            tags: ['railway=signal', 'railway:signal:fouling_point=yes', 'railway:signal:fouling_point:form=sign'], open: { tab: 'deviatoi', part: 'limit' } },
        { id: 'giunto-isolante', title: 'Giunto isolante', photos: [['giunto', 'Le due rotaie sono unite da piastre isolanti']],
            look: 'Due piastre imbullonate alla rotaia e, in mezzo, una fessura con un foglio di materiale isolante. Ai lati ci sono spesso dei cavi.',
            means: 'Divide due circuiti di binario, che sentono dove si trova un treno.',
            example: 'Accanto alla partenza del binario 1: quando il primo asse supera il giunto, il segnale torna rosso.',
            confuse: 'Un giunto normale ha le stesse piastre ma nessun isolante, e spesso un cavetto che collega le due rotaie.',
            tags: ['railway=vacancy_detection', 'railway:vacancy_detection=insulated_rail_joint'], open: { tab: 'impianti', id: 'joint-one' } },
        { id: 'boa', wide: true, title: 'Boe SCMT, una o due', photos: [['boa', 'Una boa fissata alla traversa']], art: 'balises', caption: 'Schema: una coppia accanto al suo segnale. Quella con il cavo è commutata.',
            look: 'Una placca piatta, gialla o chiara, al centro di una traversa. Di solito sono due, a circa 3 metri una dall\'altra: insieme formano un punto informativo (PI).',
            means: 'Trasmette dati al treno che passa sopra, per controllarne la velocità. Quella con il cavo (commutata) cambia con il segnale, quella senza cavo (fissa) dice sempre la stessa cosa.',
            example: 'Due placche vicino al segnale di protezione, e una ha il cavo: dicono al treno se il segnale è rosso, e se non frena lo ferma il sistema.',
            confuse: 'Non ha aste né parti che si muovono, a differenza del DCF. Una linea con le boe può avere SCMT o ETCS: la boa da sola non lo dice.',
            extra: ['Per quale verso valgono', 'Dalle placche non si vede: il verso è nei dati che trasmettono. Lo dice il piano, con la punta del simbolo. Sul posto l\'indizio è il cavo: se la coppia è a pochi metri da un segnale, vale per i treni che vedono quel segnale. Se non sei sicuro, non scrivere il verso. Due coppie vicine sono due punti informativi, ognuno con il suo.'],
            tags: ['railway:scmt=yes'], proposed: ['railway=balise_group', 'balise_count=2', 'railway:balise:switchable=yes', 'railway:balise:direction=forward'],
            note: 'railway:scmt va sulla way del binario. Gli altri vanno su un solo nodo, a metà tra le due boe; forward è il verso in cui è disegnata la way, backward quello opposto.', open: { tab: 'impianti', id: 'balise', set: { baliseKind: 'switchable;fixed' } } },
        { id: 'rtb', title: 'Rilevatore di boccole calde (RTB)', photos: [['rtb', 'I sensori accanto alle rotaie e l\'armadio']],
            look: 'Piccole teste di misura accanto alle rotaie, collegate a un armadio o a un casotto a lato della linea.',
            means: 'Misura la temperatura delle boccole e dei freni mentre il treno passa, e avvisa se sono troppo calde.',
            example: 'Un treno merci ha una boccola a 100 gradi: il rilevatore avvisa, e il treno si ferma alla stazione dopo.',
            confuse: 'Il cartello PVB dice dove un treno si ferma per far controllare le boccole: non è il rilevatore.',
            tags: ['railway=defect_detector', 'defect_detector:hot_box=yes'] }
    ] },
    { title: 'Passaggi a livello', items: [
        { id: 'pai-pl', wide: true, title: 'PAI-PL, rileva gli ostacoli', art: 'paipl', artFirst: true, caption: 'Schema della versione con il radar', photos: [['laser', 'Un sensore laser montato in alto. È un modello giapponese, solo come esempio']],
            look: 'Con il radar: una scatola grigia con due finestre scure su un paletto alto circa un metro, a lato dell\'attraversamento, e dall\'altra parte paletti sottili con un piccolo triangolo di metallo. Con il laser: una scatola su un palo. Accanto ci sono un armadio e spesso una telecamera.',
            means: 'La sigla sta per Protezione Automatica Integrativa. Quando le barriere sono chiuse controlla che sui binari non sia rimasto niente. Solo dopo il treno ha il via libera.',
            example: 'Un\'auto resta chiusa tra le barriere. Il radar la vede e il segnale per il treno resta rosso.',
            confuse: 'Con la sola televisione (TVCC) c\'è una telecamera ma nessun sensore, e chi controlla è una persona davanti a uno schermo: crossing:supervision=camera. Le telecamere del traffico o contro i vandali non c\'entrano.',
            tags: ['crossing:supervision=automatic'], open: { tab: 'impianti', id: 'lc-electric', set: { paipl: true } },
            source: ['Foto della versione con il radar, sul sito del costruttore', 'https://www.generalecostruzioniferroviarie.com/en/business-units/signalling/pai-pl-lcp-system'] },
        { id: 'barriere', title: 'Barriere e luci stradali', photos: [['pl', 'Barriere alzate, con le luci per la strada']],
            look: 'Conta i bracci e guarda se, da chiusi, coprono tutta la strada o solo metà. Guarda se c\'è la luce rossa per le auto.',
            means: 'Un braccio che copre tutta la strada è full. Metà strada, solo in entrata, è half. Quattro bracci, in entrata e in uscita, sono double_half.',
            example: 'Due bracci, uno per lato, che chiudono solo la metà destra della strada, con la luce rossa accanto: sono semibarriere.',
            confuse: 'Dalle barriere non si vede chi le comanda. crossing:activation=automatic si può scrivere solo se lo dice un piano, o se vicino ai binari ci sono i picchetti azzurri e grigi dei pedali.',
            tags: ['railway=level_crossing', 'crossing:barrier=full', 'crossing:light=yes'], open: { tab: 'impianti', id: 'lc-lights' } },
        { id: 'suoneria', title: 'Suoneria', photos: [['suoneria', 'La campana con le palette, accanto alla barriera']],
            look: 'Una campana su un paletto accanto alla barriera. Quelle vecchie hanno palette bianche e rosse che girano.',
            means: 'Suona quando le barriere si abbassano.',
            example: 'Suona una campana e subito dopo i bracci cominciano a scendere.',
            confuse: 'Un altoparlante su un palo della stazione serve per gli annunci.',
            tags: ['crossing:bell=yes'] },
        { id: 'cartello-pl', title: 'Cartello con i numeri di emergenza', photos: [['cartello', 'Chilometro e numeri da chiamare']],
            look: 'Un cartello bianco e rosso sul passaggio a livello, con il chilometro e uno o più numeri di telefono.',
            means: 'Dice chi chiamare se un veicolo resta bloccato, e dà la progressiva esatta del passaggio a livello.',
            example: 'Sul cartello c\'è scritto km 201+806: il tag è railway:position:exact=201.806.',
            confuse: 'Il cartello è una foto utile per OSM: il chilometro è più preciso di quello misurato sulla mappa.',
            tags: ['railway:position:exact=201.806', 'emergency:phone=+39 …'], open: { tab: 'impianti', id: 'lc-electric' } }
    ] }
];

// ---- Disegni degli apparecchi senza una foto libera ----

// Uno scambio visto dall'alto, con la punta a sinistra. Le traverse sono ogni 20 unità, la prima a x=40.
const sleeperAt = n => 20 + 20 * n;
const drawTop = (over, first = '#b9b3a8') => {
    const line = (d, color, width) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
    return Array.from({ length: 13 }, (_, i) => `<path d="M${15 + 20 * i} 48h10v${74 + Math.max(0, i - 6) * 5}h-10Z" fill="${i === 1 ? first : '#b9b3a8'}"/>`).join('') +
        line('M0 60H280M0 110H60Q190 112 280 146', '#5b4a40', 4) + line('M40 106Q150 110 280 110M40 64Q170 68 280 96', '#8a5a44', 3) + over;
};
const label = (x, y, text, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="10" text-anchor="${anchor}" fill="#141412">${text}</text>`;
const pointer = d => `<path d="${d}" fill="none" stroke="#141412" stroke-width=".8"/>`;
const machine = '<path d="M36 40V104M44 40V104" stroke="#a2392e" stroke-width="2.5"/><rect x="22" y="16" width="38" height="26" rx="3" fill="#c9cdd0" stroke="#4d5256"/>';
const block = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#141412" stroke-width=".8"/>`;
const word2 = (x, y, a, b) => label(x, y, a) + label(x, y + 11, b);

// Un picchetto: le fasce di colore dall'alto in basso dentro la sua sagoma.
let clips = 0;
const post = (x, outline, bands) => {
    const id = `post-${clips++}`;
    return `<clipPath id="${id}"><path d="${outline}"/></clipPath><g transform="translate(${x} 0)"><g clip-path="url(#${id})">${bands}</g><path d="${outline}" fill="none" stroke="#141412" stroke-width="1.2"/></g>`;
};
const bands = (...colors) => colors.map((c, i) => `<rect x="-10" y="${10 + i * 70 / colors.length}" width="20" height="${70 / colors.length + .5}" fill="${c}"/>`).join('');
const CHISEL = 'M-9 80V24L0 12 9 24V80Z', PYRAMID = 'M-9 80V22L0 12 9 22V80Z', SPIKE = 'M-9 80V34L0 10 9 34V80Z', FLAT = 'M-9 80V14H9V80Z';

const POST_ART = {
    joint: () => post(0, CHISEL, '<rect x="-10" y="10" width="10" height="70" fill="#f2c81b"/><rect y="10" width="10" height="70" fill="#d5302a"/>'),
    axles: () => post(0, PYRAMID, bands('#58a9dc', '#d5302a', '#9aa0a3')),
    crossing: () => post(0, PYRAMID, bands('#58a9dc', '#9aa0a3')),
    lock: () => post(0, FLAT, bands('#d5302a', '#fff', '#9aa0a3')),
    shunting: () => post(0, SPIKE, bands('#fff', '#141412', '#fff', '#141412', '#fff'))
};
const RECOGNIZE_ART = {
    sleeper: () => svg('0 0 280 170', drawTop('<path d="M31 34h18v92h-18Z" fill="#c9cdd0" stroke="#4d5256"/><path d="M40 74V96" stroke="#a2392e" stroke-width="3"/>' +
        pointer('M52 40 84 28') + label(88, 26, 'traversa di acciaio con la cassa', 'start') + label(40, 146, 'punta')), 'Scambio con la manovra dentro la prima traversa'),
    dcf: () => {
        const x = sleeperAt(9), y = 93;
        return svg('0 0 280 170', drawTop(machine +
            `<path d="M${x} 82V110" stroke="#a2392e" stroke-width="2.5"/>` + block(x - 17, y - 5, 7, 10, '#e8c21c') + block(x + 10, y - 5, 7, 10, '#e8c21c') +
            `<path d="M${x - 5} ${y - 11}h10l5 6v10l-5 6h-10l-5-6v-10Z" fill="#7f8f80" stroke="#141412"/>` +
            pointer(`M${x} 80V42`) + label(x, 24, 'DCF') + label(x, 36, '9ª traversa') +
            block(sleeperAt(6) - 8, 40, 16, 10, '#e8c21c') + block(sleeperAt(6) - 8, 124, 16, 10, '#e8c21c') + pointer(`M${sleeperAt(6)} 135V146`) + label(sleeperAt(6), 157, 'secondo controllo') + label(40, 146, 'punta')),
        'Scambio con il DCF tra le rotaie');
    },
    indicator: () => {
        const bar = '<path d="M-3-14H3V14H-3Z"/>', arrow = '<path d="M-14 0-1-12V-5H13V5H-1V12Z"/>', heel = '<path d="M-12-14H-6V14H-12ZM-1-14H13V-9H-1ZM-1-4.5H13V.5H-1ZM-1 5H13V10H-1Z"/>';
        return svg('0 0 280 82', [[35, bar, 'dritto', ''], [105, arrow, 'ramo', 'deviato'], [175, heel, 'intallonabile,', 'dai due rami'], [245, bar, 'SID,', 'luminoso']].map(([x, art, a, b], i) =>
            `<g transform="translate(${x} 28)"><rect x="-20" y="-20" width="40" height="40" ${i === 3 ? 'rx="9"' : ''} fill="#111"/><g fill="${i === 3 ? '#fff6c9' : '#fff'}">${art}</g></g>` + word2(x, 62, a, b)).join(''), 'Figure dell\'indicatore da deviatoio');
    },
    blue: () => svg('0 0 100 80', componentArt('switch-light', { ref: '25 a' }), 'Luce blu sopra la tabella con il numero del deviatoio'),
    keybox: () => svg('0 0 280 150', '<path d="M0 134H280" stroke="#8b8478" stroke-width="3"/>' +
        '<path d="M96 134V122H172V134Z" fill="#b9b3a8"/><rect x="100" y="16" width="68" height="106" rx="3" fill="#a9afb3" stroke="#4d5256" stroke-width="1.5"/><path d="M168 18 200 28V128L168 120Z" fill="#c9cdd0" stroke="#4d5256" stroke-width="1.5"/>' +
        '<circle cx="134" cy="38" r="7" fill="#fff6c9" stroke="#141412"/><circle cx="134" cy="62" r="6" fill="#c5352b" stroke="#141412"/><circle cx="134" cy="88" r="5" fill="#141412"/><path d="M132 88H136L138 104H130Z" fill="#141412"/>' +
        pointer('M124 38H78M125 62H78M127 94H78') + label(74, 41, 'lampada', 'end') + label(74, 65, 'pulsante', 'end') + label(74, 97, 'chiave', 'end') + pointer('M186 60 214 60') + label(218, 63, 'sportello', 'start'), 'Armadietto che custodisce la chiave'),
    balises: () => svg('0 0 280 120', Array.from({ length: 13 }, (_, i) => `<path d="M${15 + 20 * i} 26h10v56h-10Z" fill="#b9b3a8"/>`).join('') +
        '<path d="M0 36H280M0 72H280" stroke="#5b4a40" stroke-width="4"/>' + block(130, 46, 20, 16, '#efe3b8') + block(190, 46, 20, 16, '#efe3b8') +
        '<path d="M200 62V96H232" fill="none" stroke="#141412" stroke-width="2.5"/><path d="M240 104V84" stroke="#6d7276" stroke-width="4"/>' + block(233, 80, 14, 24, '#111') + '<circle cx="240" cy="87" r="4" fill="#d5302a"/><circle cx="240" cy="97" r="4" fill="#1d8a4a"/>' +
        '<path d="M20 54H78M68 47 80 54 68 61" fill="none" stroke="#1f66c1" stroke-width="3"/>' + label(50, 16, 'verso dei treni') + label(140, 16, 'fissa') + label(200, 16, 'commutata') + label(170, 98, '3 metri') + pointer('M140 86H200M140 83V89M200 83V89') + label(240, 116, 'segnale'), 'Due boe tra le rotaie accanto a un segnale'),
    paipl: () => svg('0 0 300 170', '<path d="M0 140H300V170H0Z" fill="#cfcac0"/><path d="M92 140H214L228 170H78Z" fill="#6b6b6b"/>' +
        '<path d="M50 140V96" stroke="#8a9094" stroke-width="7"/><path d="M36 146V138H64V146Z" fill="#b9b3a8"/><rect x="34" y="66" width="32" height="32" rx="2" fill="#aeb4b8" stroke="#4d5256"/><path d="M38 74H49V88H38ZM51 74H62V88H51Z" fill="#23272a"/>' +
        '<g stroke="#8a9094" stroke-width="3"><path d="M232 140V100M268 148V106"/></g><path d="M232 86 241 102H223ZM268 92 277 108H259Z" fill="#dfe3e5" stroke="#4d5256"/>' +
        '<path d="M12 140V14" stroke="#8a9094" stroke-width="4"/><rect x="10" y="10" width="22" height="10" rx="2" fill="#fff" stroke="#4d5256"/>' +
        '<g stroke="#2f7de1" stroke-width="1" stroke-dasharray="4 3" fill="none"><path d="M68 80 222 96M68 84 258 104"/></g>' +
        label(38, 18, 'telecamera', 'start') + label(50, 60, 'radar') + label(248, 66, 'paletti con') + label(248, 78, 'il triangolo') + '<g fill="#fff">' + label(152, 160, 'strada').replace(' fill="#141412"', '') + '</g>', 'Radar a lato della strada e paletti di riferimento dall\'altra parte')
};

if (typeof module !== 'undefined') module.exports = { PHOTOS, DOUBTS, RECOGNIZE };
