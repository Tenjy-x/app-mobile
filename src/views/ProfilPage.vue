<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Profil</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div v-if="loading" class="ion-text-center">
        <ion-spinner></ion-spinner>
      </div>

      <template v-else>
        <p v-if="errorMessage" class="erreur">{{ errorMessage }}</p>

        <ion-list>
          <ion-item>
            <ion-label>
              <h2>Pseudo</h2>
              <p v-if="!editing">{{ pseudo || 'Non renseigne' }}</p>
            </ion-label>
            <ion-input
              v-if="editing"
              v-model="nouveauPseudo"
              label-placement="floating"
              type="text"
              placeholder="Votre pseudo"
            >Pseudo</ion-input>
          </ion-item>

          <ion-item>
            <ion-label>
              <h2>Email</h2>
              <p>{{ email || 'Non renseigne' }}</p>
            </ion-label>
          </ion-item>
        </ion-list>

        <h2 class="section-title">Contacts</h2>

        <p v-if="contacts.length === 0 && !editing" class="vide">
          Aucun contact ajoute.
        </p>

        <ion-list>
          <ion-item v-for="contact in contacts" :key="contact.id">
            <ion-icon
              slot="start"
              :icon="iconFor(contact.type)"
              :style="{ color: colorFor(contact.type) }"
            />
            <ion-label>
              <h3>{{ contact.label }}</h3>
              <a
                v-if="contact.type === 'phone'"
                :href="contactHref(contact)"
                class="lien-contact"
              >
                {{ contact.value }}
              </a>
              <a
                v-else
                :href="contactHref(contact)"
                target="_blank"
                rel="noopener noreferrer"
                class="lien-contact"
              >
                {{ contact.value }}
              </a>
            </ion-label>

            <ion-button
              v-if="editing"
              slot="end"
              fill="clear"
              color="danger"
              size="small"
              @click="supprimerContact(contact.id)"
            >
              Supprimer
            </ion-button>
          </ion-item>
        </ion-list>

        <div v-if="editing" class="contact-form">
          <ion-item>
            <ion-select v-model="contactType" label="Type" label-placement="floating">
              <ion-select-option value="facebook">Facebook</ion-select-option>
              <ion-select-option value="instagram">Instagram</ion-select-option>
              <ion-select-option value="phone">Telephone</ion-select-option>
            </ion-select>
          </ion-item>

          <ion-item>
            <ion-label position="floating">Libelle facultatif</ion-label>
            <ion-input v-model="contactLabel" label-placement="floating" type="text" placeholder="Ex: Facebook, Instagram..."></ion-input>
          </ion-item>

          <ion-item>
            <ion-label position="floating">{{ labelForType(contactType) }}</ion-label>
            <ion-input
              v-model="contactValue"
              label-placement="floating"
              :type="contactType === 'phone' ? 'tel' : 'url'"
              :placeholder="placeholderForType(contactType)"
            ></ion-input>
          </ion-item>

          <div class="form-actions">
              <ion-button expand="block" fill="outline" @click="ajouterContact">
                Ajouter ce contact
              </ion-button>
          </div>
        </div>

        <div class="actions">
          <ion-button v-if="!editing" expand="block" @click="commencerEdition">
            Modifier mon profil
          </ion-button>

          <template v-else>
            <ion-button expand="block" :disabled="saving" @click="enregistrerProfil">
              {{ saving ? 'Enregistrement...' : 'Enregistrer' }}
            </ion-button>
            <ion-button expand="block" fill="clear" @click="annulerEdition">
              Annuler
            </ion-button>
          </template>

          <ion-button expand="block" fill="outline" @click="voirFavoris">
            Mes favoris
          </ion-button>

          <ion-button expand="block" color="danger" @click="handleLogout">
            Se deconnecter
          </ion-button>
        </div>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonButton,
  IonSpinner,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonIcon,
} from '@ionic/vue';
import { callOutline, logoFacebook, logoInstagram } from 'ionicons/icons';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { authService } from '@/services/auth';
import { getUserProfile, legacyFacebookContact, updateUserProfile } from '@/services/users';
import type { ContactType, UserContact } from '@/types/vinted';

const router = useRouter();

const loading = ref(true);
const saving = ref(false);
const errorMessage = ref('');

const pseudo = ref('');
const email = ref('');
const editing = ref(false);
const nouveauPseudo = ref('');
const contacts = ref<UserContact[]>([]);
const contactsBackup = ref<UserContact[]>([]);

const contactType = ref<ContactType>('facebook');
const contactLabel = ref('');
const contactValue = ref('');

const typeLabels: Record<ContactType, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  phone: 'Telephone',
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

function placeholderForType(type: ContactType): string {
  if (type === 'facebook') return 'https://facebook.com/...';
  if (type === 'instagram') return 'https://instagram.com/...';
  if (type === 'phone') return '+261...';
  return 'https://...';
}

function messageErreur(e: any, fallback: string): string {
  return e?.code ?? e?.message ?? fallback;
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function normalizeContactValue(type: ContactType, raw: string): string | null {
  const value = raw.trim();

  if (!value) {
    return null;
  }

  if (type === 'phone') {
    const phone = value.replace(/[\s().-]/g, '');
    return /^\+?[0-9]{7,15}$/.test(phone) ? phone : null;
  }

  try {
    const url = new URL(value.includes('://') ? value : `https://${value}`);

    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return null;
    }

    if (type === 'facebook' && !/(^|\.)facebook\.com$/i.test(url.hostname)) {
      return null;
    }

    if (type === 'instagram' && !/(^|\.)instagram\.com$/i.test(url.hostname)) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

function contactHref(contact: UserContact): string {
  return contact.type === 'phone' ? `tel:${contact.value}` : contact.value;
}

function commencerEdition(): void {
  errorMessage.value = '';
  nouveauPseudo.value = pseudo.value;
  contactsBackup.value = contacts.value.map((contact) => ({ ...contact }));
  editing.value = true;
}

function annulerEdition(): void {
  errorMessage.value = '';
  contactLabel.value = '';
  contactValue.value = '';
  contactType.value = 'facebook';
  contacts.value = contactsBackup.value.map((contact) => ({ ...contact }));
  editing.value = false;
}

function ajouterContact(): void {
  errorMessage.value = '';

  const value = normalizeContactValue(contactType.value, contactValue.value);

  if (!value) {
    errorMessage.value = 'Ce contact n’est pas valide.';
    return;
  }

  contacts.value.push({
    id: makeId(),
    type: contactType.value,
    label: contactLabel.value.trim() || labelForType(contactType.value),
    value,
  });

  contactLabel.value = '';
  contactValue.value = '';
}

function supprimerContact(id: string): void {
  contacts.value = contacts.value.filter((contact) => contact.id !== id);
}

async function enregistrerProfil(): Promise<void> {
  errorMessage.value = '';

  if (!nouveauPseudo.value.trim()) {
    errorMessage.value = 'Le pseudo est obligatoire.';
    return;
  }

  saving.value = true;

  try {
    const { user } = await FirebaseAuthentication.getCurrentUser();

    if (!user) {
      throw new Error('Utilisateur non authentifie.');
    }

    await updateUserProfile(user.uid, {
      pseudo: nouveauPseudo.value.trim(),
      contacts: contacts.value,
    });

    pseudo.value = nouveauPseudo.value.trim();
    contactsBackup.value = contacts.value.map((contact) => ({ ...contact }));
    editing.value = false;
  } catch (e: any) {
    errorMessage.value = messageErreur(e, 'Impossible d’enregistrer le profil.');
  } finally {
    saving.value = false;
  }
}

function voirFavoris(): void {
  router.push('/tabs/favoris');
}

async function handleLogout(): Promise<void> {
  await authService.logout();
  router.replace('/auth');
}

onMounted(async () => {
  loading.value = true;
  errorMessage.value = '';

  try {
    const { user } = await FirebaseAuthentication.getCurrentUser();

    if (!user) {
      router.replace('/auth');
      return;
    }

    email.value = user.email ?? '';

    const profile = await getUserProfile(user.uid).catch(() => null);

    pseudo.value = profile?.pseudo || user.displayName || '';
    nouveauPseudo.value = pseudo.value;
    contacts.value = legacyFacebookContact(profile);
    contactsBackup.value = contacts.value.map((contact) => ({ ...contact }));
  } catch (e: any) {
    errorMessage.value = messageErreur(e, 'Impossible de charger le profil.');
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.erreur {
  color: var(--ion-color-danger);
  margin-bottom: 12px;
}

.vide {
  color: var(--ion-color-medium);
  font-size: 14px;
}

.section-title {
  margin: 20px 0 8px;
  font-size: 16px;
  font-weight: 700;
}

.contact-form {
  margin-top: 16px;
}

.actions {
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lien-contact {
  word-break: break-all;
}

.contact-form {
  margin-top: 16px;
  padding: 12px;
  border-radius: 12px;
  background: var(--ion-color-step-50, #ffffff);
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.06);
}

.contact-form ion-item {
  --background: transparent;
  --padding-start: 4px;
  --padding-end: 4px;
  --inner-padding-end: 0;
  margin-bottom: 8px;
}

.form-actions {
  margin-top: 8px;
  display: flex;
  gap: 8px;
}

.form-actions ion-button {
  margin: 0;
  flex: 1;
}
</style>