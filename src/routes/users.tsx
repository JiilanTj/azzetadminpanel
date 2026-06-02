import { useState } from 'react'
import { createRoute } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod/v4'
import { authedLayout } from './_authed'
import { roleMiddleware } from '@/middleware/role.middleware'
import {
  useAdmins,
  useInviteAdmin,
  useUpdateAdmin,
  useDeleteAdmin,
} from '@/hooks/use-admins'
import { useAuthStore } from '@/stores/auth.store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { AdminListResponse } from '@/lib/api/types/admins.types'
import type { AdminRole } from '@/lib/api/types'
import { PlusIcon } from '@radix-ui/react-icons'

export const usersRoute = createRoute({
  getParentRoute: () => authedLayout,
  path: '/users',
  beforeLoad: roleMiddleware.requireAdminsAccess,
  component: UsersPage,
})

const PAGE_SIZE = 20

const ROLES: AdminRole[] = ['SUPER_ADMIN', 'ENGINEER', 'REVIEWER', 'SUPPORT']

const inviteSchema = z.object({
  email: z.email('Enter a valid email address.'),
  name: z.string().min(2, 'Name is required.'),
  role: z.enum(['SUPER_ADMIN', 'ENGINEER', 'REVIEWER', 'SUPPORT']),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
})

type InviteForm = z.infer<typeof inviteSchema>

function UsersPage() {
  const currentAdminId = useAuthStore(s => s.admin?.id)
  const [page, setPage] = useState(1)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState<AdminListResponse | null>(null)

  const { data: admins, isLoading, error } = useAdmins(page, PAGE_SIZE)
  const inviteMutation = useInviteAdmin()
  const updateMutation = useUpdateAdmin()
  const deleteMutation = useDeleteAdmin()

  const hasMore = (admins?.length ?? 0) === PAGE_SIZE

  const inviteForm = useForm<InviteForm>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { email: '', name: '', role: 'SUPPORT', password: '' },
  })

  const formatDate = (dateStr?: string | null) =>
    dateStr
      ? new Intl.DateTimeFormat('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date(dateStr))
      : '—'

  const onInvite = inviteForm.handleSubmit(async (values) => {
    try {
      await inviteMutation.mutateAsync(values)
      inviteForm.reset()
      setInviteOpen(false)
    } catch {
      // toast handled in mutation
    }
  })

  const handleUpdateRole = async (admin: AdminListResponse, role: AdminRole) => {
    if (admin.role === role) return
    try {
      await updateMutation.mutateAsync({ id: admin.id, body: { role } })
      setEditingAdmin(null)
    } catch {
      // toast handled in mutation
    }
  }

  const handleToggleStatus = async (admin: AdminListResponse) => {
    const nextStatus = admin.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'
    try {
      await updateMutation.mutateAsync({ id: admin.id, body: { status: nextStatus } })
    } catch {
      // toast handled in mutation
    }
  }

  const handleDelete = async (admin: AdminListResponse) => {
    if (admin.id === currentAdminId) return
    if (!window.confirm(`Remove admin ${admin.email}?`)) return
    try {
      await deleteMutation.mutateAsync(admin.id)
    } catch {
      // toast handled in mutation
    }
  }

  return (
    <div className="p-6 max-w-6xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-(--gray-12) tracking-tight">Admin Users</h1>
          <p className="text-sm text-(--gray-10) mt-1">
            Manage platform administrator accounts and roles.
          </p>
        </div>
        <Button variant="solid" size="2" onClick={() => setInviteOpen(true)} className="gap-1.5">
          <PlusIcon className="h-4 w-4" />
          Invite Admin
        </Button>
      </div>

      <div className="rounded-2xl border border-(--gray-4) bg-surface overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16 text-(--gray-10)">Loading admins...</div>
        ) : error ? (
          <div className="p-6 text-red-600">Failed to load admins.</div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>MFA</TableHead>
                  <TableHead>Last login</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!admins || admins.length === 0 ? (
                  <TableEmpty colSpan={7} message="No admins found." />
                ) : (
                  admins.map((admin) => (
                    <TableRow key={admin.id}>
                      <TableCell className="font-medium">{admin.name}</TableCell>
                      <TableCell>{admin.email}</TableCell>
                      <TableCell>
                        <Badge variant="gray">{admin.role.replace('_', ' ')}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={admin.status === 'ACTIVE' ? 'success' : 'warning'}>
                          {admin.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{admin.mfa_enabled ? 'Enabled' : 'Off'}</TableCell>
                      <TableCell className="text-(--gray-10) text-xs">
                        {formatDate(admin.last_login)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="1"
                            onClick={() => setEditingAdmin(admin)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="1"
                            onClick={() => handleToggleStatus(admin)}
                            disabled={admin.id === currentAdminId}
                          >
                            {admin.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="1"
                            className="text-(--red-11)"
                            onClick={() => handleDelete(admin)}
                            disabled={admin.id === currentAdminId || deleteMutation.isPending}
                          >
                            Remove
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            {(page > 1 || hasMore) && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-(--gray-4)">
                <Button
                  variant="ghost"
                  size="2"
                  disabled={page <= 1}
                  onClick={() => setPage(p => p - 1)}
                >
                  Previous
                </Button>
                <span className="text-xs text-(--gray-10)">Page {page}</span>
                <Button
                  variant="ghost"
                  size="2"
                  disabled={!hasMore}
                  onClick={() => setPage(p => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Admin</DialogTitle>
            <DialogDescription>
              Create a new administrator account with the selected role.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onInvite} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="invite-name">Name</Label>
              <Input id="invite-name" {...inviteForm.register('name')} />
              {inviteForm.formState.errors.name && (
                <p className="text-xs text-red-500">{inviteForm.formState.errors.name.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="invite-email">Email</Label>
              <Input id="invite-email" type="email" {...inviteForm.register('email')} />
              {inviteForm.formState.errors.email && (
                <p className="text-xs text-red-500">{inviteForm.formState.errors.email.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="invite-role">Role</Label>
              <Select
                value={inviteForm.watch('role')}
                onValueChange={(v) => inviteForm.setValue('role', v as AdminRole)}
              >
                <SelectTrigger id="invite-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map(role => (
                    <SelectItem key={role} value={role}>
                      {role.replace('_', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="invite-password">Temporary password</Label>
              <Input id="invite-password" type="password" {...inviteForm.register('password')} />
              {inviteForm.formState.errors.password && (
                <p className="text-xs text-red-500">
                  {inviteForm.formState.errors.password.message}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setInviteOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="solid" loading={inviteMutation.isPending}>
                Send invite
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingAdmin} onOpenChange={(open) => !open && setEditingAdmin(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Admin Role</DialogTitle>
            <DialogDescription>
              Update role for {editingAdmin?.email}
            </DialogDescription>
          </DialogHeader>
          {editingAdmin && (
            <div className="space-y-4">
              <Select
                value={editingAdmin.role}
                onValueChange={(v) => handleUpdateRole(editingAdmin, v as AdminRole)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map(role => (
                    <SelectItem key={role} value={role}>
                      {role.replace('_', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setEditingAdmin(null)}>
                  Close
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
