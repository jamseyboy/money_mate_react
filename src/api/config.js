// ---- OAuth2 client-credentials config ----
// Used only for the machine-to-machine "get_all_users" admin listing call.
// This is NOT the same thing as a logged-in user session (see AUTH_ENDPOINTS below).
export const OAUTH_CONFIG = {
  clientId: import.meta.env.VITE_CLIENT_ID || '',
  clientSecret: import.meta.env.VITE_CLIENT_SECRET || '',
  tokenUrl: import.meta.env.VITE_TOKEN_URL || '',
  apiUrl: import.meta.env.VITE_API_URL || '',
}

// Base URL of the Django backend. The React dev server runs on a different
// port (5173), so every backend call needs an absolute URL rather than a
// relative path.
export const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL || ''

// ---- Session / user-login endpoints ----
// ASSUMPTION: these paths don't exist in your backend yet — adjust to match
// whatever views you add to `loginModule`. The shapes this frontend expects:
//
//   GET  AUTH_ENDPOINTS.session
//        -> 200 { "data": { ...UserModel fields... } }  if session cookie is valid
//        -> 401/403                                      if not logged in
//
//   POST AUTH_ENDPOINTS.login   body: { username, password }
//        -> 200 { "data": { ...UserModel fields... } }   on success, and sets
//           the `sessionid` cookie via django.contrib.auth.login(request, user)
//        -> 400/401 { "detail": "..." }                  on bad credentials
//
//   POST AUTH_ENDPOINTS.logout
//        -> 200                                          clears the session
//
//   GET  AUTH_ENDPOINTS.csrf (optional)
//        -> any view decorated with @ensure_csrf_cookie, just to guarantee the
//           `csrftoken` cookie exists before the first POST
export const AUTH_ENDPOINTS = {
  session: `${BACKEND_BASE_URL}/api/ninja/user/session`,
  login: `${BACKEND_BASE_URL}/api/ninja/user/login`,
  logout: `${BACKEND_BASE_URL}/api/ninja/user/logout`,
  csrf: `${BACKEND_BASE_URL}/api/ninja/user/csrf`,
}

// Admin user-management action endpoints (unchanged from before)
export const USER_ACTION_ENDPOINTS = {
  activate: `${BACKEND_BASE_URL}/api/ninja/user/activate_user`,
  deactivate: `${BACKEND_BASE_URL}/api/ninja/user/deactivate_user`,
  getUser: (username) =>`${BACKEND_BASE_URL}/api/ninja/user/user_detail/${username}`,
  remove: (username) => `${BACKEND_BASE_URL}/api/ninja/user/remove_user/${username}`,
}

// ---- Workbook endpoints ----
// ASSUMPTION: same as AUTH_ENDPOINTS above, these paths don't exist in your
// backend yet — adjust to match whatever views you add (e.g. a `workbookModule`
// alongside `loginModule`). The shapes this frontend expects:
//
//   GET    WORKBOOK_ENDPOINTS.list
//          -> 200 { "data": [ { id, name, opening_balance, target_expense,
//                     closing_balance, closing_target, date_modified }, ... ] }
//
//   POST   WORKBOOK_ENDPOINTS.create   body: { name, opening_balance,
//              target_expense, closing_balance, closing_target }
//          -> 200 { "data": { ...workbook... } }
//          -> 400 { "detail": "..." }               if name isn't unique
//
//   GET    WORKBOOK_ENDPOINTS.detail(id)
//          -> 200 { "data": { ...workbook..., entries: [ { id, category,
//                     amount, remarks, nature, date }, ... ] } }
//
//   PUT    WORKBOOK_ENDPOINTS.update(id)   body: same shape as create
//          -> 200 { "data": { ...updated workbook... } }
//          Updates the existing row in place (keyed off `id`) and bumps
//          date_modified server-side — it must never insert a new record.
//
//   POST   WORKBOOK_ENDPOINTS.entryCreate(workbookId)   body: { category,
//              amount, remarks, nature, date }
//          -> 200 { "data": { ...new entry... } }
//
//   PUT    WORKBOOK_ENDPOINTS.entryUpdate(workbookId, entryId)   body: same
//              shape as entryCreate
//          -> 200 { "data": { ...updated entry... } }
//          Updates the existing entry row in place — must never insert a new
//          record.
//
//   DELETE WORKBOOK_ENDPOINTS.entryDelete(workbookId, entryId)
//          -> 200/204 on success
export const WORKBOOK_ENDPOINTS = {
  list: `${BACKEND_BASE_URL}/api/ninja/workbook/list`,
  create: `${BACKEND_BASE_URL}/api/ninja/workbook/create`,
  detail: (workbookId) => `${BACKEND_BASE_URL}/api/ninja/workbook/detail/${workbookId}`,
  update: (workbookId) => `${BACKEND_BASE_URL}/api/ninja/workbook/update/${workbookId}`,
  entryCreate: (workbookId) => `${BACKEND_BASE_URL}/api/ninja/workbook/${workbookId}/entry/create`,
  entryUpdate: (workbookId, entryId) =>
    `${BACKEND_BASE_URL}/api/ninja/workbook/${workbookId}/entry/update/${entryId}`,
  entryDelete: (workbookId, entryId) =>
    `${BACKEND_BASE_URL}/api/ninja/workbook/${workbookId}/entry/delete/${entryId}`,
}
