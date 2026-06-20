import { Link, useNavigate } from 'react-router-dom';
import { Search, LogOut } from 'lucide-react';
import Logo from '../common/Logo.jsx';
import useAuth from '../../hooks/useAuth.js';
import useProfile from '../../hooks/useProfile.js';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { activeProfile } = useProfile();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-4 sm:px-8 h-16 bg-flix-bg/90 backdrop-blur-sm border-b border-white/5">
      <div className="flex items-center gap-8">
        <Link to="/browse">
          <Logo />
        </Link>
        {user && (
          <nav className="hidden sm:flex items-center gap-5 text-sm text-flix-muted">
            <Link to="/browse" className="hover:text-flix-text transition">Browse</Link>
            <Link to="/my-list" className="hover:text-flix-text transition">My List</Link>
          </nav>
        )}
      </div>

      {user && (
        <div className="flex items-center gap-4">
          <Link to="/search" aria-label="Search" className="text-flix-text hover:text-flix-primaryLight transition">
            <Search size={20} />
          </Link>
          {activeProfile && (
            <div className="flex items-center gap-2">
              <img
                src={activeProfile.avatar || 'https://api.dicebear.com/7.x/shapes/svg?seed=' + activeProfile.profileName}
                alt={activeProfile.profileName}
                className="w-8 h-8 rounded-md object-cover"
              />
              <span className="hidden sm:inline text-sm text-flix-text">{activeProfile.profileName}</span>
            </div>
          )}
          <button
            onClick={handleLogout}
            aria-label="Log out"
            className="text-flix-muted hover:text-flix-text transition"
          >
            <LogOut size={18} />
          </button>
        </div>
      )}
    </header>
  );
};

export default Navbar;
