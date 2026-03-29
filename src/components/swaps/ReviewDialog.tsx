'use client';

import { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Star, Loader2 } from 'lucide-react';
import { submitReview } from '@/lib/services/swapService';
import { auth } from '@/lib/firebase';
import { toast } from 'react-hot-toast';

interface ReviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  swapId: string;
  targetId: string;
  targetName: string;
  role: 'teacher' | 'learner';
}

export function ReviewDialog({ isOpen, onClose, swapId, targetId, targetName, role }: ReviewDialogProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!auth.currentUser) return;
    
    setLoading(true);
    try {
      await submitReview(
        swapId, 
        auth.currentUser.uid, 
        targetId, 
        role, 
        rating, 
        comment
      );
      toast.success(`Review for ${targetName} submitted!`);
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit review.");
    } finally {
      setLoading(false);
    }
  };

  const getStarColor = (num: number) => {
    if (num <= rating) {
      if (rating <= 2) return 'fill-red-500 text-red-500';
      if (rating === 3) return 'fill-yellow-500 text-yellow-500';
      return 'fill-brand text-brand';
    }
    return 'text-border fill-transparent';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-surface border-border/40 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-h3 text-brand">Rate your {role}</DialogTitle>
          <DialogDescription className="text-body text-ink-muted">
            How was your experience with <strong className="text-ink">{targetName}</strong>? Your feedback helps the community.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-8 flex flex-col items-center gap-8">
          <div className="flex gap-3">
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setRating(num)}
                className="transition-all hover:scale-125 active:scale-90"
              >
                <Star 
                  className={`w-12 h-12 transition-colors duration-300 ${getStarColor(num)}`} 
                />
              </button>
            ))}
          </div>
          
          <div className="w-full space-y-3">
            <label className="text-sm font-bold text-ink">Write a comment (optional)</label>
            <Textarea 
              placeholder={`Share what you liked about your session with ${targetName}...`}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="min-h-[120px] bg-surface-secondary/30 resize-none border-border/60 focus:ring-brand/30"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            disabled={loading}
            className="bg-brand text-white hover:bg-brand-dark min-w-[120px]"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : 'Submit Review'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
