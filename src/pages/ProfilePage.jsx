import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// ASSUMPTION: there's no profile-update endpoint yet. This page reads the
// already-loaded session user and gives you a form shell to wire up once a
// backend endpoint (e.g. PUT /api/ninja/user/update_profile) exists.
export default function ProfilePage() {
  const { user } = useAuth()

  return (
    <div className="container">
      <div className="header-area">
        <h1>Edit Profile</h1>
        <Link className="back-link" to="/workbooks">← Back to workbooks</Link>
      </div>

      <div className="auth-panel">
        <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)' }}>
          Signed in as <strong>{user?.username}</strong>
        </p>
      </div>

      <label className="field-label">Username</label>
      <input className="field-input" defaultValue={user?.username || ''} disabled />

      <label className="field-label">Email</label>
      <input className="field-input" defaultValue={user?.email || ''} placeholder="you@example.com" />

      <button className="btn btn-primary" disabled title="Wire this up once a profile-update endpoint exists">
        Save changes
      </button>
    </div>
  )
}
