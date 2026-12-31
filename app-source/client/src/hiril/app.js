"use strict";
/* Diario di Hiril — web app statica (GitHub Pages).
   Stessa formattazione e stesse funzionalità dello Space «Diario interattivo D&D»:
   scheda a tre colonne con pannello a schede, diario, manuale SRD, dadi digitali.
   Dati salvati nel browser (localStorage), backup JSON esportabile/importabile. */

const KEY = "diario-hiril-v1";
/* SRD 5.2.1 italiano (CC-BY-4.0): copia ufficiale D&D Beyond, manuale principale. */
const SRD_URL = "https://media.dndbeyond.com/compendium-images/srd/5.2/IT_SRD_CC_v5.2.1.pdf";
const SRD_TOTAL_PAGES = 405;

const ABILITIES = [
  { key: "str", name: "Forza", short: "FOR" },
  { key: "dex", name: "Destrezza", short: "DES" },
  { key: "con", name: "Costituzione", short: "COS" },
  { key: "int", name: "Intelligenza", short: "INT" },
  { key: "wis", name: "Saggezza", short: "SAG" },
  { key: "cha", name: "Carisma", short: "CAR" },
];
const SKILLS = [
  { name: "Acrobazia", ability: "dex" }, { name: "Addestrare animali", ability: "wis" },
  { name: "Arcano", ability: "int" }, { name: "Atletica", ability: "str" },
  { name: "Furtività", ability: "dex" }, { name: "Indagare", ability: "int" },
  { name: "Inganno", ability: "cha" }, { name: "Intimidire", ability: "cha" },
  { name: "Intuizione", ability: "wis" }, { name: "Intrattenere", ability: "cha" },
  { name: "Medicina", ability: "wis" }, { name: "Natura", ability: "int" },
  { name: "Percezione", ability: "wis" }, { name: "Persuasione", ability: "cha" },
  { name: "Rapidità di mano", ability: "dex" }, { name: "Religione", ability: "int" },
  { name: "Sopravvivenza", ability: "wis" }, { name: "Storia", ability: "int" },
];
const CONDITION_SUGGESTIONS = [
  "Accecato", "Affascinato", "Afferrato", "Assordato", "Avvelenato", "Concentrazione",
  "Inabile", "Incapacitato", "Invisibile", "Paralizzato", "Pietrificato", "Prono",
  "Spaventato", "Stordito", "Trattenuto", "Svenuto",
];
/* Le 5 sezioni dell'indice. Copertina e Indice sono pagine di servizio:
   sessioni/lore/party/note/podcast in Diario, progressione e backup in Extra,
   incantesimi/inventario/famiglio sono schede (tab) della Scheda. */
const PAGES = [
  { id: "bestiario", title: "Bestiario" }, { id: "scheda", title: "Scheda" },
  { id: "manuale", title: "Manuale" }, { id: "dadi", title: "Dadi" },
  { id: "extra", title: "Extra" },
];
const PAGE_TITLES = {
  copertina: "Copertina", indice: "Indice", diario: "Diario", bestiario: "Bestiario", scheda: "Scheda",
  manuale: "Manuale", dadi: "Dadi", extra: "Extra", sessione: "Modalità sessione",
};
const THEMES = [
  { id: "pergamena", name: "Classico", swatch: "linear-gradient(135deg,#efe2bf 55%,#7a1f2b 55%)" },
  { id: "cremisi", name: "Cremisi e oro", swatch: "linear-gradient(135deg,#571c26 55%,#c9a24d 55%)" },
  { id: "nero", name: "Nero draconico", swatch: "linear-gradient(135deg,#17120e 55%,#b13a48 55%)" },
];
/* Etichette corte e in linea: tutte le tab in una riga sola, senza slide
   orizzontale (griglia .tablist in styles.css). Nome intero in aria. */
const SCHEDA_TABS = [
  { id: "azioni", label: "Azioni" }, { id: "incantesimi", label: "Incantesimi" },
  { id: "inventario", label: "Inventario" }, { id: "famiglio", label: "Compagno" },
  { id: "caratteristiche", label: "Tratti", aria: "Caratteristiche e tratti" },
  { id: "background", label: "Background" }, { id: "note", label: "Note" },
  { id: "extra", label: "Extra", aria: "Contenuti extra" },
  { id: "riposi", label: "Riposi", aria: "Riposi: riposo breve e riposo lungo" },
];
const INVENTORY_CATEGORIES = [
  "Armi e armature", "Oggetti magici", "Consumabili",
  "Accampamento e cavalcatura", "Strumenti", "Altro",
];

/* Dati di riferimento generati dai sorgenti dello Space (paladin.ts, spell-details.ts, contenuti.tsx, manuale.tsx, actions.ts): stessi contenuti, nessuna copia del manuale. */
const DRUID_SPELLS = [{"name": "Dardo di Fuoco", "level": 0, "school": "Evocazione", "summary": "Un dardo di fuoco contro una creatura o un oggetto."}, {"name": "Frusta di spine", "level": 0, "school": "Trasmutazione", "summary": "Una frusta di spine colpisce e tira il bersaglio verso di te."}, {"name": "Guida", "level": 0, "school": "Divinazione", "summary": "Un alleato aggiunge 1d4 a una prova di caratteristica.", "concentration": true}, {"name": "Luce Splendente", "level": 0, "school": "Evocazione", "summary": "Luce lunare che rivela e colpisce i nemici."}, {"name": "Prestidigitazione", "level": 0, "school": "Trasmutazione", "summary": "Piccoli trucchi magici sensoriali e pratici."}, {"name": "Randello incantato", "level": 0, "school": "Trasmutazione", "summary": "Azione bonus, 1 minuto: bastone ferrato o clava usano Saggezza invece di Forza, dado d8 (d10 al 5°, d12 all'11°, 2d6 al 17°), danni contundenti o da forza. In Scheda → Azioni, interruttore sul Bastone ferrato."}, {"name": "Salvare i morenti", "level": 0, "school": "Necromanzia", "summary": "Stabilizza una creatura a 0 PF a distanza."}, {"name": "Rintocco dei morti", "level": 0, "school": "Necromanzia", "summary": "Rintocco funebre che ferisce, più forte su chi è già ferito."}, {"name": "Resistenza", "level": 0, "school": "Abiurazione", "summary": "Un alleato aggiunge 1d4 a un tiro salvezza.", "concentration": true}, {"name": "Riparare", "level": 0, "school": "Trasmutazione", "summary": "Ripara una singola rottura o strappo in un oggetto."}, {"name": "Parlare con gli animali", "level": 1, "school": "Divinazione", "summary": "Comunichi con le bestie per 10 minuti.", "ritual": true, "alwaysAt": 1}, {"name": "Cura ferite", "level": 1, "school": "Abiurazione", "summary": "Tocca una creatura e le restituisci punti ferita.", "alwaysAt": 1}, {"name": "Individuazione del Magico", "level": 1, "school": "Divinazione", "summary": "Percepisci presenza e scuola della magia vicina.", "concentration": true, "ritual": true, "alwaysAt": 1}, {"name": "Parola guaritrice", "level": 1, "school": "Evocazione", "summary": "Cura a distanza con un'azione bonus.", "alwaysAt": 1}, {"name": "Bacche benefiche", "level": 1, "school": "Trasmutazione", "summary": "Dieci bacche che curano 1 PF e nutrono per un giorno."}, {"name": "Luminescenza", "level": 1, "school": "Evocazione", "summary": "Creature e oggetti brillano di luce fatata: attacchi con vantaggio.", "concentration": true}, {"name": "Nube di nebbia", "level": 1, "school": "Evocazione", "summary": "Una sfera di nebbia fitta che oscura la vista."}, {"name": "Onda Tonante", "level": 1, "school": "Evocazione", "summary": "Onda d'urto che ferisce e spinge via le creature vicine."}, {"name": "Anatema", "level": 1, "school": "Ammaliamento", "summary": "Maledici una creatura: danni extra e svantaggio a una caratteristica.", "concentration": true}, {"name": "Bagliore Lunare", "level": 2, "school": "Evocazione", "summary": "Un raggio di luce lunare che brucia chi vi entra.", "concentration": true, "alwaysAt": 1}, {"name": "Passo velato", "level": 2, "school": "Evocazione", "summary": "Ti teletrasporti attraverso la Selva Fatata.", "alwaysAt": 1}, {"name": "Crescita di spine", "level": 2, "school": "Trasmutazione", "summary": "Il terreno si copre di spine che feriscono chi lo attraversa.", "concentration": true}, {"name": "Passo senza tracce", "level": 2, "school": "Abiurazione", "summary": "Il gruppo si muove senza lasciare tracce, +10 a Furtività.", "concentration": true}, {"name": "Blocca persone", "level": 2, "school": "Ammaliamento", "summary": "Paralizza un umanoide che fallisce il tiro salvezza.", "concentration": true}];
const PROGRESSION = [{"level": 1, "proficiency": 2, "prepared": 4, "slots": [2, 0, 0, 0, 0], "channel": 0, "features": ["Druidico: Parlare con gli animali sempre preparato", "Ordine Primordiale (Magia): trucchetto extra, bonus ad Arcano e Natura", "Incantesimi (Saggezza)"]}, {"level": 2, "proficiency": 2, "prepared": 5, "slots": [3, 0, 0, 0, 0], "channel": 2, "features": ["Forma Selvatica (2 usi)", "Compagno Selvatico: Trova Famiglio spendendo un uso di Forma Selvatica"]}, {"level": 3, "proficiency": 2, "prepared": 6, "slots": [4, 2, 0, 0, 0], "channel": 2, "features": ["Sottoclasse — Circolo della Luna: Forme del Circolo (GS fino a 1), CA Lunare, Robustezza Felina", "Cura ferite e Bagliore Lunare sempre preparati"]}, {"level": 4, "proficiency": 2, "prepared": 7, "slots": [4, 3, 0, 0, 0], "channel": 2, "features": ["Aumento dei punteggi di caratteristica o talento"]}, {"level": 5, "proficiency": 3, "prepared": 9, "slots": [4, 3, 2, 0, 0], "channel": 2, "features": ["Recupero Naturale", "Slot di 3° livello"]}, {"level": 6, "proficiency": 3, "prepared": 10, "slots": [4, 3, 3, 0, 0], "channel": 2, "features": ["Privilegio del Circolo della Luna"]}, {"level": 7, "proficiency": 3, "prepared": 11, "slots": [4, 3, 3, 1, 0], "channel": 2, "features": ["Colpo Elementale / Potenza Primordiale", "Slot di 4° livello"]}, {"level": 8, "proficiency": 3, "prepared": 12, "slots": [4, 3, 3, 2, 0], "channel": 2, "features": ["Aumento dei punteggi di caratteristica o talento"]}, {"level": 9, "proficiency": 4, "prepared": 14, "slots": [4, 3, 3, 3, 1], "channel": 3, "features": ["Slot di 5° livello", "Forma Selvatica: 3 usi"]}, {"level": 10, "proficiency": 4, "prepared": 15, "slots": [4, 3, 3, 3, 2], "channel": 3, "features": ["Privilegio del Circolo della Luna"]}, {"level": 11, "proficiency": 4, "prepared": 16, "slots": [4, 3, 3, 3, 2], "channel": 3, "features": ["Incantesimi di 6° livello (slot oltre il 5° non mostrati in scheda)"]}, {"level": 12, "proficiency": 4, "prepared": 16, "slots": [4, 3, 3, 3, 2], "channel": 3, "features": ["Aumento dei punteggi di caratteristica o talento"]}, {"level": 13, "proficiency": 5, "prepared": 17, "slots": [4, 3, 3, 3, 2], "channel": 3, "features": ["Incantesimi di 7° livello"]}, {"level": 14, "proficiency": 5, "prepared": 17, "slots": [4, 3, 3, 3, 2], "channel": 3, "features": ["Privilegio del Circolo della Luna"]}, {"level": 15, "proficiency": 5, "prepared": 18, "slots": [4, 3, 3, 3, 2], "channel": 3, "features": ["Colpo Elementale migliorato", "Incantesimi di 8° livello"]}, {"level": 16, "proficiency": 5, "prepared": 18, "slots": [4, 3, 3, 3, 2], "channel": 3, "features": ["Aumento dei punteggi di caratteristica o talento"]}, {"level": 17, "proficiency": 6, "prepared": 19, "slots": [4, 3, 3, 3, 2], "channel": 4, "features": ["Incantesimi di 9° livello", "Forma Selvatica: 4 usi"]}, {"level": 18, "proficiency": 6, "prepared": 20, "slots": [4, 3, 3, 3, 3], "channel": 4, "features": ["Incantesimi Bestiali"]}, {"level": 19, "proficiency": 6, "prepared": 21, "slots": [4, 3, 3, 3, 3], "channel": 4, "features": ["Dono epico o talento"]}, {"level": 20, "proficiency": 6, "prepared": 22, "slots": [4, 3, 3, 3, 3], "channel": 4, "features": ["Archidruido"]}];
const XP_THRESHOLDS = [0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];
const SPELL_DETAILS = {"Cura ferite": {"castingTime": "Azione", "range": "Tocco", "components": "V, S", "duration": "Istantanea", "save": "—", "effect": "Una creatura che tocchi recupera punti ferita pari a 2d8 + il tuo modificatore di Saggezza. È la cura di emergenza classica: immediata e senza tiro salvezza, ma devi arrivare a toccare il bersaglio, quindi in mischia rischi di esporti. Riporta in piedi un alleato a 0 punti ferita.", "upcast": "Con uno slot di livello superiore la guarigione aumenta di 2d8 per ogni livello dello slot oltre il 1° (4d8 con slot di 2°, 6d8 con slot di 3°, e così via, sempre più il modificatore di Saggezza)."}, "Bagliore Lunare": {"castingTime": "Azione bonus, subito dopo aver colpito con un attacco in mischia con arma o senz'armi", "range": "Sé", "components": "V", "duration": "Istantanea", "save": "— (colpisce automaticamente dopo il colpo)", "effect": "Quando il tuo attacco in mischia va a segno, riversi energia radiante nel bersaglio: subisce 2d8 danni radianti extra. Se il bersaglio è un immondo o un non morto, i danni extra salgono a 3d8. Poiché la lanci dopo aver visto il tiro per colpire, è perfetta da spendere su un colpo critico, dove anche i dadi della punizione raddoppiano. Dal livello 2 è sempre preparata e puoi lanciarla una volta per riposo lungo senza consumare uno slot; in ogni turno puoi comunque consumare un solo slot per lanciare incantesimi.", "upcast": "Con uno slot di livello superiore i danni radianti aumentano di 1d8 per ogni livello dello slot oltre il 1° (3d8 con slot di 2°, 4d8 con slot di 3°, ecc.), più 1d8 ulteriore contro immondi e non morti."}};
const MAGIC_CATALOG = [{"id": "amuleto-diaspro", "name": "Amuleto di Diaspro", "kind": "Oggetto magico", "typeLine": "Oggetto Meraviglioso · in sintonia", "description": "L'antica collana che Morgath donò a Hiril il mattino della partenza dal Bosco Frondoso. In sintonia."}, {"id": "catena-vetro", "name": "Catena di Vetro", "kind": "Oggetto magico", "typeLine": "Manufatto Leggendario · in sintonia · 2d6 veleno o forza", "description": "Arma in sintonia: 2d6 danni da veleno o da forza. Resistenza ai danni da veleno e vantaggio contro la condizione avvelenato."}, {"id": "torque-tigre", "name": "Torque della Tigre Bianca", "kind": "Oggetto magico", "typeLine": "Collana Ancestrale · in sintonia", "description": "Collana ancestrale in sintonia con Hiril."}];
/* Descrizioni inventario dal manuale condiviso (SRD 5.2.1 italiano): testi originali,
   ricerca per nome normalizzato con alias. Generato insieme a oggetti-descrizioni.ts dello Space. */
const ITEM_DESCRIPTIONS = {"razioni giornaliere": {"title": "Razioni giornaliere", "type": "Consumabile · cibo da viaggio", "desc": "Cibo conservabile per una giornata di viaggio: carne secca, frutta secca, gallette e frutta a guscio. Una razione copre il fabbisogno alimentare di un giorno; restare senza cibo espone ai rischi del digiuno e della malnutrizione. Con 100 razioni Irath ha scorte per mesi, ma ogni razione pesa circa 1 kg: in totale sono circa 100 kg, da trasportare su cavalcatura o in accampamento, non sulle spalle.", "uso": "Si consuma durante la giornata o al riposo; nessuna azione richiesta in combattimento. Segna −1 alla quantità per ogni giorno di viaggio.", "facts": "Peso circa 1 kg l'una · valore di listino 5 ma (0,5 mo)"}, "razioni": {"title": "Razioni giornaliere", "type": "Consumabile · cibo da viaggio", "desc": "Cibo conservabile per una giornata di viaggio: carne secca, frutta secca, gallette e frutta a guscio. Una razione copre il fabbisogno alimentare di un giorno; restare senza cibo espone ai rischi del digiuno e della malnutrizione. Con 100 razioni Irath ha scorte per mesi, ma ogni razione pesa circa 1 kg: in totale sono circa 100 kg, da trasportare su cavalcatura o in accampamento, non sulle spalle.", "uso": "Si consuma durante la giornata o al riposo; nessuna azione richiesta in combattimento. Segna −1 alla quantità per ogni giorno di viaggio.", "facts": "Peso circa 1 kg l'una · valore di listino 5 ma (0,5 mo)"}, "tenda 2 persone": {"title": "Tenda (2 persone)", "type": "Accampamento · riparo", "desc": "Tenda da campo in cui possono dormire al massimo due creature di taglia Piccola o Media. Ripara da pioggia, vento e sguardi indiscreti durante i riposi lunghi all'aperto; non offre protezione reale da freddo estremo o attacchi, quindi va combinata con giaciglio e coperta e montata in un posto difendibile.", "uso": "Montaggio e smontaggio fuori combattimento, in pochi minuti; pioli e tiranti si fissano con il martello. Utile anche come riparo improvvisato per feriti o prigionieri.", "facts": "Peso 10 kg · valore di listino 2 mo"}, "tenda": {"title": "Tenda (2 persone)", "type": "Accampamento · riparo", "desc": "Tenda da campo in cui possono dormire al massimo due creature di taglia Piccola o Media. Ripara da pioggia, vento e sguardi indiscreti durante i riposi lunghi all'aperto; non offre protezione reale da freddo estremo o attacchi, quindi va combinata con giaciglio e coperta e montata in un posto difendibile.", "uso": "Montaggio e smontaggio fuori combattimento, in pochi minuti; pioli e tiranti si fissano con il martello. Utile anche come riparo improvvisato per feriti o prigionieri.", "facts": "Peso 10 kg · valore di listino 2 mo"}, "strumenti da fabbro": {"title": "Strumenti da fabbro", "type": "Strumenti da artigiano · caratteristica: Forza", "desc": "Set completo da forgia: martelli, pinze, scalpelli e attrezzi per lavorare il metallo. Con competenza negli strumenti si aggiunge il bonus di competenza alle prove che li usano (e vantaggio se si ha anche competenza nell'abilità della prova). Servono per creare e riparare armi da mischia, armature medie e pesanti, triboli, spuntoni di ferro, catene, piedi di porco, rampini, sfere metalliche e pentole di ferro: insieme al carbone e agli scarti metallici permettono a Irath di mantenere e riparare il proprio equipaggiamento.", "uso": "Azione di Utilizzo per forzare l'apertura di una porta o di un contenitore: prova di Forza con CD 20. Creazione e riparazioni richiedono tempo, una forgia o almeno un fuoco adeguato e materiali.", "facts": "Peso 4 kg · valore di listino 20 mo"}, "paio di borse da sella": {"title": "Paio di borse da sella", "type": "Cavalcatura · trasporto", "desc": "Due borse appese ai fianchi della sella, una per lato, per trasportare provviste e attrezzi sulla cavalcatura senza caricarli sulle spalle. Sono il posto naturale per razioni, otre, acciarino e piccoli strumenti: il peso lo porta l'animale, che ha una capacità di trasporto molto superiore a quella di un personaggio. Vanno bilanciate tra i due lati e chiuse bene prima di galoppare o combattere in sella.", "uso": "Si fissano alla sella da galoppo; riporre o prendere un oggetto dalle borse in combattimento richiede in genere l'azione di Utilizzo, a discrezione del DM.", "facts": "Valore di listino 4 mo · peso non indicato nel manuale SRD"}, "borse da sella": {"title": "Paio di borse da sella", "type": "Cavalcatura · trasporto", "desc": "Due borse appese ai fianchi della sella, una per lato, per trasportare provviste e attrezzi sulla cavalcatura senza caricarli sulle spalle. Sono il posto naturale per razioni, otre, acciarino e piccoli strumenti: il peso lo porta l'animale, che ha una capacità di trasporto molto superiore a quella di un personaggio. Vanno bilanciate tra i due lati e chiuse bene prima di galoppare o combattere in sella.", "uso": "Si fissano alla sella da galoppo; riporre o prendere un oggetto dalle borse in combattimento richiede in genere l'azione di Utilizzo, a discrezione del DM.", "facts": "Valore di listino 4 mo · peso non indicato nel manuale SRD"}, "sella da galoppo": {"title": "Sella da galoppo", "type": "Cavalcatura · finimenti", "desc": "Sella leggera da viaggio e da corsa, completa di morso, briglia, redini e finimenti necessari per cavalcare. È pensata per la velocità e i lunghi spostamenti: a differenza della sella militare non conferisce vantaggio alle prove per non farsi disarcionare, e per creature acquatiche o volanti servirebbe una sella esotica. A essa si agganciano le borse da sella.", "uso": "Si monta sulla cavalcatura fuori combattimento; salire e scendere di sella costa metà del movimento, secondo le regole di combattimento in sella.", "facts": "Peso 12,5 kg · valore di listino 10 mo"}, "sella": {"title": "Sella da galoppo", "type": "Cavalcatura · finimenti", "desc": "Sella leggera da viaggio e da corsa, completa di morso, briglia, redini e finimenti necessari per cavalcare. È pensata per la velocità e i lunghi spostamenti: a differenza della sella militare non conferisce vantaggio alle prove per non farsi disarcionare, e per creature acquatiche o volanti servirebbe una sella esotica. A essa si agganciano le borse da sella.", "uso": "Si monta sulla cavalcatura fuori combattimento; salire e scendere di sella costa metà del movimento, secondo le regole di combattimento in sella.", "facts": "Peso 12,5 kg · valore di listino 10 mo"}, "giaciglio": {"title": "Giaciglio", "type": "Accampamento · riposo", "desc": "Sacco a pelo imbottito in cui può dormire una creatura di taglia Piccola o Media. Chi dorme nel giaciglio supera automaticamente i tiri salvezza contro il freddo estremo: nelle notti gelide della Distesa di Glacis è la differenza tra un riposo lungo tranquillo e una notte di sofferenza. Si arrotola e si lega allo zaino o alla sella.", "uso": "Si stende al momento del riposo, meglio dentro la tenda; nessuna azione in combattimento.", "facts": "Peso 3,5 kg · valore di listino 1 mo"}, "coperta": {"title": "Coperta", "type": "Accampamento · riposo", "desc": "Coperta pesante da viaggio. Finché Irath vi è avvolto, ha vantaggio ai tiri salvezza contro il freddo estremo; combinata con il giaciglio (che quei tiri li fa superare automaticamente) rende le notti all'aperto molto più sicure. Torna utile anche per coprire un ferito, avvolgere oggetti fragili o improvvisare una barella con due pali.", "uso": "Si usa durante il riposo o per proteggere qualcuno dal freddo; nessuna azione richiesta.", "facts": "Peso 1,5 kg · valore di listino 5 ma"}, "otre per l acqua": {"title": "Otre per l'acqua", "type": "Accampamento · contenitore", "desc": "Contenitore flessibile in pelle con capacità di 2 litri, abbastanza per la razione d'acqua giornaliera di una persona. Bere troppo poco espone al rischio di disidratazione, soprattutto nel deserto di Solis: l'otre va riempito a ogni fonte e tenuto nelle borse da sella o a portata di mano.", "uso": "Bere è gratuito fuori combattimento; in combattimento prendere e usare un oggetto del genere richiede in genere l'azione di Utilizzo.", "facts": "Peso 2,5 kg da pieno · valore di listino 2 ma"}, "otre": {"title": "Otre per l'acqua", "type": "Accampamento · contenitore", "desc": "Contenitore flessibile in pelle con capacità di 2 litri, abbastanza per la razione d'acqua giornaliera di una persona. Bere troppo poco espone al rischio di disidratazione, soprattutto nel deserto di Solis: l'otre va riempito a ogni fonte e tenuto nelle borse da sella o a portata di mano.", "uso": "Bere è gratuito fuori combattimento; in combattimento prendere e usare un oggetto del genere richiede in genere l'azione di Utilizzo.", "facts": "Peso 2,5 kg da pieno · valore di listino 2 ma"}, "acciarino e pietra focaia": {"title": "Acciarino e pietra focaia", "type": "Accampamento · fuoco", "desc": "Piccolo contenitore per accendere il fuoco: acciarino, pietra focaia e materiale combustibile, di solito stracci essiccati e bagnati d'olio. È lo strumento base per falò, torce e lampade a ogni accampamento, e per dare fuoco a materiale infiammabile quando serve un diversivo o un'arma improvvisata.", "uso": "Azione bonus per accendere una candela, una lampada, una lanterna, una torcia o altro materiale infiammabile; accendere un fuoco di altro tipo richiede 1 minuto.", "facts": "Peso 0,5 kg · valore di listino 5 ma"}, "acciarino con pietra focaia": {"title": "Acciarino e pietra focaia", "type": "Accampamento · fuoco", "desc": "Piccolo contenitore per accendere il fuoco: acciarino, pietra focaia e materiale combustibile, di solito stracci essiccati e bagnati d'olio. È lo strumento base per falò, torce e lampade a ogni accampamento, e per dare fuoco a materiale infiammabile quando serve un diversivo o un'arma improvvisata.", "uso": "Azione bonus per accendere una candela, una lampada, una lanterna, una torcia o altro materiale infiammabile; accendere un fuoco di altro tipo richiede 1 minuto.", "facts": "Peso 0,5 kg · valore di listino 5 ma"}, "acciarino": {"title": "Acciarino e pietra focaia", "type": "Accampamento · fuoco", "desc": "Piccolo contenitore per accendere il fuoco: acciarino, pietra focaia e materiale combustibile, di solito stracci essiccati e bagnati d'olio. È lo strumento base per falò, torce e lampade a ogni accampamento, e per dare fuoco a materiale infiammabile quando serve un diversivo o un'arma improvvisata.", "uso": "Azione bonus per accendere una candela, una lampada, una lanterna, una torcia o altro materiale infiammabile; accendere un fuoco di altro tipo richiede 1 minuto.", "facts": "Peso 0,5 kg · valore di listino 5 ma"}, "rampino": {"title": "Rampino", "type": "Strumenti · scalata", "desc": "Gancio di ferro a più punte da lanciare verso una ringhiera, una sporgenza o un altro appiglio. Legato a una corda diventa una via di scalata per mura, scogliere e tetti; può anche agganciare oggetti lontani o trascinare qualcosa verso di sé.", "uso": "Azione di Utilizzo per lanciarlo verso un appiglio entro 15 metri: prova di Destrezza (Acrobazia) CD 13 perché faccia presa. Poi ci si arrampica lungo la corda legata al gancio.", "facts": "Peso 2 kg · valore di listino 2 mo"}, "piede di porco": {"title": "Piede di porco", "type": "Strumenti · leva", "desc": "Barra di ferro con estremità a leva, pensata per forzare porte, casse, coperchi e grate. Usandolo, Irath ha vantaggio alle prove di Forza in cui è possibile applicare la sua leva: è lo strumento classico per aprire ciò che è chiuso, incastrato o inchiodato, anche se raramente in silenzio.", "uso": "Si impugna a due mani e si fa leva: vantaggio alla prova di Forza pertinente; in combattimento forzare qualcosa richiede in genere l'azione di Utilizzo.", "facts": "Peso 2,5 kg · valore di listino 2 mo"}, "carbone e scarti metallici per la forgia": {"title": "Carbone e scarti metallici (per la forgia)", "type": "Strumenti · materiali da artigiano", "desc": "Combustibile e metallo di recupero per lavorare alla forgia con gli strumenti da fabbro: riparare lame e armature, raddrizzare punte, rifare chiodi, spuntoni e piccoli pezzi di ricambio. Non è un oggetto del manuale con regole proprie: è materiale di consumo, e quanto basta per un lavoro dipende dal DM e da ciò che Irath vuole creare o riparare.", "uso": "Si consuma durante lavori di forgia e riparazione con gli strumenti da fabbro, in tempi di riposo o in una fucina.", "facts": "Valore registrato in scheda: 5 mo · peso non indicato"}, "carbone e scarti metallici": {"title": "Carbone e scarti metallici (per la forgia)", "type": "Strumenti · materiali da artigiano", "desc": "Combustibile e metallo di recupero per lavorare alla forgia con gli strumenti da fabbro: riparare lame e armature, raddrizzare punte, rifare chiodi, spuntoni e piccoli pezzi di ricambio. Non è un oggetto del manuale con regole proprie: è materiale di consumo, e quanto basta per un lavoro dipende dal DM e da ciò che Irath vuole creare o riparare.", "uso": "Si consuma durante lavori di forgia e riparazione con gli strumenti da fabbro, in tempi di riposo o in una fucina.", "facts": "Valore registrato in scheda: 5 mo · peso non indicato"}, "carbone": {"title": "Carbone e scarti metallici (per la forgia)", "type": "Strumenti · materiali da artigiano", "desc": "Combustibile e metallo di recupero per lavorare alla forgia con gli strumenti da fabbro: riparare lame e armature, raddrizzare punte, rifare chiodi, spuntoni e piccoli pezzi di ricambio. Non è un oggetto del manuale con regole proprie: è materiale di consumo, e quanto basta per un lavoro dipende dal DM e da ciò che Irath vuole creare o riparare.", "uso": "Si consuma durante lavori di forgia e riparazione con gli strumenti da fabbro, in tempi di riposo o in una fucina.", "facts": "Valore registrato in scheda: 5 mo · peso non indicato"}, "specchio d acciaio": {"title": "Specchio d'acciaio", "type": "Strumenti · esplorazione", "desc": "Specchio portatile in acciaio lucidato, infrangibile a differenza del vetro. Serve per la cura della persona, ma in avventura è soprattutto uno strumento di esplorazione: sbirciare dietro gli angoli e oltre le porte senza esporsi, controllare sopra la testa o dietro le spalle, e riflettere la luce del sole per inviare segnali a distanza.", "uso": "Si impugna in una mano; usarlo per osservare con cautela è parte dell'esplorazione, in combattimento può richiedere l'azione di Utilizzo a discrezione del DM.", "facts": "Peso 0,25 kg · valore di listino 5 mo"}, "specchio": {"title": "Specchio d'acciaio", "type": "Strumenti · esplorazione", "desc": "Specchio portatile in acciaio lucidato, infrangibile a differenza del vetro. Serve per la cura della persona, ma in avventura è soprattutto uno strumento di esplorazione: sbirciare dietro gli angoli e oltre le porte senza esporsi, controllare sopra la testa o dietro le spalle, e riflettere la luce del sole per inviare segnali a distanza.", "uso": "Si impugna in una mano; usarlo per osservare con cautela è parte dell'esplorazione, in combattimento può richiedere l'azione di Utilizzo a discrezione del DM.", "facts": "Peso 0,25 kg · valore di listino 5 mo"}, "spuntoni di ferro": {"title": "Spuntoni di ferro", "type": "Strumenti · fissaggio", "desc": "Chiodi di ferro robusti, venduti in gruppi di dieci. Conficcati con un martello nel legno, nel terreno o in materiali simili, servono per bloccare una porta (incuneandola o inchiodandola), fissare una corda o una catena per scalare o calarsi, ancorare la tenda o creare appigli improvvisati.", "uso": "Azione di Utilizzo per conficcare uno spuntone con un oggetto contundente come il martello. Irath ne ha 10: segna −1 a ogni spuntone lasciato sul posto.", "facts": "Peso 2,5 kg per il gruppo di dieci · valore di listino 1 mo per dieci (0,1 mo l'uno)"}, "spuntoni": {"title": "Spuntoni di ferro", "type": "Strumenti · fissaggio", "desc": "Chiodi di ferro robusti, venduti in gruppi di dieci. Conficcati con un martello nel legno, nel terreno o in materiali simili, servono per bloccare una porta (incuneandola o inchiodandola), fissare una corda o una catena per scalare o calarsi, ancorare la tenda o creare appigli improvvisati.", "uso": "Azione di Utilizzo per conficcare uno spuntone con un oggetto contundente come il martello. Irath ne ha 10: segna −1 a ogni spuntone lasciato sul posto.", "facts": "Peso 2,5 kg per il gruppo di dieci · valore di listino 1 mo per dieci (0,1 mo l'uno)"}, "martello": {"title": "Martello", "type": "Strumenti · attrezzo", "desc": "Martello da lavoro, compagno inseparabile di spuntoni e pioli da tenda: conficca chiodi e pioli, raddrizza metallo, rompe piccole pietre e aiuta in ogni lavoro da fabbro o da accampamento. Non è un'arma da guerra come il martello da guerra o quello leggero: usato in combattimento sarebbe un'arma improvvisata.", "uso": "Si usa insieme agli spuntoni di ferro (azione di Utilizzo per conficcarli) e per i lavori di forgia e accampamento.", "facts": "Valore registrato in scheda: 1 mo · ingombro ridotto"}, "paio di manette di ferro": {"title": "Paio di manette di ferro", "type": "Strumenti · contenimento", "desc": "Manette di ferro con la loro chiave, per immobilizzare un prigioniero di taglia Piccola o Media. La creatura ammanettata ha svantaggio ai tiri per colpire; se le manette sono attaccate a una catena o a un gancio fissi in posizione, è anche trattenuta. Senza chiave, la serratura si può scassinare con gli arnesi da scasso (Destrezza, Rapidità di mano, CD 15).", "uso": "Azione di Utilizzo e prova di Destrezza (Rapidità di mano) CD 13 per bloccare una creatura non consenziente entro 1,5 metri che sia afferrata, incapacitata o trattenuta. Per liberarsi: Rapidità di mano CD 20 con un'azione, oppure rompere le manette con Forza (Atletica) CD 25.", "facts": "Peso 3 kg · valore di listino 2 mo"}, "manette": {"title": "Paio di manette di ferro", "type": "Strumenti · contenimento", "desc": "Manette di ferro con la loro chiave, per immobilizzare un prigioniero di taglia Piccola o Media. La creatura ammanettata ha svantaggio ai tiri per colpire; se le manette sono attaccate a una catena o a un gancio fissi in posizione, è anche trattenuta. Senza chiave, la serratura si può scassinare con gli arnesi da scasso (Destrezza, Rapidità di mano, CD 15).", "uso": "Azione di Utilizzo e prova di Destrezza (Rapidità di mano) CD 13 per bloccare una creatura non consenziente entro 1,5 metri che sia afferrata, incapacitata o trattenuta. Per liberarsi: Rapidità di mano CD 20 con un'azione, oppure rompere le manette con Forza (Atletica) CD 25.", "facts": "Peso 3 kg · valore di listino 2 mo"}, "ampolla di acqua santa": {"title": "Ampolla di acqua santa", "type": "Consumabile · arma contro immondi e non morti", "desc": "Ampolla di acqua benedetta, arma classica contro immondi e non morti: scagliata contro una di queste creature la brucia con danno radiante. È anche un componente materiale di incantesimi come Benedizione (acqua santa spruzzata), quindi può servire in entrambi i modi. L'ampolla si rompe all'impatto e si consuma.", "uso": "Quando Irath compie l'azione di Attacco, può sostituire uno dei suoi attacchi con il lancio dell'ampolla verso una creatura visibile entro 6 metri: tiro salvezza su Destrezza CD 8 + modificatore di Destrezza + bonus di competenza; se è un immondo o un non morto e fallisce, subisce 2d8 danni radiosi. Segna −1 alla quantità dopo l'uso.", "facts": "Peso 0,5 kg · valore di listino 25 mo"}, "acqua santa": {"title": "Ampolla di acqua santa", "type": "Consumabile · arma contro immondi e non morti", "desc": "Ampolla di acqua benedetta, arma classica contro immondi e non morti: scagliata contro una di queste creature la brucia con danno radiante. È anche un componente materiale di incantesimi come Benedizione (acqua santa spruzzata), quindi può servire in entrambi i modi. L'ampolla si rompe all'impatto e si consuma.", "uso": "Quando Irath compie l'azione di Attacco, può sostituire uno dei suoi attacchi con il lancio dell'ampolla verso una creatura visibile entro 6 metri: tiro salvezza su Destrezza CD 8 + modificatore di Destrezza + bonus di competenza; se è un immondo o un non morto e fallisce, subisce 2d8 danni radiosi. Segna −1 alla quantità dopo l'uso.", "facts": "Peso 0,5 kg · valore di listino 25 mo"}, "sacchetto di triboli sfere metalliche": {"title": "Sacchetto di triboli / sfere metalliche", "type": "Consumabile tattico · ostacolo", "desc": "Sacchetto con due classici ostacoli da spargere sul terreno. I triboli sono punte di ferro che feriscono chi li calpesta e ne fermano l'avanzata; le sfere metalliche rendono il pavimento scivoloso e fanno cadere proni chi vi entra. Entrambi coprono un'area e restano efficaci finché non vengono raccolti: ideali per proteggere una porta, una ritirata o il fianco del gruppo. Recuperarli richiede 10 minuti.", "uso": "Azione di Utilizzo per spargerli. Triboli: coprono 1,5 metri quadrati entro 1,5 metri; chi entra nell'area per la prima volta in un turno supera un tiro salvezza su Destrezza CD 15 o subisce 1 danno perforante e la sua velocità scende a 0 fino all'inizio del suo turno successivo. Sfere metalliche: coprono 3 metri quadrati entro 3 metri; tiro salvezza su Destrezza CD 10 o la creatura cade prona.", "facts": "Peso 1 kg · valore di listino 1 mo (ciascun tipo)"}, "triboli": {"title": "Sacchetto di triboli / sfere metalliche", "type": "Consumabile tattico · ostacolo", "desc": "Sacchetto con due classici ostacoli da spargere sul terreno. I triboli sono punte di ferro che feriscono chi li calpesta e ne fermano l'avanzata; le sfere metalliche rendono il pavimento scivoloso e fanno cadere proni chi vi entra. Entrambi coprono un'area e restano efficaci finché non vengono raccolti: ideali per proteggere una porta, una ritirata o il fianco del gruppo. Recuperarli richiede 10 minuti.", "uso": "Azione di Utilizzo per spargerli. Triboli: coprono 1,5 metri quadrati entro 1,5 metri; chi entra nell'area per la prima volta in un turno supera un tiro salvezza su Destrezza CD 15 o subisce 1 danno perforante e la sua velocità scende a 0 fino all'inizio del suo turno successivo. Sfere metalliche: coprono 3 metri quadrati entro 3 metri; tiro salvezza su Destrezza CD 10 o la creatura cade prona.", "facts": "Peso 1 kg · valore di listino 1 mo (ciascun tipo)"}, "sfere metalliche": {"title": "Sacchetto di triboli / sfere metalliche", "type": "Consumabile tattico · ostacolo", "desc": "Sacchetto con due classici ostacoli da spargere sul terreno. I triboli sono punte di ferro che feriscono chi li calpesta e ne fermano l'avanzata; le sfere metalliche rendono il pavimento scivoloso e fanno cadere proni chi vi entra. Entrambi coprono un'area e restano efficaci finché non vengono raccolti: ideali per proteggere una porta, una ritirata o il fianco del gruppo. Recuperarli richiede 10 minuti.", "uso": "Azione di Utilizzo per spargerli. Triboli: coprono 1,5 metri quadrati entro 1,5 metri; chi entra nell'area per la prima volta in un turno supera un tiro salvezza su Destrezza CD 15 o subisce 1 danno perforante e la sua velocità scende a 0 fino all'inizio del suo turno successivo. Sfere metalliche: coprono 3 metri quadrati entro 3 metri; tiro salvezza su Destrezza CD 10 o la creatura cade prona.", "facts": "Peso 1 kg · valore di listino 1 mo (ciascun tipo)"}, "pozione di cura": {"title": "Pozione di Cura (guarigione)", "type": "Oggetto magico consumabile · guarigione", "desc": "Fiala di fluido magico rosso che ripristina i punti ferita di chi la beve. È la cura d'emergenza più rapida a disposizione di Irath: non richiede slot né concentrazione e può rimettere in piedi un alleato a 0 punti ferita. Irath ne ha 2: segna −1 alla quantità a ogni uso.", "uso": "Azione bonus per berla o somministrarla a un'altra creatura entro 1,5 metri: chi la beve recupera 2d4 + 2 punti ferita.", "facts": "Peso 0,25 kg · valore di listino 50 mo"}, "pozione di guarigione": {"title": "Pozione di Cura (guarigione)", "type": "Oggetto magico consumabile · guarigione", "desc": "Fiala di fluido magico rosso che ripristina i punti ferita di chi la beve. È la cura d'emergenza più rapida a disposizione di Irath: non richiede slot né concentrazione e può rimettere in piedi un alleato a 0 punti ferita. Irath ne ha 2: segna −1 alla quantità a ogni uso.", "uso": "Azione bonus per berla o somministrarla a un'altra creatura entro 1,5 metri: chi la beve recupera 2d4 + 2 punti ferita.", "facts": "Peso 0,25 kg · valore di listino 50 mo"}, "corda": {"title": "Corda", "type": "Strumenti · scalata e legatura", "desc": "Matassa di corda robusta, di solito circa 15 metri: serve per scalare e calarsi (anche con il rampino), legare prigionieri e carichi, trainare, ancorare e improvvisare ponti o imbracature. Una creatura non consenziente si può legare solo se è afferrata, incapacitata o trattenuta; se le vengono legate le gambe resta trattenuta finché non si libera.", "uso": "Azione di Utilizzo per stringere un nodo con prova di Destrezza (Rapidità di mano) CD 10. La corda si può spezzare con Forza (Atletica) CD 20; per liberarsi da una legatura serve Destrezza (Acrobazia) CD 15 con un'azione.", "facts": "Peso 2,5 kg · valore di listino 1 mo"}, "abito da nobile dragoide e profumo": {"title": "Abito da Nobile Dragoide e Profumo", "type": "Background Nobile · abiti eleganti e profumo", "desc": "Abiti eleganti in stoffe pregiate con dettagli raffinati, degni del rango di Irath: alcuni eventi e luoghi consentono l'accesso solo a chi li indossa, e a corte fanno la differenza tra essere trattato da nobile o da avventuriero di passaggio. Il profumo, in ampolla da 120 millilitri, completa la presenza: dopo averlo applicato, per 1 ora Irath ha vantaggio alle prove di Carisma (Persuasione) per influenzare un umanoide indifferente entro 1,5 metri.", "uso": "Si indossa per occasioni sociali e ufficiali; il profumo si applica prima dell'incontro e il suo effetto dura 1 ora.", "facts": "Abiti eleganti: peso 3 kg, valore 15 mo · profumo: valore 5 mo"}, "abito da nobile": {"title": "Abito da Nobile Dragoide e Profumo", "type": "Background Nobile · abiti eleganti e profumo", "desc": "Abiti eleganti in stoffe pregiate con dettagli raffinati, degni del rango di Irath: alcuni eventi e luoghi consentono l'accesso solo a chi li indossa, e a corte fanno la differenza tra essere trattato da nobile o da avventuriero di passaggio. Il profumo, in ampolla da 120 millilitri, completa la presenza: dopo averlo applicato, per 1 ora Irath ha vantaggio alle prove di Carisma (Persuasione) per influenzare un umanoide indifferente entro 1,5 metri.", "uso": "Si indossa per occasioni sociali e ufficiali; il profumo si applica prima dell'incontro e il suo effetto dura 1 ora.", "facts": "Abiti eleganti: peso 3 kg, valore 15 mo · profumo: valore 5 mo"}, "abiti eleganti": {"title": "Abito da Nobile Dragoide e Profumo", "type": "Background Nobile · abiti eleganti e profumo", "desc": "Abiti eleganti in stoffe pregiate con dettagli raffinati, degni del rango di Irath: alcuni eventi e luoghi consentono l'accesso solo a chi li indossa, e a corte fanno la differenza tra essere trattato da nobile o da avventuriero di passaggio. Il profumo, in ampolla da 120 millilitri, completa la presenza: dopo averlo applicato, per 1 ora Irath ha vantaggio alle prove di Carisma (Persuasione) per influenzare un umanoide indifferente entro 1,5 metri.", "uso": "Si indossa per occasioni sociali e ufficiali; il profumo si applica prima dell'incontro e il suo effetto dura 1 ora.", "facts": "Abiti eleganti: peso 3 kg, valore 15 mo · profumo: valore 5 mo"}, "profumo": {"title": "Abito da Nobile Dragoide e Profumo", "type": "Background Nobile · abiti eleganti e profumo", "desc": "Abiti eleganti in stoffe pregiate con dettagli raffinati, degni del rango di Irath: alcuni eventi e luoghi consentono l'accesso solo a chi li indossa, e a corte fanno la differenza tra essere trattato da nobile o da avventuriero di passaggio. Il profumo, in ampolla da 120 millilitri, completa la presenza: dopo averlo applicato, per 1 ora Irath ha vantaggio alle prove di Carisma (Persuasione) per influenzare un umanoide indifferente entro 1,5 metri.", "uso": "Si indossa per occasioni sociali e ufficiali; il profumo si applica prima dell'incontro e il suo effetto dura 1 ora.", "facts": "Abiti eleganti: peso 3 kg, valore 15 mo · profumo: valore 5 mo"}, "ampolla piena": {"title": "Ampolla piena", "type": "Contenitore · contenuto da verificare", "desc": "Ampolla con capacità di 0,5 litri, registrata in scheda come «piena» senza che sia specificato di cosa: il contenuto andrebbe confermato col DM e annotato nelle note dell'oggetto, perché cambia tutto l'uso (olio da bruciare, acqua santa, acido o altro hanno regole diverse). Il contenitore in sé serve per trasportare liquidi e, se scagliato, si rompe all'impatto liberando il contenuto.", "uso": "Dipende dal contenuto: annotalo nelle note. Come riferimento, olio, acido e acqua santa si lanciano sostituendo un attacco dell'azione di Attacco, contro un bersaglio entro 6 metri.", "facts": "Peso 0,5 kg · ampolla vuota: valore di listino 2 mr"}, "ampolla": {"title": "Ampolla piena", "type": "Contenitore · contenuto da verificare", "desc": "Ampolla con capacità di 0,5 litri, registrata in scheda come «piena» senza che sia specificato di cosa: il contenuto andrebbe confermato col DM e annotato nelle note dell'oggetto, perché cambia tutto l'uso (olio da bruciare, acqua santa, acido o altro hanno regole diverse). Il contenitore in sé serve per trasportare liquidi e, se scagliato, si rompe all'impatto liberando il contenuto.", "uso": "Dipende dal contenuto: annotalo nelle note. Come riferimento, olio, acido e acqua santa si lanciano sostituendo un attacco dell'azione di Attacco, contro un bersaglio entro 6 metri.", "facts": "Peso 0,5 kg · ampolla vuota: valore di listino 2 mr"}, "scudo": {"title": "Scudo", "type": "Armi e armature · difesa", "desc": "Scudo impugnato in una mano che aumenta la Classe Armatura di +2 finché è impugnato: è già compreso nella CA 19 di Irath («con scudo»). Il beneficio richiede competenza negli scudi, che il druido possiede; si può impugnare un solo scudo alla volta e la mano che lo regge non può impugnare armi a due mani o svolgere liberamente le componenti somatiche, salvo focus o simboli sacri montati sullo scudo.", "uso": "Azione di Utilizzo per indossarlo o toglierlo. Con il maglio Spezzamontagne impugnato a due mani lo scudo va riposto: si perde il +2 alla CA ma si guadagna il +1 dell'arma a due mani.", "facts": "Peso 3 kg · valore di listino 10 mo · +2 alla CA"}, "cotta di maglia": {"title": "Cotta di Maglia", "type": "Armatura pesante", "desc": "Armatura pesante di anelli metallici intrecciati: CA base 16, senza aggiungere il modificatore di Destrezza. Richiede Forza 13 (Irath, con Forza 22, la porta senza rallentamenti; sotto quel punteggio la velocità cala di 3 metri) e impone svantaggio alle prove di Destrezza (Furtività). Chi indossa un'armatura pesante senza competenza ha svantaggio alle prove di Forza e Destrezza e non può lanciare incantesimi: il druido è competente, quindi nessun problema. È l'armatura storica di Irath, ora affiancata dall'armatura a piastre.", "uso": "10 minuti per indossarla, 5 minuti per toglierla. Con scudo e stile Difesa: 16 + 2 + 1 = CA 19, la CA attuale in scheda.", "facts": "Peso 27,5 kg · valore di listino 75 mo · CA base 16 · Forza 13 · svantaggio a Furtività"}, "gallette di lichene secco": {"title": "Gallette di lichene secco", "type": "Consumabile · cibo di campagna", "desc": "Gallette di lichene essiccato, cibo da viaggio della campagna: dure, leggere e a lunga conservazione, come le gallette comprese nelle razioni giornaliere del manuale. Non hanno regole speciali nel manuale: valgono come provvista commestibile, utile come spuntino, esca o scorta d'emergenza quando le razioni vere scarseggiano. Irath ne ha 20.", "uso": "Si mangiano fuori combattimento; segna −1 alla quantità a ogni gallette consumata. Se sostituiscano una razione intera lo decide il DM.", "facts": "Peso e valore non indicati nel manuale · oggetto di campagna"}, "gallette": {"title": "Gallette di lichene secco", "type": "Consumabile · cibo di campagna", "desc": "Gallette di lichene essiccato, cibo da viaggio della campagna: dure, leggere e a lunga conservazione, come le gallette comprese nelle razioni giornaliere del manuale. Non hanno regole speciali nel manuale: valgono come provvista commestibile, utile come spuntino, esca o scorta d'emergenza quando le razioni vere scarseggiano. Irath ne ha 20.", "uso": "Si mangiano fuori combattimento; segna −1 alla quantità a ogni gallette consumata. Se sostituiscano una razione intera lo decide il DM.", "facts": "Peso e valore non indicati nel manuale · oggetto di campagna"}, "armatura a piastre": {"title": "Armatura a piastre", "type": "Armatura pesante", "desc": "La migliore armatura non magica del manuale: piastre d'acciaio sagomate e incernierate che coprono tutto il corpo. CA base 18, senza modificatore di Destrezza; richiede Forza 15 (Irath la supera ampiamente; sotto quel punteggio la velocità cala di 3 metri) e impone svantaggio alle prove di Destrezza (Furtività). Chi la indossa senza competenza in armature pesanti ha svantaggio alle prove di Forza e Destrezza e non può lanciare incantesimi: il druido è competente.", "uso": "10 minuti per indossarla, 5 minuti per toglierla: non è un cambio da fare in combattimento. Calcolo potenziale per Irath: 18 (piastre) + 2 (scudo) + 1 (stile Difesa) + 1 (Pettorale di Corteccia Antica) = CA 22. Segnare «Indossata» in inventario non cambia automaticamente la CA in scheda.", "facts": "Peso 32,5 kg · valore di listino 1.500 mo · CA base 18 · Forza 15 · svantaggio a Furtività"}};
const MAGIC_USAGE = {"spezzamontagne": "Si impugna a due mani come arma da mischia da guerra (è anche nella tabella degli attacchi): +10 per colpire (Forza +6 + competenza +3 + 1 magico), 2d6 + 1 danni contundenti (danni senza competenza). Con lo scudo riposto si perde il suo +2 alla CA ma l'arma a due mani dà +1 alla CA. Sintonizzazione richiesta per i suoi effetti.", "sigillo-firmamento": "Anello sintonizzato: i bonus a Carisma, Forza e tiri salvezza sono permanenti finché è indossato e sintonizzato. Il Pilastro della Supernova Divina si attiva levando la mano inanellata, con usi al giorno pari al modificatore di Carisma (cariche qui sotto, ricarica a riposo lungo).", "bracciali-duna": "Si indossano ai polsi: i bonus a Rapidità di Mano e ai tiri per colpire disarmato o con armi leggere sono passivi, senza azioni o cariche.", "pettorale-corteccia": "Si indossa sul torso, sopra o sotto l'armatura secondo il DM: +1 alla CA e +1 ai tiri salvezza su Costituzione, passivi e senza cariche. È compreso nel calcolo potenziale CA 22 con l'armatura a piastre.", "bastione-sacrificio": "Alabarda da impugnare in combattimento (tabella degli attacchi): la Visione Perimetrale è passiva. Il Monolite del Custode è un'azione bonus, 1 carica per riposo lungo (carica qui sotto): pianti il calcio nel terreno e resti immobile per 3 round mentre la barriera protegge gli alleati.", "astro-ghiaccio-ardente": "Spada da impugnare in combattimento (tabella degli attacchi): +1d6 danni da freddo a segno e aura di luce fioca passivi. Il Rancore di Shurruth si attiva colpendo una creatura, 1 volta per riposo breve (carica qui sotto).", "medaglione-drago-spinato": "Si indossa al collo: resistenza al fuoco e immunità a paura e charme magici sono passive, senza azioni o cariche. Attenzione ai malus: niente ritirata prima di aver colpito o subito una ferita significativa, e svantaggio a Persuasione e Inganno.", "drago-senza-ali": "Tratto permanente di campagna: il vantaggio alle prove di presenza fisica è sempre attivo, senza azioni o cariche."};
function itemDescription(name) {
  const key = normalizeKey(name);
  if (ITEM_DESCRIPTIONS[key]) return ITEM_DESCRIPTIONS[key];
  for (const alias of Object.keys(ITEM_DESCRIPTIONS)) {
    if (key.startsWith(alias) || alias.startsWith(key)) return ITEM_DESCRIPTIONS[alias];
  }
  return null;
}
function descriptionText(name) {
  const d = itemDescription(name);
  return d ? d.desc + "\nCome si usa: " + d.uso + "\n" + d.facts : "";
}
const SRD_BOOKMARKS = [{"name":"Combattimento","page":14},{"name":"Condizioni","page":206},{"name":"Druido","page":70},{"name":"Circolo della Luna","page":73},{"name":"Incantesimi","page":118},{"name":"Descrizioni degli incantesimi","page":121},{"name":"Equipaggiamento","page":101},{"name":"Riposi","page":213},{"name":"Danni, PF e tiri contro morte","page":18}];
const SRD_CHAPTERS = [{"name":"Informazioni legali e attribuzione","page":1},{"name":"Come si gioca","page":5},{"name":"Prove con d20, vantaggio/svantaggio, competenza","page":6},{"name":"Azioni, azioni bonus e reazioni","page":10},{"name":"Esplorazione, visione, pericoli e viaggio","page":12},{"name":"Combattimento","page":14},{"name":"Danni e guarigione, PF, tiri contro morte","page":18},{"name":"Creazione del personaggio e avanzamento","page":21},{"name":"Classi","page":32},{"name":"Druido","page":70},{"name":"Lista degli incantesimi da druido","page":73},{"name":"Circolo della Luna","page":73},{"name":"Origini dei personaggi (background e specie)","page":93},{"name":"Dragonide","page":94},{"name":"Talenti","page":98},{"name":"Equipaggiamento: monete, armi, armature","page":101},{"name":"Equipaggiamento d'avventura","page":107},{"name":"Cavalcature, veicoli, vitto e alloggio","page":113},{"name":"Incantesimi: lanciarli e prepararli","page":118},{"name":"Descrizioni degli incantesimi A–Z","page":121},{"name":"Glossario delle regole (condizioni, riposi…)","page":202},{"name":"Strumenti di gioco","page":220},{"name":"Oggetti magici","page":232},{"name":"Oggetti magici A–Z","page":237},{"name":"Mostri","page":289},{"name":"Mostri A–Z","page":294},{"name":"Animali","page":385}];
const MANUAL_SECTIONS = [{"id":"azioni","title":"Azioni in combattimento","intro":"Nel tuo turno hai movimento, un'azione, un'eventuale azione bonus e una reazione per round.","items":[{"name":"Attacco","text":"Attacchi con un'arma o disarmato. Hiril attacca una volta con questa azione; in Forma Selvatica usa gli attacchi della bestia."},{"name":"Scatto","text":"Guadagni movimento extra pari alla tua velocità per questo turno."},{"name":"Disimpegno","text":"Il tuo movimento non provoca attacchi di opportunità per il resto del turno."},{"name":"Schivata","text":"Fino all'inizio del tuo prossimo turno, gli attacchi contro di te hanno svantaggio (se vedi l'attaccante) e hai vantaggio ai tiri salvezza su Destrezza. Si perde se sei Incapacitato o la velocità diventa 0."},{"name":"Afferrare / Spingere","text":"Prova di Atletica (Forza) o Acrobazia (Destrezza) contro la CD di afferrare/spingere del bersaglio: 8 + modificatore di Forza + bonus di competenza. Afferrare rende il bersaglio Afferrato; spingere lo fa cadere Prono o lo allontana di 1,5 m."},{"name":"Aiutare","text":"Un alleato ha vantaggio alla prossima prova di caratteristica o al prossimo attacco contro una creatura entro 1,5 m da te, prima del tuo prossimo turno."},{"name":"Nascondersi","text":"Prova di Furtività (Destrezza) CD 15: se riesci sei Invisibile finché non vieni scoperto, fai rumore, attacchi o lanci un incantesimo con componente verbale."},{"name":"Influenzare","text":"Prova di Carisma (o Saggezza con Addestrare animali) per convincere una creatura a fare qualcosa, in base al suo atteggiamento."},{"name":"Magia","text":"Lanci un incantesimo con tempo di lancio di un'azione, o usi un privilegio che richiede l'azione di Magia (es. Rimprovero dell'empio)."},{"name":"Prepararsi","text":"Scegli una circostanza e l'azione (o il movimento) da compiere con la reazione quando si verifica."},{"name":"Cercare / Studiare","text":"Cercare: prova di Saggezza (Percezione, Intuizione, Medicina o Sopravvivenza). Studiare: prova di Intelligenza (Arcano, Storia, Indagare, Natura o Religione) per ricordare o dedurre informazioni."},{"name":"Utilizzare un oggetto","text":"Usi un oggetto che richiede un'azione, come bere una pozione o attivare un oggetto magico che lo richiede."},{"name":"Attacco di opportunità (reazione)","text":"Quando una creatura che vedi esce dalla tua portata, puoi usare la reazione per un attacco in mischia contro di lei."},{"name":"Copertura","text":"Mezza copertura: +2 a CA e tiri salvezza su Destrezza. Tre quarti: +5. Copertura totale: non puoi essere bersagliato direttamente."}]},{"id":"condizioni","title":"Condizioni","intro":"Gli effetti principali, in breve. Le condizioni attive di Hiril si segnano in scheda, in Difese e condizioni.","items":[{"name":"Accecato","text":"Non vedi: fallisci le prove basate sulla vista, attacchi contro di te con vantaggio, i tuoi attacchi con svantaggio."},{"name":"Affascinato","text":"Non puoi attaccare chi ti ha affascinato né bersagliarlo con effetti dannosi; quella creatura ha vantaggio alle prove sociali con te."},{"name":"Afferrato","text":"Velocità 0; svantaggio agli attacchi contro chiunque tranne chi ti afferra. Finisce se chi afferra è Incapacitato o vieni spostato fuori portata."},{"name":"Assordato","text":"Non senti e fallisci le prove basate sull'udito."},{"name":"Avvelenato","text":"Svantaggio ai tiri per colpire e alle prove di caratteristica."},{"name":"Inabile","text":"Non puoi compiere azioni, azioni bonus o reazioni."},{"name":"Incapacitato","text":"Non puoi compiere azioni, azioni bonus o reazioni; concentrazione interrotta; non puoi parlare; svantaggio all'iniziativa."},{"name":"Invisibile","text":"Non puoi essere visto senza magia o sensi speciali: attacchi contro di te con svantaggio, i tuoi con vantaggio, e sei considerato in copertura totale per essere bersagliato."},{"name":"Paralizzato","text":"Incapacitato, velocità 0, fallisci i tiri salvezza su Forza e Destrezza; attacchi contro di te con vantaggio e, da entro 1,5 m, sono critici automatici."},{"name":"Pietrificato","text":"Trasformato in sostanza inanimata: Incapacitato, velocità 0, resistenza a tutti i danni, immunità a veleno e malattie, non invecchia."},{"name":"Prono","text":"Movimento solo strisciando (o rialzandosi con metà movimento); svantaggio ai tuoi attacchi; attacchi contro di te con vantaggio da entro 1,5 m, con svantaggio da più lontano."},{"name":"Spaventato","text":"Svantaggio a prove e attacchi mentre vedi la fonte della paura; non puoi avvicinarti volontariamente a essa."},{"name":"Stordito","text":"Incapacitato, velocità 0, fallisci i tiri salvezza su Forza e Destrezza; attacchi contro di te con vantaggio."},{"name":"Trattenuto","text":"Velocità 0; attacchi contro di te con vantaggio, i tuoi con svantaggio; svantaggio ai tiri salvezza su Destrezza."},{"name":"Svenuto","text":"Incapacitato e Prono, lasci cadere ciò che impugni; attacchi contro di te con vantaggio e, da entro 1,5 m, critici automatici. A 0 PF inizi i tiri contro morte."},{"name":"Affaticamento","text":"Livelli da 1 a 6: ogni livello dà −2 a prove, attacchi e CD degli incantesimi e −1,5 m di velocità; al livello 6 muori. Un riposo lungo ne rimuove 1."},{"name":"Concentrazione","text":"Se subisci danni mentre mantieni un incantesimo a concentrazione: tiro salvezza su Costituzione, CD 10 o metà dei danni subiti (il maggiore). Solo un incantesimo a concentrazione alla volta."}]},{"id":"riposi","title":"Riposi, PF e tiri contro morte","intro":"Cosa si recupera e quando, per Hiril.","items":[{"name":"Riposo breve (1 ora)","text":"Puoi spendere Dadi Vita (1d8 + modificatore di Costituzione ciascuno) per recuperare PF. Hiril recupera anche gli usi di Forma Selvatica e il lancio gratuito di Passo velato."},{"name":"Riposo lungo (8 ore)","text":"PF al massimo, PF temporanei a zero, tutti gli slot incantesimo, Riserva Lunare, Forma Selvatica, soffio, Bagliore Lunare gratuito e cariche degli oggetti magici ripristinati; recuperi i Dadi Vita spesi. In scheda lo trovi nella tab Riposi."},{"name":"PF temporanei","text":"Assorbono i danni prima dei PF veri; non si sommano tra loro (tieni il valore più alto) e non guariscono."},{"name":"A 0 PF: tiri contro morte","text":"All'inizio di ogni tuo turno tira 1d20 senza bonus: 10+ è un successo, sotto 10 un fallimento. 3 successi: stabile. 3 fallimenti: morto. 20 naturale: torni a 1 PF. 1 naturale: due fallimenti. Subire danni a 0 PF è un fallimento (due se critico). I pallini Successi/Fallimenti sono nel box Punti Ferita della scheda."},{"name":"Danni massicci","text":"Se un colpo ti porta a 0 PF e i danni restanti eguagliano o superano i tuoi PF massimi, muori sul colpo."},{"name":"Guarigione a 0 PF","text":"Qualsiasi guarigione ti riporta cosciente e azzera successi e fallimenti. Riserva Lunare può spendere anche solo 1 punto per stabilizzare."}]},{"id":"incanalare","title":"Forma Selvatica (Circolo della Luna)","intro":"La riserva di energia divina: 2 usi dal livello 3, 3 dal livello 11. Riposo breve +1 uso, riposo lungo tutti.","items":[{"name":"Percezione del divino (liv. 3)","text":"Azione bonus: per 10 minuti sai dove sono celestiali, immondi e non morti entro 18 m e percepisci luoghi/oggetti consacrati o profanati."},{"name":"Arma sacra (Devozione, liv. 3)","text":"Quando compi l'azione di Attacco, consacri un'arma da mischia per 10 minuti: +modificatore di Carisma ai tiri per colpire, luce intensa 6 m e fioca altri 6 m, danni radianti a scelta."},{"name":"Rimprovero dell'empio (Devozione, liv. 3)","text":"Azione di Magia: immondi e non morti entro 9 m, tiro salvezza su Saggezza contro la tua CD o Spaventati per 1 minuto e costretti ad allontanarsi."},{"name":"Scacciare i nemici (liv. 9)","text":"Azione di Magia: creature scelte entro 18 m, tiro salvezza su Saggezza o Spaventate per 1 minuto con velocità 0."},{"name":"In scheda","text":"Nella scheda Azioni, la sezione Forma Selvatica spiega ogni opzione e il pulsante Usa consuma un uso e lascia il promemoria dell'effetto attivo."}]},{"id":"paladino","title":"Druido: promemoria rapidi","intro":"I privilegi che usi più spesso in sessione.","items":[{"name":"Riserva Lunare","text":"Riserva di 5 × livello punti: azione bonus, tocchi una creatura e ripristini PF dalla riserva. Spendendo 5 punti rimuovi anche la condizione Avvelenato. Dal livello 14 (Tocco ristoratore) rimuovi anche altre condizioni."},{"name":"Bagliore Lunare","text":"Sempre preparata dal livello 2, con 1 lancio gratuito per riposo lungo: subito dopo un colpo in mischia, azione bonus, 2d8 danni radianti extra (+1d8 per ogni slot sopra il 1°; +1d8 contro immondi e non morti)."},{"name":"Aura di protezione (liv. 6)","text":"Tu e gli alleati entro 3 m (9 m dal livello 18) aggiungete il tuo modificatore di Carisma (minimo +1) ai tiri salvezza, finché sei cosciente."},{"name":"Preparare incantesimi","text":"Dopo un riposo lungo puoi cambiare gli incantesimi preparati. Il numero dipende dal livello (vedi Progressione); quelli del Giuramento e dei privilegi sono sempre preparati e non contano nel numero."},{"name":"Cavalcatura fedele (liv. 5)","text":"Trova cavalcatura sempre preparato, con 1 lancio gratuito per riposo lungo."}]}];
const FEATURES_BY_LEVEL = {"2":["Forma Selvatica","Compagno Selvatico"],"3":["Circolo della Luna: Forme del Circolo, CA Lunare, Robustezza Felina"],"4":["Aumento dei punteggi di caratteristica o talento (liv. 4)"],"5":["Recupero Naturale","Incantesimi di 3° livello"],"6":["Privilegio del Circolo della Luna"],"7":["Colpo Elementale / Potenza Primordiale","Incantesimi di 4° livello"],"8":["Aumento dei punteggi di caratteristica o talento (liv. 8)"],"9":["Incantesimi di 5° livello"],"10":["Privilegio del Circolo della Luna"],"11":["Incantesimi di 6° livello"],"12":["Aumento dei punteggi di caratteristica o talento (liv. 12)"],"13":["Incantesimi di 7° livello"],"14":["Privilegio del Circolo della Luna"],"15":["Colpo Elementale migliorato","Incantesimi di 8° livello"],"16":["Aumento dei punteggi di caratteristica o talento (liv. 16)"],"17":["Incantesimi di 9° livello"],"18":["Incantesimi Bestiali"],"19":["Dono epico o talento (liv. 19)"],"20":["Archidruido"]};


/* ---------- Icone (SVG in linea, tratto sottile come nello Space) ---------- */
const ICON_PATHS = {
  list: '<path d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  dices: '<rect width="12" height="12" x="2" y="10" rx="2"/><path d="m17.92 14 3.5-3.5a2.12 2.12 0 0 0 0-3L14 4"/><path d="M6 18h.01M10 14h.01M15 6h.01M18 9h.01"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-6.5 0-3-2-5.5-3.5-7C14 6.8 13 5 13 2c-3 2-5 4.8-5 8-1-.7-1.7-1.7-2-3-1.2 1.5-2 3.4-2 5.5C4 17.5 7.5 22 12 22z"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  star: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 11v6M14 11v6"/>',
  pencil: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  funnel: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21L8 9l2.5-6M12 21l4-12-2.5-6"/>',
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
  heart: '<path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6.2a5 5 0 1 1 7.5 6.4z"/>',
  feather: '<path d="M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.154a6 6 0 0 0-8.49-8.49L5.596 9.924A2 2 0 0 0 5.008 11.34V18a1 1 0 0 0 1 1z"/><path d="m16 8-9.04 9.06"/><path d="M17.5 15H9"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  swords: '<path d="M4 4l11 11M15 4l5 5-9.5 9.5a2.1 2.1 0 0 1-3-3zM4 15l5 5M14 4l6 6M20 14l-6 6"/>',
  trend: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  notebook: '<path d="M5 3h14v18H5zM9 3v18M13 8h4M13 12h4"/>',
  pen: '<path d="m12 19 7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>',
  eraser: '<path d="m7 21-4.3-4.3a2.4 2.4 0 0 1 0-3.4l9.6-9.6a2.4 2.4 0 0 1 3.4 0l5.6 5.6a2.4 2.4 0 0 1 0 3.4L13 21M22 21H7"/>',
  rotate: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
  headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/><path d="M21 19a4 4 0 0 1-4 3h-3"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
  paw: '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
};
function icon(name, size) {
  const s = size || 16;
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON_PATHS[name] || "") + "</svg>";
}

/* ---------- Utilità ---------- */
function clone(x) { return JSON.parse(JSON.stringify(x)); }
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
/* Immagini salvate (foto party, mappe, famiglio, bestiario): accettate solo
   come data URL base64 rigorose, senza virgolette/spazi che possano uscire
   dall'attributo src. Le foto caricate dall'app sono JPEG da canvas. */
const SAFE_IMAGE_DATA_URL = /^data:image\/(?:png|jpe?g|gif|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
function safeImageDataUrl(v) {
  return typeof v === "string" && SAFE_IMAGE_DATA_URL.test(v) ? v : "";
}
function abilityMod(score) { return Math.floor((score - 10) / 2); }
function signed(n) { return n >= 0 ? "+" + n : "−" + Math.abs(n); }
function fmt(n) { return String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
function clampInt(v, min, max, fallback) {
  const n = Number.parseInt(v, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
function newId(prefix) {
  return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
}
function normalizeKey(value) {
  return String(value).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim();
}
function progressionFor(level) {
  return PROGRESSION[Math.min(20, Math.max(1, level)) - 1] || PROGRESSION[4];
}
function xpForLevel(level) { return XP_THRESHOLDS[Math.min(20, Math.max(1, level)) - 1] || 0; }
function unlockAt(spellLevel) { return [1, 1, 3, 5, 7, 9][spellLevel] || 1; }
function isAlwaysPrepared(spell, level) {
  return (spell.oathAt !== undefined && level >= spell.oathAt) ||
    (spell.alwaysAt !== undefined && level >= spell.alwaysAt);
}
function parseBonus(detail) {
  const m = /([+-]\d+)/.exec(detail || "");
  return m ? Number.parseInt(m[1], 10) : null;
}
/* Bonus per colpire con un'arma, scomposto in modo trasparente: se nel
   dettaglio è scritta la competenza, il bonus si calcola dai valori
   correnti (caratteristica + competenza + eventuale magico), così la
   competenza +3 non manca dal totale anche con testi vecchi da backup
   (+6/+7): Forza +6 + competenza +3 = +9, Spezzamontagne +1 magico = +10.
   I danni non includono la competenza. Senza «competenza» nel dettaglio
   vale il numero scritto a mano da Andrea. */
/* Randello incantato (Manuale del Giocatore 2024): trucchetto, azione
   bonus, durata 1 minuto (10 round), solo clava o bastone ferrato.
   Da attivo Hiril usa Saggezza invece di Forza per colpire e danni, il
   dado diventa d8 (d10 al 5°, d12 all'11°, 2d6 al 17°) e i danni possono
   essere contundenti o da forza. Termina se lo rilancia o lascia l'arma.
   Stato salvato in character.shillelagh; di partenza attivo, come lo usa
   Andrea in mischia. Falcetto, mazza e arco non sono idonei. */
function shillelaghState(c) {
  if (!c.shillelagh || typeof c.shillelagh !== "object") {
    c.shillelagh = { active: true, rounds: 10, dmgType: "contundenti" };
  }
  const sh = c.shillelagh;
  if (typeof sh.active !== "boolean") sh.active = true;
  sh.rounds = clampInt(sh.rounds, 0, 10, sh.active ? 10 : 0);
  if (sh.dmgType !== "forza") sh.dmgType = "contundenti";
  if (sh.active && sh.rounds <= 0) sh.rounds = 10;
  return sh;
}
function isShillelaghWeapon(weapon) {
  return /bastone ferrato|randello|\bclava\b/i.test(weapon.name || "");
}
function shillelaghDie(level) {
  return level >= 17 ? "2d6" : level >= 11 ? "1d12" : level >= 5 ? "1d10" : "1d8";
}
function shillelaghBoxHtml(c, weapon) {
  const sh = shillelaghState(c);
  const wis = abilityMod(c.abilities.wis), str = abilityMod(c.abilities.str);
  const die = shillelaghDie(c.level);
  const helpKey = weapon.id + ":Randello incantato";
  let h = '<div class="shillelagh-box' + (sh.active ? " on" : "") + '" role="group" ' +
    'aria-label="Randello incantato su ' + esc(weapon.name) + '">';
  h += '<div class="shillelagh-head"><strong>Randello incantato</strong>' +
    '<button type="button" class="weapon-chip" aria-expanded="' + (ui.openHelp === helpKey) +
    '" aria-label="' + (ui.openHelp === helpKey ? "Chiudi" : "Apri") +
    ' spiegazione Randello incantato" data-act="weapon-help" data-arg="' + esc(helpKey) +
    '">?</button>' +
    (sh.active
      ? '<span class="shillelagh-status">Attivo · ' + sh.rounds + " round rimasti (1 minuto)</span>"
      : '<span class="shillelagh-status off">Spento · bastone normale con Forza ' + signed(str) + "</span>") +
    "</div>";
  if (ui.openHelp === helpKey) {
    h += '<p class="weapon-help"><strong>Formula:</strong> azione bonus, durata 1 minuto (10 round), ' +
      "solo clava o bastone ferrato. Da attivo colpire 1d20 + Saggezza " + signed(wis) +
      " + competenza " + signed(c.proficiencyBonus) + " = " + signed(wis + c.proficiencyBonus) +
      " (niente Forza " + signed(str) + "); danni " + die + signed(wis) +
      " contundenti o da forza a scelta (dado d8, d10 al 5°, d12 all'11°, 2d6 al 17°). " +
      "Termina se lo rilanci o lasci andare l'arma. Da spento: colpire " +
      signed(str + c.proficiencyBonus) + " con Forza, danni 1d6" + signed(str) +
      " contundenti. Saggezza, Forza e competenza si modificano in scheda e i valori si aggiornano.</p>";
  }
  h += '<div class="shillelagh-actions">' +
    (sh.active
      ? '<button type="button" class="btn" aria-pressed="true" data-act="shillelagh-toggle">' +
        "Termina Randello incantato</button>" +
        '<button type="button" class="btn" data-act="shillelagh-round" aria-label="Segna la fine del turno: un round in meno di Randello incantato">Fine turno −1 round</button>' +
        '<button type="button" class="btn" data-act="shillelagh-recast" aria-label="Rilancia Randello incantato: azione bonus, durata di nuovo 1 minuto">Rilancia (azione bonus)</button>'
      : '<button type="button" class="btn btn-red" aria-pressed="false" data-act="shillelagh-toggle">' +
        "Lancia Randello incantato (azione bonus, 1 minuto)</button>") +
    "</div>";
  if (sh.active) {
    h += '<div class="shillelagh-types" role="group" aria-label="Tipo di danno del Randello incantato">' +
      '<span class="label">Danni</span>' +
      [["contundenti", "Contundenti"], ["forza", "Da forza"]].map(([v, label]) =>
        '<button type="button" class="chip' + (sh.dmgType === v ? " active" : "") +
        '" aria-pressed="' + (sh.dmgType === v) + '" data-act="shillelagh-type" data-arg="' + v +
        '">' + label + "</button>").join("") + "</div>";
  }
  return h + "</div>";
}
function weaponAttackFor(c, weapon) {
  if (isShillelaghWeapon(weapon)) {
    const sh = shillelaghState(c);
    if (sh.active) {
      const wis = abilityMod(c.abilities.wis);
      return {
        bonus: wis + c.proficiencyBonus,
        breakdown: "Saggezza " + signed(wis) + " invece di Forza, competenza " +
          signed(c.proficiencyBonus) + " · Randello incantato attivo",
      };
    }
    const str = abilityMod(c.abilities.str);
    return {
      bonus: str + c.proficiencyBonus,
      breakdown: "Forza " + signed(str) + " + competenza " + signed(c.proficiencyBonus) +
        " · Randello incantato spento",
    };
  }
  const written = parseBonus(weapon.detail);
  if (written === null) return null;
  if (!/competenza/i.test(weapon.detail || "")) return { bonus: written, breakdown: "" };
  const ability = ABILITIES.find((a) => new RegExp(a.name, "i").test(weapon.detail)) || ABILITIES[0];
  const mod = abilityMod(c.abilities[ability.key]);
  const magicMatch = /\+\s*(\d+)\s*magico/i.exec(weapon.detail);
  const magic = magicMatch ? Number.parseInt(magicMatch[1], 10) : 0;
  return {
    bonus: mod + c.proficiencyBonus + magic,
    breakdown: ability.name + " " + signed(mod) + " + competenza " + signed(c.proficiencyBonus) +
      (magic ? " + " + magic + " magico" : ""),
  };
}
/* Danno arma con bonus: dado + caratteristica (Forza +6) + magico;
   competenza mai ai danni. Astro 1d8+6 +1d6 freddo; Bastione 1d10+6
   (1d4 talento = attacco bonus separato); Spezzamontagne 2d6+7. */
function weaponDamageFor(c, weapon) {
  if (isShillelaghWeapon(weapon)) {
    const sh = shillelaghState(c);
    if (sh.active) {
      const wis = abilityMod(c.abilities.wis);
      const die = shillelaghDie(c.level);
      const type = sh.dmgType === "forza" ? "da forza" : "contundenti";
      return {
        display: die + signed(wis) + " " + type,
        formulaText: die + (wis !== 0 ? " " + (wis > 0 ? "+" : "-") + " " + Math.abs(wis) : ""),
        breakdown: "Saggezza " + signed(wis) + " invece di Forza · Randello incantato, dado " +
          die + " al livello " + c.level + " · danni " + type + " · competenza non ai danni",
      };
    }
    const str = abilityMod(c.abilities.str);
    const baseDie = /\bclava\b/i.test(weapon.name || "") ? "1d4" : "1d6";
    return {
      display: baseDie + signed(str) + " contundenti",
      formulaText: baseDie + (str !== 0 ? " " + (str > 0 ? "+" : "-") + " " + Math.abs(str) : ""),
      breakdown: "Forza " + signed(str) + " · bastone normale, Randello incantato spento" +
        " · competenza non ai danni",
    };
  }
  const raw = (weapon.extra.replace(/^danno\s*/i, "").split("·")[0] || "").trim() || "—";
  if (/soffio/i.test(weapon.name)) return { display: raw, formulaText: raw, breakdown: "nessun bonus ai danni" };
  const dice = [...raw.matchAll(/(\d*)\s*d\s*(100|20|12|10|8|6|4)\b/gi)].map((m) => (m[1] || "1") + "d" + m[2]);
  if (!dice.length) return { display: raw, formulaText: raw, breakdown: "" };
  const ability = ABILITIES.find((a) => new RegExp(a.name, "i").test(weapon.detail)) || ABILITIES[0];
  const mod = abilityMod(c.abilities[ability.key]);
  const magicMatch = /\+\s*(\d+)\s*magico/i.exec(weapon.detail);
  const magic = magicMatch ? Number.parseInt(magicMatch[1], 10) : 0;
  const totalMod = mod + magic;
  if (/bastione/i.test(weapon.name)) {
    return {
      display: "1d10" + signed(mod) + " tagliente · 1d4" + signed(mod) + " contundente",
      formulaText: "1d10 + 1d4 + " + mod * 2,
      breakdown: "tagliente {d10} " + signed(mod) + " = {sub10} · contundente {d4} " +
        signed(mod) + " = {sub4} · competenza non ai danni",
    };
  }
  const mainDice = dice;
  const cold = /freddo/i.test(raw) && mainDice.length > 1;
  const display = cold
    ? mainDice[0] + signed(totalMod) + " + " + mainDice.slice(1).join(" + ") + " freddo"
    : mainDice.join(" + ") + (totalMod !== 0 ? signed(totalMod) : "");
  const formulaText = mainDice.join(" + ") +
    (totalMod !== 0 ? " " + (totalMod > 0 ? "+" : "-") + " " + Math.abs(totalMod) : "");
  const breakdown = ability.name + " " + signed(mod) + (magic ? " + " + magic + " magico" : "") +
    (cold ? " · dado freddo separato" : "") + " · competenza non ai danni";
  return { display, formulaText, breakdown };
}
function weaponSpecialtyHelp(name) {
  if (/bastone ferrato|randello|clava/i.test(name)) return [
    ["Randello incantato", "Trucchetto (azione bonus, 1 minuto = 10 round): sul bastone ferrato o sulla clava usi Saggezza invece di Forza per colpire e danni. Ora: colpire 1d20 + Saggezza +6 + competenza +2 = +8; danni 1d8 + 6 contundenti o da forza a scelta. Il dado cresce col livello: d10 al 5°, d12 all'11°, 2d6 al 17°. Termina se lo rilanci o lasci andare l'arma. Da spento il bastone torna normale: colpire con Forza -3 + competenza +2 = -1, danni 1d6 -3 contundenti."],
    ["Versatile (1d6/1d8)", "Senza Randello incantato: a una mano 1d6, a due mani 1d8, più Forza in entrambi i casi."],
    ["Padronanza: Rovesciamento", "Se colpisci una creatura, puoi costringerla a un tiro salvezza su Costituzione (CD 8 + modificatore usato per colpire + competenza): se fallisce, cade prona. Usabile solo se hai scelto il bastone ferrato con Padronanza d'armi."],
  ];
  if (/bastione|alabarda/i.test(name)) return [
    ["Pesante", "Svantaggio ai tiri per colpire se la Forza è inferiore a 13 (Hiril ha Forza 4: svantaggio)."],
    ["Due mani", "Serve impugnarla con entrambe le mani per attaccare."],
    ["Portata", "+1,5 m alla portata: colpisci e fai attacchi di opportunità fino a 3 m."],
    ["Padronanza: Doppio fendente", "Se colpisci una creatura, puoi fare un altro attacco con la stessa arma contro un'altra creatura entro 1,5 m dalla prima e a portata; se va a segno, niente modificatore di caratteristica ai danni (salvo se negativo). Una volta per turno. Usabile solo se hai scelto l'alabarda con Padronanza d'armi."],
  ];
  if (/astro|spada lunga/i.test(name)) return [
    ["Versatile (1d8/1d10)", "A una mano fa 1d8, a due mani 1d10 (più Forza +6 in entrambi i casi)."],
    ["Padronanza: Fiaccare", "Se colpisci una creatura, avrà svantaggio al prossimo tiro per colpire prima dell'inizio del tuo prossimo turno. Usabile solo se hai scelto la spada lunga con Padronanza d'armi."],
  ];
  if (/spezzamontagne|maglio/i.test(name)) return [
    ["Pesante", "Svantaggio ai tiri per colpire se la Forza è inferiore a 13 (Hiril ha Forza 4: svantaggio)."],
    ["Due mani", "Serve impugnarlo con entrambe le mani per attaccare."],
    ["Padronanza: Rovesciamento", "Se colpisci una creatura, puoi costringerla a un tiro salvezza su Costituzione CD 17 (8 + Forza +6 + competenza +3): se fallisce, cade prona. Usabile solo se hai scelto il maglio con Padronanza d'armi."],
  ];
  if (/artigli/i.test(name)) return [
    ["Attacco senz'armi", "Colpisci con gli artigli retrattili: 1d4 + Forza +6 taglienti. Nessuna proprietà di padronanza."],
  ];
  if (/soffio/i.test(name)) return [
    ["Arma a soffio", "Linea di acido 9 m × 1,5 m: tiro salvezza su Destrezza CD 13, 2d10 danni da acido se fallisce. Nessuna proprietà di padronanza."],
  ];
  return [];
}
function weaponSpecialtyDefault(name) {
  if (/bastone ferrato|randello/i.test(name)) return "Bastone ferrato · Versatile (1d6/1d8) · Padronanza: Rovesciamento";
  if (/\bclava\b/i.test(name)) return "Clava · Leggera · Padronanza: Rallentamento";
  if (/bastione|alabarda/i.test(name)) return "Alabarda · Pesante, Due mani, Portata 3 m · Padronanza: Doppio fendente";
  if (/astro|spada lunga/i.test(name)) return "Spada lunga · Versatile (1d8/1d10) · Padronanza: Fiaccare";
  if (/spezzamontagne|maglio/i.test(name)) return "Maglio · Pesante, Due mani · Padronanza: Rovesciamento";
  if (/artigli/i.test(name)) return "Attacco senz'armi · nessuna padronanza";
  if (/soffio/i.test(name)) return "Arma a soffio · nessuna padronanza";
  return "";
}
/* Correzione una tantum del testo salvato (2026-12-29): riscrive il
   dettaglio delle armi competenti con totale e scomposizione corretti.
   Marcatore weaponsProficiencyAt letto solo dai dati salvati: dopo,
   modifiche di Andrea non vengono annullate. Danni invariati. */
/* Famiglio aggiunto da Andrea il 2026-12-30: Simba, Leone celestiale.
   Inserimento una tantum: riempie solo nome/forma/tipo vuoti e non
   sovrascrive valori salvati da Andrea; il marcatore, letto solo dai
   dati salvati, impedisce di reinserirlo se modifica o svuota i campi. */
function applyFamiliarSimba(character) { return;
  if (character.familiarSimbaAt) return;
  if (!character.familiar || typeof character.familiar !== "object") character.familiar = defaultFamiliar();
  if (!String(character.familiar.name || "").trim()) character.familiar.name = "Simba";
  if (!String(character.familiar.form || "").trim()) character.familiar.form = "Leone celestiale";
  if (!String(character.familiar.creatureType || "").trim()) character.familiar.creatureType = "celestiale";
  character.familiarSimbaAt = "2026-12-30";
}
function applyWeaponsProficiency(character) {
  if (character.weaponsProficiencyAt) return;
  character.weapons = (character.weapons || []).map((weapon) => {
    const attack = weaponAttackFor(character, weapon);
    if (!attack || !attack.breakdown) return weapon;
    return Object.assign({}, weapon, {
      detail: signed(attack.bonus) + " (" + attack.breakdown + ")",
    });
  });
  character.weaponsProficiencyAt = "2026-12-29";
}

/* ---------- Stato: seed, salvataggio locale, compatibilità backup ---------- */
const RESOURCE_KEYS = ["theme", "hpCurrent", "hpMax", "hpTemp", "slots1", "slots2", "slots3",
  "slots4", "slots5", "layOnHands", "channelDivinity", "sketchJson"];

function defaultFamiliar() {
  return {
    name: "", form: "Folletto (Compagno Selvatico)", creatureType: "folletto", summoned: false, slotLevel: 0,
    armorClass: 13, hpCurrent: 10, hpMax: 10, speed: "9 m, volare 18 m",
    senses: "Percezione passiva 10", abilities: { str: 3, dex: 15, con: 10, int: 14, wis: 12, cha: 11 },
    attacks: "Spendi un uso di Forma Selvatica per lanciare Trova Famiglio senza componenti materiali; il famiglio è un folletto e svanisce dopo un riposo lungo.",
    notes: "", image: "", bonusAction: ""
  };
}
/* Schede party aggiornate il 2026-12-29 su richiesta di Andrea: Hiril è
   compagna della Compagnia (non semplice alleata) e le schede degli altri
   sette riportano solo dati noti da riassunti, chat Discord e materiali
   forniti da Andrea. Ruolo/razza/classe solo se noti; campi modificabili.
   Inserimento una tantum in normalizeState (marcatore partySchedeAt):
   sostituisce le vecchie schede predefinite e, se Andrea ha già modificato
   una scheda, aggiunge l'aggiornamento in fondo senza cancellare le sue
   modifiche. Le foto party (photoDataUrl) non vengono mai toccate. */
const PARTY_UPDATES = [
  {
    "body": "Ruolo e identità\nCompagna della Compagnia dei Sette e druida. È il Guardiano della Volpe Argentata, scelta da Argento, il Dio Volpe. Razza e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nHiril è cresciuta nel Bosco Frondoso, foresta antica che lambisce le mura di Veridiana, la grande città degli elfi. I genitori erano custodi di un piccolo santuario dedicato a Silvanus, ma nel bosco tutti veneravano un'entità più antica e locale: Argento, spirito stesso della foresta. Da bambina imparava le erbe curative dalla madre e il linguaggio degli animali dal padre.\n\nNell'anno della Cometa di Sangue, il druido anziano Morgath lesse i segni di una profezia: Vanthraxx, il Drago del Vuoto, sta per risvegliarsi e il suo primo obiettivo è Argento; se il Dio Volpe verrà divorato, la foresta morirà e l'oscurità si estenderà ovunque. Quella notte Hiril sognò Argento rannicchiata ai piedi della Grande Quercia, con gli animali terrorizzati dietro di lei e l'oscurità a forma di drago sopra di loro: «Aiutami, piccola custode…». Al risveglio, sulla guancia destra le era apparso il Marchio della Luna d'Argento: una mezzaluna stilizzata circondata da piccole stelle, luminosa come diamanti purissimi. Morgath le affidò la sua collana, un antico amuleto di diaspro, e la mandò a Veridiana per cercare nei grandi archivi e nelle biblioteche proibite i primi indizi su come salvare Argento e fermare Vanthraxx.\n\nEventi e oggetti noti\nA Veridiana ha aiutato la Compagnia ad accedere al piano commerciale e borghese e ha tenuto per sé il Condotto dei Sospiri. Negli Archivi Proibiti il gruppo ha cercato di salvarla dal Guardiano Errante. Nella foresta corrotta ha ucciso la viverna psichica con il randello incantato, ottenendo un premio/maledizione non ancora chiarito. Il suo ritardo ha complicato la fuga dall'élite goblin nel Deserto di Solis; nel Tempio Dimenticato era con Zarak e il libro, e a Zahar ha rubato l'effige reale nel mausoleo insieme a Loki. Oggetti noti: collana-amuleto di diaspro di Morgath e randello incantato.\n\nRelazione con Irath\nÈ una compagna della Compagnia e condivide con Irath la lotta contro Vanthraxx. Nei materiali disponibili non è descritto un legame personale più specifico: questo campo resta modificabile.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dai materiali forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Compagnia dei Sette · Druida — Guardiano della Volpe Argentata",
    "oldBody": "Druida incontrata a Veridiana: ha aiutato il gruppo ad accedere al piano commerciale e borghese, tenuto per sé il Condotto dei Sospiri e ucciso la viverna psichica col randello incantato, ottenendo premio/maledizione.",
    "oldExtra": "Alleata del gruppo · Druida",
    "title": "Hiril"
  },
  {
    "body": "Ruolo e identità\nCompagno della Compagnia dei Sette. Razza, classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nAll'inizio della campagna restava aperta la domanda se Runara lo avesse curato e avesse parlato con Loki delle sue origini. Dopo il collasso del portale di Valerius, Thordak si è coperto con un sacco di iuta. Ha subito le conseguenze del contratto di Thistle e, grazie a Sibilus, avrebbe dovuto ricevere una spada magica: esito e proprietà non sono chiariti nei riassunti.\n\nIl suo passato familiare è legato all'Alto Elfo Narfam: la famiglia di Thordak ne nascondeva da generazioni l'omicidio. Insieme a Otto e Loki ha spezzato la maledizione e liberato Narfam; durante la fuga dal crollo Bram e Relic sono rimasti indietro. Quando il Giullare ha rivelato la sua vera essenza, Vorath, Divoratore degli Echi, Thordak ha sacrificato l'elsa di Narfam: Vorath è stata ridotta in polvere. In precedenza era stato rapito dal Giullare nei sotterranei di Skryfall.\n\nEventi e oggetti noti\nContratto di Thistle e sue conseguenze; possibile spada magica promessa tramite Sibilus; elsa di Narfam, sacrificata contro Vorath.\n\nRelazione con Irath\nCompagno della Compagnia: insieme a Irath ha affrontato e sconfitto Vorath, con Irath che sfogava la rabbia e Thordak che compiva il sacrificio dell'elsa. Altri dettagli personali non sono noti.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Compagnia dei Sette · Razza e classe non note",
    "oldBody": "La sua famiglia nascondeva da generazioni l'omicidio dell'Alto Elfo Narfam; ha sacrificato l'elsa di Narfam per ridurre Vorath in polvere. Runara doveva curarlo. Dopo il portale di Valerius si è coperto con un sacco di iuta.",
    "oldExtra": "Compagnia dei Sette",
    "title": "Thordak"
  },
  {
    "body": "Ruolo e identità\nCompagno della Compagnia dei Sette. Era un aasimar ed è diventato demoniaco nello spirito e nella forma; classe e altri dati di scheda non sono noti. Chi sia davvero e perché sia così temuto resta una domanda aperta fin dalle prime sessioni.\n\nStoria nota\nA Sonno del Drago qualcuno lo ha attaccato e Runara doveva parlargli delle sue origini. Nella Guglia del Tuono Eterno ha fatto esplodere il Mastro Bibliotecario con la sua ferocia necrotica. Ha sconfitto Khaz-Mud il FangoForgia alla porta di Ossidiana del Cuore della Montagna, già in forma demoniaca, e con Otto e Thordak ha spezzato la maledizione di Narfam. Ha ritrovato Relic Naso d'Oro, suo fidato compagno, poi rivelatosi sicario del clan dei Ratti della Piaga.\n\nA Veridiana, allucinato dall'oro insieme a Otto, non ha visto la corruzione della Casa d'Aste; durante la fuga dagli Archivi Proibiti ha alleggerito Zarak. Con Otto ha sconfitto i quasit invisibili nella foresta corrotta. Dopo la battaglia per la Foresta di Smeraldo era sparito; è tornato ferito nel Deserto di Solis, ma aveva salvato Relic. Con Irath e Zarak ha posto fine al regno psicologico di Morrigan. A Zahar è stato risucchiato in un anello maledetto a forma di teschio, ha salvato gli Accademici con Enel e Fiona e ha rubato l'effige reale con Hiril. Allo scavo ha decapitato il generale orco Vrakov.\n\nEventi e oggetti noti\nTrasformazione demoniaca; anello maledetto a forma di teschio; legame con Relic Naso d'Oro, poi traditore del gruppo.\n\nRelazione con Irath\nCompagno della Compagnia, ma quasi un opposto morale: VARYANON ha descritto Irath come onesto, contrario ai sotterfugi e fedele alle regole, «esattamente l'esatto opposto di Loki». Hanno comunque combattuto fianco a fianco, per esempio contro Morrigan.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dalla chat Discord forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Compagnia dei Sette · Aasimar diventato demoniaco — classe non nota",
    "oldBody": "Un tempo aasimar, ora demoniaco nello spirito e nella forma; chi è davvero e perché è così temuto resta una domanda aperta. Ha fatto esplodere il Mastro Bibliotecario con la ferocia necrotica e decapitato Vrakov. Il suo fidato Relic si è rivelato un sicario.",
    "oldExtra": "Compagnia dei Sette",
    "title": "Loki"
  },
  {
    "body": "Ruolo e identità\nCompagno della Compagnia dei Sette. Razza, classe e altri dati di scheda non sono noti dai materiali disponibili; nei riassunti usa radici e poteri legati alla natura, senza che la classe sia dichiarata.\n\nStoria nota\nSul Soffio del Vento ha trovato la via di fuga quando l'acqua sospesa dalla Stasi idrica ha travolto il gruppo. A Skryfall ha stritolato Arthas l'Eterno con le radici. Ha scoperto che suo fratello è morto lasciandogli un messaggio criptico, il cui contenuto resta da chiarire. Nei sotterranei ha rotto la valvola del boiler, facendo salire la pressione e muovere il golem colossale.\n\nA Veridiana è diventato un eroe popolare uccidendo un capitano corrotto. Nel Tempio Dimenticato era con Fiona tra le spezie mentre il gruppo cercava le tre chiavi; a Zahar ha salvato gli Accademici con Loki e Fiona, ottenendo la pergamena contro le difese necrotiche di Malik. Allo scavo, Relic lo ha sequestrato attraverso il portale di Tesla. Nella stanza congelata, Auromsol lo ha inglobato insieme a Otto prima di essere ridotto in poltiglia.\n\nEventi e oggetti noti\nMessaggio criptico del fratello morto; sequestro da parte di Relic; inglobamento in Auromsol. Nella chat Discord, Irath rimuginava su un simbolo mostratogli da Enel, poi collegato alla Foresta di Smeraldo.\n\nRelazione con Irath\nCompagno della Compagnia; nessun legame personale più specifico è descritto nei materiali disponibili.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dalla chat Discord forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Compagnia dei Sette · Razza e classe non note",
    "oldBody": "Ha trovato la via di fuga dal Soffio del Vento, stritolato Arthas con le radici e ucciso un capitano corrotto a Veridiana diventando un eroe popolare. Suo fratello è morto lasciandogli un messaggio criptico. Sequestrato da Relic attraverso il portale di Tesla.",
    "oldExtra": "Compagnia dei Sette",
    "title": "Enel"
  },
  {
    "body": "Ruolo e identità\nCompagna della Compagnia dei Sette. Razza, classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nNella grotta psichica è stata attirata da un relitto con uno scrigno oscuro; nella stessa impresa un pezzo del Crogiolo dei Sette Fuochi, manufatto Thay creduto perduto, è stato recuperato da Kaelen. Nei sotterranei di Skryfall, Vane l'Alchimista le ha regalato il Cuore di Aethelgard per rimontare l'Alambicco delle Ere. Dopo la fuga dalle prigioni di Veridiana è tornata con un'armatura ancestrale.\n\nA Zahar era sparita; è tornata integra nel corpo ma devastata nella mente, prima della caduta nel Tempio Dimenticato, dove era con Enel tra le spezie. Quando Otto si è risvegliato diavolesco pronunciando il nome Bael, nei suoi occhi c'era terrore: un segreto che potrebbe incrinare il party. Ha salvato gli Accademici con Loki ed Enel. Nella stanza congelata dello scavo ha estratto la Sfera della Luce Perenne da Auromsol. Sull'isola di Oros Vulk, la sua statuetta è inspiegabilmente agitata.\n\nEventi e oggetti noti\nCuore di Aethelgard e Alambicco delle Ere; armatura ancestrale; statuetta agitata a Oros Vulk; sparizione a Zahar e ritorno con la mente devastata; reazione di terrore al nome Bael.\n\nRelazione con Irath\nCompagna della Compagnia; nessun legame personale più specifico è descritto nei materiali disponibili.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Compagnia dei Sette · Razza e classe non note",
    "oldBody": "Attirata da un relitto con scrigno oscuro; ha recuperato un pezzo del Crogiolo dei Sette Fuochi e rimontato l'Alambicco delle Ere con il Cuore di Aethelgard. Ha estratto la Sfera della Luce Perenne da Auromsol. La sua statuetta è inspiegabilmente agitata a Oros Vulk.",
    "oldExtra": "Compagnia dei Sette",
    "title": "Fiona"
  },
  {
    "body": "Ruolo e identità\nCompagno della Compagnia dei Sette, mezzelfo/drow e figlio di un semidio. Classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nAlle Vette di Aethelgard ha fatto tiro a bersaglio con Irath che russava. Il suo tubo si è rivelato un sifone dell'anima: ha assorbito l'anima di Arthas fondendola con la Lancia dei Recisi. A Veridiana ha scoperto traffici loschi ed è morto; durante la fuga dalle prigioni sembrava perduto e Loki lo ha alleggerito. Negli Archivi Proibiti ha scoperto di essere figlio di un semidio: Lolth contrasta Shar, che vorrebbe il suo sangue per Vanthraxx. Zarak ha vinto ed è uscito con una spada ancestrale.\n\nCon Irath e Loki ha posto fine al regno psicologico di Morrigan; nel Tempio Dimenticato era con Hiril e il libro. A Zahar ha dato il colpo finale al Gran Visir Malik, dopo che il Warlock aveva sacrificato il corpo liberando Hazram l'Arido. Allo scavo, lui e Loki hanno pagato gli errori nelle sale di traduzione dei glifi e tra gli Specchi di luce lunare.\n\nEventi e oggetti noti\n«Moneta» con testa di drago mozzata, in realtà Sigillo dei Recisori e suo portafortuna; tubo-sifone dell'anima; Lancia dei Recisi fusa con l'anima di Arthas; spada ancestrale; sangue conteso da Lolth e Shar.\n\nRelazione con Irath\nIl punto più delicato del party: riconoscendo il Sigillo dei Recisori, Irath ha capito che Zarak è imparentato con gli Ammazza Draghi — il padre portava la morte alata sull'elmo — e da allora lo guarda con sospetto, pesando ogni sua parola. Non è stato Zarak a uccidere i draconidi, ma per Irath il tradimento sembra ereditario e il portafortuna è diventato un muro tra loro. VARYANON ha lasciato aperta la possibilità di un riavvicinamento se Zarak rinnegherà il suo passato… o no.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dalla chat Discord forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Compagnia dei Sette · Mezzelfo/drow, figlio di un semidio — classe non nota",
    "oldBody": "Figlio di un semidio: Lolth contrasta Shar, che vorrebbe il suo sangue per Vanthraxx. Il suo sifone dell'anima ha assorbito l'anima di Arthas fondendola con la Lancia dei Recisi; è uscito dalla Torre con una spada ancestrale. Ha dato il colpo finale a Malik.",
    "oldExtra": "Compagnia dei Sette",
    "title": "Zarak"
  },
  {
    "body": "Ruolo e identità\nCompagno della Compagnia dei Sette e warlock. Il suo Patrono è un diavolo di Azmodan; razza e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nNei sotterranei di Skryfall ha trovato uno scheletro ingabbiato suo amico. Ha potenziato la Scheggia del Vuoto in un circolo mistico e ha distrutto Vaelin, consigliere traditore di Skryfall, ricevendo un oggetto magico unico e l'informazione sulla prossima destinazione, Veridiana. Con Thordak e Loki ha spezzato la maledizione di Narfam. A Veridiana, allucinato dall'oro insieme a Loki, non ha visto la corruzione della Casa d'Aste; nella foresta corrotta ha sconfitto i quasit invisibili con Loki, ha visto i compagni pietrificati e una bacchetta che lo chiamava, e avrebbe voluto disintegrare Thistle.\n\nAll'oasi di Morrigan, la sua pietra nascondeva un'entità oltre il pensabile e l'altare si muoveva al comando del suo Patrono. Ha conquistato in parte la fiducia del Patrono ottenendo i Guanti della Tarasca Astrale. Nel Tempio Dimenticato era incosciente e trasportato da Irath; si è risvegliato diavolesco pronunciando il nome Bael, con terrore negli occhi di Fiona. Contro il Capitano delle Guardie di Sabbia ha ribaltato la situazione e con Irath ha ottenuto la parola d'ordine del palazzo. Nella stanza congelata, Auromsol lo ha inglobato insieme a Enel.\n\nEventi e oggetti noti\nScheggia del Vuoto potenziata; pietra con un'entità oltre il pensabile; Guanti della Tarasca Astrale; oggetto magico unico ricevuto dopo Vaelin, non descritto; nome Bael pronunciato al risveglio.\n\nRelazione con Irath\nCompagno della Compagnia: Irath lo ha trasportato incosciente nel Tempio Dimenticato e insieme hanno ottenuto la parola d'ordine per entrare nel palazzo di Zahar.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Compagnia dei Sette · Warlock — Patrono: un diavolo di Azmodan",
    "oldBody": "Warlock: ha distrutto Vaelin, potenziato la Scheggia del Vuoto e ottenuto i Guanti della Tarasca Astrale dal suo Patrono, un diavolo di Azmodan. Si è risvegliato pronunciando il nome Bael. La sua pietra nasconde un'entità oltre il pensabile.",
    "oldExtra": "Compagnia dei Sette · Warlock",
    "title": "Otto"
  },
  {
    "body": "Ruolo e identità\nAlleato che segue la Compagnia dei Sette. Maestoso draconide bianco corazzato, detto la Lancia d'Alabastro, generale della Confederazione dei regni del Nord, proveniente da Picco d'Inverno. Classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nÈ arrivato a Zahar tra gli emissari dopo che Zulma è diventata regina e ha chiesto di continuare a seguire il gruppo in nome del regno di Zahar. Da allora viaggia con la Compagnia: era con loro all'accampamento dello scavo conquistato dalle forze di Vanthraxx e li ha seguiti verso la Distesa di Glacis in mongolfiera, per dieci giorni e dieci notti di volo, fino all'isola di Oros Vulk.\n\nEventi e oggetti noti\nTitolo di Lancia d'Alabastro e grado di generale della Confederazione dei regni del Nord; mandato a seguire il gruppo in nome di Zahar. Oggetti personali non noti.\n\nRelazione con Irath\nCompagno di viaggio e alleato della Compagnia; entrambi draconidi, Irath nero e Boreas bianco. Nei materiali disponibili non è descritto un legame personale più specifico.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Alleato che segue la Compagnia · Draconide bianco corazzato, generale del Nord",
    "oldBody": "Maestoso draconide bianco corazzato, generale della Confederazione dei regni del Nord, da Picco d'Inverno. Presentato dalla Regina Zulma, ha chiesto di continuare a seguire il gruppo in nome del regno di Zahar.",
    "oldExtra": "Alleato del gruppo",
    "title": "Boreas, la Lancia d'Alabastro"
  }
];
function updatePartyEntries(entries, character) {
  if (character.partySchedeAt) return;
  let nextId = entries.reduce((max, e) => Math.max(max, e.id || 0), 0) + 1;
  PARTY_UPDATES.forEach((update) => {
    const entry = entries.find((e) =>
      e.kind === "party" && normalizeKey(e.title) === normalizeKey(update.title));
    if (!entry) {
      entries.push({ id: nextId++, kind: "party", title: update.title,
        dateText: "", body: update.body, extra: update.extra,
        mapDataUrl: "", photoDataUrl: "", createdAt: "", updatedAt: "" });
      return;
    }
    if (String(entry.body || "").includes("Scheda aggiornata il 29 dicembre 2026")) return;
    const isOldDefault =
      normalizeKey(entry.body) === normalizeKey(update.oldBody) &&
      normalizeKey(entry.extra) === normalizeKey(update.oldExtra);
    entry.body = isOldDefault
      ? update.body
      : (String(entry.body || "").trim() +
        "\n\n— Aggiornamento scheda (29 dicembre 2026) —\n" + update.body).slice(0, 20000);
    if (isOldDefault || normalizeKey(entry.extra) === normalizeKey(update.oldExtra)) {
      entry.extra = update.extra;
    }
    entry.updatedAt = new Date().toISOString();
  });
  character.partySchedeAt = "2026-12-29";
}
/* Foto party fornite da Andrea il 2026-12-29 (Zarak, Thordak, Fiona, Enel,
   Loki, Otto, Hiril, Boreas): party-photos.js contiene JPEG ridimensionate
   con lato lungo massimo 1200px, senza ritaglio. Inserimento una tantum in
   normalizeState (marcatore partyPhotosAt): photoDataUrl viene salvata nel
   browser e inclusa nel backup JSON; una foto già caricata da Andrea
   non viene sovrascritta e, dopo l'inserimento, cambi/rimozioni restano. */
function insertPartyPhotos(entries, character) {
  if (character.partyPhotosAt) return;
  const photos = Array.isArray(window.HIRIL_PARTY_PHOTOS)
    ? window.HIRIL_PARTY_PHOTOS.filter((photo) => photo && photo.title &&
      safeImageDataUrl(photo.photoDataUrl))
    : [];
  if (!photos.length) return;
  let missing = 0;
  photos.forEach((photo) => {
    let entry = entries.find((e) =>
      e.kind === "party" &&
      (normalizeKey(e.title) === normalizeKey(photo.title) ||
        normalizeKey(e.title).startsWith(normalizeKey(photo.title).split(" ")[0] + " ")));
    if (!entry) {
      const update = PARTY_UPDATES.find((item) =>
        normalizeKey(item.title) === normalizeKey(photo.title));
      if (!update) { missing += 1; return; }
      entry = { id: entries.reduce((max, e) => Math.max(max, e.id || 0), 0) + 1,
        kind: "party", title: update.title, dateText: "", body: update.body,
        extra: update.extra, mapDataUrl: "", photoDataUrl: "",
        createdAt: "", updatedAt: "" };
      entries.push(entry);
    }
    if (!entry.photoDataUrl) {
      entry.photoDataUrl = photo.photoDataUrl;
      entry.updatedAt = new Date().toISOString();
    }
  });
  if (!missing) character.partyPhotosAt = "2026-12-29";
}
/* Pulizia una tantum dei duplicati esatti (2026-12-29): stesso tipo, titolo,
   data, testo e campo extra. Conserva la copia con foto/mappa; se le copie
   hanno foto o mappe diverse non cancella nulla. Voci con lo stesso titolo ma
   contenuto diverso restano tutte e vengono solo segnalate in interfaccia. */
function dedupeExactEntries(entries, character) {
  if (character.entriesDedupeAt) return entries;
  const groups = new Map();
  entries.forEach((entry) => {
    const key = JSON.stringify([
      entry.kind,
      String(entry.title || "").trim().toLowerCase(),
      String(entry.dateText || "").trim(),
      String(entry.body || "").trim(),
      String(entry.extra || "").trim(),
    ]);
    groups.set(key, (groups.get(key) || []).concat([entry]));
  });
  const removeIds = new Set();
  groups.forEach((group) => {
    if (group.length < 2) return;
    const mapUrls = new Set(group.map((e) => e.mapDataUrl).filter(Boolean));
    const photoUrls = new Set(group.map((e) => e.photoDataUrl).filter(Boolean));
    if (mapUrls.size > 1 || photoUrls.size > 1) return;
    const keeper = group.slice().sort((a, b) => {
      const mediaA = (a.mapDataUrl ? 1 : 0) + (a.photoDataUrl ? 1 : 0);
      const mediaB = (b.mapDataUrl ? 1 : 0) + (b.photoDataUrl ? 1 : 0);
      return mediaB - mediaA || a.id - b.id;
    })[0];
    group.forEach((entry) => { if (entry.id !== keeper.id) removeIds.add(entry.id); });
  });
  character.entriesDedupeAt = "2026-12-29";
  return entries.filter((entry) => !removeIds.has(entry.id));
}
/* Storia di Hiril a capitoli, inserita una sola volta nel Diario
   (marcatore storiaDettagliataAt). Capitoli modificabili; modifiche ed
   eliminazioni rispettate. */
function insertStoriaDettagliata(entries, character) {
  if (character.storiaDettagliataAt) return;
  const chapters = Array.isArray(window.STORIA_HIRIL) ? window.STORIA_HIRIL : [];
  const hasEntry = (title) => entries.some((e) =>
    e.kind === "storia" && normalizeKey(e.title) === normalizeKey(title));
  let nextId = entries.reduce((max, e) => Math.max(max, e.id || 0), 0) + 1;
  chapters.forEach((chapter) => {
    if (!hasEntry(chapter.title)) {
      entries.push({ id: nextId++, kind: "storia", title: chapter.title,
        dateText: chapter.dateText || "", body: chapter.body,
        extra: chapter.extra || "", mapDataUrl: "", photoDataUrl: "",
        createdAt: "", updatedAt: "" });
    }
  });
  if (chapters.length) character.storiaDettagliataAt = "2026-12-29";
}
function storiaRank(entry) {
  const text = String(entry.extra || "") + " " + String(entry.title || "");
  if (/prologo/i.test(text)) return 0;
  const match = /capitolo\s+(\d+)/i.exec(text);
  if (match) return Number(match[1]);
  if (/allineamento/i.test(text)) return 902;
  if (/appendice/i.test(text)) return 901;
  return 999;
}
const PODCAST_SERIES = [
  { id: "campagna", title: "Campagna — dal punto di vista di Hiril",
   
    empty: "Nessun episodio ancora: aggiungi il primo recap della campagna." },
];
function normalizeState(raw) {
  const seed = clone(window.HIRIL_SEED);
  if (!seed.character.familiar) seed.character.familiar = defaultFamiliar();
  const base = { character: seed.character, entries: seed.entries, state: seed.state };
  if (!raw || typeof raw !== "object" || !raw.character || !Array.isArray(raw.entries)) {
    base.entries = dedupeExactEntries(base.entries, base.character);
    
    insertStoriaDettagliata(base.entries, base.character);
    
    
    
    
    
    
    updatePartyEntries(base.entries, base.character);
    insertPartyPhotos(base.entries, base.character);
    return base;
  }
  const character = Object.assign({}, seed.character, raw.character);
  character.abilities = Object.assign({}, seed.character.abilities, raw.character.abilities || {});
  character.coins = Object.assign({}, seed.character.coins, raw.character.coins || {});
  character.deathSaves = Object.assign({ successes: 0, failures: 0 }, raw.character.deathSaves || {});
  character.title = Object.assign({}, seed.character.title, raw.character.title || {});
  character.familiar = Object.assign({}, defaultFamiliar(), raw.character.familiar || {});
  character.familiar.abilities = Object.assign({}, defaultFamiliar().abilities,
    (raw.character.familiar || {}).abilities || {});
  if (!Array.isArray(character.title.history)) character.title.history = [];
  ["weapons", "equipment", "features", "traits", "feats", "resistances", "customSpells",
   "preparedSpells", "saveProficiencies", "skillProficiencies",
   "skillProficiencyExceptions", "trainingProficiencies",
   "conditions", "inventory", "magicItems"].forEach((k) => {
    if (!Array.isArray(character[k])) character[k] = clone(seed.character[k] || []);
  });
  /* Descrizioni dal manuale: aggiunte per nome agli oggetti che non ne hanno
     una, senza sovrascrivere descrizioni o modifiche già presenti sul dispositivo. */
  ["inventory", "equipment"].forEach((k) => {
    character[k] = character[k].map((item) => {
      if (item && typeof item === "object" && !item.description) {
        const text = descriptionText(item.name || "");
        if (text) return Object.assign({}, item, { description: text });
      }
      return item;
    });
  });
  character.familiar.image = safeImageDataUrl(character.familiar.image);
  if (!character.bestiary || typeof character.bestiary !== "object" || Array.isArray(character.bestiary))
    character.bestiary = { favorites: [], known: [], photos: {}, activeForm: null };
  if (!Array.isArray(character.bestiary.favorites)) character.bestiary.favorites = [];
  if (!Array.isArray(character.bestiary.known)) character.bestiary.known = [];
  if (!character.bestiary.photos || typeof character.bestiary.photos !== "object" ||
      Array.isArray(character.bestiary.photos)) character.bestiary.photos = {};
  Object.keys(character.bestiary.photos).forEach((k) => {
    const v = character.bestiary.photos[k];
    if (!safeImageDataUrl(v)) delete character.bestiary.photos[k];
  });
  /* Bestiario dal Manuale 2024: preferite/conosciute/foto/forma attiva di
     animali non più in elenco (vecchie bestie SRD) vengono ripulite. */
  if (Array.isArray(window.BESTIARIO) && window.BESTIARIO.length) {
    const valid = new Set(window.BESTIARIO.map((x) => x.id));
    character.bestiary.favorites = character.bestiary.favorites.filter((id) => valid.has(id));
    character.bestiary.known = character.bestiary.known.filter((id) => valid.has(id));
    Object.keys(character.bestiary.photos).forEach((k) => {
      if (!valid.has(k)) delete character.bestiary.photos[k];
    });
    if (character.bestiary.activeForm && !valid.has(character.bestiary.activeForm.id)) {
      character.bestiary.activeForm = null;
    }
  }
  if (typeof character.steedFreeUsed !== "boolean") character.steedFreeUsed = false;
  shillelaghState(character);
  if (typeof character.smiteFreeUsed !== "boolean") character.smiteFreeUsed = false;
  /* Divinità, valori corretti a mano (matita) e podcast: default per i dati
     salvati prima di questi campi, senza toccare ciò che Andrea ha già. */
  if (typeof character.deity !== "string") character.deity = "";
  if (!character.skillOverrides || typeof character.skillOverrides !== "object" ||
      Array.isArray(character.skillOverrides)) character.skillOverrides = {};
  if (!character.saveOverrides || typeof character.saveOverrides !== "object" ||
      Array.isArray(character.saveOverrides)) character.saveOverrides = {};
  if (!Array.isArray(character.podcasts)) character.podcasts = clone(PODCAST_DEFAULT);
  /* Bonus extra tiri salvezza (es. anello +2, NON applicato finché Andrea
     non lo attiva), V/S sulle abilità e marcatore pallini: default vuoti,
     senza sovrascrivere i pallini già salvati da Andrea sul dispositivo. */
  if (!character.saveExtraBonus || typeof character.saveExtraBonus !== "object" ||
      Array.isArray(character.saveExtraBonus)) character.saveExtraBonus = {};
  Object.keys(character.saveExtraBonus).forEach((k) => {
    if (typeof character.saveExtraBonus[k] !== "number" || !character.saveExtraBonus[k])
      delete character.saveExtraBonus[k];
  });
  /* Extra di caratteristica condiviso (tiro salvezza + abilita di quella
     caratteristica, entrambe le direzioni): default vuoto per i dati gia
     salvati; l'extra anello resta solo sui tiri salvezza. */
  if (!character.abilityExtraBonus || typeof character.abilityExtraBonus !== "object" ||
      Array.isArray(character.abilityExtraBonus)) character.abilityExtraBonus = {};
  Object.keys(character.abilityExtraBonus).forEach((k) => {
    if (typeof character.abilityExtraBonus[k] !== "number" || !character.abilityExtraBonus[k])
      delete character.abilityExtraBonus[k];
  });
  if (!character.skillRollModes || typeof character.skillRollModes !== "object" ||
      Array.isArray(character.skillRollModes)) character.skillRollModes = {};
  Object.keys(character.skillRollModes).forEach((k) => {
    if (character.skillRollModes[k] !== "vantaggio" && character.skillRollModes[k] !== "svantaggio")
      delete character.skillRollModes[k];
  });
  character.dotsSyncedAt = typeof raw.character.dotsSyncedAt === "string" && raw.character.dotsSyncedAt
    ? raw.character.dotsSyncedAt : "2026-12-29";
  /* Il marcatore dell'evento vale solo se è nei dati salvati: quello del seed
     non deve bloccare l'inserimento per chi ha già un diario sul dispositivo. */
  character.lendysEventAt = typeof raw.character.lendysEventAt === "string"
    ? raw.character.lendysEventAt : "";
  character.loreDiscordAt = typeof raw.character.loreDiscordAt === "string"
    ? raw.character.loreDiscordAt : "";
  character.partySchedeAt = typeof raw.character.partySchedeAt === "string"
    ? raw.character.partySchedeAt : "";
  character.partyPhotosAt = typeof raw.character.partyPhotosAt === "string"
    ? raw.character.partyPhotosAt : "";
  character.entriesDedupeAt = typeof raw.character.entriesDedupeAt === "string"
    ? raw.character.entriesDedupeAt : "";
  character.storiaDettagliataAt = typeof raw.character.storiaDettagliataAt === "string"
    ? raw.character.storiaDettagliataAt : "";
  character.podcastUnicoAt = typeof raw.character.podcastUnicoAt === "string"
    ? raw.character.podcastUnicoAt : "";
  character.podcastGithubAt = typeof raw.character.podcastGithubAt === "string"
    ? raw.character.podcastGithubAt : "";
  character.libriMasterAt = typeof raw.character.libriMasterAt === "string"
    ? raw.character.libriMasterAt : "";
  character.weaponsProficiencyAt = typeof raw.character.weaponsProficiencyAt === "string"
    ? raw.character.weaponsProficiencyAt : "";
  character.familiarSimbaAt = typeof raw.character.familiarSimbaAt === "string"
    ? raw.character.familiarSimbaAt : "";
  character.podcasts = character.podcasts
    .filter((e) => e && typeof e === "object" && e.title)
    .map((e, i) => ({
      id: typeof e.id === "string" && e.id ? e.id : "pod-" + (i + 1),
      series: e.series === "personale" ? "personale" : "campagna",
      title: String(e.title).slice(0, 160),
      dateText: String(e.dateText || "").slice(0, 40),
      description: String(e.description || "").slice(0, 2000),
      audioUrl: String(e.audioUrl || "").slice(0, 2000),
    }));
  const resources = Object.assign({}, seed.state, raw.state || {});
  /* La prima versione web salvava alcune risorse anche al livello superiore:
     se sono numeri validi sono le più recenti e vincono. */
  RESOURCE_KEYS.forEach((k) => {
    if (k === "theme" || k === "sketchJson") {
      if (typeof raw[k] === "string" && raw[k]) resources[k] = raw[k];
    } else if (typeof raw[k] === "number" && Number.isFinite(raw[k])) {
      resources[k] = raw[k];
    }
  });
  let entries = raw.entries.map((e, i) => ({
    id: typeof e.id === "number" ? e.id : i + 1,
    kind: ["session", "lore", "party", "note", "storia"].includes(e.kind) ? e.kind : "note",
    title: String(e.title || ""), dateText: String(e.dateText || ""),
    body: String(e.body || ""), extra: String(e.extra || ""),
    mapDataUrl: safeImageDataUrl(e.mapDataUrl),
    photoDataUrl: e.kind === "party" ? safeImageDataUrl(e.photoDataUrl) : "",
    createdAt: e.createdAt || "", updatedAt: e.updatedAt || "",
  }));
  updatePartyEntries(entries, character);
  insertPartyPhotos(entries, character);
  return { character, entries, state: resources };
}
function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalizeState(JSON.parse(raw));
  } catch (e) { /* si riparte dai dati iniziali */ }
  return normalizeState(null);
}
let state = loadState();
/* v58: salva subito lo stato migrato (cenere fredda inclusa) nel browser,
   così entra anche nel backup automatico e non si perde al ripristino. */
try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* niente */ }
const MODIFIED_KEY = "diario-hiril-modified-at";
function persist(keepModifiedAt) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    try { localStorage.setItem(MODIFIED_KEY, keepModifiedAt || new Date().toISOString()); } catch (e) { /* niente */ }
    ui.saveStatus = "Salvato alle " +
      new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }) + ".";
    scheduleGithubBackup();
    return true;
  } catch (e) {
    ui.saveStatus = "Salvataggio non riuscito: esporta un backup JSON.";
    return false;
  }
}
function C() { return state.character; }
function R() { return state.state; }

/* ---------- Interfaccia: stato di sessione (non salvato) ---------- */
const ui = {
  page: "scheda", tab: "azioni", notice: "", saveStatus: "Dati salvati in questo browser.",
  diarioSection: "sessioni", extraSection: "progressione",
  bestQuery: "", bestCr: "", bestMove: "", bestSize: "", bestOpen: null,
  bestOnlyAvailable: false, bestOnlyKnown: false, bestOnlyFav: false,
  loreType: "", loreArea: "", loreOnlyMaps: false, mapConfirmRemove: null, photoConfirmRemove: null,
  mapViewer: null,
  editingManage: false, manageDraft: null, manageHp: null, manageError: "",
  confirmRest: false, roll: null,
  actionFilter: "tutti", actionQuery: "", managingWeapons: false, editingSpecialty: null, specialtyDraft: "", channelOpen: true,
  healText: "", damageText: "", xpGain: "", conditionDraft: "",
  spellQuery: "", spellFilter: "tutti", openSpell: null,
  customEditing: null, customDraft: null, customError: "", customConfirmDelete: null,
  invFilter: "Tutti", invQuery: "", invOpen: null, invAdding: false,
  invDraft: { name: "", category: "Altro", quantity: "1", gold: "", silver: "", note: "" },
  invError: "", invConfirmDelete: null,
  listEditing: null, listDraft: null, listError: "",
  listConfirmDelete: null, titleConfirmDelete: null,
  entryQuery: { session: "", lore: "", party: "", note: "", storia: "" }, entryEditing: null, entryDraft: null, entryError: "", entryConfirmDelete: null,
  entrySort: { lore: "consigliato", party: "consigliato", note: "consigliato", storia: "consigliato" },
  partyFilter: "", noteTag: "", entryExpanded: {},
  notesTab: "note", sketchTool: "pen", sketchColor: "#2b2016", sketchWidth: 4,
  sketchStrokes: null, sketchStatus: "", sketchConfirmClear: false,
  manualQuery: "", manualQueryApplied: "", manualPage: 14, manualPageDraft: "14",
  manualChaptersOpen: false, manualOpenSections: {}, manualSpellsOpen: false, quickOpen: false,
  srdOpen: false, phbOpen: false, srdPagesState: "idle",
  diceMod: 0, diceMode: "normale",
  dicePool: { 4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 1, 100: 0 },
  diceResult: null, diceHistory: [], diceRolling: false, diceFace: 20,
  resetConfirm: false, levelHpRoll: null, installAvailable: false, _focus: null,
  
  xpEditing: false, languagesEditing: false, familiarNotice: "", srdSearchState: "idle",
  sessionRollMode: "normale", sessionSpellOpen: null, sessionSlotChoice: {}, castMsg: "",
  entryDraftIsNewSession: false,
  editingSkills: false, editingSaves: false,
  podcastDraft: null, podcastError: "", podcastConfirmDelete: null, podcastShareStatus: {},
  podcastLoaded: {}, podcastLoading: {}, podcastAudioError: {},
};
let deferredInstall = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault(); deferredInstall = e; render();
});

/* ---------- Salvataggi con le stesse regole dello Space ---------- */
function dedupeByName(list) {
  const seen = new Set();
  return list.filter((item) => {
    const key = normalizeKey(item.name || "");
    if (!key || seen.has(key)) return false;
    seen.add(key); return true;
  });
}
function dedupeCharacter(character) {
  character.weapons = dedupeByName(character.weapons);
  character.equipment = dedupeByName(character.equipment);
  character.features = dedupeByName(character.features);
  character.traits = dedupeByName(character.traits);
  character.feats = dedupeByName(character.feats);
  character.resistances = dedupeByName(character.resistances);
  character.preparedSpells = Array.from(new Set(character.preparedSpells));
  character.conditions = Array.from(new Set(character.conditions));
  character.skillProficiencies = Array.from(new Set(character.skillProficiencies));
  if (!Array.isArray(character.skillProficiencyExceptions)) character.skillProficiencyExceptions = [];
  character.skillProficiencyExceptions = Array.from(new Set(character.skillProficiencyExceptions));
  character.trainingProficiencies = Array.from(new Set(character.trainingProficiencies));
  return character;
}
function saveCharacter(next, opts) {
  opts = opts || {};
  const previous = C();
  next = dedupeCharacter(clone(next));
  if (next.level > previous.level) {
    for (let lvl = previous.level + 1; lvl <= next.level; lvl++) {
      (FEATURES_BY_LEVEL[lvl] || []).forEach((featureName) => {
        const key = normalizeKey(featureName.split("(")[0]);
        const present = next.features.some((f) => {
          const existing = normalizeKey(f.name);
          return existing === key || existing.startsWith(key) || key.startsWith(existing);
        });
        if (!present) {
          next.features.push({
            id: "f-liv" + lvl + "-" + normalizeKey(featureName).replace(/ /g, "-").slice(0, 40),
            name: featureName, detail: "dal livello " + lvl, extra: "", equipped: false,
          });
        }
      });
    }
    next.levelNews = { fromLevel: previous.level, toLevel: next.level, dismissed: false, hpApplied: false };
    ui.levelNewsRolled = null; ui.levelNewsDice = [];
  }
  if (next.level !== previous.level) {
    const oldRow = progressionFor(previous.level);
    const newRow = progressionFor(next.level);
    const profDelta = newRow.proficiency - oldRow.proficiency;
    next.proficiencyBonus = newRow.proficiency;
    next.spellSaveDc = Math.min(99, Math.max(0, next.spellSaveDc + profDelta));
    next.spellAttackBonus = Math.min(30, Math.max(-20, next.spellAttackBonus + profDelta));
    if (/^\d+d10$/i.test(String(next.hitDice).trim())) next.hitDice = next.level + "d10";
    const r = R();
    const remaining = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5];
    const adjusted = remaining.map((value, i) => {
      const delta = (newRow.slots[i] || 0) - (oldRow.slots[i] || 0);
      return Math.min(newRow.slots[i] || 0, Math.max(0, value + Math.max(0, delta)));
    });
    r.slots1 = adjusted[0]; r.slots2 = adjusted[1]; r.slots3 = adjusted[2];
    r.slots4 = adjusted[3]; r.slots5 = adjusted[4];
    const layDelta = 5 * next.level - 5 * previous.level;
    r.layOnHands = Math.min(5 * next.level, Math.max(0, r.layOnHands + Math.max(0, layDelta)));
    const channelDelta = newRow.channel - oldRow.channel;
    r.channelDivinity = Math.min(newRow.channel, Math.max(0, r.channelDivinity + Math.max(0, channelDelta)));
  }
  state.character = next;
  if (opts.hp) {
    R().hpMax = opts.hp.hpMax;
    R().hpCurrent = Math.min(opts.hp.hpCurrent, opts.hp.hpMax);
    R().hpTemp = opts.hp.hpTemp;
  }
  persist();
  if (opts.notice !== null) ui.notice = opts.notice || "Scheda salvata nel diario.";
  render();
}
function savePatch(patch, opts) { saveCharacter(Object.assign({}, C(), patch), opts); }
function patchResources(patch) {
  Object.assign(R(), patch);
  persist(); render();
}
/* ---------- Dadi 3D con fisica reale sopra la scheda (2026-12-29) ----------
   Stesso motore dello Space (client/src/dadi3d.ts in app-source/): overlay
   trasparente ancorato ai bordi visibili della pagina, pareti fisiche
   interne (i dadi non escono dalla scheda), dadi neri con pattern
   draconico a scaglie morbide e numeri bianchi incisi nelle facce.
   v32: dadi piu grandi, vista dall'alto, faccia sopra evidenziata in oro.
   v33: forme da set vero (d10 trapezoedro), spigoli smussati, pattern visibile.
   v34: metodo repo Luca: camera prospettica, luce diffusa/speculare/rim,
   numeri maschera alpha sull'inraggio, ombra di contatto, rotolamento coerente.
   v35: metallo nero con draghi bianchi in rilievo, numeri gotici, overlay
   persistente riusato per tiri rapidi senza accumulo.
   Il risultato e la faccia che resta sopra e alimenta gli alert esistenti,
   invariati. Nessuna libreria esterna: WebGL e fisica propri, offline ok.
   Senza WebGL o con "riduci movimento" restituisce null: tiro immediato. */
const { rollDice3D, parseDamageFormula } = (() => {
var clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
var entropyPool = new Uint32Array(64);
var entropyAt = entropyPool.length;
function rand01() {
  try {
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      if (entropyAt >= entropyPool.length) {
        crypto.getRandomValues(entropyPool);
        entropyAt = 0;
      }
      return (entropyPool[entropyAt++] ?? 0) / 4294967296;
    }
  } catch {}
  return Math.random();
}
var rand = (lo, hi) => lo + rand01() * (hi - lo);
var vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
var vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
var vScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
var vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
var vCross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]
];
var vLen = (a) => Math.hypot(a[0], a[1], a[2]) || 1;
var vNorm = (a) => vScale(a, 1 / vLen(a));
var qMul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
];
var qNorm = (q) => {
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};
function qRotate(q, v) {
  const [x, y, z, w] = q;
  const uv = vCross([x, y, z], v);
  const uuv = vCross([x, y, z], uv);
  return vAdd(v, vAdd(vScale(uv, 2 * w), vScale(uuv, 2)));
}
function qFromAxisAngle(axis, angle) {
  const s = Math.sin(angle / 2);
  const a = vNorm(axis);
  return [a[0] * s, a[1] * s, a[2] * s, Math.cos(angle / 2)];
}
function qFromTo(from, to) {
  const f = vNorm(from);
  const t = vNorm(to);
  const d = clamp(vDot(f, t), -1, 1);
  if (d > 0.99999)
    return [0, 0, 0, 1];
  if (d < -0.99999) {
    const axis = Math.abs(f[0]) < 0.9 ? vCross(f, [1, 0, 0]) : vCross(f, [0, 0, 1]);
    return qFromAxisAngle(axis, Math.PI);
  }
  const axis = vCross(f, t);
  return qNorm([axis[0], axis[1], axis[2], 1 + d]);
}
function qSlerp(a, b, t) {
  let [bx, by, bz, bw] = b;
  let dot = a[0] * bx + a[1] * by + a[2] * bz + a[3] * bw;
  if (dot < 0) {
    bx = -bx;
    by = -by;
    bz = -bz;
    bw = -bw;
    dot = -dot;
  }
  if (dot > 0.9995) {
    return qNorm([
      a[0] + (bx - a[0]) * t,
      a[1] + (by - a[1]) * t,
      a[2] + (bz - a[2]) * t,
      a[3] + (bw - a[3]) * t
    ]);
  }
  const theta = Math.acos(clamp(dot, -1, 1));
  const sin = Math.sin(theta) || 1;
  const wa = Math.sin((1 - t) * theta) / sin;
  const wb = Math.sin(t * theta) / sin;
  return [
    a[0] * wa + bx * wb,
    a[1] * wa + by * wb,
    a[2] * wa + bz * wb,
    a[3] * wa + bw * wb
  ];
}
function randomQuat() {
  const u1 = rand01();
  const u2 = rand01() * Math.PI * 2;
  const u3 = rand01() * Math.PI * 2;
  const a = Math.sqrt(1 - u1);
  const b = Math.sqrt(u1);
  return [a * Math.sin(u2), a * Math.cos(u2), b * Math.sin(u3), b * Math.cos(u3)];
}
var PHI = (1 + Math.sqrt(5)) / 2;
function baseVertices(sides) {
  const raw = [];
  if (sides === 4) {
    raw.push([1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]);
  } else if (sides === 6) {
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        for (const z of [-1, 1])
          raw.push([x, y, z]);
  } else if (sides === 8) {
    raw.push([1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]);
  } else if (sides === 12) {
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        for (const z of [-1, 1])
          raw.push([x, y, z]);
    for (const s1 of [-1, 1])
      for (const s2 of [-1, 1]) {
        raw.push([0, s1 * PHI, s2 / PHI]);
        raw.push([s1 / PHI, 0, s2 * PHI]);
        raw.push([s2 * PHI, s1 / PHI, 0]);
      }
  } else if (sides === 20) {
    for (const s1 of [-1, 1])
      for (const s2 of [-1, 1]) {
        raw.push([0, s1, s2 * PHI]);
        raw.push([s1, s2 * PHI, 0]);
        raw.push([s2 * PHI, 0, s1]);
      }
  } else if (sides === 10) {
    raw.push([0, 1.18, 0], [0, -1.18, 0]);
    for (let i = 0;i < 10; i++) {
      const a = i * Math.PI / 5;
      raw.push([Math.cos(a), i % 2 === 0 ? 0.1246 : -0.1246, Math.sin(a)]);
    }
  }
  const maxR = Math.max(...raw.map((v) => vLen(v)), 0.0001);
  return raw.map((v) => vScale(v, 1 / maxR));
}
function faceDirections(sides) {
  if (sides === 4)
    return baseVertices(4).map((v) => vScale(v, -1));
  if (sides === 6)
    return baseVertices(8);
  if (sides === 8)
    return baseVertices(6);
  if (sides === 12)
    return baseVertices(20);
  if (sides === 20)
    return baseVertices(12);
  return [];
}
function makeFace(vertices, verts, normal, upHint) {
  const n = vNorm(normal);
  const ref = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [0, 0, -1];
  let uAxis = vNorm(vCross(ref, n));
  let vAxis = vCross(n, uAxis);
  const centroid = verts.map((i) => vertices[i]).reduce((acc, p) => vAdd(acc, p), [0, 0, 0]);
  const c = vScale(centroid, 1 / verts.length);
  const sorted = [...verts].sort((ia, ib) => {
    const pa = vSub(vertices[ia], c);
    const pb = vSub(vertices[ib], c);
    return Math.atan2(vDot(pa, vAxis), vDot(pa, uAxis)) - Math.atan2(vDot(pb, vAxis), vDot(pb, uAxis));
  });
  let newell = [0, 0, 0];
  for (let i = 0;i < sorted.length; i++) {
    const p = vertices[sorted[i]];
    const q = vertices[sorted[(i + 1) % sorted.length]];
    newell = vAdd(newell, [
      (p[1] - q[1]) * (p[2] + q[2]),
      (p[2] - q[2]) * (p[0] + q[0]),
      (p[0] - q[0]) * (p[1] + q[1])
    ]);
  }
  if (vDot(newell, n) < 0)
    sorted.reverse();
  const trueNormal = vLen(newell) > 0.0001 ? vNorm(newell) : n;
  const nn = vDot(trueNormal, n) < 0 ? vScale(trueNormal, -1) : trueNormal;
  const hint = upHint ?? ref;
  const projected = vSub(hint, vScale(nn, vDot(hint, nn)));
  if (vLen(projected) > 0.05) {
    vAxis = vNorm(projected);
    uAxis = vCross(vAxis, nn);
  } else {
    uAxis = vNorm(vCross(ref, nn));
    vAxis = vCross(nn, uAxis);
  }
  return { normal: nn, verts: sorted, uAxis, vAxis, value: 0, label: "" };
}
function buildGeometry(sides, tens) {
  const vertices = baseVertices(sides);
  let faces = [];
  if (sides === 10) {
    const ring = (i) => 2 + (i % 10 + 10) % 10;
    for (let k = 0;k < 5; k++) {
      const upper = [0, ring(2 * k), ring(2 * k + 1), ring(2 * k + 2)];
      const lower = [1, ring(2 * k + 1), ring(2 * k + 2), ring(2 * k + 3)];
      for (const verts of [upper, lower]) {
        const c = verts.map((i) => vertices[i]).reduce((acc, p) => vAdd(acc, p), [0, 0, 0]);
        const apex = vertices[verts[0]];
        faces.push(makeFace(vertices, verts, c, apex));
      }
    }
  } else {
    faces = faceDirections(sides).map((dir) => {
      const dots = vertices.map((v) => vDot(v, dir));
      const max = Math.max(...dots);
      const verts = vertices.map((_, i) => i).filter((i) => dots[i] > max - 0.001);
      return makeFace(vertices, verts, dir);
    });
  }
  const assigned = new Array(faces.length).fill(false);
  let low = 1;
  for (let i = 0;i < faces.length; i++) {
    if (assigned[i])
      continue;
    const fi = faces[i];
    let opp = -1;
    let best = 1;
    for (let j = 0;j < faces.length; j++) {
      if (j === i || assigned[j])
        continue;
      const d = vDot(fi.normal, faces[j].normal);
      if (d < best) {
        best = d;
        opp = j;
      }
    }
    fi.value = low;
    assigned[i] = true;
    if (opp >= 0) {
      faces[opp].value = sides + 1 - low;
      assigned[opp] = true;
    }
    low += 1;
  }
  for (const face of faces) {
    if (tens) {
      const t = (face.value - 1) * 10;
      face.value = t;
      face.label = String(t).padStart(2, "0");
    } else if (sides === 10) {
      face.label = String(face.value % 10);
    } else {
      face.label = String(face.value);
    }
  }
  return { sides, vertices, faces, vertexValues: [1, 2, 3, 4] };
}
function drawScalePattern(ctx, size) {
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.72);
  grad.addColorStop(0, "#f6a5c6");
  grad.addColorStop(0.55, "#e7548f");
  grad.addColorStop(1, "#a4133c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const r = size * 0.16;
  const stepX = r * 1.28;
  const stepY = r * 0.82;
  ctx.save();
  ctx.lineCap = "round";
  for (let row = -1;row * stepY < size + r; row++) {
    const offset = row % 2 === 0 ? 0 : stepX / 2;
    for (let col = -1;col * stepX < size + r; col++) {
      const cx = col * stepX + offset;
      const cy = row * stepY;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 0.08, Math.PI * 0.92);
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.lineWidth = size * 0.035;
      ctx.shadowColor = "rgba(120,10,55,0.45)";
      ctx.shadowBlur = size * 0.03;
      ctx.shadowOffsetY = size * 0.012;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.94, Math.PI * 0.14, Math.PI * 0.86);
      ctx.strokeStyle = "rgba(255,240,246,0.35)";
      ctx.lineWidth = size * 0.012;
      ctx.shadowBlur = size * 0.018;
      ctx.shadowOffsetY = 0;
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = "rgba(176,116,72,0.0)";
  ctx.lineWidth = size * 0.008;
  ctx.shadowColor = "rgba(176,116,72,0.25)";
  ctx.shadowBlur = size * 0.02;
  for (let i = 0;i < 3; i++) {
    ctx.beginPath();
    const y = size * (0.22 + i * 0.27);
    ctx.moveTo(-size * 0.05, y);
    ctx.bezierCurveTo(size * 0.3, y - size * 0.09, size * 0.62, y + size * 0.09, size * 1.05, y - size * 0.04);
    ctx.stroke();
  }
  ctx.restore();
}
function drawDragonRelief(ctx, cell, seed, edgePts = [], sides = 20) {
  const fit = 0.45;
  const yStretch = sides === 8 || sides === 10 ? 1.22 : 1;
  const cx = cell * 0.5;
  const cy = cell * 0.54;
  const ringR = cell * 0.285 * fit;
  const segR = cell * 0.082 * fit;
  const draw = (fill, voidColor) => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = fill;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = cell * 0.058 * fit;
    ctx.beginPath();
    ctx.ellipse(cx, cy, ringR, ringR * yStretch, 0, Math.PI * -0.42, Math.PI * 1.38);
    ctx.stroke();
    const segs = sides === 4 || sides === 8 || sides === 20 ? 7 : 9;
    for (let i = 0;i < segs; i++) {
      const ang = Math.PI * (-0.38 + i / (segs - 1) * 1.76);
      const x = cx + Math.cos(ang) * ringR;
      const y = cy + Math.sin(ang) * ringR * yStretch;
      const ux = Math.cos(ang);
      const uy = Math.sin(ang);
      ctx.beginPath();
      ctx.moveTo(x - uy * segR * 0.55, y + ux * segR * 0.55);
      ctx.lineTo(x + ux * segR * 1.75, y + uy * segR * 1.75);
      ctx.lineTo(x + uy * segR * 0.55, y - ux * segR * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, segR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = voidColor;
      ctx.beginPath();
      ctx.arc(x, y, segR * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, segR * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    const hx = cell * 0.5;
    const hy = cy - ringR * yStretch - cell * 0.045 * fit;
    ctx.beginPath();
    ctx.moveTo(hx - cell * 0.155 * fit, hy - cell * 0.055 * fit);
    ctx.lineTo(hx - cell * 0.105 * fit, hy - cell * 0.115 * fit);
    ctx.lineTo(hx - cell * 0.075 * fit, hy - cell * 0.045 * fit);
    ctx.lineTo(hx - cell * 0.03 * fit, hy - cell * 0.135 * fit);
    ctx.lineTo(hx + cell * 0.005 * fit, hy - cell * 0.055 * fit);
    ctx.lineTo(hx + cell * 0.075 * fit, hy - cell * 0.125 * fit);
    ctx.lineTo(hx + cell * 0.085 * fit, hy - cell * 0.04 * fit);
    ctx.lineTo(hx + cell * 0.15 * fit, hy - cell * 0.085 * fit);
    ctx.lineTo(hx + cell * 0.125 * fit, hy + cell * 0.01 * fit);
    ctx.lineTo(hx + cell * 0.165 * fit, hy + cell * 0.045 * fit);
    ctx.lineTo(hx + cell * 0.095 * fit, hy + cell * 0.075 * fit);
    ctx.lineTo(hx + cell * 0.02 * fit, hy + cell * 0.085 * fit);
    ctx.lineTo(hx - cell * 0.015 * fit, hy + cell * 0.185 * fit);
    ctx.lineTo(hx - cell * 0.055 * fit, hy + cell * 0.105 * fit);
    ctx.lineTo(hx - cell * 0.105 * fit, hy + cell * 0.125 * fit);
    ctx.lineTo(hx - cell * 0.085 * fit, hy + cell * 0.045 * fit);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = voidColor;
    for (const [tx, ty, dir] of [
      [-0.145, -0.03, 1],
      [-0.115, -0.018, 1],
      [-0.085, -0.006, 1],
      [-0.095, 0.095, -1],
      [-0.07, 0.075, -1]
    ]) {
      ctx.beginPath();
      ctx.moveTo(hx + cell * tx * fit, hy + cell * ty * fit);
      ctx.lineTo(hx + cell * (tx + 0.016) * fit, hy + cell * (ty + dir * 0.038) * fit);
      ctx.lineTo(hx + cell * (tx + 0.032) * fit, hy + cell * ty);
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(hx + cell * 0.035 * fit, hy - cell * 0.005 * fit, cell * 0.046 * fit, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(hx + cell * 0.035 * fit, hy - cell * 0.005 * fit, cell * 0.021 * fit, 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.save();
  ctx.translate(cell / 2, cell / 2);
  ctx.rotate(seed % 2 * Math.PI);
  ctx.translate(-cell / 2, -cell / 2);
  ctx.save();
  ctx.translate(cell * 0.01, cell * 0.014);
  draw("rgba(120,10,55,0.55)", "rgba(120,10,55,0.55)");
  ctx.restore();
  const white = ctx.createLinearGradient(0, 0, cell, cell);
  white.addColorStop(0, "#ffffff");
  white.addColorStop(0.55, "#eef1f6");
  white.addColorStop(1, "#ffd6e7");
  ctx.save();
  ctx.globalAlpha = 0.45;
  draw(white, "#8f1140");
  ctx.restore();
  ctx.restore();
}
function drawNumber(ctx, label, x, y, fontPx, angle = 0, mode = "mask") {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.font = `400 ${fontPx}px "Pirata One", "Cinzel", Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (mode === "shadow") {
    ctx.fillStyle = "rgba(90,5,40,0.9)";
    ctx.fillText(label, 0, fontPx * 0.05);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, 0, 0);
    if (label === "6" || label === "9" || label === "60" || label === "90") {
      const w = ctx.measureText(label).width;
      ctx.fillRect(-w / 2, fontPx * 0.46, w, Math.max(3, fontPx * 0.055));
    }
  }
  ctx.restore();
}
function buildAtlas(geo) {
  const cell = 256;
  const colsRaw = Math.ceil(Math.sqrt(geo.faces.length));
  const rowsRaw = Math.ceil(geo.faces.length / colsRaw);
  const cols = 1 << Math.ceil(Math.log2(colsRaw));
  const rows = 1 << Math.ceil(Math.log2(rowsRaw));
  const canvas = document.createElement("canvas");
  canvas.width = cols * cell;
  canvas.height = rows * cell;
  const mask = document.createElement("canvas");
  mask.width = canvas.width;
  mask.height = canvas.height;
  const ctx = canvas.getContext("2d");
  const mctx = mask.getContext("2d");
  if (!ctx || !mctx)
    return { canvas, mask, cols, rows };
  geo.faces.forEach((face, fi) => {
    const ox = fi % cols * cell;
    const oy = Math.floor(fi / cols) * cell;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.beginPath();
    ctx.rect(0, 0, cell, cell);
    ctx.clip();
    drawScalePattern(ctx, cell);
    drawDragonRelief(ctx, cell, fi + geo.sides * 7, face.verts.map((vi) => faceUv(geo, face, vi)), geo.sides);
    const veil = ctx.createRadialGradient(cell / 2, cell / 2, cell * 0.04, cell / 2, cell / 2, cell * 0.42);
    veil.addColorStop(0, "rgba(120,10,55,0.16)");
    veil.addColorStop(0.62, "rgba(120,10,55,0.07)");
    veil.addColorStop(1, "rgba(120,10,55,0)");
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, cell, cell);
    mctx.save();
    mctx.translate(ox, oy);
    mctx.beginPath();
    mctx.rect(0, 0, cell, cell);
    mctx.clip();
    if (geo.sides === 4) {
      const pts = face.verts.map((vi) => faceUv(geo, face, vi));
      face.verts.forEach((vi, k) => {
        const p = pts[k];
        const x = cell * (0.5 + (p[0] - 0.5) * 0.62);
        const y = cell * (0.5 + (p[1] - 0.5) * 0.62);
        const angle = Math.atan2(y - cell / 2, x - cell / 2) + Math.PI / 2;
        const label = String(geo.vertexValues[vi] ?? 1);
        drawNumber(ctx, label, x, y, cell * 0.36, angle, "shadow");
        drawNumber(mctx, label, x, y, cell * 0.36, angle, "mask");
      });
    } else {
      const centroid = vScale(face.verts.map((i) => geo.vertices[i]).reduce((acc, v) => vAdd(acc, v), [0, 0, 0]), 1 / face.verts.length);
      let fr = 0.0001;
      for (const i of face.verts) {
        fr = Math.max(fr, vLen(vSub(geo.vertices[i], centroid)));
      }
      let inr = fr;
      for (let k = 0;k < face.verts.length; k++) {
        const a = geo.vertices[face.verts[k]];
        const b = geo.vertices[face.verts[(k + 1) % face.verts.length]];
        const e = vSub(b, a);
        inr = Math.min(inr, vLen(vCross(vSub(centroid, a), e)) / (vLen(e) || 1));
      }
      const avail = cell * 0.488 * (inr / fr);
      const cap = face.label.length > 1 ? cell * 0.47 : cell * 0.6;
      const fontPx = Math.min(cap, avail * 1.55 / (face.label.length > 1 ? 1.25 : 1));
      drawNumber(ctx, face.label, cell / 2, cell / 2, fontPx, 0, "shadow");
      drawNumber(mctx, face.label, cell / 2, cell / 2, fontPx, 0, "mask");
    }
    mctx.restore();
    ctx.restore();
  });
  return { canvas, mask, cols, rows };
}
function faceUv(geo, face, vertexIndex) {
  const p = geo.vertices[vertexIndex];
  const centroid = face.verts.map((i) => geo.vertices[i]).reduce((acc, v) => vAdd(acc, v), [0, 0, 0]);
  const c = vScale(centroid, 1 / face.verts.length);
  let maxR = 0.0001;
  for (const i of face.verts) {
    const d = vSub(geo.vertices[i], c);
    maxR = Math.max(maxR, Math.hypot(vDot(d, face.uAxis), vDot(d, face.vAxis)));
  }
  const d = vSub(p, c);
  const scale = 0.44 / maxR;
  return [0.5 + vDot(d, face.uAxis) * scale, 0.5 - vDot(d, face.vAxis) * scale];
}
var VERT = `
attribute vec3 aPos;
attribute vec3 aNormal;
attribute vec2 aUv;
uniform vec2 uRect;
uniform vec3 uOffset;
uniform vec4 uQuat;
uniform float uScale;
varying vec3 vNormal;
varying float vWorldY;
varying vec2 vUv;
vec3 qrot(vec4 q, vec3 v) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}
void main() {
  vec3 world = uOffset + qrot(uQuat, aPos) * uScale;
  vec3 n = qrot(uQuat, aNormal);
  float dist = max(uRect.y, 420.0) * 1.65;
  float tilt = 0.58;
  vec3 center = vec3(uRect.x * 0.5, 0.0, uRect.y * 0.5);
  vec3 eye = center + vec3(0.0, dist * cos(tilt), dist * sin(tilt));
  vec3 f = normalize(center - eye);
  vec3 r = normalize(cross(f, vec3(0.0, 1.0, 0.0)));
  vec3 u = cross(r, f);
  vec3 d = world - eye;
  float xv = dot(d, r);
  float yv = dot(d, u);
  float zv = dot(d, f);
  float focal = (uRect.y * 0.5) / tan(0.2967);
  float sx = uRect.x * 0.5 + focal * xv / zv;
  float sy = uRect.y * 0.5 - focal * yv / zv;
  vNormal = vec3(dot(n, r), dot(n, u), -dot(n, f));
  vWorldY = n.y;
  vUv = aUv;
  float depth = clamp((zv - dist) / dist, -0.9, 0.9);
  gl_Position = vec4(sx / uRect.x * 2.0 - 1.0, 1.0 - sy / uRect.y * 2.0, depth, 1.0);
}`;
var FRAG = `
precision mediump float;
uniform sampler2D uTex;
uniform sampler2D uMask;
uniform float uAlpha;
uniform float uFlat;
uniform vec3 uFlatColor;
uniform float uSettled;
varying vec3 vNormal;
varying float vWorldY;
varying vec2 vUv;
void main() {
  if (uFlat > 0.5) {
    gl_FragColor = vec4(uFlatColor, uAlpha);
    return;
  }
  vec3 n = normalize(vNormal);
  vec3 ld = normalize(vec3(-0.42, 0.72, 0.62));
  float dif = max(dot(n, ld), 0.0);
  float spec = pow(max(dot(reflect(-ld, n), vec3(0.0, 0.0, 1.0)), 0.0), 42.0) * 0.22;
  float rim = pow(1.0 - max(n.z, 0.0), 3.0) * 0.16;
  vec4 tex = texture2D(uTex, vUv);
  vec3 color = tex.rgb * (0.48 + 0.78 * dif) + spec + rim * vec3(1.0, 0.92, 0.80);
  // Numero crema dalla maschera alpha, mescolato dopo la luce.
  float mask = texture2D(uMask, vUv).a;
  color = mix(color, vec3(1.0, 0.99, 0.96) * (0.92 + 0.08 * dif), smoothstep(0.25, 0.75, mask));
  // A riposo la faccia sopra resta piena e luminosa, le altre si attenuano.
  if (uSettled > 0.5 && vWorldY < 0.85) color *= 0.70;
  gl_FragColor = vec4(color, tex.a * uAlpha);
}`;
function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  if (!sh)
    return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

class Renderer {
  gl;
  program;
  loc;
  uni;
  diceCache = new Map;
  constructor(canvas) {
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      depth: true,
      premultipliedAlpha: false
    });
    if (!gl)
      throw new Error("webgl");
    this.gl = gl;
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!vs || !fs || !program)
      throw new Error("shader");
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error("link");
    this.program = program;
    this.loc = {
      aPos: gl.getAttribLocation(program, "aPos"),
      aNormal: gl.getAttribLocation(program, "aNormal"),
      aUv: gl.getAttribLocation(program, "aUv")
    };
    this.uni = {};
    for (const name of ["uRect", "uOffset", "uQuat", "uScale", "uTex", "uMask", "uAlpha", "uFlat", "uFlatColor", "uSettled"]) {
      this.uni[name] = gl.getUniformLocation(program, name);
    }
  }
  makeBuffer(data) {
    const gl = this.gl;
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buf;
  }
  makeTexture(canvas, mipmap) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (mipmap) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const ext = gl.getExtension("EXT_texture_filter_anisotropic");
      if (ext) {
        gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      }
    } else {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }
  dieFor(sides, tens) {
    const key = `${sides}${tens ? "t" : ""}`;
    const cached = this.diceCache.get(key);
    if (cached)
      return cached;
    const geo = buildGeometry(sides, tens);
    const atlas = buildAtlas(geo);
    const positions = [];
    const normals = [];
    const uvs = [];
    const edges = [];
    const inset = 1;
    const corners = new Map;
    const centroidOf = (face) => vScale(face.verts.map((i) => geo.vertices[i]).reduce((acc, v) => vAdd(acc, v), [0, 0, 0]), 1 / face.verts.length);
    const cornerOf = (fi, vi) => {
      const key = `${fi}:${vi}`;
      const hit = corners.get(key);
      if (hit)
        return hit;
      const face = geo.faces[fi];
      const c = centroidOf(face);
      const p = geo.vertices[vi];
      const pos = vAdd(c, vScale(vSub(p, c), inset));
      const cellU = fi % atlas.cols / atlas.cols;
      const cellV = Math.floor(fi / atlas.cols) / atlas.rows;
      const [u, v] = faceUv(geo, face, vi);
      const corner = {
        pos,
        uv: [cellU + u / atlas.cols, cellV + v / atlas.rows],
        face
      };
      corners.set(key, corner);
      return corner;
    };
    const pushTri = (a, b, c, normal) => {
      const cross = vCross(vSub(b.pos, a.pos), vSub(c.pos, a.pos));
      const tri = vDot(cross, normal) < 0 ? [a, c, b] : [a, b, c];
      for (const corner of tri) {
        positions.push(corner.pos[0], corner.pos[1], corner.pos[2]);
        normals.push(normal[0], normal[1], normal[2]);
        uvs.push(corner.uv[0], corner.uv[1]);
      }
    };
    geo.faces.forEach((face, fi) => {
      for (let k = 1;k + 1 < face.verts.length; k++) {
        pushTri(cornerOf(fi, face.verts[0]), cornerOf(fi, face.verts[k]), cornerOf(fi, face.verts[k + 1]), face.normal);
      }
      for (let k = 0;k < face.verts.length; k++) {
        const a = geo.vertices[face.verts[k]];
        const b = geo.vertices[face.verts[(k + 1) % face.verts.length]];
        edges.push(a[0], a[1], a[2], b[0], b[1], b[2]);
      }
    });
    const edgeFaces = new Map;
    geo.faces.forEach((face, fi) => {
      for (let k = 0;k < face.verts.length; k++) {
        const a = face.verts[k];
        const b = face.verts[(k + 1) % face.verts.length];
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        const list = edgeFaces.get(key) ?? [];
        list.push({ fi, a, b });
        edgeFaces.set(key, list);
      }
    });
    for (const list of edgeFaces.values()) {
      if (list.length !== 2)
        continue;
      const [e1, e2] = list;
      const a1 = cornerOf(e1.fi, e1.a);
      const b1 = cornerOf(e1.fi, e1.b);
      const a2 = cornerOf(e2.fi, e2.a);
      const b2 = cornerOf(e2.fi, e2.b);
      const n = vNorm(vAdd(a1.face.normal, a2.face.normal));
      pushTri(a1, b1, b2, n);
      pushTri(a1, b2, a2, n);
    }
    geo.vertices.forEach((vertex, vi) => {
      const around = [];
      geo.faces.forEach((face, fi) => {
        if (face.verts.includes(vi))
          around.push(cornerOf(fi, vi));
      });
      if (around.length < 3)
        return;
      const axis = vNorm(vertex);
      const ref = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const u = vNorm(vCross(ref, axis));
      const v = vCross(axis, u);
      around.sort((p, q) => Math.atan2(vDot(vSub(p.pos, vertex), v), vDot(vSub(p.pos, vertex), u)) - Math.atan2(vDot(vSub(q.pos, vertex), v), vDot(vSub(q.pos, vertex), u)));
      for (let k = 1;k + 1 < around.length; k++) {
        pushTri(around[0], around[k], around[k + 1], axis);
      }
    });
    const core = [];
    geo.faces.forEach((face) => {
      for (let k = 1;k + 1 < face.verts.length; k++) {
        for (const vi of [face.verts[0], face.verts[k], face.verts[k + 1]]) {
          const v = geo.vertices[vi];
          core.push(v[0], v[1], v[2]);
        }
      }
    });
    const die = {
      geo,
      texture: this.makeTexture(atlas.canvas, true),
      maskTexture: this.makeTexture(atlas.mask, true),
      posBuf: this.makeBuffer(new Float32Array(positions)),
      normBuf: this.makeBuffer(new Float32Array(normals)),
      uvBuf: this.makeBuffer(new Float32Array(uvs)),
      edgeBuf: this.makeBuffer(new Float32Array(edges)),
      coreBuf: this.makeBuffer(new Float32Array(core)),
      vertCount: positions.length / 3,
      edgeCount: edges.length / 3,
      coreCount: core.length / 3
    };
    this.diceCache.set(key, die);
    return die;
  }
  bindAttribs(pos, norm, uv) {
    const gl = this.gl;
    const bind = (loc, buf, size) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    bind(this.loc.aPos, pos, 3);
    bind(this.loc.aNormal, norm, 3);
    bind(this.loc.aUv, uv, 2);
  }
  draw(bodies, rectW, rectH, alpha, settled = false) {
    const gl = this.gl;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.program);
    gl.uniform2f(this.uni.uRect, rectW, rectH);
    gl.uniform1i(this.uni.uTex, 0);
    gl.uniform1f(this.uni.uSettled, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(this.uni.uMask, 1);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.enable(gl.CULL_FACE);
    gl.frontFace(gl.CCW);
    gl.cullFace(gl.BACK);
    for (const body of bodies) {
      const die = body.glDie;
      gl.uniform3f(this.uni.uOffset, body.pos[0], body.pos[1], body.pos[2]);
      gl.uniform4f(this.uni.uQuat, body.quat[0], body.quat[1], body.quat[2], body.quat[3]);
      gl.uniform1f(this.uni.uScale, body.radius * body.displayScale);
      gl.uniform1f(this.uni.uAlpha, alpha);
      gl.uniform1f(this.uni.uFlat, 0);
      gl.uniform1f(this.uni.uSettled, settled && die.geo.sides !== 4 ? 1 : 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, die.texture);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, die.maskTexture);
      gl.uniform1f(this.uni.uFlat, 0);
      this.bindAttribs(die.posBuf, die.normBuf, die.uvBuf);
      gl.drawArrays(gl.TRIANGLES, 0, die.vertCount);
      gl.uniform1f(this.uni.uSettled, 0);
      gl.uniform1f(this.uni.uFlat, 1);
      gl.uniform3f(this.uni.uFlatColor, 0.35, 0.3, 0.26);
      gl.uniform1f(this.uni.uAlpha, alpha * 0.16);
      gl.bindBuffer(gl.ARRAY_BUFFER, die.edgeBuf);
      gl.vertexAttribPointer(this.loc.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, die.edgeCount);
    }
    gl.disable(gl.CULL_FACE);
  }
  dispose() {
    const gl = this.gl;
    for (const die of this.diceCache.values()) {
      gl.deleteTexture(die.texture);
      gl.deleteTexture(die.maskTexture);
      gl.deleteBuffer(die.posBuf);
      gl.deleteBuffer(die.normBuf);
      gl.deleteBuffer(die.uvBuf);
      gl.deleteBuffer(die.edgeBuf);
    }
    const ext = gl.getExtension("WEBGL_lose_context");
    if (ext)
      ext.loseContext();
  }
}
function restHeight(body) {
  let minY = Infinity;
  for (const v of body.glDie.geo.vertices) {
    const y = qRotate(body.quat, v)[1];
    if (y < minY)
      minY = y;
  }
  return -minY * body.radius;
}
function topFace(body) {
  let best = body.glDie.geo.faces[0];
  let bestY = -Infinity;
  for (const face of body.glDie.geo.faces) {
    const y = qRotate(body.quat, face.normal)[1];
    if (y > bestY) {
      bestY = y;
      best = face;
    }
  }
  return { face: best, normalY: bestY };
}
function readValue(body) {
  const geo = body.glDie.geo;
  if (geo.sides === 4) {
    let best = 0;
    let bestY = -Infinity;
    geo.vertices.forEach((v, i) => {
      const y = qRotate(body.quat, v)[1];
      if (y > bestY) {
        bestY = y;
        best = i;
      }
    });
    return geo.vertexValues[best] ?? 1;
  }
  return topFace(body).face.value;
}
function settleQuat(body) {
  const geo = body.glDie.geo;
  if (geo.sides === 4) {
    let bottom = geo.faces[0];
    let bestY = Infinity;
    for (const face of geo.faces) {
      const y = qRotate(body.quat, face.normal)[1];
      if (y < bestY) {
        bestY = y;
        bottom = face;
      }
    }
    const align = qFromTo(qRotate(body.quat, bottom.normal), [0, -1, 0]);
    let q = qNorm(qMul(align, body.quat));
    let front = geo.faces[0];
    let bestZ = -Infinity;
    for (const face of geo.faces) {
      if (face === bottom)
        continue;
      const n = qRotate(q, face.normal);
      if (n[2] > bestZ) {
        bestZ = n[2];
        front = face;
      }
    }
    const fn = qRotate(q, front.normal);
    const yaw = Math.atan2(fn[0], fn[2]);
    q = qNorm(qMul(qFromAxisAngle([0, 1, 0], -yaw), q));
    return q;
  }
  const { face } = topFace(body);
  const align = qFromTo(qRotate(body.quat, face.normal), [0, 1, 0]);
  let q = qNorm(qMul(align, body.quat));
  const vWorld = qRotate(q, face.vAxis);
  const yaw = Math.atan2(vWorld[0], -vWorld[2]);
  q = qNorm(qMul(qFromAxisAngle([0, 1, 0], yaw), q));
  return q;
}
function isStable(body) {
  if (body.glDie.geo.sides === 4) {
    let bestY = Infinity;
    for (const face of body.glDie.geo.faces) {
      bestY = Math.min(bestY, qRotate(body.quat, face.normal)[1]);
    }
    return bestY < -0.96;
  }
  return topFace(body).normalY > 0.96;
}
var GRAVITY = 2500;
function stepBody(body, dt, arena) {
  body.vel[1] -= GRAVITY * dt;
  body.pos = vAdd(body.pos, vScale(body.vel, dt));
  const w = body.angVel;
  const wLen = vLen(w);
  if (wLen > 0.0001) {
    const dq = qFromAxisAngle(w, wLen * dt);
    body.quat = qNorm(qMul(dq, body.quat));
  }
  const r = body.radius * 1.42;
  if (body.pos[0] < arena.minX + r) {
    body.pos[0] = arena.minX + r;
    if (body.vel[0] < 0) {
      body.vel[0] = -body.vel[0] * 0.55;
      body.angVel = vAdd(vScale(body.angVel, 0.85), [rand(-2, 2), rand(-1.5, 1.5), rand(-2, 2)]);
    }
  } else if (body.pos[0] > arena.maxX - r) {
    body.pos[0] = arena.maxX - r;
    if (body.vel[0] > 0) {
      body.vel[0] = -body.vel[0] * 0.55;
      body.angVel = vAdd(vScale(body.angVel, 0.85), [rand(-2, 2), rand(-1.5, 1.5), rand(-2, 2)]);
    }
  }
  if (body.pos[2] < arena.minZ + r) {
    body.pos[2] = arena.minZ + r;
    if (body.vel[2] < 0) {
      body.vel[2] = -body.vel[2] * 0.55;
      body.angVel = vAdd(vScale(body.angVel, 0.85), [rand(-2, 2), rand(-1.5, 1.5), rand(-2, 2)]);
    }
  } else if (body.pos[2] > arena.maxZ - r) {
    body.pos[2] = arena.maxZ - r;
    if (body.vel[2] > 0) {
      body.vel[2] = -body.vel[2] * 0.55;
      body.angVel = vAdd(vScale(body.angVel, 0.85), [rand(-2, 2), rand(-1.5, 1.5), rand(-2, 2)]);
    }
  }
  const maxY = (body.pos[2] - arena.topLocal - 8 - body.radius * 1.1) / 0.95;
  if (body.pos[1] > maxY) {
    body.pos[1] = Math.max(restHeight(body), maxY);
    if (body.vel[1] > 0)
      body.vel[1] = 0;
  }
  const rest = restHeight(body);
  if (body.pos[1] <= rest + 0.5) {
    body.pos[1] = rest;
    if (body.vel[1] < -110) {
      body.vel[1] = -body.vel[1] * 0.45;
      body.vel[0] *= 0.78;
      body.vel[2] *= 0.78;
      const kick = vScale(vCross([0, 1, 0], body.vel), 0.3 / body.radius);
      body.angVel = vAdd(vScale(body.angVel, 0.72), kick);
    } else {
      body.vel[1] = 0;
      const speed = Math.hypot(body.vel[0], body.vel[2]);
      if (speed > 0) {
        const ns = Math.max(0, speed - 7 * body.radius * dt);
        body.vel[0] *= ns / speed;
        body.vel[2] *= ns / speed;
      }
      if (speed > 55) {
        const rollW = vScale(vCross([0, 1, 0], body.vel), 1 / body.radius);
        body.angVel = vAdd(vScale(body.angVel, 0.65), vScale(rollW, 0.35));
      } else {
        body.angVel = vScale(body.angVel, Math.exp(-6 * dt));
        const target = settleQuat(body);
        body.quat = qSlerp(body.quat, target, clamp(dt * 7, 0, 1));
        body.pos[1] = restHeight(body);
      }
    }
  }
}
function collideBodies(bodies) {
  for (let i = 0;i < bodies.length; i++) {
    for (let j = i + 1;j < bodies.length; j++) {
      const a = bodies[i];
      const b = bodies[j];
      const delta = vSub(b.pos, a.pos);
      const dist = vLen(delta);
      const minDist = (a.radius + b.radius) * 0.92;
      if (dist >= minDist || dist < 0.001)
        continue;
      const n = vScale(delta, 1 / dist);
      const push = (minDist - dist) / 2;
      a.pos = vSub(a.pos, vScale(n, push));
      b.pos = vAdd(b.pos, vScale(n, push));
      const rel = vDot(vSub(b.vel, a.vel), n);
      if (rel < 0) {
        const impulse = -(1 + 0.5) * rel / 2;
        a.vel = vSub(a.vel, vScale(n, impulse));
        b.vel = vAdd(b.vel, vScale(n, impulse));
        a.angVel = vAdd(a.angVel, [rand(-2.4, 2.4), rand(-1.6, 1.6), rand(-2.4, 2.4)]);
        b.angVel = vAdd(b.angVel, [rand(-2.4, 2.4), rand(-1.6, 1.6), rand(-2.4, 2.4)]);
      }
    }
  }
}
var active = null;
function sheetRect() {
  const main = document.querySelector("main");
  const rect = main ? main.getBoundingClientRect() : new DOMRect(0, 0, window.innerWidth, window.innerHeight);
  const header = document.querySelector("header");
  const headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
  return { rect, headerBottom };
}
function rollDice3D(specs) {
  const totalDice = specs.reduce((acc, s) => acc + s.count, 0);
  if (totalDice <= 0)
    return Promise.resolve([]);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return Promise.resolve(null);
  }
  if (active) {
    const prev = active;
    active = null;
    prev.finish(valuesOf(prev.bodies, prev.groupCount));
    prev.cleanup();
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = (values) => {
      if (settled)
        return;
      settled = true;
      resolve(values);
    };
    try {
      startRoll(specs, finish);
    } catch {
      finish(null);
    }
  });
}
function valuesOf(bodies, groupCount) {
  const values = new Array(groupCount).fill(0);
  for (const body of bodies) {
    values[body.group] = (values[body.group] ?? 0) + readValue(body);
  }
  return values.map((v) => v === 0 ? 100 : v);
}
function projectPoint(p, rectW, rectH) {
  const dist = Math.max(rectH, 420) * 1.65;
  const tilt = 0.58;
  const center = [rectW * 0.5, 0, rectH * 0.5];
  const eye = [center[0], dist * Math.cos(tilt), center[2] + dist * Math.sin(tilt)];
  const f = vNorm(vSub(center, eye));
  const r = vNorm(vCross(f, [0, 1, 0]));
  const u = vCross(r, f);
  const d = vSub(p, eye);
  const focal = rectH * 0.5 / Math.tan(0.2967);
  const zv = vDot(d, f) || 1;
  return [rectW * 0.5 + focal * vDot(d, r) / zv, rectH * 0.5 - focal * vDot(d, u) / zv];
}
var shadowSprite = null;
function drawContactShadows(shadow, bodies, rectW, rectH, dpr, alpha) {
  const ctx = shadow.getContext("2d");
  if (!ctx)
    return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rectW, rectH);
  if (alpha <= 0)
    return;
  if (!shadowSprite) {
    shadowSprite = document.createElement("canvas");
    shadowSprite.width = shadowSprite.height = 256;
    const sc = shadowSprite.getContext("2d");
    if (sc) {
      const gr = sc.createRadialGradient(128, 128, 8, 128, 128, 128);
      gr.addColorStop(0, "rgba(15,9,4,0.85)");
      gr.addColorStop(0.55, "rgba(15,9,4,0.45)");
      gr.addColorStop(1, "rgba(15,9,4,0)");
      sc.fillStyle = gr;
      sc.fillRect(0, 0, 256, 256);
    }
  }
  ctx.save();
  for (const body of bodies) {
    const lift = Math.min(2.2, body.pos[1] / body.radius);
    const ground = projectPoint([body.pos[0], 0, body.pos[2]], rectW, rectH);
    const R = body.radius * body.displayScale;
    const sx = ground[0] + R * (0.07 + lift * 0.16);
    const sy = ground[1] + R * (0.42 + lift * 0.1);
    const sr = R * (0.95 + lift * 0.3);
    const core = Math.exp(-lift * 2.6);
    ctx.globalAlpha = alpha * Math.max(0.12, 0.55 + core * 0.35 - lift * 0.14);
    const hh = sr * (0.3 + lift * 0.04);
    ctx.drawImage(shadowSprite, sx - sr, sy - hh, sr * 2, hh * 2);
    if (core > 0.05) {
      ctx.globalAlpha = alpha * 0.45 * core;
      const cr = R * 0.62;
      ctx.drawImage(shadowSprite, sx - cr, sy - cr * 0.3, cr * 2, cr * 0.6);
    }
  }
  ctx.restore();
}
function drawTopHighlight(ring, bodies, rectW, rectH, dpr, alpha) {
  const ctx = ring.getContext("2d");
  if (!ctx)
    return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rectW, rectH);
  if (alpha <= 0)
    return;
  const project = (p) => projectPoint(p, rectW, rectH);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineJoin = "round";
  for (const body of bodies) {
    const geo = body.glDie.geo;
    const scale = body.radius * body.displayScale;
    ctx.beginPath();
    if (geo.sides === 4) {
      const pts = geo.vertices.map((v) => project(vAdd(body.pos, vScale(qRotate(body.quat, v), scale))));
      const sorted = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lower = [];
      for (const pt of sorted) {
        while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], pt) <= 0)
          lower.pop();
        lower.push(pt);
      }
      const upper = [];
      for (let i = sorted.length - 1;i >= 0; i--) {
        const pt = sorted[i];
        while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], pt) <= 0)
          upper.pop();
        upper.push(pt);
      }
      const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
      hull.forEach(([x, y], k) => {
        if (k === 0)
          ctx.moveTo(x, y);
        else
          ctx.lineTo(x, y);
      });
      ctx.closePath();
    } else {
      const { face } = topFace(body);
      face.verts.forEach((vi, k) => {
        const world = vAdd(body.pos, vScale(qRotate(body.quat, geo.vertices[vi]), scale));
        const [x, y] = project(world);
        if (k === 0)
          ctx.moveTo(x, y);
        else
          ctx.lineTo(x, y);
      });
      ctx.closePath();
    }
  }
  ctx.restore();
}
var overlay = null;
function getOverlay(rect, keepRaf = false) {
  if (!overlay) {
    const container = document.createElement("div");
    container.setAttribute("aria-hidden", "true");
    container.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;z-index:25;overflow:hidden;will-change:transform,opacity;";
    const mk = (absolute) => {
      const c = document.createElement("canvas");
      c.style.cssText = `${absolute ? "position:absolute;left:0;top:0;" : ""}display:block;`;
      container.appendChild(c);
      return c;
    };
    const shadow = mk(true);
    const canvas = mk(false);
    const ring = mk(true);
    document.body.appendChild(container);
    let renderer;
    try {
      renderer = new Renderer(canvas);
    } catch {
      container.remove();
      return null;
    }
    overlay = { container, canvas, shadow, ring, renderer, raf: 0, dprScale: 1, slowFrames: 0 };
  }
  if (!keepRaf) {
    cancelAnimationFrame(overlay.raf);
    overlay.raf = 0;
    for (const c of [overlay.shadow, overlay.ring]) {
      c.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    }
    const gl = overlay.renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }
  const dpr = Math.min(1.75, window.devicePixelRatio || 1) * overlay.dprScale;
  overlay.container.style.width = `${rect.width}px`;
  overlay.container.style.height = `${rect.height}px`;
  overlay.container.style.display = "block";
  overlay.container.style.opacity = "1";
  for (const c of [overlay.shadow, overlay.canvas, overlay.ring]) {
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    c.style.width = `${rect.width}px`;
    c.style.height = `${rect.height}px`;
  }
  return overlay;
}
function startRoll(specs, finish) {
  const { rect, headerBottom } = sheetRect();
  const visLeft = clamp(rect.left, 0, window.innerWidth);
  const visRight = clamp(rect.right, 0, window.innerWidth);
  const visTop = clamp(Math.max(rect.top, headerBottom), 0, window.innerHeight);
  const visBottom = clamp(rect.bottom, 0, window.innerHeight);
  const visW = visRight - visLeft;
  const visH = visBottom - visTop;
  if (visW < 160 || visH < 200) {
    finish(null);
    return;
  }
  const localLeft = visLeft - rect.left;
  const localTop = visTop - rect.top;
  const localRight = visRight - rect.left;
  const localBottom = visBottom - rect.top;
  const planned = [];
  let group = 0;
  for (const spec of specs) {
    for (let i = 0;i < spec.count; i++) {
      if (spec.sides === 100) {
        planned.push({ sides: 10, tens: true, group });
        planned.push({ sides: 10, tens: false, group });
      } else {
        planned.push({ sides: spec.sides, tens: false, group });
      }
      group += 1;
    }
  }
  const groupCount = group;
  let diameter = clamp(Math.min(visW, visH) * 0.27, 86, 152);
  if (planned.length > 4)
    diameter *= Math.max(0.55, Math.sqrt(4 / planned.length));
  diameter = Math.min(diameter, visW * 0.42, visH * 0.36);
  const radius = diameter / 2;
  const margin = 12;
  let headroom = diameter * 1.55;
  let alertZone = 82;
  const needed = margin * 2 + diameter + headroom + alertZone;
  if (needed > visH) {
    const excess = needed - visH;
    const cutHead = Math.min(excess * 0.6, headroom - diameter * 0.7);
    headroom -= Math.max(0, cutHead);
    alertZone = Math.max(10, alertZone - Math.max(0, excess - Math.max(0, cutHead)));
  }
  const arena = {
    minX: localLeft + margin,
    maxX: localRight - margin,
    minZ: localTop + margin + headroom,
    maxZ: localBottom - margin - alertZone,
    topLocal: localTop + margin
  };
  if (arena.maxZ - arena.minZ < diameter * 1.1) {
    arena.minZ = localTop + margin + diameter * 0.8;
    arena.maxZ = localBottom - margin;
  }
  const ov = getOverlay(rect);
  if (!ov) {
    finish(null);
    return;
  }
  const { container, shadow, ring, renderer } = ov;
  const dpr = Math.min(1.75, window.devicePixelRatio || 1) * ov.dprScale;
  const sizeFactor = {
    4: 0.98,
    6: 1.12,
    8: 1,
    10: 1,
    12: 0.98,
    20: 1.02
  };
  const bodies = planned.map((plan, i) => {
    const glDie = renderer.dieFor(plan.sides, plan.tens);
    const bodyRadius = radius * (sizeFactor[plan.sides] ?? 1);
    const cols = Math.ceil(Math.sqrt(planned.length));
    const col = i % cols;
    const row = Math.floor(i / cols);
    const spawnW = Math.min(arena.maxX - arena.minX - diameter, cols * diameter * 1.15);
    const x = (arena.minX + arena.maxX) / 2 - spawnW / 2 + (col + 0.5) * (spawnW / cols) + rand(-diameter * 0.3, diameter * 0.3);
    const z = arena.minZ + radius + row * diameter * 0.9 + rand(-diameter * 0.25, Math.max(diameter * 0.35, (arena.maxZ - arena.minZ) * 0.22));
    const throwAngle = rand(0, Math.PI * 2);
    const throwSpeed = rand(240, 560);
    const body = {
      glDie,
      group: plan.group,
      tens: plan.tens,
      radius: bodyRadius,
      pos: [
        clamp(x, arena.minX + bodyRadius * 1.42, arena.maxX - bodyRadius * 1.42),
        diameter * rand(0.7, 1.7),
        clamp(z, arena.minZ + bodyRadius * 1.42, arena.maxZ - bodyRadius * 1.42)
      ],
      vel: [
        Math.cos(throwAngle) * throwSpeed * 0.8 + ((arena.minX + arena.maxX) / 2 - x) * rand(0.15, 0.55),
        rand(150, 480),
        Math.sin(throwAngle) * throwSpeed
      ],
      quat: randomQuat(),
      angVel: [rand(-14, 14), rand(-9, 9), rand(-14, 14)],
      settledFor: 0,
      value: 0,
      displayScale: 1
    };
    return body;
  });
  let last = performance.now();
  let simTime = 0;
  let resolved = false;
  let fadeStart = 0;
  const startedAt = performance.now();
  const cleanup = () => {
    cancelAnimationFrame(ov.raf);
    ov.raf = 0;
    container.style.display = "none";
    if (active && active.bodies === bodies)
      active = null;
  };
  active = { finish, bodies, groupCount, cleanup };
  const frame = (now) => {
    ov.raf = requestAnimationFrame(frame);
    const rawDt = (now - last) / 1000;
    const dt = clamp(rawDt, 0, 1 / 30);
    last = now;
    if (rawDt > 0.024 && ov.dprScale > 0.65) {
      if (++ov.slowFrames >= 24) {
        ov.slowFrames = 0;
        ov.dprScale *= 0.8;
        getOverlay(rect, true);
      }
    } else if (ov.slowFrames > 0) {
      ov.slowFrames -= 1;
    }
    const { rect: r2, headerBottom: hb2 } = sheetRect();
    container.style.transform = `translate(${r2.left}px, ${r2.top}px)`;
    const clipTop = clamp(Math.max(hb2, 0) - r2.top, 0, r2.height);
    const clipBottom = clamp(r2.bottom - window.innerHeight, 0, r2.height);
    const clipLeft = clamp(-r2.left, 0, r2.width);
    const clipRight = clamp(r2.right - window.innerWidth, 0, r2.width);
    container.style.clipPath = `inset(${clipTop}px ${clipRight}px ${clipBottom}px ${clipLeft}px)`;
    if (!resolved) {
      simTime += dt;
      const sub = Math.max(1, Math.round(dt / (1 / 240)));
      const h = dt / sub;
      for (let s = 0;s < sub; s++) {
        for (const body of bodies)
          stepBody(body, h, arena);
        collideBodies(bodies);
      }
      let allSettled = true;
      for (const body of bodies) {
        const speed = Math.hypot(body.vel[0], body.vel[2]);
        const onFloor = body.vel[1] === 0 && body.pos[1] <= restHeight(body) + 1.5;
        if (onFloor && speed < 26 && vLen(body.angVel) < 1.6 && isStable(body)) {
          body.settledFor += dt;
        } else if (onFloor && speed < 7 && simTime > 1.6) {
          body.settledFor += dt;
        } else {
          body.settledFor = 0;
        }
        if (body.settledFor < 0.22)
          allSettled = false;
      }
      const timedOut = simTime > 5.2 || now - startedAt > 9000;
      if (allSettled && simTime > 0.9 || timedOut) {
        for (const body of bodies) {
          body.quat = settleQuat(body);
          body.pos[1] = restHeight(body);
          body.vel = [0, 0, 0];
          body.angVel = [0, 0, 0];
          body.value = readValue(body);
        }
        resolved = true;
        fadeStart = now + 1800;
        if (active && active.bodies === bodies)
          active = null;
        finish(valuesOf(bodies, groupCount));
      }
    }
    let alpha = 1;
    if (resolved && now > fadeStart) {
      alpha = clamp(1 - (now - fadeStart) / 700, 0, 1);
      if (alpha <= 0) {
        cleanup();
        return;
      }
    }
    container.style.opacity = String(alpha);
    if (resolved) {
      for (const body of bodies) {
        body.displayScale += (1.16 - body.displayScale) * clamp(dt * 6, 0, 1);
        const r = body.radius * body.displayScale * 1.38;
        body.pos[0] = clamp(body.pos[0], arena.minX + r, arena.maxX - r);
        body.pos[2] = clamp(body.pos[2], arena.minZ + r, arena.maxZ - r);
        body.pos[1] = restHeight(body) * body.displayScale;
      }
    }
    renderer.draw(bodies, rect.width, rect.height, 1, resolved);
    drawContactShadows(shadow, bodies, rect.width, rect.height, dpr, alpha);
    drawTopHighlight(ring, bodies, rect.width, rect.height, dpr, resolved ? alpha : 0);
  };
  ov.raf = requestAnimationFrame(frame);
}
function parseDamageFormula(text) {
  const diceRe = /(\d*)\s*d\s*(100|20|12|10|8|6|4)\b/gi;
  const specs = [];
  const parts = [];
  let match;
  let lastEnd = 0;
  let modifier = 0;
  let found = false;
  while ((match = diceRe.exec(text)) !== null) {
    const count = match[1] ? Number.parseInt(match[1], 10) : 1;
    const sides = Number.parseInt(match[2], 10);
    if (count < 1 || count > 20)
      continue;
    const between = text.slice(lastEnd, match.index);
    if (found && /-/.test(between))
      continue;
    specs.push({ sides, count });
    parts.push(`${count}d${sides}`);
    found = true;
    lastEnd = match.index + match[0].length;
  }
  if (!found)
    return null;
  const tail = text.slice(lastEnd);
  const modMatch = /([+-])\s*(\d+)\b/.exec(tail.slice(0, 32));
  if (modMatch) {
    modifier = Number.parseInt(modMatch[2], 10) * (modMatch[1] === "-" ? -1 : 1);
  }
  const formula = parts.join(" + ") + (modifier !== 0 ? ` ${modifier > 0 ? "+" : "−"} ${Math.abs(modifier)}` : "");
  return { specs, modifier, formula };
}

return { rollDice3D, parseDamageFormula };
})();
function doRoll(label, bonus, mode, breakdown) {
  const adv = mode === "vantaggio" || mode === "svantaggio";
  const seq = (ui.rollSeq = (ui.rollSeq || 0) + 1);
  rollDice3D([{ sides: 20, count: adv ? 2 : 1 }]).then((values) => {
    if (seq !== ui.rollSeq) return;
    const first = values && values[0] !== undefined ? values[0] : 1 + Math.floor(Math.random() * 20);
    if (adv) {
      const second = values && values[1] !== undefined ? values[1] : 1 + Math.floor(Math.random() * 20);
      const die = mode === "vantaggio" ? Math.max(first, second) : Math.min(first, second);
      ui.roll = { label, die, dice: [first, second], mode, bonus, breakdown: breakdown || "", total: die + bonus };
    } else {
      ui.roll = { label, die: first, bonus, breakdown: breakdown || "", total: first + bonus };
    }
    render();
  });
}
/* Tiro di danno (armi, Schianto ultraterreno): stessi dadi 3D e stesso
   alert, con formula, dadi usciti, modificatore e totale. */
function doDamageRoll(label, damageText, breakdown) {
  const parsed = parseDamageFormula(damageText);
  if (!parsed) return;
  const seq = (ui.rollSeq = (ui.rollSeq || 0) + 1);
  rollDice3D(parsed.specs).then((values) => {
    if (seq !== ui.rollSeq) return;
    const dice = values || parsed.specs.flatMap((spec) =>
      Array.from({ length: spec.count }, () => 1 + Math.floor(Math.random() * spec.sides)));
    const total = dice.reduce((a, b) => a + b, 0) + parsed.modifier;
    ui.roll = {
      label, die: dice[0] || 0, diceValues: dice, formula: parsed.formula,
      breakdown: String(breakdown || "")
        .replace("{d10}", dice[0] || 0).replace("{d4}", dice[1] || 0)
        .replace("{sub10}", (dice[0] || 0) + parsed.modifier / 2)
        .replace("{sub4}", (dice[1] || 0) + parsed.modifier / 2),
      bonus: parsed.modifier, total,
    };
    render();
  });
}
function shortRest() {
  const c = C();
  const max = progressionFor(c.level).channel;
  if (max === 0) { ui.notice = "Forma Selvatica si sblocca al livello 3."; render(); return; }
  const recovered = R().channelDivinity < max;
  R().channelDivinity = Math.min(max, R().channelDivinity + 1);
  c.magicItems = c.magicItems.map((m) =>
    m.id === "astro-ghiaccio-ardente" ? Object.assign({}, m, { chargesUsed: 0 }) : m);
  persist();
  ui.notice = recovered
    ? "Riposo breve completato: recuperato 1 uso di Forma Selvatica e ricaricate le cariche da riposo breve."
    : "Riposo breve completato: cariche da riposo breve ricaricate (Forma Selvatica già al massimo).";
  render();
}
function longRest() {
  const c = C();
  const row = progressionFor(c.level);
  R().hpCurrent = R().hpMax; R().hpTemp = 0;
  R().slots1 = row.slots[0]; R().slots2 = row.slots[1]; R().slots3 = row.slots[2];
  R().slots4 = row.slots[3]; R().slots5 = row.slots[4];
  R().layOnHands = 5 * c.level; R().channelDivinity = row.channel;
  c.breathUses = 2; c.channelActive = ""; c.smiteFreeUsed = false; c.steedFreeUsed = false;
  if (c.shillelagh) { c.shillelagh.active = false; c.shillelagh.rounds = 0; }
  c.deathSaves = { successes: 0, failures: 0 };
  c.magicItems = c.magicItems.map((m) => Object.assign({}, m, { chargesUsed: 0 }));
  if (c.familiar) c.familiar.bonusActionUsed = false;
  ui.confirmRest = false;
  persist();
  ui.notice = "Riposo lungo completato: risorse ripristinate.";
  render();
}
function levelChanges(fromLevel, toLevel) {
  const from = progressionFor(fromLevel), to = progressionFor(toLevel);
  const gained = [];
  for (let l = fromLevel + 1; l <= toLevel; l++) gained.push(l);
  const features = [];
  gained.forEach((level) => progressionFor(level).features.forEach((text) => features.push({ level, text })));
  const choices = [];
  gained.forEach((level) => {
    if (level === 2) choices.push("Scegli lo Stile di Combattimento (se non lo hai già segnato tra i privilegi).");
    if (level === 3) choices.push("Conferma il Circolo della Luna e segna le opzioni di Forma Selvatica del Circolo.");
    if ([4, 8, 12, 16].includes(level)) choices.push("Livello " + level + ": scegli tra aumento dei punteggi di caratteristica (+2 a una, o +1 a due) oppure un talento, e segna la scelta in scheda.");
    if (level === 19) choices.push("Livello 19: scegli un Dono epico (o un altro talento) e segnalo in scheda.");
  });
  if (to.prepared > from.prepared) {
    choices.push("Ora prepari " + to.prepared + " incantesimi invece di " + from.prepared +
      ": scegli " + (to.prepared - from.prepared === 1 ? "il nuovo incantesimo" : "i " + (to.prepared - from.prepared) + " nuovi incantesimi") +
      " da preparare nella scheda Incantesimi.");
  }
  return {
    features, choices,
    newSpellLevels: [1, 2, 3, 4, 5].filter((sl) => gained.includes(unlockAt(sl))),
    newAlwaysPrepared: DRUID_SPELLS.filter((s) =>
      (s.oathAt !== undefined && gained.includes(s.oathAt)) ||
      (s.alwaysAt !== undefined && gained.includes(s.alwaysAt)))
      .map((s) => ({ name: s.name, level: s.level,
        source: s.oathAt !== undefined && gained.includes(s.oathAt) ? "Circolo della Luna" : "privilegio di classe" })),
    proficiency: { from: from.proficiency, to: to.proficiency },
    prepared: { from: from.prepared, to: to.prepared },
    slots: [1, 2, 3, 4, 5].map((sl) => ({ spellLevel: sl, from: from.slots[sl - 1] || 0, to: to.slots[sl - 1] || 0 })),
    channel: { from: from.channel, to: to.channel },
    layOnHands: { from: 5 * fromLevel, to: 5 * toLevel },
  };
}

/* ---------- Componenti condivisi ---------- */
function diamond(filled, label, act, arg, size, disabled) {
  const s = size || 15;
  return '<button type="button" class="diamond-btn" aria-pressed="' + filled + '" aria-label="' + esc(label) +
    '" data-act="' + act + '" data-arg="' + esc(arg) + '"' + (disabled ? " disabled" : "") +
    '><span class="diamond' + (filled ? " filled" : "") + '" style="width:' + s + "px;height:" + s + 'px"></span></button>';
}
function pips(label, total, remaining, act) {
  let h = '<span class="pips" role="group" aria-label="' + esc(label + ": " + remaining + " su " + total + " rimasti") + '">';
  for (let i = 0; i < total; i++) {
    const filled = i < remaining;
    h += diamond(filled, label + ": imposta a " + (filled ? i : i + 1) + " rimasti", act, String(filled ? i : i + 1), 13, false);
  }
  return h + '<span class="count">' + remaining + "/" + total + "</span></span>";
}
function profDot(filled, label, act, arg) {
  return '<button type="button" class="prof-dot" aria-pressed="' + filled + '" aria-label="' + esc(label) +
    '" data-act="' + act + '" data-arg="' + esc(arg) + '"><span></span></button>';
}
function inlineNumber(label, value, min, max, commit, cls) {
  return '<input class="inline ' + (cls || "") + '" aria-label="' + esc(label) + '" title="' + esc(label) +
    ' — tocca per modificare" type="number" inputmode="numeric" min="' + min + '" max="' + max +
    '" value="' + value + '" data-commit="' + esc(commit) + '">';
}
function inlineText(label, value, maxLength, commit, cls, left) {
  return '<input class="inline' + (left ? " left" : "") + " " + (cls || "") + '" aria-label="' + esc(label) +
    '" title="' + esc(label) + ' — tocca per modificare" type="text" maxlength="' + maxLength +
    '" value="' + esc(value) + '" data-commit="' + esc(commit) + '">';
}
function noticeHtml() {
  if (!ui.notice) return "";
  return '<div role="status" class="panel notice"><span>' + esc(ui.notice) +
    '</span><button type="button" class="icon-btn" aria-label="Chiudi avviso" data-act="clear-notice">' +
    icon("x", 16) + "</button></div>";
}
function rollToastHtml() {
  if (!ui.roll) return "";
  const r = ui.roll;
  if (r.formula) {
    return '<div role="status" class="roll-toast">' + icon("dices", 20) + "<p><strong>" + esc(r.label) +
      '</strong> <span class="dim2">' + esc(r.formula) + " — dadi " + (r.diceValues || []).join(" + ") +
      (r.breakdown ? " · " + esc(r.breakdown) : "") + ' =</span> <span class="total">' + r.total + "</span>" +
      '</p><button type="button" aria-label="Chiudi risultato del tiro" data-act="clear-roll">' + icon("x", 16) + "</button></div>";
  }
  const diceText = r.dice
    ? '2d20 (' + r.dice.join(", ") + ") con " + r.mode + ", tieni " + r.die
    : "d20 " + r.die;
  return '<div role="status" class="roll-toast">' + icon("dices", 20) + "<p><strong>" + esc(r.label) +
    '</strong> <span class="dim2">' + diceText + '</span> <span class="' + (r.die === 20 ? "crit" : r.die === 1 ? "fumble" : "") +
    '"></span> <span class="dim2">' + signed(r.bonus) + (r.breakdown ? " (" + esc(r.breakdown) + ")" : "") + ' =</span> <span class="total">' + r.total + "</span>" +
    (r.die === 20 ? '<span class="crit"> Critico!</span>' : "") +
    (r.die === 1 ? '<span class="fumble"> 1 naturale</span>' : "") +
    '</p><button type="button" aria-label="Chiudi risultato del tiro" data-act="clear-roll">' + icon("x", 16) + "</button></div>";
}
function darkBtn(act, arg, label, inner, plain) {
  return '<button type="button" class="dark-btn' + (plain ? " plain" : "") + '" aria-label="' + esc(label) +
    '" title="' + esc(label) + '" data-act="' + act + '" data-arg="' + esc(arg || "") + '">' + inner + "</button>";
}
function avatarButton(extraClass) {
  const c = C();
  return '<button type="button" class="avatar-btn' + (extraClass || "") +
    '" aria-label="Apri la scheda di Hiril" title="Apri la scheda di Hiril" data-act="go" data-arg="scheda">' +
    '<img class="avatar" src="' + esc(window.HIRIL_ASSETS.avatar) + '" alt="Icona di ' + esc(c.title.full) +
    ': volto elfico con Marchio della Luna d\'Argento"></button>';
}
function ornament() {
  return '<div class="ornament" aria-hidden="true"><span class="line"></span><span class="diamond-mark">◆</span><span class="line"></span></div>';
}
function chapterHeading(title, intro, oneLine) {
  return '<div class="chapter-head"><h1>' + esc(title) + "</h1>" +
    (intro ? '<p class="' + (oneLine ? "intro-oneline" : "") + '">' + esc(intro) + "</p>" : "") + ornament() + "</div>";
}
/* Barra nera identica in tutte le pagine: Diario, Scheda, Manuale, Dadi,
   Extra e Indice sempre ultimo sulla destra. La Modalità sessione NON è qui:
   si raggiunge solo dall'Indice. In Scheda, accanto al nome, la matita
   «Gestisci»; i riposi stanno nella tab Riposi del pannello a schede. */
const NAV_ITEMS = [
  { id: "bestiario", label: "Bestiario", aria: "Bestiario: animali per la Forma Selvatica", icon: "paw" },
  { id: "scheda", label: "Scheda", aria: "Scheda del personaggio", icon: "shield" },
  { id: "manuale", label: "Manuale", aria: "Manuale consultabile", icon: "book" },
  { id: "dadi", label: "Dadi", aria: "Dadi", icon: "dices" },
  { id: "extra", label: "Extra", aria: "Extra: progressione e backup", icon: "trend" },
  { id: "indice", label: "Indice", aria: "Indice del diario", icon: "list" },
];
function topBar() {
  const c = C();
  const currentTitle = PAGE_TITLES[ui.page] || "Diario di Hiril";
  const manageIcon = ui.page === "scheda"
    ? '<button type="button" class="manage-icon-btn' + (ui.editingManage ? " active" : "") +
      '" aria-expanded="' + ui.editingManage + '" aria-label="' +
      (ui.editingManage ? "Chiudi il modulo Gestisci scheda" : "Gestisci scheda: modifica i dati del personaggio") +
      '" title="Gestisci scheda" data-act="toggle-manage">' + icon("pencil", 16) + "</button>"
    : "";
  return '<header class="topbar"><div class="topbar-inner">' +
    '<div class="avatar-title-wrap' + (manageIcon ? " has-manage" : "") + '">' +
    '<button type="button" class="avatar-title-btn" aria-label="Apri la scheda di Hiril" title="Apri la scheda di Hiril" data-act="go" data-arg="scheda">' +
    '<img class="avatar" src="' + esc(window.HIRIL_ASSETS.avatar) + '" alt="Icona di ' + esc(c.title.full) + '">' +
    '<span class="title-wrap"><span class="title-line"><span class="char-title">' + esc(c.title.full) + "</span></span>" +
    '<span class="subtitle"><span class="wide">' + esc(c.name) + " · " +
    esc(c.className) + " " + esc(c.species) + " · Livello " + c.level +
    (c.subclass ? " · " + esc(c.subclass) : "") + "</span>" +
    '<span class="narrow">' + esc(currentTitle) +
    (c.subclass ? " · " + esc(c.subclass) : "") + "</span>" +
    "</span></span></button>" +
    manageIcon + "</div>" +
    '<nav class="topnav pages" aria-label="Pagine del diario">' +
    NAV_ITEMS.map((item) => {
      const active = ui.page === item.id;
      return '<button type="button" class="dark-btn' + (active ? " active" : "") + '"' +
        (active ? ' aria-current="page"' : "") +
        ' aria-label="' + esc(item.aria) + '" title="' + esc(item.aria) +
        '" data-act="go" data-arg="' + item.id + '">' +
        icon(item.icon, 15) + "<span>" + item.label + "</span></button>";
    }).join("") +
    "</nav></div></header>";
}
function schedaTopbar() { return topBar(); }
function pageTopbar() { return topBar(); }
function pageFooter() {
  const idx = PAGES.findIndex((p) => p.id === ui.page);
  const prev = idx > 0 ? PAGES[idx - 1] : null;
  const next = idx >= 0 && idx < PAGES.length - 1 ? PAGES[idx + 1] : null;
  let h = '<footer class="page-footer">';
  h += prev
    ? '<button type="button" class="dark-btn plain" data-act="go" data-arg="' + prev.id + '">' + icon("chevL", 15) + "<span>" + esc(prev.title) + "</span></button>"
    : '<button type="button" class="dark-btn plain" disabled>' + icon("chevL", 15) + "<span>Inizio</span></button>";
  if (ui.page !== "indice" && ui.page !== "copertina") {
    h += '<button type="button" class="dark-btn plain" data-act="go" data-arg="indice">Torna all\'indice</button>';
  }
  h += next
    ? '<button type="button" class="dark-btn plain" data-act="go" data-arg="' + next.id + '"><span>' + esc(next.title) + "</span>" + icon("chevR", 15) + "</button>"
    : '<button type="button" class="dark-btn plain" disabled><span>Fine</span>' + icon("chevR", 15) + "</button>";
  return h + "</footer>";
}
function backupPanel() {
  return '<details class="backup-box"><summary class="section-title" style="cursor:pointer">Web app e backup ▾</summary>' +
    '<p role="status">' + esc(ui.saveStatus) + " Le modifiche si salvano da sole in questo browser; " +
    "esporta un backup JSON per spostarle tra telefono e computer o conservarne una copia.</p>" +
    '<div class="backup-actions">' +
    (deferredInstall ? '<button type="button" class="btn btn-red" data-act="install">Installa app</button>' : "") +
    '<button type="button" class="btn btn-red" data-act="export-pdf">Export PDF scheda</button>' +
    '<button type="button" class="btn" data-act="export">Esporta backup JSON</button>' +
    '<button type="button" class="btn" data-act="aggiorna-app">Aggiorna app (svuota cache, dati intatti)</button>' +
    '<label class="btn file-btn">Importa backup JSON<input type="file" id="import-file" accept="application/json,.json" hidden data-import></label>' +
    (ui.resetConfirm
      ? '<span class="confirm-inline"><span class="q">Ripristinare i dati iniziali? Le modifiche in questo browser andranno perse.</span>' +
        '<button type="button" class="btn btn-red" data-act="reset-confirm">Sì, ripristina</button>' +
        '<button type="button" class="btn" data-act="reset-cancel">Annulla</button></span>'
      : '<button type="button" class="btn" data-act="reset">Ripristina dati iniziali</button>') +
    "</div>" +
    "<p><strong>Aggiungi alla schermata Home:</strong> su Android/Chrome tocca «Installa app» " +
    "(o menu ⋮ → Installa app). Su iPhone/Safari: Condividi → «Aggiungi alla schermata Home». " +
    "Dopo la prima apertura funziona anche offline in sessione; il manuale SRD collegato richiede rete.</p>" +
    "</details>" + githubBackupPanel();
}

/* Backup GitHub automatico, come nel Diario di Irath: con un token
   fine-grained (solo questo repository, Contents read/write) salvato solo
   in localStorage del dispositivo, ogni modifica si salva da sola anche
   in dati/backup.json nel repository pubblico. Mai token nel codice. */
const GH_REPO = "giorgiamusardo02/Diario-di-Hiril";
const GH_PATH = "dati/backup.json";
const GH_TOKEN_KEY = "diario-hiril-github-token";
const GH_PENDING_KEY = "diario-hiril-github-pending";
let ghTimer = null;
let ghSaving = false;
let ghSuppressOnce = false;
function ghToken() {
  try { return localStorage.getItem(GH_TOKEN_KEY) || ""; } catch (e) { return ""; }
}
function ghSetStatus(text) {
  ui.ghStatus = text;
  const el = document.getElementById("gh-status");
  if (el) el.textContent = text;
}
function ghBackupPayload() {
  const payload = JSON.parse(JSON.stringify(state));
  payload._backupSavedAt = new Date().toISOString();
  return payload;
}
function ghBase64Utf8(text) {
  return btoa(unescape(encodeURIComponent(text)));
}
async function ghFetchSha(token) {
  const res = await fetch("https://api.github.com/repos/" + GH_REPO + "/contents/" + GH_PATH + "?ref=main", {
    headers: { "Accept": "application/vnd.github+json", "Authorization": "Bearer " + token },
    cache: "no-store",
  });
  if (res.status === 404) return "";
  if (!res.ok) throw new Error("GitHub " + res.status);
  const data = await res.json();
  return data.sha || "";
}
async function saveGithubBackup(manual) {
  const token = ghToken();
  if (!token) {
    if (manual) { ghSetStatus("Backup GitHub: incolla prima il token qui sotto."); render(); }
    return false;
  }
  if (ghSaving) return false;
  if (!navigator.onLine) {
    try { localStorage.setItem(GH_PENDING_KEY, "1"); } catch (e) { /* niente */ }
    ghSetStatus("Backup GitHub: in sospeso (offline), riprovo alla riconnessione.");
    return false;
  }
  ghSaving = true;
  ghSetStatus("Backup GitHub: salvataggio in corso…");
  try {
    const payload = ghBackupPayload();
    const body = {
      message: "Backup Diario di Hiril " + new Date().toLocaleString("it-IT"),
      content: ghBase64Utf8(JSON.stringify(payload, null, 2)),
      branch: "main",
    };
    for (let attempt = 0; attempt < 2; attempt++) {
      const sha = await ghFetchSha(token);
      if (sha) body.sha = sha; else delete body.sha;
      const res = await fetch("https://api.github.com/repos/" + GH_REPO + "/contents/" + GH_PATH, {
        method: "PUT",
        headers: {
          "Accept": "application/vnd.github+json",
          "Authorization": "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        try { localStorage.removeItem(GH_PENDING_KEY); } catch (e) { /* niente */ }
        ghSetStatus("Backup GitHub: salvato alle " +
          new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }) + ".");
        if (manual) { ui.notice = "Dati salvati su GitHub in dati/backup.json."; render(); }
        return true;
      }
      if ((res.status === 409 || res.status === 422) && attempt === 0) continue;
      throw new Error("GitHub " + res.status);
    }
    throw new Error("conflitto");
  } catch (e) {
    try { localStorage.setItem(GH_PENDING_KEY, "1"); } catch (err) { /* niente */ }
    ghSetStatus("Backup GitHub: errore (" + (e && e.message ? e.message : "rete") +
      "). Controlla token e connessione; riprovo alla prossima modifica.");
    if (manual) render();
    return false;
  } finally {
    ghSaving = false;
  }
}
function scheduleGithubBackup() {
  if (ghSuppressOnce) { ghSuppressOnce = false; return; }
  if (!ghToken()) return;
  try { localStorage.setItem(GH_PENDING_KEY, "1"); } catch (e) { /* niente */ }
  ghSetStatus("Backup GitHub: in sospeso…");
  if (ghTimer) window.clearTimeout(ghTimer);
  ghTimer = window.setTimeout(() => { saveGithubBackup(false); }, 5000);
}
window.addEventListener("online", () => {
  try {
    if (localStorage.getItem(GH_PENDING_KEY)) scheduleGithubBackup();
  } catch (e) { /* niente */ }
});
async function fetchGithubBackup() {
  const res = await fetch("https://raw.githubusercontent.com/" + GH_REPO + "/main/" + GH_PATH + "?cb=" + Date.now(), { cache: "no-store" });
  if (!res.ok) throw new Error("GitHub " + res.status);
  const data = await res.json();
  if (!data || typeof data !== "object" || !data.character) throw new Error("formato");
  return data;
}
async function checkGithubSync() {
  try {
    const remote = await fetchGithubBackup();
    const remoteAt = remote._backupSavedAt || "";
    if (!remoteAt) return;
    let localAt = "";
    try { localAt = localStorage.getItem(MODIFIED_KEY) || ""; } catch (e) { /* niente */ }
    if (remoteAt > localAt) {
      ui.ghRestoreInfo = remoteAt;
      ui.notice = "Su GitHub c'è un backup più recente (" +
        new Date(remoteAt).toLocaleString("it-IT") +
        "). Per ripristinarlo vai in Extra → Contenuti extra e backup → Ripristina da GitHub.";
      render();
    }
  } catch (e) { /* offline o backup non ancora presente: niente avvisi */ }
}
async function restoreGithubBackup() {
  try {
    ghSetStatus("Backup GitHub: ripristino in corso…");
    const remote = await fetchGithubBackup();
    state = normalizeState(remote);
    ui.sketchStrokes = null;
    ui.ghRestoreInfo = "";
    ui.ghRestoreConfirm = false;
    ghSuppressOnce = true;
    persist(remote._backupSavedAt || "");
    ui.notice = "Backup GitHub ripristinato: scheda e diario aggiornati.";
    ghSetStatus("Backup GitHub: ripristinato" +
      (remote._backupSavedAt ? " (salvato il " + new Date(remote._backupSavedAt).toLocaleString("it-IT") + ")" : "") + ".");
  } catch (e) {
    ui.notice = "Ripristino da GitHub non riuscito: niente è stato cambiato.";
    ghSetStatus("Backup GitHub: errore nel ripristino.");
  }
  render();
}
function githubBackupPanel() {
  const hasToken = !!ghToken();
  const status = ui.ghStatus || (hasToken
    ? "Backup GitHub: attivo su questo dispositivo."
    : "Backup GitHub: non attivo su questo dispositivo.");
  let h = '<details class="backup-box" open><summary class="section-title" style="cursor:pointer">Backup GitHub ▾</summary>' +
    '<p id="gh-status" role="status">' + esc(status) + "</p>" +
    "<p>Come nel Diario di Irath: incolla una volta il tuo token GitHub e da quel momento ogni modifica " +
    "si salva da sola anche nel repository pubblico, in <code>dati/backup.json</code>, da dove puoi " +
    "ripristinarla su un altro dispositivo. All'apertura, se il backup su GitHub è più recente dei dati " +
    "su questo dispositivo, il diario te lo segnala.</p>" +
    "<p><strong>Per creare il token:</strong> su GitHub vai in Settings → Developer settings → " +
    "Personal access tokens → Fine-grained tokens → Generate new token; in <em>Repository access</em> " +
    "scegli <em>Only select repositories</em> e seleziona solo questo repository; in " +
    "<em>Repository permissions</em> imposta <em>Contents: Read and write</em>. " +
    "Il token resta solo in questo browser: non scriverlo mai nel codice, nel repository o in chat.</p>";
  if (ui.ghRestoreInfo) {
    h += '<p role="status"><strong>Backup GitHub più recente disponibile</strong> (' +
      esc(new Date(ui.ghRestoreInfo).toLocaleString("it-IT")) + ").</p>";
  }
  h += '<div class="backup-actions">' +
    '<label>Token GitHub <input type="password" id="gh-token" autocomplete="off" ' +
    'placeholder="' + (hasToken ? "Token già salvato su questo dispositivo" : "github_pat_…") + '"></label>' +
    '<button type="button" class="btn btn-red" data-act="gh-token-save">Salva token su questo dispositivo</button>' +
    '<button type="button" class="btn" data-act="gh-save-now">Salva ora su GitHub</button>' +
    (ui.ghRestoreConfirm
      ? '<span class="confirm-inline"><span class="q">Ripristinare il backup da GitHub? I dati su questo dispositivo saranno sostituiti.</span>' +
        '<button type="button" class="btn btn-red" data-act="gh-restore-confirm">Sì, ripristina</button>' +
        '<button type="button" class="btn" data-act="gh-restore-cancel">Annulla</button></span>'
      : '<button type="button" class="btn" data-act="gh-restore">Ripristina da GitHub</button>') +
    (hasToken ? '<button type="button" class="btn" data-act="gh-token-remove">Rimuovi token</button>' : "") +
    "</div></details>";
  return h;
}
/* ---------- Scheda: livello/PE e novità di livello ---------- */
function xpPanel() {
  const c = C();
  const level = c.level, xp = c.experiencePoints;
  const current = xpForLevel(level);
  const next = level >= 20 ? null : xpForLevel(level + 1);
  const ready = next !== null && xp >= next;
  const progress = next === null ? 100 : Math.min(100, Math.max(0, (xp - current) / (next - current) * 100));
  const missing = next === null ? 0 : Math.max(0, next - xp);
  let preview = "";
  if (level < 20) {
    const changes = levelChanges(level, level + 1);
    const parts = [];
    const headline = changes.features.find((f) =>
      !f.text.startsWith("Slot di") && !f.text.startsWith("Incantesimi di giuramento"));
    if (headline) parts.push(headline.text.split(":")[0]);
    if (changes.proficiency.to !== changes.proficiency.from) parts.push("competenza " + signed(changes.proficiency.to));
    if (changes.newSpellLevels.length) parts.push("incantesimi di " + changes.newSpellLevels.join("° e ") + "° livello");
    if (changes.prepared.to !== changes.prepared.from) parts.push(changes.prepared.to + " preparati");
    parts.push("Riserva Lunare " + changes.layOnHands.to);
    if (changes.channel.to !== changes.channel.from) parts.push("Forma Selvatica " + changes.channel.to + " usi");
    preview = parts.join(" · ");
  }
  const dismissed = c.levelNews && c.levelNews.dismissed && c.levelNews.toLevel === level ? c.levelNews : null;
  let h = '<section class="panel xp-panel" aria-label="Livello e punti esperienza"><div class="xp-flex">' +
    '<div class="xp-level"><div class="lvl"><p class="label">Livello</p>' +
    inlineNumber("Livello del personaggio", level, 1, 20, "level") + "</div>" +
    '<div><p class="label">Punti esperienza</p><p style="margin:0;display:flex;flex-wrap:wrap;align-items:baseline;column-gap:6px">' +
    (ui.xpEditing
      ? '<input class="xp-input" aria-label="Punti esperienza attuali" type="number" inputmode="numeric" min="0" max="9999999" value="' + xp + '" data-commit="xp" data-autofocus>'
      : '<button type="button" class="xp-value" aria-label="Punti esperienza attuali: ' + fmt(xp) +
        '. Tocca per modificarli" title="Tocca per modificare i punti esperienza" data-act="xp-edit">' + fmt(xp) + "</button>") +
    '<span class="small muted nowrap">' + (next === null ? "PE · livello massimo"
      : "PE / " + fmt(next) + " per il livello " + (level + 1)) + "</span></p></div></div>" +
    '<div class="xp-progress"><div class="progress" role="progressbar" aria-label="' +
    esc(next === null ? "Punti esperienza: livello massimo raggiunto"
      : "Avanzamento verso il livello " + (level + 1) + ": " + fmt(xp) + " PE su " + fmt(next)) +
    '" aria-valuemin="' + current + '" aria-valuemax="' + (next === null ? xp : next) +
    '" aria-valuenow="' + Math.min(xp, next === null ? xp : next) + '"><div style="width:' + progress + '%"></div></div>' +
    '<p class="xp-note" role="status">' + (next === null ? "Hai raggiunto il livello 20, il massimo."
      : ready ? "Pronto per il livello " + (level + 1) + "!"
      : "Mancano " + fmt(missing) + " PE al livello " + (level + 1) + " · soglia del livello " + level + ": " + fmt(current) + " PE") +
    "</p></div>" +
    '<form class="xp-gain" data-form="xp-gain"><div><label class="label" for="xp-gain">+ PE di sessione</label>' +
    '<input id="xp-gain" aria-label="Punti esperienza da aggiungere" type="number" inputmode="numeric" ' +
    'placeholder="Es. 450" value="' + esc(ui.xpGain) + '" data-draft="xpGain"></div>' +
    '<button type="submit" class="btn btn-outline-red">Aggiungi PE</button></form></div>';
  if (ready) {
    h += '<div class="xp-ready" role="status"><p>' + icon("trend", 18) + " Pronto per il livello " + (level + 1) +
      ": hai " + fmt(xp) + " PE, la soglia è " + fmt(next) + ".</p>" +
      '<button type="button" class="btn btn-red btn-big" data-act="level-up">Sali di livello</button></div>';
  }
  if (level < 20 || dismissed) {
    h += '<div class="xp-next">';
    if (level < 20) {
      h += '<p><span class="cond bold" style="letter-spacing:.04em;color:var(--red-dark);text-transform:uppercase">' +
        "Al prossimo livello (" + (level + 1) + "):</span> " + esc(preview) + "</p>";
    }
    if (dismissed) {
      h += '<button type="button" class="btn btn-outline-red" data-act="level-news-reopen">Novità del livello ' +
        dismissed.toLevel + "</button>";
    }
    h += "</div>";
  }
  return h + "</section>";
}
function levelNewsPanel() {
  const c = C();
  const news = c.levelNews;
  if (!news || news.dismissed || news.toLevel !== c.level) return "";
  const changes = levelChanges(news.fromLevel, news.toLevel);
  const gained = news.toLevel - news.fromLevel;
  const conMod = abilityMod(c.abilities.con);
  const averageGain = Math.max(gained, (6 + conMod) * gained);
  const chosenGain = ui.levelNewsRolled === null ? averageGain : ui.levelNewsRolled;
  const featureLines = changes.features.filter((f) =>
    !f.text.startsWith("Slot di") && !f.text.startsWith("Incantesimi di giuramento"));
  const slotLines = changes.slots.filter((s) => s.to !== s.from);
  const diff = (label, from, to) =>
    '<div class="diff-box"><p class="label">' + esc(label) + '</p><p class="vals" style="margin:0">' +
    '<span style="color:#9a9a9a">' + esc(from) + '</span><span aria-hidden="true" style="margin:0 4px;color:var(--red)">→</span>' +
    "<strong>" + esc(to) + "</strong></p></div>";
  let h = '<section class="panel level-news" aria-label="Novità del livello ' + news.toLevel + '">' +
    '<div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1;min-width:0">' +
    "<h2>" + icon("trend", 20) + " Novità del livello " + news.toLevel + "</h2>" +
    '<p class="small" style="margin:2px 0 0;color:#555">' + esc(c.name) + " passa dal livello " + news.fromLevel +
    " al livello " + news.toLevel + ": ecco cosa cambia. La sezione resta qui finché non la chiudi.</p></div>" +
    '<button type="button" class="icon-btn" style="border:1px solid #ccc;width:36px;height:36px" aria-label="Chiudi le novità del livello ' +
    news.toLevel + '" data-act="level-news-close">' + icon("x", 17) + "</button></div>";
  if (featureLines.length) {
    h += '<div style="margin-top:12px"><h3 class="label" style="font-size:11.5px">Nuovi privilegi</h3>' +
      '<ul style="list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:6px">' +
      featureLines.map((f) => '<li style="display:flex;gap:8px;font-size:14.5px;line-height:1.4">' +
        '<span aria-hidden="true" style="color:var(--red)">◆</span><span>' +
        (gained > 1 ? '<span class="cond bold" style="margin-right:6px;font-size:11px;letter-spacing:.04em;color:var(--red-dark);text-transform:uppercase">Liv. ' + f.level + "</span>" : "") +
        esc(f.text) + "</span></li>").join("") + "</ul></div>";
  }
  h += '<div class="diff-grid">';
  if (changes.proficiency.to !== changes.proficiency.from)
    h += diff("Bonus di competenza", signed(changes.proficiency.from), signed(changes.proficiency.to));
  h += diff("Incantesimi preparabili", String(changes.prepared.from), String(changes.prepared.to));
  slotLines.forEach((s) => { h += diff("Slot di " + s.spellLevel + "° livello", String(s.from), String(s.to)); });
  if (changes.channel.to !== changes.channel.from)
    h += diff("Forma Selvatica", changes.channel.from + " usi", changes.channel.to + " usi");
  h += diff("Riserva Lunare", changes.layOnHands.from + " punti", changes.layOnHands.to + " punti");
  h += diff("Dadi Vita", news.fromLevel + "d10", news.toLevel + "d10");
  h += "</div>";
  if (changes.newSpellLevels.length || changes.newAlwaysPrepared.length) {
    h += '<div style="margin-top:12px;font-size:14.5px">';
    changes.newSpellLevels.forEach((sl) => {
      h += '<p style="margin:4px 0"><strong class="darkred">Nuovo livello di incantesimi:</strong> ora puoi preparare e lanciare incantesimi di ' + sl + "° livello.</p>";
    });
    if (changes.newAlwaysPrepared.length) {
      h += '<p style="margin:4px 0"><strong class="darkred">Sempre preparati da ora:</strong> ' +
        changes.newAlwaysPrepared.map((s) => esc(s.name) + " (" + s.level + "°, " + esc(s.source) + ")").join(" · ") + ".</p>";
    }
    h += "</div>";
  }
  if (changes.choices.length) {
    h += '<div class="choices-box"><h3 class="label" style="font-size:11.5px;color:var(--red-dark)">Scelte da fare</h3>' +
      '<ul style="margin:4px 0 0;padding-left:20px;font-size:14.5px;line-height:1.45">' +
      changes.choices.map((choice) => "<li>" + esc(choice) + "</li>").join("") + "</ul></div>";
  }
  h += '<div style="margin-top:12px;display:flex;flex-wrap:wrap;align-items:center;column-gap:16px;row-gap:8px;border-top:1px solid #f0d9d5;padding-top:12px">' +
    '<div style="flex:1;min-width:224px"><h3 class="label" style="font-size:11.5px">Punti Ferita del nuovo livello</h3>' +
    '<p style="margin:2px 0 0;font-size:14.5px;line-height:1.45">' +
    (news.hpApplied
      ? "Aumento già applicato ai Punti Ferita massimi (ora " + R().hpMax + ")."
      : "Media consigliata: <strong>+" + averageGain + " PF</strong> (6 " + signed(conMod) + " di Costituzione" +
        (gained > 1 ? ", per " + gained + " livelli" : "") + "), oppure tira " +
        (gained > 1 ? gained + "d10" : "1d10") + " " + signed(conMod * gained) + "." +
        (ui.levelNewsRolled !== null
          ? " Tiro: " + ui.levelNewsDice.join(" + ") + " " + signed(conMod * gained) + " = <strong>+" + ui.levelNewsRolled + " PF</strong>."
          : "")) +
    "</p></div>";
  if (!news.hpApplied) {
    h += '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
      '<button type="button" class="btn btn-outline-red btn-big" data-act="level-news-roll">' + icon("dices", 15) + " Tira i PF</button>" +
      '<button type="button" class="btn btn-red btn-big" data-act="level-news-apply-hp" data-arg="' + chosenGain + '">Applica +' + chosenGain + " PF</button></div>";
  }
  h += "</div>";
  h += '<div class="tab-links">' +
    '<button type="button" class="btn" data-act="tab" data-arg="caratteristiche">Caratteristiche e tratti</button>' +
    '<button type="button" class="btn" data-act="tab" data-arg="incantesimi">Incantesimi</button>' +
    '<button type="button" class="btn btn-outline-red" data-act="level-news-close">Ho capito, chiudi</button></div>';
  return h + "</section>";
}

/* ---------- Scheda: prima riga e tre colonne ---------- */
function hitPointsPanel() {
  const c = C(), r = R();
  const deathCol = (kind, label, cls) => {
    const count = c.deathSaves[kind];
    let pipsHtml = "";
    for (let i = 0; i < 3; i++) {
      const filled = i < count;
      pipsHtml += diamond(filled,
        label + " contro morte: " + count + " su 3, imposta a " + (filled && i === count - 1 ? i : i + 1),
        "death-save", kind + ":" + i, 16, false);
    }
    return '<div class="death-col" title="Tiri contro morte: ' + label.toLowerCase() + " " + count + ' su 3">' +
      '<span class="lab ' + cls + '">' + label + " <span>" + count + "/3</span></span>" +
      '<span class="pips">' + pipsHtml + "</span></div>";
  };
  return '<section class="panel hp-panel" aria-label="Punti Ferita"><div class="hp-main">' +
    '<div class="hp-controls">' +
    '<div class="row"><input aria-label="Quantità di guarigione" type="number" inputmode="numeric" min="0" value="' +
    esc(ui.healText) + '" data-draft="healText" data-enter="heal">' +
    '<button type="button" class="heal" data-act="heal">Guarigione</button></div>' +
    '<div class="row"><input aria-label="Quantità di danni" type="number" inputmode="numeric" min="0" value="' +
    esc(ui.damageText) + '" data-draft="damageText" data-enter="damage">' +
    '<button type="button" class="dmg" data-act="damage">Danni</button></div></div>' +
    '<div class="hp-numbers"><div class="hp-grid">' +
    '<div><p class="label"><span class="att-full">Attuali</span><span class="att-short">Att.</span></p>' + inlineNumber("Punti Ferita attuali", r.hpCurrent, 0, 999, "hp-current") + "</div>" +
    '<span class="slash" aria-hidden="true">/</span>' +
    '<div><p class="label">Max</p>' + inlineNumber("Punti Ferita massimi", r.hpMax, 1, 999, "hp-max") + "</div>" +
    '<div class="temp"><p class="label">Temp.</p>' + inlineNumber("Punti Ferita temporanei", r.hpTemp, 0, 999, "hp-temp") + "</div></div>" +
    '<p class="hp-caption">Punti Ferita <span class="dice">Dadi Vita ' +
    inlineText("Dadi Vita", c.hitDice, 60, "hit-dice") + "</span></p></div></div>" +
    '<div class="death-grid" aria-label="Tiri contro morte">' +
    deathCol("successes", "Successi", "green") + deathCol("failures", "Fallimenti", "red") +
    "</div></section>";
}
function abilitiesRow() {
  const c = C();
  let h = '<section class="abilities" aria-label="Caratteristiche e Punti Ferita">';
  ABILITIES.forEach((a) => {
    const score = c.abilities[a.key];
    const mod = abilityMod(score) + abilityExtra(a.key);
    h += '<div class="ability"><p class="label">' + a.name + "</p>" +
      '<button type="button" class="mod" aria-label="Tira una prova di ' + a.name + ": 1d20 " + signed(mod) +
      '" title="Prova di ' + a.name + ": tira 1d20 " + signed(mod) + '" data-act="roll" data-arg="' +
      esc("Prova di " + a.name) + '" data-bonus="' + mod + '">' + signed(mod) + "</button>" +
      '<span class="score">' + inlineNumber("Punteggio di " + a.name, score, 1, 40, "ability:" + a.key) + "</span></div>";
  });
  h += '<div class="ability flat"><p class="label">Competenza' + sectionHelp("Caratteristiche", [["Caratteristiche","Forza, Destrezza, Costituzione, Intelligenza, Saggezza, Carisma: il modificatore si aggiunge a prove, attacchi e tiri salvezza collegati."],["Competenza","bonus +3 al livello 5, aggiunto dove sei competente."],["Velocità","metri che puoi percorrere in un turno."]]) + '</p>' +
    '<span class="big"><span aria-hidden="true" style="font-size:22px">+</span>' +
    inlineNumber("Bonus di competenza", c.proficiencyBonus, 0, 20, "proficiency") + "</span>" +
    '<p class="label" style="font-size:10px">Bonus</p></div>';
  h += '<div class="ability flat"><p class="label" style="font-size:10px">Camminare</p>' +
    '<span class="speed">' + inlineText("Velocità", c.speed, 60, "speed") + "</span>" +
    '<p class="label" style="font-size:10px">Velocità</p></div>';
  h += '<div class="ability flat">' +
    '<button type="button" class="star' + (c.inspiration ? " on" : "") + '" aria-pressed="' + c.inspiration +
    '" aria-label="' + (c.inspiration ? "Ispirazione eroica presente: tocca per spenderla" : "Ispirazione eroica assente: tocca per segnarla") +
    '" data-act="inspiration">' + icon("star", 26) + "</button>" +
    '<p class="label" style="font-size:9.5px;line-height:1.3">Ispirazione<br>eroica</p></div>';
  h += hitPointsPanel();
  return h + "</section>";
}
function auraBonus() { return 0; }
/* Valori calcolati e correzioni a mano con la matita (skillOverrides /
   saveOverrides): la correzione vince sul calcolato in scheda e tiri
   rapidi, finché Andrea non la ripristina. Il bonus extra dei tiri
   salvezza (saveExtraBonus, es. anello +2) è separato e trasparente:
   non è incluso finché Andrea non lo scrive o lo attiva. */
function abilityExtra(key) { return (C().abilityExtraBonus || {})[key] || 0; }
function saveBreakdown(key) {
  const c = C();
  const base = abilityMod(c.abilities[key]);
  const proficiency = c.saveProficiencies.includes(key) ? c.proficiencyBonus : 0;
  const aura = auraBonus();
  const extra = (c.saveExtraBonus || {})[key] || 0;
  const sharedExtra = abilityExtra(key);
  return { base, proficiency, aura, extra, sharedExtra,
    total: base + proficiency + aura + extra + sharedExtra };
}
function computedSaveBonus(key) { return saveBreakdown(key).total; }
function skillRollMode(name) {
  const mode = (C().skillRollModes || {})[name];
  return mode === "vantaggio" || mode === "svantaggio" ? mode : null;
}
function setSaveExtra(key, value) {
  const next = Object.assign({}, C().saveExtraBonus || {});
  if (!value) delete next[key]; else next[key] = value;
  savePatch({ saveExtraBonus: next });
}
/* Extra di caratteristica condiviso: stesso valore per tiro salvezza e
   abilita, modificabile da entrambe le matite. */
function setAbilityExtra(key, value) {
  const next = Object.assign({}, C().abilityExtraBonus || {});
  if (!value) delete next[key]; else next[key] = value;
  const patch = { abilityExtraBonus: next };
  patch.passivePerception = passivePerceptionFor(Object.assign({}, C(), patch));
  savePatch(patch);
}
function abilityExtraEditor() {
  return '<div class="save-breakdown" aria-label="Extra di caratteristica condiviso">' +
    '<p class="side-note" style="text-align:center;font-weight:700">Extra di caratteristica (tiro salvezza + abilità)</p>' +
    ABILITIES.map((a) =>
      '<div class="save-break-row"><span class="sb-name">' + a.short + "</span>" +
      '<span class="sb-parts">extra condiviso</span>' +
      inlineNumber("Extra di " + a.name + " condiviso tra tiro salvezza e abilità di " + a.name + " (0 = nessuno)",
        abilityExtra(a.key), -20, 40, "ability-extra:" + a.key, "override-input sb-extra") +
      "</div>").join("") +
    '<p class="side-note" style="margin-top:6px;text-align:center">Es. +1 a Carisma vale per il tiro ' +
    'salvezza Carisma e per Inganno, Intimidire, Intrattenere e Persuasione. ' +
    "L'extra dell'anello resta solo sui tiri salvezza.</p></div>";
}
function saveBonus(key) {
  const override = (C().saveOverrides || {})[key];
  return typeof override === "number" ? override : computedSaveBonus(key);
}
/* Sincronizzazione pallino caratteristica -> abilita collegate (tutte le
   caratteristiche): pallino nero nei tiri salvezza => abilita di quella
   caratteristica competenti (es. Carisma => Inganno, Intimidire,
   Intrattenere, Persuasione); spegnendolo si rimuove. Le abilita segnate
   singolarmente restano, e una singola abilita si spegne come eccezione
   (skillProficiencyExceptions) senza rompere la sincronizzazione. */
function skillProficientFor(c, skill) {
  if ((c.skillProficiencyExceptions || []).includes(skill.name)) return false;
  return c.skillProficiencies.includes(skill.name) ||
    c.saveProficiencies.includes(skill.ability);
}
function skillProficient(skill) { return skillProficientFor(C(), skill); }
function skillProficiencyFromAbility(skill) {
  const c = C();
  return c.saveProficiencies.includes(skill.ability) &&
    !(c.skillProficiencyExceptions || []).includes(skill.name);
}
function toggleSaveProficiencyPatch(key) {
  const c = C();
  const abilitySkillNames = SKILLS.filter((s) => s.ability === key).map((s) => s.name);
  return {
    saveProficiencies: c.saveProficiencies.includes(key)
      ? c.saveProficiencies.filter((k) => k !== key)
      : c.saveProficiencies.concat([key]),
    skillProficiencies: c.skillProficiencies.filter((n) => !abilitySkillNames.includes(n)),
  };
}
/* Bidirezionale: accendere un'abilita con la caratteristica spenta accende
   anche il pallino della caratteristica (tiro salvezza + abilita sorelle);
   spegnere una singola abilita la segna come eccezione e lascia acceso il
   pallino della caratteristica. */
function toggleSkillProficiencyPatch(skill) {
  const c = C();
  const exceptions = (c.skillProficiencyExceptions || []).filter((n) => n !== skill.name);
  const saveOn = c.saveProficiencies.includes(skill.ability);
  if (skillProficient(skill)) {
    if (saveOn) exceptions.push(skill.name);
    return { saveProficiencies: c.saveProficiencies.slice(),
      skillProficiencies: c.skillProficiencies.filter((n) => n !== skill.name),
      skillProficiencyExceptions: exceptions };
  }
  if (saveOn) {
    return { saveProficiencies: c.saveProficiencies.slice(),
      skillProficiencies: c.skillProficiencies.filter((n) => n !== skill.name),
      skillProficiencyExceptions: exceptions };
  }
  const abilitySkillNames = SKILLS.filter((s) => s.ability === skill.ability).map((s) => s.name);
  return { saveProficiencies: c.saveProficiencies.concat([skill.ability]),
    skillProficiencies: c.skillProficiencies.filter((n) => !abilitySkillNames.includes(n)),
    skillProficiencyExceptions: exceptions };
}
function computedSkillBonusFor(c, skill) {
  return abilityMod(c.abilities[skill.ability]) +
    (skillProficientFor(c, skill) ? c.proficiencyBonus : 0) +
    ((c.abilityExtraBonus || {})[skill.ability] || 0);
}
function computedSkillBonus(skill) { return computedSkillBonusFor(C(), skill); }
function passivePerceptionFor(c) {
  if (typeof c.passivePerceptionOverride === "number") return c.passivePerceptionOverride;
  const override = (c.skillOverrides || {})["Percezione"];
  return 10 + (typeof override === "number" ? override
    : computedSkillBonusFor(c, { name: "Percezione", ability: "wis" }));
}
/* Esempi numerici delle formule da manuale, con i valori correnti. */
function chaSaveExample() {
  const b = saveBreakdown("cha");
  return "d20 " + signed(b.base) +
    (b.proficiency ? " + competenza " + signed(b.proficiency) : "") +
    (b.aura ? " + aura " + signed(b.aura) : "") +
    (b.extra ? " + extra " + signed(b.extra) : "") +
    (b.sharedExtra ? " + extra caratteristica " + signed(b.sharedExtra) : "") +
    " = d20 " + signed(b.total);
}
function ingannoExample() {
  const skill = SKILLS.find((x) => x.name === "Inganno") || { name: "Inganno", ability: "cha" };
  return "d20 " + signed(abilityMod(C().abilities.cha)) +
    (skillProficient(skill) ? " + competenza " + signed(C().proficiencyBonus) : "") +
    (abilityExtra("cha") ? " + extra caratteristica " + signed(abilityExtra("cha")) : "") +
    " = d20 " + signed(computedSkillBonus(skill));
}
function skillBonus(skill) {
  const override = (C().skillOverrides || {})[skill.name];
  return typeof override === "number" ? override : computedSkillBonus(skill);
}
function passive(skillName, key) {
  return 10 + skillBonus({ name: skillName, ability: key });
}
function setSkillOverride(skill, value) {
  const next = Object.assign({}, C().skillOverrides || {});
  if (value === computedSkillBonus(skill)) delete next[skill.name];
  else next[skill.name] = value;
  savePatch({ skillOverrides: next });
}
function setSaveOverride(key, value) {
  const next = Object.assign({}, C().saveOverrides || {});
  if (value === computedSaveBonus(key)) delete next[key];
  else next[key] = value;
  savePatch({ saveOverrides: next });
}
function leftColumn() {
  const c = C();
  let h = '<div class="col-left">';
  const saveOverrideCount = Object.keys(c.saveOverrides || {}).length;
  h += '<section class="panel side-panel" aria-label="Tiri salvezza"><div class="saves-grid">';
  ABILITIES.forEach((a) => {
    const prof = c.saveProficiencies.includes(a.key);
    const bonus = saveBonus(a.key);
    const computed = computedSaveBonus(a.key);
    const overridden = typeof (c.saveOverrides || {})[a.key] === "number";
    h += '<div class="save-pill">' +
      profDot(prof, "Competenza in " + a.name + " (tiro salvezza e abilità collegate): " + (prof ? "sì" : "no"), "save-prof", a.key) +
      '<span class="short">' + a.short + "</span>";
    if (ui.editingSaves) {
      h += '<span class="override-edit">' +
        inlineNumber("Valore del tiro salvezza di " + a.name + " (calcolato " + signed(computed) + ")",
          bonus, -20, 40, "save-override:" + a.key, "override-input") +
        (overridden
          ? '<button type="button" class="override-reset" aria-label="Ripristina il valore calcolato del tiro salvezza di ' +
            a.name + ": " + signed(computed) + '" title="Ripristina il valore calcolato: ' + signed(computed) +
            '" data-act="save-override-reset" data-arg="' + a.key + '">' + icon("rotate", 13) + "</button>"
          : "") + "</span>";
    } else {
      h += '<button type="button" class="bonus-btn' + (overridden ? " overridden" : "") +
        '" aria-label="Tira il tiro salvezza di ' + a.name + ": 1d20 " + signed(bonus) +
        (overridden ? " (valore modificato a mano, calcolato " + signed(computed) + ")" : "") +
        '" title="Tiro salvezza di ' + a.name + ": tira 1d20 " + signed(bonus) +
        (overridden ? " · valore modificato a mano (calcolato " + signed(computed) + ")" : "") +
        '" data-act="roll" data-arg="' + esc("Tiro salvezza di " + a.name) +
        '" data-bonus="' + bonus + '">' + signed(bonus) +
        (overridden ? '<span class="override-dot" aria-hidden="true">●</span>' : "") + "</button>";
    }
    h += "</div>";
  });
  h += "</div>";
  const saveExtraCount = Object.keys(c.saveExtraBonus || {}).length;
  if (ui.editingSaves) {
    h += '<div class="save-breakdown" aria-label="Scomposizione dei tiri salvezza">' +
      ABILITIES.map((a) => {
        const b = saveBreakdown(a.key);
        return '<div class="save-break-row"><span class="sb-name">' + a.short + "</span>" +
          '<span class="sb-parts">base ' + signed(b.base) +
          (b.proficiency ? " · competenza " + signed(b.proficiency) : "") +
          (b.aura ? " · aura " + signed(b.aura) : "") +
          (b.sharedExtra ? " · extra caratteristica " + signed(b.sharedExtra) : "") +
          ' · extra TS</span>' +
          inlineNumber("Bonus extra del solo tiro salvezza di " + a.name + " (es. anello +2; 0 = non applicato)",
            b.extra, -20, 20, "save-extra:" + a.key, "override-input sb-extra") +
          '<span class="sb-total">= ' + signed(b.total) + "</span></div>";
      }).join("") +
      '<div class="save-extra-btns">' +
      '<button type="button" class="btn" data-act="ring-apply-all">Anello: +2 a tutti i tiri salvezza</button>' +
      (saveExtraCount > 0
        ? '<button type="button" class="save-extra-clear" aria-label="Azzera il bonus extra dell\'anello" ' +
          'title="Azzera il bonus extra dell\'anello" data-act="save-extra-clear">' + icon("x", 15) + "</button>" : "") +
      '</div><p class="side-note" style="margin-top:6px">Extra TS = altri bonus/malus del solo tiro ' +
      'salvezza (es. anello +2). Il valore in pillola, se corretto a mano, vince sul calcolato.</p>' +
      abilityExtraEditor() + "</div>";
  }
  /* Spiegazione/formula nascosta di default: si vede solo con la matita. */
  if (ui.editingSaves) h += '<p class="side-note formula-note">Formula da manuale: tiro salvezza = d20 + modificatore di ' +
    'caratteristica + bonus di competenza (se competente) + altri bonus/malus.' +
    '<span>Es. Carisma: ' + chaSaveExample() +
    (saveOverrideCount > 0
      ? " · " + saveOverrideCount + (saveOverrideCount === 1 ? " valore corretto" : " valori corretti") + " a mano (●)"
      : "") + "</span>" +
    '<span>Pallino nero su una caratteristica ⇄ sue abilità competenti (accendere un\'abilità ' +
    'accende la caratteristica); una singola abilità si può spegnere come eccezione.</span></p>';
  if (ui.editingSaves && saveOverrideCount > 0) {
    h += '<div class="override-reset-all"><button type="button" class="btn" data-act="save-overrides-reset-all">' +
      icon("rotate", 12) + " Ripristina tutti i valori calcolati</button></div>";
  }
  h += '<h2 class="panel-title">Tiri salvezza ' +
    '<button type="button" class="pencil-btn' + (ui.editingSaves ? " on" : "") +
    '" aria-expanded="' + ui.editingSaves + '" aria-label="' +
    (ui.editingSaves ? "Chiudi la modifica dei valori dei tiri salvezza" : "Modifica i valori dei tiri salvezza con la matita e mostra la spiegazione") +
    '" title="' + (ui.editingSaves ? "Fatto" : "Modifica i valori a mano") +
    '" data-act="saves-edit">' + icon("pencil", 13) + "</button>" + sectionHelp("Tiri salvezza", [["Tiro salvezza","1d20 + modificatore della caratteristica; se sei competente aggiungi +3. Serve a resistere a incantesimi, trappole ed effetti."],["Pallino","indica la competenza in quel tiro salvezza e nelle abilità collegate."]]) + "</h2></section>";
  const senseRow = (label, inner) =>
    '<div class="sense-row"><span class="num">' + inner + '</span><span class="name">' + label + "</span></div>";
  h += '<section class="panel side-panel" aria-label="Sensi">' +
    senseRow("Percezione passiva", inlineNumber("Percezione passiva (come in scheda; correggerla corregge Percezione a mano)", passivePerceptionFor(c), -10, 50, "passive-perception")) +
    senseRow("Indagine passiva", String(passive("Indagare", "int"))) +
    senseRow("Intuizione passiva", String(passive("Intuizione", "wis"))) +
    (c.traits.some((t) => /scurovisione/i.test(t.name))
      ? '<p style="margin-top:8px;text-align:center;font-size:14px;font-weight:700">Scurovisione <span style="background:#c2185b;color:#fff;border-radius:999px;padding:2px 8px;font-size:12px">18 m</span></p>'
      : '<p class="side-note" style="font-size:12.5px;color:#444">Nessun senso speciale segnato.</p>') +
    '<h2 class="panel-title">Sensi <button type="button" aria-label="Spiegazione dei sensi passivi e della scurovisione" aria-expanded="' + !!ui.sensesHelp + '" data-act="senses-help" style="width:24px;height:24px;border-radius:999px;border:1px solid #ccc;color:#c2185b;font-weight:700">?</button></h2>' +
    (ui.sensesHelp ? '<div style="font-size:12.5px;line-height:1.45;color:#444;text-align:left"><p><strong>Percezione passiva:</strong> 10 + bonus di Percezione. Nota cose nascoste senza tirare.</p><p><strong>Indagine passiva:</strong> 10 + bonus di Indagare. Coglie indizi e dettagli.</p><p><strong>Intuizione passiva:</strong> 10 + bonus di Intuizione. Legge intenzioni e inganni.</p><p><strong>Scurovisione 18 m:</strong> al buio vedi in bianco e nero entro 18 m; non attraversa l\'oscurità magica.</p></div>' : "") +
    '</section>';
  const trainingGroup = (title, items) =>
    '<div class="training"><h3 class="label" style="font-size:11px">' + title + "</h3><ul>" +
    items.map((item) => {
      const trained = c.trainingProficiencies.includes(item);
      return '<li class="' + (trained ? "" : "off") + '">' +
        profDot(trained, "Addestramento: " + item + ", " + (trained ? "sì" : "no"), "training", item) +
        "<span>" + esc(item) + "</span></li>";
    }).join("") + "</ul></div>";
  h += '<section class="panel side-panel training-panel" aria-label="Competenze e formazione">' +
    '<div class="box-scroll training-scroll" tabindex="0" role="region" aria-label="Competenze e formazione, contenuto scorrevole" data-scroll-key="training">' +
    trainingGroup("Armature", ["Armature leggere", "Armature medie", "Armature pesanti", "Scudi"]) +
    trainingGroup("Armi", ["Armi semplici", "Armi da guerra"]) +
    trainingGroup("Strumenti", ["Strumenti"]) +
    languagesBox(c) + "</div>" +
    '<h2 class="panel-title">Competenze e formazione</h2></section>';
  return h + "</div>";
}

function sectionHelp(title, items) {
  const open = ui.sectionHelp === title;
  return '<button type="button" aria-label="Spiegazione della sezione ' + esc(title) + '" aria-expanded="' + open + '" data-act="section-help" data-arg="' + esc(title) + '" style="margin-left:4px;width:24px;height:24px;border-radius:999px;border:1px solid #ccc;color:#c2185b;font-weight:700;vertical-align:middle">?</button>' +
    (open ? '<span style="display:block;margin-top:6px;flex-basis:100%;font-size:13.5px;font-weight:400;text-transform:none;letter-spacing:normal;line-height:1.55;color:#444;text-align:left">' +
      items.map((i) => '<span style="display:block"><strong>' + esc(i[0]) + ':</strong> ' + esc(i[1]) + '</span>').join("") + '</span>' : "");
}
function languagesBox(c) {
  const list = String(c.languages || "").split(/[,;\n]/).map((l) => l.trim()).filter(Boolean);
  let h = '<div class="lang-box"><div class="lang-head"><h3 class="label" style="font-size:11px">Lingue</h3>' +
    '<button type="button" class="lang-edit" aria-expanded="' + ui.languagesEditing +
    '" aria-label="' + (ui.languagesEditing ? "Chiudi la modifica delle lingue" : "Modifica le lingue") +
    '" data-act="languages-edit">' + icon("pencil", 12) + " " + (ui.languagesEditing ? "Fatto" : "Modifica") + "</button></div>";
  h += list.length === 0
    ? '<p class="lang-empty">Nessuna lingua segnata.</p>'
    : '<ul class="lang-list">' + list.map((l) => "<li>" + esc(l) + "</li>").join("") + "</ul>";
  if (ui.languagesEditing) {
    h += '<div class="lang-form">' + inlineText("Lingue, separate da virgola", c.languages, 400, "languages", "lang-input", true) +
      '<p class="lang-hint">Scrivi le lingue separate da virgola: compariranno una per riga.</p></div>';
  }
  return h + "</div>";
}
function skillsColumn() {
  const c = C();
  const row = progressionFor(c.level);
  let h = '<section class="panel col-skills" aria-label="Competenze">' +
    '<div class="skills-head" aria-hidden="true"><span class="label">Prof.</span><span class="label">Car.</span>' +
    '<span class="label">Abilità</span><span class="label right">Bonus</span></div>' +
    '<ul class="box-scroll skills-scroll" tabindex="0" role="region" aria-label="Elenco delle abilità, scorrevole" data-scroll-key="skills">';
  const skillOverrideCount = Object.keys(c.skillOverrides || {}).length;
  SKILLS.forEach((skill) => {
    const prof = skillProficient(skill);
    const profFromAbility = skillProficiencyFromAbility(skill);
    const abilityName = (ABILITIES.find((a) => a.key === skill.ability) || {}).name || "";
    const bonus = skillBonus(skill);
    const computed = computedSkillBonus(skill);
    const overridden = typeof (c.skillOverrides || {})[skill.name] === "number";
    const mode = skillRollMode(skill.name);
    const short = (ABILITIES.find((a) => a.key === skill.ability) || {}).short || "";
    h += '<li class="skill-row">' +
      profDot(prof, "Competenza in " + skill.name + ": " + (prof ? "sì" : "no") +
        (profFromAbility ? ", dal pallino di " + abilityName + "; tocca per spegnerla come eccezione"
          : prof ? "" : "; tocca per accenderla insieme al pallino di " + abilityName + " e alle sue abilità"), "skill-prof", skill.name) +
      '<span class="car">' + short + '</span><span class="name">' + esc(skill.name) +
      (ui.editingSkills && overridden
        ? '<span class="override-note">calcolato ' + signed(computed) +
          ' <button type="button" class="override-restore" aria-label="Ripristina il valore calcolato di ' +
          esc(skill.name) + ": " + signed(computed) + '" title="Ripristina il valore calcolato: ' +
          signed(computed) + '" data-act="skill-override-reset" data-arg="' + esc(skill.name) + '">' +
          icon("rotate", 11) + " ripristina</button></span>"
        : "") + "</span>" +
      '<button type="button" class="vs-badge' + (mode ? " " + mode : " none") +
      '" aria-label="' + esc(skill.name) + ": " +
      (mode ? "tiro con " + mode + " (2d20). Tocca per cambiare" : "tiro normale. Tocca per segnare vantaggio (V) o svantaggio (S)") +
      '" title="' + (mode ? "Vantaggio/svantaggio: " + mode + " — tocca per cambiare" : "Segna V (vantaggio) o S (svantaggio)") +
      '" data-act="skill-mode-cycle" data-arg="' + esc(skill.name) + '">' +
      (mode === "vantaggio" ? "V" : mode === "svantaggio" ? "S" : "V/S") + "</button>";
    if (ui.editingSkills) {
      h += inlineNumber("Valore di " + skill.name + " (calcolato " + signed(computed) + ")",
        bonus, -20, 40, "skill-override:" + skill.name, "override-input skill-override-input");
    } else {
      h += '<button type="button" class="bonus-btn' + (overridden ? " overridden" : "") +
        '" aria-label="Tira una prova di ' + esc(skill.name) + ": " +
        (mode ? "2d20 con " + mode : "1d20") + " " + signed(bonus) +
        (overridden ? " (valore modificato a mano, calcolato " + signed(computed) + ")" : "") +
        '" title="' + esc(skill.name) + ": tira " + (mode ? "2d20 con " + mode : "1d20") + " " + signed(bonus) +
        (overridden ? " · valore modificato a mano (calcolato " + signed(computed) + ")" : "") +
        '" data-act="roll" data-arg="' + esc(skill.name) + '" data-bonus="' + bonus + '"' +
        (mode ? ' data-roll-mode="' + mode + '"' : "") + ">" +
        signed(bonus) + (overridden ? '<span class="override-dot" aria-hidden="true">●</span>' : "") +
        "</button>";
    }
    h += "</li>";
  });
  h += "</ul>";
  if (ui.editingSkills) h += '<p class="side-note formula-note">Formula da manuale: prova = d20 + modificatore di ' +
    'caratteristica + bonus di competenza (se competente) + altri bonus/malus; competenza ' +
    'doppia/maestria, se prevista: bonus di competenza ×2.' +
    '<span>Es. Inganno (Carisma): ' + ingannoExample() + " · bonus di competenza " +
    signed(c.proficiencyBonus) + " (suggerito " + signed(row.proficiency) + " al liv. " + c.level + ")" +
    (skillOverrideCount > 0
      ? " · " + skillOverrideCount + (skillOverrideCount === 1 ? " valore corretto" : " valori corretti") + " a mano (●)"
      : "") + "</span>" +
    '<span>Pallino nero su una caratteristica ⇄ sue abilità competenti: accendere un\'abilità ' +
    'accende anche il pallino della caratteristica in Tiri salvezza; una singola abilità si può ' +
    'spegnere come eccezione.' +
    " Matita: il valore scritto vince sul calcolato; V/S = vantaggio/svantaggio." +
    "</span></p>";
  if (ui.editingSkills) h += abilityExtraEditor();
  if (ui.editingSkills && skillOverrideCount > 0) {
    h += '<div class="override-reset-all"><button type="button" class="btn" data-act="skill-overrides-reset-all">' +
      icon("rotate", 12) + " Ripristina tutti i valori calcolati</button></div>";
  }
  h += '<h2 class="panel-title">Competenze ' +
    '<button type="button" class="pencil-btn' + (ui.editingSkills ? " on" : "") +
    '" aria-expanded="' + ui.editingSkills + '" aria-label="' +
    (ui.editingSkills ? "Chiudi la modifica dei valori delle competenze" : "Modifica i valori delle competenze con la matita e mostra la spiegazione") +
    '" title="' + (ui.editingSkills ? "Fatto" : "Modifica i valori a mano") +
    '" data-act="skills-edit">' + icon("pencil", 13) + "</button>" + sectionHelp("Competenze", [["Competenza","bonus +3 aggiunto a tiri salvezza e abilità in cui sei competente."],["Vantaggio / Svantaggio","V: tiri 2d20 e tieni il più alto. S: tiri 2d20 e tieni il più basso."],["CA · Iniziativa · Velocità","CA: numero da eguagliare per colpirti. Iniziativa: ordine in combattimento. Velocità: metri per turno."]]) + "</h2></section>";
  return h;
}
/* Lente e imbuto piccoli (32px) sulla stessa riga del titolo, come nello
   Space: la lente apre la ricerca sotto, l'imbuto apre filtri e ordine.
   Entrambi chiusi di default. */
function plusBtn(act, arg, label) {
  return '<button type="button" class="sf-btn sf-plus" title="' + esc(label) + '" aria-label="' + esc(label) +
    '" data-act="' + act + '"' + (arg ? ' data-arg="' + esc(arg) + '"' : "") + '>' + icon("plus", 16) + "</button>";
}
function sfButtons(id, label, forceOpen, active, hideTools, addHtml, filtersAlwaysOpen) {
  if (hideTools) return "";
  const searchOpen = forceOpen || (ui.openSearch && ui.openSearch[id]);
  const filterOpen = ui.openFilters && ui.openFilters[id];
  return '<span class="sf-tools">' +
    '<button type="button" title="Cerca" class="sf-btn' + (searchOpen ? " active" : "") +
    '" aria-expanded="' + !!searchOpen + '" aria-label="' + (searchOpen ? "Chiudi" : "Apri") +
    ' ricerca: ' + label + '" data-act="search-toggle" data-arg="' + id + '">' + icon("search", 15) + "</button>" +
    (filtersAlwaysOpen ? "" :
      '<button type="button" title="Filtri e ordine" class="sf-btn' + (filterOpen || active ? " active" : "") +
      '" aria-expanded="' + !!filterOpen + '" aria-label="' + (filterOpen ? "Chiudi" : "Apri") +
      ' filtri e ordine: ' + label + '" data-act="filter-toggle" data-arg="' + id + '">' + icon("funnel", 15) +
      (active ? '<span class="sf-dot" aria-hidden="true"></span>' : "") + "</button>") +
    (addHtml || "") + "</span>";
}
function sfPanels(id, label, forceOpen, searchInner, filterInner, hideTools, filtersAlwaysOpen) {
  if (hideTools) return "";
  const searchOpen = forceOpen || (ui.openSearch && ui.openSearch[id]);
  const filterOpen = filtersAlwaysOpen || (ui.openFilters && ui.openFilters[id]);
  return (searchOpen ? '<div class="sf-panel">' + searchInner + "</div>" : "") +
    (filterOpen ? '<div class="filter-panel" aria-label="Filtri e ordine: ' + esc(label) + '">' + filterInner + "</div>" : "");
}
function searchFilterHeading(id, label, heading, searchInner, filterInner, opts) {
  const o = opts || {};
  return '<div class="sf-head' + (o.className ? " " + o.className : "") + '">' +
    '<div class="sf-row' + (o.center ? " sf-center" : "") + '">' + heading +
    sfButtons(id, label, o.forceOpen, o.active, o.hideTools, o.add, o.filtersAlwaysOpen) + (o.trailing || "") + "</div>" +
    sfPanels(id, label, o.forceOpen, searchInner, filterInner, o.hideTools, o.filtersAlwaysOpen) + "</div>";
}
function defensesPanel() {
  const c = C();
  let h = '<section class="panel defenses" aria-label="Difese e condizioni"><div class="half">' +
    '<h2>Difese <button type="button" class="icon-btn" style="width:28px;height:28px;color:#9a9a9a" ' +
    'aria-label="Modifica difese e resistenze" title="Modifica difese e resistenze" data-act="tab" data-arg="caratteristiche">' +
    icon("pencil", 13) + '</button>' + sectionHelp("Difese", [["Resistenza","subisci metà dei danni di quel tipo."],["Immunità","non subisci danni o effetti di quel tipo."],["Occhio di Lendys","5 danni radiosi in meno subiti; 5 danni necrotici in più subiti."]]) + '</h2><div class="box-scroll def-scroll" tabindex="0" role="region" aria-label="Elenco difese, scorrevole" data-scroll-key="defenses"><ul>';
  if (c.title.prefixEffect) {
    h += '<li><span style="color:var(--green)">' + icon("shield", 13) + "</span><span>" + esc(c.title.prefixEffect) +
      (c.title.prefix ? ' <span class="muted">(titolo: ' + esc(c.title.prefix) + ")</span>" : "") + "</span></li>";
  }
  if (c.title.suffixEffect) {
    h += '<li><span class="red">' + icon("shield", 13) + "</span><span>" + esc(c.title.suffixEffect) +
      (c.title.suffix ? ' <span class="muted">(titolo: ' + esc(c.title.suffix) + ")</span>" : "") + "</span></li>";
  }
  h += "</ul>";
  if (c.resistances.length === 0) {
    h += '<p class="small muted" style="margin:4px 0 0">Nessuna altra difesa segnata.</p>';
  } else {
    h += "<ul>" + c.resistances.map((r) =>
      '<li><span style="color:var(--green)">' + icon("shield", 13) + "</span><span>" + esc(r.name) +
      (r.detail ? ' <span class="muted">(' + esc(r.detail) + ")</span>" : "") + "</span></li>").join("") + "</ul>";
  }
  h += '</div></div><div class="half"><h2>Condizioni ' + sectionHelp("Condizioni", [["Condizioni","stati come Prono o Spaventato: applica i loro effetti finché restano segnati."],["Concentrazione","un solo incantesimo alla volta; subendo danni, TS Costituzione o la perdi."]]) + '</h2>' +
    '<div class="box-scroll def-scroll" tabindex="0" role="region" aria-label="Condizioni attive, contenuto scorrevole" data-scroll-key="conditions">';
  if (c.conditions.length === 0) {
    h += '<p class="small muted" style="margin:4px 0 0">Aggiungi condizioni attive</p>';
  } else {
    h += '<ul class="cond-chips" aria-label="Condizioni attive">' + c.conditions.map((condition) =>
      '<li class="cond-chip">' + esc(condition) +
      '<button type="button" aria-label="Rimuovi la condizione ' + esc(condition) +
      '" data-act="condition-remove" data-arg="' + esc(condition) + '">' + icon("x", 13) + "</button></li>").join("") + "</ul>";
  }
  h += '</div><form class="cond-form" data-form="condition">' +
    '<input aria-label="Nuova condizione attiva" list="condizioni-suggerite" maxlength="60" placeholder="Condizione" value="' +
    esc(ui.conditionDraft) + '" data-draft="conditionDraft">' +
    '<datalist id="condizioni-suggerite">' +
    CONDITION_SUGGESTIONS.map((s) => '<option value="' + esc(s) + '"></option>').join("") + "</datalist>" +
    '<button type="submit" class="btn btn-outline-red" aria-label="Aggiungi condizione">' + icon("plus", 14) + "</button></form>";
  return h + "</div></section>";
}
function initiativeArmor() {
  const c = C();
  return '<div class="hex-col"><p class="label dark-label">Iniziativa</p>' +
    '<div class="hex-wrap"><div class="hex">' +
    '<button type="button" aria-label="Tira iniziativa: 1d20 ' + signed(c.initiative) +
    '" title="Iniziativa: tira 1d20 ' + signed(c.initiative) + '" data-act="roll" data-arg="Iniziativa" data-bonus="' +
    c.initiative + '">' + signed(c.initiative) + "</button></div></div></div>" +
    '<div class="shield-col"><p class="label dark-label">Armatura</p>' +
    '<div class="shield"><svg aria-hidden="true" viewBox="0 0 78 86"><path d="M39 2 L74 10 V42 C74 63 59 77 39 84 C19 77 4 63 4 42 V10 Z" fill="#fff" stroke="#c2185b" stroke-width="2"/></svg>' +
    '<div class="inner">' + inlineNumber("Classe Armatura", c.armorClass, 0, 99, "armor-class") +
    '<p class="label">Classe</p></div></div>' +
    '<button type="button" aria-expanded="' + (ui.caOpen === true) + '" aria-label="Espandi o chiudi il box cosa influenza la Classe Armatura" data-act="ca-toggle" style="margin-top:4px;width:150px;height:28px;border:1px solid #e8a2c0;border-radius:3px;background:#fff;font-size:11px;font-weight:700;color:#880e4f">Cosa influenza la CA ' + (ui.caOpen === true ? "▴" : "▾") + '</button>' +
    (ui.caOpen === true ? '<textarea aria-label="Cosa influenza la Classe Armatura" data-field="armor-note" oninput="this.style.height=\'auto\';this.style.height=this.scrollHeight+\'px\'" maxlength="500" rows="' + Math.max(2, Math.ceil((c.armorNote.length || 1) / 22)) + '" style="margin-top:4px;width:150px;resize:none;overflow:hidden;border:1px solid #e8a2c0;border-radius:3px;background:#fff;padding:4px 6px;text-align:center;font-size:11.5px;line-height:1.35;color:#555">' + esc(c.armorNote) + '</textarea>' : '') + '</div>';
}

/* ---------- Scheda: tab Azioni e Forma Selvatica ---------- */
function preparedSpellLabels() {
  const c = C();
  const labels = DRUID_SPELLS.filter((spell) =>
    c.level >= unlockAt(spell.level) &&
    (isAlwaysPrepared(spell, c.level) || c.preparedSpells.includes(spell.name)))
    .map((spell) => ({ key: spell.name, label: spell.level + "° " + spell.name + (isAlwaysPrepared(spell, c.level) ? " (SP)" : "") }));
  c.customSpells.filter((s) => s.prepared).forEach((s) =>
    labels.push({ key: s.id, label: (s.level === 0 ? "Truc." : s.level + "°") + " " + s.name }));
  return labels;
}
function channelOptions() {
  const c = C();
  return [
    { id: "forma-bestia", name: "Trasformazione in bestia (Forme del Circolo)", unlockLevel: 2,
      action: "Azione bonus", target: "Te stessa",
      duration: "Metà del livello da druido in ore, o finché non torni alla forma normale",
      effect: "Ti trasformi in una bestia con GS fino a 1 (Circolo della Luna). In forma: CA Lunare 13 + modificatore di Saggezza (ora 13 +6 = 19) se superiore a quella della bestia e PF temporanei pari a 3 volte il livello da druido (ora 12). Nel Bestiario trovi le bestie del Manuale del Giocatore 2024 (Appendice B) con pulsante Trasformati. Conservi personalità, allineamento e punteggi di Intelligenza, Saggezza e Carisma.",
      reminder: "Forma Selvatica attiva: bestia GS fino a 1, CA Lunare e PF temporanei in forma." },
    { id: "compagno-selvatico", name: "Compagno Selvatico (Trova Famiglio)", unlockLevel: 2,
      action: "Azione di Magia", target: "Uno spazio libero entro 9 m",
      duration: "Finché non svanisce dopo un riposo lungo",
      effect: "Spendi un uso di Forma Selvatica per lanciare Trova Famiglio senza componenti materiali: il famiglio è un folletto. Scheda e tiri nella tab Compagno.",
      reminder: "Compagno Selvatico evocato: famiglio folletto, svanisce dopo un riposo lungo." },
    { id: "recupero-lunare", name: "Cura in forma (slot incantesimo)", unlockLevel: 3,
      action: "Azione bonus", target: "Te stessa, in Forma Selvatica",
      duration: "Istantanea",
      effect: "Mentre sei trasformata puoi spendere uno slot incantesimo per recuperare PF: tira un numero di d8 pari al livello dello slot e recupera il totale. (Segna lo slot nella scheda Incantesimi; questa opzione consuma anche 1 uso qui solo se la usi come promemoria.)",
      reminder: "Cura in forma: slot speso per recuperare PF in Forma Selvatica." },
  ];
}
function channelSection() {
  const c = C(), r = R();
  const row = progressionFor(c.level);
  const total = row.channel;
  const remaining = Math.min(r.channelDivinity, total);
  const prepared = preparedSpellLabels();
  let h = '<section class="channel" aria-label="Forma Selvatica"><div class="channel-head">' +
    '<button type="button" class="channel-toggle" aria-expanded="' + ui.channelOpen +
    '" aria-label="' + (ui.channelOpen ? "Chiudi" : "Apri") + ' la sezione Forma Selvatica" data-act="channel-toggle">' +
    icon("flame", 18) + '<span style="min-width:0"><span class="name">Forma Selvatica</span>' +
    '<span class="sub">' + (total === 0 ? "Si sblocca al livello 2"
      : remaining + " usi su " + total + " · CD incantesimi " + c.spellSaveDc + " · riposo breve +1 uso, riposo lungo tutti") +
    '</span></span><span class="chev' + (ui.channelOpen ? " open" : "") + '">' + icon("chevron", 18) + "</span></button>";
  if (total > 0) h += pips("Forma Selvatica", total, remaining, "channel-set");
  h += "</div>";
  if (c.channelActive) {
    h += '<div class="active-effect" role="status"><p><strong class="darkred">Effetto attivo:</strong> ' +
      esc(c.channelActive) + '</p><button type="button" class="btn btn-outline-red" data-act="channel-end">Termina effetto</button></div>';
  }
  if (ui.channelOpen) {
    h += '<div class="channel-body"><p>Sono gli usi di Forma Selvatica di Hiril: ogni opzione qui sotto consuma ' +
      "<strong>1 uso</strong>. Tocca <strong>Usa</strong> quando la attivi in gioco: l'uso viene scalato e resta " +
      "un promemoria dell'effetto attivo. I rombi qui sopra servono per correggere gli usi a mano.</p>";
    channelOptions().forEach((option) => {
      const locked = c.level < option.unlockLevel;
      h += '<article class="channel-option' + (locked ? " locked" : "") + '"><div class="head"><h4>' +
        esc(option.name) + (locked ? '<span class="lock">— dal livello ' + option.unlockLevel + "</span>" : "") + "</h4>" +
        '<button type="button" class="btn ' + (locked ? "" : "btn-red") + '" aria-label="Usa ' + esc(option.name) +
        ': consuma 1 uso di Forma Selvatica" data-act="channel-use" data-arg="' + option.id + '"' +
        (locked || remaining <= 0 ? " disabled" : "") + ">" + (locked ? "Dal liv. " + option.unlockLevel : "Usa") + "</button></div>" +
        '<dl class="channel-meta">' +
        "<div><dt>Azione richiesta</dt><dd>" + esc(option.action) + "</dd></div>" +
        "<div><dt>Bersaglio / area</dt><dd>" + esc(option.target) + "</dd></div>" +
        "<div><dt>Durata</dt><dd>" + esc(option.duration) + "</dd></div></dl>" +
        '<p class="effect">' + esc(option.effect) + "</p></article>";
    });
    if (total > 0 && remaining <= 0) {
      h += '<p role="status" class="bold darkred" style="margin:0;font-size:14px">Nessun uso rimasto: un riposo breve ne recupera 1, un riposo lungo li ripristina tutti.</p>';
    }
    h += '<div class="prepared-box"><h4 class="label" style="font-size:11.5px;display:flex;align-items:center;gap:4px">Incantesimi preparati ora (' + prepared.length + ")" + sectionHelp("Incantesimi", [["CD incantesimi","8 + competenza + Saggezza: il bersaglio deve eguagliarla col tiro salvezza."],["Slot","usi per lanciare incantesimi di quel livello; tornano col riposo lungo."],["Rituale","lancio più lungo senza consumare lo slot, se l'incantesimo lo permette."],["Concentrazione","un solo incantesimo alla volta; subendo danni, TS Costituzione o la perdi."]]) + "</h4>";
    if (prepared.length === 0) {
      h += '<p style="margin:4px 0 0;font-size:14px;color:#444">Nessun incantesimo preparato: segnali nella scheda Incantesimi.</p>';
    } else {
      h += "<ul>" + prepared.map((s) => '<li class="pill">' + esc(s.label) + "</li>").join("") + "</ul>";
    }
    h += '<p class="small" style="margin:6px 0 0;color:#555">SP = sempre preparato (Circolo, specie o talento). Al livello ' +
      c.level + " prepari " + row.prepared + " incantesimi più gli SP; gli slot si segnano nella scheda Incantesimi.</p></div>";
    h += "</div>";
  }
  return h + "</section>";
}
function resourceRow(name, desc, controls) {
  return '<div class="resource-row"><div class="info"><p class="name">' + esc(name) +
    '</p><p class="desc">' + esc(desc) + '</p></div><div class="controls">' + controls + "</div></div>";
}
function actionsTab() {
  const c = C(), r = R();
  const filter = ui.actionFilter;
  const layMax = 5 * c.level;
  const breathDc = 8 + c.proficiencyBonus + abilityMod(c.abilities.con);
  const q = (ui.actionQuery || "").trim().toLowerCase();
  const matchesQuery = (text) => !q || String(text).toLowerCase().includes(q);
  const visibleWeapons = c.weapons.filter((weapon) => matchesQuery(
    weapon.name + " " + weapon.detail + " " + weapon.extra + " " +
    (weapon.specialty || weaponSpecialtyDefault(weapon.name)) + " " +
    weaponSpecialtyHelp(weapon.name).map((h) => h[0] + " " + h[1]).join(" ")));
  const showWeapons = filter === "tutti" || filter === "attacco" || filter === "azione" || !!q;
  const showStandard = (filter === "tutti" || filter === "azione" || filter === "altro" || filter === "reazione") &&
    matchesQuery("Azioni in combattimento Attacco Scatto Disimpegno Schivata Afferrare Aiutare Nascondersi Improvvisare Influenzare Magia Prepararsi Cercare Spingere Studiare Utilizzare un oggetto Reazione Attacco di opportunità");
  const resourceVisible = (kind, text) =>
    (filter === "tutti" || filter === "uso limitato" || filter === kind) && matchesQuery(text || "");
  const showChannel = (filter === "tutti" || filter === "uso limitato" || filter === "azione" || filter === "azione bonus") &&
    matchesQuery("Forma Selvatica Forma Selvatica bestia trasformazione Circolo della Luna Incantesimi preparati");
  const showResources = resourceVisible("azione bonus", "Riserva Lunare Bagliore Lunare") ||
    resourceVisible("azione", "Frusta di spine Compagno Selvatico") ||
    resourceVisible("uso limitato", MAGIC_CATALOG.filter((i) => i.charges).map((i) => i.name + " " + (i.charges.label || "")).join(" ")) ||
    showChannel;
  const filters = [["tutti", "Tutti"], ["attacco", "Attacco"], ["azione", "Azione"],
    ["azione bonus", "Azione bonus"], ["reazione", "Reazione"], ["altro", "Altro"],
    ["uso limitato", "Uso limitato"]];
  let h = "<div>" + searchFilterHeading("azioni", "azioni",
    '<h3 class="actions-title"><span class="kind">Armi e attacchi</span><span style="color:#444"> • Attacchi per azione: ' +
      (c.level >= 5 ? 2 : 1) + "</span>" +
      sectionHelp("Azioni", [["Azione","nel tuo turno: movimento, un'azione, eventuale azione bonus e una reazione per round."],["Attacco Extra","dal livello 5 attacchi due volte con l'azione di Attacco."],["A colpire / Danni","a colpire 1d20 + Forza + competenza; ai danni solo Forza (competenza no)."],["Randello incantato","sul Bastone ferrato: azione bonus, 1 minuto, Saggezza invece di Forza per colpire (+8) e danni (1d8+6 contundenti o da forza). Interruttore e round nella riga del bastone; da spento torna Forza."]]) +
      "</h3>",
    '<label class="search-wrap" style="flex:1;min-width:176px">' + icon("search", 15) +
      '<input class="search-input" type="search" aria-label="Cerca un\'azione o un attacco" placeholder="Cerca un\'azione o un attacco…" value="' +
      esc(ui.actionQuery || "") + '" data-search="actionQuery"></label>',
    '<div class="chip-row" role="group" aria-label="Filtra le azioni">' +
      filters.map(([id, label]) => '<button type="button" class="chip' + (filter === id ? " active" : "") +
        '" aria-pressed="' + (filter === id) + '" data-act="action-filter" data-arg="' + id + '">' + label + "</button>").join("") +
      "</div>",
    { forceOpen: !!ui.actionQuery, filtersAlwaysOpen: true, active: filter !== "tutti", className: "actions-head", add: plusBtn("manage-weapons", "", "Aggiungi arma"),
      trailing: '<button type="button" class="manage-link" aria-expanded="' + ui.managingWeapons +
        '" data-act="manage-weapons">Gestisci personalizzato</button>' });
  if (ui.managingWeapons) {
    h += '<div style="margin-top:8px">' + listEditor("weapons", "Armi e attacchi", c.weapons,
      "Nome dell'arma o attacco", "Bonus di attacco o CD", "Danno & tipo / note",
      "Aggiungi arma", "Nessuna arma segnata: aggiungi la prima.",
      ["Nome", "Bonus att. o CD", "Danno & tipo / note"]) + "</div>";
  }
  if (showWeapons) {
    h += '<div class="weapons-head" aria-hidden="true"><span class="label">Attacco</span>' +
      '<span class="label">Gittata / CD</span><span class="label">Colpire</span>' +
      '<span class="label">Danni</span><span class="label">Note</span></div>';
    if (c.weapons.length === 0) {
      h += '<p class="small muted" style="padding:8px 0">Nessun attacco segnato: usa «Gestisci personalizzato» per aggiungerne uno.</p>';
    }
    if (c.weapons.length > 0 && visibleWeapons.length === 0) {
      h += '<p class="small muted" style="padding:8px 0">Nessun attacco corrisponde a «' + esc((ui.actionQuery || "").trim()) + '».</p>';
    }
    h += '<ul class="weapon-list">' + visibleWeapons.map((weapon) => {
      const attack = weaponAttackFor(c, weapon);
      const bonus = attack ? attack.bonus : null;
      const isBreath = /soffio/i.test(weapon.name);
      const dmg = weaponDamageFor(c, weapon);
      const damage = dmg.display;
      const note = weapon.extra.split("·").slice(1).join("·").trim();
      const subtitle = isBreath ? "Arma a soffio" : bonus === null ? weapon.detail
        : "Attacco con arma" + (attack.breakdown ? " · " + attack.breakdown : "");
      const rollBtn = bonus !== null
        ? '<button type="button" class="bonus-btn" aria-label="Tira per colpire con ' + esc(weapon.name) + ": 1d20 " + signed(bonus) +
          '" title="Colpire con ' + esc(weapon.name) + ": tira 1d20 " + signed(bonus) + '" data-act="roll" data-arg="' +
          esc("Attacco: " + weapon.name) + '" data-bonus="' + bonus +
          '" data-breakdown="' + esc(attack.breakdown || "") + '">' + signed(bonus) + "</button>"
        : '<span style="color:#9a9a9a">—</span>';
      const damageBtn = parseDamageFormula(damage)
        ? '<button type="button" class="damage-box" aria-label="Tira i danni di ' + esc(weapon.name) + ": " + esc(damage) +
          '" title="Danni di ' + esc(weapon.name) + ": tira " + esc(damage) + '" data-act="damage-roll" data-arg="' +
          esc("Danni: " + weapon.name) + '" data-damage="' + esc(dmg.formulaText) +
          '" data-breakdown="' + esc(dmg.breakdown) + '">' + esc(damage) + "</button>"
        : '<span class="damage-box">' + esc(damage) + "</span>";
      const damageMobile = parseDamageFormula(damage)
        ? '<button type="button" class="damage-link" aria-label="Tira i danni di ' + esc(weapon.name) + ": " + esc(damage) +
          '" data-act="damage-roll" data-arg="' + esc("Danni: " + weapon.name) +
          '" data-damage="' + esc(dmg.formulaText) + '" data-breakdown="' + esc(dmg.breakdown) + '">' + esc(damage) + "</button>"
        : esc(damage);
      return '<li class="weapon-row"><div style="min-width:0">' +
        '<p class="weapon-name">' + icon("swords", 14) + "<span>" + esc(weapon.name) + "</span></p>" +
        '<p class="weapon-sub">' + esc(subtitle) + '<span class="mobile-extra"> · ' +
        (isBreath ? "CD " + breathDc + " Des." : bonus !== null ? "Bonus " + signed(bonus) : "") +
        " · Danni " + damageMobile + (note ? " · " + esc(note) : "") + "</span></p>" +
        (() => {
          const specialtyText = weapon.specialty || weaponSpecialtyDefault(weapon.name);
          const help = weaponSpecialtyHelp(weapon.name);
          const segments = specialtyText.split("·").map((x) => x.trim()).filter(Boolean);
          const chipSource = segments.length > 1 && !segments[0].includes(",") &&
            !segments[0].startsWith("Padronanza") ? segments.slice(1) : segments;
          let chips = chipSource.flatMap((segment) => segment.startsWith("Padronanza")
            ? [segment] : segment.split(",").map((x) => x.trim()).filter(Boolean));
          if (!chips.length) chips = help.map((h) => h[0]);
          const helpFor = (chip) => help.find((h) =>
            chip.toLowerCase().startsWith(h[0].toLowerCase()) ||
            h[0].toLowerCase().startsWith(chip.toLowerCase()));
          let out = "";
          if (chips.length || specialtyText) {
            out += '<p class="weapon-sub weapon-chips">' + chips.map((chip) => {
              const key = weapon.id + ":" + chip;
              const open = ui.openHelp === key;
              return '<button type="button" class="weapon-chip' + (chip.startsWith("Padronanza") ? " mastery" : "") +
                '" aria-expanded="' + open + '" aria-label="' + (open ? "Chiudi" : "Apri") +
                " spiegazione " + esc(chip) + " di " + esc(weapon.name) +
                '" data-act="weapon-help" data-arg="' + esc(key) + '">' + esc(chip) + "</button>";
            }).join(" ") +
            ' <button type="button" class="weapon-pencil" aria-expanded="' + (ui.editingSpecialty === weapon.id) +
            '" aria-label="Modifica proprietà e padronanza di ' + esc(weapon.name) + ' con la matita"' +
            ' title="Modifica proprietà e padronanza" data-act="weapon-specialty-edit" data-arg="' +
            esc(weapon.id) + '">' + icon("pencil", 12) + "</button></p>";
          }
          if (ui.editingSpecialty === weapon.id) {
            out += '<div class="weapon-specialty-editor"><label class="label" for="specialty-' + esc(weapon.id) +
              '">Proprietà e padronanza di ' + esc(weapon.name) + "</label>" +
              '<textarea id="specialty-' + esc(weapon.id) + '" rows="2" maxlength="300" data-draft="specialtyDraft">' +
              esc(ui.specialtyDraft) + "</textarea>" +
              '<div class="weapon-specialty-actions">' +
              '<button type="button" class="btn btn-red" data-act="weapon-specialty-save" data-arg="' +
              esc(weapon.id) + '">Salva proprietà</button>' +
              '<button type="button" class="btn" data-act="weapon-specialty-cancel">Annulla</button></div></div>';
          }
          chips.forEach((chip) => {
            if (ui.openHelp !== weapon.id + ":" + chip) return;
            const found = helpFor(chip);
            out += '<p class="weapon-help"><strong>' + esc(found ? found[0] : chip) + ":</strong> " +
              esc(found ? found[1] : specialtyText) + "</p>";
          });
          return out;
        })() +
        (isShillelaghWeapon(weapon) ? shillelaghBoxHtml(c, weapon) : "") +
        "</div>" +
        '<span class="weapon-cell">' + (isBreath ? "CD " + breathDc + '<span class="sub">Destrezza</span>' : "—") + "</span>" +
        '<span class="weapon-cell">' + rollBtn + "</span>" +
        '<span class="weapon-cell">' + damageBtn + "</span>" +
        '<span class="weapon-note">' + esc(note || "—") + "</span>" +
        (bonus !== null ? '<span class="weapon-roll-mobile">' + rollBtn + "</span>" : "") +
        "</li>";
    }).join("") + "</ul>";
  }
  if (showResources) {
    h += '<section class="actions-section" aria-label="Risorse e opzioni speciali">' +
      '<h3 class="actions-section-title">Risorse e opzioni speciali' + sectionHelp("Risorse", [["Riserva Lunare","riserva di PF da donare toccando; torna col riposo lungo."],["Forma Selvatica","usi per effetti divini; 1 torna col riposo breve, tutti col lungo."],["Bagliore Lunare","dopo un colpo in mischia, spendi uno slot per danni radiosi extra."]]) + '</h3><div class="resources-list">';
  }
  if (false && resourceVisible("azione bonus", "Riserva Lunare")) {
    h += resourceRow("Riserva Lunare",
      "Riserva di guarigione: tocca una creatura e ripristina Punti Ferita dalla riserva (" + layMax + " punti al livello " + c.level + ").",
      '<span style="font-size:18px;font-weight:500">' + r.layOnHands +
      '<span class="small muted"> / ' + layMax + '</span></span><span style="display:flex;gap:4px">' +
      [-5, -1, 1, 5].map((delta) =>
        '<button type="button" class="lay-btn" aria-label="' + (delta < 0 ? "Usa" : "Ripristina") + " " +
        Math.abs(delta) + ' punti di Riserva Lunare" data-act="lay" data-arg="' + delta + '">' +
        (delta > 0 ? "+" + delta : "−" + Math.abs(delta)) + "</button>").join("") + "</span>");
  }
  if (false && resourceVisible("azione", "Frusta di spine")) {
    h += resourceRow("Frusta di spine",
      "Trucchetto: attacco in mischia a 9 m, 1d6 perforanti e tiri il bersaglio di 3 m verso di te. Usi segnati a mano.",
      pips("Usi di Frusta di spine", 2, Math.min(c.breathUses, 2), "breath-set"));
  }
  if (false && resourceVisible("azione bonus", "Bagliore Lunare")) {
    h += resourceRow("Bagliore Lunare",
      "Sempre preparato (Circolo della Luna): consuma uno slot di 2° livello o superiore.",
      diamond(!c.smiteFreeUsed, c.smiteFreeUsed
        ? "Lancio gratuito di Bagliore Lunare usato: tocca per ripristinarlo"
        : "Lancio gratuito di Bagliore Lunare disponibile: tocca per segnarlo usato",
        "smite-free", "", 14, false) +
      '<span class="small" style="color:#555">' + (c.smiteFreeUsed ? "usato" : "disponibile") + "</span>");
  }
  if (resourceVisible("azione", "Compagno Selvatico") && c.level >= 2) {
    const fam = c.familiar || defaultFamiliar();
    h += resourceRow("Compagno Selvatico",
      "Trova Famiglio spendendo un uso di Forma Selvatica: " + (fam.summoned ? "famiglio evocato" : "famiglio non evocato") +
      ", PF " + fam.hpCurrent + "/" + fam.hpMax + ". Scheda completa, evocazione e tiri nella tab Compagno.",
      '<button type="button" class="btn btn-outline-red" data-act="tab" data-arg="famiglio">Apri Compagno</button>');
  }
  if (resourceVisible("uso limitato", MAGIC_CATALOG.filter((i) => i.charges).map((i) => i.name + " " + (i.charges.label || "")).join(" "))) {
    MAGIC_CATALOG.filter((item) => item.charges && matchesQuery(item.name + " " + (item.charges.label || ""))).forEach((item) => {
      const maxCharges = item.charges.max === "carisma"
        ? Math.max(1, abilityMod(c.abilities.cha)) : item.charges.max;
      const st = magicStateFor(item);
      const remaining = Math.max(0, maxCharges - st.chargesUsed);
      let controls = '<span class="pips" role="group" aria-label="' +
        esc("Cariche: " + item.charges.label + ": " + remaining + " su " + maxCharges + " rimaste") + '">';
      for (let i = 0; i < maxCharges; i++) {
        const filled = i < remaining;
        controls += diamond(filled,
          "Cariche: " + item.charges.label + ": imposta a " + (filled ? i : i + 1) + " rimaste",
          "magic-charges", item.id + ":" + (maxCharges - (filled ? i : i + 1)), 13, false);
      }
      controls += '<span class="count">' + remaining + "/" + maxCharges + "</span></span>";
      h += resourceRow(item.name + " — " + item.charges.label,
        "Cariche dell'oggetto magico: si ricarica con un riposo " + item.charges.recharge +
        ". Dettagli e sintonia in Inventario.", controls);
    });
  }
  if (showChannel) h += channelSection();
  if (showResources) h += "</div></section>";
  if (showStandard) {
    h += '<section class="actions-section" aria-label="Azioni in combattimento">' +
      '<h3 class="actions-section-title">Azioni in combattimento</h3>';
    if (filter !== "reazione") {
      h += '<p class="standard-list">Attacco, Scatto, Disimpegno, Schivata, Afferrare, Aiutare, Nascondersi, Improvvisare, ' +
        "Influenzare, Magia, Prepararsi, Cercare, Spingere, Studiare, Utilizzare un oggetto.</p>";
    }
    h += '<p class="reaction-note"><strong>Reazione — Attacco di opportunità:</strong> quando una creatura lascia la tua portata, puoi usare la reazione per un attacco in mischia.</p></section>';
  }
  return h + "</div>";
}

/* ---------- Scheda: tab Incantesimi ---------- */
function slotRows() {
  const c = C(), r = R();
  const row = progressionFor(c.level);
  const values = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5];
  const futureTotals = [2, 2, 2, 1, 1];
  let h = '<div class="slot-grid">';
  values.forEach((remaining, i) => {
    const spellLevel = i + 1;
    const total = row.slots[i] || 0;
    const locked = total === 0;
    h += '<div class="slot-row' + (locked ? " locked" : "") + '"><p>Slot di ' + spellLevel + "° livello" +
      (locked ? '<span class="unlock">si sbloccano al liv. ' + unlockAt(spellLevel) + "</span>" : "") + "</p>";
    if (locked) {
      h += '<span class="pips" aria-label="Slot di ' + spellLevel + "° livello: si sbloccano al livello " + unlockAt(spellLevel) + '">';
      for (let j = 0; j < (futureTotals[i] || 1); j++) {
        h += diamond(false, "Slot di " + spellLevel + "° livello: si sbloccano al livello " + unlockAt(spellLevel),
          "noop", "", 13, true);
      }
      h += '<span class="count">—</span></span>';
    } else {
      h += pips("Slot incantesimo di " + spellLevel + "° livello", total, Math.min(remaining, total), "slot-set:" + spellLevel);
    }
    h += "</div>";
  });
  return h + "</div>";
}
function spellRow(spell) {
  const c = C();
  const locked = c.level < unlockAt(spell.level);
  const always = isAlwaysPrepared(spell, c.level);
  const prepared = c.preparedSpells.includes(spell.name);
  const isPrepared = always || prepared;
  const open = ui.openSpell === spell.name;
  const detail = SPELL_DETAILS[spell.name];
  const flags = [spell.concentration ? "C" : "", spell.ritual ? "R" : ""].filter(Boolean).join(" · ");
  const tags = [];
  if (spell.oathAt !== undefined) tags.push("Circolo della Luna, sempre preparato dal liv. " + spell.oathAt);
  if (spell.alwaysAt !== undefined) tags.push("Sempre preparato dal liv. " + spell.alwaysAt +
    (spell.alwaysNote ? " (" + spell.alwaysNote + ")" : ""));
  if (locked) tags.push("Si sblocca al livello " + unlockAt(spell.level) + " da druido");
  let h = '<li class="spell-row' + (locked ? " locked" : "") + '"><div class="grid">' +
    diamond(isPrepared && !locked,
      always ? spell.name + ": sempre preparato"
        : locked ? spell.name + ": si sblocca al livello " + unlockAt(spell.level) + " da druido"
        : prepared ? "Togli " + spell.name + " dai preparati" : "Prepara " + spell.name,
      "spell-prep", spell.name, 13, locked || always) +
    '<div style="min-width:0"><button type="button" class="spell-name-btn" aria-expanded="' + open +
    '" aria-label="' + (open ? "Chiudi" : "Apri") + " la scheda completa di " + esc(spell.name) +
    '" data-act="spell-open" data-arg="' + esc(spell.name) + '">' +
    '<span class="name' + (isPrepared && !locked ? " prep" : "") + '">' + esc(spell.name) +
    (always ? '<span class="sp">sempre preparato</span>' : "") + "</span>" +
    '<span class="' + (open ? "open" : "") + '" style="display:inline-flex;transition:transform .15s;' +
    (open ? "transform:rotate(180deg)" : "") + '">' + icon("chevron", 16) + "</span></button>" +
    '<p class="spell-mobile">' + esc(spell.school) +
    (flags ? " · " + (flags === "C" ? "Concentrazione" : flags === "R" ? "Rituale" : "Concentrazione · Rituale") : "") +
    " — " + esc(spell.summary) +
    (tags.length ? '<span class="tags">' + esc(tags.join(" · ")) + "</span>" : "") + "</p></div>" +
    '<span class="spell-school">' + esc(spell.school) + "</span>" +
    '<span class="spell-cr">' + esc(flags || "—") + "</span>" +
    '<span class="spell-notes">' + esc(spell.summary) +
    (tags.length ? '<span class="tags">' + esc(tags.join(" · ")) + "</span>" : "") + "</span></div>";
  if (open && detail) {
    const meta = [
      ["Livello e scuola", spell.level + "° livello · " + spell.school],
      ["Tempo di lancio", detail.castingTime], ["Gittata", detail.range],
      ["Componenti", detail.components], ["Durata", detail.duration],
      ["Tiro salvezza / attacco", detail.save],
    ];
    h += '<div class="spell-detail"><p class="head">' + esc(spell.name) +
      '<span class="meta">' + spell.level + "° livello · " + esc(spell.school) +
      (spell.concentration ? " · Concentrazione" : "") + (spell.ritual ? " · Rituale" : "") + "</span></p><dl>" +
      meta.map(([label, value]) => "<div><dt>" + esc(label) + "</dt><dd>" + esc(value) + "</dd></div>").join("") +
      '</dl><p class="effect">' + esc(detail.effect) + '</p>' +
      '<p class="upcast"><strong>Con uno slot superiore: </strong>' + esc(detail.upcast) + "</p>" +
      (tags.length ? '<p class="tags">' + esc(tags.join(" · ")) + "</p>" : "") + "</div>";
  }
  return h + "</li>";
}
function customSpellsSection() {
  const c = C();
  const spells = c.customSpells;
  let h = '<div style="margin-top:24px"><h3 class="label" style="font-size:12px;border-bottom:1px solid var(--red);padding-bottom:2px">' +
    "Incantesimi personalizzati " + (ui.customEditing === null ? plusBtn("custom-add", "", "Aggiungi incantesimo") : "") + "</h3>" +
    '<p class="small" style="margin:4px 0 0;font-style:italic;color:#555">Incantesimi homebrew o concessi dal DM: segna il rombo per prepararli.</p>';
  if (ui.customEditing !== null && ui.customDraft) {
    const d = ui.customDraft;
    h += '<form class="inline-form" data-form="custom-spell"><div class="form-grid two">' +
      '<div><label class="field-label" for="custom-spell-name">Nome</label>' +
      '<input class="field" id="custom-spell-name" aria-label="Nome dell\'incantesimo personalizzato" maxlength="160" value="' +
      esc(d.name) + '" data-draft="customDraft.name"></div>' +
      '<div><label class="field-label" for="custom-spell-level">Livello (0 = trucchetto)</label>' +
      '<input class="field" id="custom-spell-level" aria-label="Livello dell\'incantesimo personalizzato" type="number" inputmode="numeric" min="0" max="9" value="' +
      esc(d.level) + '" data-draft="customDraft.level"></div>' +
      '<div><label class="field-label" for="custom-spell-school">Scuola</label>' +
      '<input class="field" id="custom-spell-school" aria-label="Scuola dell\'incantesimo personalizzato" maxlength="80" value="' +
      esc(d.school) + '" data-draft="customDraft.school"></div>' +
      '<div><label class="field-label" for="custom-spell-notes">Effetto / note</label>' +
      '<input class="field" id="custom-spell-notes" aria-label="Effetto e note dell\'incantesimo personalizzato" maxlength="600" value="' +
      esc(d.notes) + '" data-draft="customDraft.notes"></div></div>' +
      '<label style="margin-top:12px;display:flex;min-height:40px;align-items:center;gap:10px;font-size:16px;font-weight:600">' +
      '<input type="checkbox" style="width:20px;height:20px;accent-color:var(--red)" ' + (d.prepared ? "checked" : "") +
      ' data-draft-check="customDraft.prepared"> Preparato</label>' +
      (ui.customError ? '<p class="form-error" role="alert">' + esc(ui.customError) + "</p>" : "") +
      '<div class="save-bar"><button type="submit" class="btn btn-red">' + icon("check", 15) + " Salva</button>" +
      '<button type="button" class="btn" data-act="custom-cancel">' + icon("x", 14) + " Annulla</button></div></form>";
  }
  if (spells.length === 0 && ui.customEditing === null) {
    h += '<p class="small" style="margin:4px 0 0;font-style:italic;color:#555">Nessun incantesimo personalizzato ancora.</p>';
  }
  h += '<ul class="spell-list">' + spells.map((spell) =>
    '<li class="spell-row"><div style="display:flex;align-items:center;gap:4px">' +
    diamond(spell.prepared, spell.prepared ? "Togli " + spell.name + " dai preparati" : "Prepara " + spell.name,
      "custom-prep", spell.id, 13, false) +
    '<p style="flex:1;min-width:0;margin:0;line-height:1.4">' +
    '<span style="font-size:15px;font-weight:600' + (spell.prepared ? ";color:var(--red)" : "") + '">' + esc(spell.name) + "</span>" +
    '<span class="small muted"> · ' + (spell.level === 0 ? "trucchetto" : spell.level + "° livello") +
    (spell.school ? " · " + esc(spell.school) : "") + " · personalizzato</span>" +
    (spell.notes ? '<span class="small muted" style="display:block">' + esc(spell.notes) + "</span>" : "") + "</p>" +
    '<button type="button" class="ghost-btn" aria-label="Modifica ' + esc(spell.name) + '" title="Modifica ' + esc(spell.name) +
    '" data-act="custom-edit" data-arg="' + esc(spell.id) + '">' + icon("pencil", 14) + "</button>" +
    '<button type="button" class="ghost-btn" aria-label="Elimina ' + esc(spell.name) + '" title="Elimina ' + esc(spell.name) +
    '" data-act="custom-delete" data-arg="' + esc(spell.id) + '">' + icon("trash", 14) + "</button></div>" +
    (ui.customConfirmDelete === spell.id
      ? '<div class="confirm-inline" style="padding-left:32px"><span class="q">Eliminare «' + esc(spell.name) + '»?</span>' +
        '<button type="button" class="btn btn-red" data-act="custom-delete-confirm" data-arg="' + esc(spell.id) + '">Sì, elimina</button>' +
        '<button type="button" class="btn" data-act="custom-delete-cancel">Annulla</button></div>'
      : "") + "</li>").join("") + "</ul>";
  if (ui.customEditing === null) {

  }
  return h + "</div>";
}
function spellsSection() {
  const c = C();
  const row = progressionFor(c.level);
  const preparedSet = new Set(c.preparedSpells);
  const manualPrepared = DRUID_SPELLS.filter((s) =>
    preparedSet.has(s.name) && !isAlwaysPrepared(s, c.level) && c.level >= unlockAt(s.level)).length;
  const customPrepared = c.customSpells.filter((s) => s.prepared).length;
  const alwaysCount = DRUID_SPELLS.filter((s) => isAlwaysPrepared(s, c.level)).length;
  const matches = (spell) => {
    const locked = c.level < unlockAt(spell.level);
    const always = isAlwaysPrepared(spell, c.level);
    if (ui.spellQuery.trim()) {
      const q = ui.spellQuery.trim().toLowerCase();
      const detail = SPELL_DETAILS[spell.name];
      const haystack = (spell.name + " " + spell.school + " " + spell.summary + " " +
        (detail ? detail.effect : "")).toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (ui.spellFilter === "preparati") return always || preparedSet.has(spell.name);
    if (ui.spellFilter === "sbloccati") return !locked;
    if (ui.spellFilter === "bloccati") return locked;
    if (ui.spellFilter === "giuramento") return spell.oathAt !== undefined;
    return true;
  };
  const filters = [["tutti", "Tutti"], ["preparati", "Preparati"], ["sbloccati", "Sbloccati"],
    ["bloccati", "Da sbloccare"], ["giuramento", "Circolo"]];
  let h = '<section class="pbox" aria-label="Incantesimi del druido" style="margin-top:10px">' +
    searchFilterHeading("incantesimi", "incantesimi",
      '<h2 class="plabel spells-all-title" style="font-size:12px;margin:0"><span>Tutti gli incantesimi del druido</span>' +
        sectionHelp("Tutti gli incantesimi del druido", [["Tutti gli incantesimi del druido",
          "Sempre tutti visibili: quelli da sbloccare sono in grigio, con il livello a cui si aprono. Al livello " + c.level +
          " prepari " + row.prepared + " incantesimi a scelta (colonna «Incantesimi preparati» della tabella del druido nel manuale, più gli sempre preparati che non contano nel numero), slot " +
          (row.slots.filter((slot) => slot > 0).join(" / ") || "—") +
          ". Segna il rombo per preparare e tocca il nome di un incantesimo per aprirne la scheda completa: tempo, gittata, componenti, durata, effetto nel dettaglio e potenziamento con slot superiori."]]) + "</h2>",
      '<label class="search-wrap" style="flex:1;min-width:176px">' + icon("search", 15) +
        '<input class="spell-search" type="search" aria-label="Cerca un incantesimo" placeholder="Cerca un incantesimo…" value="' +
        esc(ui.spellQuery) + '" data-search="spellQuery"></label>',
      '<div class="spell-filters" role="group" aria-label="Filtra gli incantesimi">' +
        filters.map(([id, label]) => '<button type="button" class="spell-filter' + (ui.spellFilter === id ? " active" : "") +
          '" aria-pressed="' + (ui.spellFilter === id) + '" data-act="spell-filter" data-arg="' + id + '">' + label + "</button>").join("") +
        "</div>",
      { center: true, forceOpen: !!ui.spellQuery, filtersAlwaysOpen: true, active: ui.spellFilter !== "tutti" }) +
    '<p class="spells-count" role="status">Preparati da te: ' + (manualPrepared + customPrepared) + " / " + row.prepared +
    '<span class="muted" style="font-weight:400"> · Sempre preparati: ' + alwaysCount + "</span>" +
    (manualPrepared + customPrepared > row.prepared
      ? '<span style="display:block;font-size:14px;font-weight:400;font-style:italic;color:var(--red)">Oltre il numero per il livello ' +
        c.level + ": in gioco il limite è " + row.prepared + ", togli " + (manualPrepared + customPrepared - row.prepared) +
        (manualPrepared + customPrepared - row.prepared === 1 ? " incantesimo" : " incantesimi") + ".</span>"
      : manualPrepared + customPrepared < row.prepared
        ? '<span style="display:block;font-size:14px;font-weight:400;font-style:italic;color:var(--red)">Te ne ' +
          (row.prepared - manualPrepared - customPrepared === 1 ? "manca" : "mancano") + " " +
          (row.prepared - manualPrepared - customPrepared) + " da preparare per completare la lista del livello " + c.level + ".</span>"
        : "") + "</p>" +
  "";
  let anyVisible = false;
  [1, 2, 3, 4, 5].forEach((spellLevel) => {
    const spells = DRUID_SPELLS.filter((s) => s.level === spellLevel && matches(s));
    if (!spells.length) return;
    anyVisible = true;
    const lockedGroup = c.level < unlockAt(spellLevel);
    h += '<div class="spell-group"><h3><span class="t">Incantesimi di ' + spellLevel + '° livello</span>' +
      '<span class="note' + (lockedGroup ? " locked" : "") + '">' +
      (lockedGroup ? "si sbloccano al livello " + unlockAt(spellLevel) + " da druido"
        : "sbloccati dal livello " + unlockAt(spellLevel)) + "</span></h3>" +
      '<div class="spell-head" aria-hidden="true"><span class="label c" title="Preparato">Prep.</span>' +
      '<span class="label">Nome</span><span class="label">Scuola</span><span class="label c">C / R</span>' +
      '<span class="label">Note</span></div><ul class="spell-list">' +
      spells.map(spellRow).join("") + "</ul></div>";
  });
  if (!anyVisible) {
    h += '<p class="center muted" style="margin-top:16px;font-size:15px;font-style:italic">Nessun incantesimo corrisponde alla ricerca.</p>';
  }
  h += customSpellsSection();
  return h + "</section>";
}
function spellSummary() {
  const c = C(), r = R();
  const row = progressionFor(c.level);
  const chaMod = abilityMod(c.abilities.cha);
  const preparedSet = new Set(c.preparedSpells);
  const chosen = DRUID_SPELLS.filter((s) =>
    preparedSet.has(s.name) && !isAlwaysPrepared(s, c.level) && c.level >= unlockAt(s.level)).length +
    c.customSpells.filter((s) => s.prepared).length;
  const alwaysCount = DRUID_SPELLS.filter((s) => isAlwaysPrepared(s, c.level)).length;
  const remaining = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5];
  const usable = row.slots.map((total, i) => ({ level: i + 1, total, left: Math.min(remaining[i] || 0, total) }))
    .filter((s) => s.total > 0);
  const castsLeft = usable.reduce((sum, s) => sum + s.left, 0);
  const castsTotal = usable.reduce((sum, s) => sum + s.total, 0);
  const missing = row.prepared - chosen;
  const status = missing > 0
    ? "Scelti ora: " + chosen + " su " + row.prepared + " — te ne " + (missing === 1 ? "manca" : "mancano") + " " + missing + " da preparare"
    : missing < 0
      ? "Scelti ora: " + chosen + " su " + row.prepared + " — " + (-missing) + " oltre il limite, togli " +
        (-missing === 1 ? "un incantesimo" : (-missing) + " incantesimi")
      : "Scelti ora: " + chosen + " su " + row.prepared + " — lista completa";
  return '<section class="spell-summary" aria-label="Quanti incantesimi preparare e usare">' +
    '<h3 class="label spell-summary-title" style="font-size:11.5px"><span class="spell-summary-name">Quanti preparare, quanti usare — livello ' + c.level + "</span>" +
    sectionHelp("Quanti preparare, quanti usare", [
      ["Da preparare", row.prepared + " incantesimi a scelta" +
        (alwaysCount > 0 ? " più " + alwaysCount + " sempre preparati (Circolo e privilegi, non contano nel numero)" : "") +
        ". " + status + "."],
      ["Da usare (slot)", castsLeft + " su " + castsTotal + " lanci rimasti" +
        (usable.length ? " (" + usable.map((s) => s.left + "/" + s.total + " di " + s.level + "°").join(" · ") + ")" : "") +
        ". Ogni lancio consuma uno slot del livello dell'incantesimo o superiore; gli slot tornano tutti con un riposo lungo."],
      ["Come si calcola", "Dal manuale (SRD 5.2.1 / regole 2024): il numero di incantesimi preparati non si calcola con una formula sul Carisma, ma si legge nella colonna «Incantesimi preparati» della tabella Privilegi del druido: al livello " +
        c.level + " sono " + row.prepared +
        (c.level === 5 ? " (l'esempio del manuale per il 5° livello dice proprio sei incantesimi di 1° e 2° livello in qualsiasi combinazione)" : "") +
        ". La Saggezza (" + c.abilities.wis + ", modificatore " + signed(abilityMod(c.abilities.wis)) + ") serve per la CD " + c.spellSaveDc +
        " e il bonus di attacco " + signed(c.spellAttackBonus) + ", non per quanti ne prepari. " +
        "Attenzione alla vecchia formula delle regole 2014 (modificatore di Saggezza + livello da druido): per Hiril darebbe " +
        signed(abilityMod(c.abilities.wis)) + " + " + c.level + " = " + Math.max(1, abilityMod(c.abilities.wis) + c.level) +
        ", ma non è più la regola in uso: con il manuale 2024/SRD il numero è quello della tabella, cioè " + row.prepared + ". " +
        "Dopo un riposo lungo puoi sostituire un incantesimo preparato con un altro della lista."],
    ]) + "</h3></section>";
}
function spellsTab() {
  const c = C();
  const chaMod = abilityMod(c.abilities.wis);
  return '<div><div class="spell-stats">' +
    '<div class="stat-box">' + inlineText("Caratteristica da incantatore", c.spellAbility, 80, "spell-ability") +
    '<p class="label">Caratteristica da incantatore</p></div>' +
    '<div class="stat-box"><p class="val" style="margin:0">' + signed(chaMod) + '</p><p class="label">Modificatore</p></div>' +
    '<div class="stat-box">' + inlineNumber("CD tiro salvezza dell'incantesimo", c.spellSaveDc, 0, 99, "spell-dc", "num") +
    '<p class="label">CD tiro salvezza</p></div>' +
    '<div class="stat-box"><button type="button" class="val" aria-label="Tira attacco con incantesimo: 1d20 ' +
    signed(c.spellAttackBonus) + '" title="Attacco con incantesimo: tira 1d20 ' + signed(c.spellAttackBonus) +
    '" data-act="roll" data-arg="Attacco con incantesimo" data-bonus="' + c.spellAttackBonus + '">' +
    signed(c.spellAttackBonus) + '</button><p class="label">Bonus di attacco</p></div></div>' +
    spellSummary() +
    '<section class="slots-box" aria-label="Slot incantesimo"><h3 class="label">Slot incantesimo</h3>' +
    slotRows() + "</section>" + spellsSection() + "</div>";
}

/* ---------- Liste modificabili (privilegi, tratti, talenti, resistenze, armi) ---------- */
function listEditor(listKey, title, items, nameLabel, detailLabel, extraLabel, addLabel, emptyText, columns) {
  const editing = ui.listEditing && ui.listEditing.listKey === listKey ? ui.listEditing : null;
  let h = '<section class="pbox list-box" aria-label="' + esc(title) + '"><h3 class="plabel" style="display:flex;align-items:center;justify-content:center;gap:8px">' + esc(title) +
    (editing === null ? plusBtn("list-add", listKey, addLabel) : "") + "</h3>";
  if (columns && items.length) {
    h += '<div aria-hidden="true" style="margin-top:6px;display:none" class="list-cols-head"></div>';
  }
  if (editing !== null) {
    const d = ui.listDraft;
    h += '<form class="inline-form" data-form="list" data-arg="' + listKey + '"><div style="display:flex;flex-direction:column;gap:10px">' +
      '<div><label class="field-label" for="' + listKey + '-name">' + esc(nameLabel) + "</label>" +
      '<input class="field" id="' + listKey + '-name" aria-label="' + esc(nameLabel) + '" maxlength="160" value="' +
      esc(d.name) + '" data-draft="listDraft.name"></div>' +
      (detailLabel ? '<div><label class="field-label" for="' + listKey + '-detail">' + esc(detailLabel) + "</label>" +
        '<input class="field" id="' + listKey + '-detail" aria-label="' + esc(detailLabel) + '" maxlength="300" value="' +
        esc(d.detail) + '" data-draft="listDraft.detail"></div>' : "") +
      (extraLabel ? '<div><label class="field-label" for="' + listKey + '-extra">' + esc(extraLabel) + "</label>" +
        '<input class="field" id="' + listKey + '-extra" aria-label="' + esc(extraLabel) + '" maxlength="600" value="' +
        esc(d.extra) + '" data-draft="listDraft.extra"></div>' : "") +
      "</div>" +
      (ui.listError ? '<p class="form-error" role="alert">' + esc(ui.listError) + "</p>" : "") +
      '<div class="save-bar"><button type="submit" class="btn btn-red">' + icon("check", 15) + " Salva</button>" +
      '<button type="button" class="btn" data-act="list-cancel" data-arg="' + listKey + '">' + icon("x", 14) + " Annulla</button></div></form>";
  }
  if (items.length === 0 && editing === null) {
    h += '<p class="small muted" style="margin:4px 0 0;font-style:italic">' + esc(emptyText) + "</p>";
  }
  h += "<ul>" + items.map((item) =>
    '<li class="list-row"><div class="main"><p class="text"><span class="name">' + esc(item.name) + "</span>" +
    (item.detail ? '<span class="detail"> · ' + esc(item.detail) + "</span>" : "") +
    (item.extra ? '<span class="extra">' + esc(item.extra) + "</span>" : "") + "</p>" +
    '<button type="button" class="ghost-btn" aria-label="Modifica ' + esc(item.name) + '" title="Modifica ' + esc(item.name) +
    '" data-act="list-edit" data-arg="' + listKey + ":" + esc(item.id) + '">' + icon("pencil", 14) + "</button>" +
    '<button type="button" class="ghost-btn" aria-label="Elimina ' + esc(item.name) + '" title="Elimina ' + esc(item.name) +
    '" data-act="list-delete" data-arg="' + listKey + ":" + esc(item.id) + '">' + icon("trash", 14) + "</button></div>" +
    (ui.listConfirmDelete === listKey + ":" + item.id
      ? '<div class="confirm-inline"><span class="q">Eliminare «' + esc(item.name) + '»?</span>' +
        '<button type="button" class="btn btn-red" data-act="list-delete-confirm" data-arg="' + listKey + ":" + esc(item.id) + '">Sì, elimina</button>' +
        '<button type="button" class="btn" data-act="list-delete-cancel">Annulla</button></div>'
      : "") + "</li>").join("") + "</ul>";
  return h + "</section>";
}
function featuresTab() {
  const c = C();
  return '<div><h3 class="actions-section-title">Caratteristiche e tratti' + sectionHelp("Tratti", [["Privilegi di classe","capacità del druido sbloccate col livello."],["Tratti della specie","capacità del draconide: soffio, scurovisione, volo."],["Talenti","vantaggi speciali scelti o da background, come Sentinella."]]) + '</h3><div class="features-grid">' +
    listEditor("features", "Privilegi di classe", c.features, "Nome del privilegio", "Dettagli / note", null,
      "Aggiungi privilegio", "Nessun privilegio segnato: aggiungi il primo.") +
    listEditor("traits", "Tratti della specie", c.traits, "Nome del tratto", "Dettagli / usi", null,
      "Aggiungi tratto", "Nessun tratto segnato: aggiungi il primo.") +
    listEditor("feats", "Talenti", c.feats, "Nome del talento", "Dettagli / note", null,
      "Aggiungi talento", "Nessun talento segnato: aggiungi il primo.") +
    listEditor("resistances", "Resistenze e immunità", c.resistances, "Resistenza o immunità", "Fonte / note", null,
      "Aggiungi resistenza", "Nessuna resistenza segnata: aggiungi la prima.") +
    "</div></div>";
}

/* ---------- Scheda: tab Inventario (unico, con oggetti magici) ---------- */
function canonicalCategory(item) {
  const c = item.category;
  if (INVENTORY_CATEGORIES.includes(c)) return c;
  if (c === "Cavalcatura e accampamento") return "Accampamento e cavalcatura";
  if (c === "Strumenti ed esplorazione") return "Strumenti";
  if (/acqua santa|razioni/i.test(item.name)) return "Consumabili";
  if (c === "Generali") return /tenda/i.test(item.name) ? "Accampamento e cavalcatura" : "Strumenti";
  return "Altro";
}
function equipmentCategory(item) {
  if (/scudo|cotta|armatura|piastre|elmo/i.test(item.name)) return "Armi e armature";
  if (/pozione|gallette|razioni|acqua santa/i.test(item.name)) return "Consumabili";
  if (/corda|rampino|martello/i.test(item.name)) return "Strumenti";
  return "Altro";
}
function magicStateFor(item) {
  return C().magicItems.find((m) => m.id === item.id) || {
    id: item.id, attuned: item.defaultAttuned || false, bonusIncluded: true,
    chargesUsed: 0, note: item.defaultNote || "",
  };
}
function updateMagic(item, patch) {
  const next = Object.assign({}, magicStateFor(item), patch);
  const exists = C().magicItems.some((m) => m.id === item.id);
  savePatch({ magicItems: exists
    ? C().magicItems.map((m) => (m.id === item.id ? next : m))
    : C().magicItems.concat([next]) });
}
function inventoryRows() {
  const c = C();
  const magicItems = MAGIC_CATALOG.filter((i) => i.kind === "Oggetto magico");
  const magicNames = magicItems.map((i) => normalizeKey(i.name));
  const inventoryNames = new Set(c.inventory.map((i) => normalizeKey(i.name)));
  const isMagicDuplicate = (name) => {
    const n = normalizeKey(name);
    return magicNames.some((m) => n === m || n.startsWith(m) || m.startsWith(n));
  };
  const rows = []
    .concat(c.inventory.map((item) => ({ key: "inv-" + item.id, source: "inventory", item, category: canonicalCategory(item) })))
    .concat(c.equipment
      .filter((item) => !isMagicDuplicate(item.name) && !inventoryNames.has(normalizeKey(item.name)))
      .map((item) => ({ key: "eq-" + item.id, source: "equipment", item, category: equipmentCategory(item) })))
    .concat(magicItems.map((item) => ({ key: "magic-" + item.id, source: "magic", item, category: "Oggetti magici" })));
  const order = new Map(INVENTORY_CATEGORIES.map((cat, i) => [cat, i]));
  return rows.sort((a, b) =>
    (order.get(a.category) - order.get(b.category)) ||
    a.item.name.localeCompare(b.item.name, "it"));
}
function rowQuantity(row) {
  if (row.source === "inventory") return row.item.quantity;
  if (row.source === "equipment") {
    const m = row.item.detail.match(/(\d+)/);
    return m ? Number.parseInt(m[1], 10) : 1;
  }
  return 1;
}
function fmtMoney(value) {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded)
    : rounded.toFixed(2).replace(/0$/, "").replace(".", ",");
}
function switchToggle(label, pressed, act, arg) {
  return '<button type="button" class="switch" aria-pressed="' + pressed + '" data-act="' + act +
    '" data-arg="' + esc(arg) + '"><span class="track"><span class="knob"></span></span>' +
    esc(label) + ': <span class="yn">' + (pressed ? "sì" : "no") + "</span></button>";
}
function magicDetail(item) {
  const c = C();
  const st = magicStateFor(item);
  const chaMod = abilityMod(c.abilities.cha);
  const maxCharges = item.charges
    ? (item.charges.max === "carisma" ? Math.max(1, chaMod) : item.charges.max) : 0;
  const remaining = Math.max(0, maxCharges - st.chargesUsed);
  let h = '<div class="magic-detail"><p class="type">' + esc(item.typeLine) + "</p>" +
    '<p class="rarity">Rarità: ' + esc(item.rarity) + (item.attunement ? " · " + esc(item.attunement) : "") + "</p>" +
    '<p class="desc">' + esc(item.description) + "</p>" +
    (MAGIC_USAGE[item.id]
      ? '<p class="desc"><strong>Come si usa:</strong> ' + esc(MAGIC_USAGE[item.id]) + "</p>"
      : "");
  if (item.bonuses.length) {
    h += '<h4 class="bonus">Bonus ed effetti</h4><ul>' +
      item.bonuses.map((b) => "<li>" + esc(b) + "</li>").join("") + "</ul>";
  }
  if (item.maluses.length) {
    h += '<h4 class="malus">Malus</h4><ul>' +
      item.maluses.map((m) => "<li>" + esc(m) + "</li>").join("") + "</ul>";
  }
  if (item.charges) {
    let pipsHtml = '<span class="pips" role="group" aria-label="' + esc(item.charges.label) + ": " +
      remaining + " su " + maxCharges + ' rimaste">';
    for (let i = 0; i < maxCharges; i++) {
      const filled = i < remaining;
      pipsHtml += diamond(filled,
        item.charges.label + ": imposta a " + (filled ? i : i + 1) + " rimaste",
        "magic-charges", item.id + ":" + (maxCharges - (filled ? i : i + 1)), 14, false);
    }
    pipsHtml += '<span class="count" style="font-weight:600">' + remaining + "/" + maxCharges + "</span></span>";
    h += '<div class="charges-row"><p class="info"><strong>' + esc(item.charges.label) + "</strong>" +
      '<span class="sub">Si ricarica con un riposo ' + item.charges.recharge +
      (item.charges.max === "carisma" ? " · modificatore di Carisma " + signed(chaMod) : "") + ".</span></p>" +
      pipsHtml + "</div>";
  }
  h += '<div class="toggle-row">' +
    (item.attunement ? switchToggle("Sintonizzato", st.attuned, "magic-attuned", item.id) : "") +
    switchToggle("Bonus già incluso nella scheda", st.bonusIncluded, "magic-bonus", item.id) + "</div>";
  h += '<div style="margin-top:6px"><label class="field-label" for="magic-note-' + esc(item.id) + '">Nota</label>' +
    '<textarea class="field" id="magic-note-' + esc(item.id) + '" aria-label="Nota su ' + esc(item.name) +
    '" title="Nota — tocca per modificare" maxlength="1000" rows="' + (st.note.length > 90 ? 3 : 2) +
    '" placeholder="Appunti su questo oggetto…" data-commit="' + esc("magic-note:" + item.id) + '">' +
    esc(st.note) + "</textarea></div>";
  return h + "</div>";
}
function inventoryTab() {
  const c = C();
  const coins = c.coins;
  const chaMod = abilityMod(c.abilities.cha);
  const rows = inventoryRows();
  const q = ui.invQuery.trim().toLowerCase();
  const visible = rows.filter((row) => {
    if (ui.invFilter !== "Tutti" && row.category !== ui.invFilter) return false;
    if (!q) return true;
    const d = itemDescription(row.item.name);
    const haystack = (row.item.name + " " + row.category + " " +
      (d ? d.title + " " + d.desc + " " + d.uso : "")).toLowerCase();
    return haystack.includes(q);
  });
  const countFor = (cat) => cat === "Tutti" ? rows.length : rows.filter((r) => r.category === cat).length;
  const visibleGroups = INVENTORY_CATEGORIES.map((category) => ({
    category,
    rows: visible.filter((row) => row.category === category),
  })).filter((group) => group.rows.length > 0);
  const coin = (key, abbr, label, prominent) =>
    '<label class="coin' + (prominent ? " prominent" : "") + '"><span class="abbr">' + abbr + "</span>" +
    '<input aria-label="' + esc(label) + '" title="' + esc(label) + ' — tocca per modificare" type="text" inputmode="numeric" value="' +
    fmt(coins[key]) + '" data-commit="coin:' + key + '"></label>';
  let h = '<section class="inventory" aria-label="Inventario">' +
    searchFilterHeading("inventario", "inventario",
      '<h2 class="inventory-title">Inventario' +
        sectionHelp("Inventario", [["Inventario","tutto ciò che porti: armi, armature, oggetti magici e consumabili."],["Sintonizzazione","alcuni oggetti magici vanno sintonizzati per usarne i poteri (massimo 3)."],["Monete","10 monete d'argento = 1 d'oro; 10 di rame = 1 d'argento."]]) +
        "</h2>",
      '<div class="inv-toolbar" style="flex:1"><label class="search-wrap">' + icon("search", 15) +
        '<input class="search-input" type="search" aria-label="Cerca un oggetto nell\'inventario" placeholder="Cerca un oggetto…" value="' +
        esc(ui.invQuery) + '" data-search="invQuery"></label></div>', 
      '<div class="inv-filters" role="group" aria-label="Filtra l\'inventario per categoria">' +
        ["Tutti"].concat(INVENTORY_CATEGORIES).map((cat) =>
          '<button type="button" class="inv-filter' + (ui.invFilter === cat ? " active" : "") +
          '" aria-pressed="' + (ui.invFilter === cat) + '" data-act="inv-filter" data-arg="' + esc(cat) + '">' +
          esc(cat) + ' <span class="n">(' + countFor(cat) + ")</span></button>").join("") + "</div>",
      { forceOpen: !!ui.invQuery, filtersAlwaysOpen: true, active: ui.invFilter !== "Tutti", add: plusBtn("inv-add", "", "Aggiungi oggetto") }) +
    '<section class="coins" aria-label="Monete"><div class="coins-gold">' +
    coin("gold", "MO", "Monete d'oro", true) +
    '<span class="gold-label">monete d\'oro</span></div><div class="others">' +
    '<div>' + coin("platinum", "MP", "Monete di platino") + '<p class="coin-name">Platino</p></div>' +
    '<div>' + coin("electrum", "ME", "Monete di electrum") + '<p class="coin-name">Electrum</p></div>' +
    '<div>' + coin("silver", "MA", "Monete d'argento") + '<p class="coin-name">Argento</p></div>' +
    '<div>' + coin("copper", "MR", "Monete di rame") + '<p class="coin-name">Rame</p></div>' +
    "</div></section>" +
    '<p class="inv-summary" role="status"><span>Oggetti mostrati: <strong>' + visible.length + "</strong> di " + rows.length +
    '</span><span class="inv-summary-cat">' + esc(ui.invFilter === "Tutti" ? "Tutte le categorie" : ui.invFilter) + "</span></p>";
  if (visible.length === 0) {
    h += '<p class="center muted" style="padding:16px 0;font-size:14.5px">Nessun oggetto' +
      (ui.invFilter !== "Tutti" ? " in «" + esc(ui.invFilter) + "»" : "") +
      (q ? " per «" + esc(ui.invQuery.trim()) + "»" : "") + ".</p>";
  }
  h += '<div class="inv-groups">' + visibleGroups.map((group) =>
    '<section class="inv-group" aria-label="' + esc(group.category) + '">' +
    '<h3 class="inv-group-title"><span>' + esc(group.category) + '</span><span class="inv-group-count">' +
    group.rows.length + (group.rows.length === 1 ? " oggetto" : " oggetti") + "</span></h3>" +
    '<ul class="inv-list">' + group.rows.map((row, rowIndex) => {
    const name = row.item.name;
    const quantity = rowQuantity(row);
    const isPlate = /armatura a piastre/i.test(name);
    const description = row.source === "magic" ? null : itemDescription(name);
    const open = ui.invOpen === row.key;
    const magicState = row.source === "magic" ? magicStateFor(row.item) : null;
    const maxCharges = row.source === "magic" && row.item.charges
      ? (row.item.charges.max === "carisma" ? Math.max(1, chaMod) : row.item.charges.max) : 0;
    const noteValue = row.source === "inventory" ? row.item.note
      : row.source === "equipment" ? row.item.extra : (magicState ? magicState.note : "");
    let rowHtml = '<li class="inv-row' + (rowIndex % 2 === 1 ? " alt" : "") + '"><div class="inv-flex">';
    rowHtml += '<div class="inv-name-wrap">' +
      (row.source === "magic" ? '<span class="gem">' + icon("gem", 15) + "</span>" : "") +
      '<div class="inv-name-col">';
    if (row.source === "magic") {
      rowHtml += '<button type="button" class="inv-name-btn" aria-expanded="' + open +
        '" aria-label="' + (open ? "Chiudi" : "Apri") + " la scheda di " + esc(name) +
        '" data-act="inv-open" data-arg="' + esc(row.key) + '"><span class="inv-item-name">' + esc(name) + "</span>" +
        '<span style="display:inline-flex;transition:transform .15s;' + (open ? "transform:rotate(180deg)" : "") + '">' +
        icon("chevron", 16) + "</span></button>";
    } else {
      rowHtml += '<span class="inv-name-edit">' +
        inlineText("Nome dell'oggetto " + name, name, 160,
          "inv-name:" + row.source + ":" + row.item.id, "inv-item-name", true) +
        '<button type="button" class="icon-btn" aria-expanded="' + open +
        '" aria-label="' + (open ? "Chiudi" : "Apri") + " la descrizione di " + esc(name) +
        '" title="Descrizione dal manuale: ' + esc(name) + '" data-act="inv-open" data-arg="' +
        esc(row.key) + '"><span style="display:inline-flex;transition:transform .15s;' +
        (open ? "transform:rotate(180deg)" : "") + '">' + icon("chevron", 17) + "</span></button></span>";
    }
    const detailText = [
      row.source === "magic" ? row.item.rarity : "",
      row.source === "magic" && row.item.charges && magicState
        ? "cariche " + Math.max(0, maxCharges - magicState.chargesUsed) + "/" + maxCharges : "",
      isPlate ? "CA base 18 · pesante · Forza 15" : "",
    ].filter(Boolean).join(" · ");
    if (detailText) rowHtml += '<span class="inv-cat">' + esc(detailText) + "</span>";
    rowHtml += "</div></div>";
    rowHtml += '<div class="inv-qty"><span class="label">Quantità</span>' +
      (row.source === "magic"
        ? '<span style="font-size:16px;font-weight:700;color:#1a1a1a">×1</span>'
        : '<span class="qty-box">' +
          '<button type="button" aria-label="Diminuisci la quantità di ' + esc(name) + '" data-act="inv-qty" data-arg="' +
          esc(row.source + ":" + row.item.id + ":-1") + '"' + (quantity <= 0 ? " disabled" : "") + ">" + icon("minus", 14) + "</button>" +
          inlineNumber("Quantità di " + name, quantity, 0, 99999, "inv-qty-value:" + row.source + ":" + row.item.id) +
          '<button type="button" aria-label="Aumenta la quantità di ' + esc(name) + '" data-act="inv-qty" data-arg="' +
          esc(row.source + ":" + row.item.id + ":1") + '">' + icon("plus", 14) + "</button></span>") + "</div>";
    rowHtml += '<div class="inv-value"><span class="label">Valore unitario</span>' +
      (row.source === "inventory"
        ? '<span style="display:inline-flex;align-items:center">' +
          '<span class="decimal"><input aria-label="Valore unitario in monete d\'oro di ' + esc(name) +
          '" title="Valore unitario in monete d\'oro di ' + esc(name) + ' — tocca per modificare" type="text" inputmode="decimal" value="' +
          fmtMoney(row.item.unitGold) + '" data-commit="' + esc("inv-gold:" + row.item.id) + '"><span class="suffix">mo</span></span>' +
          '<span class="decimal"><input aria-label="Valore unitario in monete d\'argento di ' + esc(name) +
          '" title="Valore unitario in monete d\'argento di ' + esc(name) + ' — tocca per modificare" type="text" inputmode="decimal" value="' +
          fmtMoney(row.item.unitSilver) + '" data-commit="' + esc("inv-silver:" + row.item.id) + '"><span class="suffix">ma</span></span></span>'
        : '<span style="font-size:15px;font-weight:600;color:#555">—</span>') + "</div>";
    rowHtml += '<div class="inv-state">';
    if (row.source === "magic") {
      rowHtml += row.item.attunement && magicState
        ? '<button type="button" class="state-toggle' + (magicState.attuned ? " on" : "") +
          '" aria-pressed="' + magicState.attuned + '" aria-label="Sintonizzato" data-act="magic-attuned" data-arg="' +
          esc(row.item.id) + '">' + (magicState.attuned ? icon("check", 12) : "") + "Sintonizzato</button>"
        : '<span style="font-size:15px;font-weight:600;color:#555">—</span>';
    } else {
      rowHtml += '<button type="button" class="state-toggle' + (row.item.equipped ? " on" : "") +
        '" aria-pressed="' + row.item.equipped + '" aria-label="' + (isPlate ? "Indossata" : "Indossato") +
        '" data-act="inv-equipped" data-arg="' + esc(row.source + ":" + row.item.id) + '">' +
        (row.item.equipped ? icon("check", 12) : "") + (isPlate ? "Indossata" : "Indossato") + "</button>";
    }
    rowHtml += "</div>";
    rowHtml += '<div class="inv-note"><span class="label inv-note-label">Note</span>' +
      (row.source === "magic"
        ? '<span class="magic-note" title="' + esc(noteValue) + '">' + esc(noteValue || "Scheda completa: tocca il nome") + "</span>"
        : '<textarea aria-label="Note su ' + esc(name) + '" title="Note — tocca per modificare" maxlength="600" rows="6" placeholder="Note…" data-commit="' + esc("inv-note:" + row.source + ":" + row.item.id) + '">' +
          esc(noteValue) + "</textarea>") + "</div>";
    rowHtml += '<div class="inv-delete">' +
      (row.source !== "magic"
        ? '<button type="button" aria-label="Elimina ' + esc(name) + ' dall\'inventario" title="Elimina ' + esc(name) +
          '" data-act="inv-delete" data-arg="' + esc(row.key) + '">' + icon("trash", 17) + "</button>"
        : "") + "</div></div>";
    if (ui.invConfirmDelete === row.key && row.source !== "magic") {
      rowHtml += '<div class="confirm-inline"><span class="q">Eliminare «' + esc(name) + '»?</span>' +
        '<button type="button" class="btn btn-red" data-act="inv-delete-confirm" data-arg="' +
        esc(row.source + ":" + row.item.id) + '">Sì, elimina</button>' +
        '<button type="button" class="btn" data-act="inv-delete-cancel">Annulla</button></div>';
    }
    if (open && row.source === "magic") rowHtml += magicDetail(row.item);
    if (open && row.source !== "magic") {
      if (description) {
        rowHtml += '<div class="magic-detail"><p class="type">' + esc(description.type) + "</p>" +
          '<p class="desc">' + esc(description.desc) + "</p>" +
          '<p class="desc"><strong>Come si usa:</strong> ' + esc(description.uso) + "</p>" +
          '<p class="small muted" style="margin-top:8px">' + esc(description.facts) +
          " · Descrizione dal manuale SRD 5.2.1</p>" +
          (isPlate
            ? '<p class="small muted">La CA in scheda resta ' + c.armorClass +
              (c.armorNote ? " (" + esc(c.armorNote) + ")" : "") +
              ": segnare «Indossata» non la cambia automaticamente.</p>"
            : "") + "</div>";
      } else {
        rowHtml += '<div class="magic-detail"><p class="desc" style="margin-top:0">' +
          "Nessuna descrizione dal manuale per «" + esc(name) + "»: è un oggetto aggiunto a mano. " +
          "Scrivi cosa fa e come si usa nel campo Note di questa riga.</p></div>";
      }
    }
    return rowHtml + "</li>";
    }).join("") + "</ul></section>").join("") + "</div>";
  if (ui.invAdding) {
    const d = ui.invDraft;
    h += '<form class="inline-form" data-form="inventory-add" style="margin-top:12px"><div class="form-grid two">' +
      '<div><label class="field-label" for="inv-new-name">Nome dell\'oggetto</label>' +
      '<input class="field" id="inv-new-name" aria-label="Nome del nuovo oggetto" maxlength="160" value="' +
      esc(d.name) + '" data-draft="invDraft.name"></div>' +
      '<div><label class="field-label" for="inv-new-category">Categoria</label>' +
      '<select class="field" id="inv-new-category" aria-label="Categoria del nuovo oggetto" data-draft="invDraft.category">' +
      INVENTORY_CATEGORIES.map((cat) => '<option value="' + esc(cat) + '"' +
        (d.category === cat ? " selected" : "") + ">" + esc(cat) + "</option>").join("") + "</select></div>" +
      '<div><label class="field-label" for="inv-new-qty">Quantità</label>' +
      '<input class="field" id="inv-new-qty" aria-label="Quantità del nuovo oggetto" type="number" inputmode="numeric" min="0" max="99999" value="' +
      esc(d.quantity) + '" data-draft="invDraft.quantity"></div>' +
      '<div class="form-grid two" style="gap:8px">' +
      '<div><label class="field-label" for="inv-new-gold">Valore unitario (mo)</label>' +
      '<input class="field" id="inv-new-gold" aria-label="Valore unitario in monete d\'oro" type="text" inputmode="decimal" placeholder="0" value="' +
      esc(d.gold) + '" data-draft="invDraft.gold"></div>' +
      '<div><label class="field-label" for="inv-new-silver">Valore unitario (ma)</label>' +
      '<input class="field" id="inv-new-silver" aria-label="Valore unitario in monete d\'argento" type="text" inputmode="decimal" placeholder="0" value="' +
      esc(d.silver) + '" data-draft="invDraft.silver"></div></div>' +
      '<div style="grid-column:1/-1"><label class="field-label" for="inv-new-note">Note</label>' +
      '<input class="field" id="inv-new-note" aria-label="Note sul nuovo oggetto" maxlength="600" value="' +
      esc(d.note) + '" data-draft="invDraft.note"></div></div>' +
      (ui.invError ? '<p class="form-error" role="alert">' + esc(ui.invError) + "</p>" : "") +
      '<div class="save-bar"><button type="submit" class="btn btn-red">' + icon("check", 14) + " Aggiungi all'inventario</button>" +
      '<button type="button" class="btn" data-act="inv-add-cancel">' + icon("x", 14) + " Annulla</button></div></form>";
  } else {

  }
  return h + "</section>";
}

/* ---------- Scheda: tab Background e titolo ---------- */
function titleField(label, value, commit, rows, placeholder) {
  const cls = "field";
  return '<div><span class="field-label">' + esc(label) + "</span>" +
    (rows
      ? '<textarea class="' + cls + '" aria-label="' + esc(label) + '" title="' + esc(label) +
        ' — tocca per modificare" rows="' + rows + '" placeholder="' + esc(placeholder || "") +
        '" data-commit="' + esc(commit) + '">' + esc(value) + "</textarea>"
      : '<input class="' + cls + '" aria-label="' + esc(label) + '" title="' + esc(label) +
        ' — tocca per modificare" placeholder="' + esc(placeholder || "") + '" value="' + esc(value) +
        '" data-commit="' + esc(commit) + '">') + "</div>";
}
function titleSection() {
  const title = C().title;
  let h = '<section class="title-section" aria-label="Titolo di Hiril"><h3>Titolo</h3>' +
    inlineText("Titolo completo", title.full, 160, "title:full", "title-full", true) +
    '<div class="title-grid">' +
    titleField("Affisso (prefisso)", title.prefix, "title:prefix") +
    titleField("Suffisso", title.suffix, "title:suffix") +
    titleField("Bonus" + (title.prefix ? " (" + title.prefix + ")" : ""), title.prefixEffect, "title:prefixEffect", 3) +
    titleField("Malus" + (title.suffix ? " (" + title.suffix + ")" : ""), title.suffixEffect, "title:suffixEffect", 3) +
    "</div>" +
    '<div style="margin-top:10px">' +
    titleField("Descrizione del titolo", title.description, "title:description", 2, "Origine e significato del titolo…") +
    "</div>" +
    '<div class="title-history"><div class="head"><h4 class="label" style="font-size:11px">Storico dei titoli' +
    (title.history.length ? " (" + title.history.length + ")" : "") + "</h4>" +
    '<button type="button" class="btn" data-act="title-archive">' + icon("plus", 13) + " Archivia il titolo attuale</button></div>";
  if (title.history.length === 0) {
    h += '<p class="small muted" style="margin:4px 0 0">Nessun titolo precedente: quando il titolo cambia, archivia qui quello attuale.</p>';
  } else {
    h += "<ul>" + title.history.map((entry) =>
      "<li><div style=\"display:flex;flex-wrap:wrap;align-items:center;gap:8px\">" +
      '<span style="flex:1;min-width:0;font-size:15px;font-weight:600">' + esc(entry.full || "Titolo senza nome") + "</span>" +
      '<button type="button" class="btn btn-outline-red" data-act="title-use" data-arg="' + esc(entry.id) + '">Usa questo titolo</button>' +
      '<button type="button" class="ghost-btn" aria-label="Elimina dallo storico il titolo ' + esc(entry.full || "senza nome") +
      '" title="Elimina dallo storico" data-act="title-delete" data-arg="' + esc(entry.id) + '">' + icon("trash", 14) + "</button></div>" +
      (ui.titleConfirmDelete === entry.id
        ? '<div class="confirm-inline"><span class="q">Eliminare «' + esc(entry.full || "questo titolo") + '» dallo storico?</span>' +
          '<button type="button" class="btn btn-red" data-act="title-delete-confirm" data-arg="' + esc(entry.id) + '">Sì, elimina</button>' +
          '<button type="button" class="btn" data-act="title-delete-cancel">Annulla</button></div>'
        : "") +
      '<div class="title-grid" style="margin-top:6px">' +
      titleField("Titolo completo (storico)", entry.full, "title-history:" + entry.id + ":full") +
      titleField("Nota (storico)", entry.note, "title-history:" + entry.id + ":note", 0, "Quando e perché è cambiato…") +
      titleField("Affisso (storico)", entry.prefix, "title-history:" + entry.id + ":prefix") +
      titleField("Suffisso (storico)", entry.suffix, "title-history:" + entry.id + ":suffix") +
      titleField("Bonus (storico)", entry.bonus, "title-history:" + entry.id + ":bonus", 2) +
      titleField("Malus (storico)", entry.malus, "title-history:" + entry.id + ":malus", 2) +
      "</div>" +
      '<div style="margin-top:8px">' +
      titleField("Descrizione (storico)", entry.description, "title-history:" + entry.id + ":description", 2) +
      "</div></li>").join("") + "</ul>";
  }
  return h + "</div></section>";
}
function backgroundTab() {
  const c = C();
  const field = (label, commit, value, maxLength) =>
    '<div class="bg-field"><p class="label">' + esc(label) + "</p>" +
    inlineText(label, value, maxLength, commit, "", true) + "</div>";
  return '<div class="background-grid">' +
    '<img class="portrait" src="' + esc(window.HIRIL_ASSETS.ritratto) + '" alt="' + esc(c.title.full) +
    ' in armatura, spada luminosa levata e gemma solare nell\'orbita">' +
    '<div style="min-width:0">' + titleSection() +
    '<div class="bg-fields" style="margin-top:8px">' +
    field("Nome del personaggio", "bg:name", c.name, 120) +
    field("Specie", "bg:species", c.species, 120) +
    field("Background", "bg:background", c.background, 120) +
    field("Classe", "bg:className", c.className, 120) +
    field("Sottoclasse", "bg:subclass", c.subclass, 160) +
    field("Allineamento", "bg:alignment", c.alignment, 120) +
    field("Taglia", "bg:size", c.size, 60) +
    field("Divinità", "bg:deity", c.deity || "", 200) +
    "</div>" +
    '<div style="margin-top:12px"><p class="label">Aspetto</p>' +
    '<textarea class="field" aria-label="Aspetto e descrizione" title="Aspetto e descrizione — tocca per modificare" rows="5" maxlength="4000" data-commit="appearance">' +
    esc(c.appearance) + "</textarea></div>" +
    '<button type="button" class="btn btn-outline-red" style="margin-top:12px" data-act="open-manage">' +
    icon("pencil", 13) + " Gestisci tutta la scheda</button>" +
    "</div></div>";
}
/* ---------- Famiglio: Compagno Selvatico (Trova cavalcatura, liv. 5) ---------- */
const FAMILIAR_BONUS = {
  celestiale: { name: "Tocco guaritore",
    text: "Azione bonus (ricarica dopo un riposo lungo): una creatura entro 1,5 m recupera 2d8 + livello dello slot PF." },
  folletto: { name: "Passo fatato",
    text: "Azione bonus (ricarica dopo un riposo lungo): la cavalcatura si teletrasporta con il cavaliere in uno spazio libero entro 18 m." },
  immondo: { name: "Sguardo letale",
    text: "Azione bonus (ricarica dopo un riposo lungo): una creatura entro 18 m che la cavalcatura vede tira su Saggezza contro la CD incantesimi di Hiril o è Spaventata fino alla fine del suo prossimo turno." },
};
const FAMILIAR_FORMS = [
  { form: "Cavallo da guerra", speed: "18 m" },
  { form: "Cavallo da tiro", speed: "12 m" },
  { form: "Alce", speed: "18 m" },
  { form: "Cammello", speed: "15 m" },
  { form: "Lupo feroce", speed: "15 m" },
  { form: "Orso bruno", speed: "12 m" },
];
function familiarTab() {
  const c = C(), r = R();
  const fam = c.familiar || defaultFamiliar();
  const slots = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5];
  const bonus = FAMILIAR_BONUS[fam.creatureType];
  const displayName = fam.name.trim() || "Cavalcatura ultraterrena";
  const field = (label, inner) => '<div><p class="label" style="font-size:11px">' + label + "</p>" + inner + "</div>";
  let h = '<div class="familiar">';
  h += '<section class="fam-state" aria-label="Stato del famiglio"><h3>' + icon("sparkles", 17) +
    " Compagno Selvatico — " + esc(displayName) + sectionHelp("Famiglio", [["Compagno Selvatico","evocazione del druido dal livello 5: 1 lancio gratuito per riposo lungo, poi consuma uno slot."],["Valori","CA 10 + livello dello slot; PF 5 + 10 per livello dello slot."]]) +
    ' <span class="fam-badge' + (fam.summoned ? " on" : "") + '">' +
    (fam.summoned ? "Evocato" : "Non evocato") + "</span></h3>" +
    '<p>Con <strong>Compagno Selvatico</strong>, <strong>Trova Famiglio</strong> è ' +
    "<strong>sempre preparato</strong> (privilegio Compagno Selvatico, SRD 5.2.1). " +
    "Nome, forma e tipo restano modificabili qui sotto.</p>" +
    '<div class="fam-controls"><label class="fam-slot">Slot per evocarla ' +
    '<select aria-label="Livello dello slot usato per evocare la cavalcatura" data-commit="familiar-slot">' +
    [2, 3, 4, 5].map((lvl) => '<option value="' + lvl + '"' + (fam.slotLevel === lvl ? " selected" : "") +
      ">" + lvl + "° livello (" + (slots[lvl - 1] || 0) + " rimasti)</option>").join("") +
    "</select></label>" +
    (fam.summoned
      ? '<button type="button" class="btn btn-outline-red" data-act="familiar-dismiss">Segna scomparsa</button>'
      : '<button type="button" class="btn btn-red" data-act="familiar-summon">Evoca (consuma lo slot)</button>') +
    '<button type="button" class="btn" data-act="familiar-base">Valori base slot ' + fam.slotLevel + "°</button></div>" +
    (ui.familiarNotice ? '<p role="status" class="fam-notice">' + esc(ui.familiarNotice) + "</p>" : "") +
    "</section>";

  h += '<section class="fam-sheet" aria-label="Scheda del destriero">' +
    '<p class="label" style="font-size:11px">Forma a scelta rapida</p><div class="chip-row" style="margin:6px 0">' +
    FAMILIAR_FORMS.map((preset) =>
      '<button type="button" class="chip' + (fam.form === preset.form ? " active" : "") +
      '" aria-pressed="' + (fam.form === preset.form) + '" data-act="familiar-form" data-arg="' +
      esc(preset.form) + '">' + esc(preset.form) + "</button>").join("") + "</div>" +
    '<p class="small muted">L\'aspetto è a scelta; CA (10 + slot) e PF (5 + 10 × slot) sono quelli della cavalcatura ultraterrena.</p>' +
    '<div class="fam-image-row">' +
    (fam.image
      ? '<img class="fam-image" src="' + esc(safeImageDataUrl(fam.image)) + '" alt="Immagine di ' + esc(displayName) + '">'
      : '<p class="small muted">Nessuna immagine del destriero: caricala dal dispositivo.</p>') +
    '<span class="sessione-btns"><label class="btn btn-outline-red file-btn">' +
    (fam.image ? "Sostituisci immagine" : "Carica immagine") +
    '<input type="file" accept="image/*" aria-label="Carica l\'immagine del destriero" hidden data-familiar-file></label>' +
    (fam.image ? '<button type="button" class="btn" data-act="familiar-image-remove">Rimuovi immagine</button>' : "") +
    "</span></div>" +
    '<div class="fam-grid3">' +
    field("Nome", inlineText("Nome del destriero", fam.name, 120, "familiar-name", "fam-input", true)) +
    field("Forma scelta", inlineText("Forma del destriero, per esempio cavallo o lupo feroce", fam.form, 120, "familiar-form", "fam-input", true)) +
    '<div><label class="label" style="font-size:11px" for="fam-type">Tipo di creatura</label>' +
    '<select id="fam-type" aria-label="Tipo di creatura del destriero" data-commit="familiar-type">' +
    '<option value=""' + (fam.creatureType === "" ? " selected" : "") + ">Da scegliere</option>" +
    ["celestiale", "folletto", "immondo"].map((t) =>
      '<option value="' + t + '"' + (fam.creatureType === t ? " selected" : "") + ">" +
      t.charAt(0).toUpperCase() + t.slice(1) + "</option>").join("") +
    "</select></div></div>";

  h += '<div class="fam-grid4">' +
    '<div class="stat-box">' + inlineNumber("Classe Armatura del destriero", fam.armorClass, 0, 99, "familiar-ca", "fam-big") +
    '<p class="label">Classe Armatura</p></div>' +
    '<div class="stat-box"><p class="fam-hp">' +
    inlineNumber("Punti Ferita attuali del destriero", fam.hpCurrent, 0, 999, "familiar-hp", "fam-big") +
    '<span aria-hidden="true" style="color:#9a9a9a">/</span>' +
    inlineNumber("Punti Ferita massimi del destriero", fam.hpMax, 1, 999, "familiar-hpmax", "fam-mid") +
    '</p><p class="label">' + icon("heart", 12) + ' Punti Ferita</p><span class="fam-hp-btns">' +
    [-5, -1, 1, 5].map((d) => '<button type="button" class="lay-btn" aria-label="' +
      (d < 0 ? "Danni " : "Guarigione ") + Math.abs(d) + ' PF al destriero" data-act="familiar-hp-delta" data-arg="' +
      d + '">' + (d > 0 ? "+" + d : "−" + Math.abs(d)) + "</button>").join("") +
    "</span></div>" +
    '<div class="stat-box">' + inlineText("Velocità del destriero", fam.speed, 80, "familiar-speed", "fam-speed") +
    '<p class="label">Velocità</p></div>' +
    '<div class="stat-box"><button type="button" class="fam-init" aria-label="Tira iniziativa del destriero: 1d20 ' +
    signed(c.initiative) + ', stessa iniziativa di Hiril" data-act="roll" data-arg="' +
    esc("Iniziativa: " + displayName) + '" data-bonus="' + c.initiative + '">' +
    icon("dices", 16) + " " + signed(c.initiative) + '</button><p class="label">Iniziativa (come Hiril)</p></div></div>';

  h += '<div class="fam-abilities">' + ABILITIES.map((a) => {
    const score = fam.abilities[a.key];
    const mod = abilityMod(score);
    return '<div class="stat-box"><p class="label" style="font-size:10px">' + a.name + "</p>" +
      '<button type="button" class="fam-mod" aria-label="Tira una prova di ' + a.name +
      " del destriero: 1d20 " + signed(mod) + '" data-act="roll" data-arg="' +
      esc(displayName + ": prova di " + a.name) + '" data-bonus="' + mod + '">' + signed(mod) + "</button>" +
      inlineNumber("Punteggio di " + a.name + " del destriero", score, 1, 40, "familiar-ability:" + a.key, "fam-score") +
      "</div>";
  }).join("") + "</div>";

  h += '<div style="margin-top:12px"><p class="label" style="font-size:11px">Sensi e legame telepatico</p>' +
    inlineText("Sensi del destriero e legame telepatico", fam.senses, 300, "familiar-senses", "fam-input", true) + "</div>";

  const area = (label, key, value) =>
    '<div><label class="label" style="font-size:11px" for="fam-' + key + '">' + label + "</label>" +
    '<textarea class="field fam-area" id="fam-' + key + '" aria-label="' + label +
    '" maxlength="2000" rows="3" data-commit="familiar-' + key + '">' + esc(value) + "</textarea></div>";
  h += '<div class="fam-areas">' + area("Tratti", "traits", fam.traits) +
    area("Azioni e attacchi", "actions", fam.actions) + "</div>";

  h += '<div class="fam-bonus"><div class="info"><p class="name">' +
    (bonus ? "Azione bonus: " + bonus.name : "Azione bonus speciale") + '</p><p class="desc">' +
    esc(bonus ? bonus.text :
      "Scegli il tipo di creatura: celestiale, folletto e immondo hanno un'azione bonus diversa, che si ricarica dopo un riposo lungo.") +
    "</p></div>" +
    diamond(!fam.bonusActionUsed, fam.bonusActionUsed
      ? "Azione bonus del famiglio usata: tocca per ripristinarla"
      : "Azione bonus del famiglio disponibile: tocca per segnarla usata",
      "familiar-bonus", "", 14, false) +
    '<span class="small" style="color:#555">' + (fam.bonusActionUsed ? "usata" : "disponibile") + "</span>" +
    '<span class="small" style="color:#555">' + icon("moon", 13) + " ricarica: riposo lungo</span></div>";

  h += '<div style="margin-top:12px">' + area("Note sul destriero", "notes", fam.notes) + "</div></section>";

  h += '<section class="fam-rules" aria-label="Regole di Compagno Selvatico">' +
    '<h3 class="actions-section-title">Come funziona (riassunto)</h3><ul>' +
    "<li><strong>Evocazione:</strong> azione, gittata 9 m, componenti V e S. Appare in uno spazio libero entro gittata come animale Grande a tua scelta; se ne hai già una evocata, la nuova la sostituisce. Non più di una alla volta.</li>" +
    "<li><strong>Valori base:</strong> CA 10 + livello dello slot, PF 5 + 10 per livello dello slot, velocità 18 m (volo 18 m solo con slot di 4° livello o superiore).</li>" +
    "<li><strong>Legame:</strong> telepatia entro 1,5 km solo con te; obbedisce ai tuoi comandi ed è un alleato per te e per i tuoi compagni.</li>" +
    "<li><strong>Combattimento:</strong> stessa iniziativa di Hiril; in sella la guidi come cavalcatura controllata. Se Hiril è Incapacitata, agisce subito dopo di lui, indipendente, proteggendolo.</li>" +
    "<li><strong>Scomparsa:</strong> a 0 PF o se Hiril muore, scompare lasciando gli oggetti che indossava o trasportava. Richiamarla richiede un nuovo lancio: puoi scegliere la stessa cavalcatura o una diversa.</li>" +
    "<li><strong>Schianto ultraterreno:</strong> colpisce con il bonus di attacco con incantesimo di Hiril (" +
    signed(c.spellAttackBonus) + "), portata 1,5 m, danni 1d8 + livello dello slot del tipo legato alla creatura scelta.</li></ul>" +
    '<button type="button" class="btn btn-outline-red" aria-label="Tira per colpire con lo Schianto ultraterreno del destriero: 1d20 ' +
    signed(c.spellAttackBonus) + '" data-act="roll" data-arg="' + esc("Schianto ultraterreno: " + displayName) +
    '" data-bonus="' + c.spellAttackBonus + '">' + icon("dices", 14) +
    " Tira Schianto ultraterreno " + signed(c.spellAttackBonus) + "</button>" +
    '<button type="button" class="btn" style="margin-left:8px" aria-label="Tira i danni dello Schianto ultraterreno del destriero: 1d8 + ' +
    fam.slotLevel + '" data-act="damage-roll" data-arg="' + esc("Danni Schianto ultraterreno: " + displayName) +
    '" data-damage="1d8 + ' + fam.slotLevel + '">' + icon("dices", 14) +
    " Danni 1d8 + " + fam.slotLevel + "</button></section>";
  return h + "</div>";
}
function saveFamiliar(patch, notice) {
  const fam = Object.assign({}, C().familiar || defaultFamiliar(), patch);
  if (notice !== undefined) ui.familiarNotice = notice;
  savePatch({ familiar: fam });
}

/* Tab Riposi: riposo breve e riposo lungo spiegati e funzionanti, con lo
   stato attuale delle risorse. Stessi effetti dei vecchi pulsanti. */
function restsTab() {
  const c = C(), r = R();
  const row = progressionFor(c.level);
  const conMod = abilityMod(c.abilities.con);
  const slotsNow = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5];
  const slotsText = row.slots
    .map((max, i) => (max > 0 ? (i + 1) + "° " + (slotsNow[i] || 0) + "/" + max : null))
    .filter(Boolean).join(" · ");
  let h = '<div class="rest-grid rests-grid">';
  h += '<h3 class="actions-section-title rests-head">Riposi' + sectionHelp("Riposi", [["Riposo breve","1 ora: spendi Dadi Vita per guarire e recuperi alcune risorse."],["Riposo lungo","8 ore: PF pieni, slot e risorse ripristinati, metà Dadi Vita recuperati."],["Dadi Vita","dadi da spendere nel riposo breve: dado + Costituzione in PF."]]) + '</h3><section class="rest-card" aria-label="Riposo breve">' +
    '<h3 class="rest-title">' + icon("flame", 17) + ' Riposo breve <span class="rest-dur">1 ora</span></h3>' +
    '<ul class="rest-list">' +
    "<li>Puoi spendere Dadi Vita (" + esc(c.hitDice) + "): ciascuno restituisce 1d10 " +
    signed(conMod) + " di Costituzione in Punti Ferita. Segna la guarigione nel box Punti Ferita qui sopra.</li>" +
    "<li>Recuperi 1 uso di Forma Selvatica.</li>" +
    "<li>Si ricaricano le cariche degli oggetti che si ripristinano con un riposo breve.</li></ul>" +
    '<p class="rest-status">Ora: PF ' + r.hpCurrent + "/" + r.hpMax +
    (r.hpTemp > 0 ? " (+" + r.hpTemp + " temporanei)" : "") +
    " · Forma Selvatica " + r.channelDivinity + "/" + row.channel + "</p>" +
    '<button type="button" class="btn btn-outline-red rest-btn" data-act="short-rest" ' +
    'aria-label="Riposo breve: recuperi 1 uso di Forma Selvatica e le cariche da riposo breve">' +
    icon("flame", 14) + " Fai un riposo breve</button></section>";
  h += '<section class="rest-card" aria-label="Riposo lungo">' +
    '<h3 class="rest-title">' + icon("moon", 17) + ' Riposo lungo <span class="rest-dur">8 ore</span></h3>' +
    '<ul class="rest-list">' +
    "<li>Punti Ferita al massimo e Punti Ferita temporanei a zero; recuperi i Dadi Vita spesi.</li>" +
    "<li>Slot incantesimo, Riserva Lunare e Forma Selvatica tornano al massimo; " +
    "soffio, lancio gratuito di Bagliore Lunare" +
    (c.level >= 5 ? " e di Trova cavalcatura" : "") +
    " e cariche degli oggetti magici ripristinati.</li>" +
    "<li>Successi e fallimenti contro morte azzerati. Al risveglio puoi cambiare gli incantesimi preparati.</li></ul>" +
    '<p class="rest-status">Ora: PF ' + r.hpCurrent + "/" + r.hpMax + " · Slot " + (slotsText || "—") +
    " · Riserva Lunare " + r.layOnHands + "/" + (5 * c.level) +
    " · Forma Selvatica " + r.channelDivinity + "/" + row.channel + "</p>";
  if (ui.confirmRest) {
    h += '<div class="rest-confirm"><p>Confermi il riposo lungo? Punti Ferita, slot e risorse tornano al massimo.</p>' +
      '<div class="rest-confirm-btns">' +
      '<button type="button" class="btn btn-red" data-act="long-rest">Conferma riposo</button>' +
      '<button type="button" class="btn" data-act="confirm-long-rest-cancel">Annulla</button></div></div>';
  } else {
    h += '<button type="button" class="btn btn-red rest-btn" data-act="confirm-long-rest" ' +
      'aria-label="Riposo lungo: ripristina Punti Ferita, slot e risorse">' +
      icon("moon", 14) + " Fai un riposo lungo</button>";
  }
  return h + "</section></div>";
}
function extraTab() {
  return "<div>" + backupPanel() + "</div>";
}

/* ---------- Modulo «Gestisci»: scheda completa modificabile ---------- */
function manageForm() {
  const d = ui.manageDraft, hp = ui.manageHp;
  if (!d || !hp) return "";
  const suggested = progressionFor(clampInt(d.level, 1, 20, C().level));
  const chaMod = abilityMod(clampInt(d.abilities.cha, 1, 40, 10));
  const text = (label, key) =>
    '<div><label class="field-label" for="char-' + key + '">' + esc(label) + "</label>" +
    '<input class="field" id="char-' + key + '" aria-label="' + esc(label) + '" value="' + esc(d[key]) +
    '" data-draft="manageDraft.' + key + '"></div>';
  const number = (label, path, value, min, max, hint) =>
    '<div><label class="field-label">' + esc(label) + "</label>" +
    '<input class="field" aria-label="' + esc(label) + '" type="number" inputmode="numeric" min="' + min +
    '" max="' + max + '" value="' + esc(value) + '" data-draft="' + path + '">' +
    (hint ? '<p class="hint">' + esc(hint) + "</p>" : "") + "</div>";
  let h = '<form class="pbox manage-form" data-form="manage"><h2>Modifica la scheda</h2>' +
    '<p class="small muted" style="margin:4px 0 0;font-style:italic">Ogni campo è modificabile. Cambiando il livello si aggiornano da soli incantesimi sbloccati, slot, preparati suggeriti e risorse, senza cancellare ciò che hai già segnato.</p>' +
    '<div class="form-grid two" style="margin-top:20px">' +
    text("Nome", "name") +
    number("Livello da druido", "manageDraft.level", d.level, 1, 20,
      "Al livello " + suggested.level + ": competenza " + signed(suggested.proficiency) + ", " +
      suggested.prepared + " incantesimi preparati, slot " +
      (suggested.slots.filter((s) => s > 0).join("/") || "—") + ".") +
    number("Punti esperienza (PE)", "manageDraft.experiencePoints", d.experiencePoints, 0, 9999999,
      suggested.level >= 20 ? "Livello massimo raggiunto."
        : "Per il livello " + (suggested.level + 1) + " servono " + fmt(xpForLevel(suggested.level + 1)) + " PE.") +
    text("Specie", "species") + text("Background", "background") + text("Classe", "className") +
    text("Sottoclasse / Circolo", "subclass") + text("Allineamento", "alignment") + text("Taglia", "size") +
    "</div><h3>Caratteristiche</h3>" +
    '<p class="small muted" style="margin:0;font-style:italic">Il modificatore si ricalcola da solo dal punteggio.</p>' +
    '<div class="form-grid abilities-form" style="margin-top:12px">' +
    ABILITIES.map((a) => number(a.name + " (" + a.short + ")", "manageDraft.abilities." + a.key,
      d.abilities[a.key], 1, 40,
      "Modificatore " + signed(abilityMod(clampInt(d.abilities[a.key], 1, 40, 10))))).join("") +
    "</div><h3>Combattimento e incantesimi</h3>" +
    '<div class="form-grid two" style="margin-top:12px">' +
    number("Classe Armatura (CA)", "manageDraft.armorClass", d.armorClass, 0, 99) +
    text("Nota sulla CA", "armorNote") +
    number("Iniziativa", "manageDraft.initiative", d.initiative, -20, 20) +
    text("Velocità", "speed") +
    '<div><span class="label">Percezione passiva (10 + Percezione)</span>' +
    '<p class="input-like" aria-label="Percezione passiva calcolata: ' + passivePerceptionFor(d) + '">' +
    passivePerceptionFor(d) + "</p>" +
    '<p class="small muted" style="font-style:italic">Si calcola da sola; per correggerla usa la matita in Competenze su Percezione.</p></div>' +
    number("Bonus di competenza", "manageDraft.proficiencyBonus", d.proficiencyBonus, 0, 20,
      "Suggerito al livello " + suggested.level + ": " + signed(suggested.proficiency)) +
    text("Dadi Vita", "hitDice") + text("Caratteristica da incantatore", "spellAbility") +
    number("CD tiro salvezza incantesimi", "manageDraft.spellSaveDc", d.spellSaveDc, 0, 99,
      "Formula: 8 + competenza + Carisma = " + (8 + clampInt(d.proficiencyBonus, 0, 20, 0) + chaMod)) +
    number("Bonus attacco incantesimi", "manageDraft.spellAttackBonus", d.spellAttackBonus, -20, 30,
      "Formula: competenza + Carisma = " + signed(clampInt(d.proficiencyBonus, 0, 20, 0) + chaMod)) +
    "</div><h3>Punti Ferita</h3>" +
    '<div class="form-grid hp-form" style="margin-top:12px">' +
    number("PF attuali", "manageHp.hpCurrent", hp.hpCurrent, 0, 999) +
    number("PF massimi", "manageHp.hpMax", hp.hpMax, 1, 999) +
    number("PF temporanei", "manageHp.hpTemp", hp.hpTemp, 0, 999) +
    '</div><div style="margin-top:24px;display:flex;flex-direction:column;gap:16px">' +
    '<div><label class="field-label" for="char-appearance">Aspetto e descrizione</label>' +
    '<textarea class="field" id="char-appearance" aria-label="Aspetto e descrizione" rows="4" maxlength="4000" data-draft="manageDraft.appearance">' +
    esc(d.appearance) + "</textarea></div>" +
    text("Lingue", "languages") + "</div>" +
    (ui.manageError ? '<p class="form-error" role="alert">' + esc(ui.manageError) + "</p>" : "") +
    '<div class="save-bar"><button type="submit" class="btn btn-red">' + icon("check", 15) + " Salva la scheda</button>" +
    '<button type="button" class="btn" data-act="toggle-manage">' + icon("x", 14) + " Annulla</button></div></form>";
  return h;
}
function schedaPage() {
  const c = C();
  /* Niente striscia scura sotto il banner: il giuramento sta nel sottotitolo
     del banner, i PE nel box Livello qui sotto. */
  let h = schedaTopbar() + '<main class="page-wrap scheda-wrap">' + noticeHtml();
  if (ui.editingManage) h += '<div class="panel manage-panel">' + manageForm() + "</div>";
  h += xpPanel() + levelNewsPanel() + abilitiesRow();
  h += '<section class="panel mobile-strip" aria-label="Classe Armatura e iniziativa">' +
    '<div><p class="label">Iniziativa</p><button type="button" class="val" aria-label="Tira iniziativa: 1d20 ' +
    signed(c.initiative) + '" data-act="roll" data-arg="Iniziativa" data-bonus="' + c.initiative + '">' +
    signed(c.initiative) + "</button></div>" +
    '<div><p class="label">Classe Armatura</p>' + inlineNumber("Classe Armatura", c.armorClass, 0, 99, "armor-class") + "</div>" +
    '<div><p class="label">Dadi Vita</p>' + inlineText("Dadi Vita", c.hitDice, 60, "hit-dice", "hd") + "</div></section>";
  let tabBody = "";
  if (ui.tab === "azioni") tabBody = actionsTab();
  else if (ui.tab === "incantesimi") tabBody = spellsTab();
  else if (ui.tab === "inventario") tabBody = inventoryTab();
  else if (ui.tab === "famiglio") tabBody = familiarTab();
  else if (ui.tab === "caratteristiche") tabBody = featuresTab();
  else if (ui.tab === "background") tabBody = backgroundTab();
  else if (ui.tab === "note") tabBody = notesSection();
  else if (ui.tab === "extra") tabBody = extraTab();
  else if (ui.tab === "riposi") tabBody = restsTab();
  h += '<div class="columns">' + leftColumn() + skillsColumn() +
    '<div class="col-right">' +
    '<div class="init-ca">' + initiativeArmor() + defensesPanel() + "</div>" +
    '<div class="init-ca-mobile">' + defensesPanel() + "</div>" +
    '<section class="panel tabs-panel" aria-label="Dettagli del personaggio">' +
    '<div class="tablist-wrap"><div class="tablist" role="tablist" aria-label="Sezioni della scheda" data-scroll-key="tablist">' +
    SCHEDA_TABS.map((t) => '<button type="button" class="tab' +
      (ui.tab === t.id ? " active" : "") + '" role="tab" aria-selected="' + (ui.tab === t.id) +
      '" aria-label="' + esc(t.aria || t.label) + '" title="' + esc(t.aria || t.label) +
      '" data-act="tab" data-arg="' + t.id + '">' + esc(t.label) + "</button>").join("") +
    '</div></div><div class="tab-body box-scroll" tabindex="0" role="region" aria-label="Contenuto della sezione selezionata, scorrevole" data-scroll-key="tab-' + ui.tab + '">' + tabBody + "</div></section></div></div>";
  return h + "</main>" + rollToastHtml();
}

/* ---------- Pagine del diario: copertina, indice, voci, note e schizzi ---------- */
/* Nuova sessione: apre il recap di oggi già impostato (titolo, data e
   modello) SENZA salvarlo. La voce nasce nel diario solo quando Andrea
   scrive qualcosa e preme «Salva nel diario»; annullando o cambiando
   pagina non resta nessuna sessione vuota. */
function sessionContentIsEmpty(body, extra) {
  const stripped = String(body || "")
    .replace(/^(Luoghi|Eventi|Bottino|PE guadagnati|Domande aperte)\s*:/gim, "")
    .trim();
  return stripped === "" && String(extra || "").trim() === "";
}
function newSession() {
  const today = new Date();
  const iso = today.toISOString().slice(0, 10);
  const label = today.toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
  ui.entryEditing = { kind: "session", id: null };
  ui.entryDraft = {
    title: "Sessione del " + label, dateText: iso,
    body: ["Luoghi: ", "", "Eventi: ", "", "Bottino: ", "", "PE guadagnati: ", "",
      "Domande aperte: "].join("\n"),
    extra: "",
  };
  ui.entryError = "";
  ui.entryDraftIsNewSession = true;
  ui.diarioSection = "sessioni";
  goPage("diario");
}

/* Modalità sessione (rimossa per ora il 2026-12-29, codice conservato per
   poterla riattivare; i recap del Diario non sono toccati): PF, slot e risorse,
   statistiche per i tiri, attacchi, tutti gli incantesimi usabili con
   lancio che consuma lo slot, condizioni e dadi digitali completi.
   Stessi dati salvati della scheda. */
/* Incantesimi effettivamente usabili: preparati scelti, sempre preparati di
   Circolo/privilegio (Bagliore Lunare, Compagno Selvatico) e personalizzati. */
function usableSpells() {
  const c = C();
  const prepared = new Set(c.preparedSpells);
  const list = [];
  DRUID_SPELLS.forEach((spell) => {
    const oath = spell.oathAt !== undefined && c.level >= spell.oathAt;
    const always = spell.alwaysAt !== undefined && c.level >= spell.alwaysAt;
    const chosen = prepared.has(spell.name);
    if (!chosen && !oath && !always) return;
    const sources = [];
    if (chosen) sources.push("Preparato");
    if (oath) sources.push("Circolo della Luna");
    if (always) sources.push(spell.name === "Trova cavalcatura" ? "Compagno Selvatico" : "Privilegio del Circolo");
    list.push({
      name: spell.name, level: spell.level, school: spell.school,
      summary: spell.summary, source: sources.join(" · "),
      concentration: !!spell.concentration, ritual: !!spell.ritual,
      detail: SPELL_DETAILS[spell.name] || null,
      freeCast: spell.name === "Bagliore Lunare" ? "smite"
        : spell.name === "Trova cavalcatura" ? "steed" : "",
    });
  });
  c.customSpells.filter((s) => s.prepared).forEach((spell) => {
    list.push({
      name: spell.name, level: spell.level, school: spell.school,
      summary: spell.notes, source: "Personalizzato",
      concentration: false, ritual: false, detail: null, freeCast: "",
    });
  });
  return list.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name, "it"));
}
function sessionSlotOptions(spell) {
  const row = progressionFor(C().level);
  return [1, 2, 3, 4, 5].filter((lvl) => lvl >= spell.level && (row.slots[lvl - 1] || 0) > 0);
}
function sessionSlotFor(spell) {
  const r = R();
  const remaining = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5];
  const options = sessionSlotOptions(spell);
  const chosen = ui.sessionSlotChoice[spell.name];
  if (chosen && options.includes(chosen)) return chosen;
  return options.find((lvl) => (remaining[lvl - 1] || 0) > 0) || options[0] || spell.level;
}
function castSessionSpell(name, how) {
  const c = C(), r = R();
  const spell = usableSpells().find((s) => s.name === name);
  if (!spell) return;
  const notes = [];
  if (how === "slot") {
    const lvl = sessionSlotFor(spell);
    const key = "slots" + lvl;
    if ((r[key] || 0) <= 0) {
      ui.castMsg = "Nessuno slot di " + lvl + "° livello rimasto per " + spell.name +
        ": scegli un altro slot o fai un riposo lungo.";
      render(); return;
    }
    r[key] = r[key] - 1;
    notes.push("con uno slot di " + lvl + "° livello (ne restano " + r[key] + ")");
  } else if (how === "free") {
    if (spell.freeCast === "smite") {
      if (c.smiteFreeUsed) { ui.castMsg = "Lancio gratuito di Bagliore Lunare già usato: si ripristina con un riposo lungo."; render(); return; }
      c.smiteFreeUsed = true;
    } else if (spell.freeCast === "steed") {
      if (c.steedFreeUsed) { ui.castMsg = "Lancio gratuito di Trova cavalcatura già usato: si ripristina con un riposo lungo."; render(); return; }
      c.steedFreeUsed = true;
    } else return;
    notes.push("con il lancio gratuito (1 per riposo lungo, nessuno slot consumato)");
  } else if (how === "ritual") {
    notes.push("come rituale, senza consumare slot");
  } else {
    notes.push("come trucchetto, senza slot");
  }
  if (spell.concentration) notes.push("Richiede concentrazione.");
  if (spell.name === "Trova cavalcatura") {
    const fam = c.familiar || defaultFamiliar();
    fam.summoned = true;
    if (!(fam.hpCurrent > 0)) fam.hpCurrent = fam.hpMax;
    c.familiar = fam;
    notes.push("Destriero evocato: la sua scheda è nella tab Famiglio.");
  }
  ui.castMsg = "Lanciato " + spell.name + " " + notes.join(" ");
  persist();
  render();
}
function sessionePage() {
  const c = C(), r = R();
  const row = progressionFor(c.level);
  const slots = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5];
  const layMax = 5 * c.level;
  const missing = Math.max(0, row.prepared - c.preparedSpells.length);
  const aura = c.level >= 6 ? Math.max(1, abilityMod(c.abilities.cha)) : 0;
  const spells = usableSpells();
  const spellLevels = Array.from(new Set(spells.map((s) => s.level))).sort((a, b) => a - b);
  const rollBtn = (label, bonus, inner, cls) =>
    '<button type="button" class="' + (cls || "stat-btn") + '" aria-label="Tira ' + esc(label) +
    ": 1d20 " + signed(bonus) + '" data-act="roll" data-arg="' + esc(label) +
    '" data-bonus="' + bonus + '" data-roll-mode="session">' + inner + "</button>";
  const profMark = (proficient) =>
    '<span aria-hidden="true" class="prof-mark' + (proficient ? " on" : "") + '"></span>';

  let h = '<div class="sessione">' + chapterHeading("Modalità sessione",
    "PF, slot, statistiche, attacchi, incantesimi usabili e dadi in una schermata. Ogni modifica si salva da sola.") +
    '<div class="sessione-actions">' +
    '<button type="button" class="btn btn-outline-red" data-act="short-rest">Riposo breve</button>' +
    '<button type="button" class="btn btn-red" data-act="confirm-long-rest">Riposo lungo</button>' +
    '<button type="button" class="btn" title="Apre il recap di oggi da compilare: si salva solo quando scrivi e salvi" data-act="new-session">' +
    icon("notebook", 14) + ' Nuova sessione</button></div>';
  if (ui.confirmRest) {
    h += '<div class="panel confirm-rest"><p>Riposo lungo: Punti Ferita al massimo, temporanei a zero, slot, Riserva Lunare e Forma Selvatica ripristinati.</p>' +
      '<button type="button" class="btn btn-red" data-act="long-rest">Conferma riposo</button>' +
      '<button type="button" class="btn" data-act="confirm-long-rest-cancel">Annulla</button></div>';
  }
  h += '<div class="sessione-grid">';
  /* PF e condizioni */
  h += '<section class="sessione-box" aria-label="Punti Ferita e difese"><h2 class="section-title left">' +
    icon("heart", 13) + ' Punti Ferita</h2>' +
    '<p class="sessione-hp"><strong>' + r.hpCurrent + '</strong><span class="muted"> / ' + r.hpMax + "</span>" +
    (r.hpTemp > 0 ? ' <span class="red-strong">+' + r.hpTemp + " temporanei</span>" : "") +
    '<span class="sessione-ca">' + icon("shield", 15) + " CA " + c.armorClass +
    ' <span class="muted">· Iniziativa ' + signed(c.initiative) + "</span></span></p>" +
    '<div class="sessione-btns">' +
    [-10, -5, -1, 1, 5, 10].map((d) =>
      '<button type="button" class="lay-btn" aria-label="' + (d < 0 ? "Danni " : "Guarigione ") +
      Math.abs(d) + ' PF" data-act="hp-delta" data-arg="' + d + '">' +
      (d > 0 ? "+" + d : "−" + Math.abs(d)) + "</button>").join("") +
    '<button type="button" class="btn" data-act="hp-temp-add">+5 PF temp.</button>' +
    (r.hpTemp > 0 ? '<button type="button" class="btn" data-act="hp-temp-clear">Azzera temp.</button>' : "") +
    "</div>" +
    '<h3 class="section-title left" style="margin-top:14px">Condizioni attive</h3>';
  if (c.conditions.length) {
    h += '<ul class="cond-chips" aria-label="Condizioni attive">' + c.conditions.map((condition) =>
      '<li class="cond-chip">' + esc(condition) +
      '<button type="button" aria-label="Rimuovi la condizione ' + esc(condition) +
      '" data-act="condition-remove" data-arg="' + esc(condition) + '">' + icon("x", 13) + "</button></li>").join("") + "</ul>";
  } else {
    h += '<p class="muted">Nessuna condizione attiva.</p>';
  }
  h += '<form class="cond-form" data-form="condition">' +
    '<input class="field" aria-label="Aggiungi una condizione" list="condizioni-suggerite" maxlength="60" ' +
    'placeholder="Aggiungi condizione…" value="' + esc(ui.conditionDraft) + '" data-draft="conditionDraft">' +
    '<datalist id="condizioni-suggerite">' +
    CONDITION_SUGGESTIONS.map((x) => '<option value="' + esc(x) + '">').join("") + "</datalist>" +
    '<button type="submit" class="btn btn-red">Aggiungi</button></form></section>';
  /* Slot e risorse */
  h += '<section class="sessione-box" aria-label="Slot e risorse"><h2 class="section-title left">' +
    icon("sparkles", 13) + ' Slot e risorse</h2><ul class="sessione-rows">';
  slots.forEach((remaining, i) => {
    const total = row.slots[i] || 0;
    if (!total) return;
    h += '<li><span>Slot ' + (i + 1) + '° livello <span class="muted">(' + remaining + "/" + total + ")</span></span>" +
      pips("Slot incantesimo di " + (i + 1) + "° livello", total, Math.min(remaining, total), "slot-set:" + (i + 1)) + "</li>";
  });
  if (row.channel > 0) {
    h += '<li><span>Forma Selvatica <span class="muted">(' + r.channelDivinity + "/" + row.channel + ")</span></span>" +
      pips("Forma Selvatica", row.channel, Math.min(r.channelDivinity, row.channel), "channel-set") + "</li>";
  }
  h += '<li><span>Riserva Lunare <span class="muted">(' + r.layOnHands + "/" + layMax + ' PF)</span></span>' +
    '<span class="sessione-btns">' +
    [-10, -5, -1, 1, 5].map((d) =>
      '<button type="button" class="lay-btn" aria-label="' + (d < 0 ? "Usa " : "Recupera ") +
      Math.abs(d) + ' PF di Riserva Lunare" data-act="lay" data-arg="' + d + '">' +
      (d > 0 ? "+" + d : "−" + Math.abs(d)) + "</button>").join("") +
    "</span></li></ul>" +
    '<p class="small muted">Tocca un rombo per usare o ripristinare slot e Forma Selvatica. Tutto si salva da solo.</p></section>';
  h += "</div>";

  /* Statistiche per i tiri */
  /* Stessi valori della scheda, correzioni a mano (matita) incluse. */
  h += '<section class="sessione-box" aria-label="Statistiche per i tiri">' +
    '<div class="sessione-head-row"><h2 class="section-title left">Statistiche per i tiri — tocca per tirare 1d20</h2>' +
    '<div class="dice-modes" role="group" aria-label="Vantaggio o svantaggio per i tiri di questa schermata">' +
    [["normale", "Normale"], ["vantaggio", "Vantaggio"], ["svantaggio", "Svantaggio"]].map(([value, text]) =>
      '<button type="button" class="chip' + (ui.sessionRollMode === value ? " active" : "") +
      '" aria-pressed="' + (ui.sessionRollMode === value) + '" data-act="session-roll-mode" data-arg="' +
      value + '">' + text + "</button>").join("") +
    "</div></div>" +
    '<ul class="stat-chips" aria-label="Valori chiave">' +
    '<li class="stat-chip strong">' + icon("shield", 15) + " CA " + c.armorClass +
    (c.armorNote ? ' <span class="muted">(' + esc(c.armorNote) + ")</span>" : "") + "</li>" +
    "<li>" + rollBtn("Iniziativa", c.initiative,
      '<span>Iniziativa</span><span class="stat-bonus">' + signed(c.initiative) + "</span>", "stat-btn chip-btn") + "</li>" +
    '<li class="stat-chip">Velocità ' + esc(c.speed) + "</li>" +
    '<li class="stat-chip">Competenza ' + signed(c.proficiencyBonus) + "</li>" +
    '<li class="stat-chip">Percezione passiva ' + passive("Percezione", "wis") + "</li>" +
    '<li class="stat-chip">Indagine passiva ' + passive("Indagare", "int") +
    " · Intuizione passiva " + passive("Intuizione", "wis") + "</li>" +
    '<li class="stat-chip strong">CD incantesimi ' + c.spellSaveDc + "</li>" +
    "<li>" + rollBtn("Attacco con incantesimo", c.spellAttackBonus,
      '<span>Attacco incantesimo</span><span class="stat-bonus">' + signed(c.spellAttackBonus) + "</span>",
      "stat-btn chip-btn") + "</li></ul>" +
    '<h3 class="section-title left" style="margin-top:14px">Caratteristiche (prove)</h3>' +
    '<div class="stat-grid abilities">' +
    ABILITIES.map((a) => {
      const score = c.abilities[a.key];
      const mod = abilityMod(score);
      return rollBtn("Prova di " + a.name, mod,
        '<span class="label">' + a.name + '</span><span class="stat-big">' + signed(mod) +
        '</span><span class="small muted">punteggio ' + score + "</span>", "stat-btn ability-btn");
    }).join("") + "</div>" +
    '<h3 class="section-title left" style="margin-top:14px">Tiri salvezza' +
    (aura > 0 ? " (Aura di protezione " + signed(aura) + " inclusa)" : "") + "</h3>" +
    '<div class="stat-grid saves">' +
    ABILITIES.map((a) => {
      const proficient = c.saveProficiencies.includes(a.key);
      const bonus = saveBonus(a.key);
      return rollBtn("Tiro salvezza di " + a.name, bonus,
        '<span class="stat-name">' + profMark(proficient) + a.short + '</span>' +
        '<span class="stat-bonus">' + signed(bonus) + "</span>");
    }).join("") + "</div>" +
    '<h3 class="section-title left" style="margin-top:14px">Abilità</h3>' +
    '<div class="stat-grid skills">' +
    SKILLS.map((skill) => {
      const proficient = skillProficient(skill);
      const bonus = skillBonus(skill);
      const short = (ABILITIES.find((a) => a.key === skill.ability) || {}).short || "";
      return rollBtn("Prova di " + skill.name, bonus,
        '<span class="stat-name">' + profMark(proficient) + esc(skill.name) +
        ' <span class="stat-car">' + short + '</span></span>' +
        '<span class="stat-bonus">' + signed(bonus) + "</span>");
    }).join("") + "</div>" +
    '<p class="small muted">Il rombo pieno indica la competenza. Vantaggio e svantaggio qui sopra valgono per caratteristiche, tiri salvezza, abilità e attacchi di questa schermata.</p></section>';

  /* Attacchi */
  h += '<section class="sessione-box" aria-label="Attacchi"><h2 class="section-title left">Attacchi — tocca per tirare 1d20</h2>' +
    '<ul class="sessione-attacks two-col">';
  c.weapons.forEach((w) => {
    const attack = weaponAttackFor(c, w);
    const bonus = attack ? attack.bonus : null;
    const dmg = weaponDamageFor(c, w);
    const damage = dmg.display;
    h += '<li class="sessione-attack-row"><button type="button" class="sessione-attack"' +
      (bonus === null ? " disabled" : ' data-act="roll" data-arg="' + esc(w.name) + '" data-bonus="' + bonus + '" data-roll-mode="session"') +
      ' aria-label="' + (bonus === null ? esc(w.name + ": " + w.detail)
        : "Tira per colpire con " + esc(w.name) + ", bonus " + signed(bonus)) + '">' +
      '<span class="texts"><span class="t">' + esc(w.name) + '</span><span class="d">' + esc(w.extra) + "</span></span>" +
      '<span class="sessione-bonus">' + (bonus === null ? esc((w.detail.match(/CD\s*\d+/) || [w.detail])[0]) : signed(bonus)) + "</span></button>" +
      (parseDamageFormula(damage)
        ? '<button type="button" class="damage-box" aria-label="Tira i danni di ' + esc(w.name) + ": " + esc(damage) +
          '" data-act="damage-roll" data-arg="' + esc("Danni: " + w.name) +
          '" data-damage="' + esc(dmg.formulaText) + '" data-breakdown="' + esc(dmg.breakdown) + '">' + esc(damage) + "</button>"
        : "") + "</li>";
  });
  h += "</ul></section>";

  /* Tutti gli incantesimi usabili */
  h += '<section class="sessione-box" aria-label="Incantesimi usabili"><h2 class="section-title left">' +
    icon("sparkles", 13) + " Incantesimi usabili (" + spells.length + ") — preparati " +
    c.preparedSpells.length + "/" + row.prepared + " più sempre preparati</h2>" +
    '<p class="small muted">CD incantesimi ' + c.spellSaveDc + " · attacco incantesimo " +
    signed(c.spellAttackBonus) + ". «Lancia» consuma lo slot scelto (puoi potenziarlo con uno slot più alto); " +
    "i lanci gratuiti di Bagliore Lunare e Trova cavalcatura sono segnati a parte.</p>";
  if (missing > 0) {
    h += '<p role="status" class="sessione-warn">Ti ' + (missing === 1 ? "manca" : "mancano") + " " + missing +
      " " + (missing === 1 ? "incantesimo" : "incantesimi") + ' da preparare: ' +
      '<button type="button" class="link-btn" data-act="go-tab" data-arg="incantesimi">scegli nella scheda Incantesimi</button>.</p>';
  }
  if (spells.length === 0) {
    h += '<p class="muted">Nessun incantesimo preparato: ' +
      '<button type="button" class="link-btn" data-act="go-tab" data-arg="incantesimi">preparali nella scheda Incantesimi</button>.</p>';
  }
  spellLevels.forEach((level) => {
    h += '<h3 class="spell-level-title">' +
      (level === 0 ? "Trucchetti" : "Incantesimi di " + level + "° livello") +
      (level > 0 && (row.slots[level - 1] || 0) > 0
        ? " · slot rimasti " + (slots[level - 1] || 0) + "/" + row.slots[level - 1] : "") +
      '</h3><ul class="spell-cards">';
    spells.filter((s) => s.level === level).forEach((spell) => {
      const open = ui.sessionSpellOpen === spell.name;
      const options = sessionSlotOptions(spell);
      const selected = sessionSlotFor(spell);
      const flags = [spell.concentration ? "Concentrazione" : "", spell.ritual ? "Rituale" : ""]
        .filter(Boolean).join(" · ");
      const freeAvailable = (spell.freeCast === "smite" && !c.smiteFreeUsed) ||
        (spell.freeCast === "steed" && !c.steedFreeUsed);
      h += '<li class="spell-card"><div class="spell-card-head"><div class="texts">' +
        '<p class="spell-name">' + esc(spell.name) +
        '<span class="spell-lvl">' + (spell.level === 0 ? "trucchetto" : spell.level + "° liv.") + "</span></p>" +
        '<p class="spell-source">' + esc(spell.source) +
        (spell.school ? " · " + esc(spell.school) : "") +
        (flags ? " · " + flags : "") + "</p></div>" +
        '<button type="button" class="btn" aria-expanded="' + open + '" aria-label="' +
        (open ? "Chiudi" : "Apri") + " i dettagli di " + esc(spell.name) +
        '" data-act="session-spell-open" data-arg="' + esc(spell.name) + '">Dettagli ' +
        icon("chevron", 13) + "</button></div>" +
        (spell.summary ? '<p class="spell-summary">' + esc(spell.summary) + "</p>" : "") +
        '<div class="spell-cast">';
      if (spell.level === 0) {
        h += '<button type="button" class="btn btn-red" aria-label="Lancia ' + esc(spell.name) +
          ' (trucchetto, senza slot)" data-act="session-cast" data-arg="' + esc(spell.name) +
          '" data-how="cantrip">Lancia</button>';
      } else {
        h += '<span class="small muted bold">Slot:</span>' + options.map((lvl) => {
          const remaining = slots[lvl - 1] || 0;
          return '<button type="button" class="slot-choice' + (selected === lvl ? " active" : "") +
            (remaining <= 0 ? " empty" : "") + '" aria-pressed="' + (selected === lvl) +
            '" aria-label="Usa uno slot di ' + lvl + "° livello per " + esc(spell.name) +
            " (" + remaining + ' rimasti)" data-act="session-slot" data-arg="' + esc(spell.name) +
            '" data-lvl="' + lvl + '">' + lvl + "° (" + remaining + ")</button>";
        }).join("") +
          '<button type="button" class="btn btn-red" aria-label="Lancia ' + esc(spell.name) +
          " con uno slot di " + selected + '° livello" data-act="session-cast" data-arg="' +
          esc(spell.name) + '" data-how="slot">Lancia</button>';
      }
      if (spell.freeCast) {
        h += '<button type="button" class="btn btn-outline-red" ' + (freeAvailable ? "" : "disabled ") +
          'aria-label="' + (freeAvailable
            ? "Lancia " + esc(spell.name) + " gratis, senza consumare slot (1 per riposo lungo)"
            : "Lancio gratuito di " + esc(spell.name) + " già usato: si ripristina con un riposo lungo") +
          '" data-act="session-cast" data-arg="' + esc(spell.name) + '" data-how="free">' +
          (freeAvailable ? "Lancia gratis" : "Gratis usato") + "</button>";
      }
      if (spell.ritual) {
        h += '<button type="button" class="btn" aria-label="Lancia ' + esc(spell.name) +
          ' come rituale, senza consumare slot" data-act="session-cast" data-arg="' +
          esc(spell.name) + '" data-how="ritual">Rituale</button>';
      }
      h += "</div>";
      if (open && spell.detail) {
        const d = spell.detail;
        h += '<dl class="spell-detail-list">' +
          [["Tempo di lancio", d.castingTime], ["Gittata", d.range],
           ["Componenti", d.components], ["Durata", d.duration],
           ["Tiro salvezza / attacco", d.save], ["Effetto", d.effect],
           ["Con slot superiore", d.upcast]].map(([label, value]) =>
            "<div><dt>" + label + "</dt><dd>" + esc(value) + "</dd></div>").join("") + "</dl>";
      } else if (open) {
        h += '<p class="small muted spell-detail-list">Incantesimo personalizzato: i dettagli sono nelle note qui sopra e nella scheda Incantesimi.</p>';
      }
      h += "</li>";
    });
    h += "</ul>";
  });
  h += "</section>";

  /* Dadi digitali completi, senza uscire dalla modalità sessione */
  h += '<section class="sessione-box" aria-label="Dadi digitali"><h2 class="section-title left">' +
    icon("dices", 13) + " Dadi digitali</h2>" + dicePage(true) + "</section>";

  if (ui.castMsg) {
    h += '<div role="status" class="cast-toast">' + icon("sparkles", 17) +
      "<p>" + esc(ui.castMsg) + '</p><button type="button" aria-label="Chiudi avviso di lancio" ' +
      'data-act="clear-cast">' + icon("x", 16) + "</button></div>";
  }
  return h + "</div>";
}

function coverPage() {
  const c = C();
  return '<div class="cover"><button type="button" class="cover-img-btn" aria-label="Apri la scheda di Hiril" title="Apri la scheda di Hiril" data-act="go" data-arg="scheda">' +
    '<img src="' + esc(window.HIRIL_ASSETS.ritratto) + '" alt="' + esc(c.title.full) +
    ', elfa alta druida con bastone e luna d\'argento"></button>' +
    "<h1>" + esc(c.title.full) + "</h1><p>" + esc(c.name) + " · " + esc(c.className) + " " + esc(c.species) +
    " di " + c.level + "° livello — diario di campagna di Andrea: cronache, lore e appunti del druido draconide.</p>" +
    '<button type="button" class="btn btn-red btn-big" style="margin-top:16px" data-act="go" data-arg="indice">' +
    icon("book", 19) + " Apri il diario</button></div>";
}
function indexPage() {
  const c = C(), r = R();
  const count = (kind) => state.entries.filter((e) => e.kind === kind).length;
  const maps = state.entries.filter((e) => e.kind === "lore" && (e.mapDataUrl || bundledMapFor(e.title))).length;
  // Indice: soltanto le 5 sezioni. Il resto vive dentro Diario, Scheda ed Extra.
  const chapters = [
    { page: "bestiario", icon: "paw", title: "Bestiario",
      detail: "Tutte le bestie per la Forma Selvatica: foto, schede, tiri, forme conosciute e preferite; le forme non ancora consentite sono più scure con il livello di sblocco" },
    { page: "scheda", icon: "shield", title: "Scheda",
      detail: c.title.full + " · " + c.name + " · " + c.species + " · " + c.className +
        " di " + c.level + "° livello — azioni, incantesimi, inventario, famiglio, tratti, background, note ed extra" },
    { page: "manuale", icon: "book", title: "Manuale",
      detail: "SRD 5.2.1 in italiano da leggere qui, con ricerca, segnalibri e indice per capitoli, più regole rapide e indice del Manuale del Giocatore 2024" },
    { page: "dadi", icon: "dices", title: "Dadi",
      detail: "Dadi d4, d6, d8, d10, d12, d20 e d100 con vantaggio, modificatori e tiri rapidi" },
    { page: "extra", icon: "trend", title: "Extra",
      detail: "Progressione del druido 1–20 (ora livello " + c.level + "), Diario con storia di Hiril a capitoli (" + count("storia") + "), sessioni e recap (" + count("session") + "), lore e luoghi (" + count("lore") + (maps ? ", " + maps + " con mappa" : "") + "), personaggi e party (" + count("party") + "), note e schizzi (" + count("note") + "), backup JSON" },
  ];
  const roman = ["I", "II", "III", "IV", "V"];
  const slots = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5]
    .map((n, i) => (progressionFor(c.level).slots[i] || 0) > 0 ? n + "×" + (i + 1) + "°" : null)
    .filter(Boolean).join(" · ");
  let h = chapterHeading("Indice") +
    '<nav aria-label="Sezioni del diario"><ol class="index-list">' +
    chapters.map((chapter, i) =>
      '<li><button type="button" class="index-btn" data-act="go" data-arg="' + chapter.page + '">' +
      '<span class="index-icon" aria-hidden="true">' + icon(chapter.icon, 20) + '</span>' +
      '<span class="texts"><span class="t">' + esc(chapter.title) +
      ' <span class="roman">' + roman[i] + '</span></span><span class="d">' + esc(chapter.detail) + '</span></span>' +
      icon("chevR", 20) + "</button></li>").join("") + "</ol></nav>" + ornament() +
    '<div><h2 class="section-title">Sfondo del diario</h2><div class="theme-grid" role="group" aria-label="Tema del diario">' +
    THEMES.map((t) =>
      '<button type="button" class="theme-btn' + (r.theme === t.id ? " active" : "") + '" aria-pressed="' +
      (r.theme === t.id) + '" data-act="theme" data-arg="' + t.id + '">' +
      '<span class="swatch" aria-hidden="true" style="background:' + t.swatch + '"></span>' +
      '<span class="name">' + esc(t.name) + "</span>" +
      (r.theme === t.id ? '<span class="inuse">' + icon("check", 13) + " in uso</span>" : "") + "</button>").join("") +
    "</div></div>" +
"";
  return h;
}
function sectionTabs(act, label, value, options) {
  return '<div class="notes-tabs section-tabs" role="group" aria-label="' + esc(label) + '">' +
    options.map(([id, text]) =>
      '<button type="button" class="chip' + (value === id ? " active" : "") +
      '" aria-pressed="' + (value === id) + '" data-act="' + act + '" data-arg="' + id + '">' +
      esc(text) + "</button>").join("") + "</div>";
}
/* ---------- Bestiario: forme di Forma Selvatica (Circolo della Luna) ----------
   Solo le 43 bestie dell'Appendice B del Manuale del Giocatore 2024 di
   Andrea (window.BESTIARIO, bestiario-data.js), con le illustrazioni
   presenti nel manuale (window.BESTIARIO_IMGS, 8 animali) cambiabili per
   animale e salvate in character.bestiary; senza illustrazione nel
   manuale, segnaposto cambiabile. Regole: Forme del Circolo GS max =
   livello/3 (min 1 dal 3°), volo dal livello 8, forme conosciute 4/6/8
   ai livelli 2/4/8. */
function bestiaryState() {
  const c = C();
  if (!c.bestiary || typeof c.bestiary !== "object") {
    c.bestiary = { favorites: [], known: [], photos: {}, activeForm: null };
  }
  const b = c.bestiary;
  if (!Array.isArray(b.favorites)) b.favorites = [];
  if (!Array.isArray(b.known)) b.known = [];
  if (!b.photos || typeof b.photos !== "object") b.photos = {};
  return b;
}
function beastUnlockLevel(beast) {
  let lvl = beast.cr <= 1 ? 3 : Math.ceil(beast.cr * 3);
  if (/volo/.test(beast.speed)) lvl = Math.max(lvl, 8);
  return lvl;
}
function beastAvailable(beast) { return C().level >= beastUnlockLevel(beast); }
function beastMaxCr() { return Math.max(1, Math.floor(C().level / 3)); }
function beastKnownMax() { const l = C().level; return l >= 8 ? 8 : l >= 4 ? 6 : 4; }
function beastImg(beast) {
  const custom = bestiaryState().photos[beast.id];
  if (custom) return custom;
  return (window.BESTIARIO_IMGS || {})[beast.id] || "";
}
function beastMoveKinds(beast) {
  const kinds = [];
  if (/volo/.test(beast.speed)) kinds.push("volo");
  if (/nuoto/.test(beast.speed)) kinds.push("nuoto");
  if (/scalata/.test(beast.speed)) kinds.push("scalata");
  if (/scavo/.test(beast.speed)) kinds.push("scavo");
  return kinds;
}
function beastCardHtml(beast) {
  const c = C(), b = bestiaryState();
  const available = beastAvailable(beast);
  const unlock = beastUnlockLevel(beast);
  const known = b.known.includes(beast.id);
  const fav = b.favorites.includes(beast.id);
  const active = b.activeForm && b.activeForm.id === beast.id;
  const open = ui.bestOpen === beast.id;
  const wisMod = abilityMod(c.abilities.wis);
  const lunarCa = 13 + wisMod;
  const formCa = Math.max(beast.ca, lunarCa);
  const img = beastImg(beast);
  let h = '<article class="beast-card' + (available ? "" : " locked") + (active ? " active-form" : "") + '">';
  h += '<button type="button" class="beast-head" aria-expanded="' + open +
    '" aria-label="' + (open ? "Chiudi" : "Apri") + " la scheda di " + esc(beast.name) +
    '" data-act="best-open" data-arg="' + beast.id + '">' +
    (img ? '<img class="beast-img" src="' + esc(img) + '" alt="' +
      (b.photos[beast.id] ? "Foto di " : "Illustrazione dal Manuale del Giocatore 2024: ") +
      esc(beast.name) + '" loading="lazy">'
      : '<span class="beast-img beast-noimg" aria-hidden="true">' + icon("paw", 28) + "</span>") +
    '<span class="beast-head-text"><span class="beast-name">' + esc(beast.name) +
    (fav ? ' <span class="beast-fav" aria-label="Preferita">' + icon("star", 13) + "</span>" : "") + "</span>" +
    '<span class="beast-sub">GS ' + esc(beast.crLabel) + " · " + esc(beast.size) +
    (beast.dino ? " (dinosauro)" : "") + " · CA " + beast.ca + " · PF " + beast.hp +
    " · " + esc(beast.speed) + "</span>" +
    '<span class="beast-badges">' +
    (active ? '<span class="beast-badge on">Forma attiva</span>' : "") +
    (known ? '<span class="beast-badge known">Conosciuta</span>' : "") +
    (available ? "" : '<span class="beast-badge lock">Si sblocca al livello ' + unlock + "</span>") +
    "</span></span>" + icon("chevron", 18) + "</button>";
  if (!open) return h + "</article>";
  const abNames = [["for", "FOR"], ["des", "DES"], ["cos", "COS"], ["int", "INT"], ["sag", "SAG"], ["car", "CAR"]];
  h += '<div class="beast-body">';
  if (img) {
    h += '<img class="beast-hero" src="' + esc(img) + '" alt="' +
      (b.photos[beast.id] ? "Foto di " : "Illustrazione dal Manuale del Giocatore 2024: ") +
      esc(beast.name) + '">';
    if (!b.photos[beast.id]) h += '<p class="beast-img-note">Illustrazione dal Manuale del Giocatore 2024 (Appendice B).</p>';
  } else {
    h += '<div class="beast-hero beast-hero-empty" role="img" aria-label="Nessuna illustrazione di ' +
      esc(beast.name) + ' nel Manuale del Giocatore 2024">' + icon("paw", 40) +
      "<span>Nessuna illustrazione nel manuale: aggiungi una foto con «Cambia foto».</span></div>";
  }
  h += '<p class="beast-line"><strong>CA in forma ' + formCa + "</strong> (bestia " + beast.ca +
    ", CA Lunare 13 + Saggezza " + signed(wisMod) + " = " + lunarCa + ") · <strong>PF temporanei " +
    (3 * c.level) + "</strong> (3 × livello) · Iniziativa " + signed(beast.init) +
    " · Dadi Vita bestia " + esc(beast.hpDice) + "</p>";
  h += '<div class="beast-abilities" role="group" aria-label="Caratteristiche di ' + esc(beast.name) + '">' +
    abNames.map(([k, label]) => {
      const a = beast.ab[k] || { score: 10, mod: 0, save: 0 };
      return '<button type="button" class="beast-ab" aria-label="Tira una prova di ' + label +
        " in forma " + esc(beast.name) + ": 1d20 " + signed(a.mod) + '" data-act="roll" data-arg="' +
        esc(label + " (" + beast.name + ")") + '" data-bonus="' + a.mod + '"><span class="label">' +
        label + '</span><strong>' + signed(a.mod) + "</strong><span>" + a.score +
        " · TS " + signed(a.save) + "</span></button>";
    }).join("") + "</div>";
  const meta = [];
  if (beast.skills) meta.push("Abilità " + beast.skills);
  if (beast.senses) meta.push("Sensi " + beast.senses);
  if (beast.resist) meta.push("Resistenze " + beast.resist);
  if (beast.immune) meta.push("Immunità " + beast.immune);
  if (beast.vuln) meta.push("Vulnerabilità " + beast.vuln);
  if (meta.length) h += '<p class="beast-line">' + esc(meta.join(" · ")) + "</p>";
  const traitList = (title, items) => items.length
    ? "<h4>" + title + "</h4>" + items.map((t) =>
      '<p class="beast-trait"><strong>' + esc(t.name) + ".</strong> " + esc(t.text) + "</p>").join("")
    : "";
  h += traitList("Tratti", beast.traits);
  if (beast.actions.length) {
    h += "<h4>Azioni</h4>" + beast.actions.map((a) => {
      let row = '<div class="beast-action"><p class="beast-trait"><strong>' + esc(a.name) +
        (a.bonus ? " (azione bonus)" : "") + ".</strong> " + esc(a.text) + "</p>";
      if (a.hit !== undefined || a.dmg) {
        row += '<div class="beast-rolls">';
        if (a.hit !== undefined) row += '<button type="button" class="btn" aria-label="Tira per colpire con ' +
          esc(a.name) + " (" + esc(beast.name) + "): 1d20 " + signed(a.hit) + '" data-act="roll" data-arg="' +
          esc(a.name + " (" + beast.name + ")") + '" data-bonus="' + a.hit + '">Colpire ' + signed(a.hit) + "</button>";
        if (a.dmg) row += '<button type="button" class="btn" aria-label="Tira i danni di ' + esc(a.name) +
          " (" + esc(beast.name) + "): " + esc(a.dmg) + '" data-act="damage-roll" data-arg="' +
          esc("Danni: " + a.name + " (" + beast.name + ")") + '" data-damage="' + esc(a.dmg) +
          '" data-breakdown="' + esc(a.dmgType || "") + '">Danni ' + esc(a.dmg) +
          (a.dmgType ? " " + esc(a.dmgType) : "") + "</button>";
        if (a.dmg2) row += '<button type="button" class="btn" aria-label="Tira i danni extra di ' + esc(a.name) +
          " (" + esc(beast.name) + "): " + esc(a.dmg2) + '" data-act="damage-roll" data-arg="' +
          esc("Danni extra: " + a.name + " (" + beast.name + ")") + '" data-damage="' + esc(a.dmg2) +
          '" data-breakdown="' + esc(a.dmg2Type || "") + '">Extra ' + esc(a.dmg2) +
          (a.dmg2Type ? " " + esc(a.dmg2Type) : "") + "</button>";
        row += "</div>";
      }
      return row + "</div>";
    }).join("");
  }
  h += traitList("Reazioni", beast.reactions);
  h += '<div class="beast-actions-bar">' +
    (active
      ? '<button type="button" class="btn btn-red" data-act="best-revert">Torna alla forma normale</button>'
      : '<button type="button" class="btn btn-red" data-act="best-transform" data-arg="' + beast.id + '"' +
        (available ? "" : " disabled") + ">Trasformati" +
        (available ? " (1 uso Forma Selvatica)" : " dal livello " + unlock) + "</button>") +
    '<button type="button" class="btn" aria-pressed="' + known + '" data-act="best-known" data-arg="' +
    beast.id + '">' + (known ? "Conosciuta ✓" : "Segna conosciuta") + "</button>" +
    '<button type="button" class="btn" aria-pressed="' + fav + '" data-act="best-fav" data-arg="' +
    beast.id + '">' + icon("star", 13) + (fav ? " Preferita" : " Preferita") + "</button>" +
    '<label class="btn beast-photo-btn">' + icon("image", 13) + " Cambia foto" +
    '<input type="file" accept="image/*" class="beast-photo-input" aria-label="Carica una foto per ' +
    esc(beast.name) + '" data-best-photo="' + beast.id + '"></label>' +
    (b.photos[beast.id]
      ? '<button type="button" class="btn" data-act="best-photo-reset" data-arg="' + beast.id +
        '">Foto originale</button>'
      : "") +
    "</div></div></article>";
  return h;
}
function bestiaryPage() {
  const c = C(), r = R(), b = bestiaryState();
  const all = window.BESTIARIO || [];
  const row = progressionFor(c.level);
  const active = b.activeForm ? all.find((x) => x.id === b.activeForm.id) : null;
  let list = all.slice();
  const q = normalizeKey(ui.bestQuery || "");
  if (q) list = list.filter((x) => normalizeKey(x.name).includes(q));
  if (ui.bestCr) list = list.filter((x) => x.crLabel === ui.bestCr);
  if (ui.bestMove) list = list.filter((x) =>
    ui.bestMove === "terra" ? beastMoveKinds(x).length === 0 : beastMoveKinds(x).includes(ui.bestMove));
  if (ui.bestSize) list = list.filter((x) => x.size === ui.bestSize);
  if (ui.bestOnlyAvailable) list = list.filter(beastAvailable);
  if (ui.bestOnlyKnown) list = list.filter((x) => b.known.includes(x.id));
  if (ui.bestOnlyFav) list = list.filter((x) => b.favorites.includes(x.id));
  list.sort((x, y) =>
    (b.favorites.includes(y.id) - b.favorites.includes(x.id)) ||
    (beastAvailable(y) - beastAvailable(x)) || x.cr - y.cr ||
    x.name.localeCompare(y.name, "it"));
  const crOptions = [...new Set(all.map((x) => x.crLabel))];
  const sel = (key, label, options) =>
    '<label class="lore-filter">' + label + ' <select aria-label="' + label +
    '" data-lore-filter="' + key + '">' +
    options.map(([v, t]) => '<option value="' + esc(v) + '"' +
      (ui[key] === v ? " selected" : "") + ">" + esc(t) + "</option>").join("") +
    "</select></label>";
  const check = (key, label) =>
    '<label class="lore-filter lore-check"><input type="checkbox" data-lore-filter="' + key + '"' +
    (ui[key] ? " checked" : "") + "> " + label + "</label>";
  let h = "<div>" + chapterHeading("Bestiario",
    "Le bestie dell'Appendice B del Manuale del Giocatore 2024 in cui Hiril può trasformarsi con Forma Selvatica. Al livello " + c.level +
    " (Circolo della Luna): GS fino a " + beastMaxCr() + ", niente forme volanti fino al livello 8, " +
    beastKnownMax() + " forme conosciute. Usi Forma Selvatica: " + r.channelDivinity + "/" + row.channel +
    ". In forma: CA Lunare 13 + Saggezza (ora 19) se superiore alla CA della bestia e PF temporanei pari a 3 × livello (ora 12).");
  if (active) {
    h += '<div class="beast-active-banner" role="status">' + icon("paw", 18) +
      "<span><strong>Forma attiva: " + esc(active.name) + "</strong> · GS " + esc(active.crLabel) +
      " · CA in forma " + Math.max(active.ca, 13 + abilityMod(c.abilities.wis)) +
      " · PF " + r.hpCurrent + "/" + r.hpMax +
      (r.hpTemp ? " (+" + r.hpTemp + " temporanei)" : "") +
      " · durata fino a " + Math.floor(c.level / 2) + " ore</span>" +
      '<button type="button" class="btn btn-red" data-act="best-revert">Torna alla forma normale</button></div>';
  }
  h += '<div class="beast-filters">' +
    '<label class="search-box">' + icon("search", 15) +
    '<input type="search" aria-label="Cerca un animale nel bestiario" placeholder="Cerca un animale…" value="' +
    esc(ui.bestQuery || "") + '" data-search="bestQuery"></label>' +
    sel("bestCr", "GS", [["", "Tutti i GS"]].concat(crOptions.map((v) => [v, "GS " + v]))) +
    sel("bestMove", "Movimento", [["", "Tutti"], ["terra", "Solo terra"], ["volo", "Volo"],
      ["nuoto", "Nuoto"], ["scalata", "Scalata"], ["scavo", "Scavo"]]) +
    sel("bestSize", "Taglia", [["", "Tutte"]].concat(
      ["Minuscola", "Piccola", "Media", "Grande", "Enorme"].map((v) => [v, v]))) +
    check("bestOnlyAvailable", "Solo disponibili ora") +
    check("bestOnlyKnown", "Conosciute (" + b.known.length + "/" + beastKnownMax() + ")") +
    check("bestOnlyFav", "Preferite") +
    "</div>";
  h += '<p class="beast-count" role="status">' + list.length + " animali" +
    (list.length !== all.length ? " su " + all.length : "") +
    " · forme conosciute " + b.known.length + "/" + beastKnownMax() + "</p>";
  h += list.length
    ? '<div class="beast-list">' + list.map(beastCardHtml).join("") + "</div>"
    : '<p class="beast-empty">Nessun animale con questi filtri: allarga la ricerca.</p>';
  h += '<p class="beast-source">Schede e illustrazioni dal Manuale del Giocatore 2024, Appendice B ' +
    "(pp. 346–359): solo le 43 bestie, niente imp, pseudodrago, quasit, scheletro, sfinge, slaad, " +
    "spiritello o zombi. Hanno un'illustrazione nel manuale solo Coccodrillo, Gatto, Lupo, Mastino, " +
    "Pipistrello, Ragno gigante, Rana e Tasso gigante: per gli altri animali c'è un segnaposto, " +
    "cambiabile con «Cambia foto». Le forme più scure si sbloccano salendo di livello.</p>";
  return h + "</div>";
}
async function uploadBeastPhoto(id, file) {
  if (!file.type.startsWith("image/")) {
    ui.notice = "Il file scelto non è un'immagine: foto non caricata.";
    render();
    return;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = 640; canvas.height = 420;
    const ctx = canvas.getContext("2d");
    const scale = Math.max(640 / bitmap.width, 420 / bitmap.height);
    const w = bitmap.width * scale, hgt = bitmap.height * scale;
    ctx.drawImage(bitmap, (640 - w) / 2, (420 - hgt) / 2, w, hgt);
    bitmap.close();
    const b = bestiaryState();
    const previous = b.photos[id];
    b.photos[id] = canvas.toDataURL("image/jpeg", 0.82);
    if (!persist()) {
      if (previous) b.photos[id] = previous; else delete b.photos[id];
      ui.notice = "Foto troppo grande per lo spazio del browser: prova un'immagine più leggera.";
    } else {
      ui.notice = "Foto salvata nel bestiario.";
    }
  } catch (e) {
    ui.notice = "Non sono riuscito a leggere l'immagine scelta: foto non caricata.";
  }
  render();
}
function diarioPage() {
  let body = "";
  if (ui.diarioSection === "storia") body = entrySection("storia", false);
  else if (ui.diarioSection === "lore") body = entrySection("lore", false);
  else if (ui.diarioSection === "party") body = entrySection("party", false);
  else if (ui.diarioSection === "note") body = notesSection();
  
  else body = entrySection("session", false);
  const quick = "";
  return "<div>" + chapterHeading("Diario") +
    sectionTabs("diario-section", "Sezioni del diario", ui.diarioSection, [
      ["storia", "Storia di Hiril"], ["sessioni", "Sessioni e recap"], ["lore", "Lore e luoghi"],
      ["party", "Personaggi e party"], ["note", "Note e schizzi"],
    ]) + quick + body + "</div>";
}
/* ---------- Podcast in Diario: due serie, episodi modificabili ---------- */
function podcastPlayable(url) { return /^https?:\/\/\S+$/i.test(String(url || "").trim()); }
const PODCAST_PAGE_URL = "";
function podcastIsGithub(episode) {
  return false;
}
let podcastAudioPromise = null;
function loadGithubPodcastAudio() {
  if (window.PODCAST_HIRIL) return Promise.resolve(window.PODCAST_HIRIL);
  if (podcastAudioPromise) return podcastAudioPromise;
  podcastAudioPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = ""; window.PODCAST_HIRIL_READY = Promise.resolve(null);
    script.async = true;
    script.onload = () => {
      if (window.PODCAST_HIRIL) resolve(window.PODCAST_HIRIL);
      else if (window.PODCAST_HIRIL_READY) {
        window.PODCAST_HIRIL_READY.then(resolve).catch(() => {
          podcastAudioPromise = null;
          reject(new Error("audio non caricato dalle parti podcast"));
        });
      } else { podcastAudioPromise = null; script.remove(); reject(new Error("audio mancante")); }
    };
    script.onerror = () => {
      podcastAudioPromise = null; script.remove();
      reject(new Error("caricamento podcast fallito"));
    };
    document.head.appendChild(script);
  });
  return podcastAudioPromise;
}
function prepareGithubPodcast(episode) {
  if (!episode || ui.podcastLoaded[episode.id] || ui.podcastLoading[episode.id]) return;
  ui.podcastLoading[episode.id] = true;
  ui.podcastAudioError[episode.id] = "";
  render();
  loadGithubPodcastAudio()
    .then((src) => { ui.podcastLoaded[episode.id] = src; })
    .catch(() => {
      ui.podcastAudioError[episode.id] = "Audio non caricato: controlla la connessione e riprova.";
    })
    .finally(() => { ui.podcastLoading[episode.id] = false; render(); });
}
function podcastFormHtml() {
  const d = ui.podcastDraft;
  if (!d) return "";
  const series = PODCAST_SERIES.find((x) => x.id === d.series) || PODCAST_SERIES[0];
  return '<form class="inline-form podcast-form" data-form="podcast">' +
    '<h3 class="podcast-form-title">' + (d.id ? "Modifica episodio" : "Nuovo episodio") +
    " · " + esc(series.title) + "</h3>" +
    '<div class="form-grid podcast-grid">' +
    '<div><label class="label" for="pod-title">Titolo</label>' +
    '<input class="field" id="pod-title" aria-label="Titolo dell\'episodio" maxlength="160" ' +
    'placeholder="Es. Recap: la notte in mongolfiera" value="' + esc(d.title) + '" data-draft="podcastDraft.title"></div>' +
    '<div><label class="label" for="pod-date">Data</label>' +
    '<input class="field" id="pod-date" type="date" aria-label="Data dell\'episodio" value="' +
    (/^\d{4}-\d{2}-\d{2}$/.test(d.dateText) ? d.dateText : "") + '" data-draft="podcastDraft.dateText"></div></div>' +
    '<div style="margin-top:10px"><label class="label" for="pod-desc">Descrizione</label>' +
    '<textarea class="field" id="pod-desc" aria-label="Descrizione dell\'episodio" maxlength="2000" rows="3" ' +
    'placeholder="Di cosa parla l\'episodio, cosa ricordare, quando ascoltarlo…" data-draft="podcastDraft.description">' +
    esc(d.description) + "</textarea></div>" +
    '<div style="margin-top:10px"><label class="label" for="pod-url">Link audio (MP3)</label>' +
    '<input class="field" id="pod-url" type="url" inputmode="url" aria-label="Link audio dell\'episodio" maxlength="2000" ' +
    'placeholder="https://…/episodio.mp3 — vuoto finché la registrazione non è pronta" value="' +
    esc(d.audioUrl) + '" data-draft="podcastDraft.audioUrl"></div>' +
    (ui.podcastError ? '<p role="alert" class="podcast-error">' + esc(ui.podcastError) + "</p>" : "") +
    '<div class="podcast-actions">' +
    '<button type="submit" class="btn btn-red">' + icon("check", 14) + " Salva episodio</button>" +
    '<button type="button" class="btn" data-act="podcast-cancel">' + icon("x", 14) + " Annulla</button></div></form>";
}
function podcastSection() {
  const c = C();
  let h = '<div class="podcast-wrap">';
  PODCAST_SERIES.forEach((series) => {
    const episodes = (c.podcasts || []).filter((e) => e.series === series.id).slice()
      .sort((a, b) => String(b.dateText || "").localeCompare(String(a.dateText || "")));
    h += '<section aria-label="Podcast: ' + esc(series.title) + '" class="podcast-series">' +
      '<h2 class="podcast-series-title" style="margin-top:32px">' + icon("headphones", 18) + " " + esc(series.title) + " " +
      plusBtn("podcast-add", series.id, "Aggiungi episodio alla serie: " + series.title) + "</h2>" +
"";
    if (episodes.length === 0) {
      h += '<p class="podcast-empty">' + esc(series.empty) + "</p>";
    }
    h += '<ul class="podcast-list">' + episodes.map((episode) => {
      let item = '<li class="podcast-card"><div class="podcast-head">' +
        '<h3>' + esc(episode.title) + "</h3>" +
        (episode.dateText ? '<span class="podcast-date">' + esc(formatEntryDate(episode.dateText)) + "</span>" : "") +
        "</div>" +
        (episode.description ? '<p class="podcast-desc">' + esc(episode.description) + "</p>" : "");
      if (podcastPlayable(episode.audioUrl)) {
        if (podcastIsGithub(episode) && !ui.podcastLoaded[episode.id]) {
          item += '<div class="podcast-actions"><button type="button" class="btn btn-red" ' +
            (ui.podcastLoading[episode.id] ? "disabled " : "") +
            'aria-label="Ascolta: ' + esc(episode.title) + '" data-act="podcast-play" data-arg="' +
            esc(episode.id) + '">' + icon("play", 15) + " " +
            (ui.podcastLoading[episode.id] ? "Carico l'audio…" : "Ascolta l'episodio") +
            "</button></div>" +
            (ui.podcastAudioError[episode.id]
              ? '<p role="alert" class="podcast-error">' + esc(ui.podcastAudioError[episode.id]) + "</p>"
              : "");
        } else {
          item += '<audio controls ' + (podcastIsGithub(episode) ? 'autoplay preload="auto" ' : 'preload="none" ') +
            'src="' + esc(podcastIsGithub(episode) ? ui.podcastLoaded[episode.id] : episode.audioUrl.trim()) +
            '" aria-label="Ascolta: ' + esc(episode.title) + '" class="podcast-player"></audio>';
        }
        item +=
          '<div class="podcast-actions">' +
          '<button type="button" class="btn btn-red" aria-label="Condividi o copia il link di: ' +
          esc(episode.title) + '" data-act="podcast-share" data-arg="' + esc(episode.id) + '">' +
          icon("share", 14) + " Condividi / copia link</button>" +
          '<a href="' + esc(podcastIsGithub(episode) ? PODCAST_PAGE_URL : episode.audioUrl.trim()) +
          '" target="_blank" rel="noreferrer" class="podcast-open">' +
          (podcastIsGithub(episode) ? "Apri pagina Podcast" : "Apri l'audio") + "</a></div>" +
          (ui.podcastShareStatus[episode.id]
            ? '<p role="status" class="podcast-share-status">' + esc(ui.podcastShareStatus[episode.id]) + "</p>"
            : "");
      } else {
        item += '<p class="podcast-pending">Audio in arrivo: incolla il link con ' +
          "«Modifica episodio» quando la registrazione è pronta.</p>";
      }
      item += '<div class="podcast-actions podcast-card-actions">' +
        '<button type="button" class="btn" aria-label="Modifica episodio: ' + esc(episode.title) +
        '" data-act="podcast-edit" data-arg="' + esc(episode.id) + '">' +
        icon("pencil", 13) + " Modifica episodio</button>";
      if (ui.podcastConfirmDelete === episode.id) {
        item += '<span class="confirm-inline"><span class="q">Eliminare «' + esc(episode.title) + '»?</span>' +
          '<button type="button" class="btn btn-red" data-act="podcast-delete-confirm" data-arg="' +
          esc(episode.id) + '">Sì, elimina</button>' +
          '<button type="button" class="btn" data-act="podcast-delete-cancel">Annulla</button></span>';
      } else {
        item += '<button type="button" class="btn" aria-label="Elimina episodio: ' + esc(episode.title) +
          '" data-act="podcast-delete" data-arg="' + esc(episode.id) + '">' +
          icon("trash", 13) + " Elimina</button>";
      }
      item += "</div>";
      if (ui.podcastDraft && ui.podcastDraft.id === episode.id) item += podcastFormHtml();
      return item + "</li>";
    }).join("") + "</ul>";
    if (ui.podcastDraft && !ui.podcastDraft.id && ui.podcastDraft.series === series.id) {
      h += podcastFormHtml();
    }
    h += "</section>";
  });
  return h + "</div>";
}
function extraPage() {
  const body = ui.extraSection === "backup"
    ? "<div>" + backupPanel() + "</div>"
    : ui.extraSection === "diario"
      ? diarioPage()
      : progressionPage();
  return "<div>" + chapterHeading("Extra") +
    sectionTabs("extra-section", "Sezioni extra", ui.extraSection, [
      ["progressione", "Progressione del Druido"],
      ["diario", "Diario"],
      ["backup", "Contenuti extra e backup"],
    ]) + body + "</div>";
}
const ENTRY_CONFIG = {
  storia: { heading: "Storia di Hiril",
    emptyTitle: "La storia è ancora da scrivere",
    emptyText: "Aggiungi il primo capitolo della storia di Hiril, dal Bosco Frondoso al Marchio della Luna d\'Argento.",
    addLabel: "Aggiungi il primo capitolo", titleLabel: "Titolo del capitolo",
    titlePlaceholder: "Es. Capitolo 22 — Dopo Oros Vulk", extraLabel: "Capitolo e periodo",
    extraPlaceholder: "Es. Capitolo 22 · Gennaio 2027",
    bodyLabel: "Capitolo", bodyPlaceholder: "Scrivi come Hiril, in prima persona…",
    showDate: true, dateAsText: true },
  session: { heading: "Sessioni e recap",
    emptyTitle: "Nessuna sessione ancora raccontata",
    emptyText: "Quando la prossima sessione finisce, scrivi qui il recap: cosa è successo, chi avete incontrato e il momento che non vuoi dimenticare.",
    addLabel: "Scrivi la prima sessione", titleLabel: "Titolo della sessione",
    titlePlaceholder: "Es. La discesa nella cripta", extraLabel: "Momenti memorabili",
    extraPlaceholder: "La frase, il tiro di dado o la scena da ricordare…", extraAsBlock: true,
    bodyLabel: "Recap", bodyPlaceholder: "Racconta la sessione…", showDate: true, chronological: true },
  lore: { heading: "Lore e luoghi",
    emptyTitle: "Le mappe sono ancora bianche",
    emptyText: "Aggiungi il primo luogo o frammento di lore che il party ha scoperto, così non andrà perduto tra una sessione e l'altra.",
    addLabel: "Aggiungi la prima voce di lore", titleLabel: "Nome del luogo o della voce",
    titlePlaceholder: "Es. La torre sommersa", extraLabel: "Tipo e area",
    extraPlaceholder: "Es. Luogo · Deserto di Solis — oppure Fazione, Figura, Evento…",
    bodyLabel: "Descrizione", bodyPlaceholder: "Cosa sapete di questo luogo o di questa storia…" },
  party: { heading: "Personaggi e party",
    emptyTitle: "Hiril viaggia ancora da sola, su queste pagine",
    emptyText: "Aggiungi i compagni del party e i personaggi importanti incontrati in campagna.",
    addLabel: "Aggiungi il primo personaggio", titleLabel: "Nome del personaggio",
    titlePlaceholder: "Es. Nome del compagno", extraLabel: "Ruolo, razza o classe",
    extraPlaceholder: "Es. Compagnia dei Sette · Druida — oppure locandiere, rivale…",
    bodyLabel: "Scheda: storia, relazioni, oggetti ed eventi",
    bodyPlaceholder: "Storia nota, relazione con Hiril, oggetti ed eventi importanti…" },
  note: { heading: "Note scritte",
    emptyTitle: "Nessuna nota ancora",
    emptyText: "Scrivi qui idee, indizi, nomi da ricordare e tutto ciò che non deve andare perduto tra una sessione e l'altra.",
    addLabel: "Scrivi la prima nota", titleLabel: "Titolo della nota",
    titlePlaceholder: "Es. Indizi sulla cripta", extraLabel: "Categoria o tag",
    extraPlaceholder: "Es. Indizi, Da fare, Nomi…", bodyLabel: "Nota", bodyPlaceholder: "Scrivi liberamente…" },
};
function formatEntryDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!m) return value || "";
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    .toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
}
/* Tipo e area di una voce Lore si leggono da «Tipo · Area» nel campo tipo. */
function loreParts(entry) {
  const parts = String(entry.extra || "").split(/[·|]/).map((x) => x.trim()).filter(Boolean);
  return { type: parts[0] || "", area: parts.slice(1).join(" · ") };
}
/* Ottimizzazione Diario (2026-12-29): ricerca senza accenti e multi-parola,
   ordine consigliato con gruppi, filtri party/note, testi lunghi espandibili
   e segnalazione dei possibili duplicati senza cancellare contenuti diversi. */
function entryMatchesQuery(entry, query) {
  const terms = normalizeKey(query).split(" ").filter(Boolean);
  if (!terms.length) return true;
  const haystack = normalizeKey(
    entry.title + " " + entry.extra + " " + entry.body + " " + entry.dateText);
  return terms.every((term) => haystack.includes(term));
}
function entryUpdatedTime(entry) {
  const time = Date.parse(entry.updatedAt || entry.createdAt || "");
  return Number.isFinite(time) ? time : 0;
}
function partyRank(entry) {
  const title = normalizeKey(entry.title);
  const extra = normalizeKey(entry.extra);
  if (title.startsWith("scheda")) return 0;
  const known = { thordak: 1, loki: 2, enel: 3, fiona: 4, zarak: 5, otto: 6, hiril: 7 };
  const first = title.split(" ")[0] || "";
  if (known[first] !== undefined) return known[first];
  if (title.startsWith("boreas")) return 90;
  if (extra.includes("compagnia dei sette")) return 20;
  if (extra.includes("alleat")) return 80;
  return 50;
}
function isCompagniaEntry(entry) { return partyRank(entry) <= 20; }
function loreTypeRank(type) {
  const key = normalizeKey(type);
  if (key.startsWith("luog")) return 0;
  if (key.startsWith("figur")) return 1;
  if (key.startsWith("event")) return 2;
  if (key.startsWith("oggett")) return 3;
  if (key.startsWith("fazion")) return 4;
  if (key.startsWith("titol")) return 5;
  return type ? 6 : 7;
}
function loreGroupLabel(type) {
  const key = normalizeKey(type);
  if (key.startsWith("luog")) return "Luoghi";
  if (key.startsWith("figur")) return "Figure";
  if (key.startsWith("event")) return "Eventi";
  if (key.startsWith("oggett")) return "Oggetti";
  if (key.startsWith("fazion")) return "Fazioni";
  if (key.startsWith("titol")) return "Titoli";
  return type || "Altre voci";
}
function noteTags(entry) {
  return String(entry.extra || "").split(/[,;]/).map((tag) => tag.trim()).filter(Boolean);
}
function entryBodyPreview(body) {
  const text = String(body || "");
  if (text.length <= 760) return text;
  const cut = text.slice(0, 620);
  const paragraph = cut.lastIndexOf("\n\n");
  const space = cut.lastIndexOf(" ");
  const end = paragraph > 320 ? paragraph : space > 320 ? space : 620;
  return cut.slice(0, end).trim() + "…";
}
/* Mappe illustrate originali per i luoghi chiave (2026-12-27): mostrate finché
   Andrea non carica una sua mappa, che ha sempre precedenza. */
const BUNDLED_MAPS = [
  { match: /sonno del drago/i, src: (window.HIRIL_MAPS||{}).sonno||"", caption: "Mappa illustrata di Sonno del Drago" },
  { match: /veridiana|foresta di smeraldo/i, src: (window.HIRIL_MAPS||{}).veridiana||"", caption: "Mappa illustrata di Veridiana e della Foresta di Smeraldo" },
  { match: /^zahar$/i, src: (window.HIRIL_MAPS||{}).zahar||"", caption: "Mappa illustrata di Zahar" },
  { match: /distesa di glacis|oros vulk/i, src: (window.HIRIL_MAPS||{}).glacis||"", caption: "Mappa illustrata della Distesa di Glacis e di Oros Vulk" },
];
function bundledMapFor(title) {
  return BUNDLED_MAPS.find((m) => m.match.test(title || ""));
}
function loreMapHtml(entry) {
  const bundled = entry.mapDataUrl ? null : bundledMapFor(entry.title);
  if (entry.mapDataUrl || bundled) {
    const src = entry.mapDataUrl || bundled.src;
    return '<div class="lore-map">' +
      '<button type="button" class="lore-map-thumb" aria-label="Ingrandisci la mappa di ' + esc(entry.title) +
      '" data-act="map-open" data-arg="' + entry.id + '">' +
      '<img src="' + esc(src) + '" alt="' + esc(bundled ? bundled.caption : "Mappa di " + entry.title) + '" loading="lazy"></button>' +
      '<div class="actions">' +
      '<button type="button" class="btn btn-red" data-act="map-open" data-arg="' + entry.id + '">' +
      icon("map", 14) + " Ingrandisci mappa</button>" +
      (bundled ? '<span class="small muted">' + esc(bundled.caption) + ': carica la tua mappa per sostituirla.</span>' : "") +
      '<label class="btn file-btn">' + (bundled ? "Carica la tua mappa" : "Sostituisci mappa") +
      '<input type="file" accept="image/*" aria-label="Sostituisci la mappa di ' + esc(entry.title) +
      '" hidden data-map-file="' + entry.id + '"></label>' +
      (bundled ? "" : ui.mapConfirmRemove === entry.id
        ? '<span class="confirm-inline"><span class="q">Rimuovere la mappa di «' + esc(entry.title) + '»?</span>' +
          '<button type="button" class="btn btn-red" data-act="map-remove-confirm" data-arg="' + entry.id + '">Sì, rimuovi</button>' +
          '<button type="button" class="btn" data-act="map-remove-cancel">Annulla</button></span>'
        : '<button type="button" class="btn" data-act="map-remove" data-arg="' + entry.id + '">' +
          icon("trash", 14) + " Rimuovi mappa</button>") +
      "</div></div>";
  }
  return '<div class="lore-map"><div class="actions">' +
    '<label class="btn btn-outline-red file-btn">' + icon("map", 15) + " Carica mappa" +
    '<input type="file" accept="image/*" aria-label="Carica una mappa per ' + esc(entry.title) +
    '" hidden data-map-file="' + entry.id + '"></label>' +
    '<span class="small muted">Immagine dal dispositivo: viene ridimensionata, salvata in questo browser e inclusa nel backup JSON.</span>' +
    "</div></div>";
}
function partyPhotoHtml(entry) {
  const photo = entry.photoDataUrl || "";
  let h = '<div class="party-photo">';
  h += '<div class="actions">' +
    '<label class="btn btn-outline-red file-btn">' + icon("image", 15) + " " +
    (photo ? "Cambia foto" : "Carica foto") +
    '<input type="file" accept="image/*" aria-label="' +
    (photo ? "Cambia" : "Carica") + ' la foto di ' + esc(entry.title) +
    '" hidden data-photo-file="' + entry.id + '"></label>';
  if (photo) {
    h += ui.photoConfirmRemove === entry.id
      ? '<span class="confirm-inline"><span class="q">Rimuovere la foto di «' + esc(entry.title) + '»?</span>' +
        '<button type="button" class="btn btn-red" data-act="photo-remove-confirm" data-arg="' + entry.id + '">Sì, rimuovi</button>' +
        '<button type="button" class="btn" data-act="photo-remove-cancel">Annulla</button></span>'
      : '<button type="button" class="btn" data-act="photo-remove" data-arg="' + entry.id + '">' +
        icon("trash", 14) + " Rimuovi foto</button>";
  }
  h += '<span class="small muted">' + (photo
    ? "Foto accanto al nome, stesso formato per tutti."
    : "Aggiungi una foto: comparirà accanto al nome.") +
    "</span></div></div>";
  return h;
}
function entrySection(kind, withHeading) {
  const cfg = ENTRY_CONFIG[kind];
  const entries = state.entries.filter((e) => e.kind === kind);
  const query = ui.entryQuery[kind] || "";
  const sort = (kind === "session" || kind === "storia") ? "consigliato" : (ui.entrySort[kind] || "consigliato");
  const countBy = (values) => {
    const counts = new Map();
    values.filter(Boolean).forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0], "it"));
  };
  const loreTypes = kind === "lore" ? countBy(entries.map((e) => loreParts(e).type)) : [];
  const loreAreas = kind === "lore" ? countBy(entries.map((e) => loreParts(e).area)) : [];
  const noteTagOptions = kind === "note"
    ? countBy(entries.flatMap((e) => noteTags(e))) : [];
  const duplicateTitleCounts = new Map();
  entries.forEach((entry) => {
    const key = normalizeKey(entry.title);
    if (key) duplicateTitleCounts.set(key, (duplicateTitleCounts.get(key) || 0) + 1);
  });
  const duplicateTitles = Array.from(duplicateTitleCounts.entries())
    .filter(([, count]) => count > 1)
    .map(([key, count]) => ({
      title: (entries.find((e) => normalizeKey(e.title) === key) || {}).title || key,
      count,
    }))
    .sort((a, b) => a.title.localeCompare(b.title, "it"));
  const isDuplicateTitle = (entry) =>
    (duplicateTitleCounts.get(normalizeKey(entry.title)) || 0) > 1;

  let visible = entries.filter((e) => entryMatchesQuery(e, query));
  if (kind === "lore") {
    if (ui.loreType) visible = visible.filter((e) => loreParts(e).type === ui.loreType);
    if (ui.loreArea) visible = visible.filter((e) => loreParts(e).area === ui.loreArea);
    if (ui.loreOnlyMaps) visible = visible.filter((e) => e.mapDataUrl || bundledMapFor(e.title));
  }
  if (kind === "party") {
    if (ui.partyFilter === "compagnia") visible = visible.filter(isCompagniaEntry);
    if (ui.partyFilter === "alleati") visible = visible.filter((e) => !isCompagniaEntry(e));
    if (ui.partyFilter === "foto") visible = visible.filter((e) => e.photoDataUrl);
    if (ui.partyFilter === "senza-foto") visible = visible.filter((e) => !e.photoDataUrl);
  }
  if (kind === "note" && ui.noteTag) {
    visible = visible.filter((e) => noteTags(e).some((tag) =>
      normalizeKey(tag) === normalizeKey(ui.noteTag)));
  }
  visible = visible.slice().sort((a, b) => {
    if (cfg.chronological) {
      const ka = /^\d{4}-\d{2}-\d{2}$/.test(a.dateText) ? a.dateText : "";
      const kb = /^\d{4}-\d{2}-\d{2}$/.test(b.dateText) ? b.dateText : "";
      return ka.localeCompare(kb) || a.id - b.id;
    }
    if (sort === "titolo") return a.title.localeCompare(b.title, "it") || a.id - b.id;
    if (sort === "recenti") return entryUpdatedTime(b) - entryUpdatedTime(a) || b.id - a.id;
    if (sort === "vecchie") return entryUpdatedTime(a) - entryUpdatedTime(b) || a.id - b.id;
    if (kind === "lore") {
      const typeA = loreParts(a).type;
      const typeB = loreParts(b).type;
      return loreTypeRank(typeA) - loreTypeRank(typeB) ||
        typeA.localeCompare(typeB, "it") ||
        a.title.localeCompare(b.title, "it") || a.id - b.id;
    }
    if (kind === "party") {
      return partyRank(a) - partyRank(b) ||
        a.title.localeCompare(b.title, "it") || a.id - b.id;
    }
    if (kind === "storia") {
      return storiaRank(a) - storiaRank(b) || a.id - b.id;
    }
    if (kind === "note") {
      const tagA = noteTags(a)[0] || "";
      const tagB = noteTags(b)[0] || "";
      return (tagA ? 0 : 1) - (tagB ? 0 : 1) ||
        tagA.localeCompare(tagB, "it") ||
        entryUpdatedTime(b) - entryUpdatedTime(a) || b.id - a.id;
    }
    return a.id - b.id;
  });
  const grouped = (() => {
    if (cfg.chronological || sort !== "consigliato" || kind === "session" || kind === "storia") {
      return [{ label: "", entries: visible }];
    }
    const groups = new Map();
    visible.forEach((entry) => {
      const label = kind === "lore"
        ? loreGroupLabel(loreParts(entry).type)
        : kind === "party"
          ? (isCompagniaEntry(entry) ? "Compagnia dei Sette" : "Alleati e altri personaggi")
          : (noteTags(entry)[0] || "Senza categoria");
      groups.set(label, (groups.get(label) || []).concat([entry]));
    });
    const result = Array.from(groups.entries()).map(([label, groupEntries]) =>
      ({ label, entries: groupEntries }));
    if (kind === "note" && result.length === 1 && result[0].label === "Senza categoria") {
      return [{ label: "", entries: visible }];
    }
    return result;
  })();
  const hasActiveFilters = Boolean(query.trim() || ui.loreType || ui.loreArea ||
    ui.loreOnlyMaps || ui.partyFilter || ui.noteTag || sort !== "consigliato");
  const editing = ui.entryEditing && ui.entryEditing.kind === kind ? ui.entryEditing : null;
  let h = "<div>";
  {
    let sh = '<label class="search-wrap" style="flex:1;min-width:200px">' + icon("search", 15) +
      '<input class="search-input" type="search" aria-label="' +
      (kind === "storia" ? "Cerca nei capitoli della storia" :
        kind === "session" ? "Cerca nei riassunti delle sessioni" :
        kind === "lore" ? "Cerca in lore e luoghi" :
        kind === "party" ? "Cerca nei personaggi e party" : "Cerca nelle note") +
      '" placeholder="' +
      (kind === "storia" ? "Cerca nei capitoli (luogo, nome, evento)…" :
        kind === "session" ? "Cerca nei riassunti (luogo, nome, evento)…" :
        kind === "lore" ? "Cerca un luogo, una figura, un evento…" :
        kind === "party" ? "Cerca un compagno, ruolo, oggetto…" :
        "Cerca nelle note (titolo, categoria, testo)…") +
      '" value="' + esc(query) + '" data-search="entryQuery.' + kind + '"></label>';
    {
      let fh = '<div class="lore-filter-row">';
      if (kind === "lore") {
        fh += '<label class="lore-filter">Tipo <select aria-label="Filtra per tipo" data-lore-filter="loreType">' +
          '<option value="">Tutti i tipi (' + entries.length + ')</option>' +
          loreTypes.map(([t, count]) => '<option value="' + esc(t) + '"' +
            (ui.loreType === t ? " selected" : "") + ">" + esc(t) + " (" + count + ")</option>").join("") +
          "</select></label>" +
          (loreAreas.length
            ? '<label class="lore-filter">Area <select aria-label="Filtra per area o regione" data-lore-filter="loreArea">' +
              '<option value="">Tutte le aree</option>' +
              loreAreas.map(([a, count]) => '<option value="' + esc(a) + '"' +
                (ui.loreArea === a ? " selected" : "") + ">" + esc(a) + " (" + count + ")</option>").join("") +
              "</select></label>"
            : "") +
          '<label class="lore-filter lore-check"><input type="checkbox" data-lore-filter="loreOnlyMaps"' +
          (ui.loreOnlyMaps ? " checked" : "") + "> Solo con mappa</label>";
      }
      if (kind === "party") {
        fh += '<label class="lore-filter">Gruppo <select aria-label="Filtra personaggi per gruppo" data-entry-filter="party:partyFilter">' +
          '<option value=""' + (!ui.partyFilter ? " selected" : "") + ">Tutti (" + entries.length + ")</option>" +
          '<option value="compagnia"' + (ui.partyFilter === "compagnia" ? " selected" : "") +
            ">Compagnia dei Sette (" + entries.filter(isCompagniaEntry).length + ")</option>" +
          '<option value="alleati"' + (ui.partyFilter === "alleati" ? " selected" : "") +
            ">Alleati e altri (" + entries.filter((e) => !isCompagniaEntry(e)).length + ")</option>" +
          '<option value="foto"' + (ui.partyFilter === "foto" ? " selected" : "") +
            ">Con foto (" + entries.filter((e) => e.photoDataUrl).length + ")</option>" +
          '<option value="senza-foto"' + (ui.partyFilter === "senza-foto" ? " selected" : "") +
            ">Senza foto (" + entries.filter((e) => !e.photoDataUrl).length + ")</option>" +
          "</select></label>";
      }
      if (kind === "note" && noteTagOptions.length) {
        fh += '<label class="lore-filter">Categoria <select aria-label="Filtra note per categoria o tag" data-entry-filter="note:noteTag">' +
          '<option value=""' + (!ui.noteTag ? " selected" : "") + ">Tutte (" + entries.length + ")</option>" +
          noteTagOptions.map(([tag, count]) => '<option value="' + esc(tag) + '"' +
            (ui.noteTag === tag ? " selected" : "") + ">" + esc(tag) + " (" + count + ")</option>").join("") +
          "</select></label>";
      }
      fh += '<label class="lore-filter">Ordine <select aria-label="Ordina le voci" data-entry-filter="' +
        kind + ':sort">' +
        [["consigliato", "Consigliato"], ["titolo", "Titolo A–Z"],
         ["recenti", "Più recenti"], ["vecchie", "Più vecchie"]]
          .map(([value, label]) => '<option value="' + value + '"' +
            (sort === value ? " selected" : "") + ">" + label + "</option>").join("") +
        "</select></label>" +
        (hasActiveFilters
          ? '<button type="button" class="btn" data-act="entry-filters-reset" data-arg="' +
            kind + '">Azzera filtri</button>'
          : "") +
        "</div>";
      h += '<div class="chapter-head">' +
        searchFilterHeading("diario-" + kind, cfg.heading || "voci del diario",
          "<h1>" + esc(cfg.heading || "") + "</h1>", sh, fh,
          { center: true, forceOpen: !!query, active: hasActiveFilters, hideTools: !!editing,
            add: editing ? "" : plusBtn("entry-add", kind, entries.length === 0 ? cfg.addLabel : kind === "storia" ? "Aggiungi un capitolo" : kind === "session" ? "Nuova sessione" : "Aggiungi una voce") }) +
        (cfg.intro ? "<p>" + esc(cfg.intro) + "</p>" : "") + ornament() + "</div>";
    }
    if (!editing) {
    if (duplicateTitles.length) {
      h += '<p class="duplicate-warning" role="status">Possibili duplicati: ' +
        duplicateTitles.map((d) => esc(d.title) + " (" + d.count + " voci)").join(", ") +
        ". Non ho cancellato nulla: confronta le voci con lo stesso titolo ed elimina solo quella in più, se serve.</p>";
    }
    }
  }
  if (editing && ui.entryDraft) {
    const d = ui.entryDraft;
    h += '<form class="entry-form" data-form="entry" data-arg="' + kind + '"><h2>' +
      esc(editing.id === null
        ? (ui.entryDraftIsNewSession && kind === "session"
          ? "Nuova sessione — recap da compilare" : cfg.addLabel)
        : "Modifica la voce") + '</h2><div class="fields">' +
      '<div><label class="field-label" for="' + kind + '-title">' + esc(cfg.titleLabel) + "</label>" +
      '<input class="field" id="' + kind + '-title" maxlength="160" placeholder="' + esc(cfg.titlePlaceholder) +
      '" value="' + esc(d.title) + '" data-draft="entryDraft.title"></div>' +
      (cfg.showDate
        ? '<div><label class="field-label" for="' + kind + '-date">' +
          (cfg.dateAsText ? "Periodo" : "Data della sessione") + '</label>' +
          '<input class="field" id="' + kind + '-date" type="' + (cfg.dateAsText ? "text" : "date") +
          '" style="max-width:224px"' + (cfg.dateAsText ? ' placeholder="Es. Gennaio 2027"' : "") +
          ' value="' + esc(d.dateText) + '" data-draft="entryDraft.dateText"></div>'
        : "") +
      (cfg.extraLabel && !cfg.extraAsBlock
        ? '<div><label class="field-label" for="' + kind + '-extra">' + esc(cfg.extraLabel) + "</label>" +
          '<input class="field" id="' + kind + '-extra" maxlength="500" placeholder="' + esc(cfg.extraPlaceholder) +
          '" value="' + esc(d.extra) + '" data-draft="entryDraft.extra"></div>'
        : "") +
      '<div><label class="field-label" for="' + kind + '-body">' + esc(cfg.bodyLabel) + "</label>" +
      '<textarea class="field" id="' + kind + '-body" maxlength="20000" rows="7" placeholder="' +
      esc(cfg.bodyPlaceholder) + '" data-draft="entryDraft.body">' + esc(d.body) + "</textarea></div>" +
      (cfg.extraLabel && cfg.extraAsBlock
        ? '<div><label class="field-label" for="' + kind + '-extra">' + esc(cfg.extraLabel) + "</label>" +
          '<textarea class="field" id="' + kind + '-extra" maxlength="500" rows="3" placeholder="' +
          esc(cfg.extraPlaceholder) + '" data-draft="entryDraft.extra">' + esc(d.extra) + "</textarea></div>"
        : "") +
      "</div>" +
      (ui.entryError ? '<p class="form-error" role="alert">' + esc(ui.entryError) + "</p>" : "") +
      '<div class="save-bar"><button type="submit" class="btn btn-red btn-big">' + icon("check", 16) + " Salva nel diario</button>" +
      '<button type="button" class="btn btn-big" data-act="entry-cancel">Annulla</button></div></form>';
  }
  if (entries.length === 0 && !editing) {
    h += '<div class="empty-state">' + icon("feather", 28) + "<h2>" + esc(cfg.emptyTitle) + "</h2><p>" +
      esc(cfg.emptyText) + "</p></div>";
  }
  if (entries.length > 0 && visible.length === 0 && !editing) {
    h += '<p class="center muted" style="padding:24px 0;font-size:15px">' +
      "Nessuna voce corrisponde a ricerca e filtri.</p>";
  }
  const articleHtml = (entry) => {
    const updated = kind === "note" && entryUpdatedTime(entry)
      ? "Aggiornata il " + new Date(entryUpdatedTime(entry)).toLocaleDateString("it-IT",
          { day: "numeric", month: "long", year: "numeric" })
      : "";
    const metaParts = [
      entry.dateText ? formatEntryDate(entry.dateText) : kind === "session" ? "Prima del 25 marzo 2026" : "",
      entry.extra && !cfg.extraAsBlock ? entry.extra : "",
      updated,
    ].filter(Boolean);
    const expanded = Boolean(ui.entryExpanded[entry.id]);
    const bodyHtml = entry.body
      ? '<p class="body">' + esc(expanded || query.trim() ? entry.body : entryBodyPreview(entry.body)) + "</p>" +
        (entry.body.length > 770 && !query.trim()
          ? '<button type="button" class="btn entry-read-more" aria-expanded="' + expanded +
            '" aria-label="' + (expanded ? "Mostra meno" : "Leggi tutto") + ": " + esc(entry.title) +
            '" data-act="entry-toggle-body" data-arg="' + entry.id + '">' +
            (expanded ? "Mostra meno" : "Leggi tutto") + "</button>"
          : "")
      : "";
    return '<article class="entry entry-box"><h2>' +
      (kind === "party" && (entry.photoDataUrl || /^irath/i.test(entry.title))
        ? '<img class="avatar" src="' + esc(safeImageDataUrl(entry.photoDataUrl) || window.HIRIL_ASSETS.avatar) + '" alt="Foto di ' + esc(entry.title) + '">'
        : "") +
      "<span>" + esc(entry.title) + "</span>" +
      (isDuplicateTitle(entry) ? '<span class="duplicate-badge">Possibile duplicato</span>' : "") +
      "</h2>" +
      (metaParts.length ? '<p class="meta">' + esc(metaParts.join(" · ")) + "</p>" : "") +
      (kind === "party" ? partyPhotoHtml(entry) : "") +
      bodyHtml +
      (entry.extra && cfg.extraAsBlock
        ? '<div class="moments"><h3>Momenti memorabili</h3><p>' + esc(entry.extra) + "</p></div>"
        : "") +
      (kind === "lore" ? loreMapHtml(entry) : "") +
      '<div class="actions"><button type="button" class="btn" data-act="entry-edit" data-arg="' + entry.id + '">' +
      icon("pencil", 14) + " Modifica</button>" +
      (ui.entryConfirmDelete === entry.id
        ? '<span class="confirm-inline"><span class="q">Eliminare davvero «' + esc(entry.title) + '»?</span>' +
          '<button type="button" class="btn btn-red" data-act="entry-delete-confirm" data-arg="' + entry.id + '">Sì, elimina</button>' +
          '<button type="button" class="btn" data-act="entry-delete-cancel">Annulla</button></span>'
        : '<button type="button" class="btn" data-act="entry-delete" data-arg="' + entry.id + '">' +
          icon("trash", 14) + " Elimina</button>") +
      "</div></article>";
  };
  h += '<div class="entry-groups">' + grouped.map((group) =>
    '<section class="entry-group"' +
    (group.label ? ' aria-label="' + esc(group.label) + '"' : "") + ">" +
    (group.label
      ? '<h3 class="entry-group-title">' + esc(group.label) +
"</h3>"
      : "") +
    '<div class="entries">' + group.entries.map(articleHtml).join("") + "</div></section>"
  ).join("") + "</div></div>";
  return h;
}
function sketchSection() {
  const colors = [["Inchiostro", "#2b2016"], ["Cremisi", "#8e2434"], ["Oro", "#96702c"], ["Grigio", "#6b6b6b"]];
  const widths = [["Sottile", 2], ["Media", 4], ["Spessa", 8]];
  const strokes = ui.sketchStrokes || [];
  return '<div><div class="sketch-tools">' +
    '<button type="button" class="chip' + (ui.sketchTool === "pen" ? " active" : "") +
    '" aria-pressed="' + (ui.sketchTool === "pen") + '" data-act="sketch-tool" data-arg="pen">' +
    icon("pen", 15) + " Penna</button>" +
    '<button type="button" class="chip' + (ui.sketchTool === "eraser" ? " active" : "") +
    '" aria-pressed="' + (ui.sketchTool === "eraser") + '" data-act="sketch-tool" data-arg="eraser">' +
    icon("eraser", 15) + " Gomma</button>" +
    '<div class="sketch-colors" role="group" aria-label="Colore dell\'inchiostro">' +
    colors.map(([name, value]) =>
      '<button type="button" class="' + (ui.sketchColor === value ? "active" : "") +
      '" aria-label="Inchiostro ' + name + '" aria-pressed="' + (ui.sketchColor === value) +
      '" style="background:' + value + '" data-act="sketch-color" data-arg="' + value + '"></button>').join("") +
    '</div><div style="display:flex;gap:6px" role="group" aria-label="Spessore del tratto">' +
    widths.map(([name, value]) =>
      '<button type="button" class="chip' + (ui.sketchWidth === value ? " active" : "") +
      '" aria-label="Penna ' + name.toLowerCase() + '" aria-pressed="' + (ui.sketchWidth === value) +
      '" data-act="sketch-width" data-arg="' + value + '">' + name + "</button>").join("") +
    '</div></div><div class="sketch-wrap"><canvas id="sketch-canvas" role="img" ' +
    'aria-label="Pagina schizzi: disegna con il dito o con il mouse"></canvas></div>' +
    '<div class="sketch-actions">' +
    '<button type="button" class="btn btn-red" data-act="sketch-save">' + icon("check", 15) + " Salva schizzo</button>" +
    '<button type="button" class="btn" data-act="sketch-undo"' + (strokes.length === 0 ? " disabled" : "") + ">" +
    icon("rotate", 15) + " Annulla ultimo tratto</button>" +
    (ui.sketchConfirmClear
      ? '<span class="confirm-inline"><span class="q">Cancellare tutto lo schizzo?</span>' +
        '<button type="button" class="btn btn-red" data-act="sketch-clear-confirm">Sì, cancella</button>' +
        '<button type="button" class="btn" data-act="sketch-clear-cancel">Annulla</button></span>'
      : '<button type="button" class="btn" data-act="sketch-clear"' + (strokes.length === 0 ? " disabled" : "") + ">" +
        icon("trash", 15) + " Cancella tutto</button>") +
    (ui.sketchStatus ? '<span role="status" class="small muted">' + esc(ui.sketchStatus) + "</span>" : "") +
    '</div><p class="small muted" style="margin-top:10px">Disegna con il dito o con il mouse: lo schizzo si salva da solo quando sollevi la penna.</p></div>';
}
function notesSection() {
  return "<div>" + (ui.notesTab === "schizzi"
      ? chapterHeading("Note e schizzi") : "") +
    '<div class="notes-tabs" role="group" aria-label="Note scritte o schizzi">' +
    '<button type="button" class="chip' + (ui.notesTab === "note" ? " active" : "") +
    '" aria-pressed="' + (ui.notesTab === "note") + '" data-act="notes-tab" data-arg="note">' +
    icon("notebook", 16) + " Note scritte</button>" +
    '<button type="button" class="chip' + (ui.notesTab === "schizzi" ? " active" : "") +
    '" aria-pressed="' + (ui.notesTab === "schizzi") + '" data-act="notes-tab" data-arg="schizzi">' +
    icon("pen", 16) + " Pagina schizzi</button></div>" +
    (ui.notesTab === "note" ? entrySection("note", false) : sketchSection()) + "</div>";
}

/* ---------- Pagina Manuale (SRD 5.2.1 italiano) ---------- */
function normalizeSearchText(value) {
  return String(value || "").toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ").trim();
}
function ensureSrdSearchIndex() {
  if (window.SRD_SEARCH_INDEX || ui.srdSearchState === "loading" || ui.srdSearchState === "error") return;
  ui.srdSearchState = "loading";
  window.__loadSrdSearch().then(() => { ui.srdSearchState = "ready"; render(); })
    .catch(() => { ui.srdSearchState = "error"; render(); });
}
/* Testo SRD pagina per pagina (srd-pages.js, estratto dal PDF ufficiale):
   caricato solo aprendo la sezione SRD. Safari ignora #page nell'iframe e
   mostrava sempre pagina 1: il visore è testo, non dipende dal PDF. */
function ensureSrdPages() {
  if (window.SRD_PAGES || ui.srdPagesState === "loading" || ui.srdPagesState === "error") return;
  ui.srdPagesState = "loading";
  window.__loadSrdPages().then(() => { ui.srdPagesState = "ready"; render(); })
    .catch(() => { ui.srdPagesState = "error"; render(); });
}
function srdPageHtml() {
  if (!window.SRD_PAGES) {
    return ui.srdPagesState === "error"
      ? '<p role="alert" class="srd-status srd-error">Testo SRD non caricato: usa «PDF ufficiale a tutto schermo» qui sopra.</p>'
      : '<p role="status" class="srd-status">Carico il testo dell\'SRD…</p>';
  }
  const blocks = window.SRD_PAGES[ui.manualPage - 1] || [];
  return '<div class="srd-page-text">' + blocks.map(([type, text], index) => {
    if (type === "h") {
      return '<h3 class="srd-h' + (index === 0 ? " srd-h-first" : "") + '">' + esc(text) + "</h3>";
    }
    if (type === "l") {
      return '<div class="srd-lines">' + String(text).split("\n").map((line) =>
        "<p>" + esc(line) + "</p>").join("") + "</div>";
    }
    if (type === "r") return '<p class="srd-row">' + esc(text) + "</p>";
    return '<p class="srd-p">' + esc(text) + "</p>";
  }).join("") + "</div>";
}
function scrollToSrdSection() {
  window.setTimeout(() => {
    const section = document.querySelector(".srd-section");
    if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
    const content = document.querySelector(".srd-content");
    if (content) content.scrollTop = 0;
  }, 60);
}
function searchSrd(query) {
  const index = window.SRD_SEARCH_INDEX;
  if (!index) return null;
  const phrase = normalizeSearchText(query).slice(0, 120);
  /* Query lunghe o ripetute: termini unici, max 8, ricerca sempre rapida. */
  const queryTerms = Array.from(new Set(phrase.split(" ").filter((t) => t.length >= 3)))
    .slice(0, 8).map((t) => t.slice(0, 40));
  if (queryTerms.length === 0) return { results: [], totalPages: 0 };
  const scores = new Map();
  const add = (page, points, term) => {
    const entry = scores.get(page) || { score: 0, matched: new Set() };
    entry.score += points;
    if (term) entry.matched.add(term);
    scores.set(page, entry);
  };
  queryTerms.forEach((queryTerm) => {
    let exactPages = [];
    const prefixPages = new Set();
    index.terms.forEach((term, i) => {
      if (term === queryTerm) exactPages = index.pages[i] || [];
      else if (term.startsWith(queryTerm)) {
        (index.pages[i] || []).forEach((page) => prefixPages.add(page));
      }
    });
    exactPages.forEach((page) => add(page, 4, queryTerm));
    prefixPages.forEach((page) => { if (!exactPages.includes(page)) add(page, 1.5, queryTerm); });
  });
  SRD_BOOKMARKS.forEach((b) => {
    const name = normalizeSearchText(b.name);
    if (name === phrase || name.includes(phrase)) add(b.page, 60);
    else if (queryTerms.some((t) => name.split(" ").includes(t))) add(b.page, 18);
  });
  SRD_CHAPTERS.forEach((ch) => {
    const name = normalizeSearchText(ch.name);
    if (name === phrase || name.startsWith(phrase)) add(ch.page, 55);
    else if (name.includes(phrase)) add(ch.page, 35);
    else if (queryTerms.some((t) => name.split(" ").includes(t))) add(ch.page, 14);
  });
  const chapterFor = (page) => {
    let current = "";
    SRD_CHAPTERS.forEach((ch) => { if (ch.page <= page) current = ch.name; });
    return current;
  };
  const results = Array.from(scores.entries())
    .map(([page, entry]) => ({
      page, score: entry.score - (page <= 4 ? 25 : 0),
      context: chapterFor(page), matched: Array.from(entry.matched),
    }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.page - b.page);
  return { results: results.slice(0, 12), totalPages: results.length };
}
function shortManualQuery() {
  const q = ui.manualQueryApplied.trim();
  return q.length > 42 ? q.slice(0, 42) + "…" : q;
}
function srdSearchResultsHtml() {
  const query = ui.manualQueryApplied.trim();
  if (query.length < 3) return "";
  ensureSrdSearchIndex();
  const found = searchSrd(query);
  let h = '<div class="srd-results" aria-label="Risultati della ricerca nell\'SRD">';
  if (!found) {
    h += '<p role="status">' + (ui.srdSearchState === "error"
      ? "Indice di ricerca non caricato: riprova, oppure usa segnalibri e indice dei capitoli qui sotto."
      : "Carico l'indice di ricerca dell'SRD…") + "</p>";
  } else if (found.results.length === 0) {
    h += '<p role="status">Nessuna pagina dell\'SRD contiene «' + esc(shortManualQuery()) + "».</p>";
  } else {
    h += '<p role="status">«' + esc(shortManualQuery()) + "» compare in " + found.totalPages +
      " pagine dell'SRD: tocca un risultato per aprirlo nel visore.</p><ul>" +
      found.results.map((result) =>
        '<li><button type="button" class="srd-result" aria-label="Apri pagina ' + result.page +
        " dell'SRD nel visore: " + esc(result.context) + '" data-act="manual-page" data-arg="' + result.page + '">' +
        '<span class="pg">Pag. ' + result.page + '</span><span class="ctx"><span class="t">' +
        esc(result.context || "SRD 5.2.1") + '</span><span class="d">' +
        (result.matched.length > 0 ? "Contiene: " + esc(result.matched.join(", "))
          : "Capitolo o segnalibro corrispondente") +
        '</span></span></button>' +
        '<a class="srd-result-ext" href="' + SRD_URL + "#page=" + result.page +
        '" target="_blank" rel="noreferrer" aria-label="Apri pagina ' + result.page +
        ' dell\'SRD a tutto schermo">' + icon("external", 15) + "</a></li>").join("") + "</ul>";
  }
  return h + "</div>";
}

/* ---------- Manuale del Giocatore 2024 (copia personale di chi ospita) ----------
   Nel pacchetto non c'e' nessun link al manuale di qualcun altro: qui resta
   solo l'indice di ricerca parola->pagine, senza estratti di testo. Chi
   ospita questa copia puo' collegare la propria copia personale del manuale
   in js/manuale-config.js (vedi README): senza configurazione, capitoli,
   segnalibri e risultati di ricerca mostrano i numeri di pagina e la
   lettura resta quella dell'SRD qui sotto. */
const PHB_PARTS_DEFAULT = [
  { from: 1, to: 49, url: "" }, { from: 50, to: 98, url: "" },
  { from: 99, to: 147, url: "" }, { from: 148, to: 196, url: "" },
  { from: 197, to: 245, url: "" }, { from: 246, to: 294, url: "" },
  { from: 295, to: 343, url: "" }, { from: 344, to: 390, url: "" },
];
const PHB_PARTS = (window.HIRIL_MANUALE && Array.isArray(window.HIRIL_MANUALE.parti)
  && window.HIRIL_MANUALE.parti.length) ? window.HIRIL_MANUALE.parti : PHB_PARTS_DEFAULT;
function phbUrl(page) {
  const part = PHB_PARTS.find((x) => page >= x.from && page <= x.to) || PHB_PARTS[0];
  const base = String((part && part.url) || "").trim();
  if (!/^https?:\/\//i.test(base)) return "";
  return base + (base.includes("#") ? "" : "#page=" + (page - part.from + 1));
}
function phbConfigured() {
  return PHB_PARTS.some((part) => /^https?:\/\//i.test(String(part.url || "").trim()));
}
function phbLink(page, inner, cls, aria) {
  const url = phbUrl(page);
  if (!url) return '<span class="' + cls + '">' + inner + "</span>";
  return '<a class="' + cls + '" href="' + esc(url) + '" target="_blank" rel="noreferrer"' +
    (aria ? ' aria-label="' + esc(aria) + '"' : "") + ">" + inner + "</a>";
}
const PHB_CHAPTERS = [
  { name: "Capitolo 1 · Giocare a D&D", page: 10 },
  { name: "Capitolo 2 · Creazione del personaggio", page: 36 },
  { name: "Capitolo 3 · Classi (Druido)", page: 52 },
  { name: "Capitolo 4 · Origini del personaggio", page: 180 },
  { name: "Capitolo 5 · Talenti", page: 202 },
  { name: "Capitolo 6 · Equipaggiamento", page: 216 },
  { name: "Capitolo 7 · Incantesimi", page: 238 },
];
const PHB_BOOKMARKS = [
  { name: "Combattimento", page: 26 },
  { name: "Condizioni e riposi", page: 31 },
  { name: "Druido — Forma Selvatica", page: 83 },
  
  { name: "Equipaggiamento", page: 216 },
  { name: "Incantesimi", page: 238 },
];
function ensurePhbIndex() {
  if (ui.phbIndex || ui.phbState === "loading" || ui.phbState === "error") return;
  ui.phbState = "loading";
  Promise.resolve(window.__INDICE_MANUALE__)
    .then((data) => { ui.phbIndex = data; ui.phbState = "ready"; render(); })
    .catch(() => { ui.phbState = "error"; render(); });
}
function searchPhb(query) {
  const data = ui.phbIndex;
  if (!data) return null;
  const terms = Array.from(new Set(normalizeSearchText(query).split(" ").filter((t) => t.length >= 3))).slice(0, 8);
  if (!terms.length) return { results: [], total: 0 };
  let pages = null;
  for (const term of terms) {
    const found = new Set();
    for (const word of Object.keys(data.index)) {
      if (word === term || word.startsWith(term)) data.index[word].forEach((pg) => found.add(pg));
    }
    pages = pages === null ? found : new Set(Array.from(pages).filter((pg) => found.has(pg)));
    if (!pages.size) break;
  }
  const sorted = Array.from(pages || []).sort((a, b) => a - b);
  return { total: sorted.length, results: sorted.slice(0, 20).map((page) => ({
    page, title: String((data.titles || [])[page - 1] || "").replace(/\s+/g, " ").trim().slice(0, 70),
  })) };
}
function phbSectionHtml() {
  const query = ui.manualQueryApplied.trim();
  const open = ui.phbOpen || query.length >= 3;
  let h = '<section class="srd-section" aria-label="Manuale del Giocatore 2024">' +
    '<button type="button" class="srd-toggle" aria-expanded="' + open +
    '" aria-label="' + (ui.phbOpen ? "Chiudi la sezione Manuale del Giocatore 2024" : "Apri la sezione Manuale del Giocatore 2024") +
    '" data-act="manual-phb-toggle">' + icon("book", 20) +
    '<span class="srd-toggle-text"><span class="srd-toggle-title">Manuale del Giocatore 2024</span>' +
    '<span class="srd-toggle-sub">' + (ui.phbOpen
      ? (phbConfigured() ? "La tua copia personale, in 8 parti. Tocca per chiudere." : "Indice di ricerca per pagine, senza estratti. Tocca per chiudere.")
      : "Tocca per aprirlo: capitoli, segnalibri e numeri di pagina.") +
    '</span></span><span class="srd-chevron' + (ui.phbOpen ? " open" : "") + '">' +
    icon("chevron", 20) + "</span></button>" +
    (open ? '<div class="srd-body">' : "");
  if (!open) return h + "</section>";
  h +=
    (phbConfigured()
      ? '<p class="small muted" style="margin:4px 0 8px">La tua copia personale del manuale, in 8 parti: cerca qui sopra e tocca un risultato per aprirlo a tutto schermo nella parte giusta. Se si apre la prima pagina della parte, scorri fino alla pagina indicata sul segnalibro.</p>'
      : '<p class="small muted" style="margin:4px 0 8px">Lettura del Manuale del Giocatore 2024 non collegata in questa copia: qui trovi indice di ricerca, capitoli e segnalibri con i numeri di pagina, e sotto l\'SRD 5.2.1 da leggere qui dentro. Chi ospita questa copia puo\' collegare la propria copia personale del manuale in js/manuale-config.js (vedi README).</p>') +
    '<div class="bookmarks" aria-label="Parti del manuale">' + PHB_PARTS.map((part, i) =>
      phbLink(part.from, 'Parte ' + (i + 1) + ' · pag. ' + part.from + '–' + part.to, "bookmark")).join("") + '</div>' +
    (phbConfigured() ? '<div class="manual-actions"><a class="btn btn-red" href="' + esc(phbUrl(1)) + '" target="_blank" rel="noreferrer">' +
    icon("book", 15) + " Leggi a tutto schermo</a></div>" : "") +
    '<div class="bookmarks">' + PHB_CHAPTERS.map((ch) =>
      phbLink(ch.page, esc(ch.name) + '<span class="p">pag. ' + ch.page + "</span>", "bookmark")).join("") + "</div>" +
    '<p class="label" style="text-align:left;margin:12px 0 4px">Segnalibri rapidi · Manuale del Giocatore</p>' +
    '<div class="bookmarks">' + PHB_BOOKMARKS.map((b) =>
      phbLink(b.page, esc(b.name) + '<span class="p">pag. ' + b.page + "</span>", "bookmark")).join("") + "</div>";
  if (query.length >= 3) {
    ensurePhbIndex();
    const found = searchPhb(query);
    h += '<div class="srd-results" aria-label="Risultati nel Manuale del Giocatore 2024">';
    if (!found) h += '<p role="status">' + (ui.phbState === "error"
      ? "Indice del manuale non caricato: riprova tra un attimo." : "Carico l'indice del manuale…") + "</p>";
    else if (!found.results.length) h += '<p role="status">Nessuna pagina del Manuale del Giocatore contiene «' + esc(shortManualQuery()) + "».</p>";
    else h += '<p role="status">«' + esc(shortManualQuery()) + "» compare in " + found.total +
      ' pagine del Manuale del Giocatore' + (phbConfigured() ? ': tocca per leggere.' : '.') + '</p><ul>' +
      found.results.map((r) =>
        '<li>' + phbLink(r.page,
          '<span class="pg">Pag. ' + r.page + '</span><span class="ctx"><span class="t">' +
          esc(r.title || "Manuale del Giocatore 2024") + "</span></span>",
          "srd-result", "Apri pagina " + r.page + " del Manuale del Giocatore") + "</li>").join("") + "</ul>";
    h += "</div>";
  }
  return h + "</div></section>";
}
function manualPage() {
  const c = C();
  const prog = progressionFor(c.level);
  const prepared = preparedSpellLabels();
  /* La ricerca usa la query "applicata" dopo il debounce: digitando, il
     visore PDF non si ricarica a ogni lettera (era il blocco segnalato). */
  const q = ui.manualQueryApplied.trim().toLowerCase();
  if (ui.srdOpen) ensureSrdPages();
  const matchingChapters = q
    ? SRD_CHAPTERS.filter((ch) => ch.name.toLowerCase().includes(q))
    : SRD_CHAPTERS;
  const matchingSections = MANUAL_SECTIONS.map((section) => ({
    section,
    entries: q ? section.items.filter((e) =>
      (e.name + " " + e.text + " " + section.title).toLowerCase().includes(q)) : section.items,
  })).filter(({ entries }) => entries.length > 0);
  const matchingSpells = q
    ? DRUID_SPELLS.filter((s) => s.name.toLowerCase().includes(q)) : [];
  let h = '<div class="manual"><div class="chapter-head">' +
    searchFilterHeading("manuale", "manuale", "<h1>Manuale" + sectionHelp("Manuale", [
      ["Manuale principale", "Manuale del Giocatore 2024: indice di ricerca per pagine qui sotto; la lettura si collega alla copia personale di chi ospita questa copia (vedi README)."],
      ["SRD 5.2.1", "SRD 5.2.1 in italiano (System Reference Document), da leggere qui dentro come testo, pagina per pagina, nella sezione chiudibile qui sotto, con segnalibri, indice per capitoli e PDF ufficiale a tutto schermo."],
      ["Regole e incantesimi", "Poi trovi le regole che servono a Hiril e l'elenco dei suoi incantesimi. Per la consultazione completa resta il Manuale del Giocatore 2024, da collegare alla propria copia personale."],
      ["Hiril", "Livello " + c.level + ": CD incantesimi " + c.spellSaveDc + ", attacco con incantesimo " + signed(c.spellAttackBonus) + ", " + prog.prepared + " incantesimi preparabili, slot " + prog.slots.filter((n) => n > 0).join(" / ") + "."],
    ]) + "</h1>",
      '<div class="manual-search" style="flex:1"><label class="search-wrap">' + icon("search", 15) +
        '<input class="search-input" type="search" aria-label="Cerca nel testo SRD, indice, nelle regole rapide e negli incantesimi da druido" placeholder="Cerca nel manuale (es. druido, condizioni, incantesimi)…" maxlength="80" value="' +
        esc(ui.manualQuery) + '" data-search="manualQuery"></label>' +
        (q ? '<p class="count" role="status">' + matchingChapters.length + " capitoli, " +
          matchingSections.reduce((n, x) => n + x.entries.length, 0) + " regole, " + matchingSpells.length +
          " incantesimi per «" + esc(shortManualQuery()) + "» nelle sezioni qui sotto.</p>" : "") +
        "</div>",
      '<button type="button" class="btn" aria-pressed="' + !!ui.srdOpen + '" data-act="manual-srd-toggle">' +
        (ui.srdOpen ? "Nascondi" : "Mostra") + " SRD 5.2.1</button>",
      { center: true, forceOpen: !!ui.manualQuery, active: !!ui.srdOpen }) +
    ornament() + "</div>" +
    '<div class="manual-stats">' +
    '<span>Hiril: druida di <strong>' + c.level + "° livello</strong></span>" +
    '<span>CD incantesimi <strong>' + c.spellSaveDc + "</strong></span>" +
    '<span>Attacco incantesimi <strong>' + signed(c.spellAttackBonus) + "</strong></span>" +
    '<span>Preparati: <strong>' + prepared.length + " su " + prog.prepared + "</strong></span>" +
    '<span>Slot del livello: <strong>' +
    esc(prog.slots.map((n, i) => (n > 0 ? n + "×" + (i + 1) + "°" : null)).filter(Boolean).join(" · ") || "nessuno") +
    "</strong></span></div>" +
    '<div class="manual-actions">' +
    (phbConfigured()
      ? '<a class="btn" href="' + esc(phbUrl(1)) + '" target="_blank" rel="noreferrer">' +
        icon("book", 15) + " Manuale del Giocatore 2024</a>"
      : '<span class="btn" aria-disabled="true">' + icon("book", 15) +
        " Manuale del Giocatore 2024: lettura non collegata</span>") +
    '<button type="button" class="btn" data-act="go" data-arg="scheda">Torna alla scheda</button>' +
    '<button type="button" class="btn" data-act="go-extra-progressione">Progressione 1–20</button></div>' +
'' + srdSearchResultsHtml() +
     '<section class="srd-section" aria-label="SRD 5.2.1">' +
    '<button type="button" class="srd-toggle" aria-expanded="' + ui.srdOpen +
    '" aria-label="' + (ui.srdOpen ? "Chiudi la sezione SRD 5.2.1" : "Apri la sezione SRD 5.2.1") +
    '" data-act="manual-srd-toggle">' + icon("book", 20) +
    '<span class="srd-toggle-text"><span class="srd-toggle-title">SRD 5.2.1</span>' +
    '<span class="srd-toggle-sub">' + (ui.srdOpen
      ? "Testo leggibile qui dentro, pagina " + ui.manualPage + " di " + SRD_TOTAL_PAGES + ". Tocca per chiudere."
      : "Tocca per aprirlo: segnalibri, testo pagina per pagina e PDF ufficiale.") +
    '</span></span><span class="srd-chevron' + (ui.srdOpen ? " open" : "") + '">' +
    icon("chevron", 20) + "</span></button>" +
    (ui.srdOpen
      ? '<div class="srd-body">' +
        '<p class="label" style="text-align:center;margin:0 0 4px">Segnalibri rapidi SRD</p>' +
        '<div class="bookmarks">' +
        SRD_BOOKMARKS.map((b) =>
          '<button type="button" class="bookmark' + (ui.manualPage === b.page ? " active" : "") +
          '" aria-label="Vai a ' + esc(b.name) + ", pagina " + b.page + " dell'SRD" + '"' +
          (ui.manualPage === b.page ? ' aria-current="page"' : "") +
          ' data-act="manual-page" data-arg="' + b.page + '">' +
          esc(b.name) + '<span class="p">pag. ' + b.page + "</span></button>").join("") +
        "</div>" +
        '<div class="srd-viewer"><div class="srd-controls">' +
        '<button type="button" class="btn" data-act="manual-page" data-arg="' + (ui.manualPage - 1) +
        '" aria-label="Pagina precedente dell\'SRD"' + (ui.manualPage <= 1 ? " disabled" : "") + ">‹ Prec.</button>" +
        '<form class="page-form" data-form="manual-page"><label>Pagina ' +
        '<input aria-label="Numero di pagina dell\'SRD" type="number" inputmode="numeric" min="1" max="' +
        SRD_TOTAL_PAGES + '" value="' + esc(ui.manualPageDraft) + '" data-draft="manualPageDraft"></label>' +
        "<span>di " + SRD_TOTAL_PAGES + '</span><button type="submit" class="btn btn-outline-red">Vai alla pagina</button></form>' +
        '<button type="button" class="btn" data-act="manual-page" data-arg="' + (ui.manualPage + 1) +
        '" aria-label="Pagina successiva dell\'SRD"' + (ui.manualPage >= SRD_TOTAL_PAGES ? " disabled" : "") + ">Succ. ›</button>" +
        '<a class="btn btn-red" href="' + SRD_URL + "#page=" + ui.manualPage +
        '" target="_blank" rel="noreferrer" aria-label="Apri il PDF ufficiale SRD a tutto schermo, pagina ' +
        ui.manualPage + '">' + icon("external", 15) + " PDF ufficiale a tutto schermo</a></div>" +
        '<div class="srd-content box-scroll" aria-label="Testo della pagina ' + ui.manualPage +
        " dell'SRD 5.2.1" + '">' +
        '<p class="label srd-page-label">SRD 5.2.1 · Pagina ' + ui.manualPage + " di " + SRD_TOTAL_PAGES + "</p>" +
        srdPageHtml() + "</div>" +
        '<div class="srd-controls srd-controls-bottom">' +
        '<button type="button" class="btn" data-act="manual-page" data-arg="' + (ui.manualPage - 1) +
        '" aria-label="Pagina precedente dell\'SRD"' + (ui.manualPage <= 1 ? " disabled" : "") +
        ">‹ Pagina " + Math.max(1, ui.manualPage - 1) + "</button>" +
        '<span class="srd-page-count">Pagina ' + ui.manualPage + " di " + SRD_TOTAL_PAGES + "</span>" +
        '<button type="button" class="btn" data-act="manual-page" data-arg="' + (ui.manualPage + 1) +
        '" aria-label="Pagina successiva dell\'SRD"' + (ui.manualPage >= SRD_TOTAL_PAGES ? " disabled" : "") +
        ">Pagina " + Math.min(SRD_TOTAL_PAGES, ui.manualPage + 1) + " ›</button></div></div>" +
        '<section aria-label="Indice dei capitoli dell\'SRD" class="srd-chapters">' +
        '<button type="button" class="chapter-toggle" aria-expanded="' + (ui.manualChaptersOpen || !!q) +
        '" aria-label="Apri o chiudi l\'indice dei capitoli dell\'SRD" data-act="manual-chapters">' +
        '<span class="srd-chapters-title">Indice dell\'SRD per capitoli</span>' +
        '<span class="srd-chevron' + ((ui.manualChaptersOpen || q) ? " open" : "") + '">' +
        icon("chevron", 18) + "</span></button>" +
        ((ui.manualChaptersOpen || q)
          ? (matchingChapters.length === 0
              ? '<p class="small muted">Nessun capitolo corrisponde a «' + esc(shortManualQuery()) + "».</p>"
              : '<ol class="chapter-list">' + matchingChapters.map((ch) =>
                  '<li><button type="button" class="chapter-row' + (ui.manualPage === ch.page ? " active" : "") +
                  '" aria-label="Apri ' + esc(ch.name) + " a pagina " + ch.page + " dell'SRD" + '"' +
                  (ui.manualPage === ch.page ? ' aria-current="page"' : "") +
                  ' data-act="manual-page" data-arg="' + ch.page + '"><span class="t">' + esc(ch.name) +
                  '</span><span class="p">pag. ' + ch.page + "</span></button></li>").join("") + "</ol>")
          : "") +
        "</section></div>"
      : "") +
    "</section>" + phbSectionHtml() +
    '<section aria-label="Regole rapide per Hiril">' +
    '<button type="button" class="rules-head" aria-expanded="' + (ui.manualQuickOpen || !!q) +
    '" aria-label="' + (ui.manualQuickOpen ? "Chiudi" : "Apri") + ' la sezione Regole rapide per Hiril" data-act="manual-quick">' +
    '<span><span class="t">Regole rapide per Hiril</span></span>' +
    '<span style="display:inline-flex;flex:none;transition:transform .15s;' +
    ((ui.manualQuickOpen || q) ? "transform:rotate(180deg)" : "") + '">' + icon("chevron", 16) + "</span></button>" +
    ((ui.manualQuickOpen || q) ? (matchingSections.length === 0
      ? '<p class="small muted">Nessuna regola rapida corrisponde a «' + esc(shortManualQuery()) + "».</p>"
      : matchingSections.map(({ section, entries }) => {
          const open = !!q || !!ui.manualOpenSections[section.id];
          return '<div class="rules-group"><button type="button" class="rules-head" aria-expanded="' + open +
            '" data-act="manual-section" data-arg="' + section.id + '"><span><span class="t">' + esc(section.title) +
            '</span><span class="d">' + esc(section.intro) + '</span></span><span style="display:inline-flex;flex:none;transition:transform .15s;' +
            (open ? "transform:rotate(180deg)" : "") + '">' + icon("chevron", 16) + "</span></button>" +
            (open ? '<div class="rules-body">' + entries.map((e) =>
              "<div><h3>" + esc(e.name) + "</h3><p>" + esc(e.text) + "</p></div>").join("") + "</div>" : "") +
            "</div>";
        }).join("")) : "") +
    "</section>" +
    '<section aria-label="Incantesimi da druido nel manuale">' +
    '<button type="button" class="rules-head" aria-expanded="' + (ui.manualSpellsOpen || !!q) +
    '" aria-label="' + (ui.manualSpellsOpen ? "Chiudi" : "Apri") + ' la sezione Incantesimi da druido" data-act="manual-spells">' +
    '<span><span class="t">Incantesimi da druido (1°–5° livello)</span>' +
    '<span class="d">Tocca per ' + (ui.manualSpellsOpen ? "chiudere" : "aprire") + " l'elenco.</span></span>" +
    '<span style="display:inline-flex;flex:none;transition:transform .15s;' +
    ((ui.manualSpellsOpen || q) ? "transform:rotate(180deg)" : "") + '">' + icon("chevron", 16) + "</span></button>" +
    ((ui.manualSpellsOpen || q)
      ? '<div class="rules-body"><p class="small muted" style="margin:4px 0 8px">Quelli futuri sono in grigio, come nella scheda. Il dettaglio completo e il rombo «Preparato» sono nella tab Incantesimi della scheda.</p>' +
    [1, 2, 3, 4, 5].map((lvl) => {
      const spells = DRUID_SPELLS.filter((s) => s.level === lvl && (!q || s.name.toLowerCase().includes(q)));
      if (spells.length === 0) return "";
      return '<h3 class="label" style="text-align:left;font-size:12px;margin:14px 0 4px">Incantesimi di ' + lvl + "° livello</h3>" +
        '<ul class="manual-spells">' + spells.map((s) => {
          const locked = c.level < unlockAt(s.level);
          const always = isAlwaysPrepared(s, c.level);
          return '<li class="' + (locked ? "locked" : "") + '"><span class="name">' + esc(s.name) + "</span>" +
            '<span class="meta">' + esc(s.school) +
            (always ? ' · <span style="color:#c2185b;font-weight:600">sempre preparato</span>' : "") +
            (locked ? " · dal livello " + unlockAt(s.level) : "") + "</span></li>";
        }).join("") + "</ul>";
    }).join("") +
    (q && matchingSpells.length === 0
      ? '<p class="small muted">Nessun incantesimo corrisponde a «' + esc(shortManualQuery()) + "».</p>" : "") +
    "</div>" : "") +
    "</section>" +
    '<footer class="attribution">Questo lavoro include materiale tratto dal System Reference Document 5.2.1 ' +
    "(\"SRD 5.2.1\") di Wizards of the Coast LLC, disponibile all'indirizzo " +
    '<a href="https://www.dndbeyond.com/srd" target="_blank" rel="noreferrer">https://www.dndbeyond.com/srd</a>. ' +
    'L\'SRD 5.2.1 è concesso in licenza con Creative Commons Attribution 4.0 International ' +
    '(<a href="https://creativecommons.org/licenses/by/4.0/legalcode" target="_blank" rel="noreferrer">CC-BY-4.0</a>). ' +
    'I testi delle regole rapide sono riassunti originali scritti per questo diario.</footer></div>';
  return h;
}

/* ---------- Pagina Progressione del Druido ---------- */
function progressionPage() {
  const c = C();
  return "<div>" +
    chapterHeading("Progressione del Druido") +
    '<table class="prog-table" aria-label="Progressione del druido dal livello 1 al 20">' +
    "<colgroup>" +
    [7, 10, 9, 9, 17, 9, 39].map((w) => '<col style="width:' + w + '%">').join("") +
    "</colgroup><thead><tr>" +
    [["Liv.", "Liv."], ["PE richiesti", "PE"], ["Competenza", "Comp."],
     ["Preparati", "Prep."], ["Slot 1°–5°", "Slot"], ["Forma Selvatica", "F. Selv."]]
      .map(([full, short]) => '<th scope="col"><span class="prog-h-full">' + esc(full) +
        '</span><span class="prog-h-short">' + esc(short) + "</span></th>").join("") +
    '<th scope="col" class="prog-feats-head">Privilegi</th></tr></thead><tbody>' +
    PROGRESSION.map((row) => {
      const current = row.level === c.level, future = row.level > c.level;
      const feats = row.features.concat(row.level > 1
        ? ["Riserva Lunare: riserva di " + 5 * row.level + " punti"] : []);
      return '<tr class="' + (current ? "prog-current" : future ? "prog-locked" : "") + '"' +
        (current ? ' aria-current="true"' : "") + ">" +
        '<td class="prog-lvl">' + row.level +
        (current ? '<span class="prog-tag">attuale</span>' : "") + "</td>" +
        "<td>" + fmt(xpForLevel(row.level)) + "</td>" +
        "<td>" + signed(row.proficiency) + "</td><td>" + row.prepared + "</td>" +
        '<td class="prog-slots">' +
        row.slots.map((s) => (s === 0 ? "—" : s)).join("/") + "</td>" +
        "<td>" + (row.channel === 0 ? "—" : row.channel + " usi") + "</td>" +
        '<td class="prog-feats"><ul>' +
        feats.map((f) => "<li>" + esc(f) + "</li>").join("") +
        "</ul></td></tr>";
    }).join("") + "</tbody></table>" +
    '<p class="small muted" style="margin-top:12px;text-align:center;font-style:italic">' +
    "Per cambiare livello tocca il numero del livello sulla scheda di Hiril: " +
    "sblocchi, slot e preparati si aggiornano da soli.</p></div>";
}

/* ---------- Pagina Dadi digitali ---------- */
const DICE_SIDES = [4, 6, 8, 10, 12, 20, 100];
function dieShape(sides, size, filled) {
  size = size || 54;
  const stroke = filled ? "#d6336c" : "#c98aa5";
  const fill = filled ? "#fbd3e4" : "#fff5f9";
  const inner = filled ? "rgba(214,51,108,.5)" : "rgba(201,138,165,.55)";
  let body = "";
  if (sides === 4) body = '<polygon points="50,6 94,88 6,88" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/><path d="M50 6 L50 62 M50 62 L6 88 M50 62 L94 88" fill="none" stroke="' + inner + '" stroke-width="2"/>';
  else if (sides === 6) body = '<rect x="12" y="12" width="76" height="76" rx="14" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3"/><rect x="24" y="24" width="52" height="52" rx="9" fill="none" stroke="' + inner + '" stroke-width="2"/>';
  else if (sides === 8) body = '<polygon points="50,2 84,50 50,98 16,50" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/><path d="M16 50 H84 M50 2 L38 50 L50 98 M50 2 L62 50 L50 98" fill="none" stroke="' + inner + '" stroke-width="2"/>';
  else if (sides === 10) body = '<polygon points="50,4 88,34 50,96 12,34" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/><path d="M12 34 H88 M50 4 L34 34 L50 96 M50 4 L66 34 L50 96" fill="none" stroke="' + inner + '" stroke-width="2"/>';
  else if (sides === 12) body = '<polygon points="50,5 93,36 77,88 23,88 7,36" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/><polygon points="50,26 72,42 64,68 36,68 28,42" fill="none" stroke="' + inner + '" stroke-width="2"/>';
  else body = '<polygon points="50,3 91,26 91,74 50,97 9,74 9,26" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/><polygon points="50,24 74,66 26,66" fill="none" stroke="' + inner + '" stroke-width="2" stroke-linejoin="round"/><path d="M50 3 V24 M9 74 L26 66 M91 74 L74 66" stroke="' + inner + '" stroke-width="2"/>';
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">' + body + "</svg>";
}
function dicePage(embedded) {
  const c = C();
  const result = ui.diceResult;
  /* Un'unica area di lancio: il pool di forme (di partenza 1d20).
     Niente sezioni doppie. */
  const poolSpecs = DICE_SIDES.filter((sd) => ui.dicePool[sd] > 0)
    .map((sd) => ({ sides: sd, count: ui.dicePool[sd] }));
  const poolTotal = poolSpecs.reduce((a, sp) => a + sp.count, 0);
  const poolFormula = poolSpecs.map((sp) => sp.count + "d" + sp.sides).join(" + ");
  const singleD20 = poolTotal === 1 && ui.dicePool[20] === 1;
  const mode = singleD20 ? ui.diceMode : "normale";
  const advantageActive = singleD20 && mode !== "normale";
  const aura = c.level >= 6 ? Math.max(1, abilityMod(c.abilities.cha)) : 0;
  /* Tiri rapidi con gli stessi bonus della scheda: armi con competenza
     inclusa e scomposizione, abilita con competenza e badge V/S, tiri
     salvezza con competenza e anello solo sui TS (saveBonus). */
  const quickGroups = [
    { title: "Armi", items: c.weapons.flatMap((w) => {
      const attack = weaponAttackFor(c, w);
      const dmg = weaponDamageFor(c, w);
      const parsed = parseDamageFormula(dmg.formulaText);
      const items = [];
      if (attack !== null) items.push({
        label: "Attacco: " + w.name.split(" (")[0],
        bonus: attack.bonus, hint: attack.breakdown,
      });
      if (parsed) items.push({
        label: "Danni: " + w.name.split(" (")[0], bonus: parsed.modifier,
        hint: dmg.breakdown, damage: dmg,
      });
      return items;
    }) },
    { title: "Tiri salvezza", items: ABILITIES.map((a) => ({
      label: "TS " + a.name, bonus: saveBonus(a.key),
    })) },
    { title: "Abilità", items: SKILLS.map((skill) => {
      const rollMode = skillRollMode(skill.name);
      return {
        label: skill.name + (rollMode === "vantaggio" ? " (V)" : rollMode === "svantaggio" ? " (S)" : ""),
        bonus: skillBonus(skill),
        mode: rollMode || ui.diceMode,
      };
    }) },
    { title: "Incantesimi e iniziativa", items: [
      { label: "Iniziativa", bonus: c.initiative },
      { label: "Attacco incantesimi", bonus: c.spellAttackBonus },
    ] },
  ];
  const quick = quickGroups.flatMap((g) => g.items);
  let h = '<div class="dice-page">' +
    (embedded ? "" : chapterHeading("Dadi")) +
    '<div class="pool-box pool-main"><p class="label pool-title">Dadi da lanciare — forme diverse insieme</p>' +
    '<div class="pool-grid">' +
    DICE_SIDES.map((sd) =>
      '<div class="pool-cell' + (ui.dicePool[sd] > 0 ? " active" : "") + '">' +
      '<span class="pool-die">' + dieShape(sd, 34, ui.dicePool[sd] > 0) +
      '<span class="name">d' + sd + "</span></span>" +
      '<span class="stepper pool-stepper">' +
      '<button type="button" aria-label="Un d' + sd + ' in meno" data-act="dice-pool" data-arg="' + sd + '" data-delta="-1"' +
      (ui.dicePool[sd] <= 0 ? " disabled" : "") + '><span aria-hidden="true" class="pool-sign">−</span></button>' +
      '<span class="value" aria-label="d' + sd + " da lanciare: " + ui.dicePool[sd] + '">' + ui.dicePool[sd] + "</span>" +
      '<button type="button" aria-label="Un d' + sd + ' in più" data-act="dice-pool" data-arg="' + sd + '" data-delta="1"' +
      (poolTotal >= 20 ? " disabled" : "") + '><span aria-hidden="true" class="pool-sign">+</span></button></span></div>').join("") +
    '<div class="pool-cell pool-count">' + poolTotal + "/20 dadi</div></div>" +
    '<p class="pool-formula" aria-live="polite">' +
    (poolTotal === 0
      ? '<span class="muted">Aggiungi i dadi con i + : es. 2d10 + 1d4.</span>'
      : "<strong>" + (advantageActive ? "d20 " + mode : poolFormula) + "</strong>" +
        (ui.diceMod ? " " + signed(ui.diceMod) : "")) + "</p>" +
    (poolTotal >= 20
      ? '<p class="pool-limit">Massimo 20 dadi, così restano grandi e leggibili.</p>' : "") +
    '<div class="dice-controls"><div class="dice-control"><span class="label">Modificatore</span><span class="stepper">' +
    '<button type="button" aria-label="Diminuisci il modificatore" data-act="dice-mod" data-arg="-1">' + icon("minus", 15) + "</button>" +
    '<span class="value">' + signed(ui.diceMod) + "</span>" +
    '<button type="button" aria-label="Aumenta il modificatore" data-act="dice-mod" data-arg="1">' + icon("plus", 15) + "</button></span></div>" +
    '<div class="dice-control"><span class="label">Vantaggio / svantaggio (1d20)</span><div class="dice-modes" role="group" aria-label="Vantaggio o svantaggio">' +
    [["normale", "Normale"], ["vantaggio", "Vantaggio"], ["svantaggio", "Svantaggio"]].map(([value, label]) =>
      '<button type="button" class="chip' + (mode === value ? " active" : "") + '" aria-pressed="' +
      (mode === value) + '"' + (!singleD20 && value !== "normale" ? " disabled" : "") +
      ' data-act="dice-mode" data-arg="' + value + '">' + label + "</button>").join("") +
    "</div>" +
    (!singleD20
      ? '<p class="small muted" style="margin:4px 0 0">Vantaggio e svantaggio valgono solo con un solo d20.</p>'
      : advantageActive
        ? '<p class="small muted" style="margin:4px 0 0">Si tirano 2d20 e si tiene il ' +
          (mode === "vantaggio" ? "più alto" : "più basso") + ".</p>"
        : "") +
    "</div></div>" +
    '<div class="pool-actions"><button type="button" class="btn btn-red btn-big" data-act="dice-pool-roll"' +
    (ui.diceRolling || poolTotal === 0 ? " disabled" : "") + ">" + icon("dices", 20) +
    (ui.diceRolling ? " I dadi rotolano…"
      : " Lancia" + (poolTotal ? " " + (advantageActive ? "d20 " + mode : poolFormula) +
          (ui.diceMod ? " " + signed(ui.diceMod) : "") : "")) +
    '</button><button type="button" class="btn" data-act="dice-pool-clear"' +
    (poolTotal === 0 ? " disabled" : "") + ">" + icon("trash", 14) + " Svuota</button></div></div>";
  if (ui.diceRolling || result) {
    h += '<div class="dice-result" role="status" aria-label="Risultato del tiro">';
    if (ui.diceRolling) {
      h += '<p class="detail">I dadi stanno rotolando sulla pagina: il risultato arriva appena si fermano.</p>';
    } else if (result) {
      h += '<div class="dice-shapes">' +
        result.rolls.map((roll, i) => {
          const chipSides = result.pool
            ? result.pool.flatMap((g) => g.values.map(() => g.sides))[i] : result.sides;
          const discarded = result.discarded.includes(i);
          return '<span class="die-shape d' + chipSides + (result.keptIndex === i ? " kept" : "") +
          (discarded ? " discarded" : "") + '">' +
          dieShape(chipSides, 44, false) + '<span class="num">' + roll + "</span>" +
          '<span class="pool-chip-label">d' + chipSides + "</span></span>";
        }).join("") +
        "</div>" +
        '<p class="total' + (result.sides === 20 && result.kept === 20 ? " crit" : "") +
        (result.sides === 20 && result.kept === 1 ? " fumble" : "") + '">' + result.total + "</p>" +
        '<p class="detail">' + esc(result.label) + " — " +
        (result.mode && result.mode !== "normale"
          ? "tenuto il " + result.kept + " (" + result.mode + "), scartato l'altro dado"
          : result.pool
            ? result.pool.map((g) => g.values.length + "d" + g.sides +
                " (" + g.values.join(", ") + ")").join(" + ")
            : "dadi: " + result.rolls.join(", ")) +
        (result.mod ? " " + signed(result.mod) : "") + " = " + result.total + "</p>" +
        (result.sides === 20 && result.kept === 20
          ? '<p class="crit-note">20 naturale: colpo critico!</p>' : "") +
        (result.sides === 20 && result.kept === 1
          ? '<p class="fumble-note">1 naturale.</p>' : "");
    }
    h += "</div>";
  }
  h += '<section aria-label="Tiri rapidi">' +
    '<button type="button" class="rules-head" aria-expanded="' + ui.quickOpen +
    '" aria-label="' + (ui.quickOpen ? "Chiudi" : "Apri") + ' la sezione Tiri rapidi" data-act="dice-quick-toggle">' +
    '<span><span class="t">TIRI RAPIDI</span>' +
    '<span class="d">Armi, tiri salvezza, abilità, incantesimi e iniziativa. Tocca per ' +
    (ui.quickOpen ? "chiudere" : "aprire") + '.</span></span>' +
    '<span style="display:inline-flex;flex:none;transition:transform .15s;' +
    (ui.quickOpen ? "transform:rotate(180deg)" : "") + '">' + icon("chevron", 16) + "</span></button>" +
    (ui.quickOpen
      ? '<p class="small muted" style="margin:4px 0 0">Un tocco tira 1d20 con il bonus della scheda' +
        (singleD20 && mode !== "normale" ? " (con " + mode + ")" : "") + ".</p>" +
        quickGroups.map((group) =>
          '<h3 class="label" style="text-align:left;font-size:12px;margin:12px 0 4px;color:#880e4f">' +
          esc(group.title) + '</h3><div class="quick-rolls">' +
          group.items.map((q) => { const i = quick.indexOf(q); return '<button type="button" class="quick-roll" aria-label="Tira ' + esc(q.label) + ": " +
      (q.damage ? esc(q.damage.display) : "1d20 " + signed(q.bonus)) +
      (q.hint ? " (" + esc(q.hint) + ")" : "") +
      '" title="' + esc(q.hint || "") + '" data-act="dice-quick" data-arg="' + i + '" data-label="' + esc(q.label) +
      '" data-bonus="' + q.bonus + '" data-mode="' + esc(q.mode || "") +
      '" data-hint="' + esc(q.hint || "") + '"' +
      (q.damage ? ' data-damage="' + esc(q.damage.formulaText) + '" data-breakdown="' + esc(q.damage.breakdown) + '"' : "") + '>' +
      '<span class="name">' + esc(q.label) + '</span><span class="bonus">' +
      (q.damage ? esc(q.damage.display) : signed(q.bonus)) + "</span></button>"; }).join("") +
          "</div>").join("")
      : "") +
    "</section>" +
    '<section aria-label="Cronologia dei tiri"><div class="history-head"><h2 class="section-title">Cronologia</h2>' +
    (ui.diceHistory.length
      ? '<button type="button" class="btn" data-act="dice-clear">' + icon("trash", 14) + " Svuota</button>" : "") +
    "</div>" +
    (ui.diceHistory.length === 0
      ? '<p class="small muted" style="margin:6px 0 0">Nessun tiro ancora in questa sessione.</p>'
      : '<ul class="dice-history">' + ui.diceHistory.map((entry) =>
          "<li><span>" + esc(entry.label) + "</span>" +
          '<span class="rolls">' + (entry.pool
            ? entry.pool.map((g) => g.values.length + "d" + g.sides +
                " (" + g.values.join(", ") + ")").join(" + ")
            : "dadi: " + entry.rolls.join(", ")) +
          (entry.mod ? " " + signed(entry.mod) : "") + "</span>" +
          '<span class="total">' + entry.total + "</span></li>").join("") + "</ul>") +
    "</section></div>";
  return h;
}
/* Lancio unico della pagina Dadi: pool di forme insieme in 3D sopra la
   pagina; vantaggio/svantaggio solo con 1d20 (2d20, tieni alto/basso);
   d100 conta come un dado nel totale (decine + unità). */
function throwLaunch(specs, mod, mode, label) {
  const totalDice = specs.reduce((a, sp) => a + sp.count, 0);
  if (totalDice === 0 || totalDice > 20) return;
  const useMode = specs.length === 1 && specs[0].sides === 20 && specs[0].count === 1
    ? mode : "normale";
  const throwSpecs = useMode !== "normale" ? [{ sides: 20, count: 2 }] : specs;
  const formula = useMode !== "normale"
    ? "d20 " + useMode
    : specs.map((sp) => sp.count + "d" + sp.sides).join(" + ");
  const seq = (ui.rollSeq = (ui.rollSeq || 0) + 1);
  ui.diceRolling = true;
  ui.diceResult = null;
  render();
  rollDice3D(throwSpecs).then((values) => {
    if (seq !== ui.rollSeq) return;
    const rolls = values || throwSpecs.flatMap((sp) =>
      Array.from({ length: sp.count }, () => {
        try {
          const buf = new Uint32Array(1);
          crypto.getRandomValues(buf);
          return 1 + (buf[0] % sp.sides);
        } catch {
          return 1 + Math.floor(Math.random() * sp.sides);
        }
      }));
    let at = 0;
    const pool = throwSpecs.map((sp) => {
      const vals = rolls.slice(at, at + sp.count);
      at += sp.count;
      return { sides: sp.sides, values: vals };
    });
    let kept = rolls.reduce((a, b) => a + b, 0), keptIndex = -1, discarded = [];
    if (useMode !== "normale") {
      keptIndex = useMode === "vantaggio"
        ? (rolls[0] >= rolls[1] ? 0 : 1) : (rolls[0] <= rolls[1] ? 0 : 1);
      kept = rolls[keptIndex];
      discarded = [keptIndex === 0 ? 1 : 0];
    }
    const entry = {
      label: label || "Tiro libero",
      sides: specs.length === 1 ? specs[0].sides : 0,
      rolls, mod, kept, keptIndex, discarded, mode: useMode,
      total: kept + mod, pool,
    };
    ui.diceRolling = false;
    ui.diceResult = entry;
    ui.roll = {
      label: entry.label,
      formula: formula + (useMode !== "normale" ? ", tieni " + kept : ""),
      diceValues: rolls, bonus: mod, total: entry.total,
    };
    ui.diceHistory = [entry].concat(ui.diceHistory).slice(0, 60);
    render();
  });
}
function throwPool() {
  const specs = DICE_SIDES.filter((sd) => ui.dicePool[sd] > 0)
    .map((sd) => ({ sides: sd, count: ui.dicePool[sd] }));
  const singleD20 = specs.length === 1 && specs[0].sides === 20 && specs[0].count === 1;
  throwLaunch(specs, ui.diceMod, singleD20 ? ui.diceMode : "normale");
}

/* ---------- Render principale ---------- */
function render() {
  document.body.dataset.theme = R().theme;
  const backdrop = document.getElementById("backdrop-img");
  if (backdrop && !backdrop.src) backdrop.src = window.HIRIL_ASSETS.bg;
  const app = document.getElementById("app");
  let h;
  if (ui.page === "scheda") {
    h = schedaPage();
  } else {
    let body = "";
    if (ui.page === "copertina") body = coverPage();
    else if (ui.page === "indice") body = indexPage();
    else if (ui.page === "bestiario") body = bestiaryPage();
    else if (ui.page === "diario") { ui.extraSection = "diario"; body = extraPage(); }
    else if (ui.page === "manuale") body = manualPage();
    else if (ui.page === "extra") body = extraPage();
    else if (ui.page === "dadi") body = dicePage();
    else if (ui.page === "sessione") body = indexPage(); /* Modalità sessione rimossa per ora (2026-12-29): sessionePage resta nel codice, reversibile. */
    h = pageTopbar() + '<main class="page-wrap">' + '<div class="page-panel page-optimized">' + noticeHtml() + body +
      "</div>" + pageFooter() + "</main>" + rollToastHtml();
  }
  /* Preserva la posizione: aprendo un menu espandibile (o salvando) la pagina
     non deve tornare in cima. goPage() azzera prima lo scroll, quindi il
     cambio pagina continua a partire dall'alto. */
  const winScroll = { x: window.scrollX, y: window.scrollY };
  const savedScroll = {};
  app.querySelectorAll("[data-scroll-key]").forEach((el) => {
    savedScroll[el.dataset.scrollKey] = [el.scrollTop, el.scrollLeft];
  });
  app.innerHTML = h + mapViewerHtml();
  /* Prima i wrapper degli slider, poi il ripristino: spostare un box nel
     wrapper azzera il suo scrollTop, quindi ripristinare prima non serviva. */
  initScrollBoxes(app);
  app.querySelectorAll("[data-scroll-key]").forEach((el) => {
    const pos = savedScroll[el.dataset.scrollKey];
    if (pos) { el.scrollTop = pos[0]; el.scrollLeft = pos[1]; }
  });
  if (Math.abs(window.scrollY - winScroll.y) > 1 || Math.abs(window.scrollX - winScroll.x) > 1) {
    window.scrollTo(winScroll.x, winScroll.y);
  }
  requestAnimationFrame(() => {
    if (Math.abs(window.scrollY - winScroll.y) > 1) window.scrollTo(winScroll.x, winScroll.y);
    app.querySelectorAll("[data-scroll-key]").forEach((el) => {
      const pos = savedScroll[el.dataset.scrollKey];
      if (pos && Math.abs(el.scrollTop - pos[0]) > 1) el.scrollTop = pos[0];
    });
  });
  initMapViewer(app);
  initSketchCanvas();
  if (ui.xpEditing) {
    const input = document.getElementById("xp-input");
    if (input) { input.focus(); input.select(); }
  }
  if (ui._focus) {
    const el = app.querySelector('[data-search="' + ui._focus.path + '"]');
    if (el) {
      el.focus();
      try { el.setSelectionRange(ui._focus.start, ui._focus.end); } catch (e) { /* ricerca */ }
    }
    ui._focus = null;
  }
}
function goPage(page) {
  // Vecchi nomi pagina ricondotti alle 5 sezioni.
  if (page === "sessioni" || page === "lore" || page === "party" || page === "note") {
    ui.diarioSection = page;
    ui.extraSection = "diario";
    page = "extra";
  } else if (page === "diario") {
    ui.extraSection = "diario";
    page = "extra";
  } else if (page === "progressione") {
    ui.extraSection = "progressione";
    page = "extra";
  }
  ui.page = page;
  ui.notice = "";
  ui.castMsg = "";
  /* La bozza «Nuova sessione» non sopravvive al cambio pagina: se Andrea
     lascia il Diario senza salvare, nessuna sessione vuota resta. */
  if (page !== "diario" && ui.entryDraftIsNewSession) {
    ui.entryEditing = null; ui.entryDraft = null; ui.entryDraftIsNewSession = false;
  }
  if (page === "diario" && ui.diarioSection === "note") ensureSketchLoaded();
  window.scrollTo(0, 0);
  render();
}

/* ---------- Visore mappa a tutto schermo (zoom + pan) ---------- */
function mapViewerHtml() {
  if (!ui.mapViewer) return "";
  const entry = state.entries.find((e) => e.id === ui.mapViewer.id);
  const bundled = entry && !entry.mapDataUrl ? bundledMapFor(entry.title) : null;
  if (!entry || (!entry.mapDataUrl && !bundled)) return "";
  const mapSrc = entry.mapDataUrl || bundled.src;
  const v = ui.mapViewer;
  return '<div class="map-viewer" role="dialog" aria-modal="true" aria-label="Mappa di ' + esc(entry.title) + ' a tutto schermo">' +
    '<div class="map-viewer-bar"><p class="map-viewer-title">Mappa · ' + esc(entry.title) + "</p>" +
    '<button type="button" class="map-viewer-btn" aria-label="Riduci zoom mappa" data-act="map-zoom-out">' + icon("minus", 18) + "</button>" +
    '<span class="map-viewer-pct" aria-live="polite">' + Math.round(v.scale * 100) + "%</span>" +
    '<button type="button" class="map-viewer-btn" aria-label="Aumenta zoom mappa" data-act="map-zoom-in">' + icon("plus", 18) + "</button>" +
    '<button type="button" class="map-viewer-btn wide" aria-label="Azzera zoom mappa" data-act="map-zoom-reset">Adatta</button>' +
    '<button type="button" class="map-viewer-btn close" aria-label="Chiudi mappa" data-act="map-close">' + icon("x", 19) + "</button></div>" +
    '<div class="map-viewer-stage" id="map-viewer-stage">' +
    '<img src="' + esc(mapSrc) + '" alt="Mappa di ' + esc(entry.title) + '" draggable="false" ' +
    'style="transform:translate(' + v.x + "px," + v.y + "px) scale(" + v.scale + ');cursor:' +
    (v.scale > 1 ? "grab" : "zoom-in") + '"></div>' +
    '<p class="map-viewer-hint">Pizzica o usa +/− per ingrandire, trascina per spostare la mappa, doppio tocco per zoom rapido.</p></div>';
}
function mapZoom(factor) {
  if (!ui.mapViewer) return;
  const v = ui.mapViewer;
  v.scale = Math.min(8, Math.max(1, v.scale * factor));
  if (v.scale === 1) { v.x = 0; v.y = 0; }
  render();
}
function initMapViewer(root) {
  const stage = root.querySelector("#map-viewer-stage");
  if (!stage || !ui.mapViewer) return;
  const pointers = new Map();
  let pinchDist = null;
  stage.addEventListener("wheel", (event) => {
    event.preventDefault();
    mapZoom(event.deltaY < 0 ? 1.15 : 1 / 1.15);
  }, { passive: false });
  stage.addEventListener("pointerdown", (event) => {
    stage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const [a, b] = Array.from(pointers.values());
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
  });
  stage.addEventListener("pointermove", (event) => {
    const prev = pointers.get(event.pointerId);
    if (!prev || !ui.mapViewer) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const [a, b] = Array.from(pointers.values());
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist) {
        const v = ui.mapViewer;
        v.scale = Math.min(8, Math.max(1, v.scale * (dist / pinchDist)));
        if (v.scale === 1) { v.x = 0; v.y = 0; }
        const img = stage.querySelector("img");
        if (img) img.style.transform = "translate(" + v.x + "px," + v.y + "px) scale(" + v.scale + ")";
        const pct = root.querySelector(".map-viewer-pct");
        if (pct) pct.textContent = Math.round(v.scale * 100) + "%";
      }
      pinchDist = dist;
    } else if (ui.mapViewer.scale > 1) {
      const v = ui.mapViewer;
      v.x += event.clientX - prev.x;
      v.y += event.clientY - prev.y;
      const img = stage.querySelector("img");
      if (img) img.style.transform = "translate(" + v.x + "px," + v.y + "px) scale(" + v.scale + ")";
    }
  });
  const end = (event) => {
    pointers.delete(event.pointerId);
    pinchDist = null;
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  stage.addEventListener("dblclick", () => {
    if (ui.mapViewer) mapZoom(ui.mapViewer.scale > 1 ? 1 / ui.mapViewer.scale : 2);
  });
}

/* Carica una mappa: ridimensiona (lato lungo max 1600px, JPEG) finché sta
   comoda nel localStorage e nel backup JSON. */
async function uploadFamiliarImage(file) {
  if (!file.type.startsWith("image/")) {
    ui.familiarNotice = "Il file scelto non è un'immagine.";
    render();
    return;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    saveFamiliar({ image: canvas.toDataURL("image/jpeg", 0.82) }, "Immagine del destriero salvata.");
  } catch (e) {
    ui.familiarNotice = "Non sono riuscito a caricare l'immagine. Prova con un'altra foto.";
    render();
  }
}
async function uploadLoreMap(id, file) {
  const entry = state.entries.find((e) => e.id === id);
  if (!entry) return;
  if (!file.type.startsWith("image/")) {
    ui.notice = "Il file scelto non è un'immagine: mappa non caricata.";
    render();
    return;
  }
  try {
    const bitmap = await createImageBitmap(file);
    let dataUrl = "";
    for (const [maxSide, quality] of [[1600, 0.82], [1280, 0.75], [1024, 0.68], [800, 0.6]]) {
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      dataUrl = canvas.toDataURL("image/jpeg", quality);
      if (dataUrl.length < 900000) break;
    }
    bitmap.close();
    const previous = entry.mapDataUrl;
    entry.mapDataUrl = dataUrl;
    entry.updatedAt = new Date().toISOString();
    if (!persist()) {
      entry.mapDataUrl = previous;
      ui.notice = "Mappa troppo grande per lo spazio del browser: prova un'immagine più leggera o rimuovi altre mappe.";
    } else {
      ui.notice = "Mappa di «" + entry.title + "» salvata (ridimensionata, inclusa nel backup JSON).";
    }
  } catch (e) {
    ui.notice = "Non sono riuscito a leggere l'immagine scelta: mappa non caricata.";
  }
  render();
}

/* Carica la foto di una scheda party: ridimensiona (lato lungo max 1200px,
   JPEG) senza ritagliare, così resta intera e sta comoda nel localStorage
   e nel backup JSON. */
async function uploadPartyPhoto(id, file) {
  const entry = state.entries.find((e) => e.id === id && e.kind === "party");
  if (!entry) return;
  if (!file.type.startsWith("image/")) {
    ui.notice = "Il file scelto non è un'immagine: foto non caricata.";
    render();
    return;
  }
  try {
    const bitmap = await createImageBitmap(file);
    let dataUrl = "";
    for (const [maxSide, quality] of [[1200, 0.85], [1024, 0.78], [800, 0.7], [640, 0.62]]) {
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      dataUrl = canvas.toDataURL("image/jpeg", quality);
      if (dataUrl.length < 650000) break;
    }
    bitmap.close();
    const previous = entry.photoDataUrl || "";
    entry.photoDataUrl = dataUrl;
    entry.updatedAt = new Date().toISOString();
    if (!persist()) {
      entry.photoDataUrl = previous;
      ui.notice = "Foto troppo grande per lo spazio del browser: prova un'immagine più leggera o rimuovi altre foto/mappe.";
    } else {
      ui.notice = "Foto di «" + entry.title + "» salvata (intera, ridimensionata, inclusa nel backup JSON).";
    }
  } catch (e) {
    ui.notice = "Non sono riuscito a leggere l'immagine scelta: foto non caricata.";
  }
  render();
}

/* ---------- Slider sempre visibile per i box scorrevoli ---------- */
function initScrollBoxes(root) {
  root.querySelectorAll(".box-scroll").forEach((el) => {
    if (el.parentElement && el.parentElement.classList.contains("scrollbox")) return;
    const wrap = document.createElement("div");
    wrap.className = "scrollbox";
    el.parentNode.insertBefore(wrap, el);
    wrap.appendChild(el);
    const track = document.createElement("div");
    track.className = "scrollbox-track";
    track.setAttribute("aria-hidden", "true");
    const thumb = document.createElement("div");
    thumb.className = "scrollbox-thumb";
    track.appendChild(thumb);
    wrap.appendChild(track);
    const update = () => {
      const visible = el.scrollHeight > el.clientHeight + 1;
      track.style.display = visible ? "" : "none";
      if (!visible) return;
      const trackH = Math.max(0, el.clientHeight - 8);
      const h = Math.max(28, (trackH * el.clientHeight) / el.scrollHeight);
      const top = ((trackH - h) * el.scrollTop) / (el.scrollHeight - el.clientHeight);
      thumb.style.height = h + "px";
      thumb.style.top = top + "px";
    };
    el.addEventListener("scroll", update, { passive: true });
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      Array.from(el.children).forEach((child) => ro.observe(child));
    }
    thumb.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const startY = event.clientY;
      const startScroll = el.scrollTop;
      const trackH = Math.max(1, el.clientHeight - 8 - thumb.offsetHeight);
      const range = el.scrollHeight - el.clientHeight;
      const move = (e) => { el.scrollTop = startScroll + ((e.clientY - startY) * range) / trackH; };
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    });
    track.addEventListener("pointerdown", (event) => {
      if (event.target === thumb) return;
      const rect = track.getBoundingClientRect();
      const ratio = (event.clientY - rect.top) / rect.height;
      el.scrollTo({ top: ratio * (el.scrollHeight - el.clientHeight), behavior: "smooth" });
    });
    update();
  });
}

/* ---------- Schizzi a mano libera ---------- */
function ensureSketchLoaded() {
  if (ui.sketchStrokes !== null) return;
  try {
    const parsed = JSON.parse(R().sketchJson || "[]");
    ui.sketchStrokes = Array.isArray(parsed) ? parsed : [];
  } catch (e) { ui.sketchStrokes = []; }
}
function persistSketch(status) {
  R().sketchJson = JSON.stringify(ui.sketchStrokes || []);
  persist();
  ui.sketchStatus = status || "Schizzo salvato nel diario.";
}
function drawSketch(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const stroke of ui.sketchStrokes || []) {
    if (!stroke.points || stroke.points.length === 0) continue;
    ctx.save();
    ctx.globalCompositeOperation = stroke.tool === "eraser" ? "destination-out" : "source-over";
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const pts = stroke.points.map(([x, y]) => [x * canvas.width, y * canvas.height]);
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0][0], pts[0][1], stroke.width / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    }
    ctx.restore();
  }
}
function initSketchCanvas() {
  const canvas = document.getElementById("sketch-canvas");
  if (!canvas) return;
  ensureSketchLoaded();
  const fit = () => {
    const w = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== 440) canvas.height = 440;
    drawSketch(canvas);
  };
  fit();
  let current = null;
  const point = (event) => {
    const rect = canvas.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    ];
  };
  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    current = { tool: ui.sketchTool, color: ui.sketchColor, width: ui.sketchWidth, points: [point(event)] };
    ui.sketchStrokes.push(current);
    drawSketch(canvas);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!current) return;
    current.points.push(point(event));
    drawSketch(canvas);
  });
  const finish = () => {
    if (!current) return;
    current = null;
    persistSketch();
    render();
  };
  canvas.addEventListener("pointerup", finish);
  canvas.addEventListener("pointercancel", finish);
}

/* ---------- Backup, importazione, installazione ---------- */

/* Export PDF scheda: PDF generato in locale dai dati correnti. */
function pdfEscape(text) {
  return String(text).replace(/[àá]/g, "a").replace(/[èé]/g, "e")
    .replace(/[ìí]/g, "i").replace(/[òó]/g, "o").replace(/[ùú]/g, "u")
    .replace(/·/g, "-").replace(/—/g, "-").replace(/«|»/g, '"')
    .replace(/’/g, "'").replace(/−/g, "-").replace(/[^\x20-\x7E]/g, "")
    .replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
function exportSchedaPdf() {
  const c = C(), r = R();
  const lines = [];
  const add = (t) => {
    let line = t || "";
    while (line.length > 92) {
      let cut = line.lastIndexOf(" ", 92);
      if (cut < 20) cut = 92;
      lines.push(line.slice(0, cut));
      line = "  " + line.slice(cut).trim();
    }
    lines.push(line);
  };
  add(c.title.full);
  add(c.name + " - " + c.species + " " + c.className + " livello " + c.level +
    (c.subclass ? " - " + c.subclass : "") + " - Background " + c.background);
  add("PE " + c.experiencePoints + " - Allineamento " + c.alignment + " - Taglia " + c.size);
  add("");
  add("CA " + c.armorClass + " (" + c.armorNote + ") - PF " + r.hpCurrent + "/" + r.hpMax +
    (r.hpTemp ? " (+" + r.hpTemp + " temp)" : "") + " - Velocita " + c.speed +
    " - Iniziativa " + signed(c.initiative) + " - Competenza " + signed(c.proficiencyBonus));
  add("Dadi Vita " + c.hitDice + " - Percezione passiva " + c.passivePerception +
    " - CD incantesimi " + c.spellSaveDc + " - Attacco incantesimi " + signed(c.spellAttackBonus));
  add(""); add("CARATTERISTICHE");
  ABILITIES.forEach((a) => add(a.name + ": " + c.abilities[a.key] + " (" +
    signed(abilityMod(c.abilities[a.key])) + ") - Tiro salvezza " + signed(saveBonus(a.key))));
  add(""); add("ABILITA");
  SKILLS.forEach((skill) => add(skill.name + ": " + signed(skillBonus(skill))));
  add(""); add("ARMI E ATTACCHI");
  c.weapons.forEach((w) => {
    const attack = weaponAttackFor(c, w);
    const dmg = weaponDamageFor(c, w);
    add(w.name + ": colpire " + (attack ? signed(attack.bonus) : w.detail) + " - danni " + dmg.display);
    add("  " + (w.specialty || weaponSpecialtyDefault(w.name)));
    if (w.extra) add("  " + w.extra);
  });
  add(""); add("RISORSE");
  add("Slot incantesimo: 1o " + r.slots1 + " - 2o " + r.slots2 + " - 3o " + r.slots3 +
    " - 4o " + r.slots4 + " - 5o " + r.slots5);
  add("Riserva Lunare " + r.layOnHands + " - Forma Selvatica " +
    r.channelDivinity + " - Soffio " + c.breathUses + " usi");
  add(""); add("INCANTESIMI PREPARATI");
  add(c.preparedSpells.join(", ") || "Nessuno");
  add(""); add("DIFESE E RESISTENZE");
  if (c.title && c.title.prefixEffect) add(c.title.prefixEffect);
  if (c.title && c.title.suffixEffect) add(c.title.suffixEffect);
  c.resistances.forEach((x) => add(x.name + (x.detail ? " (" + x.detail + ")" : "")));
  if (c.conditions && c.conditions.length) add("Condizioni: " + c.conditions.join(", "));
  add(""); add("TRATTI E TALENTI");
  c.features.concat(c.traits, c.feats).forEach((t) =>
    add(t.name + (t.detail ? " - " + t.detail : "")));
  add(""); add("INVENTARIO ESSENZIALE");
  c.equipment.forEach((item) => add(item.name + (item.detail ? " " + item.detail : "")));
  add("Monete: " + c.coins.gold + " mo, " + c.coins.silver + " ma, " + c.coins.copper +
    " mr, " + c.coins.platinum + " mp, " + c.coins.electrum + " me");
  add(""); add("Lingue: " + c.languages);
  const perPage = 52, pages = [];
  for (let i = 0; i < lines.length; i += perPage) pages.push(lines.slice(i, i + perPage));
  const objects = [], pageIds = [];
  pages.forEach((pageLines, index) => {
    const contentId = 4 + index * 2, pageId = contentId + 1;
    pageIds.push(pageId);
    const stream = ["BT /F1 11 Tf 42 800 Td 14 TL"].concat(
      pageLines.map((line, i) =>
        (i === 0 && index === 0 ? "/F1 16 Tf " : "") + "(" + pdfEscape(line) + ") Tj T*" +
        (i === 0 && index === 0 ? " /F1 11 Tf" : "")),
      ["ET"]).join("\n");
    objects[contentId] = "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream";
    objects[pageId] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] " +
      "/Resources << /Font << /F1 3 0 R >> >> /Contents " + contentId + " 0 R >>";
  });
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = "<< /Type /Pages /Kids [" + pageIds.map((id) => id + " 0 R").join(" ") +
    "] /Count " + pageIds.length + " >>";
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  for (let id = 1; id < objects.length; id++) {
    offsets[id] = pdf.length;
    pdf += id + " 0 obj\n" + objects[id] + "\nendobj\n";
  }
  const xref = pdf.length;
  pdf += "xref\n0 " + objects.length + "\n0000000000 65535 f \n";
  for (let id = 1; id < objects.length; id++) {
    pdf += String(offsets[id]).padStart(10, "0") + " 00000 n \n";
  }
  pdf += "trailer\n<< /Size " + objects.length + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF";
  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "scheda-hiril.pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  ui.notice = "PDF della scheda esportato: scheda-hiril.pdf.";
  render();
}
function exportBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "diario-hiril-backup.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  ui.notice = "Backup esportato: diario-hiril-backup.json.";
  render();
}
function importBackup(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!parsed || typeof parsed !== "object" || !parsed.character) throw new Error("formato");
      state = normalizeState(parsed);
      ui.sketchStrokes = null;
      ui.notice = "Backup importato: scheda e diario ripristinati.";
      persist();
    } catch (e) {
      ui.notice = "Il file scelto non è un backup valido del diario: niente è stato cambiato.";
    }
    render();
  };
  reader.onerror = () => {
    ui.notice = "Non sono riuscito a leggere il file scelto.";
    render();
  };
  reader.readAsText(file);
}

/* ---------- Commit dei campi inline (data-commit) ---------- */
function parseItInt(text) {
  const cleaned = String(text).replace(/[.\s]/g, "").replace(",", ".");
  const value = Number.parseFloat(cleaned);
  return Number.isFinite(value) ? Math.round(value) : NaN;
}
function parseDecimal(text) {
  const value = Number.parseFloat(String(text).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : NaN;
}
function updateListItem(listKey, id, patch) {
  savePatch({ [listKey]: C()[listKey].map((i) => (i.id === id ? Object.assign({}, i, patch) : i)) });
}
function handleCommit(commit, el) {
  const c = C(), r = R();
  const value = el.value;
  const parts = commit.split(":");
  const head = parts[0];
  if (head === "weapon-specialty") {
    const wid = parts.slice(1).join(":");
    savePatch({ weapons: c.weapons.map((w) =>
      w.id === wid ? Object.assign({}, w, { specialty: value.trim().slice(0, 300) }) : w) });
  } else if (head === "level") {
    const level = clampInt(parseItInt(value), 1, 20, c.level);
    if (level !== c.level) saveCharacter(Object.assign({}, c, { level }));
    else render();
  } else if (head === "xp") {
    ui.xpEditing = false;
    const xp = clampInt(parseItInt(value), 0, 9999999, c.experiencePoints);
    if (xp !== c.experiencePoints) savePatch({ experiencePoints: xp });
    else render();
  } else if (head === "hp-current" || head === "hp-max" || head === "hp-temp") {
    const hpMax = head === "hp-max" ? clampInt(parseItInt(value), 1, 999, r.hpMax) : r.hpMax;
    const hpCurrent = head === "hp-current"
      ? Math.min(clampInt(parseItInt(value), 0, 999, r.hpCurrent), hpMax)
      : Math.min(r.hpCurrent, hpMax);
    const hpTemp = head === "hp-temp" ? clampInt(parseItInt(value), 0, 999, r.hpTemp) : r.hpTemp;
    patchResources({ hpCurrent, hpMax, hpTemp }, "Punti Ferita salvati nel diario.");
  } else if (head === "hit-dice") {
    if (value.trim()) savePatch({ hitDice: value.trim().slice(0, 60) }); else render();
  } else if (head === "ability") {
    const key = parts[1];
    savePatch({ abilities: Object.assign({}, c.abilities, {
      [key]: clampInt(parseItInt(value), 1, 40, c.abilities[key]) }) });
  } else if (head === "proficiency") {
    savePatch({ proficiencyBonus: clampInt(parseItInt(value), 0, 20, c.proficiencyBonus) });
  } else if (head === "speed") {
    if (value.trim()) savePatch({ speed: value.trim().slice(0, 60) }); else render();
  } else if (head === "save-extra") {
    setSaveExtra(parts[1], clampInt(parseItInt(value), -20, 20, 0));
  } else if (head === "ability-extra") {
    setAbilityExtra(parts[1], clampInt(parseItInt(value), -20, 40, 0));
  } else if (head === "passive-perception") {
    const skill = { name: "Percezione", ability: "wis" };
    const next = Object.assign({}, c.skillOverrides || {});
    const passiveValue = clampInt(parseItInt(value), -10, 50, passive("Percezione", "wis"));
    if (passiveValue - 10 === computedSkillBonus(skill)) delete next[skill.name];
    else next[skill.name] = passiveValue - 10;
    savePatch({ skillOverrides: next, passivePerception: passiveValue });
  } else if (head === "languages") {
    savePatch({ languages: value.trim().slice(0, 400) });
  } else if (head.startsWith("familiar-")) {
    const fam = c.familiar || defaultFamiliar();
    const field = head.slice("familiar-".length);
    if (field === "name" || field === "form") saveFamiliar({ [field]: value.trim().slice(0, 120) });
    else if (field === "type") saveFamiliar({ creatureType: ["celestiale", "folletto", "immondo"].includes(value) ? value : "" });
    else if (field === "slot") saveFamiliar({ slotLevel: clampInt(parseItInt(value), 2, 5, 2) });
    else if (field === "ca") saveFamiliar({ armorClass: clampInt(parseItInt(value), 0, 99, fam.armorClass) });
    else if (field === "hp") {
      const hpCurrent = Math.min(fam.hpMax, clampInt(parseItInt(value), 0, 999, fam.hpCurrent));
      saveFamiliar({ hpCurrent, summoned: hpCurrent > 0 ? fam.summoned : false });
    }
    else if (field === "hpmax") {
      const hpMax = clampInt(parseItInt(value), 1, 999, fam.hpMax);
      saveFamiliar({ hpMax, hpCurrent: Math.min(fam.hpCurrent, hpMax) });
    }
    else if (field === "speed") { if (value.trim()) saveFamiliar({ speed: value.trim().slice(0, 80) }); else render(); }
    else if (field === "senses") saveFamiliar({ senses: value.trim().slice(0, 300) });
    else if (field === "traits" || field === "actions" || field === "notes") {
      saveFamiliar({ [field]: value.slice(0, 2000) });
    }
    else if (field === "ability") {
      const key = parts[1];
      saveFamiliar({ abilities: Object.assign({}, fam.abilities,
        { [key]: clampInt(parseItInt(value), 1, 40, fam.abilities[key]) }) });
    } else render();
  } else if (head === "armor-class") {
    savePatch({ armorClass: clampInt(parseItInt(value), 0, 99, c.armorClass) });
  } else if (head === "armor-note") {
    savePatch({ armorNote: value.trim().slice(0, 160) });
  } else if (head === "spell-ability") {
    if (value.trim()) savePatch({ spellAbility: value.trim().slice(0, 80) }); else render();
  } else if (head === "spell-dc") {
    savePatch({ spellSaveDc: clampInt(parseItInt(value), 0, 99, c.spellSaveDc) });
  } else if (head === "weapon-name" || head === "weapon-detail" || head === "weapon-extra") {
    const field = head === "weapon-name" ? "name" : head === "weapon-detail" ? "detail" : "extra";
    const text = value.trim().slice(0, field === "extra" ? 600 : field === "name" ? 160 : 300);
    if (field === "name" && !text) { render(); return; }
    updateListItem("weapons", parts[1], { [field]: text });
  } else if (head === "coin") {
    savePatch({ coins: Object.assign({}, c.coins, {
      [parts[1]]: clampInt(parseItInt(value), 0, 99999999, c.coins[parts[1]]) }) });
  } else if (head === "inv-name") {
    const listKey = parts[1] === "inventory" ? "inventory" : "equipment";
    const text = value.trim().slice(0, 160);
    if (!text) { render(); return; }
    updateListItem(listKey, parts[2], { name: text });
  } else if (head === "inv-qty-value") {
    setRowQuantity(parts[1], parts[2], clampInt(parseItInt(value), 0, 99999, 0));
  } else if (head === "inv-gold" || head === "inv-silver") {
    const field = head === "inv-gold" ? "unitGold" : "unitSilver";
    const item = c.inventory.find((i) => i.id === parts[1]);
    const parsed = parseDecimal(value);
    updateListItem("inventory", parts[1],
      { [field]: Number.isFinite(parsed) ? Math.min(999999, Math.max(0, parsed)) : (item ? item[field] : 0) });
  } else if (head === "inv-note") {
    if (parts[1] === "inventory") updateListItem("inventory", parts[2], { note: value.slice(0, 600) });
    else updateListItem("equipment", parts[2], { extra: value.trim().slice(0, 600) });
  } else if (head === "magic-note") {
    const item = MAGIC_CATALOG.find((i) => i.id === parts[1]);
    if (item) updateMagic(item, { note: value.slice(0, 1000) });
  } else if (head === "title") {
    const field = parts[1];
    const text = field === "description" ? value.slice(0, 1000) : value.trim();
    if (field === "full" && !text) { render(); return; }
    savePatch({ title: Object.assign({}, c.title, { [field]: text }) });
  } else if (head === "title-history") {
    const field = parts[2];
    const text = field === "description" ? value.slice(0, 1000)
      : field === "note" || field === "bonus" || field === "malus" ? value.slice(0, 600)
      : value.trim();
    savePatch({ title: Object.assign({}, c.title, {
      history: c.title.history.map((entry) =>
        entry.id === parts[1] ? Object.assign({}, entry, { [field]: text }) : entry) }) });
  } else if (head === "skill-override") {
    const skill = SKILLS.find((x) => x.name === parts.slice(1).join(":"));
    if (skill) setSkillOverride(skill, clampInt(parseItInt(value), -20, 40, skillBonus(skill)));
    else render();
  } else if (head === "save-override") {
    setSaveOverride(parts[1], clampInt(parseItInt(value), -20, 40, saveBonus(parts[1])));
  } else if (head === "bg") {
    const field = parts[1];
    const text = value.trim();
    if (field === "name" && !text) { render(); return; }
    savePatch({ [field]: text });
  } else if (head === "appearance") {
    savePatch({ appearance: value.slice(0, 4000) });
  }
}
function setRowQuantity(source, id, quantity) {
  const qty = clampInt(quantity, 0, 99999, 0);
  if (source === "inventory") updateListItem("inventory", id, { quantity: qty });
  else {
    const item = C().equipment.find((i) => i.id === id);
    if (!item) return;
    const detail = /\d+/.test(item.detail)
      ? item.detail.replace(/\d+/, String(qty)) : "×" + qty;
    updateListItem("equipment", id, { detail });
  }
}
function setDraft(path, value) {
  const parts = path.split(".");
  let target = ui;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!target[parts[i]]) target[parts[i]] = {};
    target = target[parts[i]];
  }
  target[parts[parts.length - 1]] = value;
}

/* ---------- Azioni (data-act) ---------- */
function healOrDamage(kind) {
  const r = R();
  const amount = clampInt(parseItInt(kind === "heal" ? ui.healText : ui.damageText), 0, 999, 0);
  if (amount <= 0) { render(); return; }
  if (kind === "heal") {
    ui.healText = "";
    patchResources({ hpCurrent: Math.min(r.hpMax, r.hpCurrent + amount) },
      "Guarigione di " + amount + " PF applicata.");
  } else {
    ui.damageText = "";
    const absorbed = Math.min(r.hpTemp, amount);
    patchResources({
      hpTemp: r.hpTemp - absorbed,
      hpCurrent: Math.max(0, r.hpCurrent - (amount - absorbed)),
    }, amount + " danni applicati" + (absorbed ? " (" + absorbed + " assorbiti dai PF temporanei)" : "") + ".");
  }
}
function openManage() {
  ui.manageDraft = clone(C());
  const r = R();
  ui.manageHp = { hpCurrent: r.hpCurrent, hpMax: r.hpMax, hpTemp: r.hpTemp };
  ui.manageError = "";
  ui.editingManage = true;
}
function sharePodcast(episode) {
  const url = podcastIsGithub(episode) ? PODCAST_PAGE_URL : String(episode.audioUrl || "").trim();
  const done = (text) => { ui.podcastShareStatus[episode.id] = text; render(); };
  const copy = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url)
        .then(() => done("Link copiato: incollalo dove vuoi."))
        .catch(() => done("Copia il link a mano: " + url));
    } else {
      done("Copia il link a mano: " + url);
    }
  };
  if (navigator.share) {
    navigator.share({ title: episode.title, text: episode.title, url })
      .then(() => done("Link condiviso."))
      .catch(copy);
  } else {
    copy();
  }
}
function handleAction(act, arg, el) {
  const c = C(), r = R();
  if (act === "noop") return;
  if (act === "best-open") { ui.bestOpen = ui.bestOpen === arg ? null : arg; render(); }
  else if (act === "best-fav" || act === "best-known") {
    const b = bestiaryState();
    const list = act === "best-fav" ? b.favorites : b.known;
    const i = list.indexOf(arg);
    if (i >= 0) list.splice(i, 1);
    else if (act === "best-known" && list.length >= beastKnownMax()) {
      ui.notice = "Forme conosciute già " + list.length + "/" + beastKnownMax() +
        " al livello " + c.level + ": rimuovine una prima di segnarne un'altra (dopo un riposo lungo puoi sostituirla).";
      render();
      return;
    } else list.push(arg);
    persist();
    render();
  }
  else if (act === "best-photo-reset") {
    delete bestiaryState().photos[arg];
    persist();
    ui.notice = "Foto originale ripristinata.";
    render();
  }
  else if (act === "best-transform") {
    const beast = (window.BESTIARIO || []).find((x) => x.id === arg);
    const b = bestiaryState();
    if (!beast || !beastAvailable(beast)) return;
    if (r.channelDivinity <= 0) {
      ui.notice = "Nessun uso di Forma Selvatica rimasto: recupera 1 uso con un riposo breve, tutti con un riposo lungo.";
      render();
      return;
    }
    if (!b.known.includes(beast.id)) {
      if (b.known.length >= beastKnownMax()) {
        ui.notice = beast.name + " non è tra le forme conosciute (" + b.known.length + "/" +
          beastKnownMax() + "): rimuovine una dal bestiario prima di trasformarti.";
        render();
        return;
      }
      b.known.push(beast.id);
    }
    r.channelDivinity = Math.max(0, r.channelDivinity - 1);
    r.hpTemp = Math.max(r.hpTemp, 3 * c.level);
    b.activeForm = { id: beast.id, name: beast.name, since: new Date().toISOString() };
    persist();
    ui.notice = "Hiril assume la forma di " + beast.name + ": CA in forma " +
      Math.max(beast.ca, 13 + abilityMod(c.abilities.wis)) + ", PF temporanei " + r.hpTemp +
      ". Usi Forma Selvatica rimasti: " + r.channelDivinity + ".";
    render();
  }
  else if (act === "best-revert") {
    const b = bestiaryState();
    const name = b.activeForm ? b.activeForm.name : "";
    b.activeForm = null;
    persist();
    ui.notice = name ? "Hiril abbandona la forma di " + name + " e torna elfa." : "";
    render();
  }
  else if (act === "clear-notice") { ui.notice = ""; render(); }
  else if (act === "clear-roll") { ui.roll = null; render(); }
  else if (act === "senses-help") { ui.sensesHelp = !ui.sensesHelp; render(); }
  else if (act === "ca-toggle") { ui.caOpen = ui.caOpen !== true; render(); }
  else if (act === "section-help") { ui.sectionHelp = ui.sectionHelp === arg ? "" : arg; render(); }
  else if (act === "go") goPage(arg);
  else if (act === "go-tab") { ui.tab = arg; goPage("scheda"); }
  else if (act === "go-extra-progressione") { ui.extraSection = "progressione"; goPage("extra"); }
  else if (act === "diario-section") {
    ui.diarioSection = arg;
    if (arg === "note") ensureSketchLoaded();
    render();
  }
  else if (act === "extra-section") { ui.extraSection = arg; render(); }
  else if (act === "lore-filters-reset" || act === "entry-filters-reset") {
    const kind = act === "entry-filters-reset" ? arg : "lore";
    ui.entryQuery[kind] = "";
    if (kind === "lore") { ui.loreType = ""; ui.loreArea = ""; ui.loreOnlyMaps = false; }
    if (kind === "party") ui.partyFilter = "";
    if (kind === "note") ui.noteTag = "";
    if (ui.entrySort[kind]) ui.entrySort[kind] = "consigliato";
    render();
  }
  else if (act === "entry-toggle-body") {
    const id = Number(arg);
    ui.entryExpanded[id] = !ui.entryExpanded[id];
    render();
  }
  else if (act === "map-open") { ui.mapViewer = { id: Number(arg), scale: 1, x: 0, y: 0 }; render(); }
  else if (act === "map-close") { ui.mapViewer = null; render(); }
  else if (act === "map-zoom-in") mapZoom(1.4);
  else if (act === "map-zoom-out") mapZoom(1 / 1.4);
  else if (act === "map-zoom-reset") {
    if (ui.mapViewer) { ui.mapViewer.scale = 1; ui.mapViewer.x = 0; ui.mapViewer.y = 0; }
    render();
  }
  else if (act === "map-remove") { ui.mapConfirmRemove = Number(arg); render(); }
  else if (act === "map-remove-cancel") { ui.mapConfirmRemove = null; render(); }
  else if (act === "map-remove-confirm") {
    const entry = state.entries.find((e) => e.id === Number(arg));
    if (entry) {
      entry.mapDataUrl = "";
      entry.updatedAt = new Date().toISOString();
      persist();
      ui.notice = "Mappa rimossa.";
    }
    ui.mapConfirmRemove = null;
    render();
  }
  else if (act === "photo-remove") { ui.photoConfirmRemove = Number(arg); render(); }
  else if (act === "photo-remove-cancel") { ui.photoConfirmRemove = null; render(); }
  else if (act === "photo-remove-confirm") {
    const entry = state.entries.find((e) => e.id === Number(arg) && e.kind === "party");
    if (entry) {
      entry.photoDataUrl = "";
      entry.updatedAt = new Date().toISOString();
      persist();
      ui.notice = "Foto rimossa dalla scheda party.";
    }
    ui.photoConfirmRemove = null;
    render();
  }
  else if (act === "languages-edit") { ui.languagesEditing = !ui.languagesEditing; render(); }
  else if (act === "toggle-manage") {
    if (ui.editingManage) { ui.editingManage = false; ui.manageDraft = null; ui.manageHp = null; }
    else openManage();
    render();
  }
  else if (act === "open-manage") { openManage(); window.scrollTo(0, 0); render(); }
  else if (act === "short-rest") shortRest();
  else if (act === "confirm-long-rest") { ui.confirmRest = true; render(); }
  else if (act === "confirm-long-rest-cancel") { ui.confirmRest = false; render(); }
  else if (act === "long-rest") { ui.confirmRest = false; longRest(); }
  else if (act === "theme") patchResources({ theme: arg }, "Sfondo del diario aggiornato.");
  else if (act === "install") {
    if (deferredInstall) {
      deferredInstall.prompt();
      deferredInstall.userChoice.then(() => { deferredInstall = null; ui.installAvailable = false; render(); });
    }
  }
  else if (act === "export") exportBackup();
  else if (act === "export-pdf") exportSchedaPdf();
  else if (act === "new-session") newSession();
  else if (act === "hp-delta") {
    const delta = Number(arg) || 0;
    if (delta < 0 && r.hpTemp > 0) {
      const absorbed = Math.min(r.hpTemp, -delta);
      patchResources({ hpTemp: r.hpTemp - absorbed,
        hpCurrent: Math.max(0, r.hpCurrent + delta + absorbed) });
    } else {
      patchResources({ hpCurrent: Math.min(r.hpMax, Math.max(0, r.hpCurrent + delta)) });
    }
  }
  else if (act === "hp-temp-add") patchResources({ hpTemp: r.hpTemp + 5 });
  else if (act === "hp-temp-clear") patchResources({ hpTemp: 0 });
  else if (act === "channel-set") {
    patchResources({ channelDivinity: clampInt(Number(arg), 0, 9, r.channelDivinity) });
  }
  else if (act === "die-roll") {
    const sides = Number(arg) || 20;
    rollDice3D([{ sides, count: 1 }]).then((values) => {
      const die = values && values[0] !== undefined ? values[0] : 1 + Math.floor(Math.random() * sides);
      ui.roll = { label: "1d" + sides, die, bonus: 0, total: die };
      render();
    });
  }
  else if (act === "gh-token-save") {
    const input = document.getElementById("gh-token");
    const value = input ? input.value.trim() : "";
    if (value) {
      try { localStorage.setItem(GH_TOKEN_KEY, value); } catch (e) { /* niente */ }
      ui.notice = "Token GitHub salvato solo su questo dispositivo. Salvo subito i dati su GitHub…";
      render();
      saveGithubBackup(true);
    } else {
      ui.notice = "Incolla prima il token GitHub nel campo qui sopra.";
      render();
    }
  }
  else if (act === "gh-token-remove") {
    try { localStorage.removeItem(GH_TOKEN_KEY); localStorage.removeItem(GH_PENDING_KEY); } catch (e) { /* niente */ }
    ui.ghStatus = "Backup GitHub: token rimosso da questo dispositivo.";
    ui.notice = "Token GitHub rimosso da questo dispositivo.";
    render();
  }
  else if (act === "gh-save-now") { saveGithubBackup(true); }
  else if (act === "gh-restore") { ui.ghRestoreConfirm = true; render(); }
  else if (act === "gh-restore-confirm") { restoreGithubBackup(); }
  else if (act === "gh-restore-cancel") {
    ui.ghRestoreInfo = "";
    ui.ghRestoreConfirm = false;
    render();
  }
  else if (act === "import") {
    const input = document.getElementById("import-file");
    if (input) input.click();
  }
  else if (act === "reset") { ui.resetConfirm = true; render(); }
  else if (act === "reset-cancel") { ui.resetConfirm = false; render(); }
  else if (act === "reset-confirm") {
    state = normalizeState(clone(window.HIRIL_SEED));
    ui.resetConfirm = false;
    ui.sketchStrokes = null;
    ui.notice = "Diario riportato ai dati iniziali di Hiril.";
    persist();
    render();
  }
  else if (act === "xp-edit") { ui.xpEditing = true; render(); }
  else if (act === "level-up") {
    if (c.level < 20) saveCharacter(Object.assign({}, c, { level: c.level + 1 }));
  }
  else if (act === "level-news-reopen") {
    if (c.levelNews) savePatch({ levelNews: Object.assign({}, c.levelNews, { dismissed: false }) });
  }
  else if (act === "level-news-close") {
    if (c.levelNews) savePatch({ levelNews: Object.assign({}, c.levelNews, { dismissed: true }) });
  }
  else if (act === "level-news-roll") {
    rollDice3D([{ sides: 10, count: 1 }]).then((values) => {
      ui.levelHpRoll = values && values[0] !== undefined ? values[0] : 1 + Math.floor(Math.random() * 10);
      render();
    });
  }
  else if (act === "level-news-apply-hp") {
    if (!c.levelNews || c.levelNews.hpApplied) return;
    const gain = arg === "media" ? 6 + abilityMod(c.abilities.con)
      : (ui.levelHpRoll || 0) + abilityMod(c.abilities.con);
    if (gain <= 0) return;
    ui.levelHpRoll = null;
    const next = Object.assign({}, c, {
      levelNews: Object.assign({}, c.levelNews, { hpApplied: true }),
    });
    saveCharacter(next, {
      hp: { hpCurrent: r.hpCurrent + gain, hpMax: r.hpMax + gain, hpTemp: r.hpTemp },
      notice: "PF massimi aumentati di " + gain + ": ora " + (r.hpMax + gain) + ".",
    });
  }
  else if (act === "heal") healOrDamage("heal");
  else if (act === "damage") healOrDamage("damage");
  else if (act === "death-save") {
    const [kind, indexText] = arg.split(":");
    const index = Number(indexText);
    const current = c.deathSaves[kind];
    const next = current === index + 1 ? index : index + 1;
    savePatch({ deathSaves: Object.assign({}, c.deathSaves, { [kind]: next }) },
      kind === "successes" ? "Successi contro morte: " + next + "/3." : "Fallimenti contro morte: " + next + "/3.");
  }
  else if (act === "roll") {
    doRoll(arg, Number(el.dataset.bonus) || 0,
      el.dataset.rollMode === "vantaggio" || el.dataset.rollMode === "svantaggio"
        ? el.dataset.rollMode
        : el.dataset.rollMode === "session" ? ui.sessionRollMode : "normale",
      el.dataset.breakdown || "");
  }
  else if (act === "weapon-help") { ui.openHelp = ui.openHelp === arg ? null : arg; render(); }
  else if (act === "weapon-specialty-edit") {
    const weapon = c.weapons.find((w) => w.id === arg);
    ui.specialtyDraft = weapon ? (weapon.specialty || weaponSpecialtyDefault(weapon.name)) : "";
    ui.editingSpecialty = ui.editingSpecialty === arg ? null : arg;
    render();
  }
  else if (act === "weapon-specialty-cancel") { ui.editingSpecialty = null; render(); }
  else if (act === "weapon-specialty-save") {
    const value = String(ui.specialtyDraft || "").trim().slice(0, 300);
    ui.editingSpecialty = null;
    savePatch({ weapons: c.weapons.map((w) =>
      w.id === arg ? Object.assign({}, w, { specialty: value }) : w) });
  }
  else if (act === "shillelagh-toggle" || act === "shillelagh-recast" ||
      act === "shillelagh-round" || act === "shillelagh-type") {
    const sh = Object.assign({}, shillelaghState(c));
    const wis = abilityMod(c.abilities.wis);
    let notice = "";
    if (act === "shillelagh-type") {
      sh.dmgType = arg === "forza" ? "forza" : "contundenti";
      notice = "Danni del Randello incantato: " +
        (sh.dmgType === "forza" ? "da forza." : "contundenti.");
    } else if (act === "shillelagh-round") {
      sh.rounds = Math.max(0, sh.rounds - 1);
      if (sh.rounds <= 0) {
        sh.active = false;
        notice = "Randello incantato terminato: il bastone torna normale (Forza).";
      } else {
        notice = "Randello incantato: " + sh.rounds + " round rimasti.";
      }
    } else if (act === "shillelagh-recast" || !sh.active) {
      sh.active = true; sh.rounds = 10;
      notice = "Randello incantato attivo (azione bonus, 1 minuto): colpire " +
        signed(wis + c.proficiencyBonus) + " con Saggezza " + signed(wis) +
        " invece di Forza, danni " + shillelaghDie(c.level) + signed(wis) + " " +
        (sh.dmgType === "forza" ? "da forza." : "contundenti.");
    } else {
      sh.active = false; sh.rounds = 0;
      notice = "Randello incantato terminato: il bastone torna normale (Forza).";
    }
    savePatch({ shillelagh: sh }, notice);
  }
  else if (act === "damage-roll") { doDamageRoll(arg, el.dataset.damage || "", el.dataset.breakdown || ""); }
  else if (act === "session-roll-mode") { ui.sessionRollMode = arg; render(); }
  else if (act === "session-spell-open") {
    ui.sessionSpellOpen = ui.sessionSpellOpen === arg ? null : arg; render();
  }
  else if (act === "session-slot") {
    ui.sessionSlotChoice[arg] = Number(el.dataset.lvl) || 1; render();
  }
  else if (act === "session-cast") castSessionSpell(arg, el.dataset.how || "slot");
  else if (act === "clear-cast") { ui.castMsg = ""; render(); }
  else if (act === "inspiration") {
    savePatch({ inspiration: !c.inspiration },
      c.inspiration ? "Ispirazione spesa." : "Ispirazione segnata: Hiril è ispirata.");
  }
  else if (act === "save-prof") {
    const patch = toggleSaveProficiencyPatch(arg);
    patch.passivePerception = passivePerceptionFor(Object.assign({}, c, patch));
    savePatch(patch);
  }
  else if (act === "skill-prof") {
    const skill = SKILLS.find((x) => x.name === arg);
    if (skill) {
      const patch = toggleSkillProficiencyPatch(skill);
      patch.passivePerception = passivePerceptionFor(Object.assign({}, c, patch));
      savePatch(patch);
    }
  }
  else if (act === "skills-edit") { ui.editingSkills = !ui.editingSkills; render(); }
  else if (act === "saves-edit") { ui.editingSaves = !ui.editingSaves; render(); }
  else if (act === "skill-override-reset") {
    const skill = SKILLS.find((x) => x.name === arg);
    if (skill) setSkillOverride(skill, computedSkillBonus(skill));
  }
  else if (act === "save-override-reset") setSaveOverride(arg, computedSaveBonus(arg));
  else if (act === "skill-overrides-reset-all") savePatch({ skillOverrides: {} }, "Valori delle competenze ripristinati a quelli calcolati.");
  else if (act === "save-overrides-reset-all") savePatch({ saveOverrides: {} }, "Valori dei tiri salvezza ripristinati a quelli calcolati.");
  else if (act === "ring-apply-all") {
    const next = {};
    ABILITIES.forEach((a) => { next[a.key] = 2; });
    savePatch({ saveExtraBonus: next }, "Bonus extra +2 attivo su tutti i tiri salvezza (anello).");
  }
  else if (act === "save-extra-clear") savePatch({ saveExtraBonus: {} }, "Bonus extra dei tiri salvezza azzerato.");
  else if (act === "skill-mode-cycle") {
    const next = Object.assign({}, c.skillRollModes || {});
    const current = next[arg];
    if (!current) next[arg] = "vantaggio";
    else if (current === "vantaggio") next[arg] = "svantaggio";
    else delete next[arg];
    savePatch({ skillRollModes: next },
      arg + ": " + (next[arg] ? "tiro con " + next[arg] + " (2d20)" : "tiro normale") + ".");
  }
  else if (act === "podcast-add") {
    ui.podcastDraft = { id: null, series: arg === "personale" ? "personale" : "campagna",
      title: "", dateText: new Date().toISOString().slice(0, 10), description: "", audioUrl: "" };
    ui.podcastError = ""; ui.podcastConfirmDelete = null; render();
  }
  else if (act === "podcast-edit") {
    const episode = (c.podcasts || []).find((e) => e.id === arg);
    if (episode) {
      ui.podcastDraft = Object.assign({}, episode);
      ui.podcastError = ""; ui.podcastConfirmDelete = null; render();
    }
  }
  else if (act === "podcast-cancel") { ui.podcastDraft = null; ui.podcastError = ""; render(); }
  else if (act === "podcast-delete") { ui.podcastConfirmDelete = arg; render(); }
  else if (act === "podcast-delete-cancel") { ui.podcastConfirmDelete = null; render(); }
  else if (act === "podcast-delete-confirm") {
    ui.podcastConfirmDelete = null;
    if (ui.podcastDraft && ui.podcastDraft.id === arg) ui.podcastDraft = null;
    savePatch({ podcasts: (c.podcasts || []).filter((e) => e.id !== arg) }, "Episodio eliminato.");
  }
  else if (act === "podcast-play") {
    const episode = (c.podcasts || []).find((e) => e.id === arg);
    if (episode) prepareGithubPodcast(episode);
  }
  else if (act === "podcast-share") {
    const episode = (c.podcasts || []).find((e) => e.id === arg);
    if (episode) sharePodcast(episode);
  }
  else if (act === "training") {
    const has = c.trainingProficiencies.includes(arg);
    savePatch({ trainingProficiencies: has
      ? c.trainingProficiencies.filter((n) => n !== arg) : c.trainingProficiencies.concat([arg]) });
  }
  else if (act === "tab") { ui.tab = arg; if (arg === "note") ensureSketchLoaded(); render(); }
  else if (act === "condition-remove") {
    savePatch({ conditions: c.conditions.filter((x) => x !== arg) }, "Condizione rimossa: " + arg + ".");
  }
  else if (act === "action-filter") { ui.actionFilter = arg; render(); }
  else if (act === "manage-weapons") { ui.managingWeapons = !ui.managingWeapons; render(); }
  else if (act === "lay") {
    const max = 5 * c.level;
    const next = clampInt(r.layOnHands + Number(arg), 0, max, r.layOnHands);
    if (next !== r.layOnHands) {
      patchResources({ layOnHands: next }, "Riserva Lunare: " + next + "/" + max + " PF.");
    }
  }
  else if (act === "channel-toggle") { ui.channelOpen = !ui.channelOpen; render(); }
  else if (act === "channel-use") {
    const option = channelOptions().find((o) => o.id === arg);
    if (!option || r.channelDivinity <= 0) return;
    const next = Object.assign({}, c, { channelActive: option.activeEffect });
    state.character = next;
    R().channelDivinity = Math.max(0, r.channelDivinity - 1);
    ui.notice = "Forma Selvatica usato: " + option.name + ". Usi rimasti: " + R().channelDivinity + ".";
    persist();
    render();
  }
  else if (act === "channel-end") {
    savePatch({ channelActive: "" }, "Effetto di Forma Selvatica terminato.");
  }
  else if (act === "breath-set") {
    savePatch({ breathUses: clampInt(Number(arg), 0, 9, c.breathUses) },
      "Frusta di spine: " + arg + "/2 usi rimasti.");
  }
  else if (act === "smite-free") {
    savePatch({ smiteFreeUsed: !c.smiteFreeUsed },
      c.smiteFreeUsed ? "Bagliore Lunare gratuito di nuovo disponibile." : "Bagliore Lunare gratuito usata per oggi.");
  }
  else if (act.startsWith("slot-set:")) {
    const lvl = Number(act.split(":")[1]);
    patchResources({ ["slots" + lvl]: clampInt(Number(arg), 0, 9, 0) },
      "Slot di " + lvl + "° livello: " + arg + " rimasti.");
  }
  else if (act === "spell-prep") {
    const spell = DRUID_SPELLS.find((s) => s.name === arg);
    if (!spell || c.level < unlockAt(spell.level) || isAlwaysPrepared(spell, c.level)) return;
    const has = c.preparedSpells.includes(arg);
    savePatch({ preparedSpells: has
      ? c.preparedSpells.filter((n) => n !== arg) : c.preparedSpells.concat([arg]) },
      has ? arg + " non più preparato." : arg + " preparato.");
  }
  else if (act === "spell-open") { ui.openSpell = ui.openSpell === arg ? null : arg; render(); }
  else if (act === "spell-filter") { ui.spellFilter = arg; render(); }
  else if (act === "custom-prep") {
    savePatch({ customSpells: c.customSpells.map((s) =>
      s.id === arg ? Object.assign({}, s, { prepared: !s.prepared }) : s) });
  }
  else if (act === "custom-add") {
    ui.customEditing = { id: null };
    ui.customDraft = { name: "", level: "1", school: "", notes: "", prepared: true };
    ui.customError = "";
    render();
  }
  else if (act === "custom-edit") {
    const spell = c.customSpells.find((s) => s.id === arg);
    if (!spell) return;
    ui.customEditing = { id: arg };
    ui.customDraft = { name: spell.name, level: String(spell.level), school: spell.school,
      notes: spell.notes, prepared: spell.prepared };
    ui.customError = "";
    render();
  }
  else if (act === "custom-cancel") { ui.customEditing = null; ui.customDraft = null; render(); }
  else if (act === "custom-delete") { ui.customConfirmDelete = arg; render(); }
  else if (act === "custom-delete-cancel") { ui.customConfirmDelete = null; render(); }
  else if (act === "custom-delete-confirm") {
    ui.customConfirmDelete = null;
    savePatch({ customSpells: c.customSpells.filter((s) => s.id !== arg) }, "Incantesimo personalizzato eliminato.");
  }
  else if (act === "list-add") {
    ui.listEditing = { listKey: arg, id: null };
    ui.listDraft = { name: "", detail: "", extra: "" };
    ui.listError = "";
    render();
  }
  else if (act === "list-edit") {
    const [listKey, id] = arg.split(":");
    const item = c[listKey].find((i) => i.id === id);
    if (!item) return;
    ui.listEditing = { listKey, id };
    ui.listDraft = { name: item.name, detail: item.detail, extra: item.extra };
    ui.listError = "";
    render();
  }
  else if (act === "list-cancel") { ui.listEditing = null; ui.listDraft = null; render(); }
  else if (act === "list-delete") { ui.listConfirmDelete = arg; render(); }
  else if (act === "list-delete-cancel") { ui.listConfirmDelete = null; render(); }
  else if (act === "list-delete-confirm") {
    const [listKey, id] = arg.split(":");
    ui.listConfirmDelete = null;
    savePatch({ [listKey]: c[listKey].filter((i) => i.id !== id) }, "Voce eliminata dalla scheda.");
  }
  else if (act === "aggiorna-app") {
    (async () => {
      try { if ("caches" in window) { const keys = await caches.keys(); await Promise.all(keys.map((k) => caches.delete(k))); } } catch (e) {}
      try { if (false && "serviceWorker" in navigator) { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map((r) => r.unregister())); } } catch (e) {}
      window.location.href = window.location.pathname + "?v=74&aggiorna=" + Date.now();
    })();
  }
  else if (act === "search-toggle") { ui.openSearch = ui.openSearch || {}; ui.openSearch[arg] = !ui.openSearch[arg]; render(); }
  else if (act === "filter-toggle") { ui.openFilters = ui.openFilters || {}; ui.openFilters[arg] = !ui.openFilters[arg]; render(); }
  else if (act === "inv-filter") { ui.invFilter = arg; render(); }
  else if (act === "inv-open") { ui.invOpen = ui.invOpen === arg ? null : arg; render(); }
  else if (act === "inv-delete") { ui.invConfirmDelete = arg; render(); }
  else if (act === "inv-delete-cancel") { ui.invConfirmDelete = null; render(); }
  else if (act === "inv-delete-confirm") {
    const [source, id] = arg.split(":");
    const listKey = source === "inventory" ? "inventory" : "equipment";
    ui.invConfirmDelete = null;
    savePatch({ [listKey]: c[listKey].filter((i) => i.id !== id) }, "Oggetto eliminato dall'inventario.");
  }
  else if (act === "inv-add") {
    ui.invAdding = true;
    ui.invDraft = { name: "", category: "Altro", quantity: "1", gold: "", silver: "", note: "" };
    ui.invError = "";
    render();
  }
  else if (act === "inv-add-cancel") { ui.invAdding = false; render(); }
  else if (act === "inv-qty") {
    const [source, id, delta] = arg.split(":");
    const row = inventoryRows().find((x) => x.source === source && x.item.id === id);
    if (row) setRowQuantity(source, id, rowQuantity(row) + Number(delta));
  }
  else if (act === "inv-equipped") {
    const [source, id] = arg.split(":");
    const listKey = source === "inventory" ? "inventory" : "equipment";
    const item = c[listKey].find((i) => i.id === id);
    if (item) updateListItem(listKey, id, { equipped: !item.equipped });
  }
  else if (act === "magic-attuned" || act === "magic-bonus") {
    const item = MAGIC_CATALOG.find((i) => i.id === arg);
    if (!item) return;
    const st = magicStateFor(item);
    updateMagic(item, act === "magic-attuned"
      ? { attuned: !st.attuned } : { bonusIncluded: !st.bonusIncluded });
  }
  else if (act === "magic-charges") {
    const [id, used] = arg.split(":");
    const item = MAGIC_CATALOG.find((i) => i.id === id);
    if (item) updateMagic(item, { chargesUsed: clampInt(Number(used), 0, 99, 0) });
  }
  else if (act === "title-archive") {
    const t = c.title;
    const entry = { id: newId("titolo"), full: t.full, prefix: t.prefix, suffix: t.suffix,
      bonus: t.prefixEffect, malus: t.suffixEffect, description: t.description, note: "" };
    savePatch({ title: Object.assign({}, t, { history: [entry].concat(t.history) }) },
      "Titolo attuale archiviato nello storico.");
  }
  else if (act === "title-use") {
    const entry = c.title.history.find((e) => e.id === arg);
    if (!entry) return;
    savePatch({ title: Object.assign({}, c.title, {
      full: entry.full || c.title.full, prefix: entry.prefix, suffix: entry.suffix,
      prefixEffect: entry.bonus, suffixEffect: entry.malus, description: entry.description,
    }) }, "Titolo ripristinato dallo storico: " + (entry.full || c.title.full) + ".");
  }
  else if (act === "title-delete") { ui.titleConfirmDelete = arg; render(); }
  else if (act === "title-delete-cancel") { ui.titleConfirmDelete = null; render(); }
  else if (act === "title-delete-confirm") {
    ui.titleConfirmDelete = null;
    savePatch({ title: Object.assign({}, c.title, {
      history: c.title.history.filter((e) => e.id !== arg) }) }, "Titolo eliminato dallo storico.");
  }
  else if (act === "entry-add") {
    ui.entryEditing = { kind: arg, id: null };
    ui.entryDraft = { title: "", dateText: "", body: "", extra: "" };
    ui.entryError = "";
    ui.entryDraftIsNewSession = false;
    render();
  }
  else if (act === "entry-edit") {
    const entry = state.entries.find((e) => e.id === Number(arg));
    if (!entry) return;
    ui.entryEditing = { kind: entry.kind, id: entry.id };
    ui.entryDraft = { title: entry.title, dateText: entry.dateText, body: entry.body, extra: entry.extra };
    ui.entryError = "";
    ui.entryDraftIsNewSession = false;
    render();
  }
  else if (act === "entry-cancel") {
    ui.entryEditing = null; ui.entryDraft = null; ui.entryDraftIsNewSession = false; render();
  }
  else if (act === "entry-delete") { ui.entryConfirmDelete = Number(arg); render(); }
  else if (act === "entry-delete-cancel") { ui.entryConfirmDelete = null; render(); }
  else if (act === "entry-delete-confirm") {
    state.entries = state.entries.filter((e) => e.id !== Number(arg));
    ui.entryConfirmDelete = null;
    ui.notice = "Voce eliminata dal diario.";
    persist();
    render();
  }
  else if (act === "notes-tab") {
    ui.notesTab = arg;
    if (arg === "schizzi") ensureSketchLoaded();
    render();
  }
  else if (act === "sketch-tool") { ui.sketchTool = arg; render(); }
  else if (act === "sketch-color") { ui.sketchColor = arg; ui.sketchTool = "pen"; render(); }
  else if (act === "sketch-width") { ui.sketchWidth = Number(arg); render(); }
  else if (act === "sketch-save") { persistSketch(); render(); }
  else if (act === "sketch-undo") {
    ensureSketchLoaded();
    ui.sketchStrokes.pop();
    persistSketch("Ultimo tratto annullato.");
    render();
  }
  else if (act === "sketch-clear") { ui.sketchConfirmClear = true; render(); }
  else if (act === "sketch-clear-cancel") { ui.sketchConfirmClear = false; render(); }
  else if (act === "sketch-clear-confirm") {
    ui.sketchStrokes = [];
    ui.sketchConfirmClear = false;
    persistSketch("Pagina schizzi cancellata.");
    render();
  }
  else if (act === "familiar-summon") {
    const fam = c.familiar || defaultFamiliar();
    const slotKeys = ["slots1", "slots2", "slots3", "slots4", "slots5"];
    const available = R()[slotKeys[fam.slotLevel - 1]] || 0;
    if (available <= 0) {
      ui.familiarNotice = "Nessuno slot di " + fam.slotLevel + "° livello rimasto: scegli un altro slot o fai un riposo lungo.";
      render();
    } else {
      R()[slotKeys[fam.slotLevel - 1]] = available - 1;
      saveFamiliar({ summoned: true, hpCurrent: fam.hpCurrent > 0 ? fam.hpCurrent : fam.hpMax },
        (fam.name.trim() || "Cavalcatura ultraterrena") + " evocato con uno slot di " + fam.slotLevel + "° livello (slot consumato).");
    }
  }
  else if (act === "familiar-form") {
    const preset = FAMILIAR_FORMS.find((f) => f.form === arg);
    if (preset) {
      const fam = c.familiar || defaultFamiliar();
      saveFamiliar({ form: preset.form, speed: preset.speed },
        "Forma «" + preset.form + "» scelta (velocità " + preset.speed + "). CA e PF restano quelli da slot: CA " +
        (10 + fam.slotLevel) + ", PF " + (5 + 10 * fam.slotLevel) + ".");
    }
  }
  else if (act === "familiar-image-remove") {
    saveFamiliar({ image: "" }, "Immagine del destriero rimossa.");
  }
  else if (act === "familiar-dismiss") {
    const fam = c.familiar || defaultFamiliar();
    saveFamiliar({ summoned: false },
      (fam.name.trim() || "Cavalcatura ultraterrena") + " è scomparso. Per richiamarlo serve un nuovo lancio.");
  }
  else if (act === "familiar-base") {
    const fam = c.familiar || defaultFamiliar();
    const hpMax = 5 + 10 * fam.slotLevel;
    saveFamiliar({ armorClass: 10 + fam.slotLevel, hpMax, hpCurrent: hpMax,
      speed: fam.slotLevel >= 4 ? "18 m, volo 18 m" : "18 m" },
      "Valori base con slot di " + fam.slotLevel + "° livello applicati: CA " + (10 + fam.slotLevel) + ", PF " + hpMax + ".");
  }
  else if (act === "familiar-hp-delta") {
    const fam = c.familiar || defaultFamiliar();
    const hpCurrent = Math.min(fam.hpMax, Math.max(0, fam.hpCurrent + Number(arg)));
    saveFamiliar({ hpCurrent, summoned: hpCurrent > 0 ? fam.summoned : false },
      hpCurrent === 0 ? (fam.name.trim() || "Cavalcatura ultraterrena") + " scende a 0 PF e scompare (non muore davvero)." : "");
  }
  else if (act === "familiar-bonus") {
    const fam = c.familiar || defaultFamiliar();
    saveFamiliar({ bonusActionUsed: !fam.bonusActionUsed });
  }
  else if (act === "manual-phb-toggle") { ui.phbOpen = !ui.phbOpen; render(); }
  else if (act === "manual-srd-toggle") {
    ui.srdOpen = !ui.srdOpen;
    if (ui.srdOpen) ensureSrdPages();
    render();
  }
  else if (act === "manual-page") {
    ui.manualPage = clampInt(Number(arg), 1, SRD_TOTAL_PAGES, 1);
    ui.manualPageDraft = String(ui.manualPage);
    ui.srdOpen = true;
    ensureSrdPages();
    render();
    scrollToSrdSection();
  }
  else if (act === "manual-chapters") { ui.manualChaptersOpen = !ui.manualChaptersOpen; render(); }
  else if (act === "manual-spells") { ui.manualSpellsOpen = !ui.manualSpellsOpen; render(); }
  else if (act === "manual-quick") { ui.manualQuickOpen = !ui.manualQuickOpen; render(); }
  else if (act === "dice-quick-toggle") { ui.quickOpen = !ui.quickOpen; render(); }
  else if (act === "manual-section") {
    ui.manualOpenSections[arg] = !ui.manualOpenSections[arg];
    render();
  }
  else if (act === "dice-mod") { ui.diceMod = clampInt(ui.diceMod + Number(arg), -99, 99, 0); render(); }
  else if (act === "dice-mode") { ui.diceMode = arg; render(); }
  else if (act === "dice-quick" && el.dataset.damage) {
    const parsed = parseDamageFormula(el.dataset.damage);
    if (parsed) throwLaunch(parsed.specs, parsed.modifier, "normale",
      el.dataset.label + " — " + parsed.formula +
      (el.dataset.breakdown ? " · " + el.dataset.breakdown : ""));
  }
  else if (act === "dice-quick") {
    const quickMode = el.dataset.mode === "vantaggio" || el.dataset.mode === "svantaggio"
      ? el.dataset.mode : ui.diceMode;
    ui.dicePool = { 4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 1, 100: 0 };
    ui.diceMod = Number(el.dataset.bonus) || 0;
    ui.diceMode = quickMode;
    throwLaunch([{ sides: 20, count: 1 }], ui.diceMod, quickMode,
      el.dataset.label + " — 1d20 " + signed(ui.diceMod) +
      (el.dataset.hint ? " (" + el.dataset.hint + ")" : "") +
      (quickMode === "vantaggio" ? " con vantaggio" : quickMode === "svantaggio" ? " con svantaggio" : ""));
  }
  else if (act === "dice-pool") {
    const sd = Number(arg), delta = Number(el.dataset.delta) || 0;
    const tot = DICE_SIDES.reduce((a, x) => a + ui.dicePool[x], 0);
    if (delta > 0 && tot >= 20) { render(); return; }
    ui.dicePool[sd] = Math.max(0, (ui.dicePool[sd] || 0) + delta);
    const tot2 = DICE_SIDES.reduce((x, y) => x + ui.dicePool[y], 0);
    if (!(tot2 === 1 && ui.dicePool[20] === 1)) ui.diceMode = "normale";
    render();
  }
  else if (act === "dice-pool-clear") {
    ui.dicePool = { 4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 0, 100: 0 };
    render();
  }
  else if (act === "dice-pool-roll") { throwPool(); }
  else if (act === "dice-clear") { ui.diceHistory = []; ui.diceResult = null; render(); }
}

/* ---------- Form (data-form) ---------- */
function handleForm(form, arg) {
  const c = C(), r = R();
  if (form === "xp-gain") {
    const gain = clampInt(parseItInt(ui.xpGain), 0, 9999999, 0);
    if (gain <= 0) { render(); return; }
    ui.xpGain = "";
    const total = c.experiencePoints + gain;
    const nextLevel = c.level < 20 ? xpForLevel(c.level + 1) : null;
    savePatch({ experiencePoints: total },
      "+" + fmt(gain) + " PE aggiunti: ora " + fmt(total) + " PE" +
      (nextLevel && total >= nextLevel ? " — puoi salire al livello " + (c.level + 1) + "!" : "."));
  } else if (form === "condition") {
    const name = ui.conditionDraft.trim().slice(0, 60);
    if (!name) { render(); return; }
    ui.conditionDraft = "";
    if (c.conditions.some((x) => x.toLowerCase() === name.toLowerCase())) { render(); return; }
    savePatch({ conditions: c.conditions.concat([name]) }, "Condizione segnata: " + name + ".");
  } else if (form === "custom-spell") {
    const d = ui.customDraft;
    if (!d || !d.name.trim()) { ui.customError = "Serve il nome dell'incantesimo."; render(); return; }
    const spell = { id: ui.customEditing && ui.customEditing.id ? ui.customEditing.id : newId("custom"),
      name: d.name.trim().slice(0, 160), level: clampInt(parseItInt(d.level), 0, 9, 1),
      school: d.school.trim().slice(0, 80), notes: d.notes.trim().slice(0, 600),
      prepared: !!d.prepared };
    const exists = c.customSpells.some((s) => s.id === spell.id);
    ui.customEditing = null; ui.customDraft = null; ui.customError = "";
    savePatch({ customSpells: exists
      ? c.customSpells.map((s) => (s.id === spell.id ? spell : s))
      : c.customSpells.concat([spell]) }, "Incantesimo personalizzato salvato: " + spell.name + ".");
  } else if (form === "list") {
    const listKey = arg, d = ui.listDraft;
    if (!d || !d.name.trim()) { ui.listError = "Serve un nome."; render(); return; }
    const editingId = ui.listEditing && ui.listEditing.id;
    const existing = editingId ? c[listKey].find((i) => i.id === editingId) : null;
    const item = { id: editingId || newId(listKey), name: d.name.trim().slice(0, 160),
      detail: d.detail.trim().slice(0, 300), extra: d.extra.trim().slice(0, 600),
      equipped: existing ? !!existing.equipped : false };
    ui.listEditing = null; ui.listDraft = null; ui.listError = "";
    savePatch({ [listKey]: existing
      ? c[listKey].map((i) => (i.id === item.id ? item : i))
      : c[listKey].concat([item]) }, "Scheda salvata nel diario.");
  } else if (form === "inventory-add") {
    const d = ui.invDraft;
    if (!d.name.trim()) { ui.invError = "Serve il nome dell'oggetto."; render(); return; }
    const item = { id: newId("inv"), name: d.name.trim().slice(0, 160),
      category: INVENTORY_CATEGORIES.includes(d.category) ? d.category : "Altro",
      quantity: clampInt(parseItInt(d.quantity), 0, 99999, 1),
      unitGold: Math.min(999999, Math.max(0, parseDecimal(d.gold) || 0)),
      unitSilver: Math.min(999999, Math.max(0, parseDecimal(d.silver) || 0)),
      note: d.note.slice(0, 600), equipped: false };
    ui.invAdding = false; ui.invError = "";
    ui.invFilter = "Tutti"; ui.invQuery = "";
    savePatch({ inventory: c.inventory.concat([item]) }, "Oggetto aggiunto all'inventario: " + item.name + ".");
  } else if (form === "podcast") {
    const d = ui.podcastDraft;
    if (!d || !String(d.title).trim()) {
      ui.podcastError = "Serve un titolo per salvare l'episodio."; render(); return;
    }
    const audioUrl = String(d.audioUrl || "").trim();
    if (audioUrl && !podcastPlayable(audioUrl)) {
      ui.podcastError = "Il link audio deve iniziare con http:// o https:// (oppure lascialo vuoto finché la registrazione non è pronta).";
      render(); return;
    }
    const episode = { id: d.id || newId("pod"),
      series: d.series === "personale" ? "personale" : "campagna",
      title: String(d.title).trim().slice(0, 160),
      dateText: String(d.dateText || "").trim().slice(0, 40),
      description: String(d.description || "").slice(0, 2000),
      audioUrl: audioUrl.slice(0, 2000) };
    ui.podcastDraft = null; ui.podcastError = "";
    savePatch({ podcasts: d.id
      ? (c.podcasts || []).map((e) => (e.id === episode.id ? episode : e))
      : (c.podcasts || []).concat([episode]) }, "Episodio salvato: " + episode.title + ".");
  } else if (form === "manage") {
    const d = ui.manageDraft, hp = ui.manageHp;
    if (!d || !String(d.name).trim()) {
      ui.manageError = "Serve il nome del personaggio."; render(); return;
    }
    const num = (value, min, max, fallback) => clampInt(parseItInt(value), min, max, fallback);
    const next = Object.assign({}, d, {
      name: String(d.name).trim().slice(0, 120),
      species: String(d.species).trim().slice(0, 120),
      background: String(d.background).trim().slice(0, 120),
      className: String(d.className).trim().slice(0, 120),
      subclass: String(d.subclass).trim().slice(0, 160),
      alignment: String(d.alignment).trim().slice(0, 120),
      size: String(d.size).trim().slice(0, 60),
      level: num(d.level, 1, 20, c.level),
      experiencePoints: num(d.experiencePoints, 0, 9999999, c.experiencePoints),
      armorClass: num(d.armorClass, 0, 99, c.armorClass),
      armorNote: String(d.armorNote).trim().slice(0, 160),
      initiative: num(d.initiative, -20, 20, c.initiative),
      speed: String(d.speed).trim().slice(0, 60) || c.speed,
      passivePerception: passivePerceptionFor(d),
      proficiencyBonus: num(d.proficiencyBonus, 0, 20, c.proficiencyBonus),
      hitDice: String(d.hitDice).trim().slice(0, 60) || c.hitDice,
      spellAbility: String(d.spellAbility).trim().slice(0, 80) || c.spellAbility,
      spellSaveDc: num(d.spellSaveDc, 0, 99, c.spellSaveDc),
      spellAttackBonus: num(d.spellAttackBonus, -20, 30, c.spellAttackBonus),
      appearance: String(d.appearance).slice(0, 4000),
      languages: String(d.languages).trim().slice(0, 400),
      abilities: {
        str: num(d.abilities.str, 1, 40, c.abilities.str),
        dex: num(d.abilities.dex, 1, 40, c.abilities.dex),
        con: num(d.abilities.con, 1, 40, c.abilities.con),
        int: num(d.abilities.int, 1, 40, c.abilities.int),
        wis: num(d.abilities.wis, 1, 40, c.abilities.wis),
        cha: num(d.abilities.cha, 1, 40, c.abilities.cha),
      },
    });
    const hpMax = num(hp.hpMax, 1, 999, r.hpMax);
    ui.editingManage = false; ui.manageDraft = null; ui.manageHp = null; ui.manageError = "";
    saveCharacter(next, { hp: {
      hpCurrent: Math.min(num(hp.hpCurrent, 0, 999, r.hpCurrent), hpMax),
      hpMax, hpTemp: num(hp.hpTemp, 0, 999, r.hpTemp) } });
  } else if (form === "entry") {
    const d = ui.entryDraft;
    if (!d || !d.title.trim()) { ui.entryError = "Serve un titolo."; render(); return; }
    const editingId = ui.entryEditing && ui.entryEditing.id !== null ? ui.entryEditing.id : null;
    const originalEntry = editingId === null ? null :
      state.entries.find((e) => e.id === editingId);
    if ((arg === "lore" || arg === "party") &&
        normalizeKey(d.title) !== normalizeKey(originalEntry ? originalEntry.title : "") &&
        state.entries.some((e) => e.kind === arg && e.id !== editingId &&
          normalizeKey(e.title) === normalizeKey(d.title))) {
      ui.entryError = "Esiste già una voce «" + d.title.trim() +
        "» in questa sezione: modifica quella oppure cambia titolo, così non creiamo duplicati.";
      render(); return;
    }
    if (arg === "session" && sessionContentIsEmpty(d.body, d.extra)) {
      ui.entryError = "Il recap è ancora vuoto: scrivi almeno qualcosa (luoghi, eventi, bottino…) oppure premi Annulla: nessuna sessione vuota verrà salvata.";
      render(); return;
    }
    const values = { kind: arg, title: d.title.trim().slice(0, 160),
      dateText: (d.dateText || "").trim().slice(0, 40),
      body: d.body.slice(0, 20000), extra: d.extra.trim().slice(0, 500) };
    if (ui.entryEditing && ui.entryEditing.id !== null) {
      const id = ui.entryEditing.id;
      state.entries = state.entries.map((e) =>
        e.id === id ? Object.assign({}, e, values, { updatedAt: new Date().toISOString() }) : e);
    } else {
      const nextId = state.entries.reduce((max, e) => Math.max(max, e.id), 0) + 1;
      const now = new Date().toISOString();
      state.entries = [{ id: nextId, createdAt: now, updatedAt: now, mapDataUrl: "", photoDataUrl: "", ...values }].concat(state.entries);
    }
    ui.entryEditing = null; ui.entryDraft = null; ui.entryError = "";
    ui.entryDraftIsNewSession = false;
    ui.notice = "Voce salvata nel diario.";
    persist();
    render();
  } else if (form === "manual-page") {
    ui.manualPage = clampInt(parseItInt(ui.manualPageDraft), 1, SRD_TOTAL_PAGES, ui.manualPage);
    ui.manualPageDraft = String(ui.manualPage);
    ui.srdOpen = true;
    ensureSrdPages();
    render();
    scrollToSrdSection();
  }
}

/* ---------- Eventi delegati ---------- */
window.__hirilAction = handleAction;
window.__hirilGo = goPage;
window.addEventListener("click", (event) => {
  const t = event.target;
  const el = t && t.closest ? t.closest("[data-act]") : null;
  if (!el || el.disabled) return;
  handleAction(el.dataset.act, el.dataset.arg || "", el);
}, true);
document.addEventListener("change", (event) => {
  const el = event.target;
  if (el.id === "import-file" && el.files && el.files[0]) {
    importBackup(el.files[0]);
    el.value = "";
    return;
  }
  if (el.dataset && el.dataset.mapFile && el.files && el.files[0]) {
    uploadLoreMap(Number(el.dataset.mapFile), el.files[0]);
    el.value = "";
    return;
  }
  if (el.dataset && el.dataset.photoFile && el.files && el.files[0]) {
    uploadPartyPhoto(Number(el.dataset.photoFile), el.files[0]);
    el.value = "";
    return;
  }
  if (el.dataset && el.dataset.bestPhoto && el.files && el.files[0]) {
    uploadBeastPhoto(el.dataset.bestPhoto, el.files[0]);
    el.value = "";
    return;
  }
  if (el.dataset && el.dataset.familiarFile !== undefined && el.files && el.files[0]) {
    uploadFamiliarImage(el.files[0]);
    el.value = "";
    return;
  }
  if (el.dataset && el.dataset.loreFilter) {
    const key = el.dataset.loreFilter;
    ui[key] = el.type === "checkbox" ? el.checked : el.value;
    render();
    return;
  }
  if (el.dataset && el.dataset.entryFilter) {
    const parts = String(el.dataset.entryFilter).split(":");
    const kind = parts[0], key = parts[1];
    if (key === "sort") ui.entrySort[kind] = el.value;
    else ui[key] = el.value;
    render();
    return;
  }
  if (el.dataset && el.dataset.commit) { handleCommit(el.dataset.commit, el); return; }
  if (el.dataset && el.dataset.draftCheck) { setDraft(el.dataset.draftCheck, el.checked); return; }
});
/* Suggerimenti del modulo Gestisci aggiornati all'uscita dal campo, senza
   ricostruire il modulo quando il fuoco passa a un suo pulsante (Salva). */
document.addEventListener("focusout", (event) => {
  const el = event.target;
  if (!el.dataset || !el.dataset.draft) return;
  if (!el.dataset.draft.startsWith("manageDraft") && !el.dataset.draft.startsWith("manageHp")) return;
  const form = el.closest("form");
  if (form && event.relatedTarget && form.contains(event.relatedTarget)) return;
  if (ui.editingManage) render();
});
document.addEventListener("input", (event) => {
  const el = event.target;
  if (!el.dataset) return;
  if (el.dataset.search) {
    if (el.dataset.search === "manualQuery") {
      /* Niente render a ogni lettera: la ricerca parte dopo 250 ms di pausa,
         così query lunghe o digitazione rapida non bloccano la pagina. */
      ui.manualQuery = el.value.slice(0, 80);
      clearTimeout(ui._manualTimer);
      ui._manualTimer = setTimeout(() => {
        ui.manualQueryApplied = ui.manualQuery;
        const input = document.querySelector('[data-search="manualQuery"]');
        if (input) ui._focus = { path: "manualQuery", start: input.selectionStart, end: input.selectionEnd };
        render();
      }, 250);
      return;
    }
    setDraft(el.dataset.search, el.value);
    ui._focus = { path: el.dataset.search, start: el.selectionStart, end: el.selectionEnd };
    render();
  } else if (el.dataset.draft) {
    setDraft(el.dataset.draft, el.value);
  }
});
document.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-form]");
  if (!form) return;
  event.preventDefault();
  handleForm(form.dataset.form, form.dataset.arg || "");
});
document.addEventListener("keydown", (event) => {
  const el = event.target;
  if (event.key === "Enter" && el.dataset && el.dataset.enter) {
    event.preventDefault();
    healOrDamage(el.dataset.enter);
  } else if (event.key === "Enter" && el.classList && el.classList.contains("sheet-inline")) {
    event.preventDefault();
    el.blur();
  } else if (event.key === "Escape" && ui.mapViewer) {
    ui.mapViewer = null;
    render();
  } else if (event.key === "Escape" && ui.xpEditing && el.id === "xp-input") {
    ui.xpEditing = false;
    render();
  }
});

/* ---------- Avvio ---------- */
/* Se le foto party sono appena state inserite nei dati in memoria, salvale
   subito nel browser: così entrano anche nel backup JSON e il
   controllo di sincronizzazione non le scambia per un backup più recente. */
try {
  const savedRaw = JSON.parse(localStorage.getItem(KEY) || "null");
  if ((state.character.partyPhotosAt &&
      !(savedRaw && savedRaw.character && savedRaw.character.partyPhotosAt)) ||
      (state.character.entriesDedupeAt &&
      !(savedRaw && savedRaw.character && savedRaw.character.entriesDedupeAt)) ||
      (state.character.storiaDettagliataAt &&
      !(savedRaw && savedRaw.character && savedRaw.character.storiaDettagliataAt)) ||
      (state.character.podcastUnicoAt &&
      !(savedRaw && savedRaw.character && savedRaw.character.podcastUnicoAt)) ||
      (state.character.podcastGithubAt &&
      !(savedRaw && savedRaw.character && savedRaw.character.podcastGithubAt)) ||
      (state.character.weaponsProficiencyAt &&
      !(savedRaw && savedRaw.character && savedRaw.character.weaponsProficiencyAt)) ||
      (state.character.familiarSimbaAt &&
      !(savedRaw && savedRaw.character && savedRaw.character.familiarSimbaAt))) {
    persist();
  }
} catch (e) { /* le foto restano visibili e si salvano alla prossima modifica */ }
/* Link condiviso della pagina Podcast: ?v=62#podcast apre Diario → Podcast. */
function applyPodcastHash() {
  if (window.location.hash === "#podcast") {
    ui.page = "extra";
    ui.extraSection = "diario";
    ui.diarioSection = "podcast";
  }
}
applyPodcastHash();
window.addEventListener("hashchange", () => { applyPodcastHash(); render(); });
render();
window.setTimeout(checkGithubSync, 900);
(function checkAppVersion() { return;
  try {
    fetch("index.html?cb=" + Date.now(), { cache: "no-store" }).then((r) => r.text()).then((html) => {
      const m = html.match(/app-v(\d+)\.js/);
      if (m && Number(m[1]) > 83 && !sessionStorage.getItem("app-updated-" + m[1])) {
        sessionStorage.setItem("app-updated-" + m[1], "1");
        window.location.href = window.location.pathname + "?v=" + m[1];
      }
    }).catch(() => {});
  } catch (e) {}
})();
if (false && "serviceWorker" in navigator) {
  let swReloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (swReloaded || sessionStorage.getItem("sw-reloaded-hiril")) return;
    swReloaded = true;
    sessionStorage.setItem("sw-reloaded-hiril", "1");
    window.location.reload();
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js?v=74", { updateViaCache: "none" })
      .then((reg) => reg.update())
      .catch(() => { /* offline non disponibile */ });
  });
}
