import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, cryptoAddressesTable } from "@workspace/db";

const router = Router();

// Seed default addresses if the table is empty
async function ensureSeeded(): Promise<void> {
  const existing = await db.select().from(cryptoAddressesTable).limit(1);
  if (existing.length > 0) return;

  await db.insert(cryptoAddressesTable).values([
    {
      symbol: "BTC",
      network: "Bitcoin (BTC) · Mainnet",
      address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
      label: "Bitcoin",
      isActive: true,
    },
    {
      symbol: "ETH",
      network: "Ethereum (ERC-20) · Mainnet",
      address: "0x742d35Cc6634C0532925a3b8Bc454e4438f44e44",
      label: "Ethereum",
      isActive: true,
    },
    {
      symbol: "DOGE",
      network: "Dogecoin · Mainnet",
      address: "DELkwJUh49EW3mDDWFkJPRX4T6fMSDqkmH",
      label: "Dogecoin",
      isActive: true,
    },
  ]);
}

// GET /crypto-addresses
router.get("/crypto-addresses", async (req, res): Promise<void> => {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(cryptoAddressesTable)
    .orderBy(cryptoAddressesTable.id);
  res.json(rows);
});

// PATCH /crypto-addresses/:id
router.patch("/crypto-addresses/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id." });
    return;
  }

  const { address, isActive } = req.body as {
    address?: string;
    isActive?: boolean;
  };

  const existing = await db
    .select()
    .from(cryptoAddressesTable)
    .where(eq(cryptoAddressesTable.id, id))
    .limit(1);

  if (!existing.length) {
    res.status(404).json({ error: "Address not found." });
    return;
  }

  const updates: Partial<{ address: string; isActive: boolean }> = {};
  if (typeof address === "string" && address.trim()) {
    updates.address = address.trim();
  }
  if (typeof isActive === "boolean") {
    updates.isActive = isActive;
  }

  const [updated] = await db
    .update(cryptoAddressesTable)
    .set(updates)
    .where(eq(cryptoAddressesTable.id, id))
    .returning();

  req.log.info({ id, updates }, "Crypto address updated");
  res.json(updated);
});

export default router;
