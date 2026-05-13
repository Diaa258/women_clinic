import bcrypt from "bcryptjs";
import { db, branchesTable, usersTable, doctorsTable, patientsTable, appointmentsTable, encountersTable, prescriptionsTable, pregnancyRecordsTable, invoicesTable } from "@workspace/db";

async function seed() {
  const branch1Id = "df99e3c6-0676-4a0f-bf1e-ec9131fdc137";
  const branch2Id = "2ef05286-1d1a-4853-a489-8c0c8effe037";

  const adminHash = await bcrypt.hash("Admin@1234", 12);
  const doctorHash = await bcrypt.hash("Doctor@1234", 12);
  const recHash = await bcrypt.hash("Reception@1234", 12);

  // Users
  const adminId = crypto.randomUUID();
  const doctorUser1Id = crypto.randomUUID();
  const doctorUser2Id = crypto.randomUUID();
  const receptionId = crypto.randomUUID();
  const doctor1Id = crypto.randomUUID();
  const doctor2Id = crypto.randomUUID();

  await db.insert(usersTable).values([
    { id: adminId, email: "admin@mednexus.clinic", passwordHash: adminHash, firstName: "Layla", lastName: "Al-Rashidi", role: "super_admin", isActive: true },
    { id: doctorUser1Id, email: "dr.sara@mednexus.clinic", passwordHash: doctorHash, firstName: "Sara", lastName: "Al-Qahtani", role: "doctor", branchId: branch1Id, isActive: true },
    { id: doctorUser2Id, email: "dr.noura@mednexus.clinic", passwordHash: doctorHash, firstName: "Noura", lastName: "Al-Zahrani", role: "doctor", branchId: branch1Id, isActive: true },
    { id: receptionId, email: "reception@mednexus.clinic", passwordHash: recHash, firstName: "Fatima", lastName: "Al-Harbi", role: "reception", branchId: branch1Id, isActive: true },
  ]).onConflictDoNothing();

  // Doctor profiles
  await db.insert(doctorsTable).values([
    { id: doctor1Id, userId: doctorUser1Id, branchId: branch1Id, specialization: "Obstetrics & Gynecology", licenseNumber: "SA-OB-2891", consultationFee: "350", workingDays: "Sun,Mon,Tue,Wed,Thu", startTime: "08:00", endTime: "16:00" },
    { id: doctor2Id, userId: doctorUser2Id, branchId: branch1Id, specialization: "Gynecologic Oncology", licenseNumber: "SA-GO-1247", consultationFee: "450", workingDays: "Sun,Mon,Tue,Thu", startTime: "09:00", endTime: "17:00" },
  ]).onConflictDoNothing();

  // Patients
  const p1Id = crypto.randomUUID();
  const p2Id = crypto.randomUUID();
  const p3Id = crypto.randomUUID();

  await db.insert(patientsTable).values([
    { id: p1Id, firstName: "Mariam", lastName: "Al-Otaibi", phone: "+966501234567", email: "mariam@email.com", dateOfBirth: "1992-03-15", nationalId: "1098765432", bloodGroup: "A+", maritalStatus: "married", branchId: branch1Id, assignedDoctorId: doctor1Id, allergies: "Penicillin", chronicDiseases: "Gestational Diabetes" },
    { id: p2Id, firstName: "Hessa", lastName: "Al-Dosari", phone: "+966509876543", email: "hessa@email.com", dateOfBirth: "1988-07-22", nationalId: "1056789012", bloodGroup: "O+", maritalStatus: "married", branchId: branch1Id, assignedDoctorId: doctor1Id },
    { id: p3Id, firstName: "Reem", lastName: "Al-Shehri", phone: "+966512345678", email: "reem@email.com", dateOfBirth: "1995-11-08", nationalId: "1123456789", bloodGroup: "B+", maritalStatus: "single", branchId: branch1Id, assignedDoctorId: doctor2Id },
  ]).onConflictDoNothing();

  // Appointments (today)
  const today = new Date();
  today.setHours(9, 0, 0, 0);
  const appt1 = new Date(today); appt1.setHours(9, 0, 0, 0);
  const appt2 = new Date(today); appt2.setHours(10, 0, 0, 0);
  const appt3 = new Date(today); appt3.setHours(11, 0, 0, 0);

  const a1Id = crypto.randomUUID();
  const a2Id = crypto.randomUUID();
  const a3Id = crypto.randomUUID();

  await db.insert(appointmentsTable).values([
    { id: a1Id, patientId: p1Id, doctorId: doctor1Id, branchId: branch1Id, appointmentDate: appt1, status: "completed", queueNumber: 1, notes: "Routine prenatal checkup" },
    { id: a2Id, patientId: p2Id, doctorId: doctor1Id, branchId: branch1Id, appointmentDate: appt2, status: "in_progress", queueNumber: 2, notes: "Follow-up visit" },
    { id: a3Id, patientId: p3Id, doctorId: doctor2Id, branchId: branch1Id, appointmentDate: appt3, status: "waiting", queueNumber: 1, notes: "First consultation" },
  ]).onConflictDoNothing();

  // Encounter
  const e1Id = crypto.randomUUID();
  await db.insert(encountersTable).values([
    { id: e1Id, patientId: p1Id, doctorId: doctor1Id, branchId: branch1Id, appointmentId: a1Id, visitDate: appt1, symptoms: "Mild back pain, fatigue", diagnosis: "Normal pregnancy progression - 28 weeks", clinicalNotes: "Fetal heartbeat strong at 140 bpm. Weight gain within normal range.", vitalsBp: "118/76", vitalsWeight: "72.5", vitalsHeight: "162", vitalsTemp: "36.8", followUpDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  ]).onConflictDoNothing();

  // Prescription
  await db.insert(prescriptionsTable).values([
    { id: crypto.randomUUID(), patientId: p1Id, doctorId: doctor1Id, branchId: branch1Id, encounterId: e1Id, medications: [{ medication: "Folic Acid", dosage: "5mg", frequency: "Once daily", duration: "4 weeks", notes: "Take with food" }, { medication: "Iron Supplement", dosage: "200mg", frequency: "Once daily", duration: "4 weeks", notes: "Take on empty stomach" }], notes: "Continue prenatal vitamins. Avoid lying flat." },
  ]).onConflictDoNothing();

  // Active pregnancy
  const lmpDate = new Date(); lmpDate.setDate(lmpDate.getDate() - 196); // ~28 weeks ago
  const lmpStr = lmpDate.toISOString().split("T")[0];
  const edd = new Date(lmpDate); edd.setDate(edd.getDate() + 280);
  const eddStr = edd.toISOString().split("T")[0];

  await db.insert(pregnancyRecordsTable).values([
    { id: crypto.randomUUID(), patientId: p1Id, branchId: branch1Id, doctorId: doctor1Id, lmpDate: lmpStr, eddDate: eddStr, currentWeek: 28, gravida: 2, para: 1, fetalNotes: "Single fetus, vertex presentation. Growth on track.", alerts: null, isActive: true },
  ]).onConflictDoNothing();

  // Invoices
  await db.insert(invoicesTable).values([
    { id: crypto.randomUUID(), patientId: p1Id, branchId: branch1Id, encounterId: e1Id, doctorId: doctor1Id, items: [{ description: "Obstetrics Consultation", amount: 350, quantity: 1 }, { description: "Ultrasound", amount: 200, quantity: 1 }], totalAmount: "550", paidAmount: "550", status: "paid" },
    { id: crypto.randomUUID(), patientId: p2Id, branchId: branch1Id, doctorId: doctor1Id, items: [{ description: "Gynecology Consultation", amount: 350, quantity: 1 }], totalAmount: "350", paidAmount: "0", status: "unpaid" },
    { id: crypto.randomUUID(), patientId: p3Id, branchId: branch1Id, doctorId: doctor2Id, items: [{ description: "Oncology Consultation", amount: 450, quantity: 1 }, { description: "Lab Tests", amount: 150, quantity: 1 }], totalAmount: "600", paidAmount: "300", status: "partial" },
  ]).onConflictDoNothing();

  console.log("Seed completed successfully!");
  console.log(`Admin: admin@mednexus.clinic / Admin@1234`);
  console.log(`Doctor: dr.sara@mednexus.clinic / Doctor@1234`);
  console.log(`Reception: reception@mednexus.clinic / Reception@1234`);
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
