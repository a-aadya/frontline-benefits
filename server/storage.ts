import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { users, chatMessages, profiles } from '../shared/schema';
import { eq } from 'drizzle-orm';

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
}) {
  const [profile] = await db.update(profiles)
    .set({ ...profileData, updatedAt: new Date() })
    .where(eq(profiles.userId, userId))
    .returning();
  return profile;
}
