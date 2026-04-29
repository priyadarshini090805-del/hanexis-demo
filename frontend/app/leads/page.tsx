'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { leadsApi } from '@/utils/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Plus, Search, Trash2, Edit2, Tag } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_LABELS = { new: 'New', contacted: 'Contacted', converted: 'Converted' };

export default function LeadsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', company: '', title: '', linkedinUrl: '', tags: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['leads', search, statusFilter],
    queryFn: () => leadsApi.getAll({ search, status: statusFilter || undefined }).then(r => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (d: object) => leadsApi.create(d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leads'] });
      qc.invalidateQueries({ queryKey: ['lead-stats'] });
      toast.success('Lead added!');
      setShowForm(false);
      setForm({ name: '', email: '', company: '', title: '', linkedinUrl: '', tags: '' });
    },
    onError: () => toast.error('Failed to create lead'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => leadsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leads'] });
      qc.invalidateQueries({ queryKey: ['lead-stats'] });
      toast.success('Lead deleted');
    },
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => leadsApi.update(id, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leads'] }),
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    };
    createMutation.mutate(payload);
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-60 flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-display font-bold">Leads</h2>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Add Lead
          </button>
        </div>

        {showForm && (
          <div className="card mb-6">
            <h3 className="font-semibold mb-4">New Lead</h3>
            <form onSubmit={handleCreate} className="grid grid-cols-2 gap-3">
              <div><label className="text-xs text-white/50 mb-1 block">Name *</label>
                <input required className="input" placeholder="Jane Smith"
                  value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
              <div><label className="text-xs text-white/50 mb-1 block">Email</label>
                <input type="email" className="input" placeholder="jane@company.com"
                  value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
              <div><label className="text-xs text-white/50 mb-1 block">Company</label>
                <input className="input" placeholder="Acme Corp"
                  value={form.company} onChange={e => setForm({...form, company: e.target.value})} /></div>
              <div><label className="text-xs text-white/50 mb-1 block">Title</label>
                <input className="input" placeholder="VP of Sales"
                  value={form.title} onChange={e => setForm({...form, title: e.target.value})} /></div>
              <div><label className="text-xs text-white/50 mb-1 block">LinkedIn URL</label>
                <input className="input" placeholder="https://linkedin.com/in/..."
                  value={form.linkedinUrl} onChange={e => setForm({...form, linkedinUrl: e.target.value})} /></div>
              <div><label className="text-xs text-white/50 mb-1 block">Tags (comma-separated)</label>
                <input className="input" placeholder="saas, hot-lead"
                  value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} /></div>
              <div className="col-span-2 flex gap-2 justify-end">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={createMutation.isPending} className="btn-primary">
                  {createMutation.isPending ? 'Saving...' : 'Save Lead'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input className="input pl-9" placeholder="Search leads..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="input w-40" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="converted">Converted</option>
          </select>
        </div>

        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-white/40">
                <th className="text-left px-4 py-3 font-medium">Name</th>
                <th className="text-left px-4 py-3 font-medium">Company</th>
                <th className="text-left px-4 py-3 font-medium">Tags</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-white/30">Loading...</td></tr>
              ) : data?.leads?.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-white/30">No leads yet. Add one above.</td></tr>
              ) : data?.leads?.map((lead: any) => (
                <tr key={lead.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium">{lead.name}</p>
                    {lead.email && <p className="text-white/40 text-xs">{lead.email}</p>}
                  </td>
                  <td className="px-4 py-3 text-white/60">{lead.company || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {lead.tags?.map((t: string) => (
                        <span key={t} className="bg-white/5 text-white/50 text-xs px-1.5 py-0.5 rounded">{t}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      className={`text-xs px-2 py-1 rounded-full border-0 cursor-pointer ${
                        lead.status === 'new' ? 'bg-blue-500/20 text-blue-400' :
                        lead.status === 'contacted' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-green-500/20 text-green-400'
                      }`}
                      value={lead.status}
                      onChange={e => updateStatus.mutate({ id: lead.id, status: e.target.value })}
                      style={{ background: 'transparent' }}
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="converted">Converted</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => deleteMutation.mutate(lead.id)}
                      className="text-white/20 hover:text-red-400 transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data && <p className="text-white/30 text-xs mt-2">{data.total} total leads</p>}
      </main>
    </div>
  );
}
