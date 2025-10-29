import { pgTable, serial, integer, varchar, text, timestamp, boolean, jsonb } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  username: varchar('username', { length: 50 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  veteranId: varchar('veteran_id', { length: 20 }).unique(),
  firstName: varchar('first_name', { length: 100 }),
  lastName: varchar('last_name', { length: 100 }),
  createdAt: timestamp('created_at').defaultNow(),
  lastLogin: timestamp('last_login')
});

export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow()
});

export const replies = pgTable('replies', {
  id: serial('id').primaryKey(),
  postId: integer('post_id').references(() => chatMessages.id, { onDelete: 'cascade' }).notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow()
});

export const profiles = pgTable('profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull().unique(),
  
  // Veteran info
  name: varchar('name', { length: 200 }),
  age: integer('age'),
  gender: varchar('gender', { length: 50 }),
  yearsOfService: integer('years_of_service'),
  serviceType: varchar('service_type', { length: 100 }),
  
  // Responder info
  responderRoles: jsonb('responder_roles').$type<string[]>(), // Array of roles
  responderState: varchar('responder_state', { length: 100 }),
  responderAgency: varchar('responder_agency', { length: 200 }),
  isVolunteer: boolean('is_volunteer'),
  responderYears: integer('responder_years'),
  hasFamilyEligibility: boolean('has_family_eligibility'),
  
  updatedAt: timestamp('updated_at').defaultNow()
});

export const resources = pgTable('resources', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 300 }).notNull(),
  category: varchar('category', { length: 100 }).notNull(), // Financial, MentalHealth, Medical, etc.
  summary: text('summary').notNull(),
  applicationUrl: varchar('application_url', { length: 500 }),
  contactPhone: varchar('contact_phone', { length: 50 }),
  contactText: varchar('contact_text', { length: 50 }),
  contactWeb: varchar('contact_web', { length: 500 }),
  requiredDocs: jsonb('required_docs').$type<string[]>(),
  deadline: varchar('deadline', { length: 200 }),
  
  // Audience filters
  veteranEligible: boolean('veteran_eligible').default(false),
  responderRoles: jsonb('responder_roles').$type<string[]>(), // Which responder roles qualify
  eligibleStates: jsonb('eligible_states').$type<string[]>(), // State restrictions
  familyEligible: boolean('family_eligible').default(false),
  
  createdAt: timestamp('created_at').defaultNow()
});

export const runCards = pgTable('run_cards', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  resourceId: integer('resource_id').references(() => resources.id, { onDelete: 'cascade' }).notNull(),
  status: varchar('status', { length: 50 }).notNull().default('Not started'), // Not started, In progress, Submitted, Decision expected
  steps: jsonb('steps').$type<Array<{ id: string; text: string; status: 'todo' | 'done' }>>().notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

export const lockerEntries = pgTable('locker_entries', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  date: timestamp('date').notNull(),
  entryType: varchar('entry_type', { length: 100 }), // exposure, incident, etc.
  exposure: text('exposure'),
  notes: text('notes'),
  photoPath: varchar('photo_path', { length: 500 }), // Local device path
  createdAt: timestamp('created_at').defaultNow()
});
