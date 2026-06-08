'use client';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Car, Bike, Wrench, Trash2, Star, Shield, Eye, Search, ChevronDown, CheckCircle, XCircle } from 'lucide-react';
import { getAdminCars, updateAdminCar, deleteAdminCar, getAdminBikes, updateAdminBike, deleteAdminBike } from '@/lib/api';
import toast from 'react-hot-toast';

const formatPrice = (p) => p >= 100000 ? `${(p/100000).toFixed(1)}L` : `PKR ${p?.toLocaleString()}`;

const TABS = [
  { id: 'cars',  label: 'Cars',       icon: Car },
  { id: 'bikes', label: 'Bikes',      icon: Bike },
  { id: 'parts', label: 'Auto Parts', icon: Wrench },
];

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="card p-6 max-w-sm w-full shadow-2xl">
        <h3 className="text-white font-display font-bold text-lg mb-2">Are you sure?</h3>
        <p className="text-slate-400 text-sm mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={onConfirm} className="flex-1 justify-center bg-red-600 hover:bg-red-700 text-white font-semibold px-5 py-2.5 rounded-xl transition-all inline-flex items-center gap-2 text-sm">Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function ListingsPage() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'cars');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [confirm, setConfirm] = useState(null); // { id, type }

  const fetchItems = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 15, ...(search ? { search } : {}) };
      let res;
      if (activeTab === 'cars') res = await getAdminCars(params);
      else if (activeTab === 'bikes') res = await getAdminBikes(params);
      else { setItems([]); setTotal(0); setLoading(false); return; }
      const key = activeTab === 'cars' ? 'cars' : 'bikes';
      setItems(res.data[key] || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
      setCurrentPage(page);
    } catch { setItems([]); }
    finally { setLoading(false); }
  }, [activeTab, search]);

  useEffect(() => { fetchItems(1); }, [activeTab]);

  const handleToggle = async (id, field, current) => {
    try {
      if (activeTab === 'cars') await updateAdminCar(id, { [field]: !current });
      else await updateAdminBike(id, { [field]: !current });
      setItems(prev => prev.map(i => i._id === id ? { ...i, [field]: !current } : i));
      toast.success(`${field === 'isFeatured' ? 'Featured' : 'Verified'} status updated`);
    } catch { toast.error('Update failed'); }
  };

  const handleDelete = async () => {
    if (!confirm) return;
    try {
      if (confirm.type === 'car') await deleteAdminCar(confirm.id);
      else await deleteAdminBike(confirm.id);
      setItems(prev => prev.filter(i => i._id !== confirm.id));
      setTotal(t => t - 1);
      toast.success('Listing deleted');
    } catch { toast.error('Delete failed'); }
    finally { setConfirm(null); }
  };

  const handleStatusChange = async (id, status) => {
    try {
      if (activeTab === 'cars') await updateAdminCar(id, { status });
      else await updateAdminBike(id, { status });
      setItems(prev => prev.map(i => i._id === id ? { ...i, status } : i));
      toast.success('Status updated');
    } catch { toast.error('Update failed'); }
  };

  const statusBadge = (s) => {
    const map = { available: 'badge-green', sold: 'badge-red', pending: 'badge-orange', draft: 'badge-slate' };
    return <span className={map[s] || 'badge-slate'}>{s}</span>;
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {confirm && (
        <ConfirmModal
          message="This will permanently delete the listing and cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setConfirm(null)}
        />
      )}

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Listings Management</h1>
          <p className="text-slate-500 text-sm">{total.toLocaleString()} total {activeTab}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#0b1120] border border-[#1a2540] rounded-2xl p-1 w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => { setActiveTab(id); setSearch(''); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {activeTab === 'parts' ? (
        <div className="card p-10 text-center">
          <Wrench className="w-10 h-10 text-slate-700 mx-auto mb-3" />
          <p className="text-slate-500">Auto parts management via the Parts API endpoint.</p>
          <p className="text-slate-600 text-sm mt-1">Use the API at /api/admin (once parts admin route is wired).</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          {/* Table Header */}
          <div className="p-4 border-b border-[#1a2540] flex items-center gap-3 flex-wrap">
            <div className="flex-1 relative min-w-52">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && fetchItems(1)}
                placeholder={`Search ${activeTab}...`} className="input-field pl-10 py-2" />
            </div>
            <button onClick={() => fetchItems(1)} className="btn-secondary py-2">Search</button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead className="border-b border-[#1a2540] bg-[#0b1120]/50">
                <tr>
                  <th className="th">Vehicle</th>
                  <th className="th">Seller</th>
                  <th className="th">Price</th>
                  <th className="th">Status</th>
                  <th className="th">Featured</th>
                  <th className="th">Verified</th>
                  <th className="th">Views</th>
                  <th className="th">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {loading ? (
                  [...Array(8)].map((_, i) => (
                    <tr key={i}>
                      {[...Array(8)].map((_, j) => (
                        <td key={j} className="td"><div className="h-4 bg-[#111827] rounded animate-pulse w-full" /></td>
                      ))}
                    </tr>
                  ))
                ) : items.length === 0 ? (
                  <tr><td colSpan={8} className="td text-center py-12 text-slate-500">No listings found</td></tr>
                ) : items.map(item => (
                  <tr key={item._id} className="hover:bg-[#0b1120]/40 transition-colors">
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-9 rounded-lg overflow-hidden bg-[#111827] flex-shrink-0">
                          <img
                            src={item.thumbnail || item.images?.[0] || `https://source.unsplash.com/120x90/?car&sig=${item._id}`}
                            alt="" className="w-full h-full object-cover"
                            onError={e => e.target.src = `https://source.unsplash.com/120x90/?car`}
                          />
                        </div>
                        <div>
                          <p className="text-white font-medium text-xs leading-tight line-clamp-1 max-w-40">{item.title}</p>
                          <p className="text-slate-500 text-xs">{item.year} · {item.fuelType || item.bikeType}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td">
                      <p className="text-slate-300 text-xs">{item.seller?.name || 'N/A'}</p>
                      <p className="text-slate-600 text-xs">{item.seller?.email || ''}</p>
                    </td>
                    <td className="td">
                      <span className="text-blue-400 font-semibold font-display">{formatPrice(item.price)}</span>
                    </td>
                    <td className="td">
                      <select value={item.status} onChange={e => handleStatusChange(item._id, e.target.value)}
                        className="bg-[#111827] border border-[#1a2540] text-slate-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-blue-500">
                        {['available','sold','pending','draft'].map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="td">
                      <button onClick={() => handleToggle(item._id, 'isFeatured', item.isFeatured)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${item.isFeatured ? 'bg-blue-600/20 text-blue-400 border border-blue-600/30' : 'bg-[#111827] text-slate-500 border border-[#1a2540] hover:border-blue-600/30'}`}>
                        <Star className={`w-3 h-3 ${item.isFeatured ? 'fill-current' : ''}`} />
                        {item.isFeatured ? 'Yes' : 'No'}
                      </button>
                    </td>
                    <td className="td">
                      <button onClick={() => handleToggle(item._id, 'isVerified', item.isVerified)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${item.isVerified ? 'bg-green-600/20 text-green-400 border border-green-600/30' : 'bg-[#111827] text-slate-500 border border-[#1a2540] hover:border-green-600/30'}`}>
                        {item.isVerified ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {item.isVerified ? 'Yes' : 'No'}
                      </button>
                    </td>
                    <td className="td">
                      <span className="flex items-center gap-1 text-slate-500 text-xs"><Eye className="w-3 h-3"/>{item.views || 0}</span>
                    </td>
                    <td className="td">
                      <button onClick={() => setConfirm({ id: item._id, type: activeTab === 'cars' ? 'car' : 'bike' })}
                        className="btn-danger py-1.5 px-3 text-xs">
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-[#1a2540]">
              <p className="text-slate-500 text-sm">Page {currentPage} of {pages} · {total} total</p>
              <div className="flex gap-2">
                <button onClick={() => fetchItems(currentPage - 1)} disabled={currentPage === 1}
                  className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40">Prev</button>
                {[...Array(Math.min(pages, 5))].map((_, i) => (
                  <button key={i} onClick={() => fetchItems(i + 1)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium ${currentPage === i+1 ? 'bg-blue-600 text-white' : 'bg-[#111827] border border-[#1a2540] text-slate-400'}`}>
                    {i + 1}
                  </button>
                ))}
                <button onClick={() => fetchItems(currentPage + 1)} disabled={currentPage === pages}
                  className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
