const jwt = require('jsonwebtoken');
const storage = require('./storage');

const JWT_SECRET = process.env.SESSION_SECRET || 'your-secret-key-change-in-production';

// Authentication middleware - requires valid JWT
async function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        code: 'UNAUTHORIZED',
        message: 'Authentication required'
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await storage.getUserById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        code: 'UNAUTHORIZED',
        message: 'User not found'
      });
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        code: 'UNAUTHORIZED',
        message: 'Invalid or expired token'
      });
    }
    
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An error occurred during authentication'
    });
  }
}

// Optional authentication - adds user to request if token is valid, but doesn't require it
async function optionalAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await storage.getUserById(decoded.userId);

      if (user) {
        req.user = {
          id: user.id,
          email: user.email,
          role: user.role
        };
      }
    }

    next();
  } catch (error) {
    // Ignore errors for optional auth
    next();
  }
}

// Role-based authorization middleware
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        code: 'UNAUTHORIZED',
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        code: 'FORBIDDEN',
        message: 'Insufficient permissions'
      });
    }

    next();
  };
}

module.exports = {
  requireAuth,
  optionalAuth,
  requireRole
};
