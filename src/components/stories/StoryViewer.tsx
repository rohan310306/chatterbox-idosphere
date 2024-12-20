import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface Story {
  id: string;
  media_url: string;
  user_id: string;
  created_at: string;
  profiles: {
    username: string;
    avatar_url: string;
  };
}

export const StoryViewer = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const { data: stories = [] } = useQuery({
    queryKey: ['stories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stories')
        .select(`
          *,
          profiles (
            username,
            avatar_url
          )
        `)
        .gte('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Story[];
    },
  });

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % stories.length);
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + stories.length) % stories.length);
  };

  if (stories.length === 0) {
    return null;
  }

  const currentStory = stories[currentIndex];

  return (
    <div className="relative w-full h-[300px] mb-8 rounded-lg overflow-hidden bg-background">
      <img
        src={currentStory.media_url}
        alt={`Story by ${currentStory.profiles.username}`}
        className="w-full h-full object-cover"
      />
      <div className="absolute top-4 left-4 flex items-center gap-2">
        <img
          src={currentStory.profiles.avatar_url}
          alt={currentStory.profiles.username}
          className="w-8 h-8 rounded-full"
        />
        <span className="text-white font-semibold">
          {currentStory.profiles.username}
        </span>
      </div>
      <div className="absolute inset-0 flex items-center justify-between px-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="text-white hover:bg-black/20"
        >
          <ChevronLeft className="h-8 w-8" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleNext}
          disabled={currentIndex === stories.length - 1}
          className="text-white hover:bg-black/20"
        >
          <ChevronRight className="h-8 w-8" />
        </Button>
      </div>
    </div>
  );
};