import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sparkles, Menu, X, Shield, Phone, ArrowRight, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export const Navbar = ({ onOpenEnquiry }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout, admin } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'Packages', path: '/packages' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header
      id="main-navbar-header"
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled ? 'bg-[#0b1120]/90 backdrop-blur-xl border-b border-slate-800/80 shadow-2xl py-3.5' : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" id="navbar-brand-logo" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gold-gradient p-0.5 shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-serif font-bold tracking-tight text-white flex items-center gap-1">
              Event<span className="text-gold-gradient">Ease</span>
            </span>
            <span className="text-[10px] uppercase tracking-widest text-slate-400 -mt-1 font-semibold">
              Event Planning
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav id="desktop-nav-links" className="hidden lg:flex items-center gap-1 bg-slate-900/60 border border-slate-800/80 px-4 py-1.5 rounded-full backdrop-blur-md">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              id={`nav-link-${link.name.toLowerCase()}`}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                isActive(link.path)
                  ? 'bg-amber-500/15 text-amber-400 font-semibold border border-amber-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Right Action CTAs */}
        <div className="hidden lg:flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/admin/dashboard"
                id="navbar-admin-dash-btn"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/30 text-xs font-semibold transition-all"
              >
                <LayoutDashboard className="w-4 h-4" /> Admin Portal
              </Link>
              <button
                id="navbar-admin-logout-btn"
                onClick={logout}
                title="Log Out"
                className="p-2 rounded-xl bg-slate-800/60 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 border border-slate-800 transition-all"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/admin/login"
              id="navbar-admin-login-btn"
              title="Admin Portal"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-slate-400 hover:text-slate-200 text-xs font-semibold hover:bg-slate-800/60 transition-all"
            >
              <Shield className="w-3.5 h-3.5 text-slate-400" /> Admin
            </Link>
          )}

          <button
            id="navbar-cta-plan-btn"
            onClick={onOpenEnquiry}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gold-gradient text-slate-950 text-sm font-bold shadow-lg shadow-amber-500/20 hover:opacity-95 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            Plan Your Event <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          id="mobile-menu-toggle-btn"
          onClick={() => setIsOpen(!isOpen)}
          className="lg:hidden p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:text-amber-400 transition-colors"
          aria-label="Toggle Menu"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden fixed inset-x-0 top-[72px] bg-[#0b1120]/98 backdrop-blur-2xl border-b border-slate-800 px-6 py-6 shadow-2xl flex flex-col gap-4 animate-in slide-in-from-top-4"
        >
          <div className="flex flex-col gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                id={`mobile-nav-link-${link.name.toLowerCase()}`}
                className={`px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                  isActive(link.path)
                    ? 'bg-amber-500/15 text-amber-400 font-semibold border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-800 flex flex-col gap-3">
            <button
              id="mobile-plan-event-btn"
              onClick={() => {
                setIsOpen(false);
                onOpenEnquiry();
              }}
              className="w-full py-3 rounded-xl bg-gold-gradient text-slate-950 font-bold text-center flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
            >
              Plan Your Event <ArrowRight className="w-4 h-4" />
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/admin/dashboard"
                  id="mobile-admin-portal-link"
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-amber-400 text-center font-semibold text-sm border border-amber-500/30 flex items-center justify-center gap-2"
                >
                  <LayoutDashboard className="w-4 h-4" /> Admin Dashboard
                </Link>
                <button
                  onClick={logout}
                  className="p-2.5 rounded-xl bg-rose-950/40 text-rose-300 border border-rose-900/50"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/admin/login"
                id="mobile-admin-login-link"
                className="py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 text-center font-medium text-sm flex items-center justify-center gap-2"
              >
                <Shield className="w-4 h-4" /> Admin Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
