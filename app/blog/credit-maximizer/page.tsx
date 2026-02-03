
import React from 'react';
import { Link } from 'react-router-dom';

const CreditMaximizerPage: React.FC = () => {
    return (
        <div className="min-h-screen bg-[#050505] text-[#E0E0E0] selection:bg-[#FF0000] selection:text-white">
            {/* Top Navigation / Back Button */}
            <div className="max-w-4xl mx-auto px-6 pt-32 pb-8">
                <Link
                    to="/"
                    className="inline-flex items-center text-xs font-bold uppercase tracking-[0.2em] text-white/40 hover:text-[#FF0000] transition-colors"
                >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Discovery
                </Link>
            </div>

            <article className="max-w-4xl mx-auto px-6 pb-32">
                <header className="mb-12">
                    <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-white/30 mb-4">
                        Published: 2026/02/03
                    </p>
                    <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-[#FF0000] leading-none mb-4">
                        🕵️‍♂️ THE CREDIT MAXIMIZER: <br />Tactical Briefing on Audible Sales
                    </h1>
                    <p className="text-xl md:text-2xl font-bold text-white tracking-tight">
                        Stop overpaying for stories. Master the Audible economy.
                    </p>
                </header>

                <section className="space-y-12 text-lg leading-relaxed">
                    <div className="bg-white/5 p-8 border-l-4 border-red-600">
                        <p>
                            Audiobook credits are a premium currency. If you’re spending a $15 credit on a book that’s currently on sale for $3.99, you’re losing. This is your tactical breakdown to ensure you never waste a credit again.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl font-black uppercase tracking-widest text-white mb-6 border-b border-white/10 pb-2">
                            Section 1: Wishlist Notifications
                        </h2>
                        <p className="mb-4">The most powerful passive tool at your disposal is the Wishlist.</p>
                        <ul className="space-y-4">
                            <li><strong className="text-white uppercase text-sm tracking-widest mr-2">Your Move:</strong> Add every title you’re interested in to your Audible Wishlist immediately.</li>
                        </ul>
                        <p className="mt-4">
                            Audible monitors your list and sends automated alerts when your specific titles hit a cash sale.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl font-black uppercase tracking-widest text-white mb-6 border-b border-white/10 pb-2">
                            Section 2: The Multi-Buy Sales (2-for-1)
                        </h2>
                        <p className="mb-4">These sales drop every few weeks and are the best way to double your library's value.</p>

                        <div className="bg-[#FF0000]/10 border-r-2 border-red-600 p-6 my-6 italic text-white/80">
                            <p className="text-xs uppercase font-black text-[#FF0000] mb-2 tracking-widest">Tactical Note</p>
                            <p>2-for-1 sales are periodic. If the page is empty, check back in a few days. they usually drop on Sundays or Tuesdays.</p>
                        </div>

                        <p className="mb-6">
                            Always Cross-reference the narrators. Only spend the credit if at least one book features a Tier 1 narrator (e.g., Ray Porter, Julia Whelan). Use our Vibe-Search to verify the audio quality first.
                        </p>

                        <a
                            href="https://www.amazon.com/gp/redirect.html?location=https://www.audible.com/special-promo/2for1&tag=hugotb7kh-20"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block border border-[#FF0000] text-[#FF0000] px-6 py-2 text-xs font-bold uppercase tracking-widest hover:bg-[#FF0000] hover:text-white transition-all"
                        >
                            Check Current 2-for-1 Selection
                        </a>
                    </div>

                    <div>
                        <h2 className="text-2xl font-black uppercase tracking-widest text-white mb-6 border-b border-white/10 pb-2">
                            Section 3: The Daily Deal
                        </h2>
                        <p className="mb-4">Every 24 hours, one book is discounted to between $0.99 and $5.99.</p>
                        <p className="mb-6">
                            If you like their voice at $2.99, you’ll feel much better spending a credit on their 40-hour epic later.
                        </p>
                        <a
                            href="https://www.amazon.com/gp/redirect.html?location=https://www.audible.com/dailydeal&tag=hugotb7kh-20"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block border border-[#FF0000] text-[#FF0000] px-6 py-2 text-xs font-bold uppercase tracking-widest hover:bg-[#FF0000] hover:text-white transition-all"
                        >
                            View Today's Daily Deal
                        </a>
                    </div>

                    <div>
                        <h2 className="text-2xl font-black uppercase tracking-widest text-white mb-6 border-b border-white/10 pb-2">
                            Section 4: Whispersyncs
                        </h2>
                        <p className="mb-4 truncate md:whitespace-normal">Because its Amazon, buying the Kindle eBook + the add Narration option is cheaper than a single credit.</p>
                        <div className="border border-white/10 p-6">
                            <p className="text-sm italic">
                                How to check: Look for the "Add narration for $7.49" (or less) button on Amazon. If the eBook is $1.99, your total is under $10.
                            </p>
                        </div>
                    </div>

                    <div className="bg-[#FF0000]/5 border border-[#FF0000]/20 p-8">
                        <h2 className="text-2xl font-black uppercase tracking-widest text-[#FF0000] mb-6">
                            Section 5: The Final Checklist
                        </h2>
                        <p className="mb-6">Before you hit "Buy with 1 Credit," run this check:</p>
                        <ul className="space-y-4 font-bold text-white uppercase text-sm tracking-wider">
                            <li className="flex items-center gap-3">
                                <span className="w-2 h-2 bg-[#FF0000]"></span>
                                Is the cash price under $12? (If yes, pay cash).
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="w-2 h-2 bg-[#FF0000]"></span>
                                Is it in the Plus Catalog?
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="w-2 h-2 bg-[#FF0000]"></span>
                                Is it an Audible Exclusive? (If not, it might be free on Spotify or Libby).
                            </li>
                        </ul>
                    </div>
                </section>

                <footer className="mt-20 pt-12 border-t border-white/10 flex flex-col items-center">
                    <Link
                        to="/"
                        className="group relative px-12 py-6 bg-[#FF0000] text-white font-black uppercase tracking-[0.4em] text-sm hover:bg-white hover:text-black transition-all duration-300 text-center w-full md:w-auto"
                    >
                        Find a Sale-Worth Narrator
                        <span className="block text-[10px] opacity-50 mt-1 font-bold">Return to Discovery engine</span>
                    </Link>
                </footer>
            </article>
        </div>
    );
};

export default CreditMaximizerPage;
