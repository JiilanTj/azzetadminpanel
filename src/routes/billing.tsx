import { useState } from 'react'
import { createRoute } from '@tanstack/react-router'
import { authedLayout } from './_authed'
import { roleMiddleware } from '@/middleware/role.middleware'
import { useInvoices } from '@/hooks/use-billing'
import { useSubscriptions } from '@/hooks/use-subscriptions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatIDR } from '@/lib/utils'
import type { InvoiceStatus } from '@/lib/api/types/billing.types'
import type { SubscriptionStatus } from '@/lib/api/types/subscriptions.types'

export const billingRoute = createRoute({
  getParentRoute: () => authedLayout,
  path: '/billing',
  beforeLoad: roleMiddleware.requireBillingAccess,
  component: BillingPage,
})

const PAGE_SIZE = 20

function invoiceStatusVariant(status: InvoiceStatus) {
  switch (status) {
    case 'paid':
      return 'success' as const
    case 'pending':
      return 'warning' as const
    case 'failed':
    case 'expired':
      return 'error' as const
    default:
      return 'gray' as const
  }
}

function subscriptionStatusVariant(status: SubscriptionStatus) {
  switch (status) {
    case 'active':
    case 'trial':
      return 'success' as const
    case 'pending_payment':
      return 'warning' as const
    case 'expired':
    case 'cancelled':
      return 'error' as const
    default:
      return 'gray' as const
  }
}

function formatDate(dateStr?: string | null) {
  if (!dateStr) return '—'
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateStr))
}

function PaginationBar({
  page,
  hasMore,
  onPageChange,
}: {
  page: number
  hasMore: boolean
  onPageChange: (page: number) => void
}) {
  if (page <= 1 && !hasMore) return null

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-(--gray-4)">
      <Button variant="ghost" size="2" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Previous
      </Button>
      <span className="text-xs text-(--gray-10)">Page {page}</span>
      <Button variant="ghost" size="2" disabled={!hasMore} onClick={() => onPageChange(page + 1)}>
        Next
      </Button>
    </div>
  )
}

function InvoicesTab() {
  const [page, setPage] = useState(1)
  const { data: invoices, isLoading, error } = useInvoices(page, PAGE_SIZE)
  const hasMore = (invoices?.length ?? 0) === PAGE_SIZE

  if (isLoading) {
    return <div className="flex justify-center py-16 text-(--gray-10)">Loading invoices...</div>
  }

  if (error) {
    return <div className="p-6 text-red-600">Failed to load invoices.</div>
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice #</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Due date</TableHead>
            <TableHead>Paid at</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!invoices || invoices.length === 0 ? (
            <TableEmpty colSpan={6} message="No invoices found." />
          ) : (
            invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="font-medium">{invoice.invoice_number}</TableCell>
                <TableCell className="text-(--gray-10) max-w-xs truncate">
                  {invoice.description ?? '—'}
                </TableCell>
                <TableCell>{formatIDR(invoice.amount)}</TableCell>
                <TableCell>
                  <Badge variant={invoiceStatusVariant(invoice.status)}>
                    {invoice.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-(--gray-10) text-xs">
                  {formatDate(invoice.due_date)}
                </TableCell>
                <TableCell className="text-(--gray-10) text-xs">
                  {formatDate(invoice.paid_at)}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <PaginationBar page={page} hasMore={hasMore} onPageChange={setPage} />
    </>
  )
}

function SubscriptionsTab() {
  const [page, setPage] = useState(1)
  const { data: subscriptions, isLoading, error } = useSubscriptions(page, PAGE_SIZE)
  const hasMore = (subscriptions?.length ?? 0) === PAGE_SIZE

  if (isLoading) {
    return <div className="flex justify-center py-16 text-(--gray-10)">Loading subscriptions...</div>
  }

  if (error) {
    return <div className="p-6 text-red-600">Failed to load subscriptions.</div>
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Plan</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Billing cycle</TableHead>
            <TableHead>Started</TableHead>
            <TableHead>Expires</TableHead>
            <TableHead>Workspace</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!subscriptions || subscriptions.length === 0 ? (
            <TableEmpty colSpan={6} message="No subscriptions found." />
          ) : (
            subscriptions.map((sub) => (
              <TableRow key={sub.id}>
                <TableCell className="font-medium">
                  {sub.plan_name ?? sub.plan_slug ?? sub.plan_id}
                </TableCell>
                <TableCell>
                  <Badge variant={subscriptionStatusVariant(sub.status)}>
                    {sub.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell className="text-(--gray-10)">
                  {sub.billing_cycle ?? '—'}
                </TableCell>
                <TableCell className="text-(--gray-10) text-xs">
                  {formatDate(sub.started_at)}
                </TableCell>
                <TableCell className="text-(--gray-10) text-xs">
                  {formatDate(sub.expires_at)}
                </TableCell>
                <TableCell className="text-(--gray-10) text-xs font-mono truncate max-w-[120px]">
                  {sub.workspace_id}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <PaginationBar page={page} hasMore={hasMore} onPageChange={setPage} />
    </>
  )
}

function BillingPage() {
  return (
    <div className="p-6 max-w-6xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-(--gray-12) tracking-tight">Billing</h1>
        <p className="text-sm text-(--gray-10) mt-1">
          Platform invoices and workspace subscriptions.
        </p>
      </div>

      <div className="rounded-2xl border border-(--gray-4) bg-surface overflow-hidden">
        <Tabs defaultValue="invoices">
          <div className="px-4 pt-4 border-b border-(--gray-4)">
            <TabsList>
              <TabsTrigger value="invoices">Invoices</TabsTrigger>
              <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="invoices" className="mt-0">
            <InvoicesTab />
          </TabsContent>
          <TabsContent value="subscriptions" className="mt-0">
            <SubscriptionsTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
