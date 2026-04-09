import React, { useMemo } from 'react';

interface SavedBook {
  trackId: number;
  trackName: string;
  artistName: string;
  artworkUrl100: string;
  description?: string;
  primaryGenreName?: string;
  trackTimeMillis?: number;
  trackViewUrl: string;
  collectionPrice?: number;
  currency?: string;
  previewUrl?: string;
}

interface ShelfCardProps {
  savedBooks: SavedBook[];
  activeVibe: string;
  onBookClick: (book: SavedBook) => void;
  onAddBookClick: () => void;
  onShareClick: () => void;
  cardRef?: React.RefObject<HTMLDivElement | null>;
}

export const ShelfCard: React.FC<ShelfCardProps> = ({
  savedBooks,
  activeVibe,
  onBookClick,
  onAddBookClick,
  onShareClick,
  cardRef,
}) => {
  // Derive top 3 genres from saved books
  const topGenres = useMemo(() => {
    const genreCounts: Record<string, number> = {};
    savedBooks.forEach((book) => {
      if (book.primaryGenreName) {
        genreCounts[book.primaryGenreName] = (genreCounts[book.primaryGenreName] || 0) + 1;
      }
    });
    return Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([genre]) => genre);
  }, [savedBooks]);

  // Calculate average runtime in hours
  const avgRuntimeHours = useMemo(() => {
    const booksWithRuntime = savedBooks.filter((b) => b.trackTimeMillis);
    if (booksWithRuntime.length === 0) return 0;
    const totalMillis = booksWithRuntime.reduce((sum, b) => sum + (b.trackTimeMillis || 0), 0);
    return Math.round(totalMillis / booksWithRuntime.length / 3600000);
  }, [savedBooks]);

  // Placeholder for Audible purchases (not trackable yet)
  const audiblePurchases = 0;

  const isEmpty = savedBooks.length === 0;

  return (
    <div
      ref={cardRef}
      className="w-full max-w-[480px] mx-auto rounded-2xl p-7"
      style={{ backgroundColor: '#0e0e0e' }}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <p className="text-white/40 text-[10px] uppercase tracking-[0.2em] font-medium mb-1">
            My shelf
          </p>
          <h1 className="text-white text-xl font-medium">{activeVibe}</h1>
        </div>
        {topGenres.length > 0 && (
          <span className="px-3 py-1.5 rounded-full bg-white/5 text-white/50 text-[10px] tracking-wide">
            {topGenres.join(' · ')}
          </span>
        )}
      </div>

      {/* Books grid */}
      <div className="grid grid-cols-4 gap-2.5 mb-6">
        {savedBooks.map((book) => {
          const artworkUrl600 = book.artworkUrl100?.replace('100x100', '600x600') || '';
          return (
            <button
              key={book.trackId}
              onClick={() => onBookClick(book)}
              className="relative overflow-hidden rounded-md focus:outline-none focus:ring-2 focus:ring-white/20 group"
              style={{ aspectRatio: '2/3' }}
              aria-label={`View ${book.trackName}`}
            >
              {/* Cover image */}
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${artworkUrl600})` }}
              />
              {/* Spine effect */}
              <div
                className="absolute left-0 top-0 bottom-0 w-[5px]"
                style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}
              />
              {/* Gradient overlay */}
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)',
                }}
              />
              {/* Title */}
              <span className="absolute bottom-1.5 left-1.5 right-1 text-white text-[9px] leading-tight line-clamp-2 text-left">
                {book.trackName}
              </span>
            </button>
          );
        })}

        {/* Add book slot (always last) */}
        <button
          onClick={onAddBookClick}
          className="flex flex-col items-center justify-center rounded-md border border-dashed border-[#333] hover:border-white/30 transition-colors"
          style={{ aspectRatio: '2/3' }}
          aria-label="Add book"
        >
          <div className="w-8 h-8 rounded-full border border-[#444] flex items-center justify-center mb-1.5">
            <svg className="w-4 h-4 text-white/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </div>
          <span className="text-white/40 text-[9px]">Add book</span>
        </button>
      </div>

      {/* Empty state text */}
      {isEmpty && (
        <p className="text-white/40 text-sm text-center mb-6">
          Swipe a book to start your shelf
        </p>
      )}

      {/* Shelf line */}
      <div className="h-px bg-[#222] mb-4" />

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-white/40 text-xs">
          <span>{savedBooks.length} books</span>
          <span>{audiblePurchases} purchased</span>
          <span>{avgRuntimeHours}h avg</span>
        </div>
        <button
          onClick={onShareClick}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 text-white/60 text-xs hover:bg-white/10 transition-colors"
        >
          <span className="w-2 h-2 rounded-full bg-green-500" />
          Share shelf
        </button>
      </div>
    </div>
  );
};
