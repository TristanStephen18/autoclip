// shared/schema.ts
import { sql } from "drizzle-orm";
import {
  pgTable,
  serial,
  text,
  varchar,
  timestamp,
  boolean,
  integer,
  pgEnum
} from "drizzle-orm/pg-core";

export const providerEnum = pgEnum("provider_enum", ["email", "google"]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  passwordHash: text("password_hash"),
  provider: providerEnum("provider").default("email").notNull(),
  profilePicture: text("profile_picture"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  verified: boolean("verified").default(false).notNull(),
});

export const jobs = pgTable("jobs", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  title: text("title").notNull(),
  aiInstructions: text("ai_instructions").notNull(),
  youtubeUrl: text("youtube_url"),
  videoUrl: text("video_url").notNull(),
  status: varchar("status", {
    enum: ["ready", "queued", "processing", "completed", "failed"],
  })
    .notNull()
    .default("ready"),
  progress: integer("progress").notNull().default(0),
  clipLengthMin: integer("clip_length_min").notNull().default(20),
  clipLengthMax: integer("clip_length_max").notNull().default(60),
  clipsPerVideo: varchar("clips_per_video").notNull().default("10"),
  variationsPerClip: integer("variations_per_clip").notNull().default(3),
  contentRights: boolean("content_rights").notNull().default(false),
  videoCount: integer("video_count").notNull().default(1),
  clipsGenerated: integer("clips_generated").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const clips = pgTable("clips", {
  clipId: serial("clip_id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  jobId: varchar("job_id")
    .references(() => jobs.id)
    .notNull(),
  clipUrl: text("clip_url").notNull(),
  duration: integer("duration").notNull().default(8),
  description: text("description").default("").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const videos = pgTable("videos", {
  videoId: serial("video_id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  videoName: text("video_name").notNull(),
  videoUrl: text("video_url").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});
