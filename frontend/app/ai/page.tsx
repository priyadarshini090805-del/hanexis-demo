'use client';
import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { aiApi, leadsApi } from '@/utils/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Sparkles, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AiPage() {
  const [form, setForm] = useState({
    type: 'connection',
    leadName: '',
    company: '',
    title: '',
    context: '',
    tone: 'professional',
  });
  const [generated, setGenerated] = useState('');
  const [copied, setCopied] = useState(false);

  const { data: leadsData } = useQuery({
    queryKey: ['leads-select'],
    queryFn: () => leadsApi.getAll({ limit: 100 }).then(r => r.data),
  });

  const generateMutation = useMutation({
    mutationFn: (data: object) => aiApi.generateMessage(data),
    onSuccess: (res) => {
      setGenerated(res.data.message);
      toast.success('Message generated!');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Generation failed'),
  });

  const handleSelectLead = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lead = leadsData?.leads?.find((l: any) => l.id === e.target.value);
    if (lead) setForm(f => ({ ...f, leadName: lead.name, company: lead.company || '', title: lead.title || '' }));
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generated);
    setCopied(true);
    toast.success('Copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-60 flex-1 p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-display font-bold flex items-center gap-2">
            <Sparkles size={24} className="text-brand-500" /> AI Message Generator
          </h2>
          <p className="text-white/40 mt-1">Generate personalized outreach messages powered by GPT</p>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-semibold mb-4">Generate Message</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/50 mb-1 block">Quick fill from lead</label>
                <select className="input" onChange={handleSelectLead}>
                  <option value="">-- Select a lead --</option>
                  {leadsData?.leads?.map((l: any) => (
                    <option key={l.id} value={l.id}>{l.name} {l.company ? `(${l.company})` : ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Message Type</label>
                <select className="input" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                  <option value="connection">Connection Request</option>
                  <option value="followup">Follow-up</option>
                  <option value="sales_pitch">Sales Pitch</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Lead Name *</label>
                <input className="input" placeholder="Jane Smith"
                  value={form.leadName} onChange={e => setForm({...form, leadName: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Company</label>
                  <input className="input" placeholder="Acme Corp"
                    value={form.company} onChange={e => setForm({...form, company: e.target.value})} />
                </div>
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Title</label>
                  <input className="input" placeholder="VP of Sales"
                    value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Tone</label>
                <select className="input" value={form.tone} onChange={e => setForm({...form, tone: e.target.value})}>
                  <option value="professional">Professional</option>
                  <option value="friendly">Friendly</option>
                  <option value="casual">Casual</option>
                  <option value="formal">Formal</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Context (optional)</label>
                <textarea className="input resize-none h-20" placeholder="Any relevant context about this lead or your relationship..."
                  value={form.context} onChange={e => setForm({...form, context: e.target.value})} />
              </div>
              <button
                onClick={() => generateMutation.mutate(form)}
                disabled={!form.leadName || generateMutation.isPending}
                className="btn-primary w-full flex items-center justify-center gap-2">
                <Sparkles size={16} />
                {generateMutation.isPending ? 'Generating...' : 'Generate Message'}
              </button>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Generated Message</h3>
              {generated && (
                <button onClick={handleCopy} className="btn-secondary flex items-center gap-1 text-xs py-1">
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              )}
            </div>
            {generated ? (
              <div className="bg-dark-700 rounded-lg p-4 text-white/80 text-sm leading-relaxed whitespace-pre-wrap min-h-48">
                {generated}
              </div>
            ) : (
              <div className="bg-dark-700 rounded-lg p-4 min-h-48 flex items-center justify-center">
                <p className="text-white/20 text-sm text-center">
                  Fill in the form and click generate to create a personalized message
                </p>
              </div>
            )}
            {generated && (
              <div className="mt-3 flex gap-2">
                <span className={`text-xs px-2 py-1 rounded-full ${
                  form.type === 'connection' ? 'bg-blue-500/20 text-blue-400' :
                  form.type === 'followup' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-green-500/20 text-green-400'
                }`}>
                  {form.type === 'connection' ? 'Connection' : form.type === 'followup' ? 'Follow-up' : 'Sales Pitch'}
                </span>
                <span className="text-xs px-2 py-1 rounded-full bg-white/5 text-white/40">
                  {form.tone} tone
                </span>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
