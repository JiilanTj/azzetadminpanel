import { useQuery } from '@tanstack/react-query'
import { subscriptionsService } from '@/lib/api/services/subscriptions.service'

export const subscriptionKeys = {
  all: ['admin', 'subscriptions'] as const,
  list: (page: number, pageSize: number) =>
    [...subscriptionKeys.all, 'list', page, pageSize] as const,
}

export function useSubscriptions(page = 1, pageSize = 20, enabled = true) {
  return useQuery({
    queryKey: subscriptionKeys.list(page, pageSize),
    queryFn: () =>
      subscriptionsService.list({
        limit: pageSize,
        offset: (page - 1) * pageSize,
      }),
    enabled,
  })
}
