
import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MessageSquare, Loader2 } from "lucide-react";
import { pipeline } from "@huggingface/transformers";
import { useToast } from "@/hooks/use-toast";

export const AIChatDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    try {
      setLoading(true);
      const generator = await pipeline(
        "text-generation",
        "onnx-community/gpt2-medium",
        { device: "webgpu" }
      );

      const result = await generator(message, {
        max_length: 50,
        temperature: 0.7,
      });

      // Handle both array and single result formats
      const generatedText = Array.isArray(result) 
        ? result[0].text 
        : result.text;

      setResponse(generatedText);
    } catch (error) {
      console.error("AI chat error:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to generate response. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(true)}
        className="text-primary hover:text-primary/80 transition-colors"
      >
        <MessageSquare className="h-5 w-5" />
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md">
          <DialogTitle>Chat with AI Assistant</DialogTitle>
          
          <div className="space-y-4">
            <div className="h-[300px] overflow-y-auto p-4 rounded-lg bg-muted">
              {response && (
                <div className="bg-background p-3 rounded-lg shadow">
                  {response}
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-3 py-2 rounded-md border"
                disabled={loading}
              />
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Send"
                )}
              </Button>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
