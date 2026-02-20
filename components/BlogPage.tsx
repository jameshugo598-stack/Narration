import React, { useState, useEffect } from 'react';
import { BlogPost } from '../types';
import { AUDIBLE_TAG } from '../constants';

const BLOG_POSTS: BlogPost[] = [
  {
    id: 'dungeon-crawler-carl',
    date: 'February 18, 2026',
    title: 'Why Dungeon Crawler Carl is Ruining Other Audiobooks for Me',
    body: `I finally got around to listening to Dungeon Crawler Carl after seeing it recommended in almost every corner of the community. I can honestly say that you guys didnt do it justice. Jeff Hays was insane for such a performance. I went into it being like yea, its seems liek comedy, nothing serious but man. If you need a license ino LitRPG or simply want to hear what a master of the craft can do, this series is something else.

The level of immersion here is insane too. Jeff Hays has a range that covers everything from gravelly, exhausted warriors to high-pitched, eccentric talking animals. He captures the energy of the story perfectly. This performance has effectively ruined other audiobooks for me because I now expect every narrator to bring this much life to the characters, which isnt fair but,

Here are three neat examples of why this performance stands out:

1. The Vocal Transformation of Princess Donut
One of the most impressive feats in the series is the voice of Princess Donut, the sentient cat. Jeff Hays gives her a distinct, aristocratic, and highly pampered tone that sounds nothing like his natural voice or the voice of the main character, Carl. The transition between Carl’s deep grumble and Donut’s sharp, eccentric commentary is so seamless that you will find it hard to believe there is only one person in the recording booth.

2. The Dark Humor of the System machine
The voice of the System is another highlight. The machine that runs the dungeon is presented as a sarcastic and increasingly unhinged entity with a foot fetish. Jeff Hays reads these system announcements with a perfect blend of robotic coldness and disturbing enthusiasm. This specific choice adds a layer of dark humor to the game mechanics that would likely feel flat if you were simply reading the text on a page.

3. The Intensity of the Combat Scenes
Unlike many narrators who maintain a steady pace during action, Hays ramps up the energy to match the chaos of the story. During the most intense floor battles, his voice reflects the physical strain and desperation of the characters. You can hear the breathlessness and the adrenaline in the delivery, which turns the audiobook into something that feels much more like a live-action performance.

So yeah, come at me for it but i think Jeff Hays ruined audibooks for me. In a good way.`,
    bookSearchTerm: 'Dungeon Crawler Carl audiobook',
    audibleUrl: `https://www.amazon.com/s?k=Dungeon+Crawler+Carl+audiobook&tag=${AUDIBLE_TAG}`,
  },
  {
    id: 'project-hail-mary',
    date: 'February 18, 2026',
    title: 'Project Hail Mary: Why the Audiobook is the Only Way to Experience This Story',
    body: `Many people enjoy the classic debate about whether a book or its movie adaptation is superior. Project Hail Mary is the thing in the middle where the audiobook becomes the definitive way to consume the story.

While the physical book is an excellent read, the audio version adds a literal extra dimension to the narrative. Specifically, the integration of sound design for the character Rocky creates a unique bond between the listener and the alien protagonist. This creates an emotional resonance that reminds why you choice audiobook for this one.

Ray Porter provides a performance that lifts the source material into a different league. He captures the isolation, the humour of the protagonist in a incredible way. There is a lot of talk about the upcoming film adaptation; but I dont think that a visual medium can capture the specific magic found in this audio production. The way the audio version handles the cross-species communication is a rare triumph in sound engineering.

1. The Integration of Musical Harmonics
In the physical book, the alien character Rocky speaks in musical chords that are described through text. Though text, remember that. The audiobook actually brings these sounds to life. You hear the specific chirps and melodic notes layered underneath the narrator’s voice. This actually makes the experience more immersive, as the alien’s language feels like a beautiful, auditory reality. Hearing the tones makes the communication barrier feel real and the eventual translation feel like a genuine breakthrough.

2. The Mastery of Scientific Enthusiasm
The story involves a significant amount of complex physics and biology. Ray Porter manages these technical explanations with a tone of infectious curiosity. He makes the heavy scientific dialogue sound like a natural conversation between a teacher and a student. His delivery makes sure that the technical sections feel like exciting moments of discovery rather than dry lectures.

As these two main characters learn to communicate, the audiobook reflects their growing bond through subtle vocal cues. The way the musical notes of Rocky begin to sync more fluidly with the narrator's translation mirrors the deepening trust between the two species. You can hear the relief and the warmth in the delivery as they solve problems together.

All in all, a true 4/5 performance.`,
    bookSearchTerm: 'Project Hail Mary Andy Weir',
    audibleUrl: `https://www.amazon.com/s?k=Project+Hail+Mary+audiobook&tag=${AUDIBLE_TAG}`,
  },
];

interface BookArt {
  imageUrl: string;
  itunesUrl: string;
}

export const BlogPage: React.FC = () => {
  const [bookArt, setBookArt] = useState<Record<string, BookArt>>({});
  const [expandedPosts, setExpandedPosts] = useState<Record<string, boolean>>({});

  const togglePost = (id: string) => {
    setExpandedPosts(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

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
          const isExpanded = expandedPosts[post.id];
          const paragraphs = post.body.split('\n\n');
          const firstParagraph = paragraphs[0];

          return (
            <article
              key={post.id}
              onClick={() => !isExpanded && togglePost(post.id)}
              className={`group border border-white/5 bg-[#050505] overflow-hidden transition-all duration-500 hover:border-[#E60000]/30 hover:shadow-[0_0_40px_rgba(230,0,0,0.06)] ${!isExpanded ? 'cursor-pointer' : ''}`}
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
                <div className="p-8 md:p-10 flex flex-col flex-grow relative">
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

                  <div className={`relative transition-all duration-500 ${!isExpanded ? 'max-h-24 overflow-hidden' : ''}`}>
                    <div className="text-white/60 text-sm leading-relaxed font-medium whitespace-pre-line">
                      {isExpanded ? post.body : firstParagraph}
                    </div>

                    {!isExpanded && (
                      <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#050505] to-transparent pointer-events-none" />
                    )}
                  </div>

                  {isExpanded && (
                    <div className="mt-8 pt-8 border-t border-white/5 flex flex-col gap-6">
                      <div className="grid grid-cols-2 gap-2 max-w-xs">
                        {post.audibleUrl && (
                          <a
                            href={post.audibleUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-center bg-black/40 text-white py-2.5 font-bold text-[9px] tracking-[0.1em] uppercase oswald hover:bg-white/10 transition-all duration-300 border border-white/10"
                          >
                            Audible
                          </a>
                        )}
                        {art?.itunesUrl && (
                          <a
                            href={art.itunesUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-center bg-black/40 text-white py-2.5 font-bold text-[9px] tracking-[0.1em] uppercase oswald hover:bg-white/10 transition-all duration-300 border border-white/10"
                          >
                            iTunes
                          </a>
                        )}
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePost(post.id);
                        }}
                        className="text-left text-[#E60000] text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors duration-300"
                      >
                        ← Show Less
                      </button>
                    </div>
                  )}

                  {!isExpanded && (
                    <div className="mt-4 text-[#E60000] text-[10px] font-bold uppercase tracking-widest group-hover:translate-x-1 transition-transform duration-300">
                      Read More →
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
