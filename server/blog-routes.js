const express = require('express');
const rateLimit = require('express-rate-limit');
const profanityFilter = require('./profanity-filter');
const crypto = require('crypto');
const blogStorage = require('./blog-storage');

const router = express.Router();

// Object storage - lazy load to avoid init errors
let objectStorage = null;
function getObjectStorage() {
  if (!objectStorage) {
    const { Client } = require('@replit/object-storage');
    objectStorage = new Client();
  }
  return objectStorage;
}

// Rate limiters
const writeRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 requests per window
  message: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

const readRateLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60, // 60 requests per window
  message: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Moderation helper
function moderateContent(text) {
  const hasProfanity = profanityFilter.isProfane(text);
  const cleanText = profanityFilter.clean(text);
  
  return {
    hasProfanity,
    cleanText,
    shouldHide: hasProfanity
  };
}

// Logging helper
function logModerationAction(action, userId, contentType, contentId, reason) {
  console.log(`[MODERATION] ${new Date().toISOString()} - ${action}`, {
    userId,
    contentType,
    contentId,
    reason
  });
}

// ============ POST ENDPOINTS ============

// Create post
router.post('/posts', writeRateLimit, async (req, res) => {
  try {
    const { content, imageUrls = [] } = req.body;
    const userId = req.user.id;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Content is required'
      });
    }

    if (content.length > 1000) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Content must be 1000 characters or less'
      });
    }

    if (!Array.isArray(imageUrls) || imageUrls.length > 4) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Maximum 4 images allowed'
      });
    }

    // Moderate content
    const moderation = moderateContent(content);
    
    const post = await blogStorage.createPost(userId, content.trim(), imageUrls);

    if (moderation.shouldHide) {
      await blogStorage.updatePostStatus(post.id, 'hidden');
      logModerationAction('POST_HIDDEN', userId, 'post', post.id, 'profanity_detected');
      
      return res.status(201).json({
        ...post,
        status: 'hidden',
        moderationNote: 'Content flagged for review'
      });
    }

    res.status(201).json(post);
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An error occurred while creating the post'
    });
  }
});

// List posts (with pagination)
router.get('/posts', readRateLimit, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const cursor = req.query.cursor ? parseInt(req.query.cursor) : null;

    if (limit > 100) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Limit cannot exceed 100'
      });
    }

    const { posts, nextCursor } = await blogStorage.listPosts({ limit, cursor });

    // Add viewerHasLiked for each post
    const postsWithLikeStatus = await Promise.all(posts.map(async (post) => {
      const viewerHasLiked = req.user ? 
        await blogStorage.checkIfUserLikedPost(post.id, req.user.id) : 
        false;
      
      return {
        ...post,
        viewerHasLiked
      };
    }));

    res.json({
      posts: postsWithLikeStatus,
      nextCursor
    });
  } catch (error) {
    console.error('List posts error:', error);
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An error occurred while fetching posts'
    });
  }
});

// Get single post
router.get('/posts/:postId', readRateLimit, async (req, res) => {
  try {
    const postId = parseInt(req.params.postId);
    const post = await blogStorage.getPostById(postId);

    if (!post) {
      return res.status(404).json({
        code: 'NOT_FOUND',
        message: 'Post not found'
      });
    }

    const viewerHasLiked = req.user ? 
      await blogStorage.checkIfUserLikedPost(postId, req.user.id) : 
      false;

    res.json({
      ...post,
      viewerHasLiked
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An error occurred while fetching the post'
    });
  }
});

// Delete post
router.delete('/posts/:postId', writeRateLimit, async (req, res) => {
  try {
    const postId = parseInt(req.params.postId);
    const userId = req.user.id;
    const isAdmin = req.user.role === 'admin';

    await blogStorage.deletePost(postId, userId, isAdmin);

    res.status(204).send();
  } catch (error) {
    if (error.message === 'Post not found') {
      return res.status(404).json({
        code: 'NOT_FOUND',
        message: 'Post not found'
      });
    }
    
    if (error.message === 'Not authorized to delete this post') {
      return res.status(403).json({
        code: 'FORBIDDEN',
        message: 'You are not authorized to delete this post'
      });
    }

    console.error('Delete post error:', error);
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An error occurred while deleting the post'
    });
  }
});

// ============ LIKE ENDPOINTS ============

// Like post
router.post('/posts/:postId/like', writeRateLimit, async (req, res) => {
  try {
    const postId = parseInt(req.params.postId);
    const userId = req.user.id;

    const result = await blogStorage.likePost(postId, userId);

    res.json({
      likesCount: result.likesCount,
      viewerHasLiked: true
    });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An error occurred while liking the post'
    });
  }
});

// Unlike post
router.delete('/posts/:postId/like', writeRateLimit, async (req, res) => {
  try {
    const postId = parseInt(req.params.postId);
    const userId = req.user.id;

    const result = await blogStorage.unlikePost(postId, userId);

    res.json({
      likesCount: result.likesCount,
      viewerHasLiked: false
    });
  } catch (error) {
    console.error('Unlike post error:', error);
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An error occurred while unliking the post'
    });
  }
});

// ============ COMMENT ENDPOINTS ============

// Create comment
router.post('/posts/:postId/comments', writeRateLimit, async (req, res) => {
  try {
    const postId = parseInt(req.params.postId);
    const userId = req.user.id;
    const { content } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Comment content is required'
      });
    }

    if (content.length > 500) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Comment must be 500 characters or less'
      });
    }

    // Moderate content
    const moderation = moderateContent(content);

    const comment = await blogStorage.createComment(postId, userId, content.trim());

    if (moderation.shouldHide) {
      await blogStorage.updateCommentStatus(comment.id, 'hidden');
      logModerationAction('COMMENT_HIDDEN', userId, 'comment', comment.id, 'profanity_detected');
      
      return res.status(201).json({
        ...comment,
        status: 'hidden',
        moderationNote: 'Content flagged for review'
      });
    }

    res.status(201).json(comment);
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An error occurred while creating the comment'
    });
  }
});

// List comments
router.get('/posts/:postId/comments', readRateLimit, async (req, res) => {
  try {
    const postId = parseInt(req.params.postId);
    const limit = parseInt(req.query.limit) || 20;
    const cursor = req.query.cursor ? parseInt(req.query.cursor) : null;

    if (limit > 100) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Limit cannot exceed 100'
      });
    }

    const { comments, nextCursor } = await blogStorage.listComments({
      postId,
      limit,
      cursor
    });

    res.json({
      comments,
      nextCursor
    });
  } catch (error) {
    console.error('List comments error:', error);
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An error occurred while fetching comments'
    });
  }
});

// Delete comment
router.delete('/comments/:commentId', writeRateLimit, async (req, res) => {
  try {
    const commentId = parseInt(req.params.commentId);
    const userId = req.user.id;
    const isAdmin = req.user.role === 'admin';

    await blogStorage.deleteComment(commentId, userId, isAdmin);

    res.status(204).send();
  } catch (error) {
    if (error.message === 'Comment not found') {
      return res.status(404).json({
        code: 'NOT_FOUND',
        message: 'Comment not found'
      });
    }
    
    if (error.message === 'Not authorized to delete this comment') {
      return res.status(403).json({
        code: 'FORBIDDEN',
        message: 'You are not authorized to delete this comment'
      });
    }

    console.error('Delete comment error:', error);
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An error occurred while deleting the comment'
    });
  }
});

// ============ REPORT ENDPOINT ============

// Report content
router.post('/reports', writeRateLimit, async (req, res) => {
  try {
    const { contentType, contentId, reason } = req.body;
    const reporterUserId = req.user.id;

    if (!['post', 'comment'].includes(contentType)) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Invalid content type. Must be "post" or "comment"'
      });
    }

    if (!contentId || !reason || reason.trim().length === 0) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Content ID and reason are required'
      });
    }

    const report = await blogStorage.createReport(
      reporterUserId,
      contentType,
      contentId,
      reason.trim()
    );

    logModerationAction('REPORT_CREATED', reporterUserId, contentType, contentId, reason);

    res.status(201).json(report);
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An error occurred while creating the report'
    });
  }
});

// ============ UPLOAD ENDPOINT ============

// Pre-signed upload
router.post('/uploads/presigned', writeRateLimit, async (req, res) => {
  try {
    const { filename, contentType } = req.body;

    if (!filename) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Filename is required'
      });
    }

    // Validate content type is an image
    if (!contentType || !contentType.startsWith('image/')) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Only image uploads are supported'
      });
    }

    // Generate unique filename
    const uniqueId = crypto.randomBytes(16).toString('hex');
    const extension = filename.split('.').pop();
    const objectKey = `uploads/${req.user.id}/${uniqueId}.${extension}`;

    // For object storage, we'll use a direct upload approach
    // The mobile app will POST the file to /uploads/complete with the objectKey
    
    res.json({
      uploadUrl: `${req.protocol}://${req.get('host')}/api/blog/uploads/complete`,
      fileUrl: `${req.protocol}://${req.get('host')}/api/blog/uploads/${objectKey}`,
      objectKey,
      method: 'POST'
    });
  } catch (error) {
    console.error('Generate presigned URL error:', error);
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An error occurred while generating upload URL'
    });
  }
});

// Complete upload
router.post('/uploads/complete', writeRateLimit, async (req, res) => {
  try {
    const { objectKey, fileData } = req.body;

    if (!objectKey || !fileData) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Object key and file data are required'
      });
    }

    // Store in object storage
    try {
      const storage = getObjectStorage();
      const buffer = Buffer.from(fileData, 'base64');
      await storage.uploadFromBytes(objectKey, buffer);
      res.json({ success: true });
    } catch (storageError) {
      console.error('Object storage error:', storageError);
      // Fallback: return success but log warning
      console.warn('Object storage not configured, uploads will not be persisted');
      res.json({ success: true, warning: 'Storage not configured' });
    }
  } catch (error) {
    console.error('Complete upload error:', error);
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An error occurred while completing the upload'
    });
  }
});

// Serve uploaded files
router.get('/uploads/:userId/:filename', async (req, res) => {
  try {
    const objectKey = `uploads/${req.params.userId}/${req.params.filename}`;
    
    try {
      const storage = getObjectStorage();
      const file = await storage.downloadAsBytes(objectKey);
      res.set('Content-Type', 'image/jpeg'); // Default, could be determined from extension
      res.send(file);
    } catch (storageError) {
      console.error('Object storage error:', storageError);
      res.status(503).json({
        code: 'SERVICE_UNAVAILABLE',
        message: 'File storage not configured'
      });
    }
  } catch (error) {
    console.error('Serve file error:', error);
    res.status(404).json({
      code: 'NOT_FOUND',
      message: 'File not found'
    });
  }
});

module.exports = router;
