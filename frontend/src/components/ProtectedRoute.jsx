import { Navigate } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';
import { useAuth, getHomeRouteForRole } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <Spinner animation="border" variant="info" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.type)) {
    return <Navigate to={getHomeRouteForRole(user.type)} replace />;
  }

  return children;
};

export default ProtectedRoute;
