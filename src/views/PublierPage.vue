<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Nouvelle Publication</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      
      <ion-item>
        <ion-label position="floating">Titre</ion-label>
        <ion-input v-model="title" type="text"></ion-input>
      </ion-item>

      <ion-item>
        <ion-label position="floating">Description</ion-label>
        <ion-textarea v-model="description" ></ion-textarea>
      </ion-item>

      <ion-item>
        <ion-label position="floating">Prix (Ar)</ion-label>
        <ion-input v-model="price" type="number"></ion-input>
      </ion-item>

      <ion-item>
        <ion-select v-model="categorieId" label="Catégorie" label-placement="floating" placeholder="Choisir">
          <ion-select-option v-for="categorie in categories" :key="categorie.id" :value="categorie.id">
            {{ categorie.nom }}
          </ion-select-option>
        </ion-select>
      </ion-item>

      <!-- Boutons pour choisir l'image -->
      <div style="display: flex; gap: 10px; margin-top: 20px;">
        <ion-button expand="block" fill="outline" @click="prendrePhoto" style="flex: 1;">
          <ion-icon :icon="cameraOutline" slot="start"></ion-icon> Caméra
        </ion-button>
        <ion-button expand="block" fill="outline" @click="choisirGalerie" style="flex: 1;">
          <ion-icon :icon="imagesOutline" slot="start"></ion-icon> Galerie
        </ion-button>
      </div>

      <div v-if="imageBase64" style="margin-top: 20px; text-align: center;">
        <img :src="imageBase64" alt="Aperçu" style="max-width: 100%; max-height: 250px; border-radius: 8px;" />
      </div>

      <p v-if="errorMessage" style="color: red; margin-top: 15px;">{{ errorMessage }}</p>

      <ion-button expand="block" @click="publier" :disabled="loading || !imageBase64" style="margin-top: 30px;">
        {{ loading ? 'Publication en cours...' : 'Publier' }}
      </ion-button>

    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonLabel, IonInput, IonTextarea, IonButton, IonIcon, IonSelect, IonSelectOption } from '@ionic/vue';
import { cameraOutline, imagesOutline } from 'ionicons/icons';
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