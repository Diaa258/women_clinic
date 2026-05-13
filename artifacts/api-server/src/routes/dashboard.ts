import { Router, type IRouter } from "express";
import { eq, and, gte, lt, SQL, count } from "drizzle-orm";
import { db, usersTable, branchesTable, doctorsTable, patientsTable, appointmentsTable, invoicesTable, pregnancyRecordsTable } from "@workspace/db";
import { authenticate } from "../middlewares/authenticate";

const router: IRouter = Router();

router.get("/dashboard/stats", authenticate, async (req, res): Promise<void> => {
  const { branchId } = req.query as Record<string, string>;

  const conditions: SQL[] = [];
  if (branchId) conditions.push(eq(patientsTable.branchId, branchId));

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);

  const [totalPatients] = await db.select({ c: count() }).from(patientsTable).where(conditions.length ? and(...conditions) : undefined);
  const [totalDoctors] = await db.select({ c: count() }).from(doctorsTable).where(branchId ? eq(doctorsTable.branchId, branchId) : undefined);
  const [totalBranches] = await db.select({ c: count() }).from(branchesTable);
  const apptConditions: SQL[] = [gte(appointmentsTable.appointmentDate, today), lt(appointmentsTable.appointmentDate, tomorrow)];
  if (branchId) apptConditions.push(eq(appointmentsTable.branchId, branchId));
  const [todayAppts] = await db.select({ c: count() }).from(appointmentsTable).where(and(...apptConditions));
  const invoiceConditions: SQL[] = [];
  if (branchId) invoiceConditions.push(eq(invoicesTable.branchId, branchId));
  const invoices = await db.select().from(invoicesTable).where(invoiceConditions.length ? and(...invoiceConditions) : undefined);
  const totalRevenue = invoices.reduce((s, i) => s + Number(i.paidAmount), 0);
  const pendingBills = invoices.filter(i => i.status !== "paid").reduce((s, i) => s + (Number(i.totalAmount) - Number(i.paidAmount)), 0);
  const pregnancyConditions: SQL[] = [eq(pregnancyRecordsTable.isActive, true)];
  if (branchId) pregnancyConditions.push(eq(pregnancyRecordsTable.branchId, branchId));
  const [activePregnancies] = await db.select({ c: count() }).from(pregnancyRecordsTable).where(and(...pregnancyConditions));

  res.json({
    totalPatients: totalPatients?.c ?? 0,
    totalDoctors: totalDoctors?.c ?? 0,
    totalBranches: totalBranches?.c ?? 0,
    totalAppointmentsToday: todayAppts?.c ?? 0,
    totalRevenue,
    pendingBills,
    activePregnancies: activePregnancies?.c ?? 0,
  });
});

router.get("/dashboard/today", authenticate, async (req, res): Promise<void> => {
  const { branchId, doctorId } = req.query as Record<string, string>;

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);

  const conditions: SQL[] = [gte(appointmentsTable.appointmentDate, today), lt(appointmentsTable.appointmentDate, tomorrow)];
  if (branchId) conditions.push(eq(appointmentsTable.branchId, branchId));
  if (doctorId) conditions.push(eq(appointmentsTable.doctorId, doctorId));

  const appts = await db.select().from(appointmentsTable).where(and(...conditions)).orderBy(appointmentsTable.queueNumber);

  const queueEntries = await Promise.all(appts.map(async (appt) => {
    const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, appt.patientId));
    const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, appt.doctorId));
    let docUser = null;
    if (doctor) {
      const [u] = await db.select().from(usersTable).where(eq(usersTable.id, doctor.userId));
      if (u) { const { passwordHash: _, refreshToken: __, ...s } = u; docUser = s; }
    }
    return { appointmentId: appt.id, patientId: appt.patientId, doctorId: appt.doctorId, queueNumber: appt.queueNumber, status: appt.status, appointmentDate: appt.appointmentDate, patient, doctor: doctor ? { ...doctor, consultationFee: doctor.consultationFee ? Number(doctor.consultationFee) : null, user: docUser } : null };
  }));

  const statusCount = (s: string) => appts.filter(a => a.status === s).length;
  res.json({
    date: today.toISOString().split("T")[0],
    totalAppointments: appts.length,
    arrivedCount: statusCount("arrived"),
    waitingCount: statusCount("waiting"),
    inProgressCount: statusCount("in_progress"),
    completedCount: statusCount("completed"),
    cancelledCount: statusCount("cancelled"),
    queueEntries,
  });
});

router.get("/dashboard/revenue", authenticate, async (req, res): Promise<void> => {
  const { branchId } = req.query as Record<string, string>;
  const days = 30;
  const result = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
    const next = new Date(d); next.setDate(d.getDate() + 1);
    const conditions: SQL[] = [gte(invoicesTable.createdAt, d), lt(invoicesTable.createdAt, next)];
    if (branchId) conditions.push(eq(invoicesTable.branchId, branchId));
    const invoices = await db.select().from(invoicesTable).where(and(...conditions));
    result.push({
      date: d.toISOString().split("T")[0],
      revenue: invoices.reduce((s, i) => s + Number(i.paidAmount), 0),
      count: invoices.length,
    });
  }
  res.json(result);
});

router.get("/dashboard/doctor-performance", authenticate, async (req, res): Promise<void> => {
  const { branchId } = req.query as Record<string, string>;
  const doctorConditions: SQL[] = [];
  if (branchId) doctorConditions.push(eq(doctorsTable.branchId, branchId));

  const doctors = await db.select().from(doctorsTable).where(doctorConditions.length ? and(...doctorConditions) : undefined);

  const result = await Promise.all(doctors.map(async (doc) => {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, doc.userId));
    const appts = await db.select().from(appointmentsTable).where(eq(appointmentsTable.doctorId, doc.id));
    const completed = appts.filter(a => a.status === "completed").length;
    const invoices = await db.select().from(invoicesTable).where(eq(invoicesTable.doctorId, doc.id));
    const revenue = invoices.reduce((s, i) => s + Number(i.paidAmount), 0);
    const patientIds = new Set(appts.map(a => a.patientId));
    return {
      doctorId: doc.id,
      doctorName: user ? `Dr. ${user.firstName} ${user.lastName}` : "Unknown",
      specialization: doc.specialization,
      totalAppointments: appts.length,
      completedAppointments: completed,
      totalRevenue: revenue,
      totalPatients: patientIds.size,
    };
  }));

  res.json(result);
});

export default router;
