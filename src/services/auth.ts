// import { createUserWithEmailAndPassword , signInWithEmailAndPassword , signInWithEmailLink, signOut, User  } from "firebase/auth";
import {FirebaseAuthentication , User} from '@capacitor-firebase/authentication';
import "../firebase"; // garantit que initializeApp() a été appelé avant le plugin

export interface AuthResponse {
    user :  User | null;
    error : string | null;
}

export const authService = {
    async register(email:string , password:string) : Promise<AuthResponse> {
        try {
            const usercredential = await FirebaseAuthentication.createUserWithEmailAndPassword({email , password})
            return {user: usercredential.user , error:null}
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

    // async logWithEmail() : Promise<AuthResponse> {
    //     try {
    //         const UserEmail = await firebaseAuthe.signInWithGoogle()
    //     }
    // }
}