import { pgTable, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const pregnancyRecordsTable = pgTable("pregnancy_records", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  patientId: text("patient_id").notNull(),
  branchId: text("branch_id").notNull(),
  doctorId: text("doctor_id"),
  lmpDate: text("lmp_date").notNull(),
  eddDate: text("edd_date").notNull(),
  currentWeek: integer("current_week").notNull().default(0),
  gravida: integer("gravida"),
  para: integer("para"),
  fetalNotes: text("fetal_notes"),
  alerts: text("alerts"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPregnancyRecordSchema = createInsertSchema(pregnancyRecordsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPregnancyRecord = z.infer<typeof insertPregnancyRecordSchema>;
export type PregnancyRecord = typeof pregnancyRecordsTable.$inferSelect;
