<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title>{{ titre }}</ion-title>
      </ion-toolbar>
      <p>{{ user?.email ? user.email : "Pas connecte"}}</p>
    </ion-header>
  
    <ion-content :fullscreen="true" class="ion-padding">
      <!-- Chargement -->
      <div v-if="loading" class="centre">
        <ion-spinner></ion-spinner>
      </div>

      <!-- Erreur -->
      <p v-else-if="error_message" class="centre erreur">{{ error_message }}</p>

      <!-- Liste vide -->
      <p v-else-if="articlesFiltres.length === 0" class="centre vide">
        {{ categorieChoisie === 'toutes' ? 'Aucun article pour le moment.' : 'Aucun article dans cette catégorie.' }}
      </p>

      <!-- Liste des articles (filtrés par catégorie) -->
      <div v-else>
        <ion-card v-for="article in articlesFiltres" :key="article.id">
          <img v-if="article.imageUrl" :src="article.imageUrl" :alt="article.title" />
          <ion-card-header>
            <ion-card-subtitle>{{ formatPrix(article.price) }}</ion-card-subtitle>
            <ion-card-title>{{ article.title }}</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <p>{{ article.description }}</p>
            <p class="vendeur">Vendu par {{ article.sellerName }}</p>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner,
  IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
  IonButtons, IonMenuButton,
  onIonViewWillEnter,
} from '@ionic/vue';
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { getListingsExcludingUser } from '@/services/listings';
import { getAllCategorie } from '@/services/categorie';
import type { Categorie, Listing } from '@/types/vinted';
import { formatPrix } from '@/Utils/format';
import { FirebaseAuthentication , User } from '@capacitor-firebase/authentication';

const route = useRoute();

const articles = ref<Listing[]>([]);
const categories = ref<Categorie[]>([]);
const loading = ref<boolean>(false);
const error_message = ref<string>('');
const user = ref<User | null>(null);


const categorieChoisie = computed(() => {
  const id = route.query.categorie;
  return typeof id === 'string' && id !== '' ? id : 'toutes';
});

=const articlesFiltres = computed(() =>
  articles.value.filter((a) =>
    categorieChoisie.value === 'toutes' || a.categorieId === categorieChoisie.value
  )
);

const titre = computed(() =>
  categories.value.find((c) => c.id === categorieChoisie.value)?.nom ?? 'Articles'
);

async function chargerArticles(): Promise<void> {
  loading.value = true;
  error_message.value = '';
  try {
    const result = await FirebaseAuthentication.getCurrentUser();
    user.value = result.user;
    articles.value = await getListingsExcludingUser();
    // Pour le titre ; une erreur ici ne doit pas bloquer l'affichage des articles
    categories.value = await getAllCategorie().catch(() => []);
  } catch (e: any) {
    error_message.value = e.code ?? e.message ?? 'Erreur inconnue';
  }
  loading.value = false;
}

// Appelé à chaque fois qu'on arrive sur la page (même en revenant d'une autre page)
onIonViewWillEnter(chargerArticles);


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
