import { apiClient } from '../client'
import type { APIResponse } from '../types/shared.types'
import type { AdminSubscriptionResponse } from '../types/subscriptions.types'

export const subscriptionsService = {
  list: (params?: { limit?: number; offset?: number }) =>
    apiClient
      .get('admin/subscriptions', {
        searchParams: {
          ...(params?.limit != null && { limit: String(params.limit) }),
          ...(params?.offset != null && { offset: String(params.offset) }),
        },
      })
      .json<APIResponse<AdminSubscriptionResponse[]>>()
      .then(r => r.data),
}
