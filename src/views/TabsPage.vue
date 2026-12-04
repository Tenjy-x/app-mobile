<template>
  <ion-page>
    <!-- Menu latéral des catégories -->
    <ion-menu content-id="contenu-principal">
      <ion-header>
        <ion-toolbar>
          <ion-title>Catégories</ion-title>
        </ion-toolbar>
      </ion-header>
      <ion-content>
        <ion-list>
          <ion-menu-toggle :auto-hide="false">
            <ion-item button router-link="/tabs/accueil">
              <ion-label>Toutes les catégories</ion-label>
            </ion-item>
          </ion-menu-toggle>
          <ion-menu-toggle v-for="categorie in categories" :key="categorie.id" :auto-hide="false">
            <ion-item button :router-link="'/tabs/accueil?categorie=' + categorie.id">
              <ion-label>{{ categorie.nom }}</ion-label>
            </ion-item>
          </ion-menu-toggle>
        </ion-list>
        <p v-if="error_message" class="erreur">{{ error_message }}</p>

        <div class="menu-deconnexion">
          <ion-button expand="block" fill="outline" color="danger" @click="handleLogout">
            <ion-icon slot="start" :icon="logOutOutline" />
            Se déconnecter
          </ion-button>
        </div>
      </ion-content>
    </ion-menu>

    <ion-tabs id="contenu-principal">
      <ion-router-outlet></ion-router-outlet>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="accueil" href="/tabs/accueil">
          <ion-icon :icon="homeOutline" />
          <ion-label>Accueil</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="publier" href="/tabs/publier" class="onglet-vendre">
          <ion-icon :icon="addCircle" />
          <ion-label>Vendre</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="profil" href="/tabs/profil">
          <ion-icon :icon="personOutline" />
          <ion-label>Profil</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage, IonTabs, IonRouterOutlet, IonTabBar, IonTabButton, IonIcon, IonLabel,
  IonMenu, IonMenuToggle, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonButton,
} from '@ionic/vue';
import { homeOutline, addCircle, personOutline, logOutOutline } from 'ionicons/icons';
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { getAllCategorie } from '@/services/categorie';
import { authService } from '@/services/auth';
import type { Categorie } from '@/types/vinted';

const router = useRouter();
const categories = ref<Categorie[]>([]);
const error_message = ref<string>('');

async function handleLogout(): Promise<void> {
  await authService.logout();
  router.replace('/auth');
}

// TabsPage reste affichée tant qu'on est dans les onglets : un seul chargement suffit
onMounted(async () => {
  try {
    categories.value = await getAllCategorie();
  } catch (e: any) {
    error_message.value = e.code ?? e.message ?? 'Erreur inconnue';
  }
});
</script>

<style scoped>
/* Onglet "Vendre" mis en avant : icône pleine, plus grande, en bleu vif */
.onglet-vendre ion-icon {
  font-size: 30px;
  color: var(--ion-color-secondary);
}

.erreur {
  color: var(--ion-color-danger);
  padding: 0 16px;
}

.menu-deconnexion {
  padding: 16px;
  margin-top: 8px;
}
</style>
