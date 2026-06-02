import { apiClient } from '../client'
import type { APIResponse } from '../types/shared.types'
import type {
  AdminListResponse,
  InviteAdminRequest,
  UpdateAdminRequest,
} from '../types/admins.types'
import type { MessageResponse } from '../types/admin-auth.types'

export const adminsService = {
  list: (params?: { limit?: number; offset?: number }) =>
    apiClient
      .get('admin/admins', {
        searchParams: {
          ...(params?.limit != null && { limit: String(params.limit) }),
          ...(params?.offset != null && { offset: String(params.offset) }),
        },
      })
      .json<APIResponse<AdminListResponse[]>>()
      .then(r => r.data),

  invite: (body: InviteAdminRequest) =>
    apiClient
      .post('admin/admins', { json: body })
      .json<APIResponse<AdminListResponse>>()
      .then(r => r.data),

  update: (id: string, body: UpdateAdminRequest) =>
    apiClient
      .patch(`admin/admins/${id}`, { json: body })
      .json<APIResponse<MessageResponse>>()
      .then(r => r.data),

  delete: (id: string) =>
    apiClient
      .delete(`admin/admins/${id}`)
      .json<APIResponse<MessageResponse>>()
      .then(r => r.data),
}
