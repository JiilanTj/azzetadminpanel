import { createRoute } from '@tanstack/react-router'
import {
  PersonIcon,
  CardStackIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  DotFilledIcon,
  ClockIcon,
} from '@radix-ui/react-icons'
import { authedLayout } from './_authed'
import { useAuthStore } from '@/stores/auth.store'
import { cn } from '@/lib/utils'

export const dashboardRoute = createRoute({
  getParentRoute: () => authedLayout,
  path: '/dashboard',
  component: DashboardPage,
})

// -------------------------------------------------------
// Mock data — replace with real API calls via React Query
// -------------------------------------------------------

const METRICS = [
  {
    label: 'Total Revenue',
    value: '$124,592',
    change: '+12.4%',
    positive: true,
    sub: 'vs last month',
    Icon: CardStackIcon,
    color: 'blue',
  },
  {
    label: 'Active Users',
    value: '2,847',
    change: '+8.2%',
    positive: true,
    sub: '231 new this week',
    Icon: PersonIcon,
    color: 'violet',
  },
  {
    label: 'System Uptime',
    value: '99.98%',
    change: 'SLA met',
    positive: true,
    sub: 'All systems operational',
    Icon: DotFilledIcon,
    color: 'green',
  },
  {
    label: 'Pending Reviews',
    value: '14',
    change: '-3',
    positive: true,
    sub: 'vs yesterday',
    Icon: ClockIcon,
    color: 'amber',
  },
] as const

const ACTIVITY = [
  { time: '2m ago',  admin: 'Reza A.',     action: 'Suspended user account',    target: 'user@example.com',     status: 'warning' },
  { time: '14m ago', admin: 'System',       action: 'Auto-renewed subscription', target: 'PT Maju Bersama',      status: 'success' },
  { time: '1h ago',  admin: 'Dewi S.',      action: 'Created new plan',          target: 'Enterprise Plus',      status: 'success' },
  { time: '2h ago',  admin: 'Reza A.',      action: 'Invited admin',             target: 'support@azzet.io',     status: 'success' },
  { time: '3h ago',  admin: 'System',       action: 'Failed login attempt',      target: 'unknown@gmail.com',    status: 'error'   },
  { time: '5h ago',  admin: 'Dewi S.',      action: 'Updated plan pricing',      target: 'Professional',         status: 'success' },
]

const SYSTEM_STATUS = [
  { name: 'API Gateway',     status: 'operational', latency: '24ms'  },
  { name: 'Auth Service',    status: 'operational', latency: '18ms'  },
  { name: 'Database',        status: 'operational', latency: '4ms'   },
  { name: 'Queue Worker',    status: 'operational', latency: '—'     },
  { name: 'Email Service',   status: 'degraded',    latency: '340ms' },
]

// -------------------------------------------------------
// Color maps
// -------------------------------------------------------

const METRIC_COLORS: Record<string, { bg: string; icon: string; badge: string }> = {
  blue:   { bg: 'rgba(59,130,246,0.08)',   icon: '#3b82f6', badge: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' },
  violet: { bg: 'rgba(124,58,237,0.08)',   icon: '#7c3aed', badge: 'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300' },
  green:  { bg: 'rgba(34,197,94,0.08)',    icon: '#16a34a', badge: 'bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300' },
  amber:  { bg: 'rgba(245,158,11,0.08)',   icon: '#d97706', badge: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' },
}

const STATUS_COLORS: Record<string, string> = {
  success: 'text-emerald-600 dark:text-emerald-400',
  warning: 'text-amber-600 dark:text-amber-400',
  error:   'text-red-600 dark:text-red-400',
}

const SYSTEM_COLORS: Record<string, { dot: string; text: string }> = {
  operational: { dot: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' },
  degraded:    { dot: 'bg-amber-500',   text: 'text-amber-600 dark:text-amber-400'     },
  down:        { dot: 'bg-red-500',     text: 'text-red-600 dark:text-red-400'          },
}

// -------------------------------------------------------
// Dashboard Page
// -------------------------------------------------------

function DashboardPage() {
  const { admin } = useAuthStore()
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="p-6 max-w-[1400px] mx-auto">

      {/* ---- Page heading ---- */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-(--gray-12)">
          {greeting}, {admin?.name.split(' ')[0] ?? 'Admin'} 👋
        </h1>
        <p className="text-sm text-(--gray-10) mt-1">
          Here's what's happening across the platform today.
        </p>
      </div>

      {/* ---- Metric cards ---- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {METRICS.map(({ label, value, change, positive, sub, Icon, color }) => {
          const c = METRIC_COLORS[color]
          return (
            <div key={label}
              className="rounded-2xl border border-(--gray-4) bg-(--gray-1) p-5 flex flex-col gap-4 hover:border-(--gray-6) transition-colors"
            >
              <div className="flex items-start justify-between">
                <p className="text-sm font-medium text-(--gray-10)">{label}</p>
                <div className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: c.bg }}>
                  <Icon className="h-4 w-4" style={{ color: c.icon }} />
                </div>
              </div>

              <div>
                <p className="text-[28px] font-bold text-(--gray-12) leading-none mb-2">{value}</p>
                <div className="flex items-center gap-1.5">
                  <span className={cn('inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-md', c.badge)}>
                    {positive ? <ArrowUpIcon className="h-3 w-3" /> : <ArrowDownIcon className="h-3 w-3" />}
                    {change}
                  </span>
                  <span className="text-xs text-(--gray-9)">{sub}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* ---- Bottom grid: Activity + System status ---- */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4">

        {/* Recent Activity */}
        <div className="rounded-2xl border border-(--gray-4) bg-(--gray-1) overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-(--gray-4)">
            <h2 className="text-sm font-semibold text-(--gray-12)">Recent Activity</h2>
            <button className="text-xs text-(--blue-11) hover:text-(--blue-9) font-medium transition-colors cursor-pointer">
              View all →
            </button>
          </div>
          <div className="divide-y divide-(--gray-4)">
            {ACTIVITY.map((row, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-3.5 hover:bg-(--gray-2) transition-colors">
                {/* Status dot */}
                <span className={cn('h-2 w-2 rounded-full shrink-0 mt-0.5',
                  row.status === 'success' ? 'bg-emerald-500' :
                  row.status === 'warning' ? 'bg-amber-500' : 'bg-red-500'
                )} />

                <div className="flex-1 min-w-0">
                  <p className="text-sm text-(--gray-12) leading-none mb-1">
                    <span className="font-medium">{row.admin}</span>
                    {' · '}
                    <span className={STATUS_COLORS[row.status]}>{row.action}</span>
                  </p>
                  <p className="text-xs text-(--gray-9) truncate">{row.target}</p>
                </div>

                <span className="text-xs text-(--gray-8) shrink-0">{row.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* System Status */}
        <div className="rounded-2xl border border-(--gray-4) bg-(--gray-1) overflow-hidden">
          <div className="px-5 py-4 border-b border-(--gray-4)">
            <h2 className="text-sm font-semibold text-(--gray-12)">System Status</h2>
          </div>
          <div className="p-5 flex flex-col gap-3">
            {SYSTEM_STATUS.map(({ name, status, latency }) => {
              const s = SYSTEM_COLORS[status]
              return (
                <div key={name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className={cn('h-2 w-2 rounded-full shrink-0', s.dot)} />
                    <span className="text-sm text-(--gray-11)">{name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-(--gray-8)">{latency}</span>
                    <span className={cn('text-xs font-medium capitalize', s.text)}>{status}</span>
                  </div>
                </div>
              )
            })}

            {/* Overall status banner */}
            <div className="mt-2 rounded-xl px-3 py-2.5 flex items-center gap-2"
              style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
              <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Most systems operational
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
