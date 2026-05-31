import { getUsers } from '@/actions/documents';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getRoleLabel, getInitials } from '@/lib/utils';

export default async function UsersPage() {
  const session = await getSession();
  if (!session || !['admin', 'ceo'].includes(session.role)) redirect('/dashboard');
  
  const allUsers = await getUsers();

  const roleColors: Record<string, string> = {
    admin: '#6366F1', ceo: '#0D3B13', director: '#1B5E20', hod: '#2E7D32',
    secretary: '#D97706', officer: '#2563EB', registry: '#7C3AED',
  };

  return (
    <div className="animate-slide">
      <div className="page-header">
        <div><h1>👥 User Management</h1><p>{allUsers.length} registered users</p></div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>User</th><th>Role</th><th>Department</th><th>Title</th><th>Status</th></tr></thead>
            <tbody>
              {allUsers.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-12">
                      <div className="avatar avatar-sm" style={{ background: roleColors[u.role] || 'var(--color-primary)' }}>
                        {getInitials(u.firstName, u.lastName)}
                      </div>
                      <div>
                        <div className="font-medium">{u.firstName} {u.lastName}</div>
                        <div className="text-xs text-muted">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-primary">{getRoleLabel(u.role)}</span></td>
                  <td className="text-sm">{u.departmentName || '—'}</td>
                  <td className="text-sm text-muted">{u.title || '—'}</td>
                  <td>{u.isActive ? <span className="badge badge-success">Active</span> : <span className="badge badge-danger">Inactive</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
