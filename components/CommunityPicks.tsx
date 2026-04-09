import React, { useState, useEffect } from 'react';
import { CommunityPick, Audiobook } from '../types';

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
  { title: 'The Fold', author: 'Peter Clines', narrator: 'Ray Porter', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Fold Peter Clines audiobook' },
  { title: 'The Golem and the Jinni', author: 'Helene Wecker', narrator: 'George Guidall', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Golem and the Jinni Helene Wecker audiobook' },
  { title: 'The Lies of Locke Lamora', author: 'Scott Lynch', narrator: 'Michael Page', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Lies of Locke Lamora Scott Lynch audiobook' },
  { title: 'The Martian', author: 'Andy Weir', narrator: 'R.C. Bray', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Martian Andy Weir audiobook' },
  { title: 'The Name of the Wind', author: 'Patrick Rothfuss', narrator: 'Nick Podehl', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Name of the Wind Patrick Rothfuss audiobook' },
  { title: 'The Prince of Tides', author: 'Pat Conroy', narrator: 'Frank Muller', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Prince of Tides Pat Conroy audiobook' },
  { title: 'The Song of Achilles', author: 'Madeline Miller', narrator: 'Frazer Douglas', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Song of Achilles Madeline Miller audiobook' },
  { title: 'The Stand', author: 'Stephen King', narrator: 'Grover Gardner', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Stand Stephen King audiobook' },
  { title: 'The Wizard of Oz', author: 'L. Frank Baum', narrator: 'Anne Hathaway', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Wizard of Oz L Frank Baum audiobook' },
  { title: 'Tom Lake', author: 'Ann Patchett', narrator: 'Meryl Streep', quote: 'A community favorite recommendation.', bookSearchTerm: 'Tom Lake Ann Patchett audiobook' },
  { title: 'Treasure Island', author: 'Robert Louis Stevenson', narrator: 'Michael Page', quote: 'A community favorite recommendation.', bookSearchTerm: 'Treasure Island Robert Louis Stevenson audiobook' },
  { title: 'Wolf Hall', author: 'Hilary Mantel', narrator: 'Simon Slater', quote: 'A community favorite recommendation.', bookSearchTerm: 'Wolf Hall Hilary Mantel audiobook' },
  { title: 'World War Z', author: 'Max Brooks', narrator: 'Full voice cast', quote: 'A community favorite recommendation.', bookSearchTerm: 'World War Z Max Brooks audiobook' },
  { title: 'Agatha Raisin Series', author: 'M.C. Beaton', narrator: 'Penelope Keith', quote: 'A community favorite recommendation.', bookSearchTerm: 'Agatha Raisin Series M.C. Beaton audiobook' },
  { title: 'Aubrey-Maturin Series', author: "Patrick O'Brian", narrator: 'Patrick Tull', quote: 'A community favorite recommendation.', bookSearchTerm: 'Master and Commander HMS Surprise Patrick O\'Brian audiobook' },
  { title: 'Azarinth Healer', author: 'Rhaegar', narrator: 'Andrea Parsneau', quote: 'A community favorite recommendation.', bookSearchTerm: 'Azarinth Healer Rhaegar audiobook' },
  { title: 'Black Water: The Complete Series', author: 'Michael McDowell', narrator: 'Various', quote: 'A community favorite recommendation.', bookSearchTerm: 'Black Water The Complete Series Michael McDowell audiobook' },
  { title: 'Bobiverse Series', author: 'Dennis E. Taylor', narrator: 'Ray Porter', quote: 'A community favorite recommendation.', bookSearchTerm: 'Bobiverse Series Dennis E. Taylor audiobook' },
  { title: 'Brandon Sanderson Books (Stormlight Archive)', author: 'Brandon Sanderson', narrator: 'Michael Kramer / Kate Reading', quote: 'A community favorite recommendation.', bookSearchTerm: 'Stormlight Archive Brandon Sanderson audiobook' },
  { title: 'Breeds Series', author: 'Keith C. Blackmore', narrator: 'Various', quote: 'A community favorite recommendation.', bookSearchTerm: 'Breeds Series Keith C. Blackmore audiobook' },
  { title: 'Cradle Series', author: 'Will Wight', narrator: 'Travis Baldree', quote: 'A community favorite recommendation.', bookSearchTerm: 'Cradle Series Will Wight audiobook' },
  { title: 'Cormac McCarthy Books', author: 'Cormac McCarthy', narrator: 'Frank Muller', quote: 'A community favorite recommendation.', bookSearchTerm: 'Cormac McCarthy Frank Muller audiobook' },
  { title: 'Destiny’s Crucible Series', author: 'Olan Thorenson', narrator: 'Nick Podehl', quote: 'A community favorite recommendation.', bookSearchTerm: 'Cast Under an Alien Sun Olan Thorenson audiobook' },
  { title: 'Dungeon Crawler Carl Series', author: 'Matt Dinniman', narrator: 'Jeff Hays', quote: 'A community favorite recommendation.', hasBlogPost: true, blogPostId: 'god-rank-production', bookSearchTerm: 'Dungeon Crawler Carl Matt Dinniman audiobook' },
  { title: 'Enchanted, Inc. Series', author: 'Shanna Swendson', narrator: 'Eva Wilhelm', quote: 'A community favorite recommendation.', bookSearchTerm: 'Enchanted Inc Series Shanna Swendson audiobook' },
  { title: 'First Law Series', author: 'Joe Abercrombie', narrator: 'Steven Pacey', quote: 'A community favorite recommendation.', bookSearchTerm: 'Best Served Cold The Devils Joe Abercrombie audiobook' },
  { title: 'Harry Potter Series', author: 'J.K. Rowling', narrator: 'Stephen Fry / Jim Dale', quote: 'A community favorite recommendation.', bookSearchTerm: 'Harry Potter Series J.K. Rowling audiobook' },
  { title: 'Hyperion Cantos', author: 'Dan Simmons', narrator: 'Full Cast', quote: 'A community favorite recommendation.', bookSearchTerm: 'Hyperion Cantos Dan Simmons audiobook' },
  { title: 'Lonesome Dove Series', author: 'Larry McMurtry', narrator: 'Will Patton', quote: 'A community favorite recommendation.', bookSearchTerm: 'Lonesome Dove Series Larry McMurtry audiobook' },
  { title: 'Mountain Man Series', author: 'Keith C. Blackmore', narrator: 'Various', quote: 'A community favorite recommendation.', bookSearchTerm: 'Mountain Man Series Keith C. Blackmore audiobook' },
  { title: 'Night Watch (Discworld)', author: 'Terry Pratchett', narrator: 'Stephen Briggs', quote: 'A community favorite recommendation.', bookSearchTerm: 'Night Watch Discworld Terry Pratchett audiobook' },
  { title: 'Pandora’s Star (Commonwealth Saga)', author: 'Peter F. Hamilton', narrator: 'John Lee', quote: 'A community favorite recommendation.', bookSearchTerm: 'Pandora\'s Star Peter F. Hamilton audiobook' },
  { title: 'Pillars of the Earth (Kingsbridge Series)', author: 'Ken Follett', narrator: 'John Lee', quote: 'A community favorite recommendation.', bookSearchTerm: 'Pillars of the Earth Ken Follett audiobook' },
  { title: 'Red Rising Series', author: 'Pierce Brown', narrator: 'Tim Gerard Reynolds', quote: 'A community favorite recommendation.', bookSearchTerm: 'Red Rising Series Pierce Brown audiobook' },
  { title: 'Sherlock Holmes Collection', author: 'Arthur Conan Doyle', narrator: 'Stephen Fry', quote: 'A community favorite recommendation.', bookSearchTerm: 'Sherlock Holmes Collection Arthur Conan Doyle audiobook' },
  { title: 'Sun Eater Series', author: 'Christopher Ruocchio', narrator: 'Samuel Roukin', quote: 'A community favorite recommendation.', bookSearchTerm: 'Sun Eater Series Christopher Ruocchio audiobook' },
  { title: 'Sword Art Online Series', author: 'Reki Kawahara', narrator: 'Bryce Papenbrook / Cherami Leigh', quote: 'A community favorite recommendation.', bookSearchTerm: 'Sword Art Online Series audiobook' },
  { title: "The Chronicles of St Mary's Series", author: 'Jodi Taylor', narrator: 'Zara Ramm', quote: 'A community favorite recommendation.', bookSearchTerm: "The Chronicles of St Mary's Series Jodi Taylor audiobook" },
  { title: 'The Dark Tower Series', author: 'Stephen King', narrator: 'Frank Muller', quote: 'A community favorite recommendation.', bookSearchTerm: 'Wizard and Glass Stephen King audiobook' },
  { title: 'The Dresden Files Series', author: 'Jim Butcher', narrator: 'James Marsters', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Dresden Files Changes Battleground Jim Butcher audiobook' },
  { title: 'The Expanse Series', author: 'James S.A. Corey', narrator: 'Jefferson Mays', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Expanse Series James S.A. Corey audiobook' },
  { title: 'The Lord of the Rings Series', author: 'J.R.R. Tolkien', narrator: 'Andy Serkis / Rob Inglis', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Lord of the Rings Series J.R.R. Tolkien audiobook' },
  { title: 'The Riyria Chronicles', author: 'Michael J. Sullivan', narrator: 'Tim Gerard Reynolds', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Riyria Chronicles Michael J. Sullivan audiobook' },
  { title: 'The Silo Series (Wool / Shift / Dust)', author: 'Hugh Howey', narrator: 'Edoardo Ballerini', quote: 'A community favorite recommendation.', bookSearchTerm: 'Wool Shift Dust Hugh Howey audiobook' },
  { title: 'The Terminal List Series', author: 'Jack Carr', narrator: 'Ray Porter', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Terminal List Series Jack Carr audiobook' },
  { title: 'The Wandering Inn', author: 'pirateaba', narrator: 'Andrea Parsneau', quote: 'A community favorite recommendation.', bookSearchTerm: 'The Wandering Inn pirateaba audiobook' },
];

const COMMUNITY_PICKS: CommunityPick[] = RAW_COMMUNITY_PICKS.map((pick, index) => ({
  ...pick,
  id: `community-pick-${index + 1}`,
})).slice(0, 20);

interface BookArt {
  imageUrl: string;
  itunesUrl: string;
  previewUrl?: string;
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
  const [trendingBooks, setTrendingBooks] = useState<Audiobook[]>([]);
  const [isLoadingTrending, setIsLoadingTrending] = useState(true);

  // Fetch trending audiobooks from iTunes
  useEffect(() => {
    const fetchTrending = async () => {
      setIsLoadingTrending(true);
      try {
        // Fetch popular/trending audiobooks using common search terms
        const searches = ['bestseller audiobook 2024', 'new release audiobook', 'top rated audiobook'];
        const results = await Promise.all(
          searches.map(async (term) => {
            const res = await fetch(
              `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=audiobook&limit=8`
            );
            const data = await res.json();
            return data.results || [];
          })
        );
        
        // Flatten, dedupe by collectionId, and take top 12
        const allBooks = results.flat();
        const seen = new Set<number>();
        const unique: Audiobook[] = [];
        for (const r of allBooks) {
          if (!seen.has(r.collectionId)) {
            seen.add(r.collectionId);
            unique.push({
              collectionId: r.collectionId,
              artistName: r.artistName,
              collectionName: r.trackName || r.collectionName,
              artworkUrl100: r.artworkUrl100 ? r.artworkUrl100.replace('100x100', '600x600') : '',
              previewUrl: r.previewUrl,
              primaryGenreName: r.primaryGenreName,
              trackViewUrl: r.trackViewUrl,
              description: r.description
            });
          }
          if (unique.length >= 12) break;
        }
        setTrendingBooks(unique);
      } catch (err) {
        console.error('Failed to fetch trending books:', err);
      } finally {
        setIsLoadingTrending(false);
      }
    };
    
    fetchTrending();
  }, []);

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
                    previewUrl: result.previewUrl || '',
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
          const validUpdates = updates.filter((u): u is { id: string; art: BookArt } => Boolean(u));
          if (validUpdates.length > 0) {
            setBookArt((prev) => {
              const next = { ...prev };
              validUpdates.forEach(({ id, art }) => {
                next[id] = art;
              });
              return next;
            });
          }
        }
      } catch (err) {
        console.error('Failed to fetch community metadata batch', err);
      } finally {
        if (!cancelled) setIsLoadingMore(false);
      }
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
                    href={`https://www.audible.com/search?keywords=${encodeURIComponent(pick.title + ' ' + pick.author)}`}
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
                  <div className="grid grid-cols-1 gap-2">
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
                      onClick={() => onPreviewInDiscover(`${pick.title} ${pick.author}`)}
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

      {/* Trending on iTunes Section */}
      <div className="mt-24 mb-16 border-l-4 border-[#E60000] pl-6">
        <h2 className="text-3xl font-black uppercase oswald tracking-tighter text-white">
          Trending on iTunes
        </h2>
        <p className="text-white/40 text-xs uppercase tracking-[0.3em] mt-1 font-bold">
          Popular Audiobooks Right Now
        </p>
      </div>

      {isLoadingTrending ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="aspect-square bg-[#0a0a0a] animate-pulse rounded" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {trendingBooks.map((book) => (
            <article
              key={book.collectionId}
              className="group relative aspect-square overflow-hidden bg-[#0a0a0a] rounded border border-white/5 hover:border-[#f29100]/40 transition-all duration-300 hover:scale-[1.02]"
            >
              {book.artworkUrl100 ? (
                <img
                  src={book.artworkUrl100}
                  alt={`${book.collectionName} cover`}
                  className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                  loading="lazy"
                  crossOrigin="anonymous"
                />
              ) : (
                <div className="w-full h-full bg-[#0a0a0a]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <h3 className="text-white text-xs font-bold leading-tight mb-1 line-clamp-2">
                  {book.collectionName}
                </h3>
                <p className="text-white/60 text-[10px] mb-2 line-clamp-1">{book.artistName}</p>
                <div className="flex gap-1">
                  <a
                    href={`https://www.audible.com/search?keywords=${encodeURIComponent(book.collectionName + ' ' + book.artistName)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 text-center bg-[#f29100] text-black py-1.5 font-black text-[8px] tracking-wider uppercase hover:bg-[#ffc46b] transition-colors"
                  >
                    Audible
                  </a>
                  {book.trackViewUrl && (
                    <a
                      href={book.trackViewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 text-center bg-white/10 text-white py-1.5 font-bold text-[8px] tracking-wider uppercase hover:bg-white/20 transition-colors"
                    >
                      iTunes
                    </a>
                  )}
                </div>
              </div>
              {book.primaryGenreName && (
                <span className="absolute top-2 left-2 bg-black/70 text-white/70 text-[8px] font-bold uppercase tracking-wider px-2 py-1 rounded">
                  {book.primaryGenreName}
                </span>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
