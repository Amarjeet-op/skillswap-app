'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, QuerySnapshot, DocumentData } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Transaction, SwapRequest, Dispute } from '@/lib/types/models';
import { Container } from '@/components/shared/Container';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Loader2, Coins, ArrowRightLeft, Clock, CheckCircle2, AlertCircle, ShieldAlert, Search, Filter } from 'lucide-react';

export default function AdminTransactionsPage() {
  const [data, setData] = useState<{ tx?: Transaction; swap: SwapRequest; dispute?: Dispute }[]>([]);
  const [userMap, setUserMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    // 1. User Mapping
    const usersUnsub = onSnapshot(collection(db, 'users'), (snap: QuerySnapshot<DocumentData>) => {
      const mapping: Record<string, string> = {};
      snap.docs.forEach(doc => {
        mapping[doc.id] = doc.data().displayName || 'Unknown User';
      });
      setUserMap(mapping);
    });

    let swaps: SwapRequest[] = [];
    let transactions: Transaction[] = [];
    let disputes: Dispute[] = [];
    let initialLoadComplete = { swaps: false, txs: false, disputes: false };

    const updateJoinedData = () => {
      if (!initialLoadComplete.swaps || !initialLoadComplete.txs || !initialLoadComplete.disputes) return;

      // Group by Learner + Teacher + Skill
      const grouped: Record<string, { tx?: Transaction; swap: SwapRequest; dispute?: Dispute }> = {};

      swaps.forEach(swap => {
        // composite key to ensure uniqueness as requested
        const pairKey = `${swap.senderId}_${swap.receiverId}_${swap.skillId}`;
        const existing = grouped[pairKey];
        
        const swapDate = (swap.updatedAt as any)?.seconds || (swap.createdAt as any)?.seconds || 0;
        const existingDate = (existing?.swap.updatedAt as any)?.seconds || (existing?.swap.createdAt as any)?.seconds || 0;

        if (!existing || swapDate > existingDate) {
          grouped[pairKey] = {
            swap,
            tx: transactions.find(t => t.sessionId === swap.id),
            dispute: disputes.find(d => d.sessionId === swap.id)
          };
        }
      });

      const list = Object.values(grouped).sort((a, b) => {
        const dateA = (a.swap.updatedAt as any)?.seconds || (a.swap.createdAt as any)?.seconds || 0;
        const dateB = (b.swap.updatedAt as any)?.seconds || (b.swap.createdAt as any)?.seconds || 0;
        return dateB - dateA;
      });

      setData(list);
      setLoading(false);
    };

    const swapsUnsub = onSnapshot(collection(db, 'swapRequests'), (snap: QuerySnapshot<DocumentData>) => {
      swaps = snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as SwapRequest));
      initialLoadComplete.swaps = true;
      updateJoinedData();
    });

    const txsUnsub = onSnapshot(collection(db, 'transactions'), (snap: QuerySnapshot<DocumentData>) => {
      transactions = snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as Transaction));
      initialLoadComplete.txs = true;
      updateJoinedData();
    });

    const disputesUnsub = onSnapshot(collection(db, 'disputes'), (snap: QuerySnapshot<DocumentData>) => {
      disputes = snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as Dispute));
      initialLoadComplete.disputes = true;
      updateJoinedData();
    });

    return () => {
      usersUnsub();
      swapsUnsub();
      txsUnsub();
      disputesUnsub();
    };
  }, []);

  const filteredData = data
    .filter(({ swap }) => {
      const s = searchTerm.toLowerCase();
      const learnerName = userMap[swap.senderId]?.toLowerCase() || '';
      const teacherName = userMap[swap.receiverId]?.toLowerCase() || '';
      const title = swap.skillTitle?.toLowerCase() || '';
      
      if (!s) return true;

      if (roleFilter === 'LEARNER') return learnerName.includes(s);
      if (roleFilter === 'TEACHER') return teacherName.includes(s);
      
      return learnerName.includes(s) || teacherName.includes(s) || title.includes(s);
    })
    .filter(({ swap }) => {
      if (statusFilter === 'ALL') return true;
      if (statusFilter === 'DISPUTED') return swap.isDisputed;
      if (statusFilter === 'COMPLETED') return swap.status === 'COMPLETED';
      if (statusFilter === 'PENDING') return swap.status === 'PENDING';
      return true;
    });

  const getLifecycleStatus = (swap?: SwapRequest) => {
    if (!swap) return { label: 'Manual Transfer', icon: ArrowRightLeft, color: 'text-ink-faint' };
    
    if (swap.isDisputed) return { label: 'Dispute Opened', icon: ShieldAlert, color: 'text-coral font-black animate-pulse' };
    if (swap.status === 'COMPLETED') return { label: 'Fully Settled', icon: CheckCircle2, color: 'text-teal' };
    if (swap.providerMarkedDone && !swap.learnerConfirmedHours) return { label: 'Teacher Done / Awaiting Learner', icon: Clock, color: 'text-brand' };
    if (swap.status === 'ACCEPTED') return { label: 'Swap In Progress', icon: ArrowRightLeft, color: 'text-indigo-500' };
    if (swap.status === 'PENDING') return { label: 'Awaiting Teacher Approval', icon: AlertCircle, color: 'text-coral' };
    
    return { label: swap.status, icon: Clock, color: 'text-ink-muted' };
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
            <ArrowRightLeft className="w-8 h-8 text-brand" /> Activity Ledger
          </h1>
          <p className="text-body text-ink-muted">System-wide transaction and swap lifecycle tracking.</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="md:col-span-2 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-faint group-focus-within:text-brand transition-colors" />
          <Input 
            placeholder="Search by User or Skill..." 
            className="h-12 pl-11 bg-white border-border/40 rounded-2xl font-bold text-ink shadow-sm focus:ring-brand/20 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <Select value={roleFilter} onValueChange={(v: any) => setRoleFilter(v || 'ALL')}>
          <SelectTrigger className="h-12 bg-white border-border/40 rounded-2xl font-bold text-ink shadow-sm">
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-brand" />
              <SelectValue placeholder="Role" />
            </div>
          </SelectTrigger>
          <SelectContent className="bg-white rounded-2xl border-border/20 shadow-xl">
            <SelectItem value="ALL" className="font-bold">All Roles</SelectItem>
            <SelectItem value="LEARNER" className="font-bold text-brand">As Learner</SelectItem>
            <SelectItem value="TEACHER" className="font-bold text-indigo-600">As Teacher</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v || 'ALL')}>
          <SelectTrigger className="h-12 bg-white border-border/40 rounded-2xl font-bold text-ink shadow-sm">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-3.5 h-3.5 text-coral" />
              <SelectValue placeholder="Status" />
            </div>
          </SelectTrigger>
          <SelectContent className="bg-white rounded-2xl border-border/20 shadow-xl">
            <SelectItem value="ALL" className="font-bold">All Status</SelectItem>
            <SelectItem value="DISPUTED" className="font-bold text-coral">Disputed Only</SelectItem>
            <SelectItem value="COMPLETED" className="font-bold text-teal">Completed Only</SelectItem>
            <SelectItem value="PENDING" className="font-bold text-brand">Pending Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-white rounded-[32px] shadow-xl shadow-black/[0.02] border border-border/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-secondary/30 border-b border-border/40">
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em]">Activity Date</th>
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em]">Swap Subject</th>
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em]">Current Status</th>
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em]">Involved Parties</th>
                <th className="py-6 px-8 text-[11px] font-black text-ink-faint uppercase tracking-[0.2em] text-right">Value (TC)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {filteredData.map(({ tx, swap, dispute }) => {
                const lifecycle = getLifecycleStatus(swap);
                if (!swap) return null;
                
                const hours = swap.providerReportedHours || swap.estimatedHours;
                const rate = swap.tcPerHour || 1;
                const total = tx ? tx.amountTc : (hours * rate);

                return (
                  <tr key={swap.id} className="hover:bg-surface-secondary/20 transition-all group">
                    <td className="py-5 px-8">
                      <div className="text-[10px] font-black text-ink uppercase tracking-widest leading-none">
                        {new Date((swap.createdAt as any)?.seconds * 1000).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </div>
                      <div className="text-[9px] font-bold text-ink-faint mt-1 uppercase">
                        {new Date((swap.createdAt as any)?.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="py-5 px-8">
                      <div className="font-black text-ink text-sm tracking-tight">{swap.skillTitle}</div>
                      <div className="text-[10px] text-ink-faint uppercase font-bold tracking-widest mt-0.5">Type: {swap.type === 'OFFER' ? 'Hiring Teacher' : 'Requesting Learner'}</div>
                    </td>
                    <td className="py-5 px-8">
                      <div className={`flex items-center gap-2 font-black text-[10px] uppercase tracking-wider ${lifecycle.color}`}>
                        <lifecycle.icon className="w-3.5 h-3.5" />
                        {lifecycle.label}
                      </div>
                    </td>
                    <td className="py-5 px-8">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-sm font-black text-ink uppercase tracking-tight">
                          <span className="text-[10px] w-14 shrink-0 text-ink-faint font-bold tracking-widest">Learner</span> 
                          {userMap[swap.senderId] || swap.senderId.slice(0, 8)}
                        </div>
                        <div className="flex items-center gap-2 text-sm font-black text-ink uppercase tracking-tight">
                          <span className="text-[10px] w-14 shrink-0 text-ink-faint font-bold tracking-widest">Teacher</span> 
                          {userMap[swap.receiverId] || swap.receiverId.slice(0, 8)}
                        </div>
                      </div>
                    </td>
                     <td className="py-5 px-8 text-right">
                        <div className="flex flex-col items-end gap-1">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-secondary/50 font-black text-ink text-sm border border-border/20 shadow-sm">
                            {total} <Coins className={`w-3.5 h-3.5 ${tx ? 'text-brand' : 'opacity-20'}`} />
                          </div>
                          <div className="text-[9px] font-black text-ink-faint uppercase tracking-widest">
                            {hours}h × {rate} TC/h
                          </div>
                          {dispute && dispute.status === 'OPEN' && (
                            <div className="mt-1 flex items-center gap-1 px-2 py-0.5 bg-destructive/10 border border-destructive/20 rounded-md">
                              <span className="text-[9px] font-black text-destructive uppercase tracking-widest">Refund Expect:</span>
                              <span className="text-[10px] font-black text-destructive">{dispute.refundRequested || 0} TC</span>
                            </div>
                          )}
                        </div>
                     </td>
                  </tr>
                );
              })}
              
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-24 text-center">
                    <div className="flex flex-col items-center gap-3 opacity-30">
                      <ArrowRightLeft className="w-12 h-12" />
                      <p className="text-sm font-black uppercase tracking-widest text-ink-faint">
                        {data.length === 0 ? "No activities found" : "No matching results"}
                      </p>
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
