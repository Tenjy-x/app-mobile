<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/profil"></ion-back-button>
        </ion-buttons>
        <ion-title>Mes favoris</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <div v-if="loading" class="centre">
        <ion-spinner></ion-spinner>
      </div>

      <p v-else-if="errorMessage" class="centre erreur">{{ errorMessage }}</p>

      <p v-else-if="favorites.length === 0" class="centre vide">
        Aucun favori pour le moment.
      </p>

      <div v-else>
        <ion-card v-for="fav in favorites" :key="fav.id" button :router-link="`/tabs/accueil/${fav.id}`">
          <img v-if="fav.imageUrl" :src="fav.imageUrl" :alt="fav.title || 'Article'" />
          <ion-card-header>
            <ion-card-subtitle v-if="fav.price != null">{{ formatPrix(fav.price) }}</ion-card-subtitle>
            <ion-card-title>{{ fav.title || 'Article' }}</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <p class="vendeur">Vendu par {{ fav.sellerName || '—' }}</p>
            <!-- <ion-button v-if="fav.sellerId" fill="clear" size="small" @click.stop="goToSeller(fav.sellerId)">Voir le vendeur</ion-button> -->
            <ion-button fill="clear" color="danger" size="small" @click="removeFav(fav.id)">
              <ion-icon slot="start" :icon="heartDislikeOutline"></ion-icon>
              Retirer
            </ion-button>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSpinner,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonButton,
  IonIcon,
  IonButtons,
  IonBackButton,
} from '@ionic/vue';
import { heartDislikeOutline } from 'ionicons/icons';
import { getMyFavorites, removeFavorite } from '@/services/favorites';
import { formatPrix } from '@/Utils/format';
import { useRouter } from 'vue-router';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import type { FavoriteItem } from '@/types/vinted';

const loading = ref(true);
const errorMessage = ref('');
const favorites = ref<FavoriteItem[]>([]);
const router = useRouter();
const currentUid = ref<string | null>(null);

function goToSeller(sellerId: string): void {
  if (!sellerId) {
    return;
  }
  router.push(currentUid.value === sellerId ? '/tabs/profil' : `/tabs/profil/${sellerId}`);
}

async function load(): Promise<void> {
  const { user } = await FirebaseAuthentication.getCurrentUser();
  currentUid.value = user?.uid ?? null;
  loading.value = true;
  errorMessage.value = '';
  try {
    favorites.value = await getMyFavorites();
  } catch (e: any) {
    errorMessage.value = e?.code ?? e?.message ?? 'Erreur inconnue';
  } finally {
    loading.value = false;
  }
}

async function removeFav(listingId: string): Promise<void> {
  try {
    await removeFavorite(listingId);
    favorites.value = favorites.value.filter((f) => f.id !== listingId);
  } catch (e: any) {
    errorMessage.value = e?.code ?? e?.message ?? 'Impossible de retirer le favori.';
  }
}

onMounted(load);
</script>

<style scoped>
.centre {
  text-align: center;
  margin-top: 40%;
}
.erreur {
  color: var(--ion-color-danger);
}
.vide {
  color: var(--ion-color-medium);
}
.vendeur {
  margin-top: 8px;
  font-size: 13px;
  color: var(--ion-color-medium);
}
ion-card img {
  width: 100%;
  height: 220px;
  object-fit: cover;
}
</style>