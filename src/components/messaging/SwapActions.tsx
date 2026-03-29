'use client';

import { useState } from 'react';
import { db, auth } from '@/lib/firebase';
import { acceptSwap, markDoneTeaching } from '@/lib/services/swapService';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle2, Loader2, PlayCircle } from 'lucide-react';
import Link from 'next/link';

interface SwapActionsProps {
  swapData: any;
  chatId: string;
}

export function SwapActions({ swapData, chatId }: SwapActionsProps) {
  const [loading, setLoading] = useState(false);

  const isProvider = auth.currentUser?.uid === swapData.receiverId;

  const handleAction = async (action: 'accept') => {
    setLoading(true);
    try {
      if (action === 'accept') await acceptSwap(swapData.id, chatId);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (swapData.status === 'PENDING' && isProvider) {
    return (
      <Card className="m-4 p-4 bg-brand/5 border-brand/20 flex items-center justify-between dark:bg-brand/10 dark:border-brand/30">
        <div>
          <p className="text-sm font-bold text-ink dark:text-white">New Swap Request!</p>
          <p className="text-xs text-ink-muted dark:text-ink-faint">Accept to start coordinating the session.</p>
        </div>
        <Button onClick={() => handleAction('accept')} disabled={loading} className="bg-brand text-white hover:bg-brand-dark gap-2">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlayCircle className="w-4 h-4" />}
          Accept Swap
        </Button>
      </Card>
    );
  }

  if (swapData.status === 'ACCEPTED') {
    return (
      <Card className="m-4 p-4 bg-teal-light/20 border-teal-dark/10 flex items-center justify-between dark:bg-teal/10 dark:border-teal/20">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-light/50 dark:bg-teal/20 rounded-full">
                <PlayCircle className="w-5 h-5 text-teal-dark dark:text-teal-light" />
            </div>
            <div>
                <p className="text-sm font-bold text-teal-dark dark:text-teal-light">Swap In Progress</p>
            </div>
        </div>
        <Link href="/dashboard/swaps">
            <Button variant="outline" size="sm" className="border-teal-dark/30 text-teal-dark hover:bg-teal-light/30 dark:border-teal-light/30 dark:text-teal-light">
                Manage Swap
            </Button>
        </Link>
      </Card>
    );
  }

  if (swapData.status === 'COMPLETED') {
    return (
      <Card className="m-4 p-4 bg-surface-secondary dark:bg-dark-surface-secondary border-border/40 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-ink-muted" />
            <div>
                <p className="text-sm font-bold text-ink dark:text-white">Swap Completed</p>
                <p className="text-xs text-ink-muted dark:text-ink-faint">Credits have been transferred successfully.</p>
            </div>
        </div>
      </Card>
    );
  }

  return null;
}
