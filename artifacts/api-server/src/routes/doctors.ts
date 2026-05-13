import { Router, type IRouter } from "express";
import { eq, and, ilike, SQL } from "drizzle-orm";
import { db, doctorsTable, usersTable } from "@workspace/db";
import { authenticate } from "../middlewares/authenticate";

const router: IRouter = Router();

router.get("/doctors", authenticate, async (req, res): Promise<void> => {
  const { branchId, search } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (branchId) conditions.push(eq(doctorsTable.branchId, branchId));

  const rows = await db.select({
    id: doctorsTable.id, userId: doctorsTable.userId, branchId: doctorsTable.branchId,
    specialization: doctorsTable.specialization, licenseNumber: doctorsTable.licenseNumber,
    consultationFee: doctorsTable.consultationFee, workingDays: doctorsTable.workingDays,
    startTime: doctorsTable.startTime, endTime: doctorsTable.endTime, createdAt: doctorsTable.createdAt,
    userFirstName: usersTable.firstName, userLastName: usersTable.lastName,
    userEmail: usersTable.email, userRole: usersTable.role, userIsActive: usersTable.isActive,
    userBranchId: usersTable.branchId,
  }).from(doctorsTable)
    .leftJoin(usersTable, eq(doctorsTable.userId, usersTable.id))
    .where(conditions.length ? and(...conditions) : undefined);

  const doctors = rows
    .filter(r => !search || `${r.userFirstName} ${r.userLastName}`.toLowerCase().includes(search.toLowerCase()))
    .map(r => ({
      id: r.id, userId: r.userId, branchId: r.branchId,
      specialization: r.specialization, licenseNumber: r.licenseNumber,
      consultationFee: r.consultationFee ? Number(r.consultationFee) : null,
      workingDays: r.workingDays, startTime: r.startTime, endTime: r.endTime, createdAt: r.createdAt,
      user: { id: r.userId, firstName: r.userFirstName, lastName: r.userLastName, email: r.userEmail, role: r.userRole, isActive: r.userIsActive, branchId: r.userBranchId, createdAt: r.createdAt },
    }));
  res.json(doctors);
});

router.post("/doctors", authenticate, async (req, res): Promise<void> => {
  const { userId, branchId, specialization, licenseNumber, consultationFee, workingDays, startTime, endTime } = req.body;
  if (!userId || !branchId || !specialization) { res.status(400).json({ error: "Required fields missing" }); return; }
  const [doc] = await db.insert(doctorsTable).values({ userId, branchId, specialization, licenseNumber, consultationFee: consultationFee?.toString(), workingDays, startTime, endTime }).returning();
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  const { passwordHash: _, refreshToken: __, ...safeUser } = user ?? { passwordHash: "", refreshToken: "" } as any;
  res.status(201).json({ ...doc, consultationFee: doc.consultationFee ? Number(doc.consultationFee) : null, user: safeUser });
});

router.get("/doctors/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [doc] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, id));
  if (!doc) { res.status(404).json({ error: "Doctor not found" }); return; }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, doc.userId));
  const { passwordHash: _, refreshToken: __, ...safeUser } = user ?? {} as any;
  res.json({ ...doc, consultationFee: doc.consultationFee ? Number(doc.consultationFee) : null, user: safeUser });
});

router.patch("/doctors/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { specialization, licenseNumber, consultationFee, workingDays, startTime, endTime } = req.body;
  const [doc] = await db.update(doctorsTable)
    .set({ ...(specialization && { specialization }), ...(licenseNumber !== undefined && { licenseNumber }), ...(consultationFee !== undefined && { consultationFee: consultationFee?.toString() }), ...(workingDays !== undefined && { workingDays }), ...(startTime !== undefined && { startTime }), ...(endTime !== undefined && { endTime }) })
    .where(eq(doctorsTable.id, id)).returning();
  if (!doc) { res.status(404).json({ error: "Doctor not found" }); return; }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, doc.userId));
  const { passwordHash: _, refreshToken: __, ...safeUser } = user ?? {} as any;
  res.json({ ...doc, consultationFee: doc.consultationFee ? Number(doc.consultationFee) : null, user: safeUser });
});

export default router;
