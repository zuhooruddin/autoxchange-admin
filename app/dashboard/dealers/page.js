'use client';
import { useState, useEffect, useCallback } from 'react';
import { Building2, Search, Shield, Star, CheckCircle, XCircle, Phone, MapPin } from 'lucide-react';
import { getAdminDealers, updateDealer } from '@/lib/api';
import toast from 'react-hot-toast';

export default function DealersPage() {
  const [dealers, setDealers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState('');

  const fetchDealers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 15, ...(verifiedFilter !== '' ? { verified: verifiedFilter } : {}) };
      const res = await getAdminDealers(params);
      setDealers(res.data.dealers || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
      setCurrentPage(page);
    } catch { setDealers([]); }
    finally { setLoading(false); }
  }, [verifiedFilter]);

  useEffect(() => { fetchDealers(1); }, [verifiedFilter]);

  const handleToggle = async (id, field, current) => {
    try {
      await updateDealer(id, { [field]: !current });
      setDealers(prev => prev.map(d => d._id === id ? { ...d, [field]: !current } : d));
      toast.success(`${field === 'isVerified' ? 'Verification' : field === 'isFeatured' ? 'Featured' : 'Status'} updated`);
    } catch { toast.error('Update failed'); }
  };

  const handlePlanChange = async (id, joinedPlan) => {
    try {
      await updateDealer(id, { joinedPlan });
      setDealers(prev => prev.map(d => d._id === id ? { ...d, joinedPlan } : d));
      toast.success('Plan updated');
    } catch { toast.error('Update failed'); }
  };

  const PLAN_STYLES = { free: 'badge-slate', basic: 'badge-blue', pro: 'badge-orange', enterprise: 'badge-green' };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Dealers Management</h1>
          <p className="text-slate-500 text-sm">{total.toLocaleString()} registered dealers</p>
        </div>
        <div className="flex items-center gap-2">
          {[{ label: 'All', value: '' }, { label: 'Verified', value: 'true' }, { label: 'Unverified', value: 'false' }].map(({ label, value }) => (
            <button key={label} onClick={() => setVerifiedFilter(value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${verifiedFilter === value ? 'bg-blue-600 text-white' : 'bg-[#111827] border border-[#1a2540] text-slate-400 hover:text-white'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="p-4 border-b border-[#1a2540] flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search dealers..." className="input-field pl-10 py-2" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="border-b border-[#1a2540] bg-[#0b1120]/50">
              <tr>
                <th className="th">Dealer</th>
                <th className="th">Contact</th>
                <th className="th">City</th>
                <th className="th">Type</th>
                <th className="th">Plan</th>
                <th className="th">Verified</th>
                <th className="th">Featured</th>
                <th className="th">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>{[...Array(8)].map((_, j) => <td key={j} className="td"><div className="h-4 bg-[#111827] rounded animate-pulse" /></td>)}</tr>
                ))
              ) : dealers.length === 0 ? (
                <tr><td colSpan={8} className="td text-center py-14 text-slate-500">No dealers found</td></tr>
              ) : dealers.map(dealer => (
                <tr key={dealer._id} className="hover:bg-[#0b1120]/40 transition-colors">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#111827] border border-[#1a2540] flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {dealer.logo
                          ? <img src={dealer.logo} alt="" className="w-full h-full object-cover" />
                          : <span className="text-white font-bold text-sm">{dealer.businessName?.[0]}</span>}
                      </div>
                      <div>
                        <p className="text-white font-medium text-sm">{dealer.businessName}</p>
                        <p className="text-slate-500 text-xs">{dealer.user?.email || '—'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="td">
                    {dealer.phone && (
                      <a href={`tel:${dealer.phone}`} className="flex items-center gap-1 text-slate-400 text-xs hover:text-blue-400 transition-colors">
                        <Phone className="w-3 h-3" />{dealer.phone}
                      </a>
                    )}
                  </td>
                  <td className="td">
                    <span className="flex items-center gap-1 text-slate-400 text-xs">
                      <MapPin className="w-3 h-3" />{dealer.city}
                    </span>
                  </td>
                  <td className="td">
                    <span className="badge-slate text-xs">{dealer.dealerType}</span>
                  </td>
                  <td className="td">
                    <select value={dealer.joinedPlan || 'free'} onChange={e => handlePlanChange(dealer._id, e.target.value)}
                      className="bg-[#111827] border border-[#1a2540] text-slate-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-blue-500 capitalize">
                      {['free','basic','pro','enterprise'].map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </td>
                  <td className="td">
                    <button onClick={() => handleToggle(dealer._id, 'isVerified', dealer.isVerified)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${dealer.isVerified ? 'bg-green-600/15 text-green-400 border-green-600/20' : 'bg-[#111827] text-slate-500 border-[#1a2540] hover:border-green-600/30'}`}>
                      {dealer.isVerified ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {dealer.isVerified ? 'Yes' : 'No'}
                    </button>
                  </td>
                  <td className="td">
                    <button onClick={() => handleToggle(dealer._id, 'isFeatured', dealer.isFeatured)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${dealer.isFeatured ? 'bg-blue-600/15 text-blue-400 border-blue-600/20' : 'bg-[#111827] text-slate-500 border-[#1a2540] hover:border-blue-600/30'}`}>
                      <Star className={`w-3 h-3 ${dealer.isFeatured ? 'fill-current' : ''}`} />
                      {dealer.isFeatured ? 'Yes' : 'No'}
                    </button>
                  </td>
                  <td className="td">
                    <button onClick={() => handleToggle(dealer._id, 'isActive', dealer.isActive)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${dealer.isActive ? 'bg-green-600/15 text-green-400 border-green-600/20' : 'bg-red-600/15 text-red-400 border-red-600/20'}`}>
                      {dealer.isActive ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {dealer.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-[#1a2540]">
            <p className="text-slate-500 text-sm">Page {currentPage} of {pages}</p>
            <div className="flex gap-2">
              <button onClick={() => fetchDealers(currentPage - 1)} disabled={currentPage === 1}
                className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40">Prev</button>
              {[...Array(Math.min(pages, 5))].map((_, i) => (
                <button key={i} onClick={() => fetchDealers(i + 1)}
                  className={`w-8 h-8 rounded-lg text-xs font-medium ${currentPage === i+1 ? 'bg-blue-600 text-white' : 'bg-[#111827] border border-[#1a2540] text-slate-400'}`}>
                  {i + 1}
                </button>
              ))}
              <button onClick={() => fetchDealers(currentPage + 1)} disabled={currentPage === pages}
                className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
