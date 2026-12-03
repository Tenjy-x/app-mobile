import{collection, deleteDoc, doc, getDocs, serverTimestamp, setDoc} from "firebase/firestore";
import { db } from "@/firebase";
import { Favorite, FavoriteDoc, Listing } from "@/types/vinted";
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { get } from "http";
import { sync } from "ionicons/icons";

async function requiredUid() : Promise<string>{
    const { user } = await FirebaseAuthentication.getCurrentUser();
    if (!user) {
        throw new Error("Utilisteur non connecte.");
    }
    return user.uid;
}

export function favoriteCollectionPath(uid: string){
    return collection(db, 'users', uid, 'favorites');
}

export async function getMyFavoriteIds(): Promise<Set<string>> {
    const uid = await requiredUid();
    const snap = await getDocs(favoriteCollectionPath(uid));
    return new Set(snap.docs.map((d) => d.id));
}

export async function getMyFavorites(): Promise<FavoriteItem[]>{
    const uid = await requiredUid();
    const snap = await getDocs(favoriteCollectionPath(uid));
    return snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as FavoriteDoc)
    }));
}

export async function addFavorite(listing: Pick<Listing, 'id' | 'title' | 'price' | 'imageUrl'| 'sellerName'>): Promise<void>{
    const uid = await requiredUid();
    await setDoc(doc(db, 'users', uid, 'favorites', listing.id), {
        listingId: listing.id,
        titre: listing.title,
        prix: listing.price,
        imageUrl: listing.imageUrl,
        vendeurNom: listing.sellerName,
        createdAt: serverTimestamp(),
    } satisfies Omit<FavoriteDoc, 'createdAt'> & { createdAt: unknown});
}

export async function removeFavorite(listingId: string): Promise<void>{
    const uid = await requiredUid();
    await deleteDoc(doc(db, 'users', uid, 'favorites', listingId));
}

export async function toggleFavorite(listing: Pick<Listing, 'id' | 'title' | 'price' | 'imageUrl' | 'sellerName'>, isFav: boolean): Promise<void>{
    if (isFav) {
        await removeFavorite(listing.id);
    }else{
        await addFavorite(listing);
    }
}