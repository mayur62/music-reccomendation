import { Badge } from "@/components/ui/badge";
import { SongEmotion } from "@workspace/api-client-react";
import { Sparkles, Frown, Flame, Wind, Zap, Circle } from "lucide-react";

interface EmotionBadgeProps {
  emotion: SongEmotion;
  className?: string;
}

const emotionConfig: Record<SongEmotion, { color: string, icon: React.ReactNode, label: string }> = {
  [SongEmotion.happy]: { color: "bg-amber-500/10 text-amber-500 border-amber-500/20", icon: <Sparkles className="w-3 h-3 mr-1" />, label: "Happy" },
  [SongEmotion.sad]: { color: "bg-blue-500/10 text-blue-500 border-blue-500/20", icon: <Frown className="w-3 h-3 mr-1" />, label: "Sad" },
  [SongEmotion.angry]: { color: "bg-red-500/10 text-red-500 border-red-500/20", icon: <Flame className="w-3 h-3 mr-1" />, label: "Angry" },
  [SongEmotion.calm]: { color: "bg-teal-500/10 text-teal-500 border-teal-500/20", icon: <Wind className="w-3 h-3 mr-1" />, label: "Calm" },
  [SongEmotion.excited]: { color: "bg-orange-500/10 text-orange-500 border-orange-500/20", icon: <Zap className="w-3 h-3 mr-1" />, label: "Excited" },
  [SongEmotion.neutral]: { color: "bg-gray-500/10 text-gray-400 border-gray-500/20", icon: <Circle className="w-3 h-3 mr-1" />, label: "Neutral" },
};

export function EmotionBadge({ emotion, className = "" }: EmotionBadgeProps) {
  const config = emotionConfig[emotion] || emotionConfig[SongEmotion.neutral];
  
  return (
    <Badge variant="outline" className={`font-medium border no-default-hover-elevate ${config.color} ${className}`}>
      {config.icon}
      {config.label}
    </Badge>
  );
}
