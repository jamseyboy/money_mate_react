export default function ConfirmModal({ action, username, onCancel, onConfirm }) {
  if (!action) return null

  const copy = {
    activate: {
      title: 'Activate User',
      message: `Are you sure you want to activate ${username}? They will be able to log in again.`,
      btnClass: 'btn btn-success',
      btnText: 'Yes, Activate',
    },
    deactivate: {
      title: 'Deactivate User',
      message: `Are you sure you want to deactivate ${username}? They will no longer be able to log in.`,
      btnClass: 'btn btn-warning',
      btnText: 'Yes, Deactivate',
    },
    delete: {
      title: 'Delete User',
      message: `Are you sure you want to permanently delete ${username}? This cannot be undone.`,
      btnClass: 'btn btn-danger',
      btnText: 'Yes, Delete',
    },
  }[action]

  return (
    <div className="modal-overlay active" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="modal-box">
        <h2 className="modal-title">{copy.title}</h2>
        <p className="modal-message">{copy.message}</p>
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button className={copy.btnClass} onClick={onConfirm}>{copy.btnText}</button>
        </div>
      </div>
    </div>
  )
}
