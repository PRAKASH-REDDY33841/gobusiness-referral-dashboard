import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import { API_BASE, isDemoMode, mockSignIn } from '../data/mockApi';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Redirect authenticated users to dashboard /
  useEffect(() => {
    const token = Cookies.get('jwt_token');
    if (token) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (isDemoMode) {
      const result = mockSignIn(email, password);
      if (result.ok) {
        Cookies.set('jwt_token', result.data.token);
        navigate('/', { replace: true });
      } else {
        setErrorMessage(result.message);
      }
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/auth/signin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data?.data?.token) {
        // Save token in cookie
        Cookies.set('jwt_token', data.data.token);
        navigate('/', { replace: true });
      } else {
        // Display error message
        setErrorMessage(data?.message || 'Invalid email or password');
      }
    } catch {
      setErrorMessage('Network error occurred. Please try again.');
    }
  };

  return (
    <div className="auth-page fade-in">
      <main className="card auth-card" id="login-container">
        <div className="auth-header">
          <h1 className="auth-logo">Go Business</h1>
          <p className="auth-subtitle">Sign in to open your referral dashboard.</p>
          {isDemoMode && (
            <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#94a3b8' }}>
              Demo mode: enter any email and password to explore.
            </p>
          )}
        </div>

        {errorMessage && (
          <div className="alert alert-danger" role="alert">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email-input" className="form-label">Email</label>
            <input
              id="email-input"
              type="email"
              className="form-control"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password-input" className="form-label">Password</label>
            <input
              id="password-input"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary auth-btn"
          >
            Sign in
          </button>
        </form>
      </main>
    </div>
  );
};

export default Login;
