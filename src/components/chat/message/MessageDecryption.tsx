import { useEffect, useState } from "react";
import { decryptMessage } from "@/utils/encryption";

interface MessageDecryptionProps {
  content: string;
  encryptedContent: string | null;
  privateKey?: CryptoKey;
  onDecrypted: (decryptedContent: string) => void;
}

export const useMessageDecryption = ({
  content,
  encryptedContent,
  privateKey,
  onDecrypted
}: MessageDecryptionProps) => {
  useEffect(() => {
    const decryptMessageContent = async () => {
      if (encryptedContent && privateKey) {
        try {
          const decrypted = await decryptMessage(encryptedContent, privateKey);
          onDecrypted(decrypted);
        } catch (error) {
          console.error('Failed to decrypt message:', error);
          // If decryption fails, fall back to plain content
          onDecrypted(content);
        }
      } else {
        // If no encryption, use plain content
        onDecrypted(content);
      }
    };

    decryptMessageContent();
  }, [encryptedContent, content, privateKey, onDecrypted]);
};