import { AUTH_ENDPOINTS } from './config'

export function getCookie(name) {
  let cookieValue = null
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';')
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim()
      if (cookie.substring(0, name.length + 1) === name + '=') {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1))
        break
      }
    }
  }
  return cookieValue
}

// Django only sets the csrftoken cookie once something in the request cycle
// calls get_token() (e.g. a view with @ensure_csrf_cookie, or any rendered
// template using {% csrf_token %}). If the cookie isn't present yet, hit a
// lightweight endpoint that guarantees it gets set before the first POST.
export async function ensureCsrfCookie() {
  if (getCookie('csrftoken')) return
  try {
    await fetch(AUTH_ENDPOINTS.csrf, { credentials: 'include' })
  } catch {
    // Ignore — if this endpoint doesn't exist, the subsequent POST will
    // surface a clearer error (403 CSRF failed) that's easier to diagnose.
  }
}
