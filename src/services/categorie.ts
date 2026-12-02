import { collection, getDocs, query, orderBy, doc, writeBatch } from "firebase/firestore";
import { db } from "@/firebase";
import type { Categorie } from "@/types/vinted";

const CATEGORIES_PAR_DEFAUT: Categorie[] = [
    { id: "vetements", nom: "Vêtements" },
    { id: "chaussures", nom: "Chaussures" },
    { id: "sacs", nom: "Sacs" },
    { id: "accessoires", nom: "Accessoires" },
    { id: "electronique", nom: "Électronique" },
    { id: "maison", nom: "Maison" },
];

async function creerCategoriesParDefaut(): Promise<void> {
    const batch = writeBatch(db);
    for (const categorie of CATEGORIES_PAR_DEFAUT) {
        batch.set(doc(db, "categories", categorie.id), { nom: categorie.nom });
    }
    await batch.commit();
}

export async function getAllCategorie(): Promise<Categorie[]> {
    const q = query(collection(db, "categories"), orderBy("nom"));
    let querysnapshot = await getDocs(q);

    if (querysnapshot.empty) {
        await creerCategoriesParDefaut();
        querysnapshot = await getDocs(q);
    }

    return querysnapshot.docs.map((d) => ({
        id: d.id,
        nom: d.data().nom as string,
    }));
}
