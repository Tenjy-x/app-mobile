<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/accueil"></ion-back-button>
        </ion-buttons>
        <ion-title>Profil vendeur</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div v-if="loading" class="ion-text-center">
        <ion-spinner></ion-spinner>
      </div>

      <p v-else-if="errorMessage" class="erreur">{{ errorMessage }}</p>

      <template v-else-if="profile">
        <ion-list>
          <ion-item>
            <ion-label>
              <h2>Pseudo</h2>
              <p>{{ profile.pseudo || 'Non renseigné' }}</p>
            </ion-label>
          </ion-item>

          <ion-item v-for="contact in contacts" :key="contact.id">
            <ion-icon
              slot="start"
              :icon="iconFor(contact.type)"
              :style="{ color: colorFor(contact.type) }"
            />
            <ion-label>
              <h2>{{ contact.label || labelForType(contact.type) }}</h2>
              <a
                v-if="contact.type === 'phone'"
                :href="'tel:' + contact.value"
                class="lien-contact"
              >
                {{ contact.value }}
              </a>
              <a
                v-else
                :href="contact.value"
                target="_blank"
                rel="noopener noreferrer"
                class="lien-contact"
              >
                {{ contact.value }}
              </a>
            </ion-label>
          </ion-item>

          <ion-item v-if="contacts.length === 0">
            <ion-label>
              <h2>Contacts</h2>
              <p>Non renseigné</p>
            </ion-label>
          </ion-item>
        </ion-list>

        <p v-if="profileFromListingOnly" class="note ion-padding-top">
          Profil détaillé non renseigné (affichage depuis une annonce).
        </p>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonSpinner,
  IonButtons,
  IonBackButton,
} from '@ionic/vue';
import { callOutline, logoFacebook, logoInstagram } from 'ionicons/icons';
import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '@/firebase';
import { legacyFacebookContact } from '@/services/users';
import type { ContactType, ListingDoc, UserContact, UserProfile } from '@/types/vinted';

const route = useRoute();
const loading = ref(true);
const errorMessage = ref('');
const profile = ref<(Pick<UserProfile, 'pseudo'> & { contacts: UserContact[] }) | null>(null);
const profileFromListingOnly = ref(false);

const contacts = computed<UserContact[]>(() => profile.value?.contacts ?? []);

const typeLabels: Record<ContactType, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  phone: 'Téléphone',
};

function labelForType(type: ContactType): string {
  return typeLabels[type];
}

function iconFor(type: ContactType) {
  if (type === 'facebook') return logoFacebook;
  if (type === 'instagram') return logoInstagram;
  return callOutline;
}

function colorFor(type: ContactType): string {
  if (type === 'facebook') return '#1877F2';
  if (type === 'instagram') return '#E4405F';
  return 'var(--ion-color-primary)';
}

onMounted(async () => {
  const sellerId = route.params.sellerId;
  const uid = typeof sellerId === 'string' ? sellerId : '';
  if (!uid) {
    errorMessage.value = 'Vendeur introuvable.';
    loading.value = false;
    return;
  }
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      profile.value = {
        pseudo: data.pseudo ?? '',
        contacts: data.contacts?.length ? data.contacts : legacyFacebookContact(data),
      };
      profileFromListingOnly.value = false;
      return;
    }

    const q = query(
      collection(db, 'listings'),
      where('sellerId', '==', uid),
      limit(1),
    );
    const listingSnap = await getDocs(q);
    if (!listingSnap.empty) {
      const d = listingSnap.docs[0].data() as ListingDoc;
      profile.value = {
        pseudo: d.sellerName || 'Non renseigné',
        contacts: [],
      };
      profileFromListingOnly.value = true;
      return;
    }

    errorMessage.value = 'Profil vendeur introuvable.';
  } catch (e: any) {
    const code = e?.code ?? '';
    if (code === 'permission-denied') {
      errorMessage.value = "Accès refusé aux données vendeur (vérifiez les règles Firestore).";
    } else {
      errorMessage.value = e?.message ?? 'Erreur de chargement.';
    }
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.erreur {
  color: var(--ion-color-danger);
}
.note {
  font-size: 13px;
  color: var(--ion-color-medium);
}

.lien-contact {
  word-break: break-all;
}
</style>