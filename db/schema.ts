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

export const likedCompetition = pgTable("liked_competition", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  competitionId: text("competition_id").notNull().references(() => competition.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.userId, table.competitionId] })])

export const training = pgTable("training", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  type: text("type").notNull(),
  format: text("format").notNull(),
  organizer: text("organizer").notNull(),
  description: text("description").notNull(),
  participant: text("participant").notNull(),
  fee: text("fee").notNull(),
  location: text("location").notNull(),
  deadline: text("deadline").notNull(),
  registrationUrl: text("registration_url"),
  organizerAddress: text("organizer_address"),
  organizerDescription: text("organizer_description"),
  organizerInstagram: text("organizer_instagram"),
  organizerTiktok: text("organizer_tiktok"),
  organizerWebsite: text("organizer_website"),
  organizerWhatsapp: text("organizer_whatsapp"),
  registrationWaves: jsonb("registration_waves").$type<Array<{ start: string; end: string; fees: Record<string, string> }>>(),
  posterUrls: jsonb("poster_urls").$type<string[]>(),
  logoUrl: text("logo_url"),
  submitterId: text("submitter_id"),
  reviewStatus: text("review_status").notNull().default("pending"),
  reviewedAt: timestamp("reviewed_at"),
  likes: integer("likes").notNull().default(0),
  views: integer("views").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const savedTraining = pgTable("saved_training", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  trainingId: text("training_id").notNull().references(() => training.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.userId, table.trainingId] })])

export const likedTraining = pgTable("liked_training", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  trainingId: text("training_id").notNull().references(() => training.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.userId, table.trainingId] })])

export const prestigiousCompetition = pgTable("prestigious_competition", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  category: text("category").notNull(),
  participant: text("participant").notNull(),
  organizer: text("organizer").notNull(),
  requirement: text("requirement").notNull(),
  deadline: text("deadline").notNull(),
  payload: jsonb("payload"),
  stars: integer("stars").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const savedPrestigiousCompetition = pgTable("saved_prestigious_competition", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  competitionId: text("competition_id").notNull().references(() => prestigiousCompetition.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.userId, table.competitionId] })])

export const scholarship = pgTable("scholarship", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  levels: jsonb("levels").$type<string[]>().notNull(),
  badges: jsonb("badges").$type<string[]>(),
  type: text("type").notNull(),
  sktm: text("sktm").notNull(),
  universities: jsonb("universities").$type<string[]>().notNull(),
  organizer: text("organizer").notNull(),
  basis: text("basis").notNull(),
  deadline: text("deadline").notNull(),
  stars: integer("stars").notNull().default(0),
  summary: text("summary").notNull(),
  description: text("description").notNull(),
  officialWebsite: text("official_website"),
  requirements: jsonb("requirements").$type<Array<string | { title: string; content: string }>>().notNull(),
  schemes: jsonb("schemes").$type<Array<{ title: string; description: string }>>().notNull(),
  documents: jsonb("documents").$type<Array<{ title: string; url: string; type: string }>>().notNull(),
  links: jsonb("links").$type<Array<{ title: string; url: string }>>().notNull(),
  timeline: jsonb("timeline").$type<Array<{ title: string; date: string; description: string }>>().notNull(),
  years: jsonb("years").$type<Record<number, unknown>>(),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const savedScholarship = pgTable("saved_scholarship", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  scholarshipId: text("scholarship_id").notNull().references(() => scholarship.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.userId, table.scholarshipId] })])

export const starredScholarship = pgTable("starred_scholarship", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  scholarshipId: text("scholarship_id").notNull().references(() => scholarship.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.userId, table.scholarshipId] })])

export const starredPrestigiousCompetition = pgTable("starred_prestigious_competition", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  competitionId: text("competition_id").notNull().references(() => prestigiousCompetition.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.userId, table.competitionId] })])
