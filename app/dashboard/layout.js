'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, Bell, Search } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import { useAdminStore } from '@/lib/store';

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const { init, user } = useAdminStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    init();
    const token = localStorage.getItem('axp_admin_token');
    const stored = localStorage.getItem('axp_admin_user');
    if (!token || !stored) { router.replace('/'); return; }
    const parsed = JSON.parse(stored);
    if (parsed.role !== 'admin') { router.replace('/'); return; }
    setReady(true);
  }, []);

  if (!ready) return (
    <div className="min-h-screen bg-[#05080f] flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-500 text-sm">Loading admin panel...</p>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#05080f] overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <>
          <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
          <Sidebar mobile onClose={() => setSidebarOpen(false)} />
        </>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex-shrink-0 h-14 bg-[#0b1120] border-b border-[#1a2540] flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-white hover:bg-[#111827] transition-all">
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 bg-[#111827] border border-[#1a2540] rounded-xl px-3 py-2 w-56">
              <Search className="w-4 h-4 text-slate-500 flex-shrink-0" />
              <input placeholder="Quick search..." className="bg-transparent text-sm text-slate-300 placeholder-slate-600 outline-none w-full" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#111827] transition-all">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full" />
            </button>
            {user && (
              <div className="flex items-center gap-2 pl-2 border-l border-[#1a2540]">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-sm">
                  {user.name?.[0]?.toUpperCase()}
                </div>
                <div className="hidden sm:block">
                  <p className="text-white text-xs font-medium leading-none">{user.name?.split(' ')[0]}</p>
                  <p className="text-blue-500 text-xs leading-none mt-0.5">Admin</p>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-[#05080f] p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
