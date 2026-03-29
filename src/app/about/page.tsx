'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/shared/Container';
import { 
  Clock, 
  Users, 
  ShieldCheck, 
  ArrowRight, 
  Heart, 
  Sparkles,
  Zap,
  Globe
} from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white overflow-x-hidden">
      {/* Header */}
      <header className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-border/40">
        <Container className="flex h-16 items-center justify-between">
          <Link href="/" className="font-logo text-brand text-2xl md:text-3xl font-medium tracking-tight">
            SkillSwap
          </Link>
          <nav className="flex items-center gap-4 md:gap-6">
            <Link href="/" className="text-[10px] md:text-sm font-bold text-ink-muted hover:text-brand uppercase tracking-widest transition-colors hidden sm:block">
              Home
            </Link>
            <Link href="/auth">
              <Button size="sm" className="bg-brand hover:bg-brand-dark text-white rounded-full px-4 md:px-6 font-bold text-[10px] md:text-xs uppercase tracking-widest transition-all shadow-lg shadow-brand/20">
                Join
              </Button>
            </Link>
          </nav>
        </Container>
      </header>

      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section className="relative py-16 md:py-32 overflow-hidden bg-gradient-to-b from-brand-light/30 to-white">
          <Container className="text-center relative z-10 px-6">
            <Badge className="mb-4 md:mb-6 bg-brand/10 text-brand border-none px-4 py-1.5 font-black text-[10px] uppercase tracking-[0.2em] inline-flex items-center gap-2">
              <Sparkles className="w-3 h-3" /> Our Mission
            </Badge>
            <h1 className="text-hero text-ink tracking-tight max-w-4xl mx-auto mb-6 md:mb-8 font-black leading-tight">
              Building a <span className="text-brand">Neighborhood</span> Where Time is Currency.
            </h1>
            <p className="text-lg md:text-xl text-ink-muted max-w-2xl mx-auto leading-relaxed font-medium">
              SkillSwap is more than just a platform; it's a social experiment in neighborly trust. 
              We believe every hour of help is equal, regardless of the skill being shared.
            </p>
          </Container>
          
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-brand/5 rounded-full blur-3xl -z-10"></div>
          <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-teal/5 rounded-full blur-3xl -z-10"></div>
        </section>

        {/* The Concept Section */}
        <section className="py-16 md:py-24 border-y border-border/10 bg-surface-secondary/20">
          <Container className="px-6">
            <div className="grid lg:grid-cols-2 gap-12 md:gap-16 items-center">
              <div className="space-y-6 md:space-y-8">
                <div className="inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-2xl md:rounded-3xl bg-brand text-white shadow-xl shadow-brand/20 mb-2 md:mb-4">
                  <Clock className="w-6 h-6 md:w-8 md:h-8" />
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-ink tracking-tight">The 1:1 Time Protocol</h2>
                <p className="text-base md:text-lg text-ink-muted leading-relaxed">
                  In our monetary economy, we're taught that some hours are more valuable than others. 
                  At SkillSwap, we challenge that. Whether you're teaching high-level coding or showing 
                  a neighbor how to bake bread, **one hour remains one hour.**
                </p>
                
                <div className="grid gap-4 md:gap-6">
                  {[
                    { title: "Universal Equality", desc: "No market rates, no inflation. Your time is worth as much as anyone else's." },
                    { title: "Trust-Based Barter", desc: "Every exchange is a building block for neighborhood connection." },
                    { title: "Hyper-Local Growth", desc: "Keep skills and value within your local community." }
                  ].map((item, i) => (
                    <div key={i} className="flex gap-4 p-4 md:p-5 rounded-2xl bg-white border border-border/40 shadow-sm">
                      <div className="shrink-0 w-6 h-6 rounded-full bg-teal/10 flex items-center justify-center mt-1">
                        <div className="w-2 h-2 rounded-full bg-teal"></div>
                      </div>
                      <div>
                        <h4 className="font-black text-ink text-sm mb-1">{item.title}</h4>
                        <p className="text-[11px] md:text-xs text-ink-muted leading-relaxed font-medium">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="relative group mt-8 md:mt-0">
                <div className="absolute inset-0 bg-brand/5 rounded-[32px] md:rounded-[48px] blur-2xl group-hover:bg-brand/10 transition-all"></div>
                <div className="relative aspect-square rounded-[32px] md:rounded-[48px] border border-border/20 bg-white p-8 md:p-12 flex flex-col items-center justify-center text-center shadow-2xl overflow-hidden">
                   <div className="absolute top-2 left-2 md:top-4 md:left-4 text-[60px] md:text-[100px] font-black text-brand/5 leading-none select-none">1:1</div>
                   <div className="relative z-10 w-full">
                     <div className="flex items-center justify-center gap-4 md:gap-8 mb-6 md:mb-8 scale-100 md:scale-150">
                        <div className="flex flex-col items-center gap-1 md:gap-2">
                           <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-4 border-brand flex items-center justify-center font-black text-xl md:text-2xl text-brand bg-brand/5">1h</div>
                           <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-ink/30">Effort</span>
                        </div>
                        <div className="text-2xl md:text-3xl font-black text-brand">=</div>
                        <div className="flex flex-col items-center gap-1 md:gap-2">
                           <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-4 border-teal flex items-center justify-center font-black text-xl md:text-2xl text-teal bg-teal/5">1 TC</div>
                           <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-ink/30">Credit</span>
                        </div>
                     </div>
                     <h3 className="text-xl md:text-2xl font-black text-ink mb-2">The Golden Ratio</h3>
                     <p className="text-xs md:text-sm text-ink-muted font-medium px-4 md:px-8">One hour of your service earns you exactly one Time Credit to spend on anything you need.</p>
                   </div>
                </div>
              </div>
            </div>
          </Container>
        </section>


        {/* Why SkillSwap Section */}
        <section className="py-24">
          <Container>
            <div className="text-center max-w-3xl mx-auto mb-20">
              <h2 className="text-4xl font-black text-ink tracking-tight mb-4">A Community That Matters</h2>
              <p className="text-lg text-ink-muted leading-relaxed font-medium">
                We're building more than an app. We're building a safety net.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-12">
              {[
                { 
                  icon: <Users className="w-8 h-8" />, 
                  title: "Connection", 
                  desc: "Meeeting neighbors you'd never normally cross paths with, through the lens of mutual help.",
                  color: "text-brand bg-brand-light/50"
                },
                { 
                  icon: <ShieldCheck className="w-8 h-8" />, 
                  title: "Safety First", 
                  desc: "Reputation and feedback systems ensure that every swap is verified and every neighbor is trusted.",
                  color: "text-teal bg-teal-light/50"
                },
                { 
                  icon: <Heart className="w-8 h-8" />, 
                  title: "Accessibility", 
                  desc: "Everyone has something to offer. We celebrate life skills as much as professional expertise.",
                  color: "text-coral bg-coral-light/50"
                }
              ].map((val, i) => (
                <div key={i} className="flex flex-col items-center text-center group">
                  <div className={`w-20 h-20 rounded-[32px] ${val.color} flex items-center justify-center mb-8 transition-all group-hover:scale-110 group-hover:rotate-3 shadow-sm`}>
                    {val.icon}
                  </div>
                  <h3 className="text-2xl font-black text-ink mb-4">{val.title}</h3>
                  <p className="text-ink-muted leading-relaxed font-medium">{val.desc}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        {/* CTA Section */}
        <section className="py-24">
          <Container>
            <div className="relative rounded-[48px] bg-brand p-12 md:p-24 overflow-hidden text-center text-white shadow-2xl shadow-brand/30">
              <div className="relative z-10">
                <h2 className="text-4xl md:text-6xl font-black mb-8 leading-tight tracking-tight">
                  Ready to Start Your <br /> First Swap?
                </h2>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                   <Link href="/auth">
                     <Button size="lg" className="bg-white text-brand hover:bg-white/90 text-lg rounded-full px-12 py-8 font-black shadow-2xl h-auto">
                        Join for Free
                     </Button>
                   </Link>
                   <Link href="/" className="text-white/80 hover:text-white font-bold transition-colors flex items-center gap-2">
                      Back to Home <ArrowRight className="w-5 h-5" />
                   </Link>
                </div>
              </div>
              
              {/* Background Decoration */}
              <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-[600px] h-[600px] bg-white/10 rounded-full blur-[100px] -z-0"></div>
              <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-teal/20 rounded-full blur-[80px] -z-0"></div>
            </div>
          </Container>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-12 border-t border-border/10 bg-white">
        <Container className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start gap-2">
            <div className="font-logo text-3xl text-brand">SkillSwap</div>
            <p className="text-xs text-ink-muted font-bold tracking-widest uppercase">The Neighborhood Time Bank</p>
          </div>
          <div className="flex items-center gap-8 text-sm font-black uppercase tracking-wider text-ink-muted">
            <Link href="/" className="hover:text-brand transition-colors">Safety</Link>
            <Link href="/" className="hover:text-brand transition-colors">Privacy</Link>
            <Link href="/" className="hover:text-brand transition-colors">Contact</Link>
          </div>
          <p className="text-xs text-ink-muted font-medium">© {new Date().getFullYear()} SkillSwap Community. Built for neighbors.</p>
        </Container>
      </footer>
    </div>
  );
}

function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${className}`}>
      {children}
    </span>
  );
}
