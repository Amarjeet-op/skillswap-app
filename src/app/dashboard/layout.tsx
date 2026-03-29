'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Settings } from 'lucide-react';
import { useAuth } from '@/lib/hooks/useAuth';
import { useAuthStore } from '@/lib/store/useAuthStore';
import { auth } from '@/lib/firebase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { AuthGuard } from '@/components/shared/AuthGuard';
import { Header } from '@/components/layout/Header';
import { navLinks } from '@/lib/constants/navigation';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { profile } = useAuth();
  const signOutStore = useAuthStore(state => state.signOut);

  const handleLogout = async () => {
    await auth.signOut();
    signOutStore();
    window.location.href = '/';
  };

  // Reset scroll on navigation
  useEffect(() => {
    const main = document.querySelector('main');
    if (main) {
      main.scrollTop = 0;
    }
    // Also reset window scroll just in case
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <AuthGuard>
      <div className="flex h-dvh bg-background overflow-hidden">
        
        {/* Sidebar */}
        <aside className="w-72 flex-shrink-0 border-r border-border/40 bg-white flex flex-col justify-between hidden md:flex shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-40">
          <div className="flex flex-col flex-1">
            <div className="h-16 flex items-center px-8 border-b border-border/40">
              <Link href="/dashboard/marketplace" className="font-logo text-brand text-2xl tracking-tight">
                SkillSwap
              </Link>
            </div>
            
            <nav className="flex-1 px-4 py-6 space-y-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    href={link.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all group ${
                      isActive 
                        ? 'bg-brand text-white shadow-lg shadow-brand/20' 
                        : 'text-ink-muted hover:bg-brand-light hover:text-brand'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-ink-faint group-hover:text-brand'}`} />
                    {link.name}
                  </Link>
                );
              })}
              
              {profile?.roles.includes('ADMIN') && (
                <div className="pt-6 mt-6 border-t border-border/40">
                  <div className="text-[10px] font-black text-ink-faint uppercase tracking-[0.2em] mb-4 px-4">Management</div>
                  <Link
                    href="/admin/dashboard"
                    className="flex items-center gap-3 px-4 py-3 rounded-2xl text-teal hover:bg-teal-light/50 font-bold text-sm transition-all"
                  >
                    <Settings className="w-5 h-5" />
                    Admin Control
                  </Link>
                </div>
              )}
            </nav>
          </div>

          <div className="p-6 bg-surface-secondary/30 rounded-t-[32px] border-t border-border/10 shrink-0">
            <div className="flex items-center gap-3 mb-6 p-3 rounded-2xl bg-white shadow-sm border border-border/5 group cursor-default">
              <Avatar className="ring-2 ring-brand/10 group-hover:ring-brand/30 transition-all">
                <AvatarImage src={profile?.photoURL || ''} />
                <AvatarFallback className="bg-brand text-white font-bold uppercase">
                  {profile?.displayName?.slice(0, 2) || 'UU'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-black truncate text-ink tracking-tight">{profile?.displayName}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[11px] font-bold text-teal flex items-center gap-1">
                    {profile?.tcBalance} TC
                  </span>
                </div>
              </div>
            </div>
            <Button 
              variant="ghost" 
              className="w-full justify-start text-ink-muted hover:text-destructive hover:bg-destructive/5 font-bold rounded-2xl py-6"
              onClick={handleLogout}
            >
              <LogOut className="w-5 h-5 mr-3" />
              Sign Out
            </Button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          <Header />
          <main className="flex-1 overflow-y-auto bg-surface-secondary relative overscroll-none">
            <div className="max-w-7xl mx-auto w-full min-h-full flex flex-col p-4 md:p-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
