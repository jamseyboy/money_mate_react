import { OAUTH_CONFIG, USER_ACTION_ENDPOINTS } from './config'
import { getCookie } from './csrf'

export async function fetchAccessToken() {
  const bodyParams = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: OAUTH_CONFIG.clientId,
    client_secret: OAUTH_CONFIG.clientSecret,
  })

  const response = await fetch(OAUTH_CONFIG.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: bodyParams,
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(`Authentication Failed: ${data.error_description || data.error || 'Invalid credentials'}`)
  }

  return data.access_token
}

export async function fetchUsers(token) {
  const response = await fetch(OAUTH_CONFIG.apiUrl, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(`API Access Denied: ${data.detail || data.message || 'Token may be invalid or expired.'}`)
  }

  // Never keep the hashed password in component state — strip it here so it
  // can't accidentally end up rendered or logged anywhere downstream.
  const users = data.data || data
  return (users || []).map(({ password, ...safe }) => safe)
}

export async function activateUser(username) {
  const csrftoken = getCookie('csrftoken')
  const response = await fetch(USER_ACTION_ENDPOINTS.activate, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrftoken },
    body: JSON.stringify({ username }),
  })
  if (!response.ok) throw new Error('Server rejected the activate request.')
}

export async function deactivateUser(username) {
  const csrftoken = getCookie('csrftoken')
  const response = await fetch(USER_ACTION_ENDPOINTS.deactivate, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrftoken },
    body: JSON.stringify({ username }),
  })
  if (!response.ok) throw new Error('Server rejected the deactivate request.')
}

export async function deleteUser(username) {
  const csrftoken = getCookie('csrftoken')
  const response = await fetch(USER_ACTION_ENDPOINTS.remove(username), {
    method: 'DELETE',
    credentials: 'include',
    headers: { 'X-CSRFToken': csrftoken },
  })
  if (!response.ok) throw new Error('Server rejected the delete request.')
}

export async function getUser(username) {

  const csrftoken = getCookie('csrftoken')
  const response = await fetch(USER_ACTION_ENDPOINTS.getUser(username),{
    method:'GET',
    credentials:'include',
    headers:{'X-CSRFToken': csrftoken},
  })
  if (!response.ok) throw new Error('Server rejected the request')
}