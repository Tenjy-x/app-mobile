<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/accueil"></ion-back-button>
        </ion-buttons>
        <ion-title>Profil vendeur</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div v-if="loading" class="ion-text-center">
        <ion-spinner></ion-spinner>
      </div>

      <p v-else-if="errorMessage" class="erreur">{{ errorMessage }}</p>

      <template v-else-if="profile">
        <ion-list>
          <ion-item>
            <ion-label>
              <h2>Pseudo</h2>
              <p>{{ profile.pseudo || 'Non renseigné' }}</p>
            </ion-label>
          </ion-item>

          <ion-item v-if="profile.facebookUrl">
            <ion-label>
              <h2>Facebook</h2>
              <a :href="profile.facebookUrl" target="_blank" rel="noopener noreferrer">
                {{ profile.facebookUrl }}
              </a>
            </ion-label>
          </ion-item>

          <ion-item v-else>
            <ion-label>
              <h2>Facebook</h2>
              <p>Non renseigné</p>
            </ion-label>
          </ion-item>
        </ion-list>

        <p v-if="profileFromListingOnly" class="note ion-padding-top">
          Profil détaillé non renseigné (affichage depuis une annonce).
        </p>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonSpinner,
  IonButtons,
  IonBackButton,
} from '@ionic/vue';
import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '@/firebase';
import type { ListingDoc, UserProfile } from '@/types/vinted';

const route = useRoute();
const loading = ref(true);
const errorMessage = ref('');
const profile = ref<Pick<UserProfile, 'pseudo' | 'facebookUrl'> | null>(null);
const profileFromListingOnly = ref(false);

onMounted(async () => {
  const sellerId = route.params.sellerId;
  const uid = typeof sellerId === 'string' ? sellerId : '';
  if (!uid) {
    errorMessage.value = 'Vendeur introuvable.';
    loading.value = false;
    return;
  }
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      profile.value = {
        pseudo: data.pseudo ?? '',
        facebookUrl: data.facebookUrl ?? null,
      };
      profileFromListingOnly.value = false;
      return;
    }

    const q = query(
      collection(db, 'listings'),
      where('sellerId', '==', uid),
      limit(1),
    );
    const listingSnap = await getDocs(q);
    if (!listingSnap.empty) {
      const d = listingSnap.docs[0].data() as ListingDoc;
      profile.value = {
        pseudo: d.sellerName || 'Non renseigné',
        facebookUrl: null,
      };
      profileFromListingOnly.value = true;
      return;
    }

    errorMessage.value = 'Profil vendeur introuvable.';
  } catch (e: any) {
    const code = e?.code ?? '';
    if (code === 'permission-denied') {
      errorMessage.value = "Accès refusé aux données vendeur (vérifiez les règles Firestore).";
    } else {
      errorMessage.value = e?.message ?? 'Erreur de chargement.';
    }
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.erreur {
  color: var(--ion-color-danger);
}
.note {
  font-size: 13px;
  color: var(--ion-color-medium);
}
</style>