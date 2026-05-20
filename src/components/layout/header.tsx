import { BellIcon, HamburgerMenuIcon } from '@radix-ui/react-icons'
import { useAuthStore } from '@/stores/auth.store'

export function Header() {
  const { admin } = useAuthStore()

  return (
    <header className="flex items-center justify-between h-16 px-6 border-b border-(--gray-4) bg-(--color-background) shrink-0">
      <div className="flex items-center gap-3">
        <button
          className="lg:hidden p-1.5 rounded-lg hover:bg-(--gray-3) text-(--gray-11) transition-colors cursor-pointer"
          aria-label="Toggle menu"
        >
          <HamburgerMenuIcon className="h-4 w-4" />
        </button>
        {/* Breadcrumb / page title — populated by child routes via a portal */}
        <div id="page-header-slot" />
      </div>

      <div className="flex items-center gap-2">
        <button
          className="relative p-2 rounded-lg hover:bg-(--gray-3) text-(--gray-11) transition-colors cursor-pointer"
          aria-label="Notifications"
          id="header-notifications-btn"
        >
          <BellIcon className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-(--blue-9)" />
        </button>

        {admin && (
          <div className="flex items-center gap-2 pl-2">
            <div
              className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-white cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
              title={admin.name}
            >
              {admin.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
