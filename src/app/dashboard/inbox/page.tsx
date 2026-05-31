import Link from 'next/link';
import { getInboxDocuments } from '@/actions/documents';
import { getRelativeTime, getActionLabel, getTypeLabel, getPriorityLabel } from '@/lib/utils';

export default async function InboxPage() {
  const items = await getInboxDocuments();

  return (
    <div className="animate-slide">
      <div className="page-header">
        <div><h1>📥 Inbox</h1><p>{items.length} documents received</p></div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th></th><th>Document</th><th>From</th><th>Action</th><th>Type</th><th>Priority</th><th>Received</th></tr></thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 60, color: 'var(--color-text-muted)' }}>
                  <div>📭</div><h3 style={{ marginTop: 12 }}>Inbox is empty</h3><p>No documents have been sent to you yet.</p>
                </td></tr>
              ) : items.map((item) => (
                <tr key={item.movementId} style={{ fontWeight: item.isRead ? 400 : 600, background: item.isRead ? 'transparent' : 'var(--color-primary-50)' }}>
                  <td style={{ width: 8 }}>{!item.isRead && <span className="badge-dot green" />}</td>
                  <td>
                    <Link href={`/dashboard/documents/${item.documentId}`} className="table-link">{item.docTitle}</Link>
                    <div className="text-xs text-muted" style={{ fontWeight: 400 }}>{item.docRef}</div>
                  </td>
                  <td style={{ fontWeight: 400 }}>
                    <div>{item.fromFirstName} {item.fromLastName}</div>
                    <div className="text-xs text-muted">{item.fromDeptName}</div>
                  </td>
                  <td><span className={`badge ${item.action === 'approved' ? 'badge-success' : item.action === 'rejected' ? 'badge-danger' : 'badge-info'}`}>{getActionLabel(item.action)}</span></td>
                  <td><span className="badge badge-neutral">{getTypeLabel(item.docType)}</span></td>
                  <td><span className={`badge ${item.docPriority === 'urgent' ? 'badge-danger' : item.docPriority === 'confidential' ? 'badge-warning' : 'badge-neutral'}`}>{getPriorityLabel(item.docPriority)}</span></td>
                  <td className="text-sm text-muted" style={{ fontWeight: 400 }}>{getRelativeTime(item.movementDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
