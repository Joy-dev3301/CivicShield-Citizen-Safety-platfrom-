import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { loginWithPassword, logout, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleStaffLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await loginWithPassword(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  if (user) {
    return (
      <div className="card" style={{ maxWidth: 420, margin: '40px auto', textAlign: 'center' }}>
        <p>Logged in as <b>{user.name}</b> ({user.role})</p>
        <button className="btn" onClick={() => { logout(); navigate('/'); }}>Log out</button>
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: 420, margin: '40px auto' }}>
      <h2 style={{ marginTop: 0 }}>Welcome to CivicShield</h2>

      <a href={authApi.googleLoginUrl()} className="btn" style={{ display: 'block', textAlign: 'center', textDecoration: 'none', marginBottom: 18 }}>
        Continue with Google (Citizen)
      </a>

      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}>
        <p style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 0 }}>Staff / Admin login</p>
        <form onSubmit={handleStaffLogin} style={{ display: 'grid', gap: 10 }}>
          <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
            style={{ border: '1px solid var(--line)', borderRadius: 10, padding: '10px 12px' }} />
          <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            style={{ border: '1px solid var(--line)', borderRadius: 10, padding: '10px 12px' }} />
          {error && <span style={{ color: 'var(--danger)', fontSize: 12.5 }}>{error}</span>}
          <button type="submit" className="btn btn-primary">Log in</button>
        </form>
      </div>
    </div>
  );
}
