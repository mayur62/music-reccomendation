import { useEffect, useRef, useState } from "react";
import { usePlayerStore } from "@/store/player";
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Shuffle, Repeat } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { getSessionId } from "@/lib/session";
import { Heart } from "lucide-react";
import { useMusicMutations, useUserData } from "@/hooks/use-music-api";
import { useGetRecommendations } from "@workspace/api-client-react";

export function Player() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const { currentSong, isPlaying, volume, play, pause, resume, next, prev, setProgress } = usePlayerStore();
  const [localProgress, setLocalProgress] = useState(0);
  const { trackProgress, toggleLike } = useMusicMutations();
  const { likedSongs } = useUserData();
  const isLiked = currentSong && likedSongs.some(s => s.id === currentSong.id);
  const sessionId = getSessionId();

  // Recommendations mutation to fetch next songs if queue is empty
  const recommendMutation = useGetRecommendations();

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (!currentSong) return;
    
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("Playback prevented:", e));
    } else {
      audioRef.current?.pause();
    }
  }, [currentSong, isPlaying]);

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    const currentMs = audioRef.current.currentTime * 1000;
    setLocalProgress(currentMs);
    setProgress(currentMs);

    // Periodically send progress every 10 seconds for behavior tracking
    if (Math.floor(audioRef.current.currentTime) % 10 === 0 && Math.floor(audioRef.current.currentTime) !== 0) {
      if (currentSong) {
        trackProgress(currentSong.id, currentMs, currentSong.durationMs || 30000);
      }
    }
  };

  const fetchNextRecommendations = async (behavior: any) => {
    if (!currentSong) return;
    try {
      const res = await recommendMutation.mutateAsync({
        data: {
          seedSongId: currentSong.id,
          emotion: currentSong.emotion,
          behavior,
          sessionId
        }
      });
      if (res.songs && res.songs.length > 0) {
        usePlayerStore.getState().setQueue(res.songs);
        play(res.songs[0], res.songs.slice(1));
      }
    } catch (e) {
      console.error("Failed to fetch next", e);
    }
  };

  const handleEnded = () => {
    if (!currentSong || !audioRef.current) return;
    const currentMs = audioRef.current.currentTime * 1000;
    const durationMs = currentSong.durationMs || 30000;
    
    // Track final progress and behavior
    trackProgress(currentSong.id, currentMs, durationMs);
    
    const behavior = usePlayerStore.getState().calculateBehavior();
    const nextSong = next();
    
    if (!nextSong) {
      fetchNextRecommendations(behavior);
    }
  };

  const handleSkip = () => {
    if (!currentSong || !audioRef.current) return;
    const currentMs = audioRef.current.currentTime * 1000;
    const durationMs = currentSong.durationMs || 30000;
    
    trackProgress(currentSong.id, currentMs, durationMs);
    
    const behavior = usePlayerStore.getState().calculateBehavior();
    const nextSong = next();
    
    if (!nextSong) {
      fetchNextRecommendations(behavior);
    }
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const durationMs = currentSong?.durationMs || 30000;

  return (
    <div className="absolute bottom-0 left-0 right-0 h-24 glass z-50 px-4 flex items-center justify-between shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
      {/* Audio Element */}
      <audio
        ref={audioRef}
        src={currentSong?.previewUrl || ""}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      {/* Left: Now Playing Info */}
      <div className="w-[30%] flex items-center gap-4">
        {currentSong ? (
          <>
            <div className="relative group overflow-hidden rounded-md flex-shrink-0">
              <img src={currentSong.artworkUrl} alt="Album Art" className="w-14 h-14 object-cover" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-medium text-sm text-foreground line-clamp-1 hover:underline cursor-pointer">
                {currentSong.title}
              </span>
              <span className="text-xs text-muted-foreground line-clamp-1 hover:underline cursor-pointer">
                {currentSong.artist}
              </span>
            </div>
            <button onClick={() => toggleLike(currentSong.id)} className={`ml-2 text-muted-foreground hover:text-foreground transition-colors ${isLiked ? 'text-primary' : ''}`}>
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>
          </>
        ) : (
          <div className="text-sm text-muted-foreground font-medium">No song selected</div>
        )}
      </div>

      {/* Center: Controls & Progress */}
      <div className="flex-1 max-w-2xl flex flex-col items-center gap-2">
        <div className="flex items-center gap-6">
          <button className="text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50">
            <Shuffle className="w-4 h-4" />
          </button>
          <button onClick={prev} disabled={!currentSong} className="text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50">
            <SkipBack className="w-5 h-5 fill-current" />
          </button>
          <button 
            onClick={() => isPlaying ? pause() : resume()} 
            disabled={!currentSong}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-black hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
          </button>
          <button onClick={handleSkip} disabled={!currentSong} className="text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50">
            <SkipForward className="w-5 h-5 fill-current" />
          </button>
          <button className="text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50">
            <Repeat className="w-4 h-4" />
          </button>
        </div>
        
        <div className="w-full flex items-center gap-2 text-xs text-muted-foreground font-mono">
          <span className="w-10 text-right">{formatTime(localProgress)}</span>
          <Slider 
            value={[localProgress]} 
            max={durationMs} 
            step={100}
            className="flex-1 cursor-pointer [&>span:first-child]:h-1 [&>span:first-child]:bg-white/20 [&_[role=slider]]:hidden hover:[&_[role=slider]]:block [&_[role=slider]]:h-3 [&_[role=slider]]:w-3 hover:[&>span:first-child>span]:bg-primary"
            onValueChange={([val]) => {
              if (audioRef.current) {
                audioRef.current.currentTime = val / 1000;
                setLocalProgress(val);
              }
            }}
            disabled={!currentSong}
          />
          <span className="w-10 text-left">{formatTime(durationMs)}</span>
        </div>
      </div>

      {/* Right: Volume */}
      <div className="w-[30%] flex justify-end items-center gap-3 pr-4">
        <button onClick={() => usePlayerStore.getState().setVolume(volume === 0 ? 0.8 : 0)} className="text-muted-foreground hover:text-foreground">
          {volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <div className="w-24">
          <Slider 
            value={[volume * 100]} 
            max={100} 
            className="cursor-pointer [&>span:first-child]:h-1 [&>span:first-child]:bg-white/20 [&_[role=slider]]:hidden hover:[&_[role=slider]]:block [&_[role=slider]]:h-3 [&_[role=slider]]:w-3 hover:[&>span:first-child>span]:bg-primary"
            onValueChange={([val]) => usePlayerStore.getState().setVolume(val / 100)}
          />
        </div>
      </div>
    </div>
  );
}
