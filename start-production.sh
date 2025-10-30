#!/bin/bash
set -e

echo "🚀 Starting FrontLine Benefits Production Server"
echo "📂 Working directory: $(pwd)"
echo "🔍 Node version: $(node --version)"
echo "📦 NPM version: $(npm --version)"

# Verify required files exist
if [ ! -f "server/index.js" ]; then
    echo "❌ Error: server/index.js not found"
    exit 1
fi

if [ ! -f "production-server.js" ]; then
    echo "❌ Error: production-server.js not found"
    exit 1
fi

if [ ! -d "OneVeteran/dist" ]; then
    echo "❌ Error: OneVeteran/dist directory not found. Run 'npm run build' first."
    exit 1
fi

# Start backend API server in the background
echo "📡 Starting backend API server on port 3001..."
node server/index.js &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

# Wait for backend to be ready
echo "⏳ Waiting for backend to start..."
sleep 5

# Check if backend is running
if ps -p $BACKEND_PID > /dev/null 2>&1; then
   echo "✅ Backend API is running (PID: $BACKEND_PID)"
else
   echo "❌ Backend API failed to start"
   exit 1
fi

# Start production frontend server on port 5000
echo "🌐 Starting production web server on port 5000..."
echo "📍 This server will listen on 0.0.0.0:5000"
echo "🏥 Health check endpoint: /health"
exec node production-server.js
