'use client';

import { AdminGuard } from '@/components/shared/AdminGuard';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Shield, Users, FileText, AlertTriangle, ArrowLeft, LogOut, MessageSquare } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navLinks = [
    { name: 'Overview', path: '/admin/dashboard', icon: Shield },
    { name: 'Users', path: '/admin/dashboard/users', icon: Users },
    { name: 'Transactions', path: '/admin/dashboard/transactions', icon: FileText },
    { name: 'Disputes', path: '/admin/dashboard/disputes', icon: AlertTriangle },
    { name: 'Messages', path: '/admin/dashboard/messages', icon: MessageSquare },
  ];

  return (
    <AdminGuard>
      <div className="flex bg-surface-secondary min-h-screen">
        <aside className="w-72 bg-dark-surface text-white flex-shrink-0 flex flex-col hidden md:flex shadow-2xl z-40">
          <div className="h-16 flex items-center px-8 border-b border-white/5 bg-black/20">
            <span className="font-logo text-brand-light text-2xl tracking-tight">Admin Console</span>
          </div>
          
          <nav className="flex-1 p-6 space-y-1.5">
            <div className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-4 px-4">System</div>
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.path;
              return (
                <Link
                  key={link.path}
                  href={link.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all group ${
                    isActive 
                      ? 'bg-brand text-white shadow-xl shadow-brand/20' 
                      : 'text-white/60 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-transform ${isActive ? '' : 'group-hover:scale-110'}`} />
                  {link.name}
                </Link>
              )
            })}
          </nav>

          <div className="p-6 bg-black/20 rounded-t-[32px] border-t border-white/5">
            <Link
              href="/dashboard/marketplace"
              className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-white/70 hover:bg-white/10 hover:text-white transition-all group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to App
            </Link>
            <button
              onClick={() => {
                signOut(auth);
                window.location.href = '/';
              }}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-black text-coral hover:bg-coral/10 transition-all w-full text-left mt-2 tracking-widest uppercase text-xs"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </aside>

        <main className="flex-1 flex flex-col overflow-y-auto">
          {children}
        </main>
      </div>
    </AdminGuard>
  );
}
