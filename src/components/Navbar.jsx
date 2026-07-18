import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="navbar">
      <div className="navbar-user">
        Signed in as <strong>{user?.username}</strong>
        {user?.is_superuser && <span className="badge badge-active navbar-badge">superuser</span>}
      </div>
      <button className="btn btn-secondary" onClick={handleLogout}>Log out</button>
    </div>
  )
}
