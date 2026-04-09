import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BookCard } from './components/BookCard';
import { EmptyState } from './components/EmptyState';
import { BookDetailsModal } from './components/BookDetailsModal';
import { BlogPage } from './components/BlogPage';
import { CommunityPicks } from './components/CommunityPicks';
import { Toast } from './components/Toast';
import { searchAudiobooks } from './services/itunesService';
import { Audiobook, AppState, Vibe } from './types';
import { NARRATORS, VIBE_KEYWORDS, POPULAR_BOOK_SEARCH_TERMS, POPULAR_AUTHORS } from './constants';
import { useDebounce } from './hooks/useDebounce';
import { Analytics } from "@vercel/analytics/react";
import { SkeletonGrid } from './components/Skeleton';
import { SwipeDiscovery } from './components/SwipeDiscovery';
import { ShelfPage } from './components/ShelfPage';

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
    view: 'community',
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
  const [unseenRecentCount, setUnseenRecentCount] = useState(0);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [selectedBook, setSelectedBook] = useState<Audiobook | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [swipeMode, setSwipeMode] = useState(false);

  const debouncedSearchQuery = useDebounce(state.searchQuery, 500);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedFavorites = localStorage.getItem('noir_favorites');
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));

    const savedHistory = localStorage.getItem('noir_search_history');
    if (savedHistory) setSearchHistory(JSON.parse(savedHistory));

    const savedRecent = localStorage.getItem('noir_recently_viewed');
    if (savedRecent) setRecentlyViewed(JSON.parse(savedRecent));

    const params = new URLSearchParams(location.search);
    const vibe = params.get('vibe') as Vibe | null;
    const genre = params.get('genre');
    const query = params.get('q');
    const view = params.get('view') as any;
    if (vibe || genre || query || view) {
      setState(prev => ({
        ...prev,
        selectedVibe: vibe || prev.selectedVibe,
        selectedGenre: genre || prev.selectedGenre,
        searchQuery: query || prev.searchQuery,
        view: (view === 'discover' || view === 'favorites' || view === 'recent' || view === 'blog' || view === 'community') ? view : 'community'
      }));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('noir_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('noir_search_history', JSON.stringify(searchHistory.slice(0, 10)));
  }, [searchHistory]);

  useEffect(() => {
    localStorage.setItem('noir_recently_viewed', JSON.stringify(recentlyViewed.slice(0, 20)));
  }, [recentlyViewed]);

  useEffect(() => {
    if (location.pathname === '/') {
      const params = new URLSearchParams();
      if (state.selectedVibe) params.set('vibe', state.selectedVibe);
      if (state.selectedGenre && state.selectedGenre !== 'All Genres') params.set('genre', state.selectedGenre);
      if (state.searchQuery) params.set('q', state.searchQuery);
      if (state.view !== 'discover') params.set('view', state.view);
      const search = params.toString() ? `?${params.toString()}` : '';
      navigate({ pathname: '/', search }, { replace: true });
    }
  }, [state.selectedVibe, state.selectedGenre, state.searchQuery, state.view, navigate, location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedBook) {
          setSelectedBook(null);
        } else if (hasSearched) {
          handleReset();
        }
      }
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

    setUnseenRecentCount(prev => {
      if (state.view === 'recent') {
        return 0;
      }
      return Math.min(prev + 1, 99);
    });
  };

  useEffect(() => {
    if (state.view === 'recent') {
      setUnseenRecentCount(0);
    }
  }, [state.view]);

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

      if (state.selectedGenre && state.selectedGenre !== 'All Genres') {
        finalResults = finalResults.filter(book => {
          const genreMatch = book.primaryGenreName?.toLowerCase().includes(state.selectedGenre!.toLowerCase());
          const titleMatch = book.collectionName.toLowerCase().includes(state.selectedGenre.toLowerCase());
          const descMatch = book.description?.toLowerCase().includes(state.selectedGenre.toLowerCase());
          return genreMatch || titleMatch || descMatch;
        });
      }

      if (state.searchQuery) {
        const queryLower = state.searchQuery.toLowerCase();
        finalResults = finalResults.filter(book => {
          const content = (book.collectionName + ' ' + (book.description || '') + ' ' + book.artistName).toLowerCase();
          return content.includes(queryLower);
        });
      }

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
    if (v === 'discover' || v === 'favorites' || v === 'recent' || v === 'blog' || v === 'community') {
      setState(prev => ({ ...prev, view: v }));
      if (location.pathname !== '/') {
        navigate('/');
      }
    }
  };

  const quickSuggestions = ['Dark fantasy', 'Psychological thriller', 'Space opera', 'Self-growth'];

  // Fetch more results for infinite swipe
  const fetchMoreResults = useCallback(async () => {
    if (!state.searchQuery && !state.selectedVibe && state.selectedGenre === 'All Genres') {
      return;
    }

    let searchTerms: string[] = [];

    if (state.searchQuery) {
      searchTerms = [state.searchQuery + ' ' + Math.random().toString(36).substring(7)];
    } else if (state.selectedVibe) {
      const matchingNarrators = NARRATORS.filter(n => n.vibe.includes(state.selectedVibe!));
      searchTerms = matchingNarrators.slice(0, 3).map(n => n.name);
    } else if (state.selectedGenre !== 'All Genres') {
      searchTerms = [state.selectedGenre];
    }

    const existingIds = new Set(results.map(r => r.collectionId));
    const promises = searchTerms.slice(0, 2).map(term => searchAudiobooks(term, state.selectedGenre));
    const resSets = await Promise.all(promises);
    const newResults = resSets.flat().filter(book => !existingIds.has(book.collectionId));

    if (newResults.length > 0) {
      setResults(prev => [...prev, ...newResults.slice(0, 10)]);
    }
  }, [state.searchQuery, state.selectedVibe, state.selectedGenre, results]);

  const activeFilters = [
    state.selectedVibe ? { key: 'vibe', label: `Vibe: ${state.selectedVibe}` } : null,
    state.selectedGenre !== 'All Genres' ? { key: 'genre', label: `Genre: ${state.selectedGenre}` } : null,
    state.advancedFilters.gender !== 'Any' ? { key: 'gender', label: `Narrator: ${state.advancedFilters.gender}` } : null,
    state.advancedFilters.accent !== 'Any' ? { key: 'accent', label: `Accent: ${state.advancedFilters.accent}` } : null,
  ].filter(Boolean) as Array<{ key: string; label: string }>;

  const clearFilter = (key: string) => {
    if (key === 'vibe') {
      setState(prev => ({ ...prev, selectedVibe: null }));
    }
    if (key === 'genre') {
      setState(prev => ({ ...prev, selectedGenre: 'All Genres' }));
    }
    if (key === 'gender') {
      setState(prev => ({ ...prev, advancedFilters: { ...prev.advancedFilters, gender: 'Any' } }));
    }
    if (key === 'accent') {
      setState(prev => ({ ...prev, advancedFilters: { ...prev.advancedFilters, accent: 'Any' } }));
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

      {/* Swipe Discovery Mode */}
      {swipeMode && filteredResults.length > 0 && (
        <SwipeDiscovery
          onClose={() => setSwipeMode(false)}
          onFetchMore={fetchMoreResults}
          fetchThreshold={7}
          onFetchError={() => showToast('Failed to load more books', 'error')}
        >
          {filteredResults.map((book) => {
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
                onPrimaryAction={() => {
                  setSelectedBook(book);
                  addToRecentlyViewed(book);
                }}
              />
            );
          })}
        </SwipeDiscovery>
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
        recentNotificationCount={unseenRecentCount}
      />

      <main className="flex-grow">
        <Routes>
          <Route path="/" element={
            <>
              {state.view === 'blog' && <BlogPage />}

              {state.view === 'community' && (
                <CommunityPicks
                  onNavigateToBlog={() => handleViewChange('blog')}
                  onPreviewInDiscover={(query) => {
                    setState(prev => ({
                      ...prev,
                      view: 'discover',
                      searchQuery: query,
                      selectedVibe: null,
                      selectedGenre: 'All Genres',
                      advancedFilters: { gender: 'Any', accent: 'Any' }
                    }));
                    setTimeout(() => performSearch(), 100);
                  }}
                />
              )}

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
                  quickSuggestions={quickSuggestions}
                  onQuickSuggestion={(query) => {
                    setState(prev => ({ ...prev, searchQuery: query }));
                    setTimeout(() => performSearch(), 100);
                  }}
                  activeFilters={activeFilters}
                  onRemoveFilter={clearFilter}
                  onClearAllFilters={handleReset}
                />
              )}

              {state.view !== 'blog' && state.view !== 'community' && (
                <section className={`max-w-7xl mx-auto px-4 py-20 ${state.view === 'favorites' || state.view === 'recent' ? 'pt-32' : ''}`}>
                  <div className="flex items-center justify-between mb-12 border-l-4 border-[#E60000] pl-6">
                    <div>
                      <h2 className="text-3xl font-black uppercase oswald tracking-tighter">
                        {state.view === 'favorites' ? 'Your Saved Collection' :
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
                    {state.view === 'discover' && filteredResults.length > 0 && (
                      <button
                        onClick={() => setSwipeMode(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-[#E60000] text-white font-black text-[10px] uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-all duration-300"
                        aria-label="Enter swipe mode"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 5l0 14M5 12l7-7 7 7" />
                        </svg>
                        Swipe Mode
                      </button>
                    )}
                  </div>

                  {isLoading ? (
                    <SkeletonGrid count={8} />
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
                                onToggleFavorite={toggleFavorite}
                                narrator={matchedNarrator?.name}
                                onPrimaryAction={() => handleBookClick(book)}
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
                            {'Load More Results'}
                            <span className="ml-4 opacity-30 group-hover:opacity-100">{'→'}</span>
                          </button>
                        </div>
                      )}
                    </>
                  ) : state.view === 'recent' && recentlyViewed.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-x-8 gap-y-12">
                      {recentlyViewed.slice(0, visibleCount).map((book) => (
                        <div key={book.collectionId} onClick={() => handleBookClick(book)} className="cursor-pointer">
                          <BookCard
                            book={book}
                            isFavorite={favorites.some(f => f.collectionId === book.collectionId)}
                            onToggleFavorite={toggleFavorite}
                            onPrimaryAction={() => handleBookClick(book)}
                          />
                        </div>
                      ))}
                    </div>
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
          <Route path="/shelf" element={<ShelfPage />} />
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
                <li className="hover:text-white cursor-pointer transition-colors">Performance</li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[#E60000] mb-6">Tactical</h4>
              <ul className="space-y-4 text-xs font-bold uppercase tracking-wider text-white/60">
                <li className="hover:text-white cursor-pointer transition-colors">Documentation</li>
                <li className="hover:text-white cursor-pointer transition-colors">Privacy</li>
              </ul>
            </div>
          </div>

          <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">
              {'© 2026 NOIR DISCOVERY ENGINE.'}
            </p>
            <div className="flex gap-8 text-[10px] text-white/30 uppercase tracking-widest font-bold">
              <span className="hover:text-white cursor-pointer transition-colors">Twitter</span>
              <span className="hover:text-white cursor-pointer transition-colors">Spotify</span>
            </div>
          </div>
        </div>
      </footer>
      <Analytics />
    </div>
  );
};

export default App;
