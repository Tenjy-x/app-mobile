// src/services/storage.ts
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

const storage = getStorage();

// Fonction utilitaire pour convertir la Base64 (du plugin Camera) en Blob
const base64ToBlob = (base64Data: string): Blob => {
  // On sépare l'entête (data:image/jpeg;base64,) des données réelles
  const parts = base64Data.split(',');
  const byteCharacters = atob(parts[1]);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: 'image/jpeg' });
};

export async function uploadImage(base64Image: string): Promise<string> {
  try {
    const blob = base64ToBlob(base64Image);
    // On génère un nom de fichier unique basé sur la date
    const filename = `articles/${Date.now()}.jpg`;
    const storageRef = ref(storage, filename);
    
    // Upload
    await uploadBytes(storageRef, blob);
    
    // Récupération de l'URL publique
    const downloadUrl = await getDownloadURL(storageRef);
    return downloadUrl;
  } catch (error) {
    console.error("Erreur lors de l'upload de l'image:", error);
    throw new Error("Impossible d'uploader l'image.");
  }
}