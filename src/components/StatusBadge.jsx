export default function StatusBadge({ isActive }) {
  return isActive ? (
    <span className="badge badge-active">Active</span>
  ) : (
    <span className="badge badge-inactive">Inactive</span>
  )
}
