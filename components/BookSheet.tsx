import React, { useRef, useEffect, useState, useCallback } from 'react';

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

interface BookSheetProps {
  book: SavedBook | null;
  isOpen: boolean;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (book: SavedBook) => void;
}

export const BookSheet: React.FC<BookSheetProps> = ({
  book,
  isOpen,
  onClose,
  isSaved,
  onToggleSave,
}) => {
  const sheetRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [startY, setStartY] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Autoplay preview when sheet opens
  useEffect(() => {
    if (isOpen && book?.previewUrl && audioRef.current) {
      audioRef.current.play().catch(() => {
        // Autoplay blocked by browser
      });
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setIsPlaying(false);
      setProgress(0);
    };
  }, [isOpen, book?.previewUrl]);

  // Update progress
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const togglePlayPause = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  }, [isPlaying]);

  // Drag to dismiss (mobile only)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isMobile) return;
    setIsDragging(true);
    setStartY(e.touches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !isMobile) return;
    const currentY = e.touches[0].clientY;
    const diff = currentY - startY;
    if (diff > 0) {
      setDragY(diff);
    }
  };

  const handleTouchEnd = () => {
    if (!isMobile) return;
    setIsDragging(false);
    if (dragY > 80) {
      onClose();
    }
    setDragY(0);
  };

  // Prevent body scroll when sheet is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen || !book) return null;

  const artworkUrl600 = book.artworkUrl100?.replace('100x100', '600x600') || '';
  
  const formatRuntime = (millis?: number) => {
    if (!millis) return null;
    const hours = Math.floor(millis / 3600000);
    const mins = Math.floor((millis % 3600000) / 60000);
    return `${hours}h ${mins}m`;
  };

  const runtime = formatRuntime(book.trackTimeMillis);

  const audibleAffiliateUrl = `https://www.audible.com/search?keywords=${encodeURIComponent(
    (book.trackName || '') + ' ' + (book.artistName || '')
  )}`;

  const cleanDescription = book.description
    ?.replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();

  const truncatedDescription = cleanDescription?.slice(0, 200);
  const shouldTruncate = cleanDescription && cleanDescription.length > 200;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center md:justify-center"
      onClick={onClose}
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
    >
      {/* Audio element */}
      {book.previewUrl && (
        <audio ref={audioRef} src={book.previewUrl} preload="auto" />
      )}

      <div
        ref={sheetRef}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`
          bg-[#0e0e0e] w-full max-h-[75vh] overflow-y-auto
          md:max-w-[420px] md:max-h-[90vh] md:rounded-2xl
          ${isMobile ? 'rounded-t-2xl' : 'rounded-2xl'}
        `}
        style={{
          transform: isMobile ? `translateY(${dragY}px)` : 'none',
          transition: isDragging ? 'none' : 'transform 0.3s ease-out',
        }}
      >
        {/* Drag handle (mobile) */}
        {isMobile && (
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-10 h-1 rounded-full bg-[#333]" />
          </div>
        )}

        <div className="p-6">
          {/* Cover + title row */}
          <div className="flex gap-4 mb-4">
            <div
              className="w-20 flex-shrink-0 rounded-md overflow-hidden"
              style={{ aspectRatio: '2/3' }}
            >
              <img
                src={artworkUrl600}
                alt={book.trackName}
                className="w-full h-full object-cover"
                crossOrigin="anonymous"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-white text-base font-medium leading-tight mb-1 line-clamp-2">
                {book.trackName}
              </h2>
              <p className="text-white/50 text-sm mb-2">{book.artistName}</p>
              {book.primaryGenreName && (
                <span className="inline-block px-2 py-0.5 bg-white/10 text-white/60 text-xs rounded-full mb-2">
                  {book.primaryGenreName}
                </span>
              )}
              {runtime && (
                <p className="text-white/40 text-xs">{runtime}</p>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-[#222] my-4" />

          {/* Description */}
          {cleanDescription && (
            <div className="mb-4">
              <p className="text-white/60 text-sm leading-relaxed">
                {showFullDescription ? cleanDescription : truncatedDescription}
                {shouldTruncate && !showFullDescription && '...'}
              </p>
              {shouldTruncate && (
                <button
                  onClick={() => setShowFullDescription(!showFullDescription)}
                  className="text-white/80 text-sm mt-1 hover:text-white transition-colors"
                >
                  {showFullDescription ? 'less' : 'more'}
                </button>
              )}
            </div>
          )}

          {/* Price */}
          {book.collectionPrice !== undefined && book.collectionPrice > 0 && (
            <div className="mb-4">
              <span className="text-white/60 text-sm">
                {book.currency || 'USD'} {book.collectionPrice.toFixed(2)}
              </span>
            </div>
          )}

          {/* Audio preview */}
          {book.previewUrl && (
            <div className="mb-6 bg-[#1a1a1a] rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white/50 text-xs">30s preview</span>
                <button
                  onClick={togglePlayPause}
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                  aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
                >
                  {isPlaying ? (
                    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="6" y="4" width="4" height="16" />
                      <rect x="14" y="4" width="4" height="16" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-white ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5,3 19,12 5,21" />
                    </svg>
                  )}
                </button>
              </div>
              <div className="h-1 bg-[#333] rounded-full overflow-hidden">
                <div
                  className="h-full bg-white/60 transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* CTA buttons */}
          <div className="space-y-3">
            <a
              href={audibleAffiliateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center bg-white text-black py-3.5 font-medium text-sm rounded-lg hover:bg-white/90 transition-colors"
            >
              Listen on Audible
            </a>
            <a
              href={book.trackViewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center bg-[#1a1a1a] text-white py-3.5 font-medium text-sm rounded-lg border border-[#333]/50 hover:bg-[#222] transition-colors"
            >
              Get on iTunes
            </a>
          </div>

          {/* Shelf action */}
          <div className="mt-6 text-center">
            <button
              onClick={() => onToggleSave(book)}
              className={`text-sm transition-colors ${
                isSaved
                  ? 'text-red-400/70 hover:text-red-400'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              {isSaved ? (
                'Remove from shelf'
              ) : (
                <span className="flex items-center justify-center gap-1">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                  </svg>
                  Save to shelf
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
