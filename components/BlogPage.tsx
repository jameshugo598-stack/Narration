import React, { useState, useEffect } from 'react';
import { BlogPost } from '../types';
import { AUDIBLE_TAG } from '../constants';

const BLOG_POSTS: BlogPost[] = [
  {
    id: 'project-hail-mary',
    date: 'February 18, 2026',
    title: 'Project Hail Mary: Why the Audiobook is the Only Way to Experience This Story',
    body: `We often debate "Book vs. Movie," but Project Hail Mary is just for audiobooks. Not to say you shouldnt read the book but man. The audiobook just adds a literal extra dimension to the story. Specifically the harmonic tones of the character Rocky. Hearing those musical notes blended with the translation creates a bond with the character that simply doesn't happen in the book. IDK if the movie will do it justice. Amazing`,
    bookSearchTerm: 'Project Hail Mary Andy Weir audiobook',
    audibleUrl: `https://www.amazon.com/s?k=Project+Hail+Mary+audiobook&tag=${AUDIBLE_TAG}`,
  },
  {
    id: 'god-rank-production',
    date: 'February 12, 2026',
    title: 'Why Dungeon Crawler Carl is Ruining Other Audiobooks for Me',
    body: `I finally got around to Dungeon Crawler Carl, and man, Jeff Hays is insane; his performance is insane. You would think there was a full cast, only to find out it's one guy perfectly mimicking voices like Princess Donut. It's a wild read. If you ever wanted a reason to read or listen to the book or just Jeff Hays in general. Start here.`,
    bookSearchTerm: 'Dungeon Crawler Carl audiobook',
    audibleUrl: `https://www.amazon.com/s?k=Dungeon+Crawler+Carl+audiobook&tag=${AUDIBLE_TAG}`,
  },
];

interface BookArt {
  imageUrl: string;
  itunesUrl: string;
}

export const BlogPage: React.FC = () => {
  const [bookArt, setBookArt] = useState<Record<string, BookArt>>({});

  useEffect(() => {
    BLOG_POSTS.forEach(async (post) => {
      if (!post.bookSearchTerm) return;
      try {
        const res = await fetch(
          `https://itunes.apple.com/search?term=${encodeURIComponent(post.bookSearchTerm)}&entity=audiobook&limit=1`
        );
        const data = await res.json();
        if (data.results && data.results.length > 0) {
          const result = data.results[0];
          setBookArt((prev) => ({
            ...prev,
            [post.id]: {
              imageUrl: (result.artworkUrl100 || '').replace('100x100', '600x600'),
              itunesUrl: result.trackViewUrl || '',
            },
          }));
        }
      } catch (err) {
        console.error('Failed to fetch artwork for', post.id, err);
      }
    });
  }, []);

  return (
    <div className="pt-32 pb-20 px-4 max-w-4xl mx-auto">
      <div className="mb-16 border-l-4 border-[#E60000] pl-6">
        <h2 className="text-3xl font-black uppercase oswald tracking-tighter text-white">
          The Blog
        </h2>
        <p className="text-white/40 text-xs uppercase tracking-[0.3em] mt-1 font-bold">
          Dispatches from the Noir Engine
        </p>
      </div>

      <div className="flex flex-col gap-16">
        {BLOG_POSTS.map((post) => {
          const art = bookArt[post.id];
          return (
            <article
              key={post.id}
              className="group border border-white/5 bg-[#050505] overflow-hidden transition-all duration-500 hover:border-[#E60000]/30 hover:shadow-[0_0_40px_rgba(230,0,0,0.06)]"
            >
              <div className="flex flex-col md:flex-row">
                {/* Book Cover */}
                <div className="relative w-full md:w-64 flex-shrink-0 aspect-square md:aspect-auto overflow-hidden bg-[#0a0a0a]">
                  {art?.imageUrl ? (
                    <img
                      src={art.imageUrl}
                      alt={post.title}
                      className="w-full h-full object-cover grayscale-[15%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full min-h-[256px] bg-[#0a0a0a] animate-pulse" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-black/40" />
                </div>

                {/* Content */}
                <div className="p-8 md:p-10 flex flex-col flex-grow">
                  <div className="flex items-center gap-4 mb-5">
                    <span className="bg-[#E60000] text-white px-3 py-1 text-[9px] font-black uppercase tracking-widest">
                      Blog
                    </span>
                    <time className="text-white/30 text-[10px] font-bold uppercase tracking-widest">
                      {post.date}
                    </time>
                  </div>

                  <h3 className="text-xl md:text-2xl font-black uppercase oswald tracking-tight text-white group-hover:text-[#E60000] transition-colors duration-300 mb-5 leading-tight text-balance">
                    {post.title}
                  </h3>

                  <div className="w-12 h-[2px] bg-[#E60000]/40 mb-5" />

                  <p className="text-white/60 text-sm leading-relaxed font-medium mb-8">
                    {post.body}
                  </p>

                  {/* Action Buttons - BookCard style */}
                  <div className="mt-auto grid grid-cols-2 gap-2 max-w-xs">
                    {post.audibleUrl && (
                      <a
                        href={post.audibleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-center bg-white text-black py-2.5 font-bold text-[9px] tracking-[0.2em] uppercase oswald hover:bg-[#E60000] hover:text-white transition-all duration-300 border border-white"
                      >
                        Audible
                      </a>
                    )}
                    {art?.itunesUrl && (
                      <a
                        href={art.itunesUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-center bg-black/40 text-white py-2.5 font-bold text-[9px] tracking-[0.2em] uppercase oswald hover:bg-white/10 transition-all duration-300 border border-white/10"
                      >
                        iTunes
                      </a>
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
