import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  discordId: text("discord_id").notNull().unique(),
  username: text("username").notNull(),
  avatar: text("avatar"),
  credits: integer("credits").default(0).notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const badges = pgTable("badges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  roleId: text("role_id").notNull(),
  badgeName: text("badge_name").notNull(),
  multiplier: integer("multiplier").default(100).notNull(), // 100 = 1.0x, 150 = 1.5x
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // "credit_earned", "badge_added", "sync_completed"
  description: text("description").notNull(),
  creditsEarned: integer("credits_earned").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBadgeSchema = createInsertSchema(badges).omit({
  id: true,
  createdAt: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertBadge = z.infer<typeof insertBadgeSchema>;
export type Badge = typeof badges.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;

// Role mappings for badges
export const ROLE_MAPPINGS = {
  '1325735733884878912': { name: 'Cat Badge', multiplier: 110, icon: 'fas fa-cat' },
  '1325734739877036083': { name: 'Gold Booster', multiplier: 200, icon: 'fas fa-crown' },
  '1325734739877036084': { name: 'Silver Booster', multiplier: 150, icon: 'fas fa-medal' },
  '1325734739877036085': { name: 'Bronze Booster', multiplier: 120, icon: 'fas fa-trophy' },
  '1325734739877036086': { name: 'Diamond Member', multiplier: 300, icon: 'fas fa-gem' },
  '1325734739877036087': { name: 'Platinum Member', multiplier: 250, icon: 'fas fa-star' },
  '1325734739877036088': { name: 'VIP Member', multiplier: 180, icon: 'fas fa-vip' },
  '1325734739877036089': { name: 'Early Supporter', multiplier: 130, icon: 'fas fa-heart' },
  '1325734739877036090': { name: 'Verified Member', multiplier: 110, icon: 'fas fa-shield-alt' },
  '1325734739877036091': { name: 'Active Member', multiplier: 105, icon: 'fas fa-fire' },
} as const;
