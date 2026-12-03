<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Vendre un article</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">

      <!-- Zone photo : cadre en pointillés, remplacé par l'aperçu -->
      <div v-if="!imageBase64" class="zone-photo" @click="choisirGalerie">
        <ion-icon :icon="cameraOutline"></ion-icon>
        <span>Ajouter une photo</span>
      </div>
      <div v-else class="apercu">
        <img :src="imageBase64" alt="Aperçu" />
        <ion-button class="btn-retirer" fill="clear" @click="imageBase64 = ''" aria-label="Retirer la photo">
          <ion-icon slot="icon-only" :icon="close"></ion-icon>
        </ion-button>
      </div>

      <div class="boutons-photo">
        <ion-button fill="outline" color="secondary" @click="prendrePhoto">
          <ion-icon :icon="cameraOutline" slot="start"></ion-icon> Caméra
        </ion-button>
        <ion-button fill="outline" color="secondary" @click="choisirGalerie">
          <ion-icon :icon="imagesOutline" slot="start"></ion-icon> Galerie
        </ion-button>
      </div>

      <ion-input v-model="title" type="text" label="Titre"
        label-placement="floating" fill="outline"></ion-input>

      <ion-textarea v-model="description" label="Description" :auto-grow="true" :rows="3"
        label-placement="floating" fill="outline"></ion-textarea>

      <ion-select v-model="categorieId" label="Catégorie" label-placement="floating"
        fill="outline" interface="action-sheet" placeholder="Choisir">
        <ion-select-option v-for="categorie in categories" :key="categorie.id" :value="categorie.id">
          {{ categorie.nom }}
        </ion-select-option>
      </ion-select>

      <ion-input v-model="price" type="number" label="Prix"
        label-placement="floating" fill="outline">
        <ion-text slot="end" color="medium">Ar</ion-text>
      </ion-input>

      <p v-if="errorMessage" class="message-erreur">{{ errorMessage }}</p>
    </ion-content>

    <!-- Bouton fixe en bas -->
    <ion-footer class="ion-no-border">
      <ion-toolbar class="pied">
        <ion-button expand="block" @click="publier" :disabled="loading || !imageBase64">
          <ion-spinner v-if="loading" name="crescent"></ion-spinner>
          <span v-else>Publier</span>
        </ion-button>
      </ion-toolbar>
    </ion-footer>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonFooter, IonInput, IonTextarea,
  IonButton, IonIcon, IonSelect, IonSelectOption, IonText, IonSpinner,
} from '@ionic/vue';
import { cameraOutline, imagesOutline, close } from 'ionicons/icons';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { useRouter } from 'vue-router';

// Import de nos services (pas de Storage : l'image est stockée dans Firestore)
import { saveArticle } from '@/services/listings';
import { getAllCategorie } from '@/services/categorie';
import type { Categorie, NouvelArticle } from '@/types/vinted';

// Import de l'authentification pour récupérer l'ID du vendeur
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';

const router = useRouter();

const title = ref<string>('');
const description = ref<string>('');
const price = ref<number | null>(null);
const imageBase64 = ref<string>('');
const loading = ref<boolean>(false);
const errorMessage = ref<string>('');
const categories = ref<Categorie[]>([]);
const categorieId = ref<string | null>(null);

onMounted(async () => {
  try {
    categories.value = await getAllCategorie();
  } catch (e: any) {
    errorMessage.value = e.code ?? e.message ?? 'Impossible de charger les catégories.';
  }
});

const getPhoto = async (source: CameraSource) => {
  try {
    const image = await Camera.getPhoto({
      // Image réduite pour tenir dans un document Firestore (limite : 1 Mo)
      quality: 50,
      width: 800,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: source
    });
    imageBase64.value = image.dataUrl!;
  } catch (error) {
    console.log('Sélection annulée');
  }
};

const prendrePhoto = () => getPhoto(CameraSource.Camera);
const choisirGalerie = () => getPhoto(CameraSource.Photos);

const publier = async () => {
  if (!imageBase64.value || !title.value || !price.value || !categorieId.value) {
    errorMessage.value = "Veuillez remplir tous les champs, choisir une catégorie et une image.";
    return;
  }

  loading.value = true;
  errorMessage.value = '';

  try {
    // 1. Récupérer l'utilisateur actuel pour l'ID vendeur
    const currentUser = await FirebaseAuthentication.getCurrentUser();
    if (!currentUser.user) throw new Error("Vous devez être connecté.");

    // 2. Vérifier la taille de l'image (Firestore refuse les documents > 1 Mo)
    if (imageBase64.value.length > 900_000) {
      throw new Error("L'image est trop lourde, choisissez-en une plus petite.");
    }

    // 3. Créer l'objet Article : l'image (data URL base64) est stockée telle quelle
    const nouvelArticle: NouvelArticle = {
      title: title.value,
      description: description.value,
      price: Number(price.value), // ion-input peut renvoyer une chaîne
      imageUrl: imageBase64.value,
      sellerId: currentUser.user.uid,
      sellerName: currentUser.user.displayName || currentUser.user.email || 'Utilisateur Anonyme',
      categorieId: categorieId.value,
    };

    // 4. Sauvegarder dans Firestore
    await saveArticle(nouvelArticle);

    // 5. Rediriger
    router.push('/tabs/accueil');

  } catch (error: any) {
    console.error(error);
    errorMessage.value = error.message || "Une erreur est survenue lors de la publication.";
  } finally {
    loading.value = false;
  }
};
</script>
<style scoped>
.zone-photo {
  height: 200px;
  border: 2px dashed #93c5fd;
  background: #eff6ff;
  border-radius: var(--app-rayon);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--ion-color-secondary);
  font-weight: 600;
  cursor: pointer;
}

.zone-photo ion-icon {
  font-size: 40px;
}

.apercu {
  position: relative;
  height: 240px;
  border-radius: var(--app-rayon);
  overflow: hidden;
  background: #e2e8f0;
}

.apercu img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.btn-retirer {
  position: absolute;
  top: 8px;
  right: 8px;
  margin: 0;
  width: 36px;
  height: 36px;
  min-height: 36px;
  --padding-start: 0;
  --padding-end: 0;
  --border-radius: 50%;
  --background: rgba(15, 23, 42, 0.6);
  --color: #ffffff;
}

.boutons-photo {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin: 12px 0 20px;
}

.boutons-photo ion-button {
  margin: 0;
}

.pied {
  --background: #ffffff;
  padding: 8px 16px;
  box-shadow: 0 -2px 10px rgba(15, 23, 42, 0.06);
}
</style>
