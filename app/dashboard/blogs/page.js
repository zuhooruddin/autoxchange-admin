'use client';
import { useState, useEffect, useCallback } from 'react';
import { FileText, Plus, Trash2, Edit, Eye, Star, CheckCircle, XCircle, Search, X } from 'lucide-react';
import { getAdminBlogs, createBlog, updateBlog, deleteBlog } from '@/lib/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['Car Reviews','Bike Reviews','Buying Guide','Market Trends','Maintenance Tips','News','EV','Comparisons'];

function BlogModal({ blog, onClose, onSave }) {
  const [form, setForm] = useState(blog || {
    title: '', excerpt: '', content: '', category: 'News',
    coverImage: '', isPublished: false, isFeatured: false, tags: []
  });
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const upd = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const addTag = () => {
    if (tagInput.trim() && !form.tags?.includes(tagInput.trim())) {
      upd('tags', [...(form.tags || []), tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleSave = async () => {
    if (!form.title || !form.content) return toast.error('Title and content are required');
    setSaving(true);
    try {
      let res;
      if (blog?._id) res = await updateBlog(blog._id, form);
      else res = await createBlog(form);
      toast.success(blog?._id ? 'Blog updated' : 'Blog created');
      onSave(res.data.blog);
      onClose();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="card w-full max-w-3xl my-8 shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-[#1a2540]">
          <h2 className="text-lg font-display font-bold text-white">{blog?._id ? 'Edit Blog' : 'Create New Blog'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-[#111827]"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-slate-400 text-xs font-medium block mb-1.5">Title *</label>
            <input value={form.title} onChange={e => upd('title', e.target.value)}
              placeholder="Article title..." className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-slate-400 text-xs font-medium block mb-1.5">Category</label>
              <select value={form.category} onChange={e => upd('category', e.target.value)} className="input-field">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-slate-400 text-xs font-medium block mb-1.5">Cover Image URL</label>
              <input value={form.coverImage} onChange={e => upd('coverImage', e.target.value)}
                placeholder="https://..." className="input-field" />
            </div>
          </div>
          <div>
            <label className="text-slate-400 text-xs font-medium block mb-1.5">Excerpt / Summary</label>
            <textarea rows={2} value={form.excerpt} onChange={e => upd('excerpt', e.target.value)}
              placeholder="Brief summary shown in listing..." className="input-field resize-none" />
          </div>
          <div>
            <label className="text-slate-400 text-xs font-medium block mb-1.5">Content (HTML supported) *</label>
            <textarea rows={10} value={form.content} onChange={e => upd('content', e.target.value)}
              placeholder="<h2>Introduction</h2><p>Article content here...</p>"
              className="input-field resize-y font-mono text-xs" />
          </div>
          <div>
            <label className="text-slate-400 text-xs font-medium block mb-1.5">Tags</label>
            <div className="flex gap-2 mb-2 flex-wrap">
              {form.tags?.map(tag => (
                <span key={tag} className="flex items-center gap-1 badge-slate text-xs px-2.5 py-1">
                  #{tag}
                  <button onClick={() => upd('tags', form.tags.filter(t => t !== tag))} className="text-slate-500 hover:text-red-400 ml-1"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={tagInput} onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                placeholder="Add tag + Enter" className="input-field flex-1 py-2 text-sm" />
              <button onClick={addTag} className="btn-secondary py-2 px-3 text-xs">Add</button>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <button type="button" onClick={() => upd('isPublished', !form.isPublished)}
                className={`w-10 h-6 rounded-full relative transition-all ${form.isPublished ? 'bg-blue-600' : 'bg-slate-700'}`}>
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${form.isPublished ? 'left-5' : 'left-1'}`} />
              </button>
              <span className="text-slate-400 text-sm">Published</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <button type="button" onClick={() => upd('isFeatured', !form.isFeatured)}
                className={`w-10 h-6 rounded-full relative transition-all ${form.isFeatured ? 'bg-yellow-600' : 'bg-slate-700'}`}>
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${form.isFeatured ? 'left-5' : 'left-1'}`} />
              </button>
              <span className="text-slate-400 text-sm">Featured</span>
            </label>
          </div>
        </div>
        <div className="flex gap-3 p-5 border-t border-[#1a2540]">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center disabled:opacity-60">
            {saving ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Saving...</> : <><CheckCircle className="w-4 h-4" />{blog?._id ? 'Update' : 'Publish'} Blog</>}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [modal, setModal] = useState(null); // null | 'new' | blog object
  const [deleteId, setDeleteId] = useState(null);

  const fetchBlogs = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await getAdminBlogs({ page, limit: 12 });
      setBlogs(res.data.blogs || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
      setCurrentPage(page);
    } catch { setBlogs([]); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchBlogs(1); }, []);

  const handleSave = (saved) => {
    if (modal?._id) setBlogs(prev => prev.map(b => b._id === saved._id ? saved : b));
    else { setBlogs(prev => [saved, ...prev]); setTotal(t => t + 1); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteBlog(deleteId);
      setBlogs(prev => prev.filter(b => b._id !== deleteId));
      setTotal(t => t - 1);
      toast.success('Blog deleted');
    } catch { toast.error('Delete failed'); }
    finally { setDeleteId(null); }
  };

  const handleToggle = async (id, field, current) => {
    try {
      const blog = blogs.find(b => b._id === id);
      await updateBlog(id, { ...blog, [field]: !current });
      setBlogs(prev => prev.map(b => b._id === id ? { ...b, [field]: !current } : b));
      toast.success('Updated');
    } catch { toast.error('Update failed'); }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {modal !== null && (
        <BlogModal blog={modal === 'new' ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />
      )}
      {deleteId && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="card p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-white font-display font-bold text-lg mb-2">Delete Blog?</h3>
            <p className="text-slate-400 text-sm mb-6">This will permanently delete the article and cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={handleDelete} className="flex-1 justify-center bg-red-600 hover:bg-red-700 text-white font-semibold px-5 py-2.5 rounded-xl transition-all inline-flex items-center gap-2 text-sm">
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Blog Management</h1>
          <p className="text-slate-500 text-sm">{total} articles total</p>
        </div>
        <button onClick={() => setModal('new')} className="btn-primary">
          <Plus className="w-4 h-4" /> New Article
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="card animate-pulse"><div className="aspect-[16/9] bg-[#111827]"/><div className="p-4 space-y-2"><div className="h-4 bg-[#111827] rounded w-3/4"/><div className="h-3 bg-[#111827] rounded w-1/2"/></div></div>)}
        </div>
      ) : blogs.length === 0 ? (
        <div className="card p-14 text-center">
          <FileText className="w-10 h-10 text-slate-700 mx-auto mb-3" />
          <p className="text-slate-500 mb-4">No blogs yet.</p>
          <button onClick={() => setModal('new')} className="btn-primary mx-auto"><Plus className="w-4 h-4" /> Create First Article</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {blogs.map(blog => (
              <div key={blog._id} className="card overflow-hidden group">
                <div className="relative aspect-[16/9] bg-[#111827] overflow-hidden">
                  <img src={blog.coverImage || `https://source.unsplash.com/600x338/?car&sig=${blog._id}`}
                    alt={blog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={e => e.target.src = `https://source.unsplash.com/600x338/?car`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent" />
                  <div className="absolute top-2 left-2 flex gap-1.5">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${blog.isPublished ? 'bg-green-600/90 text-white' : 'bg-[#111827]/90 text-slate-400'}`}>
                      {blog.isPublished ? 'Published' : 'Draft'}
                    </span>
                    {blog.isFeatured && <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-yellow-600/90 text-white">Featured</span>}
                  </div>
                  <span className="absolute bottom-2 left-2 text-xs bg-blue-600/90 text-white px-2 py-0.5 rounded-full">{blog.category}</span>
                </div>
                <div className="p-4">
                  <h3 className="text-white font-semibold text-sm leading-snug mb-1 line-clamp-2">{blog.title}</h3>
                  <div className="flex items-center gap-3 text-slate-600 text-xs mb-4">
                    <span className="flex items-center gap-1"><Eye className="w-3 h-3"/>{blog.views}</span>
                    <span>{blog.readTime} min read</span>
                    <span>{new Date(blog.createdAt).toLocaleDateString('en-PK',{day:'numeric',month:'short'})}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setModal(blog)} className="flex-1 btn-secondary py-1.5 text-xs justify-center">
                      <Edit className="w-3 h-3" /> Edit
                    </button>
                    <button onClick={() => handleToggle(blog._id, 'isPublished', blog.isPublished)}
                      className={`flex-1 py-1.5 text-xs rounded-xl font-medium border transition-all inline-flex items-center justify-center gap-1 ${blog.isPublished ? 'bg-green-600/15 text-green-400 border-green-600/20' : 'bg-[#111827] text-slate-500 border-[#1a2540]'}`}>
                      {blog.isPublished ? <CheckCircle className="w-3 h-3"/> : <XCircle className="w-3 h-3"/>}
                      {blog.isPublished ? 'Published' : 'Draft'}
                    </button>
                    <button onClick={() => setDeleteId(blog._id)} className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-600/10 transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {pages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button onClick={() => fetchBlogs(currentPage-1)} disabled={currentPage===1} className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40">Prev</button>
              {[...Array(Math.min(pages,5))].map((_,i) => (
                <button key={i} onClick={() => fetchBlogs(i+1)} className={`w-8 h-8 rounded-lg text-xs font-medium ${currentPage===i+1?'bg-blue-600 text-white':'bg-[#111827] border border-[#1a2540] text-slate-400'}`}>{i+1}</button>
              ))}
              <button onClick={() => fetchBlogs(currentPage+1)} disabled={currentPage===pages} className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
