'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { Container } from '@/components/shared/Container';
import { ResponsiveGrid } from '@/components/shared/ResponsiveGrid';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, Star, Shield, Clock, Plus, Loader2, CircleAlert } from 'lucide-react';
import { AddSkillDialog } from '@/components/profile/AddSkillDialog';
import { EditSkillDialog } from '@/components/profile/EditSkillDialog';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { UpdateProfileDialog } from '@/components/profile/UpdateProfileDialog';
import { toast, Toaster } from 'react-hot-toast';
import { Skill } from '@/lib/types/models';

export default function ProfilePage() {
  const { profile, user } = useAuth();
  const [isAddSkillOpen, setIsAddSkillOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isEditSkillOpen, setIsEditSkillOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [mySkills, setMySkills] = useState<Skill[]>([]);
  const [loadingSkills, setLoadingSkills] = useState(true);

  const handleEditSkill = (skill: Skill) => {
    setEditingSkill(skill);
    setIsEditSkillOpen(true);
  };


  const fetchMySkills = async () => {
    if (!user) return;
    setLoadingSkills(true);
    try {
      const q = query(collection(db, 'skills'), where('providerId', '==', user.uid));
      const snap = await getDocs(q);
      const skills = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Skill));
      setMySkills(skills);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingSkills(false);
    }
  };

  useEffect(() => {
    fetchMySkills();
  }, [user]);

  if (!profile) return null;

  return (
    <Container className="py-8">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50">
        <div>
          <h1 className="text-h1 text-ink mb-1">My Profile</h1>
          <p className="text-body text-ink-muted">Manage your identity and time credits.</p>
        </div>
        <Button 
          variant="outline" 
          className="text-brand dark:text-brand-light border-brand/50 hover:bg-brand-light dark:hover:bg-brand/10 transition-colors"
          onClick={() => setIsEditProfileOpen(true)}
        >
          <Edit className="w-4 h-4 mr-2" />
          Edit Profile
        </Button>
      </div>

      <Toaster position="top-right" />
      
      <UpdateProfileDialog 
        open={isEditProfileOpen} 
        onOpenChange={setIsEditProfileOpen} 
        profile={profile}
        userId={user?.uid || ''}
      />

      <ResponsiveGrid columns={{ xs: 1, md: 3 }} className="mb-8 gap-8">
        <Card className="md:col-span-1 border-border/40 shadow-xl shadow-black/[0.02] bg-white rounded-3xl overflow-hidden">
          <CardContent className="p-8 flex flex-col items-center text-center">
            <Avatar className="w-32 h-32 mb-6 ring-8 ring-brand/5 shadow-inner">
              <AvatarImage src={profile.photoURL || ''} />
              <AvatarFallback className="text-4xl bg-brand font-black text-white uppercase font-logo">
                {profile.displayName.slice(0,2)}
              </AvatarFallback>
            </Avatar>
            <h2 className="text-2xl font-black text-ink leading-tight tracking-tight">{profile.displayName}</h2>
            <div className="flex justify-center flex-wrap gap-2 mt-4">
              <Badge className="bg-brand text-white shadow-lg shadow-brand/20 px-4 py-1 font-black text-[10px] uppercase tracking-wider">{profile.tcBalance} TC Balance</Badge>
              {profile.roles.includes('ADMIN') && (
                <Badge variant="outline" className="border-teal/30 text-teal bg-teal/5 font-black text-[10px] uppercase tracking-wider">
                  <Shield className="w-3 h-3 mr-1" /> Admin
                </Badge>
              )}
            </div>
            
            <div className="mt-8 w-full space-y-4 bg-surface-secondary/50 p-6 rounded-3xl border border-border/10">
              <div className="flex justify-between items-center text-sm">
                <span className="text-ink-muted font-bold">Neighborhood</span>
                <span className="font-black text-ink">{profile.location.neighborhood}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-ink-muted font-bold">City</span>
                <span className="font-black text-ink">{profile.location.city}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-ink-muted font-bold">Avg Rating</span>
                <div className="flex items-center font-black text-ink">
                  {profile.reputation.avgRating} <Star className="w-3.5 h-3.5 ml-1.5 text-coral fill-coral" />
                </div>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-ink-muted font-bold">Sessions</span>
                <span className="font-black text-ink">{profile.reputation.sessionsCompleted}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 border-border/40 shadow-xl shadow-black/[0.02] bg-white rounded-3xl overflow-hidden">
          <CardHeader className="p-8 pb-4">
            <CardTitle className="text-2xl font-black text-ink tracking-tight">My Offered Skills</CardTitle>
            <CardDescription className="text-sm font-medium text-ink-muted">The skills you are offering to the community for time credits.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 pt-4">
            {loadingSkills ? (
              <div className="text-center py-20"><Loader2 className="w-10 h-10 animate-spin mx-auto text-brand opacity-50" /></div>
            ) : mySkills.length === 0 ? (
              <div className="text-center py-20 px-4 border-2 rounded-[32px] border-dashed border-border/40 bg-surface-secondary/20 text-ink-muted">
                <CircleAlert className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p className="font-bold text-lg text-ink">You haven't listed any skills yet.</p>
                <Button className="mt-6 bg-brand hover:bg-brand-dark text-white rounded-2xl px-8 shadow-xl shadow-brand/20 transition-all active:scale-95 font-bold" onClick={() => setIsAddSkillOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Skill
                </Button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                {mySkills.map((s: Skill) => (
                  <div key={s.id} className="p-6 rounded-[28px] border border-border/40 bg-white shadow-sm hover:shadow-2xl hover:border-brand/20 transition-all duration-300 group">
                    <div className="flex justify-between items-start mb-4">
                      <Badge className="bg-brand/10 text-brand border-none px-2.5 py-0.5 font-black text-[10px] uppercase tracking-wider">
                        {s.category}
                      </Badge>
                      <div className="flex items-center text-[10px] font-black text-teal bg-teal/5 px-2.5 py-1 rounded-lg">
                        {s.tcPerHour} TC/hr
                      </div>
                    </div>
                    <h4 className="font-black text-ink mb-2 truncate text-lg group-hover:text-brand transition-colors tracking-tight">{s.title}</h4>
                    <p className="text-xs text-ink-muted font-medium line-clamp-2 leading-relaxed h-8 mb-6">
                      {s.description}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-border/5">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-9 text-[11px] font-black text-brand hover:bg-brand/5 rounded-xl uppercase tracking-widest"
                        onClick={() => handleEditSkill(s)}
                      >
                        Edit Detail
                      </Button>
                      <Badge className={s.status === 'active' ? 'bg-green-500/10 text-green-600 border-none font-bold text-[10px] uppercase' : 'bg-destructive/10 text-destructive border-none font-bold text-[10px] uppercase'}>
                        {s.status}
                      </Badge>
                    </div>
                  </div>
                ))}
                
                <button 
                  onClick={() => setIsAddSkillOpen(true)}
                  className="flex flex-col items-center justify-center p-6 rounded-[28px] border-2 border-dashed border-border/30 bg-surface-secondary/30 hover:bg-brand/5 hover:border-brand/40 transition-all text-ink-muted hover:text-brand group min-h-[180px]"
                >
                  <div className="w-14 h-14 rounded-full border-2 border-dashed border-border/50 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:border-brand/50 transition-all bg-white group-hover:shadow-lg">
                    <Plus className="w-7 h-7" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Post Another Skill</span>
                </button>
              </div>
            )}
            
            <AddSkillDialog 
              open={isAddSkillOpen} 
              onOpenChange={setIsAddSkillOpen} 
              onSuccess={fetchMySkills} 
            />

            <EditSkillDialog
              open={isEditSkillOpen}
              onOpenChange={setIsEditSkillOpen}
              skill={editingSkill}
              onSuccess={fetchMySkills}
            />
          </CardContent>
        </Card>
      </ResponsiveGrid>
    </Container>
  );
}

