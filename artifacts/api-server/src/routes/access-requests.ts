import { Router } from "express";
import { eq, sql } from "drizzle-orm";
import { db, accessRequestsTable } from "@workspace/db";
import { sendApprovalEmail } from "../lib/mailer";

const router = Router();

// POST /access-requests — submit email for investor access
router.post("/access-requests", async (req, res): Promise<void> => {
  const { email } = req.body as { email?: string };

  if (!email || typeof email !== "string" || !email.includes("@")) {
    res.status(400).json({ error: "A valid email address is required." });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Check for duplicate
  const existing = await db
    .select()
    .from(accessRequestsTable)
    .where(eq(accessRequestsTable.email, normalizedEmail))
    .limit(1);

  if (existing.length > 0) {
    // Return the existing record so the UI can show the pending state
    res.status(200).json(existing[0]);
    return;
  }

  const [created] = await db
    .insert(accessRequestsTable)
    .values({ email: normalizedEmail, status: "pending" })
    .returning();

  req.log.info({ email: normalizedEmail }, "Access request submitted");
  res.status(201).json(created);
});

// GET /access-requests — list all (admin)
router.get("/access-requests", async (req, res): Promise<void> => {
  const { status } = req.query as { status?: string };

  const rows = await db
    .select()
    .from(accessRequestsTable)
    .orderBy(accessRequestsTable.createdAt);

  const filtered = status ? rows.filter((r) => r.status === status) : rows;
  res.json(filtered);
});

// PATCH /access-requests/:id/approve — approve and send email
router.patch("/access-requests/:id/approve", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id." });
    return;
  }

  const existing = await db
    .select()
    .from(accessRequestsTable)
    .where(eq(accessRequestsTable.id, id))
    .limit(1);

  if (existing.length === 0) {
    res.status(404).json({ error: "Access request not found." });
    return;
  }

  const [updated] = await db
    .update(accessRequestsTable)
    .set({ status: "approved" })
    .where(eq(accessRequestsTable.id, id))
    .returning();

  // Send approval email — fire and forget on failure so the admin action still succeeds
  sendApprovalEmail(updated.email).catch((err) => {
    req.log.error({ err, email: updated.email }, "Email send failed after approval");
  });

  req.log.info({ id, email: updated.email }, "Access request approved");
  res.json(updated);
});

// PATCH /access-requests/:id/decline — decline
router.patch("/access-requests/:id/decline", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id." });
    return;
  }

  const existing = await db
    .select()
    .from(accessRequestsTable)
    .where(eq(accessRequestsTable.id, id))
    .limit(1);

  if (existing.length === 0) {
    res.status(404).json({ error: "Access request not found." });
    return;
  }

  const [updated] = await db
    .update(accessRequestsTable)
    .set({ status: "declined" })
    .where(eq(accessRequestsTable.id, id))
    .returning();

  req.log.info({ id, email: updated.email }, "Access request declined");
  res.json(updated);
});

// PATCH /access-requests/:id/credit — manually credit SPCX tokens to user
router.patch("/access-requests/:id/credit", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id." });
    return;
  }

  const { amount } = req.body as { amount?: unknown };
  const parsedAmount = typeof amount === "number" ? amount : parseInt(String(amount ?? ""), 10);

  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    res.status(400).json({ error: "Amount must be a positive integer." });
    return;
  }

  const existing = await db
    .select()
    .from(accessRequestsTable)
    .where(eq(accessRequestsTable.id, id))
    .limit(1);

  if (existing.length === 0) {
    res.status(404).json({ error: "Access request not found." });
    return;
  }

  const [updated] = await db
    .update(accessRequestsTable)
    .set({ tokenBalance: sql`${accessRequestsTable.tokenBalance} + ${parsedAmount}` })
    .where(eq(accessRequestsTable.id, id))
    .returning();

  req.log.info({ id, email: updated.email, amount: parsedAmount }, "Tokens credited");
  res.json(updated);
});

export default router;
