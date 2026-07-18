# User Admin App

A modular React (Vite) admin app with:

- A **landing page** (`/`) that checks whether a Django session is valid, then redirects to
  `/login` or `/users` accordingly.
- A **login page** (`/login`) — username/password form, authenticates against a Django session
  endpoint (cookie-based), not the OAuth2 client-credentials flow.
- A **protected users page** (`/users`) — only reachable with a valid session. Fetches an OAuth2
  client-credentials Bearer token to call `get_all_users`, and renders the table with
  Activate / Deactivate / Delete actions.

## Project structure

```
src/
  api/
    config.js       # all endpoint URLs in one place
    csrf.js          # csrftoken cookie helpers
    authApi.js       # login / logout / checkSession (session-cookie auth)
    usersApi.js      # OAuth2 token + get_all_users + activate/deactivate/delete
  context/
    AuthContext.jsx  # app-wide session state: 'checking' | 'authenticated' | 'unauthenticated'
  components/
    ProtectedRoute.jsx
    ConfirmModal.jsx
    UserTable.jsx
    StatusBadge.jsx
    Navbar.jsx
  pages/
    LandingPage.jsx  # "/" — redirects based on session status
    LoginPage.jsx     # "/login"
    UsersPage.jsx     # "/users" (protected)
  App.jsx            # routes only
  main.jsx
```

## Setup

```bash
npm install
cp .env.example .env
# edit .env with your real client_id / client_secret
npm run dev
```

## ⚠️ Backend endpoints you need to add/confirm

The OAuth2 token + get_all_users endpoints already exist in your backend. The **session-based
login flow is new** and assumes the following views exist under `loginModule` (adjust paths in
`src/api/config.js` → `AUTH_ENDPOINTS` if yours differ):

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/ninja/user/session` | GET | Returns `{"data": {...UserModel fields...}}` if the `sessionid` cookie is valid, else 401/403 |
| `/api/ninja/user/login` | POST `{username, password}` | Calls Django's `authenticate()` + `login(request, user)`, sets the `sessionid` cookie, returns the user |
| `/api/ninja/user/logout` | POST | Calls `django.contrib.auth.logout(request)`, clears the session |
| `/api/ninja/user/csrf` | GET | Any view decorated with `@ensure_csrf_cookie` — just guarantees the `csrftoken` cookie exists before the first POST |

A minimal Django Ninja sketch for these (adapt to your actual `UserModel`):

```python
from django.contrib.auth import authenticate, login, logout
from django.views.decorators.csrf import ensure_csrf_cookie
from django.utils.decorators import method_decorator
from ninja import Router

router = Router()

@router.get("/csrf")
@method_decorator(ensure_csrf_cookie)
def get_csrf(request):
    return {"detail": "csrf cookie set"}

@router.get("/session")
def session_check(request):
    if request.user.is_authenticated:
        return {"data": serialize_user(request.user)}
    return 401, {"detail": "Not authenticated"}

@router.post("/login")
def login_view(request, payload: LoginSchema):
    user = authenticate(request, username=payload.username, password=payload.password)
    if user is None:
        return 401, {"detail": "Invalid username or password."}
    login(request, user)
    return {"data": serialize_user(user)}

@router.post("/logout")
def logout_view(request):
    logout(request)
    return {"detail": "Logged out"}
```

## CORS & credentials (settings.py)

```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:8000",
]
CORS_ALLOW_CREDENTIALS = True

CSRF_TRUSTED_ORIGINS = [
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
```

The token (`/api/token/`) and get-all-users (`/api/oauth2/get_all_users/`) calls use Bearer auth,
not cookies — they only need CORS allowed, no `credentials: 'include'` required.

## Security notes

- The hashed `password` field from `UserModel` is stripped out in `api/authApi.js` and
  `api/usersApi.js` before it ever reaches component state — it's never rendered. Ideally the
  backend serializer should exclude it from the response entirely rather than relying on the
  frontend to filter it.
- Real secrets (`client_id` / `client_secret`) live in `.env`, not in source.
