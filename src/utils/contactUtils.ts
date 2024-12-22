import { supabase } from "@/integrations/supabase/client";

export const ensureContactExists = async (currentUserId: string, contactId: string) => {
  if (!currentUserId || !contactId) return false;
  
  const { data: existingContact } = await supabase
    .from('contacts')
    .select()
    .eq('user_id', currentUserId)
    .eq('contact_id', contactId)
    .maybeSingle();

  if (!existingContact) {
    const { error } = await supabase
      .from('contacts')
      .insert([
        { user_id: currentUserId, contact_id: contactId }
      ]);
    
    if (error) {
      console.error('Error creating contact:', error);
      return false;
    }
  }
  
  return true;
};