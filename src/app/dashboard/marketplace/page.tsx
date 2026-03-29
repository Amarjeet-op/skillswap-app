'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { Skill } from '@/lib/types/models';
import { Container } from '@/components/shared/Container';
import { ResponsiveGrid } from '@/components/shared/ResponsiveGrid';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, ExternalLink } from 'lucide-react';
import { RequestSwapDialog } from '@/components/marketplace/RequestSwapDialog';
import { AddSkillDialog } from '@/components/profile/AddSkillDialog';
import { auth } from '@/lib/firebase';
import { useSearchParams } from 'next/navigation';
import { toast, Toaster } from 'react-hot-toast';

export default function MarketplacePage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddSkillOpen, setIsAddSkillOpen] = useState(false);
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get('q')?.toLowerCase() || "";

  const fetchSkills = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, 'skills'),
        where('status', '==', 'active')
      );
      const querySnapshot = await getDocs(q);
      const fetchedSkills: Skill[] = [];
      querySnapshot.forEach((doc) => {
        fetchedSkills.push({ id: doc.id, ...doc.data() } as Skill);
      });
      
      if (fetchedSkills.length === 0) {
        fetchedSkills.push(
          { id: 'mock-1', category: 'technology', title: 'React Performance Tuning', description: 'I will help you optimize your React application and improve bundle size.', providerId: 'provider-1', mediaUrls: [], status: 'active', tcPerHour: 2, createdAt: new Date(), updatedAt: new Date() },
          { id: 'mock-2', category: 'gardening', title: 'Urban Balcony Gardening', description: 'Learn to grow your own herbs and tomatoes on your city balcony.', providerId: 'provider-2', mediaUrls: [], status: 'active', tcPerHour: 1, createdAt: new Date(), updatedAt: new Date() },
          { id: 'mock-3', category: 'repair', title: 'Basic Bicycle Maintenance', description: 'Ill teach you how to patch tubes, adjust brakes, and tune gears.', providerId: 'provider-3', mediaUrls: [], status: 'active', tcPerHour: 1, createdAt: new Date(), updatedAt: new Date() },
          { id: 'mock-4', category: 'design', title: 'Figma Prototyping Basics', description: 'A crash course in setting up variables and interactive components.', providerId: 'provider-4', mediaUrls: [], status: 'active', tcPerHour: 3, createdAt: new Date(), updatedAt: new Date() }
        );
      }
      
      setSkills(fetchedSkills);
    } catch (error) {
      console.error("Error fetching skills:", error);
      setSkills([
        { id: 'mock-1', category: 'technology', title: 'React Performance Tuning', description: 'I will help you optimize your React application and improve bundle size.', providerId: 'provider-1', mediaUrls: [], status: 'active', tcPerHour: 2, createdAt: new Date(), updatedAt: new Date() },
        { id: 'mock-2', category: 'gardening', title: 'Urban Balcony Gardening', description: 'Learn to grow your own herbs and tomatoes on your city balcony.', providerId: 'provider-2', mediaUrls: [], status: 'active', tcPerHour: 1, createdAt: new Date(), updatedAt: new Date() },
        { id: 'mock-3', category: 'repair', title: 'Basic Bicycle Maintenance', description: 'Ill teach you how to patch tubes, adjust brakes, and tune gears.', providerId: 'provider-3', mediaUrls: [], status: 'active', tcPerHour: 1, createdAt: new Date(), updatedAt: new Date() },
        { id: 'mock-4', category: 'design', title: 'Figma Prototyping Basics', description: 'A crash course in setting up variables and interactive components.', providerId: 'provider-4', mediaUrls: [], status: 'active', tcPerHour: 3, createdAt: new Date(), updatedAt: new Date() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const filteredSkills = skills.filter(skill => 
    skill.title.toLowerCase().includes(searchQuery) || 
    skill.description.toLowerCase().includes(searchQuery) ||
    skill.category.toLowerCase().includes(searchQuery)
  );


  return (
    <Container className="py-8">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50">
        <div>
          <h1 className="text-h1 text-ink mb-1">Marketplace</h1>
          <p className="text-body text-ink-muted">Discover and exchange skills with your neighbors.</p>
        </div>
        <Button 
          onClick={() => setIsAddSkillOpen(true)}
          className="bg-brand text-white hover:bg-brand-dark rounded-full shadow-lg shadow-brand/20 transition-all active:scale-95"
        >
          Offer a Skill
        </Button>
      </div>

      <Toaster position="top-right" />

      {loading ? (
        <div className="text-center text-ink-muted p-12">Loading available skills...</div>
      ) : filteredSkills.length === 0 ? (
        <div className="text-center p-16 bg-white rounded-[32px] border border-border/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <p className="text-h2 text-ink mb-3 font-black tracking-tight">
            {searchQuery ? `No results for "${searchQuery}"` : "No peers available yet."}
          </p>
          <p className="text-body text-ink-muted mb-8 max-w-sm mx-auto font-medium">
            {searchQuery ? "Try a different search term or browse all skills." : "Be the community pioneer and list your first skill offer!"}
          </p>
          {!searchQuery && (
            <Button 
              onClick={() => setIsAddSkillOpen(true)}
              className="bg-brand hover:bg-brand-dark text-white rounded-full px-10 h-12 shadow-xl shadow-brand/20 font-bold transition-all active:scale-95"
            >
              Offer a Skill
            </Button>
          )}
        </div>
      ) : (
        <ResponsiveGrid columns={{ xs: 1, sm: 2, lg: 3, xl: 4 }} className="gap-8">
          {filteredSkills.map((skill) => (
            <Card key={skill.id} className="overflow-hidden hover:shadow-[0_20px_50px_rgba(91,63,190,0.1)] transition-all duration-300 border-border/40 group bg-white rounded-3xl flex flex-col h-full border">
              {skill.mediaUrls && skill.mediaUrls.length > 0 ? (
                <div className="h-48 w-full bg-surface-tertiary overflow-hidden flex-shrink-0">
                  <img src={skill.mediaUrls[0]} alt={skill.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                </div>
              ) : (
                <div className="h-48 w-full bg-gradient-to-br from-brand/5 to-teal/5 flex items-center justify-center flex-shrink-0 group-hover:from-brand/10 group-hover:to-teal/10 transition-colors">
                  <span className="text-brand font-black uppercase tracking-widest text-xs opacity-40 group-hover:opacity-60 transition-opacity">{skill.category}</span>
                </div>
              )}
              <CardHeader className="p-6 pb-2">
                <div className="flex justify-between items-start mb-3">
                  <Badge className="bg-brand/10 text-brand hover:bg-brand/20 border-none px-3 py-1 font-bold text-[10px] uppercase tracking-wider">{skill.category}</Badge>
                  <div className="flex items-center text-[11px] font-black text-ink-muted bg-surface-secondary px-2.5 py-1 rounded-lg">
                    <Clock className="w-3.5 h-3.5 mr-1.5 text-brand" /> {skill.tcPerHour} TC/hr
                  </div>
                </div>
                <CardTitle className="text-lg leading-snug text-ink font-black group-hover:text-brand transition-colors line-clamp-2">{skill.title}</CardTitle>
                <CardDescription className="text-sm text-ink-muted font-medium line-clamp-2 mt-3 leading-relaxed">
                  {skill.description}
                </CardDescription>
              </CardHeader>
              <CardFooter className="p-6 pt-4 mt-auto">
                <Button 
                  onClick={() => {
                    setSelectedSkill(skill);
                    setIsDialogOpen(true);
                  }}
                  className="w-full bg-brand text-white hover:bg-brand-dark rounded-2xl shadow-lg shadow-brand/10 font-bold transition-all active:scale-95 py-6"
                >
                  Request Swap
                </Button>
              </CardFooter>
            </Card>
          ))}
        </ResponsiveGrid>
      )}

      <RequestSwapDialog 
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        skill={selectedSkill ? {
          id: selectedSkill.id,
          title: selectedSkill.title,
          providerId: selectedSkill.providerId
        } : null}
      />

      <AddSkillDialog 
        open={isAddSkillOpen}
        onOpenChange={setIsAddSkillOpen}
        onSuccess={() => {
          fetchSkills();
          toast.success("Skill listed successfully!");
        }}
      />
    </Container>
  );
}
