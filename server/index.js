const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.SESSION_SECRET || 'your-secret-key-change-in-production';

// Enable trust proxy for rate limiting
app.set('trust proxy', 1);

app.use(cors());
app.use(express.json());

// Import storage functions
const storage = require('./storage');

// Import blog routes and middleware
const blogRoutes = require('./blog-routes');
const connectRoutes = require('./connect-routes');
const { requireAuth, optionalAuth } = require('./blog-auth-middleware');

// Mount blog API with authentication middleware
app.use('/api/blog', (req, res, next) => {
  // Apply optional auth to GET endpoints, required auth to others
  if (req.method === 'GET' && !req.path.startsWith('/reports')) {
    return optionalAuth(req, res, next);
  }
  requireAuth(req, res, next);
}, blogRoutes);

// Mount connect API with authentication
app.use('/api/connect', requireAuth, connectRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'OneVeteran API is running' });
});

// Signup endpoint
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { username, email, password, veteranId, firstName, lastName } = req.body;

    console.log('📝 Signup request:', { username, email });

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }

    // Check if user already exists
    const existingUser = await storage.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const newUser = await storage.createUser({
      username,
      email,
      passwordHash,
      veteranId: veteranId || null,
      firstName: firstName || null,
      lastName: lastName || null
    });

    console.log('✅ User created:', newUser.email);

    // Generate JWT token
    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    // Return user data (without password hash)
    const { passwordHash: _, ...userWithoutPassword } = newUser;
    
    res.status(201).json({
      user: userWithoutPassword,
      token
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'An error occurred during signup' });
  }
});

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('🔐 Login request:', email);

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = await storage.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Update last login
    await storage.updateLastLogin(user.id);

    console.log('✅ User logged in:', user.email);

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    // Return user data (without password hash)
    const { passwordHash: _, ...userWithoutPassword } = user;
    
    res.json({
      user: userWithoutPassword,
      token
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'An error occurred during login' });
  }
});

// Verify token endpoint (for auto-login)
app.get('/api/auth/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await storage.getUserById(decoded.userId);

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    const { passwordHash: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });

  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

// Profile endpoints
app.get('/api/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const profile = await storage.getProfileByUserId(decoded.userId);

    if (!profile) {
      return res.json({ profile: null });
    }

    res.json({ profile });

  } catch (error) {
    console.error('Get profile error:', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    res.status(500).json({ error: 'An error occurred while fetching profile' });
  }
});

app.post('/api/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const { 
      name, age, gender, yearsOfService, serviceType,
      responderRoles, responderState, responderAgency, 
      isVolunteer, responderYears, hasFamilyEligibility 
    } = req.body;

    console.log('👤 Profile update request:', { userId: decoded.userId, name });

    // Check if profile exists
    const existingProfile = await storage.getProfileByUserId(decoded.userId);

    let profile;
    if (existingProfile) {
      // Update existing profile
      profile = await storage.updateProfile(decoded.userId, {
        name,
        age,
        gender,
        yearsOfService,
        serviceType,
        responderRoles,
        responderState,
        responderAgency,
        isVolunteer,
        responderYears,
        hasFamilyEligibility
      });
      console.log('✅ Profile updated:', decoded.userId);
    } else {
      // Create new profile
      profile = await storage.createProfile({
        userId: decoded.userId,
        name,
        age,
        gender,
        yearsOfService,
        serviceType,
        responderRoles,
        responderState,
        responderAgency,
        isVolunteer,
        responderYears,
        hasFamilyEligibility
      });
      console.log('✅ Profile created:', decoded.userId);
    }

    res.json({ profile });

  } catch (error) {
    console.error('Save profile error:', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    res.status(500).json({ error: 'An error occurred while saving profile' });
  }
});

// Resources endpoints
app.get('/api/resources', async (req, res) => {
  try {
    const { roles, states, familyEligible, category, veteranEligible } = req.query;
    
    // Convert query parameters to arrays (Express gives us string or array)
    const rolesArray = roles ? (Array.isArray(roles) ? roles : [roles]) : undefined;
    const statesArray = states ? (Array.isArray(states) ? states : [states]) : undefined;
    
    const resources = await storage.searchResources({
      roles: rolesArray,
      states: statesArray,
      familyEligible: familyEligible === 'true',
      category,
      veteranEligible: veteranEligible === 'true'
    });

    res.json({ resources });
  } catch (error) {
    console.error('Search resources error:', error);
    res.status(500).json({ error: 'An error occurred while searching resources' });
  }
});

app.get('/api/resources/:id', async (req, res) => {
  try {
    const resource = await storage.getResourceById(parseInt(req.params.id));
    
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }

    res.json({ resource });
  } catch (error) {
    console.error('Get resource error:', error);
    res.status(500).json({ error: 'An error occurred while fetching resource' });
  }
});

// Run Cards endpoints
app.get('/api/runcards', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const runCards = await storage.getRunCardsByUserId(decoded.userId);

    res.json({ runCards });
  } catch (error) {
    console.error('Get run cards error:', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    res.status(500).json({ error: 'An error occurred while fetching run cards' });
  }
});

app.post('/api/runcards', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const { resourceId, steps } = req.body;

    const runCard = await storage.createRunCard({
      userId: decoded.userId,
      resourceId,
      steps
    });

    res.status(201).json({ runCard });
  } catch (error) {
    console.error('Create run card error:', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    res.status(500).json({ error: 'An error occurred while creating run card' });
  }
});

app.patch('/api/runcards/:id', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const { status, steps } = req.body;

    const runCard = await storage.updateRunCard(parseInt(req.params.id), {
      status,
      steps
    });

    res.json({ runCard });
  } catch (error) {
    console.error('Update run card error:', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    res.status(500).json({ error: 'An error occurred while updating run card' });
  }
});

// Locker endpoints
app.get('/api/locker', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const entries = await storage.getLockerEntriesByUserId(decoded.userId);

    res.json({ entries });
  } catch (error) {
    console.error('Get locker entries error:', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    res.status(500).json({ error: 'An error occurred while fetching locker entries' });
  }
});

app.post('/api/locker', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const { date, entryType, exposure, notes, photoPath } = req.body;

    const entry = await storage.createLockerEntry({
      userId: decoded.userId,
      date: new Date(date),
      entryType,
      exposure,
      notes,
      photoPath
    });

    res.status(201).json({ entry });
  } catch (error) {
    console.error('Create locker entry error:', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    res.status(500).json({ error: 'An error occurred while creating locker entry' });
  }
});

app.delete('/api/locker/:id', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    await storage.deleteLockerEntry(parseInt(req.params.id), decoded.userId);

    res.json({ success: true });
  } catch (error) {
    console.error('Delete locker entry error:', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    res.status(500).json({ error: 'An error occurred while deleting locker entry' });
  }
});

// Reply endpoints
app.get('/api/posts/:postId/replies', async (req, res) => {
  try {
    const postId = parseInt(req.params.postId);
    const replies = await storage.getRepliesForPost(postId);
    
    // Get user info for each reply
    const repliesWithUsers = await Promise.all(replies.map(async (reply) => {
      const user = await storage.getUserById(reply.userId);
      return {
        ...reply,
        username: user?.username || 'Unknown User'
      };
    }));

    res.json({ replies: repliesWithUsers });
  } catch (error) {
    console.error('Get replies error:', error);
    res.status(500).json({ error: 'An error occurred while fetching replies' });
  }
});

app.post('/api/posts/:postId/replies', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const postId = parseInt(req.params.postId);
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Reply content is required' });
    }

    const reply = await storage.createReply(postId, decoded.userId, content);
    
    // Get user info for the reply
    const user = await storage.getUserById(decoded.userId);
    const replyWithUser = {
      ...reply,
      username: user?.username || 'Unknown User'
    };

    res.status(201).json({ reply: replyWithUser });
  } catch (error) {
    console.error('Create reply error:', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    res.status(500).json({ error: 'An error occurred while creating reply' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 OneVeteran API server running on port ${PORT}`);
});
