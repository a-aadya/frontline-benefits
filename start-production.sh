#!/bin/bash

echo "🚀 Starting FrontLine Benefits Production Server"

# Start backend API server in the background
echo "📡 Starting backend API server on port 3001..."
node server/index.js &
BACKEND_PID=$!

# Wait for backend to be ready
echo "⏳ Waiting for backend to start..."
sleep 3

# Check if backend is running
if ps -p $BACKEND_PID > /dev/null; then
   echo "✅ Backend API is running (PID: $BACKEND_PID)"
else
   echo "❌ Backend API failed to start"
   exit 1
fi

# Start production frontend server on port 5000
echo "🌐 Starting production web server on port 5000..."
exec node production-server.js
