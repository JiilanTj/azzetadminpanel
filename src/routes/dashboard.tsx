import { createRoute, Link } from '@tanstack/react-router'
import { authedLayout } from './_authed'
import {
  FileTextIcon,
  ReaderIcon,
  PersonIcon,
  ChevronRightIcon,
  ExclamationTriangleIcon,
} from '@radix-ui/react-icons'
import { cn, formatIDR } from '@/lib/utils'
import { useClaimStats } from '@/hooks/use-claims'
import { useInvoices } from '@/hooks/use-billing'
import { useSubscriptions } from '@/hooks/use-subscriptions'
import { useAuthStore } from '@/stores/auth.store'
import { canAccessClaims, canAccessBilling, canAccessAdmins } from '@/lib/constants/roles'

export const dashboardRoute = createRoute({
  getParentRoute: () => authedLayout,
  path: '/dashboard',
  component: DashboardPage,
})

const LIST_SAMPLE_SIZE = 100

function DashboardPage() {
  const role = useAuthStore(s => s.admin?.role)
  const claimsEnabled = canAccessClaims(role)
  const billingEnabled = canAccessBilling(role)
  const adminsEnabled = canAccessAdmins(role)

  const { data: claimStats, isLoading: claimStatsLoading } = useClaimStats()
  const { data: invoices, isLoading: invoicesLoading } = useInvoices(1, LIST_SAMPLE_SIZE, billingEnabled)
  const { data: subscriptions, isLoading: subscriptionsLoading } = useSubscriptions(1, LIST_SAMPLE_SIZE, billingEnabled)

  const pendingInvoices = invoices?.filter(i => i.status === 'pending').length ?? 0
  const paidInvoiceTotal = invoices
    ?.filter(i => i.status === 'paid')
    .reduce((sum, i) => sum + Number(i.amount ?? 0), 0) ?? 0
  const activeSubscriptions = subscriptions?.filter(s => s.status === 'active').length ?? 0

  const isLoading = (claimsEnabled && claimStatsLoading) || (billingEnabled && (invoicesLoading || subscriptionsLoading))

  return (
    <div className="p-6 max-w-6xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-(--gray-12) tracking-tight">Platform Overview</h1>
        <p className="text-sm text-(--gray-10) mt-1">
          Live metrics from claims, billing, and subscriptions.
        </p>
      </div>

      {isLoading ? (
        <div className="rounded-surface bg-surface p-8 border border-(--gray-4) text-sm text-(--gray-10)">
          Loading dashboard metrics…
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {claimsEnabled && (
            <MetricCard
              label="Claims awaiting assignment"
              value={String(claimStats?.pending ?? 0)}
              hint={claimStats && claimStats.pending > 0 ? 'Needs reviewer action' : 'Queue is clear'}
              icon={FileTextIcon}
              accent={claimStats && claimStats.pending > 0 ? 'amber' : 'blue'}
              to="/claims"
            />
          )}
          {billingEnabled && (
            <>
              <MetricCard
                label="Active subscriptions"
                value={String(activeSubscriptions)}
                hint={`From ${subscriptions?.length ?? 0} loaded records`}
                icon={ReaderIcon}
                accent="emerald"
                to="/billing"
              />
              <MetricCard
                label="Pending invoices"
                value={String(pendingInvoices)}
                hint={`From ${invoices?.length ?? 0} loaded records`}
                icon={ExclamationTriangleIcon}
                accent={pendingInvoices > 0 ? 'amber' : 'gray'}
                to="/billing"
              />
              <MetricCard
                label="Paid invoice volume"
                value={formatIDR(paidInvoiceTotal)}
                hint="Sum of paid invoices in sample"
                icon={ReaderIcon}
                accent="blue"
                to="/billing"
              />
            </>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {claimsEnabled && (
          <QuickLinkCard
            title="Company Claims"
            description="Review ownership claims and supporting documents."
            icon={FileTextIcon}
            to="/claims"
            badge={claimStats && claimStats.pending > 0 ? `${claimStats.pending} pending` : undefined}
          />
        )}
        {billingEnabled && (
          <QuickLinkCard
            title="Billing & Subscriptions"
            description="Manage invoices, subscription status, and payment records."
            icon={ReaderIcon}
            to="/billing"
          />
        )}
        {adminsEnabled && (
          <QuickLinkCard
            title="Users"
            description="Browse platform user accounts and access."
            icon={PersonIcon}
            to="/users"
          />
        )}
      </div>
    </div>
  )
}

function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  accent,
  to,
}: {
  label: string
  value: string
  hint: string
  icon: React.ComponentType<{ className?: string }>
  accent: 'blue' | 'emerald' | 'amber' | 'gray'
  to: string
}) {
  const accentClass = {
    blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    amber: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    gray: 'bg-(--gray-3) text-(--gray-11)',
  }[accent]

  return (
    <Link
      to={to}
      className="rounded-surface bg-surface p-5 border border-(--gray-4) shadow-sm hover:border-(--gray-6) transition-colors group"
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', accentClass)}>
          <Icon className="h-4 w-4" />
        </div>
        <ChevronRightIcon className="h-4 w-4 text-(--gray-8) group-hover:text-(--gray-11) mt-0.5" />
      </div>
      <p className="text-[12px] font-medium text-(--gray-9) mb-1">{label}</p>
      <p className="text-2xl font-bold text-(--gray-12) mb-1">{value}</p>
      <p className="text-[11px] text-(--gray-9)">{hint}</p>
    </Link>
  )
}

function QuickLinkCard({
  title,
  description,
  icon: Icon,
  to,
  badge,
}: {
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  to: string
  badge?: string
}) {
  return (
    <Link
      to={to}
      className="rounded-surface bg-surface p-5 border border-(--gray-4) shadow-sm hover:border-(--gray-6) transition-colors flex items-center justify-between gap-4 group"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-(--gray-3) text-(--gray-11) flex items-center justify-center shrink-0">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-[15px] font-bold text-(--gray-12)">{title}</h2>
            {badge && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-(--amber-3) text-(--amber-11)">
                {badge}
              </span>
            )}
          </div>
          <p className="text-[12px] text-(--gray-9)">{description}</p>
        </div>
      </div>
      <ChevronRightIcon className="h-4 w-4 text-(--gray-8) group-hover:text-(--gray-11) shrink-0" />
    </Link>
  )
}
