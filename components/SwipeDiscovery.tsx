import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import styles from './SwipeDiscovery.module.css';

interface SwipeDiscoveryProps {
  children: ReactNode;
  onClose: () => void;
  onFetchMore: () => Promise<void>;
  fetchThreshold?: number;
  onFetchError?: (error: Error) => void;
}

const SWIPE_THRESHOLD = 50;
const SCROLL_DEBOUNCE = 300;

export const SwipeDiscovery: React.FC<SwipeDiscoveryProps> = ({
  children,
  onClose,
  onFetchMore,
  fetchThreshold = 7,
  onFetchError,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [exitDirection, setExitDirection] = useState<'up' | 'down' | null>(null);
  const [enterDirection, setEnterDirection] = useState<'top' | 'bottom' | null>(null);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadAudioRefs = useRef<HTMLAudioElement[]>([]);
  const touchStartY = useRef(0);
  const lastScrollTime = useRef(0);
  const isFetching = useRef(false);

  const totalCards = React.Children.count(children);

  // Extract previewUrl from current card's book prop
  const getPreviewUrl = useCallback((index: number): string | null => {
    const childArray = React.Children.toArray(children);
    const child = childArray[index] as React.ReactElement<{ book?: { previewUrl?: string } }> | undefined;
    if (child && React.isValidElement(child) && child.props?.book?.previewUrl) {
      return child.props.book.previewUrl;
    }
    return null;
  }, [children]);

  // Navigate to a specific card
  const goToCard = useCallback((newIndex: number, direction: 'up' | 'down') => {
    if (newIndex < 0 || newIndex >= totalCards) return;

    // Stop current audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    setExitDirection(direction);
    setEnterDirection(direction === 'up' ? 'bottom' : 'top');

    // After exit animation, update index
    setTimeout(() => {
      setCurrentIndex(newIndex);
      setExitDirection(null);

      // After a brief moment, trigger enter animation
      requestAnimationFrame(() => {
        setEnterDirection(null);
      });
    }, 200);

    // Trigger fetch when reaching threshold
    if (newIndex >= fetchThreshold && !isFetching.current) {
      isFetching.current = true;
      onFetchMore()
        .catch((err) => {
          onFetchError?.(err);
        })
        .finally(() => {
          isFetching.current = false;
        });
    }
  }, [totalCards, fetchThreshold, onFetchMore, onFetchError]);

  const goNext = useCallback(() => {
    if (currentIndex < totalCards - 1) {
      goToCard(currentIndex + 1, 'up');
    }
  }, [currentIndex, totalCards, goToCard]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      goToCard(currentIndex - 1, 'down');
    }
  }, [currentIndex, goToCard]);

  // Touch handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    setIsDragging(true);
    setHasInteracted(true);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging) return;
    const deltaY = touchStartY.current - e.touches[0].clientY;
    setDragOffset(deltaY);
  }, [isDragging]);

  const handleTouchEnd = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);

    if (Math.abs(dragOffset) >= SWIPE_THRESHOLD) {
      if (dragOffset > 0) {
        goNext();
      } else {
        goPrev();
      }
    }
    setDragOffset(0);
  }, [isDragging, dragOffset, goNext, goPrev]);

  // Mouse drag handlers (for desktop)
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    touchStartY.current = e.clientY;
    setIsDragging(true);
    setHasInteracted(true);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaY = touchStartY.current - e.clientY;
    setDragOffset(deltaY);
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);

    if (Math.abs(dragOffset) >= SWIPE_THRESHOLD) {
      if (dragOffset > 0) {
        goNext();
      } else {
        goPrev();
      }
    }
    setDragOffset(0);
  }, [isDragging, dragOffset, goNext, goPrev]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        setHasInteracted(true);
        if (e.key === 'ArrowUp') {
          goNext();
        } else {
          goPrev();
        }
      }
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev, onClose]);

  // Mouse wheel / trackpad scroll (debounced)
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = Date.now();
      if (now - lastScrollTime.current < SCROLL_DEBOUNCE) return;
      lastScrollTime.current = now;
      setHasInteracted(true);

      if (e.deltaY > 0) {
        goNext();
      } else if (e.deltaY < 0) {
        goPrev();
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false });
    }

    return () => {
      if (container) {
        container.removeEventListener('wheel', handleWheel);
      }
    };
  }, [goNext, goPrev]);

  // Auto-play audio when card changes
  useEffect(() => {
    const previewUrl = getPreviewUrl(currentIndex);
    if (!previewUrl || exitDirection) return;

    // Create or update audio element
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
    }

    const audio = audioRef.current;
    audio.src = previewUrl;

    const playAudio = async () => {
      try {
        await audio.play();
        setAutoplayBlocked(false);
      } catch {
        // Autoplay was blocked
        setAutoplayBlocked(true);
      }
    };

    if (hasInteracted) {
      playAudio();
    } else {
      // Try to play anyway, will be blocked on most browsers
      playAudio();
    }

    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, [currentIndex, exitDirection, getPreviewUrl, hasInteracted]);

  // Preload audio for next 2 cards
  useEffect(() => {
    // Clean up previous preload elements
    preloadAudioRefs.current.forEach(audio => {
      audio.src = '';
    });
    preloadAudioRefs.current = [];

    // Preload next 2 cards
    for (let i = 1; i <= 2; i++) {
      const nextIndex = currentIndex + i;
      if (nextIndex < totalCards) {
        const previewUrl = getPreviewUrl(nextIndex);
        if (previewUrl) {
          const audio = new Audio();
          audio.preload = 'auto';
          audio.src = previewUrl;
          preloadAudioRefs.current.push(audio);
        }
      }
    }
  }, [currentIndex, totalCards, getPreviewUrl]);

  // Handle tap to play when autoplay is blocked
  const handleTapToPlay = useCallback(async () => {
    setHasInteracted(true);
    if (audioRef.current) {
      try {
        await audioRef.current.play();
        setAutoplayBlocked(false);
      } catch {
        // Still blocked, nothing we can do
      }
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      preloadAudioRefs.current.forEach(audio => {
        audio.src = '';
      });
    };
  }, []);

  // Calculate card transform based on drag
  const getCardStyle = (): React.CSSProperties => {
    if (isDragging) {
      return {
        transform: `translateY(${-dragOffset}px)`,
      };
    }
    return {};
  };

  // Determine card wrapper class
  const getCardWrapperClass = (): string => {
    const classes = [styles.cardWrapper];

    if (isDragging) {
      classes.push(styles.dragging);
    } else if (exitDirection === 'up') {
      classes.push(styles.exitUp);
    } else if (exitDirection === 'down') {
      classes.push(styles.exitDown);
    } else if (enterDirection === 'top') {
      classes.push(styles.enterFromTop);
    } else if (enterDirection === 'bottom') {
      classes.push(styles.enterFromBottom);
    } else {
      classes.push(styles.active);
    }

    return classes.join(' ');
  };

  const currentCard = React.Children.toArray(children)[currentIndex];

  return (
    <div
      ref={containerRef}
      className={styles.container}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Close button */}
      <button
        className={styles.closeButton}
        onClick={onClose}
        aria-label="Close swipe view"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>

      {/* Tap to play overlay (when autoplay blocked) */}
      {autoplayBlocked && (
        <button className={styles.tapToPlay} onClick={handleTapToPlay}>
          Tap to Play
        </button>
      )}

      {/* Current card */}
      <div className={getCardWrapperClass()} style={getCardStyle()}>
        <div className={styles.cardContent}>
          {currentCard}
        </div>
      </div>

      {/* Swipe hint for mobile */}
      <div className={styles.swipeHint}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5l0 14M5 12l7-7 7 7" />
        </svg>
        <span>Swipe to navigate</span>
      </div>
    </div>
  );
};
