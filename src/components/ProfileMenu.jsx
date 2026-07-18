import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProfileMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const initials = (user?.username || '?').slice(0, 2).toUpperCase()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="profile-menu">
      <div className="profile-icon" title={user?.username || 'Account'}>
        {initials}
      </div>

      {/* Only reachable/visible via :hover on .profile-menu (see App.css) */}
      <div className="profile-dropdown">
        <div className="profile-dropdown-header">
          <strong>{user?.username}</strong>
          {user?.is_superuser && <span className="badge badge-active navbar-badge">superuser</span>}
        </div>

        <Link to="/profile" className="profile-dropdown-link">Edit Profile</Link>
        <Link to="/settings" className="profile-dropdown-link">Settings</Link>
        <Link to="/workbooks" className="profile-dropdown-link">Workbooks</Link>
        {user?.is_superuser && (
          <Link to="/users" className="profile-dropdown-link">User Admin</Link>
        )}

        <div className="profile-dropdown-divider" />

        <button className="profile-dropdown-link profile-dropdown-logout" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </div>
  )
}
