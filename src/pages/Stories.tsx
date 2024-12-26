import { StoryViewer } from "@/components/stories/StoryViewer";
import { StoryUploader } from "@/components/stories/StoryUploader";

const Stories = () => {
  return (
    <div className="container mx-auto py-8">
      <StoryUploader />
      <StoryViewer />
    </div>
  );
};

export default Stories;