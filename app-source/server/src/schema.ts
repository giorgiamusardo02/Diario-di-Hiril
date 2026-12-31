import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Single-row store: the whole diary state (sheet, diary, lore, inventory)
// as one JSON document the client edits and saves.
export const diarioStato = sqliteTable("diario_stato", {
  id: integer("id").primaryKey(),
  json: text("json").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
