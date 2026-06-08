'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Car, Bike, Wrench, FileText, Shield,
  Users, Building2, Settings, LogOut, ChevronRight, X
} from 'lucide-react';
import { useAdminStore } from '@/lib/store';
import toast from 'react-hot-toast';

const navItems = [
  { label: 'Dashboard',  href: '/dashboard',                  icon: LayoutDashboard },
  { label: 'Cars',       href: '/dashboard/listings?tab=cars', icon: Car },
  { label: 'Bikes',      href: '/dashboard/listings?tab=bikes',icon: Bike },
  { label: 'Auto Parts', href: '/dashboard/listings?tab=parts',icon: Wrench },
  { label: 'Users',      href: '/dashboard/users',             icon: Users },
  { label: 'Dealers',    href: '/dashboard/dealers',           icon: Building2 },
  { label: 'Inspections',href: '/dashboard/inspections',       icon: Shield },
  { label: 'Blog',       href: '/dashboard/blogs',             icon: FileText },
  { label: 'Settings',   href: '/dashboard/settings',          icon: Settings },
];

export default function Sidebar({ mobile, onClose }) {
  const pathname          = usePathname();
  const router            = useRouter();
  const { user, logout }  = useAdminStore();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    router.push('/');
  };

  const isActive = (href) => {
    const base = href.split('?')[0];
    return pathname === base || (base !== '/dashboard' && pathname.startsWith(base));
  };

  return (
    <aside className={`flex flex-col h-full w-64 bg-[#05080f] border-r border-[#1a2540]
                       ${mobile ? 'fixed inset-y-0 left-0 z-50 shadow-2xl shadow-blue-950/60' : ''}`}>

      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-[#1a2540]">
        <div className="flex items-center gap-3">
          <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700
                          flex items-center justify-center shadow-lg shadow-blue-600/30">
            <Car className="w-5 h-5 text-white" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-cyan-400
                             border-2 border-[#05080f]" />
          </div>
          <div>
            <p className="text-white font-display font-bold text-sm leading-none">AutoXchange</p>
            <p className="text-cyan-400 text-[9px] font-bold tracking-widest uppercase leading-none mt-1">
              Admin Panel
            </p>
          </div>
        </div>
        {mobile && (
          <button onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-[#111827] transition-all">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* User chip */}
      {user && (
        <div className="px-4 py-3 border-b border-[#1a2540]">
          <div className="flex items-center gap-3 bg-[#0b1120] rounded-xl p-3 border border-[#1a2540]">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500
                            flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm font-semibold truncate">{user.name}</p>
              <p className="text-blue-400 text-[10px] font-bold uppercase tracking-wider">Administrator</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link key={href} href={href} onClick={onClose}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm
                          font-medium transition-all duration-150 group ${
                active
                  ? 'bg-blue-600/15 text-blue-400 border border-blue-600/25'
                  : 'text-slate-500 hover:text-white hover:bg-white/[0.04]'
              }`}>
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 flex-shrink-0 transition-colors ${
                  active ? 'text-blue-400' : 'text-slate-600 group-hover:text-slate-300'
                }`} />
                {label}
              </div>
              {active && <ChevronRight className="w-3.5 h-3.5 text-blue-500" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer links */}
      <div className="px-3 py-4 border-t border-[#1a2540] space-y-0.5">
        <a href="http://localhost:3000" target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600
                     hover:text-slate-300 hover:bg-white/[0.04] transition-all">
          <Car className="w-4 h-4" /> View Live Site
        </a>
        <button onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm
                     text-red-500/70 hover:text-red-400 hover:bg-red-500/10 transition-all">
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </aside>
  );
}
