import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Sparkles, Shield, Lock, Mail, ArrowRight, KeyRound, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export const AdminLogin = () => {
  const { login, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('adminViju@gmail.com');
  const [password, setPassword] = useState('vijuChalge123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      showToast('Welcome back, Administrator!', 'success');
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
      showToast(err.message || 'Login failed. Please check your credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('adminViju@gmail.com');
    setPassword('vijuChalge123');
    setError('');
  };

  return (
    <div className="min-h-screen pt-28 pb-20 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.06)_0,transparent_70%)] pointer-events-none"></div>

      <div className="relative z-10 max-w-md w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gold-gradient p-0.5 shadow-lg shadow-amber-500/20 mx-auto mb-4">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Shield className="w-6 h-6 text-amber-400" />
            </div>
          </div>
          <h1 className="text-2xl font-serif font-bold text-white">EventEase Admin Portal</h1>
          <p className="text-xs text-slate-400 mt-1">
            Sign in to manage client enquiries, services, packages, and gallery
          </p>
        </div>

        {/* Demo Credentials Quick Fill Chip */}
        <div
          onClick={handleFillDemo}
          className="mb-6 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center justify-between cursor-pointer hover:bg-amber-500/15 transition-colors"
          title="Click to fill admin credentials"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Admin:</strong> adminViju@gmail.com / vijuChalge123
            </span>
          </div>
          <span className="text-[10px] uppercase font-bold text-amber-400 underline">Fill</span>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-amber-400" /> Administrator Email
            </label>
            <input
              type="email"
              id="admin-login-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              placeholder="adminViju@gmail.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-400" /> Password
            </label>
            <input
              type="password"
              id="admin-login-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            id="admin-login-submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gold-gradient text-slate-950 font-bold text-sm shadow-xl shadow-amber-500/20 hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-6"
          >
            {loading ? (
              'Authenticating...'
            ) : (
              <>
                Sign In to Dashboard <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
