'use client';

import { useState, useEffect } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";

interface UpdateProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: any;
  userId: string;
}

export function UpdateProfileDialog({ open, onOpenChange, profile, userId }: UpdateProfileDialogProps) {
  const [displayName, setDisplayName] = useState(profile?.displayName || "");
  const [neighborhood, setNeighborhood] = useState(profile?.location?.neighborhood || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || "");
      setNeighborhood(profile.location?.neighborhood || "");
    }
  }, [profile]);

  const handleUpdate = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', userId), {
        displayName,
        'location.neighborhood': neighborhood,
        updatedAt: new Date()
      });
      toast.success("Profile updated successfully!");
      onOpenChange(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-surface dark:bg-dark-surface border-border/40">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-ink dark:text-white">Edit Profile</DialogTitle>
          <DialogDescription className="text-ink-muted dark:text-ink-faint">
            Update your neighborhood identity.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-ink-muted dark:text-ink-faint uppercase tracking-wider">Display Name</label>
            <Input 
              value={displayName} 
              onChange={(e) => setDisplayName(e.target.value)}
              className="bg-surface-secondary dark:bg-dark-surface-secondary border-border/40 focus:ring-brand/30"
              placeholder="Your name"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-ink-muted dark:text-ink-faint uppercase tracking-wider">Neighborhood</label>
            <Input 
              value={neighborhood} 
              onChange={(e) => setNeighborhood(e.target.value)}
              className="bg-surface-secondary dark:bg-dark-surface-secondary border-border/40 focus:ring-brand/30"
              placeholder="e.g. Green Valley"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={loading} className="font-bold">
            Cancel
          </Button>
          <Button onClick={handleUpdate} disabled={loading} className="bg-brand hover:bg-brand-dark text-white rounded-lg px-6 font-bold shadow-lg shadow-brand/10">
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
