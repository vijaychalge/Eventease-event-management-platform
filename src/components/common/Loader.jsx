import React from 'react';
import { Sparkles } from 'lucide-react';

export const Loader = ({ message = 'Loading EventEase...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 min-h-[300px]">
      <div className="relative flex items-center justify-center w-16 h-16 mb-4">
        <div className="absolute inset-0 rounded-full border-2 border-amber-500/20 animate-ping"></div>
        <div className="w-12 h-12 rounded-full border-2 border-amber-500/30 border-t-amber-400 animate-spin"></div>
        <Sparkles className="w-5 h-5 text-amber-400 absolute" />
      </div>
      <p className="text-slate-400 text-sm font-medium tracking-wide animate-pulse">{message}</p>
    </div>
  );
};

export const CardSkeleton = ({ count = 3 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 animate-pulse flex flex-col gap-4"
        >
          <div className="h-48 w-full bg-slate-800/60 rounded-xl"></div>
          <div className="h-6 w-3/4 bg-slate-800 rounded"></div>
          <div className="h-4 w-full bg-slate-800/40 rounded"></div>
          <div className="h-4 w-5/6 bg-slate-800/40 rounded"></div>
          <div className="h-10 w-full bg-slate-800 rounded-lg mt-auto"></div>
        </div>
      ))}
    </div>
  );
};
