export type Emotion = "happy" | "sad" | "angry" | "calm" | "excited" | "neutral";

const GENRE_EMOTION_MAP: Record<string, Emotion> = {
  "pop": "happy",
  "dance": "excited",
  "electronic": "excited",
  "edm": "excited",
  "house": "excited",
  "techno": "excited",
  "dance pop": "excited",
  "rock": "angry",
  "hard rock": "angry",
  "metal": "angry",
  "punk": "angry",
  "alternative": "angry",
  "indie rock": "angry",
  "grunge": "angry",
  "classical": "calm",
  "jazz": "calm",
  "ambient": "calm",
  "acoustic": "sad",
  "folk": "sad",
  "soul": "sad",
  "blues": "sad",
  "r&b": "sad",
  "country": "sad",
  "soundtrack": "calm",
  "new age": "calm",
  "hip-hop": "excited",
  "rap": "excited",
  "reggae": "happy",
  "latin": "happy",
  "tropical": "happy",
  "k-pop": "happy",
};

const TITLE_KEYWORD_EMOTION_MAP: Record<string, Emotion> = {
  "happy": "happy",
  "joy": "happy",
  "sunshine": "happy",
  "love": "happy",
  "bright": "happy",
  "smile": "happy",
  "dance": "excited",
  "party": "excited",
  "night": "excited",
  "fire": "excited",
  "energy": "excited",
  "wild": "excited",
  "sad": "sad",
  "cry": "sad",
  "tears": "sad",
  "alone": "sad",
  "miss": "sad",
  "broken": "sad",
  "goodbye": "sad",
  "hurt": "sad",
  "pain": "sad",
  "blue": "sad",
  "someone like you": "sad",
  "angry": "angry",
  "rage": "angry",
  "hate": "angry",
  "fight": "angry",
  "war": "angry",
  "rebel": "angry",
  "calm": "calm",
  "peace": "calm",
  "sleep": "calm",
  "dream": "calm",
  "soft": "calm",
  "quiet": "calm",
};

export function detectEmotionFromSong(title: string, genre: string, artist: string): Emotion {
  const titleLower = title.toLowerCase();
  const genreLower = genre.toLowerCase();

  for (const [keyword, emotion] of Object.entries(TITLE_KEYWORD_EMOTION_MAP)) {
    if (titleLower.includes(keyword)) {
      return emotion;
    }
  }

  for (const [genreKey, emotion] of Object.entries(GENRE_EMOTION_MAP)) {
    if (genreLower.includes(genreKey)) {
      return emotion;
    }
  }

  return "neutral";
}

export function getNextEmotionForBehavior(currentEmotion: Emotion, behavior: string): Emotion {
  if (behavior === "skip") {
    const EMOTION_SHIFT: Record<Emotion, Emotion> = {
      "sad": "calm",
      "angry": "calm",
      "calm": "happy",
      "happy": "excited",
      "excited": "happy",
      "neutral": "happy",
    };
    return EMOTION_SHIFT[currentEmotion] ?? "happy";
  }
  return currentEmotion;
}

export function getItunesTermForEmotion(emotion: Emotion): string {
  const EMOTION_TERMS: Record<Emotion, string> = {
    "happy": "happy pop hits",
    "sad": "sad acoustic songs",
    "angry": "rock angry",
    "calm": "peaceful classical",
    "excited": "edm dance party",
    "neutral": "top hits",
  };
  return EMOTION_TERMS[emotion] ?? "top hits";
}
