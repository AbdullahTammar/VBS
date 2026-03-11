const express = require('express');
const { pool } = require('../db/pool');

const router = express.Router();

/** Health check (no DB) */
router.get('/health', (req, res) => {
  res.json({ ok: true, service: 'backend', timestamp: new Date().toISOString() });
});

/** Check DB connection */
router.get('/health/db', async (req, res) => {
  try {
    const r = await pool.query('SELECT 1 as ok');
    res.json({ ok: true, database: 'connected', result: r.rows[0] });
  } catch (err) {
    res.status(503).json({ ok: false, database: 'error', message: err.message });
  }
});

/** Get users (Table 1) */
router.get('/users', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, name, email, created_at FROM users ORDER BY id');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** Get posts with user name (Table 2 + join) */
router.get('/posts', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT p.id, p.title, p.content, p.created_at, u.name as author
      FROM posts p
      LEFT JOIN users u ON p.user_id = u.id
      ORDER BY p.id
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
