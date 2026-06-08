'use client';
import { useState, useEffect, useCallback } from 'react';
import { Shield, Search, Clock, CheckCircle, XCircle, ChevronDown, Calendar, Phone, Car, Bike } from 'lucide-react';
import { getAdminInspections, updateInspection } from '@/lib/api';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['pending','confirmed','in_progress','completed','cancelled'];
const STATUS_STYLES = {
  pending:     'badge-orange',
  confirmed:   'badge-blue',
  in_progress: 'badge-blue',
  completed:   'badge-green',
  cancelled:   'badge-red',
};
const PKG_STYLES = { Basic: 'badge-slate', Standard: 'badge-orange', Comprehensive: 'badge-blue' };

export default function InspectionsPage() {
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [expanded, setExpanded] = useState(null);

  const fetchInspections = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 15, ...(statusFilter ? { status: statusFilter } : {}) };
      const res = await getAdminInspections(params);
      setInspections(res.data.inspections || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
      setCurrentPage(page);
    } catch { setInspections([]); }
    finally { setLoading(false); }
  }, [statusFilter]);

  useEffect(() => { fetchInspections(1); }, [statusFilter]);

  const handleStatusChange = async (id, status) => {
    try {
      await updateInspection(id, { status });
      setInspections(prev => prev.map(i => i._id === id ? { ...i, status } : i));
      toast.success('Status updated');
    } catch { toast.error('Update failed'); }
  };

  const statusCounts = { all: total };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Inspections</h1>
          <p className="text-slate-500 text-sm">{total.toLocaleString()} total inspection requests</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {['', ...STATUS_OPTIONS].map(s => (
            <button key={s || 'all'} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all capitalize ${
                statusFilter === s ? 'bg-blue-600 text-white' : 'bg-[#111827] border border-[#1a2540] text-slate-400 hover:text-white'
              }`}>
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {STATUS_OPTIONS.map(s => {
          const count = inspections.filter(i => i.status === s).length;
          const icons = { pending: Clock, confirmed: CheckCircle, in_progress: Shield, completed: CheckCircle, cancelled: XCircle };
          const Icon = icons[s] || Shield;
          return (
            <button key={s} onClick={() => setStatusFilter(s === statusFilter ? '' : s)}
              className={`card p-4 text-left transition-all hover:-translate-y-0.5 ${statusFilter === s ? 'border-blue-600/40' : ''}`}>
              <Icon className={`w-4 h-4 mb-2 ${s === 'completed' ? 'text-green-400' : s === 'cancelled' ? 'text-red-400' : s === 'pending' ? 'text-blue-400' : 'text-blue-400'}`} />
              <p className="text-white font-display font-bold text-xl">{count}</p>
              <p className="text-slate-500 text-xs capitalize mt-0.5">{s.replace('_', ' ')}</p>
            </button>
          );
        })}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="border-b border-[#1a2540] bg-[#0b1120]/50">
              <tr>
                <th className="th">Customer</th>
                <th className="th">Vehicle</th>
                <th className="th">Package</th>
                <th className="th">City</th>
                <th className="th">Preferred Date</th>
                <th className="th">Status</th>
                <th className="th">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>{[...Array(7)].map((_, j) => <td key={j} className="td"><div className="h-4 bg-[#111827] rounded animate-pulse"/></td>)}</tr>
                ))
              ) : inspections.length === 0 ? (
                <tr><td colSpan={7} className="td text-center py-14 text-slate-500">No inspections found</td></tr>
              ) : inspections.map(insp => (
                <>
                  <tr key={insp._id} className="hover:bg-[#0b1120]/40 transition-colors">
                    <td className="td">
                      <p className="text-white text-sm font-medium">{insp.customerName}</p>
                      <a href={`tel:${insp.customerPhone}`} className="text-slate-500 text-xs flex items-center gap-1 hover:text-blue-400 transition-colors">
                        <Phone className="w-3 h-3"/>{insp.customerPhone}
                      </a>
                    </td>
                    <td className="td">
                      <div className="flex items-center gap-1.5 text-slate-300 text-sm">
                        {insp.vehicleType === 'Car' ? <Car className="w-3.5 h-3.5 text-blue-500"/> : <Bike className="w-3.5 h-3.5 text-blue-500"/>}
                        {insp.vehicleYear} {insp.vehicleMake} {insp.vehicleModel}
                      </div>
                    </td>
                    <td className="td">
                      <span className={PKG_STYLES[insp.inspectionType] || 'badge-slate'}>{insp.inspectionType}</span>
                    </td>
                    <td className="td text-slate-400 text-sm">{insp.city}</td>
                    <td className="td">
                      <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                        <Calendar className="w-3.5 h-3.5"/>
                        {insp.preferredDate ? new Date(insp.preferredDate).toLocaleDateString('en-PK', { day:'numeric', month:'short', year:'numeric' }) : '—'}
                      </div>
                      {insp.preferredTime && <p className="text-slate-600 text-xs mt-0.5">{insp.preferredTime}</p>}
                    </td>
                    <td className="td">
                      <select value={insp.status} onChange={e => handleStatusChange(insp._id, e.target.value)}
                        className="bg-[#111827] border border-[#1a2540] text-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500 capitalize">
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
                      </select>
                    </td>
                    <td className="td">
                      <button onClick={() => setExpanded(expanded === insp._id ? null : insp._id)}
                        className="flex items-center gap-1 text-xs text-slate-400 hover:text-blue-400 transition-colors">
                        Details <ChevronDown className={`w-3 h-3 transition-transform ${expanded === insp._id ? 'rotate-180' : ''}`}/>
                      </button>
                    </td>
                  </tr>
                  {expanded === insp._id && (
                    <tr key={`${insp._id}-exp`}>
                      <td colSpan={7} className="px-4 py-4 bg-[#0b1120]/60 border-b border-[#1a2540]">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-slate-500 text-xs mb-1">Email</p>
                            <p className="text-slate-300">{insp.customerEmail || '—'}</p>
                          </div>
                          <div>
                            <p className="text-slate-500 text-xs mb-1">Address</p>
                            <p className="text-slate-300">{insp.address || '—'}</p>
                          </div>
                          <div>
                            <p className="text-slate-500 text-xs mb-1">Booked On</p>
                            <p className="text-slate-300">{new Date(insp.createdAt).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="text-slate-500 text-xs mb-1">Notes</p>
                            <p className="text-slate-300">{insp.notes || 'None'}</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-[#1a2540]">
            <p className="text-slate-500 text-sm">Page {currentPage} of {pages}</p>
            <div className="flex gap-2">
              <button onClick={() => fetchInspections(currentPage-1)} disabled={currentPage===1}
                className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40">Prev</button>
              {[...Array(Math.min(pages,5))].map((_,i) => (
                <button key={i} onClick={() => fetchInspections(i+1)}
                  className={`w-8 h-8 rounded-lg text-xs font-medium ${currentPage===i+1?'bg-blue-600 text-white':'bg-[#111827] border border-[#1a2540] text-slate-400'}`}>{i+1}</button>
              ))}
              <button onClick={() => fetchInspections(currentPage+1)} disabled={currentPage===pages}
                className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
