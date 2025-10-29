const { drizzle } = require('drizzle-orm/neon-http');
const { neon } = require('@neondatabase/serverless');
const { users, chatMessages, profiles, resources, runCards, lockerEntries } = require('../shared/schema');
const { eq, and, sql: drizzleSql, inArray } = require('drizzle-orm');

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql);

// User operations
async function createUser(userData) {
  const [user] = await db.insert(users).values(userData).returning();
  return user;
}

async function getUserByEmail(email) {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  return user;
}

async function getUserById(id) {
  const [user] = await db.select().from(users).where(eq(users.id, id));
  return user;
}

async function updateLastLogin(userId) {
  await db.update(users)
    .set({ lastLogin: new Date() })
    .where(eq(users.id, userId));
}

// Chat operations
async function getChatMessages(limit = 50) {
  return await db.select().from(chatMessages).orderBy(chatMessages.createdAt).limit(limit);
}

async function createChatMessage(userId, message) {
  const [msg] = await db.insert(chatMessages).values({ userId, message }).returning();
  return msg;
}

// Profile operations
async function getProfileByUserId(userId) {
  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
  return profile;
}

async function createProfile(profileData) {
  const [profile] = await db.insert(profiles).values(profileData).returning();
  return profile;
}

async function updateProfile(userId, profileData) {
  const [profile] = await db.update(profiles)
    .set({ ...profileData, updatedAt: new Date() })
    .where(eq(profiles.userId, userId))
    .returning();
  return profile;
}

// Resource operations
async function searchResources(filters) {
  let conditions = [];
  
  // Filter by roles
  if (filters.roles && filters.roles.length > 0) {
    const rolesConditions = filters.roles.map(role => drizzleSql`${resources.responderRoles} @> ${JSON.stringify([role])}::jsonb`);
    conditions.push(drizzleSql.raw('(' + rolesConditions.map((_, i) => `${resources.responderRoles.name} @> '${JSON.stringify([filters.roles[i]])}'::jsonb`).join(' OR ') + ')'));
  }
  
  // Filter by states (null eligibleStates means nationwide - no filter needed)
  if (filters.states && filters.states.length > 0) {
    const statesConditions = filters.states.map(state => `${resources.eligibleStates.name} @> '${JSON.stringify([state])}'::jsonb`).join(' OR ');
    conditions.push(drizzleSql.raw(`(${resources.eligibleStates.name} IS NULL OR (${statesConditions}))`));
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

async function getResourceById(id) {
  const [resource] = await db.select().from(resources).where(eq(resources.id, id));
  return resource;
}

async function createResource(resourceData) {
  const [resource] = await db.insert(resources).values(resourceData).returning();
  return resource;
}

// Run Card operations
async function getRunCardsByUserId(userId) {
  return await db.select().from(runCards).where(eq(runCards.userId, userId));
}

async function createRunCard(runCardData) {
  const [runCard] = await db.insert(runCards).values({
    ...runCardData,
    status: 'Not started'
  }).returning();
  return runCard;
}

async function updateRunCard(id, updates) {
  const [runCard] = await db.update(runCards)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(runCards.id, id))
    .returning();
  return runCard;
}

// Locker operations
async function getLockerEntriesByUserId(userId) {
  return await db.select().from(lockerEntries)
    .where(eq(lockerEntries.userId, userId))
    .orderBy(lockerEntries.date);
}

async function createLockerEntry(entryData) {
  const [entry] = await db.insert(lockerEntries).values(entryData).returning();
  return entry;
}

async function deleteLockerEntry(id, userId) {
  await db.delete(lockerEntries)
    .where(and(
      eq(lockerEntries.id, id),
      eq(lockerEntries.userId, userId)
    ));
}

module.exports = {
  db,
  createUser,
  getUserByEmail,
  getUserById,
  updateLastLogin,
  getChatMessages,
  createChatMessage,
  getProfileByUserId,
  createProfile,
  updateProfile,
  searchResources,
  getResourceById,
  createResource,
  getRunCardsByUserId,
  createRunCard,
  updateRunCard,
  getLockerEntriesByUserId,
  createLockerEntry,
  deleteLockerEntry,
};
