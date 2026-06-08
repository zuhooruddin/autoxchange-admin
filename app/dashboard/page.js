'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Users, Car, Bike, Wrench, FileText, Shield, Building2, TrendingUp, Clock, Star, ChevronRight, ArrowUpRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getStats } from '@/lib/api';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStats()
      .then(r => setStats(r.data.stats))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statCards = stats ? [
    { label: 'Total Users',      value: stats.totalUsers?.toLocaleString(),      icon: Users,     color: 'text-blue-400',   bg: 'bg-blue-400/10 border-blue-400/20',   href: '/dashboard/users' },
    { label: 'Car Listings',     value: stats.totalCars?.toLocaleString(),       icon: Car,       color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20', href: '/dashboard/listings?tab=cars' },
    { label: 'Bike Listings',    value: stats.totalBikes?.toLocaleString(),      icon: Bike,      color: 'text-green-400',  bg: 'bg-green-400/10 border-green-400/20',  href: '/dashboard/listings?tab=bikes' },
    { label: 'Auto Parts',       value: stats.totalParts?.toLocaleString(),      icon: Wrench,    color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/20', href: '/dashboard/listings?tab=parts' },
    { label: 'Verified Dealers', value: stats.totalDealers?.toLocaleString(),    icon: Building2, color: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/20', href: '/dashboard/dealers' },
    { label: 'Inspections',      value: stats.totalInspections?.toLocaleString(),icon: Shield,    color: 'text-cyan-400',   bg: 'bg-cyan-400/10 border-cyan-400/20',    href: '/dashboard/inspections' },
    { label: 'Published Blogs',  value: stats.totalBlogs?.toLocaleString(),      icon: FileText,  color: 'text-pink-400',   bg: 'bg-pink-400/10 border-pink-400/20',    href: '/dashboard/blogs' },
    { label: 'Total Listings',   value: stats.totalListings?.toLocaleString(),   icon: TrendingUp,color: 'text-indigo-400', bg: 'bg-indigo-400/10 border-indigo-400/20', href: '/dashboard/listings?tab=cars' },
  ] : [];

  const chartData = stats?.monthlyListings?.map(d => ({
    name: MONTHS[d._id.month - 1],
    listings: d.count,
  })) || [];

  const pieData = stats ? [
    { name: 'Cars',  value: stats.totalCars  || 0, color: '#ea580c' },
    { name: 'Bikes', value: stats.totalBikes || 0, color: '#3b82f6' },
    { name: 'Parts', value: stats.totalParts || 0, color: '#8b5cf6' },
  ] : [];

  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_,i) => <div key={i} className="h-28 bg-[#0b1120] rounded-2xl border border-[#1a2540]"/>)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 h-64 bg-[#0b1120] rounded-2xl border border-[#1a2540]"/>
        <div className="h-64 bg-[#0b1120] rounded-2xl border border-[#1a2540]"/>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-2">
          {stats?.newUsersToday > 0 && (
            <div className="badge-green px-3 py-1.5 text-xs">
              <ArrowUpRight className="w-3 h-3"/> +{stats.newUsersToday} users today
            </div>
          )}
          {stats?.pendingInspections > 0 && (
            <div className="badge-orange px-3 py-1.5 text-xs">
              <Clock className="w-3 h-3"/> {stats.pendingInspections} pending inspections
            </div>
          )}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, bg, href }) => (
          <Link key={label} href={href}
            className="card p-5 hover:border-[#1a2540] transition-all duration-200 hover:-translate-y-0.5 group">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${bg}`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <ChevronRight className="w-4 h-4 text-slate-700 group-hover:text-slate-500 transition-colors" />
            </div>
            <p className="text-2xl font-display font-bold text-white mb-0.5">{value ?? '—'}</p>
            <p className="text-slate-500 text-xs font-medium">{label}</p>
          </Link>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Area Chart */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-white font-display font-semibold">Monthly Car Listings</h3>
              <p className="text-slate-500 text-xs mt-0.5">New listings per month (last 6 months)</p>
            </div>
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorListings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ea580c" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ea580c" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#f1f5f9' }}
                  itemStyle={{ color: '#ea580c' }}
                />
                <Area type="monotone" dataKey="listings" stroke="#ea580c" strokeWidth={2} fill="url(#colorListings)" dot={{ fill: '#ea580c', strokeWidth: 0, r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-slate-600 text-sm">No chart data yet. Run the seed script to populate data.</div>
          )}
        </div>

        {/* Pie Chart */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-white font-display font-semibold">Listing Breakdown</h3>
              <p className="text-slate-500 text-xs mt-0.5">By vehicle category</p>
            </div>
          </div>
          {pieData.some(d => d.value > 0) ? (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#f1f5f9' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-3">
                {pieData.map(({ name, value, color }) => (
                  <div key={name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                      <span className="text-slate-400">{name}</span>
                    </div>
                    <span className="text-white font-medium">{value?.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-48 flex items-center justify-center text-slate-600 text-sm text-center">No data yet.<br/>Run seed script first.</div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: 'Pending Inspections', value: stats?.pendingInspections || 0, desc: 'awaiting confirmation', href: '/dashboard/inspections', color: 'from-blue-600/20', icon: Shield, badge: 'badge-orange' },
          { title: 'Featured Listings', value: stats?.featuredCars || 0, desc: 'cars currently featured', href: '/dashboard/listings?tab=cars', color: 'from-yellow-600/20', icon: Star, badge: 'badge-orange' },
          { title: 'New Users Today', value: stats?.newUsersToday || 0, desc: 'registered today', href: '/dashboard/users', color: 'from-green-600/20', icon: Users, badge: 'badge-green' },
        ].map(({ title, value, desc, href, color, icon: Icon }) => (
          <Link key={title} href={href}
            className={`card p-5 bg-gradient-to-br ${color} to-transparent hover:border-[#1a2540] transition-all hover:-translate-y-0.5 group`}>
            <div className="flex items-start justify-between mb-3">
              <Icon className="w-6 h-6 text-blue-500" />
              <ChevronRight className="w-4 h-4 text-slate-700 group-hover:text-slate-500" />
            </div>
            <p className="text-3xl font-display font-bold text-white mb-1">{value}</p>
            <p className="text-white font-medium text-sm">{title}</p>
            <p className="text-slate-500 text-xs mt-0.5">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
