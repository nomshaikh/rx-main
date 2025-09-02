import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const capabilities = pgTable("capabilities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  subCapabilities: jsonb("sub_capabilities").$type<string[]>().default([]),
});

export const processFlows = pgTable("process_flows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type").notNull(), // "Screen", "Batch", "Event"
  capabilityId: varchar("capability_id").notNull(),
  features: jsonb("features").$type<string[]>().default([]),
});

export const stories = pgTable("stories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  businessPurpose: text("business_purpose"),
  inputs: jsonb("inputs").$type<string[]>().default([]),
  outputs: jsonb("outputs").$type<string[]>().default([]),
  rules: jsonb("rules").$type<string[]>().default([]),
  boundaries: jsonb("boundaries").$type<string[]>().default([]),
  entities: jsonb("entities").$type<string[]>().default([]),
  downstream: text("downstream"),
  featureId: varchar("feature_id"),
  processFlowId: varchar("process_flow_id").notNull(),
});

export const entities = pgTable("entities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type"),
});

export const traceabilityMatrix = pgTable("traceability_matrix", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storyId: varchar("story_id").notNull(),
  entityId: varchar("entity_id").notNull(),
  relationship: text("relationship").default("uses"), // "uses", "modifies", "creates", etc.
});

export const insertCapabilitySchema = createInsertSchema(capabilities).omit({
  id: true,
});

export const insertProcessFlowSchema = createInsertSchema(processFlows).omit({
  id: true,
});

export const insertStorySchema = createInsertSchema(stories).omit({
  id: true,
});

export const insertEntitySchema = createInsertSchema(entities).omit({
  id: true,
});

export const insertTraceabilitySchema = createInsertSchema(traceabilityMatrix).omit({
  id: true,
});

export type InsertCapability = z.infer<typeof insertCapabilitySchema>;
export type InsertProcessFlow = z.infer<typeof insertProcessFlowSchema>;
export type InsertStory = z.infer<typeof insertStorySchema>;
export type InsertEntity = z.infer<typeof insertEntitySchema>;
export type InsertTraceability = z.infer<typeof insertTraceabilitySchema>;

export type Capability = typeof capabilities.$inferSelect;
export type ProcessFlow = typeof processFlows.$inferSelect;
export type Story = typeof stories.$inferSelect;
export type Entity = typeof entities.$inferSelect;
export type TraceabilityMatrix = typeof traceabilityMatrix.$inferSelect;
