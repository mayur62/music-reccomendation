import { useEffect, useState } from "react";
import { useGetRecommendations } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import { SongCard } from "@/components/shared/song-card";
import { useUserData } from "@/hooks/use-music-api";
import { motion } from "framer-motion";

export default function Home() {
  const sessionId = getSessionId();
  const { history, isLoading: userLoading } = useUserData();
  
  const { data: recData, isLoading: recsLoading } = useGetRecommendations({
    request: {
      body: JSON.stringify({ sessionId })
    }
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="flex flex-col h-full w-full bg-background overflow-y-auto pb-32 scrollbar-hide">
      {/* Dynamic Header Wash */}
      <div className="absolute top-0 left-0 right-0 h-80 bg-gradient-to-b from-primary/20 via-background/80 to-background pointer-events-none -z-10" />
      
      <div className="p-8 pt-12 z-10">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-display font-bold text-foreground mb-8"
        >
          {getGreeting()}
        </motion.h1>

        {/* Recently Played (History) */}
        {history && history.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xl font-bold font-display mb-6 text-foreground flex items-center justify-between">
              Recently Played
            </h2>
            <motion.div 
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6"
            >
              {history.slice(0, 6).map((entry) => (
                <motion.div key={`hist-${entry.song.id}`} variants={item}>
                  <SongCard song={entry.song} contextQueue={history.map(h => h.song)} />
                </motion.div>
              ))}
            </motion.div>
          </section>
        )}

        {/* AI Recommendations */}
        <section className="mb-12">
          <div className="mb-6">
            <h2 className="text-xl font-bold font-display text-foreground">Recommended for you</h2>
            {recData?.emotion && (
              <p className="text-sm text-muted-foreground mt-1">
                Based on your recent <span className="text-primary capitalize">{recData.emotion}</span> mood
              </p>
            )}
          </div>

          {recsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="flex flex-col gap-3">
                  <div className="w-full aspect-square bg-white/5 animate-pulse rounded-lg"></div>
                  <div className="h-4 bg-white/5 animate-pulse rounded w-3/4"></div>
                  <div className="h-3 bg-white/5 animate-pulse rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : recData?.songs && recData.songs.length > 0 ? (
            <motion.div 
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6"
            >
              {recData.songs.map((song) => (
                <motion.div key={`rec-${song.id}`} variants={item}>
                  <SongCard song={song} contextQueue={recData.songs} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="h-40 flex items-center justify-center border border-dashed border-white/10 rounded-xl">
              <p className="text-muted-foreground">Start playing songs to get recommendations.</p>
            </div>
          )}
        </section>
        
        {/* Placeholder Mood Sections for layout depth */}
        <section className="mb-12">
          <h2 className="text-xl font-bold font-display mb-6 text-foreground">Focus & Calm</h2>
          <div className="h-48 rounded-xl bg-gradient-to-r from-teal-900/40 to-emerald-900/40 border border-teal-500/10 flex items-center justify-center group cursor-pointer overflow-hidden relative">
            <div className="absolute inset-0 bg-[url('https://pixabay.com/get/g555046056148564278f9679ab377228da2521aef6191eae86d212b0cd2dc7e99c9a8d356b8ea46938644de5962ad18becf6fee3c28c2190c3bb18bf67df05b25_1280.jpg')] bg-cover bg-center opacity-20 group-hover:opacity-30 transition-opacity duration-700"></div>
            <div className="relative z-10 text-center">
              <h3 className="text-3xl font-display font-bold text-teal-100 mb-2 drop-shadow-md">Deep Focus</h3>
              <p className="text-teal-200/70 font-medium">Ambient sounds and calm beats</p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
