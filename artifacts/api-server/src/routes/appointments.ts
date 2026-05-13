import { Router, type IRouter } from "express";
import { eq, and, SQL, gte, lt } from "drizzle-orm";
import { db, appointmentsTable, patientsTable, doctorsTable, usersTable } from "@workspace/db";
import { authenticate } from "../middlewares/authenticate";

const router: IRouter = Router();

async function enrichAppointment(appt: typeof appointmentsTable.$inferSelect) {
  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, appt.patientId));
  const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, appt.doctorId));
  let docUser = null;
  if (doctor) {
    const [u] = await db.select().from(usersTable).where(eq(usersTable.id, doctor.userId));
    if (u) { const { passwordHash: _, refreshToken: __, ...s } = u; docUser = s; }
  }
  return { ...appt, patient, doctor: doctor ? { ...doctor, consultationFee: doctor.consultationFee ? Number(doctor.consultationFee) : null, user: docUser } : null };
}

router.get("/appointments", authenticate, async (req, res): Promise<void> => {
  const { branchId, doctorId, patientId, date, status, page = "1", limit = "50" } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (branchId) conditions.push(eq(appointmentsTable.branchId, branchId));
  if (doctorId) conditions.push(eq(appointmentsTable.doctorId, doctorId));
  if (patientId) conditions.push(eq(appointmentsTable.patientId, patientId));
  if (status) conditions.push(eq(appointmentsTable.status, status as any));
  if (date) {
    const d = new Date(date);
    const next = new Date(d); next.setDate(d.getDate() + 1);
    conditions.push(gte(appointmentsTable.appointmentDate, d));
    conditions.push(lt(appointmentsTable.appointmentDate, next));
  }

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const offset = (pageNum - 1) * limitNum;

  const rows = await db.select().from(appointmentsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(appointmentsTable.appointmentDate)
    .limit(limitNum).offset(offset);

  const data = await Promise.all(rows.map(enrichAppointment));
  res.json({ data, total: data.length, page: pageNum, limit: limitNum });
});

router.post("/appointments", authenticate, async (req, res): Promise<void> => {
  const { patientId, doctorId, branchId, appointmentDate, notes } = req.body;
  if (!patientId || !doctorId || !branchId || !appointmentDate) {
    res.status(400).json({ error: "Required fields missing" }); return;
  }

  // Auto-assign queue number for the day
  const d = new Date(appointmentDate);
  const next = new Date(d); next.setDate(d.getDate() + 1);
  const existing = await db.select().from(appointmentsTable)
    .where(and(eq(appointmentsTable.doctorId, doctorId), gte(appointmentsTable.appointmentDate, d), lt(appointmentsTable.appointmentDate, next)));
  const queueNumber = existing.length + 1;

  const [appt] = await db.insert(appointmentsTable)
    .values({ patientId, doctorId, branchId, appointmentDate: new Date(appointmentDate), notes, queueNumber })
    .returning();
  res.status(201).json(await enrichAppointment(appt));
});

router.get("/appointments/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [appt] = await db.select().from(appointmentsTable).where(eq(appointmentsTable.id, id));
  if (!appt) { res.status(404).json({ error: "Appointment not found" }); return; }
  res.json(await enrichAppointment(appt));
});

router.patch("/appointments/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { appointmentDate, status, notes } = req.body;
  const [appt] = await db.update(appointmentsTable)
    .set({ ...(appointmentDate && { appointmentDate: new Date(appointmentDate) }), ...(status && { status }), ...(notes !== undefined && { notes }) })
    .where(eq(appointmentsTable.id, id)).returning();
  if (!appt) { res.status(404).json({ error: "Appointment not found" }); return; }
  res.json(await enrichAppointment(appt));
});

router.delete("/appointments/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  await db.update(appointmentsTable).set({ status: "cancelled" }).where(eq(appointmentsTable.id, id));
  res.sendStatus(204);
});

export default router;
