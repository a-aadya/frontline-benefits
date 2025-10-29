import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { users, chatMessages, replies, profiles, resources, runCards, lockerEntries } from '../shared/schema';
import { eq, and, sql as drizzleSql, inArray } from 'drizzle-orm';

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql);

// User operations
export async function createUser(userData: {
  username: string;
  email: string;
  passwordHash: string;
  veteranId?: string;
  firstName?: string;
  lastName?: string;
}) {
  const [user] = await db.insert(users).values(userData).returning();
  return user;
}

export async function getUserByEmail(email: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  return user;
}

export async function getUserById(id: number) {
  const [user] = await db.select().from(users).where(eq(users.id, id));
  return user;
}

export async function updateLastLogin(userId: number) {
  await db.update(users)
    .set({ lastLogin: new Date() })
    .where(eq(users.id, userId));
}

// Chat operations
export async function getChatMessages(limit: number = 50) {
  return await db.select().from(chatMessages).orderBy(chatMessages.createdAt).limit(limit);
}

export async function createChatMessage(userId: number, message: string) {
  const [msg] = await db.insert(chatMessages).values({ userId, message }).returning();
  return msg;
}

// Reply operations
export async function getRepliesForPost(postId: number) {
  return await db.select().from(replies).where(eq(replies.postId, postId)).orderBy(replies.createdAt);
}

export async function createReply(postId: number, userId: number, content: string) {
  const [reply] = await db.insert(replies).values({ postId, userId, content }).returning();
  return reply;
}

// Profile operations
export async function getProfileByUserId(userId: number) {
  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
  return profile;
}

export async function createProfile(profileData: {
  userId: number;
  name?: string;
  age?: number;
  gender?: string;
  yearsOfService?: number;
  serviceType?: string;
  responderRoles?: string[];
  responderState?: string;
  responderAgency?: string;
  isVolunteer?: boolean;
  responderYears?: number;
  hasFamilyEligibility?: boolean;
}) {
  const [profile] = await db.insert(profiles).values(profileData).returning();
  return profile;
}

export async function updateProfile(userId: number, profileData: {
  name?: string;
  age?: number;
  gender?: string;
  yearsOfService?: number;
  serviceType?: string;
  responderRoles?: string[];
  responderState?: string;
  responderAgency?: string;
  isVolunteer?: boolean;
  responderYears?: number;
  hasFamilyEligibility?: boolean;
}) {
  const [profile] = await db.update(profiles)
    .set({ ...profileData, updatedAt: new Date() })
    .where(eq(profiles.userId, userId))
    .returning();
  return profile;
}

// Resource operations
export async function searchResources(filters: {
  roles?: string[];
  states?: string[];
  familyEligible?: boolean;
  category?: string;
  veteranEligible?: boolean;
}) {
  let conditions = [];
  
  // Filter by roles
  if (filters.roles && filters.roles.length > 0) {
    conditions.push(drizzleSql`${resources.responderRoles} && ${filters.roles}`);
  }
  
  // Filter by states (null eligibleStates means nationwide - no filter needed)
  if (filters.states && filters.states.length > 0) {
    conditions.push(drizzleSql`(${resources.eligibleStates} IS NULL OR ${resources.eligibleStates} && ${filters.states})`);
  }
  
  // Filter by family eligibility
  if (filters.familyEligible === true) {
    conditions.push(eq(resources.familyEligible, true));
  }
  
  // Filter by category
  if (filters.category) {
    conditions.push(eq(resources.category, filters.category));
  }
  
  // Filter by veteran eligibility
  if (filters.veteranEligible === true) {
    conditions.push(eq(resources.veteranEligible, true));
  }
  
  let query = db.select().from(resources);
  
  if (conditions.length > 0) {
    query = query.where(and(...conditions));
  }
  
  return await query.limit(100);
}

export async function getResourceById(id: number) {
  const [resource] = await db.select().from(resources).where(eq(resources.id, id));
  return resource;
}

export async function createResource(resourceData: {
  title: string;
  category: string;
  summary: string;
  applicationUrl?: string;
  contactPhone?: string;
  contactText?: string;
  contactWeb?: string;
  requiredDocs?: string[];
  deadline?: string;
  veteranEligible?: boolean;
  responderRoles?: string[];
  eligibleStates?: string[];
  familyEligible?: boolean;
}) {
  const [resource] = await db.insert(resources).values(resourceData).returning();
  return resource;
}

// Run Card operations
export async function getRunCardsByUserId(userId: number) {
  return await db.select().from(runCards).where(eq(runCards.userId, userId));
}

export async function createRunCard(runCardData: {
  userId: number;
  resourceId: number;
  steps: Array<{ id: string; text: string; status: 'todo' | 'done' }>;
}) {
  const [runCard] = await db.insert(runCards).values({
    ...runCardData,
    status: 'Not started'
  }).returning();
  return runCard;
}

export async function updateRunCard(id: number, updates: {
  status?: string;
  steps?: Array<{ id: string; text: string; status: 'todo' | 'done' }>;
}) {
  const [runCard] = await db.update(runCards)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(runCards.id, id))
    .returning();
  return runCard;
}

// Locker operations
export async function getLockerEntriesByUserId(userId: number) {
  return await db.select().from(lockerEntries)
    .where(eq(lockerEntries.userId, userId))
    .orderBy(lockerEntries.date);
}

export async function createLockerEntry(entryData: {
  userId: number;
  date: Date;
  entryType?: string;
  exposure?: string;
  notes?: string;
  photoPath?: string;
}) {
  const [entry] = await db.insert(lockerEntries).values(entryData).returning();
  return entry;
}

export async function deleteLockerEntry(id: number, userId: number) {
  await db.delete(lockerEntries)
    .where(and(
      eq(lockerEntries.id, id),
      eq(lockerEntries.userId, userId)
    ));
}
