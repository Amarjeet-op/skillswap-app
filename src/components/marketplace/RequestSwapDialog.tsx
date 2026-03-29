'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { db, rtdb, auth } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, push, set, serverTimestamp as rtdbTimestamp } from 'firebase/database';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send } from 'lucide-react';

interface RequestSwapDialogProps {
  isOpen: boolean;
  onClose: () => void;
  skill: {
    id: string;
    title: string;
    providerId: string;
  } | null;
}

export function RequestSwapDialog({ isOpen, onClose, skill }: RequestSwapDialogProps) {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  if (!skill) return null;

  const handleSubmit = async () => {
    if (!auth.currentUser || !message.trim()) return;
    
    setLoading(true);
    try {
      const { uid } = auth.currentUser;
      const chatId = [uid, skill.providerId].sort().join('_');

      // 1. Create Swap Request in Firestore
      await addDoc(collection(db, 'swapRequests'), {
        chatId,
        senderId: uid,
        receiverId: skill.providerId,
        skillId: skill.id,
        skillTitle: skill.title,
        message: message.trim(),
        status: 'PENDING',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // 2. Initialize Chat in RTDB
      const chatRef = ref(rtdb, `direct_chats/${chatId}/messages`);
      const newMessageRef = push(chatRef);
      await set(newMessageRef, {
        senderId: uid,
        text: `Swapping for: ${skill.title}\n\n${message.trim()}`,
        timestamp: rtdbTimestamp(),
      });

      // 3. Update Chat Metadata (optional but good for listing)
      const metaRef = ref(rtdb, `direct_chats/${chatId}/metadata`);
      await set(metaRef, {
        participants: [uid, skill.providerId],
        lastMessage: message.trim(),
        lastTimestamp: rtdbTimestamp(),
        skillTitle: skill.title,
      });

      onClose();
      router.push('/dashboard/messages');
    } catch (error) {
      console.error('Error requesting swap:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-surface border-border/50">
        <DialogHeader>
          <DialogTitle className="text-h3 text-brand">Request Skill Swap</DialogTitle>
          <DialogDescription className="text-body text-ink-muted">
            You're requesting to swap for: <strong className="text-ink">{skill.title}</strong>
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-ink-muted">
              Add a personal note
            </label>
            <Textarea
              placeholder="Hi! I'd love to learn this. I can offer my React skills in exchange..."
              className="min-h-[120px] bg-surface-secondary/30 resize-none"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <p className="text-xs text-ink-muted leading-relaxed">
            By sending this request, you'll start a private conversation with the lister to discuss terms and timing.
          </p>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={loading || !message.trim()}
            className="bg-brand hover:bg-brand-dark text-white gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Send Request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
