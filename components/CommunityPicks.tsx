import React, { useState, useEffect } from 'react';
import { CommunityPick } from '../types';

const COMMUNITY_PICKS: CommunityPick[] = [
  {
    id: 'dungeon-crawler-carl',
    title: 'Dungeon Crawler Carl',
    author: 'Matt Dinniman',
    narrator: 'Jeff Hays',
    quote: 'The production value is God Rank or Above.',
    hasBlogPost: true,
    blogPostId: 'god-rank-production',
    bookSearchTerm: 'Dungeon Crawler Carl Matt Dinniman audiobook',
  },
  {
    id: 'project-hail-mary',
    title: 'Project Hail Mary',
    author: 'Andy Weir',
    narrator: 'Ray Porter',
    quote: "The harmonic tones create a bond that doesn't happen in the book.",
    hasBlogPost: true,
    blogPostId: 'project-hail-mary',
    bookSearchTerm: 'Project Hail Mary Andy Weir audiobook',
  },
  {
    id: 'first-law',
    title: 'The First Law Series',
    author: 'Joe Abercrombie',
    narrator: 'Steven Pacey',
    quote: 'Everything Steven Pacey narrates is excellent. Glokta is perfect.',
    bookSearchTerm: 'The Blade Itself Joe Abercrombie audiobook',
  },
  {
    id: 'enchanted-inc',
    title: 'Enchanted, Inc.',
    author: 'Shanna Swendson',
    narrator: 'Eva Wilhelm',
    quote: 'A delightful series that more people need to hear.',
    isObscure: true,
    bookSearchTerm: 'Enchanted Inc Shanna Swendson audiobook',
  },
  {
    id: 'black-water',
    title: 'Black Water / Gilded Needles',
    author: 'Michael McDowell',
    narrator: 'Various',
    quote: 'Unbelievably good books. McDowell is a master of atmosphere.',
    isObscure: true,
    bookSearchTerm: 'Blackwater Michael McDowell audiobook',
  },
  {
    id: 'destinys-crucible',
    title: "Destiny's Crucible",
    author: 'Olan Thorenson',
    narrator: 'Nick Podehl',
    quote: "I don't see this mentioned often, but the world-building is top-tier.",
    isObscure: true,
    bookSearchTerm: "Destiny's Crucible Olan Thorenson audiobook",
  },
  {
    id: '11-22-63',
    title: '11/22/63',
    author: 'Stephen King',
    narrator: 'Craig Wasson',
    quote: 'The only one where my mind didn\'t wander. Had me ugly crying.',
    bookSearchTerm: '11/22/63 Stephen King audiobook',
  },
  {
    id: 'aubrey-maturin',
    title: 'The Aubrey Maturin Series',
    author: "Patrick O'Brian",
    narrator: 'Patrick Tull',
    quote: 'Brilliant performance. A glass of wine with you sir!',
    bookSearchTerm: 'Master and Commander Patrick O\'Brian audiobook',
  },
  {
    id: 'world-war-z',
    title: 'World War Z',
    author: 'Max Brooks',
    narrator: 'Full Cast',
    quote: 'The huge cast really helps with the switching stories and characters.',
    bookSearchTerm: 'World War Z Max Brooks audiobook',
  },
  {
    id: '14-peter-clines',
    title: '14',
    author: 'Peter Clines',
    narrator: 'Ray Porter',
    quote: 'A surprising find with low expectations and a great story.',
    bookSearchTerm: '14 Peter Clines audiobook',
  },
  {
    id: 'pillars-of-the-earth',
    title: 'Pillars of the Earth',
    author: 'Ken Follett',
    narrator: 'John Lee',
    quote: '50+ hours of insane quality. Immerses you in human history.',
    bookSearchTerm: 'Pillars of the Earth Ken Follett audiobook',
  },
];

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

  useEffect(() => {
    COMMUNITY_PICKS.forEach(async (pick) => {
      try {
        const res = await fetch(
          `https://itunes.apple.com/search?term=${encodeURIComponent(pick.bookSearchTerm)}&entity=audiobook&limit=1`
        );
        const data = await res.json();
        if (data.results && data.results.length > 0) {
          const result = data.results[0];
          setBookArt((prev) => ({
            ...prev,
            [pick.id]: {
              imageUrl: (result.artworkUrl100 || '').replace('100x100', '600x600'),
              itunesUrl: result.trackViewUrl || '',
              previewUrl: result.previewUrl || '',
            },
          }));
        }
      } catch (err) {
        console.error('Failed to fetch artwork for', pick.id, err);
      }
    });
  }, []);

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
        {COMMUNITY_PICKS.map((pick) => {
          const art = bookArt[pick.id];
          return (
            <article
              key={pick.id}
              className="group relative border border-white/5 bg-[#050505] overflow-hidden transition-all duration-500 hover:border-[#f29100]/40 hover:shadow-[0_0_30px_rgba(242,145,0,0.08)] hover:scale-[1.02]"
            >
              {/* Obscure Pick Badge */}
              {pick.isObscure && (
                <div className="absolute top-4 right-4 z-10 bg-[#f29100] text-black px-3 py-1 text-[9px] font-black uppercase tracking-widest">
                  Obscure Pick
                </div>
              )}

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

                {/* Narrator with Mic Icon */}
                <div className="flex items-center gap-2 mb-5">
                  <MicIcon className="w-3.5 h-3.5 text-[#f29100] flex-shrink-0" />
                  <span className="text-white text-xs font-black uppercase tracking-wider">
                    {pick.narrator}
                  </span>
                </div>

                {/* Reddit Sentiment Quote */}
                <div className="border-l-2 border-[#f29100]/40 pl-4 mb-6">
                  <p className="text-white/50 text-xs leading-relaxed italic">
                    {`"${pick.quote}"`}
                  </p>
                  <span className="text-white/20 text-[9px] uppercase tracking-widest font-bold mt-2 block">
                    Reddit Sentiment
                  </span>
                </div>

                {/* Action Buttons */}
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
                      onClick={() => onPreviewInDiscover(pick.bookSearchTerm)}
                      className="text-center bg-black text-white py-2 font-bold text-[9px] tracking-[0.2em] uppercase oswald hover:bg-white hover:text-black transition-all duration-300 border border-white"
                    >
                      Preview in Discover
                    </button>
                    {art?.previewUrl && (
                      <audio
                        controls
                        preload="none"
                        className="w-full h-9 opacity-90"
                        aria-label={`Preview audio for ${pick.title}`}
                      >
                        <source src={art.previewUrl} />
                      </audio>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
