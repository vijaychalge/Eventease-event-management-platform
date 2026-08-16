import React, { useState, useEffect } from 'react';
import { Sparkles, Eye, MapPin, Calendar, Filter } from 'lucide-react';
import { api } from '../services/api.js';
import { Lightbox } from '../components/common/Lightbox.jsx';
import { Loader } from '../components/common/Loader.jsx';

export const Gallery = () => {
  const [galleryItems, setGalleryItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [activeLightboxItem, setActiveLightboxItem] = useState(null);

  const categories = [
    'All',
    'Weddings',
    'Corporate',
    'Birthdays',
    'Decorations',
    'Cultural',
    'Engagements',
    'Baby Showers',
  ];

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        setLoading(true);
        const res = await api.getGallery({ active: 'true' });
        if (res.success) {
          setGalleryItems(res.data);
        }
      } catch (err) {
        console.warn('Failed to load gallery:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  const filteredItems = galleryItems.filter((item) => {
    if (selectedCategory === 'All') return true;
    return item.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  return (
    <div id="gallery-page-root" className="min-h-screen pt-28 pb-24">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-12">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-3">
          <Sparkles className="w-3.5 h-3.5" /> Curated Portfolio
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white mb-4">
          Visual Event Gallery
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto font-light leading-relaxed">
          Browse through our signature celebrations, lavish stage architectures, floral artistry, and candid moments
          captured across previous events.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-3 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory.toLowerCase() === cat.toLowerCase()
                  ? 'bg-gold-gradient text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <Loader message="Loading visual portfolio..." />
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/40 border border-slate-800 rounded-2xl p-8">
            <h3 className="text-lg font-serif font-bold text-white mb-2">No Gallery Photos in this Category</h3>
            <p className="text-slate-400 text-xs">Try selecting a different filter category above.</p>
            <button
              onClick={() => setSelectedCategory('All')}
              className="mt-4 px-4 py-2 rounded-xl bg-slate-800 text-amber-400 text-xs font-bold"
            >
              Show All Photos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item._id || item.id}
                onClick={() => setActiveLightboxItem(item)}
                className="group relative h-80 rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 hover:border-amber-500/40 transition-all duration-500 cursor-pointer shadow-xl"
              >
                <img
                  src={item.imageUrl || item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent opacity-75 group-hover:opacity-95 transition-opacity"></div>

                {/* View Icon on Hover */}
                <div className="absolute top-4 right-4 p-2.5 rounded-full bg-slate-900/80 text-amber-400 border border-slate-700/80 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-md">
                  <Eye className="w-4 h-4" />
                </div>

                {/* Content Overlay */}
                <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col">
                  <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest mb-1.5">
                    {item.category}
                  </span>
                  <h3 className="text-lg font-serif font-bold text-white group-hover:text-amber-300 transition-colors">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-slate-300 mt-1 line-clamp-1 font-light">{item.description}</p>
                  )}

                  <div className="flex items-center gap-4 text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800/80">
                    {item.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-amber-400" /> {item.location}
                      </span>
                    )}
                    {item.eventDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-amber-400" /> {item.eventDate}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activeLightboxItem && (
        <Lightbox
          item={activeLightboxItem}
          items={filteredItems}
          onClose={() => setActiveLightboxItem(null)}
          onSelect={(newItem) => setActiveLightboxItem(newItem)}
        />
      )}
    </div>
  );
};
