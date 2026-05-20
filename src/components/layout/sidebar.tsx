import { useNavigate, Link, useRouterState } from '@tanstack/react-router'
import {
  DashboardIcon,
  PersonIcon,
  CardStackIcon,
  LayersIcon,
  GearIcon,
  ExitIcon,
} from '@radix-ui/react-icons'
import { useAuthStore } from '@/stores/auth.store'
import { useLogout } from '@/hooks/use-admin-auth'
import { cn } from '@/lib/utils'
import logoSvg from '@/assets/logo.svg'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { to: '/users',     label: 'Users',      Icon: PersonIcon    },
  { to: '/billing',   label: 'Billing',    Icon: CardStackIcon },
  { to: '/plans',     label: 'Plans',      Icon: LayersIcon    },
  { to: '/settings',  label: 'Settings',   Icon: GearIcon      },
] as const

export function Sidebar() {
  const { admin } = useAuthStore()
  const navigate = useNavigate()
  const logoutMutation = useLogout()
  const currentPath = useRouterState({ select: s => s.location.pathname })

  const handleLogout = async () => {
    await logoutMutation.mutateAsync()
    navigate({ to: '/login' })
  }

  return (
    <aside
      className="flex flex-col w-[240px] shrink-0 h-full border-r border-(--gray-4)"
      style={{ background: 'var(--color-surface, var(--gray-1))' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-(--gray-4)">
        <img src={logoSvg} alt="Azzet" className="h-7 w-7" />
        <div>
          <p className="text-sm font-bold text-(--gray-12) leading-none">Azzet OS</p>
          <p className="text-[10px] text-(--gray-9) leading-none mt-0.5">Admin Panel</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5 overflow-y-auto">
        <p className="px-2 mb-2 text-[10px] font-semibold tracking-wider text-(--gray-9) uppercase">
          Management
        </p>
        {NAV_ITEMS.map(({ to, label, Icon }) => {
          const isActive = currentPath === to || currentPath.startsWith(to + '/')
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                'flex items-center gap-3 px-3 h-9 rounded-lg text-sm font-medium',
                'transition-all duration-150 cursor-pointer',
                isActive
                  ? 'bg-(--blue-3) text-(--blue-11)'
                  : 'text-(--gray-11) hover:bg-(--gray-3) hover:text-(--gray-12)'
              )}
            >
              <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-(--blue-11)' : 'text-(--gray-9)')} />
              {label}
              {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-(--blue-9)" />}
            </Link>
          )
        })}
      </nav>

      {/* Admin profile + logout */}
      <div className="px-3 py-4 border-t border-(--gray-4)">
        {admin && (
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg mb-2">
            <div
              className="h-8 w-8 rounded-full shrink-0 flex items-center justify-center text-xs font-bold text-white"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
            >
              {admin.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-(--gray-12) truncate leading-none mb-0.5">{admin.name}</p>
              <p className="text-[10px] text-(--gray-9) leading-none">{admin.role}</p>
            </div>
          </div>
        )}
        <button
          id="sidebar-logout-btn"
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
          className={cn(
            'flex items-center gap-3 px-3 h-9 w-full rounded-lg text-sm font-medium',
            'text-(--gray-11) hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400',
            'transition-all duration-150 cursor-pointer'
          )}
        >
          <ExitIcon className="h-4 w-4 shrink-0" />
          {logoutMutation.isPending ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </aside>
  )
}
