import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Layers, Menu, X, ArrowRight, LogOut, User, LayoutDashboard, FolderKanban, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from '../components/NotificationBell';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMenu = () => setIsOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/login');
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md shadow-sm border-b border-slate-200/80 py-3.5'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group focus:outline-none"
            onClick={closeMenu}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-blue-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight text-slate-900">
                  Team<span className="text-indigo-600">Forge</span>
                </span>
                <span className="text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                  Campus
                </span>
              </div>
              <span className="text-[10px] text-slate-600 font-medium tracking-wide">
                Student Project Hub
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className={`flex items-center gap-1.5 transition-colors ${
                    location.pathname === '/dashboard'
                      ? 'text-indigo-600 font-bold'
                      : 'text-slate-600 font-medium hover:text-indigo-600'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <Link
                  to="/projects"
                  className={`flex items-center gap-1.5 transition-colors ${
                    location.pathname === '/projects'
                      ? 'text-indigo-600 font-bold'
                      : 'text-slate-600 font-medium hover:text-indigo-600'
                  }`}
                >
                  <FolderKanban className="w-4 h-4" />
                  <span>Projects</span>
                </Link>
                <Link
                  to="/explore"
                  className={`flex items-center gap-1.5 transition-colors ${
                    location.pathname === '/explore'
                      ? 'text-indigo-600 font-bold'
                      : 'text-slate-600 font-medium hover:text-indigo-600'
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>Explore Teams</span>
                </Link>
              </>
            ) : null}
            <a
              href="/#features"
              className="hover:text-indigo-600 transition-colors focus:outline-none"
            >
              Features
            </a>
            <a
              href="/#how-it-works"
              className="hover:text-indigo-600 transition-colors focus:outline-none"
            >
              How It Works
            </a>
            <a
              href="/#solutions"
              className="hover:text-indigo-600 transition-colors focus:outline-none"
            >
              Solutions
            </a>
            <a
              href="/#preview"
              className="hover:text-indigo-600 transition-colors focus:outline-none"
            >
              Platform Tour
            </a>
          </nav>

          {/* Desktop Action Buttons */}
          <div className="hidden md:flex items-center gap-3.5">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <NotificationBell />
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'S'}
                  </div>
                  <span className="text-xs font-bold text-slate-800">
                    {user?.name?.split(' ')[0] || 'Student'}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  title="Log out"
                  className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-700 hover:text-indigo-600 px-3.5 py-2 transition-colors rounded-lg hover:bg-slate-100"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg shadow-sm shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all hover:translate-y-[-1px] active:translate-y-[0px]"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Actions & Hamburger Button */}
          <div className="md:hidden flex items-center gap-1.5">
            {isAuthenticated && <NotificationBell />}
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-4 shadow-xl animate-in slide-in-from-top duration-200">
          <div className="flex flex-col space-y-3 font-medium text-slate-700">
            {isAuthenticated && (
              <>
                <Link
                  to="/dashboard"
                  onClick={closeMenu}
                  className="px-3 py-2 rounded-md bg-indigo-50 text-indigo-700 font-semibold flex items-center gap-2"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>My Dashboard</span>
                </Link>
                <Link
                  to="/projects"
                  onClick={closeMenu}
                  className="px-3 py-2 rounded-md hover:bg-slate-50 text-slate-700 font-semibold flex items-center gap-2"
                >
                  <FolderKanban className="w-4 h-4" />
                  <span>Projects</span>
                </Link>
                <Link
                  to="/explore"
                  onClick={closeMenu}
                  className="px-3 py-2 rounded-md hover:bg-slate-50 text-slate-700 font-semibold flex items-center gap-2"
                >
                  <Compass className="w-4 h-4" />
                  <span>Explore Teams</span>
                </Link>
              </>
            )}
            <a
              href="/#features"
              onClick={closeMenu}
              className="px-3 py-2 rounded-md hover:bg-slate-50 hover:text-indigo-600 transition-colors"
            >
              Features
            </a>
            <a
              href="/#how-it-works"
              onClick={closeMenu}
              className="px-3 py-2 rounded-md hover:bg-slate-50 hover:text-indigo-600 transition-colors"
            >
              How It Works
            </a>
            <a
              href="/#solutions"
              onClick={closeMenu}
              className="px-3 py-2 rounded-md hover:bg-slate-50 hover:text-indigo-600 transition-colors"
            >
              Solutions
            </a>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2.5">
            {isAuthenticated ? (
              <div className="space-y-2">
                <div className="text-xs text-slate-500 px-1">
                  Signed in as <strong className="text-slate-800">{user?.name}</strong> ({user?.email})
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="w-full text-center py-2.5 px-4 text-sm font-semibold text-slate-700 hover:text-indigo-600 border border-slate-200 rounded-lg"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="w-full flex items-center justify-center gap-2 text-center py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
                >
                  <span>Create Free Account</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
