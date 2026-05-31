'use client';
import { usePathname } from 'next/navigation';
import type { SessionPayload } from '@/types';
import { getRoleLabel } from '@/lib/utils';

const breadcrumbLabels: Record<string, string> = {
  dashboard: 'Dashboard',
  documents: 'Documents',
  inbox: 'Inbox',
  sent: 'Sent Items',
  approvals: 'Approvals',
  departments: 'Departments',
  users: 'Users',
  new: 'Create New',
};

export function Topbar({ session }: { session: SessionPayload }) {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="topbar-breadcrumb">
          {segments.map((seg, i) => (
            <span key={seg}>
              {i > 0 && <span>/</span>}
              {breadcrumbLabels[seg] || seg}
            </span>
          ))}
        </div>
      </div>
      <div className="topbar-right">
        <div className="topbar-search">
          <span style={{ opacity: 0.4 }}>🔍</span>
          <input type="text" placeholder="Search documents..." />
        </div>
        <button className="topbar-btn" title="Notifications">
          🔔
          <span className="topbar-notification-dot" />
        </button>
        <div style={{ marginLeft: 8, fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
          {session.departmentName || getRoleLabel(session.role)}
        </div>
      </div>
    </header>
  );
}
