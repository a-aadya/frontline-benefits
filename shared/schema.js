const { pgTable, serial, integer, varchar, text, timestamp, boolean, jsonb, unique } = require('drizzle-orm/pg-core');

const users = pgTable('users', {
  id: serial('id').primaryKey(),
  username: varchar('username', { length: 50 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).notNull().default('veteran'), // veteran, first_responder, admin
  veteranId: varchar('veteran_id', { length: 20 }).unique(),
  firstName: varchar('first_name', { length: 100 }),
  lastName: varchar('last_name', { length: 100 }),
  createdAt: timestamp('created_at').defaultNow(),
  lastLogin: timestamp('last_login')
});

const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow()
});

const replies = pgTable('replies', {
  id: serial('id').primaryKey(),
  postId: integer('post_id').references(() => chatMessages.id, { onDelete: 'cascade' }).notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow()
});

const profiles = pgTable('profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull().unique(),
  
  // Veteran info
  name: varchar('name', { length: 200 }),
  age: integer('age'),
  gender: varchar('gender', { length: 50 }),
  yearsOfService: integer('years_of_service'),
  serviceType: varchar('service_type', { length: 100 }),
  
  // Responder info
  responderRoles: jsonb('responder_roles'),
  responderState: varchar('responder_state', { length: 100 }),
  responderAgency: varchar('responder_agency', { length: 200 }),
  isVolunteer: boolean('is_volunteer'),
  responderYears: integer('responder_years'),
  hasFamilyEligibility: boolean('has_family_eligibility'),
  
  updatedAt: timestamp('updated_at').defaultNow()
});

const resources = pgTable('resources', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 300 }).notNull(),
  category: varchar('category', { length: 100 }).notNull(),
  summary: text('summary').notNull(),
  applicationUrl: varchar('application_url', { length: 500 }),
  contactPhone: varchar('contact_phone', { length: 50 }),
  contactText: varchar('contact_text', { length: 50 }),
  contactWeb: varchar('contact_web', { length: 500 }),
  requiredDocs: jsonb('required_docs'),
  deadline: varchar('deadline', { length: 200 }),
  
  // Audience filters
  veteranEligible: boolean('veteran_eligible').default(false),
  responderRoles: jsonb('responder_roles'),
  eligibleStates: jsonb('eligible_states'),
  familyEligible: boolean('family_eligible').default(false),
  
  createdAt: timestamp('created_at').defaultNow()
});

const runCards = pgTable('run_cards', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  resourceId: integer('resource_id').references(() => resources.id, { onDelete: 'cascade' }).notNull(),
  status: varchar('status', { length: 50 }).notNull().default('Not started'),
  steps: jsonb('steps').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

const lockerEntries = pgTable('locker_entries', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  date: timestamp('date').notNull(),
  entryType: varchar('entry_type', { length: 100 }),
  exposure: text('exposure'),
  notes: text('notes'),
  photoPath: varchar('photo_path', { length: 500 }),
  createdAt: timestamp('created_at').defaultNow()
});

// Blog/Community Platform Tables
const blogPosts = pgTable('blog_posts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  content: varchar('content', { length: 1000 }).notNull(),
  imageUrls: jsonb('image_urls').default([]), // Up to 4 images
  status: varchar('status', { length: 20 }).notNull().default('active'), // active, hidden
  likesCount: integer('likes_count').notNull().default(0),
  commentsCount: integer('comments_count').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

const blogComments = pgTable('blog_comments', {
  id: serial('id').primaryKey(),
  postId: integer('post_id').references(() => blogPosts.id, { onDelete: 'cascade' }).notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  content: varchar('content', { length: 500 }).notNull(),
  status: varchar('status', { length: 20 }).notNull().default('active'), // active, hidden
  createdAt: timestamp('created_at').defaultNow()
});

const blogLikes = pgTable('blog_likes', {
  id: serial('id').primaryKey(),
  postId: integer('post_id').references(() => blogPosts.id, { onDelete: 'cascade' }).notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp('created_at').defaultNow()
}, (table) => ({
  uniquePostUser: unique().on(table.postId, table.userId)
}));

const blogReports = pgTable('blog_reports', {
  id: serial('id').primaryKey(),
  reporterUserId: integer('reporter_user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  contentType: varchar('content_type', { length: 20 }).notNull(), // post, comment
  contentId: integer('content_id').notNull(),
  reason: varchar('reason', { length: 500 }).notNull(),
  status: varchar('status', { length: 20 }).notNull().default('pending'), // pending, reviewed, dismissed
  reviewedAt: timestamp('reviewed_at'),
  reviewedBy: integer('reviewed_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow()
});

// Friend/Connection Tables
const friendRequests = pgTable('friend_requests', {
  id: serial('id').primaryKey(),
  senderId: integer('sender_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  receiverId: integer('receiver_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  status: varchar('status', { length: 20 }).notNull().default('pending'), // pending, accepted, rejected
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  uniqueRequest: unique().on(table.senderId, table.receiverId)
}));

const friendships = pgTable('friendships', {
  id: serial('id').primaryKey(),
  user1Id: integer('user1_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  user2Id: integer('user2_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp('created_at').defaultNow()
}, (table) => ({
  uniqueFriendship: unique().on(table.user1Id, table.user2Id)
}));

module.exports = {
  users,
  chatMessages,
  replies,
  profiles,
  resources,
  runCards,
  lockerEntries,
  blogPosts,
  blogComments,
  blogLikes,
  blogReports,
  friendRequests,
  friendships,
};
