import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles, Search, Check, ArrowRight, Tag, DollarSign, Info, X } from 'lucide-react';
import { api } from '../services/api.js';
import { CardSkeleton } from '../components/common/Loader.jsx';

export const Services = ({ onOpenEnquiry }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [services, setServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeDetailService, setActiveDetailService] = useState(null);

  const categories = [
    'All',
    'Weddings',
    'Corporate',
    'Birthdays',
    'Cultural',
    'Engagements',
    'Seminars',
    'Baby Showers',
    'Private Parties',
  ];

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const res = await api.getServices({ active: 'true' });
        if (res.success) {
          setServices(res.data);
        }
      } catch (err) {
        console.warn('Failed to load services:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat) {
      setSelectedCategory(cat);
    }
  }, [searchParams]);

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: cat });
    }
  };

  const filteredServices = services.filter((srv) => {
    const matchesCat =
      selectedCategory === 'All' || srv.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch =
      srv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      srv.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (srv.features || []).some((f) => f.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  return (
    <div id="services-page-root" className="min-h-screen pt-28 pb-24">
      {/* Header Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 text-center">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-3">
          <Sparkles className="w-3.5 h-3.5" /> Full-Spectrum Production
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white mb-4">
          Our Event Services
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto font-light leading-relaxed">
          From breathtaking destination weddings to high-impact international conferences, explore our
          comprehensive event management capabilities.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 p-4 rounded-2xl backdrop-blur-md">
          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategorySelect(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory.toLowerCase() === cat.toLowerCase()
                    ? 'bg-gold-gradient text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                    : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search services or features..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <CardSkeleton count={6} />
        ) : filteredServices.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-8">
            <Info className="w-10 h-10 text-amber-400 mx-auto mb-3 opacity-80" />
            <h3 className="text-lg font-serif font-bold text-white mb-1">No Services Found</h3>
            <p className="text-slate-400 text-xs max-w-sm mx-auto">
              We couldn't find any services matching your filter. Try adjusting your search query or selecting "All".
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-slate-800 text-amber-400 text-xs font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredServices.map((srv) => (
              <div
                key={srv._id || srv.id}
                className="group rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 transition-all duration-300 flex flex-col overflow-hidden shadow-xl"
              >
                {/* Service Card Image */}
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={srv.image}
                    alt={srv.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80"></div>
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold bg-slate-950/80 text-amber-400 border border-amber-500/30 backdrop-blur-md">
                    {srv.category}
                  </div>
                </div>

                {/* Service Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-serif font-bold text-white group-hover:text-amber-400 transition-colors">
                      {srv.title}
                    </h3>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed font-light">
                      {srv.description}
                    </p>

                    {/* Features checklist */}
                    <div className="mt-5 space-y-2">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                        Included Highlights:
                      </span>
                      {(srv.features || []).map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                          <Check className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span className="leading-tight">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pricing & CTA */}
                  <div className="pt-6 mt-6 border-t border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                        Investment
                      </span>
                      <span className="text-lg font-serif font-bold text-white">
                        From ${srv.startingPrice ? Number(srv.startingPrice).toLocaleString() : '1,999'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setActiveDetailService(srv)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors"
                        title="View Details"
                      >
                        <Info className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onOpenEnquiry(srv.category, 'Custom')}
                        className="px-4 py-2 rounded-xl bg-gold-gradient text-slate-950 text-xs font-bold shadow-md shadow-amber-500/20 hover:opacity-95 transition-all"
                      >
                        Enquire Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Service Detail Modal */}
      {activeDetailService && (
        <div
          onClick={() => setActiveDetailService(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl text-slate-100"
          >
            <button
              onClick={() => setActiveDetailService(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <img
              src={activeDetailService.image}
              alt={activeDetailService.title}
              referrerPolicy="no-referrer"
              className="w-full h-48 object-cover rounded-2xl mb-4 border border-slate-800"
            />

            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-2">
              {activeDetailService.category}
            </span>
            <h2 className="text-2xl font-serif font-bold text-white mb-2">{activeDetailService.title}</h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-6 font-light">{activeDetailService.description}</p>

            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Service Scope & Deliverables:</h4>
            <div className="space-y-2 mb-6">
              {(activeDetailService.features || []).map((feat, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-200">
                  <Check className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <div>
                <span className="text-[10px] uppercase text-slate-400 block">Starting Estimate</span>
                <span className="text-xl font-bold text-white">
                  ${Number(activeDetailService.startingPrice || 0).toLocaleString()}
                </span>
              </div>
              <button
                onClick={() => {
                  const srv = activeDetailService;
                  setActiveDetailService(null);
                  onOpenEnquiry(srv.category, 'Custom');
                }}
                className="px-6 py-2.5 rounded-xl bg-gold-gradient text-slate-950 text-xs font-bold shadow-lg shadow-amber-500/25 hover:opacity-95"
              >
                Book Consultation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
