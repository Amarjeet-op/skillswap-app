'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import { db, storage } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { UserProfile } from '@/lib/types/models';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, Loader2 } from 'lucide-react';

export default function OnboardingPage() {
  const { user, profile } = useAuth();
  const router = useRouter();
  
  const [displayName, setDisplayName] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError('Image must be less than 2MB');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Protect route
  useEffect(() => {
    if (profile) {
      router.replace('/dashboard/marketplace');
    }
  }, [profile, router]);

  if (!user || profile) return null;

  const handleOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      let photoURL = user.photoURL || null;

      // Upload image if selected
      if (imageFile) {
        const storageRef = ref(storage, `profile_pictures/${user.uid}`);
        await uploadBytes(storageRef, imageFile);
        photoURL = await getDownloadURL(storageRef);
      }

      const isSystemAdmin = user.email === 'admin@gmail.com';
      
      const newUserProfile: Omit<UserProfile, 'uid'> = {
        email: user.email || '',
        displayName,
        photoURL,
        tcBalance: isSystemAdmin ? 1000 : 5, // Welcoming bonus!
        roles: isSystemAdmin ? ['ADMIN'] : ['MEMBER'],
        skillsOffered: [],
        skillsSought: [],
        location: {
          neighborhood,
          city,
        },
        reputation: {
          avgRating: 0,
          sessionsCompleted: 0
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await setDoc(doc(db, 'users', user.uid), newUserProfile);
      router.push('/dashboard/marketplace');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4">
      <Card className="w-full max-w-lg shadow-xl border-border/50">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-h2 text-brand">Complete Your Profile</CardTitle>
          <CardDescription className="text-body font-medium">
            Welcome to the neighborhood! Let's get to know you. You will receive <strong className="text-teal">5 Time Credits</strong> to get started.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && <div className="p-3 mb-4 text-sm text-destructive bg-destructive/10 rounded-md">{error}</div>}
          <form onSubmit={handleOnboarding} className="space-y-8">
            <div className="flex flex-col items-center gap-4 py-2">
              <div className="relative group">
                <Avatar className="w-28 h-28 border-4 border-brand/10 shadow-xl ring-2 ring-brand/5">
                  <AvatarImage src={imagePreview || user.photoURL || ''} className="object-cover" />
                  <AvatarFallback className="bg-brand-light text-brand text-2xl font-bold">
                    {displayName?.slice(0, 1) || user.email?.slice(0, 1).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <label className="absolute -bottom-1 -right-1 bg-brand text-white p-2.5 rounded-full cursor-pointer shadow-lg hover:bg-brand-dark transition-all hover:scale-110 active:scale-95 border-4 border-white z-10">
                  <Camera className="w-5 h-5" />
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                </label>
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-ink mb-0.5">Profile Picture</p>
                <p className="text-[10px] text-ink-muted">Click the camera icon to upload</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-ink-muted">Display Name</label>
                <Input 
                  type="text" 
                  placeholder="Jane Doe" 
                  value={displayName} 
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-ink-muted">Neighborhood</label>
              <Input 
                type="text" 
                placeholder="Downtown / Maplewood" 
                value={neighborhood} 
                onChange={(e) => setNeighborhood(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-ink-muted">City</label>
              <Input 
                type="text" 
                placeholder="New York" 
                value={city} 
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>
          </div>
          
          <Button type="submit" className="w-full bg-brand hover:bg-brand-dark text-white" disabled={loading}>
            {loading ? 'Saving Profile...' : 'Join the Community'}
          </Button>
        </form>
        </CardContent>
      </Card>
    </div>
  );
}
