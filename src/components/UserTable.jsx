import StatusBadge from './StatusBadge'

// Note: the backend response includes the hashed password field, but it is
// stripped out in api/usersApi.js before it ever reaches this component —
// intentionally not rendered here.
export default function UserTable({ users, loadingUsers, error, onRequestAction }) {
  return (
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Username</th>
          <th>Email</th>
          <th>Phone</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {loadingUsers && (
          <tr>
            <td colSpan={6} className="loading">Loading users...</td>
          </tr>
        )}

        {!loadingUsers && error && (
          <tr>
            <td colSpan={6} style={{ textAlign: 'center', color: '#EF4444', padding: 40 }}>
              Failed to load data. See error above.
            </td>
          </tr>
        )}

        {!loadingUsers && !error && users.length === 0 && (
          <tr>
            <td colSpan={6} style={{ textAlign: 'center', color: '#6B7280', padding: 40 }}>
              No users found.
            </td>
          </tr>
        )}

        {!loadingUsers && !error && users.map((user) => (
          <tr key={user.id}>
            <td><strong>{user.id}</strong></td>
            <td>{user.username}</td>
            <td>{user.email}</td>
            <td>{user.phone || 'N/A'}</td>
            <td><StatusBadge isActive={user.is_active} /></td>
            <td>
              {user.is_active ? (
                <button className="btn btn-warning" onClick={() => onRequestAction('deactivate', user.username)}>
                  Deactivate
                </button>
              ) : (
                <button className="btn btn-success" onClick={() => onRequestAction('activate', user.username)}>
                  Activate
                </button>
              )}
              <button className="btn btn-danger" onClick={() => onRequestAction('delete', user.username)}>
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
