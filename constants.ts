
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
  'Gritty': ['noir', 'dark', 'hardboiled', 'tough', 'raw', 'gruff', 'violent', 'intense', 'urban', 'rough', 'harsh', 'brutal', 'edgy', 'street', 'crime', 'detective', 'thriller', 'action', 'war', 'survival', 'post-apocalyptic', 'dystopian', 'cyberpunk', 'pulp', 'gangster', 'mob', 'assassin', 'vigilante'],
  'Cinematic': ['epic', 'immersive', 'blockbuster', 'soundscape', 'grand', 'widescreen', 'vivid', 'production', 'sweeping', 'spectacular', 'theatrical', 'dramatic', 'orchestral', 'score', 'soundtrack', 'film', 'movie', 'adaptation', 'visual', 'panoramic', 'expansive', 'large-scale'],
  'Soothing': ['calm', 'gentle', 'relaxing', 'smooth', 'peaceful', 'soft', 'meditative', 'dreamy', 'serene', 'tranquil', 'mellow', 'quiet', 'whisper', 'lullaby', 'zen', 'mindful', 'yoga', 'wellness', 'healing', 'therapeutic', 'comfort', 'warm', 'tender'],
  'Deep': ['baritone', 'resonant', 'commanding', 'authoritative', 'rich', 'profound', 'gravelly', 'bass', 'low', 'sonorous', 'booming', 'thunderous', 'powerful', 'strong', 'masculine', 'mature', 'wise', 'experienced', 'veteran', 'distinguished'],
  'Energetic': ['fast', 'dynamic', 'lively', 'action', 'animated', 'spirited', 'rapid', 'exciting', 'pulse-pounding', 'thrilling', 'adrenaline', 'intense', 'quick', 'brisk', 'vibrant', 'upbeat', 'high-energy', 'explosive', 'electric', 'driving', 'momentum'],
  'Mysterious': ['suspense', 'intrigue', 'enigma', 'shadow', 'secret', 'eerie', 'unsettling', 'cryptic', 'puzzle', 'conspiracy', 'hidden', 'occult', 'supernatural', 'paranormal', 'gothic', 'haunting', 'ominous', 'foreboding', 'sinister', 'twist', 'reveal', 'whodunit'],
  'Atmospheric': ['moody', 'ambient', 'haunting', 'ethereal', 'evocative', 'world', 'environment', 'immersive', 'ambient', 'textured', 'layered', 'rich', 'detailed', 'vivid', 'descriptive', 'setting', 'landscape', 'tone', 'feeling', 'vibe', 'aesthetic', 'atmosphere'],
  'Emotional': ['heartbreaking', 'poignant', 'moving', 'drama', 'tearjerker', 'sentimental', 'passionate', 'intimate', 'touching', 'tender', 'romantic', 'love', 'loss', 'grief', 'joy', 'hope', 'triumph', 'struggle', 'human', 'personal', 'relatable', 'empathy', 'connection']
};

// Popular book titles and authors for diverse search combinations
export const POPULAR_BOOK_SEARCH_TERMS = [
  'Project Hail Mary', 'The Martian', 'Dune', 'The Expanse', 'Red Rising',
  'The Name of the Wind', 'Mistborn', 'Stormlight Archive', 'Wheel of Time',
  'The First Law', 'The Dark Tower', 'American Gods', 'The Seven Husbands of Evelyn Hugo',
  'Gone Girl', 'The Girl with the Dragon Tattoo', 'The Help', 'The Hate U Give',
  'Harry Potter', 'The Lord of the Rings', 'The Hobbit', 'Pride and Prejudice',
  'Outlander', 'The Dresden Files', 'Jurassic Park', 'Silence of the Lambs',
  'The Handmaid\'s Tale', 'Ready Player One', 'The Passage', 'Circe',
  'The Poppy War', 'Cradle', 'The Wandering Inn', 'The Broken Earth',
  'The Graveyard Book', 'Norse Mythology', 'The Stand', 'A Song of Ice and Fire'
];

export const POPULAR_AUTHORS = [
  'Andy Weir', 'Frank Herbert', 'Brandon Sanderson', 'Robert Jordan', 'Joe Abercrombie',
  'Stephen King', 'Neil Gaiman', 'Taylor Jenkins Reid', 'Gillian Flynn', 'Stieg Larsson',
  'Kathryn Stockett', 'Angie Thomas', 'J.K. Rowling', 'J.R.R. Tolkien', 'Jane Austen',
  'Diana Gabaldon', 'Jim Butcher', 'Michael Crichton', 'Thomas Harris', 'Margaret Atwood',
  'Ernest Cline', 'Justin Cronin', 'Madeline Miller', 'R.F. Kuang', 'Will Wight',
  'Pirateaba', 'N.K. Jemisin', 'George R.R. Martin', 'Stephen King', 'Patrick Rothfuss'
];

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
  },
  
  // --- ADDITIONAL EXPANSION ---
  {
    name: "Grover Gardner",
    gender: "Male",
    vibe: ["Soothing", "Deep", "Atmospheric"],
    accent: "US",
    notableWorks: ["The Stand", "A Confederacy of Dunces"]
  },
  {
    name: "Davina Porter",
    gender: "Female",
    vibe: ["Soothing", "Emotional", "Atmospheric"],
    accent: "Scottish",
    notableWorks: ["Outlander Series"]
  },
  {
    name: "Jim Dale",
    gender: "Male",
    vibe: ["Energetic", "Cinematic", "Mysterious"],
    accent: "UK",
    notableWorks: ["Harry Potter Series"]
  },
  {
    name: "Stephen Fry",
    gender: "Male",
    vibe: ["Soothing", "Deep", "Atmospheric"],
    accent: "UK",
    notableWorks: ["Harry Potter Series", "Sherlock Holmes"]
  },
  {
    name: "Neil Gaiman",
    gender: "Male",
    vibe: ["Mysterious", "Atmospheric", "Emotional"],
    accent: "UK",
    notableWorks: ["The Graveyard Book", "Norse Mythology"]
  },
  {
    name: "Zachary Quinto",
    gender: "Male",
    vibe: ["Gritty", "Mysterious", "Emotional"],
    accent: "US",
    notableWorks: ["The Dispatcher", "The Seven Husbands of Evelyn Hugo"]
  },
  {
    name: "Lauren Fortgang",
    gender: "Female",
    vibe: ["Energetic", "Emotional", "Gritty"],
    accent: "US",
    notableWorks: ["The Name of the Wind", "The Wise Man's Fear"]
  },
  {
    name: "Nick Podehl",
    gender: "Male",
    vibe: ["Energetic", "Cinematic", "Gritty"],
    accent: "US",
    notableWorks: ["The Name of the Wind", "Sufficiently Advanced Magic"]
  },
  {
    name: "Luke Daniels",
    gender: "Male",
    vibe: ["Energetic", "Gritty", "Cinematic"],
    accent: "US",
    notableWorks: ["Iron Druid Chronicles", "Magic 2.0"]
  },
  {
    name: "Travis Baldree",
    gender: "Male",
    vibe: ["Energetic", "Gritty", "Atmospheric"],
    accent: "US",
    notableWorks: ["Cradle Series", "Legends & Lattes"]
  },
  {
    name: "Heather Costa",
    gender: "Female",
    vibe: ["Soothing", "Emotional", "Atmospheric"],
    accent: "US",
    notableWorks: ["The Seven Husbands of Evelyn Hugo"]
  },
  {
    name: "Robin Miles",
    gender: "Female",
    vibe: ["Energetic", "Emotional", "Cinematic"],
    accent: "US",
    notableWorks: ["The Broken Earth Trilogy", "The Fifth Season"]
  },
  {
    name: "Adjoa Andoh",
    gender: "Female",
    vibe: ["Deep", "Atmospheric", "Emotional"],
    accent: "UK",
    notableWorks: ["The Fifth Season", "The Stone Sky"]
  },
  {
    name: "Pete Bradbury",
    gender: "Male",
    vibe: ["Gritty", "Mysterious", "Deep"],
    accent: "US",
    notableWorks: ["The Girl with the Dragon Tattoo"]
  },
  {
    name: "Lorelei King",
    gender: "Female",
    vibe: ["Gritty", "Energetic", "Mysterious"],
    accent: "US",
    notableWorks: ["Dresden Files", "Mercy Thompson"]
  },
  {
    name: "Mark Bramhall",
    gender: "Male",
    vibe: ["Deep", "Atmospheric", "Mysterious"],
    accent: "US",
    notableWorks: ["The Shadow of the Wind", "The Angel's Game"]
  },
  {
    name: "Sean Runnette",
    gender: "Male",
    vibe: ["Gritty", "Energetic", "Deep"],
    accent: "US",
    notableWorks: ["Mountain Man", "The Remaining"]
  },
  {
    name: "Emily Woo Zeller",
    gender: "Female",
    vibe: ["Energetic", "Emotional", "Cinematic"],
    accent: "US",
    notableWorks: ["The Poppy War", "Iron Widow"]
  },
  {
    name: "R.C. Bray",
    gender: "Male",
    vibe: ["Gritty", "Energetic", "Atmospheric"],
    accent: "US",
    notableWorks: ["The Martian", "Expeditionary Force", "Mountain Man"]
  },
  {
    name: "MacLeod Andrews",
    gender: "Male",
    vibe: ["Gritty", "Mysterious", "Energetic"],
    accent: "US",
    notableWorks: ["The Reckoners", "Steelheart"]
  },
  {
    name: "Ari Fliakos",
    gender: "Male",
    vibe: ["Gritty", "Energetic", "Cinematic"],
    accent: "US",
    notableWorks: ["The Passage", "The Twelve"]
  },
  {
    name: "Scott Aiello",
    gender: "Male",
    vibe: ["Energetic", "Gritty", "Mysterious"],
    accent: "US",
    notableWorks: ["Super Powereds", "Forging Hephaestus"]
  },
  {
    name: "Andrea Parsneau",
    gender: "Female",
    vibe: ["Energetic", "Emotional", "Gritty"],
    accent: "US",
    notableWorks: ["The Wandering Inn", "Azarinth Healer"]
  },
  {
    name: "Annie Aldington",
    gender: "Female",
    vibe: ["Gritty", "Energetic", "Mysterious"],
    accent: "UK",
    notableWorks: ["The Girl with the Dragon Tattoo"]
  },
  {
    name: "Saskia Maarleveld",
    gender: "Female",
    vibe: ["Soothing", "Emotional", "Atmospheric"],
    accent: "US",
    notableWorks: ["The Seven Husbands of Evelyn Hugo", "The Invisible Life of Addie LaRue"]
  },
  {
    name: "Dion Graham",
    gender: "Male",
    vibe: ["Deep", "Gritty", "Energetic"],
    accent: "US",
    notableWorks: ["The Hate U Give", "The Water Dancer"]
  },
  {
    name: "January LaVoy",
    gender: "Female",
    vibe: ["Emotional", "Soothing", "Mysterious"],
    accent: "US",
    notableWorks: ["The Diviners", "The Seven Husbands of Evelyn Hugo"]
  },
  {
    name: "Kirby Heyborne",
    gender: "Male",
    vibe: ["Soothing", "Energetic", "Emotional"],
    accent: "US",
    notableWorks: ["The Martian", "Ready Player One"]
  },
  {
    name: "Wil Wheaton",
    gender: "Male",
    vibe: ["Energetic", "Gritty", "Cinematic"],
    accent: "US",
    notableWorks: ["Ready Player One", "Armada", "Redshirts"]
  },
  {
    name: "Tavia Gilbert",
    gender: "Female",
    vibe: ["Emotional", "Soothing", "Energetic"],
    accent: "US",
    notableWorks: ["The Handmaid's Tale", "The Testaments"]
  },
  {
    name: "Rebecca Soler",
    gender: "Female",
    vibe: ["Energetic", "Emotional", "Gritty"],
    accent: "US",
    notableWorks: ["The Lunar Chronicles", "Cinder"]
  },
  {
    name: "Khristine Hvam",
    gender: "Female",
    vibe: ["Energetic", "Emotional", "Cinematic"],
    accent: "US",
    notableWorks: ["Daughter of Smoke and Bone", "Strange the Dreamer"]
  },
  {
    name: "Emily Rankin",
    gender: "Female",
    vibe: ["Soothing", "Emotional", "Atmospheric"],
    accent: "US",
    notableWorks: ["The Seven Husbands of Evelyn Hugo", "The Invisible Life of Addie LaRue"]
  },
  {
    name: "John Lee",
    gender: "Male",
    vibe: ["Deep", "Atmospheric", "Cinematic"],
    accent: "UK",
    notableWorks: ["A Song of Ice and Fire", "The Pillars of the Earth"]
  },
  {
    name: "Ralph Lister",
    gender: "Male",
    vibe: ["Deep", "Mysterious", "Atmospheric"],
    accent: "UK",
    notableWorks: ["The First Law", "The Blade Itself"]
  },
  {
    name: "Steven Brand",
    gender: "Male",
    vibe: ["Gritty", "Mysterious", "Deep"],
    accent: "UK",
    notableWorks: ["The First Law", "Best Served Cold"]
  },
  {
    name: "Joe Jameson",
    gender: "Male",
    vibe: ["Energetic", "Gritty", "Cinematic"],
    accent: "UK",
    notableWorks: ["Red Rising", "Morning Star"]
  }
];

export const AUDIBLE_TAG = "hugotb7kh-20";
