import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Clock,
  Award,
  Users2,
  Calendar,
  Check,
  Star,
  Quote,
  Eye,
  HeartHandshake,
  Compass,
} from 'lucide-react';
import { api } from '../services/api.js';
import { CardSkeleton } from '../components/common/Loader.jsx';
import { Lightbox } from '../components/common/Lightbox.jsx';

export const Home = ({ onOpenEnquiry }) => {
  const [services, setServices] = useState([]);
  const [packages, setPackages] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeLightboxItem, setActiveLightboxItem] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [servRes, pkgRes, galRes, testRes, setRes] = await Promise.all([
          api.getServices({ active: 'true' }),
          api.getPackages({ active: 'true' }),
          api.getGallery({ active: 'true' }),
          api.getTestimonials({ active: 'true' }),
          api.getSettings(),
        ]);

        if (servRes.success) setServices(servRes.data.slice(0, 4));
        if (pkgRes.success) setPackages(pkgRes.data);
        if (galRes.success) setGallery(galRes.data.slice(0, 6));
        if (testRes.success) setTestimonials(testRes.data);
        if (setRes.success) setSettings(setRes.data);
      } catch (err) {
        console.warn('Failed loading home data:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const eventCategories = [
    { title: 'Weddings', icon: '💍', desc: 'Bespoke ceremonies & luxury galas', image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80' },
    { title: 'Corporate', icon: '🏛️', desc: 'Conferences, summits & award nights', image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=600&q=80' },
    { title: 'Birthdays', icon: '🎂', desc: 'Milestone jubilee celebrations', image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=600&q=80' },
    { title: 'Cultural', icon: '🎭', desc: 'Festivals, music concerts & arts', image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=600&q=80' },
    { title: 'Engagements', icon: '🥂', desc: 'Intimate proposals & anniversaries', image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=600&q=80' },
    { title: 'Baby Showers', icon: '👶', desc: 'Pastel themes & gender reveals', image: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=600&q=80' },
  ];

  const stats = settings?.stats || {
    eventsOrganized: 850,
    happyClients: 1200,
    yearsExperience: 12,
    teamMembers: 45,
  };

  return (
    <div id="home-page-root" className="w-full">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[92vh] flex items-center justify-center pt-28 pb-20 overflow-hidden">
        {/* Background Image with Deep Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=2000&q=80"
            alt="Event Background"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center scale-105 filter brightness-[0.25]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b1120]/80 via-[#0b1120]/60 to-[#0b1120]"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.08)_0,transparent_70%)]"></div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-widest mb-6 shadow-gold-glow animate-in fade-in">
            <Sparkles className="w-4 h-4" /> Award-Winning Event Management
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-bold text-white tracking-tight leading-[1.15] mb-6">
            Your Event. Our Expertise.{' '}
            <span className="text-gold-gradient block mt-1">Perfectlys Planned.</span>
          </h1>

          {/* Tagline / Subtitle */}
          <p className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto mb-10 leading-relaxed font-light">
            {settings?.heroSubtitle ||
              'From intimate weddings to grand corporate galas, EventEase orchestrates bespoke celebrations with artistic precision, luxury decor, and flawless execution.'}
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            <button
              id="hero-plan-event-btn"
              onClick={() => onOpenEnquiry('Weddings', 'Gold Elegance')}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-gold-gradient text-slate-950 font-extrabold text-base shadow-xl shadow-amber-500/25 hover:opacity-95 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2.5"
            >
              Plan Your Event <ArrowRight className="w-5 h-5" />
            </button>
            <Link
              to="/services"
              id="hero-explore-services-btn"
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-slate-900/80 border border-slate-700 text-slate-200 hover:text-white hover:border-amber-500/60 font-semibold text-base backdrop-blur-md hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
            >
              Explore Services
            </Link>
          </div>

          {/* Highlight Stats Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-12 mt-16 pt-10 border-t border-slate-800/80 w-full max-w-4xl">
            <div>
              <div className="text-3xl sm:text-4xl font-serif font-bold text-white text-gold-gradient">
                {stats.eventsOrganized}+
              </div>
              <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mt-1">
                Events Organized
              </div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-serif font-bold text-white text-gold-gradient">
                {stats.happyClients}+
              </div>
              <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mt-1">
                Happy Clients
              </div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-serif font-bold text-white text-gold-gradient">
                {stats.yearsExperience}+
              </div>
              <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mt-1">
                Years Experience
              </div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-serif font-bold text-white text-gold-gradient">
                {stats.teamMembers}+
              </div>
              <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mt-1">
                Expert Planners
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EVENT CATEGORIES */}
      <section className="py-20 bg-[#080d1a] border-y border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Versatile Expertise
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white mt-2">
              Every Celebration, Perfected
            </h2>
            <p className="text-slate-400 text-sm mt-2">
              Explore specialized planning solutions designed specifically for your event category.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {eventCategories.map((cat) => (
              <Link
                key={cat.title}
                to={`/services?category=${cat.title}`}
                className="group relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 hover:border-amber-500/50 transition-all duration-300 flex flex-col h-48"
              >
                <img
                  src={cat.image}
                  alt={cat.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-40"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent"></div>
                <div className="relative z-10 mt-auto p-4 flex flex-col items-start">
                  <span className="text-2xl mb-1">{cat.icon}</span>
                  <h3 className="text-base font-serif font-bold text-white group-hover:text-amber-400 transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{cat.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. WHY CHOOSE US */}
      <section className="py-24 bg-[#0b1120] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                The EventEase Difference
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white leading-tight">
                Crafting Signature Moments with Flawless Precision
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                We believe exceptional events are not merely organized—they are thoughtfully architected. From
                immersive stage setups to meticulous timeline control, our veteran producers guarantee peace of mind.
              </p>

              <div className="pt-2 flex items-center gap-4">
                <button
                  onClick={() => onOpenEnquiry('Weddings', 'Gold Elegance')}
                  className="px-6 py-3 rounded-full bg-gold-gradient text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 hover:opacity-95 transition-all"
                >
                  Consult an Architect
                </button>
                <Link to="/about" className="text-sm font-semibold text-slate-300 hover:text-amber-400 flex items-center gap-1.5 transition-colors">
                  Learn About Our Process <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/30 transition-all space-y-3">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Compass className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-serif font-bold text-white">100% Bespoke Concepts</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  No cookie-cutter templates. Every floral arrangement, lighting palette, and seating blueprint is custom-rendered.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/30 transition-all space-y-3">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-serif font-bold text-white">Minute-by-Minute Logistics</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Dedicated master stage managers supervise vendor load-ins, rehearsal timelines, and emergency backup protocols.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/30 transition-all space-y-3">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-serif font-bold text-white">Dedicated VIP Concierge</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  A single direct point of contact for the host and bridal party from first consultation through post-event wrap.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/30 transition-all space-y-3">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-serif font-bold text-white">Vetted Premium Vendors</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Preferred partnerships with world-class caterers, Michelin-tier chefs, certified AV engineers, and pyrotechnicians.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED SERVICES */}
      <section className="py-24 bg-[#080d1a] border-t border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                Core Offerings
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white mt-2">
                Featured Event Services
              </h2>
            </div>
            <Link
              to="/services"
              className="text-sm font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
            >
              View All 8+ Services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <CardSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {services.map((srv) => (
                <div
                  key={srv._id || srv.id}
                  className="group rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/40 transition-all duration-300 flex flex-col overflow-hidden shadow-xl"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={srv.image}
                      alt={srv.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-950/80 text-amber-400 border border-amber-500/30 backdrop-blur-md">
                      {srv.category}
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-serif font-bold text-white group-hover:text-amber-400 transition-colors">
                        {srv.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                        {srv.description}
                      </p>

                      <ul className="mt-4 space-y-1.5">
                        {(srv.features || []).slice(0, 3).map((feat, idx) => (
                          <li key={idx} className="text-xs text-slate-300 flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span className="truncate">{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-5 mt-5 border-t border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase">Starting from</span>
                        <span className="text-base font-bold text-white">
                          ${srv.startingPrice ? srv.startingPrice.toLocaleString() : '1,999'}
                        </span>
                      </div>
                      <button
                        onClick={() => onOpenEnquiry(srv.category, 'Custom')}
                        className="px-3.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500 text-amber-400 hover:text-slate-950 border border-amber-500/30 text-xs font-bold transition-all"
                      >
                        Enquire Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. FEATURED PACKAGES */}
      <section className="py-24 bg-[#0b1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Curated Pricing
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white mt-2">
              Transparent Event Packages
            </h2>
            <p className="text-slate-400 text-sm mt-2">
              Select an all-inclusive production tier or speak with us for custom tailored scope.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {packages.map((pkg) => (
              <div
                key={pkg._id || pkg.id}
                className={`relative rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 ${
                  pkg.popular
                    ? 'bg-slate-900/90 border-2 border-amber-500 shadow-2xl shadow-amber-500/10 scale-105 z-10'
                    : 'bg-slate-900/60 border border-slate-800 hover:border-slate-700'
                }`}
              >
                {pkg.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gold-gradient text-slate-950 font-extrabold text-xs tracking-wider uppercase shadow-md">
                    Most Popular Choice
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                      {pkg.tier} Tier
                    </span>
                    <span className="text-xs text-slate-400">{pkg.duration}</span>
                  </div>

                  <h3 className="text-2xl font-serif font-bold text-white">{pkg.name}</h3>
                  <p className="text-xs text-slate-400 mt-2 mb-6 min-h-[32px]">{pkg.tagline || pkg.description}</p>

                  <div className="flex items-baseline gap-1 pb-6 mb-6 border-b border-slate-800">
                    <span className="text-4xl sm:text-5xl font-serif font-bold text-white">
                      {pkg.currency || '$'}{Number(pkg.price).toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-400">/ package</span>
                  </div>

                  <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
                    What's Included:
                  </div>
                  <ul className="space-y-2.5 mb-8">
                    {(pkg.features || []).map((feat, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                        <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span className="leading-tight">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => onOpenEnquiry(pkg.eventType, pkg.name)}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all shadow-md ${
                    pkg.popular
                      ? 'bg-gold-gradient text-slate-950 hover:opacity-95 shadow-amber-500/20'
                      : 'bg-slate-800 text-white hover:bg-slate-700 border border-slate-700'
                  }`}
                >
                  Choose {pkg.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. GALLERY PREVIEW */}
      <section className="py-24 bg-[#080d1a] border-t border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                Visual Portfolio
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white mt-2">
                Moments We've Orchestrated
              </h2>
            </div>
            <Link
              to="/gallery"
              className="text-sm font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
            >
              Explore Full Gallery <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {gallery.map((item) => (
              <div
                key={item._id || item.id}
                onClick={() => setActiveLightboxItem(item)}
                className="group relative h-72 rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 cursor-pointer shadow-lg"
              >
                <img
                  src={item.imageUrl || item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent opacity-80 group-hover:opacity-95 transition-opacity"></div>

                <div className="absolute top-4 right-4 p-2 rounded-full bg-slate-900/70 text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-md">
                  <Eye className="w-4 h-4" />
                </div>

                <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col">
                  <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-widest mb-1">
                    {item.category}
                  </span>
                  <h3 className="text-lg font-serif font-bold text-white group-hover:text-amber-300 transition-colors">
                    {item.title}
                  </h3>
                  {item.location && <p className="text-xs text-slate-400 mt-1">{item.location}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS */}
      <section className="py-24 bg-[#0b1120] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Client Praise
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white mt-2">
              Words From Our Hosts
            </h2>
            <p className="text-slate-400 text-sm mt-2">
              Real stories from newlyweds, corporate executives, and celebration hosts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((test) => (
              <div
                key={test._id || test.id}
                className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 relative flex flex-col justify-between"
              >
                <div>
                  {/* Stars */}
                  <div className="flex items-center gap-1 text-amber-400 mb-6">
                    {Array.from({ length: test.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>

                  <p className="text-sm text-slate-300 italic leading-relaxed mb-6 font-light">
                    "{test.message}"
                  </p>
                </div>

                <div className="flex items-center gap-3.5 pt-4 border-t border-slate-800/80">
                  {test.image ? (
                    <img
                      src={test.image}
                      alt={test.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border border-amber-500/30"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center">
                      {test.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h4 className="text-sm font-bold text-white">{test.name}</h4>
                    <p className="text-xs text-slate-400">{test.companyOrEvent || test.designation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. BOTTOM CTA BANNER */}
      <section className="py-20 bg-gradient-to-r from-amber-900/30 via-slate-900 to-amber-950/40 border-t border-amber-500/20 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white mb-4">
            Ready to Create an Unforgettable Event?
          </h2>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-8 font-light">
            Contact our dedicated event production team today. Let’s collaborate to make your dream celebration a reality.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onOpenEnquiry('Weddings', 'Gold Elegance')}
              className="px-8 py-4 rounded-full bg-gold-gradient text-slate-950 font-extrabold text-base shadow-xl shadow-amber-500/25 hover:opacity-95 hover:scale-105 transition-all"
            >
              Start Planning Now
            </button>
            <Link
              to="/contact"
              className="px-8 py-4 rounded-full bg-slate-900 border border-slate-700 text-white hover:border-amber-500/50 text-base font-semibold transition-all"
            >
              Contact Our Studio
            </Link>
          </div>
        </div>
      </section>

      {/* Lightbox for Gallery Preview */}
      {activeLightboxItem && (
        <Lightbox
          item={activeLightboxItem}
          items={gallery}
          onClose={() => setActiveLightboxItem(null)}
          onSelect={(newItem) => setActiveLightboxItem(newItem)}
        />
      )}
    </div>
  );
};
