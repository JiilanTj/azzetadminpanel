import { createRouter } from '@tanstack/react-router'
import { rootRoute } from './routes/__root'
import { indexRoute } from './routes/index'
import { loginRoute } from './routes/login'
import { authedLayout } from './routes/_authed'
import { dashboardRoute } from './routes/dashboard'
import { uiOverviewRoute } from './routes/ui-overview'
import { plansRoute } from './routes/plans'
import { claimsRoute } from './routes/claims'
import { claimDetailRoute } from './routes/claims.$id'
import { usersRoute } from './routes/users'
import { billingRoute } from './routes/billing'
import { settingsRoute } from './routes/settings'

const devRoutes = import.meta.env.DEV ? [uiOverviewRoute] : []

const routeTree = rootRoute.addChildren([
  // Public routes
  indexRoute,
  loginRoute,

  // Protected routes — wrapped in authed layout (auth guard + sidebar/header)
  authedLayout.addChildren([
    dashboardRoute,
    ...devRoutes,
    usersRoute,
    billingRoute,
    plansRoute,
    claimsRoute,
    claimDetailRoute,
    settingsRoute,
  ]),
])

export const router = createRouter({ routeTree })

// TypeScript module augmentation for type-safe routing
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
