import {
  integer,
  json,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  // 2. Change this line:
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),

  // All your other columns are fine
  clerkId: varchar("clerk_id", { length: 256 }).unique().notNull(),
  name: text("name"),
  email: varchar("email", { length: 256 }).unique(),
  credits: integer("credits").default(2),
});

export const projectsTable = pgTable("projects", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  projectId: varchar({ length: 255 }).notNull().unique(),
  createOn: timestamp().defaultNow(),
});

export const framesTable = pgTable("frames", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  frameId: varchar({ length: 255 }).notNull().unique(),
  designCode: text(),
  projectId: varchar({ length: 255 }).references(() => projectsTable.projectId),
  createOn: timestamp().defaultNow(),
});

export const chatsTable = pgTable("chats", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  chatMessage: json(),
  frameId: varchar({ length: 255 }).references(() => framesTable.frameId),
  createOn: timestamp().defaultNow(),
});
