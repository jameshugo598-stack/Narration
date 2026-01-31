
import React from 'react';
import { Logo, HeartIcon } from './Icons';

interface NavbarProps {
  onViewChange: (view: 'discover' | 'favorites' | 'blog') => void;
  currentView: string;
  favoritesCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({ onViewChange, currentView, favoritesCount }) => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/95 border-b border-white/10 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        <div className="cursor-pointer" onClick={() => onViewChange('discover')}>
          <Logo />
        </div>
        
        <div className="hidden md:flex items-center gap-12 font-semibold uppercase text-xs tracking-widest text-white/70">
          <button 
            onClick={() => onViewChange('discover')}
            className={`hover:text-white transition-all duration-300 ${currentView === 'discover' ? 'text-white border-b-2 border-[#E60000] pb-1' : ''}`}
          >
            Discover
          </button>
          <button 
            onClick={() => onViewChange('blog')}
            className={`hover:text-white transition-all duration-300 ${currentView === 'blog' ? 'text-white border-b-2 border-[#E60000] pb-1' : ''}`}
          >
            Blog
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => onViewChange('favorites')}
            className={`relative p-2 transition-colors ${currentView === 'favorites' ? 'text-[#E60000]' : 'text-white/70 hover:text-[#E60000]'}`}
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
