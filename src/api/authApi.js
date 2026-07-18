import { AUTH_ENDPOINTS } from './config'
import { getCookie, ensureCsrfCookie } from './csrf'

// Strip sensitive/irrelevant fields before this ever touches component state.
// The backend's UserModel response includes the hashed password — there's no
// reason for that to exist in the browser at all.
function sanitizeUser(raw) {
  if (!raw) return null
  const { password, ...safe } = raw
  return safe
}

export async function checkSession() {
  const response = await fetch(AUTH_ENDPOINTS.session, {
    method: 'GET',
    credentials: 'include',
  })

  if (!response.ok) return null

  const data = await response.json().catch(() => null)
  return sanitizeUser(data?.data || data?.user || data)
}

export async function login(username, password) {
  await ensureCsrfCookie()
  const csrftoken = getCookie('csrftoken')

  const response = await fetch(AUTH_ENDPOINTS.login, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': csrftoken,
    },
    body: JSON.stringify({ username, password }),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.detail || data.message || 'Invalid username or password.')
  }

  return sanitizeUser(data.data || data.user || data)
}

export async function logout() {
  const csrftoken = getCookie('csrftoken')
  await fetch(AUTH_ENDPOINTS.logout, {
    method: 'POST',
    credentials: 'include',
    headers: { 'X-CSRFToken': csrftoken },
  })
}
