import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Calendar, MapPin } from 'lucide-react';

export const Lightbox = ({ item, items = [], onClose, onSelect }) => {
  if (!item) return null;

  const currentIndex = items.findIndex((i) => (i._id || i.id) === (item._id || item.id));

  const handlePrev = (e) => {
    e.stopPropagation();
    if (currentIndex > 0) {
      onSelect(items[currentIndex - 1]);
    } else {
      onSelect(items[items.length - 1]);
    }
  };

  const handleNext = (e) => {
    e.stopPropagation();
    if (currentIndex < items.length - 1) {
      onSelect(items[currentIndex + 1]);
    } else {
      onSelect(items[0]);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') handlePrev(e);
      if (e.key === 'ArrowRight') handleNext(e);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, items]);

  return (
    <div
      id="gallery-lightbox-overlay"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-200"
    >
      {/* Close Button */}
      <button
        id="lightbox-close-button"
        onClick={onClose}
        className="absolute top-6 right-6 z-50 p-2.5 rounded-full bg-slate-900/80 border border-slate-700 text-slate-300 hover:text-white hover:border-amber-500 transition-colors"
        aria-label="Close Lightbox"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Navigation - Prev */}
      {items.length > 1 && (
        <button
          id="lightbox-prev-button"
          onClick={handlePrev}
          className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-slate-900/80 border border-slate-700 text-slate-300 hover:text-amber-400 hover:border-amber-500 transition-colors"
          aria-label="Previous Image"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {/* Main Image Container */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-5xl w-full max-h-[85vh] flex flex-col items-center"
      >
        <div className="relative overflow-hidden rounded-2xl border border-slate-700/60 shadow-2xl bg-slate-900">
          <img
            src={item.imageUrl || item.image}
            alt={item.title}
            referrerPolicy="no-referrer"
            className="w-full max-h-[68vh] object-contain object-center"
          />
        </div>

        {/* Caption & Metadata */}
        <div className="w-full mt-4 bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-slate-200">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-1">
              {item.category}
            </span>
            <h3 className="text-lg font-bold text-white">{item.title}</h3>
            {item.description && <p className="text-sm text-slate-400">{item.description}</p>}
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400">
            {item.location && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                {item.location}
              </span>
            )}
            {item.eventDate && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                {item.eventDate}
              </span>
            )}
            <span className="text-slate-500">
              {currentIndex + 1} / {items.length}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation - Next */}
      {items.length > 1 && (
        <button
          id="lightbox-next-button"
          onClick={handleNext}
          className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-slate-900/80 border border-slate-700 text-slate-300 hover:text-amber-400 hover:border-amber-500 transition-colors"
          aria-label="Next Image"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}
    </div>
  );
};
