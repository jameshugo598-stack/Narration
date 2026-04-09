import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShelfCard } from './ShelfCard';
import { BookSheet } from './BookSheet';
import html2canvas from 'html2canvas';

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

export const ShelfPage: React.FC = () => {
  const navigate = useNavigate();
  const [savedBooks, setSavedBooks] = useState<SavedBook[]>([]);
  const [activeVibe, setActiveVibe] = useState('My Collection');
  const [selectedBook, setSelectedBook] = useState<SavedBook | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Load saved books and active vibe from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('savedBooks');
    if (stored) {
      try {
        setSavedBooks(JSON.parse(stored));
      } catch {
        setSavedBooks([]);
      }
    }

    const vibe = localStorage.getItem('activeVibe');
    if (vibe) {
      setActiveVibe(vibe);
    }
  }, []);

  // Save books to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('savedBooks', JSON.stringify(savedBooks));
  }, [savedBooks]);

  const handleBookClick = useCallback((book: SavedBook) => {
    setSelectedBook(book);
    setIsSheetOpen(true);
  }, []);

  const handleAddBookClick = useCallback(() => {
    navigate('/?view=discover');
  }, [navigate]);

  const handleToggleSave = useCallback((book: SavedBook) => {
    setSavedBooks((prev) => {
      const exists = prev.some((b) => b.trackId === book.trackId);
      if (exists) {
        return prev.filter((b) => b.trackId !== book.trackId);
      } else {
        return [...prev, book];
      }
    });
  }, []);

  const isBookSaved = useCallback(
    (book: SavedBook | null) => {
      if (!book) return false;
      return savedBooks.some((b) => b.trackId === book.trackId);
    },
    [savedBooks]
  );

  const handleShareClick = useCallback(async () => {
    if (!cardRef.current) return;

    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#0e0e0e',
        scale: 2,
        useCORS: true,
        allowTaint: true,
      });

      canvas.toBlob(async (blob) => {
        if (!blob) return;

        const file = new File([blob], 'my-shelf.png', { type: 'image/png' });

        // Try Web Share API on mobile
        if (navigator.share && navigator.canShare?.({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: 'My Audiobook Shelf',
              text: `Check out my audiobook collection: ${activeVibe}`,
            });
            return;
          } catch {
            // Share cancelled or failed, fall through to download
          }
        }

        // Fallback to download
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'my-shelf.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 'image/png');
    } catch (err) {
      console.error('Failed to capture shelf:', err);
    }
  }, [activeVibe]);

  const handleCloseSheet = useCallback(() => {
    setIsSheetOpen(false);
    setSelectedBook(null);
  }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0e0e0e' }}>
      <div className="py-12 px-4">
        <ShelfCard
          savedBooks={savedBooks}
          activeVibe={activeVibe}
          onBookClick={handleBookClick}
          onAddBookClick={handleAddBookClick}
          onShareClick={handleShareClick}
          cardRef={cardRef}
        />

        {/* Empty state button */}
        {savedBooks.length === 0 && (
          <div className="mt-8 text-center">
            <button
              onClick={handleAddBookClick}
              className="px-6 py-3 bg-white text-black font-medium text-sm rounded-lg hover:bg-white/90 transition-colors"
            >
              Discover Books
            </button>
          </div>
        )}
      </div>

      {/* Book detail sheet */}
      <BookSheet
        book={selectedBook}
        isOpen={isSheetOpen}
        onClose={handleCloseSheet}
        isSaved={isBookSaved(selectedBook)}
        onToggleSave={handleToggleSave}
      />
    </div>
  );
};
