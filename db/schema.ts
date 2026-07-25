export * from "./auth-schema"

import { boolean, integer, jsonb, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core"
import { user } from "./auth-schema"

export const competition = pgTable("competition", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  type: text("type").notNull(),
  organizer: text("organizer").notNull(),
  description: text("description").notNull(),
  participant: text("participant").notNull(),
  fee: text("fee").notNull(),
  location: text("location").notNull(),
  deadline: text("deadline").notNull(),
  registrationUrl: text("registration_url"),
  guideUrl: text("guide_url"),
  organizerAddress: text("organizer_address"),
  organizerDescription: text("organizer_description"),
  organizerInstagram: text("organizer_instagram"),
  organizerTiktok: text("organizer_tiktok"),
  organizerWebsite: text("organizer_website"),
  organizerWhatsapp: text("organizer_whatsapp"),
  categories: jsonb("categories").$type<string[]>(),
  registrationWaves: jsonb("registration_waves").$type<Array<{ start: string; end: string; fees: Record<string, string> }>>(),
  posterUrls: jsonb("poster_urls").$type<string[]>(),
  logoUrl: text("logo_url"),
  posterUrl: text("poster_url"),
  payload: jsonb("payload"),
  submitterId: text("submitter_id"),
  reviewStatus: text("review_status").notNull().default("pending"),
  reviewedAt: timestamp("reviewed_at"),
  likes: integer("likes").notNull().default(0),
  views: integer("views").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const savedCompetition = pgTable("saved_competition", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  competitionId: text("competition_id").notNull().references(() => competition.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.userId, table.competitionId] })])

export const prestigiousCompetition = pgTable("prestigious_competition", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  category: text("category").notNull(),
  participant: text("participant").notNull(),
  organizer: text("organizer").notNull(),
  requirement: text("requirement").notNull(),
  deadline: text("deadline").notNull(),
  status: text("status").notNull(),
  logoUrl: text("logo_url"),
  payload: jsonb("payload"),
  stars: integer("stars").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})
