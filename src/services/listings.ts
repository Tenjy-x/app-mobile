import {collection , getDocs , addDoc, serverTimestamp, getDoc , query , where} from "firebase/firestore";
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

