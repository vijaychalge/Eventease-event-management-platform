import React, { useState, useEffect } from 'react';
import { Sparkles, Check, HelpCircle, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { api } from '../services/api.js';
import { CardSkeleton } from '../components/common/Loader.jsx';

export const Packages = ({ onOpenEnquiry }) => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setLoading(true);
        const res = await api.getPackages({ active: 'true' });
        if (res.success) {
          setPackages(res.data);
        }
      } catch (err) {
        console.warn('Failed to load packages:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchPackages();
  }, []);

  return (
    <div id="packages-page-root" className="min-h-screen pt-28 pb-24">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-16">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-3">
          <Sparkles className="w-3.5 h-3.5" /> All-Inclusive Tiers
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white mb-4">
          Event Packages & Investment
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto font-light leading-relaxed">
          Transparent, all-inclusive event planning and production tiers crafted for weddings, corporate summits, and
          jubilee galas. Custom additions available for every tier.
        </p>
      </div>

      {/* Package Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        {loading ? (
          <CardSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {packages.map((pkg) => {
              const isPopular = pkg.popular || pkg.tier === 'Premium';

              return (
                <div
                  key={pkg._id || pkg.id}
                  className={`relative rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 ${
                    isPopular
                      ? 'bg-slate-900/95 border-2 border-amber-500 shadow-2xl shadow-amber-500/15 lg:-translate-y-2'
                      : 'bg-slate-900/70 border border-slate-800 hover:border-slate-700 shadow-xl'
                  }`}
                >
                  {isPopular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gold-gradient text-slate-950 font-extrabold text-xs tracking-wider uppercase shadow-md flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 fill-slate-950" /> Most Popular Tier
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        {pkg.tier} Package
                      </span>
                      <span className="text-xs text-slate-400 font-medium">{pkg.duration}</span>
                    </div>

                    <h2 className="text-3xl font-serif font-bold text-white mb-2">{pkg.name}</h2>
                    <p className="text-xs text-slate-400 min-h-[36px] leading-relaxed mb-6 font-light">
                      {pkg.tagline || pkg.description}
                    </p>

                    {/* Price Block */}
                    <div className="pb-6 mb-6 border-b border-slate-800 flex items-baseline gap-1.5">
                      <span className="text-4xl sm:text-5xl font-serif font-bold text-white">
                        {pkg.currency || '$'}{Number(pkg.price).toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">/ complete event</span>
                    </div>

                    {/* Guest Capacity Badge */}
                    <div className="mb-6 px-3.5 py-2 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-300 flex items-center justify-between">
                      <span className="text-slate-400">Target Guest Size:</span>
                      <span className="font-semibold text-amber-400">{pkg.guestRange || 'Up to 150 guests'}</span>
                    </div>

                    {/* Features List */}
                    <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
                      Included Production & Services:
                    </div>
                    <ul className="space-y-3 mb-8">
                      {(pkg.features || []).map((feat, idx) => (
                        <li key={idx} className="text-xs text-slate-300 flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => onOpenEnquiry(pkg.eventType, pkg.name)}
                    className={`w-full py-4 rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 ${
                      isPopular
                        ? 'bg-gold-gradient text-slate-950 hover:opacity-95 shadow-amber-500/25 hover:scale-[1.02]'
                        : 'bg-slate-800 text-white hover:bg-slate-700 border border-slate-700'
                    }`}
                  >
                    Select {pkg.name} <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Custom Scope Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 border border-amber-500/30 p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl">
          <div className="space-y-3 max-w-2xl">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
              Have Unique Requirements?
            </span>
            <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white">
              Need a 100% Bespoke or Multi-Day Package?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-light">
              We frequently produce custom international destination weddings, multi-day tech festivals, and private
              celebrity galas. Contact our executive producers for tailored line-item budgeting.
            </p>
          </div>
          <button
            onClick={() => onOpenEnquiry('Weddings', 'Custom Consultation')}
            className="px-8 py-4 rounded-full bg-gold-gradient text-slate-950 font-extrabold text-sm shadow-xl shadow-amber-500/20 hover:opacity-95 whitespace-nowrap shrink-0"
          >
            Request Custom Proposal
          </button>
        </div>
      </div>
    </div>
  );
};
