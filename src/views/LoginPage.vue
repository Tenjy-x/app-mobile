<template>
  <ion-page>
    <ion-content class="ion-padding">
      <!-- Logo + accroche -->
      <div class="marque">
        <h1 class="logo">HT</h1>
        <p>Achetez et vendez en toute confiance</p>
      </div>

      <ion-card class="carte-auth">
        <ion-card-content>
          <h2>{{ isRegisterMode ? 'Inscription' : 'Connexion' }}</h2>

          <ion-input v-model="email" type="email" label="Email"
            label-placement="floating" fill="outline"></ion-input>

          <!-- Champs supplémentaires uniquement pour l'inscription -->
          <ion-input v-if="isRegisterMode" v-model="pseudo" type="text" label="Pseudo"
            label-placement="floating" fill="outline"></ion-input>

          <ion-input v-model="mot_de_passe" type="password" label="Mot de passe"
            label-placement="floating" fill="outline"></ion-input>

          <template v-if="isRegisterMode">
            <ion-input v-model="confirm_mot_de_passe" type="password" label="Confirmer le mot de passe"
              label-placement="floating" fill="outline"></ion-input>
            <ion-input v-model="facebookUrl" type="url" label="Lien Facebook (facultatif)"
              label-placement="floating" fill="outline" placeholder="https://facebook.com/..."></ion-input>
          </template>

          <p v-if="error_message" class="message-erreur">{{ error_message }}</p>

          <!-- Le bouton principal -->
          <ion-button expand="block" @click="handleSubmit" :disabled="loading">
            <ion-spinner v-if="loading" name="crescent"></ion-spinner>
            <span v-else>{{ isRegisterMode ? "S'inscrire" : 'Se connecter' }}</span>
          </ion-button>

          <!-- Le bouton pour basculer de mode -->
          <ion-button expand="block" fill="clear" color="secondary" @click="toggleMode" :disabled="loading">
            {{ isRegisterMode ? 'Déjà un compte ? Se connecter' : "Pas de compte ? S'inscrire" }}
          </ion-button>
        </ion-card-content>
      </ion-card>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
  import {
    IonPage, IonContent, IonCard, IonCardContent,
    IonInput, IonButton, IonSpinner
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
<style scoped>
.marque {
  text-align: center;
  margin: 12vh 0 28px;
}

.marque .logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 84px;
  height: 84px;
  margin: 0;
  border-radius: 22px;
  background: var(--ion-color-primary);
  color: #ffffff;
  font-size: 38px;
  font-weight: 800;
  letter-spacing: -1px;
  box-shadow: 0 10px 28px rgba(37, 99, 235, 0.32);
}

.marque p {
  margin: 6px 0 0;
  color: var(--ion-color-medium);
}

.carte-auth {
  border-radius: 16px;
  max-width: 440px;
  margin: 0 auto;
}

.carte-auth ion-card-content {
  padding: 24px 20px 12px;
}

.carte-auth h2 {
  margin: 0 0 20px;
  font-size: 22px;
  font-weight: 700;
  color: var(--ion-text-color);
}
</style>
