require('dotenv').config();
const express = require('express');
const cors = require('cors');
const api = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true }));
app.use(express.json());
app.use('/api', api);

app.get('/', (req, res) => {
  res.json({ message: 'Kamel backend is running. Use /api/health and /api/health/db to test.' });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
