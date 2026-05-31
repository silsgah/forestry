'use client';
import { useActionState } from 'react';
import { loginAction } from '@/actions/auth';
import type { LoginState } from '@/actions/auth';
import './login.css';

export default function LoginPage() {
  const [state, formAction, pending] = useActionState<LoginState | undefined, FormData>(loginAction, undefined);

  return (
    <div className="login-page">
      <div className="login-branding">
        <div className="logo-icon">🌳</div>
        <h1>Forestry Commission<br />of Ghana</h1>
        <p className="subtitle">
          Paperless Document Management System — Streamlining official correspondence, 
          approvals, and records across all divisions and departments.
        </p>
        <div className="login-features">
          <div className="login-feature"><span className="login-feature-dot" /> Secure document routing &amp; tracking</div>
          <div className="login-feature"><span className="login-feature-dot" /> Multi-level approval workflows</div>
          <div className="login-feature"><span className="login-feature-dot" /> Complete audit trail for every document</div>
          <div className="login-feature"><span className="login-feature-dot" /> Role-based access across all departments</div>
        </div>
      </div>

      <div className="login-form-wrap">
        <div className="login-card">
          <h2>Welcome Back</h2>
          <p className="login-subtitle">Sign in to access the Document Management System</p>

          {state?.error && (
            <div className="login-error">
              <span>⚠</span> {state.error}
            </div>
          )}

          <form action={formAction}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address</label>
              <input className="form-input" id="email" name="email" type="email" placeholder="your.name@fcghana.gov.gh" required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <input className="form-input" id="password" name="password" type="password" placeholder="Enter your password" required />
            </div>
            <button className="btn btn-primary" type="submit" disabled={pending}>
              {pending ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="login-demo">
            <details>
              <summary>Demo Credentials</summary>
              <table>
                <tbody>
                  <tr><td>CEO</td><td>ceo@fcghana.gov.gh</td></tr>
                  <tr><td>Director</td><td>director.fsd@fcghana.gov.gh</td></tr>
                  <tr><td>HOD</td><td>hod.finance@fcghana.gov.gh</td></tr>
                  <tr><td>Secretary</td><td>secretary@fcghana.gov.gh</td></tr>
                  <tr><td>Officer</td><td>officer.fsd@fcghana.gov.gh</td></tr>
                  <tr><td colSpan={2}><em>Password: password123</em></td></tr>
                </tbody>
              </table>
            </details>
          </div>

          <div className="login-footer">
            © 2026 Forestry Commission of Ghana. All rights reserved.
          </div>
        </div>
      </div>
    </div>
  );
}
