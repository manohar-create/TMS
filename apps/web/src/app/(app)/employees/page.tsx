'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { UserAvatar } from '@/components/shared/user-avatar';
import { InviteEmployeeDialog } from '@/components/employees/invite-employee-dialog';
import { formatDate } from '@/lib/utils';
import type { Employee } from '@/lib/types';

export default function EmployeesPage() {
  const { user } = useAuth();

  const { data: employees, isLoading } = useQuery<Employee[]>({
    queryKey: ['employees'],
    queryFn: async () => (await api.get('/users')).data,
  });

  const { data: invitations } = useQuery<any[]>({
    queryKey: ['invitations'],
    queryFn: async () => (await api.get('/users/invitations')).data,
    enabled: user?.role === 'SUPER_ADMIN' || user?.role === 'MANAGER',
  });

  const canInvite = user && ['SUPER_ADMIN', 'MANAGER'].includes(user.role);
  const pendingInvitations = invitations?.filter((i) => i.status === 'PENDING') ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Employees</h1>
          <p className="text-sm text-muted-foreground">Everyone with access to this workspace.</p>
        </div>
        {canInvite && <InviteEmployeeDialog />}
      </div>

      {pendingInvitations.length > 0 && (
        <Card className="bg-amber-500/5 border-amber-500/30">
          <CardContent className="p-4">
            <p className="mb-2 text-sm font-semibold">Pending Invitations ({pendingInvitations.length})</p>
            <div className="flex flex-wrap gap-2">
              {pendingInvitations.map((inv) => (
                <Badge key={inv.id} variant="warning">
                  {inv.email} · {inv.role.replace('_', ' ')}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <Skeleton className="h-96" />
      ) : (
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="p-3">Employee</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Designation</th>
                  <th className="p-3">Country</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Joined</th>
                </tr>
              </thead>
              <tbody>
                {employees?.map((emp) => (
                  <tr key={emp.id} className="border-b border-border/60 last:border-none hover:bg-accent/30">
                    <td className="flex items-center gap-2 p-3">
                      <UserAvatar name={emp.name} imageUrl={emp.profilePictureUrl} />
                      <div>
                        <p className="font-medium">{emp.name}</p>
                        <p className="text-xs text-muted-foreground">{emp.email}</p>
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge variant="secondary">{emp.role.replace('_', ' ')}</Badge>
                    </td>
                    <td className="p-3">{emp.department?.name ?? '—'}</td>
                    <td className="p-3">{emp.designation ?? '—'}</td>
                    <td className="p-3">{emp.country ?? '—'}</td>
                    <td className="p-3">
                      <Badge variant={emp.status === 'ACTIVE' ? 'success' : 'outline'}>{emp.status}</Badge>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{formatDate(emp.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
