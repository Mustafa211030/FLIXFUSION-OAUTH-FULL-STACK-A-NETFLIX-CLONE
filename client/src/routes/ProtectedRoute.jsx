import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import useProfile from '../hooks/useProfile.js';
import Spinner from '../components/common/Spinner.jsx';

// FlixFusion: two layers of protection composed via one prop rather than
// two separate wrapper components — "are you logged in" and "have you
// picked a profile" are different questions answered by different
// contexts (Auth vs Profile), but most real routes need both checked
// together, in this exact order.
const ProtectedRoute = ({ requireProfile = false }) => {
  const { status: authStatus } = useAuth();
  const { activeProfileId } = useProfile();

  if (authStatus === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size={32} />
      </div>
    );
  }

  if (authStatus === 'unauthenticated') {
    return <Navigate to="/login" replace />;
  }

  if (requireProfile && !activeProfileId) {
    return <Navigate to="/profiles" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
