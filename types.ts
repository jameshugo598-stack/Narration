
export type Vibe = 'Gritty' | 'Cinematic' | 'Soothing' | 'Deep' | 'Energetic' | 'Mysterious' | 'Atmospheric' | 'Emotional';

export type Gender = 'Male' | 'Female' | 'Non-binary';

export interface Narrator {
  name: string;
  gender: Gender;
  vibe: Vibe[];
  accent: string;
  notableWorks: string[];
}

export interface Audiobook {
  collectionId: number;
  artistName: string;
  collectionName: string;
  artworkUrl100: string;
  previewUrl: string;
  primaryGenreName: string;
  trackViewUrl: string;
  description?: string;
}

export interface DBAudiobook {
  id: string;
  audiobook_title: string;
  author: string;
  cover_url: string;
  amazon_url: string;
  added_by: string; // Device/User tracking
  created_at: string;
  votes?: number; // From view
}

export interface AggregatedAudiobook extends DBAudiobook {
  votes: number;
}

export interface AppState {
  view: 'discover' | 'favorites' | 'recent' | 'fav';
  selectedVibe: Vibe | null;
  selectedGenre: string | null;
  searchQuery: string;
  advancedFilters: {
    gender: Gender | 'Any';
    accent: string | 'Any';
  };
}
