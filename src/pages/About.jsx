import React, { useEffect, useState } from 'react';
import { Sparkles, Award, Target, Eye, Users, ShieldCheck, HeartHandshake, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api.js';

export const About = ({ onOpenEnquiry }) => {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.getSettings();
        if (res.success) setSettings(res.data);
      } catch (err) {
        console.warn('Failed to load settings:', err.message);
      }
    };
    fetchSettings();
  }, []);

  const stats = settings?.stats || {
    eventsOrganized: 850,
    happyClients: 1200,
    yearsExperience: 12,
    teamMembers: 45,
  };

  const steps = [
    {
      num: '01',
      title: 'Consultation & Creative Vision',
      desc: 'We explore your aspirations, aesthetic inspirations, guest expectations, and budget boundaries over an initial discovery session.',
    },
    {
      num: '02',
      title: 'Thematic Blueprint & 3D Render',
      desc: 'Our design studio curates color palettes, structural floral layouts, lighting plots, and 3D floorplans for your approval.',
    },
    {
      num: '03',
      title: 'Vendor & Talent Orchestration',
      desc: 'We secure premier caterers, world-class musical performers, certified AV technicians, and master culinary sommeliers.',
    },
    {
      num: '04',
      title: 'Rigging & Precision Setup',
      desc: 'Our on-site production teams execute stage build-outs, floral installations, and acoustic soundchecks hours prior to guest arrival.',
    },
    {
      num: '05',
      title: 'Day-of Concierge & Celebration',
      desc: 'Lead stage managers supervise the minute-by-minute itinerary so you and your guests immerse yourselves in absolute joy.',
    },
  ];

  const team = [
    {
      name: 'Genevieve Laurent',
      role: 'Founder & Principal Creative Director',
      bio: 'Over 15 years orchestrating high-society galas and luxury destination nuptials across Europe and the Americas.',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Alexander Sterling',
      role: 'Head of Technical Production & AV',
      bio: 'Former concert tour production manager specializing in intelligent lighting choreography, laser FX, and hybrid live broadcasting.',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Maya Patel',
      role: 'Lead Hospitality & Culinary Director',
      bio: 'Michelin-experienced hospitality consultant curating bespoke multi-course menus, mixology bars, and VIP guest concierge.',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
    },
  ];

  return (
    <div id="about-page-root" className="min-h-screen pt-28 pb-24">
      {/* Hero Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-16">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-3">
          <Sparkles className="w-3.5 h-3.5" /> Our Story & Heritage
        </div>
        <h1 className="text-4xl sm:text-6xl font-serif font-bold text-white mb-6">
          Architects of Memorable Moments
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-3xl mx-auto font-light leading-relaxed">
          {settings?.aboutText ||
            'Founded with a passion for artistic excellence, EventEase has established itself as the benchmark for luxury celebrations and high-impact corporate summits worldwide.'}
        </p>
      </div>

      {/* Stats Counter Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 p-8 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-2xl">
          <div className="text-center p-4 border-r border-slate-800/80 last:border-none">
            <div className="text-4xl sm:text-5xl font-serif font-bold text-gold-gradient">
              {stats.eventsOrganized}+
            </div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-widest mt-2">
              Events Organized
            </div>
          </div>

          <div className="text-center p-4 lg:border-r border-slate-800/80 last:border-none">
            <div className="text-4xl sm:text-5xl font-serif font-bold text-gold-gradient">
              {stats.happyClients}+
            </div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-widest mt-2">
              Happy Clients
            </div>
          </div>

          <div className="text-center p-4 border-r border-slate-800/80 last:border-none">
            <div className="text-4xl sm:text-5xl font-serif font-bold text-gold-gradient">
              {stats.yearsExperience}+
            </div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-widest mt-2">
              Years Experience
            </div>
          </div>

          <div className="text-center p-4">
            <div className="text-4xl sm:text-5xl font-serif font-bold text-gold-gradient">
              {stats.teamMembers}+
            </div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-widest mt-2">
              Production Crew
            </div>
          </div>
        </div>
      </div>

      {/* Mission and Vision */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 sm:p-10 rounded-3xl bg-slate-900/60 border border-slate-800 relative overflow-hidden space-y-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-serif font-bold text-white">Our Mission</h3>
            <p className="text-sm text-slate-300 leading-relaxed font-light">
              To alleviate the stress of event planning by providing seamless, transparent, and breathtaking event
              management solutions. We treat every client’s celebration as our own landmark milestone.
            </p>
          </div>

          <div className="p-8 sm:p-10 rounded-3xl bg-slate-900/60 border border-slate-800 relative overflow-hidden space-y-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Eye className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-serif font-bold text-white">Our Vision</h3>
            <p className="text-sm text-slate-300 leading-relaxed font-light">
              To be recognized globally as the gold standard in bespoke event production, combining architectural design,
              cutting-edge audiovisual engineering, and heartfelt hospitality.
            </p>
          </div>
        </div>
      </div>

      {/* 5-Step Process */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            How We Work
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white mt-2">
            The 5-Step EventEase Journey
          </h2>
          <p className="text-slate-400 text-sm mt-2">
            A structured, transparent roadmap ensuring zero guesswork from concept to final toast.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {steps.map((step, idx) => (
            <div
              key={step.num}
              className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 relative flex flex-col justify-between"
            >
              <div>
                <span className="text-3xl font-serif font-extrabold text-amber-500/40 block mb-3">
                  {step.num}
                </span>
                <h4 className="text-base font-serif font-bold text-white mb-2">{step.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-light">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Leadership Team */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            Executive Leadership
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white mt-2">
            Meet the Producers
          </h2>
          <p className="text-slate-400 text-sm mt-2">
            The visionary minds leading our design, logistics, and hospitality departments.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {team.map((member) => (
            <div
              key={member.name}
              className="rounded-3xl bg-slate-900/60 border border-slate-800 overflow-hidden group shadow-xl"
            >
              <div className="h-72 overflow-hidden relative">
                <img
                  src={member.image}
                  alt={member.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-serif font-bold text-white">{member.name}</h3>
                <span className="text-xs font-semibold text-amber-400 block mb-3">{member.role}</span>
                <p className="text-xs text-slate-300 leading-relaxed font-light">{member.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="max-w-4xl mx-auto px-4 text-center">
        <button
          onClick={() => onOpenEnquiry('Weddings', 'Gold Elegance')}
          className="px-8 py-4 rounded-full bg-gold-gradient text-slate-950 font-extrabold text-sm shadow-xl shadow-amber-500/20 hover:opacity-95 transition-all"
        >
          Book an Initial Creative Discovery Session
        </button>
      </div>
    </div>
  );
};
