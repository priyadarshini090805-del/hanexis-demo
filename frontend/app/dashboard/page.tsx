'use client';
import { useQuery } from '@tanstack/react-query';
import { leadsApi } from '@/utils/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Users, TrendingUp, UserCheck, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth.store';

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { data: stats } = useQuery({
    queryKey: ['lead-stats'],
    queryFn: () => leadsApi.getStats().then(r => r.data),
  });

  const cards = [
    { label: 'Total Leads', value: stats?.total || 0, icon: Users, color: 'text-blue-400' },
    { label: 'New', value: stats?.byStatus?.new || 0, icon: TrendingUp, color: 'text-yellow-400' },
    { label: 'Contacted', value: stats?.byStatus?.contacted || 0, icon: Sparkles, color: 'text-purple-400' },
    { label: 'Converted', value: stats?.byStatus?.converted || 0, icon: UserCheck, color: 'text-green-400' },
  ];

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-60 flex-1 p-8">
        <div className="mb-8">
          <h2 className="text-2xl font-display font-bold">
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h2>
          <p className="text-white/40 mt-1">Here&apos;s your lead generation overview</p>
        </div>
        <div className="grid grid-cols-4 gap-4 mb-8">
          {cards.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card">
              <div className="flex items-center justify-between mb-3">
                <p className="text-white/50 text-sm">{label}</p>
                <Icon size={18} className={color} />
              </div>
              <p className="text-3xl font-bold font-display">{value}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Link href="/leads" className="card hover:border-brand-500/30 transition-colors cursor-pointer block">
            <div className="flex items-center gap-3 mb-2">
              <Users size={20} className="text-brand-500" />
              <h3 className="font-semibold">Manage Leads</h3>
            </div>
            <p className="text-white/40 text-sm">Add, tag, and track your leads through the pipeline</p>
          </Link>
          <Link href="/ai" className="card hover:border-brand-500/30 transition-colors cursor-pointer block">
            <div className="flex items-center gap-3 mb-2">
              <Sparkles size={20} className="text-brand-500" />
              <h3 className="font-semibold">AI Messages</h3>
            </div>
            <p className="text-white/40 text-sm">Generate personalized outreach messages with AI</p>
          </Link>
        </div>
      </main>
    </div>
  );
}
