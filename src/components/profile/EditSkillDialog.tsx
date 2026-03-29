'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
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
} from '@/components/ui/select';
import { Loader2, Save } from 'lucide-react';
import { Skill } from '@/lib/types/models';

interface EditSkillDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  skill: Skill | null;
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

export function EditSkillDialog({ open, onOpenChange, skill, onSuccess }: EditSkillDialogProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [tcPerHour, setTcPerHour] = useState('1');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  useEffect(() => {
    if (skill) {
      setTitle(skill.title);
      setCategory(skill.category);
      setDescription(skill.description);
      setTcPerHour(skill.tcPerHour.toString());
      setStatus(skill.status || 'active');
    }
  }, [skill, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !skill) return;

    setLoading(true);
    try {
      const skillRef = doc(db, 'skills', skill.id);
      await updateDoc(skillRef, {
        title,
        category,
        description,
        tcPerHour: parseInt(tcPerHour),
        status,
        updatedAt: serverTimestamp(),
      });

      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Error updating skill:', error);
      alert('Failed to update skill. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-white border-border/50">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-h3 text-brand">Edit Skill Details</DialogTitle>
            <DialogDescription>
              Update your skill listing to better reflect your expertise.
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
              <label className="text-sm font-bold text-ink">Status</label>
              <Select value={status} onValueChange={(val) => setStatus(val as 'active' | 'inactive')} required>
                <SelectTrigger className="w-full bg-surface-secondary/50 border-border/40 h-10 px-3 py-2 flex items-center justify-between">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-surface border-border">
                  <SelectItem value="active">Active (Visible)</SelectItem>
                  <SelectItem value="inactive">Inactive (Hidden)</SelectItem>
                </SelectContent>
              </Select>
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
                  Updating...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
