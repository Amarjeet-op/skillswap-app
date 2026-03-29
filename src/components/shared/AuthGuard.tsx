'use client';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, profile, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push(`/auth?redirect=${encodeURIComponent(pathname)}`);
      } else if (!profile && pathname !== '/onboarding') {
        router.push('/onboarding');
      }
    }
  }, [user, profile, isLoading, router, pathname]);

  if (isLoading || (!user)) {
    return <div className="min-h-screen flex items-center justify-center text-ink-muted">Loading...</div>;
  }

  return <>{children}</>;
}
