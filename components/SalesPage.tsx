import React, { useState, useEffect } from 'react';
import { AUDIBLE_TAG } from '../constants';

const MOCK_SALES_DATA = [
  {
    trackId: 1001,
    artistName: 'Andy Weir',
    collectionName: 'Project Hail Mary',
    trackName: 'Project Hail Mary',
    artworkUrl100: 'https://m.media-amazon.com/images/I/51AQQ9aC9cL.jpg',
    description: 'A lone astronaut must save the earth from disaster...',
    primaryGenreName: 'Sci-Fi',
    collectionPrice: 4.99,
    currency: 'USD'
  },
  {
    trackId: 1002,
    artistName: 'Frank Herbert',
    collectionName: 'Dune',
    trackName: 'Dune',
    artworkUrl100: 'https://m.media-amazon.com/images/I/41-qX8m+DdL._SL500_.jpg',
    description: 'Set on the desert planet Arrakis...',
    primaryGenreName: 'Sci-Fi',
    collectionPrice: 5.95,
    currency: 'USD'
  }
];

export const SalesPage: React.FC = () => {
  const [salesData, setSalesData] = useState<any[]>([]);
  const [maxPriceFilter, setMaxPriceFilter] = useState<number | ''>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fetch from GitHub Actions generated JSON file
    fetch('/deals.json')
      .then(res => res.json())
      .then(data => {
        const deals = data.deals ? data.deals : Array.isArray(data) ? data : [];
        setSalesData(deals);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Failed to load deals:", err);
        setIsLoading(false);
      });
  }, []);

  const filteredDeals = maxPriceFilter === '' 
    ? salesData 
    : salesData.filter((book) => book.collectionPrice <= maxPriceFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 relative z-10 pt-28">
      <div className="flex flex-col md:flex-row items-baseline justify-between mb-12 border-b border-white/10 pb-6 gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-2 text-white oswald leading-none">
            Audible <span className="text-[#E60000]">Deals</span>
          </h1>
          <p className="text-white/50 max-w-2xl text-sm leading-relaxed uppercase tracking-wider font-semibold">
            Track daily sales and major discounts on audiobooks you want.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-white/50 text-xs font-bold uppercase tracking-widest">
            Max Price:
          </div>
          <input
            type="number"
            placeholder="$ Any"
            value={maxPriceFilter}
            onChange={(e) => setMaxPriceFilter(e.target.value ? Number(e.target.value) : '')}
            className="w-24 bg-white/5 border border-white/20 text-white px-3 py-2 text-sm outline-none focus:border-[#E60000] focus:shadow-[0_0_15px_rgba(230,0,0,0.3)] transition-all"
            min="0"
            step="0.01"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-20">
          <div className="animate-spin text-4xl mb-4 w-8 h-8 rounded-full border-2 border-white/20 border-t-[#E60000] mx-auto"></div>
          <p className="text-white/50 text-xs uppercase tracking-widest font-bold">Scanning Global Deals...</p>
        </div>
      ) : filteredDeals.length === 0 ? (
        <div className="text-center py-20 bg-black/40 border border-white/5">
          <div className="text-4xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold uppercase tracking-wider mb-2">No Deals Found</h2>
          <p className="text-white/50 max-w-md mx-auto mb-6 text-sm">
            Check back later! We refresh global sales every 12 hours.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredDeals.map((book) => {
            const amazonUrl = "https://www.amazon.com/s?k=" + encodeURIComponent(book.collectionName + ' audiobook') + "&tag=" + AUDIBLE_TAG;
            
            return (
              <div key={book.trackId} className="group relative bg-[#050505] border border-white/5 overflow-hidden transition-all duration-500 hover:border-[#E60000]/40 flex flex-col">
                <div className="relative aspect-square overflow-hidden bg-[#111]">
                  <img 
                    src={book.artworkUrl100} 
                    alt={book.collectionName}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-100"
                  />
                  <div className="absolute top-2 right-2 bg-[#E60000] text-white px-2 py-1 text-[10px] font-black tracking-widest">
                    DEAL
                  </div>
                </div>
                <div className="p-4 flex-grow flex flex-col">
                  <h3 className="font-bold text-sm tracking-wide text-white/90 line-clamp-1 mb-1" title={book.collectionName}>
                    {book.collectionName}
                  </h3>
                  <div className="text-[10px] text-white/50 uppercase tracking-widest mb-3 line-clamp-1">
                    {book.artistName}
                  </div>
                  <div className="mt-auto flex items-center justify-between">
                    <div className="text-lg font-black text-[#E60000] tracking-tighter">
                      ${book.collectionPrice}
                    </div>
                  </div>
                  <a 
                    href={amazonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 block text-center bg-white/5 text-white/70 py-2 font-bold text-[9px] tracking-[0.1em] uppercase hover:bg-[#E60000] hover:text-white transition-all duration-300 border border-white/10"
                  >
                    View on Amazon
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};