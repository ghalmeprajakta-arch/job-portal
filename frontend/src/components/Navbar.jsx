import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  LayoutDashboard,
  PlusCircle,
  User,
  LogOut,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Briefcase size={20} />
          </span>
          <span>HireFlow</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className="nav-link">
            <Search size={16} />
            Browse Jobs
          </NavLink>

          {user?.role === 'seeker' && (
            <NavLink to="/dashboard/seeker" className="nav-link">
              <LayoutDashboard size={16} />
              My Applications
            </NavLink>
          )}

          {(user?.role === 'employer' || user?.role === 'admin') && (
            <>
              <NavLink to="/dashboard/employer" className="nav-link">
                <LayoutDashboard size={16} />
                Employer Hub
              </NavLink>
              <NavLink to="/post-job" className="nav-link">
                <PlusCircle size={16} />
                Post a Job
              </NavLink>
            </>
          )}

          {user && (
            <NavLink to="/profile" className="nav-link">
              <User size={16} />
              Profile
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="user-pill">
                <span>{user.name}</span>
                <span className="role-tag">{user.role}</span>
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
