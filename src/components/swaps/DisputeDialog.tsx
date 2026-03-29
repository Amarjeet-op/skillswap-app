'use client';

import { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { AlertCircle, ShieldAlert } from 'lucide-react';
import { submitDispute } from '@/lib/services/swapService';
import { auth } from '@/lib/firebase';
import { toast } from 'react-hot-toast';

interface DisputeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  swapId: string;
  targetId: string;
  targetName: string;
}

const DISPUTE_REASONS = [
  { value: 'NO_SHOW', label: 'User didn\'t show up' },
  { value: 'POOR_QUALITY', label: 'Inadequate skill level' },
  { value: 'INCOMPLETE', label: 'Session cut short' },
  { value: 'INAPPROPRIATE', label: 'Unprofessional behavior' },
  { value: 'OTHER', label: 'Other' }
];

export function DisputeDialog({ isOpen, onClose, swapId, targetId, targetName }: DisputeDialogProps) {
  const [reason, setReason] = useState<string>('');
  const [explanation, setExplanation] = useState('');
  const [refundRequested, setRefundRequested] = useState<string>('0');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!reason || !explanation) {
      toast.error("Please provide a reason and an explanation.");
      return;
    }

    if (!auth.currentUser) return;

    setIsSubmitting(true);
    try {
      await submitDispute(
        swapId, 
        auth.currentUser.uid, 
        targetId, 
        reason, 
        explanation,
        Number(refundRequested) || 0
      );
      toast.success("Dispute Submitted! An administrator will review your case shortly.");
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("There was an error submitting your dispute. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px] bg-white rounded-[32px] border-none shadow-2xl p-0 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-destructive/5 p-8 pb-6 shrink-0">
          <div className="w-12 h-12 bg-destructive/10 rounded-2xl flex items-center justify-center mb-6">
            <ShieldAlert className="w-6 h-6 text-destructive" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-2xl font-black text-ink tracking-tight">Report an Issue</DialogTitle>
            <DialogDescription className="text-sm font-bold text-ink-muted leading-relaxed">
              We take platform integrity seriously. Tell us what went wrong with your session with <span className="text-destructive font-black underline decoration-destructive/30 underline-offset-2">{targetName}</span>.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="p-8 space-y-6 overflow-y-auto flex-1 custom-scrollbar">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-ink-faint ml-1">Reason for Dispute</label>
            <Select onValueChange={(val) => val && setReason(val)} value={reason}>
              <SelectTrigger className="h-14 bg-surface-secondary border-border/20 rounded-2xl font-bold text-ink focus:ring-destructive/20 transition-all">
                <SelectValue placeholder="Why are you reporting this?" />
              </SelectTrigger>
              <SelectContent className="bg-white rounded-2xl border-border/20 shadow-xl p-1">
                {DISPUTE_REASONS.map((r) => (
                  <SelectItem key={r.value} value={r.value} className="rounded-xl font-bold text-sm py-3 focus:bg-destructive/5 focus:text-destructive">
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-ink-faint ml-1">Explain what happened</label>
            <Textarea 
              placeholder="Provide as much detail as possible to help our moderation team."
              className="min-h-[120px] bg-surface-secondary border-border/20 rounded-2xl p-4 font-bold text-ink focus:ring-destructive/20 placeholder:text-ink-faint transition-all"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-ink-faint ml-1">Expected Refund (TC)</label>
            <div className="relative group">
              <Input 
                type="number"
                min="0"
                className="h-14 bg-surface-secondary border-border/20 rounded-2xl pl-12 font-black text-ink focus:ring-destructive/20 transition-all"
                value={refundRequested}
                onChange={(e) => setRefundRequested(e.target.value)}
              />
              <div className="absolute left-4 top-1/2 -translate-y-1/2">
                <div className="w-6 h-6 rounded-lg bg-destructive/10 flex items-center justify-center">
                  <span className="text-[10px] font-black text-destructive leading-none">$</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-2xl border border-amber-100/50">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-[11px] font-bold text-amber-700 leading-relaxed">
              Disputes are reviewed by human moderators. Providing evidence like chat screenshots or missing session details will speed up the process.
            </p>
          </div>
        </div>

        <DialogFooter className="p-8 pt-4 grid grid-cols-2 gap-3 border-t border-border/10 shrink-0 bg-white">
          <Button variant="ghost" onClick={onClose} className="h-14 font-black rounded-2xl text-ink-muted hover:bg-surface-secondary hover:text-ink">
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={isSubmitting}
            className="h-14 bg-destructive text-white hover:bg-destructive-dark font-black rounded-2xl shadow-xl shadow-destructive/20 px-8"
          >
            {isSubmitting ? 'Submitting...' : 'File Dispute'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
