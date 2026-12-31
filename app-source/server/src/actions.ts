import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

// Le immagini incorporate nel diario (foto party, mappe, famiglio, bestiario)
// sono data URL base64 prodotte dall'app. Qualsiasi valore diverso in quei
// campi viene azzerato prima del salvataggio e alla lettura, così un valore
// con virgolette o handler non può mai uscire dall'attributo src nel client.
// Il resto dello stato resta intatto: si scarta solo il campo immagine.
const SAFE_IMAGE_DATA_URL =
  /^data:image\/(?:png|jpe?g|gif|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const IMAGE_FIELDS = new Set(["photoDataUrl", "mapDataUrl", "image"]);

function sanitizeImages(value: unknown, field: string, inPhotos: boolean): unknown {
  if (typeof value === "string") {
    if ((IMAGE_FIELDS.has(field) || inPhotos) && value !== "") {
      return SAFE_IMAGE_DATA_URL.test(value) ? value : "";
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeImages(item, "", false));
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      if (key === "__proto__") continue;
      out[key] = sanitizeImages(item, key, key === "photos" ? false : inPhotos || field === "photos");
    }
    return out;
  }
  return value;
}

function sanitizeStateJson(json: string): string {
  return JSON.stringify(sanitizeImages(JSON.parse(json), "", false));
}

export const Actions = {
  getState: defineAction({
    description:
      "Restituisce lo stato salvato del diario di Hiril (scheda, diario, lore, inventario) oppure null se non è ancora stato salvato nulla.",
    request: z.object({}),
    response: z.object({
      json: z.string().nullable(),
      updatedAt: z.string().nullable(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.diarioStato)
        .where(eq(schema.diarioStato.id, 1))
        .limit(1);
      const row = rows[0];
      let json: string | null = null;
      if (row) {
        try {
          json = sanitizeStateJson(row.json);
        } catch {
          json = null;
        }
      }
      return {
        json,
        updatedAt: row ? row.updatedAt.toISOString() : null,
      };
    },
  }),

  saveState: defineAction({
    description:
      "Salva l'intero stato del diario di Hiril, sostituendo quello precedente.",
    request: z.object({ json: z.string().min(2).max(2_000_000) }),
    response: z.object({ ok: z.boolean(), updatedAt: z.string() }),
    async handler(ctx, args) {
      // Validate it is real JSON and drop malformed embedded images.
      const json = sanitizeStateJson(args.json);
      const db = ctx.db<typeof schema>();
      const now = new Date();
      await db
        .insert(schema.diarioStato)
        .values({ id: 1, json, updatedAt: now })
        .onConflictDoUpdate({
          target: schema.diarioStato.id,
          set: { json, updatedAt: now },
        });
      ctx.invalidateQueries();
      return { ok: true, updatedAt: now.toISOString() };
    },
  }),

  resetState: defineAction({
    description:
      "Cancella lo stato salvato del diario di Hiril, così alla prossima apertura torna la scheda originale fornita da Andrea.",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.diarioStato).where(eq(schema.diarioStato.id, 1));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
