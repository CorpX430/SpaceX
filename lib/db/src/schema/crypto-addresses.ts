import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";

export const cryptoAddressesTable = pgTable("crypto_addresses", {
  id: serial("id").primaryKey(),
  symbol: text("symbol").notNull(),   // BTC | ETH | DOGE
  network: text("network").notNull(), // Bitcoin | Ethereum | Dogecoin
  address: text("address").notNull(),
  label: text("label").notNull(),     // e.g. "Bitcoin (BTC)"
  isActive: boolean("is_active").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type CryptoAddress = typeof cryptoAddressesTable.$inferSelect;
