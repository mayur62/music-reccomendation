import { create } from 'zustand';
import { Song, RecommendRequestBehavior } from '@workspace/api-client-react';

interface PlayerState {
  currentSong: Song | null;
  queue: Song[];
  history: Song[];
  isPlaying: boolean;
  volume: number;
  progressMs: number;
  
  play: (song: Song, newQueue?: Song[]) => void;
  pause: () => void;
  resume: () => void;
  next: () => Song | null;
  prev: () => void;
  setVolume: (v: number) => void;
  setProgress: (ms: number) => void;
  addToQueue: (song: Song) => void;
  setQueue: (songs: Song[]) => void;
  
  // To track behavior calculations
  calculateBehavior: () => RecommendRequestBehavior;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentSong: null,
  queue: [],
  history: [],
  isPlaying: false,
  volume: 0.8,
  progressMs: 0,

  play: (song, newQueue) => set((state) => {
    // If playing a new song, add current to history
    const history = state.currentSong 
      ? [state.currentSong, ...state.history].slice(0, 50) 
      : state.history;
      
    return { 
      currentSong: song, 
      isPlaying: true, 
      progressMs: 0,
      queue: newQueue || state.queue,
      history
    };
  }),

  pause: () => set({ isPlaying: false }),
  resume: () => set({ isPlaying: true }),

  next: () => {
    const { queue, currentSong, history } = get();
    if (queue.length === 0) return null;
    
    const nextSong = queue[0];
    const newQueue = queue.slice(1);
    const newHistory = currentSong ? [currentSong, ...history].slice(0, 50) : history;
    
    set({ 
      currentSong: nextSong, 
      queue: newQueue, 
      history: newHistory,
      isPlaying: true,
      progressMs: 0
    });
    
    return nextSong;
  },

  prev: () => {
    const { history, currentSong, queue } = get();
    if (history.length === 0) {
      set({ progressMs: 0 }); // Just restart current
      return;
    }
    
    const prevSong = history[0];
    const newHistory = history.slice(1);
    const newQueue = currentSong ? [currentSong, ...queue] : queue;
    
    set({
      currentSong: prevSong,
      history: newHistory,
      queue: newQueue,
      isPlaying: true,
      progressMs: 0
    });
  },

  setVolume: (volume) => set({ volume }),
  setProgress: (progressMs) => set({ progressMs }),
  
  addToQueue: (song) => set((state) => ({ queue: [...state.queue, song] })),
  setQueue: (songs) => set({ queue: songs }),

  calculateBehavior: () => {
    const { progressMs, currentSong } = get();
    if (!currentSong) return null;
    
    // Default duration for previews is usually 30s
    const durationMs = currentSong.durationMs || 30000; 
    const percentage = progressMs / durationMs;
    
    if (percentage < 0.2) return 'skip';
    if (percentage < 0.8) return 'partial_listen';
    return 'full_listen';
  }
}));
