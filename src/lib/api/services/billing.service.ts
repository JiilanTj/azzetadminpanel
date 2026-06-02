import { apiClient } from '../client'
import type { APIResponse } from '../types/shared.types'
import type { InvoiceResponse } from '../types/billing.types'

export const billingService = {
  listInvoices: (params?: { limit?: number; offset?: number }) =>
    apiClient
      .get('admin/billing/invoices', {
        searchParams: {
          ...(params?.limit != null && { limit: String(params.limit) }),
          ...(params?.offset != null && { offset: String(params.offset) }),
        },
      })
      .json<APIResponse<InvoiceResponse[]>>()
      .then(r => r.data),
}
