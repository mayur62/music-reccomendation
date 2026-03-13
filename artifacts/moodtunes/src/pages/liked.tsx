import { useUserData, useMusicMutations } from "@/hooks/use-music-api";
import { SongRow } from "@/components/shared/song-row";
import { Play, Heart } from "lucide-react";
import { usePlayerStore } from "@/store/player";

export default function LikedSongs() {
  const { likedSongs, isLoading } = useUserData();
  const { play } = usePlayerStore();

  const handlePlayAll = () => {
    if (likedSongs.length > 0) {
      play(likedSongs[0], likedSongs);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-background overflow-y-auto pb-32">
      {/* Header Wash */}
      <div className="h-[30vh] min-h-[250px] bg-gradient-to-b from-indigo-900/80 via-background/90 to-background flex items-end px-8 pb-6 relative">
        <div className="absolute inset-0 bg-[url('/images/liked-cover.png')] bg-cover bg-center mix-blend-overlay opacity-10"></div>
        <div className="flex items-end gap-6 relative z-10 w-full">
          <div className="w-48 h-48 md:w-56 md:h-56 shadow-2xl rounded-xl overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-400 flex items-center justify-center flex-shrink-0">
             <Heart className="w-20 h-20 text-white drop-shadow-xl fill-current" />
          </div>
          <div className="flex flex-col gap-3 pb-2">
            <span className="uppercase text-sm font-bold tracking-wider text-white/80">Playlist</span>
            <h1 className="text-5xl md:text-7xl font-display font-black text-white tracking-tighter">Liked Songs</h1>
            <p className="text-white/70 font-medium">
              {likedSongs.length} {likedSongs.length === 1 ? 'song' : 'songs'}
            </p>
          </div>
        </div>
      </div>

      <div className="px-8 py-6">
        {/* Action Bar */}
        <div className="flex items-center gap-6 mb-8">
          <button 
            onClick={handlePlayAll}
            disabled={likedSongs.length === 0}
            className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-black hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 shadow-xl shadow-primary/20"
          >
            <Play className="w-6 h-6 fill-current ml-1" />
          </button>
        </div>

        {/* Songs List */}
        {isLoading ? (
          <div className="animate-pulse flex flex-col gap-4">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="h-16 bg-white/5 rounded-md w-full"></div>
            ))}
          </div>
        ) : likedSongs.length > 0 ? (
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-4 px-4 py-2 text-xs font-medium text-muted-foreground border-b border-white/10 mb-2 uppercase tracking-wider">
              <div className="w-8 text-center">#</div>
              <div className="flex-1 min-w-0">Title</div>
              <div className="w-48 hidden md:block">Genre</div>
              <div className="w-32 hidden sm:block">Emotion</div>
              <div className="w-24 text-right pr-4">Actions</div>
            </div>
            
            {likedSongs.map((song, i) => (
              <SongRow key={song.id} song={song} index={i} contextQueue={likedSongs} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            Songs you like will appear here.
          </div>
        )}
      </div>
    </div>
  );
}
