<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet></ion-router-outlet>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="accueil" href="/tabs/accueil">
          <ion-icon :icon="home" />
          <ion-label>Accueil</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="publier" href="/tabs/publier">
          <ion-icon :icon="addCircle" />
          <ion-label>Vendre</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="profil" href="/tabs/profil">
          <ion-icon :icon="person" />
          <ion-label>Profil</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonTabs, IonRouterOutlet, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/vue';
import { home, addCircle, person } from 'ionicons/icons';
</script>