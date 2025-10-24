const { drizzle } = require('drizzle-orm/neon-http');
const { neon } = require('@neondatabase/serverless');
const { users, chatMessages } = require('../shared/schema');
const { eq } = require('drizzle-orm');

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

module.exports = {
  createUser,
  getUserByEmail,
  getUserById,
  updateLastLogin,
  getChatMessages,
  createChatMessage,
};
