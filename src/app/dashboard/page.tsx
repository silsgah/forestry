import Link from 'next/link';
import { getDashboardStats, getRecentActivity } from '@/actions/documents';
import { getSession } from '@/lib/auth';
import { getRelativeTime, getActionLabel, getTypeLabel, getRoleLabel } from '@/lib/utils';

export default async function DashboardPage() {
  const session = await getSession();
  const stats = await getDashboardStats();
  const activity = await getRecentActivity();

  if (!session || !stats) return null;

  return (
    <div className="animate-slide">
      <div className="page-header">
        <div>
          <h1>Welcome, {session.firstName}!</h1>
          <p>{getRoleLabel(session.role)} • {session.departmentName || 'Forestry Commission'}</p>
        </div>
        <div className="page-actions">
          <Link href="/dashboard/documents/new" className="btn btn-primary">
            ➕ New Document
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid">
        <Link href="/dashboard/approvals" className="stat-card">
          <div className="stat-icon orange">📋</div>
          <div className="stat-info">
            <h3>{stats.pendingApprovals}</h3>
            <p>Pending Approvals</p>
          </div>
        </Link>
        <Link href="/dashboard/inbox" className="stat-card">
          <div className="stat-icon blue">📥</div>
          <div className="stat-info">
            <h3>{stats.inboxCount}</h3>
            <p>Unread Inbox</p>
          </div>
        </Link>
        <Link href="/dashboard/sent" className="stat-card">
          <div className="stat-icon green">📤</div>
          <div className="stat-info">
            <h3>{stats.sentCount}</h3>
            <p>Sent Documents</p>
          </div>
        </Link>
        <Link href="/dashboard/documents" className="stat-card">
          <div className="stat-icon red">📄</div>
          <div className="stat-info">
            <h3>{stats.totalDocuments}</h3>
            <p>Total Documents</p>
          </div>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="card mb-24">
        <div className="card-header">
          <h3>Quick Actions</h3>
        </div>
        <div className="card-body" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/dashboard/documents/new?type=memo" className="btn btn-secondary">📝 New Memo</Link>
          <Link href="/dashboard/documents/new?type=letter" className="btn btn-secondary">✉️ New Letter</Link>
          <Link href="/dashboard/documents/new?type=report" className="btn btn-secondary">📊 New Report</Link>
          <Link href="/dashboard/documents/new?type=circular" className="btn btn-secondary">📢 New Circular</Link>
          <Link href="/dashboard/documents/new?type=minutes" className="btn btn-secondary">📋 New Minutes</Link>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="card-header">
          <h3>Recent Activity</h3>
          <Link href="/dashboard/inbox" className="btn btn-ghost btn-sm">View All →</Link>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Document</th>
                <th>From</th>
                <th>Action</th>
                <th>Type</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {activity.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>No recent activity</td></tr>
              ) : (
                activity.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link href={`/dashboard/documents/${item.documentId}`} className="table-link">
                        {item.docTitle}
                      </Link>
                      <div className="text-xs text-muted">{item.docRef}</div>
                    </td>
                    <td>{item.fromFirstName} {item.fromLastName}</td>
                    <td><span className={`badge ${item.action === 'approved' ? 'badge-success' : item.action === 'rejected' ? 'badge-danger' : 'badge-info'}`}>{getActionLabel(item.action)}</span></td>
                    <td><span className="badge badge-neutral">{getTypeLabel(item.docType)}</span></td>
                    <td className="text-sm text-muted">{getRelativeTime(item.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
