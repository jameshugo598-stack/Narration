
import React from 'react';
import { VIBES, GENRES } from '../constants';
import { Vibe } from '../types';

interface HeroProps {
  selectedVibe: Vibe | null;
  onSelectVibe: (vibe: Vibe | null) => void;
  selectedGenre: string | null;
  onSelectGenre: (genre: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
}

export const Hero: React.FC<HeroProps> = ({ 
  selectedVibe, 
  onSelectVibe, 
  selectedGenre, 
  onSelectGenre,
  searchQuery,
  onSearchChange,
  onSearchSubmit
}) => {
  return (
    <section className="pt-32 pb-12 px-4 bg-black text-center border-b border-white/5 relative overflow-hidden">
      {/* Background Decorative Element */}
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
              type="text" 
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSearchSubmit()}
              placeholder="Type your search (e.g. Horror, Fantasy)..."
              className="w-full bg-transparent border-none text-white px-10 py-3 text-sm focus:ring-0 placeholder:text-white/20"
            />
          </div>
          
          <select 
            value={selectedGenre || 'All Genres'}
            onChange={(e) => onSelectGenre(e.target.value)}
            className="w-full md:w-auto bg-[#222] text-white border-none rounded-sm px-4 py-3 text-xs font-bold uppercase tracking-wider focus:ring-1 focus:ring-[#E60000]"
          >
            {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
          </select>

          <button 
            onClick={onSearchSubmit}
            className="w-full md:w-auto bg-[#E60000] text-white px-10 py-3 rounded-sm font-black text-xs uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-all duration-300 shadow-lg"
          >
            Search
          </button>
        </div>
        <p className="mt-6 text-[10px] text-white/20 uppercase tracking-[0.4em] font-bold">
          {selectedVibe ? `Configured for ${selectedVibe} Performance` : 'Select a vibe to focus the search'}
        </p>
      </div>
    </section>
  );
};
