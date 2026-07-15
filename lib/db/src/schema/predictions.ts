import {
  pgTable,
  text,
  serial,
  integer,
  real,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const predictionsTable = pgTable("predictions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  nitrogen: real("nitrogen").notNull(),
  phosphorus: real("phosphorus").notNull(),
  potassium: real("potassium").notNull(),
  temperature: real("temperature").notNull(),
  humidity: real("humidity").notNull(),
  ph: real("ph").notNull(),
  rainfall: real("rainfall").notNull(),
  recommendedCrop: text("recommended_crop").notNull(),
  confidence: real("confidence").notNull(),
  suitableSeason: text("suitable_season").notNull(),
  waterRequirement: text("water_requirement").notNull(),
  fertilizerSuggestion: text("fertilizer_suggestion").notNull(),
  cultivationTips: text("cultivation_tips").notNull(),
  expectedYield: text("expected_yield").notNull(),
  farmingPractices: text("farming_practices").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertPredictionSchema = createInsertSchema(
  predictionsTable,
).omit({ id: true, createdAt: true });
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;
export type Prediction = typeof predictionsTable.$inferSelect;
