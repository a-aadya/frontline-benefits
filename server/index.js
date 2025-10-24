const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.SESSION_SECRET || 'your-secret-key-change-in-production';

app.use(cors());
app.use(express.json());

// Import storage functions
const storage = require('./storage');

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
    const { name, age, gender, yearsOfService, serviceType } = req.body;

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
        serviceType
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
        serviceType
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

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 OneVeteran API server running on port ${PORT}`);
});
