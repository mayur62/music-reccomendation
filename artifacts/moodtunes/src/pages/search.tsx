import { useState, useEffect } from "react";
import { useSearchSongs } from "@workspace/api-client-react";
import { Search as SearchIcon, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SongRow } from "@/components/shared/song-row";
import { motion } from "framer-motion";
import { useLocation } from "wouter";

export default function Search() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 500);
    return () => clearTimeout(timer);
  }, [query]);

  const { data, isLoading } = useSearchSongs(
    { term: debouncedQuery, limit: 30 },
    { query: { enabled: debouncedQuery.length > 2 } }
  );

  return (
    <div className="flex flex-col h-full w-full bg-background overflow-y-auto pb-32">
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-md px-8 py-6 border-b border-white/5">
        <div className="relative max-w-md">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input 
            placeholder="What do you want to listen to?" 
            className="w-full bg-white/10 border-transparent hover:bg-white/15 focus:bg-white/20 focus:border-white/30 text-white placeholder:text-muted-foreground rounded-full pl-12 h-12 text-base transition-colors"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="px-8 py-6">
        {isLoading && debouncedQuery.length > 2 ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : data?.songs && data.songs.length > 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col"
          >
            <div className="flex items-end justify-between mb-6">
              <h2 className="text-xl font-display font-bold">Top Results</h2>
              {data.emotion && (
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                  Detected Vibe: <span className="capitalize text-primary font-medium">{data.emotion}</span>
                </div>
              )}
            </div>
            
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-4 px-4 py-2 text-xs font-medium text-muted-foreground border-b border-white/5 mb-2 uppercase tracking-wider">
                <div className="w-8 text-center">#</div>
                <div className="flex-1 min-w-0">Title</div>
                <div className="w-48 hidden md:block">Genre</div>
                <div className="w-32 hidden sm:block">Emotion</div>
                <div className="w-24 text-right pr-4">Actions</div>
              </div>
              
              {data.songs.map((song, i) => (
                <SongRow key={song.id} song={song} index={i} contextQueue={data.songs} />
              ))}
            </div>
          </motion.div>
        ) : debouncedQuery.length > 2 ? (
          <div className="text-center py-20 text-muted-foreground">
            No results found for "{debouncedQuery}"
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 pt-4">
            {/* Browse Categories Placeholders */}
            {['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Classical', 'Jazz', 'R&B', 'Indie', 'Acoustic', 'Chill'].map((genre, i) => (
              <div 
                key={genre} 
                className="aspect-square rounded-xl relative overflow-hidden group cursor-pointer"
                style={{ backgroundColor: `hsl(${i * 35}, 60%, 25%)` }}
              >
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-300"></div>
                <h3 className="absolute top-4 left-4 font-display font-bold text-xl text-white drop-shadow-md">{genre}</h3>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
