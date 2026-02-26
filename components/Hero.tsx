
import React, { useRef, useEffect } from 'react';
import { VIBES, GENRES } from '../constants';
import { Vibe, Gender } from '../types';

interface HeroProps {
  selectedVibe: Vibe | null;
  onSelectVibe: (vibe: Vibe | null) => void;
  selectedGenre: string | null;
  onSelectGenre: (genre: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  searchHistory?: string[];
  onSelectFromHistory?: (query: string) => void;
  advancedFilters?: {
    gender: Gender | 'Any';
    accent: string | 'Any';
  };
  onAdvancedFilterChange?: (filters: { gender: Gender | 'Any'; accent: string | 'Any' }) => void;
  showAdvancedFilters?: boolean;
  onToggleAdvancedFilters?: () => void;
  inputRef?: React.RefObject<HTMLInputElement>;
  quickSuggestions?: string[];
  onQuickSuggestion?: (query: string) => void;
  activeFilters?: Array<{ key: string; label: string }>;
  onRemoveFilter?: (key: string) => void;
  onClearAllFilters?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ 
  selectedVibe, 
  onSelectVibe, 
  selectedGenre, 
  onSelectGenre,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  searchHistory = [],
  onSelectFromHistory,
  advancedFilters,
  onAdvancedFilterChange,
  showAdvancedFilters = false,
  onToggleAdvancedFilters,
  inputRef,
  quickSuggestions = [],
  onQuickSuggestion,
  activeFilters = [],
  onRemoveFilter,
  onClearAllFilters
}) => {
  const [showHistory, setShowHistory] = React.useState(false);
  const historyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (historyRef.current && !historyRef.current.contains(event.target as Node)) {
        setShowHistory(false);
      }
    };

    if (showHistory) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showHistory]);

  const accents = ['Any', 'US', 'UK', 'Irish', 'Scottish'];

  return (
    <section className="pt-32 pb-12 px-4 bg-black text-center border-b border-white/5 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#E60000] blur-[180px] opacity-10 rounded-full pointer-events-none"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="inline-block px-3 py-1 mb-6 border border-[#E60000]/30 text-[#E60000] text-[10px] font-bold uppercase tracking-[0.2em] rounded-sm">
          Atmospheric Audio Experience
        </div>
        
        <h1 className="text-5xl md:text-8xl font-black text-white leading-none tracking-tighter uppercase oswald mb-12">
          Find your next<br />
          <span className="text-[#E60000] italic">Obsession</span>
        </h1>

        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {VIBES.map((vibe) => (
            <button
              key={vibe}
              onClick={() => onSelectVibe(selectedVibe === vibe ? null : vibe)}
              className={`px-6 py-2 rounded-sm text-[11px] font-bold uppercase tracking-widest transition-all duration-300 border ${
                selectedVibe === vibe 
                ? 'bg-[#E60000] border-[#E60000] text-white shadow-[0_0_15px_rgba(230,0,0,0.3)]' 
                : 'bg-transparent border-white/10 text-white/50 hover:border-white/30 hover:text-white'
              }`}
              aria-label={`Select ${vibe} vibe`}
            >
              {vibe}
            </button>
          ))}
        </div>

        <div className="flex flex-col md:flex-row items-center gap-2 max-w-3xl mx-auto bg-[#111] p-2 rounded-sm border border-white/10">
          <div className="relative flex-grow w-full">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input 
              ref={inputRef}
              type="text" 
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setShowHistory(true);
              }}
              onFocus={() => setShowHistory(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  onSearchSubmit();
                  setShowHistory(false);
                } else if (e.key === 'Escape') {
                  setShowHistory(false);
                }
              }}
              placeholder="Type your search (e.g. Horror, Fantasy)..."
              className="w-full bg-transparent border-none text-white px-10 py-3 text-sm focus:ring-0 placeholder:text-white/20"
              aria-label="Search audiobooks"
            />
            {showHistory && searchHistory.length > 0 && onSelectFromHistory && (
              <div 
                ref={historyRef}
                className="absolute top-full left-0 right-0 mt-2 bg-[#111] border border-white/10 rounded-sm max-h-60 overflow-y-auto z-50"
              >
                {searchHistory.map((query, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      onSelectFromHistory(query);
                      setShowHistory(false);
                    }}
                    className="w-full text-left px-4 py-3 text-sm text-white/70 hover:bg-white/5 hover:text-white transition-colors"
                  >
                    {query}
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <select 
            value={selectedGenre || 'All Genres'}
            onChange={(e) => onSelectGenre(e.target.value)}
            className="w-full md:w-auto bg-[#222] text-white border-none rounded-sm px-4 py-3 text-xs font-bold uppercase tracking-wider focus:ring-1 focus:ring-[#E60000]"
            aria-label="Select genre"
          >
            {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
          </select>

          <button 
            onClick={onSearchSubmit}
            className="w-full md:w-auto bg-[#E60000] text-white px-10 py-3 rounded-sm font-black text-xs uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-all duration-300 shadow-lg"
            aria-label="Search"
          >
            Search
          </button>
        </div>

        <div className="mt-4 flex items-center justify-center gap-4">
          {onToggleAdvancedFilters && (
            <button
              onClick={onToggleAdvancedFilters}
              className="text-[10px] font-bold uppercase tracking-widest text-white/40 hover:text-[#E60000] transition-colors"
              aria-label="Toggle advanced filters"
            >
              {showAdvancedFilters ? 'Hide' : 'Show'} Advanced Filters
            </button>
          )}
          <p className="text-[10px] text-white/20 uppercase tracking-[0.4em] font-bold">
            {selectedVibe ? `Configured for ${selectedVibe} Performance` : 'Select a vibe to focus the search'}
          </p>
        </div>

        {quickSuggestions.length > 0 && onQuickSuggestion && (
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {quickSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => onQuickSuggestion(suggestion)}
                className="px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] font-bold border border-white/10 text-white/60 hover:text-white hover:border-[#E60000]/40 transition-colors"
                aria-label={`Use quick suggestion ${suggestion}`}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {activeFilters.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {activeFilters.map((filter) => (
              <button
                key={filter.key}
                onClick={() => onRemoveFilter?.(filter.key)}
                className="px-3 py-1 rounded-sm border border-[#E60000]/40 bg-[#E60000]/10 text-[10px] uppercase tracking-[0.2em] font-bold text-white"
                aria-label={`Remove ${filter.label}`}
              >
                {filter.label} ×
              </button>
            ))}
            {onClearAllFilters && (
              <button
                onClick={onClearAllFilters}
                className="px-3 py-1 text-[10px] uppercase tracking-[0.2em] font-bold text-white/50 hover:text-white transition-colors"
                aria-label="Clear all filters"
              >
                Clear all
              </button>
            )}
          </div>
        )}

        {showAdvancedFilters && advancedFilters && onAdvancedFilterChange && (
          <div className="mt-6 max-w-2xl mx-auto bg-[#111] border border-white/10 p-4 rounded-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-white/60 mb-2">
                  Narrator Gender
                </label>
                <select
                  value={advancedFilters.gender}
                  onChange={(e) => onAdvancedFilterChange({
                    ...advancedFilters,
                    gender: e.target.value as Gender | 'Any'
                  })}
                  className="w-full bg-[#222] text-white border border-white/10 rounded-sm px-4 py-2 text-xs font-bold uppercase tracking-wider focus:ring-1 focus:ring-[#E60000]"
                >
                  <option value="Any">Any</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-binary">Non-binary</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-white/60 mb-2">
                  Accent
                </label>
                <select
                  value={advancedFilters.accent}
                  onChange={(e) => onAdvancedFilterChange({
                    ...advancedFilters,
                    accent: e.target.value
                  })}
                  className="w-full bg-[#222] text-white border border-white/10 rounded-sm px-4 py-2 text-xs font-bold uppercase tracking-wider focus:ring-1 focus:ring-[#E60000]"
                >
                  {accents.map(accent => (
                    <option key={accent} value={accent}>{accent}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
