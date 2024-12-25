import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

interface ChatContactManagerProps {
  currentUserId: string | undefined;
  selectedUserId: string;
}

export const ChatContactManager = ({ currentUserId, selectedUserId }: ChatContactManagerProps) => {
  const { toast } = useToast();

  useEffect(() => {
    const createContact = async () => {
      if (!currentUserId) return;
      
      // Prevent users from adding themselves as contacts
      if (currentUserId === selectedUserId) {
        console.log('Cannot add self as contact');
        return;
      }
      
      try {
        const { error } = await supabase
          .from('contacts')
          .upsert(
            { user_id: currentUserId, contact_id: selectedUserId },
            { 
              onConflict: 'user_id,contact_id',
              ignoreDuplicates: true 
            }
          );

        if (error) {
          console.error('Error creating contact:', error);
          // Only show toast for non-duplicate errors
          if (!error.message.includes('duplicate')) {
            toast({
              variant: "destructive",
              title: "Error",
              description: "Failed to establish contact",
            });
          }
        }
      } catch (error) {
        console.error('Error in createContact:', error);
      }
    };

    createContact();
  }, [currentUserId, selectedUserId, toast]);

  return null;
};