<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title>Articles</ion-title>
        <ion-buttons slot="end">
          <ion-button aria-label="Se déconnecter" @click="handleLogout">
            <ion-icon slot="icon-only" :icon="logOutOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
      <ion-toolbar>
        <ion-searchbar v-model="recherche" placeholder="Rechercher un article" :debounce="250" />
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment v-model="categorieChoisie" scrollable @ion-change="charger">
          <ion-segment-button value="toutes"><ion-label>Tout</ion-label></ion-segment-button>
          <ion-segment-button value="favoris"><ion-label>Mes favoris</ion-label></ion-segment-button>
          <ion-segment-button value="ventes"><ion-label>Mes ventes</ion-label></ion-segment-button>
          <ion-segment-button v-for="c in categories" :key="c.id" :value="c.id">
            <ion-label>{{ c.nom }}</ion-label>
          </ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <!-- Tirer vers le bas pour recharger -->
      <ion-refresher slot="fixed" @ion-refresh="rafraichir">
        <ion-refresher-content />
      </ion-refresher>

      <p v-if="pseudo" class="bonjour">Bonjour, <strong>{{ pseudo }}</strong></p>

      <div v-if="chargement" class="ion-text-center ion-padding">
        <ion-spinner />
      </div>

      <div v-else-if="erreur" class="ion-padding">
        <ion-text color="danger"><p>{{ erreur }}</p></ion-text>
        <ion-button expand="block" @click="charger">Réessayer</ion-button>
      </div>

      <p v-else-if="articlesFiltres.length === 0" class="ion-text-center vide">
        Aucun article ne correspond.
      </p>

      <!-- Grille des articles : clic = page détail -->
      <div v-else class="grille">
        <ion-card
          v-for="article in articlesFiltres"
          :key="article.id"
          class="carte"
          button
          :router-link="`/tabs/accueil/${article.id}`"
        >
          <div class="cadre-image">
            <img v-if="article.imageUrl" :src="article.imageUrl" :alt="article.title" />
            <ion-button
              v-if="categorieChoisie !== 'ventes'"
              fill="clear"
              class="btn-fav"
              :aria-label="favoriteIds.has(article.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'"
              @click.stop.prevent="toggle(article)"
            >
              <ion-icon
                slot="icon-only"
                :icon="favoriteIds.has(article.id) ? heart : heartOutline"
                :color="favoriteIds.has(article.id) ? 'danger' : 'medium'"
              />
            </ion-button>
            <!-- Mes ventes : bouton supprimer à la place du ♥ -->
            <ion-button
              v-else
              fill="clear"
              class="btn-fav"
              aria-label="Supprimer l'article"
              @click.stop.prevent="supprimer(article)"
            >
              <ion-icon slot="icon-only" :icon="trashOutline" color="danger" />
            </ion-button>
          </div>
          <div class="infos">
            <div class="prix">{{ formatPrix(article.price) }}</div>
            <div class="titre">{{ article.title }}</div>
            <div class="vendeur">{{ article.sellerName }}</div>
          </div>
        </ion-card>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonMenuButton,
  IonSearchbar, IonSegment, IonSegmentButton, IonLabel, IonRefresher, IonRefresherContent,
  IonSpinner, IonText, IonButton, IonCard, IonIcon,
  onIonViewWillEnter, alertController, type RefresherCustomEvent,
} from '@ionic/vue';
import { heart, heartOutline, trashOutline, logOutOutline } from 'ionicons/icons';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';

import { authService } from '@/services/auth';
import { getListingsExcludingUser, getMyListings, deleteListing } from '@/services/listings';
import { getAllCategorie } from '@/services/categorie';
import { getUserProfile } from '@/services/users';
import { useFavorites } from '@/composable/useFavorites';
import { formatPrix } from '@/Utils/format';
import type { Categorie, Listing } from '@/types/vinted';

const route = useRoute();
const router = useRouter();
const { favoriteIds, loadFavorites, toggle } = useFavorites();

const articles = ref<Listing[]>([]);
const categories = ref<Categorie[]>([]);
const chargement = ref(true);
const erreur = ref('');
const recherche = ref('');
const categorieChoisie = ref('toutes');
const pseudo = ref('');

// Comme platsFiltres dans Gargote
const articlesFiltres = computed(() => {
  const mot = recherche.value.trim().toLowerCase();
  const choix = categorieChoisie.value;
  return articles.value.filter((a) =>
    a.title.toLowerCase().includes(mot) &&
    (choix !== 'favoris' || favoriteIds.value.has(a.id))
  );
});

async function charger() {
  chargement.value = true;
  erreur.value = '';
  try {
    const choix = categorieChoisie.value;
    if (choix === 'ventes') {
      // Mes ventes : mes propres articles
      articles.value = await getMyListings();
    } else {
      // 'toutes' et 'favoris' : tous les articles des autres
      const tous = await getListingsExcludingUser();
      // Sinon c'est un id de catégorie : on ne garde que cette catégorie
      articles.value = choix === 'toutes' || choix === 'favoris'
        ? tous
        : tous.filter((a) => a.categorieId === choix);
    }
  } catch (e: any) {
    erreur.value = e.code ?? e.message ?? 'Impossible de charger les articles.';
  } finally {
    chargement.value = false;
  }
}

// Supprime un de mes articles, après confirmation
async function supprimer(article: Listing) {
  const alerte = await alertController.create({
    header: 'Supprimer cet article ?',
    message: `« ${article.title} » sera supprimé définitivement.`,
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Supprimer', role: 'destructive' },
    ],
  });
  await alerte.present();
  const { role } = await alerte.onDidDismiss();
  if (role !== 'destructive') return;

  try {
    await deleteListing(article.id);
    articles.value = articles.value.filter((a) => a.id !== article.id);
  } catch (e: any) {
    erreur.value = e.code ?? e.message ?? "Impossible de supprimer l'article.";
  }
}

async function rafraichir(event: RefresherCustomEvent) {
  await charger();
  event.target.complete(); // arrête l'animation du refresher
}

async function chargerPseudo() {
  const { user } = await FirebaseAuthentication.getCurrentUser();
  if (!user) return;
  const profil = await getUserProfile(user.uid).catch(() => null);
  pseudo.value = profil?.pseudo || user.displayName || '';
}

async function handleLogout() {
  await authService.logout();
  router.replace('/auth');
}

// Le menu ☰ (TabsPage) envoie /tabs/accueil?categorie=... : on sélectionne cette catégorie
watch(() => route.query.categorie, (id) => {
  categorieChoisie.value = typeof id === 'string' && id !== '' ? id : 'toutes';
  charger();
});

onIonViewWillEnter(async () => {
  categories.value = await getAllCategorie().catch(() => []);
  await Promise.all([charger(), loadFavorites(), chargerPseudo()]);
});
</script>

<style scoped>
.bonjour {
  margin: 0 0 14px;
  font-size: 16px;
  color: var(--ion-color-medium);
}

.bonjour strong {
  color: var(--ion-text-color);
}

.vide {
  margin-top: 30%;
  color: var(--ion-color-medium);
}

/* Grille 2 colonnes (3 sur tablette) */
.grille {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (min-width: 768px) {
  .grille {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.carte {
  overflow: hidden;
}

.cadre-image {
  position: relative;
  aspect-ratio: 1;
  background: #e2e8f0;
}

.cadre-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.infos {
  padding: 10px 12px 12px;
}

.titre {
  margin-top: 2px;
  font-size: 15px;
  font-weight: 600;
  color: var(--ion-text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vendeur {
  margin-top: 4px;
  font-size: 13px;
  color: var(--ion-color-medium);
}

.btn-fav {
  position: absolute;
  top: 6px;
  right: 6px;
  margin: 0;
  min-height: 36px;
  width: 36px;
  height: 36px;
  --padding-start: 0;
  --padding-end: 0;
  --border-radius: 50%;
  --background: rgba(255, 255, 255, 0.9);
}
</style>
