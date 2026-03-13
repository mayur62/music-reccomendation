import { Link, useLocation } from "wouter";
import { Home, Search, Library, PlusCircle, Heart, Music } from "lucide-react";
import { useUserData, useMusicMutations } from "@/hooks/use-music-api";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Sidebar() {
  const [location] = useLocation();
  const { playlists } = useUserData();
  const { createPlaylist } = useMusicMutations();
  const [isCreating, setIsCreating] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");

  const handleCreate = () => {
    if (newPlaylistName.trim()) {
      createPlaylist(newPlaylistName.trim());
      setNewPlaylistName("");
      setIsCreating(false);
    }
  };

  const NavItem = ({ href, icon: Icon, label }: { href: string, icon: any, label: string }) => {
    const isActive = location === href;
    return (
      <Link href={href} className={`flex items-center gap-4 px-3 py-3 rounded-md transition-colors font-medium text-sm ${isActive ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'}`}>
        <Icon className={`w-6 h-6 ${isActive ? 'fill-current' : ''}`} />
        {label}
      </Link>
    );
  };

  return (
    <div className="w-64 bg-sidebar h-full flex flex-col text-sidebar-foreground border-r border-sidebar-border">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-2 text-foreground font-display font-bold text-2xl tracking-tighter mb-8 cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
            <Music className="w-5 h-5 fill-current" />
          </div>
          MoodTunes
        </Link>
        
        <nav className="flex flex-col gap-2">
          <NavItem href="/" icon={Home} label="Home" />
          <NavItem href="/search" icon={Search} label="Search" />
          <NavItem href="/library" icon={Library} label="Your Library" />
        </nav>
      </div>

      <div className="px-6 py-4">
        <nav className="flex flex-col gap-3">
          <button 
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-4 text-muted-foreground hover:text-foreground transition-colors font-medium text-sm group"
          >
            <div className="bg-white/10 group-hover:bg-white/20 p-1.5 rounded-sm transition-colors">
              <PlusCircle className="w-5 h-5 text-foreground" />
            </div>
            Create Playlist
          </button>
          
          <Link href="/liked" className="flex items-center gap-4 text-muted-foreground hover:text-foreground transition-colors font-medium text-sm group">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-400 p-1.5 rounded-sm transition-opacity group-hover:opacity-80">
              <Heart className="w-5 h-5 text-white fill-current" />
            </div>
            Liked Songs
          </Link>
        </nav>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-2 pb-24 scrollbar-hide border-t border-white/5 mt-2">
        <div className="flex flex-col gap-3 mt-4">
          {playlists.map(playlist => (
            <Link key={playlist.id} href={`/playlist/${playlist.id}`} className={`text-sm line-clamp-1 hover:text-foreground transition-colors ${location === `/playlist/${playlist.id}` ? 'text-primary' : 'text-muted-foreground'}`}>
              {playlist.name}
            </Link>
          ))}
        </div>
      </div>

      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="sm:max-w-md bg-card border-card-border">
          <DialogHeader>
            <DialogTitle className="text-xl">Create Playlist</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input 
              autoFocus
              placeholder="My Awesome Playlist"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              className="bg-input border-none text-lg h-12"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!newPlaylistName.trim()} className="text-primary-foreground font-semibold">
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
