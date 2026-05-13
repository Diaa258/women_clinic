import { Router, type IRouter } from "express";
import { eq, or, ilike, and, SQL, count } from "drizzle-orm";
import { db, patientsTable, encountersTable, pregnancyRecordsTable, prescriptionsTable, invoicesTable } from "@workspace/db";
import { authenticate } from "../middlewares/authenticate";

const router: IRouter = Router();

router.get("/patients", authenticate, async (req, res): Promise<void> => {
  const { branchId, doctorId, search, page = "1", limit = "20" } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (branchId) conditions.push(eq(patientsTable.branchId, branchId));
  if (doctorId) conditions.push(eq(patientsTable.assignedDoctorId, doctorId));

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const offset = (pageNum - 1) * limitNum;

  let rows = await db.select().from(patientsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(patientsTable.createdAt)
    .limit(limitNum).offset(offset);

  if (search) {
    rows = rows.filter(p =>
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      p.phone.includes(search) ||
      (p.nationalId?.includes(search))
    );
  }

  res.json({ data: rows, total: rows.length, page: pageNum, limit: limitNum });
});

router.post("/patients", authenticate, async (req, res): Promise<void> => {
  const { firstName, lastName, phone, branchId, ...rest } = req.body;
  if (!firstName || !lastName || !phone || !branchId) {
    res.status(400).json({ error: "Required fields missing" }); return;
  }
  const [patient] = await db.insert(patientsTable).values({ firstName, lastName, phone, branchId, ...rest }).returning();
  res.status(201).json(patient);
});

router.get("/patients/:id/summary", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, id));
  if (!patient) { res.status(404).json({ error: "Patient not found" }); return; }

  const encounters = await db.select().from(encountersTable).where(eq(encountersTable.patientId, id));
  const [activePregnancy] = await db.select().from(pregnancyRecordsTable)
    .where(and(eq(pregnancyRecordsTable.patientId, id), eq(pregnancyRecordsTable.isActive, true)));
  const prescriptions = await db.select().from(prescriptionsTable).where(eq(prescriptionsTable.patientId, id));
  const invoices = await db.select().from(invoicesTable).where(and(eq(invoicesTable.patientId, id), eq(invoicesTable.status, "unpaid")));

  const lastEncounter = encounters.sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime())[0];

  res.json({
    patient,
    totalVisits: encounters.length,
    lastVisit: lastEncounter?.visitDate ?? null,
    activePregnancy: activePregnancy ?? null,
    activePrescriptions: prescriptions.length,
    pendingInvoices: invoices.length,
  });
});

router.get("/patients/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, id));
  if (!patient) { res.status(404).json({ error: "Patient not found" }); return; }
  res.json(patient);
});

router.patch("/patients/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [patient] = await db.update(patientsTable).set(req.body).where(eq(patientsTable.id, id)).returning();
  if (!patient) { res.status(404).json({ error: "Patient not found" }); return; }
  res.json(patient);
});

export default router;
