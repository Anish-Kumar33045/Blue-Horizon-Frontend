import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LoadingBlock } from '../components/ui';

export default function OAuthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { applyToken } = useAuth();

  useEffect(() => {
    // If backend redirected here with an error param, forward it to login
    const error = params.get('error');
    if (error) {
      navigate(`/login?error=${error}`);
      return;
    }

    const token = params.get('token');
    if (!token) {
      navigate('/login?error=oauth_failed');
      return;
    }

    applyToken(token);
    api.get('/api/auth/me')
      .then((res) => {
        localStorage.setItem('bh_user', JSON.stringify(res.data));
        const role = res.data.role;
        navigate(role === 'ADMIN' ? '/admin' : role === 'STAFF' ? '/staff' : '/resident', { replace: true });
      })
      .catch(() => navigate('/login?error=oauth_failed', { replace: true }));
  }, [params, applyToken, navigate]);

  return <LoadingBlock />;
}
