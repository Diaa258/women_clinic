import { Router, type IRouter } from "express";
import { eq, and, SQL } from "drizzle-orm";
import { db, encountersTable, patientsTable, doctorsTable, usersTable } from "@workspace/db";
import { authenticate } from "../middlewares/authenticate";

const router: IRouter = Router();

async function enrichEncounter(enc: typeof encountersTable.$inferSelect) {
  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, enc.patientId));
  const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, enc.doctorId));
  let docUser = null;
  if (doctor) {
    const [u] = await db.select().from(usersTable).where(eq(usersTable.id, doctor.userId));
    if (u) { const { passwordHash: _, refreshToken: __, ...s } = u; docUser = s; }
  }
  return {
    ...enc,
    vitalsWeight: enc.vitalsWeight ? Number(enc.vitalsWeight) : null,
    vitalsHeight: enc.vitalsHeight ? Number(enc.vitalsHeight) : null,
    vitalsTemp: enc.vitalsTemp ? Number(enc.vitalsTemp) : null,
    patient,
    doctor: doctor ? { ...doctor, consultationFee: doctor.consultationFee ? Number(doctor.consultationFee) : null, user: docUser } : null,
  };
}

router.get("/encounters", authenticate, async (req, res): Promise<void> => {
  const { patientId, doctorId, branchId, page = "1", limit = "20" } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (patientId) conditions.push(eq(encountersTable.patientId, patientId));
  if (doctorId) conditions.push(eq(encountersTable.doctorId, doctorId));
  if (branchId) conditions.push(eq(encountersTable.branchId, branchId));

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const offset = (pageNum - 1) * limitNum;

  const rows = await db.select().from(encountersTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(encountersTable.visitDate)
    .limit(limitNum).offset(offset);

  const data = await Promise.all(rows.map(enrichEncounter));
  res.json({ data, total: data.length, page: pageNum, limit: limitNum });
});

router.post("/encounters", authenticate, async (req, res): Promise<void> => {
  const { patientId, doctorId, branchId, visitDate, ...rest } = req.body;
  if (!patientId || !doctorId || !branchId || !visitDate) {
    res.status(400).json({ error: "Required fields missing" }); return;
  }
  const [enc] = await db.insert(encountersTable)
    .values({ patientId, doctorId, branchId, visitDate: new Date(visitDate), ...rest }).returning();
  res.status(201).json(await enrichEncounter(enc));
});

router.get("/encounters/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [enc] = await db.select().from(encountersTable).where(eq(encountersTable.id, id));
  if (!enc) { res.status(404).json({ error: "Encounter not found" }); return; }
  res.json(await enrichEncounter(enc));
});

router.patch("/encounters/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [enc] = await db.update(encountersTable).set(req.body).where(eq(encountersTable.id, id)).returning();
  if (!enc) { res.status(404).json({ error: "Encounter not found" }); return; }
  res.json(await enrichEncounter(enc));
});

export default router;
