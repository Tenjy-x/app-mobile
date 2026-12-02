<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ isRegisterMode ? 'Inscription' : 'Connexion' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    
    <ion-content class="ion-padding">
      <ion-item>
        <ion-label position="floating">Email</ion-label>
        <ion-input v-model="email" type="email"></ion-input>
      </ion-item>
      
      <ion-item>
        <ion-label position="floating">Mot de passe</ion-label>
        <ion-input v-model="mot_de_passe" type="password"></ion-input>
      </ion-item>

      <!-- Champ supplémentaire uniquement pour l'inscription (optionnel mais recommandé) -->
      <ion-item v-if="isRegisterMode">
        <ion-label position="floating">Pseudo</ion-label>
        <ion-input v-model="pseudo" type="text"></ion-input>
        <ion-label position="floating">Confirmer le mot de passe</ion-label>
        <ion-input v-model="confirm_mot_de_passe" type="password"></ion-input>
        <ion-label position="floating">Lien Facebook (facultatif)</ion-label>
        <ion-input v-model="facebookUrl" type="url" placeholder="https://facebook.com/..."></ion-input>
      </ion-item>

      <p v-if="error_message" style="color:red ;">{{ error_message }}</p>

      <!-- Le bouton principal -->
      <ion-button expand="block" @click="handleSubmit" :disabled="loading">
          {{ loading ? 'Chargement...' : (isRegisterMode ? "S'inscrire" : 'Se connecter') }}
      </ion-button>

      <!-- Le bouton pour basculer de mode -->
      <ion-button expand="block" fill="clear" @click="toggleMode" :disabled="loading">
          {{ isRegisterMode ? 'Déjà un compte ? Se connecter' : "Pas de compte ? S'inscrire" }}
      </ion-button>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
  import {
    IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
    IonItem, IonLabel, IonInput, IonButton
  } from '@ionic/vue';
  import { authService } from '@/services/auth';
  import { ref } from 'vue';
  import { useRouter } from 'vue-router';
  
  const email = ref<string>('');
  const pseudo = ref<string>('');
  const facebookUrl = ref<string>('');
  const mot_de_passe = ref<string>('');
  const confirm_mot_de_passe = ref<string>('');
  
  const error_message = ref<string>('');
  const loading = ref<boolean>(false);
  const isRegisterMode = ref<boolean>(false);
  
  const router = useRouter();
  
  // Bascule entre Connexion et Inscription
  
  const isValidFacebookUrl = (url: string): boolean => {
    try {
      const parsed = new URL(url.trim());
      return /(^|\.)facebook\.com$/i.test(parsed.hostname);
    } catch {
      return false;
    }
  }

  const toggleMode = () => {
    isRegisterMode.value = !isRegisterMode.value;
    error_message.value = '';
    mot_de_passe.value = '';
    confirm_mot_de_passe.value = '';
    pseudo.value = '';
    facebookUrl.value = '';
  };


  // Fonction principale appelée par le bouton
  const handleSubmit = async () : Promise<void> => {
    loading.value = true;
    error_message.value = "";
    
    // Vérification basique avant l'inscription
    if (isRegisterMode.value) {
      if (!pseudo.value.trim()) {
        error_message.value = "Le pseudo est obligatoire.";
        loading.value = false;
        return;
      }

      if (mot_de_passe.value !== confirm_mot_de_passe.value) {
        error_message.value = "Les mots de passe ne correspondent pas.";
        loading.value = false;
        return;
      }
      if (mot_de_passe.value.length < 6) {
        error_message.value = "Le mot de passe doit contenir au moins 6 caractères.";
        loading.value = false;
        return;
      }

      if (facebookUrl.value.trim() && !isValidFacebookUrl(facebookUrl.value)) {
        error_message.value = "Le lien facebook n'est pas valide.";
        loading.value = false;
        return;
      }
    }

    // Appel au service (login ou register selon le mode)
    const { user, error } = isRegisterMode.value 
      ? await authService.register(email.value, mot_de_passe.value,pseudo.value.trim(), facebookUrl.value,)
      : await authService.login(email.value, mot_de_passe.value);

    if (error) {
      const errorStr = String(error).toLowerCase();
      
      if (errorStr.includes('email-already-in-use')) {
        error_message.value = "Cet email est déjà utilisé.";
      } else if (errorStr.includes('invalid-credential') || errorStr.includes('user-not-found') || errorStr.includes('wrong-password')) {
        error_message.value = "Email ou mot de passe incorrect.";
      } else if (errorStr.includes('weak-password')) {
        error_message.value = "Le mot de passe est trop faible.";
      } else if (errorStr.includes('invalid-email')) {
        error_message.value = "L'adresse email n'est pas valide.";
      } else if (errorStr.includes('network-request-failed')) {
        error_message.value = "Problème de réseau. Vérifiez votre connexion.";
      } else {
        error_message.value = `Erreur : ${error}`;
      }
    } else if (user) {
      // Si succès, on redirige vers l'accueil
      router.push('/tabs/accueil');
    }
    
    loading.value = false;
  };
</script>