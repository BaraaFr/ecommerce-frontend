# Frontend Authentication

## Overview

The frontend uses an access-token and refresh-token authentication flow.

The access token is stored in Zustand memory and is attached automatically to protected API requests.

The refresh token is created by the backend and stored in an `HttpOnly` cookie. Frontend JavaScript cannot read it directly.

## Authentication State

Zustand stores:

```ts
interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  initialized: boolean;
}
```

The access token is not stored in:

* `localStorage`
* `sessionStorage`
* JavaScript-readable cookies

This means the access token is removed when the application reloads and must be restored through the refresh endpoint.

## Login Flow

The login page sends the user's credentials to:

```http
POST /users/login
```

After successful authentication, the backend:

1. Sets the refresh token in an `HttpOnly` cookie.
2. Sets a non-sensitive `session_hint` cookie.
3. Returns the access token and public user data.

The frontend stores the returned values in Zustand:

```ts
useAuthStore
  .getState()
  .setSession(accessToken, user);
```

The user is then redirected to the product listing page or their originally requested route.

## Protected API Requests

All regular API calls use the shared Axios client:

```ts
apiClient
```

A request interceptor reads the access token from Zustand and adds it to the request:

```ts
apiClient.interceptors.request.use((config) => {
  const accessToken =
    useAuthStore.getState().accessToken;

  if (accessToken) {
    config.headers.Authorization =
      `Bearer ${accessToken}`;
  }

  return config;
});
```

Feature services therefore make normal requests:

```ts
apiClient.get("/products");
apiClient.get("/carts");
apiClient.post("/carts/items", payload);
```

They do not manually add authorization headers.

## Access-Token Refresh

When an access token expires, the backend returns:

```http
401 Unauthorized
```

The Axios response interceptor then:

1. Calls `POST /users/refresh`.
2. Allows the browser to send the `HttpOnly` refresh-token cookie.
3. Receives a new access token.
4. Updates Zustand.
5. Retries the original request.

A shared refresh promise prevents multiple refresh requests from being sent at the same time.

```ts
let refreshPromise: Promise<string> | null =
  null;
```

This is important when several API requests fail together after the access token expires.

## Session Bootstrap

Because the access token is stored only in memory, it disappears after a browser refresh.

The `AuthBootstrap` component restores the session when the application starts.

```text
Application starts
        ↓
Check whether a session may exist
        ↓
Call /users/refresh
        ↓
Receive new access token and user
        ↓
Restore Zustand state
        ↓
Render the application
```

While the process runs, the application displays a session-restoration loading state.

The login page skips unnecessary refresh requests when no session exists.

## Route Protection

The Next.js proxy uses the `session_hint` cookie to improve navigation.

Protected routes include:

```text
/products
/carts
/wishlists
/checkout
```

Typical behavior:

```text
No session hint + protected route
→ Redirect to /login

Session hint + login route
→ Redirect to /products
```

The session hint is not proof of authentication.

The backend authentication middleware remains responsible for protecting API data.

## Logout Flow

The frontend calls:

```http
POST /users/logout
```

The backend:

1. Revokes the current refresh token.
2. Clears the refresh-token cookie.
3. Clears the session-hint cookie.

The frontend then:

1. Clears the Zustand session.
2. Clears React Query cached data.
3. Redirects to `/login`.

```ts
try {
  await authClient.post("/users/logout");
} finally {
  useAuthStore
    .getState()
    .clearSession();

  window.location.replace("/login");
}
```

The local session is cleared even if the backend logout request fails.

## Axios Configuration

The Axios clients use:

```ts
withCredentials: true
```

This allows the browser to receive and send authentication cookies.

Example:

```ts
export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
});
```

## Error Handling

Authentication errors are read from Axios responses:

```ts
error.response?.data?.message
```

Examples include:

* Invalid email or password
* Missing access token
* Expired access token
* Invalid refresh token
* Expired session

When refresh fails, the frontend clears the current session and redirects the user to login.

## Security Decisions

* Access tokens are short-lived.
* Access tokens are stored only in memory.
* Refresh tokens are stored in `HttpOnly` cookies.
* Authentication headers are added centrally.
* Refresh requests are handled automatically.
* Private React Query data is cleared on logout.
* Frontend route protection is not treated as the final security layer.

The backend remains responsible for validating every protected request.
