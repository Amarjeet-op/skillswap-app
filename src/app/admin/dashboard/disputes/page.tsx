'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, doc, getDoc, updateDoc, QuerySnapshot, DocumentData, FirestoreError } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Dispute } from '@/lib/types/models';
import { Container } from '@/components/shared/Container';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, ShieldAlert } from 'lucide-react';

export default function AdminDisputesPage() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [userMap, setUserMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 1. Fetch User Names (Mapping)
    const usersUnsub = onSnapshot(collection(db, 'users'), (snap: QuerySnapshot<DocumentData>) => {
      const mapping: Record<string, string> = {};
      snap.docs.forEach(doc => {
        mapping[doc.id] = doc.data().displayName || 'Unknown User';
      });
      setUserMap(mapping);
    }, (err: FirestoreError) => {
      console.error("User mapping failed", err);
      setError("Failed to sync usernames.");
    });

    // 2. Real-time Disputes
    const disputesUnsub = onSnapshot(collection(db, 'disputes'), (snap: QuerySnapshot<DocumentData>) => {
      const list = snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as Dispute));
      // Sort by open status first, then date
      list.sort((a: Dispute, b: Dispute) => {
        if (a.status === 'OPEN' && b.status !== 'OPEN') return -1;
        if (a.status !== 'OPEN' && b.status === 'OPEN') return 1;
        return (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0);
      });
      setDisputes(list);
      setLoading(false);
    }, (err: FirestoreError) => {
      console.error("Disputes sync failed", err);
      setError("Failed to sync disputes.");
      setLoading(false);
    });

    return () => {
      usersUnsub();
      disputesUnsub();
    };
  }, []);

  const resolveDispute = async (id: string, status: 'RESOLVED' | 'DISMISSED') => {
    setUpdating(id);
    try {
      const disputeRef = doc(db, 'disputes', id);
      const disputeSnap = await getDoc(disputeRef);
      
      await updateDoc(disputeRef, {
        status,
        resolution: `Admin marked as ${status}`,
        updatedAt: new Date()
      });

      // Also update the associated SwapRequest status if it's resolved
      if (status === 'RESOLVED' && disputeSnap.exists()) {
        const sessionId = disputeSnap.data().sessionId;
        if (sessionId) {
          const swapRef = doc(db, 'swapRequests', sessionId);
          await updateDoc(swapRef, {
            status: 'COMPLETED',
            isDisputed: false,
            updatedAt: new Date()
          });
        }
      }
    } catch (err) {
      console.error("Failed to update dispute", err);
      setError('Missing permissions or network error.');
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
            <ShieldAlert className="w-8 h-8 text-coral" /> Active Disputes
          </h1>
          <p className="text-body text-ink-muted">Manage user flags and session conflicts.</p>
        </div>
      </div>

      <div className="bg-white rounded-[32px] shadow-xl shadow-black/[0.02] border border-border/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-secondary/30 border-b border-border/40">
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em]">Reporter Name</th>
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em]">Target User</th>
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em]">What went wrong?</th>
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em]">Refund Expected</th>
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em] text-right">Status</th>
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em] text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {disputes.map((d) => (
                <tr key={d.id} className="hover:bg-surface-secondary/20 transition-all group">
                  <td className="py-5 px-8">
                    <div className="text-sm font-black text-ink tracking-tight">
                      {userMap[d.reporterId] || d.reporterId.slice(0, 8)}
                    </div>
                  </td>
                  <td className="py-5 px-8">
                    <div className="text-sm font-black text-ink tracking-tight">
                      {userMap[d.againstId] || d.againstId.slice(0, 8)}
                    </div>
                  </td>
                  <td className="py-5 px-8">
                    <div className="text-sm font-bold text-ink max-w-sm tracking-tight">{d.reason}</div>
                    <p className="text-[11px] text-ink-muted mt-1 italic line-clamp-2">"{d.explanation}"</p>
                  </td>
                  <td className="py-5 px-8">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-destructive/5 border border-destructive/10">
                      <span className="text-sm font-black text-destructive">{d.refundRequested || 0}</span>
                      <span className="text-[10px] font-black text-destructive/40 uppercase tracking-widest">TC</span>
                    </div>
                  </td>
                  <td className="py-5 px-8 text-right">
                    <Badge variant={d.status === 'OPEN' ? 'destructive' : 'outline'} className={`text-[10px] font-black px-3 py-1 rounded-full ${d.status === 'OPEN' ? 'bg-coral text-white shadow-lg shadow-coral/20 border-coral' : 'border-border/60 text-ink-muted'}`}>
                      {d.status}
                    </Badge>
                  </td>
                  <td className="py-5 px-8 text-right">
                    {d.status === 'OPEN' ? (
                      <div className="flex items-center justify-end gap-2 translate-x-1 group-hover:translate-x-0 transition-transform">
                        <Button 
                          size="sm" 
                          variant="default" 
                          onClick={() => resolveDispute(d.id, 'RESOLVED')}
                          disabled={updating === d.id}
                          className="text-[10px] h-9 px-4 rounded-xl font-black uppercase tracking-widest bg-teal hover:bg-teal-dark shadow-md shadow-teal/20 transition-all active:scale-95"
                        >
                          Resolve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => resolveDispute(d.id, 'DISMISSED')}
                          disabled={updating === d.id}
                          className="text-[10px] h-9 px-4 rounded-xl font-black uppercase tracking-widest border-coral/40 text-coral hover:bg-coral/10 transition-all active:scale-95"
                        >
                          Dismiss
                        </Button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center px-4 py-2 rounded-xl bg-surface-secondary/40 text-[10px] font-black uppercase tracking-widest text-ink-faint border border-border/20">
                        {d.resolution}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              
              {disputes.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-24 text-center">
                    <div className="flex flex-col items-center gap-3 opacity-30">
                      <ShieldAlert className="w-12 h-12" />
                      <p className="text-sm font-black uppercase tracking-widest text-ink-faint">No disputes found</p>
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
