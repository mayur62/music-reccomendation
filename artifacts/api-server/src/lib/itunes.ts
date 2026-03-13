import { detectEmotionFromSong, type Emotion } from "./emotion.js";

export interface ItunesTrack {
  trackId: number;
  trackName: string;
  artistName: string;
  primaryGenreName: string;
  artworkUrl100: string;
  previewUrl?: string;
  trackTimeMillis?: number;
}

export interface NormalizedSong {
  itunesId: number;
  title: string;
  artist: string;
  genre: string;
  emotion: Emotion;
  artworkUrl: string;
  previewUrl: string | null;
  durationMs: number;
}

export async function searchItunes(term: string, limit: number = 20): Promise<NormalizedSong[]> {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&limit=${limit}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`iTunes API error: ${response.status}`);
  }

  const data = await response.json() as { results: ItunesTrack[] };
  
  return data.results
    .filter(track => track.trackId && track.trackName && track.artistName)
    .map(track => ({
      itunesId: track.trackId,
      title: track.trackName,
      artist: track.artistName,
      genre: track.primaryGenreName ?? "Pop",
      emotion: detectEmotionFromSong(
        track.trackName,
        track.primaryGenreName ?? "Pop",
        track.artistName
      ),
      artworkUrl: (track.artworkUrl100 ?? "").replace("100x100", "300x300"),
      previewUrl: track.previewUrl ?? null,
      durationMs: track.trackTimeMillis ?? 30000,
    }));
}
