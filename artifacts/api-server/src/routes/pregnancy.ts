import { Router, type IRouter } from "express";
import { eq, and, SQL } from "drizzle-orm";
import { db, pregnancyRecordsTable, patientsTable } from "@workspace/db";
import { authenticate } from "../middlewares/authenticate";

const router: IRouter = Router();

function calcWeek(lmpDate: string): number {
  const lmp = new Date(lmpDate);
  const now = new Date();
  const diffMs = now.getTime() - lmp.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.min(Math.floor(diffDays / 7), 42);
}

function calcEdd(lmpDate: string): string {
  const lmp = new Date(lmpDate);
  lmp.setDate(lmp.getDate() + 280);
  return lmp.toISOString().split("T")[0];
}

router.get("/pregnancy", authenticate, async (req, res): Promise<void> => {
  const { patientId, branchId, active } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (patientId) conditions.push(eq(pregnancyRecordsTable.patientId, patientId));
  if (branchId) conditions.push(eq(pregnancyRecordsTable.branchId, branchId));
  if (active !== undefined) conditions.push(eq(pregnancyRecordsTable.isActive, active === "true"));

  const rows = await db.select().from(pregnancyRecordsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(pregnancyRecordsTable.createdAt);

  const data = await Promise.all(rows.map(async (r) => {
    const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, r.patientId));
    const currentWeek = calcWeek(r.lmpDate);
    return { ...r, currentWeek, patient };
  }));
  res.json(data);
});

router.post("/pregnancy", authenticate, async (req, res): Promise<void> => {
  const { patientId, branchId, lmpDate, ...rest } = req.body;
  if (!patientId || !branchId || !lmpDate) { res.status(400).json({ error: "Required fields missing" }); return; }
  const eddDate = calcEdd(lmpDate);
  const currentWeek = calcWeek(lmpDate);
  const [rec] = await db.insert(pregnancyRecordsTable)
    .values({ patientId, branchId, lmpDate, eddDate, currentWeek, ...rest }).returning();
  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, patientId));
  res.status(201).json({ ...rec, currentWeek, patient });
});

router.get("/pregnancy/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [rec] = await db.select().from(pregnancyRecordsTable).where(eq(pregnancyRecordsTable.id, id));
  if (!rec) { res.status(404).json({ error: "Record not found" }); return; }
  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, rec.patientId));
  res.json({ ...rec, currentWeek: calcWeek(rec.lmpDate), patient });
});

router.patch("/pregnancy/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [rec] = await db.update(pregnancyRecordsTable).set(req.body).where(eq(pregnancyRecordsTable.id, id)).returning();
  if (!rec) { res.status(404).json({ error: "Record not found" }); return; }
  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, rec.patientId));
  res.json({ ...rec, currentWeek: calcWeek(rec.lmpDate), patient });
});

export default router;
