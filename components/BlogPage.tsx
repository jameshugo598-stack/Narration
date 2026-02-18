import React from 'react';
import { BlogPost } from '../types';

const BLOG_POSTS: BlogPost[] = [
  {
    id: 'god-rank-production',
    date: 'February 12, 2026',
    title: 'Why Dungeon Crawler Carl is Ruining Other Audiobooks for Me',
    body: `I finally got around to Dungeon Crawler Carl, and man, Jeff Hays is insane — his performance is insane. You would think there was a full cast, only to find out it's one guy perfectly mimicking voices like Princess Donut. It's a wild read. If you ever wanted a reason to read or listen to the book, or just Jeff Hays in general, start here.`,
  },
];

export const BlogPage: React.FC = () => {
  return (
    <div className="pt-32 pb-20 px-4 max-w-3xl mx-auto">
      <div className="mb-16 border-l-4 border-[#E60000] pl-6">
        <h2 className="text-3xl font-black uppercase oswald tracking-tighter text-white">
          The Blog
        </h2>
        <p className="text-white/40 text-xs uppercase tracking-[0.3em] mt-1 font-bold">
          Dispatches from the Noir Engine
        </p>
      </div>

      <div className="flex flex-col gap-16">
        {BLOG_POSTS.map((post) => (
          <article
            key={post.id}
            className="group border border-white/5 bg-[#050505] p-8 md:p-10 transition-all duration-500 hover:border-[#E60000]/30 hover:shadow-[0_0_40px_rgba(230,0,0,0.06)]"
          >
            <div className="flex items-center gap-4 mb-6">
              <span className="bg-[#E60000] text-white px-3 py-1 text-[9px] font-black uppercase tracking-widest">
                Blog
              </span>
              <time className="text-white/30 text-[10px] font-bold uppercase tracking-widest">
                {post.date}
              </time>
            </div>

            <h3 className="text-xl md:text-2xl font-black uppercase oswald tracking-tight text-white group-hover:text-[#E60000] transition-colors duration-300 mb-6 leading-tight text-balance">
              {post.title}
            </h3>

            <div className="w-12 h-[2px] bg-[#E60000]/40 mb-6" />

            <p className="text-white/60 text-sm leading-relaxed font-medium">
              {post.body}
            </p>
          </article>
        ))}
      </div>

      {BLOG_POSTS.length === 0 && (
        <div className="text-center py-20 border border-white/5 bg-[#050505]">
          <p className="text-white/20 text-xs uppercase tracking-[0.2em] font-bold">
            No dispatches yet. Check back soon.
          </p>
        </div>
      )}
    </div>
  );
};
