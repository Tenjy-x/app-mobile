import { doc, getDoc } from "firebase/firestore";
import { db } from "@/firebase";
import type { UserProfile } from "@/types/vinted";

/** Profil d'un utilisateur (collection "users"), ou null s'il n'a pas de profil */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
    const snap = await getDoc(doc(db, "users", uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
}
