'use client';
import { useState, useEffect, useCallback } from 'react';
import { Users, Search, Trash2, Shield, User, Building2, CheckCircle, XCircle, ChevronDown } from 'lucide-react';
import { getUsers, updateUser, deleteUser } from '@/lib/api';
import toast from 'react-hot-toast';

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="card p-6 max-w-sm w-full shadow-2xl">
        <h3 className="text-white font-display font-bold text-lg mb-2">Delete User?</h3>
        <p className="text-slate-400 text-sm mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={onConfirm} className="flex-1 justify-center bg-red-600 hover:bg-red-700 text-white font-semibold px-5 py-2.5 rounded-xl transition-all inline-flex items-center gap-2 text-sm">
            <Trash2 className="w-4 h-4" /> Delete
          </button>
        </div>
      </div>
    </div>
  );
}

const ROLE_ICONS = { admin: Shield, dealer: Building2, user: User };
const ROLE_COLORS = { admin: 'badge-orange', dealer: 'badge-blue', user: 'badge-slate' };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [confirm, setConfirm] = useState(null);

  const fetchUsers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 15, ...(search ? { search } : {}), ...(roleFilter ? { role: roleFilter } : {}) };
      const res = await getUsers(params);
      setUsers(res.data.users || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
      setCurrentPage(page);
    } catch { setUsers([]); }
    finally { setLoading(false); }
  }, [search, roleFilter]);

  useEffect(() => { fetchUsers(1); }, [roleFilter]);

  const handleRoleChange = async (id, role) => {
    try {
      await updateUser(id, { role });
      setUsers(prev => prev.map(u => u._id === id ? { ...u, role } : u));
      toast.success('Role updated successfully');
    } catch { toast.error('Failed to update role'); }
  };

  const handleToggleActive = async (id, current) => {
    try {
      await updateUser(id, { isActive: !current });
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: !current } : u));
      toast.success(`User ${!current ? 'activated' : 'suspended'}`);
    } catch { toast.error('Update failed'); }
  };

  const handleDelete = async () => {
    if (!confirm) return;
    try {
      await deleteUser(confirm);
      setUsers(prev => prev.filter(u => u._id !== confirm));
      setTotal(t => t - 1);
      toast.success('User deleted');
    } catch { toast.error('Delete failed'); }
    finally { setConfirm(null); }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {confirm && (
        <ConfirmModal
          message="This will permanently delete the user account and all associated data."
          onConfirm={handleDelete}
          onCancel={() => setConfirm(null)}
        />
      )}

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Users Management</h1>
          <p className="text-slate-500 text-sm">{total.toLocaleString()} registered users</p>
        </div>
        {/* Role summary */}
        <div className="flex items-center gap-2">
          {['all','admin','dealer','user'].map(r => (
            <button key={r} onClick={() => setRoleFilter(r === 'all' ? '' : r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all capitalize ${
                (r === 'all' && !roleFilter) || roleFilter === r
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#111827] border border-[#1a2540] text-slate-400 hover:text-white'
              }`}>
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        {/* Search bar */}
        <div className="p-4 border-b border-[#1a2540] flex items-center gap-3">
          <div className="flex-1 relative max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && fetchUsers(1)}
              placeholder="Search by name or email..." className="input-field pl-10 py-2" />
          </div>
          <button onClick={() => fetchUsers(1)} className="btn-secondary py-2">Search</button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="border-b border-[#1a2540] bg-[#0b1120]/50">
              <tr>
                <th className="th">User</th>
                <th className="th">Phone</th>
                <th className="th">City</th>
                <th className="th">Role</th>
                <th className="th">Status</th>
                <th className="th">Joined</th>
                <th className="th">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                [...Array(10)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="td"><div className="h-4 bg-[#111827] rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr><td colSpan={7} className="td text-center py-14 text-slate-500">No users found</td></tr>
              ) : users.map(user => {
                const RoleIcon = ROLE_ICONS[user.role] || User;
                return (
                  <tr key={user._id} className="hover:bg-[#0b1120]/40 transition-colors">
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {user.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-white text-sm font-medium">{user.name}</p>
                          <p className="text-slate-500 text-xs">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td text-slate-400 text-xs">{user.phone || '—'}</td>
                    <td className="td text-slate-400 text-xs">{user.city || '—'}</td>
                    <td className="td">
                      <select value={user.role} onChange={e => handleRoleChange(user._id, e.target.value)}
                        className="bg-[#111827] border border-[#1a2540] text-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500 capitalize">
                        <option value="user">User</option>
                        <option value="dealer">Dealer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="td">
                      <button onClick={() => handleToggleActive(user._id, user.isActive)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                          user.isActive
                            ? 'bg-green-600/15 text-green-400 border-green-600/20 hover:bg-green-600/25'
                            : 'bg-red-600/15 text-red-400 border-red-600/20 hover:bg-red-600/25'
                        }`}>
                        {user.isActive ? <CheckCircle className="w-3 h-3"/> : <XCircle className="w-3 h-3"/>}
                        {user.isActive ? 'Active' : 'Suspended'}
                      </button>
                    </td>
                    <td className="td text-slate-500 text-xs">
                      {new Date(user.createdAt).toLocaleDateString('en-PK', { day:'numeric', month:'short', year:'numeric' })}
                    </td>
                    <td className="td">
                      <button onClick={() => setConfirm(user._id)} className="btn-danger py-1.5 px-3 text-xs">
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-[#1a2540]">
            <p className="text-slate-500 text-sm">Page {currentPage} of {pages}</p>
            <div className="flex gap-2">
              <button onClick={() => fetchUsers(currentPage - 1)} disabled={currentPage === 1}
                className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40">Prev</button>
              {[...Array(Math.min(pages, 5))].map((_, i) => (
                <button key={i} onClick={() => fetchUsers(i + 1)}
                  className={`w-8 h-8 rounded-lg text-xs font-medium ${currentPage === i+1 ? 'bg-blue-600 text-white' : 'bg-[#111827] border border-[#1a2540] text-slate-400'}`}>
                  {i + 1}
                </button>
              ))}
              <button onClick={() => fetchUsers(currentPage + 1)} disabled={currentPage === pages}
                className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
