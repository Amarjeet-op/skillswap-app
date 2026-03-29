import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/shared/Container';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      <header className="fixed w-full z-50 bg-surface/80 backdrop-blur-md border-b border-border/50">
        <Container className="flex h-16 items-center justify-between">
          <Link href="/" className="font-logo text-brand text-2xl md:text-3xl font-medium tracking-tight">
            SkillSwap
          </Link>
          <nav className="flex items-center gap-2 md:gap-4">
            <Link href="/auth?isLogin=true" className="text-[10px] md:text-sm font-bold uppercase tracking-widest text-ink-muted hover:text-brand transition-colors">
              Log in
            </Link>
            <Link href="/auth">
              <Button size="sm" className="bg-brand hover:bg-brand-dark text-white rounded-full text-[10px] md:text-xs font-bold uppercase tracking-widest px-4 md:px-6">
                Join
              </Button>
            </Link>
          </nav>
        </Container>
      </header>

      <main className="flex-1 pt-16">
        <section className="relative overflow-hidden bg-gradient-to-br from-brand-light via-surface to-teal-light pb-20 pt-24 sm:pb-32 sm:pt-40 lg:pb-40">
          <Container className="relative z-10 text-center px-6">
            <h1 className="text-hero text-ink tracking-tight max-w-4xl mx-auto mb-6">
              Exchange <span className="text-brand">Skills</span>, Not Money.
            </h1>
            <p className="text-h3 text-ink-muted max-w-2xl mx-auto mb-8 md:mb-10 font-normal leading-relaxed">
              Join the neighborhood barter economy powered by Time Credits. 
              Offer what you know to learn what you don't.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/auth" className="w-full sm:w-auto">
                <Button size="lg" className="w-full bg-brand hover:bg-brand-dark text-white text-base md:text-lg rounded-full px-8 py-6 shadow-[0_8px_30px_rgb(91,63,190,0.3)] transition-all hover:-translate-y-1">
                  Start Trading Time
                </Button>
              </Link>
              <Link href="/about" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full text-base md:text-lg rounded-full px-8 py-6 border-ink-muted/30 hover:bg-surface-secondary text-ink">
                  How it Works
                </Button>
              </Link>
            </div>
          </Container>
          
          {/* Abstract floating shapes for premium aesthetic */}
          <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-brand/10 rounded-full blur-[100px] -z-10 animate-pulse-slow"></div>
          <div className="absolute top-1/4 right-0 translate-x-1/3 w-[500px] h-[500px] bg-teal/10 rounded-full blur-[100px] -z-10"></div>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-[800px] h-[400px] bg-coral/10 rounded-full blur-[100px] -z-10"></div>
        </section>

        <section className="py-24 bg-surface">
          <Container>
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-h2 text-ink mb-4">A Community Built on Trust</h2>
              <p className="text-body text-ink-muted">
                Our time bank allows you to earn hours by helping your neighbors. 
                Spend those exact same hours receiving help you need. 1 hour = 1 Time Credit.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { title: 'Offer a Skill', icon: '✋', desc: 'Listing a skill takes minutes. Share your expertise in design, repair, gardening, or tutoring.', color: 'bg-brand-light text-brand' },
                { title: 'Earn Time Credits', icon: '⏳', desc: 'Every hour you teach or help a neighbor, you earn exactly 1 Time Credit.', color: 'bg-teal-light text-teal' },
                { title: 'Learn Something New', icon: '🎓', desc: 'Spend your earned Credits to learn from others without spending a dime of money.', color: 'bg-coral-light text-coral' },
              ].map((feature, i) => (
                <div key={i} className="flex flex-col items-center text-center p-8 rounded-3xl bg-surface-secondary border border-border/50 shadow-sm hover:shadow-md transition-all">
                  <div className={`w-16 h-16 rounded-2xl ${feature.color} flex items-center justify-center text-3xl mb-6 shadow-inner`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-h3 text-ink mb-3">{feature.title}</h3>
                  <p className="text-body text-ink-muted">{feature.desc}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>
      </main>

      <footer className="bg-dark-surface text-surface py-12">
        <Container className="flex flex-col md:flex-row justify-between items-center opacity-80">
          <div className="font-logo text-3xl text-brand-light mb-4 md:mb-0">SkillSwap</div>
          <div className="text-sm font-medium">© {new Date().getFullYear()} SkillSwap Neighborhood. All rights reserved.</div>
        </Container>
      </footer>
    </div>
  );
}
