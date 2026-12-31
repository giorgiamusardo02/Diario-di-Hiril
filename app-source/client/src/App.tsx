import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { installHirilGlobals } from "./irath/seed";
import hirilImg from "./assets/hiril.jpg";
import bgImg from "./assets/bosco-frondoso.webp";
import mappaVeridiana from "./assets/mappa-veridiana.jpg";
import mappaZahar from "./assets/mappa-zahar.jpg";
import mappaSonno from "./assets/mappa-sonno-del-drago.jpg";
import mappaGlacis from "./assets/mappa-glacis-oros-vulk.jpg";
import "./irath/styles.css";

// Diario di Hiril: interfaccia e funzioni del diario interattivo,
// dati di Hiril. Il salvataggio va sul server dello Space:
// l'app scrive in localStorage come l'originale e qui intercettiamo la
// scrittura per salvarla con l'azione saveState.
const KEY = "diario-hiril-v1";

let saveTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleServerSave(json: string) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    void api.saveState({ json }).catch(() => {
      /* il dato resta in localStorage; il prossimo salvataggio riprova */
    });
  }, 800);
}

// Migrazione dal primo Diario di Hiril (schema version:1) al formato Irath,
// per non perdere eventuali modifiche già salvate.
function migrateOldState(old: Record<string, unknown>): string | null {
  if (old.version !== 1 || typeof old.name !== "string") return null;
  // Il seed nuovo viene installato prima; qui conserviamo i valori chiave
  // già modificati da Andrea sovrascrivendoli nel localStorage dell'app
  // tramite un oggetto parziale che normalizeState fonde col seed.
  const coins = (old.coins ?? {}) as Record<string, number>;
  const slots = Array.isArray(old.slots) ? old.slots : [];
  const slotUsed = (lv: number) => {
    const s = slots.find(
      (x) => x && typeof x === "object" && (x as { level?: number }).level === lv,
    ) as { total?: number; used?: number } | undefined;
    return s ? Math.max(0, (s.total ?? 0) - (s.used ?? 0)) : undefined;
  };
  const chapters = Array.isArray(old.chapters) ? old.chapters : [];
  const lore = Array.isArray(old.lore) ? old.lore : [];
  const companions = Array.isArray(old.companions) ? old.companions : [];
  const items = Array.isArray(old.items) ? old.items : [];
  const spells = Array.isArray(old.spells) ? old.spells : [];
  const entry = (id: number, kind: string, title: string, extra: string, body: string) => ({
    id, kind, title, extra, dateText: "", body,
    createdAt: "2026-12-30T17:00:00.000Z", updatedAt: "2026-12-30T17:00:00.000Z",
    mapDataUrl: "", photoDataUrl: "",
  });
  const migrated = {
    character: {
      name: old.name,
      title: {
        full: `Hiril, ${typeof old.title === "string" ? old.title : "Guardiano della Volpe Argentata"}`,
      },
      level: old.level,
      experiencePoints: old.xp,
      armorClass: old.ac,
      passivePerception: old.passivePerception,
      passivePerceptionOverride: old.passivePerception,
      inspiration: old.heroicInspiration,
      preparedSpells: spells
        .filter((x) => x && typeof x === "object" &&
          (x as { prepared?: boolean; always?: boolean; level?: number }).prepared &&
          !(x as { always?: boolean }).always &&
          ((x as { level?: number }).level ?? 0) > 0)
        .map((x) => (x as { name?: string }).name)
        .filter(Boolean),
      equipment: items.map((it, i) => {
        const o = (it ?? {}) as { name?: string; qty?: number; note?: string; attuned?: boolean };
        return {
          id: `e${i + 1}`, name: o.name ?? "", detail: (o.qty ?? 1) > 1 ? `×${o.qty}` : "",
          extra: [o.note, o.attuned ? "In sintonia" : ""].filter(Boolean).join(" · "),
          equipped: false, description: "",
        };
      }),
      coins: {
        copper: coins.mr ?? 65,
        silver: coins.ma ?? 883,
        electrum: coins.me ?? 0,
        gold: coins.mo ?? 357,
        platinum: coins.mp ?? 0,
      },
      conditions: Array.isArray(old.conditions) ? old.conditions : [],
    },
    entries: [
      ...chapters.map((c, i) => {
        const o = (c ?? {}) as { title?: string; text?: string };
        return entry(300 + i, "storia", o.title ?? `Capitolo ${i + 1}`,
          "Diario di Hiril, Guardiano della Volpe Argentata", o.text ?? "");
      }),
      ...lore.map((l, i) => {
        const o = (l ?? {}) as { title?: string; tag?: string; text?: string };
        return entry(400 + i, "lore", o.title ?? "", o.tag ?? "", o.text ?? "");
      }),
      ...companions.map((c, i) => {
        const o = (c ?? {}) as { name?: string; role?: string; note?: string };
        return entry(500 + i, "party", o.name ?? "", o.role ?? "", o.note ?? "");
      }),
      ...(typeof old.extraNotes === "string" && old.extraNotes
        ? [entry(600, "note", "Note (dal diario precedente)", "", old.extraNotes)]
        : []),
      ...(typeof old.manualNotes === "string" && old.manualNotes
        ? [entry(601, "note", "Appunti manuale (dal diario precedente)", "", old.manualNotes)]
        : []),
    ],
    state: {
      hpCurrent: old.hp,
      hpMax: old.hpMax,
      hpTemp: old.hpTemp,
      slots1: slotUsed(1),
      slots2: slotUsed(2),
    },
  };
  return JSON.stringify(migrated);
}

export function App() {
  const [ready, setReady] = useState(false);
  const startedRef = useRef(false);
  const server = useQuery({
    queryKey: ["diario-hiril"],
    queryFn: () => api.getState({}),
  });

  useEffect(() => {
    if (!server.data || startedRef.current) return;
    startedRef.current = true;
    void (async () => {
      installHirilGlobals({
        avatar: hirilImg,
        ritratto: hirilImg,
        bg: bgImg,
        icon: hirilImg,
        veridiana: mappaVeridiana,
        zahar: mappaZahar,
        sonno: mappaSonno,
        glacis: mappaGlacis,
      });
      const w = window as unknown as Record<string, unknown>;
      // Manuale: indice di ricerca e SRD caricati dai file locali.
      const indice = await import("./irath/indice-manuale.json");
      w.__INDICE_MANUALE__ = indice.default;
      w.__loadSrdSearch = async () => {
        // @ts-ignore imposta window.SRD_SEARCH_INDEX
        await import("./irath/srd-search.js");
      };
      w.__loadSrdPages = async () => {
        // @ts-ignore imposta window.SRD_PAGES
        await import("./irath/srd-pages.js");
      };
      // @ts-ignore imposta window.HIRIL_PARTY_PHOTOS
      await import("./irath/party-photos.js");
      // Bestiario: bestie e illustrazioni dell'Appendice B del Manuale 2024.
      // @ts-ignore imposta window.BESTIARIO
      await import("./irath/bestiario-data.js");
      const { BESTIARIO_IMGS } = await import("./irath/bestiario-imgs");
      w.BESTIARIO_IMGS = BESTIARIO_IMGS;

      // Stato salvato sul server -> localStorage dell'app (o migrazione).
      if (server.data.json) {
        try {
          const parsed = JSON.parse(server.data.json) as Record<string, unknown>;
          const migrated = migrateOldState(parsed);
          localStorage.setItem(KEY, migrated ?? server.data.json);
        } catch {
          localStorage.removeItem(KEY);
        }
      }
      // Intercetta le scritture dell'app per salvare sul server.
      const originalSetItem = localStorage.setItem.bind(localStorage);
      localStorage.setItem = (k: string, v: string) => {
        originalSetItem(k, v);
        if (k === KEY) scheduleServerSave(v);
      };
      // Configurazione Manuale vuota: lettura da collegare alla propria copia.
      // @ts-ignore imposta window.HIRIL_MANUALE
      await import("./hiril/manuale-config.js");
      await import("./irath/app.js");
      // Menù: gestore diretto e robusto per le voci di navigazione.
      window.addEventListener(
        "click",
        (event) => {
          const t = event.target as HTMLElement | null;
          const el = t?.closest?.('[data-act="go"]') as HTMLElement | null;
          if (!el) return;
          const go = (window as unknown as Record<string, unknown>).__hirilGo;
          if (typeof go === "function") {
            event.stopPropagation();
            (go as (page: string) => void)(el.dataset.arg || "irath");
          }
        },
        true,
      );
      setReady(true);
    })();
  }, [server.data]);

  return (
    <>
      <div id="backdrop" aria-hidden="true">
        <img id="backdrop-img" alt="" />
        <div className="vignette" />
      </div>
      {!ready && (
        <p style={{ padding: 24, textAlign: "center" }}>Apro il diario di Hiril…</p>
      )}
      <div id="app" className="ddb-scope" />
    </>
  );
}
