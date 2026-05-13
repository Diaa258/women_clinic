import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, branchesTable } from "@workspace/db";
import { authenticate } from "../middlewares/authenticate";

const router: IRouter = Router();

router.get("/branches", authenticate, async (_req, res): Promise<void> => {
  const branches = await db.select().from(branchesTable).orderBy(branchesTable.name);
  res.json(branches);
});

router.post("/branches", authenticate, async (req, res): Promise<void> => {
  const { name, address, phone, email } = req.body;
  if (!name) { res.status(400).json({ error: "Name required" }); return; }
  const [branch] = await db.insert(branchesTable).values({ name, address, phone, email }).returning();
  res.status(201).json(branch);
});

router.get("/branches/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [branch] = await db.select().from(branchesTable).where(eq(branchesTable.id, id));
  if (!branch) { res.status(404).json({ error: "Branch not found" }); return; }
  res.json(branch);
});

router.patch("/branches/:id", authenticate, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { name, address, phone, email, isActive } = req.body;
  const [branch] = await db.update(branchesTable)
    .set({ ...(name && { name }), ...(address !== undefined && { address }), ...(phone !== undefined && { phone }), ...(email !== undefined && { email }), ...(isActive !== undefined && { isActive }) })
    .where(eq(branchesTable.id, id)).returning();
  if (!branch) { res.status(404).json({ error: "Branch not found" }); return; }
  res.json(branch);
});

export default router;
