const { drizzle } = require('drizzle-orm/neon-http');
const { neon } = require('@neondatabase/serverless');
const { blogPosts, blogComments, blogLikes, blogReports, users } = require('../shared/schema');
const { eq, and, desc, lt, sql: drizzleSql } = require('drizzle-orm');

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql);

// Blog Post Operations
async function createPost(userId, content, imageUrls = []) {
  if (imageUrls.length > 4) {
    throw new Error('Maximum 4 images allowed per post');
  }
  
  const [post] = await db.insert(blogPosts).values({
    userId,
    content,
    imageUrls
  }).returning();
  
  return post;
}

async function listPosts({ limit = 20, cursor = null, status = 'active' }) {
  let conditions = [eq(blogPosts.status, status)];
  
  if (cursor) {
    conditions.push(lt(blogPosts.id, cursor));
  }

  const posts = await db.select({
    id: blogPosts.id,
    userId: blogPosts.userId,
    username: users.username,
    content: blogPosts.content,
    imageUrls: blogPosts.imageUrls,
    status: blogPosts.status,
    likesCount: blogPosts.likesCount,
    commentsCount: blogPosts.commentsCount,
    createdAt: blogPosts.createdAt
  })
  .from(blogPosts)
  .leftJoin(users, eq(blogPosts.userId, users.id))
  .where(and(...conditions))
  .orderBy(desc(blogPosts.id))
  .limit(limit + 1);
  
  const hasMore = posts.length > limit;
  const results = hasMore ? posts.slice(0, limit) : posts;
  const nextCursor = hasMore ? results[results.length - 1].id : null;

  return { posts: results, nextCursor };
}

async function getPostById(postId) {
  const [post] = await db.select({
    id: blogPosts.id,
    userId: blogPosts.userId,
    username: users.username,
    content: blogPosts.content,
    imageUrls: blogPosts.imageUrls,
    status: blogPosts.status,
    likesCount: blogPosts.likesCount,
    commentsCount: blogPosts.commentsCount,
    createdAt: blogPosts.createdAt,
    updatedAt: blogPosts.updatedAt
  })
  .from(blogPosts)
  .leftJoin(users, eq(blogPosts.userId, users.id))
  .where(eq(blogPosts.id, postId));
  
  return post;
}

async function deletePost(postId, userId, isAdmin = false) {
  const post = await getPostById(postId);
  
  if (!post) {
    throw new Error('Post not found');
  }
  
  if (!isAdmin && post.userId !== userId) {
    throw new Error('Not authorized to delete this post');
  }
  
  await db.delete(blogPosts).where(eq(blogPosts.id, postId));
  return true;
}

async function updatePostStatus(postId, status) {
  await db.update(blogPosts)
    .set({ status, updatedAt: new Date() })
    .where(eq(blogPosts.id, postId));
}

// Like Operations
async function likePost(postId, userId) {
  try {
    // Try to insert the like (will fail if already exists due to unique constraint)
    await db.insert(blogLikes).values({ postId, userId });
    
    // Only increment if insert succeeded
    await db.update(blogPosts)
      .set({ likesCount: drizzleSql`${blogPosts.likesCount} + 1` })
      .where(eq(blogPosts.id, postId));
      
  } catch (error) {
    // Handle unique constraint violation (already liked - idempotent)
    if (error.code !== '23505') {
      throw error; // Re-throw if it's not a duplicate key error
    }
    // If 23505, continue to return current state (already liked)
  }

  // Return current state
  const post = await getPostById(postId);
  return {
    liked: true,
    likesCount: post.likesCount
  };
}

async function unlikePost(postId, userId) {
  const [existing] = await db.select()
    .from(blogLikes)
    .where(and(
      eq(blogLikes.postId, postId),
      eq(blogLikes.userId, userId)
    ));

  if (!existing) {
    // Not liked, return current state
    const post = await getPostById(postId);
    return {
      liked: false,
      likesCount: post.likesCount
    };
  }

  // Remove like
  await db.delete(blogLikes)
    .where(and(
      eq(blogLikes.postId, postId),
      eq(blogLikes.userId, userId)
    ));

  // Decrement count
  await db.update(blogPosts)
    .set({ likesCount: drizzleSql`GREATEST(${blogPosts.likesCount} - 1, 0)` })
    .where(eq(blogPosts.id, postId));

  const post = await getPostById(postId);
  return {
    liked: false,
    likesCount: post.likesCount
  };
}

async function checkIfUserLikedPost(postId, userId) {
  const [like] = await db.select()
    .from(blogLikes)
    .where(and(
      eq(blogLikes.postId, postId),
      eq(blogLikes.userId, userId)
    ));
  
  return !!like;
}

// Comment Operations
async function createComment(postId, userId, content) {
  const [comment] = await db.insert(blogComments).values({
    postId,
    userId,
    content
  }).returning();

  // Increment comments count
  await db.update(blogPosts)
    .set({ commentsCount: drizzleSql`${blogPosts.commentsCount} + 1` })
    .where(eq(blogPosts.id, postId));

  return comment;
}

async function listComments({ postId, limit = 20, cursor = null }) {
  let conditions = [
    eq(blogComments.postId, postId),
    eq(blogComments.status, 'active')
  ];
  
  if (cursor) {
    conditions.push(lt(blogComments.id, cursor));
  }

  const comments = await db.select({
    id: blogComments.id,
    postId: blogComments.postId,
    userId: blogComments.userId,
    username: users.username,
    content: blogComments.content,
    status: blogComments.status,
    createdAt: blogComments.createdAt
  })
  .from(blogComments)
  .leftJoin(users, eq(blogComments.userId, users.id))
  .where(and(...conditions))
  .orderBy(desc(blogComments.id))
  .limit(limit + 1);
  
  const hasMore = comments.length > limit;
  const results = hasMore ? comments.slice(0, limit) : comments;
  const nextCursor = hasMore ? results[results.length - 1].id : null;

  return { comments: results, nextCursor };
}

async function deleteComment(commentId, userId, isAdmin = false) {
  const [comment] = await db.select()
    .from(blogComments)
    .where(eq(blogComments.id, commentId));

  if (!comment) {
    throw new Error('Comment not found');
  }

  if (!isAdmin && comment.userId !== userId) {
    throw new Error('Not authorized to delete this comment');
  }

  const postId = comment.postId;

  await db.delete(blogComments).where(eq(blogComments.id, commentId));

  // Decrement comments count
  await db.update(blogPosts)
    .set({ commentsCount: drizzleSql`GREATEST(${blogPosts.commentsCount} - 1, 0)` })
    .where(eq(blogPosts.id, postId));

  return true;
}

async function updateCommentStatus(commentId, status) {
  await db.update(blogComments)
    .set({ status })
    .where(eq(blogComments.id, commentId));
}

// Report Operations
async function createReport(reporterUserId, contentType, contentId, reason) {
  const [report] = await db.insert(blogReports).values({
    reporterUserId,
    contentType,
    contentId,
    reason
  }).returning();

  return report;
}

async function listReports({ limit = 20, cursor = null, status = 'pending' }) {
  let conditions = [eq(blogReports.status, status)];
  
  if (cursor) {
    conditions.push(lt(blogReports.id, cursor));
  }

  const reports = await db.select()
    .from(blogReports)
    .where(and(...conditions))
    .orderBy(desc(blogReports.id))
    .limit(limit + 1);
  
  const hasMore = reports.length > limit;
  const results = hasMore ? reports.slice(0, limit) : reports;
  const nextCursor = hasMore ? results[results.length - 1].id : null;

  return { reports: results, nextCursor };
}

async function updateReportStatus(reportId, status, reviewedBy) {
  await db.update(blogReports)
    .set({
      status,
      reviewedAt: new Date(),
      reviewedBy
    })
    .where(eq(blogReports.id, reportId));
}

module.exports = {
  createPost,
  listPosts,
  getPostById,
  deletePost,
  updatePostStatus,
  likePost,
  unlikePost,
  checkIfUserLikedPost,
  createComment,
  listComments,
  deleteComment,
  updateCommentStatus,
  createReport,
  listReports,
  updateReportStatus
};
