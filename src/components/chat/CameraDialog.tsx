import { useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CameraDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPhotoTaken?: (url: string) => void;
}

export const CameraDialog = ({ open, onOpenChange, onPhotoTaken }: CameraDialogProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      startCamera();
    } else {
      stopCamera();
    }
  }, [open]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Camera Error",
        description: "Could not access camera",
      });
      onOpenChange(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject instanceof MediaStream) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
  };

  const takePicture = () => {
    if (!videoRef.current) return;
    
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.drawImage(videoRef.current, 0, 0);
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      
      try {
        const file = new File([blob], "camera-photo.jpg", { type: "image/jpeg" });
        const fileExt = file.name.split('.').pop();
        const filePath = `${crypto.randomUUID()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('chat-attachments')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('chat-attachments')
          .getPublicUrl(filePath);

        onPhotoTaken?.(publicUrl);
        onOpenChange(false);
        
        toast({
          title: "Success",
          description: "Photo captured successfully!",
        });
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Upload Error",
          description: "Failed to upload photo",
        });
      }
    }, 'image/jpeg', 0.8);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogTitle>Take a Photo</DialogTitle>
        <div className="relative">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full rounded-lg"
          />
          <Button
            className="absolute bottom-4 left-1/2 transform -translate-x-1/2"
            onClick={takePicture}
          >
            Take Photo
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};