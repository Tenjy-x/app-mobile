import {collection , getDocs , addDoc, serverTimestamp, getDoc } from "firebase/firestore";
import {db} from "@/firebase"
import { Listing, ListingDoc , NouvelArticle } from "@/types/vinted";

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