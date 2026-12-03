import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/firebase";
import type { UserProfile, UserContact } from "@/types/vinted";
import { FirebaseAuthentication } from "@capacitor-firebase/authentication";

/** Profil d'un utilisateur (collection "users"), ou null s'il n'a pas de profil */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
    const snap = await getDoc(doc(db, "users", uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
}

export async function updateUserProfile(uid:string, data: {pseudo: string; contacts: UserContact[]},): Promise<void> {
    await setDoc(doc(db, 'users', uid),
    {
        uid,
        pseudo: data.pseudo,
        contacts: data.contacts,
        updatedAt: serverTimestamp(),
    },
    {merge: true});

    await FirebaseAuthentication.updateProfile({displayName: data.pseudo});
}

export function legacyFacebookContact(profile: UserProfile | null): UserContact[] {
    if (!profile) {
        return [];
    }
    return profile.facebookUrl ? [{id: 'legacy-facebook', type: 'facebook', label: 'Facebook', value: profile.facebookUrl}]: [];
}