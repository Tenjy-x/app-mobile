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
            </ion-item>
        </ion-list>
        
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
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonButton, IonSpinner} from '@ionic/vue';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/firebase';
import { authService } from '@/services/auth';
import type { UserProfile } from '@/types/vinted';

const router = useRouter();
const loading = ref(true);
const pseudo = ref<string>('');
const email = ref<string>('');
const facebookUrl = ref('');

onMounted(async () => {
    try {
        const { user } = await FirebaseAuthentication.getCurrentUser();
        email.value = user?.email ?? '';
        const snap = await getDoc(doc(db, 'users', user?.uid || ''));
        if (snap.exists()) {
            const data = snap.data() as UserProfile;
            pseudo.value = data.pseudo ?? '';
        }
        else{
            pseudo.value = user?.displayName ?? '';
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
