import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Heart, Zap, ShieldCheck, MapPin, Users, Clock, ChevronRight, Droplets } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const stats = [
  { value: '10min', label: 'Avg Response Time' },
  { value: '500+', label: 'Verified Donors' },
  { value: '15km', label: 'Radius Coverage' },
  { value: '98%', label: 'Success Rate' },
];

const features = [
  {
    icon: <Zap size={28} />,
    title: 'Instant SOS Broadcast',
    desc: 'Emergency alerts reach all compatible donors within 15km in seconds.',
    color: 'bg-red-50 text-red-600',
  },
  {
    icon: <MapPin size={28} />,
    title: 'Live Map Tracking',
    desc: 'Visualise donors and active requests on a real-time interactive map.',
    color: 'bg-orange-50 text-orange-600',
  },
  {
    icon: <ShieldCheck size={28} />,
    title: 'Verified Network',
    desc: 'Every donor is identity-verified, ensuring safe and trusted connections.',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: <Users size={28} />,
    title: 'Community Impact',
    desc: 'Track your donations, earn badges, and see the lives you have saved.',
    color: 'bg-green-50 text-green-600',
  },
  {
    icon: <Clock size={28} />,
    title: '24 / 7 Availability',
    desc: 'Round-the-clock emergency support — because crises don\'t keep office hours.',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    icon: <Droplets size={28} />,
    title: 'All Blood Groups',
    desc: 'A+, A−, B+, B−, AB+, AB−, O+, O− — every group, every need covered.',
    color: 'bg-pink-50 text-pink-600',
  },
];

export default function Landing() {
  const heroRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const designRef = useRef<HTMLDivElement>(null);
  const blob1Ref = useRef<HTMLDivElement>(null);
  const blob2Ref = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Blob ambient animation
      gsap.to(blob1Ref.current, {
        x: 40, y: -30, scale: 1.15,
        duration: 12, repeat: -1, yoyo: true, ease: 'sine.inOut',
      });
      gsap.to(blob2Ref.current, {
        x: -30, y: 20, scale: 1.1,
        duration: 16, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 2,
      });

      // Hero entrance timeline
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from(iconRef.current, { scale: 0, opacity: 0, rotation: -20, duration: 0.7, ease: 'back.out(1.7)' })
        .from(taglineRef.current, { opacity: 0, y: 20, duration: 0.5 }, '-=0.3')
        .from(headingRef.current?.children ?? [], { opacity: 0, y: 40, stagger: 0.12, duration: 0.6 }, '-=0.2')
        .from(subRef.current, { opacity: 0, y: 20, duration: 0.5 }, '-=0.2')
        .from(ctaRef.current?.children ?? [], { opacity: 0, y: 20, stagger: 0.1, duration: 0.5 }, '-=0.2');

      // Stats scroll animation
      gsap.from('.stat-card', {
        scrollTrigger: { trigger: statsRef.current, start: 'top 80%' },
        opacity: 0, y: 50, stagger: 0.12, duration: 0.6, ease: 'power2.out',
      });

      // Feature cards scroll animation
      gsap.from('.feature-card', {
        scrollTrigger: { trigger: featuresRef.current, start: 'top 80%', toggleActions: 'play none none none' },
        opacity: 0, y: 60, stagger: 0.12, duration: 0.65, ease: 'power2.out',
      });

      // How it works steps
      gsap.from('.step-item', {
        scrollTrigger: { trigger: '#how-it-works', start: 'top 80%', toggleActions: 'play none none none' },
        opacity: 0, x: -50, stagger: 0.18, duration: 0.6, ease: 'power2.out',
      });

      // Emergency banner pulse
      gsap.to('.sos-ring', {
        scale: 1.6, opacity: 0,
        duration: 1.4, repeat: -1, ease: 'power1.out', stagger: 0.5,
      });

      // Design rationale section
      gsap.from('.design-item', {
        scrollTrigger: { trigger: designRef.current, start: 'top 80%' },
        opacity: 0, x: -40, stagger: 0.15, duration: 0.6, ease: 'power2.out',
      });

      // Section headings
      gsap.utils.toArray<HTMLElement>('.section-heading').forEach((el) => {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: 'top 85%' },
          opacity: 0, y: 30, duration: 0.5, ease: 'power2.out',
        });
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="min-h-screen bg-white overflow-x-hidden font-sans">

      {/* ── HERO ── */}
      <section ref={heroRef} className="relative min-h-screen flex flex-col items-center justify-center px-6 text-center overflow-hidden">
        {/* Blobs */}
        <div ref={blob1Ref} className="absolute -top-1/3 -right-1/3 w-[80vw] aspect-square bg-red-100 rounded-full blur-[120px] opacity-50 pointer-events-none" />
        <div ref={blob2Ref} className="absolute -bottom-1/3 -left-1/3 w-[70vw] aspect-square bg-red-50 rounded-full blur-[100px] opacity-40 pointer-events-none" />

        <div className="relative z-10 max-w-2xl mx-auto space-y-8">
          {/* Icon */}
          <div ref={iconRef} className="inline-block">
            <div className="relative mx-auto w-fit">
              <div className="w-24 h-24 bg-red-600 rounded-[2.2rem] flex items-center justify-center shadow-[0_20px_60px_-10px_rgba(220,38,38,0.5)] -rotate-6">
                <Heart className="text-white fill-white rotate-6" size={48} />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-xl shadow-lg flex items-center justify-center text-red-500 border-2 border-red-50">
                <Zap size={16} fill="currentColor" />
              </div>
            </div>
          </div>

          <p ref={taglineRef} className="text-[11px] font-black text-red-600 uppercase tracking-[0.4em]">
            RM Life · Rakta-Seva Connect
          </p>

          <h1 ref={headingRef} className="text-6xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.88] uppercase">
            <span className="block">Every Drop</span>
            <span className="block text-red-600">Saves a</span>
            <span className="block">Life</span>
          </h1>

          <p ref={subRef} className="text-slate-500 font-semibold text-lg max-w-md mx-auto leading-relaxed">
            India's premium emergency blood-donation network — connecting donors to patients in minutes, not hours.
          </p>

          <div ref={ctaRef} className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 bg-red-600 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-red-200 hover:bg-red-700 active:scale-95 transition-all"
            >
              Get Started <ChevronRight size={18} />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center gap-2 bg-white text-slate-700 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest border border-slate-200 hover:border-red-200 hover:text-red-600 active:scale-95 transition-all"
            >
              Learn More
            </a>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Scroll</span>
          <div className="w-px h-10 bg-gradient-to-b from-slate-300 to-transparent" />
        </div>
      </section>

      {/* ── STATS ── */}
      <section ref={statsRef} className="py-20 px-6 bg-slate-900">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-6">
          {stats.map((s) => (
            <div key={s.label} className="stat-card text-center space-y-2">
              <p className="text-4xl font-black text-white">{s.value}</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 px-6 bg-slate-50">
        <div className="max-w-4xl mx-auto space-y-16">
          <div className="text-center space-y-3 section-heading">
            <p className="text-[11px] font-black text-red-600 uppercase tracking-[0.3em]">Emergency Flow</p>
            <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tighter">How It Works</h2>
            <p className="text-slate-500 font-medium max-w-md mx-auto">From crisis to connection in under 10 minutes.</p>
          </div>

          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-8 top-0 bottom-0 w-px bg-gradient-to-b from-red-200 via-red-400 to-transparent hidden sm:block" />

            <div className="space-y-8">
              {[
                { step: '01', color: 'bg-red-600', label: 'Patient Admitted', desc: 'Hospital identifies urgent blood requirement and notifies the family or staff.' },
                { step: '02', color: 'bg-orange-500', label: 'SOS Broadcast', desc: 'A request is raised on Rakta-Seva — instantly broadcast to all matching donors within 15 km.' },
                { step: '03', color: 'bg-blue-600', label: 'Donor Responds', desc: 'Verified donors receive a push alert, view the request on the live map, and confirm availability.' },
                { step: '04', color: 'bg-green-600', label: 'Life Saved', desc: 'Donor arrives at the hospital. Blood is transfused. The patient recovers. A life is saved.' },
              ].map((s) => (
                <div key={s.step} className="step-item flex items-start gap-6 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm relative">
                  <div className={`shrink-0 w-16 h-16 rounded-2xl ${s.color} flex items-center justify-center shadow-lg`}>
                    <span className="text-white font-black text-lg">{s.step}</span>
                  </div>
                  <div className="space-y-1 pt-1">
                    <h3 className="font-black text-slate-900 text-lg tracking-tight">{s.label}</h3>
                    <p className="text-slate-500 text-sm font-medium leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SOS BANNER ── */}
      <section className="py-20 px-6 bg-slate-900 overflow-hidden">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center gap-10">
          {/* Animated SOS icon */}
          <div className="relative shrink-0 w-32 h-32 flex items-center justify-center">
            <div className="sos-ring absolute inset-0 rounded-full border-4 border-red-500 opacity-60" />
            <div className="sos-ring absolute inset-0 rounded-full border-4 border-red-400 opacity-40" style={{ animationDelay: '0.5s' }} />
            <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(220,38,38,0.6)] z-10 relative">
              <Heart className="text-white fill-white" size={40} />
            </div>
          </div>
          <div className="text-center sm:text-left space-y-4">
            <p className="text-[11px] font-black text-red-400 uppercase tracking-[0.3em]">Always On</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tighter">Every Second Counts in an Emergency</h2>
            <p className="text-slate-400 font-medium leading-relaxed max-w-lg">Rakta-Seva operates 24/7 across India. Our verified donor network means help is never more than a few minutes away — day or night.</p>
            <Link to="/login" className="inline-flex items-center gap-2 bg-red-600 text-white px-7 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-red-900/40 hover:bg-red-500 active:scale-95 transition-all">
              Become a Donor <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" ref={featuresRef} className="py-24 px-6">
        <div className="max-w-5xl mx-auto space-y-16">
          <div className="text-center space-y-3 section-heading">
            <p className="text-[11px] font-black text-red-600 uppercase tracking-[0.3em]">Platform Features</p>
            <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tighter">Built for Emergencies</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="feature-card bg-white border border-slate-100 rounded-3xl p-7 shadow-sm hover:shadow-md hover:border-red-100 transition-all space-y-4 group">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${f.color} group-hover:scale-110 transition-transform`}>
                  {f.icon}
                </div>
                <h3 className="font-black text-slate-900 text-lg tracking-tight">{f.title}</h3>
                <p className="text-slate-500 text-sm font-medium leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DESIGN RATIONALE ── */}
      <section ref={designRef} className="py-24 px-6 bg-slate-50">
        <div className="max-w-4xl mx-auto space-y-16">
          <div className="text-center space-y-3 section-heading">
            <p className="text-[11px] font-black text-red-600 uppercase tracking-[0.3em]">Design Rationale</p>
            <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tighter">How UI Supports<br />RM Life's Brand</h2>
          </div>

          <div className="space-y-6">
            {[
              {
                tag: 'Colour',
                title: 'Red as a Signal, Not Decoration',
                body: 'Red (#dc2626) is used exclusively for urgency — CTAs, blood-group badges, and SOS alerts. Slate neutrals carry the rest of the UI, ensuring red always commands attention and never loses meaning.',
              },
              {
                tag: 'Typography',
                title: 'Plus Jakarta Sans — Bold & Trustworthy',
                body: 'Heavy weight (800–900) headings project authority and urgency. Tight tracking and uppercase labels mirror medical/emergency communication standards, reinforcing RM Life\'s national credibility.',
              },
              {
                tag: 'Motion',
                title: 'GSAP Scroll Timelines + Framer Spring',
                body: 'GSAP ScrollTrigger drives section reveals — staggered cards build narrative momentum. Framer Motion spring physics handle micro-interactions (taps, modals) for a tactile, premium feel without distracting from the life-saving mission.',
              },
              {
                tag: 'Layout',
                title: 'Mobile-First, Thumb-Friendly',
                body: 'All primary actions sit in the bottom 40% of the screen. Large tap targets (min 48px), rounded corners, and generous padding ensure usability in high-stress, one-handed scenarios — critical for an emergency app.',
              },
              {
                tag: 'Accessibility',
                title: 'Contrast & Clarity at Scale',
                body: 'WCAG AA contrast ratios across all text/background pairs. Icon + label combinations throughout navigation ensure the app is usable by a diverse national audience regardless of literacy level.',
              },
            ].map((item) => (
              <div key={item.tag} className="design-item flex gap-6 bg-white border border-slate-100 rounded-3xl p-7 shadow-sm">
                <div className="shrink-0 w-16 h-16 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center">
                  <span className="text-[9px] font-black text-red-600 uppercase tracking-widest text-center leading-tight">{item.tag}</span>
                </div>
                <div className="space-y-1">
                  <h3 className="font-black text-slate-900 text-lg tracking-tight">{item.title}</h3>
                  <p className="text-slate-500 text-sm font-medium leading-relaxed">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="py-24 px-6 bg-red-600 text-white text-center space-y-8">
        <div className="section-heading space-y-3">
          <h2 className="text-4xl sm:text-5xl font-black tracking-tighter uppercase">Ready to Save a Life?</h2>
          <p className="text-red-100 font-semibold text-lg max-w-md mx-auto">Join thousands of verified donors across India on the RM Life network.</p>
        </div>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 bg-white text-red-600 px-10 py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-2xl hover:bg-red-50 active:scale-95 transition-all"
        >
          Join Now <ChevronRight size={18} />
        </Link>
      </section>

      {/* ── FOOTER ── */}
      <footer className="py-8 px-6 bg-slate-900 text-center">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
          © 2025 RM Life · Rakta-Seva Connect · Secure · Reliable · Free
        </p>
      </footer>
    </div>
  );
}
