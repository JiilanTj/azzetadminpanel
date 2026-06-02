import type { AdminRole } from '@/lib/api/types'

const PLANS_ROLES: AdminRole[] = ['SUPER_ADMIN', 'ENGINEER']
const CLAIMS_ROLES: AdminRole[] = ['SUPER_ADMIN', 'ENGINEER', 'REVIEWER']
const BILLING_ROLES: AdminRole[] = ['SUPER_ADMIN', 'ENGINEER']

export function canAccessPlans(role?: AdminRole | null): boolean {
  return !!role && PLANS_ROLES.includes(role)
}

export function canAccessClaims(role?: AdminRole | null): boolean {
  return !!role && CLAIMS_ROLES.includes(role)
}

export function canAccessBilling(role?: AdminRole | null): boolean {
  return !!role && BILLING_ROLES.includes(role)
}

export function canAccessAdmins(role?: AdminRole | null): boolean {
  return role === 'SUPER_ADMIN'
}

export function canManageClaimActions(role?: AdminRole | null): boolean {
  return canAccessClaims(role)
}
