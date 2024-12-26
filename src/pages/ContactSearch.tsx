import { ContactList } from "@/components/chat/ContactList";

const ContactSearch = () => {
  const handleSelectUser = (userId: string) => {
    // Navigate to chat with this user
    window.location.href = `/?userId=${userId}`;
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Find Contacts</h1>
      <ContactList onSelectUser={handleSelectUser} selectedUserId={null} />
    </div>
  );
};

export default ContactSearch;