require('dotenv').config();
const express = require('express');
const cors = require('cors');
const api = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true }));
app.use(express.json());
app.use('/api', api);

// Serve frontend static files in production (when built by Docker)
const path = require('path');
const fs = require('fs');
const publicDir = path.join(__dirname, '..', 'public');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(publicDir, 'index.html'), (err) => {
      if (err) res.status(404).json({ message: 'Not found' });
    });
  });
} else {
  app.get('/', (req, res) => {
    res.json({ message: 'Kamel backend is running. Use /api/health and /api/health/db to test.' });
  });
}

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
