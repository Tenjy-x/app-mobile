# Todo : App mobile type Vinted

Binôme : **Tendry** (toi) et **Harena** (Claude).

Légende : **Tendry** = console Firebase, tests sur téléphone, choix de design. **Harena** = code.

## Phase 0 : Préparation
- [ ] **Tendry** : appliquer le `src/firebase.ts` corrigé (avec `export const firebaseApp`) et vérifier que `npm run build` passe.
- [ ] **Tendry** : dans la console Firebase, activer **Authentication** (email/mot de passe), **Firestore Database** et **Storage**. Pour Storage, vérifier si le projet demande le plan Blaze.
- [ ] **Harena** : nettoyer le template Ionic (supprimer les pages de démo, garder le routeur).

## Phase 1 : Authentification
- [ ] **Harena** : page d'inscription (email, mot de passe, pseudo).
- [ ] **Harena** : page de connexion et déconnexion.
- [ ] **Harena** : garde de route : seuls les utilisateurs connectés voient l'accueil.
- [ ] **Tendry** : tester : créer un compte, se connecter, se déconnecter, vérifier le compte dans la console.

## Phase 2 : Modèle de données
- [ ] **Tendry + Harena** : définir ensemble la collection `listings` : `title`, `description`, `price`, `imageUrl`, `sellerId`, `sellerName`, `createdAt`.
- [ ] **Harena** : créer les types TypeScript et un service d'accès (`src/services/listings.ts`).

## Phase 3 : Publier un article
- [ ] **Harena** : formulaire de publication (titre, description, prix, photo).
- [ ] **Harena** : upload de la photo dans Storage, puis écriture du document dans Firestore avec l'URL de l'image.
- [ ] **Tendry** : tester avec une vraie photo et vérifier les données dans la console.

## Phase 4 : Accueil (fil d'actualité)
- [ ] **Harena** : afficher la liste des articles, les plus récents en premier (image, prix, titre, description).
- [ ] **Harena** : état de chargement et message si la liste est vide.
- [ ] **Tendry** : décider du design (couleurs, mise en page des cartes). Harena peut proposer une maquette.

## Phase 5 : Détail et profil
- [ ] **Harena** : page détail d'un article (grande photo, prix, description, vendeur).
- [ ] **Harena** : page profil : mes articles, et suppression d'un de mes articles.
- [ ] **Tendry** : décider si les acheteurs peuvent contacter le vendeur (messagerie, plus tard).

## Phase 6 : Sécurité et finitions
- [ ] **Harena** : écrire les règles Firestore et Storage (seul le propriétaire modifie ou supprime son article, tout utilisateur connecté peut lire).
- [ ] **Harena** : valider les formulaires (prix positif, titre obligatoire, taille d'image limitée).
- [ ] **Tendry** : tester les règles dans le simulateur de la console Firebase.

## Phase 7 : Mobile
- [ ] **Tendry + Harena** : générer l'APK (`cap add android`, `cap sync`, Android Studio).
- [ ] **Tendry** : tester sur un vrai téléphone.
```bash

npx cap add android
```
```bash
ionic build
npx cap sync android
cd android
.\gradlew.bat assembleDebug
```
### installation
```bash
C:\Users\Tendry\AppData\Local\Android\Sdk\platform-tools\adb.exe install -r "D:\Cours\S5\Web\app-mobile\android\app\build\outputs\apk\debug\app-debug.apk"
```

