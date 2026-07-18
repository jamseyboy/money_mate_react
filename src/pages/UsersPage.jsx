import { useCallback, useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import UserTable from '../components/UserTable'
import ConfirmModal from '../components/ConfirmModal'
import { fetchAccessToken, fetchUsers, activateUser, deactivateUser, deleteUser } from '../api/usersApi'

export default function UsersPage() {
  const [authStatus, setAuthStatus] = useState('pending') // pending | success | error (OAuth2 token, not the user session)
  const [token, setToken] = useState('')
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [pendingAction, setPendingAction] = useState(null)

  const loadData = useCallback(async () => {
    setError('')
    setAuthStatus('pending')
    setLoadingUsers(true)
    try {
      const accessToken = await fetchAccessToken()
      setToken(accessToken)
      setAuthStatus('success')

      const fetchedUsers = await fetchUsers(accessToken)
      setUsers(fetchedUsers || [])
    } catch (err) {
      setAuthStatus('error')
      setError(err.message)
      setUsers([])
    } finally {
      setLoadingUsers(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const requestAction = (action, username) => setPendingAction({ action, username })
  const closeModal = () => setPendingAction(null)

  const runAction = async () => {
    if (!pendingAction) return
    const { action, username } = pendingAction

    try {
      if (action === 'activate') await activateUser(username)
      else if (action === 'deactivate') await deactivateUser(username)
      else if (action === 'delete') await deleteUser(username)
      await loadData()
    } catch (err) {
      alert(`Failed to ${action} user: ${err.message}`)
    } finally {
      closeModal()
    }
  }

  return (
    <div className="container">
      <Navbar />

      <div className="header-area">
        <h1>All Users Directory Admin Page</h1>
      </div>

      <div className="auth-panel">
        <div className="status-header">
          <span
            className={
              'status-dot ' +
              (authStatus === 'success' ? 'dot-success' : authStatus === 'error' ? 'dot-error' : 'dot-pending')
            }
          />
          <span style={{ color: authStatus === 'success' ? 'var(--success)' : authStatus === 'error' ? 'var(--danger)' : undefined }}>
            {authStatus === 'success' && 'Status: Authenticated'}
            {authStatus === 'error' && 'Status: Authentication Failed'}
            {authStatus === 'pending' && 'Authenticating...'}
          </span>
        </div>
        <div>
          <p style={{ margin: '0 0 4px 0', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>
            BEARER TOKEN
          </p>
          <div className="token-display">
            {authStatus === 'success' ? token : authStatus === 'error' ? 'N/A' : 'Fetching...'}
          </div>
        </div>
      </div>

      {error && <div id="errorBanner">Error: {error}</div>}

      <UserTable
        users={users}
        loadingUsers={loadingUsers}
        error={error}
        onRequestAction={requestAction}
      />

      <ConfirmModal
        action={pendingAction?.action}
        username={pendingAction?.username}
        onCancel={closeModal}
        onConfirm={runAction}
      />
    </div>
  )
}
