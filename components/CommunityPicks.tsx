import React, { useState, useEffect } from 'react';
import { CommunityPick } from '../types';

const INITIAL_VISIBLE = 10;
const VISIBLE_STEP = 10;
const FETCH_BATCH_SIZE = 20;

type RawCommunityPick = Omit<CommunityPick, 'id'>;

const RAW_COMMUNITY_PICKS: RawCommunityPick[] = [
  { title: '11/22/63', author: 'Stephen King', narrator: 'Craig Wasson', quote: 'A community favorite recommendation.', bookSearchTerm: '11/22/63 Stephen King audiobook' },
  { title: '14', author: 'Peter Clines', narrator: 'Ray Porter', quote: 'A community favorite recommendation.', bookSearchTerm: '14 Peter Clines audiobook' },
  { title: 'As You Wish: Inconceivable Tales from the Making of The Princess Bride', author: 'Cary Elwes', narrator: 'Cary Elwes / Cast', quote: 'A community favorite recommendation.', bookSearchTerm: 'As You Wish Cary Elwes audiobook' },
  { title: 'Beach Music', author: 'Pat Conroy', narrator: 'Frank Muller', quote: 'A community favorite recommendation.', bookSearchTerm: 'Beach Music Pat Conroy audiobook' },
  { title: 'Cien Años de Soledad (One Hundred Years of Solitude)', author: 'Gabriel García Márquez', narrator: 'Various', quote: 'A community favorite recommendation.', bookSearchTerm: 'Cien Años de Soledad Gabriel Garcia Marquez audiobook' },
  { title: 'Demon Copperhead', author: 'Barbara Kingsolver', narrator: 'Charlie Thurston', quote: 'A community favorite recommendation.', bookSearchTerm: 'Demon Copperhead Barbara Kingsolver audiobook' },
  { title: 'Diary of a Mad Diva', author: 'Joan Rivers', narrator: 'Joan Rivers', quote: 'A community favorite recommendation.', bookSearchTerm: 'Diary of a Mad Diva Joan Rivers audiobook' },
  { title: 'Gilded Needles', author: 'Michael McDowell', narrator: 'Various', quote: 'A community favorite recommendation.', bookSearchTerm: 'Gilded Needles Michael McDowell audiobook' },
  { title: 'IT', author: 'Stephen King', narrator: 'Steven Weber', quote: 'A community favorite recommendation.', bookSearchTerm: 'IT Stephen King audiobook' },
  { title: 'Matterhorn', author: 'Karl Marlantes', narrator: 'Balki Bartokomous', quote: 'A community favorite recommendation.', bookSearchTerm: 'Matterhorn Karl Marlantes audiobook' },
  { title: 'Perfume: The Story of a Murderer', author: 'Patrick Süskind', narrator: 'Sean Barrett', quote: 'A community favorite recommendation.', bookSearchTerm: 'Perfume The Story of a Murderer Patrick Suskind audiobook' },
  { title: 'Pride and Prejudice', author: 'Jane Austen', narrator: 'Rosamund Pike', quote: 'A community favorite recommendation.', bookSearchTerm: 'Pride and Prejudice Jane Austen Rosamund Pike audiobook' },
  { title: 'Project Hail Mary', author: 'Andy Weir', narrator: 'Ray Porter', quote: 'A community favorite recommendation.', hasBlogPost: true, blogPostId: 'project-hail-mary', bookSearchTerm: 'Project Hail Mary Andy Weir audiobook' },
  { title: 'Ready Player One', author: 'Ernest Cline', narrator: 'Wil Wheaton', quote: 'A community favorite recommendation.', bookSearchTerm: 'Ready Player One Ernest Cline audiobook' },
  { title: 'Remarkably Bright Creatures', author: 'Shelby Van Pelt', narrator: 'Marin Ireland / Michael Urie', quote: 'A community favorite recommendation.', bookSearchTerm: 'Remarkably Bright Creatures Shelby Van Pelt audiobook' },
  { title: 'Sense and Sensibility', author: 'Jane Austen', narrator: 'Rosamund Pike', quote: 'A community favorite recommendation.', bookSearchTerm: 'Sense and Sensibility Jane Austen Rosamund Pike audiobook' },
  { title: 'Theo of Golden', author: 'Allen L. Scarbrough', narrator: 'Various', quote: 'A community favorite recommendation.', bookSearchTerm: 'Theo of Golden Allen L. Scarbrough audiobook' },
  { title: 'The Blacktongue Thief', author: 'Christopher Buehlman', narrator: 'Christopher Buehlman', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Blacktongue Thief Christopher Buehlman audiobook' },
  { title: 'The Company', author: 'Robert Littell', narrator: 'Scott Brick', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Company Robert Littell audiobook' },
];

const COMMUNITY_PICKS: CommunityPick[] = RAW_COMMUNITY_PICKS.map((pick, index) => ({
  ...pick,
  id: `community-pick-${index + 1}`,
}));

interface BookArt {
  imageUrl: string;
  itunesUrl: string;
}

const MicIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-14 0m14 0a7 7 0 00-14 0m14 0v1a7 7 0 01-14 0v-1m7 8v4m-4 0h8M12 1a3 3 0 00-3 3v7a3 3 0 006 0V4a3 3 0 00-3-3z" />
  </svg>
);

interface CommunityPicksProps {
  onNavigateToBlog: () => void;
  onPreviewInDiscover: (query: string) => void;
}

export const CommunityPicks: React.FC<CommunityPicksProps> = ({ onNavigateToBlog, onPreviewInDiscover }) => {
  const [bookArt, setBookArt] = useState<Record<string, BookArt>>({});
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const [loadedCount, setLoadedCount] = useState(Math.min(FETCH_BATCH_SIZE, COMMUNITY_PICKS.length));
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const picksToFetch = COMMUNITY_PICKS
      .slice(0, loadedCount)
      .filter((pick) => !bookArt[pick.id]);

    if (picksToFetch.length === 0) return;

    const fetchBatch = async () => {
      setIsLoadingMore(true);
      try {
        const updates = await Promise.all(
          picksToFetch.map(async (pick) => {
            try {
              const res = await fetch(
                `https://itunes.apple.com/search?term=${encodeURIComponent(pick.bookSearchTerm)}&entity=audiobook&limit=1`
              );
              const data = await res.json();
              if (data.results && data.results.length > 0) {
                const result = data.results[0];
                return {
                  id: pick.id,
                  art: {
                    imageUrl: (result.artworkUrl100 || '').replace('100x100', '600x600'),
                    itunesUrl: result.trackViewUrl || '',
                  },
                };
              }
            } catch (err) {
              console.error('Failed to fetch artwork for', pick.id, err);
            }
            return null;
          })
        );

        if (!cancelled) {
          setBookArt((prev) => {
            const next = { ...prev };
            updates.forEach((item) => {
              if (item) next[item.id] = item.art;
            });
            return next;
          });
        }
      } catch (err) {
        console.error('Failed to fetch community metadata batch', err);
      }

      if (!cancelled) setIsLoadingMore(false);
    };

    fetchBatch();

    return () => {
      cancelled = true;
    };
  }, [loadedCount, bookArt]);

  const displayedPicks = COMMUNITY_PICKS.slice(0, visibleCount);
  const hasMore = visibleCount < COMMUNITY_PICKS.length;

  const handleViewMore = () => {
    const nextVisible = Math.min(visibleCount + VISIBLE_STEP, COMMUNITY_PICKS.length);
    setVisibleCount(nextVisible);

    if (nextVisible > loadedCount) {
      setLoadedCount(Math.min(loadedCount + FETCH_BATCH_SIZE, COMMUNITY_PICKS.length));
    }
  };

  return (
    <div className="pt-32 pb-20 px-4 max-w-7xl mx-auto">
      <div className="mb-16 border-l-4 border-[#E60000] pl-6">
        <h2 className="text-3xl font-black uppercase oswald tracking-tighter text-white">
          Community Picks
        </h2>
        <p className="text-white/40 text-xs uppercase tracking-[0.3em] mt-1 font-bold">
          Curated from the Trenches of Reddit
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {displayedPicks.map((pick) => {
          const art = bookArt[pick.id];
          return (
            <article
              key={pick.id}
              className="group relative border border-white/5 bg-[#050505] overflow-hidden transition-all duration-500 hover:border-[#f29100]/40 hover:shadow-[0_0_30px_rgba(242,145,0,0.08)] hover:scale-[1.02]"
            >
              {/* Cover Art */}
              <div className="relative w-full aspect-square overflow-hidden bg-[#0a0a0a]">
                {art?.imageUrl ? (
                  <img
                    src={art.imageUrl}
                    alt={`${pick.title} cover art`}
                    className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                    loading="lazy"
                    crossOrigin="anonymous"
                  />
                ) : (
                  <div className="w-full h-full bg-[#0a0a0a] animate-pulse" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
              </div>

              {/* Content */}
              <div className="p-6">
                <h3 className="text-lg font-black uppercase oswald tracking-tight text-white group-hover:text-[#f29100] transition-colors duration-300 leading-tight mb-1 text-balance">
                  {pick.title}
                </h3>

                <p className="text-white/50 text-xs font-bold uppercase tracking-wider mb-3">
                  {pick.author}
                </p>

                <div className="flex items-center gap-2 mb-5">
                  <MicIcon className="w-3.5 h-3.5 text-[#f29100] flex-shrink-0" />
                  <span className="text-white text-xs font-black uppercase tracking-wider">
                    {pick.narrator}
                  </span>
                </div>

                <div className="border-l-2 border-[#f29100]/40 pl-4 mb-6">
                  <p className="text-white/50 text-xs leading-relaxed italic">
                    {`"${pick.quote}"`}
                  </p>
                  <span className="text-white/20 text-[9px] uppercase tracking-widest font-bold mt-2 block">
                    Reddit Sentiment
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  <a
                    href={`https://www.audible.com/search?keywords=${encodeURIComponent(`${pick.title} ${pick.author}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full text-center bg-[#f29100] text-black py-2.5 font-black text-[10px] tracking-[0.24em] uppercase oswald hover:bg-[#ffc46b] transition-all duration-300 border border-[#f29100] shadow-[0_0_20px_rgba(242,145,0,0.35)]"
                  >
                    Audible
                  </a>
                  {pick.hasBlogPost && (
                    <button
                      onClick={() => onNavigateToBlog()}
                      className="w-full text-center bg-white text-black py-2.5 font-bold text-[9px] tracking-[0.2em] uppercase oswald hover:bg-black hover:text-white transition-all duration-300 border border-white"
                    >
                      Read Our Take
                    </button>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    {art?.itunesUrl && (
                      <a
                        href={art.itunesUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-center bg-black/40 text-white py-2 font-bold text-[9px] tracking-[0.2em] uppercase oswald hover:bg-white/10 transition-all duration-300 border border-white/10"
                      >
                        iTunes
                      </a>
                    )}
                    <button
                      onClick={() => onPreviewInDiscover(pick.bookSearchTerm)}
                      className="text-center bg-black text-white py-2 font-bold text-[9px] tracking-[0.2em] uppercase oswald hover:bg-white hover:text-black transition-all duration-300 border border-white"
                    >
                      Preview in Discover
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {hasMore && (
        <div className="mt-10 flex flex-col items-center gap-3">
          <button
            onClick={handleViewMore}
            className="bg-transparent text-white border border-white/20 hover:border-[#f29100] hover:text-[#f29100] px-8 py-3 font-black text-[10px] tracking-[0.25em] uppercase transition-all duration-300"
          >
            View More
          </button>
          <p className="text-white/30 text-[10px] font-bold uppercase tracking-[0.2em]">
            Showing {visibleCount} of {COMMUNITY_PICKS.length}
            {isLoadingMore ? ' • Loading more metadata…' : ''}
          </p>
        </div>
      )}
    </div>
  );
};
