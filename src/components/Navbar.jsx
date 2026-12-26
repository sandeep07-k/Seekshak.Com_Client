import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';
import { Avatar } from './Avatar';

export const Navbar = () => {
  const { user, unreadCount, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath =
    user?.role === 'tutor' ? '/tutor/dashboard' : '/student/dashboard';

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition ${
      isActive ? 'text-brand-600' : 'text-slate-600 hover:text-slate-900'
    }`;

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" onClick={() => setOpen(false)}>
          <BrandLogo />
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/tuitions" className={navLinkClass}>
            Find Tuitions
          </NavLink>
          <NavLink to="/tutors" className={navLinkClass}>
            Find Tutors
          </NavLink>
          {user && (
            <NavLink to={dashboardPath} className={navLinkClass}>
              Dashboard
            </NavLink>
          )}
          <NavLink to="/how-it-works" className={navLinkClass}>
            How It Works
          </NavLink>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!user ? (
            <>
              <Link to="/login" className="btn-secondary px-4 py-2">
                Log in
              </Link>
              <Link to="/register" className="btn-primary px-4 py-2">
                Get Started
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/notifications"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-brand-200 hover:text-brand-600"
                title="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-accent-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-brand-200"
              >
                <Avatar src={user.profileImage} name={user.name || user.email} size="sm" />
                <span className="max-w-[110px] truncate">{user.name || 'Account'}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                title="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/tuitions" onClick={() => setOpen(false)} className="py-1.5 text-sm font-semibold text-slate-700">
              Find Tuitions
            </Link>
            <Link to="/tutors" onClick={() => setOpen(false)} className="py-1.5 text-sm font-semibold text-slate-700">
              Find Tutors
            </Link>
            <Link to="/how-it-works" onClick={() => setOpen(false)} className="py-1.5 text-sm font-semibold text-slate-700">
              How It Works
            </Link>
            {user ? (
              <>
                <Link to={dashboardPath} onClick={() => setOpen(false)} className="py-1.5 text-sm font-semibold text-brand-600">
                  Dashboard
                </Link>
                <Link to="/notifications" onClick={() => setOpen(false)} className="py-1.5 text-sm font-semibold text-slate-700">
                  Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
                </Link>
                <Link to="/profile" onClick={() => setOpen(false)} className="inline-flex items-center gap-2 py-1.5 text-sm font-semibold text-slate-700">
                  <UserIcon className="h-4 w-4" /> Profile & Settings
                </Link>
                <button type="button" onClick={handleLogout} className="btn-secondary mt-2 w-full">
                  Log out
                </button>
              </>
            ) : (
              <div className="mt-2 flex gap-2">
                <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary flex-1">
                  Log in
                </Link>
                <Link to="/register" onClick={() => setOpen(false)} className="btn-primary flex-1">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
