
import React from 'react';

interface EmptyStateProps {
  isInitial?: boolean;
  onReset?: () => void;
  searchHistory?: string[];
  onSelectFromHistory?: (query: string) => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ 
  isInitial, 
  onReset,
  searchHistory = [],
  onSelectFromHistory
}) => {
  if (isInitial) {
    return (
      <div className="py-32 text-center">
        <div className="inline-block mb-10 relative">
          <div className="absolute inset-0 bg-[#E60000] blur-3xl opacity-10 animate-pulse"></div>
          <div className="relative z-10 p-6 border border-white/5 bg-[#0a0a0a]">
            <svg className="w-12 h-12 text-[#E60000]/40 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </div>
        </div>
        <h3 className="text-3xl font-black uppercase oswald tracking-tighter text-white/80 mb-4 max-w-md mx-auto">
          The engine is cold.<br /><span className="text-[#E60000]">Choose a vibe</span> to ignite.
        </h3>
        <p className="text-white/30 text-xs font-bold uppercase tracking-[0.4em] max-w-sm mx-auto mb-8">
          Explore curated narrations by mood, tone, and performance style.
        </p>
        {searchHistory.length > 0 && onSelectFromHistory && (
          <div className="mt-8">
            <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-4">Recent Searches</p>
            <div className="flex flex-wrap justify-center gap-2">
              {searchHistory.slice(0, 5).map((query, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectFromHistory(query)}
                  className="px-4 py-2 bg-white/5 border border-white/10 text-white/60 hover:bg-white/10 hover:text-white hover:border-[#E60000]/30 transition-all text-xs font-bold uppercase tracking-wider"
                >
                  {query}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="py-20 text-center">
      <div className="inline-block mb-6 relative">
        <div className="absolute inset-0 bg-[#E60000] blur-2xl opacity-20 animate-pulse"></div>
        <svg className="w-16 h-16 text-[#E60000] relative z-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h3 className="text-2xl font-black uppercase oswald tracking-widest text-white mb-2">No matches found</h3>
      <p className="text-white/40 text-sm max-w-xs mx-auto mb-8">
        No matches found for this specific criteria. Try a broader vibe or genre.
      </p>
      {searchHistory.length > 0 && onSelectFromHistory && (
        <div className="mb-6">
          <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-3">Try a previous search:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {searchHistory.slice(0, 3).map((query, idx) => (
              <button
                key={idx}
                onClick={() => onSelectFromHistory(query)}
                className="px-4 py-2 bg-white/5 border border-white/10 text-white/60 hover:bg-white/10 hover:text-white hover:border-[#E60000]/30 transition-all text-xs font-bold uppercase tracking-wider"
              >
                {query}
              </button>
            ))}
          </div>
        </div>
      )}
      {onReset && (
        <button 
          onClick={onReset}
          className="border border-white/20 text-white px-6 py-2 rounded-sm text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all"
          aria-label="Reset filters"
        >
          Reset Filters
        </button>
      )}
    </div>
  );
};
