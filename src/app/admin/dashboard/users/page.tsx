'use client';

import { useEffect, useState } from 'react';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { UserProfile } from '@/lib/types/models';
import { Container } from '@/components/shared/Container';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, Shield, Loader2, Coins } from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [amounts, setAmounts] = useState<Record<string, number>>({});

  useEffect(() => {
    async function fetchUsers() {
      try {
        const snap = await getDocs(collection(db, 'users'));
        const userList = snap.docs.map(doc => ({ ...doc.data(), uid: doc.id } as UserProfile));
        setUsers(userList);
      } catch (err) {
        console.error("Failed to fetch users", err);
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  const adjustTC = async (uid: string, currentBalance: number, delta: number) => {
    if (delta === 0) return;
    setUpdating(uid);
    try {
      const newBalance = Math.max(0, currentBalance + delta); // Prevent negative TC
      const userRef = doc(db, 'users', uid);
      await updateDoc(userRef, {
        tcBalance: newBalance
      });
      setUsers(prev => prev.map(u => u.uid === uid ? { ...u, tcBalance: newBalance } : u));
    } catch (err) {
      console.error("Failed to update user", err);
      alert('Missing permissions or network error.');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) {
    return (
      <Container className="py-12 flex justify-center items-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </Container>
    );
  }

  return (
    <Container className="py-8">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50">
        <div>
          <h1 className="text-h1 text-ink mb-1 flex items-center gap-2">
            <Users className="w-8 h-8 text-brand" /> User Management
          </h1>
          <p className="text-body text-ink-muted">View and manage all registered members on the platform.</p>
        </div>
      </div>

      <div className="bg-white rounded-[32px] shadow-xl shadow-black/[0.02] border border-border/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-secondary/30 border-b border-border/40">
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em]">Member</th>
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em]">Roles</th>
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em]">Location</th>
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em] text-right">TC Balance</th>
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {users.map((u) => (
                <tr key={u.uid} className="hover:bg-surface-secondary/20 transition-all group">
                  <td className="py-5 px-8">
                    <div className="font-black text-ink text-sm tracking-tight">{u.displayName}</div>
                    <div className="text-xs font-medium text-ink-muted/80">{u.email}</div>
                  </td>
                  <td className="py-5 px-8">
                    <div className="flex gap-2">
                      {u.roles.map(r => (
                        <Badge key={r} variant={r === 'ADMIN' ? 'default' : 'outline'} className={`text-[10px] font-black px-2 py-0.5 rounded-full ${r === 'ADMIN' ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'border-border/60 text-ink-muted'}`}>
                          {r}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="py-5 px-8">
                    <div className="text-xs font-bold text-ink-muted uppercase tracking-wider">{u.location?.neighborhood}</div>
                    <div className="text-[10px] font-medium text-ink-faint">{u.location?.city}</div>
                  </td>
                  <td className="py-5 px-8 text-right">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-secondary/50 font-black text-ink text-sm border border-border/20 shadow-sm leading-none">
                      {u.tcBalance} <Coins className="w-3.5 h-3.5 text-brand" />
                    </div>
                  </td>
                  <td className="py-5 px-8 text-right">
                    <div className="flex items-center justify-end gap-3 translate-x-1 group-hover:translate-x-0 transition-transform">
                       <input 
                         type="number" 
                         className="w-20 px-3 py-2 text-xs font-bold border border-border/40 rounded-xl bg-surface-secondary/30 text-ink outline-none focus:ring-2 focus:ring-brand/20 focus:bg-white transition-all text-center"
                         placeholder="+/-"
                         value={amounts[u.uid] !== undefined ? amounts[u.uid] : ''}
                         onChange={(e) => setAmounts(p => ({ ...p, [u.uid]: parseInt(e.target.value) || 0 }))}
                       />
                       <Button 
                         size="sm" 
                         variant="outline" 
                         onClick={() => adjustTC(u.uid, u.tcBalance, amounts[u.uid] || 0)}
                         disabled={updating === u.uid || !amounts[u.uid]}
                         className="text-[10px] font-black uppercase tracking-widest h-9 px-4 rounded-xl border-border/60 hover:bg-brand hover:text-white hover:border-brand shadow-sm transition-all active:scale-95"
                       >
                         {updating === u.uid ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                       </Button>
                    </div>
                  </td>
                </tr>
              ))}
              
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <div className="flex flex-col items-center gap-2 opacity-30">
                      <Users className="w-12 h-12" />
                      <p className="text-sm font-black uppercase tracking-widest">No users found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Container>
  );
}
