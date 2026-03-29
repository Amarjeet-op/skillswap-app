'use client';

import { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy,
  getDocs 
} from 'firebase/firestore';
import { Container } from '@/components/shared/Container';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  MessageSquare, 
  Clock, 
  CheckCircle2, 
  PlayCircle, 
  User as UserIcon,
  Star,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';
import { 
  acceptSwap, 
  markDoneTeaching, 
  confirmLearnedHours,
  rejectLearnedHours
} from '@/lib/services/swapService';
import { ReviewDialog } from '@/components/swaps/ReviewDialog';
import { DisputeDialog } from '@/components/swaps/DisputeDialog';

export default function SwapsPage() {
  const [sentSwaps, setSentSwaps] = useState<any[]>([]);
  const [receivedSwaps, setReceivedSwaps] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [reviewTarget, setReviewTarget] = useState<{
    swapId: string;
    targetId: string;
    targetName: string;
    role: 'teacher' | 'learner';
  } | null>(null);
  const [disputeTarget, setDisputeTarget] = useState<{
    swapId: string;
    targetId: string;
    targetName: string;
  } | null>(null);

  const fetchProfiles = async (uids: string[]) => {
    const uniqueUids = Array.from(new Set(uids)).filter(uid => !profiles[uid]);
    if (uniqueUids.length === 0) return;

    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('__name__', 'in', uniqueUids.slice(0, 10)));
      const querySnapshot = await getDocs(q);
      const newProfiles = { ...profiles };
      querySnapshot.forEach((doc: any) => {
        newProfiles[doc.id] = doc.data();
      });
      setProfiles(newProfiles);
    } catch (error) {
      console.error("Error fetching profiles:", error);
    }
  };

  useEffect(() => {
    if (!auth.currentUser) return;

    const uid = auth.currentUser.uid;

    const qSent = query(
      collection(db, 'swapRequests'),
      where('senderId', '==', uid),
      orderBy('createdAt', 'desc')
    );

    const qReceived = query(
      collection(db, 'swapRequests'),
      where('receiverId', '==', uid),
      orderBy('createdAt', 'desc')
    );

    const unsubSent = onSnapshot(qSent, (snap) => {
      const swaps = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSentSwaps(swaps);
      const otherUserIds = swaps.map((s: any) => s.receiverId);
      fetchProfiles(otherUserIds);
    });

    const unsubReceived = onSnapshot(qReceived, (snap) => {
      const swaps = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setReceivedSwaps(swaps);
      const otherUserIds = swaps.map((s: any) => s.senderId);
      fetchProfiles(otherUserIds);
      setLoading(false);
    });

    return () => {
      unsubSent();
      unsubReceived();
    };
  }, []);

  const getStatusBadge = (swap: any) => {
    if (swap.status === 'ACCEPTED') {
        if (swap.isDisputed) {
            return <Badge variant="destructive" className="bg-coral text-white border-coral font-black shadow-lg shadow-coral/20 uppercase tracking-[0.05em]">Disputed</Badge>;
        }
        if (swap.providerMarkedDone && !swap.learnerConfirmedHours) {
            return <Badge variant="secondary" className="bg-amber-100 text-amber-700 border-amber-200">Awaiting Learner Confirmation</Badge>;
        }
        return <Badge variant="outline" className="text-teal-dark border-teal-dark/50 bg-teal-light/20"><PlayCircle className="w-3 h-3 mr-1" /> In Progress</Badge>;
    }
    return <Badge variant="secondary" className="bg-brand-light text-brand"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
  };

  const SwapCard = ({ swap, type }: { swap: any, type: 'sent' | 'received' }) => {
    const chatId = [swap.senderId, swap.receiverId].sort().join('_');
    const [reportHours, setReportHours] = useState(swap.estimatedHours || 1);
    const otherUserId = type === 'sent' ? swap.receiverId : swap.senderId;
    const profile = profiles[otherUserId] || {};

    const handleAction = async (action: 'accept' | 'done' | 'confirm' | 'reject') => {
        setProcessingId(swap.id);
        try {
            if (action === 'accept') await acceptSwap(swap.id, chatId);
            if (action === 'done') await markDoneTeaching(swap.id, chatId, Number(reportHours));
            if (action === 'confirm') await confirmLearnedHours(swap.id, chatId);
            if (action === 'reject') await rejectLearnedHours(swap.id, chatId);
        } catch (err) {
            console.error(err);
        } finally {
            setProcessingId(null);
        }
    };

    return (
      <Card key={swap.id} className="mb-6 border-border/40 hover:shadow-[0_12px_40px_rgba(0,0,0,0.06)] transition-all duration-300 overflow-hidden bg-white rounded-3xl border shadow-sm group">
        <div className="p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="flex gap-5 items-center flex-1">
            <Avatar className="h-16 w-16 rounded-[24px] border-4 border-brand/5 shadow-inner group-hover:scale-105 transition-transform duration-500">
                <AvatarImage src={profile.photoURL} />
                <AvatarFallback className="bg-brand text-white font-black text-2xl rounded-[24px]">
                    {profile.displayName?.charAt(0) || <UserIcon className="w-8 h-8" />}
                </AvatarFallback>
            </Avatar>
            
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h3 className="font-black text-xl text-ink tracking-tight truncate max-w-[200px] sm:max-w-md">{swap.skillTitle}</h3>
                {getStatusBadge(swap)}
              </div>
              <p className="text-sm font-bold text-ink-muted">
                {type === 'sent' ? 'Learning from' : 'Teaching'} <span className="text-brand font-black">{profile.displayName || 'Neighbor'}</span>
              </p>
              <div className="flex items-center gap-4 text-[11px] text-ink-faint">
                <span className="flex items-center gap-1.5 font-bold"><Clock className="w-3.5 h-3.5 text-brand" /> Est: {swap.estimatedHours}h</span>
                {swap.providerReportedHours && (
                  <span className="flex items-center gap-1.5 font-black text-teal bg-teal/5 px-2.5 py-1 rounded-lg border border-teal/10">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Reported: {swap.providerReportedHours}h
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 md:justify-end items-center md:min-w-[240px]">
            {swap.status === 'PENDING' && type === 'received' && (
              <Button size="lg" 
                 disabled={processingId === swap.id}
                 onClick={() => handleAction('accept')} 
                 className="bg-brand text-white hover:bg-brand-dark font-black rounded-2xl shadow-xl shadow-brand/20 w-full md:w-auto px-8"
              >
                Accept Swap
              </Button>
            )}
            
            {swap.status === 'ACCEPTED' && type === 'received' && !swap.providerMarkedDone && (
              <div className="flex flex-col gap-3 w-full md:w-auto">
                <div className="flex items-center gap-2 bg-surface-secondary p-1.5 rounded-2xl border border-border/20">
                  <div className="px-4 py-1 flex flex-col shrink-0">
                      <span className="text-[10px] uppercase font-black text-brand tracking-widest">Hrs Taught</span>
                      <input 
                        type="number" 
                        value={reportHours}
                        onChange={(e) => setReportHours(Math.max(1, Number(e.target.value)))}
                        className="w-12 bg-transparent text-lg font-black focus:outline-none text-ink"
                        min="1"
                      />
                  </div>
                  <Button size="lg" 
                     disabled={processingId === swap.id}
                     onClick={() => handleAction('done')} 
                     className="bg-teal text-white hover:bg-teal-dark font-black rounded-xl px-6"
                  >
                    Mark Done
                  </Button>
                </div>
                <div className="text-[11px] font-black text-teal px-2 text-right uppercase tracking-wider">
                  You earn: {Number(reportHours) * (swap.tcPerHour || 1)} TC
                </div>
              </div>
            )}

            {swap.status === 'ACCEPTED' && type === 'sent' && swap.providerMarkedDone && !swap.learnerConfirmedHours && (
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <Button size="lg" 
                    disabled={processingId === swap.id}
                    onClick={() => handleAction('confirm')} 
                    className="bg-brand text-white hover:bg-brand-dark font-black w-full md:w-auto shadow-xl shadow-brand/20 order-2 sm:order-1 rounded-2xl px-6"
                >
                    Confirm & Deduct {Number(swap.providerReportedHours) * (swap.tcPerHour || 1)} TC
                </Button>
                <Button size="lg" variant="outline"
                    disabled={processingId === swap.id}
                    onClick={() => handleAction('reject')} 
                    className="border-destructive/30 text-destructive hover:bg-destructive/5 font-black w-full md:w-auto order-1 sm:order-2 rounded-2xl px-6"
                >
                    Decline
                </Button>
              </div>
            )}

            {swap.status === 'COMPLETED' && (
               <div className="flex gap-3 w-full md:w-auto">
                 {type === 'sent' && !swap.providerReviewed && (
                   <Button size="lg" variant="outline" className="border-brand/40 text-brand hover:bg-brand/5 font-black flex-1 md:flex-none rounded-2xl px-8"
                     onClick={() => setReviewTarget({
                       swapId: swap.id,
                       targetId: swap.receiverId,
                       targetName: profile.displayName || 'Teacher',
                       role: 'teacher'
                     })}
                   >
                     Rate Teacher
                   </Button>
                 )}
                 {type === 'received' && !swap.learnerReviewed && (
                   <Button size="lg" variant="outline" className="border-teal/40 text-teal hover:bg-teal/5 font-black flex-1 md:flex-none rounded-2xl px-8"
                     onClick={() => setReviewTarget({
                       swapId: swap.id,
                       targetId: swap.senderId,
                       targetName: profile.displayName || 'Learner',
                       role: 'learner'
                     })}
                   >
                     Rate Learner
                   </Button>
                 )}
                 {(type === 'sent' ? swap.providerReviewed : swap.learnerReviewed) && (
                    <Badge variant="secondary" className="bg-surface-tertiary text-ink-muted flex gap-2 py-2 px-4 rounded-xl font-black text-[10px] uppercase tracking-[0.1em] border-none"><Star className="w-3.5 h-3.5 fill-ink-muted" /> Reviewed</Badge>
                 )}
               </div>
            )}

            <Link href="/dashboard/messages" className="w-full md:w-auto">
              <Button size="lg" variant="ghost" className="text-ink-muted hover:text-brand hover:bg-brand/5 flex gap-2 font-black w-full justify-center rounded-2xl px-6">
                <MessageSquare className="w-5 h-5" />
                <span>Chat</span>
                <ChevronRight className="w-4 h-4 ml-auto md:hidden" />
              </Button>
            </Link>

            {swap.status !== 'PENDING' && !swap.isDisputed && (
               <Button 
                 size="sm" 
                 variant="ghost" 
                 onClick={() => setDisputeTarget({ 
                   swapId: swap.id, 
                   targetId: otherUserId, 
                   targetName: profile.displayName || 'Neighbor' 
                 })}
                 className="text-[10px] uppercase font-black tracking-widest text-ink-faint hover:text-destructive hover:bg-destructive/5 transition-all mt-3 md:mt-0"
               >
                 Report Issue
               </Button>
            )}
          </div>
        </div>
      </Card>
    );
  };

  return (
    <Container className="py-8 max-w-5xl flex-1 flex flex-col min-h-0">
      <div className="mb-12">
        <h1 className="text-4xl font-black text-ink tracking-tight mb-3">My Swaps</h1>
        <p className="text-ink-muted font-bold">Manage your teaching sessions and learning journey in one place.</p>
      </div>

      <Tabs defaultValue="received" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-10 bg-surface-secondary p-1.5 rounded-[24px] h-16 border border-border/20 shadow-inner">
          <TabsTrigger value="received" className="rounded-[18px] font-black text-sm uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-brand data-[state=active]:shadow-lg transition-all h-full">
            Teaching ({receivedSwaps.length})
          </TabsTrigger>
          <TabsTrigger value="sent" className="rounded-[18px] font-black text-sm uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-brand data-[state=active]:shadow-lg transition-all h-full">
            Learning ({sentSwaps.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="received">
          {receivedSwaps.length === 0 ? (
            <Card className="border-dashed border-2 bg-transparent">
              <CardContent className="py-20 text-center">
                <div className="w-16 h-16 bg-brand-light rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserIcon className="w-8 h-8 text-brand" />
                </div>
                <h3 className="text-xl font-bold text-ink mb-2">No teaching requests yet</h3>
                <p className="text-ink-muted max-w-sm mx-auto">When others request your skills, they'll appear here for you to manage.</p>
              </CardContent>
            </Card>
          ) : (
            receivedSwaps.map(swap => <SwapCard key={swap.id} swap={swap} type="received" />)
          )}
        </TabsContent>

        <TabsContent value="sent">
          {sentSwaps.length === 0 ? (
            <Card className="border-dashed border-2 bg-transparent">
              <CardContent className="py-20 text-center">
                <div className="w-16 h-16 bg-brand-light rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-brand" />
                </div>
                <h3 className="text-xl font-bold text-ink mb-2">No learning sessions yet</h3>
                <p className="text-ink-muted max-w-sm mx-auto">Start exploring the marketplace to find skills you want to learn!</p>
                <Link href="/dashboard/marketplace" className="mt-6 inline-block">
                  <Button className="bg-brand text-white hover:bg-brand-dark font-bold px-8">Browse Marketplace</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            sentSwaps.map(swap => <SwapCard key={swap.id} swap={swap} type="sent" />)
          )}
        </TabsContent>
      </Tabs>

      {reviewTarget && (
        <ReviewDialog
          isOpen={!!reviewTarget}
          onClose={() => setReviewTarget(null)}
          swapId={reviewTarget.swapId}
          targetId={reviewTarget.targetId}
          targetName={reviewTarget.targetName}
          role={reviewTarget.role}
        />
      )}

      {disputeTarget && (
        <DisputeDialog
          isOpen={!!disputeTarget}
          onClose={() => setDisputeTarget(null)}
          swapId={disputeTarget.swapId}
          targetId={disputeTarget.targetId}
          targetName={disputeTarget.targetName}
        />
      )}
    </Container>
  );
}
