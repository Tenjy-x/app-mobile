import {collection , getDocs , addDoc, serverTimestamp, getDoc , query , where, doc, deleteDoc} from "firebase/firestore";
import {db} from "@/firebase"
import { Listing, ListingDoc , NouvelArticle } from "@/types/vinted";
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';


export async function saveArticle(article : NouvelArticle) : Promise<string> {
    const ref = await addDoc(collection(db , "listings"), {
        ...article , 
        createdAt : serverTimestamp()
    });
    return ref.id;
}  

export async  function getAll(): Promise<Listing[]> {
    const listingref = collection(db , "listings");
    const querysnapshot = await getDocs(listingref);

    const articles = querysnapshot.docs.map((doc) => ({
        id:doc.id,
        ...(doc.data() as ListingDoc)
    })
    );
    return articles;
}

export async function getListingsExcludingUser(): Promise<Listing[]> {
    const currentUser = await FirebaseAuthentication.getCurrentUser();
    const userId = currentUser.user?.uid;

    if (!userId) {
        console.warn("Aucun utilisateur connecté, impossible d'exclure ses annonces.");
        return [];
    }

    const listingsRef = collection(db, "listings");

    try {
        const q = query(listingsRef, where("sellerId", "!=", userId));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map((doc) => {
            const data = doc.data() as ListingDoc;
            return {
                id: doc.id,
                ...data
            } as Listing; 
        });
    } catch (error) {
        console.error("Erreur lors de la récupération des annonces:", error);
        throw error; 
    }
}


/** Un seul article, par son id (page détail). Renvoie null s'il n'existe plus. */
export async function getListingById(id: string): Promise<Listing | null> {
    const snap = await getDoc(doc(db, "listings", id));
    if (!snap.exists()) {
        return null;
    }
    return { id: snap.id, ...(snap.data() as ListingDoc) };
}

/** Les articles mis en vente par l'utilisateur connecté, du plus récent au plus ancien */
export async function getMyListings(): Promise<Listing[]> {
    const { user } = await FirebaseAuthentication.getCurrentUser();
    if (!user) {
        return [];
    }

    const q = query(collection(db, "listings"), where("sellerId", "==", user.uid));
    const querySnapshot = await getDocs(q);

    const articles = querySnapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as ListingDoc),
    }));
    // Tri côté client : un orderBy avec where demanderait un index Firestore
    return articles.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
}

export async function deleteListing(id: string): Promise<void> {
    await deleteDoc(doc(db, "listings", id));
}
