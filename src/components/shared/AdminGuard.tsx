'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, profile, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push('/auth');
      } else if (profile && !profile.roles.includes('ADMIN')) {
        router.push('/dashboard/marketplace');
      }
    }
  }, [user, profile, isLoading, router]);

  if (isLoading || !profile || !profile.roles.includes('ADMIN')) {
    return <div className="min-h-screen flex items-center justify-center text-ink-muted">Verifying Access...</div>;
  }

  return <>{children}</>;
}
