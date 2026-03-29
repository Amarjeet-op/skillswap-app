'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Container } from '@/components/shared/Container';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Loader2, 
  CheckCircle2, 
  Camera, 
  Trash2,
  UploadCloud
} from 'lucide-react';
import { 
  storage 
} from '@/lib/firebase';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL 
} from 'firebase/storage';
import { 
  Avatar, 
  AvatarImage, 
  AvatarFallback 
} from '@/components/ui/avatar';

export default function SettingsPage() {
  const { profile, user } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setNeighborhood(profile.location?.neighborhood || '');
    }
  }, [profile]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Basic validation
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert('File size should be less than 2MB.');
      return;
    }

    setUploading(true);
    try {
      const storageRef = ref(storage, `profile_pictures/${user.uid}`);
      await uploadBytes(storageRef, file);
      const photoURL = await getDownloadURL(storageRef);
      
      await updateDoc(doc(db, 'users', user.uid), {
        photoURL,
        updatedAt: new Date()
      });
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    setSuccess(false);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName,
        'location.neighborhood': neighborhood,
        updatedAt: new Date()
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <Container className="py-8">
      <div className="mb-8 pb-4 border-b border-border/50">
        <h1 className="text-h1 text-ink mb-1">Account Settings</h1>
        <p className="text-body text-ink-muted">Manage your profile, notifications, and privacy preferences.</p>
      </div>

      <div className="max-w-2xl mx-auto mt-8">
        <Card className="border-border/40 shadow-xl shadow-black/[0.02] bg-white rounded-[32px] overflow-hidden border">
          <CardHeader className="p-8 pb-4">
            <CardTitle className="text-2xl font-black text-ink tracking-tight">Profile Details</CardTitle>
            <CardDescription className="text-sm font-medium text-ink-muted">Update your personal information visible to the neighborhood.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 pt-6 space-y-8">
            {/* Profile Picture Section */}
            <div className="flex flex-col items-center sm:flex-row gap-8 pb-8 border-b border-border/10">
              <div className="relative group">
                <Avatar className="w-24 h-24 ring-4 ring-brand/5 shadow-2xl transition-all duration-300 group-hover:ring-brand/20">
                  <AvatarImage src={profile?.photoURL || ''} className="object-cover" />
                  <AvatarFallback className="bg-brand text-white text-3xl font-black font-logo uppercase">
                    {profile?.displayName?.slice(0, 2) || 'UU'}
                  </AvatarFallback>
                </Avatar>
                {uploading && (
                  <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center backdrop-blur-[2px]">
                    <Loader2 className="w-8 h-8 text-white animate-spin" />
                  </div>
                )}
                <label 
                  htmlFor="avatar-upload"
                  className="absolute -bottom-1 -right-1 bg-white p-2 rounded-full shadow-lg border border-border/20 cursor-pointer hover:bg-brand hover:text-white transition-all active:scale-90 group-hover:scale-110"
                >
                  <Camera className="w-4 h-4" />
                </label>
                <input 
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                  disabled={uploading}
                />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h4 className="font-black text-ink mb-1">Your Avatar</h4>
                <p className="text-xs text-ink-muted font-medium mb-3">JPG, PNG or WEB-P. Max size of 2MB.</p>
                <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="rounded-xl font-bold text-[10px] uppercase tracking-wider border-brand/20 text-brand"
                    onClick={() => document.getElementById('avatar-upload')?.click()}
                    disabled={uploading}
                  >
                    <UploadCloud className="w-3.5 h-3.5 mr-2" />
                    Upload New
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-3">

              <label className="text-[10px] font-black text-ink-faint uppercase tracking-[0.2em] px-1">Display Name</label>
              <Input 
                placeholder="Enter your display name" 
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="bg-surface-secondary border-border/40 focus:ring-brand/30 h-14 rounded-2xl px-5 font-bold text-ink transition-all focus:bg-white"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-ink-faint uppercase tracking-[0.2em] px-1">Neighborhood</label>
              <Input 
                placeholder="Your local neighborhood" 
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="bg-surface-secondary border-border/40 focus:ring-brand/30 h-14 rounded-2xl px-5 font-bold text-ink transition-all focus:bg-white"
              />
            </div>
            <div className="flex items-center gap-6 pt-4">
              <Button 
                className="bg-brand text-white hover:bg-brand-dark px-10 h-14 rounded-2xl shadow-xl shadow-brand/20 font-black text-xs uppercase tracking-widest transition-all active:scale-95 flex-1 sm:flex-none" 
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-3" /> : null}
                Save Changes
              </Button>
              {success && (
                <span className="text-teal text-sm flex items-center gap-2 font-black uppercase tracking-wider animate-in fade-in slide-in-from-left-4">
                  <CheckCircle2 className="w-5 h-5" /> Updated
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}

