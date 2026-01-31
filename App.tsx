
import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BookCard } from './components/BookCard';
import { EmptyState } from './components/EmptyState';
import { Logo } from './components/Icons';
import { searchAudiobooks } from './services/itunesService';
import { Audiobook, AppState, Vibe } from './types';
import { NARRATORS, VIBE_KEYWORDS } from './constants';

const ITEMS_PER_PAGE = 10;

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    view: 'discover',
    selectedVibe: null,
    selectedGenre: 'All Genres',
    searchQuery: '',
    advancedFilters: {
      gender: 'Any',
      accent: 'Any'
    }
  });

  const [results, setResults] = useState<Audiobook[]>([]);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [favorites, setFavorites] = useState<Audiobook[]>([]);

  // Load favorites from local storage
  useEffect(() => {
    const saved = localStorage.getItem('noir_favorites');
    if (saved) setFavorites(JSON.parse(saved));
  }, []);

  // Save favorites to local storage
  useEffect(() => {
    localStorage.setItem('noir_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (book: Audiobook) => {
    setFavorites(prev => {
      const isFav = prev.find(b => b.collectionId === book.collectionId);
      if (isFav) {
        return prev.filter(b => b.collectionId !== book.collectionId);
      }
      return [...prev, book];
    });
  };

  const performSearch = useCallback(async () => {
    setIsLoading(true);
    setHasSearched(true);
    setVisibleCount(ITEMS_PER_PAGE); // Reset pagination on new search
    let finalResults: Audiobook[] = [];

    try {
      // 1. Determine the base search terms
      let searchTerms: string[] = [];
      
      if (state.searchQuery) {
        // If user typed something, that's our primary term
        searchTerms = [state.searchQuery];
      } else if (state.selectedVibe) {
        // If no text but vibe is selected, search for vibe-specific narrators
        const matchingNarrators = NARRATORS.filter(n => n.vibe.includes(state.selectedVibe!));
        searchTerms = matchingNarrators.map(n => n.name);
        if (searchTerms.length === 0) searchTerms = [state.selectedVibe];
      } else if (state.selectedGenre !== 'All Genres') {
        // If only genre is selected
        searchTerms = [state.selectedGenre!];
      } else {
        // Fallback
        searchTerms = ['audiobook'];
      }

      // 2. Fetch data (limit to first few terms for API weight)
      // We shuffle or slice terms to not overwhelm API if many narrators match
      const promises = searchTerms.slice(0, 5).map(term => searchAudiobooks(term, state.selectedGenre));
      const resSets = await Promise.all(promises);
      finalResults = resSets.flat();

      // 3. Post-Filter for Vibes if combined with a search query
      // If user searched for "Horror" AND "Cinematic", we need to ensure results match vibe
      if (state.selectedVibe) {
        // Get narrators known for this vibe
        const vibeNarrators = NARRATORS.filter(n => n.vibe.includes(state.selectedVibe!)).map(n => n.name.toLowerCase());
        
        // Get specific semantic keywords for this vibe
        const specificKeywords = VIBE_KEYWORDS[state.selectedVibe] || [];
        const matchKeywords = [state.selectedVibe.toLowerCase(), ...specificKeywords];
        
        finalResults = finalResults.filter(book => {
          const content = (book.collectionName + ' ' + (book.description || '') + ' ' + book.artistName).toLowerCase();
          
          const matchesNarrator = vibeNarrators.some(name => content.includes(name));
          const matchesKeyword = matchKeywords.some(kw => content.includes(kw));
          
          return matchesNarrator || matchesKeyword;
        });
      }

      // 4. Unique results only
      const uniqueMap = new Map();
      finalResults.forEach(item => uniqueMap.set(item.collectionId, item));
      setResults(Array.from(uniqueMap.values()));
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      setIsLoading(false);
    }
  }, [state.searchQuery, state.selectedVibe, state.selectedGenre]);

  const handleReset = () => {
    setState(prev => ({ 
      ...prev, 
      selectedVibe: null, 
      searchQuery: '', 
      selectedGenre: 'All Genres' 
    }));
    setResults([]);
    setHasSearched(false);
    setVisibleCount(ITEMS_PER_PAGE);
  };

  const displayedBooks = state.view === 'favorites' ? favorites : results.slice(0, visibleCount);
  const hasMore = state.view !== 'favorites' && results.length > visibleCount;

  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#E60000] selection:text-white flex flex-col">
      <Navbar 
        onViewChange={(v) => setState(prev => ({ ...prev, view: v }))} 
        currentView={state.view} 
        favoritesCount={favorites.length}
      />

      <main className="flex-grow">
        {state.view === 'discover' && (
          <Hero 
            selectedVibe={state.selectedVibe}
            onSelectVibe={(v) => setState(prev => ({ ...prev, selectedVibe: v }))}
            selectedGenre={state.selectedGenre}
            onSelectGenre={(g) => setState(prev => ({ ...prev, selectedGenre: g }))}
            searchQuery={state.searchQuery}
            onSearchChange={(q) => setState(prev => ({ ...prev, searchQuery: q }))}
            onSearchSubmit={performSearch}
          />
        )}

        {state.view === 'blog' ? (
           <section className="max-w-4xl mx-auto px-4 py-32 animate-in fade-in duration-700">
             <div className="mb-16 border-l-4 border-[#E60000] pl-6">
                <h2 className="text-4xl md:text-5xl font-black uppercase oswald tracking-tighter">
                  Transmission Log
                </h2>
                <p className="text-white/40 text-xs uppercase tracking-[0.3em] mt-2 font-bold">
                  Insights, Updates, and Auditory Studies
                </p>
             </div>

             <div className="grid gap-12">
                {[
                  {
                    date: 'OCT 12, 2024',
                    title: 'The Art of the Whisper: Why "Soothing" is the New Horror',
                    excerpt: 'Analyzing how modern narrators are moving away from dynamic screaming to unsettling, binaural whispers that invade your subconscious.',
                    tag: 'Analysis'
                  },
                  {
                    date: 'SEP 28, 2024',
                    title: 'Cinematic Soundscapes in the Post-Digital Age',
                    excerpt: 'Audiobooks are no longer just read; they are performed. We dive into the production studios redefining the line between book and film.',
                    tag: 'Industry'
                  },
                  {
                    date: 'AUG 15, 2024',
                    title: 'Vocal Grittiness: A Technical Breakdown',
                    excerpt: 'What makes a voice "gritty"? Is it damage, or technique? A vocal coach explains the anatomy of the noir narrator.',
                    tag: 'Technique'
                  }
                ].map((post, idx) => (
                  <article key={idx} className="group relative bg-[#050505] border border-white/5 p-8 hover:border-[#E60000]/30 transition-all duration-300">
                     <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-100 transition-opacity">
                        <svg className="w-6 h-6 text-[#E60000]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                     </div>
                     <span className="text-[#E60000] text-[10px] font-bold uppercase tracking-widest border border-[#E60000]/20 px-2 py-1 mb-4 inline-block">
                        {post.tag}
                     </span>
                     <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-[#E60000] transition-colors">
                        {post.title}
                     </h3>
                     <p className="text-white/40 text-sm leading-relaxed mb-6 max-w-2xl">
                        {post.excerpt}
                     </p>
                     <div className="flex items-center justify-between border-t border-white/5 pt-6">
                        <span className="text-white/20 text-[10px] font-mono uppercase">
                           {post.date}
                        </span>
                        <span className="text-white text-[10px] font-bold uppercase tracking-widest cursor-pointer group-hover:underline">
                           Read Transmission
                        </span>
                     </div>
                  </article>
                ))}
             </div>
           </section>
        ) : (
          <section className={`max-w-7xl mx-auto px-4 py-20 ${state.view === 'favorites' ? 'pt-32' : ''}`}>
            <div className="flex items-center justify-between mb-12 border-l-4 border-[#E60000] pl-6">
              <div>
                <h2 className="text-3xl font-black uppercase oswald tracking-tighter">
                  {state.view === 'favorites' ? 'Your Saved Vault' : hasSearched ? 'Discovery Results' : 'Begin Discovery'}
                </h2>
                <p className="text-white/40 text-xs uppercase tracking-[0.3em] mt-1 font-bold">
                  {state.view === 'favorites' 
                    ? 'Curated Collection' 
                    : state.selectedVibe 
                      ? `Vibe Filter: ${state.selectedVibe}` 
                      : !hasSearched 
                        ? 'Select filters and hit search' 
                        : 'The Collective'}
                </p>
              </div>
              
              {state.view === 'discover' && hasSearched && (
                <button 
                  onClick={handleReset}
                  className="text-[10px] font-bold uppercase tracking-widest text-white/40 hover:text-[#E60000] transition-colors"
                >
                  Reset Engine
                </button>
              )}
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="flex flex-col bg-[#050505] border border-white/5 overflow-hidden animate-pulse">
                    <div className="aspect-square bg-[#0a0a0a]"></div>
                    <div className="p-5 space-y-4">
                      <div className="h-5 bg-[#111] rounded w-3/4"></div>
                      <div className="h-2 bg-[#111] rounded w-1/2"></div>
                      <div className="space-y-2 pt-4">
                        <div className="h-10 bg-[#111] rounded w-full"></div>
                        <div className="h-2 bg-[#111] rounded w-1/3 mx-auto"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : displayedBooks.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-x-8 gap-y-12">
                  {displayedBooks.map((book) => {
                    const matchedNarrator = NARRATORS.find(n => 
                      book.description?.toLowerCase().includes(n.name.toLowerCase()) || 
                      book.artistName.toLowerCase().includes(n.name.toLowerCase())
                    );

                    return (
                      <BookCard 
                        key={book.collectionId} 
                        book={book} 
                        isFavorite={favorites.some(f => f.collectionId === book.collectionId)}
                        onToggleFavorite={toggleFavorite}
                        narrator={matchedNarrator?.name}
                      />
                    );
                  })}
                </div>
                
                {hasMore && (
                  <div className="mt-20 flex justify-center">
                    <button 
                      onClick={() => setVisibleCount(prev => prev + 10)}
                      className="group relative px-12 py-4 bg-white text-black font-black uppercase tracking-[0.3em] text-xs oswald hover:bg-[#E60000] hover:text-white transition-all duration-300"
                    >
                      Load More Results
                      <span className="ml-4 opacity-30 group-hover:opacity-100">→</span>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <EmptyState 
                isInitial={!hasSearched && state.view !== 'favorites'} 
                onReset={handleReset}
              />
            )}
          </section>
        )}
      </main>

      <footer className="bg-[#050505] border-t border-white/10 pt-20 pb-10 px-4 mt-auto">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-20">
            <div className="col-span-1">
              <Logo className="mb-6" />
              <p className="text-white/40 text-xs leading-relaxed max-w-xs">
                High-contrast discovery for specialized audio content and elite vocal performances.
              </p>
            </div>
            
            <div>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[#E60000] mb-6">Engine</h4>
              <ul className="space-y-4 text-xs font-bold uppercase tracking-wider text-white/60">
                <li className="hover:text-white cursor-pointer transition-colors" onClick={() => setState(prev => ({ ...prev, view: 'discover' }))}>Catalog</li>
                <li className="hover:text-white cursor-pointer transition-colors" onClick={() => setState(prev => ({ ...prev, view: 'blog' }))}>Transmissions</li>
                <li className="hover:text-white cursor-pointer transition-colors">Performance</li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[#E60000] mb-6">Support</h4>
              <ul className="space-y-4 text-xs font-bold uppercase tracking-wider text-white/60">
                <li className="hover:text-white cursor-pointer transition-colors">Documentation</li>
                <li className="hover:text-white cursor-pointer transition-colors">Terms</li>
                <li className="hover:text-white cursor-pointer transition-colors">Privacy</li>
              </ul>
            </div>
          </div>
          
          <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">
              © 2024 NOIR DISCOVERY ENGINE.
            </p>
            <div className="flex gap-8 text-[10px] text-white/30 uppercase tracking-widest font-bold">
              <span className="hover:text-white cursor-pointer transition-colors">Twitter</span>
              <span className="hover:text-white cursor-pointer transition-colors">Spotify</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
