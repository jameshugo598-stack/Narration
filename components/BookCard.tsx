
import React, { useState, useRef, useEffect } from 'react';
import { Audiobook } from '../types';
import { HeartIcon, PlayIcon, PauseIcon } from './Icons';
import { AUDIBLE_TAG } from '../constants';

interface BookCardProps {
  book: Audiobook;
  isFavorite: boolean;
  onToggleFavorite: (book: Audiobook) => void;
  narrator?: string;
  votes?: number;
  hasVoted?: boolean;
  isOwner?: boolean;
  onRemove?: () => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  isFavorite,
  onToggleFavorite,
  narrator,
  votes,
  hasVoted,
  isOwner,
  onRemove
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    let isSubscribed = true;

    if (isPlaying) {
      if (audio.readyState < 3) {
        setIsBuffering(true);
      }

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (!isSubscribed) {
              audio.pause();
            } else {
              setIsBuffering(false);
            }
          })
          .catch((error) => {
            if (error.name !== 'AbortError') {
              console.error('Playback failed:', error);
            }
            if (isSubscribed) {
              setIsPlaying(false);
              setIsBuffering(false);
            }
          });
      }
    } else {
      audio.pause();
      setIsBuffering(false);
    }

    return () => {
      isSubscribed = false;
    };
  }, [isPlaying]);

  const togglePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsPlaying(!isPlaying);
  };

  const amazonUrl = `https://www.amazon.com/s?k=${encodeURIComponent(book.collectionName + ' audiobook')}&tag=${import.meta.env.VITE_AMAZON_AFFILIATE_TAG}`;

  return (
    <div className="group flex flex-col bg-[#050505] border border-white/5 overflow-hidden transition-all duration-500 hover:border-[#E60000]/40 hover:shadow-[0_0_30px_rgba(230,0,0,0.1)]">
      <div className="relative aspect-[1/1] overflow-hidden bg-[#0a0a0a]">
        {/* Skeleton placeholder that disappears when image loads */}
        {!imageLoaded && <div className="absolute inset-0 bg-[#0a0a0a] animate-pulse"></div>}

        <img
          src={book.artworkUrl100}
          alt={book.collectionName}
          onLoad={() => setImageLoaded(true)}
          className={`w-full h-full object-cover transition-all duration-700 ${imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-110'} grayscale-[15%] group-hover:grayscale-0 group-hover:scale-105`}
          loading="eager"
        />

        {/* Subtle Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 pointer-events-none"></div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(book);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all z-20 ${isFavorite ? 'text-[#E60000] bg-black/60 shadow-[0_0_10px_rgba(230,0,0,0.3)]' : 'text-white bg-black/30 hover:bg-black/60'}`}
        >
          <HeartIcon filled={isFavorite} className="w-4 h-4" />
        </button>

        <div className="absolute bottom-4 left-4 right-4 flex justify-center opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 z-20">
          <button
            onClick={togglePlay}
            disabled={isBuffering && isPlaying}
            className={`flex items-center gap-2 bg-white text-black px-6 py-2 rounded-full font-bold text-[10px] uppercase tracking-widest hover:bg-[#E60000] hover:text-white transition-all transform active:scale-95 shadow-xl ${isBuffering && isPlaying ? 'opacity-70 cursor-wait' : ''}`}
          >
            {isBuffering && isPlaying ? (
              <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : isPlaying ? <PauseIcon className="w-3 h-3" /> : <PlayIcon className="w-3 h-3" />}
            {isBuffering && isPlaying ? 'Buffering' : isPlaying ? 'Stop' : 'Listen'}
          </button>
        </div>

        <audio
          ref={audioRef}
          src={book.previewUrl}
          onEnded={() => setIsPlaying(false)}
          onWaiting={() => setIsBuffering(true)}
          onPlaying={() => setIsBuffering(false)}
          onCanPlay={() => { if (isPlaying) setIsBuffering(false); }}
          className="hidden"
          preload="auto"
        />
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-bold text-base text-white line-clamp-2 group-hover:text-[#E60000] transition-colors leading-tight tracking-tight flex-grow">
            {book.collectionName}
          </h3>
          {votes !== undefined && (
            <div className="flex items-center gap-2">
              {isOwner && onRemove && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm('Remove this book from the Vault?')) onRemove();
                  }}
                  className="p-1 text-white/20 hover:text-[#E60000] transition-colors"
                  title="Remove from Vault"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
              <div className="bg-[#E60000] text-white px-2 py-0.5 text-[10px] font-black uppercase tracking-widest ml-2">
                {votes}
              </div>
            </div>
          )}
        </div>
        <p className="text-[#E60000] text-[9px] font-black uppercase tracking-[0.25em] mb-4 opacity-80">
          Vocalist: {narrator || 'Artist Performance'}
        </p>

        <div className="mt-auto space-y-2 pt-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(book);
            }}
            className={`w-full py-2.5 font-bold text-[10px] tracking-[0.2em] uppercase oswald transition-all duration-300 border ${hasVoted
                ? 'bg-[#E60000] text-white border-[#E60000]'
                : 'bg-white text-black border-white hover:bg-[#E60000] hover:text-white'
              }`}
          >
            {hasVoted ? '✓ Voted' : (votes !== undefined ? 'Add a Vote' : 'Add to Vault')}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <a
              href={amazonUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-center bg-black/40 text-white py-2.5 font-bold text-[9px] tracking-[0.1em] uppercase oswald hover:bg-white/10 transition-all duration-300 border border-white/10"
            >
              Audible
            </a>
            <a
              href={book.trackViewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-center bg-black/40 text-white py-2.5 font-bold text-[9px] tracking-[0.1em] uppercase oswald hover:bg-white/10 transition-all duration-300 border border-white/10"
            >
              iTunes
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
