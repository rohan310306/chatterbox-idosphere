import { StoryViewer } from "@/components/stories/StoryViewer";
import { StoryUploader } from "@/components/stories/StoryUploader";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Stories = () => {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Stories</h1>
      </div>
      <StoryUploader />
      <StoryViewer />
    </div>
  );
};

export default Stories;