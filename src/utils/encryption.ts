export const generateKeyPair = async () => {
  const keyPair = await window.crypto.subtle.generateKey(
    {
      name: "RSA-OAEP",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["encrypt", "decrypt"]
  );

  const publicKey = await window.crypto.subtle.exportKey(
    "spki",
    keyPair.publicKey
  );
  
  return {
    publicKey: btoa(String.fromCharCode(...new Uint8Array(publicKey))),
    privateKey: keyPair.privateKey,
  };
};

export const encryptMessage = async (message: string, publicKeyBase64: string) => {
  const publicKey = await window.crypto.subtle.importKey(
    "spki",
    Uint8Array.from(atob(publicKeyBase64), c => c.charCodeAt(0)),
    {
      name: "RSA-OAEP",
      hash: "SHA-256",
    },
    true,
    ["encrypt"]
  );

  const encoded = new TextEncoder().encode(message);
  const encrypted = await window.crypto.subtle.encrypt(
    {
      name: "RSA-OAEP"
    },
    publicKey,
    encoded
  );

  return btoa(String.fromCharCode(...new Uint8Array(encrypted)));
};

export const decryptMessage = async (
  encryptedMessage: string,
  privateKey: CryptoKey
) => {
  const decrypted = await window.crypto.subtle.decrypt(
    {
      name: "RSA-OAEP"
    },
    privateKey,
    Uint8Array.from(atob(encryptedMessage), c => c.charCodeAt(0))
  );

  return new TextDecoder().decode(decrypted);
};