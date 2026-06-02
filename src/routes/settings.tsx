import { createRoute } from '@tanstack/react-router'
import { authedLayout } from './_authed'
import { useMe } from '@/hooks/use-admin-auth'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export const settingsRoute = createRoute({
  getParentRoute: () => authedLayout,
  path: '/settings',
  component: SettingsPage,
})

function SettingsPage() {
  const { data: admin, isLoading, error } = useMe()

  const formatDate = (dateStr?: string | null) =>
    dateStr
      ? new Intl.DateTimeFormat('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date(dateStr))
      : 'Never'

  return (
    <div className="p-6 max-w-2xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-(--gray-12) tracking-tight">Settings</h1>
        <p className="text-sm text-(--gray-10) mt-1">Your administrator profile and account details.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Loaded from the server via GET /admin/auth/me</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-(--gray-10)">Loading profile...</p>
          ) : error ? (
            <p className="text-sm text-red-600">Failed to load profile.</p>
          ) : admin ? (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <div>
                <dt className="text-(--gray-9) mb-0.5">Name</dt>
                <dd className="font-medium text-(--gray-12)">{admin.name}</dd>
              </div>
              <div>
                <dt className="text-(--gray-9) mb-0.5">Email</dt>
                <dd className="font-medium text-(--gray-12)">{admin.email}</dd>
              </div>
              <div>
                <dt className="text-(--gray-9) mb-0.5">Role</dt>
                <dd>
                  <Badge variant="gray">{admin.role.replace('_', ' ')}</Badge>
                </dd>
              </div>
              <div>
                <dt className="text-(--gray-9) mb-0.5">Status</dt>
                <dd>
                  <Badge variant={admin.status === 'ACTIVE' ? 'success' : 'warning'}>
                    {admin.status}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-(--gray-9) mb-0.5">Two-factor auth</dt>
                <dd className="font-medium text-(--gray-12)">
                  {admin.mfa_enabled ? 'Enabled' : 'Not enabled'}
                </dd>
              </div>
              <div>
                <dt className="text-(--gray-9) mb-0.5">Last login</dt>
                <dd className="font-medium text-(--gray-12)">{formatDate(admin.last_login)}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-(--gray-9) mb-0.5">Account created</dt>
                <dd className="font-medium text-(--gray-12)">{formatDate(admin.created_at)}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-(--gray-10)">No profile data available.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
