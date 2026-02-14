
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
import { Analytics } from "@vercel/analytics/react";
import { supabase } from './supabase';
import { DBAudiobook } from './types';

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
    view: 'fav',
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
  const [supabaseAudiobooks, setSupabaseAudiobooks] = useState<DBAudiobook[]>([]);
  const [aggregatedVault, setAggregatedVault] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [vaultSearchQuery, setVaultSearchQuery] = useState('');
  const [vaultSearchResults, setVaultSearchResults] = useState<Audiobook[]>([]);
  const [isVaultSearching, setIsVaultSearching] = useState(false);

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

    // Handle Client Identity for Voting
    let cId = localStorage.getItem('noir_client_id');
    if (!cId) {
      cId = (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID()
        : `user-${Math.random().toString(36).substring(2, 11)}`;
      localStorage.setItem('noir_client_id', cId);
    }
    setUserId(cId);

    // Load state from URL params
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
        view: (view === 'discover' || view === 'favorites' || view === 'recent' || view === 'fav') ? view : prev.view
      }));
    }

    fetchSupabaseAudiobooks();
    const subscription = subscribeToAudiobooks();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchSupabaseAudiobooks = async () => {
    const { data, error } = await supabase
      .from('user_audiobooks')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching audiobooks:', error);
    } else {
      setSupabaseAudiobooks(data || []);

      // Aggregate for the Wall
      if (data) {
        const aggregated = data.reduce((acc: any, curr: DBAudiobook) => {
          const existing = acc.find((item: any) => item.audiobook_id === curr.audiobook_id);
          if (existing) {
            existing.votes += 1;
          } else {
            acc.push({
              ...curr,
              votes: 1
            });
          }
          return acc;
        }, []);

        // Sort by votes DESC
        const sorted = aggregated.sort((a: any, b: any) => b.votes - a.votes);
        setAggregatedVault(sorted);
      }
    }
  };

  const subscribeToAudiobooks = () => {
    return supabase
      .channel('audiobooks')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_audiobooks'
        },
        (payload) => {
          console.log('Change received:', payload);
          fetchSupabaseAudiobooks();
        }
      )
      .subscribe();
  };

  const insertToSupabase = async (book: Audiobook) => {
    if (!userId) return;

    try {
      // Manual Upsert: Delete previous choice for this user first
      // This ensures 1 user = 1 vote even if there's no unique constraint on the DB level
      await supabase
        .from('user_audiobooks')
        .delete()
        .eq('user_id', userId);

      const { error } = await supabase
        .from('user_audiobooks')
        .insert([
          {
            user_id: userId,
            audiobook_title: book.collectionName,
            audiobook_author: book.artistName,
            audiobook_id: book.collectionId.toString()
          }
        ]);

      if (error) {
        showToast(`Failed: ${error.message}`, 'error');
        console.error('Supabase Insert Error:', error);
      } else {
        showToast('Vault choice updated', 'success');
        fetchSupabaseAudiobooks();
      }
    } catch (err: any) {
      showToast('Vault communication error', 'error');
      console.error('Vault Exception:', err);
    }
  };

  const searchInVault = async (query: string) => {
    if (!query.trim()) {
      setVaultSearchResults([]);
      return;
    }
    setIsVaultSearching(true);
    try {
      const results = await searchAudiobooks(query);
      setVaultSearchResults(results.slice(0, 10)); // Limit to first 10 relevant results
    } catch (err) {
      console.error(err);
    } finally {
      setIsVaultSearching(false);
    }
  };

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
      if (state.view !== 'fav') params.set('view', state.view);
      const search = params.toString() ? `?${params.toString()}` : '';
      navigate({ pathname: '/', search }, { replace: true });
    }
  }, [state.selectedVibe, state.selectedGenre, state.searchQuery, state.view, navigate, location.pathname]);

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
        showToast('Removed from local favorites', 'success');
        return prev.filter(b => b.collectionId !== book.collectionId);
      }
      showToast('Added to local favorites', 'success');
      return [...prev, book];
    });

    // Also save to Supabase vault
    insertToSupabase(book);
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
      : currentView === 'fav'
        ? [] // We'll handle fav view separately as it's a 'table'
        : filteredResults.slice(0, visibleCount);

  const hasMore = currentView === 'discover' && filteredResults.length > visibleCount;

  const handleViewChange = (v: any) => {
    if (v === 'discover' || v === 'favorites' || v === 'recent' || v === 'fav') {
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
        favoritesCount={supabaseAudiobooks.length} // Show Supabase count in Navbar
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

              <section className={`max-w-7xl mx-auto px-4 py-20 ${state.view === 'favorites' || state.view === 'recent' || state.view === 'fav' ? 'pt-32' : ''}`}>
                <div className="flex items-center justify-between mb-12 border-l-4 border-[#E60000] pl-6">
                  <div>
                    <h2 className="text-3xl font-black uppercase oswald tracking-tighter">
                      {state.view === 'fav' ? 'The Vault' :
                        state.view === 'favorites' ? 'Your Saved Vault' :
                          state.view === 'recent' ? 'Recently Viewed' :
                            hasSearched ? 'Discovery Results' : 'Begin Discovery'}
                    </h2>
                    <p className="text-white/40 text-xs uppercase tracking-[0.3em] mt-1 font-bold">
                      {state.view === 'fav'
                        ? 'Real-time Collective'
                        : state.view === 'favorites'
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
                </div>

                {state.view === 'fav' && (
                  <div className="mb-12">
                    <div className="max-w-xl mx-auto bg-[#111] p-2 rounded-sm border border-white/10 flex items-center gap-2 mb-4">
                      <div className="relative flex-grow">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                          </svg>
                        </span>
                        <input
                          type="text"
                          value={vaultSearchQuery}
                          onChange={(e) => setVaultSearchQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              searchInVault(vaultSearchQuery);
                            }
                          }}
                          placeholder="Search books & press Enter..."
                          className="w-full bg-transparent border-none text-white px-10 py-3 text-sm focus:ring-0 placeholder:text-white/20"
                        />
                      </div>
                      {vaultSearchQuery && (
                        <button
                          onClick={() => { setVaultSearchQuery(''); setVaultSearchResults([]); }}
                          className="px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    {isVaultSearching && (
                      <div className="flex justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#E60000]"></div>
                      </div>
                    )}

                    {vaultSearchResults.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-20 animate-in fade-in slide-in-from-top-4 duration-500">
                        {vaultSearchResults.map(book => (
                          <div key={book.collectionId} onClick={() => handleBookClick(book)} className="cursor-pointer group">
                            <div className="relative aspect-square mb-4 border border-white/10 overflow-hidden">
                              <img src={book.artworkUrl100.replace('100x100', '400x400')} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button
                                  onClick={(e) => { e.stopPropagation(); insertToSupabase(book); setVaultSearchQuery(''); setVaultSearchResults([]); }}
                                  className="bg-white text-black px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-[#E60000] hover:text-white transition-colors"
                                >
                                  Add to Vault
                                </button>
                              </div>
                            </div>
                            <h4 className="text-xs font-bold uppercase tracking-tight text-white/80 group-hover:text-[#E60000] transition-colors line-clamp-1">{book.collectionName}</h4>
                          </div>
                        ))}
                      </div>
                    )}
                    {/* Community Wall */}
                    {aggregatedVault.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {aggregatedVault.map((entry) => {
                          const book: Audiobook = {
                            collectionId: parseInt(entry.audiobook_id),
                            collectionName: entry.audiobook_title,
                            artistName: entry.audiobook_author || '',
                            artworkUrl100: '', // No longer stored in DB
                            description: '',    // No longer stored in DB
                            previewUrl: '',
                            primaryGenreName: '',
                            trackViewUrl: ''
                          };

                          return (
                            <div key={entry.audiobook_id} className="relative group p-6 bg-[#0a0a0a] border border-white/5 hover:border-[#E60000]/40 transition-colors">
                              <div className="flex flex-col gap-2">
                                <div className="flex justify-between items-start">
                                  <h4 className="text-sm font-black uppercase tracking-tight text-white/90 group-hover:text-[#E60000] transition-colors">{entry.audiobook_title}</h4>
                                  <div className="bg-[#E60000] text-white px-2 py-0.5 text-[8px] font-black uppercase tracking-widest">
                                    {entry.votes}
                                  </div>
                                </div>
                                <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">{entry.audiobook_author}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-20 border border-white/5 bg-[#050505] rounded-sm">
                        <p className="text-white/20 text-xs uppercase tracking-[0.2em] font-bold">The Vault is currently empty. Add the first discovery.</p>
                      </div>
                    )}
                  </div>
                )}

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
                ) : state.view === 'recent' && recentlyViewed.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-x-8 gap-y-12">
                    {recentlyViewed.slice(0, visibleCount).map((book) => (
                      <div key={book.collectionId} onClick={() => handleBookClick(book)} className="cursor-pointer">
                        <BookCard
                          book={book}
                          isFavorite={favorites.some(f => f.collectionId === book.collectionId)}
                          onToggleFavorite={(e) => {
                            e.stopPropagation();
                            toggleFavorite(book);
                          }}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    isInitial={!hasSearched && state.view !== 'favorites' && state.view !== 'recent' && state.view !== 'fav'}
                    onReset={handleReset}
                    searchHistory={state.view === 'discover' ? searchHistory : []}
                    onSelectFromHistory={(query) => {
                      setState(prev => ({ ...prev, searchQuery: query }));
                      setTimeout(() => performSearch(), 100);
                    }}
                  />
                )}
              </section>
            </>
          } />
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
              © 2026 NOIR DISCOVERY ENGINE.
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
