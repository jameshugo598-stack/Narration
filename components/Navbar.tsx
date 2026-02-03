
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Logo, HeartIcon } from './Icons';

interface NavbarProps {
  onViewChange: (view: 'discover' | 'favorites' | 'blog' | 'recent') => void;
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
  const [showTacticalMenu, setShowTacticalMenu] = useState(false);

  const isHome = location.pathname === '/';

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/95 border-b border-white/10 backdrop-blur-md" role="navigation" aria-label="Main navigation">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        <Link to="/" className="cursor-pointer" onClick={() => onViewChange('discover')} aria-label="Go to home">
          <Logo />
        </Link>

        <div className="hidden md:flex items-center gap-12 font-semibold uppercase text-xs tracking-widest text-white/70">
          <button
            onClick={() => onViewChange('discover')}
            className={`hover:text-white transition-all duration-300 ${isHome && currentView === 'discover' ? 'text-white border-b-2 border-[#E60000] pb-1' : ''}`}
            aria-label="Discover audiobooks"
          >
            Discover
          </button>

          <div className="relative group">
            <button
              onMouseEnter={() => setShowTacticalMenu(true)}
              onClick={() => setShowTacticalMenu(!showTacticalMenu)}
              className={`hover:text-white transition-all duration-300 flex items-center gap-2 ${location.pathname === '/blog' ? 'text-white border-b-2 border-[#E60000] pb-1' : ''}`}
            >
              Tactical Guides
              <svg className={`w-3 h-3 transition-transform ${showTacticalMenu ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {(showTacticalMenu || true) && (
              <div
                onMouseLeave={() => setShowTacticalMenu(false)}
                className="absolute top-full left-0 mt-2 w-64 bg-[#050505] border border-white/10 p-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300"
              >
                <ul className="space-y-4">
                  <li>
                    <Link
                      to="/blog"
                      className="block hover:text-[#E60000] transition-colors"
                      onClick={() => setShowTacticalMenu(false)}
                    >
                      <span className="block text-white text-[10px] font-black mb-1">STRATEGY 01</span>
                      The Credit Maximizer
                    </Link>
                  </li>
                  <li>
                    <button
                      onClick={() => { onViewChange('blog'); setShowTacticalMenu(false); }}
                      className="block text-left hover:text-[#E60000] transition-colors"
                    >
                      <span className="block text-white text-[10px] font-black mb-1">LOG 02</span>
                      Transmission Log
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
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
