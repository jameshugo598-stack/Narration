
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

export interface BlogPost {
  id: string;
  date: string;
  title: string;
  body: string;
  bookSearchTerm?: string;
  audibleUrl?: string;
}

export interface AppState {
  view: 'discover' | 'favorites' | 'recent' | 'blog';
  selectedVibe: Vibe | null;
  selectedGenre: string | null;
  searchQuery: string;
  advancedFilters: {
    gender: Gender | 'Any';
    accent: string | 'Any';
  };
}
