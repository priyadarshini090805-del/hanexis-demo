'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Users, Bot, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useRouter } from 'next/navigation';

const nav = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/leads', icon: Users, label: 'Leads' },
  { href: '/ai', icon: Bot, label: 'AI Messages' },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  return (
    <aside className="w-60 bg-dark-800 border-r border-white/10 flex flex-col min-h-screen fixed left-0 top-0">
      <div className="p-6 border-b border-white/10">
        <h1 className="font-display text-xl font-bold">
          <span className="text-white">Han</span>
          <span className="text-brand-500">e</span>
          <span className="text-white">xis</span>
        </h1>
        <p className="text-white/30 text-xs mt-0.5">AI Lead Generation</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {nav.map(({ href, icon: Icon, label }) => {
          const active = pathname.startsWith(href);
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                active ? 'bg-brand-500/10 text-brand-400 font-medium' : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}>
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-brand-500/20 rounded-full flex items-center justify-center text-brand-400 text-sm font-bold">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-white/40 truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors w-full px-2 py-1.5 rounded-lg hover:bg-white/5">
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </aside>
  );
}
