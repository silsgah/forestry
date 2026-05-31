'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { SessionPayload } from '@/types';
import { getRoleLabel, getInitials } from '@/lib/utils';
import { logoutAction } from '@/actions/auth';

const navItems = [
  { section: 'Main', items: [
    { label: 'Dashboard', href: '/dashboard', icon: '📊' },
    { label: 'Inbox', href: '/dashboard/inbox', icon: '📥' },
    { label: 'Sent', href: '/dashboard/sent', icon: '📤' },
    { label: 'Approvals', href: '/dashboard/approvals', icon: '✅' },
  ]},
  { section: 'Documents', items: [
    { label: 'All Documents', href: '/dashboard/documents', icon: '📄' },
    { label: 'Create New', href: '/dashboard/documents/new', icon: '➕' },
  ]},
  { section: 'Organization', items: [
    { label: 'Departments', href: '/dashboard/departments', icon: '🏢' },
    { label: 'Users', href: '/dashboard/users', icon: '👥', roles: ['admin', 'ceo'] as string[] },
  ]},
];

export function SidebarNav({ session }: { session: SessionPayload }) {
  const pathname = usePathname();

  return (
    <aside className="sidebar" id="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">🌳</div>
        <div className="sidebar-brand">
          <h2>FC Ghana</h2>
          <span>Document Management</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((section) => (
          <div className="sidebar-section" key={section.section}>
            <div className="sidebar-section-title">{section.section}</div>
            {section.items
              .filter(item => !item.roles || item.roles.includes(session.role))
              .map((item) => {
                const isActive = pathname === item.href || 
                  (item.href !== '/dashboard' && pathname.startsWith(item.href));
                return (
                  <Link key={item.href} href={item.href} className={`sidebar-link ${isActive ? 'active' : ''}`}>
                    <span className="sidebar-link-icon">{item.icon}</span>
                    {item.label}
                  </Link>
                );
              })}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="avatar avatar-sm" style={{ background: '#2E7D32' }}>
          {getInitials(session.firstName, session.lastName)}
        </div>
        <div className="sidebar-user-info">
          <div className="name">{session.firstName} {session.lastName}</div>
          <div className="role">{getRoleLabel(session.role)}</div>
        </div>
        <form action={logoutAction}>
          <button type="submit" className="topbar-btn" title="Sign Out" style={{ color: 'rgba(255,255,255,0.5)' }}>
            🚪
          </button>
        </form>
      </div>
    </aside>
  );
}
