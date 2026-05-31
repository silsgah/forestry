import Link from 'next/link';
import { getPendingApprovals } from '@/actions/documents';
import { getRelativeTime, getTypeLabel, getPriorityLabel } from '@/lib/utils';
import { ApprovalActions } from '@/components/documents/ApprovalActions';

export default async function ApprovalsPage() {
  const items = await getPendingApprovals();

  return (
    <div className="animate-slide">
      <div className="page-header">
        <div><h1>✅ Pending Approvals</h1><p>{items.length} documents awaiting your approval</p></div>
      </div>
      {items.length === 0 ? (
        <div className="card"><div className="card-body empty-state"><h3>All clear!</h3><p>No documents pending your approval.</p></div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {items.map((item) => (
            <div className="card" key={item.approvalId}>
              <div className="card-body" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24 }}>
                <div style={{ flex: 1 }}>
                  <div className="flex items-center gap-8 mb-8">
                    <span className="badge badge-neutral">{getTypeLabel(item.docType)}</span>
                    <span className={`badge ${item.docPriority === 'urgent' ? 'badge-danger' : 'badge-neutral'}`}>{getPriorityLabel(item.docPriority)}</span>
                    <span className="text-xs text-muted">{item.docRef}</span>
                  </div>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>
                    <Link href={`/dashboard/documents/${item.documentId}`} className="table-link">{item.docTitle}</Link>
                  </h3>
                  <p className="text-sm text-muted">{item.docSubject}</p>
                  <div className="text-xs text-muted mt-8">
                    From: <strong>{item.creatorFirstName} {item.creatorLastName}</strong> ({item.creatorTitle}) • {item.deptName} • {getRelativeTime(item.approvalCreatedAt)}
                  </div>
                </div>
                <ApprovalActions approvalId={item.approvalId} documentId={item.documentId} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
