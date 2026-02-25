
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Logo, HeartIcon } from './Icons';

interface NavbarProps {
  onViewChange: (view: 'discover' | 'favorites' | 'recent' | 'blog' | 'community' | 'ai-books') => void;
  currentView: string;
  favoritesCount: number;
  recentlyViewedCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onViewChange,
  currentView,
  favoritesCount,
  recentlyViewedCount = 0
}) => {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/95 border-b border-white/10 backdrop-blur-md" role="navigation" aria-label="Main navigation">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        <Link to="/" className="cursor-pointer" onClick={() => onViewChange('blog')} aria-label="Go to home">
          <Logo />
        </Link>

        <div className="hidden md:flex items-center gap-12 font-semibold uppercase text-xs tracking-widest text-white/70">
          <button
            onClick={() => onViewChange('community')}
            className={`hover:text-white transition-all duration-300 ${isHome && currentView === 'community' ? 'text-white border-b-2 border-[#E60000] pb-1' : ''}`}
            aria-label="View community picks"
          >
            Community Picks
          </button>
          <button
            onClick={() => onViewChange('ai-books')}
            className={`hover:text-white transition-all duration-300 ${isHome && currentView === 'ai-books' ? 'text-white border-b-2 border-[#E60000] pb-1' : ''}`}
            aria-label="View AI books"
          >
            AI Books
          </button>
          <button
            onClick={() => onViewChange('blog')}
            className={`hover:text-white transition-all duration-300 ${isHome && currentView === 'blog' ? 'text-white border-b-2 border-[#E60000] pb-1' : ''}`}
            aria-label="View blog"
          >
            Blog
          </button>
          <button
            onClick={() => onViewChange('discover')}
            className={`hover:text-white transition-all duration-300 ${isHome && currentView === 'discover' ? 'text-white border-b-2 border-[#E60000] pb-1' : ''}`}
            aria-label="Discover audiobooks"
          >
            Discover
          </button>
        </div>

        <div className="flex items-center gap-4">
          {recentlyViewedCount > 0 && (
            <button
              onClick={() => onViewChange('recent')}
              className={`relative p-2 transition-colors ${currentView === 'recent' ? 'text-[#E60000]' : 'text-white/70 hover:text-[#E60000]'}`}
              aria-label={`View recently viewed (${recentlyViewedCount} items)`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {recentlyViewedCount > 0 && (
                <span className="absolute top-1 right-1 bg-[#E60000] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {recentlyViewedCount > 9 ? '9+' : recentlyViewedCount}
                </span>
              )}
            </button>
          )}
          <button
            onClick={() => onViewChange('favorites')}
            className={`relative p-2 transition-colors ${currentView === 'favorites' ? 'text-[#E60000]' : 'text-white/70 hover:text-[#E60000]'}`}
            aria-label={`View favorites (${favoritesCount} items)`}
          >
            <HeartIcon className="w-6 h-6" filled={currentView === 'favorites'} />
            {favoritesCount > 0 && (
              <span className="absolute top-1 right-1 bg-[#E60000] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {favoritesCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
};
