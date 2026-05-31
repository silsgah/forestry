import Link from 'next/link';
import { getSentDocuments } from '@/actions/documents';
import { getRelativeTime, getTypeLabel } from '@/lib/utils';

export default async function SentPage() {
  const items = await getSentDocuments();

  return (
    <div className="animate-slide">
      <div className="page-header">
        <div><h1>📤 Sent Items</h1><p>{items.length} documents sent</p></div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Document</th><th>Sent To</th><th>Type</th><th>Status</th><th>Read</th><th>Sent</th></tr></thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 60, color: 'var(--color-text-muted)' }}>
                  <h3>No sent documents</h3><p>Documents you route will appear here.</p>
                </td></tr>
              ) : items.map((item) => (
                <tr key={item.movementId}>
                  <td>
                    <Link href={`/dashboard/documents/${item.documentId}`} className="table-link">{item.docTitle}</Link>
                    <div className="text-xs text-muted">{item.docRef}</div>
                  </td>
                  <td>{item.toName || item.toDeptName || '—'}</td>
                  <td><span className="badge badge-neutral">{getTypeLabel(item.docType)}</span></td>
                  <td><span className={`badge ${item.docStatus === 'approved' ? 'badge-success' : item.docStatus === 'rejected' ? 'badge-danger' : 'badge-info'}`}>{item.docStatus?.replace('_', ' ')}</span></td>
                  <td>{item.isRead ? <span className="badge badge-success">Read</span> : <span className="badge badge-warning">Unread</span>}</td>
                  <td className="text-sm text-muted">{getRelativeTime(item.movementDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
