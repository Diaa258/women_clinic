import { Router, type IRouter } from "express";
import { eq, and, SQL } from "drizzle-orm";
import { db, invoicesTable, patientsTable } from "@workspace/db";
import { authenticate } from "../middlewares/authenticate";

const router: IRouter = Router();

function calcTotal(items: Array<{ amount: number; quantity?: number }>): number {
  return items.reduce((sum, item) => sum + item.amount * (item.quantity ?? 1), 0);
}

async function enrichInvoice(inv: typeof invoicesTable.$inferSelect) {
  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, inv.patientId));
  return {
    ...inv,
    totalAmount: Number(inv.totalAmount),
    paidAmount: Number(inv.paidAmount),
    patient,
  };
}

router.get("/invoices", authenticate, async (req, res): Promise<void> => {
  const { branchId, patientId, status, page = "1", limit = "20" } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (branchId) conditions.push(eq(invoicesTable.branchId, branchId));
  if (patientId) conditions.push(eq(invoicesTable.patientId, patientId));
  if (status) conditions.push(eq(invoicesTable.status, status as any));

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const offset = (pageNum - 1) * limitNum;

  const rows = await db.select().from(invoicesTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(invoicesTable.createdAt)
    .limit(limitNum).offset(offset);

  const data = await Promise.all(rows.map(enrichInvoice));
  res.json({ data, total: data.length, page: pageNum, limit: limitNum });
});

router.post("/invoices", authenticate, async (req, res): Promise<void> => {
  const { patientId, branchId, items, ...rest } = req.body;
  if (!patientId || !branchId || !items) { res.status(400).json({ error: "Required fields missing" }); return; }
  const totalAmount = calcTotal(items).toString();
  const [inv] = await db.insert(invoicesTable)
    .values({ patientId, branchId, items, totalAmount, ...rest }).returning();
  res.status(201).json(await enrichInvoice(inv));
});

router.get("/invoices/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [inv] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, id));
  if (!inv) { res.status(404).json({ error: "Invoice not found" }); return; }
  res.json(await enrichInvoice(inv));
});

router.patch("/invoices/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { paidAmount, status, notes } = req.body;

  const [existing] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, id));
  if (!existing) { res.status(404).json({ error: "Invoice not found" }); return; }

  const total = Number(existing.totalAmount);
  const paid = paidAmount !== undefined ? Number(paidAmount) : Number(existing.paidAmount);
  const newStatus = status ?? (paid >= total ? "paid" : paid > 0 ? "partial" : "unpaid");

  const [inv] = await db.update(invoicesTable)
    .set({ ...(paidAmount !== undefined && { paidAmount: paid.toString() }), status: newStatus, ...(notes !== undefined && { notes }) })
    .where(eq(invoicesTable.id, id)).returning();
  res.json(await enrichInvoice(inv));
});

export default router;
