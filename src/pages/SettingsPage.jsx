import { Link } from 'react-router-dom'

// ASSUMPTION: placeholder — add real preferences here once you decide what's
// configurable (currency, date format, default workbook, etc.).
export default function SettingsPage() {
  return (
    <div className="container">
      <div className="header-area">
        <h1>Settings</h1>
        <Link className="back-link" to="/workbooks">← Back to workbooks</Link>
      </div>
      <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
        Nothing to configure yet — this is a placeholder page for future preferences.
      </p>
    </div>
  )
}
