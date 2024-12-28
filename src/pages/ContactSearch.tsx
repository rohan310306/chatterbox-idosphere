import { ContactList } from "@/components/chat/ContactList";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

const ContactSearch = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSelectUser = (userId: string) => {
    try {
      navigate(`/?userId=${userId}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to navigate to chat",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Find Contacts</h1>
      </div>
      <ContactList onSelectUser={handleSelectUser} selectedUserId={null} />
    </div>
  );
};

export default ContactSearch;