import { Song } from "@workspace/api-client-react";
import { EmotionBadge } from "./emotion-badge";
import { Play, Pause } from "lucide-react";
import { usePlayerStore } from "@/store/player";
import { motion } from "framer-motion";

interface SongCardProps {
  song: Song;
  contextQueue?: Song[];
}

export function SongCard({ song, contextQueue }: SongCardProps) {
  const { currentSong, isPlaying, play, pause } = usePlayerStore();
  const isCurrentSong = currentSong?.id === song.id;

  const handlePlayToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCurrentSong) {
      isPlaying ? pause() : play(song);
    } else {
      play(song, contextQueue);
    }
  };

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="group relative bg-card hover:bg-white/5 border border-transparent hover:border-white/10 rounded-xl p-4 transition-colors duration-300 cursor-pointer flex flex-col gap-3"
      onClick={handlePlayToggle}
    >
      <div className="relative aspect-square w-full rounded-lg overflow-hidden shadow-lg bg-secondary">
        {song.artworkUrl ? (
          <img 
            src={song.artworkUrl.replace('100x100', '300x300')} 
            alt={song.title} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted">
             <span className="text-muted-foreground text-4xl">♪</span>
          </div>
        )}
        
        {/* Play Button Overlay */}
        <div className={`absolute bottom-2 right-2 flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-xl shadow-black/50 transition-all duration-300 ${isCurrentSong ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'}`}>
          {isCurrentSong && isPlaying ? (
            <Pause className="w-6 h-6 fill-current" />
          ) : (
            <Play className="w-6 h-6 fill-current ml-1" />
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="font-display font-bold text-foreground text-base line-clamp-1 group-hover:text-primary transition-colors">
          {song.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-1">{song.artist}</p>
        <div className="mt-2 flex items-center justify-between">
          <EmotionBadge emotion={song.emotion} />
          {song.similarityScore && (
             <span className="text-xs text-muted-foreground">{Math.round(song.similarityScore * 100)}% match</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
