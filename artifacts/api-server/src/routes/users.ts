import { Router, type IRouter } from "express";
import { eq, ilike, and, SQL } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { hashPassword } from "../lib/auth";
import { authenticate } from "../middlewares/authenticate";

const router: IRouter = Router();

router.get("/users", authenticate, async (req, res): Promise<void> => {
  const { branchId, role, search, page = "1", limit = "20" } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (branchId) conditions.push(eq(usersTable.branchId, branchId));
  if (role) conditions.push(eq(usersTable.role, role as any));
  if (search) conditions.push(ilike(usersTable.email, `%${search}%`));

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const offset = (pageNum - 1) * limitNum;

  const rows = await db.select().from(usersTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .limit(limitNum)
    .offset(offset);

  const total = rows.length;
  const data = rows.map(({ passwordHash: _, refreshToken: __, ...u }) => u);
  res.json({ data, total, page: pageNum, limit: limitNum });
});

router.post("/users", authenticate, async (req, res): Promise<void> => {
  const { email, password, firstName, lastName, role, branchId } = req.body;
  if (!email || !password || !firstName || !lastName || !role) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const passwordHash = await hashPassword(password);
  const [user] = await db.insert(usersTable).values({ email, passwordHash, firstName, lastName, role, branchId }).returning();
  const { passwordHash: _, refreshToken: __, ...safeUser } = user;
  res.status(201).json(safeUser);
});

router.get("/users/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  const { passwordHash: _, refreshToken: __, ...safeUser } = user;
  res.json(safeUser);
});

router.patch("/users/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { firstName, lastName, role, branchId, isActive } = req.body;
  const [user] = await db.update(usersTable)
    .set({ ...(firstName && { firstName }), ...(lastName && { lastName }), ...(role && { role }), ...(branchId !== undefined && { branchId }), ...(isActive !== undefined && { isActive }) })
    .where(eq(usersTable.id, id)).returning();
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  const { passwordHash: _, refreshToken: __, ...safeUser } = user;
  res.json(safeUser);
});

router.delete("/users/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  await db.delete(usersTable).where(eq(usersTable.id, id));
  res.sendStatus(204);
});

export default router;
