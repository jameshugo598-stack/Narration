
import { Narrator, Vibe } from './types';

export const VIBES: Vibe[] = [
  'Gritty',
  'Cinematic',
  'Soothing',
  'Deep',
  'Energetic',
  'Mysterious',
  'Atmospheric',
  'Emotional'
];

export const GENRES = [
  'All Genres',
  'Fiction',
  'Fantasy',
  'Sci-Fi',
  'Mystery',
  'Thriller',
  'Horror',
  'Romance',
  'History',
  'Biography',
  'Classics'
];

export const VIBE_KEYWORDS: Record<Vibe, string[]> = {
  'Gritty': ['noir', 'dark', 'hardboiled', 'tough', 'raw', 'gruff', 'violent', 'intense', 'urban'],
  'Cinematic': ['epic', 'immersive', 'blockbuster', 'soundscape', 'grand', 'widescreen', 'vivid', 'production'],
  'Soothing': ['calm', 'gentle', 'relaxing', 'smooth', 'peaceful', 'soft', 'meditative', 'dreamy'],
  'Deep': ['baritone', 'resonant', 'commanding', 'authoritative', 'rich', 'profound', 'gravelly'],
  'Energetic': ['fast', 'dynamic', 'lively', 'action', 'animated', 'spirited', 'rapid', 'exciting'],
  'Mysterious': ['suspense', 'intrigue', 'enigma', 'shadow', 'secret', 'eerie', 'unsettling', 'cryptic'],
  'Atmospheric': ['moody', 'ambient', 'haunting', 'ethereal', 'evocative', 'world', 'environment'],
  'Emotional': ['heartbreaking', 'poignant', 'moving', 'drama', 'tearjerker', 'sentimental', 'passionate', 'intimate']
};

export const NARRATORS: Narrator[] = [
  // --- EXISTING ---
  {
    name: "Ray Porter",
    gender: "Male",
    vibe: ["Gritty", "Energetic", "Cinematic"],
    accent: "US",
    notableWorks: ["Project Hail Mary", "Bobiverse"]
  },
  {
    name: "Julia Whelan",
    gender: "Female",
    vibe: ["Emotional", "Soothing", "Deep"],
    accent: "US",
    notableWorks: ["The Seven Husbands of Evelyn Hugo", "Gone Girl"]
  },
  {
    name: "RC Bray",
    gender: "Male",
    vibe: ["Gritty", "Energetic", "Atmospheric"],
    accent: "US",
    notableWorks: ["The Martian", "Expeditionary Force"]
  },
  {
    name: "Steven Pacey",
    gender: "Male",
    vibe: ["Cinematic", "Gritty", "Deep"],
    accent: "UK",
    notableWorks: ["The First Law Trilogy"]
  },
  {
    name: "Bahni Turpin",
    gender: "Female",
    vibe: ["Energetic", "Emotional", "Cinematic"],
    accent: "US",
    notableWorks: ["The Help", "The Hate U Give"]
  },
  {
    name: "Tim Gerard Reynolds",
    gender: "Male",
    vibe: ["Atmospheric", "Deep", "Cinematic"],
    accent: "Irish",
    notableWorks: ["Red Rising", "Riyria Revelations"]
  },
  {
    name: "Will Patton",
    gender: "Male",
    vibe: ["Gritty", "Mysterious", "Atmospheric"],
    accent: "US",
    notableWorks: ["The Outsider", "Mr. Mercedes"]
  },
  
  // --- EXPANDED LIST ---
  {
    name: "Michael Kramer",
    gender: "Male",
    vibe: ["Deep", "Cinematic", "Gritty"],
    accent: "US",
    notableWorks: ["Stormlight Archive", "Mistborn", "Wheel of Time"]
  },
  {
    name: "Kate Reading",
    gender: "Female",
    vibe: ["Deep", "Emotional", "Cinematic"],
    accent: "US",
    notableWorks: ["Wheel of Time", "Stormlight Archive"]
  },
  {
    name: "Simon Vance",
    gender: "Male",
    vibe: ["Mysterious", "Deep", "Atmospheric"],
    accent: "UK",
    notableWorks: ["Dune", "Tigana", "Girl with the Dragon Tattoo"]
  },
  {
    name: "Frank Muller",
    gender: "Male",
    vibe: ["Gritty", "Atmospheric", "Emotional"],
    accent: "US",
    notableWorks: ["The Dark Tower", "The Green Mile", "Silence of the Lambs"]
  },
  {
    name: "Jefferson Mays",
    gender: "Male",
    vibe: ["Cinematic", "Mysterious", "Deep"],
    accent: "US",
    notableWorks: ["The Expanse"]
  },
  {
    name: "Kobna Holdbrook-Smith",
    gender: "Male",
    vibe: ["Energetic", "Mysterious", "Atmospheric"],
    accent: "UK",
    notableWorks: ["Rivers of London"]
  },
  {
    name: "James Marsters",
    gender: "Male",
    vibe: ["Gritty", "Energetic", "Cinematic"],
    accent: "US",
    notableWorks: ["The Dresden Files"]
  },
  {
    name: "Marin Ireland",
    gender: "Female",
    vibe: ["Gritty", "Emotional", "Energetic"],
    accent: "US",
    notableWorks: ["Anxious People", "Beartown"]
  },
  {
    name: "Andy Serkis",
    gender: "Male",
    vibe: ["Cinematic", "Energetic", "Gritty"],
    accent: "UK",
    notableWorks: ["The Lord of the Rings", "The Hobbit"]
  },
  {
    name: "Rosamund Pike",
    gender: "Female",
    vibe: ["Soothing", "Cinematic", "Emotional"],
    accent: "UK",
    notableWorks: ["Pride and Prejudice", "The Eye of the World"]
  },
  {
    name: "Jeremy Irons",
    gender: "Male",
    vibe: ["Deep", "Atmospheric", "Cinematic"],
    accent: "UK",
    notableWorks: ["Lolita", "The Alchemist"]
  },
  {
    name: "Richard Armitage",
    gender: "Male",
    vibe: ["Deep", "Soothing", "Atmospheric"],
    accent: "UK",
    notableWorks: ["Hamlet", "David Copperfield"]
  },
  {
    name: "Santino Fontana",
    gender: "Male",
    vibe: ["Gritty", "Energetic", "Mysterious"],
    accent: "US",
    notableWorks: ["You", "Ballad of Songbirds and Snakes"]
  },
  {
    name: "George Guidall",
    gender: "Male",
    vibe: ["Gritty", "Deep", "Soothing"],
    accent: "US",
    notableWorks: ["American Gods", "The Gunslinger"]
  },
  {
    name: "Edoardo Ballerini",
    gender: "Male",
    vibe: ["Soothing", "Mysterious", "Atmospheric"],
    accent: "US",
    notableWorks: ["The Glass Hotel", "Beautiful Ruins"]
  },
  {
    name: "Perdita Weeks",
    gender: "Female",
    vibe: ["Atmospheric", "Emotional", "Mysterious"],
    accent: "UK",
    notableWorks: ["Circe"]
  },
  {
    name: "Scott Brick",
    gender: "Male",
    vibe: ["Mysterious", "Deep", "Cinematic"],
    accent: "US",
    notableWorks: ["Jurassic Park", "Dune"]
  },
  {
    name: "Thandiwe Newton",
    gender: "Female",
    vibe: ["Soothing", "Atmospheric", "Emotional"],
    accent: "UK",
    notableWorks: ["Jane Eyre", "War and Peace"]
  },
  {
    name: "Bronson Pinchot",
    gender: "Male",
    vibe: ["Energetic", "Cinematic", "Mysterious"],
    accent: "US",
    notableWorks: ["Grimnoir Chronicles"]
  }
];

export const AUDIBLE_TAG = "noirengine-20";
