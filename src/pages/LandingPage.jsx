import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// This is the "/" route. It never renders real content itself — it just
// waits for the session check (triggered in AuthProvider) to resolve, then
// redirects to the dashboard or the login page.
export default function LandingPage() {
  const { status } = useAuth()

  if (status === 'checking') {
    return <div className="full-page-loading">Checking session...</div>
  }

  return <Navigate to={status === 'authenticated' ? '/workbooks' : '/login'} replace />
}
