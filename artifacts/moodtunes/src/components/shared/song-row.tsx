import { Song } from "@workspace/api-client-react";
import { EmotionBadge } from "./emotion-badge";
import { Play, Pause, Heart, MoreHorizontal, Plus } from "lucide-react";
import { usePlayerStore } from "@/store/player";
import { useMusicMutations, useUserData } from "@/hooks/use-music-api";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent
} from "@/components/ui/dropdown-menu";

interface SongRowProps {
  song: Song;
  index: number;
  contextQueue?: Song[];
}

export function SongRow({ song, index, contextQueue }: SongRowProps) {
  const { currentSong, isPlaying, play, pause } = usePlayerStore();
  const { toggleLike, addSongToPlaylist } = useMusicMutations();
  const { likedSongs, playlists } = useUserData();
  
  const isCurrentSong = currentSong?.id === song.id;
  const isLiked = likedSongs.some(s => s.id === song.id);

  const handlePlayToggle = () => {
    if (isCurrentSong) {
      isPlaying ? pause() : play(song);
    } else {
      play(song, contextQueue);
    }
  };

  return (
    <div 
      className="group flex items-center gap-4 py-2 px-4 rounded-md hover:bg-white/5 transition-colors cursor-pointer"
      onDoubleClick={handlePlayToggle}
    >
      <div className="w-8 text-center text-muted-foreground group-hover:hidden flex-shrink-0">
        {isCurrentSong && isPlaying ? (
          <div className="flex gap-[2px] justify-center items-end h-4 w-4 mx-auto">
            <span className="w-1 bg-primary animate-pulse" style={{ height: '40%' }}></span>
            <span className="w-1 bg-primary animate-pulse" style={{ height: '100%', animationDelay: '0.2s' }}></span>
            <span className="w-1 bg-primary animate-pulse" style={{ height: '60%', animationDelay: '0.4s' }}></span>
          </div>
        ) : (
          <span className={isCurrentSong ? "text-primary font-medium" : ""}>{index + 1}</span>
        )}
      </div>
      
      <div className="w-8 text-center hidden group-hover:flex justify-center items-center flex-shrink-0">
        <button onClick={handlePlayToggle} className="text-foreground hover:text-white">
          {isCurrentSong && isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
        </button>
      </div>

      <div className="flex items-center gap-3 flex-1 min-w-0">
        {song.artworkUrl && (
          <img 
            src={song.artworkUrl} 
            alt={song.title} 
            className="w-10 h-10 rounded bg-secondary flex-shrink-0"
          />
        )}
        <div className="flex flex-col min-w-0">
          <span className={`font-medium line-clamp-1 ${isCurrentSong ? 'text-primary' : 'text-foreground'}`}>
            {song.title}
          </span>
          <span className="text-sm text-muted-foreground line-clamp-1">{song.artist}</span>
        </div>
      </div>

      <div className="w-48 hidden md:flex items-center flex-shrink-0">
        <span className="text-sm text-muted-foreground line-clamp-1">{song.genre}</span>
      </div>

      <div className="w-32 hidden sm:flex items-center flex-shrink-0">
        <EmotionBadge emotion={song.emotion} />
      </div>

      <div className="w-24 flex items-center justify-end gap-2 flex-shrink-0">
        <button 
          onClick={(e) => { e.stopPropagation(); toggleLike(song.id); }}
          className={`p-2 transition-colors ${isLiked ? 'text-primary' : 'text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100'}`}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={() => play(song)}>
              {isPlaying && isCurrentSong ? 'Pause' : 'Play'}
            </DropdownMenuItem>
            
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Plus className="mr-2 h-4 w-4" />
                <span>Add to playlist</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent>
                  {playlists.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground text-center">No playlists</div>
                  ) : (
                    playlists.map(p => (
                      <DropdownMenuItem key={p.id} onClick={() => addSongToPlaylist(p.id, song.id)}>
                        {p.name}
                      </DropdownMenuItem>
                    ))
                  )}
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
            
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
