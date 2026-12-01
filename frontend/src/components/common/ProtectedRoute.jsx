import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Wrap a route element: <ProtectedRoute roles={['citizen']}><ReportPage /></ProtectedRoute>
// Redirects guests/wrong-role users back to the home page instead of showing
// a broken or empty screen.
export default function ProtectedRoute({ roles, children }) {
  const { role, loading } = useAuth();

  if (loading) return null; // avoid a flash-redirect while /auth/me is still resolving

  if (!roles.includes(role)) {
    return <Navigate to="/" replace />;
  }
  return children;
}
