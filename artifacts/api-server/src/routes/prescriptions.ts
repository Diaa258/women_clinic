import { Router, type IRouter } from "express";
import { eq, and, SQL } from "drizzle-orm";
import { db, prescriptionsTable, patientsTable, doctorsTable, usersTable } from "@workspace/db";
import { authenticate } from "../middlewares/authenticate";

const router: IRouter = Router();

async function enrichPrescription(rx: typeof prescriptionsTable.$inferSelect) {
  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, rx.patientId));
  const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, rx.doctorId));
  let docUser = null;
  if (doctor) {
    const [u] = await db.select().from(usersTable).where(eq(usersTable.id, doctor.userId));
    if (u) { const { passwordHash: _, refreshToken: __, ...s } = u; docUser = s; }
  }
  return { ...rx, patient, doctor: doctor ? { ...doctor, consultationFee: doctor.consultationFee ? Number(doctor.consultationFee) : null, user: docUser } : null };
}

router.get("/prescriptions", authenticate, async (req, res): Promise<void> => {
  const { patientId, encounterId, doctorId, page = "1", limit = "20" } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (patientId) conditions.push(eq(prescriptionsTable.patientId, patientId));
  if (encounterId) conditions.push(eq(prescriptionsTable.encounterId, encounterId));
  if (doctorId) conditions.push(eq(prescriptionsTable.doctorId, doctorId));

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const offset = (pageNum - 1) * limitNum;

  const rows = await db.select().from(prescriptionsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(prescriptionsTable.createdAt)
    .limit(limitNum).offset(offset);

  const data = await Promise.all(rows.map(enrichPrescription));
  res.json({ data, total: data.length, page: pageNum, limit: limitNum });
});

router.post("/prescriptions", authenticate, async (req, res): Promise<void> => {
  const { patientId, doctorId, branchId, medications, ...rest } = req.body;
  if (!patientId || !doctorId || !branchId || !medications) {
    res.status(400).json({ error: "Required fields missing" }); return;
  }
  const [rx] = await db.insert(prescriptionsTable)
    .values({ patientId, doctorId, branchId, medications, ...rest }).returning();
  res.status(201).json(await enrichPrescription(rx));
});

router.get("/prescriptions/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [rx] = await db.select().from(prescriptionsTable).where(eq(prescriptionsTable.id, id));
  if (!rx) { res.status(404).json({ error: "Prescription not found" }); return; }
  res.json(await enrichPrescription(rx));
});

router.patch("/prescriptions/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [rx] = await db.update(prescriptionsTable).set(req.body).where(eq(prescriptionsTable.id, id)).returning();
  if (!rx) { res.status(404).json({ error: "Prescription not found" }); return; }
  res.json(await enrichPrescription(rx));
});

export default router;
