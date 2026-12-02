// import { createUserWithEmailAndPassword , signInWithEmailAndPassword , signInWithEmailLink, signOut, User  } from "firebase/auth";
import {FirebaseAuthentication , User} from '@capacitor-firebase/authentication';
import "../firebase"; // garantit que initializeApp() a été appelé avant le plugin
import { doc, serverTimestamp, setDoc} from 'firebase/firestore';
import { db } from '../firebase';


export interface AuthResponse {
    user :  User | null;
    error : string | null;
}

export const authService = {
    async register(email:string , password:string, pseudo:string, facebookUrl?: string | null) : Promise<AuthResponse> {
        try {
            const usercredential = await FirebaseAuthentication.createUserWithEmailAndPassword({email , password});
            const user = usercredential.user;
            await FirebaseAuthentication.updateProfile({displayName:pseudo});
            await setDoc(doc(db, 'users', user?.uid || ''),{
                uid: user?.uid,
                email,
                pseudo,
                facebookUrl: facebookUrl?.trim() || null,
                createdAt: serverTimestamp(),
            });
            return {user, error:null}
        } catch (error: any) {
            return {user : null , error : error.code};
        } 
    },
    async login(email:string , password:string) : Promise<AuthResponse> {
        try {
            const userConnected = await FirebaseAuthentication.signInWithEmailAndPassword({email , password});
            return {user:userConnected.user , error:null}
        }catch(e : any) {
         return { user: null, error: e.code || e.message || 'unknown-error' };
        }
    },

    async logout() : Promise<{error: string | null}> {
        try {
            await FirebaseAuthentication.signOut();
            return { error: null}
        } catch (e : any) {
            return { error: e.code || e.message || 'unknown-error'};
        }
    },

    // async logWithEmail() : Promise<AuthResponse> {
    //     try {
    //         const UserEmail = await firebaseAuthe.signInWithGoogle()
    //     }
    // }
}