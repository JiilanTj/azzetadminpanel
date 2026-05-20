import { createRoute, Link } from '@tanstack/react-router'
import { rootRoute } from './__root'

export const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
})

function HomePage() {
  return (
    <div className="min-h-screen bg-(--color-background) flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-(--gray-12) mb-2">Azzet Admin Panel</h1>
        <p className="text-sm text-(--gray-10) mb-6">Select a page to get started.</p>
        <div className="flex items-center justify-center gap-3">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-(--gray-6) text-(--gray-12) text-sm font-medium hover:bg-(--gray-3) transition-colors duration-200"
          >
            Sign in
          </Link>
          <Link
            to="/ui-overview"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-(--blue-9) text-(--blue-contrast) text-sm font-medium hover:bg-(--blue-10) transition-colors duration-200"
          >
            View UI Overview →
          </Link>
        </div>
      </div>
    </div>
  )
}
