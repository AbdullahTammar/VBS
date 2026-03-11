/**
 * Run once to create the 2 tables on your VPS database.
 * Usage: npm run init-db
 */
const { pool } = require('./pool');
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const initSQL = `
-- Table 1: users
CREATE TABLE IF NOT EXISTS users (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(255) NOT NULL,
  email      VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 2: posts (references users)
CREATE TABLE IF NOT EXISTS posts (
  id         SERIAL PRIMARY KEY,
  title      VARCHAR(255) NOT NULL,
  content    TEXT,
  user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Optional: seed one user and one post for testing
INSERT INTO users (name, email) VALUES ('Test User', 'test@example.com')
ON CONFLICT (email) DO NOTHING;

INSERT INTO posts (title, content, user_id)
SELECT 'Welcome', 'Database connected successfully.', id FROM users WHERE email = 'test@example.com'
AND NOT EXISTS (SELECT 1 FROM posts LIMIT 1)
LIMIT 1;
`;

async function init() {
  const client = await pool.connect();
  try {
    await client.query(initSQL);
    console.log('Database initialized: tables users and posts are ready.');
  } catch (err) {
    console.error('Init failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

init();
