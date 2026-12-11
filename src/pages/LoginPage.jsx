import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ErrorBanner, PasswordInput, getErrorMessage } from '../components/ui';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const OAUTH_ERRORS = {
  account_not_found:
    'Your account was not found. Accounts are created by the administrator — contact them to get access.',
  account_inactive:
    'Your account has been deactivated. Please contact the administrator.',
  oauth_email_missing:
    'Could not retrieve your email from the OAuth provider. Please try a different sign-in method.',
  oauth_failed: 'OAuth sign-in failed. Please try again.',
};

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const rawError = params.get('error') || '';
  const [email, setEmail] = useState('admin@bluehorizon.local');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState(OAUTH_ERRORS[rawError] || (rawError ? 'Sign-in failed. Please try again.' : ''));
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      const dest = data.role === 'ADMIN' ? '/admin' : data.role === 'STAFF' ? '/staff' : '/resident';
      navigate(dest);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-visual">
        <div className="auth-visual-inner">
          <p className="hero-brand">Blue Horizon</p>
          <h2>Living elevated by the coast</h2>
          <p>Manage flats, residents, services and visitors from one secure portal.</p>
        </div>
      </div>
      <div className="auth-form-panel">
        <form className="auth-card" onSubmit={onSubmit}>
          <h1>Sign in</h1>
          <p className="muted">Welcome back to Blue Horizon</p>
          <ErrorBanner message={error} />
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Password
            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              id="login-password"
            />
          </label>
          <button className="btn primary full" disabled={loading} type="submit">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
          <div className="divider"><span>or continue with</span></div>
          <div className="oauth-row">
            <a className="btn oauth" href={`${API}/oauth2/authorization/google`}>Google</a>
            <a className="btn oauth" href={`${API}/oauth2/authorization/github`}>GitHub</a>
          </div>
          <p className="muted center" style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
            Accounts are created by the administrator.
          </p>
        </form>
      </div>
    </div>
  );
}
