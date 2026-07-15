import { Router } from "express";
import { eq, sql } from "drizzle-orm";
import { db, accessRequestsTable } from "@workspace/db";
import { sendApprovalEmail } from "../lib/mailer";

const router = Router();

// POST /access-requests — submit for investor access (name, email, phone)
router.post("/access-requests", async (req, res): Promise<void> => {
  const { email, name, phone } = req.body as { email?: string; name?: string; phone?: string };

  if (!email || typeof email !== "string" || !email.includes("@")) {
    res.status(400).json({ error: "A valid email address is required." });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedName = name?.trim() || null;
  const normalizedPhone = phone?.trim() || null;

  // Check for duplicate
  const existing = await db
    .select()
    .from(accessRequestsTable)
    .where(eq(accessRequestsTable.email, normalizedEmail))
    .limit(1);

  if (existing.length > 0) {
    // Update name/phone if provided and not yet set
    if (normalizedName || normalizedPhone) {
      const [updated] = await db
        .update(accessRequestsTable)
        .set({
          ...(normalizedName && !existing[0].name ? { name: normalizedName } : {}),
          ...(normalizedPhone && !existing[0].phone ? { phone: normalizedPhone } : {}),
        })
        .where(eq(accessRequestsTable.id, existing[0].id))
        .returning();
      res.status(200).json(updated);
      return;
    }
    res.status(200).json(existing[0]);
    return;
  }

  const [created] = await db
    .insert(accessRequestsTable)
    .values({ email: normalizedEmail, name: normalizedName, phone: normalizedPhone, status: "pending" })
    .returning();

  req.log.info({ email: normalizedEmail }, "Access request submitted");
  res.status(201).json(created);
});

// POST /access-requests/login — sign in with email (approved users only)
router.post("/access-requests/login", async (req, res): Promise<void> => {
  const { email } = req.body as { email?: string };

  if (!email || typeof email !== "string" || !email.includes("@")) {
    res.status(400).json({ error: "A valid email address is required." });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();

  const [user] = await db
    .select()
    .from(accessRequestsTable)
    .where(eq(accessRequestsTable.email, normalizedEmail))
    .limit(1);

  if (!user) {
    res.status(404).json({ error: "No account found for this email address." });
    return;
  }

  if (user.status === "pending") {
    res.status(403).json({ error: "Your access request is still pending review.", status: "pending" });
    return;
  }

  if (user.status === "declined") {
    res.status(403).json({ error: "Your access request was not approved.", status: "declined" });
    return;
  }

  req.log.info({ email: normalizedEmail }, "User signed in");
  res.json(user);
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

  // Send approval email — fire and forget so the admin action still succeeds
  sendApprovalEmail(updated.email, updated.name ?? undefined).catch((err) => {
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

// PATCH /access-requests/:id/profile — update user profile
router.patch("/access-requests/:id/profile", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id." });
    return;
  }

  const { name, email, phone } = req.body as { name?: string; email?: string; phone?: string };

  const updates: Record<string, string> = {};
  if (typeof name === "string" && name.trim()) updates.name = name.trim();
  if (typeof phone === "string") updates.phone = phone.trim();
  if (typeof email === "string" && email.includes("@")) updates.email = email.trim().toLowerCase();

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: "No valid fields to update." });
    return;
  }

  const existing = await db
    .select()
    .from(accessRequestsTable)
    .where(eq(accessRequestsTable.id, id))
    .limit(1);

  if (existing.length === 0) {
    res.status(404).json({ error: "User not found." });
    return;
  }

  // If changing email, make sure it's not already taken
  if (updates.email && updates.email !== existing[0].email) {
    const conflict = await db
      .select()
      .from(accessRequestsTable)
      .where(eq(accessRequestsTable.email, updates.email))
      .limit(1);
    if (conflict.length > 0) {
      res.status(409).json({ error: "That email is already registered." });
      return;
    }
  }

  const [updated] = await db
    .update(accessRequestsTable)
    .set(updates)
    .where(eq(accessRequestsTable.id, id))
    .returning();

  req.log.info({ id }, "Profile updated");
  res.json(updated);
});

export default router;
