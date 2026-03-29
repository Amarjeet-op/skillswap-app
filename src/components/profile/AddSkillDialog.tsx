'use client';

import { useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, doc, updateDoc, arrayUnion, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '@/lib/hooks/useAuth';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
} from '@/components/ui/select';
import { Loader2, Plus } from 'lucide-react';

interface AddSkillDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const CATEGORIES = [
  'Design',
  'Coding',
  'Cooking',
  'Music',
  'Languages',
  'Fitness',
  'Gardening',
  'Photography',
  'Marketing',
  'Business',
  'Other'
];

export function AddSkillDialog({ open, onOpenChange, onSuccess }: AddSkillDialogProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [tcPerHour, setTcPerHour] = useState('1');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      // 1. Create the Skill document
      const skillData = {
        providerId: user.uid,
        title,
        category,
        description,
        tcPerHour: parseInt(tcPerHour),
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        mediaUrls: []
      };

      const skillRef = await addDoc(collection(db, 'skills'), skillData);

      // 2. Update the UserProfile document
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        skillsOffered: arrayUnion(skillRef.id)
      });

      // 3. Reset and close
      setTitle('');
      setCategory('');
      setDescription('');
      setTcPerHour('1');
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Error adding skill:', error);
      alert('Failed to add skill. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-white border-border/50">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-h3 text-brand">Add New Skill</DialogTitle>
            <DialogDescription>
              Share your expertise with the community and earn Time Credits.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-6">
            <div className="grid gap-2">
              <label className="text-sm font-bold text-ink">Skill Title</label>
              <Input
                placeholder="e.g., Professional Web Development"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="bg-surface-secondary/50 border-border/40 focus:ring-brand/20"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-bold text-ink">Category</label>
              <Select value={category} onValueChange={(val) => setCategory(val || '')} required>
                <SelectTrigger 
                  className="w-full bg-surface-secondary/50 border-border/40 focus:ring-brand/20 h-10 px-3 py-2 flex items-center justify-between"
                >
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent className="bg-surface border-border shadow-2xl min-w-[200px]">
                  {CATEGORIES.map((cat) => (
                    <SelectItem 
                      key={cat} 
                      value={cat} 
                      className="cursor-pointer"
                    >
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-bold text-ink">Description</label>
              <Textarea
                placeholder="Describe what you can offer..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="min-h-[120px] bg-surface-secondary/50 border-border/40 focus:ring-brand/20 resize-none"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-bold text-ink">TC per Hour</label>
              <div className="flex items-center gap-3">
                <Input
                  type="number"
                  min="1"
                  max="10"
                  value={tcPerHour}
                  onChange={(e) => setTcPerHour(e.target.value)}
                  required
                  className="w-24 bg-surface-secondary/50 border-border/40 focus:ring-brand/20"
                />
                <span className="text-xs text-ink-muted italic">Standard rate is 1 TC per hour.</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="submit"
              className="w-full bg-brand hover:bg-brand-dark text-white"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Listing Skill...
                </>
              ) : (
                'List This Skill'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
