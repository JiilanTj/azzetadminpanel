import { createRouter } from '@tanstack/react-router'
import { rootRoute } from './routes/__root'
import { indexRoute } from './routes/index'
import { uiOverviewRoute } from './routes/ui-overview'
import { loginRoute } from './routes/login'

const routeTree = rootRoute.addChildren([indexRoute, uiOverviewRoute, loginRoute])

export const router = createRouter({ routeTree })

// TypeScript module augmentation for type-safe routing
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
