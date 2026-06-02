import type { AdminRole, AdminStatus } from './admin-auth.types'

export interface InviteAdminRequest {
  email: string
  name: string
  role: AdminRole
  password: string
}

export interface UpdateAdminRequest {
  name?: string
  role?: AdminRole
  status?: AdminStatus
}

export interface AdminListResponse {
  id: string
  email: string
  name: string
  role: AdminRole
  status: AdminStatus
  mfa_enabled: boolean
  last_login?: string | null
  created_at: string
}
