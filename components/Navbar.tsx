import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Logo, HeartIcon } from './Icons';

interface NavbarProps {
  onViewChange: (view: 'discover' | 'favorites' | 'recent' | 'blog' | 'community' | 'ai-books' | 'bookshelf') => void;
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    if (mobileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileOpen]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const handleMobileNav = (view: 'discover' | 'favorites' | 'recent' | 'blog' | 'community' | 'ai-books' | 'bookshelf') => {
    onViewChange(view);
    setMobileOpen(false);
  };

  const navItems: { view: 'discover' | 'favorites' | 'recent' | 'blog' | 'community' | 'ai-books' | 'bookshelf'; label: string }[] = [
    { view: 'bookshelf', label: 'Bookshelf' },
    { view: 'community', label: 'Community Picks' },
    { view: 'ai-books', label: 'AI Books' },
    { view: 'blog', label: 'Blog' },
    { view: 'discover', label: 'Discover' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/95 border-b border-white/10 backdrop-blur-md" role="navigation" aria-label="Main navigation">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        <Link to="/" className="cursor-pointer" onClick={() => onViewChange('blog')} aria-label="Go to home">
          <Logo />
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-12 font-semibold uppercase text-xs tracking-widest text-white/70">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => onViewChange(item.view)}
              className={`hover:text-white transition-all duration-300 ${isHome && currentView === item.view ? 'text-white border-b-2 border-[#E60000] pb-1' : ''}`}
              aria-label={item.label}
            >
              {item.label}
            </button>
          ))}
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

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden relative p-2 text-white/70 hover:text-white transition-colors"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            <div className="w-5 h-4 flex flex-col justify-between">
              <span className={`block h-0.5 w-full bg-current transition-all duration-300 origin-center ${mobileOpen ? 'translate-y-[7px] rotate-45' : ''}`} />
              <span className={`block h-0.5 w-full bg-current transition-all duration-300 ${mobileOpen ? 'opacity-0 scale-x-0' : ''}`} />
              <span className={`block h-0.5 w-full bg-current transition-all duration-300 origin-center ${mobileOpen ? '-translate-y-[7px] -rotate-45' : ''}`} />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 top-20 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300 ${mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        aria-hidden={!mobileOpen}
      />

      {/* Mobile slide-out menu */}
      <div
        ref={menuRef}
        className={`fixed top-20 right-0 h-[calc(100dvh-5rem)] w-64 bg-black border-l border-white/10 z-50 md:hidden transition-transform duration-300 ease-out ${mobileOpen ? 'translate-x-0' : 'translate-x-full'}`}
        role="menu"
        aria-label="Mobile navigation"
      >
        <div className="flex flex-col py-6">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => handleMobileNav(item.view)}
              role="menuitem"
              className={`px-6 py-4 text-left font-semibold uppercase text-xs tracking-widest transition-all duration-200 ${
                isHome && currentView === item.view
                  ? 'text-white bg-white/5 border-l-2 border-[#E60000]'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="mx-6 my-4 border-t border-white/10" />

          <button
            onClick={() => handleMobileNav('favorites')}
            role="menuitem"
            className={`px-6 py-4 text-left font-semibold uppercase text-xs tracking-widest flex items-center gap-3 transition-all duration-200 ${
              currentView === 'favorites'
                ? 'text-white bg-white/5 border-l-2 border-[#E60000]'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <HeartIcon className="w-4 h-4" filled={currentView === 'favorites'} />
            <span>Favorites</span>
            {favoritesCount > 0 && (
              <span className="bg-[#E60000] text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold ml-auto">
                {favoritesCount}
              </span>
            )}
          </button>

          {recentlyViewedCount > 0 && (
            <button
              onClick={() => handleMobileNav('recent')}
              role="menuitem"
              className={`px-6 py-4 text-left font-semibold uppercase text-xs tracking-widest flex items-center gap-3 transition-all duration-200 ${
                currentView === 'recent'
                  ? 'text-white bg-white/5 border-l-2 border-[#E60000]'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Recent</span>
              <span className="bg-[#E60000] text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold ml-auto">
                {recentlyViewedCount > 9 ? '9+' : recentlyViewedCount}
              </span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};
