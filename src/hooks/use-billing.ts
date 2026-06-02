import { useQuery } from '@tanstack/react-query'
import { billingService } from '@/lib/api/services/billing.service'

export const billingKeys = {
  all: ['admin', 'billing'] as const,
  invoices: (page: number, pageSize: number) =>
    [...billingKeys.all, 'invoices', page, pageSize] as const,
}

export function useInvoices(page = 1, pageSize = 20, enabled = true) {
  return useQuery({
    queryKey: billingKeys.invoices(page, pageSize),
    queryFn: () =>
      billingService.listInvoices({
        limit: pageSize,
        offset: (page - 1) * pageSize,
      }),
    enabled,
  })
}
