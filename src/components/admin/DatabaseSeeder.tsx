'use client';

import { useState } from 'react';
import { db } from '@/lib/firebase';
import { writeBatch, doc } from 'firebase/firestore';
import { Button } from '../ui/button';
import { Database, Loader2, CheckCircle2 } from 'lucide-react';
import { UserProfile, Skill, Transaction } from '@/lib/types/models';

export function DatabaseSeeder() {
  const [seeding, setSeeding] = useState(false);
  const [success, setSuccess] = useState(false);

  const testUsers: Omit<UserProfile, 'uid'>[] = [
    { email: 'alex@skillswap.local', displayName: 'Alex Masterson', photoURL: null, tcBalance: 120, roles: ['MEMBER'], skillsOffered: ['mock-skill-0', 'mock-skill-1'], skillsSought: ['mock-skill-2'], location: { city: 'Cloud', neighborhood: 'Downtown' }, reputation: { avgRating: 4.8, sessionsCompleted: 12 }, createdAt: new Date(), updatedAt: new Date() },
    { email: 'sam@skillswap.local', displayName: 'Sam Creator', photoURL: null, tcBalance: 45, roles: ['MEMBER'], skillsOffered: ['mock-skill-2'], skillsSought: ['mock-skill-0'], location: { city: 'Cloud', neighborhood: 'Northside' }, reputation: { avgRating: 5.0, sessionsCompleted: 3 }, createdAt: new Date(), updatedAt: new Date() },
    { email: 'jordan@skillswap.local', displayName: 'Jordan Fixit', photoURL: null, tcBalance: 300, roles: ['MEMBER'], skillsOffered: ['mock-skill-3'], skillsSought: [], location: { city: 'Cloud', neighborhood: 'Eastside' }, reputation: { avgRating: 4.9, sessionsCompleted: 45 }, createdAt: new Date(), updatedAt: new Date() },
    { email: 'taylor@skillswap.local', displayName: 'Taylor Swift-Code', photoURL: null, tcBalance: 50, roles: ['MEMBER'], skillsOffered: ['mock-skill-4'], skillsSought: ['mock-skill-0'], location: { city: 'Cloud', neighborhood: 'Westside' }, reputation: { avgRating: 4.7, sessionsCompleted: 8 }, createdAt: new Date(), updatedAt: new Date() }
  ];

  const testSkills: Omit<Skill, 'id'>[] = [
    { providerId: 'mock-user-0', title: 'React Performance Tuning', description: 'Optimize your React codebase.', category: 'Tech', tcPerHour: 15, mediaUrls: [], status: 'active', createdAt: new Date(), updatedAt: new Date() },
    { providerId: 'mock-user-1', title: 'UI/UX Design Review', description: 'Full teardown of your Landing Page.', category: 'Design', tcPerHour: 20, mediaUrls: [], status: 'active', createdAt: new Date(), updatedAt: new Date() },
    { providerId: 'mock-user-2', title: 'Plumbing Fundamentals', description: 'Learn how to fix your own sink.', category: 'Home Repair', tcPerHour: 10, mediaUrls: [], status: 'active', createdAt: new Date(), updatedAt: new Date() },
    { providerId: 'mock-user-3', title: 'Basic Woodworking', description: 'Build your first chair.', category: 'Crafts', tcPerHour: 12, mediaUrls: [], status: 'active', createdAt: new Date(), updatedAt: new Date() }
  ];

  const seedDatabase = async () => {
    setSeeding(true);
    try {
      const batch = writeBatch(db);

      // Seed Users
      testUsers.forEach((user, i) => {
        const docRef = doc(db, 'users', `mock-user-${i}`);
        batch.set(docRef, user);
      });

      // Seed Skills
      testSkills.forEach((skill, i) => {
        const docRef = doc(db, 'skills', `mock-skill-${i}`);
        batch.set(docRef, skill);
      });

      // Seed Swap Requests (Lifecycles)
      const swapRequests = [
        { id: 'swap-1', senderId: 'mock-user-1', receiverId: 'mock-user-0', skillId: 'mock-skill-0', skillTitle: 'React Performance Tuning', status: 'PENDING', type: 'OFFER', tcPerHour: 15, message: 'Hey, I need help with my dashboard!', createdAt: new Date() },
        { id: 'swap-2', senderId: 'mock-user-2', receiverId: 'mock-user-1', skillId: 'mock-skill-1', skillTitle: 'UI/UX Design Review', status: 'ACCEPTED', type: 'OFFER', tcPerHour: 20, message: 'Looking forward to the review.', createdAt: new Date() },
        { id: 'swap-3', senderId: 'mock-user-0', receiverId: 'mock-user-2', skillId: 'mock-skill-2', skillTitle: 'Plumbing Fundamentals', status: 'COMPLETED', type: 'OFFER', tcPerHour: 10, providerMarkedDone: true, learnerConfirmedHours: 2, createdAt: new Date() },
        { id: 'swap-4', senderId: 'mock-user-3', receiverId: 'mock-user-0', skillId: 'mock-skill-0', skillTitle: 'React Performance Tuning', status: 'ACCEPTED', type: 'OFFER', tcPerHour: 15, providerMarkedDone: true, message: 'I finished the session!', createdAt: new Date() }
      ];

      swapRequests.forEach(swap => {
        const docRef = doc(db, 'swapRequests', swap.id);
        batch.set(docRef, { ...swap, updatedAt: new Date() });
      });

      // Seed Transactions
      const transactions = [
        { id: 'tx-1', sessionId: 'swap-3', payerId: 'mock-user-0', payeeId: 'mock-user-2', amountTc: 20, description: 'Plumbing Fundamentals payment', status: 'COMPLETED', createdAt: new Date() }
      ];

      transactions.forEach(tx => {
        const docRef = doc(db, 'transactions', tx.id);
        batch.set(docRef, tx);
      });

      // Seed Disputes
      const disputes = [
        { id: 'disp-1', sessionId: 'swap-4', reporterId: 'mock-user-3', againstId: 'mock-user-0', reason: 'Provider did not show up for the full hour.', status: 'OPEN', createdAt: new Date(), updatedAt: new Date() },
        { id: 'disp-2', sessionId: 'swap-2', reporterId: 'mock-user-2', againstId: 'mock-user-1', reason: 'Poor quality of teaching.', status: 'RESOLVED', resolution: 'Partial refund of 5 TC issued.', createdAt: new Date(), updatedAt: new Date() }
      ];

      disputes.forEach(disp => {
        const docRef = doc(db, 'disputes', disp.id);
        batch.set(docRef, disp);
      });

      await batch.commit();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      console.error('Seeding error:', err);
      alert('Seeding failed! Check console.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="p-6 bg-brand/5 border border-brand/20 rounded-xl flex items-center justify-between mb-8 shadow-sm">
      <div>
        <h3 className="text-lg font-bold text-brand mb-1">Database Seeder</h3>
        <p className="text-sm text-ink-muted">Populate the marketplace with sample Users, Skills, and Transactions.</p>
      </div>
      <Button 
        onClick={seedDatabase} 
        disabled={seeding || success}
        className={success ? 'bg-teal hover:bg-teal text-white' : 'bg-brand hover:bg-brand-light text-white'}
      >
        {seeding ? (
          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Inserting...</>
        ) : success ? (
          <><CheckCircle2 className="w-4 h-4 mr-2" /> Database Seeded</>
        ) : (
          <><Database className="w-4 h-4 mr-2" /> Inject Mock Data</>
        )}
      </Button>
    </div>
  );
}
