const express = require('express');
const { drizzle } = require('drizzle-orm/neon-http');
const { neon } = require('@neondatabase/serverless');
const { users, friendRequests, friendships } = require('../shared/schema');
const { eq, and, or, not, sql } = require('drizzle-orm');

const router = express.Router();
const sqlClient = neon(process.env.DATABASE_URL);
const db = drizzle(sqlClient);

// Search users
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    const currentUserId = req.user.userId;
    
    if (!q || q.trim().length < 2) {
      return res.json({ users: [] });
    }

    const searchResults = await db.select({
      id: users.id,
      username: users.username,
      role: users.role
    })
    .from(users)
    .where(
      and(
        sql`${users.username} ILIKE ${`%${q}%`}`,
        not(eq(users.id, currentUserId))
      )
    )
    .limit(20);

    res.json({ users: searchResults });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

// Send friend request
router.post('/requests', async (req, res) => {
  try {
    const senderId = req.user.userId;
    const { receiverId } = req.body;

    if (!receiverId) {
      return res.status(400).json({ error: 'Receiver ID is required' });
    }

    // Check for pending request
    const [existing] = await db.select()
      .from(friendRequests)
      .where(
        and(
          or(
            and(eq(friendRequests.senderId, senderId), eq(friendRequests.receiverId, receiverId)),
            and(eq(friendRequests.senderId, receiverId), eq(friendRequests.receiverId, senderId))
          ),
          eq(friendRequests.status, 'pending')
        )
      )
      .limit(1);

    if (existing) {
      return res.status(400).json({ error: 'Friend request already pending' });
    }

    // Delete any old non-pending requests between these users
    await db.delete(friendRequests)
      .where(
        and(
          or(
            and(eq(friendRequests.senderId, senderId), eq(friendRequests.receiverId, receiverId)),
            and(eq(friendRequests.senderId, receiverId), eq(friendRequests.receiverId, senderId))
          ),
          not(eq(friendRequests.status, 'pending'))
        )
      );

    const [request] = await db.insert(friendRequests).values({
      senderId,
      receiverId,
      status: 'pending'
    }).returning();

    res.status(201).json({ request });
  } catch (error) {
    console.error('Send friend request error:', error);
    res.status(500).json({ error: 'Failed to send friend request' });
  }
});

// Get received friend requests
router.get('/requests/received', async (req, res) => {
  try {
    const userId = req.user.userId;

    const requests = await db.select({
      id: friendRequests.id,
      senderId: friendRequests.senderId,
      senderUsername: users.username,
      createdAt: friendRequests.createdAt
    })
    .from(friendRequests)
    .leftJoin(users, eq(friendRequests.senderId, users.id))
    .where(
      and(
        eq(friendRequests.receiverId, userId),
        eq(friendRequests.status, 'pending')
      )
    );

    res.json({ requests });
  } catch (error) {
    console.error('Get friend requests error:', error);
    res.status(500).json({ error: 'Failed to get friend requests' });
  }
});

// Accept/reject friend request
router.patch('/requests/:id', async (req, res) => {
  try {
    const requestId = parseInt(req.params.id);
    const userId = req.user.userId;
    const { action } = req.body; // 'accept' or 'reject'

    const [request] = await db.select()
      .from(friendRequests)
      .where(eq(friendRequests.id, requestId));

    if (!request || request.receiverId !== userId) {
      return res.status(404).json({ error: 'Friend request not found' });
    }

    if (action === 'accept') {
      // Create friendship
      await db.insert(friendships).values({
        user1Id: Math.min(request.senderId, request.receiverId),
        user2Id: Math.max(request.senderId, request.receiverId)
      });

      // Delete the request after accepting
      await db.delete(friendRequests)
        .where(eq(friendRequests.id, requestId));

      res.json({ message: 'Friend request accepted' });
    } else if (action === 'reject') {
      // Delete the request after rejecting
      await db.delete(friendRequests)
        .where(eq(friendRequests.id, requestId));

      res.json({ message: 'Friend request rejected' });
    } else {
      res.status(400).json({ error: 'Invalid action' });
    }
  } catch (error) {
    console.error('Update friend request error:', error);
    res.status(500).json({ error: 'Failed to update friend request' });
  }
});

// Get friends list
router.get('/friends', async (req, res) => {
  try {
    const userId = req.user.userId;

    const friends = await db.select({
      friendshipId: friendships.id,
      userId: sql`CASE WHEN ${friendships.user1Id} = ${userId} THEN ${friendships.user2Id} ELSE ${friendships.user1Id} END`,
      username: users.username,
      role: users.role,
      createdAt: friendships.createdAt
    })
    .from(friendships)
    .leftJoin(users, sql`${users.id} = CASE WHEN ${friendships.user1Id} = ${userId} THEN ${friendships.user2Id} ELSE ${friendships.user1Id} END`)
    .where(
      or(
        eq(friendships.user1Id, userId),
        eq(friendships.user2Id, userId)
      )
    );

    res.json({ friends });
  } catch (error) {
    console.error('Get friends error:', error);
    res.status(500).json({ error: 'Failed to get friends list' });
  }
});

// Remove friend
router.delete('/friends/:friendshipId', async (req, res) => {
  try {
    const friendshipId = parseInt(req.params.friendshipId);
    const userId = req.user.userId;

    const [friendship] = await db.select()
      .from(friendships)
      .where(eq(friendships.id, friendshipId));

    if (!friendship || (friendship.user1Id !== userId && friendship.user2Id !== userId)) {
      return res.status(404).json({ error: 'Friendship not found' });
    }

    await db.delete(friendships).where(eq(friendships.id, friendshipId));

    res.json({ message: 'Friend removed' });
  } catch (error) {
    console.error('Remove friend error:', error);
    res.status(500).json({ error: 'Failed to remove friend' });
  }
});

module.exports = router;
