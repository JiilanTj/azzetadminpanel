import { redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/auth.store'
import { authMiddleware } from '@/middleware/auth.middleware'
import {
  canAccessAdmins,
  canAccessBilling,
  canAccessClaims,
  canAccessPlans,
} from '@/lib/constants/roles'

export const roleMiddleware = {
  requirePlansAccess: async (ctx: { location: { href: string } }) => {
    await authMiddleware.requireAuth(ctx)
    const role = useAuthStore.getState().admin?.role
    if (!canAccessPlans(role)) {
      throw redirect({ to: '/dashboard' })
    }
  },

  requireClaimsAccess: async (ctx: { location: { href: string } }) => {
    await authMiddleware.requireAuth(ctx)
    const role = useAuthStore.getState().admin?.role
    if (!canAccessClaims(role)) {
      throw redirect({ to: '/dashboard' })
    }
  },

  requireBillingAccess: async (ctx: { location: { href: string } }) => {
    await authMiddleware.requireAuth(ctx)
    const role = useAuthStore.getState().admin?.role
    if (!canAccessBilling(role)) {
      throw redirect({ to: '/dashboard' })
    }
  },

  requireAdminsAccess: async (ctx: { location: { href: string } }) => {
    await authMiddleware.requireAuth(ctx)
    const role = useAuthStore.getState().admin?.role
    if (!canAccessAdmins(role)) {
      throw redirect({ to: '/dashboard' })
    }
  },
}
