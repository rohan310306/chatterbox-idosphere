import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ImagePlus } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";

export const StoryUploader = () => {
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!user) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "You must be logged in to upload stories",
        });
        return;
      }

      setUploading(true);
      const file = event.target.files?.[0];
      if (!file) return;

      // Upload to storage
      const fileExt = file.name.split('.').pop();
      const filePath = `${crypto.randomUUID()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('stories')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('stories')
        .getPublicUrl(filePath);

      // Create story record with user_id
      const { error: dbError } = await supabase
        .from('stories')
        .insert([{ 
          media_url: publicUrl,
          user_id: user.id 
        }]);

      if (dbError) throw dbError;

      queryClient.invalidateQueries({ queryKey: ['stories'] });
      toast({
        title: "Success",
        description: "Your story has been uploaded!",
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to upload story",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mb-4">
      <Button
        variant="outline"
        className="w-full"
        disabled={uploading}
      >
        <label className="flex items-center gap-2 cursor-pointer">
          <ImagePlus className="h-4 w-4" />
          {uploading ? "Uploading..." : "Add Story"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleUpload}
            disabled={uploading}
          />
        </label>
      </Button>
    </div>
  );
};