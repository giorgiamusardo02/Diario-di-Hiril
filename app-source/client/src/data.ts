// Stato iniziale del diario di Hiril: scheda copiata così com'è.
// Unica correzione: modificatore da incantatore +6, da cui CD 16 e attacco +8.

export interface Ability {
  key: string;
  name: string;
  score: number;
  mod: number;
  saveProf: boolean;
  saveValue: number;
}

export interface Skill {
  name: string;
  ability: string;
  prof: boolean;
  value: number | null; // null = usa il modificatore della caratteristica
  note: string;
}

export interface Spell {
  name: string;
  level: number; // 0 = trucchetto
  time: string;
  range: string;
  source: string;
  note: string;
  prepared: boolean;
  always: boolean;
}

export interface Item {
  name: string;
  qty: number;
  note: string;
  attuned: boolean;
}

export interface Chapter {
  title: string;
  text: string;
}

export interface LoreEntry {
  title: string;
  tag: string;
  text: string;
}

export interface DiaryState {
  version: number;
  name: string;
  title: string;
  species: string;
  background: string;
  className: string;
  subclass: string;
  level: number;
  xp: number;
  xpNext: number;
  size: string;
  speed: string;
  ac: number;
  acNote: string;
  hp: number;
  hpMax: number;
  hpTemp: number;
  hitDice: string;
  hitDiceSpent: string;
  profBonus: number;
  initiative: string;
  passivePerception: number;
  heroicInspiration: boolean;
  languages: string;
  abilities: Ability[];
  skills: Skill[];
  spellAbility: string;
  spellMod: number;
  spellDc: number;
  spellAttack: number;
  slots: { level: number; total: number; used: number }[];
  spells: Spell[];
  weapons: { name: string; dice: string; note: string }[];
  features: { title: string; text: string }[];
  traits: { title: string; text: string }[];
  feats: { title: string; text: string }[];
  training: string;
  wildShape: {
    usesTotal: number;
    usesUsed: number;
    form: string;
    formHpTemp: number;
    notes: string;
  };
  familiar: string;
  conditions: string[];
  defenses: string;
  items: Item[];
  coins: { mr: number; ma: number; me: number; mo: number; mp: number };
  chapters: Chapter[];
  lore: LoreEntry[];
  companions: { name: string; role: string; note: string }[];
  manualNotes: string;
  extraNotes: string;
}

export const SEED: DiaryState = {
  version: 1,
  name: "Hiril",
  title: "Guardiano della Volpe Argentata",
  species: "Elfo Alto",
  background: "Guida",
  className: "Druido",
  subclass: "Circolo della Luna",
  level: 4,
  xp: 5530,
  xpNext: 6500,
  size: "M",
  speed: "9 m",
  ac: 14,
  acNote: "scudo",
  hp: 30,
  hpMax: 30,
  hpTemp: 0,
  hitDice: "4d8",
  hitDiceSpent: "1d8 spesi",
  profBonus: 2,
  initiative: "",
  passivePerception: 16,
  heroicInspiration: true,
  languages: "Druidico; Halfling; Silvano (leggere e scrivere)",
  abilities: [
    { key: "FOR", name: "Forza", score: 4, mod: -3, saveProf: true, saveValue: 2 },
    { key: "DES", name: "Destrezza", score: 10, mod: 0, saveProf: true, saveValue: 2 },
    { key: "COS", name: "Costituzione", score: 14, mod: 4, saveProf: true, saveValue: 2 },
    { key: "INT", name: "Intelligenza", score: 16, mod: 3, saveProf: true, saveValue: 2 },
    { key: "SAG", name: "Saggezza", score: 22, mod: 6, saveProf: true, saveValue: 2 },
    { key: "CAR", name: "Carisma", score: 16, mod: 3, saveProf: true, saveValue: 2 },
  ],
  skills: [
    { name: "Atletica", ability: "FOR", prof: false, value: null, note: "" },
    { name: "Acrobazia", ability: "DES", prof: false, value: null, note: "" },
    { name: "Furtività", ability: "DES", prof: true, value: 1, note: "" },
    { name: "Rapidità di mano", ability: "DES", prof: false, value: null, note: "" },
    { name: "Arcano", ability: "INT", prof: true, value: 1, note: "bonus Ordine Primordiale: +mod. Saggezza" },
    { name: "Indagare", ability: "INT", prof: false, value: null, note: "" },
    { name: "Natura", ability: "INT", prof: true, value: 1, note: "bonus Ordine Primordiale: +mod. Saggezza" },
    { name: "Religione", ability: "INT", prof: false, value: null, note: "" },
    { name: "Storia", ability: "INT", prof: false, value: null, note: "" },
    { name: "Addestrare animali", ability: "SAG", prof: true, value: 1, note: "" },
    { name: "Intuizione", ability: "SAG", prof: false, value: null, note: "" },
    { name: "Medicina", ability: "SAG", prof: false, value: null, note: "" },
    { name: "Percezione", ability: "SAG", prof: true, value: 1, note: "" },
    { name: "Sopravvivenza", ability: "SAG", prof: true, value: 1, note: "" },
    { name: "Inganno", ability: "CAR", prof: false, value: null, note: "" },
    { name: "Intimidire", ability: "CAR", prof: false, value: null, note: "" },
    { name: "Intrattenere", ability: "CAR", prof: false, value: null, note: "" },
    { name: "Persuasione", ability: "CAR", prof: false, value: null, note: "" },
  ],
  spellAbility: "Saggezza",
  spellMod: 6,
  spellDc: 16,
  spellAttack: 8,
  slots: [
    { level: 1, total: 4, used: 0 },
    { level: 2, total: 3, used: 0 },
  ],
  spells: [
    // Trucchetti
    { name: "Dardo di Fuoco", level: 0, time: "Azione", range: "36 m", source: "Iniziato alla magia", note: "", prepared: true, always: false },
    { name: "Frusta di spine", level: 0, time: "Azione", range: "9 m", source: "Druido", note: "", prepared: true, always: false },
    { name: "Guida", level: 0, time: "Azione", range: "Contatto", source: "Druido", note: "", prepared: true, always: false },
    { name: "Luce Splendente", level: 0, time: "Azione", range: "18 m", source: "Circolo della Luna", note: "", prepared: true, always: false },
    { name: "Prestidigitazione", level: 0, time: "Azione", range: "3 m", source: "Elfo Alto", note: "Dopo un riposo lungo puoi sostituirla con un altro trucchetto da mago", prepared: true, always: false },
    { name: "Randello incantato", level: 0, time: "Azione bonus", range: "Incantatore", source: "Druido", note: "", prepared: true, always: false },
    { name: "Salvare i morenti", level: 0, time: "Azione", range: "4,5 m", source: "Druido", note: "", prepared: true, always: false },
    { name: "Rintocco dei morti", level: 0, time: "Azione", range: "18 m", source: "Iniziato alla magia", note: "", prepared: true, always: false },
    { name: "Resistenza", level: 0, time: "Azione", range: "Contatto", source: "Iniziato alla magia", note: "", prepared: true, always: false },
    { name: "Riparare", level: 0, time: "Azione", range: "Contatto", source: "Druido", note: "", prepared: true, always: false },
    // Sempre preparati
    { name: "Parlare con gli animali", level: 1, time: "Azione e Rituale", range: "Incantatore", source: "Druidico", note: "Sempre preparato · 10 minuti", prepared: true, always: true },
    { name: "Cura ferite", level: 1, time: "Azione", range: "Contatto", source: "Circolo della Luna", note: "Sempre preparato", prepared: true, always: true },
    { name: "Bagliore Lunare", level: 2, time: "Azione", range: "36 m", source: "Circolo della Luna", note: "Sempre preparato", prepared: true, always: true },
    { name: "Individuazione del Magico", level: 1, time: "Azione e Rituale", range: "Incantatore", source: "Elfo alto", note: "Sempre preparato · 1 lancio gratis per riposo lungo · 10 minuti", prepared: true, always: true },
    { name: "Parola guaritrice", level: 1, time: "Azione bonus", range: "18 m", source: "Iniziato alla Magia", note: "Sempre preparato · 1 lancio gratis per riposo lungo", prepared: true, always: true },
    { name: "Passo velato", level: 2, time: "Azione bonus", range: "Incantatore", source: "Teletrasporto Fatato", note: "1 lancio gratis, ricarica con riposo breve o lungo", prepared: true, always: true },
    // Preparati
    { name: "Bacche benefiche", level: 1, time: "Azione", range: "Incantatore", source: "Druido", note: "Durata 24 ore", prepared: true, always: false },
    { name: "Luminescenza", level: 1, time: "Azione", range: "18 m", source: "Druido", note: "Concentrazione", prepared: true, always: false },
    { name: "Nube di nebbia", level: 1, time: "Azione", range: "36 m", source: "Druido", note: "Durata 1 ora · Cubo di 4,5 m che parte da te", prepared: true, always: false },
    { name: "Onda Tonante", level: 1, time: "Azione", range: "Incantatore", source: "Druido", note: "Istantanea", prepared: true, always: false },
    { name: "Anatema", level: 1, time: "Azione", range: "9 m", source: "Druido", note: "Concentrazione", prepared: true, always: false },
    { name: "Crescita di spine", level: 2, time: "Azione", range: "45 m", source: "Druido", note: "Concentrazione", prepared: true, always: false },
    { name: "Passo senza tracce", level: 2, time: "Azione", range: "Incantatore", source: "Druido", note: "Concentrazione", prepared: true, always: false },
    { name: "Blocca persone", level: 2, time: "Azione", range: "18 m", source: "Druido", note: "Concentrazione · Tiro salvezza su Saggezza", prepared: true, always: false },
  ],
  weapons: [
    { name: "Bastone ferrato", dice: "1d6", note: "Contundente versatile (1d8) · Rovesciamento" },
    { name: "Falcetto", dice: "1d4", note: "Taglienti · Graffio" },
    { name: "Arco corto", dice: "1d6", note: "Perforanti · Vessazione" },
    { name: "Mazza d'arme Colpo di Calura", dice: "1d6", note: "Contundente · Prosciugamento" },
    { name: "Catena di Vetro", dice: "2d6", note: "Veleno o Forza · Resistenza ai danni da veleno, vantaggio contro la condizione avvelenato" },
  ],
  features: [
    { title: "Background — Guida", text: "Distribuisci +3 punti tra Destrezza, Costituzione e Saggezza." },
    { title: "Druido — Druidico", text: "Conosci il Druidico, la lingua segreta dei druidi. Parlare con gli animali è sempre preparato. Puoi conciare messaggi nascosti: chi conosce il druidico li individua automaticamente, gli altri devono superarli con CD 15 Indagare per notarli, ma restano indecifrabili senza magia." },
    { title: "Ordine Primordiale (Magia)", text: "Impari un trucchetto extra da druido e ottieni un bonus alle prove di Intelligenza (Arcano, Natura) pari al modificatore di Saggezza." },
    { title: "Trucchetti e incantesimi preparati", text: "Trucchetti 6: 2 da druido + 2 talento + 1 ordine + 1 elfo alto (Prestidigitazione o sostituito con un altro da mago). Incantesimi preparati 4 + 1 talento, cambiabili durante un riposo lungo. (Gli elenchi completi sono nella tab Incantesimi, come in scheda.)" },
    { title: "Compagno Selvatico", text: "Puoi spendere un uso di Forma Selvatica per lanciare Trova Famiglio senza componenti materiali; il famiglio è un folletto e svanisce dopo un riposo lungo." },
    { title: "Forma Selvatica", text: "Trasformazione in bestia come Azione Bonus; PF temporanei pari al livello da druido (o di più in base al Circolo)." },
    { title: "Forme del Circolo", text: "Creature con GS più alto (fino a GS 1)." },
    { title: "Classe Armatura Lunare", text: "In forma trasformata CA 13 + modificatore di Saggezza (ora 19 con Saggezza 22), a meno che la CA della bestia non sia superiore." },
    { title: "Robustezza Felina", text: "In Forma Selvatica PF temporanei pari a 3 volte il livello da druido (in scheda: 9 PF totali pari al livello 3)." },
  ],
  traits: [
    { title: "Retaggio Fatato", text: "Vantaggio ai tiri salvezza per evitare o terminare la condizione Affascinato." },
    { title: "Scurovisione", text: "Vedi nel buio fino a 18 metri." },
    { title: "Sensi Acuti", text: "Competenza in una tra Intuizione, Percezione o Sopravvivenza." },
    { title: "Trance", text: "Non dormi; riposo lungo in 4 ore di meditazione, rimanendo cosciente." },
    { title: "Marchio della Luna d'Argento", text: "Sulla guancia destra: una mezzaluna stilizzata circondata da una costellazione di piccole stelle, luminosa come diamanti purissimi. Il segno con cui Argento, il Dio Volpe, l'ha scelta come Guardiano della Volpe Argentata." },
  ],
  feats: [
    { title: "Iniziato alla Magia (Druido)", text: "Due trucchetti dalla lista del druido; un incantesimo di 1° livello dalla lista del druido lanciabile una volta senza slot, anche con gli slot posseduti; caratteristica Saggezza. In scheda anche: bonus prove Intelligenza (Arcano/Natura) modificatore Saggezza +1." },
    { title: "Teletrasporto Fatato", text: "Prerequisito: Elfo. Traslare attraverso la Selva Fatata; apprende Passo velato, lanciabile una volta senza slot; recupera con riposo breve o lungo." },
    { title: "Precisione Elfica", text: "Elfo o Mezzelfo: +1 a Saggezza (o Int/Car/Des); con vantaggio a un tiro per colpire basato su una di queste statistiche, può ritirare uno dei dadi (\"triplo vantaggio\")." },
    { title: "Incantatore da Guerra", text: "Vantaggio ai tiri salvezza su Costituzione per mantenere la concentrazione; reazione per lanciare un incantesimo contro un nemico che provoca attacco di opportunità." },
  ],
  training: "Armature leggere e scudi · Strumenti: Borsa da erborista",
  wildShape: {
    usesTotal: 2,
    usesUsed: 0,
    form: "",
    formHpTemp: 0,
    notes: "Forme fino a GS 1. In forma: CA 13 + mod. Saggezza (scheda: 17) se superiore a quella della bestia; PF temporanei 3 × livello da druido (scheda: 9).",
  },
  familiar: "Compagno Selvatico: spendendo un uso di Forma Selvatica lancia Trova Famiglio senza componenti materiali; il famiglio è un folletto e svanisce dopo un riposo lungo.",
  conditions: [],
  defenses: "Resistenza ai danni da veleno e vantaggio contro la condizione avvelenato (Catena di Vetro). Vantaggio ai TS contro Affascinato (Retaggio Fatato).",
  items: [
    { name: "Armatura di cuoio", qty: 1, note: "11 + Destrezza", attuned: false },
    { name: "Scudo", qty: 1, note: "", attuned: false },
    { name: "Falcetto", qty: 1, note: "", attuned: false },
    { name: "Focus druidico (bastone ferrato)", qty: 1, note: "", attuned: false },
    { name: "Dotazione da esploratore", qty: 1, note: "", attuned: false },
    { name: "Borsa da erborista", qty: 1, note: "", attuned: false },
    { name: "Arco corto", qty: 1, note: "", attuned: false },
    { name: "Frecce", qty: 20, note: "", attuned: false },
    { name: "Giaciglio", qty: 1, note: "", attuned: false },
    { name: "Faretra", qty: 1, note: "", attuned: false },
    { name: "Abiti da viaggiatore", qty: 1, note: "", attuned: false },
    { name: "Amuleto di Diaspro", qty: 1, note: "Oggetto Meraviglioso · la collana di Morgath", attuned: true },
    { name: "Catena di Vetro", qty: 1, note: "Manufatto Leggendario · 2d6 veleno o forza", attuned: true },
    { name: "Torque della Tigre Bianca", qty: 1, note: "Collana Ancestrale", attuned: true },
    { name: "Bacche benefiche", qty: 20, note: "", attuned: false },
    { name: "Razioni Acqua Depurata del pozzo di Zik", qty: 2, note: "", attuned: false },
    { name: "Foglie di Mentabianca di Duna", qty: 2, note: "", attuned: false },
    { name: "Radice del Sole-Ardente", qty: 2, note: "", attuned: false },
    { name: "Razione di Pane del Sole e Formaggio di capra", qty: 1, note: "", attuned: false },
    { name: "Topazio giallo lucente", qty: 1, note: "", attuned: false },
    { name: "Pietra della Fortuna", qty: 1, note: "", attuned: false },
    { name: "Mantello del Cammelliere", qty: 1, note: "", attuned: false },
    { name: "Amuleto della Nebbia", qty: 1, note: "", attuned: false },
    { name: "Sigillo del Sole Spezzato", qty: 1, note: "", attuned: false },
  ],
  coins: { mr: 65, ma: 883, me: 0, mo: 357, mp: 0 },
  chapters: [
    {
      title: "Prologo — Il Bosco Frondoso",
      text: "Il mio nome è Hiril, e prima che il destino mi chiamasse, il mio mondo era fatto solo di luce verde, cinguettii e l'odore rassicurante della terra bagnata. Sono cresciuta nel Bosco Frondoso, una foresta antica e lussureggiante che lambisce le mura di Veridiana, la grande città degli elfi. I miei genitori erano i custodi di un piccolo santuario dedicato a Silvanus, il dio della natura, ma tutti noi, nel Bosco Frondoso, veneravamo un'entità più antica e locale: Argento, il Dio Volpe. Argento non era un dio lontano; era lo spirito stesso della foresta. Il suo manto argenteo brillava tra i rami nelle notti di luna piena, e si diceva che il suo respiro portasse la vita.\n\nLa mia infanzia fu idilliaca. Passavo le giornate ad ascoltare il sussurro degli alberi, imparando a conoscere le erbe curative da mia madre e ad ascoltare il linguaggio degli animali da mio padre. A Veridiana, le persone venivano a chiederci benedizioni prima dei raccolti, e noi vivevamo in perfetta armonia con il cerchio della vita.",
    },
    {
      title: "La profezia di Morgath",
      text: "Ma l'armonia fu spezzata nell'anno della Cometa di Sangue. Il druido anziano del nostro cerchio, Morgath, un elfo saggio e antico, convocò tutti noi al grande cerchio di pietre. I suoi occhi, solitamente gentili, erano colmi di un'ombra profonda. \"Ho letto i segni nelle stelle e nell'acqua,\" disse Morgath con voce grave. \"Una profezia antica si sta avverando. Vanthraxx, il Drago del Vuoto, un'entità di pura oscurità e male, sta per risvegliarsi. E il suo primo obiettivo è Argento.\"\n\nIl terrore si diffuse tra la nostra gente. Morgath continuò: \"La profezia dice che Argento verrà divorato, e con lui, l'intera foresta morirà, e l'oscurità si estenderà su tutto l'universo. Solo un eletto, scelto dal Dio stesso, potrà intraprendere il pericoloso viaggio per trovare un modo di salvare Argento e fermare Vanthraxx. Il prescelto riceverà il Marchio della Luna d'Argento.\"",
    },
    {
      title: "Il sogno e il Marchio",
      text: "Quella notte, andai a dormire con il cuore pesante, temendo per la fine del mio mondo. Nel sonno, caddi in un abisso di oscurità. Il mio sogno era vivido, straziante. Vidi Argento, la volpe maestosa dal manto argenteo, rannicchiata ai piedi della Grande Quercia, l'albero sacro che vegliava sul nostro bosco. Dietro di lei, si stringevano piccoli cerbiatti, conigli e uccelli, terrorizzati. E sopra di loro, l'oscurità prese la forma di un drago immenso e senza forma, con occhi di vuoto che guardavano la volpe. Vanthraxx, il drago stava per sferrare il morso fatale.\n\n\"Aiutami, piccola custode...\" sussurrò Argento nella mia mente, la sua voce piena di disperazione e fiducia.\n\n\"NO!\" Urlai, balzando a sedere nel mio giaciglio, il respiro corto e il sudore freddo sulla pelle. La mia stanza era immersa nella luce lunare. Mia madre e mio padre erano lì, in piedi accanto al mio letto. Non c'era paura nei loro occhi, ma una miscela complessa di nostalgia, reverenza e un dolore profondo. \"Hiril...\" disse mia madre, con voce tremante, mentre mio padre mi tendeva uno specchio d'acqua. Mi guardai. Sulla mia guancia destra, era apparso un segno perfetto e luminoso: una mezzaluna stilizzata, circondata da una costellazione di piccole stelle. Il marchio brillava intensamente, come se fosse fatto di diamanti purissimi. Il Marchio della Luna d'Argento.",
    },
    {
      title: "La partenza",
      text: "Il mattino dopo, Morgath, l'anziano druido, mi convocò al santuario. Mi guardò con profondo rispetto e mi mise una mano sulla spalla. \"Il Dio Volpe ti ha scelta, Hiril. Tu sei l'Eletta. Tu sei il Guardiano della Volpe Argentata.\" Mi diede la sua collana, un antico amuleto di diaspro. \"Il tuo destino non è qui, custode. Il destino della foresta è nelle tue mani. Devi andare a Veridiana. Lì, nei grandi archivi e nelle biblioteche proibite, troverai i primi indizi. Indizi su come affrontare l'ombra e salvare Argento.\"\n\nLasciare la mia famiglia, la mia foresta, fu la cosa più difficile che abbia mai fatto. Ma mentre mi allontanavo, sentii il calore del Marchio sulla mia guancia e la voce di Argento nella mia mente: Abbi coraggio, Guardiano. Il mio viaggio era appena iniziato. E da esso dipendeva il destino di tutto il Bosco Frondoso, di Veridiana e, forse, dell'intero universo.",
    },
    {
      title: "Con la Compagnia dei Sette",
      text: "Dai riassunti della campagna: a Veridiana Hiril ha avuto accesso al piano commerciale/borghese e ha tenuto per sé il Condotto dei Sospiri; negli Archivi Proibiti ha incontrato il Guardiano Errante. Nella foresta corrotta ha ucciso una viverna psichica col randello incantato. Nel Deserto di Solis è rimasta indietro nella fuga dall'élite goblin. Nel Tempio Dimenticato è scesa con Zarak e il libro; a Zahar ha rubato l'effige reale nel mausoleo insieme a Loki.\n\n(Bozza dai materiali della campagna: da riscrivere dal punto di vista di Hiril e approvare in chat prima di considerarla definitiva.)",
    },
  ],
  lore: [
    { title: "Argento, il Dio Volpe", tag: "Divinità", text: "Spirito stesso del Bosco Frondoso, più antico e locale del culto di Silvanus. Manto argenteo che brilla tra i rami nelle notti di luna piena; il suo respiro porta la vita. Secondo la profezia di Morgath, Vanthraxx vuole divorarlo: con lui morirebbe l'intera foresta." },
    { title: "Vanthraxx, il Drago del Vuoto", tag: "Antagonista", text: "Entità di pura oscurità e male, in risveglio dall'anno della Cometa di Sangue. Primo obiettivo: Argento. Antagonista ricorrente della Compagnia dei Sette, collegato tra gli altri a Valerius, al Giullare/Vorath, a Thistle e al Gran Visir Malik." },
    { title: "Marchio della Luna d'Argento", tag: "Segno", text: "Mezzaluna stilizzata circondata da una costellazione di piccole stelle, apparsa sulla guancia destra di Hiril la notte del sogno. Il segno dell'Eletta, il Guardiano della Volpe Argentata." },
    { title: "Bosco Frondoso", tag: "Luogo", text: "Foresta antica e lussureggiante che lambisce le mura di Veridiana. Casa di Hiril: santuario di Silvanus custodito dai suoi genitori, grande cerchio di pietre, la Grande Quercia." },
    { title: "Veridiana", tag: "Luogo", text: "La grande città degli elfi. Nei suoi grandi archivi e biblioteche proibite Hiril doveva trovare i primi indizi per salvare Argento. Con la Compagnia: piano commerciale/borghese, Condotto dei Sospiri, Archivi Proibiti e Guardiano Errante." },
    { title: "Morgath", tag: "Persona", text: "Druido anziano del cerchio del Bosco Frondoso. Ha letto la profezia nelle stelle e nell'acqua e ha donato a Hiril la sua collana, l'amuleto di diaspro." },
    { title: "Compagnia dei Sette", tag: "Gruppo", text: "Irath, Loki, Thordak, Enel, Otto, Fiona, Zarak e Hiril, con il draconide bianco Boreas che li segue dopo Zahar." },
  ],
  companions: [
    { name: "Irath", role: "Draconide paladino", note: "Irath il distratto, Occhiosole di Lendys. Ha il suo diario separato." },
    { name: "Loki", role: "Compagno", note: "Con Hiril nel furto dell'effige reale nel mausoleo a Zahar." },
    { name: "Thordak", role: "Compagno", note: "" },
    { name: "Enel", role: "Compagno", note: "" },
    { name: "Otto", role: "Compagno", note: "" },
    { name: "Fiona", role: "Compagna", note: "" },
    { name: "Zarak", role: "Compagno", note: "Con Hiril nel Tempio Dimenticato, con il libro. Legato ai Recisori Ammazza Draghi." },
    { name: "Boreas", role: "Draconide bianco", note: "Segue la Compagnia dopo Zahar." },
  ],
  manualNotes: "",
  extraNotes: "",
};

// Progressione druido (meccaniche SRD, parafrasi): livello → slot per livello
// di incantesimo, trucchetti, incantesimi preparati (tabella 2024).
export const DRUID_PROGRESSION: {
  level: number;
  prof: number;
  cantrips: number;
  prepared: number;
  slots: number[];
  features: string;
}[] = [
  { level: 1, prof: 2, cantrips: 2, prepared: 4, slots: [2], features: "Druidico, Ordine Primordiale, Incantesimi" },
  { level: 2, prof: 2, cantrips: 2, prepared: 5, slots: [3], features: "Compagno Selvatico, Forma Selvatica" },
  { level: 3, prof: 2, cantrips: 2, prepared: 6, slots: [4, 2], features: "Sottoclasse: Circolo della Luna" },
  { level: 4, prof: 2, cantrips: 3, prepared: 7, slots: [4, 3], features: "Incremento di caratteristica" },
  { level: 5, prof: 3, cantrips: 3, prepared: 9, slots: [4, 3, 2], features: "Recupero Naturale" },
  { level: 6, prof: 3, cantrips: 3, prepared: 10, slots: [4, 3, 3], features: "Privilegio del Circolo" },
  { level: 7, prof: 3, cantrips: 3, prepared: 11, slots: [4, 3, 3, 1], features: "Colpo Elementale / Potenza Primordiale" },
  { level: 8, prof: 3, cantrips: 3, prepared: 12, slots: [4, 3, 3, 2], features: "Incremento di caratteristica" },
  { level: 9, prof: 4, cantrips: 3, prepared: 14, slots: [4, 3, 3, 3, 1], features: "—" },
  { level: 10, prof: 4, cantrips: 4, prepared: 15, slots: [4, 3, 3, 3, 2], features: "Privilegio del Circolo" },
  { level: 11, prof: 4, cantrips: 4, prepared: 16, slots: [4, 3, 3, 3, 2, 1], features: "—" },
  { level: 12, prof: 4, cantrips: 4, prepared: 16, slots: [4, 3, 3, 3, 2, 1], features: "Incremento di caratteristica" },
  { level: 13, prof: 5, cantrips: 4, prepared: 17, slots: [4, 3, 3, 3, 2, 1, 1], features: "—" },
  { level: 14, prof: 5, cantrips: 4, prepared: 17, slots: [4, 3, 3, 3, 2, 1, 1], features: "Privilegio del Circolo" },
  { level: 15, prof: 5, cantrips: 4, prepared: 18, slots: [4, 3, 3, 3, 2, 1, 1, 1], features: "Colpo Elementale migliorato" },
  { level: 16, prof: 5, cantrips: 4, prepared: 18, slots: [4, 3, 3, 3, 2, 1, 1, 1], features: "Incremento di caratteristica" },
  { level: 17, prof: 6, cantrips: 4, prepared: 19, slots: [4, 3, 3, 3, 2, 1, 1, 1, 1], features: "—" },
  { level: 18, prof: 6, cantrips: 4, prepared: 20, slots: [4, 3, 3, 3, 3, 1, 1, 1, 1], features: "Incantesimi Bestiali" },
  { level: 19, prof: 6, cantrips: 4, prepared: 21, slots: [4, 3, 3, 3, 3, 2, 1, 1, 1], features: "Dono Epico" },
  { level: 20, prof: 6, cantrips: 4, prepared: 22, slots: [4, 3, 3, 3, 3, 2, 2, 1, 1], features: "Archidruido" },
];

export const XP_THRESHOLDS = [
  0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000,
  120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000,
];

export const CONDITIONS = [
  "Accecato", "Affascinato", "Afferrato", "Assordato", "Avvelenato",
  "Incapacitato", "Invisibile", "Paralizzato", "Pietrificato", "Prono",
  "Spaventato", "Stordito", "Trattenuto", "Inconscio", "Sfinimento",
];
