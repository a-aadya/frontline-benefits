const express = require('express');
const path = require('path');
const fs = require('fs');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 5000;

// Health check endpoint for Replit Autoscale
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Proxy API requests to backend server
app.use('/api', createProxyMiddleware({
  target: 'http://localhost:3001',
  changeOrigin: true,
  onError: (err, req, res) => {
    console.error('Proxy error:', err);
    res.status(500).json({ error: 'Backend service unavailable' });
  }
}));

// Serve Expo web build static files
const webBuildPath = path.join(__dirname, 'OneVeteran', 'dist');

// Check if build directory exists
if (!fs.existsSync(webBuildPath)) {
  console.error(`❌ Build directory not found: ${webBuildPath}`);
  console.error('Please run "npm run build" before starting the production server');
}

app.use(express.static(webBuildPath));

// Fallback to index.html for client-side routing
app.get('*', (req, res) => {
  const indexPath = path.join(webBuildPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(500).send('Application not built. Please run the build command first.');
  }
});

// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Production server running on port ${PORT}`);
  console.log(`📱 Serving FrontLine Benefits app`);
  console.log(`🔗 Health check available at /health`);
  console.log(`📂 Serving from: ${webBuildPath}`);
});
