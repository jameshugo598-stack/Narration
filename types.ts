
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
  artistName: string; // This is often the Author in iTunes, but we'll use it to find narrators
  collectionName: string; // Title
  artworkUrl100: string;
  previewUrl: string;
  primaryGenreName: string;
  trackViewUrl: string;
  description: string;
  narratorName?: string; // We'll try to extract or match this
}

export interface DBAudiobook {
  id: string;
  user_id?: string;
  audiobook_title: string;
  audiobook_author?: string;
  audiobook_id?: string;
  created_at: string;
}

export interface AggregatedAudiobook extends Audiobook {
  votes: number;
  db_id: string; // To track unique DB entry if needed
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
