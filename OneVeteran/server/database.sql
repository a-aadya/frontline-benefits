-- OneVeteran Database Schema

-- Users table with Veteran ID verification
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  veteran_id VARCHAR(20) UNIQUE NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
);

-- Benefits categories
CREATE TABLE IF NOT EXISTS benefit_categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(50),
  description TEXT
);

-- Veteran benefits
CREATE TABLE IF NOT EXISTS benefits (
  id SERIAL PRIMARY KEY,
  category_id INTEGER REFERENCES benefit_categories(id),
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  provider VARCHAR(200),
  discount_amount VARCHAR(100),
  location VARCHAR(100),
  website_url TEXT,
  phone VARCHAR(20),
  requirements TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User bookmarked benefits
CREATE TABLE IF NOT EXISTS user_benefit_bookmarks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  benefit_id INTEGER REFERENCES benefits(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, benefit_id)
);

-- Community chat messages
CREATE TABLE IF NOT EXISTS chat_messages (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Chat message likes
CREATE TABLE IF NOT EXISTS message_likes (
  id SERIAL PRIMARY KEY,
  message_id INTEGER REFERENCES chat_messages(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(message_id, user_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_veteran_id ON users(veteran_id);
CREATE INDEX IF NOT EXISTS idx_benefits_category ON benefits(category_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created ON chat_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_bookmarks_user ON user_benefit_bookmarks(user_id);
