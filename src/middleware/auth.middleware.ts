import { redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/auth.store'
import { adminAuthService } from '@/lib/api/services'

// -------------------------------------------------------
// Auth Middleware
//
// Reusable guard functions for TanStack Router's
// `beforeLoad` and `loader` hooks.
//
// Usage in a route:
//   beforeLoad: authMiddleware.requireGuest
//   loader:     authMiddleware.requireAuth
// -------------------------------------------------------

export const authMiddleware = {
  /**
   * `requireAuth` — Use in `loader` of protected routes.
   *
   * Flow:
   *  1. If access token is in memory → allow.
   *  2. If not → try silent refresh via HttpOnly cookie.
   *  3. If refresh fails → redirect to /login.
   *
   * Saves the current URL in `?redirect=` so the user is
   * sent back after a successful login.
   */
  requireAuth: async ({ location }: { location: { href: string } }) => {
    const { isAuthenticated, setAuth } = useAuthStore.getState()

    if (!isAuthenticated) {
      try {
        const data = await adminAuthService.refresh()
        setAuth(data.access_token, data.admin)
      } catch {
        throw redirect({
          to: '/login',
          search: { redirect: location.href },
        })
      }
    }
  },

  /**
   * `requireGuest` — Use in `beforeLoad` of public-only routes (e.g. /login).
   *
   * If the admin is already authenticated, skip the page and
   * send them straight to the dashboard.
   */
  requireGuest: () => {
    const { isAuthenticated } = useAuthStore.getState()
    if (isAuthenticated) throw redirect({ to: '/dashboard' })
  },

  /**
   * `smartRedirect` — Use in `beforeLoad` of the index route ( / ).
   *
   * Authenticated → /dashboard
   * Guest         → /login
   */
  smartRedirect: () => {
    const { isAuthenticated } = useAuthStore.getState()
    throw redirect({ to: isAuthenticated ? '/dashboard' : '/login' })
  },
}
