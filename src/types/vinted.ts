import { Timestamp } from 'firebase/firestore';
import { title } from 'process';

/* ------------------------------------------------------------------ */
/* Utilisateurs (Phase 1)                                              */
/* ------------------------------------------------------------------ */

/** Profil public d'un utilisateur, stocké dans Firestore : users/{uid} */
export type ContactType = 'facebook' | 'instagram' | 'phone';

export interface UserContact{
  id: string;
  type: ContactType;
  label : string;
  value: string;
}

export interface UserProfile {
  uid: string;          // = UID Firebase Authentication
  email: string;
  pseudo: string;
  contacts?: UserContact[];
  facebookUrl? : string | null;
  createdAt: Timestamp;
}

export interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
  pseudo: string;
  facebookUrl?: string | null;
}


export interface ListingDoc {
  title: string;
  description: string;
  price: number;        
  imageUrl: string;     
  sellerId: string;   
  sellerName: string;
  categorieId: string;  // id du document dans la collection "categories"
  createdAt: Timestamp;
}

export interface FavoriteDoc {
  listingId: string;
  createdAt: Timestamp;
  title: string;
  price: number;
  imageUrl: string;
  sellerName : string;
  sellerId: string
}

export interface Listing extends ListingDoc {
  id: string;
}

export interface FavoriteItem extends FavoriteDoc{
  id: string;
}

export interface Categorie {
  id: string; 
  nom: string;
}

export interface NewListingForm {
  title: string;
  description: string;
  price: number | null; // null tant que le champ est vide
  photo: Blob | null;   // photo choisie, avant upload dans Storage
  categorieId: string | null; // null tant qu'aucune catégorie n'est choisie
}

/** Réponse générique des services : soit des données, soit un code d'erreur */
export interface ServiceResponse<T> {
  data: T | null;
  error: string | null;
}

export interface NouvelArticle {
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  sellerId: string;
  sellerName: string;
  categorieId: string;
}

