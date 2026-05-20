import ky, { HTTPError } from 'ky'
import type { APIResponse, AuthResponse } from './types'

export const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1'

// -------------------------------------------------------
// Token-refresh queue
// Prevents multiple concurrent requests all trying to
// refresh the token at once.
// -------------------------------------------------------

let _isRefreshing = false
type QueueItem = { resolve: (token: string) => void; reject: (err: unknown) => void }
let _queue: QueueItem[] = []

function drainQueue(err: unknown, token: string | null) {
  _queue.forEach(p => (err ? p.reject(err) : p.resolve(token!)))
  _queue = []
}

async function doRefresh(): Promise<string> {
  if (_isRefreshing) {
    return new Promise<string>((resolve, reject) => _queue.push({ resolve, reject }))
  }

  _isRefreshing = true
  try {
    // Lazy import breaks the circular dep: store → client → store
    const { useAuthStore } = await import('@/stores/auth.store')

    const res = await ky
      .post(`${BASE_URL}/admin/auth/refresh`, { credentials: 'include' })
      .json<APIResponse<AuthResponse>>()

    const { access_token, admin } = res.data
    useAuthStore.getState().setAuth(access_token, admin)
    drainQueue(null, access_token)
    return access_token
  } catch (err) {
    drainQueue(err, null)
    const { useAuthStore } = await import('@/stores/auth.store')
    useAuthStore.getState().clearAuth()
    window.location.replace('/login')
    throw err
  } finally {
    _isRefreshing = false
  }
}

// -------------------------------------------------------
// Authenticated ky instance (ky v2 API)
// Hooks receive a state object: { request, options, response, retryCount }
// -------------------------------------------------------

export const apiClient = ky.create({
  prefix: BASE_URL,
  credentials: 'include',
  timeout: 30_000,
  retry: 0,
  hooks: {
    beforeRequest: [
      // ky v2: hook receives { request, options }
      async ({ request }) => {
        const { useAuthStore } = await import('@/stores/auth.store')
        const token = useAuthStore.getState().accessToken
        if (token) {
          request.headers.set('Authorization', `Bearer ${token}`)
        }
      },
    ],
    afterResponse: [
      // ky v2: hook receives { request, options, response, retryCount }
      // Return ky.retry() to transparently retry with a new request
      async ({ request, response, retryCount }) => {
        const isAuth401 =
          response.status === 401 &&
          retryCount === 0 &&
          !request.url.includes('/admin/auth/refresh') &&
          !request.url.includes('/admin/auth/login')

        if (!isAuth401) return response

        try {
          const newToken = await doRefresh()
          const headers = new Headers(request.headers)
          headers.set('Authorization', `Bearer ${newToken}`)
          // ky v2 pattern: use ky.retry() to trigger a retry
          return ky.retry({ request: new Request(request, { headers }), code: 'TOKEN_REFRESHED' })
        } catch {
          return response
        }
      },
    ],
  },
})

// -------------------------------------------------------
// Public ky instance (no auth — login, refresh, etc.)
// -------------------------------------------------------

export const publicClient = ky.create({
  prefix: BASE_URL,
  credentials: 'include',
  timeout: 30_000,
  retry: 0,
})

export { HTTPError }
