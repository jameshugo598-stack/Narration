import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShelfCard } from './ShelfCard';
import { BookSheet } from './BookSheet';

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
    // Create a canvas-based share image using native Canvas API
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 600;
    const height = 800;
    canvas.width = width;
    canvas.height = height;

    // Background
    ctx.fillStyle = '#0e0e0e';
    ctx.fillRect(0, 0, width, height);

    // Header
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('My Shelf', 40, 60);

    ctx.fillStyle = '#666666';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(activeVibe, 40, 85);

    // Draw book covers in a grid
    const gridStartY = 120;
    const coverSize = 120;
    const gap = 16;
    const cols = 4;

    const loadImage = (src: string): Promise<HTMLImageElement> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });
    };

    // Load and draw covers
    const booksToShow = savedBooks.slice(0, 8);
    for (let i = 0; i < booksToShow.length; i++) {
      const book = booksToShow[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 40 + col * (coverSize + gap);
      const y = gridStartY + row * (coverSize * 1.5 + gap);

      try {
        const img = await loadImage(book.artworkUrl100.replace('100x100', '300x300'));
        ctx.drawImage(img, x, y, coverSize, coverSize * 1.5);
      } catch {
        // Draw placeholder if image fails
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(x, y, coverSize, coverSize * 1.5);
      }
    }

    // Footer
    ctx.fillStyle = '#666666';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`${savedBooks.length} books`, 40, height - 40);

    // Convert to blob and share/download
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
  }, [activeVibe, savedBooks]);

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
