'use client';

import { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { Container } from '@/components/shared/Container';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Trophy, Medal, Award, Star, TrendingUp, Loader2 } from 'lucide-react';

interface LeaderboardUser {
  uid: string;
  displayName: string;
  photoURL?: string | null;
  sessionsCompleted: number;
  avgRating: number;
  tcBalance: number;
}

const DEFAULT_ADMIN_CONV = {
  id: 'support',
  type: 'support',
  title: 'Admin Support',
  subtitle: 'Official Channel'
};

export default function LeaderboardPage() {
  const [topUsers, setTopUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isIndexing, setIsIndexing] = useState(false);
  const [currentUserRank, setCurrentUserRank] = useState<number | null>(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        setError(null);
        setIsIndexing(false);
        // Query users ordered by sessions completed
        const q = query(
          collection(db, 'users'),
          orderBy('reputation.sessionsCompleted', 'desc'),
          orderBy('reputation.avgRating', 'desc'),
          limit(10)
        );

        const snapshot = await getDocs(q);
        const users = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            uid: doc.id,
            displayName: data.displayName || 'Neighbor',
            photoURL: data.photoURL,
            sessionsCompleted: data.reputation?.sessionsCompleted || 0,
            avgRating: data.reputation?.avgRating || 0,
            tcBalance: data.tcBalance || 0
          };
        });

        setTopUsers(users);

        // Find current user's rank if they exist
        if (auth.currentUser) {
          const userIdx = users.findIndex(u => u.uid === auth.currentUser?.uid);
          if (userIdx !== -1) {
            setCurrentUserRank(userIdx + 1);
          }
        }
      } catch (err: any) {
        console.error("Error fetching leaderboard:", err);
        const errorMessage = err.message || "";
        // Specifically check for indexing errors (missing or building)
        if (errorMessage.includes("index") && (errorMessage.includes("building") || errorMessage.includes("requires"))) {
          setIsIndexing(true);
          setError("Your community ranking index is currently being built. This usually takes 2-3 minutes. Please check back shortly.");
        } else {
          setError("Caught an issue while fetching neighbor rankings. Please try again soon.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0: return <Trophy className="w-5 h-5 text-yellow-500" />;
      case 1: return <Medal className="w-5 h-5 text-slate-400" />;
      case 2: return <Award className="w-5 h-5 text-amber-600" />;
      default: return <span className="text-ink-muted font-medium w-5 text-center">{index + 1}</span>;
    }
  };

  return (
    <Container className="py-8 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-6 border-b border-border/50 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="w-6 h-6 text-brand" />
            <Badge variant="outline" className="text-brand border-brand/20 bg-brand/5">Community Stars</Badge>
          </div>
          <h1 className="text-h1 text-ink mb-1">Neighbor Leaderboard</h1>
          <p className="text-body text-ink-muted">Recognizing the most helpful skill-sharers in your community.</p>
        </div>
        
        {currentUserRank && (
          <div className="bg-brand/5 border border-brand/10 rounded-xl px-4 py-3 flex items-center gap-4 animate-in fade-in slide-in-from-right-4">
            <div className="p-2 bg-brand/10 rounded-full">
              <TrendingUp className="w-5 h-5 text-brand" />
            </div>
            <div>
              <p className="text-[10px] text-ink-muted font-bold uppercase tracking-wider">Your Ranking</p>
              <p className="text-sm font-bold text-ink">#{currentUserRank} in the Top 10</p>
            </div>
          </div>
        )}
      </div>
      
      <Card className="border-border/50 bg-surface shadow-xl overflow-hidden rounded-2xl">
        <CardContent className="p-0">
          <div className="grid grid-cols-[40px_1fr_80px] md:grid-cols-[60px_1fr_120px_120px] px-4 md:px-6 py-4 bg-surface-tertiary/50 border-b border-border/50 font-bold text-[10px] text-ink-muted uppercase tracking-widest">
            <div className="flex justify-center">Rank</div>
            <div>Neighbor</div>
            <div className="hidden md:block text-center">Sessions</div>
            <div className="text-right">Credits</div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-brand" />
              <p className="text-sm text-ink-muted animate-pulse">Calculating rankings...</p>
            </div>
          ) : error ? (
            <div className="text-center py-16 px-8 bg-surface/50 border-t border-border/10">
              <div className="w-16 h-16 rounded-full bg-brand/5 flex items-center justify-center mx-auto mb-4">
                {isIndexing ? (
                  <TrendingUp className="w-8 h-8 text-brand animate-pulse" />
                ) : (
                  < Award className="w-8 h-8 text-ink-muted/30" />
                )}
              </div>
              <h3 className="text-lg font-bold text-ink mb-2">
                {isIndexing ? "Updating Community Stats" : "Wait, we hit a snag!"}
              </h3>
              <p className="text-sm text-ink-muted max-w-sm mx-auto leading-relaxed">
                {error}
              </p>
              {!isIndexing && (
                <button 
                  onClick={() => window.location.reload()}
                  className="mt-6 px-6 py-2 bg-brand text-white rounded-full text-xs font-bold hover:opacity-90 transition-opacity"
                >
                  Retry Now
                </button>
              )}
            </div>
          ) : topUsers.length > 0 ? (
            <div className="divide-y divide-border/5">
              {topUsers.map((user, index) => (
                <div 
                  key={user.uid} 
                  className={`grid grid-cols-[40px_1fr_80px] md:grid-cols-[60px_1fr_120px_120px] items-center px-4 md:px-6 py-4 transition-all hover:bg-brand/[0.02] group ${
                    user.uid === auth.currentUser?.uid ? 'bg-brand/[0.03]' : ''
                  }`}
                >
                  <div className="flex justify-center">
                    {getRankIcon(index)}
                  </div>
                  <div className="flex items-center gap-2 md:gap-3 overflow-hidden">
                    <div className="relative shrink-0">
                      <Avatar className="h-8 w-8 md:h-10 md:w-10 border-2 border-white shadow-sm ring-1 ring-border/10">
                        {user.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName} />}
                        <AvatarFallback className="bg-surface-tertiary text-ink font-bold text-[10px] md:text-xs">
                          {user.displayName.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      {index < 3 && (
                        <div className={`absolute -top-1 -right-1 w-3.5 h-3.5 md:w-4 md:h-4 rounded-full border-2 border-white flex items-center justify-center ${
                          index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-slate-400' : 'bg-amber-600'
                        }`}>
                          <Star className="w-1.5 h-1.5 md:w-2 md:h-2 text-white fill-white" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 pr-2">
                      <div className="font-bold text-ink text-xs md:text-sm flex items-center gap-1.5 md:gap-2">
                        <span className="truncate">{user.displayName}</span>
                        {user.uid === auth.currentUser?.uid && (
                          <Badge className="shrink-0 bg-brand/10 text-brand text-[8px] md:text-[9px] h-3.5 md:h-4 px-1 border-none font-black truncate">YOU</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Star className="w-2.5 h-2.5 md:w-3 md:h-3 text-yellow-500 fill-yellow-500" />
                        <span className="text-[9px] md:text-[10px] font-bold text-ink-muted">{user.avgRating.toFixed(1)} <span className="hidden sm:inline">Rating</span></span>
                      </div>
                    </div>
                  </div>
                  <div className="hidden md:block text-center">
                    <div className="text-sm font-bold text-ink">{user.sessionsCompleted}</div>
                    <div className="text-[9px] text-ink-muted font-bold uppercase tracking-tighter">Completed</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs md:text-sm font-bold text-brand flex items-center justify-end gap-1 md:gap-1.5">
                      {user.tcBalance} 
                      <span className="text-[10px] md:text-xs text-brand/60">TC</span>
                    </div>
                    <div className="md:hidden text-[8px] text-ink-muted font-black uppercase tracking-widest mt-0.5">Earned</div>
                  </div>
                </div>
              ))}
            </div>

          ) : (
            <div className="text-center py-20 px-8 bg-surface/50">
              <div className="w-16 h-16 rounded-full bg-surface-tertiary/30 flex items-center justify-center mx-auto mb-4 scale-110">
                < Award className="w-8 h-8 text-ink-muted/30" />
              </div>
              <h3 className="text-h3 text-ink mb-2">The race is on!</h3>
              <p className="text-body text-ink-muted max-w-sm mx-auto">
                No sessions have been completed in your neighborhood yet. Start a skill swap today and be the first to top the charts!
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-surface border-border/50 p-6 flex flex-col gap-2">
          <div className="w-8 h-8 rounded-lg bg-yellow-500/10 flex items-center justify-center mb-2">
            <Trophy className="w-4 h-4 text-yellow-600" />
          </div>
          <h4 className="text-sm font-bold text-ink">Most Popular</h4>
          <p className="text-xs text-ink-muted leading-relaxed">The neighbors who have shared their skills most frequently across the community.</p>
        </Card>
        <Card className="bg-surface border-border/50 p-6 flex flex-col gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center mb-2">
            <Star className="w-4 h-4 text-brand" />
          </div>
          <h4 className="text-sm font-bold text-ink">Highest Quality</h4>
          <p className="text-xs text-ink-muted leading-relaxed">Top-rated neighbors based on verified feedback from their skill swap partners.</p>
        </Card>
        <Card className="bg-surface border-border/50 p-6 flex flex-col gap-2">
          <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center mb-2">
            <TrendingUp className="w-4 h-4 text-green-600" />
          </div>
          <h4 className="text-sm font-bold text-ink">Trusted Neighbors</h4>
          <p className="text-xs text-ink-muted leading-relaxed">Based on time credits earned and session completion history.</p>
        </Card>
      </div>
    </Container>
  );
}
