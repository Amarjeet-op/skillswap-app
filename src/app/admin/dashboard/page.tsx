'use client';

import { useEffect, useState } from 'react';
import { Container } from '@/components/shared/Container';
import { ResponsiveGrid } from '@/components/shared/ResponsiveGrid';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, FileText, Activity } from 'lucide-react';
import { DatabaseSeeder } from '@/components/admin/DatabaseSeeder';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function AdminOverview() {
  const [metrics, setMetrics] = useState({
    users: 0,
    swaps: 0,
    tcVolume: 0,
    disputes: 0,
    loading: true
  });

  const loadMetrics = async () => {
    try {
      const [usersSnap, swapsSnap, txSnap, dispSnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'skills')), 
        getDocs(collection(db, 'transactions')),
        getDocs(collection(db, 'disputes'))
      ]);

      let volume = 0;
      txSnap.forEach(doc => {
        const tx = doc.data();
        if (tx.amountTc) volume += tx.amountTc;
      });

      setMetrics({
        users: usersSnap.size,
        swaps: swapsSnap.size,
        tcVolume: volume,
        disputes: dispSnap.docs.filter(d => d.data().status === 'OPEN').length,
        loading: false
      });
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setMetrics(prev => ({ ...prev, loading: false }));
    }
  };

  useEffect(() => {
    loadMetrics();
  }, []);

  return (
    <Container className="py-8">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50">
        <div>
          <h1 className="text-h1 text-ink mb-1">Overview</h1>
          <p className="text-body text-ink-muted">Platform metrics and health monitor.</p>
        </div>
      </div>
      
      <DatabaseSeeder />

      <ResponsiveGrid columns={{ xs: 1, sm: 3 }} className="mb-12 gap-8">
        <Card className="border-border/40 bg-white rounded-[32px] shadow-xl shadow-black/[0.02] border transition-all hover:shadow-2xl hover:shadow-brand/5 group overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 px-8 pt-8">
            <CardTitle className="text-[10px] font-black text-ink-faint uppercase tracking-[0.2em]">Total Users</CardTitle>
            <Users className="w-5 h-5 text-brand" />
          </CardHeader>
          <CardContent className="px-8 pb-8 pt-2">
            <div className="text-5xl font-black text-ink tracking-tight mb-2">
              {metrics.loading ? '...' : metrics.users}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-brand/10 text-brand uppercase tracking-wider">Active</span>
              <p className="text-[10px] font-bold text-ink-faint uppercase tracking-widest">Platform reach</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/40 bg-white rounded-[32px] shadow-xl shadow-black/[0.02] border transition-all hover:shadow-2xl hover:shadow-teal/5 group overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-teal/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 px-8 pt-8">
            <CardTitle className="text-[10px] font-black text-ink-faint uppercase tracking-[0.2em]">Active Skills</CardTitle>
            <FileText className="w-5 h-5 text-teal" />
          </CardHeader>
          <CardContent className="px-8 pb-8 pt-2">
            <div className="text-5xl font-black text-ink tracking-tight mb-2">
              {metrics.loading ? '...' : metrics.swaps}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-teal/10 text-teal uppercase tracking-wider">Marketplace</span>
              <p className="text-[10px] font-bold text-ink-faint uppercase tracking-widest">Growth rate 12%</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/40 bg-white rounded-[32px] shadow-xl shadow-black/[0.02] border transition-all hover:shadow-2xl hover:shadow-coral/5 group overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-coral/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 px-8 pt-8">
            <CardTitle className="text-[10px] font-black text-ink-faint uppercase tracking-[0.2em]">TC Economy</CardTitle>
            <Activity className="w-5 h-5 text-coral" />
          </CardHeader>
          <CardContent className="px-8 pb-8 pt-2">
            <div className="text-5xl font-black text-ink tracking-tight mb-2">
              {metrics.loading ? '...' : metrics.tcVolume} <span className="text-xl font-bold opacity-30">TC</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-coral/10 text-coral uppercase tracking-wider">Circulating</span>
              <p className="text-[10px] font-bold text-ink-faint uppercase tracking-widest">Volume peak</p>
            </div>
          </CardContent>
        </Card>
      </ResponsiveGrid>
    </Container>
  );
}
