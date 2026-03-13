import { useRoute } from "wouter";
import { useGetPlaylist } from "@workspace/api-client-react";
import { useMusicMutations } from "@/hooks/use-music-api";
import { SongRow } from "@/components/shared/song-row";
import { Play, MoreHorizontal, Trash2 } from "lucide-react";
import { usePlayerStore } from "@/store/player";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLocation } from "wouter";

export default function PlaylistDetail() {
  const [, params] = useRoute("/playlist/:id");
  const playlistId = parseInt(params?.id || "0", 10);
  const [, setLocation] = useLocation();
  
  const { data, isLoading } = useGetPlaylist(playlistId);
  const { play } = usePlayerStore();
  const { deletePlaylist, removeSongFromPlaylist } = useMusicMutations();

  if (isLoading) {
    return <div className="h-full w-full flex items-center justify-center"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  }

  if (!data?.playlist) {
    return <div className="h-full w-full flex items-center justify-center text-muted-foreground text-lg">Playlist not found</div>;
  }

  const { playlist, songs } = data;

  const handlePlayAll = () => {
    if (songs.length > 0) {
      play(songs[0], songs);
    }
  };

  const handleDelete = () => {
    deletePlaylist(playlistId);
    setLocation("/library");
  };

  return (
    <div className="flex flex-col h-full w-full bg-background overflow-y-auto pb-32">
      {/* Header Wash */}
      <div className="h-[30vh] min-h-[250px] bg-gradient-to-b from-secondary via-background/90 to-background flex items-end px-8 pb-6 relative">
        <div className="flex items-end gap-6 relative z-10 w-full">
          <div className="w-48 h-48 md:w-56 md:h-56 shadow-2xl rounded-xl overflow-hidden bg-secondary flex-shrink-0">
             <img 
               src={`${import.meta.env.BASE_URL}images/default-playlist.png`}
               alt={playlist.name} 
               className="w-full h-full object-cover"
             />
          </div>
          <div className="flex flex-col gap-3 pb-2">
            <span className="uppercase text-sm font-bold tracking-wider text-muted-foreground">Playlist</span>
            <h1 className="text-5xl md:text-7xl font-display font-black text-white tracking-tighter line-clamp-2">{playlist.name}</h1>
            <p className="text-muted-foreground font-medium flex items-center gap-2">
              Created {format(new Date(playlist.createdAt), "MMM d, yyyy")}
              <span>•</span>
              {playlist.songCount} {playlist.songCount === 1 ? 'song' : 'songs'}
            </p>
          </div>
        </div>
      </div>

      <div className="px-8 py-6">
        {/* Action Bar */}
        <div className="flex items-center gap-6 mb-8">
          <button 
            onClick={handlePlayAll}
            disabled={songs.length === 0}
            className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-black hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 shadow-xl shadow-primary/20"
          >
            <Play className="w-6 h-6 fill-current ml-1" />
          </button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-white">
                <MoreHorizontal className="w-8 h-8" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuItem onClick={handleDelete} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Playlist
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Songs List */}
        {songs.length > 0 ? (
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-4 px-4 py-2 text-xs font-medium text-muted-foreground border-b border-white/10 mb-2 uppercase tracking-wider">
              <div className="w-8 text-center">#</div>
              <div className="flex-1 min-w-0">Title</div>
              <div className="w-48 hidden md:block">Genre</div>
              <div className="w-32 hidden sm:block">Emotion</div>
              <div className="w-24 text-right pr-4">Actions</div>
            </div>
            
            {songs.map((song, i) => (
              <div key={song.id} className="relative group/row">
                <SongRow song={song} index={i} contextQueue={songs} />
                {/* Override Action for removing from playlist specifically */}
                <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover/row:opacity-100 bg-background/90 px-2 py-1 rounded">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-muted-foreground hover:text-destructive h-8 px-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeSongFromPlaylist(playlistId, song.id);
                    }}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground border border-dashed border-white/10 rounded-xl">
            <p className="mb-4">This playlist is currently empty.</p>
            <Button variant="outline" onClick={() => setLocation("/search")} className="border-white/20 hover:bg-white/10 text-white">
              Find songs to add
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
