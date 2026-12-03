<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="barre-transparente">
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/accueil" text=""></ion-back-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <!-- Chargement -->
      <div v-if="loading" class="centre">
        <ion-spinner></ion-spinner>
      </div>

      <!-- Erreur ou article supprimé -->
      <div v-else-if="!article" class="centre">
        <p class="message-erreur">{{ error_message || "Cet article n'existe plus." }}</p>
        <ion-button fill="outline" router-link="/tabs/accueil">Retour à l'accueil</ion-button>
      </div>

      <template v-else>
        <!-- Grande photo -->
        <div class="photo">
          <img v-if="article.imageUrl" :src="article.imageUrl" :alt="article.title" />
        </div>

        <!-- Bloc d'informations qui remonte sur la photo -->
        <div class="fiche">
          <div class="prix grand-prix">{{ formatPrix(article.price) }}</div>
          <h1>{{ article.title }}</h1>

          <div class="meta">
            <ion-chip v-if="nomCategorie" color="secondary">{{ nomCategorie }}</ion-chip>
            <span v-if="datePublication" class="date">Publié le {{ datePublication }}</span>
          </div>

          <hr />

          <h2>Description</h2>
          <p class="description">{{ article.description || 'Aucune description.' }}</p>

          <hr />

          <!-- Vendeur -->
          <ion-item button lines="none" class="vendeur" @click="voirVendeur">
            <ion-avatar slot="start">
              <div class="initiale">{{ initiale }}</div>
            </ion-avatar>
            <ion-label>
              <h3>{{ estMonArticle ? 'Vous' : article.sellerName }}</h3>
              <p>{{ estMonArticle ? 'Votre article' : 'Voir le profil du vendeur' }}</p>
            </ion-label>
          </ion-item>
        </div>
      </template>
    </ion-content>

    <!-- Action en bas : favori (pas sur ses propres articles) -->
    <ion-footer v-if="article && !estMonArticle" class="ion-no-border">
      <ion-toolbar class="pied">
        <ion-button
          expand="block"
          :fill="estFavori ? 'outline' : 'solid'"
          :disabled="favLoading"
          @click="basculerFavori"
        >
          <ion-icon slot="start" :icon="estFavori ? heart : heartOutline"></ion-icon>
          {{ estFavori ? 'Retirer des favoris' : 'Ajouter aux favoris' }}
        </ion-button>
      </ion-toolbar>
    </ion-footer>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage, IonHeader, IonToolbar, IonButtons, IonBackButton, IonContent, IonFooter,
  IonSpinner, IonButton, IonChip, IonItem, IonAvatar, IonLabel, IonIcon,
  onIonViewWillEnter,
} from '@ionic/vue';
import { heart, heartOutline } from 'ionicons/icons';
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { getListingById } from '@/services/listings';
import { getAllCategorie } from '@/services/categorie';
import { useFavorites } from '@/composable/useFavorites';
import { formatPrix } from '@/Utils/format';
import type { Categorie, Listing } from '@/types/vinted';

const route = useRoute();
const router = useRouter();
const { favoriteIds, loadFavorites, toggle } = useFavorites();

const article = ref<Listing | null>(null);
const categories = ref<Categorie[]>([]);
const monUid = ref<string | null>(null);
const loading = ref<boolean>(true);
const error_message = ref<string>('');
const favLoading = ref<boolean>(false);

const estMonArticle = computed(() => article.value?.sellerId === monUid.value);
const estFavori = computed(() => !!article.value && favoriteIds.value.has(article.value.id));

const nomCategorie = computed(() =>
  categories.value.find((c) => c.id === article.value?.categorieId)?.nom ?? ''
);

const initiale = computed(() =>
  (article.value?.sellerName ?? '?').trim().charAt(0).toUpperCase() || '?'
);

const datePublication = computed(() =>
  article.value?.createdAt?.toDate().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) ?? ''
);

async function charger(): Promise<void> {
  loading.value = true;
  error_message.value = '';
  const id = route.params.id;
  try {
    const [courant, art, cats] = await Promise.all([
      FirebaseAuthentication.getCurrentUser(),
      getListingById(typeof id === 'string' ? id : ''),
      getAllCategorie().catch(() => []),
    ]);
    monUid.value = courant.user?.uid ?? null;
    article.value = art;
    categories.value = cats;
    if (courant.user) {
      await loadFavorites();
    }
  } catch (e: any) {
    article.value = null;
    error_message.value = e.code ?? e.message ?? 'Erreur inconnue';
  } finally {
    loading.value = false;
  }
}

function voirVendeur(): void {
  if (!article.value) return;
  router.push(estMonArticle.value ? '/tabs/profil' : `/tabs/vendeur/${article.value.sellerId}`);
}

async function basculerFavori(): Promise<void> {
  if (!article.value) return;
  favLoading.value = true;
  try {
    await toggle(article.value);
  } catch (e: any) {
    error_message.value = e.code ?? e.message ?? 'Erreur favoris';
  } finally {
    favLoading.value = false;
  }
}

// Ionic réutilise la page : on recharge à chaque arrivée (l'id peut avoir changé)
onIonViewWillEnter(charger);
</script>

<style scoped>
.barre-transparente {
  --background: transparent;
  --border-width: 0;
}

.barre-transparente ion-back-button {
  --background: rgba(255, 255, 255, 0.9);
  --border-radius: 50%;
  --color: var(--ion-text-color);
  margin-left: 8px;
}

.centre {
  text-align: center;
  padding: 40% 24px 0;
}

.photo {
  height: 45vh;
  background: #e2e8f0;
}

.photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.fiche {
  position: relative;
  margin-top: -24px;
  padding: 24px 20px 32px;
  background: #ffffff;
  border-radius: 24px 24px 0 0;
  min-height: 55vh;
}

.grand-prix {
  font-size: 28px;
}

h1 {
  margin: 4px 0 8px;
  font-size: 22px;
  font-weight: 700;
}

.meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.meta ion-chip {
  margin: 0;
}

.date {
  font-size: 13px;
  color: var(--ion-color-medium);
}

hr {
  border: none;
  border-top: 1px solid #e2e8f0;
  margin: 20px 0;
}

h2 {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 700;
}

.description {
  margin: 0;
  line-height: 1.6;
  color: #334155;
  white-space: pre-line;
}

.vendeur {
  --padding-start: 0;
  --background: transparent;
}

.initiale {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: #dbeafe;
  color: var(--ion-color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 18px;
}

.pied {
  --background: #ffffff;
  padding: 8px 16px;
  box-shadow: 0 -2px 10px rgba(15, 23, 42, 0.06);
}
</style>
