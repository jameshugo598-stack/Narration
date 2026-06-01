
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Logo, HeartIcon } from './Icons';

interface NavbarProps {
  onViewChange: (view: 'discover' | 'favorites' | 'recent' | 'blog' | 'community' | 'sales') => void;
  currentView: string;
  favoritesCount: number;
  recentlyViewedCount?: number;
  recentNotificationCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onViewChange,
  currentView,
  favoritesCount,
  recentlyViewedCount = 0,
  recentNotificationCount = 0
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const isShelf = location.pathname === '/shelf';
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleMenuLinkClick = (view: 'discover' | 'favorites' | 'recent' | 'blog' | 'community' | 'sales') => {
    onViewChange(view);
    setIsMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/95 border-b border-white/10 backdrop-blur-md" role="navigation" aria-label="Main navigation">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        <Link to="/" className="cursor-pointer" onClick={() => handleMenuLinkClick('discover')} aria-label="Go to home">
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
          <button
            onClick={() => onViewChange('community')}
            className={`hover:text-white transition-all duration-300 ${isHome && currentView === 'community' ? 'text-white border-b-2 border-[#E60000] pb-1' : ''}`}
            aria-label="View community picks"
          >
            Community Picks
          </button>
          <button
            onClick={() => onViewChange('sales')}
            className={`hover:text-white transition-all duration-300 ${isHome && currentView === 'sales' ? 'text-white border-b-2 border-[#E60000] pb-1' : ''}`}
            aria-label="View sales"
          >
            Sales
          </button>
          <button
            onClick={() => onViewChange('blog')}
            className={`hover:text-white transition-all duration-300 ${isHome && currentView === 'blog' ? 'text-white border-b-2 border-[#E60000] pb-1' : ''}`}
            aria-label="View blog"
          >
            Blog
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => handleMenuLinkClick('recent')}
            className={`relative p-2 transition-colors ${currentView === 'recent' ? 'text-[#E60000]' : 'text-white/70 hover:text-[#E60000]'}`}
            aria-label={`View recently viewed (${recentlyViewedCount} items)`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {recentNotificationCount > 0 && (
              <span className="absolute top-1 right-1 bg-[#E60000] text-white text-[10px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center font-bold">
                {recentNotificationCount > 9 ? '9+' : recentNotificationCount}
              </span>
            )}
          </button>
          <button
            onClick={() => navigate('/shelf')}
            className={`relative p-2 transition-colors ${isShelf ? 'text-[#E60000]' : 'text-white/70 hover:text-[#E60000]'}`}
            aria-label={`View your shelf (${favoritesCount} items)`}
          >
            <HeartIcon className="w-6 h-6" filled={isShelf} />
            {favoritesCount > 0 && (
              <span className="absolute top-1 right-1 bg-[#E60000] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {favoritesCount}
              </span>
            )}
          </button>

          <div className="md:hidden">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white" aria-label="Open menu">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden bg-black/95 border-t border-white/10">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <button
              onClick={() => handleMenuLinkClick('discover')}
              className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-white/70 hover:text-white hover:bg-white/10"
              aria-label="Discover audiobooks"
            >
              Discover
            </button>
            <button
              onClick={() => handleMenuLinkClick('community')}
              className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-white/70 hover:text-white hover:bg-white/10"
              aria-label="View community picks"
            >
              Community Picks
            </button>
            <button
              onClick={() => handleMenuLinkClick('blog')}
              className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-white/70 hover:text-white hover:bg-white/10"
              aria-label="View blog"
            >
              Blog
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
