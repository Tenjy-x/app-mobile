<template>
    <ion-page>
        <ion-header>
            <ion-toolbar>
                <ion-title>Profil</ion-title>
            </ion-toolbar>
        </ion-header>
        <ion-content class="ion-padding">
            <div v-if="loading" class="ion-text-center">
                <ion-spinner></ion-spinner>
            </div>
            <template v-else>
                <ion-list>
            <ion-item>
                <ion-label>
                    <h2>Pseudo</h2>
                    <p>{{ pseudo || 'Non renseigne' }}</p>
                </ion-label>
            </ion-item>

            <ion-item>
                <ion-label>
                    <h2>Email</h2>
                    <p>{{ email || 'Non renseigne' }}</p>
                </ion-label>
            </ion-item>
            
            <ion-item v-if="facebookUrl">
                <ion-label>
                    <h2>Facebook</h2>
                    <a :href="facebookUrl" target="_blank" rel="noopener noreferrer">{{ facebookUrl }}</a>
                </ion-label>
                <ion-button slot="end" fill="clear" @click="editerProfil = true; newFacebookUrl =  facebookUrl">Modifier</ion-button>
            </ion-item>

            <ion-item v-else-if="!facebookUrl && !editerProfil">
                <ion-label>
                    <h2>Facebook</h2>
                    <p>Aucun lien Facebook</p>
                </ion-label>
                <ion-label slot="end" fill="outline" @click="editerProfil = true; newFacebookUrl = ''">Ajouter</ion-label>
            </ion-item>

            <ion-item v-if="editerProfil">
                <ion-label position="floating">Lien Facebook</ion-label>
                <ion-input v-model="newFacebookUrl" type="url" placeholder="https://facebook.com/..."></ion-input>
            </ion-item>
            <p v-if="saveError" style="color:red">{{ saveError }}</p>
            <div v-if="editerProfil" class="ion-padding">
                <ion-button expand="block" :disabled="saveLoading" @click="saveFacebokUrl">Enregister</ion-button>
                <ion-button expand="block" fill="clear" @click="editerProfil = false; saveError = ''">Annuler</ion-button>
            </div>
        </ion-list>
        <ion-button expand="block" fill="outline" class="ion-margin-top" @click="router.push('/tabs/favoris')">
            Mes favoris
        </ion-button>
                <ion-button expand="block" color="danger" @click="handleLogout">
                Se deconnecter
                </ion-button>
            </template>
        </ion-content>
    </ion-page>
</template>
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonButton, IonSpinner, IonInput,} from '@ionic/vue';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/firebase';
import { authService } from '@/services/auth';
import type { UserProfile } from '@/types/vinted';


const router = useRouter();
const loading = ref(true);
const pseudo = ref<string>('');
const email = ref<string>('');
const facebookUrl = ref('');
const editerProfil = ref(false);
const newFacebookUrl = ref('');
const saveLoading = ref(false);
const saveError = ref('');

const isValidFacebookUrl = (url: string): URL | null => {
    try {
      const parsed = new URL(url.trim());
      if (!/(^|\.)facebook\.com$/i.test(parsed.hostname)) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
}

const saveFacebokUrl = async (): Promise<void> => {
    saveError.value = '';
    const url = newFacebookUrl.value.trim();
    if (!url) {
        saveError.value = "Le lien est vide.";
        return;
    }
    if (!isValidFacebookUrl(url)) {
        saveError.value = "Le lien Facebook n'est pas valide.";
        return;
    }
    saveLoading.value = true;
    try {
        const { user } = await FirebaseAuthentication.getCurrentUser();
        if (!user) {
            throw new Error("Utilisateur non authentifié.");
        }
        await updateDoc(doc(db, 'users', user.uid), {facebookUrl: url});
        facebookUrl.value = url;
        editerProfil.value = false;
    } catch (e) {
        console.error(e);
        saveError.value = "Impossible d'enregistrer le lien.";
    } finally {
        saveLoading.value = false;
    }
}

onMounted(async () => {
    try {
        const { user } = await FirebaseAuthentication.getCurrentUser();
        if (!user) {
            return;
        }
        email.value = user?.email ?? '';
        const snap = await getDoc(doc(db, 'users', user?.uid ?? ''));
        if (snap.exists()) {
            const data = snap.data() as UserProfile;
            pseudo.value = data.pseudo ?? '';
            facebookUrl.value = data.facebookUrl ?? '';
        }
        else{
            pseudo.value = user?.displayName ?? '';
            facebookUrl.value = '';
        }
    } catch (error) {
        console.error('Error fetching user data:', error);
    } finally{
        loading.value = false;
    }
});



const handleLogout = async (): Promise<void> =>{
    await authService.logout();
    router.replace('/auth');
}
</script>
