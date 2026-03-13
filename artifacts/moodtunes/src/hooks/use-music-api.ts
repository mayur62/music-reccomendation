import { useQueryClient } from '@tanstack/react-query';
import { 
  useGetPlaylists, 
  useGetLikedSongs, 
  useGetHistory,
  useCreatePlaylist,
  useLikeSong,
  useAddSongToPlaylist,
  useRemoveSongFromPlaylist,
  useDeletePlaylist,
  useUpdateProgress,
  useGetRecommendations,
  getGetLikedSongsQueryKey,
  getGetPlaylistsQueryKey,
  getGetHistoryQueryKey
} from '@workspace/api-client-react';
import { getSessionId } from '@/lib/session';

// Wrapper hooks that automatically inject the sessionId

export function useUserData() {
  const sessionId = getSessionId();
  
  const playlistsQuery = useGetPlaylists({ sessionId });
  const likedSongsQuery = useGetLikedSongs({ sessionId });
  const historyQuery = useGetHistory({ sessionId, limit: 20 });

  return {
    playlists: playlistsQuery.data?.playlists || [],
    likedSongs: likedSongsQuery.data?.songs || [],
    history: historyQuery.data?.songs || [],
    isLoading: playlistsQuery.isLoading || likedSongsQuery.isLoading || historyQuery.isLoading,
  };
}

export function useMusicMutations() {
  const queryClient = useQueryClient();
  const sessionId = getSessionId();

  const likeMutation = useLikeSong({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetLikedSongsQueryKey({ sessionId }) });
      }
    }
  });

  const createPlaylistMutation = useCreatePlaylist({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetPlaylistsQueryKey({ sessionId }) });
      }
    }
  });

  const deletePlaylistMutation = useDeletePlaylist({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetPlaylistsQueryKey({ sessionId }) });
      }
    }
  });

  const addSongMutation = useAddSongToPlaylist();
  const removeSongMutation = useRemoveSongFromPlaylist();
  const progressMutation = useUpdateProgress({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetHistoryQueryKey({ sessionId, limit: 20 }) });
      }
    }
  });

  return {
    toggleLike: (songId: number) => likeMutation.mutate({ data: { songId, sessionId } }),
    createPlaylist: (name: string) => createPlaylistMutation.mutate({ data: { name, sessionId } }),
    deletePlaylist: (playlistId: number) => deletePlaylistMutation.mutate({ playlistId }),
    addSongToPlaylist: (playlistId: number, songId: number) => 
      addSongMutation.mutate({ playlistId, data: { songId, sessionId } }),
    removeSongFromPlaylist: (playlistId: number, songId: number) =>
      removeSongMutation.mutate({ playlistId, data: { songId } }),
    trackProgress: (songId: number, playTimeMs: number, durationMs: number) =>
      progressMutation.mutate({ data: { songId, playTimeMs, durationMs, sessionId } }),
    isPending: likeMutation.isPending || createPlaylistMutation.isPending
  };
}
