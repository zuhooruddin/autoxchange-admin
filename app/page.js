'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Car, Lock, Mail, Eye, EyeOff, Shield } from 'lucide-react';
import { adminLogin } from '@/lib/api';
import { useAdminStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function AdminLoginPage() {
  const router = useRouter();
  const { setAuth, init, user } = useAdminStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    init();
    if (useAdminStore.getState().user?.role === 'admin') {
      router.replace('/dashboard');
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await adminLogin(form);
      if (res.data.user.role !== 'admin') {
        toast.error('Access denied. Admin privileges required.');
        return;
      }
      setAuth(res.data.token, res.data.user);
      toast.success('Welcome back, Admin!');
      router.push('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#05080f] flex items-center justify-center px-4">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(234,88,12,0.12)_0%,_transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(234,88,12,0.06)_0%,_transparent_50%)]" />
        <div className="absolute inset-0 opacity-[0.02]"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.1) 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-2xl shadow-blue-600/40 mb-4">
            <Car className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-xl font-display font-bold text-white">AutoXchange PK</h1>
          <div className="inline-flex items-center gap-1.5 mt-2 bg-blue-600/10 border border-blue-600/20 rounded-full px-3 py-1">
            <Shield className="w-3 h-3 text-blue-500" />
            <span className="text-blue-400 text-xs font-semibold uppercase tracking-wider">Admin Panel</span>
          </div>
        </div>

        <div className="card p-7 shadow-2xl">
          <h2 className="text-lg font-display font-bold text-white mb-1">Admin Sign In</h2>
          <p className="text-slate-500 text-sm mb-6">Restricted access — admins only</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-slate-400 text-xs font-medium block mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input type="email" required value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  placeholder="admin@autoxchange.pk"
                  className="input-field pl-10" />
              </div>
            </div>

            <div>
              <label className="text-slate-400 text-xs font-medium block mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input type={showPw ? 'text' : 'password'} required value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="Enter password"
                  className="input-field pl-10 pr-10" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full justify-center py-3 mt-2 disabled:opacity-60">
              {loading
                ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Signing in...</>
                : <><Shield className="w-4 h-4" />Access Dashboard</>
              }
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-[#1a2540]">
            <p className="text-slate-600 text-xs text-center mb-2">Demo Admin Credentials</p>
            <div className="bg-[#111827]/50 rounded-lg p-3 text-xs text-slate-500 space-y-1">
              <div className="flex justify-between"><span>Email:</span><span className="text-slate-300 font-mono">admin@autoxchange.pk</span></div>
              <div className="flex justify-between"><span>Password:</span><span className="text-slate-300 font-mono">Admin@1234</span></div>
            </div>
          </div>
        </div>

        <p className="text-center text-slate-700 text-xs mt-6">
          © {new Date().getFullYear()} AutoXchange PK. All rights reserved.
        </p>
      </div>
    </div>
  );
}
