'use client';
import { useState, useEffect } from 'react';
import { routeDocument, sendForApproval } from '@/actions/routing';
import { getDepartments, getUsers } from '@/actions/documents';

export function RouteDocumentButton({ documentId }: { documentId: number }) {
  const [showModal, setShowModal] = useState(false);
  const [mode, setMode] = useState<'route' | 'approve'>('route');
  const [departments, setDepartments] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (showModal) {
      getDepartments().then(setDepartments);
      getUsers().then(setUsers);
    }
  }, [showModal]);

  async function handleRoute(formData: FormData) {
    setSending(true);
    formData.set('documentId', documentId.toString());
    const result = await routeDocument(formData);
    setSending(false);
    if (result.error) { setMessage(result.error); return; }
    setShowModal(false);
    setMessage('');
  }

  async function handleApproval(formData: FormData) {
    setSending(true);
    formData.set('documentId', documentId.toString());
    const result = await sendForApproval(formData);
    setSending(false);
    if (result.error) { setMessage(result.error); return; }
    setShowModal(false);
    setMessage('');
  }

  return (
    <>
      <button className="btn btn-primary" onClick={() => setShowModal(true)}>📨 Route Document</button>
      <button className="btn btn-secondary" onClick={() => { setMode('approve'); setShowModal(true); }}>✅ Send for Approval</button>

      {showModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal">
            <div className="modal-header">
              <h2>{mode === 'route' ? '📨 Route Document' : '✅ Send for Approval'}</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>✕</button>
            </div>
            {mode === 'route' ? (
              <form action={handleRoute}>
                <div className="modal-body">
                  {message && <div className="login-error">⚠ {message}</div>}
                  <div className="form-group">
                    <label className="form-label">Action</label>
                    <select className="form-select" name="action" required>
                      <option value="sent">Send</option>
                      <option value="forwarded">Forward</option>
                      <option value="returned">Return to Sender</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Send to User</label>
                    <select className="form-select" name="toUserId">
                      <option value="">Select user (optional)...</option>
                      {users.filter(u => u.isActive).map(u => (
                        <option key={u.id} value={u.id}>{u.firstName} {u.lastName} — {u.departmentName}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Or send to Department</label>
                    <select className="form-select" name="toDepartmentId">
                      <option value="">Select department (optional)...</option>
                      {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Comments</label>
                    <textarea className="form-textarea" name="comments" placeholder="Add a note..." rows={3} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Due Date (optional)</label>
                    <input className="form-input" type="date" name="dueDate" />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={sending}>{sending ? 'Sending...' : 'Send Document'}</button>
                </div>
              </form>
            ) : (
              <form action={handleApproval}>
                <div className="modal-body">
                  {message && <div className="login-error">⚠ {message}</div>}
                  <div className="form-group">
                    <label className="form-label">Select Approvers (in order)</label>
                    <select className="form-select" name="approverIds" required>
                      <option value="">Select approver...</option>
                      {users.filter(u => u.isActive && ['ceo', 'director', 'hod'].includes(u.role)).map(u => (
                        <option key={u.id} value={u.id}>{u.firstName} {u.lastName} — {u.title}</option>
                      ))}
                    </select>
                    <span className="form-hint">Select the approver for this document</span>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Comments</label>
                    <textarea className="form-textarea" name="comments" placeholder="Reason for approval..." rows={3} />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-success" disabled={sending}>{sending ? 'Submitting...' : 'Submit for Approval'}</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
