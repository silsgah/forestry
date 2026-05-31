'use client';
import { useActionState } from 'react';
import { useRouter } from 'next/navigation';
import { createDocument } from '@/actions/documents';
import { useState, useRef } from 'react';
import { RichTextEditor } from '@/components/documents/RichTextEditor';

export default function NewDocumentPage() {
  const router = useRouter();
  const [isConfidential, setIsConfidential] = useState(false);
  const bodyRef = useRef('');

  async function handleSubmit(prevState: any, formData: FormData) {
    formData.set('isConfidential', isConfidential.toString());
    formData.set('body', bodyRef.current);
    const result = await createDocument(formData);
    if (result.error) return { error: result.error };
    if (result.success && result.documentId) {
      router.push(`/dashboard/documents/${result.documentId}`);
    }
    return { success: true };
  }

  const [state, formAction, pending] = useActionState(handleSubmit, null);

  return (
    <div className="animate-slide">
      <div className="page-header">
        <div><h1>Create New Document</h1><p>Fill in the document details below</p></div>
      </div>
      <div className="card">
        <div className="card-body">
          {state?.error && <div className="login-error" style={{ marginBottom: 20 }}>⚠ {state.error}</div>}
          <form action={formAction}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="type">Document Type *</label>
                <select className="form-select" id="type" name="type" required>
                  <option value="">Select type...</option>
                  <option value="memo">Memo</option>
                  <option value="letter">Letter</option>
                  <option value="report">Report</option>
                  <option value="minutes">Minutes</option>
                  <option value="circular">Circular</option>
                  <option value="contract">Contract</option>
                  <option value="permit">Permit</option>
                  <option value="policy">Policy Document</option>
                  <option value="invoice">Invoice / Financial</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="priority">Priority *</label>
                <select className="form-select" id="priority" name="priority" required>
                  <option value="normal">Normal</option>
                  <option value="urgent">Urgent</option>
                  <option value="confidential">Confidential</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="title">Document Title *</label>
              <input className="form-input" id="title" name="title" placeholder="Enter document title" required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="subject">Subject *</label>
              <input className="form-input" id="subject" name="subject" placeholder="Brief subject description" required />
            </div>
            <div className="form-group">
              <label className="form-label">Document Body</label>
              <RichTextEditor
                onChange={(html) => { bodyRef.current = html; }}
                placeholder="Start typing your document content... Use the toolbar above for formatting."
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="tags">Tags</label>
              <input className="form-input" id="tags" name="tags" placeholder="e.g., budget, quarterly, assessment (comma-separated)" />
              <span className="form-hint">Separate tags with commas for easier searchability</span>
            </div>
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={isConfidential} onChange={(e) => setIsConfidential(e.target.checked)} />
                <span className="form-label" style={{ margin: 0 }}>Mark as Confidential</span>
              </label>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', paddingTop: 16, borderTop: '1px solid var(--color-border-light)' }}>
              <button type="button" className="btn btn-secondary" onClick={() => router.back()}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={pending}>
                {pending ? 'Creating...' : '📄 Create Document'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
