
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BookCard } from './components/BookCard';
import { EmptyState } from './components/EmptyState';
import { BookDetailsModal } from './components/BookDetailsModal';
import { Toast } from './components/Toast';
import { searchAudiobooks } from './services/itunesService';
import { Audiobook, AppState, Vibe } from './types';
import { NARRATORS, VIBE_KEYWORDS, POPULAR_BOOK_SEARCH_TERMS, POPULAR_AUTHORS } from './constants';
import { useDebounce } from './hooks/useDebounce';
import CreditMaximizerPage from './app/blog/credit-maximizer/page';

const ITEMS_PER_PAGE = 10;

type SortOption = 'relevance' | 'title' | 'artist';

interface ToastState {
  message: string;
  type: 'error' | 'success' | 'info';
}

const App: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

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
  const [filteredResults, setFilteredResults] = useState<Audiobook[]>([]);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [favorites, setFavorites] = useState<Audiobook[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Audiobook[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [selectedBook, setSelectedBook] = useState<Audiobook | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const debouncedSearchQuery = useDebounce(state.searchQuery, 500);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem('noir_favorites');
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));

    const savedHistory = localStorage.getItem('noir_search_history');
    if (savedHistory) setSearchHistory(JSON.parse(savedHistory));

    const savedRecent = localStorage.getItem('noir_recently_viewed');
    if (savedRecent) setRecentlyViewed(JSON.parse(savedRecent));

    // Load state from URL params
    const params = new URLSearchParams(location.search);
    const vibe = params.get('vibe') as Vibe | null;
    const genre = params.get('genre');
    const query = params.get('q');
    if (vibe || genre || query) {
      setState(prev => ({
        ...prev,
        selectedVibe: vibe,
        selectedGenre: genre || 'All Genres',
        searchQuery: query || ''
      }));
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('noir_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('noir_search_history', JSON.stringify(searchHistory.slice(0, 10)));
  }, [searchHistory]);

  useEffect(() => {
    localStorage.setItem('noir_recently_viewed', JSON.stringify(recentlyViewed.slice(0, 20)));
  }, [recentlyViewed]);

  // Update URL when state changes
  useEffect(() => {
    if (location.pathname === '/') {
      const params = new URLSearchParams();
      if (state.selectedVibe) params.set('vibe', state.selectedVibe);
      if (state.selectedGenre && state.selectedGenre !== 'All Genres') params.set('genre', state.selectedGenre);
      if (state.searchQuery) params.set('q', state.searchQuery);
      const search = params.toString() ? `?${params.toString()}` : '';
      navigate({ pathname: '/', search }, { replace: true });
    }
  }, [state.selectedVibe, state.selectedGenre, state.searchQuery, navigate, location.pathname]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape to close modal or reset
      if (e.key === 'Escape') {
        if (selectedBook) {
          setSelectedBook(null);
        } else if (hasSearched) {
          handleReset();
        }
      }
      // Ctrl/Cmd + K to focus search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedBook, hasSearched]);

  const showToast = (message: string, type: 'error' | 'success' | 'info' = 'info') => {
    setToast({ message, type });
  };

  const toggleFavorite = (book: Audiobook) => {
    setFavorites(prev => {
      const isFav = prev.find(b => b.collectionId === book.collectionId);
      if (isFav) {
        showToast('Removed from favorites', 'success');
        return prev.filter(b => b.collectionId !== book.collectionId);
      }
      showToast('Added to favorites', 'success');
      return [...prev, book];
    });
  };

  const addToRecentlyViewed = (book: Audiobook) => {
    setRecentlyViewed(prev => {
      const filtered = prev.filter(b => b.collectionId !== book.collectionId);
      return [book, ...filtered].slice(0, 20);
    });
  };

  const addToSearchHistory = (query: string) => {
    if (query.trim()) {
      setSearchHistory(prev => {
        const filtered = prev.filter(q => q.toLowerCase() !== query.toLowerCase());
        return [query, ...filtered].slice(0, 10);
      });
    }
  };

  const performSearch = useCallback(async () => {
    if (!state.searchQuery && !state.selectedVibe && state.selectedGenre === 'All Genres') {
      showToast('Please select a vibe, genre, or enter a search term', 'info');
      return;
    }

    setIsLoading(true);
    setHasSearched(true);
    setVisibleCount(ITEMS_PER_PAGE);
    let finalResults: Audiobook[] = [];

    try {
      let searchTerms: string[] = [];

      if (state.searchQuery) {
        searchTerms = [state.searchQuery];
        addToSearchHistory(state.searchQuery);

        if (state.selectedVibe) {
          const matchingNarrators = NARRATORS.filter(n => n.vibe.includes(state.selectedVibe!));
          searchTerms.push(...matchingNarrators.slice(0, 3).map(n => n.name));

          const vibeKeywords = VIBE_KEYWORDS[state.selectedVibe] || [];
          const matchingBooks = POPULAR_BOOK_SEARCH_TERMS.filter(book =>
            vibeKeywords.some(kw => book.toLowerCase().includes(kw))
          );
          searchTerms.push(...matchingBooks.slice(0, 2));
        }

        if (state.selectedGenre !== 'All Genres') {
          searchTerms.push(...POPULAR_BOOK_SEARCH_TERMS.slice(0, 2));
        }
      } else if (state.selectedVibe) {
        const matchingNarrators = NARRATORS.filter(n => n.vibe.includes(state.selectedVibe!));
        searchTerms = matchingNarrators.map(n => n.name);

        const vibeKeywords = VIBE_KEYWORDS[state.selectedVibe] || [];
        const matchingBooks = POPULAR_BOOK_SEARCH_TERMS.filter(book =>
          vibeKeywords.some(kw => book.toLowerCase().includes(kw))
        );
        searchTerms.push(...matchingBooks.slice(0, 3));
        searchTerms.push(state.selectedVibe);

        if (searchTerms.length === 0) searchTerms = [state.selectedVibe];
      } else if (state.selectedGenre !== 'All Genres') {
        searchTerms = [state.selectedGenre];
        searchTerms.push(...POPULAR_BOOK_SEARCH_TERMS.slice(0, 3));
        searchTerms.push(...POPULAR_AUTHORS.slice(0, 2));
      } else {
        searchTerms = [
          ...POPULAR_BOOK_SEARCH_TERMS.slice(0, 3),
          ...POPULAR_AUTHORS.slice(0, 2),
          'audiobook'
        ];
      }

      const uniqueSearchTerms = [...new Set(searchTerms)].slice(0, 8);
      const promises = uniqueSearchTerms.map(term => searchAudiobooks(term, state.selectedGenre));
      const resSets = await Promise.all(promises);
      finalResults = resSets.flat();

      // Apply vibe filtering
      if (state.selectedVibe) {
        const vibeNarrators = NARRATORS.filter(n => n.vibe.includes(state.selectedVibe!)).map(n => n.name.toLowerCase());
        const specificKeywords = VIBE_KEYWORDS[state.selectedVibe] || [];
        const matchKeywords = [state.selectedVibe.toLowerCase(), ...specificKeywords];

        finalResults = finalResults.filter(book => {
          const content = (book.collectionName + ' ' + (book.description || '') + ' ' + book.artistName).toLowerCase();
          const matchesNarrator = vibeNarrators.some(name => content.includes(name));
          const matchingKeywords = matchKeywords.filter(kw => content.includes(kw));
          return matchesNarrator || matchingKeywords.length >= 1;
        });
      }

      // Apply genre filtering
      if (state.selectedGenre && state.selectedGenre !== 'All Genres') {
        finalResults = finalResults.filter(book => {
          const genreMatch = book.primaryGenreName?.toLowerCase().includes(state.selectedGenre!.toLowerCase());
          const titleMatch = book.collectionName.toLowerCase().includes(state.selectedGenre.toLowerCase());
          const descMatch = book.description?.toLowerCase().includes(state.selectedGenre.toLowerCase());
          return genreMatch || titleMatch || descMatch;
        });
      }

      // Apply search query filtering
      if (state.searchQuery) {
        const queryLower = state.searchQuery.toLowerCase();
        finalResults = finalResults.filter(book => {
          const content = (book.collectionName + ' ' + (book.description || '') + ' ' + book.artistName).toLowerCase();
          return content.includes(queryLower);
        });
      }

      // Apply advanced filters
      if (state.advancedFilters.gender !== 'Any') {
        const genderNarrators = NARRATORS.filter(n => n.gender === state.advancedFilters.gender).map(n => n.name.toLowerCase());
        finalResults = finalResults.filter(book => {
          const content = (book.description || '' + ' ' + book.artistName).toLowerCase();
          return genderNarrators.some(name => content.includes(name));
        });
      }

      if (state.advancedFilters.accent !== 'Any') {
        const accentNarrators = NARRATORS.filter(n => n.accent.toLowerCase() === state.advancedFilters.accent.toLowerCase()).map(n => n.name.toLowerCase());
        finalResults = finalResults.filter(book => {
          const content = (book.description || '' + ' ' + book.artistName).toLowerCase();
          return accentNarrators.some(name => content.includes(name));
        });
      }

      // Unique results
      const uniqueMap = new Map();
      finalResults.forEach(item => uniqueMap.set(item.collectionId, item));
      const uniqueResults = Array.from(uniqueMap.values()) as Audiobook[];

      if (uniqueResults.length === 0) {
        showToast('No results found. Try different filters.', 'info');
      } else {
        showToast(`Found ${uniqueResults.length} results`, 'success');
      }

      setResults(uniqueResults);
    } catch (error) {
      console.error("Search failed", error);
      showToast('Search failed. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [state.searchQuery, state.selectedVibe, state.selectedGenre, state.advancedFilters]);

  // Apply sorting
  useEffect(() => {
    let sorted = [...results];

    switch (sortBy) {
      case 'title':
        sorted.sort((a, b) => a.collectionName.localeCompare(b.collectionName));
        break;
      case 'artist':
        sorted.sort((a, b) => a.artistName.localeCompare(b.artistName));
        break;
      case 'relevance':
      default:
        // Keep original order
        break;
    }

    setFilteredResults(sorted);
  }, [results, sortBy]);

  const handleReset = () => {
    setState(prev => ({
      ...prev,
      selectedVibe: null,
      searchQuery: '',
      selectedGenre: 'All Genres',
      advancedFilters: { gender: 'Any', accent: 'Any' }
    }));
    setResults([]);
    setFilteredResults([]);
    setHasSearched(false);
    setVisibleCount(ITEMS_PER_PAGE);
    setSortBy('relevance');
  };

  const handleBookClick = (book: Audiobook) => {
    setSelectedBook(book);
    addToRecentlyViewed(book);
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: 'Noir Engine - Audiobook Discovery',
        text: 'Check out these audiobooks!',
        url: url
      }).catch(() => {
        navigator.clipboard.writeText(url);
        showToast('Link copied to clipboard', 'success');
      });
    } else {
      navigator.clipboard.writeText(url);
      showToast('Link copied to clipboard', 'success');
    }
  };

  const currentView = location.pathname === '/' ? state.view : location.pathname.substring(1).split('/')[0] || 'discover';

  const displayedBooks = currentView === 'favorites'
    ? favorites
    : currentView === 'recent'
      ? recentlyViewed.slice(0, visibleCount)
      : filteredResults.slice(0, visibleCount);

  const hasMore = currentView === 'discover' && filteredResults.length > visibleCount;

  const handleViewChange = (v: any) => {
    if (v === 'discover' || v === 'favorites' || v === 'recent' || v === 'blog') {
      setState(prev => ({ ...prev, view: v }));
      if (location.pathname !== '/') {
        navigate('/');
      }
    }
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#E60000] selection:text-white flex flex-col">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {selectedBook && (
        <BookDetailsModal
          book={selectedBook}
          isOpen={!!selectedBook}
          onClose={() => setSelectedBook(null)}
          isFavorite={favorites.some(f => f.collectionId === selectedBook.collectionId)}
          onToggleFavorite={toggleFavorite}
          narrator={NARRATORS.find(n =>
            selectedBook.description?.toLowerCase().includes(n.name.toLowerCase()) ||
            selectedBook.artistName.toLowerCase().includes(n.name.toLowerCase())
          )?.name}
        />
      )}

      <Navbar
        onViewChange={handleViewChange}
        currentView={currentView}
        favoritesCount={favorites.length}
        recentlyViewedCount={recentlyViewed.length}
      />

      <main className="flex-grow">
        <Routes>
          <Route path="/" element={
            <>
              {state.view === 'discover' && (
                <Hero
                  selectedVibe={state.selectedVibe}
                  onSelectVibe={(v) => setState(prev => ({ ...prev, selectedVibe: v }))}
                  selectedGenre={state.selectedGenre}
                  onSelectGenre={(g) => setState(prev => ({ ...prev, selectedGenre: g }))}
                  searchQuery={state.searchQuery}
                  onSearchChange={(q) => setState(prev => ({ ...prev, searchQuery: q }))}
                  onSearchSubmit={performSearch}
                  searchHistory={searchHistory}
                  onSelectFromHistory={(query) => {
                    setState(prev => ({ ...prev, searchQuery: query }));
                    setTimeout(() => performSearch(), 100);
                  }}
                  advancedFilters={state.advancedFilters}
                  onAdvancedFilterChange={(filters) => setState(prev => ({ ...prev, advancedFilters: filters }))}
                  showAdvancedFilters={showAdvancedFilters}
                  onToggleAdvancedFilters={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  inputRef={searchInputRef}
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

                  <article className="group relative bg-[#050505] border border-white/5 p-8 md:p-12 hover:border-[#E60000]/30 transition-all duration-300">
                    <span className="text-[#E60000] text-[10px] font-bold uppercase tracking-widest border border-[#E60000]/20 px-2 py-1 mb-6 inline-block">
                      Essay
                    </span>
                    <h3 className="text-3xl md:text-4xl font-bold text-white mb-6 group-hover:text-[#E60000] transition-colors leading-tight">
                      Why Narration is an Artform: The Invisible Performance
                    </h3>

                    <div className="text-white/60 text-sm leading-relaxed space-y-6 mb-8">
                      <p className="text-white/40 text-xs uppercase tracking-[0.3em] font-bold mb-4">
                        DEC 15, 2024
                      </p>

                      <p>
                        In the quiet space between words, something extraordinary happens. A narrator doesn't simply read—they breathe life into text, transforming static symbols into living, breathing worlds. This is not recitation. This is art.
                      </p>

                      <p>
                        <strong className="text-white">The Voice as Instrument</strong><br />
                        Consider the narrator's voice as an instrument, as complex and nuanced as any violin or piano. Each narrator brings a unique timbre, rhythm, and emotional range. A gritty baritone can make a detective novel feel like a midnight confession. A soothing whisper can transform horror into something far more unsettling than screams ever could. The voice doesn't just convey information—it creates atmosphere, builds tension, and shapes our emotional journey through the narrative.
                      </p>

                      <p>
                        <strong className="text-white">Character as Performance</strong><br />
                        Great narrators are actors without costumes. They embody multiple characters, each with distinct voices, accents, and emotional states. They navigate dialogue with the precision of a stage performer, ensuring each character feels authentic and distinct. When Ray Porter voices the desperate astronaut in "Project Hail Mary," or Julia Whelan captures the complex emotions of "The Seven Husbands of Evelyn Hugo," they're not reading—they're performing. They're making choices about pacing, emphasis, and emotional tone that fundamentally shape how we experience the story.
                      </p>

                      <p>
                        <strong className="text-white">The Architecture of Silence</strong><br />
                        Perhaps the most overlooked aspect of narration artistry is the use of silence. The pause before a revelation. The breath between sentences. The subtle shift in tone that signals a change in perspective. These are deliberate choices, as carefully crafted as any brushstroke. A narrator understands that what isn't said—the spaces between words—can be as powerful as the words themselves.
                      </p>

                      <p>
                        <strong className="text-white">Emotional Translation</strong><br />
                        Narration is translation in its purest form. The narrator takes the author's written emotion and translates it into audible experience. They interpret subtext, navigate irony, and convey the emotional weight of each moment. When a narrator captures the quiet desperation of a character or the mounting tension of a thriller, they're doing interpretive work that requires deep understanding of both the text and human emotion.
                      </p>

                      <p>
                        <strong className="text-white">The Collaborative Art</strong><br />
                        Narration exists in the space between author and listener. The narrator becomes a bridge, interpreting the author's vision while respecting the listener's imagination. They provide enough detail to guide us, but leave room for our minds to fill in the gaps. This delicate balance—between guidance and freedom—is what makes great narration feel like a conversation rather than a lecture.
                      </p>

                      <p>
                        <strong className="text-white">Technical Mastery Meets Emotional Intelligence</strong><br />
                        Behind every great narration is hours of technical work: breath control, vocal warm-ups, character voice development, pacing analysis. But technical skill alone isn't enough. The best narrators possess emotional intelligence that allows them to understand not just what the words say, but what they mean. They sense the emotional arc of a story and guide us through it with precision and care.
                      </p>

                      <p>
                        <strong className="text-white">The Enduring Impact</strong><br />
                        Long after we've finished a book, we remember how it made us feel. Often, that feeling is inseparable from the voice that brought it to life. A narrator's performance can elevate good writing to greatness, or make complex prose accessible. They don't just tell us a story—they make us experience it. They create memories tied to sound, emotion tied to voice.
                      </p>

                      <p className="text-white/80 italic border-l-4 border-[#E60000]/30 pl-6 mt-8">
                        Narration is an artform because it requires the same things all great art requires: technical mastery, emotional intelligence, creative interpretation, and the ability to move an audience. The narrator is both artist and instrument, performer and guide. In the dark theater of our minds, they are the spotlight, the orchestra, and the entire cast—all working in harmony to create something that exists nowhere else: the perfect marriage of text and voice, story and sound.
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/5 pt-6">
                      <span className="text-white/20 text-[10px] font-mono uppercase">
                        DEC 15, 2024
                      </span>
                      <span className="text-white text-[10px] font-bold uppercase tracking-widest">
                        Transmission Complete
                      </span>
                    </div>
                  </article>

                  <div className="mt-12 text-center">
                    <button
                      onClick={() => navigate('/blog')}
                      className="text-[#E60000] text-sm font-bold uppercase tracking-widest hover:text-white transition-colors"
                    >
                      Read Tactical Briefing: The Credit Maximizer →
                    </button>
                  </div>
                </section>
              ) : (
                <section className={`max-w-7xl mx-auto px-4 py-20 ${state.view === 'favorites' || state.view === 'recent' ? 'pt-32' : ''}`}>
                  <div className="flex items-center justify-between mb-12 border-l-4 border-[#E60000] pl-6">
                    <div>
                      <h2 className="text-3xl font-black uppercase oswald tracking-tighter">
                        {state.view === 'favorites' ? 'Your Saved Vault' :
                          state.view === 'recent' ? 'Recently Viewed' :
                            hasSearched ? 'Discovery Results' : 'Begin Discovery'}
                      </h2>
                      <p className="text-white/40 text-xs uppercase tracking-[0.3em] mt-1 font-bold">
                        {state.view === 'favorites'
                          ? 'Curated Collection'
                          : state.view === 'recent'
                            ? 'Your Recent Explorations'
                            : state.selectedVibe
                              ? `Vibe Filter: ${state.selectedVibe}`
                              : !hasSearched
                                ? 'Select filters and hit search'
                                : `${filteredResults.length} results found`}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      {state.view === 'discover' && hasSearched && filteredResults.length > 0 && (
                        <>
                          <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as SortOption)}
                            className="bg-[#111] text-white border border-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider focus:ring-1 focus:ring-[#E60000]"
                            aria-label="Sort results"
                          >
                            <option value="relevance">Relevance</option>
                            <option value="title">Title</option>
                            <option value="artist">Artist</option>
                          </select>
                          <button
                            onClick={handleShare}
                            className="px-4 py-2 bg-white/5 border border-white/10 text-white text-xs font-bold uppercase tracking-wider hover:bg-white/10 transition-colors"
                            aria-label="Share search"
                          >
                            Share
                          </button>
                        </>
                      )}
                      {state.view === 'discover' && hasSearched && (
                        <button
                          onClick={handleReset}
                          className="text-[10px] font-bold uppercase tracking-widest text-white/40 hover:text-[#E60000] transition-colors"
                          aria-label="Reset filters"
                        >
                          Reset
                        </button>
                      )}
                    </div>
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
                            <div
                              key={book.collectionId}
                              onClick={() => handleBookClick(book)}
                              className="cursor-pointer"
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  handleBookClick(book);
                                }
                              }}
                              aria-label={`View details for ${book.collectionName}`}
                            >
                              <BookCard
                                book={book}
                                isFavorite={favorites.some(f => f.collectionId === book.collectionId)}
                                onToggleFavorite={(e) => {
                                  e.stopPropagation();
                                  toggleFavorite(book);
                                }}
                                narrator={matchedNarrator?.name}
                              />
                            </div>
                          );
                        })}
                      </div>

                      {hasMore && (
                        <div className="mt-20 flex justify-center">
                          <button
                            onClick={() => setVisibleCount(prev => prev + 10)}
                            className="group relative px-12 py-4 bg-white text-black font-black uppercase tracking-[0.3em] text-xs oswald hover:bg-[#E60000] hover:text-white transition-all duration-300"
                            aria-label="Load more results"
                          >
                            Load More Results
                            <span className="ml-4 opacity-30 group-hover:opacity-100">→</span>
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <EmptyState
                      isInitial={!hasSearched && state.view !== 'favorites' && state.view !== 'recent'}
                      onReset={handleReset}
                      searchHistory={state.view === 'discover' ? searchHistory : []}
                      onSelectFromHistory={(query) => {
                        setState(prev => ({ ...prev, searchQuery: query }));
                        setTimeout(() => performSearch(), 100);
                      }}
                    />
                  )}
                </section>
              )}
            </>
          } />
          <Route path="/blog" element={<CreditMaximizerPage />} />
        </Routes>
      </main>

      <footer className="bg-[#050505] border-t border-white/10 pt-20 pb-10 px-4 mt-auto">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-20">
            <div className="col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <span className="text-2xl font-black uppercase tracking-tighter">Noir</span>
                <span className="bg-[#E60000] text-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest">Discovery</span>
              </div>
              <p className="text-white/40 text-xs leading-relaxed max-w-xs">
                High-contrast discovery for specialized audio content and elite vocal performances.
              </p>
            </div>

            <div>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[#E60000] mb-6">Engine</h4>
              <ul className="space-y-4 text-xs font-bold uppercase tracking-wider text-white/60">
                <li className="hover:text-white cursor-pointer transition-colors" onClick={() => handleViewChange('discover')}>Catalog</li>
                <li className="hover:text-white cursor-pointer transition-colors" onClick={() => handleViewChange('blog')}>Transmissions</li>
                <li className="hover:text-white cursor-pointer transition-colors">Performance</li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[#E60000] mb-6">Tactical</h4>
              <ul className="space-y-4 text-xs font-bold uppercase tracking-wider text-white/60">
                <li className="hover:text-white cursor-pointer transition-colors" onClick={() => navigate('/blog')}>Credit Maximizer</li>
                <li className="hover:text-white cursor-pointer transition-colors">Documentation</li>
                <li className="hover:text-white cursor-pointer transition-colors">Privacy</li>
              </ul>
            </div>
          </div>

          <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">
              © 2026 NOIR DISCOVERY ENGINE.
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
