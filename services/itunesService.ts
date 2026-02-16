
import { Audiobook } from '../types';

// Simple in-memory cache to make repeated searches instant
const cache = new Map<string, Audiobook[]>();

export const searchAudiobooks = async (term: string, genre: string | null = null): Promise<Audiobook[]> => {
  const cacheKey = `${term}-${genre || 'All'}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey)!;
  }

  // Use a slightly larger limit to allow for post-filtering
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=audiobook&limit=50`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();

    // Map results safely
    let results: Audiobook[] = (data.results || []).map((r: any) => ({
      collectionId: r.collectionId,
      artistName: r.artistName,
      collectionName: r.trackName || r.collectionName,
      artworkUrl100: r.artworkUrl100 ? r.artworkUrl100.replace('100x100', '600x600') : 'https://via.placeholder.com/300x300?text=No+Cover',
      previewUrl: r.previewUrl,
      primaryGenreName: r.primaryGenreName,
      trackViewUrl: r.trackViewUrl,
      description: r.description
    }));

    // Strict Genre Filtering
    if (genre && genre !== 'All Genres') {
      results = results.filter(book =>
        book.primaryGenreName?.toLowerCase().includes(genre.toLowerCase())
      );
    }

    // Cache the result
    cache.set(cacheKey, results);
    return results;
  } catch (error) {
    console.error('iTunes Search Error:', error);
    return [];
  }
};
