import { useUserData } from "@/hooks/use-music-api";
import { Link } from "wouter";
import { Library as LibraryIcon, Plus } from "lucide-react";
import { motion } from "framer-motion";

export default function Library() {
  const { playlists, isLoading } = useUserData();

  return (
    <div className="flex flex-col h-full w-full bg-background overflow-y-auto pb-32 p-8 pt-12">
      <h1 className="text-3xl font-display font-bold text-foreground mb-8">Your Library</h1>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {[1,2,3,4].map(i => (
            <div key={i} className="flex flex-col gap-3">
              <div className="w-full aspect-square bg-white/5 animate-pulse rounded-xl"></div>
              <div className="h-5 bg-white/5 animate-pulse rounded w-3/4"></div>
            </div>
          ))}
        </div>
      ) : playlists.length > 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6"
        >
          {/* Liked Songs Tile */}
          <Link href="/liked">
            <div className="group relative bg-card hover:bg-white/5 border border-transparent hover:border-white/10 rounded-xl p-4 transition-colors duration-300 cursor-pointer flex flex-col gap-3 h-full">
              <div className="relative aspect-square w-full rounded-lg overflow-hidden shadow-lg flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-400">
                <img 
                  src={`${import.meta.env.BASE_URL}images/liked-cover.png`}
                  alt="Liked Songs" 
                  className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-50"
                />
                <LibraryIcon className="w-16 h-16 text-white drop-shadow-lg" />
              </div>
              <div className="flex flex-col gap-1 mt-auto">
                <h3 className="font-display font-bold text-foreground text-base line-clamp-1">Liked Songs</h3>
                <p className="text-sm text-muted-foreground">Auto playlist</p>
              </div>
            </div>
          </Link>

          {/* User Playlists */}
          {playlists.map((playlist) => (
            <Link key={playlist.id} href={`/playlist/${playlist.id}`}>
              <div className="group relative bg-card hover:bg-white/5 border border-transparent hover:border-white/10 rounded-xl p-4 transition-colors duration-300 cursor-pointer flex flex-col gap-3 h-full">
                <div className="relative aspect-square w-full rounded-lg overflow-hidden shadow-lg bg-secondary">
                  <img 
                    src={`${import.meta.env.BASE_URL}images/default-playlist.png`}
                    alt={playlist.name} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col gap-1 mt-auto">
                  <h3 className="font-display font-bold text-foreground text-base line-clamp-1 group-hover:text-primary transition-colors">
                    {playlist.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">{playlist.songCount} songs</p>
                </div>
              </div>
            </Link>
          ))}
        </motion.div>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 text-center max-w-md mx-auto">
          <LibraryIcon className="w-16 h-16 text-muted-foreground mb-6" />
          <h2 className="text-2xl font-display font-bold text-foreground mb-2">Build your library</h2>
          <p className="text-muted-foreground mb-8">Save songs you like or create playlists to easily find them here.</p>
        </div>
      )}
    </div>
  );
}
