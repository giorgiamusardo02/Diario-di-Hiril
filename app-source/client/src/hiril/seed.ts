// Seed del Diario di Hiril: contenuti di Hiril dalla sua scheda
// (copiata così com'è, solo modificatore da incantatore +6 → CD 16, attacco +8).
import { SEED } from "../data";

const item = (
  id: string,
  name: string,
  detail = "",
  extra = "",
  description = "",
) => ({ id, name, detail, extra, equipped: false, description });

export function installHirilGlobals(assets: Record<string, string>) {
  const w = window as unknown as Record<string, unknown>;
  w.HIRIL_ASSETS = assets;
  w.HIRIL_MAPS = {
    veridiana: assets.veridiana,
    zahar: assets.zahar,
    sonno: assets.sonno,
    glacis: assets.glacis,
  };
  w.STORIA_HIRIL = SEED.chapters.map((c) => ({
    kind: "storia",
    title: c.title,
    dateText: "",
    extra: "Diario di Hiril, Guardiano della Volpe Argentata",
    body: c.text,
  }));
  w.HIRIL_SEED = {
    character: {
      name: "Hiril",
      species: "Elfo Alto",
      className: "Druido",
      subclass: "Circolo della Luna",
      background: "Guida",
      deity: "Argento, il Dio Volpe (e Silvanus, dio della natura)",
      alignment: "",
      appearance:
        "Elfa alta dai lunghi capelli chiari intrecciati, con fiori tra le trecce. Sulla guancia destra brilla il Marchio della Luna d'Argento: una mezzaluna stilizzata circondata da una costellazione di piccole stelle. Porta arco, faretra e il bastone ferrato da focus druidico.",
      level: 4,
      experiencePoints: 5530,
      proficiencyBonus: 2,
      abilities: { str: 4, dex: 10, con: 14, int: 16, wis: 22, cha: 16 },
      // Modificatori come in scheda: Costituzione 14 con +4 (non corretto).
      abilityExtraBonus: { con: 2 },
      armorClass: 14,
      armorNote: "cuoio + scudo (come in scheda)",
      speed: "9 m",
      size: "Media",
      initiative: 0,
      passivePerception: 16,
      passivePerceptionOverride: 16,
      inspiration: true,
      hitDice: "4d8",
      languages: "Druidico; Halfling; Silvano (leggere e scrivere)",
      spellAbility: "Saggezza",
      spellSaveDc: 16,
      spellAttackBonus: 8,
      preparedSpells: [
        "Bacche benefiche", "Luminescenza", "Nube di nebbia", "Onda Tonante",
        "Anatema", "Crescita di spine", "Passo senza tracce", "Blocca persone",
      ],
      customSpells: [],
      saveProficiencies: ["str", "dex", "con", "int", "wis", "cha"],
      // Valori tiri salvezza come in scheda: tutti +2.
      saveOverrides: { str: 2, dex: 2, con: 2, int: 2, wis: 2, cha: 2 },
      saveExtraBonus: {},
      skillProficiencies: [
        "Furtività", "Arcano", "Natura", "Addestrare animali",
        "Percezione", "Sopravvivenza",
      ],
      skillProficiencyExceptions: [
        "Atletica", "Acrobazia", "Rapidità di mano", "Indagare", "Religione",
        "Storia", "Intuizione", "Medicina", "Inganno", "Intimidire",
        "Intrattenere", "Persuasione",
      ],
      // Valori abilità competenti come in scheda: +1.
      skillOverrides: {
        "Furtività": 1, "Arcano": 1, "Natura": 1,
        "Addestrare animali": 1, "Percezione": 1, "Sopravvivenza": 1,
      },
      skillRollModes: {},
      conditions: [],
      deathSaves: { successes: 0, failures: 0 },
      coins: { copper: 65, silver: 883, electrum: 0, gold: 357, platinum: 0 },
      breathUses: 2,
      channelActive: "",
      smiteFreeUsed: false,
      steedFreeUsed: false,
      levelNews: null,
      podcasts: [],
      title: {
        full: "Hiril, Guardiano della Volpe Argentata",
        prefix: "Guardiano",
        prefixEffect:
          "Scelta da Argento, il Dio Volpe: il Marchio della Luna d'Argento sulla guancia destra.",
        suffix: "della Volpe Argentata",
        suffixEffect:
          "Il suo destino è salvare Argento e il Bosco Frondoso da Vanthraxx, il Drago del Vuoto.",
        description: "",
        history: [],
      },
      // Randello incantato: Andrea lo usa per colpire in mischia (Saggezza
      // invece di Forza). Interruttore, round e tipo di danno salvati qui;
      // colpire/danni calcolati in Scheda → Azioni.
      shillelagh: { active: true, rounds: 10, dmgType: "contundenti" },
      weapons: [
        item("w1", "Bastone ferrato", "+8 (Saggezza +6 + competenza +2, Randello incantato)",
          "Danno 1d8 + 6 contundente con Randello incantato (1d6 + Forza senza) · versatile · Rovesciamento · focus druidico"),
        item("w2", "Falcetto", "+2 (competenza, come in scheda senza bonus scritto)", "Danno 1d4 taglienti · Graffio"),
        item("w3", "Arco corto", "+2 (competenza, come in scheda senza bonus scritto)", "Danno 1d6 perforanti · Vessazione · 20 frecce"),
        item("w4", "Mazza d'arme Colpo di Calura", "+2 (competenza, come in scheda senza bonus scritto)",
          "Danno 1d6 contundente · Prosciugamento"),
        item("w5", "Catena di Vetro", "+2 (competenza, come in scheda senza bonus scritto)",
          "Danno 2d6 veleno o forza · Resistenza ai danni da veleno, vantaggio contro la condizione avvelenato · Manufatto Leggendario in sintonia"),
      ],
      equipment: SEED.items.map((it, i) =>
        item(
          `e${i + 1}`,
          it.name,
          it.qty > 1 ? `×${it.qty}` : "",
          [it.note, it.attuned ? "In sintonia" : ""].filter(Boolean).join(" · "),
        ),
      ),
      inventory: [],
      magicItems: [],
      features: SEED.features.map((f, i) =>
        item(`f${i + 1}`, f.title, "", "", f.text),
      ),
      traits: SEED.traits.map((t, i) =>
        item(`t${i + 1}`, t.title, "", "", t.text),
      ),
      feats: SEED.feats.map((f, i) =>
        item(`ft${i + 1}`, f.title, "", "", f.text),
      ),
      resistances: [
        item("r1", "Resistenza ai danni da veleno", "Catena di Vetro"),
        item("r2", "Vantaggio contro la condizione avvelenato", "Catena di Vetro"),
        item("r3", "Vantaggio ai TS contro Affascinato", "Retaggio Fatato"),
      ],
      trainingProficiencies: [
        "Armature leggere", "Scudi", "Armi semplici", "Borsa da erborista",
      ],
    },
    entries: [
      ...SEED.lore.map((l, i) => ({
        id: 100 + i,
        kind: "lore",
        title: l.title,
        extra: l.tag,
        dateText: "",
        body: l.text,
        createdAt: "2026-12-30T17:00:00.000Z",
        updatedAt: "2026-12-30T17:00:00.000Z",
        mapDataUrl: "",
        photoDataUrl: "",
      })),
      ...SEED.companions.map((c, i) => ({
        id: 200 + i,
        kind: "party",
        title: c.name,
        extra: c.role,
        dateText: "",
        body: c.note,
        createdAt: "2026-12-30T17:00:00.000Z",
        updatedAt: "2026-12-30T17:00:00.000Z",
        mapDataUrl: "",
        photoDataUrl: "",
      })),
    ],
    state: {
      theme: "pergamena",
      hpCurrent: 30,
      hpMax: 30,
      hpTemp: 0,
      slots1: 4,
      slots2: 3,
      slots3: 0,
      slots4: 0,
      slots5: 0,
      layOnHands: 20,
      channelDivinity: 2,
      sketchJson: "[]",
    },
  };
}
