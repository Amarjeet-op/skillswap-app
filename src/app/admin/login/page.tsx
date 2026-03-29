'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useAuthStore } from '@/lib/store/useAuthStore';
import { Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user, profile } = useAuthStore();

  useEffect(() => {
    if (user && profile?.roles?.includes('ADMIN')) {
      router.push('/admin/dashboard');
    }
  }, [user, profile, router]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;
      
      // Verify admin role 
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists() && userDoc.data().roles?.includes('ADMIN')) {
        router.push('/admin/dashboard');
      } else {
        // Not an admin, sign them out of the admin portal context
        await auth.signOut();
        setError('Unauthorized: You do not have admin privileges.');
      }
    } catch (err: any) {
      console.error("Admin Login Error:", err);
      setError('Invalid admin credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface pb-20">
      <div className="w-full max-w-md p-8 bg-white rounded-3xl shadow-xl border border-border/50">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-brand/10 rounded-full flex items-center justify-center mb-4 text-brand">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-h2 text-ink text-center">Admin Portal</h1>
          <p className="text-body text-ink-muted text-center mt-2">Sign in to manage the SkillSwap network</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-coral/10 text-coral rounded-xl text-sm border border-coral/20">
            {error}
          </div>
        )}

        <form onSubmit={handleAdminLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink-muted mb-1 ml-1">Admin Email</label>
            <Input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
              className="rounded-full px-4"
              placeholder="admin@skillswap.local"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-muted mb-1 ml-1">Password</label>
            <Input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
              className="rounded-full px-4"
              placeholder="••••••••"
            />
          </div>
          <Button 
            type="submit" 
            disabled={loading}
            className="w-full bg-ink text-white hover:bg-ink-light rounded-full mt-4"
          >
            {loading ? 'Authenticating...' : 'Secure Login'}
          </Button>
        </form>
        
        <div className="mt-8 text-center">
          <button 
            onClick={() => router.push('/auth')} 
            className="text-sm text-brand hover:underline"
          >
            Return to User Login
          </button>
        </div>
      </div>
    </div>
  );
}
