import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { SidebarNav } from '@/components/layout/SidebarNav';
import { Topbar } from '@/components/layout/Topbar';
import './dashboard.css';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/login');

  return (
    <div className="dashboard-layout">
      <SidebarNav session={session} />
      <div className="main-content">
        <Topbar session={session} />
        <main className="content-area animate-fade">
          {children}
        </main>
      </div>
    </div>
  );
}
