import { pgTable, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const encountersTable = pgTable("encounters", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  patientId: text("patient_id").notNull(),
  doctorId: text("doctor_id").notNull(),
  branchId: text("branch_id").notNull(),
  appointmentId: text("appointment_id"),
  visitDate: timestamp("visit_date", { withTimezone: true }).notNull(),
  symptoms: text("symptoms"),
  diagnosis: text("diagnosis"),
  clinicalNotes: text("clinical_notes"),
  vitalsBp: text("vitals_bp"),
  vitalsWeight: numeric("vitals_weight", { precision: 5, scale: 2 }),
  vitalsHeight: numeric("vitals_height", { precision: 5, scale: 2 }),
  vitalsTemp: numeric("vitals_temp", { precision: 4, scale: 1 }),
  followUpDate: text("follow_up_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertEncounterSchema = createInsertSchema(encountersTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertEncounter = z.infer<typeof insertEncounterSchema>;
export type Encounter = typeof encountersTable.$inferSelect;
