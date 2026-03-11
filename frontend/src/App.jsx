import { useState, useEffect } from 'react';

const API = '/api';

function App() {
  const [backend, setBackend] = useState(null);
  const [database, setDatabase] = useState(null);
  const [users, setUsers] = useState(null);
  const [posts, setPosts] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        const [healthRes, dbRes, usersRes, postsRes] = await Promise.all([
          fetch(`${API}/health`),
          fetch(`${API}/health/db`),
          fetch(`${API}/users`),
          fetch(`${API}/posts`),
        ]);

        if (cancelled) return;
        setBackend(healthRes.ok ? { ok: true } : { ok: false });
        setDatabase(dbRes.ok ? { ok: true } : { ok: false, message: (await dbRes.json()).message });
        setUsers(usersRes.ok ? await usersRes.json() : []);
        setPosts(postsRes.ok ? await postsRes.json() : []);
      } catch (err) {
        if (!cancelled) {
          setBackend({ ok: false });
          setDatabase({ ok: false, message: err.message });
          setUsers([]);
          setPosts([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    check();
    return () => { cancelled = true; };
  }, []);

  const refetch = () => {
    setLoading(true);
    setBackend(null);
    setDatabase(null);
    setUsers(null);
    setPosts(null);
    setTimeout(() => window.location.reload(), 100);
  };

  return (
    <div className="app">
      <h1>Kamel – VPS connection test</h1>
      <p className="subtitle">Frontend → Backend → Database</p>

      <div className="cards">
        <div className="card">
          <h2>Backend (Node.js)</h2>
          {loading && backend === null ? (
            <span className="status pending">Checking…</span>
          ) : backend?.ok ? (
            <span className="status ok">Connected</span>
          ) : (
            <span className="status error">Not reachable</span>
          )}
        </div>

        <div className="card">
          <h2>Database (PostgreSQL)</h2>
          {loading && database === null ? (
            <span className="status pending">Checking…</span>
          ) : database?.ok ? (
            <span className="status ok">Connected</span>
          ) : (
            <span className="status error">
              Error {database?.message ? `– ${database.message}` : ''}
            </span>
          )}
        </div>

        <div className="card">
          <h2>Table 1: Users</h2>
          {users === null ? (
            <span className="status pending">Loading…</span>
          ) : users.length === 0 ? (
            <p className="empty">No users. Run <code>npm run init-db</code> in backend.</p>
          ) : (
            <ul>
              {users.map((u) => (
                <li key={u.id}>{u.name} — {u.email}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <h2>Table 2: Posts</h2>
          {posts === null ? (
            <span className="status pending">Loading…</span>
          ) : posts.length === 0 ? (
            <p className="empty">No posts yet.</p>
          ) : (
            <ul>
              {posts.map((p) => (
                <li key={p.id}><strong>{p.title}</strong> — {p.author || '—'} — {p.content}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <button type="button" className="btn" onClick={refetch} disabled={loading}>
        Refresh
      </button>
    </div>
  );
}

export default App;
