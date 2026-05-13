import { Router, type IRouter } from "express";
import { eq, and, gte, lt, SQL } from "drizzle-orm";
import { db, appointmentsTable, patientsTable, doctorsTable, usersTable } from "@workspace/db";
import { authenticate } from "../middlewares/authenticate";

const router: IRouter = Router();

router.get("/queue", authenticate, async (req, res): Promise<void> => {
  const { branchId, doctorId, date } = req.query as Record<string, string>;
  if (!branchId) { res.status(400).json({ error: "branchId required" }); return; }

  const d = date ? new Date(date) : new Date();
  d.setHours(0, 0, 0, 0);
  const next = new Date(d); next.setDate(d.getDate() + 1);

  const conditions: SQL[] = [
    eq(appointmentsTable.branchId, branchId),
    gte(appointmentsTable.appointmentDate, d),
    lt(appointmentsTable.appointmentDate, next),
  ];
  if (doctorId) conditions.push(eq(appointmentsTable.doctorId, doctorId));

  const rows = await db.select().from(appointmentsTable)
    .where(and(...conditions))
    .orderBy(appointmentsTable.queueNumber);

  const entries = await Promise.all(rows.map(async (appt) => {
    const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, appt.patientId));
    const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, appt.doctorId));
    let docUser = null;
    if (doctor) {
      const [u] = await db.select().from(usersTable).where(eq(usersTable.id, doctor.userId));
      if (u) { const { passwordHash: _, refreshToken: __, ...s } = u; docUser = s; }
    }
    return {
      appointmentId: appt.id,
      patientId: appt.patientId,
      doctorId: appt.doctorId,
      queueNumber: appt.queueNumber,
      status: appt.status,
      appointmentDate: appt.appointmentDate,
      patient,
      doctor: doctor ? { ...doctor, consultationFee: doctor.consultationFee ? Number(doctor.consultationFee) : null, user: docUser } : null,
    };
  }));

  res.json(entries);
});

router.patch("/queue/:appointmentId/status", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.appointmentId) ? req.params.appointmentId[0] : req.params.appointmentId;
  const { status } = req.body;
  if (!status) { res.status(400).json({ error: "Status required" }); return; }

  const [appt] = await db.update(appointmentsTable).set({ status }).where(eq(appointmentsTable.id, id)).returning();
  if (!appt) { res.status(404).json({ error: "Appointment not found" }); return; }

  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, appt.patientId));
  const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, appt.doctorId));
  let docUser = null;
  if (doctor) {
    const [u] = await db.select().from(usersTable).where(eq(usersTable.id, doctor.userId));
    if (u) { const { passwordHash: _, refreshToken: __, ...s } = u; docUser = s; }
  }

  res.json({
    appointmentId: appt.id, patientId: appt.patientId, doctorId: appt.doctorId,
    queueNumber: appt.queueNumber, status: appt.status, appointmentDate: appt.appointmentDate,
    patient, doctor: doctor ? { ...doctor, consultationFee: doctor.consultationFee ? Number(doctor.consultationFee) : null, user: docUser } : null,
  });
});

export default router;
