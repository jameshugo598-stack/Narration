
import React from 'react';
import { Audiobook } from '../types';
import { HeartIcon } from './Icons';
import { AUDIBLE_TAG } from '../constants';

interface BookDetailsModalProps {
  book: Audiobook;
  isOpen: boolean;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (book: Audiobook) => void;
  narrator?: string;
}

export const BookDetailsModal: React.FC<BookDetailsModalProps> = ({
  book,
  isOpen,
  onClose,
  isFavorite,
  onToggleFavorite,
  narrator
}) => {
  if (!isOpen) return null;

  const audibleLink = `https://www.amazon.com/s?k=${encodeURIComponent(book.collectionName + ' audiobook')}&tag=${AUDIBLE_TAG}`;
  const formattedDescription = book.description
    ?.replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-details-title"
    >
      <div 
        className="bg-[#050505] border border-white/10 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-black/60 hover:bg-black/80 text-white transition-colors"
            aria-label="Close modal"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="grid md:grid-cols-2 gap-8 p-8">
            <div>
              <img 
                src={book.artworkUrl100.replace('100x100', '600x600')} 
                alt={book.collectionName}
                className="w-full aspect-square object-cover border border-white/10"
              />
            </div>

            <div className="flex flex-col">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 id="book-details-title" className="text-3xl font-black text-white mb-2 oswald uppercase tracking-tight">
                    {book.collectionName}
                  </h2>
                  <p className="text-white/60 text-sm mb-4">
                    by {book.artistName}
                  </p>
                  {narrator && (
                    <p className="text-[#E60000] text-xs font-bold uppercase tracking-widest mb-4">
                      Narrated by {narrator}
                    </p>
                  )}
                  {book.primaryGenreName && (
                    <span className="inline-block px-3 py-1 bg-white/5 border border-white/10 text-white/60 text-xs font-bold uppercase tracking-wider">
                      {book.primaryGenreName}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => onToggleFavorite(book)}
                  className={`p-3 rounded-full transition-all ${
                    isFavorite 
                      ? 'text-[#E60000] bg-[#E60000]/20' 
                      : 'text-white/40 hover:text-[#E60000] bg-white/5'
                  }`}
                  aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <HeartIcon filled={isFavorite} className="w-6 h-6" />
                </button>
              </div>

              {formattedDescription && (
                <div className="mb-6 flex-1">
                  <h3 className="text-white font-bold uppercase text-xs tracking-widest mb-3">Description</h3>
                  <p className="text-white/70 text-sm leading-relaxed whitespace-pre-line">
                    {formattedDescription}
                  </p>
                </div>
              )}

              <div className="space-y-3 pt-4 border-t border-white/10">
                <a
                  href={audibleLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center bg-[#E60000] text-white py-3 font-bold text-xs tracking-[0.2em] uppercase oswald hover:bg-white hover:text-black transition-all duration-300"
                >
                  Get on Audible
                </a>
                <a
                  href={book.trackViewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center bg-white/5 text-white py-3 font-bold text-xs tracking-[0.2em] uppercase oswald hover:bg-white/10 transition-all duration-300 border border-white/10"
                >
                  View on iTunes
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
